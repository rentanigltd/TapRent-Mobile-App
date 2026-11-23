import { EmptyState } from '@/components/ui/empty-state';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { LedgerTransaction } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WalletTransactionItem } from './WalletTransactionItem';

export type LedgerFilter = 'all' | 'credit' | 'debit';

interface WalletTransactionHistoryProps {
  transactions: LedgerTransaction[] | null;
  totalLedgerCount: number;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string | null;
  ledgerPage: number;
  totalLedgerPages: number;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onSelectTransaction: (transaction: LedgerTransaction) => void;
}

export const WalletTransactionHistory: React.FC<WalletTransactionHistoryProps> = React.memo(
  ({
    transactions,
    totalLedgerCount,
    isLoading,
    isError,
    errorMessage,
    ledgerPage,
    totalLedgerPages,
    onPageChange,
    onRefresh,
    onSelectTransaction,
  }) => {
    const [activeFilter, setActiveFilter] = useState<LedgerFilter>('all');

    const filteredTransactions = useMemo(() => {
      if (!transactions) return [];
      if (activeFilter === 'credit') {
        return transactions.filter((t) => t.entry_type === 'credit');
      }
      if (activeFilter === 'debit') {
        return transactions.filter((t) => t.entry_type === 'debit');
      }
      return transactions;
    }, [transactions, activeFilter]);

    const subtitleText =
      totalLedgerPages > 1
        ? `Page ${ledgerPage} of ${totalLedgerPages} · ${totalLedgerCount} total records`
        : totalLedgerCount > 0
          ? `${totalLedgerCount} recorded ${totalLedgerCount === 1 ? 'transaction' : 'transactions'}`
          : 'Audit trail & ledger';

    return (
      <View style={styles.container}>
        {/* Section Header Row */}
        <View style={styles.txHeaderRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.txSectionTitle}>Transaction History</Text>
            <Text style={styles.txSectionSubtitle}>{subtitleText}</Text>
          </View>

          {/* Page-Scoped Quick Filter Segment */}
          {transactions && transactions.length > 0 && (
            <View style={styles.filterGroup} accessibilityRole="tablist">
              {(['all', 'credit', 'debit'] as LedgerFilter[]).map((filter) => {
                const isSelected = activeFilter === filter;
                const label =
                  filter === 'all' ? 'All' : filter === 'credit' ? 'In' : 'Out';
                return (
                  <TouchableOpacity
                    key={filter}
                    style={[
                      styles.filterChip,
                      isSelected && styles.filterChipSelected,
                    ]}
                    onPress={() => setActiveFilter(filter)}
                    activeOpacity={0.8}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`Filter ${label}`}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        isSelected && styles.filterChipTextSelected,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Content states */}
        {isLoading && transactions === null ? (
          <View style={styles.txStateCard}>
            <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
            <Text style={styles.txStateText}>Loading transaction records...</Text>
          </View>
        ) : isError && (!transactions || transactions.length === 0) ? (
          <View style={styles.stateSurface}>
            <EmptyState
              variant="error"
              iconName="cloud-offline-outline"
              title="Could not load transaction ledger"
              subtitle={
                errorMessage || 'Please check your network connection and retry.'
              }
              actionLabel="Retry Connection"
              onAction={onRefresh}
            />
          </View>
        ) : !transactions || filteredTransactions.length === 0 ? (
          <View style={styles.stateSurface}>
            <EmptyState
              variant="empty"
              iconName="receipt-outline"
              title={
                activeFilter === 'all'
                  ? 'No Transactions Recorded'
                  : `No ${activeFilter === 'credit' ? 'Inflow' : 'Outflow'} Entries on This Page`
              }
              subtitle="Wallet top-ups, payouts, billing payments, and withdrawal disbursements will appear here."
            />
          </View>
        ) : (
          <View style={styles.txListContainer}>
            {filteredTransactions.map((tx: LedgerTransaction) => (
              <WalletTransactionItem
                key={tx.id}
                transaction={tx}
                onPress={onSelectTransaction}
              />
            ))}

            {/* Pagination Controls */}
            {totalLedgerPages > 1 && (
              <View style={styles.paginationBar}>
                <TouchableOpacity
                  style={[styles.pageBtn, ledgerPage <= 1 && styles.pageBtnDisabled]}
                  onPress={() => onPageChange(Math.max(1, ledgerPage - 1))}
                  disabled={ledgerPage <= 1 || isLoading}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Previous page"
                >
                  <Ionicons
                    name="chevron-back"
                    size={16}
                    color={
                      ledgerPage <= 1
                        ? Palette.neutrals.silver
                        : Palette.primary.forestGreen
                    }
                  />
                  <Text
                    style={[
                      styles.pageBtnText,
                      ledgerPage <= 1 && styles.pageBtnTextDisabled,
                    ]}
                  >
                    Previous
                  </Text>
                </TouchableOpacity>

                <View style={styles.pageIndicatorBox}>
                  <Text style={styles.pageIndicatorText}>
                    Page <Text style={styles.pageBold}>{ledgerPage}</Text> of{' '}
                    {totalLedgerPages}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.pageBtn,
                    ledgerPage >= totalLedgerPages && styles.pageBtnDisabled,
                  ]}
                  onPress={() =>
                    onPageChange(Math.min(totalLedgerPages, ledgerPage + 1))
                  }
                  disabled={ledgerPage >= totalLedgerPages || isLoading}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Next page"
                >
                  <Text
                    style={[
                      styles.pageBtnText,
                      ledgerPage >= totalLedgerPages && styles.pageBtnTextDisabled,
                    ]}
                  >
                    Next
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={
                      ledgerPage >= totalLedgerPages
                        ? Palette.neutrals.silver
                        : Palette.primary.forestGreen
                    }
                  />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    );
  }
);

WalletTransactionHistory.displayName = 'WalletTransactionHistory';

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  txHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  headerCopy: {
    flex: 1,
    minWidth: 160,
  },
  txSectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  txSectionSubtitle: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  filterGroup: {
    flexDirection: 'row',
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.pill,
    padding: 3,
    gap: 2,
  },
  filterChip: {
    minHeight: TouchTarget.min - 8,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipSelected: {
    backgroundColor: Palette.primary.forestGreen,
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
  },
  filterChipTextSelected: {
    color: Palette.neutrals.white,
  },
  txStateCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
  },
  txStateText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  stateSurface: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  txListContainer: {
    gap: 10,
  },
  paginationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SpacingScale.sm,
    marginTop: 4,
    gap: SpacingScale.sm,
  },
  pageBtn: {
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 14,
    borderRadius: Radii.md,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  pageBtnDisabled: {
    opacity: 0.45,
  },
  pageBtnText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  pageBtnTextDisabled: {
    color: Palette.neutrals.silver,
  },
  pageIndicatorBox: {
    alignItems: 'center',
  },
  pageIndicatorText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
  },
  pageBold: {
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
});
