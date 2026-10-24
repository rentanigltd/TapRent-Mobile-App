import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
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
  isFrozen: boolean;
  isWalletLoading: boolean;
  isWalletError: boolean;
  isLandlordOrAgent: boolean;
  onRefresh: () => void;
  onTopUpPress: () => void;
  onWithdrawPress: () => void;
}

export const WalletBalanceCard: React.FC<WalletBalanceCardProps> = ({
  availableCash,
  pendingBalance,
  escrowBalance,
  inspectionEarnings,
  isFrozen,
  isWalletLoading,
  isWalletError,
  isLandlordOrAgent,
  onRefresh,
  onTopUpPress,
  onWithdrawPress,
}) => {
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);

  return (
    <View style={styles.heroCard}>
      {/* Card Top Row: Label & Eye Toggle */}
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
          onPress={() => setIsBalanceHidden(!isBalanceHidden)}
          style={styles.eyeBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={isBalanceHidden ? 'Show balance' : 'Hide balance'}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={isBalanceHidden ? 'eye-off-outline' : 'eye-outline'}
            size={18}
            color={Palette.primary.lightGreen}
          />
        </TouchableOpacity>
      </View>

      {/* Amount Display */}
      <View style={styles.amountContainer}>
        {isWalletLoading && availableCash === null ? (
          <View style={styles.loadingBalanceRow}>
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
            <Text style={styles.loadingBalanceText}>Loading live balance...</Text>
          </View>
        ) : availableCash !== null ? (
          <View style={styles.balanceFigureRow}>
            <Text style={styles.currencySymbol}>₦</Text>
            <Text style={styles.balanceAmountText}>
              {isBalanceHidden
                ? '••••••••'
                : availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.balanceUnavailableBox}
            onPress={onRefresh}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Retry loading balance"
          >
            <Text style={styles.balanceUnavailableText}>
              {isWalletError ? 'Account Unavailable' : 'Balance Unavailable'}
            </Text>
            <View style={styles.retryRow}>
              <Ionicons name="refresh" size={13} color={Palette.primary.lightGreen} />
              <Text style={styles.retryBalanceText}>Tap to Retry</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Sub-Metrics Pill Chips */}
      <View style={styles.subStatsRow}>
        {pendingBalance > 0 && (
          <View style={styles.subPill}>
            <Ionicons name="time-outline" size={13} color={Palette.semantic.warning} />
            <Text style={styles.subPillText}>
              Pending: ₦{isBalanceHidden ? '••••' : pendingBalance.toLocaleString()}
            </Text>
          </View>
        )}

        {escrowBalance > 0 && (
          <View style={styles.subPill}>
            <Ionicons name="shield-checkmark-outline" size={13} color={Palette.semantic.brandBlue} />
            <Text style={styles.subPillText}>
              Escrow: ₦{isBalanceHidden ? '••••' : escrowBalance.toLocaleString()}
            </Text>
          </View>
        )}

        {isLandlordOrAgent && inspectionEarnings !== null && inspectionEarnings > 0 && (
          <View style={styles.subPill}>
            <Ionicons name="eye-outline" size={13} color={Palette.primary.lightGreen} />
            <Text style={styles.subPillText}>
              Inspection: ₦{isBalanceHidden ? '••••' : inspectionEarnings.toLocaleString()}
            </Text>
          </View>
        )}

        <View style={styles.statusPill}>
          <Ionicons
            name={isFrozen ? 'close-circle' : 'checkmark-circle'}
            size={12}
            color={isFrozen ? Palette.semantic.errorBorder : Palette.semantic.successGreen}
          />
          <Text
            style={[
              styles.statusPillText,
              isFrozen && { color: Palette.semantic.errorLight },
            ]}
          >
            {isFrozen ? 'Frozen' : 'Active Wallet'}
          </Text>
        </View>
      </View>

      {/* Hero Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.primaryActionBtn, isFrozen && styles.btnDisabled]}
          activeOpacity={0.85}
          onPress={onTopUpPress}
          disabled={isFrozen}
          accessibilityRole="button"
          accessibilityLabel="Top-Up Balance"
        >
          <Ionicons name="add-circle" size={18} color={Palette.primary.forestGreen} />
          <Text style={styles.primaryActionText}>Top-Up Balance</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryActionBtn, isFrozen && styles.btnDisabled]}
          activeOpacity={0.85}
          onPress={onWithdrawPress}
          disabled={isFrozen}
          accessibilityRole="button"
          accessibilityLabel="Withdraw Funds"
        >
          <Ionicons name="arrow-up-circle-outline" size={18} color={Palette.neutrals.white} />
          <Text style={styles.secondaryActionText}>Withdraw Funds</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 24,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: Palette.primary.darkGreen,
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusDotActive: {
    backgroundColor: Palette.semantic.successGreen,
  },
  statusDotFrozen: {
    backgroundColor: Palette.semantic.error,
  },
  heroLabel: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.primary.lightGreen,
    letterSpacing: 0.8,
  },
  eyeBtn: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  amountContainer: {
    marginVertical: SpacingScale.sm,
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
    color: Palette.primary.lightGreen,
  },
  balanceFigureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currencySymbol: {
    fontSize: 32,
    fontFamily: 'P700',
    color: Palette.primary.lightGreen,
    marginRight: 4,
    marginTop: 6,
  },
  balanceAmountText: {
    fontSize: 34,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    letterSpacing: -0.5,
  },
  balanceUnavailableBox: {
    paddingVertical: 6,
  },
  balanceUnavailableText: {
    fontSize: 22,
    fontFamily: 'P700',
    color: Palette.semantic.errorLight,
  },
  retryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  retryBalanceText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.lightGreen,
    textDecorationLine: 'underline',
  },
  subStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
    marginBottom: SpacingScale.md,
  },
  subPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  subPillText: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.neutrals.white,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusPillText: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.primary.lightGreen,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
    paddingTop: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
  },
  primaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Palette.neutrals.white,
    paddingVertical: 13,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  primaryActionText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  secondaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  secondaryActionText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  btnDisabled: {
    opacity: 0.4,
  },
});
