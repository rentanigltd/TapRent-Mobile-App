import {
  TransactionDetailModal,
  WalletLedgerSummaryCard,
  WalletTransactionHistory,
} from '@/components/wallet';
import { Palette, SpacingScale } from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WalletTransactionsScreen() {
  const {
    router,
    transactions,
    ledgerSummary,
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Transaction History</Text>
          <Text style={styles.headerSubtitle}>
            {totalLedgerCount > 0
              ? `${totalLedgerCount} total transactions recorded`
              : 'Audit trail and ledger entries'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleRefresh}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Refresh transactions"
        >
          <Ionicons name="refresh-outline" size={20} color={Palette.neutrals.white} />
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
        {/* Ledger Inflow / Outflow Summary */}
        <WalletLedgerSummaryCard summary={ledgerSummary} />

        {/* Full Filterable & Paginated Transaction History */}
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
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 14,
    backgroundColor: Palette.primary.darkGreen,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  headerSubtitle: {
    fontSize: 11,
    fontFamily: 'P400',
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: 40,
  },
});
