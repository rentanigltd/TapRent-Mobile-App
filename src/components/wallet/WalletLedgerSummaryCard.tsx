import { Palette, Radii, SpacingScale, Surface } from '@/constants/theme';
import { LedgerSummary } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface WalletLedgerSummaryCardProps {
  summary: LedgerSummary | null;
}

export const WalletLedgerSummaryCard: React.FC<WalletLedgerSummaryCardProps> = React.memo(
  ({ summary }) => {
    const hasPendingDebits =
      typeof summary?.pending_debits === 'number' &&
      Number.isFinite(summary.pending_debits) &&
      summary.pending_debits > 0;

    if (
      !summary ||
      (summary.total_credits === 0 && summary.total_debits === 0 && !hasPendingDebits)
    ) {
      return null;
    }

    return (
      <View style={styles.summaryCard}>
        <View style={styles.totalsRow}>
          <View style={styles.summaryCol}>
            <View style={styles.summaryLabelRow}>
              <View style={styles.creditIconCircle}>
                <Ionicons name="arrow-down" size={12} color={Palette.primary.forestGreen} />
              </View>
              <Text style={styles.summaryLabel}>Total Inflow</Text>
            </View>
            <Text
              style={styles.summaryCreditValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              +₦{summary.total_credits.toLocaleString('en-NG')}
            </Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryCol}>
            <View style={styles.summaryLabelRow}>
              <View style={styles.debitIconCircle}>
                <Ionicons name="arrow-up" size={12} color={Palette.semantic.error} />
              </View>
              <Text style={styles.summaryLabel}>Total Outflow</Text>
            </View>
            <Text
              style={styles.summaryDebitValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              -₦{summary.total_debits.toLocaleString('en-NG')}
            </Text>
          </View>
        </View>

        {/* Server-reported pending debits (informational; never subtracted client-side) */}
        {hasPendingDebits && (
          <View style={styles.pendingRow}>
            <View style={styles.pendingTopRow}>
              <View style={styles.pendingLabelRow}>
                <Ionicons name="time-outline" size={14} color={Palette.semantic.warning} />
                <Text style={styles.pendingLabel}>Pending Debits</Text>
              </View>
              <Text style={styles.pendingValue}>
                ₦{summary.pending_debits.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
              </Text>
            </View>
            <Text style={styles.pendingNote}>
              In-progress debits on your ledger. Not an additional deduction from the available balance shown above.
            </Text>
          </View>
        )}
      </View>
    );
  }
);

WalletLedgerSummaryCard.displayName = 'WalletLedgerSummaryCard';

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  totalsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCol: {
    flex: 1,
    minWidth: 0,
  },
  summaryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  creditIconCircle: {
    width: 20,
    height: 20,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  debitIconCircle: {
    width: 20,
    height: 20,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryCreditValue: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  summaryDebitValue: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  summaryDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: Surface.hairline,
    marginHorizontal: SpacingScale.md,
  },
  pendingRow: {
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    gap: 4,
  },
  pendingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  pendingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pendingLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  pendingValue: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.semantic.warning,
  },
  pendingNote: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 16,
  },
});
