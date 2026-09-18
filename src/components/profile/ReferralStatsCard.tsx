import { Palette, SpacingScale } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface ReferralStatsCardProps {
  invitedCount?: number;
  totalEarned?: string;
  rewardPoints?: string;
}

export const ReferralStatsCard: React.FC<ReferralStatsCardProps> = ({
  invitedCount = 3,
  totalEarned = '₦6,000',
  rewardPoints = '2,500',
}) => {
  return (
    <View style={styles.statsRow}>
      <View style={styles.statCard}>
        <Text style={styles.statVal}>{invitedCount}</Text>
        <Text style={styles.statLabel}>Invited Friends</Text>
      </View>

      <View style={styles.statCard}>
        <Text style={[styles.statVal, { color: Palette.semantic.successGreen }]}>
          {totalEarned}
        </Text>
        <Text style={styles.statLabel}>Total Earned</Text>
      </View>

      <View style={styles.statCard}>
        <Text style={[styles.statVal, { color: Palette.semantic.warning }]}>
          {rewardPoints}
        </Text>
        <Text style={styles.statLabel}>Reward Points</Text>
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
