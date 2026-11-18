import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { LedgerTransaction } from '@/types/wallet';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface TransactionDetailModalProps {
  visible: boolean;
  onClose: () => void;
  transaction: LedgerTransaction | null;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  visible,
  onClose,
  transaction,
}) => {
  const { toast } = useToast();

  if (!transaction) return null;

  const isCredit = transaction.entry_type === 'credit';

  const formatCategory = (cat: string) => {
    return cat
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'successful':
      case 'success':
        return {
          bg: Palette.semantic.successBg,
          text: Palette.semantic.successGreen,
        };
      case 'pending':
        return {
          bg: Palette.semantic.warningBg,
          text: Palette.semantic.warning,
        };
      case 'failed':
        return {
          bg: Palette.semantic.errorBg,
          text: Palette.semantic.error,
        };
      default:
        return {
          bg: Palette.neutrals.border,
          text: Palette.neutrals.slate,
        };
    }
  };

  const statusStyle = getStatusColor(transaction.status);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Transaction Details</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
            </TouchableOpacity>
          </View>

          {/* Amount Badge Banner */}
          <View style={styles.amountBanner}>
            <View
              style={[
                styles.iconBox,
                isCredit ? styles.iconCredit : styles.iconDebit,
              ]}
            >
              <Ionicons
                name={isCredit ? 'arrow-down' : 'arrow-up'}
                size={22}
                color={isCredit ? '#059669' : '#DC2626'}
              />
            </View>
            <Text
              style={[
                styles.amountText,
                isCredit ? styles.amountCredit : styles.amountDebit,
              ]}
            >
              {isCredit ? '+' : '-'}₦{transaction.amount.toLocaleString()}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <Text style={[styles.statusText, { color: statusStyle.text }]}>
                {transaction.status.toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Details Table */}
          <View style={styles.detailsList}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Category</Text>
              <Text style={styles.detailValue}>{formatCategory(transaction.transaction_category)}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Reference</Text>
              <TouchableOpacity
                onPress={() => {
                  toast.success('Reference copied');
                }}
                style={styles.copyRow}
              >
                <Text style={styles.detailValueMono} numberOfLines={1}>
                  {transaction.transaction_reference}
                </Text>
                <Ionicons name="copy-outline" size={14} color={Palette.primary.forestGreen} />
              </TouchableOpacity>
            </View>

            {transaction.narration ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Narration</Text>
                <Text style={styles.detailValue} numberOfLines={2}>
                  {transaction.narration}
                </Text>
              </View>
            ) : null}

            {transaction.fee_amount > 0 ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Fee Deducted</Text>
                <Text style={[styles.detailValue, { color: '#DC2626' }]}>
                  -₦{transaction.fee_amount.toLocaleString()}
                </Text>
              </View>
            ) : null}

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Net Amount</Text>
              <Text style={styles.detailValueBold}>
                ₦{transaction.net_amount.toLocaleString()} {transaction.currency}
              </Text>
            </View>

            {transaction.payment_method ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Payment Method</Text>
                <Text style={styles.detailValue}>{transaction.payment_method}</Text>
              </View>
            ) : null}

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date & Time</Text>
              <Text style={styles.detailValue}>
                {new Date(transaction.created_at).toLocaleString('en-NG', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </Text>
            </View>
          </View>

          {/* Close button */}
          <TouchableOpacity style={styles.closeActionBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.closeActionBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.md,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.sm,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  closeBtn: {
    padding: 4,
  },
  amountBanner: {
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
    marginBottom: SpacingScale.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconCredit: {
    backgroundColor: '#D1FAE5',
  },
  iconDebit: {
    backgroundColor: '#FEE2E2',
  },
  amountText: {
    fontSize: 26,
    fontFamily: 'P700',
    marginBottom: 6,
  },
  amountCredit: {
    color: '#059669',
  },
  amountDebit: {
    color: '#DC2626',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontFamily: 'P700',
    letterSpacing: 0.5,
  },
  detailsList: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    flex: 1,
  },
  detailValue: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    flex: 1.5,
    textAlign: 'right',
  },
  detailValueBold: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    flex: 1.5,
    textAlign: 'right',
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1.5,
    justifyContent: 'flex-end',
  },
  detailValueMono: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.primary.forestGreen,
  },
  closeActionBtn: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.lg,
  },
  closeActionBtnText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
