import {
  Palette,
  Radii,
  SpacingScale,
  TouchTarget,
} from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface WalletBalanceCardProps {
  availableCash: number | null;
  pendingBalance: number;
  escrowBalance: number;
  inspectionEarnings: number | null;
  serviceJobEarnings?: number | null;
  rentEarnings?: number | null;
  referralEarnings?: number | null;
  accountType?: string;
  isFrozen: boolean;
  isWalletLoading: boolean;
  isWalletError: boolean;
  isLandlordOrAgent: boolean;
  onRefresh: () => void;
  onTopUpPress: () => void;
  onWithdrawPress: () => void;
}

interface EarningsChipItem {
  id: string;
  label: string;
  amount: number;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

export const WalletBalanceCard: React.FC<WalletBalanceCardProps> = React.memo(
  ({
    availableCash,
    pendingBalance,
    escrowBalance,
    inspectionEarnings,
    serviceJobEarnings = null,
    rentEarnings = null,
    referralEarnings = null,
    accountType,
    isFrozen,
    isWalletLoading,
    isWalletError,
    isLandlordOrAgent,
    onRefresh,
    onTopUpPress,
    onWithdrawPress,
  }) => {
    const [isBalanceHidden, setIsBalanceHidden] = useState(false);

    // Role-appropriate informational earnings breakdowns strictly from server-returned
    // `earnings_by_category` fields. Never added to `available_balance`.
    const earningsChips = useMemo<EarningsChipItem[]>(() => {
      const chips: EarningsChipItem[] = [];
      const isLandlord = accountType === 'Landlord';
      const isAgent = accountType === 'Agent';
      const isServiceProvider = accountType === 'Service Provider';

      if (isLandlord && typeof rentEarnings === 'number' && rentEarnings > 0) {
        chips.push({
          id: 'rent_payout',
          label: 'Rent Payouts',
          amount: rentEarnings,
          icon: 'home-outline',
        });
      }

      if (
        (isLandlord || isAgent || isLandlordOrAgent) &&
        typeof inspectionEarnings === 'number' &&
        inspectionEarnings > 0
      ) {
        chips.push({
          id: 'inspection_payout',
          label: 'Inspection Payouts',
          amount: inspectionEarnings,
          icon: 'calendar-outline',
        });
      }

      if (
        isServiceProvider &&
        typeof serviceJobEarnings === 'number' &&
        serviceJobEarnings > 0
      ) {
        chips.push({
          id: 'service_job_payout',
          label: 'Service Job Payouts',
          amount: serviceJobEarnings,
          icon: 'briefcase-outline',
        });
      }

      if (typeof referralEarnings === 'number' && referralEarnings > 0) {
        chips.push({
          id: 'referral_cashout',
          label: 'Referral Payouts',
          amount: referralEarnings,
          icon: 'gift-outline',
        });
      }

      return chips;
    }, [
      accountType,
      inspectionEarnings,
      isLandlordOrAgent,
      referralEarnings,
      rentEarnings,
      serviceJobEarnings,
    ]);

    return (
      <View style={styles.heroCard}>
        {/* Card Top Row: Label & Privacy Toggle */}
        <View style={styles.heroHeaderRow}>
          <View style={styles.heroLabelRow}>
            <View
              style={[
                styles.statusDot,
                isFrozen ? styles.statusDotFrozen : styles.statusDotActive,
              ]}
            />
            <Text style={styles.heroLabel}>AVAILABLE CASH BALANCE</Text>
          </View>

          <TouchableOpacity
            onPress={() => setIsBalanceHidden((prev) => !prev)}
            style={styles.eyeBtn}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={isBalanceHidden ? 'Show balance' : 'Hide balance'}
          >
            <Ionicons
              name={isBalanceHidden ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={Palette.neutrals.white}
            />
          </TouchableOpacity>
        </View>

        {/* Authoritative Available Balance Display */}
        <View style={styles.amountContainer}>
          {isWalletLoading && availableCash === null ? (
            <View style={styles.loadingBalanceRow}>
              <ActivityIndicator size="small" color={Palette.neutrals.white} />
              <Text style={styles.loadingBalanceText}>Loading live balance...</Text>
            </View>
          ) : availableCash !== null ? (
            <View style={styles.balanceFigureRow}>
              <Text style={styles.currencySymbol}>₦</Text>
              <Text
                style={styles.balanceAmountText}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.65}
              >
                {isBalanceHidden
                  ? '••••••••'
                  : availableCash.toLocaleString('en-NG', {
                      minimumFractionDigits: 2,
                    })}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.balanceUnavailableBox}
              onPress={onRefresh}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Retry loading wallet balance"
            >
              <Text style={styles.balanceUnavailableText}>
                {isWalletError ? 'Unable to Load Balance' : 'Balance Unavailable'}
              </Text>
              <View style={styles.retryRow}>
                <Ionicons name="refresh" size={14} color={Palette.primary.paleGreen} />
                <Text style={styles.retryBalanceText}>Tap to Retry</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Wallet Status & Separate Held/Pending Balances */}
        <View style={styles.subStatsRow}>
          <View style={styles.statusPill}>
            <Ionicons
              name={isFrozen ? 'lock-closed' : 'checkmark-circle'}
              size={12}
              color={isFrozen ? '#FCA5A5' : '#86EFAC'}
            />
            <Text
              style={[
                styles.statusPillText,
                isFrozen && styles.statusPillTextFrozen,
              ]}
            >
              {isFrozen ? 'Frozen Wallet' : 'Active Wallet'}
            </Text>
          </View>

          {pendingBalance > 0 && (
            <View style={styles.subPill}>
              <Ionicons name="time-outline" size={12} color="#FDE68A" />
              <Text style={styles.subPillText}>
                Pending: ₦{isBalanceHidden ? '••••' : pendingBalance.toLocaleString('en-NG')}
              </Text>
            </View>
          )}

          {escrowBalance > 0 && (
            <View style={styles.subPill}>
              <Ionicons name="shield-checkmark-outline" size={12} color="#BAE6FD" />
              <Text style={styles.subPillText}>
                Escrow: ₦{isBalanceHidden ? '••••' : escrowBalance.toLocaleString('en-NG')}
              </Text>
            </View>
          )}
        </View>

        {/* Role-Appropriate Informational Earnings Breakdown */}
        {earningsChips.length > 0 && (
          <View style={styles.earningsSection}>
            <Text style={styles.earningsCaption}>
              RECORDED PAYOUTS (INFORMATIONAL · SEPARATE FROM AVAILABLE BALANCE)
            </Text>
            <View style={styles.earningsChipsRow}>
              {earningsChips.map((chip) => (
                <View key={chip.id} style={styles.subPill}>
                  <Ionicons name={chip.icon} size={12} color={Palette.primary.paleGreen} />
                  <Text style={styles.subPillText}>
                    {chip.label}: ₦
                    {isBalanceHidden ? '••••' : chip.amount.toLocaleString('en-NG')}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Primary & Secondary Action Buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.primaryActionBtn, isFrozen && styles.btnDisabled]}
            activeOpacity={0.85}
            onPress={onTopUpPress}
            disabled={isFrozen}
            accessibilityRole="button"
            accessibilityLabel="Top-Up Balance"
            accessibilityState={{ disabled: isFrozen }}
          >
            <Ionicons name="add-circle" size={18} color={Palette.primary.forestGreen} />
            <Text
              style={styles.primaryActionText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              Top-Up Balance
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryActionBtn, isFrozen && styles.btnDisabled]}
            activeOpacity={0.85}
            onPress={onWithdrawPress}
            disabled={isFrozen}
            accessibilityRole="button"
            accessibilityLabel="Withdraw Funds"
            accessibilityState={{ disabled: isFrozen }}
          >
            <Ionicons
              name="arrow-up-circle-outline"
              size={18}
              color={Palette.neutrals.white}
            />
            <Text
              style={styles.secondaryActionText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              Withdraw Funds
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

WalletBalanceCard.displayName = 'WalletBalanceCard';

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  heroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusDotActive: {
    backgroundColor: '#86EFAC',
  },
  statusDotFrozen: {
    backgroundColor: '#FCA5A5',
  },
  heroLabel: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.primary.paleGreen,
    letterSpacing: 0.7,
    flexShrink: 1,
  },
  eyeBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: Radii.pill,
  },
  amountContainer: {
    marginTop: 6,
    marginBottom: SpacingScale.sm,
  },
  loadingBalanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  loadingBalanceText: {
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.primary.paleGreen,
  },
  balanceFigureRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currencySymbol: {
    fontSize: 28,
    fontFamily: 'P700',
    color: Palette.primary.paleGreen,
    marginRight: 4,
  },
  balanceAmountText: {
    fontSize: 34,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  balanceUnavailableBox: {
    paddingVertical: 6,
    minHeight: TouchTarget.min,
    justifyContent: 'center',
  },
  balanceUnavailableText: {
    fontSize: 20,
    fontFamily: 'P700',
    color: '#FECACA',
  },
  retryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  retryBalanceText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.primary.paleGreen,
    textDecorationLine: 'underline',
  },
  subStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SpacingScale.sm,
  },
  subPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  subPillText: {
    fontSize: 11.5,
    fontFamily: 'P500',
    color: Palette.neutrals.white,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  statusPillText: {
    fontSize: 11.5,
    fontFamily: 'P600',
    color: '#DCFCE7',
  },
  statusPillTextFrozen: {
    color: '#FECACA',
  },
  earningsSection: {
    marginTop: 4,
    marginBottom: SpacingScale.sm,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
    gap: 6,
  },
  earningsCaption: {
    fontSize: 9.5,
    fontFamily: 'P600',
    color: 'rgba(255, 255, 255, 0.72)',
    letterSpacing: 0.4,
  },
  earningsChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.xs,
    paddingTop: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.14)',
  },
  primaryActionBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Palette.neutrals.white,
    paddingHorizontal: 10,
    paddingVertical: 11,
    borderRadius: Radii.md,
  },
  primaryActionText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
    flexShrink: 1,
  },
  secondaryActionBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 11,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  secondaryActionText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    flexShrink: 1,
  },
  btnDisabled: {
    opacity: 0.45,
  },
});
