import { Palette, SpacingScale } from '@/constants/theme';
import { LedgerTransaction } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WalletTransactionItem } from './WalletTransactionItem';

interface RecentTransactionsSectionProps {
  transactions: LedgerTransaction[] | null;
  totalLedgerCount: number;
  isLoading: boolean;
  isError: boolean;
  onRefresh: () => void;
  onSelectTransaction: (transaction: LedgerTransaction) => void;
  onViewAllPress: () => void;
}

export const RecentTransactionsSection: React.FC<RecentTransactionsSectionProps> = ({
  transactions,
  totalLedgerCount,
  isLoading,
  isError,
  onRefresh,
  onSelectTransaction,
  onViewAllPress,
}) => {
  const recentTransactions = useMemo(() => {
    if (!transactions) return [];
    return transactions.slice(0, 3);
  }, [transactions]);

  const hasTransactions = Boolean(transactions && transactions.length > 0);

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <Text style={styles.sectionSubtitle}>
            {hasTransactions
              ? `Showing latest ${recentTransactions.length} of ${totalLedgerCount || transactions?.length || 0} records`
              : 'Latest account activity'}
          </Text>
        </View>

        {hasTransactions && (
          <TouchableOpacity
            style={styles.seeAllBtn}
            onPress={onViewAllPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="View all transactions"
          >
            <Text style={styles.seeAllBtnText}>See All</Text>
            <Ionicons
              name="chevron-forward"
              size={14}
              color={Palette.primary.forestGreen}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Loading state */}
      {isLoading && (!transactions || transactions.length === 0) ? (
        <View style={styles.stateCard}>
          <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
          <Text style={styles.stateText}>Loading recent transactions...</Text>
        </View>
      ) : isError && (!transactions || transactions.length === 0) ? (
        <View style={[styles.stateCard, styles.errorCard]}>
          <Ionicons
            name="cloud-offline-outline"
            size={28}
            color={Palette.semantic.error}
          />
          <Text style={styles.errorTitle}>Could not load transactions</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={onRefresh}
            activeOpacity={0.8}
          >
            <Ionicons name="refresh" size={14} color={Palette.neutrals.white} />
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : !hasTransactions ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Ionicons
              name="receipt-outline"
              size={24}
              color={Palette.primary.forestGreen}
            />
          </View>
          <Text style={styles.emptyTitle}>No Transactions Yet</Text>
          <Text style={styles.emptySubtitle}>
            Wallet top-ups, rental payouts, and escrow deposits will automatically
            appear here.
          </Text>
        </View>
      ) : (
        <View style={styles.txList}>
          {recentTransactions.map((tx) => (
            <WalletTransactionItem
              key={tx.id}
              transaction={tx}
              onPress={onSelectTransaction}
            />
          ))}


        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    padding: SpacingScale.md,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: Palette.primary.paleGreen,
  },
  seeAllBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  txList: {
    gap: 10,
  },
  viewAllBottomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    marginTop: 2,
  },
  viewAllBottomBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  stateCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  stateText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
  },
  errorCard: {
    backgroundColor: Palette.semantic.errorLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: 16,
  },
  errorTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.semantic.error,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginTop: 4,
  },
  retryBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 8,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  emptySubtitle: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    textAlign: 'center',
    lineHeight: 17,
  },
});
