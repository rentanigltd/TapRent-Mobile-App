import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import { useGetPropertyByIdQuery } from '@/services/propertiesApi';
import { useApplyForRentMutation, useGetTenantApplicationsQuery } from '@/services/tenantApi';
import { RentApplicationPayload } from '@/types/tenant';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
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
  const { toast, modal } = useToast();

  const {
    data: property,
    isLoading: isLoadingProperty,
  } = useGetPropertyByIdQuery(propertyId || '', {
    skip: !propertyId,
  });

  const [applyForRent, { isLoading: isSubmitting }] = useApplyForRentMutation();
  const { refetch: refetchApplications } = useGetTenantApplicationsQuery();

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

  const handleDurationSelect = (months: number) => {
    setLeaseDurationMonths(months);
  };

  const handleFormSubmit = async () => {
    setValidationError(null);

    if (!propertyId && !property?.id) {
      setValidationError('Missing property information.');
      return;
    }

    // Validate proposed_move_in_date
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const trimmedDate = proposedMoveInDate.trim();
    if (!trimmedDate || !dateRegex.test(trimmedDate)) {
      setValidationError('Please specify a valid move-in date in YYYY-MM-DD format.');
      return;
    }

    const [year, month, day] = trimmedDate.split('-').map(Number);
    const moveInDateObj = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (moveInDateObj < today) {
      setValidationError('Proposed move-in date cannot be in the past.');
      return;
    }

    if (!leaseDurationMonths || leaseDurationMonths < 1) {
      setValidationError('Please select a valid lease duration of at least 1 month.');
      return;
    }

    let parsedOfferedRent: number | undefined;
    if (offeredRent.trim()) {
      const sanitized = offeredRent.replace(/[^0-9.]/g, '');
      const num = parseFloat(sanitized);
      if (isNaN(num) || num <= 0) {
        setValidationError('Please enter a valid positive offered rent amount, or leave blank.');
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

    try {
      const targetId = propertyId || property!.id;
      const res = await applyForRent({
        property_id: targetId,
        body: payload,
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        const errorMsg =
          (res as any)?.error ||
          (res as any)?.message ||
          'Unable to submit tenancy application.';
        setValidationError(errorMsg);
        modal.error({
          title: 'Application Failed',
          message: errorMsg,
        });
        return;
      }

      refetchApplications();
      modal.success({
        title: 'Application Submitted 🎉',
        message:
          res?.message ||
          'Your tenancy application has been submitted successfully! The landlord will review your request.',
      });
      router.back();
    } catch (err: any) {
      const errorMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        'Failed to submit application. Please check your network and try again.';
      setValidationError(errorMsg);
      modal.error({
        title: 'Submission Error',
        message: errorMsg,
      });
    }
  };

  const propertyImage =
    property?.images?.[0] ||
    property?.imageUrl ||
    (property as any)?.image ||
    (property as any)?.property_images?.[0]?.url ||
    null;

  const displayLocation =
    typeof property?.location === 'string' && property.location
      ? property.location
      : property?.address?.street
      ? `${property.address.street}, ${property.address.city || property.address.state || ''}`
      : property?.address?.city || property?.address?.state || 'Verified Property';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color={Palette.neutrals.ink} />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>Apply for Rent</Text>
          <Text style={styles.topBarSubtitle} numberOfLines={1}>
            {property?.title || 'Tenancy Application'}
          </Text>
        </View>

        <View style={styles.topBarRightPlaceholder} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Property Summary Header Card */}
          <View style={styles.propertyCard}>
            {propertyImage ? (
              <Image source={{ uri: propertyImage }} style={styles.propertyThumbnail} />
            ) : (
              <View style={styles.propertyThumbnailFallback}>
                <Ionicons name="home-outline" size={24} color={Palette.primary.darkGreen} />
              </View>
            )}

            <View style={styles.propertyDetails}>
              <Text style={styles.propertyTitle} numberOfLines={1}>
                {property?.title || 'Rental Listing'}
              </Text>
              <Text style={styles.propertyLocation} numberOfLines={1}>
                <Ionicons name="location-outline" size={12} color={Palette.neutrals.ash} />{' '}
                {displayLocation}
              </Text>

              {Boolean(property?.price) && (
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Listed Rent: </Text>
                  <Text style={styles.priceAmount}>{property?.price}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Validation Error Banner */}
          {Boolean(validationError) && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color="#DC2626" />
              <Text style={styles.errorBannerText}>{validationError}</Text>
            </View>
          )}

          {/* Form Card */}
          <View style={styles.formCard}>
            <Text style={styles.sectionHeading}>Application Details</Text>
            <Text style={styles.sectionSubtitle}>
              Please provide your preferred lease terms for the landlord to review.
            </Text>

            {/* Proposed Move-In Date */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Proposed Move-In Date</Text>
                <Text style={styles.requiredAsterisk}>*</Text>
              </View>
              <View style={styles.inputWithIcon}>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={Palette.primary.darkGreen}
                  style={styles.fieldIcon}
                />
                <TextInput
                  style={styles.textInputWithIcon}
                  value={proposedMoveInDate}
                  onChangeText={setProposedMoveInDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Palette.neutrals.ash}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              <Text style={styles.inputHint}>Format: YYYY-MM-DD (e.g. {defaultMoveInDate})</Text>
            </View>

            {/* Lease Duration (Months) */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Lease Duration (Months)</Text>
                <Text style={styles.requiredAsterisk}>*</Text>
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
                    >
                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color={Palette.primary.darkGreen}
                          style={{ marginRight: 4 }}
                        />
                      )}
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

            {/* Offered Rent (Negotiated Amount) */}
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
                  onChangeText={setOfferedRent}
                  placeholder="Leave blank to accept listed rent"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
              <Text style={styles.inputHint}>
                Optionally propose a negotiated rent amount for the landlord to review.
              </Text>
            </View>

            {/* Special Notes / Terms */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Notes / Terms</Text>
                <Text style={styles.optionalTag}>Optional</Text>
              </View>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Move-in timing, pet details, or specific preferences..."
                placeholderTextColor={Palette.neutrals.ash}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Transparent Notice Card */}
          <View style={styles.noticeCard}>
            <Ionicons name="shield-checkmark-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.noticeText}>
              Applications are submitted directly to the verified landlord. You are not charged any
              rental payments until your tenancy terms are accepted.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Sticky Bottom Actions Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => router.back()}
          disabled={isSubmitting}
          activeOpacity={0.75}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
          onPress={handleFormSubmit}
          disabled={isSubmitting || isLoadingProperty}
          activeOpacity={0.85}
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
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    backgroundColor: Palette.neutrals.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SpacingScale.xs,
  },
  topBarTitle: {
    ...Typography.bodyL,
    fontWeight: '700',
    color: Palette.neutrals.ink,
  },
  topBarSubtitle: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  topBarRightPlaceholder: {
    width: 40,
  },
  keyboardWrap: {
    flex: 1,
  },
  scrollContent: {
    padding: SpacingScale.md,
    paddingBottom: SpacingScale.xl,
  },
  propertyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.sm,
    marginBottom: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  propertyThumbnail: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
  },
  propertyThumbnailFallback: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyDetails: {
    flex: 1,
    marginLeft: SpacingScale.sm,
  },
  propertyTitle: {
    ...Typography.bodyM,
    fontWeight: '700',
    color: Palette.neutrals.ink,
    marginBottom: 2,
  },
  propertyLocation: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceLabel: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
  },
  priceAmount: {
    ...Typography.caption,
    fontWeight: '700',
    color: Palette.primary.darkGreen,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    padding: SpacingScale.sm,
    marginBottom: SpacingScale.md,
    gap: SpacingScale.xs,
  },
  errorBannerText: {
    ...Typography.caption,
    color: '#991B1B',
    flex: 1,
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: SpacingScale.md,
  },
  sectionHeading: {
    ...Typography.bodyM,
    fontWeight: '700',
    color: Palette.neutrals.ink,
    marginBottom: 2,
  },
  sectionSubtitle: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    marginBottom: SpacingScale.md,
  },
  inputGroup: {
    marginBottom: SpacingScale.md,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SpacingScale.xs,
  },
  inputLabel: {
    ...Typography.caption,
    fontWeight: '600',
    color: Palette.neutrals.ink,
  },
  requiredAsterisk: {
    color: '#DC2626',
    marginLeft: 3,
    fontWeight: '700',
  },
  optionalTag: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    marginLeft: 6,
    fontSize: 11,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    ...Typography.bodyM,
    color: Palette.neutrals.ink,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: SpacingScale.sm,
  },
  fieldIcon: {
    marginRight: SpacingScale.xs,
  },
  nairaPrefix: {
    ...Typography.bodyM,
    fontWeight: '700',
    color: Palette.primary.darkGreen,
    marginRight: SpacingScale.xs,
  },
  textInputWithIcon: {
    flex: 1,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    ...Typography.bodyM,
    color: Palette.neutrals.ink,
  },
  textArea: {
    minHeight: 88,
    paddingTop: 10,
  },
  inputHint: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 4,
  },
  durationPillsRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  durationPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: Palette.neutrals.white,
  },
  durationPillSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: '#ECFDF5',
  },
  durationPillText: {
    ...Typography.caption,
    fontWeight: '600',
    color: Palette.neutrals.charcoal,
  },
  durationPillTextSelected: {
    color: Palette.primary.darkGreen,
    fontWeight: '700',
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: SpacingScale.sm,
    gap: SpacingScale.xs,
    marginBottom: SpacingScale.md,
  },
  noticeText: {
    ...Typography.caption,
    color: '#166534',
    flex: 1,
    lineHeight: 18,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.sm,
    backgroundColor: Palette.neutrals.white,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: SpacingScale.sm,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.neutrals.white,
  },
  cancelBtnText: {
    ...Typography.bodyM,
    fontWeight: '600',
    color: Palette.neutrals.ink,
  },
  submitBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    ...Typography.bodyM,
    fontWeight: '700',
    color: Palette.neutrals.white,
  },
});
