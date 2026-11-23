import { EmptyState } from '@/components/ui/empty-state';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
} from '@/constants/theme';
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
  errorMessage?: string | null;
  onRefresh: () => void;
  onSelectTransaction: (transaction: LedgerTransaction) => void;
  onViewAllPress: () => void;
}

export const RecentTransactionsSection: React.FC<RecentTransactionsSectionProps> = React.memo(
  ({
    transactions,
    totalLedgerCount,
    isLoading,
    isError,
    errorMessage,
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
          <View style={styles.headerCopy}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <Text style={styles.sectionSubtitle}>
              {hasTransactions
                ? `Latest ${recentTransactions.length} of ${totalLedgerCount || transactions?.length || 0} records`
                : 'Latest account activity'}
            </Text>
          </View>

          {hasTransactions && (
            <TouchableOpacity
              style={styles.seeAllBtn}
              onPress={onViewAllPress}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="View all transactions"
            >
              <Text style={styles.seeAllBtnText}>See All</Text>
              <Ionicons
                name="chevron-forward"
                size={15}
                color={Palette.primary.forestGreen}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Loading / Error / Empty / List */}
        {isLoading && (!transactions || transactions.length === 0) ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
            <Text style={styles.stateText}>Loading recent transactions...</Text>
          </View>
        ) : isError && (!transactions || transactions.length === 0) ? (
          <EmptyState
            variant="error"
            iconName="cloud-offline-outline"
            title="Could not load transactions"
            subtitle={
              errorMessage ||
              'Please check your connection and try again to view your ledger.'
            }
            actionLabel="Retry"
            onAction={onRefresh}
            style={styles.embeddedEmptyState}
          />
        ) : !hasTransactions ? (
          <EmptyState
            variant="empty"
            iconName="receipt-outline"
            title="No Transactions Yet"
            subtitle="Wallet top-ups, payouts, billing payments, and withdrawals will appear here."
            style={styles.embeddedEmptyState}
          />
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
  }
);

RecentTransactionsSection.displayName = 'RecentTransactionsSection';

const styles = StyleSheet.create({
  container: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  seeAllBtn: {
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 12,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
  },
  seeAllBtnText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  txList: {
    gap: 10,
  },
  stateCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  stateText: {
    fontSize: 12.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  embeddedEmptyState: {
    paddingVertical: SpacingScale.lg,
    paddingHorizontal: SpacingScale.sm,
  },
});
