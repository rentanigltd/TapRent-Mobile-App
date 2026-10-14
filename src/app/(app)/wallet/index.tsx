import { BankAccountsSection } from '@/components/wallet';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  Modal,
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
    inspectionEarnings,
    rewardPoints,
    transactions,
    isRefreshing,
    handleRefresh,
    isWithdrawModalVisible,
    setIsWithdrawModalVisible,
    handleOpenWithdraw,
  } = useWallet();

  const isLandlordOrAgent = accountType === 'Landlord' || accountType === 'Agent';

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
        {/* Main Cash Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Cash Balance</Text>
          {availableCash !== null ? (
            <Text style={styles.balanceAmount}>
              ₦{availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
            </Text>
          ) : (
            <View style={styles.balanceUnavailableBox}>
              <Text style={styles.balanceUnavailableAmount}>Balance Unavailable</Text>
              <Text style={styles.balanceUnavailableSub}>
                Wallet balance service integration in progress
              </Text>
            </View>
          )}

          <View style={styles.balanceSubRow}>
            {isLandlordOrAgent && (
              <View style={styles.subStat}>
                <Ionicons name="eye-outline" size={14} color="#D1FAE5" />
                <Text style={styles.subStatText}>
                  Inspection Earnings:{' '}
                  {inspectionEarnings !== null
                    ? `₦${inspectionEarnings.toLocaleString()}`
                    : 'Unavailable'}
                </Text>
              </View>
            )}
            <View style={styles.subStat}>
              <Ionicons name="gift-outline" size={14} color="#FEF08A" />
              <Text style={styles.subStatText}>
                Reward Points:{' '}
                {rewardPoints !== null
                  ? `${rewardPoints.toLocaleString()} Pts`
                  : 'Unavailable'}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionBtnPrimary}
              activeOpacity={0.8}
              onPress={handleOpenWithdraw}
            >
              <Ionicons name="arrow-up-circle-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.actionBtnPrimaryText}>Withdraw Funds</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtnSecondary}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/profile/premium')}
            >
              <Ionicons name="diamond-outline" size={18} color="#FFFFFF" />
              <Text style={styles.actionBtnSecondaryText}>Premium Top-up</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Platform Fee Disclosure (Document Item 5.4) */}
        <View style={styles.feeDisclosureBox}>
          <Ionicons name="information-circle-outline" size={20} color={Palette.primary.darkGreen} />
          <View style={{ flex: 1 }}>
            <Text style={styles.feeDisclosureTitle}>Platform Fee Policy</Text>
            <Text style={styles.feeDisclosureText}>
              • 5% Renta service fee is deducted on completed inspection earnings.
            </Text>
            <Text style={styles.feeDisclosureText}>
              • ₦150 bank processing fee applies when withdrawing funds to your account.
            </Text>
          </View>
        </View>

        {/* Linked Bank Accounts Management */}
        <BankAccountsSection />

        {/* Transaction History Section */}
        <View style={styles.txSectionHeader}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <Text style={styles.sectionSubtitle}>
            {transactions === null
              ? 'Unavailable'
              : transactions.length === 0
              ? 'No activity'
              : `${transactions.length} records`}
          </Text>
        </View>

        {transactions === null ? (
          <View style={styles.emptyTxCard}>
            <View style={styles.emptyTxIconBox}>
              <Ionicons name="cloud-offline-outline" size={26} color={Palette.neutrals.ash} />
            </View>
            <Text style={styles.emptyTxTitle}>Transaction History Unavailable</Text>
            <Text style={styles.emptyTxDescription}>
              The transaction ledger service is currently undergoing backend integration. Your verified transaction history will appear here once connected.
            </Text>
          </View>
        ) : transactions.length === 0 ? (
          <View style={styles.emptyTxCard}>
            <View style={styles.emptyTxIconBox}>
              <Ionicons name="receipt-outline" size={26} color={Palette.neutrals.ash} />
            </View>
            <Text style={styles.emptyTxTitle}>No Transactions Yet</Text>
            <Text style={styles.emptyTxDescription}>
              You have no recorded transactions in your wallet.
            </Text>
          </View>
        ) : (
          <View style={styles.txList}>
            {transactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <View key={tx.id} style={styles.txCard}>
                  <View style={[styles.txIconBox, isCredit ? styles.txIconCredit : styles.txIconDebit]}>
                    <Ionicons
                      name={isCredit ? 'arrow-down' : 'arrow-up'}
                      size={16}
                      color={isCredit ? '#059669' : '#DC2626'}
                    />
                  </View>

                  <View style={styles.txDetails}>
                    <Text style={styles.txTitle} numberOfLines={1}>
                      {tx.title}
                    </Text>
                    <Text style={styles.txMeta}>
                      {tx.date} • Ref: {tx.reference}
                    </Text>
                    {Boolean(tx.feeDeducted && tx.feeDeducted > 0) && (
                      <Text style={styles.txFeeDeduction}>
                        Fee deducted: -₦{(tx.feeDeducted || 0).toLocaleString()}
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
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>{tx.status}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Payouts Notice Modal */}
      <Modal
        visible={isWithdrawModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsWithdrawModalVisible(false)}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.infoModalCard}>
            <View style={styles.infoModalIconCircle}>
              <Ionicons
                name="information-circle"
                size={36}
                color={Palette.primary.darkGreen}
              />
            </View>
            <Text style={styles.infoModalTitle}>Direct Withdrawals Unavailable</Text>
            <Text style={styles.infoModalDesc}>
              Direct wallet withdrawal requests are currently unavailable pending backend disbursement gateway rollout. You can add, verify, and manage your settlement bank accounts below.
            </Text>
            <TouchableOpacity
              style={styles.infoModalBtn}
              onPress={() => setIsWithdrawModalVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.infoModalBtnText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  balanceAmount: {
    fontSize: 32,
    fontFamily: 'P700',
    color: '#FFFFFF',
    marginVertical: 8,
  },
  balanceUnavailableBox: {
    marginVertical: 10,
  },
  balanceUnavailableAmount: {
    fontSize: 22,
    fontFamily: 'P700',
    color: '#FFFFFF',
  },
  balanceUnavailableSub: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#D1FAE5',
    marginTop: 2,
  },
  balanceSubRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  subStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  subStatText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#FFFFFF',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  actionBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  actionBtnPrimaryText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  actionBtnSecondaryText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: '#FFFFFF',
  },
  feeDisclosureBox: {
    flexDirection: 'row',
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    borderRadius: 14,
    padding: SpacingScale.md,
    gap: 10,
  },
  feeDisclosureTitle: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  feeDisclosureText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#065F46',
    lineHeight: 16,
  },
  txSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  txList: {
    gap: 10,
  },
  emptyTxCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emptyTxIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTxTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  emptyTxDescription: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 16,
    maxWidth: 280,
  },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  txIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
  },
  txMeta: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  txFeeDeduction: {
    fontSize: 10,
    fontFamily: 'P500',
    color: '#B45309',
    marginTop: 2,
  },
  txAmountCol: {
    alignItems: 'flex-end',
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
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  statusText: {
    fontSize: 9,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    textTransform: 'capitalize',
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.lg,
  },
  infoModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  infoModalIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  infoModalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
    marginBottom: 8,
  },
  infoModalDesc: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  infoModalBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  infoModalBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'P700',
  },
});
