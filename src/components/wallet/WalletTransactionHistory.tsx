import { Palette, SpacingScale, Typography } from '@/constants/theme';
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
  ledgerPage: number;
  totalLedgerPages: number;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onSelectTransaction: (transaction: LedgerTransaction) => void;
}

export const WalletTransactionHistory: React.FC<WalletTransactionHistoryProps> = ({
  transactions,
  totalLedgerCount,
  isLoading,
  isError,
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

  return (
    <View style={styles.container}>
      {/* Section Header Row */}
      <View style={styles.txHeaderRow}>
        <View>
          <Text style={styles.txSectionTitle}>Transaction History</Text>
          <Text style={styles.txSectionSubtitle}>
            {totalLedgerCount > 0
              ? `${totalLedgerCount} total recorded transactions`
              : 'Audit trail & ledger'}
          </Text>
        </View>

        {/* Quick Filter Segment */}
        {transactions && transactions.length > 0 && (
          <View style={styles.filterGroup}>
            {(['all', 'credit', 'debit'] as LedgerFilter[]).map((filter) => {
              const isSelected = activeFilter === filter;
              const label = filter === 'all' ? 'All' : filter === 'credit' ? 'In' : 'Out';
              return (
                <TouchableOpacity
                  key={filter}
                  style={[styles.filterChip, isSelected && styles.filterChipSelected]}
                  onPress={() => setActiveFilter(filter)}
                  activeOpacity={0.8}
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
        <View style={[styles.txStateCard, styles.txErrorCard]}>
          <Ionicons name="cloud-offline-outline" size={36} color={Palette.semantic.error} />
          <Text style={styles.txErrorTitle}>Could not load transaction ledger</Text>
          <Text style={styles.txErrorDescription}>
            Please check your network connection and retry.
          </Text>
          <TouchableOpacity
            style={styles.retryTxBtn}
            onPress={onRefresh}
            activeOpacity={0.8}
          >
            <Ionicons name="refresh" size={15} color={Palette.neutrals.white} />
            <Text style={styles.retryTxBtnText}>Retry Connection</Text>
          </TouchableOpacity>
        </View>
      ) : !transactions || filteredTransactions.length === 0 ? (
        <View style={styles.txEmptyCard}>
          <View style={styles.txEmptyIconBox}>
            <Ionicons name="receipt-outline" size={30} color={Palette.primary.forestGreen} />
          </View>
          <Text style={styles.txEmptyTitle}>
            {activeFilter === 'all'
              ? 'No Transactions Recorded'
              : `No ${activeFilter === 'credit' ? 'Inflow' : 'Outflow'} Transactions`}
          </Text>
          <Text style={styles.txEmptyDescription}>
            Wallet top-ups, rental payouts, and withdrawal disbursements will automatically appear here.
          </Text>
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
              >
                <Ionicons
                  name="chevron-back"
                  size={16}
                  color={ledgerPage <= 1 ? Palette.neutrals.silver : Palette.primary.forestGreen}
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
                  Page <Text style={styles.pageBold}>{ledgerPage}</Text> of {totalLedgerPages}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.pageBtn, ledgerPage >= totalLedgerPages && styles.pageBtnDisabled]}
                onPress={() => onPageChange(Math.min(totalLedgerPages, ledgerPage + 1))}
                disabled={ledgerPage >= totalLedgerPages || isLoading}
                activeOpacity={0.7}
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
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  txHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  txSectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  txSectionSubtitle: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  filterGroup: {
    flexDirection: 'row',
    backgroundColor: Palette.neutrals.border,
    borderRadius: 10,
    padding: 2,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  filterChipSelected: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  filterChipText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
  },
  filterChipTextSelected: {
    color: Palette.primary.forestGreen,
  },
  txStateCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 8,
  },
  txStateText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  txErrorCard: {
    borderColor: Palette.semantic.errorBorder,
    backgroundColor: Palette.semantic.errorLight,
  },
  txErrorTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.semantic.error,
  },
  txErrorDescription: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  retryTxBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 6,
  },
  retryTxBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  txEmptyCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  txEmptyIconBox: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.sm,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  txEmptyTitle: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  txEmptyDescription: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 270,
  },
  txListContainer: {
    gap: 10,
  },
  paginationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SpacingScale.sm,
    marginTop: 6,
  },
  pageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  pageBtnDisabled: {
    opacity: 0.4,
  },
  pageBtnText: {
    fontSize: 12,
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
