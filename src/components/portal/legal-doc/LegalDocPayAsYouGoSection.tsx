import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, Radii, SpacingScale, Surface } from '@/constants/theme';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { useGetDocumentPricingQuery } from '@/services/documentsApi';
import { useGetWalletQuery } from '@/services/walletApi';
import { LegalDocPaymentMethod, LegalDocPricingQuote } from '@/types/documents';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export type PaidLegalDocumentType =
  | 'residential_tenancy_agreement'
  | 'notice_to_quit'
  | 'notice_of_owners_intention'
  | 'final_notice_to_vacate';

export interface LegalDocStatePickerProps {
  value: string;
  onSelect: (state: string) => void;
  label?: string;
}

/**
 * Step 2 of Legal Compliance Sequence:
 * Dropdown selector for the Nigerian state of the property (never free-text).
 */
export const LegalDocStatePicker: React.FC<LegalDocStatePickerProps> = React.memo(
  ({ value, onSelect, label = 'Property State (Governing Jurisdiction) *' }) => {
    const { statesList, isLoadingStates } = useLocationPicker(value);

    return (
      <View style={styles.stateCard}>
        <LocationPicker
          label={label}
          placeholder="Select property state"
          value={value}
          options={statesList}
          isLoading={isLoadingStates}
          onSelect={onSelect}
        />
        <Text style={styles.stateHint}>
          Legal fees and statutory notice rules are determined by the state where the property is located.
        </Text>
      </View>
    );
  }
);
LegalDocStatePicker.displayName = 'LegalDocStatePicker';

export interface LegalDocPayAsYouGoCardProps {
  documentType: PaidLegalDocumentType;
  selectedState: string;
  paymentMethod: LegalDocPaymentMethod;
  onSelectPaymentMethod: (method: LegalDocPaymentMethod) => void;
  disclaimerAcknowledged: boolean;
  onToggleDisclaimer: () => void;
  onQuoteLoaded?: (quote: LegalDocPricingQuote | null) => void;
}

/**
 * Steps 4 & 5 of Legal Compliance Sequence:
 * 4. Itemized split-fee quote (Legal Practitioner Fee + Platform Convenience Fee — never combined)
 *    + Payment method selector (Paystack vs TAPRENT Wallet).
 * 5. Mandatory TapRent non-law-firm disclaimer checkbox.
 */
