import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface MessageOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  onToggleSearch: () => void;
  onRefresh: () => void;
  onSupport: () => void;
}

export const MessageOptionsModal: React.FC<MessageOptionsModalProps> = React.memo(
  ({ visible, onClose, onToggleSearch, onRefresh, onSupport }) => {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close options menu"
        >
          <View style={styles.optionsPopup}>
            <TouchableOpacity
              style={styles.optionRow}
              onPress={onToggleSearch}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Search Messages"
            >
              <Ionicons name="search-outline" size={20} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Search Messages</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionRow}
              onPress={onRefresh}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Refresh Inbox"
            >
              <Ionicons name="refresh-outline" size={20} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Refresh Inbox</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionRow}
              onPress={onSupport}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Customer Support"
            >
              <Ionicons name="headset-outline" size={20} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Customer Support</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  }
);

MessageOptionsModal.displayName = 'MessageOptionsModal';

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 56,
    paddingRight: 16,
  },
  optionsPopup: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    paddingVertical: 8,
    minWidth: 190,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  optionText: {
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
});

