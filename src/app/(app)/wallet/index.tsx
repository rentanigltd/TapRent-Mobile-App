import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wallet</Text>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80' }}
          style={styles.headerAvatar}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Balance Hero Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Account Balance</Text>
          <Text style={styles.balanceAmount}>₦3,500.00</Text>
          <Text style={styles.pendingText}>Pending Balance: ₦2,500</Text>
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
