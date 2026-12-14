import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import { useGetPropertyByIdQuery } from '@/services/propertiesApi';
import { useApplyForRentMutation, useGetTenantApplicationsQuery } from '@/services/tenantApi';
import { RentApplicationPayload } from '@/types/tenant';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const LEASE_DURATION_OPTIONS = [6, 12, 24];

export default function ApplyForRentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { propertyId } = useLocalSearchParams<{ propertyId?: string }>();
  const { modal } = useToast();

  const targetPropertyId = typeof propertyId === 'string' ? propertyId.trim() : '';
  const isMissingPropertyId = !targetPropertyId;

  const {
    data: property,
    isLoading: isLoadingProperty,
    isError: isPropertyError,
    refetch: refetchProperty,
  } = useGetPropertyByIdQuery(targetPropertyId, {
    skip: isMissingPropertyId,
  });

  const [applyForRent, { isLoading: isSubmitting }] = useApplyForRentMutation();
  const { data: applicationsRes, refetch: refetchApplications } = useGetTenantApplicationsQuery();

  const isSubmittingRef = useRef(false);

  const { isListingUnavailable, unavailableReason, isForSale } = useMemo(() => {
    if (!property) {
      return {
        isListingUnavailable: false,
        unavailableReason: null as 'sold' | 'rented' | 'unavailable' | null,
        isForSale: false,
      };
    }
    const rawStatus = (property.status || '').toLowerCase().trim();
    const sold = rawStatus === 'sold';
    const rented = rawStatus === 'rented';
    const unpub = rawStatus === 'deleted' || rawStatus === 'unpublished' || rawStatus === 'draft';
    const inactive = property.is_active === false;
    const unavailable = sold || rented || unpub || inactive;
    return {
      isListingUnavailable: unavailable,
      unavailableReason: (sold ? 'sold' : rented ? 'rented' : unavailable ? 'unavailable' : null) as
        | 'sold'
        | 'rented'
        | 'unavailable'
        | null,
      isForSale: rawStatus === 'for_sale',
    };
  }, [property]);

  const existingBlockingApplication = useMemo(() => {
    if (!targetPropertyId) return null;
    const raw = applicationsRes?.data;
    const list = Array.isArray(raw) ? raw : Array.isArray(applicationsRes) ? (applicationsRes as any[]) : [];
    const match = list.find(
      (app: any) => app?.property_id === targetPropertyId || app?.property?.id === targetPropertyId
    );
    if (!match) return null;
    const status = String(match.status || '').toLowerCase().trim();
    if (status === 'withdrawn' || status === 'cancelled') return null;
    return { status, id: match.id };
  }, [applicationsRes, targetPropertyId]);

  // Default move-in date = 30 days from today
  const defaultMoveInDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const [proposedMoveInDate, setProposedMoveInDate] = useState(defaultMoveInDate);
  const [leaseDurationMonths, setLeaseDurationMonths] = useState(12);
  const [offeredRent, setOfferedRent] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const handleDurationSelect = (months: number) => {
    setLeaseDurationMonths(months);
    if (validationError) setValidationError(null);
  };

  const handleFormSubmit = async () => {
    if (isSubmittingRef.current || isSubmitting) return;
    setValidationError(null);

    if (isMissingPropertyId || !property || isListingUnavailable || isForSale || existingBlockingApplication) {
      setValidationError('This property is not eligible for a new rental application.');
      return;
    }

    // Validate proposed_move_in_date
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const trimmedDate = proposedMoveInDate.trim();
    if (!trimmedDate || !dateRegex.test(trimmedDate)) {
      setValidationError('Enter a valid move-in date in YYYY-MM-DD format.');
      return;
    }

    const [year, month, day] = trimmedDate.split('-').map(Number);
    const moveInDateObj = new Date(year, month - 1, day);
    const isRealCalendarDate =
      moveInDateObj.getFullYear() === year &&
      moveInDateObj.getMonth() === month - 1 &&
      moveInDateObj.getDate() === day;

    if (!isRealCalendarDate) {
      setValidationError('That calendar date does not exist. Please check the month and day.');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (moveInDateObj < today) {
      setValidationError('Proposed move-in date cannot be in the past.');
      return;
    }

    if (!leaseDurationMonths || leaseDurationMonths < 1) {
      setValidationError('Select a lease duration of at least 1 month.');
      return;
    }

    let parsedOfferedRent: number | undefined;
    if (offeredRent.trim()) {
      const sanitized = offeredRent.replace(/[^0-9.]/g, '');
      const num = parseFloat(sanitized);
      if (isNaN(num) || num <= 0) {
        setValidationError('Enter a valid positive offered rent amount, or leave it blank.');
        return;
      }
      parsedOfferedRent = num;
    }

    const payload: RentApplicationPayload = {
      proposed_move_in_date: trimmedDate,
      lease_duration_months: leaseDurationMonths,
      ...(parsedOfferedRent !== undefined ? { offered_rent: parsedOfferedRent } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };

    isSubmittingRef.current = true;
    try {
      const res = await applyForRent({
        property_id: targetPropertyId,
        body: payload,
      }).unwrap();

      if (!res || (res as any)?.error || (res as any)?.success === false) {
        const errorMsg =
          (res as any)?.error ||
          (res as any)?.message ||
          'Unable to submit tenancy application. Please try again.';
        setValidationError(errorMsg);
        modal.error({
          title: 'Application Failed',
          message: errorMsg,
        });
        return;
      }

      refetchApplications();
      modal.success({
        title: 'Application Submitted',
        message:
          res?.message ||
          'Your rental application has been sent to the host for review. You can track or manage it from this listing.',
      });
      router.back();
    } catch (err: any) {
      const errorMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        'Could not submit your application. Your details are saved—please check your connection and try again.';
      setValidationError(errorMsg);
      modal.error({
        title: 'Submission Error',
        message: errorMsg,
      });
    } finally {
      isSubmittingRef.current = false;
    }
  };

  if (isMissingPropertyId) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Apply for Rent" variant="light" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <EmptyState
            variant="empty"
            iconName="home-outline"
            title="Property Not Selected"
            subtitle="Open a rental listing first to submit an application."
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (isLoadingProperty && !property) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Apply for Rent" variant="light" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
          <Text style={styles.loadingLabel}>Loading property details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isPropertyError || !property) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Apply for Rent" variant="light" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <EmptyState
            variant="error"
            iconName="cloud-offline-outline"
            title="Unable to Load Property"
            subtitle="We couldn't verify this listing's details. Check your connection and try again."
            actionLabel="Retry"
            onAction={() => refetchProperty()}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (isListingUnavailable || isForSale) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Apply for Rent" variant="light" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <EmptyState
            variant="empty"
            iconName="ban-outline"
            title={
              isForSale
                ? 'Listed for Sale'
                : unavailableReason === 'sold'
                  ? 'Property Sold'
                  : unavailableReason === 'rented'
                    ? 'Property Rented'
                    : 'Listing Unavailable'
            }
            subtitle={
              isForSale
                ? 'This property is listed for sale. Rental applications are only accepted for rental listings.'
                : 'This property is no longer accepting new rental applications.'
            }
            actionLabel="Back to Listing"
            onAction={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (existingBlockingApplication) {
    const isDeclined =
      existingBlockingApplication.status === 'rejected' ||
      existingBlockingApplication.status === 'declined';
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Apply for Rent" variant="light" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <EmptyState
            variant="empty"
            iconName={isDeclined ? 'alert-circle-outline' : 'checkmark-circle-outline'}
            title={isDeclined ? 'Application Declined' : 'Application Already Submitted'}
            subtitle={
              isDeclined
                ? 'Your previous application for this property was declined. Return to the listing to view details.'
                : 'You already have an active application for this property. Return to the listing to view or manage it.'
            }
            actionLabel="Back to Listing"
            onAction={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const propertyImage =
    !imageError
      ? property.images?.[0] ||
        property.imageUrl ||
        (property as any)?.image ||
        (property as any)?.property_images?.[0]?.url ||
        null
      : null;

  const displayLocation =
    typeof property.location === 'string' && property.location.trim()
      ? property.location.trim()
      : property.address?.street
        ? `${property.address.street}, ${property.address.city || property.address.state || ''}`
        : property.address?.city || property.address?.state || '';

  const bottomBarPadding = Math.max(insets.bottom, SpacingScale.md);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      <ScreenHeader title="Apply for Rent" variant="light" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top + 56 : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 140 }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Property Context Summary Card */}
          <View style={styles.propertyCard}>
            {propertyImage ? (
              <Image
                source={{ uri: propertyImage }}
                style={styles.propertyThumbnail}
                onError={() => setImageError(true)}
              />
            ) : (
              <View style={styles.propertyThumbnailFallback}>
                <Ionicons name="home-outline" size={24} color={Palette.neutrals.silver} />
              </View>
            )}

            <View style={styles.propertyDetails}>
              <Text style={styles.propertyTitle} numberOfLines={2}>
                {property.title || 'Rental Listing'}
              </Text>
              {Boolean(displayLocation) && (
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={12} color={Palette.neutrals.ash} />
                  <Text style={styles.propertyLocation} numberOfLines={1}>
                    {displayLocation}
                  </Text>
                </View>
              )}
              {Boolean(property.price) && (
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Listed Rent:</Text>
                  <Text style={styles.priceAmount}>{property.price}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Inline Validation / Error Banner */}
          {Boolean(validationError) && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={Palette.semantic.error} />
              <Text style={styles.errorBannerText}>{validationError}</Text>
            </View>
          )}

          {/* Application Details Form */}
          <View style={styles.formCard}>
            <Text style={styles.sectionHeading} accessibilityRole="header">
              Lease Preferences
            </Text>
            <Text style={styles.sectionSubtitle}>
              Share your preferred move-in date and lease terms for the host to review.
            </Text>

            {/* Proposed Move-In Date */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Proposed Move-In Date</Text>
                <Text style={styles.requiredTag}>Required</Text>
              </View>
              <View style={styles.inputWithIcon}>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={Palette.primary.forestGreen}
                  style={styles.fieldIcon}
                />
                <TextInput
                  style={styles.textInputWithIcon}
                  value={proposedMoveInDate}
                  onChangeText={(val) => {
                    setProposedMoveInDate(val);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Palette.neutrals.silver}
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="Proposed move-in date in YYYY-MM-DD format"
                />
              </View>
              <Text style={styles.inputHint}>Format: YYYY-MM-DD (e.g. {defaultMoveInDate})</Text>
            </View>

            {/* Lease Duration (Months) */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Lease Duration</Text>
                <Text style={styles.requiredTag}>Required</Text>
              </View>
              <View style={styles.durationPillsRow}>
                {LEASE_DURATION_OPTIONS.map((months) => {
                  const isSelected = leaseDurationMonths === months;
                  return (
                    <TouchableOpacity
                      key={months}
                      style={[styles.durationPill, isSelected && styles.durationPillSelected]}
                      onPress={() => handleDurationSelect(months)}
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text
                        style={[
                          styles.durationPillText,
                          isSelected && styles.durationPillTextSelected,
                        ]}
                      >
                        {months} Months
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Offered Rent (Optional) */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Offered Rent (₦)</Text>
                <Text style={styles.optionalTag}>Optional</Text>
              </View>
              <View style={styles.inputWithIcon}>
                <Text style={styles.nairaPrefix}>₦</Text>
                <TextInput
                  style={styles.textInputWithIcon}
                  value={offeredRent}
                  onChangeText={(val) => {
                    setOfferedRent(val);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Leave blank to accept listed rent"
                  placeholderTextColor={Palette.neutrals.silver}
                  keyboardType="numeric"
                  accessibilityLabel="Optional offered rent in Naira"
                />
              </View>
              <Text style={styles.inputHint}>
                Propose a different amount only if you wish to negotiate the listed rent.
              </Text>
            </View>

            {/* Special Notes / Terms (Optional) */}
            <View style={[styles.inputGroup, styles.inputGroupLast]}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Notes for the Host</Text>
                <Text style={styles.optionalTag}>Optional</Text>
              </View>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Share move-in timing, occupant details, or questions..."
                placeholderTextColor={Palette.neutrals.silver}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                accessibilityLabel="Optional notes for the host"
              />
            </View>
          </View>

          {/* Reassuring No-Upfront-Charge Notice */}
          <View style={styles.noticeCard}>
            <Ionicons name="shield-checkmark-outline" size={18} color={Palette.primary.forestGreen} />
            <Text style={styles.noticeText}>
              Submitting an application is free. No rent payment is charged until your tenancy terms are accepted.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Safe-Area Aware Sticky Bottom Bar */}
      <View style={[styles.bottomBar, { paddingBottom: bottomBarPadding }]}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => router.back()}
          disabled={isSubmitting}
          activeOpacity={0.75}
          accessibilityRole="button"
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
          onPress={handleFormSubmit}
          disabled={isSubmitting}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
          ) : (
            <Text style={styles.submitBtnText}>Submit Application</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  centeredState: {
    flex: 1,
    backgroundColor: Surface.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.sm,
  },
  loadingLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  keyboardWrap: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    padding: SpacingScale.md,
    paddingBottom: SpacingScale.xl,
    gap: SpacingScale.md,
  },
  propertyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  propertyThumbnail: {
    width: 72,
    height: 72,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
  },
  propertyThumbnailFallback: {
    width: 72,
    height: 72,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyDetails: {
    flex: 1,
    gap: 3,
  },
  propertyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 15,
    lineHeight: 20,
    color: Palette.neutrals.ink,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  propertyLocation: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  priceLabel: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  priceAmount: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.forestGreen,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  errorBannerText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 13,
    lineHeight: 18,
    color: '#991B1B',
    flex: 1,
  },
  formCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  sectionHeading: {
    ...Typography.h4,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginBottom: 2,
  },
  sectionSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 13,
    lineHeight: 19,
    color: Palette.neutrals.ash,
    marginBottom: SpacingScale.md,
  },
  inputGroup: {
    marginBottom: SpacingScale.md,
  },
  inputGroupLast: {
    marginBottom: 0,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  inputLabel: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  requiredTag: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.forestGreen,
  },
  optionalTag: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  textInput: {
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    minHeight: TouchTarget.min,
    ...Typography.bodyS,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    minHeight: TouchTarget.min,
  },
  fieldIcon: {
    marginRight: SpacingScale.sm,
  },
  nairaPrefix: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.primary.forestGreen,
    marginRight: SpacingScale.xs,
  },
  textInputWithIcon: {
    flex: 1,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    ...Typography.bodyS,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  textArea: {
    minHeight: 96,
    paddingTop: 12,
  },
  inputHint: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 5,
  },
  durationPillsRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  durationPill: {
    flex: 1,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    backgroundColor: Surface.card,
  },
  durationPillSelected: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Palette.primary.forestGreen,
  },
  durationPillText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  durationPillTextSelected: {
    color: Palette.neutrals.white,
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  noticeText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12.5,
    color: Palette.primary.darkGreen,
    flex: 1,
    lineHeight: 18,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingTop: 12,
    backgroundColor: Surface.card,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  cancelBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  submitBtn: {
    flex: 2,
    minHeight: 48,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
});
