import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useGetPropertyByIdQuery } from '@/services/propertiesApi';
import {
  useCancelTenantApplicationMutation,
  useGetTenantApplicationByIdQuery,
} from '@/services/tenantApi';
import { Property } from '@/types/property';
import { RentApplicationData } from '@/types/tenant';
import {
  canRoleViewTenantApplications,
  classifyApplicationError,
  normalizeTenantApplication,
} from '@/utils/applicationNormalizer';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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

interface ManageApplicationModalProps {
  visible: boolean;
  onClose: () => void;
  property?: Property | null;
  application?: RentApplicationData | null;
  applicationId?: string | null;
  onWithdraw?: (
    reason?: string,
    targetId?: string
  ) => Promise<{ success: boolean; message?: string }>;
  isWithdrawing?: boolean;
}

export const ManageApplicationModal: React.FC<ManageApplicationModalProps> = ({
  visible,
  onClose,
  property = null,
  application = null,
  applicationId = null,
  onWithdraw,
  isWithdrawing = false,
}) => {
  const insets = useSafeAreaInsets();
  const accountType = useSelector(selectAccountType);
  const currentUser = useSelector(selectUser);

  const [withdrawalReason, setWithdrawalReason] = useState('');
  const [showConfirmStep, setShowConfirmStep] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const [cancelTenantApplication, { isLoading: isMutatingCancel }] =
    useCancelTenantApplicationMutation();

  const resolvedApplicationId = useMemo(() => {
    const rawId =
      applicationId ||
      application?.id ||
      (application as Record<string, unknown> | null)?.application_id ||
      (application as Record<string, unknown> | null)?.tenancy_application_id ||
      (application as Record<string, unknown> | null)?._id;
    return typeof rawId === 'string' ? rawId.trim() : '';
  }, [applicationId, application]);

  const isAuthorizedTenantViewer = canRoleViewTenantApplications(
    accountType,
    currentUser?.activeRole
  );

  // Reset transient state whenever modal closes or application ID / role changes
  useEffect(() => {
    setShowConfirmStep(false);
    setWithdrawalReason('');
    setActionError(null);
  }, [visible, resolvedApplicationId, accountType]);

  const shouldSkipDetailQuery =
    !visible || !resolvedApplicationId || !isAuthorizedTenantViewer;

  const {
    data: detailRes,
    isLoading: isLoadingDetail,
    isFetching: isFetchingDetail,
    isError: isDetailError,
    error: detailError,
    refetch: refetchDetail,
  } = useGetTenantApplicationByIdQuery(resolvedApplicationId, {
    skip: shouldSkipDetailQuery,
  });

  // Strict ID verification to prevent leaking stale data across application IDs
  const fetchedApplication = useMemo(() => {
    const candidate = detailRes?.data;
    if (!candidate || typeof candidate !== 'object') return null;
    if (candidate.id !== resolvedApplicationId) return null;
    return candidate;
  }, [detailRes, resolvedApplicationId]);

  const fallbackApplication = useMemo(() => {
    if (!application || typeof application !== 'object') return null;
    if (application.id !== resolvedApplicationId) return null;
    return application;
  }, [application, resolvedApplicationId]);

  const candidatePropertyId = useMemo(() => {
    return (
      fetchedApplication?.property_id ||
      fetchedApplication?.property?.id ||
      fallbackApplication?.property_id ||
      fallbackApplication?.property?.id ||
      property?.id ||
      ''
    );
  }, [fetchedApplication, fallbackApplication, property?.id]);

  const hasMatchingPropertyProp = Boolean(
    property && candidatePropertyId && property.id === candidatePropertyId
  );

  const { data: fetchedProperty } = useGetPropertyByIdQuery(candidatePropertyId, {
    skip:
      !visible ||
      !candidatePropertyId ||
      hasMatchingPropertyProp ||
      !isAuthorizedTenantViewer,
  });

  const verifiedProperty = useMemo(() => {
    if (hasMatchingPropertyProp && property) {
      return property;
    }
    if (fetchedProperty && fetchedProperty.id === candidatePropertyId) {
      return fetchedProperty;
    }
    return null;
  }, [hasMatchingPropertyProp, property, fetchedProperty, candidatePropertyId]);

  const hasApiFailure = Boolean(
    isDetailError || (detailRes && detailRes.success === false)
  );

  const classifiedError = useMemo(() => {
    if (!isAuthorizedTenantViewer) {
      return {
        status: 403,
        kind: 'forbidden' as const,
        title: 'Access Denied',
        message: 'Only tenant/renter accounts can view submitted tenancy applications.',
        canRetry: false,
      };
    }
    if (!resolvedApplicationId) {
      return {
        status: null,
        kind: 'invalid_id' as const,
        title: 'Invalid Application ID',
        message: 'No valid tenancy application identifier was provided.',
        canRetry: false,
      };
    }
    if (hasApiFailure) {
      return classifyApplicationError(detailError || detailRes);
    }
    return null;
  }, [isAuthorizedTenantViewer, resolvedApplicationId, hasApiFailure, detailError, detailRes]);

  // Never show fallback data when an API error (e.g. 403/404) occurs or while fetching a new application ID
  const isInitialLoading =
    Boolean(resolvedApplicationId) &&
    isAuthorizedTenantViewer &&
    !hasApiFailure &&
    (isLoadingDetail || (isFetchingDetail && !fetchedApplication));

  const normalizedApp = useMemo(() => {
    if (classifiedError || isInitialLoading) return null;
    const sourceRecord = fetchedApplication || fallbackApplication;
    if (!sourceRecord) return null;
    return normalizeTenantApplication(sourceRecord, verifiedProperty);
  }, [classifiedError, isInitialLoading, fetchedApplication, fallbackApplication, verifiedProperty]);

  const busy = isSubmitting || isWithdrawing || isMutatingCancel;

  const handleRefresh = async () => {
    if (!resolvedApplicationId || !isAuthorizedTenantViewer) return;
    setIsManualRefreshing(true);
    try {
      await refetchDetail();
    } finally {
      setIsManualRefreshing(false);
    }
  };

  const handleWithdrawPress = async () => {
    if (!normalizedApp || !normalizedApp.canWithdraw) return;

    if (!showConfirmStep) {
      setActionError(null);
      setShowConfirmStep(true);
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const targetId = normalizedApp.id || resolvedApplicationId;

    try {
      if (onWithdraw) {
        const result = await onWithdraw(withdrawalReason, targetId);
        if (result.success) {
          setShowConfirmStep(false);
          setWithdrawalReason('');
          setActionError(null);
          Keyboard.dismiss();
          onClose();
        } else {
          setActionError(
            result.message || 'Failed to cancel application. Please try again.'
          );
        }
      } else {
        const res = await cancelTenantApplication({
          application_id: targetId,
          reason: withdrawalReason.trim() || undefined,
        }).unwrap();

        if ((res as unknown as Record<string, unknown>)?.success === false) {
          setActionError(
            res?.message || 'Cancellation rejected by server. Please try again.'
          );
        } else {
          setShowConfirmStep(false);
          setWithdrawalReason('');
          setActionError(null);
          Keyboard.dismiss();
          await refetchDetail();
        }
      }
    } catch (err: unknown) {
      const classified = classifyApplicationError(err);
      setActionError(classified.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalClose = () => {
    if (busy) return;
    Keyboard.dismiss();
    setShowConfirmStep(false);
    setWithdrawalReason('');
    setActionError(null);
    onClose();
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
            {/* Drag Handle Indicator */}
            <View style={styles.dragHandleContainer}>
              <View style={styles.dragHandle} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.headerTitle}>Tenancy Application Detail</Text>
              </View>

              <View style={styles.headerRightActions}>
                {Boolean(resolvedApplicationId && isAuthorizedTenantViewer) && (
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

            {/* Body State 1: Initial Loading */}
            {isInitialLoading ? (
              <View style={styles.stateBox}>
                <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
                <Text style={styles.stateTitle}>Loading Application Details</Text>
                <Text style={styles.stateSub}>
                  Fetching your latest tenancy application record...
                </Text>
              </View>
            ) : classifiedError ? (
              /* Body State 2: Error / Forbidden / Not Found / Invalid ID */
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
                        ? 'lock-closed-outline'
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
              /* Body State 3: Empty / Missing Record */
              <View style={styles.stateBox}>
                <Ionicons
                  name="document-text-outline"
                  size={32}
                  color={Palette.neutrals.ash}
                />
                <Text style={styles.stateTitle}>Application Unavailable</Text>
                <Text style={styles.stateSub}>
                  No application details are available for this selection.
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
              /* Body State 4: Authoritative Application Detail */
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
                  {/* Inline Action Error Alert */}
                  {actionError && (
                    <View style={styles.errorAlert}>
                      <Ionicons
                        name="alert-circle"
                        size={18}
                        color={Palette.semantic.error}
                      />
                      <Text style={styles.errorAlertText}>{actionError}</Text>
                    </View>
                  )}

                  {/* Property & Status Card */}
                  <View style={styles.propertyCard}>
                    <View style={styles.propertyTopRow}>
                      {normalizedApp.propertyImage ? (
                        <Image
                          source={{ uri: normalizedApp.propertyImage }}
                          style={styles.propertyThumb}
                        />
                      ) : (
                        <View style={styles.propertyThumbFallback}>
                          <Ionicons
                            name="home-outline"
                            size={20}
                            color={Palette.primary.darkGreen}
                          />
                        </View>
                      )}

                      <View style={styles.propertyTextCol}>
                        <Text style={styles.propertyTitle} numberOfLines={2}>
                          {normalizedApp.propertyTitle}
                        </Text>
                        <Text style={styles.propertyLocation} numberOfLines={2}>
                          {normalizedApp.propertyAddress || 'Property location not specified'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.statusRow}>
                      <View
                        style={[
                          styles.statusBadge,
                          normalizedApp.isPending
                            ? styles.statusBadgePending
                            : normalizedApp.isAccepted
                              ? styles.statusBadgeAccepted
                              : normalizedApp.isRejected
                                ? styles.statusBadgeDeclined
                                : styles.statusBadgeWithdrawn,
                        ]}
                      >
                        <Ionicons
                          name={
                            normalizedApp.isPending
                              ? 'time-outline'
                              : normalizedApp.isAccepted
                                ? 'checkmark-circle-outline'
                                : normalizedApp.isRejected
                                  ? 'close-circle-outline'
                                  : 'alert-circle-outline'
                          }
                          size={14}
                          color={
                            normalizedApp.isPending
                              ? '#D97706'
                              : normalizedApp.isAccepted
                                ? Palette.semantic.successGreen
                                : normalizedApp.isRejected
                                  ? Palette.semantic.error
                                  : Palette.neutrals.ash
                          }
                        />
                        <Text
                          style={[
                            styles.statusBadgeText,
                            normalizedApp.isPending
                              ? styles.statusBadgeTextPending
                              : normalizedApp.isAccepted
                                ? styles.statusBadgeTextAccepted
                                : normalizedApp.isRejected
                                  ? styles.statusBadgeTextDeclined
                                  : styles.statusBadgeTextWithdrawn,
                          ]}
                        >
                          {normalizedApp.statusLabel}
                        </Text>
                      </View>

                      <Text style={styles.submissionDate}>
                        Submitted: {normalizedApp.submittedDateDisplay}
                      </Text>
                    </View>

                    <View style={styles.referenceRow}>
                      <Text style={styles.referenceLabel}>Application Ref:</Text>
                      <Text style={styles.referenceValue} numberOfLines={1}>
                        {normalizedApp.id}
                      </Text>
                    </View>
                  </View>

                  {/* Rent & Offer Comparison Card */}
                  <View style={styles.rentCard}>
                    <Text style={styles.detailsCardTitle}>Rent & Offer Breakdown</Text>

                    <View style={styles.rentComparisonGrid}>
                      <View style={styles.rentBox}>
                        <Text style={styles.rentBoxLabel}>Property Asking Rent</Text>
                        <Text style={styles.rentBoxAskingValue}>
                          {normalizedApp.rentComparison.askingRentDisplay}
                        </Text>
                      </View>

                      <View style={[styles.rentBox, styles.rentBoxOffer]}>
                        <Text style={styles.rentBoxLabel}>Your Offered Rent</Text>
                        <Text
                          style={[
                            styles.rentBoxOfferValue,
                            !normalizedApp.rentComparison.hasOfferedRent &&
                              styles.rentBoxNeutralText,
                          ]}
                        >
                          {normalizedApp.rentComparison.offeredRentDisplay}
                        </Text>
                      </View>
                    </View>

                    {normalizedApp.rentComparison.hasBothAmounts && (
                      <View
                        style={[
                          styles.comparisonPill,
                          normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                            ? styles.comparisonPillAmber
                            : styles.comparisonPillGreen,
                        ]}
                      >
                        <Ionicons
                          name={
                            normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                              ? 'trending-down-outline'
                              : 'checkmark-circle-outline'
                          }
                          size={14}
                          color={
                            normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                              ? '#B45309'
                              : Palette.primary.darkGreen
                          }
                        />
                        <Text
                          style={[
                            styles.comparisonPillText,
                            normalizedApp.rentComparison.comparisonStatus === 'below_asking'
                              ? { color: '#B45309' }
                              : { color: Palette.primary.darkGreen },
                          ]}
                        >
                          {normalizedApp.rentComparison.comparisonLabel}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Application Terms Card */}
                  <View style={styles.detailsCard}>
                    <Text style={styles.detailsCardTitle}>Proposed Tenancy Terms</Text>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Proposed Move-in Date:</Text>
                      <Text style={styles.detailValue}>
                        {normalizedApp.proposedMoveInDisplay}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Proposed Lease Duration:</Text>
                      <Text style={styles.detailValue}>
                        {normalizedApp.leaseDurationDisplay}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Application Status:</Text>
                      <Text style={styles.detailValue}>
                        {normalizedApp.statusLabel} ({normalizedApp.status})
                      </Text>
                    </View>

                    <View style={styles.notesBlock}>
                      <Text style={styles.detailLabel}>Notes / Message to Landlord:</Text>
                      <Text style={styles.notesText}>
                        {normalizedApp.notes || 'No additional notes provided.'}
                      </Text>
                    </View>
                  </View>

                  {/* Decision Details / Rejection or Withdrawal Reason */}
                  {(normalizedApp.rejectionReason || normalizedApp.reviewedAtDisplay) && (
                    <View style={styles.decisionCard}>
                      <View style={styles.decisionHeaderRow}>
                        <Ionicons
                          name="chatbox-ellipses-outline"
                          size={16}
                          color={
                            normalizedApp.isRejected
                              ? Palette.semantic.error
                              : Palette.neutrals.ink
                          }
                        />
                        <Text style={styles.decisionCardTitle}>
                          {normalizedApp.isRejected
                            ? 'Landlord Decision Notes'
                            : normalizedApp.isWithdrawn
                              ? 'Withdrawal Reason'
                              : 'Decision Details'}
                        </Text>
                      </View>

                      {normalizedApp.rejectionReason && (
                        <Text style={styles.decisionReasonText}>
                          {normalizedApp.rejectionReason}
                        </Text>
                      )}

                      {normalizedApp.reviewedAtDisplay && (
                        <Text style={styles.decisionDateText}>
                          Reviewed on: {normalizedApp.reviewedAtDisplay}
                        </Text>
                      )}
                    </View>
                  )}

                  {/* Guidance / Status Banners */}
                  {normalizedApp.isPending && !showConfirmStep && (
                    <View style={styles.guidanceBox}>
                      <Ionicons
                        name="information-circle-outline"
                        size={18}
                        color={Palette.primary.forestGreen}
                      />
                      <Text style={styles.guidanceText}>
                        Your application has been submitted for review. You can withdraw your
                        application at any time before the landlord makes a decision.
                      </Text>
                    </View>
                  )}

                  {normalizedApp.isAccepted && (
                    <View
                      style={[
                        styles.guidanceBox,
                        { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
                      ]}
                    >
                      <Ionicons
                        name="checkmark-done-circle"
                        size={18}
                        color={Palette.semantic.successGreen}
                      />
                      <Text style={[styles.guidanceText, { color: '#166534' }]}>
                        Your tenancy application terms have been approved by the landlord.
                        Note: Application approval does not confirm rent payment. Contact the
                        landlord to finalize your tenancy agreement.
                      </Text>
                    </View>
                  )}

                  {/* Withdrawal Confirmation & Reason Input */}
                  {normalizedApp.isPending && showConfirmStep && (
                    <View style={styles.withdrawalForm}>
                      <View style={styles.withdrawalFormHeader}>
                        <Ionicons
                          name="warning-outline"
                          size={18}
                          color="#C2410C"
                        />
                        <Text style={styles.withdrawalFormTitle}>
                          Reason for Withdrawal (Optional)
                        </Text>
                      </View>
                      <TextInput
                        style={styles.withdrawalInput}
                        placeholder="e.g. Found another property, change of relocation plans..."
                        placeholderTextColor={Palette.neutrals.ash}
                        value={withdrawalReason}
                        onChangeText={setWithdrawalReason}
                        multiline
                        numberOfLines={3}
                        maxLength={300}
                        editable={!busy}
                      />
                      <Text style={styles.withdrawalInputHint}>
                        Providing a reason helps landlords keep accurate records.
                      </Text>
                    </View>
                  )}
                </ScrollView>

                {/* Actions Footer */}
                <View style={styles.footer}>
                  {normalizedApp.canWithdraw ? (
                    <>
                      <TouchableOpacity
                        style={styles.secondaryBtn}
                        onPress={
                          showConfirmStep
                            ? () => {
                                setActionError(null);
                                setShowConfirmStep(false);
                              }
                            : handleModalClose
                        }
                        disabled={busy}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.secondaryBtnText}>
                          {showConfirmStep ? 'Back' : 'Keep Application'}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.withdrawBtn, busy && styles.btnDisabled]}
                        onPress={handleWithdrawPress}
                        disabled={busy}
                        activeOpacity={0.85}
                      >
                        {busy ? (
                          <ActivityIndicator
                            color={Palette.neutrals.white}
                            size="small"
                          />
                        ) : (
                          <>
                            <Ionicons
                              name="close-circle-outline"
                              size={16}
                              color={Palette.neutrals.white}
                            />
                            <Text style={styles.withdrawBtnText}>
                              {showConfirmStep
                                ? 'Confirm Withdrawal'
                                : 'Withdraw Application'}
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </>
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
    maxHeight: '90%',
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
    maxHeight: 500,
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
  propertyCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  propertyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  propertyThumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
  propertyThumbFallback: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyTextCol: {
    flex: 1,
  },
  propertyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 15,
  },
  propertyLocation: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SpacingScale.xs,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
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
  submissionDate: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  referenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  referenceLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  referenceValue: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    fontSize: 11,
    maxWidth: '68%',
  },
  rentCard: {
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: SpacingScale.md,
    gap: 10,
  },
  rentComparisonGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  rentBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  rentBoxOffer: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  rentBoxLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  rentBoxAskingValue: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 14,
  },
  rentBoxOfferValue: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 14,
  },
  rentBoxNeutralText: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  comparisonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  comparisonPillAmber: {
    backgroundColor: '#FEF3C7',
  },
  comparisonPillGreen: {
    backgroundColor: Palette.primary.paleGreen,
  },
  comparisonPillText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11.5,
  },
  detailsCard: {
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: SpacingScale.md,
    gap: 8,
  },
  detailsCardTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  detailValue: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  notesBlock: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 4,
  },
  notesText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  decisionCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: SpacingScale.md,
    gap: 6,
  },
  decisionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  decisionCardTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  decisionReasonText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  decisionDateText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  guidanceBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Palette.primary.forestGreen,
  },
  guidanceText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    flex: 1,
    lineHeight: 16,
  },
  withdrawalForm: {
    gap: 8,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FFEDD5',
    borderRadius: 12,
    padding: SpacingScale.md,
  },
  withdrawalFormHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  withdrawalFormTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#C2410C',
    fontSize: 12,
  },
  withdrawalInput: {
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  withdrawalInputHint: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 10.5,
    color: Palette.neutrals.ash,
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
  withdrawBtn: {
    flex: 1.5,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.semantic.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  withdrawBtnText: {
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
