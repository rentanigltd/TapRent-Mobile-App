import { SettingsHeader } from '@/components/settings';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { OtpInput } from '@/components/ui/otp-input';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  Typography,
} from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import {
  useSendUserPhoneOtpMutation,
  useVerifyUserPhoneOtpMutation,
} from '@/services/userApi';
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
import { useSelector } from 'react-redux';

export default function ChangePhoneScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const user = useSelector(selectUser);
  const currentPhoneNumber = user?.phone || '';

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');

  const [sendOtp, { isLoading: isSendingOtp }] = useSendUserPhoneOtpMutation();
  const [verifyOtp, { isLoading: isVerifyingOtp }] = useVerifyUserPhoneOtpMutation();

  const handleBack = () => {
    if (step === 'otp') {
      setStep('phone');
      setOtpError('');
      return;
    }
    router.back();
  };

  const handleSendOtp = async () => {
    const cleaned = phoneNumber.trim().replace(/\s+/g, '');
    if (!cleaned) {
      setPhoneError('Please enter a valid phone number');
      return;
    }
    if (cleaned.length < 10) {
      setPhoneError('Please enter a complete phone number');
      return;
    }

    try {
      const res = await sendOtp({ phone_number: cleaned }).unwrap();
      toast.success(res?.message || 'Verification code sent to your phone');
      setStep('otp');
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to send OTP to phone';
      setPhoneError(String(msg));
    }
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('');
    if (otpCode.length < 6) {
      setOtpError('Please enter the complete 6-digit code');
      return;
    }

    try {
      const cleaned = phoneNumber.trim().replace(/\s+/g, '');
      await verifyOtp({ phone_number: cleaned, otp: otpCode }).unwrap();
      toast.success('Phone number verified and updated successfully!');
      router.back();
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Verification code invalid or expired';
      setOtpError(String(msg));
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
        onBack={handleBack}
        title={step === 'phone' ? 'Change Phone Number' : 'Verify Phone Number'}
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
                name={step === 'phone' ? 'call-outline' : 'shield-checkmark-outline'}
                size={26}
                color={Palette.primary.darkGreen}
              />
            </View>

            <Text style={styles.title}>
              {step === 'phone' ? 'Update Your Phone Number' : 'Enter Verification Code'}
            </Text>

            <Text style={styles.subtitle}>
              {step === 'phone'
                ? currentPhoneNumber
                  ? `Current number: ${currentPhoneNumber}. Enter your new number below to receive a 6-digit authorization code.`
                  : 'Enter your new phone number to receive a verification SMS.'
                : `We sent a 6-digit verification code to ${phoneNumber}. Enter it below to confirm your new number.`}
            </Text>

            {step === 'phone' ? (
              <View style={styles.inputContainer}>
                <AppInput
                  label="New Phone Number"
                  placeholder="+234 812 345 6789"
                  value={phoneNumber}
                  onChangeText={(text) => {
                    setPhoneNumber(text);
                    if (phoneError) setPhoneError('');
                  }}
                  keyboardType="phone-pad"
                  error={phoneError}
                />
              </View>
            ) : (
              <View style={styles.otpContainer}>
                <OtpInput
                  length={6}
                  otp={otp}
                  onChangeOtp={(val) => {
                    setOtp(val);
                    if (otpError) setOtpError('');
                  }}
                  error={otpError}
                />
              </View>
            )}

            <View style={styles.actionsRow}>
              <View style={styles.btnWrapper}>
                <AppButton
                  title={step === 'phone' ? 'Cancel' : 'Back'}
                  variant="outline"
                  onPress={handleBack}
                  disabled={isSendingOtp || isVerifyingOtp}
                />
              </View>

              <View style={styles.btnWrapper}>
                {step === 'phone' ? (
                  <AppButton
                    title="Send Code"
                    variant="primary"
                    onPress={handleSendOtp}
                    loading={isSendingOtp}
                    disabled={isSendingOtp}
                  />
                ) : (
                  <AppButton
                    title="Verify & Save"
                    variant="primary"
                    onPress={handleVerifyOtp}
                    loading={isVerifyingOtp}
                    disabled={isVerifyingOtp}
                  />
                )}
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
    width: 56,
    height: 56,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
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
  inputContainer: {
    width: '100%',
    marginBottom: SpacingScale.md,
  },
  otpContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: SpacingScale.lg,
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

