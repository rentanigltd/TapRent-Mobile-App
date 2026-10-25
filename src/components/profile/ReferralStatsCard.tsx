import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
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
  totalReferrals = 0,
  qualifiedCount = 0,
  pendingCount = 0,
  totalRewardDisbursed = 0,
  currency = 'NGN',
  isLoading = false,
}) => {
  const currencySymbol = currency === 'NGN' ? '₦' : `${currency} `;
  const formattedDisbursed = isLoading
    ? '—'
    : `${currencySymbol}${(totalRewardDisbursed ?? 0).toLocaleString()}`;

  return (
    <View style={styles.container}>
      {/* Primary Hero: Total rewards disbursed */}
      <View style={styles.disbursedCard}>
        <View style={styles.disbursedHeader}>
          <Text style={styles.disbursedLabel}>TOTAL REWARDS DISBURSED</Text>
          <View style={styles.disbursedPill}>
            <Ionicons name="checkmark-circle" size={12} color={Palette.semantic.successGreen} />
            <Text style={styles.disbursedPillText}>Disbursed</Text>
          </View>
        </View>
        <Text style={styles.disbursedAmount}>{formattedDisbursed}</Text>
      </View>

      {/* 3-Column Breakdown: Total Referrals | Qualified | Pending */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{isLoading ? '—' : totalReferrals}</Text>
          <Text style={styles.statLabel}>Total referrals</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statVal, { color: Palette.semantic.successGreen }]}>
            {isLoading ? '—' : qualifiedCount}
          </Text>
          <Text style={styles.statLabel}>Qualified</Text>
        </View>

        <View style={styles.statCard}>
          <Text
            style={[
              styles.statVal,
              { color: (pendingCount ?? 0) > 0 ? Palette.semantic.warning : Palette.neutrals.ash },
            ]}
          >
            {isLoading ? '—' : pendingCount}
          </Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  disbursedCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  disbursedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  disbursedLabel: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.slate,
    letterSpacing: 0.6,
  },
  disbursedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.semantic.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  disbursedPillText: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.semantic.successGreen,
  },
  disbursedAmount: {
    fontFamily: 'P700',
    fontSize: 26,
    color: Palette.primary.darkGreen,
    letterSpacing: -0.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: SpacingScale.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  statVal: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  statLabel: {
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
    textAlign: 'center',
  },
});


