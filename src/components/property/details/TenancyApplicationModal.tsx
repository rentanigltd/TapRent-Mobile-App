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
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.keyboardWrap}
            >
              <View style={styles.modalCard}>
                {/* Header */}
                <View style={styles.header}>
                  <View style={styles.headerTitleRow}>
                    <View style={styles.iconCircle}>
                      <Ionicons name="document-text" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.headerTitle}>Apply for Rent</Text>
                      <Text style={styles.headerSubtitle} numberOfLines={1}>
                        {property?.title || 'Tenancy Application'}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={onClose}
                    style={styles.closeBtn}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel="Close application modal"
                  >
                    <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
                  </TouchableOpacity>
                </View>

                {/* Scrollable Form Body */}
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.formContent}
                  keyboardShouldPersistTaps="handled"
                >
                  {/* Property Listed Price Summary */}
                  {Boolean(property?.price) && (
                    <View style={styles.priceSummaryBox}>
                      <Text style={styles.priceSummaryLabel}>Listed Rent</Text>
                      <Text style={styles.priceSummaryValue}>{property?.price}</Text>
                    </View>
                  )}

                  {/* Validation Error Alert */}
                  {Boolean(validationError) && (
                    <View style={styles.errorBanner}>
                      <Ionicons name="alert-circle" size={16} color="#DC2626" />
                      <Text style={styles.errorBannerText}>{validationError}</Text>
                    </View>
                  )}

                  {/* Proposed Move-in Date */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>
                      Proposed Move-In Date <Text style={styles.requiredAsterisk}>*</Text>
                    </Text>
                    <TextInput
                      style={styles.textInput}
                      value={proposedMoveInDate}
                      onChangeText={setProposedMoveInDate}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={Palette.neutrals.ash}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <Text style={styles.inputHint}>Format: YYYY-MM-DD (e.g. {defaultMoveInDate})</Text>
                  </View>

                  {/* Lease Duration (Months) */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>
                      Lease Duration (Months) <Text style={styles.requiredAsterisk}>*</Text>
                    </Text>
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
                    <Text style={styles.inputLabel}>Offered Rent (₦) (Optional)</Text>
                    <TextInput
                      style={styles.textInput}
                      value={offeredRent}
                      onChangeText={setOfferedRent}
                      placeholder="Leave blank to accept listed rent"
                      placeholderTextColor={Palette.neutrals.ash}
                      keyboardType="numeric"
                    />
                    <Text style={styles.inputHint}>
                      Optionally propose a negotiated rent amount for the landlord to review.
                    </Text>
                  </View>

                  {/* Special Notes / Terms */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Notes / Terms (Optional)</Text>
                    <TextInput
                      style={[styles.textInput, styles.textArea]}
                      value={notes}
                      onChangeText={setNotes}
                      placeholder="e.g. Move-in timing, pet details, or specific preferences..."
                      placeholderTextColor={Palette.neutrals.ash}
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                    />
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
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.md,
  },
  keyboardWrap: {
    width: '100%',
    maxWidth: 420,
  },
  modalCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    maxHeight: '90%',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 17,
  },
  headerSubtitle: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  formContent: {
    padding: SpacingScale.lg,
    gap: 14,
  },
  priceSummaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  priceSummaryLabel: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  priceSummaryValue: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
  },
  errorBannerText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#B91C1C',
    flex: 1,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  requiredAsterisk: {
    color: '#EF4444',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  textArea: {
    minHeight: 70,
    paddingTop: 10,
  },
  inputHint: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  durationPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  durationPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationPillSelected: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Palette.primary.paleGreen,
  },
  durationPillText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  durationPillTextSelected: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  cancelBtnText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  submitBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
