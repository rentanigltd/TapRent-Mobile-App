import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import { useCreateReviewMutation, useUpdateReviewMutation } from '@/services/reviewApi';
import { ReviewTargetType } from '@/types/review';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StarRating } from './StarRating';

const SUB_RATING_CATEGORIES_BY_TARGET: Record<
  ReviewTargetType,
  { key: string; label: string; icon: 'sparkles-outline' | 'location-outline' | 'chatbubble-outline' | 'cash-outline' | 'construct-outline' | 'time-outline' | 'briefcase-outline' | 'flash-outline' }[]
> = {
  listing: [
    { key: 'cleanliness', label: 'Cleanliness', icon: 'sparkles-outline' },
    { key: 'location', label: 'Location', icon: 'location-outline' },
    { key: 'communication', label: 'Communication', icon: 'chatbubble-outline' },
    { key: 'value', label: 'Value', icon: 'cash-outline' },
  ],
  service_provider: [
    { key: 'quality', label: 'Work Quality', icon: 'construct-outline' },
    { key: 'punctuality', label: 'Timeliness', icon: 'time-outline' },
    { key: 'communication', label: 'Communication', icon: 'chatbubble-outline' },
    { key: 'value', label: 'Value', icon: 'cash-outline' },
  ],
  agent: [
    { key: 'professionalism', label: 'Professionalism', icon: 'briefcase-outline' },
    { key: 'responsiveness', label: 'Responsiveness', icon: 'flash-outline' },
    { key: 'communication', label: 'Communication', icon: 'chatbubble-outline' },
    { key: 'value', label: 'Value', icon: 'cash-outline' },
  ],
  landlord: [
    { key: 'professionalism', label: 'Professionalism', icon: 'briefcase-outline' },
    { key: 'responsiveness', label: 'Responsiveness', icon: 'flash-outline' },
    { key: 'communication', label: 'Communication', icon: 'chatbubble-outline' },
    { key: 'value', label: 'Value', icon: 'cash-outline' },
  ],
};

interface ReviewFormProps {
  visible: boolean;
  onClose: () => void;
  targetType: ReviewTargetType;
  targetId: string;
  existingReviewId?: string;
  isUpdate?: boolean;
  initialRating?: number;
  initialHeadline?: string;
  initialReview?: string;
  initialSubRatings?: Record<string, number>;
}

