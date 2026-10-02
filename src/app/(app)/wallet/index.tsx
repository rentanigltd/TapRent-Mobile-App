import { SensitiveActionModal } from '@/components/security/SensitiveActionModal';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const NIGERIAN_BANKS = [
  'Access Bank',
  'First Bank of Nigeria',
  'Guaranty Trust Bank (GTBank)',
  'United Bank for Africa (UBA)',
  'Zenith Bank',
  'Kuda Bank',
  'OPay',
  'PalmPay',
  'Stanbic IBTC Bank',
  'Fidelity Bank',
];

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
    withdrawAmount,
    setWithdrawAmount,
    bankName,
    setBankName,
    accountNumber,
    setAccountNumber,
    accountHolderName,
    setAccountHolderName,
    isSensitiveAuthVisible,
    setIsSensitiveAuthVisible,
    isSubmittingWithdraw,
    handleOpenWithdraw,
    handleInitiateWithdrawal,
    handleSensitiveAuthSuccess,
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
          <Text style={styles.balanceAmount}>
            ₦{availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
          </Text>

          <View style={styles.balanceSubRow}>
            {isLandlordOrAgent && (
              <View style={styles.subStat}>
                <Ionicons name="eye-outline" size={14} color="#D1FAE5" />
                <Text style={styles.subStatText}>
                  Inspection Earnings: ₦{inspectionEarnings.toLocaleString()}
                </Text>
              </View>
            )}
            <View style={styles.subStat}>
              <Ionicons name="gift-outline" size={14} color="#FEF08A" />
              <Text style={styles.subStatText}>
                Reward Points: {rewardPoints.toLocaleString()} Pts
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

        {/* Transaction History Section */}
        <View style={styles.txSectionHeader}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <Text style={styles.sectionSubtitle}>{transactions.length} records</Text>
        </View>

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
      </ScrollView>

      {/* Withdraw Funds Modal */}
      <Modal
        visible={isWithdrawModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsWithdrawModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="cash-outline" size={22} color={Palette.primary.darkGreen} />
                <Text style={styles.modalTitle}>Withdraw Funds</Text>
              </View>
              <TouchableOpacity onPress={() => setIsWithdrawModalVisible(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Withdrawal Amount (₦)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 10000"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="numeric"
                value={withdrawAmount}
                onChangeText={setWithdrawAmount}
              />
              <Text style={styles.fieldHint}>
                Available: ₦{availableCash.toLocaleString()} • Minimum: ₦2,000
              </Text>

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Select Destination Bank</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.bankChipScroll}
              >
                {NIGERIAN_BANKS.map((b) => (
                  <TouchableOpacity
                    key={b}
                    style={[styles.bankChip, bankName === b && styles.bankChipSelected]}
                    onPress={() => setBankName(b)}
                  >
                    <Text style={[styles.bankChipText, bankName === b && styles.bankChipTextSelected]}>
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>10-Digit Account Number</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 0123456789"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="number-pad"
                maxLength={10}
                value={accountNumber}
                onChangeText={setAccountNumber}
              />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Account Holder Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Full name as registered on account"
                placeholderTextColor={Palette.neutrals.ash}
                value={accountHolderName}
                onChangeText={setAccountHolderName}
              />

              {/* Fee Breakdown */}
              <View style={styles.feeBreakdown}>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Requested Amount:</Text>
                  <Text style={styles.breakdownVal}>
                    ₦{parseFloat(withdrawAmount || '0').toLocaleString()}
                  </Text>
                </View>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Processing Fee:</Text>
                  <Text style={styles.breakdownVal}>-₦150.00</Text>
                </View>
                <View style={[styles.breakdownRow, styles.breakdownTotal]}>
                  <Text style={styles.breakdownTotalLabel}>Net Payout:</Text>
                  <Text style={styles.breakdownTotalVal}>
                    ₦{Math.max(0, parseFloat(withdrawAmount || '0') - 150).toLocaleString()}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleInitiateWithdrawal}
                activeOpacity={0.8}
              >
                <Text style={styles.submitBtnText}>Authorize Withdrawal</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Sensitive Action 2FA / Password Modal */}
      <SensitiveActionModal
        visible={isSensitiveAuthVisible}
        actionName="Withdraw Funds"
        actionDescription={`Authorize withdrawal of ₦${parseFloat(withdrawAmount || '0').toLocaleString()} to ${bankName} account ending in ***${accountNumber.slice(-4)}.`}
        onSuccess={handleSensitiveAuthSuccess}
        onCancel={() => setIsSensitiveAuthVisible(false)}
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SpacingScale.lg,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.md,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  inputLabel: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  fieldHint: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 4,
  },
  bankChipScroll: {
    marginBottom: 6,
  },
  bankChip: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  bankChipSelected: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  bankChipText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  bankChipTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  feeBreakdown: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: SpacingScale.sm,
    marginTop: 16,
    gap: 6,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakdownLabel: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  breakdownVal: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  breakdownTotal: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 6,
    marginTop: 2,
  },
  breakdownTotalLabel: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  breakdownTotalVal: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  submitBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 20,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'P700',
  },
});
