import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  Image,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

export interface ChatMediaPreviewModalProps {
  visible: boolean;
  imageUri?: string | null;
  onClose: () => void;
}

export const ChatMediaPreviewModal: React.FC<ChatMediaPreviewModalProps> = React.memo(({
  visible,
  imageUri,
  onClose,
}) => {
  if (!imageUri) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeBtn}
          accessibilityRole="button"
          accessibilityLabel="Close photo preview"
        >
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Image
          source={{ uri: imageUri }}
          style={styles.fullImage}
          resizeMode="contain"
        />
      </View>
    </Modal>
  );
});

ChatMediaPreviewModal.displayName = 'ChatMediaPreviewModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  fullImage: {
    width: '100%',
    height: '80%',
  },
});

