import { SettingsHeader } from '@/components/settings';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  Typography,
} from '@/constants/theme';
import { logout } from '@/features/auth/authSlice';
import { useDeleteUserAccountMutation } from '@/services/userApi';
import { clearAppSessionAndCache } from '@/utils/authStorage';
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
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';

export default function DeleteAccountScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { modal } = useToast();

  const [deleteAccount, { isLoading: isDeleting }] =
    useDeleteUserAccountMutation();

  const [password, setPassword] = useState('');
  const [reason, setReason] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleSubmit = async () => {
    if (!password.trim()) {
      setPasswordError('Please enter your password to confirm deletion');
      return;
    }
    setPasswordError('');

    try {
      const res = await deleteAccount({
        password: password.trim(),
        reason: reason.trim() || undefined,
      }).unwrap();
      await clearAppSessionAndCache(dispatch);
      dispatch(logout());
      modal.success({
        title: 'Account Deleted',
        message:
          res?.message ||
          'Your account has been successfully deleted and all active sessions revoked.',
        onConfirm: () => {
          router.replace('/(auth)/welcome' as any);
        },
      });
    } catch (err: any) {
      const errMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        'Failed to delete account. Please try again later.';
      modal.error({
        title: 'Account Deletion Failed',
        message: String(errMsg),
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom']}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Surface.card}
        translucent={false}
      />

      <SettingsHeader
        onBack={() => {
          if (!isDeleting) router.back();
        }}
        title="Delete Account"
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
                name="trash-outline"
                size={28}
                color={Palette.semantic.error}
              />
            </View>

            <Text style={styles.title}>Delete Your Account</Text>
            <Text style={styles.subtitle}>
              This action is permanent and cannot be undone. All your profile
              data, listings, and active sessions will be deleted.
            </Text>

            <View style={styles.warningBox}>
              <Ionicons
                name="warning-outline"
                size={18}
                color={Palette.semantic.error}
              />
              <Text style={styles.warningText}>
                Confirm your current password below to permanently remove your
                TAPRENT account.
              </Text>
            </View>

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

            <View style={styles.actionsRow}>
              <View style={styles.btnWrapper}>
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={() => router.back()}
                  disabled={isDeleting}
                />
              </View>
              <View style={styles.btnWrapper}>
                <AppButton
                  title="Delete Account"
                  variant="danger"
                  onPress={handleSubmit}
                  loading={isDeleting}
                  disabled={isDeleting}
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
    alignItems: 'center',
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  title: {
    ...Typography.h3,
    fontSize: 19,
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
    marginBottom: SpacingScale.md,
  },
  warningBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: Radii.md,
    padding: SpacingScale.sm,
    marginBottom: SpacingScale.lg,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    lineHeight: 17,
  },
  inputContainer: {
    width: '100%',
    marginBottom: SpacingScale.md,
  },
  multilineContainer: {
    minHeight: 88,
    alignItems: 'flex-start',
    paddingTop: 8,
  },
  multilineInput: {
    minHeight: 72,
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

