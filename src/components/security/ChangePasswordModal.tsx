import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { ChangePasswordPayload } from '@/types/user';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface ChangePasswordModalProps {
  visible: boolean;
  isLoading?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSubmit: (payload: ChangePasswordPayload) => Promise<void> | void;
  onForgotPassword?: () => void;
}

export function ChangePasswordModal({
  visible,
  isLoading = false,
  errorMessage = null,
  onClose,
  onSubmit,
  onForgotPassword,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      setLocalError(null);
    }
  }, [visible]);

  const handleConfirm = () => {
    setLocalError(null);

    if (!currentPassword.trim()) {
      setLocalError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setLocalError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('New password and confirmation do not match.');
      return;
    }
    if (currentPassword === newPassword) {
      setLocalError('New password must be different from your current password.');
      return;
    }

    onSubmit({
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
  };

  const displayedError = localError || errorMessage;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={isLoading ? undefined : onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <Pressable
          style={[StyleSheet.absoluteFill, styles.backdrop]}
          onPress={isLoading ? undefined : onClose}
        />

        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.iconBadge}>
                <Ionicons name="lock-closed-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <View style={styles.headerTextWrap}>
                <Text style={styles.title}>Change Password</Text>
                <Text style={styles.subtitle}>Update your TAPRENT account password</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              disabled={isLoading}
              accessibilityRole="button"
              accessibilityLabel="Close change password modal"
            >
              <Ionicons name="close" size={20} color={Palette.neutrals.charcoal} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.formBody}
          >
            {displayedError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Ionicons name="alert-circle-outline" size={18} color={Palette.semantic.error} />
                <Text style={styles.errorText}>{displayedError}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Current Password</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  value={currentPassword}
                  onChangeText={(val) => {
                    setCurrentPassword(val);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Enter current password"
                  placeholderTextColor={Palette.neutrals.ash}
                  secureTextEntry={!showCurrent}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowCurrent((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={showCurrent ? 'Hide current password' : 'Show current password'}
                >
                  <Ionicons
                    name={showCurrent ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={Palette.neutrals.ash}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>New Password</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  value={newPassword}
                  onChangeText={(val) => {
                    setNewPassword(val);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Minimum 8 characters"
                  placeholderTextColor={Palette.neutrals.ash}
                  secureTextEntry={!showNew}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowNew((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={showNew ? 'Hide new password' : 'Show new password'}
                >
                  <Ionicons
                    name={showNew ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={Palette.neutrals.ash}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Confirm New Password</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={(val) => {
                    setConfirmPassword(val);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Re-enter new password"
                  placeholderTextColor={Palette.neutrals.ash}
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowConfirm((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={Palette.neutrals.ash}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {onForgotPassword ? (
              <TouchableOpacity
                style={styles.forgotLinkBtn}
                onPress={onForgotPassword}
                disabled={isLoading}
                accessibilityRole="button"
                accessibilityLabel="Forgot current password? Reset via email"
              >
                <Text style={styles.forgotLinkText}>Forgot current password? Reset via email</Text>
              </TouchableOpacity>
            ) : null}

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={onClose}
                disabled={isLoading}
                accessibilityRole="button"
                accessibilityLabel="Cancel password change"
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
                onPress={handleConfirm}
                disabled={isLoading}
                accessibilityRole="button"
                accessibilityLabel="Update password"
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color={Palette.neutrals.white} />
                ) : (
                  <Text style={styles.submitBtnText}>Update Password</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.md,
  },
  backdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    flex: 1,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    ...Typography.h3,
    fontSize: 16,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  subtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  closeBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formBody: {
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.xs,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: SpacingScale.sm,
  },
  errorText: {
    flex: 1,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.semantic.error,
    lineHeight: 17,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min + 4,
    backgroundColor: Surface.canvas,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.md,
    paddingLeft: SpacingScale.md,
  },
  input: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
    paddingVertical: SpacingScale.sm,
  },
  eyeBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgotLinkBtn: {
    alignSelf: 'flex-start',
    minHeight: TouchTarget.min,
    justifyContent: 'center',
  },
  forgotLinkText: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.xs,
  },
  cancelBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.md,
  },
  cancelBtnText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
  },
  submitBtn: {
    flex: 1.3,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.md,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});

