import {
  WalletLedgerSummaryCard,
  WalletTransactionHistory,
} from '@/components/wallet';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
} from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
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
    ledgerErrorMessage,
    ledgerPage,
    setLedgerPage,
    totalLedgerPages,
    totalLedgerCount,
    isRefreshing,
    handleRefresh,
    handleOpenTxDetail,
  } = useWallet();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1} accessibilityRole="header">
            Transaction History
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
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
          <Ionicons name="refresh-outline" size={20} color={Palette.neutrals.ink} />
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
        {/* Ledger Inflow / Outflow / Pending Debits Summary */}
        <WalletLedgerSummaryCard summary={ledgerSummary} />

        {/* Full Filterable & Paginated Transaction History */}
        <WalletTransactionHistory
          transactions={transactions}
          totalLedgerCount={totalLedgerCount}
          isLoading={isLedgerLoading}
          isError={isLedgerError}
          errorMessage={ledgerErrorMessage}
          ledgerPage={ledgerPage}
          totalLedgerPages={totalLedgerPages}
          onPageChange={setLedgerPage}
          onRefresh={handleRefresh}
          onSelectTransaction={handleOpenTxDetail}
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
  headerBar: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 8,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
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
    color: Palette.neutrals.ink,
  },
  headerSubtitle: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: 40,
  },
});
