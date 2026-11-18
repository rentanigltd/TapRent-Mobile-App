import { Palette, Typography } from '@/constants/theme';
import type { ChatMessage } from '@/types/message';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface ChatUncertainMessageModalProps {
  visible: boolean;
  message: ChatMessage | null;
  onClose: () => void;
  onRetry: () => void;
  onMarkFailed: () => void;
}

export const ChatUncertainMessageModal: React.FC<ChatUncertainMessageModalProps> = React.memo(({
  visible,
  message,
  onClose,
  onRetry,
  onMarkFailed,
}) => {
  if (!message) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Ionicons name="help-circle" size={28} color="#F59E0B" />
          </View>
          <Text style={styles.title}>Delivery Status Uncertain</Text>
          <Text style={styles.subtitle}>
            Your connection was interrupted while sending this message. It may or may not have been delivered to the recipient.
          </Text>

          <View style={styles.messagePreview}>
            <Text style={styles.previewText} numberOfLines={2}>
              {message.content}
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => {
                onClose();
                onRetry();
              }}
              accessibilityRole="button"
              accessibilityLabel="Retry sending"
            >
              <Text style={styles.retryBtnText}>Resend Message</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                onClose();
                onMarkFailed();
              }}
              accessibilityRole="button"
              accessibilityLabel="Mark as failed"
            >
              <Text style={styles.cancelBtnText}>Mark as Failed</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
});

ChatUncertainMessageModal.displayName = 'ChatUncertainMessageModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 12,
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
    fontSize: 16,
  },
  subtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  messagePreview: {
    width: '100%',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 10,
  },
  previewText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
  },
  actions: {
    width: '100%',
    gap: 8,
    marginTop: 4,
  },
  retryBtn: {
    width: '100%',
    height: 42,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  cancelBtn: {
    width: '100%',
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: '#6B7280',
  },
});

