import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { Property } from '@/types/property';
import { RentApplicationPayload } from '@/types/tenant';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

interface TenancyApplicationModalProps {
  visible: boolean;
  onClose: () => void;
  property: Property | null;
  onSubmit: (payload: RentApplicationPayload) => Promise<void>;
  isSubmitting?: boolean;
}

const LEASE_DURATION_OPTIONS = [6, 12, 24];

export const TenancyApplicationModal: React.FC<TenancyApplicationModalProps> = ({
  visible,
  onClose,
  property,
  onSubmit,
  isSubmitting = false,
}) => {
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

    // Validate proposed_move_in_date
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!proposedMoveInDate.trim() || !dateRegex.test(proposedMoveInDate.trim())) {
      setValidationError('Please specify a valid move-in date in YYYY-MM-DD format.');
      return;
    }

    const [year, month, day] = proposedMoveInDate.split('-').map(Number);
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
      proposed_move_in_date: proposedMoveInDate.trim(),
      lease_duration_months: leaseDurationMonths,
      ...(parsedOfferedRent !== undefined ? { offered_rent: parsedOfferedRent } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };

    await onSubmit(payload);
  };

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.fullScreenWrapper}>
        {/* Top Header Bar */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.backBtn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Close application"
          >
            <Ionicons name="arrow-back" size={24} color={Palette.neutrals.ink} />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Apply for Rent</Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {property?.title || 'Tenancy Application'}
            </Text>
          </View>

          <View style={styles.headerRightSpacer} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardWrap}
        >
          {/* Scrollable Form Body */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Property Listed Price Summary */}
            {Boolean(property?.price) && (
              <View style={styles.priceSummaryBox}>
                <View>
                  <Text style={styles.priceSummaryLabel}>Listed Rent</Text>
                  <Text style={styles.priceSummarySubtitle}>
                    {typeof property?.location === 'string' && property.location
                      ? property.location
                      : property?.address?.city || property?.address?.state || 'Verified Property'}
                  </Text>
                </View>
                <Text style={styles.priceSummaryValue}>{property?.price}</Text>
              </View>
            )}

            {/* Validation Error Alert */}
            {Boolean(validationError) && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color="#DC2626" />
                <Text style={styles.errorBannerText}>{validationError}</Text>
              </View>
            )}

            {/* Form Section Box */}
            <View style={styles.formSectionBox}>
              {/* Proposed Move-in Date */}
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
                    style={{ marginRight: 8 }}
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

            {/* Terms notice */}
            <View style={styles.noticeBox}>
              <Ionicons name="shield-checkmark-outline" size={20} color={Palette.primary.darkGreen} />
              <Text style={styles.noticeText}>
                Applications are submitted directly to the verified landlord. No payment is required
                until terms are accepted.
              </Text>
            </View>
          </ScrollView>

          {/* Footer Action Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              disabled={isSubmitting}
              activeOpacity={0.75}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
              onPress={handleFormSubmit}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
              ) : (
                <Text style={styles.submitBtnText}>Submit Application</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fullScreenWrapper: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  keyboardWrap: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingTop: Platform.OS === 'ios' ? 54 : SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    backgroundColor: Palette.neutrals.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SpacingScale.xs,
  },
  headerTitle: {
    ...Typography.bodyL,
    fontWeight: '700',
    color: Palette.neutrals.ink,
  },
  headerSubtitle: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  headerRightSpacer: {
    width: 40,
  },
  formContent: {
    padding: SpacingScale.md,
    paddingBottom: SpacingScale.xl,
    gap: 14,
  },
  priceSummaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  priceSummaryLabel: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
  },
  priceSummarySubtitle: {
    ...Typography.bodyM,
    fontWeight: '600',
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  priceSummaryValue: {
    ...Typography.bodyL,
    fontWeight: '700',
    color: Palette.primary.darkGreen,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    padding: SpacingScale.sm,
  },
  errorBannerText: {
    ...Typography.caption,
    fontWeight: '500',
    color: '#991B1B',
    flex: 1,
  },
  formSectionBox: {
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
    gap: 14,
  },
  inputGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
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
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: SpacingScale.sm,
  },
  textInputWithIcon: {
    flex: 1,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    ...Typography.bodyM,
    color: Palette.neutrals.ink,
  },
  nairaPrefix: {
    ...Typography.bodyM,
    fontWeight: '700',
    color: Palette.primary.darkGreen,
    marginRight: SpacingScale.xs,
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
  textArea: {
    minHeight: 88,
    paddingTop: 10,
  },
  inputHint: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 2,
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
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: SpacingScale.sm,
    gap: SpacingScale.xs,
  },
  noticeText: {
    ...Typography.caption,
    color: '#166534',
    flex: 1,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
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
