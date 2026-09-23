import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { Review } from '@/types/review';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StarRating } from './StarRating';

interface ReviewItemProps {
  review: Review;
}

function getTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 5) return `${diffWeeks}w ago`;
  return `${diffMonths}mo ago`;
}

export function ReviewItem({ review }: ReviewItemProps) {
  // Extract initials for avatar
  const initials = review.reviewer_name
    .split(' ')
    .map((n) => n.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');

  return (
    <View style={styles.container}>
      {/* Reviewer header row */}
      <View style={styles.headerRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        <View style={styles.headerMeta}>
          <View style={styles.nameRow}>
            <Text style={styles.reviewerName} numberOfLines={1}>
              {review.reviewer_name}
            </Text>
            {review.is_verified_interaction && (
              <Ionicons
                name="checkmark-circle"
                size={14}
                color={Palette.primary.forestGreen}
              />
            )}
          </View>
          <View style={styles.ratingTimeRow}>
            <StarRating rating={review.rating} size={12} />
            <Text style={styles.timeText}>{getTimeAgo(review.created_at)}</Text>
          </View>
        </View>
      </View>

      {/* Review headline */}
      {review.headline ? (
        <Text style={styles.headline}>{review.headline}</Text>
      ) : null}

      {/* Review body text */}
      <Text style={styles.reviewText}>{review.review}</Text>

      {/* Verified badge */}
      {review.is_verified_interaction && (
        <View style={styles.verifiedBadge}>
          <Ionicons name="shield-checkmark" size={12} color={Palette.primary.forestGreen} />
          <Text style={styles.verifiedText}>Verified {review.interaction_type?.replace(/_/g, ' ')}</Text>
        </View>
      )}

      {/* Owner response (if any) */}
      {review.response_text ? (
        <View style={styles.responseContainer}>
          <Text style={styles.responseLabel}>Owner Response</Text>
          <Text style={styles.responseText}>{review.response_text}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SpacingScale.sm,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SpacingScale.sm,
  },
  avatarText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  headerMeta: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reviewerName: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    flex: 1,
  },
  ratingTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  timeText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  headline: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  reviewText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 20,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: SpacingScale.sm,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  verifiedText: {
    fontSize: 10,
    fontFamily: 'P500',
    color: Palette.primary.forestGreen,
    textTransform: 'capitalize',
  },
  responseContainer: {
    marginTop: SpacingScale.sm,
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 8,
    padding: SpacingScale.sm,
    borderLeftWidth: 3,
    borderLeftColor: Palette.primary.forestGreen,
  },
  responseLabel: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
    marginBottom: 2,
  },
  responseText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
});
