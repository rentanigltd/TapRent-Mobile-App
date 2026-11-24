import { EmptyState } from '@/components/ui/empty-state';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
} from '@/constants/theme';
import { useGetLedgerByIdQuery } from '@/services/walletApi';
import { LedgerTransaction } from '@/types/wallet';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Clipboard,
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

  const requestedId = typeof params.id === 'string' ? params.id.trim() : '';

  const {
    data: fetchedTxRes,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetLedgerByIdQuery(requestedId, {
    skip: !requestedId,
  });

  const fetched = fetchedTxRes?.data;
  const hasServerOrPassedData = Boolean(
    fetched ||
      (params.transaction_reference && params.amount !== undefined && params.status)
  );

  const tx: Partial<LedgerTransaction> | null = useMemo(() => {
    if (!hasServerOrPassedData) return null;

    return {
      id: fetched?.id || requestedId,
      transaction_reference:
        fetched?.transaction_reference || params.transaction_reference || '',
      entry_type: (fetched?.entry_type || params.entry_type || 'debit') as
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
      // Never assume 'completed' if server status is missing or pending
      status: fetched?.status || params.status || 'unknown',
      narration: fetched?.narration || params.narration || '',
      created_at: fetched?.created_at || params.created_at || '',
    };
  }, [fetched, hasServerOrPassedData, params, requestedId]);

  const isCredit = tx?.entry_type === 'credit';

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
          bg: Surface.tint,
          text: Palette.primary.forestGreen,
          border: Palette.primary.lightGreen,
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
          bg: Surface.subtle,
          text: Palette.neutrals.slate,
          border: Surface.hairline,
          label: status || 'Unknown',
        };
    }
  };

  const statusStyle = getStatusColor(tx?.status);

  const rawCreatedAt = tx?.created_at;
  const formattedDate = useMemo(() => {
    if (!rawCreatedAt) return 'Unavailable';
    try {
      const parsed = new Date(rawCreatedAt);
      if (Number.isNaN(parsed.getTime())) return rawCreatedAt;
      return parsed.toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return rawCreatedAt;
    }
  }, [rawCreatedAt]);

  const cleanReference = tx?.transaction_reference?.trim() || '';
  const hasCopyableReference = Boolean(
    cleanReference && cleanReference !== 'REF-N/A'
  );

  const handleCopyReference = () => {
    if (!hasCopyableReference) {
      toast.error('Transaction reference is unavailable');
      return;
    }

    try {
      if (typeof Clipboard?.setString !== 'function') {
        toast.error('Unable to access device clipboard');
        return;
      }
      Clipboard.setString(cleanReference);
      toast.success('Transaction reference copied');
    } catch {
      toast.error('Unable to copy transaction reference');
    }
  };

  const handleShareReceipt = async () => {
    if (!tx) return;
    try {
      const shareText = `TAPRENT Transaction Receipt\n\nReference: ${
        hasCopyableReference ? cleanReference : 'Unavailable'
      }\nType: ${isCredit ? 'Credit / Inflow' : 'Debit / Outflow'}\nAmount: ₦${(
        tx.amount || 0
      ).toLocaleString('en-NG')} ${tx.currency}\nStatus: ${statusStyle.label.toUpperCase()}\nCategory: ${formatCategory(
        tx.transaction_category
      )}\nDate: ${formattedDate}\n\nProcessed securely via TAPRENT.`;
      await Share.share({
        message: shareText,
        title: `Transaction Receipt${hasCopyableReference ? ` - ${cleanReference}` : ''}`,
      });
    } catch (err) {
      console.error('Error sharing receipt:', err);
    }
  };

  const fetchErrorMessage =
    (error as any)?.data?.error ||
    (error as any)?.data?.message ||
    'Unable to load this transaction record right now. Please try again.';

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

        <Text style={styles.headerTitle} accessibilityRole="header">
          Transaction Details
        </Text>

        {tx ? (
          <TouchableOpacity
            onPress={handleShareReceipt}
            style={styles.iconBtn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Share transaction receipt"
          >
            <Ionicons name="share-outline" size={20} color={Palette.neutrals.ink} />
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!requestedId && !tx ? (
          <View style={styles.stateSurface}>
            <EmptyState
              variant="error"
              iconName="document-text-outline"
              title="Transaction Not Found"
              subtitle="This transaction link is missing a valid transaction identifier."
              actionLabel="Back to Wallet"
              onAction={() => router.back()}
            />
          </View>
        ) : (isLoading || isFetching) && !tx ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
            <Text style={styles.loadingText}>Loading transaction record...</Text>
          </View>
        ) : isError && !tx ? (
          <View style={styles.stateSurface}>
            <EmptyState
              variant="error"
              iconName="cloud-offline-outline"
              title="Could Not Load Transaction"
              subtitle={fetchErrorMessage}
              actionLabel="Retry"
              onAction={() => {
                if (requestedId) {
                  refetch();
                }
              }}
            />
          </View>
        ) : tx ? (
          <>
            {isError && requestedId ? (
              <View style={styles.staleBanner} accessibilityRole="alert">
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color={Palette.semantic.warning}
                />
                <Text style={styles.staleBannerText}>
                  Showing cached summary. Could not refresh live status.
                </Text>
                <TouchableOpacity
                  onPress={() => refetch()}
                  style={styles.inlineRetryBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Retry fetching latest transaction status"
                >
                  <Text style={styles.inlineRetryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : null}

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
                  color={
                    isCredit ? Palette.primary.forestGreen : Palette.semantic.error
                  }
                />
              </View>

              <Text
                style={[
                  styles.amountText,
                  isCredit ? styles.amountTextCredit : styles.amountTextDebit,
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {isCredit ? '+' : '-'}₦{(tx.amount || 0).toLocaleString('en-NG')}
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
                  ₦{(tx.amount || 0).toLocaleString('en-NG')} {tx.currency}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Fee Deducted</Text>
                <Text
                  style={[
                    styles.detailValue,
                    (tx.fee_amount || 0) > 0 && styles.feeText,
                  ]}
                >
                  {(tx.fee_amount || 0) > 0
                    ? `-₦${(tx.fee_amount || 0).toLocaleString('en-NG')}`
                    : '₦0.00'}
                </Text>
              </View>

              <View style={[styles.detailRow, styles.netRow]}>
                <Text style={styles.netLabel}>Net Amount</Text>
                <Text style={styles.netValue}>
                  ₦{(tx.net_amount || tx.amount || 0).toLocaleString('en-NG')}{' '}
                  {tx.currency}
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
                  style={[
                    styles.copyRow,
                    !hasCopyableReference && styles.copyRowDisabled,
                  ]}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={
                    hasCopyableReference
                      ? `Copy transaction reference ${cleanReference}`
                      : 'Transaction reference unavailable'
                  }
                >
                  <Text style={styles.referenceMono} numberOfLines={1}>
                    {hasCopyableReference ? cleanReference : 'Unavailable'}
                  </Text>
                  {hasCopyableReference && (
                    <Ionicons
                      name="copy-outline"
                      size={15}
                      color={Palette.primary.forestGreen}
                    />
                  )}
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
                  Recorded on the TAPRENT Financial Ledger. Status reflects the latest server-confirmed settlement state.
                </Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleShareReceipt}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Share receipt"
              >
                <Ionicons name="share-outline" size={16} color={Palette.neutrals.white} />
                <Text style={styles.primaryBtnText}>Share Receipt</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => router.back()}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Back to Wallet"
              >
                <Text style={styles.secondaryBtnText}>Back to Wallet</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : null}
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
    paddingVertical: 6,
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
  headerSpacer: {
    width: TouchTarget.min,
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: 40,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.xl,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  stateSurface: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  staleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.semantic.warningBg,
    borderWidth: 1,
    borderColor: Palette.semantic.warningBorder,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  staleBannerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  inlineRetryBtn: {
    minHeight: TouchTarget.min - 8,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  inlineRetryText: {
    fontSize: 12,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  heroCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleCredit: {
    backgroundColor: Surface.tint,
  },
  iconCircleDebit: {
    backgroundColor: Palette.semantic.errorBg,
  },
  amountText: {
    fontSize: 30,
    fontFamily: 'P700',
    letterSpacing: -0.5,
  },
  amountTextCredit: {
    color: Palette.primary.forestGreen,
  },
  amountTextDebit: {
    color: Palette.neutrals.ink,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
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
    marginTop: 2,
  },
  detailsCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    gap: 12,
  },
  cardSectionTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    paddingBottom: 8,
    marginBottom: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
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
    flexShrink: 1,
  },
  feeText: {
    color: Palette.semantic.error,
  },
  netRow: {
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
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
    minHeight: TouchTarget.min - 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.sm,
  },
  copyRowDisabled: {
    backgroundColor: Surface.subtle,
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
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    padding: 10,
    borderRadius: Radii.md,
    marginTop: 4,
  },
  securityNoteText: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    flex: 1,
    lineHeight: 16,
  },
  actionsContainer: {
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.md,
  },
  primaryBtnText: {
    fontSize: 14.5,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  secondaryBtn: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.md,
  },
  secondaryBtnText: {
    fontSize: 14.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
});
