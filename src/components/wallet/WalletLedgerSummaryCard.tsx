import { Palette, SpacingScale } from '@/constants/theme';
import { LedgerSummary } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface WalletLedgerSummaryCardProps {
  summary: LedgerSummary | null;
}

export const WalletLedgerSummaryCard: React.FC<WalletLedgerSummaryCardProps> = ({
  summary,
}) => {
  if (!summary || (summary.total_credits === 0 && summary.total_debits === 0)) {
    return null;
  }

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryCol}>
        <View style={styles.summaryLabelRow}>
          <View style={styles.creditIconCircle}>
            <Ionicons name="arrow-down" size={12} color={Palette.semantic.successGreen} />
          </View>
          <Text style={styles.summaryLabel}>Total Inflow</Text>
        </View>
        <Text style={styles.summaryCreditValue}>
          +₦{summary.total_credits.toLocaleString()}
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
        <Text style={styles.summaryDebitValue}>
          -₦{summary.total_debits.toLocaleString()}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  summaryCard: {
    flexDirection: 'row',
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
  summaryCol: {
    flex: 1,
  },
  summaryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  creditIconCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Palette.semantic.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  debitIconCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryCreditValue: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.semantic.successGreen,
  },
  summaryDebitValue: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.semantic.error,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Palette.neutrals.mist,
    marginHorizontal: SpacingScale.md,
  },
});
