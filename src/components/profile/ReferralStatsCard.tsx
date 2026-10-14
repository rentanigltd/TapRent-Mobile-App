import { Palette, SpacingScale } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface ReferralStatsCardProps {
  totalReferrals?: number;
  qualifiedCount?: number;
  pendingCount?: number;
  totalRewardDisbursed?: number;
  currency?: string;
  isLoading?: boolean;
}

export const ReferralStatsCard: React.FC<ReferralStatsCardProps> = ({
  totalReferrals,
  qualifiedCount,
  pendingCount,
  totalRewardDisbursed,
  currency = 'NGN',
  isLoading = false,
}) => {
  const currencySymbol = currency === 'NGN' ? '₦' : `${currency} `;
  const formattedEarned = isLoading
    ? '—'
    : `${currencySymbol}${(totalRewardDisbursed ?? 0).toLocaleString()}`;

  return (
    <View style={styles.statsRow}>
      <View style={styles.statCard}>
        <Text style={styles.statVal}>{isLoading ? '—' : (totalReferrals ?? 0)}</Text>
        <Text style={styles.statLabel}>Total Invited</Text>
      </View>

      <View style={styles.statCard}>
        <Text style={[styles.statVal, { color: Palette.primary.darkGreen }]}>
          {isLoading ? '—' : (qualifiedCount ?? 0)}
        </Text>
        <Text style={styles.statLabel}>
          Qualified{pendingCount && pendingCount > 0 ? ` (${pendingCount} pend.)` : ''}
        </Text>
      </View>

      <View style={styles.statCard}>
        <Text style={[styles.statVal, { color: Palette.semantic.successGreen }]}>
          {formattedEarned}
        </Text>
        <Text style={styles.statLabel}>Total Earned</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  statVal: {
    fontFamily: 'P700',
    fontSize: 17,
    color: Palette.primary.darkGreen,
  },
  statLabel: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
    textAlign: 'center',
  },
});

