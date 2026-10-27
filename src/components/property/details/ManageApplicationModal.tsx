import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { Property } from '@/types/property';
import { RentApplicationData } from '@/types/tenant';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ManageApplicationModalProps {
  visible: boolean;
  onClose: () => void;
  property: Property | null;
  application: RentApplicationData | null;
  onWithdraw: (
    reason?: string,
    targetId?: string
  ) => Promise<{ success: boolean; message?: string }>;
  isWithdrawing?: boolean;
}

export const ManageApplicationModal: React.FC<ManageApplicationModalProps> = ({
  visible,
  onClose,
  property,
  application,
  onWithdraw,
  isWithdrawing = false,
}) => {
  const insets = useSafeAreaInsets();
  const [withdrawalReason, setWithdrawalReason] = useState('');
  const [showConfirmStep, setShowConfirmStep] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const status = (application?.status || 'pending').toLowerCase();
  const isPending = status === 'pending';
  const isAccepted = status === 'accepted';
  const isDeclined = status === 'rejected' || status === 'declined';
  const isWithdrawn = status === 'withdrawn' || status === 'cancelled';

  const busy = isSubmitting || isWithdrawing;

  const handleWithdrawPress = async () => {
    if (!showConfirmStep) {
      setActionError(null);
      setShowConfirmStep(true);
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const targetId =
      application?.id ||
      (application as any)?._id ||
      (application as any)?.application_id ||
      (application as any)?.tenancy_application_id;

    try {
      const result = await onWithdraw(withdrawalReason, targetId);
      console.log('Withdrawal result:', result);
      if (result.success) {
        setShowConfirmStep(false);
        setWithdrawalReason('');
        setActionError(null);
        Keyboard.dismiss();
        onClose();
      } else {
        setActionError(result.message || 'Failed to cancel application. Please try again.');
      }
    } catch (err: any) {
      console.log('Withdrawal error:', err);
      setActionError(err?.message || 'An unexpected error occurred while cancelling.');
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

  const formattedDate = application?.created_at
    ? new Date(application.created_at).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
    : 'Recent';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleModalClose}
    >
      <View style={styles.modalOverlay}>
        {/* Semi-transparent backdrop - tap to dismiss */}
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
                <Text style={styles.headerTitle}>Tenancy Application</Text>
              </View>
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

            {/* Scrollable Content */}
            <ScrollView
              style={styles.body}
              contentContainerStyle={styles.bodyContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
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
                <Text style={styles.propertyTitle} numberOfLines={2}>
                  {property?.title || application?.property_title || 'Rental Listing'}
                </Text>
                <Text style={styles.propertyLocation} numberOfLines={1}>
                  {property?.location ||
                    application?.property_address ||
                    'Property Location'}
                </Text>

                <View style={styles.statusRow}>
                  <View
                    style={[
                      styles.statusBadge,
                      isPending
                        ? styles.statusBadgePending
                        : isAccepted
                          ? styles.statusBadgeAccepted
                          : isDeclined
                            ? styles.statusBadgeDeclined
                            : styles.statusBadgeWithdrawn,
                    ]}
                  >
                    <Ionicons
                      name={
                        isPending
                          ? 'time-outline'
                          : isAccepted
                            ? 'checkmark-circle-outline'
                            : isDeclined
                              ? 'close-circle-outline'
                              : 'alert-circle-outline'
                      }
                      size={14}
                      color={
                        isPending
                          ? '#D97706'
                          : isAccepted
                            ? Palette.semantic.successGreen
                            : isDeclined
                              ? Palette.semantic.error
                              : Palette.neutrals.ash
                      }
                    />
                    <Text
                      style={[
                        styles.statusBadgeText,
                        isPending
                          ? styles.statusBadgeTextPending
                          : isAccepted
                            ? styles.statusBadgeTextAccepted
                            : isDeclined
                              ? styles.statusBadgeTextDeclined
                              : styles.statusBadgeTextWithdrawn,
                      ]}
                    >
                      {isPending
                        ? 'Pending Review'
                        : isAccepted
                          ? 'Application Accepted'
                          : isDeclined
                            ? 'Declined by Landlord'
                            : 'Withdrawn'}
                    </Text>
                  </View>
                  <Text style={styles.submissionDate}>
                    Submitted: {formattedDate}
                  </Text>
                </View>
              </View>

              {/* Application Details Summary */}
              <View style={styles.detailsCard}>
                <Text style={styles.detailsCardTitle}>Application Terms</Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Proposed Move-in:</Text>
                  <Text style={styles.detailValue}>
                    {application?.proposed_move_in_date || 'Standard / Flexible'}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Lease Duration:</Text>
                  <Text style={styles.detailValue}>
                    {application?.lease_duration_months
                      ? `${application.lease_duration_months} Months`
                      : '12 Months (Default)'}
                  </Text>
                </View>

                {application?.offered_rent ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Offered Rent:</Text>
                    <Text style={styles.detailValue}>
                      ₦{Number(application.offered_rent).toLocaleString()}
                    </Text>
                  </View>
                ) : null}

                {application?.notes ? (
                  <View
                    style={[
                      styles.detailRow,
                      { flexDirection: 'column', alignItems: 'flex-start', gap: 4 },
                    ]}
                  >
                    <Text style={styles.detailLabel}>Notes to Landlord:</Text>
                    <Text style={styles.notesText}>{application.notes}</Text>
                  </View>
                ) : null}
              </View>

              {/* Guidance / Status Banners */}
              {isPending && !showConfirmStep && (
                <View style={styles.guidanceBox}>
                  <Ionicons
                    name="information-circle-outline"
                    size={18}
                    color={Palette.primary.forestGreen}
                  />
                  <Text style={styles.guidanceText}>
                    Your application has been received. You can withdraw your
                    application at any time before the landlord reviews and
                    makes a decision.
                  </Text>
                </View>
              )}

              {isAccepted && (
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
                    Congratulations! Your tenancy application has been approved.
                    Contact the landlord to finalize your tenancy agreement.
                  </Text>
                </View>
              )}

              {/* Withdrawal Confirmation & Reason Input */}
              {isPending && showConfirmStep && (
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
              {isPending ? (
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
  },
  headerTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 16,
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    maxHeight: 460,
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
    marginTop: SpacingScale.sm,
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
  notesText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    fontStyle: 'italic',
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