export function ReviewForm({
  visible,
  onClose,
  targetType,
  targetId,
  existingReviewId,
  isUpdate = false,
  initialRating,
  initialHeadline,
  initialReview,
  initialSubRatings,
}: ReviewFormProps) {
  const { toast, modal } = useToast();
  const keyboardHeight = useKeyboardHeight(visible);
  const [rating, setRating] = useState(0);
  const [headline, setHeadline] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [subRatings, setSubRatings] = useState<Record<string, number>>({});

  const [createReview, { isLoading: isCreating }] = useCreateReviewMutation();
  const [updateReview, { isLoading: isUpdating }] = useUpdateReviewMutation();

  const isSubmitting = isCreating || isUpdating;

  // Populate or reset form on open
  useEffect(() => {
    if (visible) {
      if (isUpdate) {
        setRating(initialRating || 0);
        setHeadline(initialHeadline || '');
        setReviewText(initialReview || '');
        setSubRatings(initialSubRatings || {});
      } else {
        setRating(0);
        setHeadline('');
        setReviewText('');
        setSubRatings({});
      }
    }
  }, [visible, isUpdate, initialRating, initialHeadline, initialReview, initialSubRatings]);

  const handleSubRating = (key: string, value: number) => {
    setSubRatings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a star rating.');
      return;
    }
    if (!headline.trim()) {
      toast.error('Please add a headline for your review.');
      return;
    }
    if (!reviewText.trim()) {
      toast.error('Please write your review.');
      return;
    }

    try {
      const subRatingsPayload = Object.keys(subRatings).length > 0 ? subRatings : undefined;

      if (isUpdate && existingReviewId) {
        await updateReview({
          reviewId: existingReviewId,
          rating,
          headline: headline.trim(),
          review: reviewText.trim(),
          sub_ratings: subRatingsPayload,
        }).unwrap();
        modal.success({
          title: "Success",
          message: 'Review updated successfully!',
        });
      } else {
        await createReview({
          target_type: targetType,
          target_id: targetId,
          rating,
          headline: headline.trim(),
          review: reviewText.trim(),
          sub_ratings: subRatingsPayload,
        }).unwrap();
        modal.success({
          title: "Success",
          message: 'Review submitted successfully!',
        });
      }
      onClose();
    } catch (err: any) {
      const errMsg =
        err?.data?.error ||
        err?.data?.message ||
        'Failed to submit review. Please try again.';
      modal.error({
        title: "Error",
        message: errMsg,
      });
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View
        style={[
          styles.overlay,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight }
            : null,
        ]}
      >
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                {isUpdate ? 'Edit Your Review' : 'Write a Review'}
              </Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={Palette.neutrals.charcoal} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.body}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Overall Rating */}
              <Text style={styles.label}>Overall Rating</Text>
              <View style={styles.ratingRow}>
                <StarRating
                  rating={rating}
                  size={32}
                  interactive
                  onRate={setRating}
                />
                <Text style={styles.ratingLabel}>
                  {rating > 0 ? `${rating}.0` : 'Tap to rate'}
                </Text>
              </View>

              {/* Sub-ratings (optional) */}
              <Text style={styles.label}>Detailed Ratings</Text>
              <View style={styles.subRatingsGrid}>
                {(SUB_RATING_CATEGORIES_BY_TARGET[targetType] || SUB_RATING_CATEGORIES_BY_TARGET.listing).map((cat) => (
                  <View key={cat.key} style={styles.subRatingItem}>
                    <View style={styles.subRatingLabelRow}>
                      <Ionicons
                        name={cat.icon}
                        size={14}
                        color={Palette.neutrals.slate}
                      />
                      <Text style={styles.subRatingLabel}>{cat.label}</Text>
                    </View>
                    <StarRating
                      rating={subRatings[cat.key] || 0}
                      size={16}
                      interactive
                      onRate={(val) => handleSubRating(cat.key, val)}
                    />
                  </View>
                ))}
              </View>

              {/* Headline */}
              <Text style={styles.label}>Headline</Text>
              <TextInput
                style={styles.input}
                value={headline}
                onChangeText={setHeadline}
                placeholder="Summarize your experience"
                placeholderTextColor={Palette.neutrals.silver}
                maxLength={100}
              />

              {/* Review text */}
              <Text style={styles.label}>Your Review</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={reviewText}
                onChangeText={setReviewText}
                placeholder="Share details about your experience..."
                placeholderTextColor={Palette.neutrals.silver}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                maxLength={1000}
              />
              <Text style={styles.charCount}>{reviewText.length}/1000</Text>
            </ScrollView>

            {/* Submit Button */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.cancelBtn]}
                onPress={onClose}
                activeOpacity={0.7}
                disabled={isSubmitting}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                activeOpacity={0.85}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={Palette.neutrals.white} />
                ) : (
                  <Text style={styles.submitBtnText}>
                    {isUpdate ? 'Update Review' : 'Submit Review'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.neutrals.lightGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.md,
  },
  label: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: SpacingScale.xs,
    marginTop: SpacingScale.md,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
  },
  ratingLabel: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  subRatingsGrid: {
    gap: SpacingScale.sm,
    marginTop: 4,
  },
  subRatingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  subRatingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subRatingLabel: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
  },
  input: {
    backgroundColor: Palette.neutrals.cloud,
    borderRadius: 10,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  textArea: {
    minHeight: 100,
    paddingTop: SpacingScale.sm,
  },
  charCount: {
    textAlign: 'right',
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.silver,
    marginTop: 4,
    marginBottom: SpacingScale.lg,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.mist,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.neutrals.lightGrey,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  cancelBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  submitBtn: {
    flex: 2,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
