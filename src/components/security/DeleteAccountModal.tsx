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
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

interface DeleteAccountModalProps {
  visible: boolean;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: (payload: { password?: string; reason?: string }) => void;
}

export function DeleteAccountModal({
  visible,
  isLoading,
  onClose,
  onConfirm,
}: DeleteAccountModalProps) {
  const [password, setPassword] = useState('');
  const [reason, setReason] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleClose = () => {
    if (isLoading) return;
    setPassword('');
    setReason('');
    setPasswordError('');
    onClose();
  };

  const handleSubmit = () => {
    if (!password.trim()) {
      setPasswordError('Please enter your password to confirm deletion');
      return;
    }
    setPasswordError('');
    onConfirm({
      password: password.trim(),
      reason: reason.trim() || undefined,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Warning Icon Header */}
              <View style={styles.iconCircle}>
                <Ionicons name="trash-outline" size={28} color={Palette.semantic.error} />
              </View>

              <Text style={styles.modalTitle}>Delete Account</Text>
              <Text style={styles.modalSubtitle}>
                This action is permanent and cannot be undone. All your profile data, listings, and active sessions will be deleted.
              </Text>

              {/* Password Input (Required) */}
              <View style={styles.inputContainer}>
                <AppInput
                  label="Password"
                  placeholder="Enter your current password"
                  isPassword
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (passwordError) setPasswordError('');
                  }}
                  error={passwordError}
                  autoCapitalize="none"
                />
              </View>

              {/* Reason Input (Optional) */}
              <View style={styles.inputContainer}>
                <AppInput
                  label="Reason (Optional)"
                  placeholder="Tell us why you are leaving..."
                  value={reason}
                  onChangeText={setReason}
                  multiline
                  numberOfLines={3}
                  inputContainerStyle={styles.multilineContainer}
                  inputStyle={styles.multilineInput}
                />
              </View>

              {/* Actions */}
              <View style={styles.actionsRow}>
                <View style={styles.btnWrapper}>
                  <AppButton
                    title="Cancel"
                    variant="outline"
                    onPress={handleClose}
                    disabled={isLoading}
                  />
                </View>
                <View style={styles.btnWrapper}>
                  <AppButton
                    title="Delete Account"
                    variant="danger"
                    onPress={handleSubmit}
                    loading={isLoading}
                    disabled={isLoading}
                  />
                </View>
              </View>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.lg,
  },
  keyboardContainer: {
    width: '100%',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 24,
    padding: SpacingScale.lg,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  scrollContent: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
    marginBottom: SpacingScale.xs,
  },
  modalSubtitle: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SpacingScale.lg,
    paddingHorizontal: SpacingScale.xs,
  },
  inputContainer: {
    width: '100%',
    marginBottom: SpacingScale.md,
  },
  multilineContainer: {
    minHeight: 80,
    alignItems: 'flex-start',
    paddingTop: 8,
  },
  multilineInput: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    width: '100%',
    marginTop: SpacingScale.sm,
  },
  btnWrapper: {
    flex: 1,
  },
});
