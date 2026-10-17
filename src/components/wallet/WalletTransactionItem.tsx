import { Palette, SpacingScale } from '@/constants/theme';
import { LedgerTransaction } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WalletTransactionItemProps {
  transaction: LedgerTransaction;
  onPress: (transaction: LedgerTransaction) => void;
}

export const getStatusBadgeStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'successful':
    case 'success':
      return {
        bg: Palette.semantic.successBg,
        text: Palette.semantic.successGreen,
        label: 'Completed',
      };
    case 'pending':
      return {
        bg: Palette.semantic.warningBg,
        text: Palette.semantic.warning,
        label: 'Pending',
      };
    case 'failed':
      return {
        bg: Palette.semantic.errorBg,
        text: Palette.semantic.error,
        label: 'Failed',
      };
    default:
      return {
        bg: Palette.neutrals.border,
        text: Palette.neutrals.slate,
        label: status,
      };
  }
};

const formatCategory = (cat: string) => {
  return cat
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

export const WalletTransactionItem: React.FC<WalletTransactionItemProps> = ({
  transaction,
  onPress,
}) => {
  const isCredit = transaction.entry_type === 'credit';
  const badge = getStatusBadgeStyle(transaction.status);
  const txTitle = transaction.narration || formatCategory(transaction.transaction_category);

  return (
    <TouchableOpacity
      style={styles.txCard}
      onPress={() => onPress(transaction)}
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
          color={isCredit ? Palette.semantic.successGreen : Palette.semantic.error}
        />
      </View>

      <View style={styles.txInfoCol}>
        <Text style={styles.txTitleText} numberOfLines={1}>
          {txTitle}
        </Text>
        <Text style={styles.txMetaText}>
          {new Date(transaction.created_at).toLocaleDateString('en-NG', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}{' '}
          • {transaction.transaction_reference.slice(0, 16)}
        </Text>
        {Boolean(transaction.fee_amount && transaction.fee_amount > 0) && (
          <Text style={styles.txFeeText}>
            Fee: -₦{transaction.fee_amount.toLocaleString()}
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
          {isCredit ? '+' : '-'}₦{transaction.amount.toLocaleString()}
        </Text>
        <View style={[styles.txBadgePill, { backgroundColor: badge.bg }]}>
          <Text style={[styles.txBadgeText, { color: badge.text }]}>
            {badge.label}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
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
    backgroundColor: Palette.semantic.successBg,
  },
  txIconDebit: {
    backgroundColor: Palette.semantic.errorBg,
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
    color: Palette.semantic.successGreen,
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
});
