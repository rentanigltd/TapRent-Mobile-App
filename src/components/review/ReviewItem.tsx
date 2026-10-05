import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useFlagReviewMutation, useRespondToReviewMutation } from '@/services/reviewApi';
import { Review } from '@/types/review';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { StarRating } from './StarRating';

interface ReviewItemProps {
  review: Review;
  canRespond?: boolean;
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

export function ReviewItem({ review, canRespond }: ReviewItemProps) {
  const { modal } = useToast();
  const [flagModalVisible, setFlagModalVisible] = useState(false);
  const [flagReason, setFlagReason] = useState('Inappropriate or inaccurate content');
  const [respondModalVisible, setRespondModalVisible] = useState(false);
  const [responseText, setResponseText] = useState('');

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const { height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!flagModalVisible && !respondModalVisible) {
      setKeyboardHeight(0);
    }
  }, [flagModalVisible, respondModalVisible]);

  const maxSheetHeight =
    keyboardHeight > 0
      ? Math.max(
          windowHeight -
            keyboardHeight -
            (Platform.OS === 'android' ? 24 : 44),
          260
        )
      : windowHeight * 0.85;

  const [flagReviewMutation, { isLoading: isFlagging }] = useFlagReviewMutation();
  const [respondToReviewMutation, { isLoading: isResponding }] = useRespondToReviewMutation();

  const handleFlagSubmit = async () => {
    try {
      await flagReviewMutation({
        reviewId: review.id,
        reason: flagReason.trim(),
      }).unwrap();

      setFlagModalVisible(false);
      modal.success({
        title: 'Success',
        message: 'Review flagged successfully. Our moderation team will inspect this report.',
      });
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || 'Failed to flag review.';
      modal.error({
        title: 'Error',
        message: msg,
      });
    }
  };

  const handleRespondSubmit = async () => {
    if (!responseText.trim()) {
      modal.error({
        title: 'Error',
        message: 'Please enter your response before submitting.',
      });
      return;
    }

    try {
      await respondToReviewMutation({
        reviewId: review.id,
        response_text: responseText.trim(),
      }).unwrap();

      setRespondModalVisible(false);
      setResponseText('');
      modal.success({
        title: 'Success',
        message: 'Response posted successfully.',
      });
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || 'Failed to post response.';
      modal.error({
        title: 'Error',
        message: msg,
      });
    }
  };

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
            <TouchableOpacity
              onPress={() => setFlagModalVisible(true)}
              style={styles.flagBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="flag-outline" size={14} color={Palette.neutrals.ash} />
            </TouchableOpacity>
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
      <View style={styles.metaActionRow}>
        {review.is_verified_interaction && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={12} color={Palette.primary.forestGreen} />
            <Text style={styles.verifiedText}>Verified {review.interaction_type?.replace(/_/g, ' ')}</Text>
          </View>
        )}

        {canRespond && !review.response_text && (
          <TouchableOpacity
            style={styles.respondBtn}
            onPress={() => setRespondModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="chatbubble-outline" size={13} color={Palette.primary.darkGreen} />
            <Text style={styles.respondBtnText}>Respond</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Owner response (if any) */}
      {review.response_text ? (
        <View style={styles.responseContainer}>
          <Text style={styles.responseLabel}>Owner Response</Text>
          <Text style={styles.responseText}>{review.response_text}</Text>
        </View>
      ) : null}

      {/* Flag Review Modal */}
      <Modal
        visible={flagModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          Keyboard.dismiss();
          setFlagModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={[
            styles.modalBackdrop,
            Platform.OS === 'android' &&
              keyboardHeight > 0 && { paddingBottom: keyboardHeight },
          ]}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setFlagModalVisible(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.keyboardContainerCenter}
          >
            <View
              style={[styles.dialogCard, { maxHeight: maxSheetHeight }]}
              onStartShouldSetResponder={() => true}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.dialogScrollContent}
              >
                <Text style={styles.dialogTitle}>Report / Flag Review</Text>
                <Text style={styles.dialogSub}>
                  Please describe why this review violates platform terms:
                </Text>
                <TextInput
                  style={styles.dialogInput}
                  value={flagReason}
                  onChangeText={setFlagReason}
                  multiline
                  numberOfLines={3}
                  placeholder="e.g. Inappropriate language, spam, or false statement..."
                  placeholderTextColor={Palette.neutrals.ash}
                />
                <View style={styles.dialogBtnRow}>
                  <TouchableOpacity
                    style={styles.dialogCancelBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      setFlagModalVisible(false);
                    }}
                    disabled={isFlagging}
                  >
                    <Text style={styles.dialogCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.dialogConfirmBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      handleFlagSubmit();
                    }}
                    disabled={isFlagging}
                  >
                    {isFlagging ? (
                      <ActivityIndicator size="small" color={Palette.neutrals.white} />
                    ) : (
                      <Text style={styles.dialogConfirmText}>Submit Flag</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>

      {/* Respond to Review Modal */}
      <Modal
        visible={respondModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          Keyboard.dismiss();
          setRespondModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={[
            styles.modalBackdrop,
            Platform.OS === 'android' &&
              keyboardHeight > 0 && { paddingBottom: keyboardHeight },
          ]}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setRespondModalVisible(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.keyboardContainerCenter}
          >
            <View
              style={[styles.dialogCard, { maxHeight: maxSheetHeight }]}
              onStartShouldSetResponder={() => true}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.dialogScrollContent}
              >
                <Text style={styles.dialogTitle}>Respond to Review</Text>
                <Text style={styles.dialogSub}>
                  Your response will be visible publicly beneath this review.
                </Text>
                <TextInput
                  style={styles.dialogInput}
                  value={responseText}
                  onChangeText={setResponseText}
                  multiline
                  numberOfLines={4}
                  placeholder="Thank you for your feedback! We are glad to hear..."
                  placeholderTextColor={Palette.neutrals.ash}
                />
                <View style={styles.dialogBtnRow}>
                  <TouchableOpacity
                    style={styles.dialogCancelBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      setRespondModalVisible(false);
                    }}
                    disabled={isResponding}
                  >
                    <Text style={styles.dialogCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.dialogConfirmBtn, { backgroundColor: Palette.primary.darkGreen }]}
                    onPress={() => {
                      Keyboard.dismiss();
                      handleRespondSubmit();
                    }}
                    disabled={isResponding}
                  >
                    {isResponding ? (
                      <ActivityIndicator size="small" color={Palette.neutrals.white} />
                    ) : (
                      <Text style={styles.dialogConfirmText}>Post Response</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>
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
  flagBtn: {
    padding: 4,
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
  metaActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SpacingScale.sm,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 10,
    fontFamily: 'P500',
    color: Palette.primary.forestGreen,
    textTransform: 'capitalize',
  },
  respondBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Palette.primary.paleGreen,
  },
  respondBtnText: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.lg,
  },
  keyboardContainerCenter: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogCard: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
  },
  dialogScrollContent: {
    gap: 12,
  },
  dialogTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  dialogSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    lineHeight: 16,
  },
  dialogInput: {
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 10,
    padding: 10,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  dialogBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  dialogCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  dialogCancelText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  dialogConfirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Palette.semantic.error,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  dialogConfirmText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
});
