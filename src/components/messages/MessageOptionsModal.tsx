import { Palette, Radii, SpacingScale, Surface, TouchTarget } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface MessageOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  onToggleSearch: () => void;
  onRefresh: () => void;
  onSupport: () => void;
}

export const MessageOptionsModal: React.FC<MessageOptionsModalProps> = React.memo(
  ({ visible, onClose, onToggleSearch, onRefresh, onSupport }) => {
    const insets = useSafeAreaInsets();
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <TouchableOpacity
          style={[styles.modalBackdrop, { paddingTop: Math.max(insets.top + 56, 64) }]}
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
              <Ionicons name="search-outline" size={19} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Search Messages</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionRow}
              onPress={onRefresh}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Refresh Inbox"
            >
              <Ionicons name="refresh-outline" size={19} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Refresh Inbox</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.optionRow, styles.optionRowLast]}
              onPress={onSupport}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Customer Support"
            >
              <Ionicons name="headset-outline" size={19} color={Palette.primary.forestGreen} />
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
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingRight: SpacingScale.md,
  },
  optionsPopup: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingVertical: 4,
    minWidth: 204,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  optionRowLast: {
    borderBottomWidth: 0,
  },
  optionText: {
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
});

