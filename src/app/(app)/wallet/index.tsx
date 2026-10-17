import { PaystackCheckoutModal } from '@/components/billing';
import {
  AddBankAccountModal,
  BankAccountsSection,
  TopUpModal,
  TransactionDetailModal,
  WithdrawModal,
} from '@/components/wallet';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import { LedgerTransaction } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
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
    bankAccounts,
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
    // Top-up
    isTopUpModalVisible,
    setIsTopUpModalVisible,
    handleProceedToCheckout,
    isTopupLoading,
    // Paystack
    isPaystackModalVisible,
    paystackCheckoutUrl,
    paystackReference,
    paystackAmountFormatted,
    handleVerifyTopup,
    handleClosePaystack,
    // Withdrawal
    isWithdrawModalVisible,
    setIsWithdrawModalVisible,
    handlePreviewFee,
    handleExecuteWithdrawal,
    isWithdrawing,
    // Bank Accounts
    isAddBankModalVisible,
    setIsAddBankModalVisible,
    // Transaction detail
    selectedTransaction,
    isTxDetailVisible,
    handleOpenTxDetail,
    handleCloseTxDetail,
  } = useWallet();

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
        return { bg: '#D1FAE5', text: '#059669' };
      case 'pending':
        return { bg: '#FEF3C7', text: '#D97706' };
      case 'failed':
        return { bg: '#FEE2E2', text: '#DC2626' };
      default:
        return { bg: '#E5E7EB', text: '#4B5563' };
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wallet</Text>
        <TouchableOpacity
          onPress={() => router.push('/(app)/profile/premium')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="diamond-outline" size={20} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.primary.darkGreen}
            colors={[Palette.primary.darkGreen]}
          />
        }
      >
        {/* Frozen Alert Banner */}
        {isFrozen && (
          <View style={styles.frozenBanner}>
            <Ionicons name="lock-closed" size={18} color="#DC2626" />
            <Text style={styles.frozenBannerText}>
              Your wallet is currently frozen. Top-ups and withdrawal disbursements are disabled. Please contact Renta support for assistance.
            </Text>
          </View>
        )}

        {/* Main Cash Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Cash Balance</Text>
          {isWalletLoading && availableCash === null ? (
            <View style={styles.loadingBalanceRow}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.loadingBalanceText}>Loading balance...</Text>
            </View>
          ) : availableCash !== null ? (
            <Text style={styles.balanceAmount}>
              ₦{availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
            </Text>
          ) : (
            <TouchableOpacity
              style={styles.balanceUnavailableBox}
              onPress={handleRefresh}
              activeOpacity={0.7}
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

          {/* Sub Stats Row */}
          <View style={styles.balanceSubRow}>
            {pendingBalance > 0 && (
              <View style={styles.subStat}>
                <Ionicons name="time-outline" size={14} color="#FEF08A" />
                <Text style={styles.subStatText}>
                  Pending: ₦{pendingBalance.toLocaleString()}
                </Text>
              </View>
            )}

            {escrowBalance > 0 && (
              <View style={styles.subStat}>
                <Ionicons name="shield-outline" size={14} color="#93C5FD" />
                <Text style={styles.subStatText}>
                  In Escrow: ₦{escrowBalance.toLocaleString()}
                </Text>
              </View>
            )}

            {isLandlordOrAgent && inspectionEarnings !== null && (
              <View style={styles.subStat}>
                <Ionicons name="eye-outline" size={14} color="#D1FAE5" />
                <Text style={styles.subStatText}>
                  Inspection: ₦{inspectionEarnings.toLocaleString()}
                </Text>
              </View>
            )}
          </View>

          {/* Action Buttons: Top-Up & Withdraw */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtnPrimary, isFrozen && styles.actionBtnDisabled]}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/wallet/topup')}
              disabled={isFrozen}
            >
              <Ionicons name="add-circle-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.actionBtnPrimaryText}>Top-Up</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtnSecondary, isFrozen && styles.actionBtnDisabled]}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/wallet/withdraw')}
              disabled={isFrozen}
            >
              <Ionicons name="arrow-up-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.actionBtnSecondaryText}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Ledger Summary Stats (if available) */}
        {ledgerSummary && (ledgerSummary.total_credits > 0 || ledgerSummary.total_debits > 0) && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Inflow</Text>
              <Text style={styles.summaryCredit}>
                +₦{ledgerSummary.total_credits.toLocaleString()}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Outflow</Text>
              <Text style={styles.summaryDebit}>
                -₦{ledgerSummary.total_debits.toLocaleString()}
              </Text>
            </View>
          </View>
        )}

        {/* Platform Fee Disclosure */}
        <View style={styles.feeDisclosureBox}>
          <Ionicons name="information-circle-outline" size={20} color={Palette.primary.darkGreen} />
          <View style={{ flex: 1 }}>
            <Text style={styles.feeDisclosureTitle}>Platform Fee Policy</Text>
            <Text style={styles.feeDisclosureText}>
              • Withdrawals incur a 10% platform fee, capped at ₦500 maximum.
            </Text>
            <Text style={styles.feeDisclosureText}>
              • Settlements are disbursed directly to your verified bank account via Paystack.
            </Text>
          </View>
        </View>

        {/* Linked Bank Accounts Section */}
        <BankAccountsSection />

        {/* Transaction History Section */}
        <View style={styles.txSectionHeader}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <Text style={styles.sectionSubtitle}>
            {isLedgerLoading && transactions === null
              ? 'Loading...'
              : !transactions || transactions.length === 0
              ? 'No activity'
              : `${totalLedgerCount || transactions.length} records`}
          </Text>
        </View>

        {isLedgerLoading && transactions === null ? (
          <View style={styles.loadingTxBox}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingTxText}>Loading transaction ledger...</Text>
          </View>
        ) : isLedgerError && (!transactions || transactions.length === 0) ? (
          <View style={styles.emptyTxCard}>
            <Ionicons name="cloud-offline-outline" size={32} color="#DC2626" />
            <Text style={styles.emptyTxTitle}>Could not load transactions</Text>
            <Text style={styles.emptyTxDescription}>
              Please check your connection and tap retry.
            </Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={handleRefresh}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={16} color="#FFFFFF" />
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : !transactions || transactions.length === 0 ? (
          <View style={styles.emptyTxCard}>
            <View style={styles.emptyTxIconBox}>
              <Ionicons name="receipt-outline" size={26} color={Palette.neutrals.ash} />
            </View>
            <Text style={styles.emptyTxTitle}>No Transactions Yet</Text>
            <Text style={styles.emptyTxDescription}>
              Your top-ups, payouts, and withdrawals will appear here automatically.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.txList}>
              {transactions.map((tx: LedgerTransaction) => {
                const isCredit = tx.entry_type === 'credit';
                const badgeStyle = getStatusBadgeStyle(tx.status);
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
                        styles.txIconBox,
                        isCredit ? styles.txIconCredit : styles.txIconDebit,
                      ]}
                    >
                      <Ionicons
                        name={isCredit ? 'arrow-down' : 'arrow-up'}
                        size={16}
                        color={isCredit ? '#059669' : '#DC2626'}
                      />
                    </View>

                    <View style={styles.txDetails}>
                      <Text style={styles.txTitle} numberOfLines={1}>
                        {txTitle}
                      </Text>
                      <Text style={styles.txMeta}>
                        {new Date(tx.created_at).toLocaleDateString('en-NG', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        • {tx.transaction_reference}
                      </Text>
                      {Boolean(tx.fee_amount && tx.fee_amount > 0) && (
                        <Text style={styles.txFeeDeduction}>
                          Fee: -₦{tx.fee_amount.toLocaleString()}
                        </Text>
                      )}
                    </View>

                    <View style={styles.txAmountCol}>
                      <Text
                        style={[
                          styles.txAmount,
                          isCredit ? styles.txAmountCredit : styles.txAmountDebit,
                        ]}
                      >
                        {isCredit ? '+' : '-'}₦{tx.amount.toLocaleString()}
                      </Text>
                      <View style={[styles.statusBadge, { backgroundColor: badgeStyle.bg }]}>
                        <Text style={[styles.statusText, { color: badgeStyle.text }]}>
                          {tx.status}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Pagination Controls */}
            {totalLedgerPages > 1 && (
              <View style={styles.paginationRow}>
                <TouchableOpacity
                  style={[styles.pageBtn, ledgerPage <= 1 && styles.pageBtnDisabled]}
                  onPress={() => setLedgerPage((p: number) => Math.max(1, p - 1))}
                  disabled={ledgerPage <= 1 || isLedgerLoading}
                >
                  <Ionicons
                    name="chevron-back"
                    size={16}
                    color={ledgerPage <= 1 ? Palette.neutrals.ash : Palette.primary.darkGreen}
                  />
                  <Text style={[styles.pageBtnText, ledgerPage <= 1 && styles.pageBtnTextDisabled]}>
                    Prev
                  </Text>
                </TouchableOpacity>

                <Text style={styles.pageInfoText}>
                  Page {ledgerPage} of {totalLedgerPages}
                </Text>

                <TouchableOpacity
                  style={[styles.pageBtn, ledgerPage >= totalLedgerPages && styles.pageBtnDisabled]}
                  onPress={() => setLedgerPage((p: number) => Math.min(totalLedgerPages, p + 1))}
                  disabled={ledgerPage >= totalLedgerPages || isLedgerLoading}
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
                      ledgerPage >= totalLedgerPages ? Palette.neutrals.ash : Palette.primary.darkGreen
                    }
                  />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Top-Up Amount Selection Modal */}
      <TopUpModal
        visible={isTopUpModalVisible}
        onClose={() => setIsTopUpModalVisible(false)}
        onProceedToCheckout={handleProceedToCheckout}
        isLoading={isTopupLoading}
      />

      {/* Paystack Checkout Modal for Top-Up */}
      <PaystackCheckoutModal
        visible={isPaystackModalVisible}
        checkoutUrl={paystackCheckoutUrl}
        initialReference={paystackReference}
        planName="Wallet Top-Up"
        amountFormatted={paystackAmountFormatted}
        onClose={handleClosePaystack}
        onSuccess={handleClosePaystack}
        onCancel={handleClosePaystack}
        onVerifyEntitlement={handleVerifyTopup}
      />

      {/* Withdrawal Execution Modal */}
      <WithdrawModal
        visible={isWithdrawModalVisible}
        onClose={() => setIsWithdrawModalVisible(false)}
        availableBalance={availableCash ?? 0}
        bankAccounts={bankAccounts}
        onOpenAddBank={() => setIsAddBankModalVisible(true)}
        onPreviewFee={handlePreviewFee}
        onExecuteWithdrawal={handleExecuteWithdrawal}
        isSubmitting={isWithdrawing}
      />

      {/* Add Bank Account Modal */}
      <AddBankAccountModal
        visible={isAddBankModalVisible}
        onClose={() => setIsAddBankModalVisible(false)}
      />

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
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: '#F8FAF8',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  frozenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
    borderRadius: 12,
  },
  frozenBannerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P500',
    color: '#991B1B',
    lineHeight: 16,
  },
  balanceCard: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 20,
    padding: SpacingScale.lg,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  balanceLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: '#D1FAE5',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 32,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    letterSpacing: -0.5,
  },
  loadingBalanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  loadingBalanceText: {
    fontSize: 14,
    fontFamily: 'P400',
    color: '#D1FAE5',
  },
  balanceUnavailableBox: {
    paddingVertical: 2,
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
    color: '#D1FAE5',
    textDecorationLine: 'underline',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 12,
  },
  retryBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#FFFFFF',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SpacingScale.sm,
    marginTop: SpacingScale.sm,
  },
  pageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  pageBtnDisabled: {
    opacity: 0.5,
  },
  pageBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  pageBtnTextDisabled: {
    color: Palette.neutrals.ash,
  },
  pageInfoText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
  },
  balanceSubRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.md,
    marginTop: SpacingScale.sm,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
  },
  subStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  subStatText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#D1FAE5',
  },
  actionRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.lg,
  },
  actionBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionBtnPrimaryText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  actionBtnSecondaryText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: '#FFFFFF',
  },
  actionBtnDisabled: {
    opacity: 0.5,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Palette.neutrals.border,
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginBottom: 2,
  },
  summaryCredit: {
    fontSize: 14,
    fontFamily: 'P700',
    color: '#059669',
  },
  summaryDebit: {
    fontSize: 14,
    fontFamily: 'P700',
    color: '#DC2626',
  },
  feeDisclosureBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Palette.primary.paleGreen,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  feeDisclosureTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  feeDisclosureText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    lineHeight: 16,
  },
  txSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: SpacingScale.sm,
  },
  sectionTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  sectionSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  loadingTxBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 32,
  },
  loadingTxText: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  emptyTxCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  emptyTxIconBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  emptyTxTitle: {
    ...Typography.bodyL,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  emptyTxDescription: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  txList: {
    gap: 8,
  },
  txCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  txIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconCredit: {
    backgroundColor: '#D1FAE5',
  },
  txIconDebit: {
    backgroundColor: '#FEE2E2',
  },
  txDetails: {
    flex: 1,
  },
  txTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 2,
  },
  txMeta: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  txFeeDeduction: {
    fontSize: 10,
    fontFamily: 'P400',
    color: '#DC2626',
    marginTop: 2,
  },
  txAmountCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  txAmount: {
    fontSize: 14,
    fontFamily: 'P700',
  },
  txAmountCredit: {
    color: '#059669',
  },
  txAmountDebit: {
    color: '#DC2626',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontFamily: 'P600',
    textTransform: 'capitalize',
  },
});
