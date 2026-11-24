import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  calculateInspectionPayoutBreakdown,
  InspectionFeeRules,
} from '@/utils/billingHelpers';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface InspectionPayoutNoticeCardProps {
  grossFee: number;
  feeRules: InspectionFeeRules;
  compact?: boolean;
}

export function InspectionPayoutNoticeCard({
  grossFee,
  feeRules,
  compact = false,
}: InspectionPayoutNoticeCardProps) {
  const breakdown = calculateInspectionPayoutBreakdown(grossFee, feeRules);

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.headerRow}>
        <Ionicons
          name="shield-checkmark-outline"
          size={16}
          color={Palette.primary.darkGreen}
        />
        <Text style={styles.title}>Inspection Payout & Platform Fee</Text>
      </View>

      {breakdown.grossFee > 0 ? (
        <View style={styles.rowsContainer}>
          <View style={styles.row}>
            <Text style={styles.label}>Gross Fee (paid by tenant):</Text>
            <Text style={styles.value}>₦{breakdown.grossFee.toLocaleString()}</Text>
          </View>

          {breakdown.hasAuthoritativeRate &&
          breakdown.platformPercentage !== null &&
          breakdown.minFeeNgn !== null &&
          breakdown.platformFee !== null &&
          breakdown.netPayout !== null ? (
            <>
              <Text style={styles.chargeText}>
                Platform Service Charge: TAPRENT deducts {breakdown.platformPercentage}% (min. ₦
                {breakdown.minFeeNgn.toLocaleString()}) for escrow security, slot management, and platform verification.
              </Text>
              <View style={styles.netRow}>
                <Text style={styles.netLabel}>Your Net Payout:</Text>
                <Text style={styles.netValue}>
                  ₦{breakdown.netPayout.toLocaleString()}
                </Text>
              </View>
            </>
          ) : (
            <Text style={styles.chargeText}>
              Platform Service Charge: An applicable platform service fee is deducted for escrow security, slot management, and platform verification before payout to your wallet.
            </Text>
          )}
        </View>
      ) : (
        <Text style={styles.chargeText}>
          Free inspections (₦0.00) incur no platform charges.
        </Text>
      )}

      <Text style={styles.conditionText}>
        Payout Condition: Funds are held safely in platform escrow and will be credited to your TAPRENT wallet immediately once both you and the tenant confirm that the physical inspection took place. Free inspections (₦0.00) incur no platform charges.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: SpacingScale.sm + 2,
    gap: 6,
    marginTop: SpacingScale.xs,
  },
  cardCompact: {
    marginHorizontal: 16,
    marginBottom: 10,
    marginTop: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
    flexShrink: 1,
  },
  rowsContainer: {
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    fontSize: 11.5,
  },
  value: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  chargeText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: '#166534',
    fontSize: 11,
    lineHeight: 16,
  },
  netRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#DCFCE7',
    gap: 6,
  },
  netLabel: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  netValue: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },
  conditionText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 10.5,
    lineHeight: 15,
  },
});

