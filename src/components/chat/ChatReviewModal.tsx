import { StarRating } from '@/components/review/StarRating';
import { Palette, Typography } from '@/constants/theme';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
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

export interface ChatReviewModalProps {
  visible: boolean;
  userName: string;
  rating: number;
  reviewText: string;
  selectedTags: string[];
  availableTags?: string[];
  error?: string | null;
  isSubmitting?: boolean;
  onRate: (stars: number) => void;
  onToggleTag: (tag: string) => void;
  onChangeReviewText: (text: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const DEFAULT_TAGS = ['Punctual', 'Quality Work', 'Polite', 'Good Value', 'Responsive'];

export const ChatReviewModal: React.FC<ChatReviewModalProps> = React.memo(({
  visible,
  userName,
  rating,
  reviewText,
  selectedTags,
  availableTags = DEFAULT_TAGS,
  error,
  isSubmitting = false,
  onRate,
  onToggleTag,
  onChangeReviewText,
  onClose,
  onSubmit,
}) => {
  const keyboardHeight = useKeyboardHeight(visible);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.overlay,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight }
            : null,
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.header}>
              <View style={styles.iconCircle}>
                <Ionicons name="star" size={24} color="#F59E0B" />
              </View>
              <Text style={styles.title}>Review {userName}</Text>
              <Text style={styles.subtitle}>
                Rate your experience and help others in the community.
              </Text>
            </View>

            {/* Star Rating using reused StarRating component */}
            <View style={styles.starsContainer}>
              <StarRating
                rating={rating}
                size={32}
                interactive
                onRate={onRate}
              />
            </View>

            {/* Quick Tag Pills */}
            <Text style={styles.label}>Highlights</Text>
            <View style={styles.tagsRow}>
              {availableTags.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <TouchableOpacity
                    key={tag}
                    style={[styles.tagPill, isSelected && styles.tagPillActive]}
                    onPress={() => onToggleTag(tag)}
                    activeOpacity={0.8}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected }}
                  >
                    <Text style={[styles.tagText, isSelected && styles.tagTextActive]}>
                      {tag}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Review Comment */}
            <Text style={styles.label}>Written Feedback</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Share details about your engagement..."
              placeholderTextColor="#9CA3AF"
              value={reviewText}
              onChangeText={onChangeReviewText}
              multiline
              numberOfLines={3}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={onClose}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Cancel review"
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitBtn, isSubmitting && { opacity: 0.6 }]}
                onPress={onSubmit}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Submit review"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Submit Review</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
});

ChatReviewModal.displayName = 'ChatReviewModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  scrollView: {
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  card: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  header: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 17,
  },
  subtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: '#6B7280',
    textAlign: 'center',
  },
  starsContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tagPillActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  tagText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#4B5563',
  },
  tagTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  textArea: {
    height: 70,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 10,
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#EF4444',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  cancelBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#4B5563',
  },
  submitBtn: {
    flex: 1.5,
    height: 42,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});

