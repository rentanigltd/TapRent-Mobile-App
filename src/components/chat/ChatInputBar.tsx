import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
} from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export interface ChatInputBarProps {
  inputText: string;
  selectedImageUri?: string | null;
  isUploadingMedia?: boolean;
  isSubmitting?: boolean;
  inputRef?: React.RefObject<TextInput | null>;
  onChangeText: (text: string) => void;
  onPickImage: () => void;
  onRemoveSelectedImage?: () => void;
  onSend: () => void;
}

export const ChatInputBar: React.FC<ChatInputBarProps> = React.memo(({
  inputText,
  selectedImageUri,
  isUploadingMedia = false,
  isSubmitting = false,
  inputRef,
  onChangeText,
  onPickImage,
  onRemoveSelectedImage,
  onSend,
}) => {
  const canSend = (inputText.trim().length > 0 || Boolean(selectedImageUri)) && !isSubmitting && !isUploadingMedia;

  return (
    <View style={styles.container}>
      {selectedImageUri && (
        <View style={styles.imagePreviewRow}>
          <View style={styles.imageThumbContainer}>
            <Image source={{ uri: selectedImageUri }} style={styles.imageThumb} />
            {onRemoveSelectedImage && (
              <TouchableOpacity
                onPress={onRemoveSelectedImage}
                style={styles.removeImageBtn}
                accessibilityRole="button"
                accessibilityLabel="Remove image attachment"
              >
                <Ionicons name="close-circle" size={20} color="#EF4444" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      <View style={styles.inputRow}>
        <TouchableOpacity
          onPress={onPickImage}
          style={styles.attachBtn}
          accessibilityRole="button"
          accessibilityLabel="Attach image"
          disabled={isUploadingMedia || isSubmitting}
        >
          <Ionicons name="camera-outline" size={24} color={Palette.neutrals.ash} />
        </TouchableOpacity>

        <TextInput
          ref={inputRef as any}
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={Palette.neutrals.ash}
          value={inputText}
          onChangeText={onChangeText}
          multiline
          maxLength={2000}
        />

        <TouchableOpacity
          onPress={onSend}
          style={[
            styles.sendBtn,
            canSend ? styles.sendBtnActive : styles.sendBtnDisabled,
          ]}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Send message"
        >
          {isSubmitting || isUploadingMedia ? (
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
          ) : (
            <Ionicons name="send" size={18} color={Palette.neutrals.white} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
});

ChatInputBar.displayName = 'ChatInputBar';

const styles = StyleSheet.create({
  container: {
    backgroundColor: Surface.card,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 8,
  },
  imagePreviewRow: {
    paddingBottom: 8,
    flexDirection: 'row',
  },
  imageThumbContainer: {
    position: 'relative',
    borderRadius: Radii.sm,
    overflow: 'visible',
  },
  imageThumb: {
    width: 60,
    height: 60,
    borderRadius: Radii.sm,
  },
  removeImageBtn: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: Surface.card,
    borderRadius: Radii.pill,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.xs,
  },
  attachBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minHeight: 42,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 14,
    paddingVertical: 9,
    maxHeight: 100,
    fontSize: 14,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnActive: {
    backgroundColor: Palette.primary.forestGreen,
  },
  sendBtnDisabled: {
    backgroundColor: Surface.muted,
  },
});

