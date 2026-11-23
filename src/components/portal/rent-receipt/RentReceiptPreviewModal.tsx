import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { AppButton } from '@/components/ui/app-button';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { LandlordTenantItem } from '@/types/landlord';
import {
  parseCurrencyAmount,
  RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS,
  RENT_RECEIPT_PAYMENT_METHOD_OPTIONS,
  RentReceiptFormValues,
} from '@/utils/rentReceiptForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface RentReceiptPreviewModalProps {
  visible: boolean;
  values: RentReceiptFormValues;
  selectedTenancy: LandlordTenantItem | null;
  isSubmitting: boolean;
  onEdit: () => void;
  onConfirm: () => void;
}

function formatPreviewCurrency(raw: string): string {
  const parsed = parseCurrencyAmount(raw);
  if (parsed === null || Number.isNaN(parsed)) return raw.trim() || '—';
  return `₦${parsed.toLocaleString()}`;
}

export function RentReceiptPreviewModal({
  visible,
  values,
  selectedTenancy,
  isSubmitting,
  onEdit,
  onConfirm,
}: RentReceiptPreviewModalProps) {
  const paymentMethodLabel =
    values.paymentMethod === 'other' && values.paymentMethodOther.trim()
      ? values.paymentMethodOther.trim()
      : RENT_RECEIPT_PAYMENT_METHOD_OPTIONS.find(
          (o) => o.value === values.paymentMethod
        )?.label || values.paymentMethod;

  const appliedToLabel =
    values.amountAppliedTo === 'other' && values.amountAppliedToOther.trim()
      ? values.amountAppliedToOther.trim()
      : RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS.find(
          (o) => o.value === values.amountAppliedTo
        )?.label || values.amountAppliedTo;

  const tenantDisplayName =
    values.mode === 'tenancy'
      ? selectedTenancy?.tenant_name || values.tenantName || 'Linked Tenancy Tenant'
      : values.tenantName.trim();

  const propertyDisplayAddress =
    values.mode === 'tenancy'
      ? selectedTenancy?.property_address ||
        selectedTenancy?.property_title ||
        values.rentalPropertyAddress ||
        'Linked Tenancy Property'
      : values.rentalPropertyAddress.trim();

  const hasOutstandingBalance =
    values.outstandingBalance.trim() !== '' &&
    parseCurrencyAmount(values.outstandingBalance) !== null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={isSubmitting ? undefined : onEdit}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onEdit}
            disabled={isSubmitting}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Back to edit receipt details"
          >
            <Ionicons name="arrow-back" size={20} color={Palette.neutrals.ink} />
          </TouchableOpacity>
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Pre-Issue Receipt Preview
            </Text>
            <Text style={styles.headerSub} numberOfLines={1}>
              Draft review before issuance
            </Text>
          </View>
          <View style={styles.draftBadge}>
            <Text style={styles.draftBadgeText}>DRAFT</Text>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Draft Disclaimer Banner */}
          <View style={styles.draftNotice}>
            <Ionicons name="information-circle-outline" size={18} color="#B45309" />
            <Text style={styles.draftNoticeText}>
              This is a pre-issue review of your entered details — not an official receipt or server PDF yet. Official receipt number and verification hash will be assigned by the server once you confirm.
            </Text>
          </View>

          {/* Receipt Preview Card */}
          <View style={styles.receiptCard}>
            <View style={styles.receiptBanner}>
              <Text style={styles.receiptEyebrow}>RENT PAYMENT RECEIPT (DRAFT)</Text>
              <Text style={styles.receiptAmount}>
                {formatPreviewCurrency(values.amountPaid)}
              </Text>
              <Text style={styles.receiptSubMeta}>
                Applied to: {appliedToLabel}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Parties & Property</Text>
              <PreviewRow label="Mode" value={values.mode === 'tenancy' ? 'Active Tenancy' : 'Manual Entry'} />
              {Boolean(tenantDisplayName) && (
                <PreviewRow label="Tenant" value={tenantDisplayName} />
              )}
              {Boolean(values.tenantEmail.trim()) && (
                <PreviewRow label="Tenant Email" value={values.tenantEmail.trim()} />
              )}
              {Boolean(values.tenantPhone.trim()) && (
                <PreviewRow label="Tenant Phone" value={values.tenantPhone.trim()} />
              )}
              {Boolean(propertyDisplayAddress) && (
                <PreviewRow label="Property" value={propertyDisplayAddress} />
              )}
              {Boolean(values.unitNumber.trim()) && (
                <PreviewRow label="Unit" value={values.unitNumber.trim()} />
              )}
              {Boolean(values.landlordName.trim()) && (
                <PreviewRow label="Landlord / Issuer" value={values.landlordName.trim()} />
              )}
              {Boolean(values.companyName.trim()) && (
                <PreviewRow label="Company" value={values.companyName.trim()} />
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Details</Text>
              <PreviewRow label="Amount Paid" value={formatPreviewCurrency(values.amountPaid)} highlight />
              <PreviewRow label="Payment Date" value={values.paymentDate.trim() || '—'} />
              <PreviewRow label="Payment Method" value={paymentMethodLabel} />
              {Boolean(values.paymentReference.trim()) && (
                <PreviewRow label="Reference" value={values.paymentReference.trim()} />
              )}
              {Boolean(values.periodStart.trim() || values.periodEnd.trim()) && (
                <PreviewRow
                  label="Rent Period"
                  value={`${values.periodStart.trim() || '—'} to ${values.periodEnd.trim() || '—'}`}
                />
              )}
              {Boolean(values.dueDate.trim()) && (
                <PreviewRow label="Due Date" value={values.dueDate.trim()} />
              )}
              {hasOutstandingBalance && (
                <PreviewRow
                  label="Outstanding Balance"
                  value={formatPreviewCurrency(values.outstandingBalance)}
                />
              )}
              <PreviewRow
                label="Email Copy to Tenant"
                value={values.sendEmail ? 'Requested' : 'No'}
              />
            </View>
          </View>
        </ScrollView>

        {/* Footer Actions */}
        <View style={styles.footer}>
          <View style={styles.footerBtnRow}>
            <View style={styles.footerBtnHalf}>
              <AppButton
                title="Edit Details"
                variant="outline"
                onPress={onEdit}
                disabled={isSubmitting}
              />
            </View>
            <View style={styles.footerBtnHalf}>
              <AppButton
                title={isSubmitting ? 'Issuing...' : 'Confirm & Issue Receipt'}
                onPress={onConfirm}
                loading={isSubmitting}
                disabled={isSubmitting}
              />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function PreviewRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, highlight && styles.rowValueHighlight]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    backgroundColor: Palette.neutrals.white,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
    gap: 10,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  headerSub: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  draftBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  draftBadgeText: {
    fontFamily: 'P700',
    fontSize: 10,
    color: '#92400E',
    letterSpacing: 0.6,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SpacingScale.md,
    gap: SpacingScale.md,
    paddingBottom: SpacingScale.xl,
  },
  draftNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 12,
  },
  draftNoticeText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: '#92400E',
    fontSize: 11.5,
    lineHeight: 17,
    flex: 1,
  },
  receiptCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    overflow: 'hidden',
  },
  receiptBanner: {
    backgroundColor: C.green,
    padding: SpacingScale.md,
    alignItems: 'center',
    gap: 4,
  },
  receiptEyebrow: {
    fontFamily: 'P700',
    fontSize: 10,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.8,
  },
  receiptAmount: {
    fontFamily: 'P700',
    fontSize: 26,
    color: Palette.neutrals.white,
  },
  receiptSubMeta: {
    fontFamily: 'P500',
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
  },
  section: {
    padding: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 8,
  },
  sectionTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 11,
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  rowLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  rowValue: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 12.5,
    textAlign: 'right',
    flex: 1,
    flexShrink: 1,
  },
  rowValueHighlight: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  footer: {
    backgroundColor: Palette.neutrals.white,
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.border,
    padding: SpacingScale.md,
  },
  footerBtnRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  footerBtnHalf: {
    flex: 1,
  },
});

