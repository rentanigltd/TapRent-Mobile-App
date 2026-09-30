import { AppButton } from '@/components/ui/app-button';
import { OtpInput } from '@/components/ui/otp-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ContactOtpStepProps {
  userEmail: string;
  isEmailVerified: boolean;
  emailOtpSent: boolean;
  emailOtp: string[];
  setEmailOtp: (otp: string[]) => void;
  isSendingEmailOtp: boolean;
  isVerifyingEmailOtp: boolean;
  handleSendEmailOtp: () => void;
  handleVerifyEmailOtp: () => void;
  userPhone: string;
  isPhoneVerified: boolean;
  phoneOtpSent: boolean;
  phoneOtp: string[];
  setPhoneOtp: (otp: string[]) => void;
  isSendingPhoneOtp: boolean;
  isVerifyingPhoneOtp: boolean;
  handleSendPhoneOtp: () => void;
  handleVerifyPhoneOtp: () => void;
}

export const ContactOtpStep: React.FC<ContactOtpStepProps> = ({
  userEmail,
  isEmailVerified,
  emailOtpSent,
  emailOtp,
  setEmailOtp,
  isSendingEmailOtp,
  isVerifyingEmailOtp,
  handleSendEmailOtp,
  handleVerifyEmailOtp,
  userPhone,
  isPhoneVerified,
  phoneOtpSent,
  phoneOtp,
  setPhoneOtp,
  isSendingPhoneOtp,
  isVerifyingPhoneOtp,
  handleSendPhoneOtp,
  handleVerifyPhoneOtp,
}) => {
  return (
    <View style={{ gap: SpacingScale.md }}>
      {/* Email Verification Card */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeaderLeft}>
            <Ionicons name="mail-outline" size={22} color={Palette.primary.darkGreen} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Email Address</Text>
              <Text style={styles.cardValueText}>{userEmail || 'No email registered'}</Text>
            </View>
          </View>
          {isEmailVerified ? (
            <View style={styles.verifiedTag}>
              <Ionicons name="checkmark-circle" size={14} color="#059669" />
              <Text style={styles.verifiedTagText}>Verified</Text>
            </View>
          ) : (
            <View style={styles.unverifiedTag}>
              <Ionicons name="alert-circle" size={14} color="#D97706" />
              <Text style={styles.unverifiedTagText}>Unverified</Text>
            </View>
          )}
        </View>

        {!isEmailVerified && (
          <View style={styles.otpActionSection}>
            {!emailOtpSent ? (
              <AppButton
                title="Send Verification Code"
                onPress={handleSendEmailOtp}
                loading={isSendingEmailOtp}
                style={styles.sendOtpBtn}
              />
            ) : (
              <View style={styles.otpInputContainer}>
                <Text style={styles.otpGuideText}>
                  Enter the 6-digit code sent to <Text style={{ fontFamily: 'P700' }}>{userEmail}</Text>
                </Text>

                <OtpInput
                  length={6}
                  otp={emailOtp}
                  onChangeOtp={setEmailOtp}
                />

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.resendBtn}
                    onPress={handleSendEmailOtp}
                    disabled={isSendingEmailOtp}
                  >
                    <Text style={styles.resendBtnText}>
                      {isSendingEmailOtp ? 'Sending...' : 'Resend Code'}
                    </Text>
                  </TouchableOpacity>

                  <AppButton
                    title="Confirm Email"
                    onPress={handleVerifyEmailOtp}
                    loading={isVerifyingEmailOtp}
                    style={styles.confirmOtpBtn}
                  />
                </View>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Phone Number Verification Card */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeaderLeft}>
            <Ionicons name="call-outline" size={22} color={Palette.primary.darkGreen} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Phone Number</Text>
              <Text style={styles.cardValueText}>{userPhone || 'No phone registered'}</Text>
            </View>
          </View>
          {isPhoneVerified ? (
            <View style={styles.verifiedTag}>
              <Ionicons name="checkmark-circle" size={14} color="#059669" />
              <Text style={styles.verifiedTagText}>Verified</Text>
            </View>
          ) : (
            <View style={styles.unverifiedTag}>
              <Ionicons name="alert-circle" size={14} color="#D97706" />
              <Text style={styles.unverifiedTagText}>Unverified</Text>
            </View>
          )}
        </View>

        {!isPhoneVerified && (
          <View style={styles.otpActionSection}>
            {!phoneOtpSent ? (
              <AppButton
                title="Send Verification Code"
                onPress={handleSendPhoneOtp}
                loading={isSendingPhoneOtp}
                style={styles.sendOtpBtn}
              />
            ) : (
              <View style={styles.otpInputContainer}>
                <Text style={styles.otpGuideText}>
                  Enter the 6-digit code sent to <Text style={{ fontFamily: 'P700' }}>{userPhone}</Text>
                </Text>

                <OtpInput
                  length={6}
                  otp={phoneOtp}
                  onChangeOtp={setPhoneOtp}
                />

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.resendBtn}
                    onPress={handleSendPhoneOtp}
                    disabled={isSendingPhoneOtp}
                  >
                    <Text style={styles.resendBtnText}>
                      {isSendingPhoneOtp ? 'Sending...' : 'Resend Code'}
                    </Text>
                  </TouchableOpacity>

                  <AppButton
                    title="Confirm Phone"
                    onPress={handleVerifyPhoneOtp}
                    loading={isVerifyingPhoneOtp}
                    style={styles.confirmOtpBtn}
                  />
                </View>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    flex: 1,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  cardValueText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedTagText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#059669',
    fontSize: 11,
  },
  unverifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  unverifiedTagText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#D97706',
    fontSize: 11,
  },
  otpActionSection: {
    marginTop: SpacingScale.xs,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  sendOtpBtn: {
    backgroundColor: Palette.primary.darkGreen,
    width: '100%',
    height: 46,
    borderRadius: 12,
  },
  otpInputContainer: {
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  otpGuideText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: SpacingScale.md,
    marginTop: SpacingScale.xs,
  },
  resendBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  resendBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  confirmOtpBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
  },
});