export const LegalDocPayAsYouGoCard: React.FC<LegalDocPayAsYouGoCardProps> = React.memo(
  ({
    documentType,
    selectedState,
    paymentMethod,
    onSelectPaymentMethod,
    disclaimerAcknowledged,
    onToggleDisclaimer,
    onQuoteLoaded,
  }) => {
    const trimmedState = selectedState.trim();
    const {
      data: pricingRes,
      isLoading: isLoadingPricing,
      isFetching: isFetchingPricing,
      isError: isPricingError,
      refetch: refetchPricing,
    } = useGetDocumentPricingQuery(
      { document_type: documentType, state: trimmedState || undefined },
      { skip: !trimmedState }
    );

    const quote: LegalDocPricingQuote | null = pricingRes?.data ?? null;

    useEffect(() => {
      onQuoteLoaded?.(quote);
    }, [quote, onQuoteLoaded]);

    const { data: walletRes, isLoading: isLoadingWallet } = useGetWalletQuery(undefined, {
      refetchOnMountOrArgChange: true,
    });

    const walletBalance = walletRes?.data?.wallet?.available_balance ?? 0;
    const isWalletFrozen = Boolean(walletRes?.data?.wallet?.is_frozen);
    const totalAmount = quote?.total_amount ?? 0;
    const canPayWithWallet =
      totalAmount > 0 && !isWalletFrozen && walletBalance >= totalAmount;

    useEffect(() => {
      if (paymentMethod === 'wallet' && !isLoadingWallet && quote && !canPayWithWallet) {
        onSelectPaymentMethod('paystack');
      }
    }, [paymentMethod, isLoadingWallet, quote, canPayWithWallet, onSelectPaymentMethod]);

    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Ionicons name="receipt-outline" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.sectionTitle}>Payment & Legal Review Summary</Text>
        </View>

        {!trimmedState ? (
          <View style={styles.emptyStateBox}>
            <Ionicons name="location-outline" size={18} color={Palette.neutrals.slate} />
            <Text style={styles.emptyStateText}>
              Select the property state above to view the itemized Legal Fee and Platform Convenience Fee.
            </Text>
          </View>
        ) : isLoadingPricing || isFetchingPricing ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Fetching state fee schedule...</Text>
          </View>
        ) : isPricingError || !quote ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              Unable to load pricing for {trimmedState}. Please retry.
            </Text>
            <TouchableOpacity onPress={() => refetchPricing()} style={styles.retryBtn}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.feeCard}>
            <Text style={styles.feeJurisdiction}>
              Jurisdiction: {quote.state || trimmedState}
            </Text>

            <View style={styles.feeRow}>
              <View style={styles.feeLabelWrap}>
                <Text style={styles.feeLabel}>Legal Practitioner Fee</Text>
                <Text style={styles.feeSub}>Remitted to reviewing legal practitioner</Text>
              </View>
              <Text style={styles.feeValue}>₦{Number(quote.legal_fee || 0).toLocaleString()}</Text>
            </View>

            <View style={styles.feeRow}>
              <View style={styles.feeLabelWrap}>
                <Text style={styles.feeLabel}>Platform Convenience Fee</Text>
                <Text style={styles.feeSub}>TAPRENT platform & vault processing</Text>
              </View>
              <Text style={styles.feeValue}>
                ₦{Number(quote.platform_convenience_fee || 0).toLocaleString()}
              </Text>
            </View>

            <View style={styles.totalDivider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalValue}>
                ₦{Number(quote.total_amount || 0).toLocaleString()}
              </Text>
            </View>
          </View>
        )}

        {/* Payment Method Selector */}
        <Text style={styles.subHeading}>Payment Method</Text>
        <View style={styles.methodList}>
          <TouchableOpacity
            style={[
              styles.methodCard,
              paymentMethod === 'paystack' && styles.methodCardActive,
            ]}
            activeOpacity={0.8}
            onPress={() => onSelectPaymentMethod('paystack')}
            accessibilityRole="radio"
            accessibilityState={{ selected: paymentMethod === 'paystack' }}
          >
            <View style={styles.methodLeft}>
              <Ionicons
                name="card-outline"
                size={18}
                color={
                  paymentMethod === 'paystack'
                    ? Palette.primary.darkGreen
                    : Palette.neutrals.slate
                }
              />
              <View style={styles.methodTextWrap}>
                <Text style={styles.methodTitle}>Paystack Checkout</Text>
                <Text style={styles.methodSub}>Card, Bank Transfer, or USSD</Text>
              </View>
            </View>
            <View
              style={[
                styles.radioOuter,
                paymentMethod === 'paystack' && styles.radioOuterActive,
              ]}
            >
              {paymentMethod === 'paystack' && <View style={styles.radioInner} />}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.methodCard,
              paymentMethod === 'wallet' && styles.methodCardActive,
              !canPayWithWallet && !isLoadingWallet && styles.methodCardDisabled,
            ]}
            activeOpacity={canPayWithWallet ? 0.8 : 1}
            disabled={!canPayWithWallet}
            onPress={() => {
              if (canPayWithWallet) onSelectPaymentMethod('wallet');
            }}
            accessibilityRole="radio"
            accessibilityState={{
              selected: paymentMethod === 'wallet',
              disabled: !canPayWithWallet,
            }}
          >
            <View style={styles.methodLeft}>
              <Ionicons
                name="wallet-outline"
                size={18}
                color={
                  paymentMethod === 'wallet'
                    ? Palette.primary.darkGreen
                    : Palette.neutrals.slate
                }
              />
              <View style={styles.methodTextWrap}>
                <Text style={styles.methodTitle}>TAPRENT Wallet</Text>
                <Text
                  style={[
                    styles.methodSub,
                    !canPayWithWallet && !isLoadingWallet && styles.methodWarn,
                  ]}
                >
                  {isLoadingWallet
                    ? 'Checking balance...'
                    : isWalletFrozen
                      ? 'Wallet is currently frozen'
                      : !quote
                        ? `Available: ₦${walletBalance.toLocaleString()}`
                        : canPayWithWallet
                          ? `Available: ₦${walletBalance.toLocaleString()}`
                          : `Insufficient balance (₦${walletBalance.toLocaleString()})`}
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.radioOuter,
                paymentMethod === 'wallet' && styles.radioOuterActive,
              ]}
            >
              {paymentMethod === 'wallet' && <View style={styles.radioInner} />}
            </View>
          </TouchableOpacity>
        </View>

        {/* Step 5: Mandatory Non-Law-Firm Disclaimer */}
        <TouchableOpacity
          style={styles.disclaimerRow}
          activeOpacity={0.8}
          onPress={onToggleDisclaimer}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: disclaimerAcknowledged }}
        >
          <View
            style={[
              styles.checkboxBox,
              disclaimerAcknowledged && styles.checkboxBoxChecked,
            ]}
          >
            {disclaimerAcknowledged && (
              <Ionicons name="checkmark" size={14} color={Palette.neutrals.white} />
            )}
          </View>
          <Text style={styles.disclaimerText}>
            I understand and acknowledge that TAPRENT is not a law firm and does not provide legal representation. TAPRENT is a technology platform that connects users with independent licensed legal practitioners who review, approve, and stamp legal documents.
          </Text>
        </TouchableOpacity>
      </View>
    );
  }
);
LegalDocPayAsYouGoCard.displayName = 'LegalDocPayAsYouGoCard';

