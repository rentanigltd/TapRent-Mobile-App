import { SettingsHeader } from '@/components/settings';
import { AppButton } from '@/components/ui/app-button';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import { setAuthSuccess } from '@/features/auth/authSlice';
import { useForgotPasswordMutation } from '@/services/authApi';
import { useChangePasswordMutation } from '@/services/userApi';
import { saveAuthSession } from '@/utils/authStorage';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);

  const [changePassword, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();
  const [forgotPassword, { isLoading: isSendingPasswordReset }] =
    useForgotPasswordMutation();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!currentPassword.trim()) {
      setErrorMessage('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }
    if (currentPassword === newPassword) {
      setErrorMessage('New password must be different from your current password.');
      return;
    }

    try {
      const res = await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      }).unwrap();

      const responseData = res?.data;
      if (responseData?.access_token) {
        const mergedUser = {
          ...(user || {}),
          ...(responseData.user || {}),
          id: responseData.user?.id || user?.id,
          full_name: responseData.user?.full_name || user?.name,
          name: responseData.user?.full_name || user?.name,
          email: responseData.user?.email || user?.email,
          phone_number: responseData.user?.phone_number || user?.phone,
          phone: responseData.user?.phone_number || user?.phone,
          active_role:
            responseData.user?.active_role ||
            responseData.user?.role ||
            user?.activeRole,
          role: responseData.user?.role || user?.activeRole,
          accountType: user?.accountType,
        };
        dispatch(
          setAuthSuccess({
            token: responseData.access_token,
            refreshToken: responseData.refresh_token ?? null,
            user: mergedUser,
          }),
        );
        await saveAuthSession({
          token: responseData.access_token,
          refreshToken: responseData.refresh_token ?? null,
          user: mergedUser,
        });
      }

      toast.success(res?.message || 'Password changed successfully.');
      router.back();
    } catch (err: any) {
      const errMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to change password. Please try again.';
      setErrorMessage(String(errMsg));
    }
  };

  const handleForgotPasswordReset = () => {
    const userEmail = user?.email?.trim().toLowerCase();
    if (!userEmail) {
      router.push('/(auth)/forgot-password');
      return;
    }

    modal.info({
      title: 'Reset Password via Email',
      message: `We will send a 6-digit verification code to ${userEmail} to reset your password.`,
      confirmLabel: 'Send Code',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          const res = await forgotPassword({ email: userEmail }).unwrap();
          toast.success(
            res.message || 'Verification code sent to your registered email!',
          );
          router.push({
            pathname: '/(auth)/verify-otp',
            params: { email: userEmail, mode: 'reset-password' },
          });
        } catch (err: any) {
          const errMsg =
            err?.data?.error ||
            err?.data?.message ||
            err?.message ||
            'Failed to send password reset code. Please try again.';
          modal.error({
            title: 'Request Failed',
            message: String(errMsg),
          });
        }
      },
    });
  };

  const isBusy = isChangingPassword || isSendingPasswordReset;

  return (
    <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom']}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Surface.card}
        translucent={false}
      />

      <SettingsHeader
        onBack={() => {
          if (!isBusy) router.back();
        }}
        title="Change Password"
      />

      <KeyboardAvoidingView
        style={styles.contentSurface}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="lock-closed-outline"
                size={26}
                color={Palette.primary.darkGreen}
              />
            </View>

            <Text style={styles.title}>Update Your Password</Text>
            <Text style={styles.subtitle}>
              Enter your current password and choose a strong new password of at
              least 8 characters.
            </Text>

            {errorMessage ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={Palette.semantic.error}
                />
                <Text style={styles.errorText}>{errorMessage}</Text>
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
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Enter current password"
                  placeholderTextColor={Palette.neutrals.ash}
                  secureTextEntry={!showCurrent}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isBusy}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowCurrent((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showCurrent
                      ? 'Hide current password'
                      : 'Show current password'
                  }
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
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Minimum 8 characters"
                  placeholderTextColor={Palette.neutrals.ash}
                  secureTextEntry={!showNew}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isBusy}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowNew((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showNew ? 'Hide new password' : 'Show new password'
                  }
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
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Re-enter new password"
                  placeholderTextColor={Palette.neutrals.ash}
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isBusy}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowConfirm((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirm
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={Palette.neutrals.ash}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.forgotLinkBtn}
              onPress={handleForgotPasswordReset}
              disabled={isBusy}
              accessibilityRole="button"
              accessibilityLabel="Forgot current password? Reset via email"
            >
              <Text style={styles.forgotLinkText}>
                Forgot current password? Reset via email
              </Text>
            </TouchableOpacity>

            <View style={styles.actionsRow}>
              <View style={styles.btnWrapper}>
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={() => router.back()}
                  disabled={isBusy}
                />
              </View>
              <View style={styles.btnWrapper}>
                <AppButton
                  title="Update Password"
                  variant="primary"
                  onPress={handleSubmit}
                  loading={isChangingPassword}
                  disabled={isBusy}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  contentSurface: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    padding: SpacingScale.md,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale['2xl'],
  },
  card: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.lg,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SpacingScale.md,
  },
  title: {
    ...Typography.h3,
    fontSize: 18,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
    marginBottom: SpacingScale.xs,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: SpacingScale.lg,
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
    marginBottom: SpacingScale.md,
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
    marginBottom: SpacingScale.md,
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
    marginBottom: SpacingScale.sm,
  },
  forgotLinkText: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    width: '100%',
    marginTop: SpacingScale.xs,
  },
  btnWrapper: {
    flex: 1,
  },
});

