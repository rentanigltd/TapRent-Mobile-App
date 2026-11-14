import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useGetApplicationDetailsQuery } from '@/services/landlordApi';
import { useGetPropertyByIdQuery } from '@/services/propertiesApi';
import {
  canRoleReviewOwnerApplications,
  classifyApplicationError,
  normalizeLandlordApplication,
  VerifiedPropertySummary,
} from '@/utils/applicationNormalizer';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

interface LandlordApplicationReviewModalProps {
  visible: boolean;
  applicationId: string | null;
  matchedProperty?: VerifiedPropertySummary | null;
  isProcessingDecision?: boolean;
  onClose: () => void;
  onAccept: (applicationId: string) => Promise<{ success: boolean; message?: string }>;
  onReject: (
    applicationId: string,
    reason?: string
  ) => Promise<{ success: boolean; message?: string }>;
}

export const LandlordApplicationReviewModal: React.FC<
  LandlordApplicationReviewModalProps
> = ({
  visible,
  applicationId,
  matchedProperty = null,
  isProcessingDecision = false,
  onClose,
  onAccept,
  onReject,
}) => {
  const insets = useSafeAreaInsets();
  const accountType = useSelector(selectAccountType);
  const currentUser = useSelector(selectUser);

  const [decisionMode, setDecisionMode] = useState<'none' | 'confirm_accept' | 'confirm_reject'>('none');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const cleanApplicationId = useMemo(
    () => (typeof applicationId === 'string' ? applicationId.trim() : ''),
    [applicationId]
  );

  const isAuthorizedReviewer = canRoleReviewOwnerApplications(
    accountType,
    currentUser?.activeRole
  );

  // Reset transient confirmation/error states whenever modal visibility, target application ID, or role changes
  useEffect(() => {
    setDecisionMode('none');
    setRejectionReason('');
    setMutationError(null);
  }, [visible, cleanApplicationId, accountType]);

  const shouldSkipDetail = !visible || !cleanApplicationId || !isAuthorizedReviewer;

  const {
    data: detailRes,
    isLoading: isLoadingDetail,
    isFetching: isFetchingDetail,
    isError: isDetailError,
    error: detailError,
    refetch: refetchDetail,
  } = useGetApplicationDetailsQuery(cleanApplicationId, {
    skip: shouldSkipDetail,
  });

  // Strict ID verification: never display a cached record belonging to a different application ID
  const authoritativeDetail = useMemo(() => {
    const raw = detailRes?.data;
    if (!raw || typeof raw !== 'object') return null;
    if (raw.id !== cleanApplicationId) return null;
    return raw;
  }, [detailRes, cleanApplicationId]);

  const candidatePropertyId = useMemo(() => {
    return (
      authoritativeDetail?.property_id ||
      authoritativeDetail?.property?.id ||
      matchedProperty?.id ||
      ''
    );
  }, [authoritativeDetail, matchedProperty?.id]);

  const hasMatchedPropertyPrice = Boolean(
    matchedProperty &&
      candidatePropertyId &&
      matchedProperty.id === candidatePropertyId &&
      matchedProperty.price !== undefined &&
      matchedProperty.price !== null &&
      matchedProperty.price !== ''
  );

  const { data: fetchedProperty } = useGetPropertyByIdQuery(candidatePropertyId, {
    skip:
      !visible ||
      !candidatePropertyId ||
      hasMatchedPropertyPrice ||
      !isAuthorizedReviewer,
  });

  const verifiedProperty: VerifiedPropertySummary | null = useMemo(() => {
    if (
      fetchedProperty &&
      candidatePropertyId &&
      fetchedProperty.id === candidatePropertyId
    ) {
      return fetchedProperty;
    }
    if (
      matchedProperty &&
      (!matchedProperty.id || !candidatePropertyId || matchedProperty.id === candidatePropertyId)
    ) {
      return matchedProperty;
    }
    return null;
  }, [fetchedProperty, matchedProperty, candidatePropertyId]);

  const hasApiFailure = Boolean(
    isDetailError || (detailRes && detailRes.success === false)
  );

  const classifiedError = useMemo(() => {
    if (!isAuthorizedReviewer) {
      return {
        status: 403,
        kind: 'forbidden' as const,
        title: 'Reviewer Access Restricted',
        message:
          'Only authorized Landlord and Agent accounts can inspect applicant profiles and review tenancy applications.',
        canRetry: false,
      };
    }
    if (!cleanApplicationId) {
      return {
        status: null,
        kind: 'invalid_id' as const,
        title: 'Invalid Application ID',
        message: 'No valid application identifier was supplied for review.',
        canRetry: false,
      };
    }
    if (hasApiFailure) {
      return classifyApplicationError(detailError || detailRes);
    }
    return null;
  }, [isAuthorizedReviewer, cleanApplicationId, hasApiFailure, detailError, detailRes]);

  const isInitialLoading =
    Boolean(cleanApplicationId) &&
    isAuthorizedReviewer &&
    !hasApiFailure &&
    (isLoadingDetail || (isFetchingDetail && !authoritativeDetail));

  const normalizedApp = useMemo(() => {
    if (classifiedError || isInitialLoading || !authoritativeDetail) return null;
    return normalizeLandlordApplication(authoritativeDetail, verifiedProperty);
  }, [classifiedError, isInitialLoading, authoritativeDetail, verifiedProperty]);

  const busy = isSubmitting || isProcessingDecision;

  const handleRefresh = async () => {
    if (!cleanApplicationId || !isAuthorizedReviewer) return;
    setIsManualRefreshing(true);
    try {
      await refetchDetail();
    } finally {
      setIsManualRefreshing(false);
    }
  };

  const handleModalClose = () => {
    if (busy) return;
    Keyboard.dismiss();
    setDecisionMode('none');
    setRejectionReason('');
    setMutationError(null);
    onClose();
  };

  const handleConfirmAccept = async () => {
    if (!normalizedApp || !normalizedApp.isActionable || busy) return;
    setIsSubmitting(true);
    setMutationError(null);

    try {
      const result = await onAccept(normalizedApp.id);
      if (result.success) {
        setDecisionMode('none');
        await refetchDetail();
      } else {
        setMutationError(
          result.message || 'Unable to accept application. Please try again.'
        );
      }
    } catch (err: unknown) {
      const classified = classifyApplicationError(err);
      setMutationError(classified.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!normalizedApp || !normalizedApp.isActionable || busy) return;
    setIsSubmitting(true);
    setMutationError(null);

    try {
      const cleanReason =
        rejectionReason.trim() || 'Application declined after reviewing proposed terms.';
      const result = await onReject(normalizedApp.id, cleanReason);
      if (result.success) {
        Keyboard.dismiss();
        setDecisionMode('none');
        setRejectionReason('');
        await refetchDetail();
      } else {
        setMutationError(
          result.message || 'Unable to decline application. Please try again.'
        );
      }
    } catch (err: unknown) {
      const classified = classifyApplicationError(err);
      setMutationError(classified.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleModalClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdrop} onPress={handleModalClose} />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <View
            style={[
              styles.bottomSheet,
              { paddingBottom: Math.max(insets.bottom, 20) },
            ]}
          >
            {/* Drag Handle */}
            <View style={styles.dragHandleContainer}>
              <View style={styles.dragHandle} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <Ionicons
                  name="clipboard-outline"
                  size={20}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.headerTitle}>Application Review</Text>
              </View>

              <View style={styles.headerRightActions}>
                {Boolean(cleanApplicationId && isAuthorizedReviewer) && (
                  <TouchableOpacity
                    onPress={handleRefresh}
                    style={styles.refreshIconBtn}
                    disabled={busy || isFetchingDetail}
                    activeOpacity={0.7}
                    accessibilityLabel="Refresh application details"
                  >
                    <Ionicons
                      name="refresh-outline"
                      size={19}
                      color={Palette.primary.darkGreen}
                    />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={handleModalClose}
                  style={styles.closeBtn}
                  disabled={busy}
                  activeOpacity={0.7}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={22} color={Palette.neutrals.ash} />
                </TouchableOpacity>
              </View>
            </View>

            {/* State 1: Initial Loading */}
            {isInitialLoading ? (
              <View style={styles.stateBox}>
                <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
                <Text style={styles.stateTitle}>Loading Applicant & Offer Terms</Text>
                <Text style={styles.stateSub}>
                  Retrieving the authoritative application record before decision...
                </Text>
              </View>
            ) : classifiedError ? (
              /* State 2: Error / 403 / 404 */
              <View style={styles.stateBox}>
                <View
                  style={[
                    styles.stateIconCircle,
                    classifiedError.kind === 'forbidden' || classifiedError.kind === 'not_found'
                      ? styles.stateIconDanger
                      : styles.stateIconWarning,
                  ]}
                >
                  <Ionicons
                    name={
                      classifiedError.kind === 'forbidden'
                        ? 'shield-outline'
                        : classifiedError.kind === 'not_found'
                          ? 'document-outline'
                          : 'cloud-offline-outline'
                    }
                    size={28}
                    color={
                      classifiedError.kind === 'forbidden' || classifiedError.kind === 'not_found'
                        ? Palette.semantic.error
                        : '#D97706'
                    }
                  />
                </View>
                <Text style={styles.stateTitle}>{classifiedError.title}</Text>
                <Text style={styles.stateSub}>{classifiedError.message}</Text>

                <View style={styles.stateBtnRow}>
                  {classifiedError.canRetry && (
                    <TouchableOpacity
                      style={styles.retryBtn}
                      onPress={handleRefresh}
                      activeOpacity={0.85}
                    >
                      <Ionicons
                        name="refresh-outline"
                        size={16}
                        color={Palette.neutrals.white}
                      />
                      <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={handleModalClose}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.secondaryBtnText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : !normalizedApp ? (
              /* State 3: Empty fallback */
              <View style={styles.stateBox}>
                <Ionicons
                  name="document-text-outline"
                  size={32}
                  color={Palette.neutrals.ash}
                />
                <Text style={styles.stateTitle}>Application Unavailable</Text>
                <Text style={styles.stateSub}>
                  Could not load the requested application details.
                </Text>
                <TouchableOpacity
                  style={[styles.fullCloseBtn, { marginTop: 12, width: '100%' }]}
                  onPress={handleModalClose}
                  activeOpacity={0.8}
                >
                  <Text style={styles.fullCloseBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            ) : (
              /* State 4: Authoritative Landlord/Agent Application Detail */
              <>
                <ScrollView
                  style={styles.body}
                  contentContainerStyle={styles.bodyContent}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  refreshControl={
                    <RefreshControl
                      refreshing={isManualRefreshing}
                      onRefresh={handleRefresh}
                      tintColor={Palette.primary.darkGreen}
                      colors={[Palette.primary.darkGreen]}
                    />
                  }
                >
                  {/* Mutation Error Banner */}
                  {mutationError && (
                    <View style={styles.errorAlert}>
                      <Ionicons
                        name="alert-circle"
                        size={18}
                        color={Palette.semantic.error}
                      />
                      <Text style={styles.errorAlertText}>{mutationError}</Text>
                    </View>
                  )}

                  {/* 1. Property Summary Card */}
                  <View style={styles.sectionCard}>
                    <View style={styles.sectionHeaderRow}>
                      <View style={styles.sectionTitleGroup}>
                        <Ionicons
                          name="home-outline"
                          size={16}
                          color={Palette.primary.darkGreen}
                        />
                        <Text style={styles.sectionTitle}>Property Listing</Text>
                      </View>

                      <View
                        style={[
                          styles.statusBadge,
                          normalizedApp.isPending && styles.statusBadgePending,
                          normalizedApp.isAccepted && styles.statusBadgeAccepted,
                          normalizedApp.isRejected && styles.statusBadgeDeclined,
                          normalizedApp.isWithdrawn && styles.statusBadgeWithdrawn,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            normalizedApp.isPending && styles.statusBadgeTextPending,
                            normalizedApp.isAccepted && styles.statusBadgeTextAccepted,
                            normalizedApp.isRejected && styles.statusBadgeTextDeclined,
                            normalizedApp.isWithdrawn && styles.statusBadgeTextWithdrawn,
                          ]}
                        >
                          {normalizedApp.statusLabel}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.propertyTitle}>
                      {normalizedApp.propertyTitle}
                    </Text>
                    <Text style={styles.propertyAddress}>
                      {normalizedApp.propertyAddress || 'Property address not specified'}
                    </Text>

                    <View style={styles.metaFooterRow}>
                      <Text style={styles.metaFooterText}>
                        Submitted: {normalizedApp.submittedDateDisplay}
                      </Text>
                      <Text style={styles.metaFooterText} numberOfLines={1}>
                        Ref: {normalizedApp.id.slice(0, 12)}
                      </Text>
                    </View>
                  </View>

                  {/* 2. Mandatory Rent Comparison Card (Asking Rent vs Applicant Offer) */}
                  <View style={styles.rentComparisonCard}>
                    <View style={styles.sectionTitleGroup}>
                      <Ionicons
                        name="cash-outline"
                        size={16}
                        color={Palette.primary.darkGreen}
                      />
                      <Text style={styles.sectionTitle}>
                        Asking Rent vs. Applicant Offer
                      </Text>
                    </View>

                    <View style={styles.rentColumnsRow}>
                      <View style={styles.rentColumnBox}>
                        <Text style={styles.rentColumnLabel}>Property asking rent</Text>
                        <Text
                          style={[
                            styles.rentColumnValue,
                            !normalizedApp.rentComparison.hasAskingRent &&
                              styles.rentColumnMuted,
                          ]}
                        >
                          {normalizedApp.rentComparison.askingRentDisplay}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.rentColumnBox,
                          normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                            ? styles.rentColumnBoxWarning
                            : styles.rentColumnBoxOffer,
                        ]}
                      >
                        <Text style={styles.rentColumnLabel}>Applicant&apos;s offer</Text>
                        <Text
                          style={[
                            styles.rentColumnOfferValue,
                            normalizedApp.rentComparison.comparisonStatus ===
                              'below_asking' && { color: '#B45309' },
                            !normalizedApp.rentComparison.hasOfferedRent &&
                              styles.rentColumnMuted,
                          ]}
                        >
                          {normalizedApp.rentComparison.offeredRentDisplay}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.comparisonBanner,
                        normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                          ? styles.comparisonBannerAmber
                          : normalizedApp.rentComparison.comparisonStatus ===
                              'offer_not_provided' ||
                              normalizedApp.rentComparison.comparisonStatus ===
                                'asking_unavailable'
                            ? styles.comparisonBannerNeutral
                            : styles.comparisonBannerGreen,
                      ]}
                    >
                      <Ionicons
                        name={
                          normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                            ? 'alert-circle-outline'
                            : normalizedApp.rentComparison.comparisonStatus ===
                                'offer_not_provided' ||
                                normalizedApp.rentComparison.comparisonStatus ===
                                  'asking_unavailable'
                              ? 'information-circle-outline'
                              : 'checkmark-circle-outline'
                        }
                        size={15}
                        color={
                          normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                            ? '#B45309'
                            : normalizedApp.rentComparison.comparisonStatus ===
                                'offer_not_provided' ||
                                normalizedApp.rentComparison.comparisonStatus ===
                                  'asking_unavailable'
                              ? Palette.neutrals.charcoal
                              : Palette.primary.darkGreen
                        }
                      />
                      <Text
                        style={[
                          styles.comparisonBannerText,
                          normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                            ? { color: '#92400E' }
                            : normalizedApp.rentComparison.comparisonStatus ===
                                'offer_not_provided' ||
                                normalizedApp.rentComparison.comparisonStatus ===
                                  'asking_unavailable'
                              ? { color: Palette.neutrals.charcoal }
                              : { color: Palette.primary.darkGreen },
                        ]}
                      >
                        {normalizedApp.rentComparison.comparisonLabel}
                      </Text>
                    </View>
                  </View>

                  {/* 3. Proposed Tenancy Terms Card */}
                  <View style={styles.sectionCard}>
                    <View style={styles.sectionTitleGroup}>
                      <Ionicons
                        name="calendar-outline"
                        size={16}
                        color={Palette.primary.darkGreen}
                      />
                      <Text style={styles.sectionTitle}>Proposed Tenancy Terms</Text>
                    </View>

                    <View style={styles.kvRow}>
                      <Text style={styles.kvLabel}>Offered Rent:</Text>
                      <Text style={styles.kvValue}>
                        {normalizedApp.rentComparison.offeredRentDisplay}
                      </Text>
                    </View>

                    <View style={styles.kvRow}>
                      <Text style={styles.kvLabel}>Proposed Move-in Date:</Text>
                      <Text style={styles.kvValue}>
                        {normalizedApp.proposedMoveInDisplay}
                      </Text>
                    </View>

                    <View style={styles.kvRow}>
                      <Text style={styles.kvLabel}>Proposed Lease Duration:</Text>
                      <Text style={styles.kvValue}>
                        {normalizedApp.leaseDurationDisplay}
                      </Text>
                    </View>

                    <View style={styles.notesContainer}>
                      <Text style={styles.kvLabel}>Applicant Notes / Message:</Text>
                      <Text style={styles.notesBodyText}>
                        {normalizedApp.notes || 'No additional notes submitted by applicant.'}
                      </Text>
                    </View>
                  </View>

                  {/* 4. Applicant Profile, KYC & Guarantor Details Card */}
                  <View style={styles.sectionCard}>
                    <View style={styles.sectionHeaderRow}>
                      <View style={styles.sectionTitleGroup}>
                        <Ionicons
                          name="person-circle-outline"
                          size={17}
                          color={Palette.primary.darkGreen}
                        />
                        <Text style={styles.sectionTitle}>Applicant Information</Text>
                      </View>

                      {normalizedApp.applicant.verificationStatus && (
                        <View
                          style={[
                            styles.kycPill,
                            normalizedApp.applicant.isVerified
                              ? styles.kycPillVerified
                              : styles.kycPillUnverified,
                          ]}
                        >
                          <Ionicons
                            name={
                              normalizedApp.applicant.isVerified
                                ? 'shield-checkmark'
                                : 'time-outline'
                            }
                            size={12}
                            color={
                              normalizedApp.applicant.isVerified
                                ? Palette.semantic.successGreen
                                : '#D97706'
                            }
                          />
                          <Text
                            style={[
                              styles.kycPillText,
                              normalizedApp.applicant.isVerified
                                ? { color: Palette.semantic.successGreen }
                                : { color: '#D97706' },
                            ]}
                          >
                            {normalizedApp.applicant.isVerified
                              ? 'KYC Verified'
                              : normalizedApp.applicant.verificationStatus}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.kvRow}>
                      <Text style={styles.kvLabel}>Full Name:</Text>
                      <Text style={styles.kvValue}>{normalizedApp.applicant.fullName}</Text>
                    </View>

                    <View style={styles.kvRow}>
                      <Text style={styles.kvLabel}>Phone Number:</Text>
                      <Text style={styles.kvValue}>
                        {normalizedApp.applicant.phoneNumber || 'Not provided'}
                      </Text>
                    </View>

                    <View style={styles.kvRow}>
                      <Text style={styles.kvLabel}>Email Address:</Text>
                      <Text style={styles.kvValue}>
                        {normalizedApp.applicant.email || 'Not provided'}
                      </Text>
                    </View>

                    {normalizedApp.applicant.employmentStatus && (
                      <View style={styles.kvRow}>
                        <Text style={styles.kvLabel}>Employment Status:</Text>
                        <Text style={styles.kvValue}>
                          {normalizedApp.applicant.employmentStatus}
                        </Text>
                      </View>
                    )}

                    {normalizedApp.applicant.monthlyIncomeRange && (
                      <View style={styles.kvRow}>
                        <Text style={styles.kvLabel}>Monthly Income Range:</Text>
                        <Text style={styles.kvValue}>
                          {normalizedApp.applicant.monthlyIncomeRange}
                        </Text>
                      </View>
                    )}

                    {normalizedApp.applicant.creditScore !== null && (
                      <View style={styles.kvRow}>
                        <Text style={styles.kvLabel}>Credit Score:</Text>
                        <Text style={styles.kvValue}>
                          {String(normalizedApp.applicant.creditScore)}
                        </Text>
                      </View>
                    )}

                    {/* Emergency Contact Sub-card (when supplied by contract) */}
                    {normalizedApp.applicant.emergencyContact && (
                      <View style={styles.subInfoBox}>
                        <Text style={styles.subInfoTitle}>Emergency Contact</Text>
                        <Text style={styles.subInfoLine}>
                          {normalizedApp.applicant.emergencyContact.name || 'Contact'}
                          {normalizedApp.applicant.emergencyContact.relationship
                            ? ` (${normalizedApp.applicant.emergencyContact.relationship})`
                            : ''}
                        </Text>
                        {Boolean(normalizedApp.applicant.emergencyContact.phone_number) && (
                          <Text style={styles.subInfoMeta}>
                            Phone: {normalizedApp.applicant.emergencyContact.phone_number}
                          </Text>
                        )}
                        {Boolean(normalizedApp.applicant.emergencyContact.email) && (
                          <Text style={styles.subInfoMeta}>
                            Email: {normalizedApp.applicant.emergencyContact.email}
                          </Text>
                        )}
                      </View>
                    )}

                    {/* Guarantor Info Sub-card (when supplied by contract) */}
                    {normalizedApp.applicant.guarantorInfo && (
                      <View style={styles.subInfoBox}>
                        <Text style={styles.subInfoTitle}>Guarantor Details</Text>
                        {Boolean(normalizedApp.applicant.guarantorInfo.name) && (
                          <Text style={styles.subInfoLine}>
                            {normalizedApp.applicant.guarantorInfo.name}
                            {normalizedApp.applicant.guarantorInfo.relationship
                              ? ` (${normalizedApp.applicant.guarantorInfo.relationship})`
                              : ''}
                          </Text>
                        )}
                        {Boolean(normalizedApp.applicant.guarantorInfo.phone_number) && (
                          <Text style={styles.subInfoMeta}>
                            Phone: {normalizedApp.applicant.guarantorInfo.phone_number}
                          </Text>
                        )}
                        {Boolean(normalizedApp.applicant.guarantorInfo.email) && (
                          <Text style={styles.subInfoMeta}>
                            Email: {normalizedApp.applicant.guarantorInfo.email}
                          </Text>
                        )}
                        {Boolean(normalizedApp.applicant.guarantorInfo.employer) && (
                          <Text style={styles.subInfoMeta}>
                            Employer: {normalizedApp.applicant.guarantorInfo.employer}
                          </Text>
                        )}
                        {Boolean(normalizedApp.applicant.guarantorInfo.address) && (
                          <Text style={styles.subInfoMeta}>
                            Address: {normalizedApp.applicant.guarantorInfo.address}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>

                  {/* Existing Decision Record (if already accepted/rejected) */}
                  {!normalizedApp.isActionable && (
                    <View
                      style={[
                        styles.decisionSummaryBox,
                        normalizedApp.isAccepted
                          ? styles.decisionSummaryAccepted
                          : styles.decisionSummaryDeclined,
                      ]}
                    >
                      <Ionicons
                        name={
                          normalizedApp.isAccepted
                            ? 'checkmark-done-circle-outline'
                            : 'information-circle-outline'
                        }
                        size={18}
                        color={
                          normalizedApp.isAccepted
                            ? Palette.semantic.successGreen
                            : Palette.semantic.error
                        }
                      />
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text style={styles.decisionSummaryTitle}>
                          {normalizedApp.isAccepted
                            ? 'Application Approved'
                            : `Application ${normalizedApp.statusLabel}`}
                        </Text>
                        <Text style={styles.decisionSummarySub}>
                          {normalizedApp.isAccepted
                            ? 'This application has been approved. Note: Approving an application does not confirm rent payment.'
                            : normalizedApp.rejectionReason ||
                              'A decision has already been recorded for this application.'}
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* Step 2A: Deliberate Accept Confirmation Gate */}
                  {normalizedApp.isActionable && decisionMode === 'confirm_accept' && (
                    <View style={styles.confirmAcceptBox}>
                      <View style={styles.confirmHeaderRow}>
                        <Ionicons
                          name="shield-checkmark-outline"
                          size={18}
                          color={Palette.primary.darkGreen}
                        />
                        <Text style={styles.confirmAcceptTitle}>
                          Confirm Application Approval
                        </Text>
                      </View>
                      <Text style={styles.confirmAcceptText}>
                        You are approving{' '}
                        <Text style={{ fontFamily: 'P700' }}>
                          {normalizedApp.applicant.fullName}
                        </Text>
                        &apos;s application with:
                      </Text>
                      <View style={styles.confirmTermsSummary}>
                        <Text style={styles.confirmBullet}>
                          • Property Asking Rent:{' '}
                          <Text style={{ fontFamily: 'P700' }}>
                            {normalizedApp.rentComparison.askingRentDisplay}
                          </Text>
                        </Text>
                        <Text style={styles.confirmBullet}>
                          • Applicant&apos;s Offered Rent:{' '}
                          <Text style={{ fontFamily: 'P700' }}>
                            {normalizedApp.rentComparison.offeredRentDisplay}
                          </Text>
                        </Text>
                        <Text style={styles.confirmBullet}>
                          • Lease Duration:{' '}
                          <Text style={{ fontFamily: 'P700' }}>
                            {normalizedApp.leaseDurationDisplay}
                          </Text>
                        </Text>
                        <Text style={styles.confirmBullet}>
                          • Move-in Date:{' '}
                          <Text style={{ fontFamily: 'P700' }}>
                            {normalizedApp.proposedMoveInDisplay}
                          </Text>
                        </Text>
                      </View>
                      <Text style={styles.confirmDisclaimer}>
                        Important: Accepting an application records your approval of the
                        applicant&apos;s offer terms. It is not proof that rent has been paid.
                      </Text>
                    </View>
                  )}

                  {/* Step 2B: Deliberate Reject Confirmation & Reason Input */}
                  {normalizedApp.isActionable && decisionMode === 'confirm_reject' && (
                    <View style={styles.confirmRejectBox}>
                      <View style={styles.confirmHeaderRow}>
                        <Ionicons
                          name="close-circle-outline"
                          size={18}
                          color={Palette.semantic.error}
                        />
                        <Text style={styles.confirmRejectTitle}>
                          Decline Tenancy Application
                        </Text>
                      </View>
                      <Text style={styles.confirmRejectSub}>
                        Provide a brief reason for declining {normalizedApp.applicant.fullName}
                        &apos;s application:
                      </Text>
                      <TextInput
                        style={styles.rejectInput}
                        placeholder="e.g. Offered rent is below our minimum threshold..."
                        placeholderTextColor={Palette.neutrals.ash}
                        value={rejectionReason}
                        onChangeText={setRejectionReason}
                        multiline
                        numberOfLines={3}
                        maxLength={300}
                        editable={!busy}
                      />
                    </View>
                  )}
                </ScrollView>

                {/* Decision Gate Footer */}
                <View style={styles.footer}>
                  {normalizedApp.isActionable ? (
                    decisionMode === 'confirm_accept' ? (
                      <>
                        <TouchableOpacity
                          style={styles.secondaryBtn}
                          onPress={() => {
                            setMutationError(null);
                            setDecisionMode('none');
                          }}
                          disabled={busy}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.secondaryBtnText}>Back</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.acceptBtn, busy && styles.btnDisabled]}
                          onPress={handleConfirmAccept}
                          disabled={busy}
                          activeOpacity={0.85}
                        >
                          {busy ? (
                            <ActivityIndicator
                              size="small"
                              color={Palette.neutrals.white}
                            />
                          ) : (
                            <>
                              <Ionicons
                                name="checkmark-circle"
                                size={16}
                                color={Palette.neutrals.white}
                              />
                              <Text style={styles.acceptBtnText}>
                                Confirm Approval
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </>
                    ) : decisionMode === 'confirm_reject' ? (
                      <>
                        <TouchableOpacity
                          style={styles.secondaryBtn}
                          onPress={() => {
                            setMutationError(null);
                            setDecisionMode('none');
                          }}
                          disabled={busy}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.secondaryBtnText}>Back</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.rejectConfirmBtn, busy && styles.btnDisabled]}
                          onPress={handleConfirmReject}
                          disabled={busy}
                          activeOpacity={0.85}
                        >
                          {busy ? (
                            <ActivityIndicator
                              size="small"
                              color={Palette.neutrals.white}
                            />
                          ) : (
                            <>
                              <Ionicons
                                name="close-circle"
                                size={16}
                                color={Palette.neutrals.white}
                              />
                              <Text style={styles.rejectConfirmBtnText}>
                                Confirm Decline
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </>
                    ) : (
                      <>
                        <TouchableOpacity
                          style={[styles.declineBtn, busy && styles.btnDisabled]}
                          onPress={() => {
                            setMutationError(null);
                            setDecisionMode('confirm_reject');
                          }}
                          disabled={busy}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.declineBtnText}>Decline</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.acceptBtn, busy && styles.btnDisabled]}
                          onPress={() => {
                            setMutationError(null);
                            setDecisionMode('confirm_accept');
                          }}
                          disabled={busy}
                          activeOpacity={0.85}
                        >
                          <Ionicons
                            name="checkmark-circle-outline"
                            size={16}
                            color={Palette.neutrals.white}
                          />
                          <Text style={styles.acceptBtnText}>Accept Application</Text>
                        </TouchableOpacity>
                      </>
                    )
                  ) : (
                    <TouchableOpacity
                      style={styles.fullCloseBtn}
                      onPress={handleModalClose}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.fullCloseBtnText}>Close</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  keyboardContainer: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    width: '100%',
    maxHeight: '92%',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  dragHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.sm,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  headerTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 16,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  refreshIconBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: Palette.primary.paleGreen,
  },
  closeBtn: {
    padding: 4,
  },
  stateBox: {
    paddingHorizontal: SpacingScale.xl,
    paddingVertical: SpacingScale.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  stateIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stateIconDanger: {
    backgroundColor: '#FEE2E2',
  },
  stateIconWarning: {
    backgroundColor: '#FEF3C7',
  },
  stateTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  stateSub: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  stateBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
    width: '100%',
  },
  retryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  retryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  body: {
    maxHeight: 520,
  },
  bodyContent: {
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  errorAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: SpacingScale.sm,
  },
  errorAlertText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.semantic.error,
    flex: 1,
    lineHeight: 16,
  },
  sectionCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 13.5,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgePending: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeAccepted: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgeDeclined: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeWithdrawn: {
    backgroundColor: '#F3F4F6',
  },
  statusBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
  },
  statusBadgeTextPending: {
    color: '#D97706',
  },
  statusBadgeTextAccepted: {
    color: Palette.semantic.successGreen,
  },
  statusBadgeTextDeclined: {
    color: Palette.semantic.error,
  },
  statusBadgeTextWithdrawn: {
    color: Palette.neutrals.ash,
  },
  propertyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 15,
  },
  propertyAddress: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  metaFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  metaFooterText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  rentComparisonCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: Palette.primary.forestGreen,
    gap: 10,
  },
  rentColumnsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  rentColumnBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  rentColumnBoxOffer: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  rentColumnBoxWarning: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  rentColumnLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  rentColumnValue: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 15,
  },
  rentColumnOfferValue: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 15,
  },
  rentColumnMuted: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  comparisonBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  comparisonBannerAmber: {
    backgroundColor: '#FEF3C7',
  },
  comparisonBannerGreen: {
    backgroundColor: Palette.primary.paleGreen,
  },
  comparisonBannerNeutral: {
    backgroundColor: '#F3F4F6',
  },
  comparisonBannerText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11.5,
    flex: 1,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kvLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  kvValue: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'right',
    flexShrink: 1,
  },
  notesContainer: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 4,
  },
  notesBodyText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  kycPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  kycPillVerified: {
    backgroundColor: '#DCFCE7',
  },
  kycPillUnverified: {
    backgroundColor: '#FEF3C7',
  },
  kycPillText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 10.5,
  },
  subInfoBox: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 2,
  },
  subInfoTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 11.5,
  },
  subInfoLine: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  subInfoMeta: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  decisionSummaryBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: SpacingScale.md,
    borderRadius: 12,
    borderWidth: 1,
  },
  decisionSummaryAccepted: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  decisionSummaryDeclined: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  decisionSummaryTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 12.5,
  },
  decisionSummarySub: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 17,
  },
  confirmAcceptBox: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: SpacingScale.md,
    gap: 6,
  },
  confirmHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  confirmAcceptTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },
  confirmAcceptText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  confirmTermsSummary: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 8,
    padding: 8,
    gap: 3,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  confirmBullet: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    fontSize: 11.5,
  },
  confirmDisclaimer: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: '#166534',
    fontSize: 11,
    lineHeight: 16,
  },
  confirmRejectBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: SpacingScale.md,
    gap: 6,
  },
  confirmRejectTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.semantic.error,
    fontSize: 13,
  },
  confirmRejectSub: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
  },
  rejectInput: {
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  secondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  declineBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.neutrals.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  acceptBtn: {
    flex: 2,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  acceptBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  rejectConfirmBtn: {
    flex: 1.5,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.semantic.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  rejectConfirmBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  fullCloseBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullCloseBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
