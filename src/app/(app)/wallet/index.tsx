import {
  BankAccountsSection,
  TransactionDetailModal,
  WalletBalanceCard,
  WalletFeePolicyCard,
  WalletFrozenBanner,
  WalletHeader,
  WalletLedgerSummaryCard,
  WalletTransactionHistory,
} from '@/components/wallet';
import { Palette, SpacingScale } from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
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
    selectedTransaction,
    isTxDetailVisible,
    handleOpenTxDetail,
    handleCloseTxDetail,
  } = useWallet();

  const isLandlordOrAgent = accountType === 'Landlord' || accountType === 'Agent';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <WalletHeader
        onBack={() => router.back()}
        onPremiumPress={() => router.push('/(app)/profile/premium')}
      />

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
        {isFrozen && <WalletFrozenBanner />}

        {/* Hero Cash Balance Card */}
        <WalletBalanceCard
          availableCash={availableCash}
          pendingBalance={pendingBalance}
          escrowBalance={escrowBalance}
          inspectionEarnings={inspectionEarnings}
          isFrozen={isFrozen}
          isWalletLoading={isWalletLoading}
          isWalletError={isWalletError}
          isLandlordOrAgent={isLandlordOrAgent}
          onRefresh={handleRefresh}
          onTopUpPress={() => router.push('/(app)/wallet/topup')}
          onWithdrawPress={() => router.push('/(app)/wallet/withdraw')}
        />

        {/* Ledger Financial Summary Card (Inflow / Outflow) */}
        <WalletLedgerSummaryCard summary={ledgerSummary} />

        {/* Platform Fee & Settlement Rules Card */}
        <WalletFeePolicyCard />

        {/* Settlement Bank Accounts Section */}
        <BankAccountsSection />

        {/* Transaction History & Ledger */}
        <WalletTransactionHistory
          transactions={transactions}
          totalLedgerCount={totalLedgerCount}
          isLoading={isLedgerLoading}
          isError={isLedgerError}
          ledgerPage={ledgerPage}
          totalLedgerPages={totalLedgerPages}
          onPageChange={setLedgerPage}
          onRefresh={handleRefresh}
          onSelectTransaction={handleOpenTxDetail}
        />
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
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
});
