import {
  BankAccountsSection,
  EscrowDepositNoticeBanner,
  RecentTransactionsSection,
  WalletBalanceCard,
  WalletFrozenBanner,
  WalletHeader,
  WalletLedgerSummaryCard,
} from '@/components/wallet';
import { Palette, SpacingScale, Surface } from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MyWalletScreen() {
  const params = useLocalSearchParams<{
    type?: string;
    booking_id?: string;
    amount?: string;
    title?: string;
  }>();
  const [isEscrowDismissed, setIsEscrowDismissed] = useState(false);
  const showEscrowNotice = params?.type === 'escrow_deposit' && !isEscrowDismissed;

  const {
    router,
    accountType,
    availableCash,
    pendingBalance,
    escrowBalance,
    isFrozen,
    inspectionEarnings,
    serviceJobEarnings,
    rentEarnings,
    referralEarnings,
    transactions,
    ledgerSummary,
    isWalletLoading,
    isWalletError,
    isLedgerLoading,
    isLedgerError,
    ledgerErrorMessage,
    totalLedgerCount,
    isRefreshing,
    handleRefresh,
    handleOpenTxDetail,
  } = useWallet();

  const isLandlordOrAgent = accountType === 'Landlord' || accountType === 'Agent';

  const handleContactSupport = useCallback(() => {
    router.push({
      pathname: '/(app)/message/details',
      params: {
        id: 'cnv_support',
        userName: 'TAPRENT Customer Support',
      },
    });
  }, [router]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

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
        {isFrozen && <WalletFrozenBanner onContactSupport={handleContactSupport} />}

        {/* Escrow Deposit Notice Banner */}
        {showEscrowNotice && (
          <EscrowDepositNoticeBanner
            title={params.title}
            amount={params.amount}
            bookingId={params.booking_id}
            availableCash={availableCash}
            onDismiss={() => setIsEscrowDismissed(true)}
            onTopUpPress={() => router.push('/(app)/wallet/topup')}
            onCalendarPress={() => router.push('/(app)/profile/calendar')}
          />
        )}

        {/* Hero Cash Balance Card */}
        <WalletBalanceCard
          availableCash={availableCash}
          pendingBalance={pendingBalance}
          escrowBalance={escrowBalance}
          inspectionEarnings={inspectionEarnings}
          serviceJobEarnings={serviceJobEarnings}
          rentEarnings={rentEarnings}
          referralEarnings={referralEarnings}
          accountType={accountType}
          isFrozen={isFrozen}
          isWalletLoading={isWalletLoading}
          isWalletError={isWalletError}
          isLandlordOrAgent={isLandlordOrAgent}
          onRefresh={handleRefresh}
          onTopUpPress={() => router.push('/(app)/wallet/topup')}
          onWithdrawPress={() => router.push('/(app)/wallet/withdraw')}
        />

        {/* Ledger Financial Summary Card (Inflow / Outflow / Pending Credit & Debits) */}
        <WalletLedgerSummaryCard
          summary={ledgerSummary}
          pendingCredit={pendingBalance + escrowBalance}
        />

        {/* Settlement Bank Accounts Section */}
        <BankAccountsSection />

        {/* Recent Transactions (Last 3) */}
        <RecentTransactionsSection
          transactions={transactions}
          totalLedgerCount={totalLedgerCount}
          isLoading={isLedgerLoading}
          isError={isLedgerError}
          errorMessage={ledgerErrorMessage}
          onRefresh={handleRefresh}
          onSelectTransaction={handleOpenTxDetail}
          onViewAllPress={() => router.push('/(app)/wallet/transactions')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    paddingBottom: SpacingScale.xl,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
});
