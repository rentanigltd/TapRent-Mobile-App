import { Palette, SpacingScale, Typography } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StarRating } from './StarRating';

interface ReviewSummaryCardProps {
  averageRating: number;
  totalReviews: number;
  starDistribution: Record<string, number>;
}

export function ReviewSummaryCard({
  averageRating,
  totalReviews,
  starDistribution,
}: ReviewSummaryCardProps) {
  // Calculate the max count for bar scaling
  const maxCount = Math.max(
    ...Object.values(starDistribution),
    1 // Prevent division by zero
  );

  return (
    <View style={styles.container}>
      {/* Left side: Big rating number + stars */}
      <View style={styles.ratingOverview}>
        <Text style={styles.ratingNumber}>
          {averageRating > 0 ? averageRating.toFixed(1) : '—'}
        </Text>
        <StarRating rating={averageRating} size={16} />
        <Text style={styles.reviewCount}>
          {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
        </Text>
      </View>

      {/* Right side: Star distribution bars */}
      <View style={styles.distributionContainer}>
        {[5, 4, 3, 2, 1].map((star) => {
          const count = starDistribution[String(star)] || 0;
          const barWidth = totalReviews > 0 ? (count / maxCount) * 100 : 0;

          return (
            <View key={star} style={styles.distributionRow}>
              <Text style={styles.starLabel}>{star}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${barWidth}%` },
                    barWidth > 0 && styles.barFillActive,
                  ]}
                />
              </View>
              <Text style={styles.countLabel}>{count}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    gap: SpacingScale.lg,
  },
  ratingOverview: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  ratingNumber: {
    fontSize: 36,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    lineHeight: 42,
  },
  reviewCount: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 4,
  },
  distributionContainer: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starLabel: {
    width: 12,
    textAlign: 'center',
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.slate,
  },
  barTrack: {
    flex: 1,
    height: 6,
    backgroundColor: Palette.neutrals.mist,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Palette.neutrals.mist,
  },
  barFillActive: {
    backgroundColor: '#F59E0B',
  },
  countLabel: {
    width: 20,
    textAlign: 'right',
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
});
