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

export interface ChatReportModalProps {
  visible: boolean;
  userName: string;
  reportReason: string;
  reportDetails: string;
  isSubmitting?: boolean;
  onSelectReason: (reason: string) => void;
  onChangeDetails: (details: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const REPORT_REASONS = [
  'Inappropriate messages / Harassment',
  'Scam or Fraud Attempt',
  'Spam or Advertising',
  'Off-platform Payment Request',
  'Other',
];

export const ChatReportModal: React.FC<ChatReportModalProps> = React.memo(({
  visible,
  userName,
  reportReason,
  reportDetails,
  isSubmitting = false,
  onSelectReason,
  onChangeDetails,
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
        style={[
          styles.overlay,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight }
            : null,
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.header}>
              <View style={styles.iconCircle}>
                <Ionicons name="flag" size={22} color="#EF4444" />
              </View>
              <Text style={styles.title}>Report {userName}</Text>
              <Text style={styles.subtitle}>
                Help us keep TAPRENT safe by telling us what went wrong.
              </Text>
            </View>

            <Text style={styles.label}>Reason for Report</Text>
            <View style={styles.reasonsList}>
              {REPORT_REASONS.map((r) => {
                const isSelected = reportReason === r;
                return (
                  <TouchableOpacity
                    key={r}
                    style={[styles.reasonRow, isSelected && styles.reasonRowSelected]}
                    onPress={() => onSelectReason(r)}
                    activeOpacity={0.8}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                    />
                    <Text style={[styles.reasonText, isSelected && styles.reasonTextSelected]}>
                      {r}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Additional Details (Optional)</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Provide any additional context or details..."
              placeholderTextColor="#9CA3AF"
              value={reportDetails}
              onChangeText={onChangeDetails}
              multiline
              numberOfLines={3}
            />

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={onClose}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Cancel report"
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitBtn, isSubmitting && { opacity: 0.6 }]}
                onPress={onSubmit}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Submit report"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Submit Report</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
});

ChatReportModal.displayName = 'ChatReportModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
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
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEE2E2',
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
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
  reasonsList: {
    gap: 8,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reasonRowSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
  },
  reasonText: {
    ...Typography.bodyM,
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    flex: 1,
  },
  reasonTextSelected: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P600',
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
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});