const styles = StyleSheet.create({
  stateCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: 14,
    marginBottom: SpacingScale.md,
  },
  stateHint: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    marginTop: 6,
    lineHeight: 16,
  },
  container: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: 16,
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  emptyStateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.sm,
    padding: 12,
    marginBottom: 12,
  },
  emptyStateText: {
    flex: 1,
    fontSize: 12.5,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    lineHeight: 18,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  loadingText: {
    fontSize: 12.5,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.semantic.errorLight,
    borderRadius: Radii.sm,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.semantic.error,
  },
  retryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.sm,
    backgroundColor: Palette.neutrals.white,
  },
  retryBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  feeCard: {
    backgroundColor: Surface.tint,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: '#C6E7D4',
    padding: 12,
    marginBottom: 14,
  },
  feeJurisdiction: {
    fontSize: 11.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 10,
  },
  feeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },
  feeLabelWrap: {
    flex: 1,
  },
  feeLabel: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  feeSub: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    marginTop: 1,
  },
  feeValue: {
    fontSize: 13.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  totalDivider: {
    height: 1,
    backgroundColor: '#C6E7D4',
    marginVertical: 8,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  totalValue: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  subHeading: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 8,
  },
  methodList: {
    gap: 8,
    marginBottom: 14,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 11,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Palette.neutrals.white,
  },
  methodCardActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Surface.tint,
  },
  methodCardDisabled: {
    opacity: 0.55,
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  methodTextWrap: {
    flex: 1,
  },
  methodTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  methodSub: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    marginTop: 1,
  },
  methodWarn: {
    color: Palette.semantic.error,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Surface.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Palette.primary.darkGreen,
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: Palette.primary.darkGreen,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Surface.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    backgroundColor: Palette.neutrals.white,
  },
  checkboxBoxChecked: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
});

