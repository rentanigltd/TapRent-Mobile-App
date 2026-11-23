import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
} from '@/constants/theme';
import { LedgerTransaction } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WalletTransactionItemProps {
  transaction: LedgerTransaction;
  onPress: (transaction: LedgerTransaction) => void;
}

export const getStatusBadgeStyle = (status: string) => {
  switch ((status || '').toLowerCase()) {
    case 'completed':
    case 'successful':
    case 'success':
      return {
        bg: Surface.tint,
        text: Palette.primary.forestGreen,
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
        bg: Surface.subtle,
        text: Palette.neutrals.slate,
        label: status || 'Unknown',
      };
  }
};

const formatCategory = (cat: string) => {
  if (!cat) return 'Transaction';
  return cat
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

const formatTransactionDate = (rawDate: string): string => {
  try {
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return 'Date unavailable';
    return parsed.toLocaleDateString('en-NG', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Date unavailable';
  }
};

export const WalletTransactionItem: React.FC<WalletTransactionItemProps> = React.memo(
  ({ transaction, onPress }) => {
    const isCredit = transaction.entry_type === 'credit';
    const badge = getStatusBadgeStyle(transaction.status);
    const txTitle =
      transaction.narration || formatCategory(transaction.transaction_category);
    const amountLabel = `${isCredit ? '+' : '-'}₦${transaction.amount.toLocaleString('en-NG')}`;
    const shortRef = transaction.transaction_reference
      ? transaction.transaction_reference.slice(0, 16)
      : '';

    return (
      <TouchableOpacity
        style={styles.txCard}
        onPress={() => onPress(transaction)}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={`${txTitle}, ${amountLabel}, ${badge.label}`}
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
            color={isCredit ? Palette.primary.forestGreen : Palette.semantic.error}
          />
        </View>

        <View style={styles.txInfoCol}>
          <Text style={styles.txTitleText} numberOfLines={1}>
            {txTitle}
          </Text>
          <Text style={styles.txMetaText} numberOfLines={1}>
            {formatTransactionDate(transaction.created_at)}
            {shortRef ? ` · ${shortRef}` : ''}
          </Text>
          {Boolean(transaction.fee_amount && transaction.fee_amount > 0) && (
            <Text style={styles.txFeeText}>
              Fee: -₦{transaction.fee_amount.toLocaleString('en-NG')}
            </Text>
          )}
        </View>

        <View style={styles.txAmountCol}>
          <Text
            style={[
              styles.txAmountText,
              isCredit ? styles.txAmountCredit : styles.txAmountDebit,
            ]}
            numberOfLines={1}
          >
            {amountLabel}
          </Text>
          <View style={[styles.txBadgePill, { backgroundColor: badge.bg }]}>
            <Text style={[styles.txBadgeText, { color: badge.text }]}>
              {badge.label}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);

WalletTransactionItem.displayName = 'WalletTransactionItem';

const styles = StyleSheet.create({
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min + 22,
    backgroundColor: Surface.card,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  txIconSquare: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconCredit: {
    backgroundColor: Surface.tint,
  },
  txIconDebit: {
    backgroundColor: Palette.semantic.errorBg,
  },
  txInfoCol: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
    marginRight: 8,
  },
  txTitleText: {
    fontSize: 13.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  txMetaText: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  txFeeText: {
    fontSize: 10.5,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    marginTop: 2,
  },
  txAmountCol: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  txAmountText: {
    fontSize: 14,
    fontFamily: 'P700',
  },
  txAmountCredit: {
    color: Palette.primary.forestGreen,
  },
  txAmountDebit: {
    color: Palette.neutrals.ink,
  },
  txBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    marginTop: 4,
  },
  txBadgeText: {
    fontSize: 10.5,
    fontFamily: 'P600',
    textTransform: 'capitalize',
  },
});
