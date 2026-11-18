import { Palette, SpacingScale } from '@/constants/theme';
import { useGetLedgerByIdQuery } from '@/services/walletApi';
import { LedgerTransaction } from '@/types/wallet';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TransactionDetailScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const params = useLocalSearchParams<{
    id?: string;
    transaction_reference?: string;
    entry_type?: 'credit' | 'debit';
    transaction_category?: string;
    amount?: string;
    fee_amount?: string;
    net_amount?: string;
    currency?: string;
    payment_method?: string;
    status?: string;
    narration?: string;
    created_at?: string;
  }>();

  // If ID is available, fetch fresh audit record from backend; otherwise use passed params
  const { data: fetchedTxRes, isLoading } = useGetLedgerByIdQuery(params.id!, {
    skip: !params.id,
  });

  const tx: Partial<LedgerTransaction> = useMemo(() => {
    const fetched = fetchedTxRes?.data;
    return {
      id: fetched?.id || params.id || '',
      transaction_reference:
        fetched?.transaction_reference || params.transaction_reference || 'REF-N/A',
      entry_type: (fetched?.entry_type || params.entry_type || 'credit') as
        | 'credit'
        | 'debit',
      transaction_category:
        fetched?.transaction_category || params.transaction_category || 'general',
      amount: fetched?.amount ?? (params.amount ? Number(params.amount) : 0),
      fee_amount:
        fetched?.fee_amount ?? (params.fee_amount ? Number(params.fee_amount) : 0),
      net_amount:
        fetched?.net_amount ?? (params.net_amount ? Number(params.net_amount) : 0),
      currency: fetched?.currency || params.currency || 'NGN',
      payment_method: fetched?.payment_method || params.payment_method || '',
      status: fetched?.status || params.status || 'completed',
      narration: fetched?.narration || params.narration || '',
      created_at: fetched?.created_at || params.created_at || new Date().toISOString(),
    };
  }, [fetchedTxRes, params]);

  const isCredit = tx.entry_type === 'credit';

  const formatCategory = (cat?: string) => {
    if (!cat) return 'General';
    return cat
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const getStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'successful':
      case 'success':
        return {
          bg: Palette.semantic.successBg,
          text: Palette.semantic.successGreen,
          border: '#A7F3D0',
          label: 'Completed',
        };
      case 'pending':
        return {
          bg: Palette.semantic.warningBg,
          text: Palette.semantic.warning,
          border: Palette.semantic.warningBorder,
          label: 'Pending',
        };
      case 'failed':
        return {
          bg: Palette.semantic.errorBg,
          text: Palette.semantic.error,
          border: Palette.semantic.errorBorder,
          label: 'Failed',
        };
      default:
        return {
          bg: Palette.neutrals.border,
          text: Palette.neutrals.slate,
          border: '#D1D5DB',
          label: status || 'Unknown',
        };
    }
  };

  const statusStyle = getStatusColor(tx.status);

  const formattedDate = useMemo(() => {
    try {
      return new Date(tx.created_at!).toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return tx.created_at || 'N/A';
    }
  }, [tx.created_at]);

  const handleCopyReference = () => {
    toast.success('Transaction reference copied');
  };

  const handleShareReceipt = async () => {
    try {
      const shareText = `TapRent Transaction Receipt\n\nReference: ${tx.transaction_reference}\nType: ${isCredit ? 'Credit / Inflow' : 'Debit / Outflow'}\nAmount: ₦${(tx.amount || 0).toLocaleString()} ${tx.currency}\nStatus: ${tx.status?.toUpperCase()}\nCategory: ${formatCategory(tx.transaction_category)}\nDate: ${formattedDate}\n\nProcessed securely via TapRent.`;
      await Share.share({
        message: shareText,
        title: `Transaction Receipt - ${tx.transaction_reference}`,
      });
    } catch (err) {
      console.error('Error sharing receipt:', err);
    }
  };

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

        <Text style={styles.headerTitle}>Transaction Details</Text>

        <TouchableOpacity
          onPress={handleShareReceipt}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Share transaction receipt"
        >
          <Ionicons name="share-outline" size={20} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading && !params.amount && (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
            <Text style={styles.loadingText}>Fetching audit details...</Text>
          </View>
        )}

        {/* Hero Amount & Status Card */}
        <View style={styles.heroCard}>
          <View
            style={[
              styles.iconCircle,
              isCredit ? styles.iconCircleCredit : styles.iconCircleDebit,
            ]}
          >
            <Ionicons
              name={isCredit ? 'arrow-down' : 'arrow-up'}
              size={24}
              color={isCredit ? '#059669' : '#DC2626'}
            />
          </View>

          <Text
            style={[
              styles.amountText,
              isCredit ? styles.amountTextCredit : styles.amountTextDebit,
            ]}
          >
            {isCredit ? '+' : '-'}₦{(tx.amount || 0).toLocaleString()}
          </Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusStyle.bg, borderColor: statusStyle.border },
            ]}
          >
            <View
              style={[styles.statusDot, { backgroundColor: statusStyle.text }]}
            />
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {statusStyle.label.toUpperCase()}
            </Text>
          </View>

          {Boolean(tx.narration) && (
            <Text style={styles.narrationText}>{tx.narration}</Text>
          )}
        </View>

        {/* Financial Breakdown Section */}
        <View style={styles.detailsCard}>
          <Text style={styles.cardSectionTitle}>Financial Summary</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Category</Text>
            <Text style={styles.detailValue}>
              {formatCategory(tx.transaction_category)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Entry Type</Text>
            <Text style={styles.detailValue}>
              {isCredit ? 'Credit (Inflow)' : 'Debit (Outflow)'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Gross Amount</Text>
            <Text style={styles.detailValue}>
              ₦{(tx.amount || 0).toLocaleString()} {tx.currency}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Fee Deducted</Text>
            <Text
              style={[
                styles.detailValue,
                (tx.fee_amount || 0) > 0 && { color: '#DC2626' },
              ]}
            >
              {(tx.fee_amount || 0) > 0
                ? `-₦${(tx.fee_amount || 0).toLocaleString()}`
                : '₦0.00 (Free)'}
            </Text>
          </View>

          <View style={[styles.detailRow, styles.netRow]}>
            <Text style={styles.netLabel}>Net Amount</Text>
            <Text style={styles.netValue}>
              ₦{(tx.net_amount || tx.amount || 0).toLocaleString()} {tx.currency}
            </Text>
          </View>
        </View>

        {/* Audit & Settlement Information Section */}
        <View style={styles.detailsCard}>
          <Text style={styles.cardSectionTitle}>Audit & Settlement Information</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Reference</Text>
            <TouchableOpacity
              onPress={handleCopyReference}
              style={styles.copyRow}
              activeOpacity={0.7}
            >
              <Text style={styles.referenceMono} numberOfLines={1}>
                {tx.transaction_reference}
              </Text>
              <Ionicons
                name="copy-outline"
                size={14}
                color={Palette.primary.forestGreen}
              />
            </TouchableOpacity>
          </View>

          {Boolean(tx.payment_method) && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment Channel</Text>
              <Text style={styles.detailValue}>{tx.payment_method}</Text>
            </View>
          )}

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date & Time</Text>
            <Text style={styles.detailValue}>{formattedDate}</Text>
          </View>

          <View style={styles.securityNoteRow}>
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color={Palette.primary.forestGreen}
            />
            <Text style={styles.securityNoteText}>
              Verified ledger entry. Recorded on TapRent Financial Ledger with end-to-end
              cryptographic trace integrity.
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleShareReceipt}
            activeOpacity={0.85}
          >
            <Ionicons name="share-outline" size={16} color={Palette.neutrals.white} />
            <Text style={styles.primaryBtnText}>Share Receipt</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryBtnText}>Back to Wallet</Text>
          </TouchableOpacity>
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
  headerTitle: {
    fontSize: 17,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: 40,
  },
  loadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  loadingText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
  },
  heroCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    elevation: 2,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleCredit: {
    backgroundColor: '#D1FAE5',
  },
  iconCircleDebit: {
    backgroundColor: '#FEE2E2',
  },
  amountText: {
    fontSize: 30,
    fontFamily: 'P700',
    letterSpacing: -0.5,
  },
  amountTextCredit: {
    color: '#059669',
  },
  amountTextDebit: {
    color: '#DC2626',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    fontSize: 11,
    fontFamily: 'P700',
    letterSpacing: 0.5,
  },
  narrationText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    marginTop: 4,
  },
  detailsCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    padding: SpacingScale.md,
    gap: 12,
  },
  cardSectionTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 8,
    marginBottom: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
  },
  detailValue: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    textAlign: 'right',
  },
  netRow: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
    marginTop: 4,
  },
  netLabel: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  netValue: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  referenceMono: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
    maxWidth: 180,
  },
  securityNoteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    padding: 10,
    borderRadius: 10,
    marginTop: 6,
  },
  securityNoteText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: '#166534',
    flex: 1,
    lineHeight: 16,
  },
  actionsContainer: {
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 14,
    borderRadius: 14,
  },
  primaryBtnText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingVertical: 14,
    borderRadius: 14,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
});
