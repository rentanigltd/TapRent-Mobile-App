import { Palette, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

export interface ChatOptionsModalProps {
  visible: boolean;
  canReview?: boolean;
  onClose: () => void;
  onReportPress: () => void;
  onReviewPress: () => void;
  onClearChatPress?: () => void;
}

export const ChatOptionsModal: React.FC<ChatOptionsModalProps> = React.memo(({
  visible,
  canReview = true,
  onClose,
  onReportPress,
  onReviewPress,
  onClearChatPress,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.menuCard}>
              {canReview && (
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    onClose();
                    onReviewPress();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Rate and review"
                >
                  <Ionicons name="star-outline" size={18} color="#F59E0B" />
                  <Text style={styles.menuText}>Rate & Review</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  onClose();
                  onReportPress();
                }}
                accessibilityRole="button"
                accessibilityLabel="Report user"
              >
                <Ionicons name="flag-outline" size={18} color="#EF4444" />
                <Text style={[styles.menuText, styles.dangerText]}>Report User</Text>
              </TouchableOpacity>

              {onClearChatPress && (
                <TouchableOpacity
                  style={[styles.menuItem, styles.lastMenuItem]}
                  onPress={() => {
                    onClose();
                    onClearChatPress();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Clear chat history"
                >
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  <Text style={[styles.menuText, styles.dangerText]}>Clear Chat</Text>
                </TouchableOpacity>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
});

ChatOptionsModal.displayName = 'ChatOptionsModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 56,
    paddingRight: 16,
  },
  menuCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    paddingVertical: 4,
    minWidth: 170,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuText: {
    ...Typography.bodyM,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  dangerText: {
    color: '#EF4444',
  },
});

