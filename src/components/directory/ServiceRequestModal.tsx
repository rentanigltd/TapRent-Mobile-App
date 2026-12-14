import { Palette } from '@/constants/theme';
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

export type ServiceRequestUrgency = 'Normal' | 'Urgent' | 'Emergency';

export interface ServiceRequestRecipient {
  id: string;
  name: string;
  role: string;
}

export interface ServiceRequestModalProps {
  visible: boolean;
  recipient: ServiceRequestRecipient | null;
  title: string;
  description: string;
  urgency: ServiceRequestUrgency;
  targetDate: string;
  isSubmitting: boolean;
  onChangeTitle: (title: string) => void;
  onChangeDescription: (desc: string) => void;
  onChangeUrgency: (urgency: ServiceRequestUrgency) => void;
  onChangeTargetDate: (date: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const URGENCY_LEVELS: ServiceRequestUrgency[] = ['Normal', 'Urgent', 'Emergency'];

export const ServiceRequestModal: React.FC<ServiceRequestModalProps> = React.memo(({
  visible,
  recipient,
  title,
  description,
  urgency,
  targetDate,
  isSubmitting,
  onChangeTitle,
  onChangeDescription,
  onChangeUrgency,
  onChangeTargetDate,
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
          styles.modalOverlay,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight }
            : null,
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.modalScrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.requestIconBadge}>
                <Ionicons
                  name="paper-plane"
                  size={22}
                  color={Palette.primary.darkGreen}
                />
              </View>
              <Text style={styles.modalTitle}>Submit Service Request</Text>
              <Text style={styles.modalSubtitle}>
                Direct dispatch to {recipient?.name} ({recipient?.role})
              </Text>
            </View>

            <Text style={styles.fieldLabel}>Request / Task Title *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Inverter Battery Check / AC Leakage..."
              placeholderTextColor="#9CA3AF"
              value={title}
              onChangeText={onChangeTitle}
            />

            <Text style={styles.fieldLabel}>Detailed Description *</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Describe what needs to be fixed or inspected..."
              placeholderTextColor="#9CA3AF"
              value={description}
              onChangeText={onChangeDescription}
              multiline
              numberOfLines={3}
            />

            <Text style={styles.fieldLabel}>Urgency</Text>
            <View style={styles.urgencyRow}>
              {URGENCY_LEVELS.map((lvl) => (
                <TouchableOpacity
                  key={lvl}
                  style={[
                    styles.urgencyPill,
                    urgency === lvl && styles.urgencyPillActive,
                  ]}
                  onPress={() => onChangeUrgency(lvl)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={`Urgency ${lvl}`}
                >
                  <Text
                    style={[
                      styles.urgencyText,
                      urgency === lvl && styles.urgencyTextActive,
                    ]}
                  >
                    {lvl}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Target Date</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Today, Tomorrow, or specific date"
              placeholderTextColor="#9CA3AF"
              value={targetDate}
              onChangeText={onChangeTargetDate}
            />

            <View style={styles.autoAddNotice}>
              <Ionicons name="bookmark" size={14} color="#059669" />
              <Text style={styles.autoAddNoticeText}>
                Engaging with {recipient?.name} will automatically
                save them into your directory for future service needs and
                ratings.
              </Text>
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={onClose}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Cancel request"
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalSubmitBtn,
                  isSubmitting && { opacity: 0.6 },
                ]}
                onPress={onSubmit}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Submit service request"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSubmitBtnText}>
                    Submit Request
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
});

ServiceRequestModal.displayName = 'ServiceRequestModal';

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  requestIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalSubtitle: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#6B7280',
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  modalInput: {
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  modalTextArea: {
    height: 72,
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
  urgencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  urgencyPillActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  urgencyText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#4B5563',
  },
  urgencyTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  autoAddNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    padding: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  autoAddNoticeText: {
    fontSize: 11,
    fontFamily: 'P500',
    color: '#065F46',
    flex: 1,
    lineHeight: 16,
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalCancelBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#4B5563',
  },
  modalSubmitBtn: {
    flex: 1.5,
    height: 42,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});

