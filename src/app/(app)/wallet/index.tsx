import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import { UserAvatar } from '@/utils/avatar';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

const TRANSACTIONS = [
  {
    group: 'Today',
    items: [
      { id: '1', date: '31 Aug', title: 'Inspection fee from Adeola Olashola', amount: '+ ₦1,000', time: '1:50pm' },
      { id: '2', date: '31 Aug', title: 'Inspection fee from Oluwaseunfunmi David', amount: '+ ₦3,000', time: '11:00am' },
    ],
  },
  {
    group: 'Older',
    items: [
      { id: '3', date: '30 Aug', title: 'Inspection fee from Adeola Olashola', amount: '+ ₦1,000', time: '1:00pm' },
      { id: '4', date: '29 Aug', title: 'Inspection fee from Oluwaseunfunmi David', amount: '+ ₦3,000', time: '10:30am' },
      { id: '5', date: '26 Aug', title: 'Inspection fee from Adeola Olashola', amount: '+ ₦1,000', time: '1:50pm' },
      { id: '6', date: '22 Aug', title: 'Inspection fee from Oluwaseunfunmi David', amount: '+ ₦3,000', time: '9:00am' },
    ],
  },
];

export default function WalletScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const user = useSelector(selectUser);

  const [withdrawModalVisible, setWithdrawModalVisible] = useState(false);
  const [bankName, setBankName] = useState('GTBank');
  const [accountNumber, setAccountNumber] = useState('0123456789');
  const [accountName, setAccountName] = useState('Opeyemi Agwu');
  const [withdrawAmount, setWithdrawAmount] = useState('3500');
  const [isProcessingWithdrawal, setIsProcessingWithdrawal] = useState(false);

  const handleWithdrawFunds = () => {
    if (!accountNumber || !withdrawAmount) {
      toast.error('Please enter a valid account number and withdrawal amount.');
      return;
    }
    setIsProcessingWithdrawal(true);
    setTimeout(() => {
      setIsProcessingWithdrawal(false);
      setWithdrawModalVisible(false);
      toast.success(`Withdrawal request of ₦${withdrawAmount} submitted to ${bankName} (${accountNumber})`);
    }, 800);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wallet</Text>
        <UserAvatar name={user?.name || 'Agwu Ezekiel'} avatarUrl={user?.avatar || ''} size={32} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Balance Hero Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Account Balance</Text>
          <Text style={styles.balanceAmount}>₦3,500.00</Text>
          <Text style={styles.pendingText}>Pending Balance: ₦2,500</Text>

          {/* Withdraw Funds Button */}
          <TouchableOpacity
            style={styles.withdrawBtn}
            activeOpacity={0.85}
            onPress={() => setWithdrawModalVisible(true)}
          >
            <Ionicons name="arrow-up-circle-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.withdrawBtnText}>Withdraw Funds to Bank</Text>
          </TouchableOpacity>
        </View>

        {/* Transaction History Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <TouchableOpacity style={styles.filterBtn}>
            <Ionicons name="filter-outline" size={16} color={Palette.primary.darkGreen} />
          </TouchableOpacity>
        </View>

        <View style={styles.transactionsContainer}>
          {TRANSACTIONS.map((section, idx) => (
            <View key={idx} style={styles.groupSection}>
              <Text style={styles.groupTitle}>{section.group}</Text>
              {section.items.map((tx) => (
                <View key={tx.id} style={styles.txRow}>
                  <View style={styles.dateBadge}>
                    <Text style={styles.dateDay}>{tx.date.split(' ')[0]}</Text>
                    <Text style={styles.dateMonth}>{tx.date.split(' ')[1]}</Text>
                  </View>

                  <View style={styles.txInfo}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txTime}>{tx.time}</Text>
                  </View>

                  <Text style={styles.txAmount}>{tx.amount}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bank Withdrawal Modal */}
      <Modal
        visible={withdrawModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setWithdrawModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setWithdrawModalVisible(false)}
        >
          <View style={styles.modalSheet} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Withdraw to Bank Account</Text>
              <TouchableOpacity onPress={() => setWithdrawModalVisible(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Bank Name</Text>
              <TextInput
                style={styles.modalInput}
                value={bankName}
                onChangeText={setBankName}
                placeholder="e.g. GTBank, Access Bank, Kuda"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.inputLabel}>Account Number</Text>
              <TextInput
                style={styles.modalInput}
                value={accountNumber}
                onChangeText={setAccountNumber}
                placeholder="0123456789"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
              />

              <Text style={styles.inputLabel}>Account Name</Text>
              <TextInput
                style={styles.modalInput}
                value={accountName}
                onChangeText={setAccountName}
                placeholder="Account Owner Name"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.inputLabel}>Amount (₦)</Text>
              <TextInput
                style={styles.modalInput}
                value={withdrawAmount}
                onChangeText={setWithdrawAmount}
                placeholder="3500"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
              />

              <TouchableOpacity
                style={styles.confirmWithdrawBtn}
                activeOpacity={0.85}
                onPress={handleWithdrawFunds}
                disabled={isProcessingWithdrawal}
              >
                {isProcessingWithdrawal ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.confirmWithdrawBtnText}>Submit Withdrawal Request</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </TouchableOpacity>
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
  headerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  balanceCard: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  balanceLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: '#A7F3D0',
    fontSize: 12,
  },
  balanceAmount: {
    ...Typography.h1,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 32,
    marginVertical: 4,
  },
  pendingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 12,
  },
  withdrawBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  withdrawBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SpacingScale.lg,
    maxHeight: '80%',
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
    color: Palette.primary.darkGreen,
    fontSize: 16,
  },
  inputLabel: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginTop: 10,
    marginBottom: 4,
  },
  modalInput: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  confirmWithdrawBtn: {
    marginTop: SpacingScale.xl,
    marginBottom: SpacingScale.md,
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmWithdrawBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  filterBtn: {
    padding: 4,
  },
  transactionsContainer: {
    gap: SpacingScale.md,
  },
  groupSection: {
    gap: SpacingScale.sm,
  },
  groupTitle: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  txRow: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  dateBadge: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 14,
    lineHeight: 16,
  },
  dateMonth: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 10,
  },
  txInfo: {
    flex: 1,
  },
  txTitle: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  txTime: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 2,
  },
  txAmount: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: '#059669',
    fontSize: 13,
  },
});
