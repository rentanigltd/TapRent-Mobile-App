import {
  BankAccountsSection,
  TransactionDetailModal,
} from '@/components/wallet';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import { LedgerTransaction } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type LedgerFilter = 'all' | 'credit' | 'debit';

export default function MyWalletScreen() {
  const {
    router,
    accountType,
    availableCash,
    pendingBalance,
    escrowBalance,
    isFrozen,
    inspectionEarnings,
    transactions,
    ledgerSummary,
    isWalletLoading,
    isWalletError,
    isLedgerLoading,
    isLedgerError,
    ledgerPage,
    setLedgerPage,
    totalLedgerPages,
    totalLedgerCount,
    isRefreshing,
    handleRefresh,
    // Transaction detail modal
    selectedTransaction,
    isTxDetailVisible,
    handleOpenTxDetail,
    handleCloseTxDetail,
  } = useWallet();

  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [activeFilter, setActiveFilter] = useState<LedgerFilter>('all');

  const isLandlordOrAgent = accountType === 'Landlord' || accountType === 'Agent';

  const formatCategory = (cat: string) => {
    return cat
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'successful':
      case 'success':
        return { bg: '#D1FAE5', text: '#059669', label: 'Completed' };
      case 'pending':
        return { bg: '#FEF3C7', text: '#D97706', label: 'Pending' };
      case 'failed':
        return { bg: '#FEE2E2', text: '#DC2626', label: 'Failed' };
      default:
        return { bg: '#E5E7EB', text: '#4B5563', label: status };
    }
  };

  // Filter transactions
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
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerIconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wallet</Text>
        <TouchableOpacity
          onPress={() => router.push('/(app)/profile/premium')}
          style={styles.premiumBadgeBtn}
          activeOpacity={0.8}
        >
          <Ionicons name="diamond" size={16} color={Palette.accent.warmGold} />
          <Text style={styles.premiumBadgeText}>Prime</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.primary.forestGreen}
            colors={[Palette.primary.forestGreen]}
          />
        }
      >
        {/* Frozen Alert Banner */}
        {isFrozen && (
          <View style={styles.frozenBanner}>
            <View style={styles.frozenIconCircle}>
              <Ionicons name="lock-closed" size={18} color="#DC2626" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.frozenBannerTitle}>Wallet Suspended / Frozen</Text>
              <Text style={styles.frozenBannerText}>
                Top-ups and withdrawal disbursements are currently restricted on your account. Please contact Renta support for verification assistance.
              </Text>
            </View>
          </View>
        )}

        {/* HERO BALANCE CARD */}
        <View style={styles.heroCard}>
          {/* Card Top Row: Label & Eye Toggle */}
          <View style={styles.heroHeaderRow}>
            <View style={styles.heroLabelRow}>
              <View style={[styles.statusDot, isFrozen ? styles.statusDotFrozen : styles.statusDotActive]} />
              <Text style={styles.heroLabel}>AVAILABLE CASH BALANCE</Text>
            </View>

            <TouchableOpacity
              onPress={() => setIsBalanceHidden(!isBalanceHidden)}
              style={styles.eyeBtn}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isBalanceHidden ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color="#D1FAE5"
              />
            </TouchableOpacity>
          </View>

          {/* Amount Display */}
          <View style={styles.amountContainer}>
            {isWalletLoading && availableCash === null ? (
              <View style={styles.loadingBalanceRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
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
                onPress={handleRefresh}
                activeOpacity={0.8}
              >
                <Text style={styles.balanceUnavailableText}>
                  {isWalletError ? 'Connection Error' : 'Balance Unavailable'}
                </Text>
                <View style={styles.retryRow}>
                  <Ionicons name="refresh" size={13} color="#D1FAE5" />
                  <Text style={styles.retryBalanceText}>Tap to Retry</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Sub-Metrics Pill Chips */}
          <View style={styles.subStatsRow}>
            {pendingBalance > 0 && (
              <View style={styles.subPill}>
                <Ionicons name="time-outline" size={13} color="#FEF08A" />
                <Text style={styles.subPillText}>
                  Pending: ₦{isBalanceHidden ? '••••' : pendingBalance.toLocaleString()}
                </Text>
              </View>
            )}

            {escrowBalance > 0 && (
              <View style={styles.subPill}>
                <Ionicons name="shield-checkmark-outline" size={13} color="#93C5FD" />
                <Text style={styles.subPillText}>
                  Escrow: ₦{isBalanceHidden ? '••••' : escrowBalance.toLocaleString()}
                </Text>
              </View>
            )}

            {isLandlordOrAgent && inspectionEarnings !== null && inspectionEarnings > 0 && (
              <View style={styles.subPill}>
                <Ionicons name="eye-outline" size={13} color="#D1FAE5" />
                <Text style={styles.subPillText}>
                  Inspection: ₦{isBalanceHidden ? '••••' : inspectionEarnings.toLocaleString()}
                </Text>
              </View>
            )}

            <View style={styles.statusPill}>
              <Ionicons
                name={isFrozen ? 'close-circle' : 'checkmark-circle'}
                size={12}
                color={isFrozen ? '#FCA5A5' : '#86EFAC'}
              />
              <Text style={styles.statusPillText}>{isFrozen ? 'Frozen' : 'Active Wallet'}</Text>
            </View>
          </View>

          {/* Hero Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.primaryActionBtn, isFrozen && styles.btnDisabled]}
              activeOpacity={0.85}
              onPress={() => router.push('/(app)/wallet/topup')}
              disabled={isFrozen}
            >
              <Ionicons name="add-circle" size={18} color={Palette.primary.forestGreen} />
              <Text style={styles.primaryActionText}>Top-Up Balance</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryActionBtn, isFrozen && styles.btnDisabled]}
              activeOpacity={0.85}
              onPress={() => router.push('/(app)/wallet/withdraw')}
              disabled={isFrozen}
            >
              <Ionicons name="arrow-up-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.secondaryActionText}>Withdraw Funds</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* LEDGER FINANCIAL SUMMARY STATS (Inflow / Outflow) */}
        {ledgerSummary && (ledgerSummary.total_credits > 0 || ledgerSummary.total_debits > 0) && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryCol}>
              <View style={styles.summaryLabelRow}>
                <View style={styles.creditIconCircle}>
                  <Ionicons name="arrow-down" size={12} color="#059669" />
                </View>
                <Text style={styles.summaryLabel}>Total Inflow</Text>
              </View>
              <Text style={styles.summaryCreditValue}>
                +₦{ledgerSummary.total_credits.toLocaleString()}
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryCol}>
              <View style={styles.summaryLabelRow}>
                <View style={styles.debitIconCircle}>
                  <Ionicons name="arrow-up" size={12} color="#DC2626" />
                </View>
                <Text style={styles.summaryLabel}>Total Outflow</Text>
              </View>
              <Text style={styles.summaryDebitValue}>
                -₦{ledgerSummary.total_debits.toLocaleString()}
              </Text>
            </View>
          </View>
        )}

        {/* PLATFORM FEE TRANSPARENCY CARD */}
        <View style={styles.feeCard}>
          <View style={styles.feeIconCircle}>
            <Ionicons name="information" size={18} color={Palette.primary.forestGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.feeTitle}>Platform Fee & Settlement Rules</Text>
            <Text style={styles.feeText}>
              • Withdrawals incur a 10% platform fee, capped at ₦500 maximum.
            </Text>
            <Text style={styles.feeText}>
              • Payouts are settled directly to your verified settlement account via Paystack.
            </Text>
          </View>
        </View>

        {/* SETTLEMENT BANK ACCOUNTS SECTION (With direct navigation to add-bank) */}
        <BankAccountsSection />

        {/* TRANSACTION HISTORY SECTION */}
        <View style={styles.txHeaderRow}>
          <View>
            <Text style={styles.txSectionTitle}>Transaction History</Text>
            <Text style={styles.txSectionSubtitle}>
              {totalLedgerCount > 0 ? `${totalLedgerCount} total recorded transactions` : 'Audit trail & ledger'}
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

        {/* Transaction Content States */}
        {isLedgerLoading && transactions === null ? (
          <View style={styles.txStateCard}>
            <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
            <Text style={styles.txStateText}>Loading transaction records...</Text>
          </View>
        ) : isLedgerError && (!transactions || transactions.length === 0) ? (
          <View style={[styles.txStateCard, styles.txErrorCard]}>
            <Ionicons name="cloud-offline-outline" size={36} color={Palette.semantic.error} />
            <Text style={styles.txErrorTitle}>Could not load transaction ledger</Text>
            <Text style={styles.txErrorDescription}>
              Please check your network connection and retry.
            </Text>
            <TouchableOpacity
              style={styles.retryTxBtn}
              onPress={handleRefresh}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={15} color="#FFFFFF" />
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
            {filteredTransactions.map((tx: LedgerTransaction) => {
              const isCredit = tx.entry_type === 'credit';
              const badge = getStatusBadgeStyle(tx.status);
              const txTitle = tx.narration || formatCategory(tx.transaction_category);

              return (
                <TouchableOpacity
                  key={tx.id}
                  style={styles.txCard}
                  onPress={() => handleOpenTxDetail(tx)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.txIconSquare,
                      isCredit ? styles.txIconCredit : styles.txIconDebit,
                    ]}
                  >
                    <Ionicons
                      name={isCredit ? 'arrow-down' : 'arrow-up'}
                      size={18}
                      color={isCredit ? '#059669' : '#DC2626'}
                    />
                  </View>

                  <View style={styles.txInfoCol}>
                    <Text style={styles.txTitleText} numberOfLines={1}>
                      {txTitle}
                    </Text>
                    <Text style={styles.txMetaText}>
                      {new Date(tx.created_at).toLocaleDateString('en-NG', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      • {tx.transaction_reference.slice(0, 16)}
                    </Text>
                    {Boolean(tx.fee_amount && tx.fee_amount > 0) && (
                      <Text style={styles.txFeeText}>
                        Fee: -₦{tx.fee_amount.toLocaleString()}
                      </Text>
                    )}
                  </View>

                  <View style={styles.txAmountCol}>
                    <Text
                      style={[
                        styles.txAmountText,
                        isCredit ? styles.txAmountCredit : styles.txAmountDebit,
                      ]}
                    >
                      {isCredit ? '+' : '-'}₦{tx.amount.toLocaleString()}
                    </Text>
                    <View style={[styles.txBadgePill, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.txBadgeText, { color: badge.text }]}>
                        {badge.label}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Pagination Controls */}
            {totalLedgerPages > 1 && (
              <View style={styles.paginationBar}>
                <TouchableOpacity
                  style={[styles.pageBtn, ledgerPage <= 1 && styles.pageBtnDisabled]}
                  onPress={() => setLedgerPage((p: number) => Math.max(1, p - 1))}
                  disabled={ledgerPage <= 1 || isLedgerLoading}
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
                  onPress={() => setLedgerPage((p: number) => Math.min(totalLedgerPages, p + 1))}
                  disabled={ledgerPage >= totalLedgerPages || isLedgerLoading}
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
      </ScrollView>

      {/* Transaction Detail Audit Modal */}
      <TransactionDetailModal
        visible={isTxDetailVisible}
        onClose={handleCloseTxDetail}
        transaction={selectedTransaction}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  headerIconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  premiumBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(229, 184, 11, 0.4)',
  },
  premiumBadgeText: {
    fontSize: 12,
    fontFamily: 'P700',
    color: Palette.accent.warmGold,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  frozenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 14,
    borderRadius: 16,
  },
  frozenIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frozenBannerTitle: {
    fontSize: 13,
    fontFamily: 'P700',
    color: '#991B1B',
    marginBottom: 2,
  },
  frozenBannerText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: '#B91C1C',
    lineHeight: 16,
  },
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
    backgroundColor: '#4ADE80',
  },
  statusDotFrozen: {
    backgroundColor: '#F87171',
  },
  heroLabel: {
    fontSize: 11,
    fontFamily: 'P600',
    color: '#A7F3D0',
    letterSpacing: 0.8,
  },
  eyeBtn: {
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
    color: '#A7F3D0',
  },
  balanceFigureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currencySymbol: {
    fontSize: 22,
    fontFamily: 'P700',
    color: '#A7F3D0',
    marginRight: 4,
    marginTop: 4,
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
    color: '#FEE2E2',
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
    color: '#A7F3D0',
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
    color: '#FFFFFF',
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
    color: '#A7F3D0',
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
    backgroundColor: '#FFFFFF',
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
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.4,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  summaryCol: {
    flex: 1,
  },
  summaryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  creditIconCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  debitIconCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryCreditValue: {
    fontSize: 16,
    fontFamily: 'P700',
    color: '#059669',
  },
  summaryDebitValue: {
    fontSize: 16,
    fontFamily: 'P700',
    color: '#DC2626',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Palette.neutrals.mist,
    marginHorizontal: SpacingScale.md,
  },
  feeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.primary.lightGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#C7EAD4',
  },
  feeIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feeTitle: {
    fontSize: 12,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 2,
  },
  feeText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    lineHeight: 16,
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
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    padding: 2,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  filterChipSelected: {
    backgroundColor: '#FFFFFF',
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
    backgroundColor: '#FFFFFF',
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
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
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
    color: '#FFFFFF',
  },
  txEmptyCard: {
    backgroundColor: '#FFFFFF',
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
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  txIconSquare: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconCredit: {
    backgroundColor: '#D1FAE5',
  },
  txIconDebit: {
    backgroundColor: '#FEE2E2',
  },
  txInfoCol: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  txTitleText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  txMetaText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  txFeeText: {
    fontSize: 10,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    marginTop: 2,
  },
  txAmountCol: {
    alignItems: 'flex-end',
  },
  txAmountText: {
    fontSize: 14,
    fontFamily: 'P700',
  },
  txAmountCredit: {
    color: '#059669',
  },
  txAmountDebit: {
    color: Palette.neutrals.ink,
  },
  txBadgePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  txBadgeText: {
    fontSize: 10,
    fontFamily: 'P600',
    textTransform: 'capitalize',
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
    backgroundColor: '#FFFFFF',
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
