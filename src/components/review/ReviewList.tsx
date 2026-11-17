import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useCheckReviewEligibilityQuery, useGetReviewsQuery } from '@/services/reviewApi';
import { ReviewTargetType } from '@/types/review';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ReviewForm } from './ReviewForm';
import { ReviewItem } from './ReviewItem';
import { ReviewSummaryCard } from './ReviewSummaryCard';

interface ReviewListProps {
  targetType: ReviewTargetType;
  targetId: string;
  /**
   * 'public'  (default) — normal public view: eligibility check, Write/Edit Review button.
   * 'received' — owner viewing their own received reviews: no write/edit controls,
   *              canRespond=true passed to every ReviewItem so owner can respond.
   */
  mode?: 'public' | 'received';
  /** Optional: show retry button on network error (default: silently returns null) */
  showErrorRetry?: boolean;
}

export function ReviewList({ targetType, targetId, mode = 'public', showErrorRetry = false }: ReviewListProps) {
  const [showReviewForm, setShowReviewForm] = useState(false);

  const normalizedTargetId = typeof targetId === 'string' ? targetId.trim() : '';
  const isValidTarget = Boolean(
    normalizedTargetId &&
    normalizedTargetId !== 'sp_demo' &&
    normalizedTargetId !== 'undefined' &&
    normalizedTargetId !== 'null'
  );

  const {
    data: reviewsRes,
    isLoading,
    error,
  } = useGetReviewsQuery(
    { targetType, targetId: normalizedTargetId },
    { skip: !isValidTarget }
  );

  const {
    data: eligibilityRes,
  } = useCheckReviewEligibilityQuery(
    { targetType, targetId: normalizedTargetId },
    { skip: !isValidTarget }
  );

  const reviewsData = reviewsRes?.data;
  const eligibility = eligibilityRes?.data;
  const reviews = reviewsData?.reviews || [];
  const canReview = eligibility?.can_review ?? false;
  const hasReviewed = eligibility?.has_reviewed ?? false;
  const existingReviewId = eligibility?.existing_review_id;

  // In 'received' mode the owner should never write/edit their own profile's reviews
  const isReceivedMode = mode === 'received';

  if (!isValidTarget) {
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Reviews & Ratings</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={32} color={Palette.neutrals.silver} />
          <Text style={styles.emptyText}>Reviews unavailable for this profile</Text>
        </View>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
        <Text style={styles.loadingText}>Loading reviews...</Text>
      </View>
    );
  }

  if (error) {
    if (showErrorRetry) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="cloud-offline-outline" size={32} color={Palette.neutrals.silver} />
          <Text style={styles.emptyText}>Failed to load reviews</Text>
        </View>
      );
    }
    return null; // Silently fail — reviews are not critical on public screens
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Reviews & Ratings</Text>
        {/* Write/Edit Review only shown in public mode when eligible */}
        {!isReceivedMode && canReview && (
          <TouchableOpacity
            style={styles.writeReviewBtn}
            onPress={() => setShowReviewForm(true)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={hasReviewed ? 'create-outline' : 'add-circle-outline'}
              size={16}
              color={Palette.primary.forestGreen}
            />
            <Text style={styles.writeReviewText}>
              {hasReviewed ? 'Edit Review' : 'Write Review'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Summary card */}
      {reviewsData && (
        <ReviewSummaryCard
          averageRating={reviewsData.average_rating}
          totalReviews={reviewsData.total_reviews}
          starDistribution={reviewsData.star_distribution}
        />
      )}

      {/* Review items */}
      {reviews.length > 0 ? (
        <View style={styles.reviewsList}>
          {reviews.map((review) => (
            <ReviewItem
              key={review.id}
              review={review}
              canRespond={isReceivedMode}
              hideDeleteAction={isReceivedMode}
            />
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={32} color={Palette.neutrals.silver} />
          <Text style={styles.emptyText}>
            {isReceivedMode ? 'No reviews received yet' : 'No reviews yet'}
          </Text>
          {!isReceivedMode && canReview && (
            <Text style={styles.emptySubText}>Be the first to leave a review</Text>
          )}
        </View>
      )}

      {/* Review form modal — only in public mode */}
      {!isReceivedMode && (
        <ReviewForm
          visible={showReviewForm}
          onClose={() => setShowReviewForm(false)}
          targetType={targetType}
          targetId={targetId}
          existingReviewId={existingReviewId}
          isUpdate={hasReviewed}
          initialRating={reviews.find((r) => r.id === existingReviewId)?.rating}
          initialHeadline={reviews.find((r) => r.id === existingReviewId)?.headline}
          initialReview={reviews.find((r) => r.id === existingReviewId)?.review}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SpacingScale.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  writeReviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  writeReviewText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: SpacingScale.lg,
  },
  loadingText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  reviewsList: {
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale.xl,
    gap: 6,
  },
  emptyText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  emptySubText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.silver,
  },
});
