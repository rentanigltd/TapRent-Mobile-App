import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { OtpInput } from '@/components/ui/otp-input';
import { Palette, SpacingScale } from '@/constants/theme';
import { useSendUserPhoneOtpMutation, useVerifyUserPhoneOtpMutation } from '@/services/userApi';
import { useToast } from '@omnitoast/native';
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

interface ChangePhoneNumberModalProps {
  visible: boolean;
  currentPhoneNumber?: string;
  onClose: () => void;
  onSuccess: (newPhoneNumber: string) => void;
}

export function ChangePhoneNumberModal({
  visible,
  currentPhoneNumber,
  onClose,
  onSuccess,
}: ChangePhoneNumberModalProps) {
  const { toast } = useToast();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');

  const [sendOtp, { isLoading: isSendingOtp }] = useSendUserPhoneOtpMutation();
  const [verifyOtp, { isLoading: isVerifyingOtp }] = useVerifyUserPhoneOtpMutation();

  const handleReset = () => {
    setStep('phone');
    setPhoneNumber('');
    setOtp(Array(6).fill(''));
    setPhoneError('');
    setOtpError('');
    onClose();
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
      const msg = err?.data?.error || err?.data?.message || err?.message || 'Failed to send OTP to phone';
      setPhoneError(msg);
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
      onSuccess(cleaned);
      handleReset();
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || err?.message || 'Verification code invalid or expired';
      setOtpError(msg);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleReset}
    >
      <Pressable style={styles.backdrop} onPress={handleReset}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="call"
                size={26}
                color={Palette.primary.forestGreen}
              />
            </View>

            <Text style={styles.modalTitle}>
              {step === 'phone' ? 'Change Phone Number' : 'Verify Phone Number'}
            </Text>

            <Text style={styles.modalSubtitle}>
              {step === 'phone'
                ? currentPhoneNumber
                  ? `Current: ${currentPhoneNumber}. Enter your new number below to receive an authorization code.`
                  : 'Enter your new phone number to receive a verification SMS.'
                : `We sent a 6-digit verification code to ${phoneNumber}. Enter it below.`}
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
                  onPress={() => {
                    if (step === 'otp') {
                      setStep('phone');
                    } else {
                      handleReset();
                    }
                  }}
                />
              </View>

              <View style={styles.btnWrapper}>
                {step === 'phone' ? (
                  <AppButton
                    title="Send Code"
                    variant="primary"
                    onPress={handleSendOtp}
                    loading={isSendingOtp}
                  />
                ) : (
                  <AppButton
                    title="Verify & Save"
                    variant="primary"
                    onPress={handleVerifyOtp}
                    loading={isVerifyingOtp}
                  />
                )}
              </View>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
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
  keyboardContainer: {
    width: '100%',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  modalTitle: {
    fontSize: 18,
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
    paddingHorizontal: SpacingScale.sm,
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
