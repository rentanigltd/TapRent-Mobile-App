import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export interface SensitiveActionModalProps {
  visible: boolean;
  title?: string;
  actionName?: string;
  description?: string;
  actionDescription?: string;
  actionButtonLabel?: string;
  isLoading?: boolean;
  onConfirm?: (password: string) => void;
  onSuccess?: () => void;
  onCancel: () => void;
}

export function SensitiveActionModal({
  visible,
  title,
  actionName,
  description,
  actionDescription,
  actionButtonLabel = 'Authorize Action',
  isLoading = false,
  onConfirm,
  onSuccess,
  onCancel,
}: SensitiveActionModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const displayTitle = actionName || title || 'Security Confirmation';
  const displayDescription =
    actionDescription ||
    description ||
    'To protect your account, please enter your password to authorize this action.';

  const handleConfirm = () => {
    if (!password.trim()) {
      setError('Please enter your password to proceed');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setError('');
    if (onConfirm) {
      onConfirm(password);
    }
    if (onSuccess) {
      onSuccess();
    }
  };

  const handleClose = () => {
    setPassword('');
    setError('');
    onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <Pressable style={styles.backdropPress} onPress={handleClose} />
        
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="shield-checkmark"
              size={28}
              color={Palette.primary.darkGreen}
            />
          </View>

          <Text style={styles.title}>{displayTitle}</Text>
          <Text style={styles.description}>{displayDescription}</Text>

          <View style={styles.inputContainer}>
            <AppInput
              label="Account Password"
              placeholder="Enter your current password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (error) setError('');
              }}
              isPassword
              error={error}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.buttonRow}>
            <AppButton
              title="Cancel"
              variant="outline"
              onPress={handleClose}
              disabled={isLoading}
              style={styles.actionBtn}
            />
            <AppButton
              title={actionButtonLabel}
              variant="primary"
              onPress={handleConfirm}
              loading={isLoading}
              style={styles.actionBtn}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.lg,
  },
  backdropPress: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  title: {
    fontSize: 18,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
    marginBottom: SpacingScale.xs,
  },
  description: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SpacingScale.lg,
  },
  inputContainer: {
    width: '100%',
    marginBottom: SpacingScale.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    width: '100%',
  },
  actionBtn: {
    flex: 1,
  },
});
