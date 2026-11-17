import { SocialAuthButtons } from '@/components/auth/social-auth-buttons';
import { AppInput } from '@/components/ui/app-input';
import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import { SignupErrors } from '@/hooks/useSignup';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface SignupStepOneProps {
  fullName: string;
  phoneNumber: string;
  errors: SignupErrors;
  onFullNameChange: (text: string) => void;
  onPhoneNumberChange: (text: string) => void;
  onApplePress: () => void;
  onGooglePress: () => void;
}

export const SignupStepOne: React.FC<SignupStepOneProps> = ({
  fullName,
  phoneNumber,
  errors,
  onFullNameChange,
  onPhoneNumberChange,
  onApplePress,
  onGooglePress,
}) => {
  return (
    <View style={styles.container}>
      {/* Social Auth Options */}
      <SocialAuthButtons
        onApplePress={onApplePress}
        onGooglePress={onGooglePress}
      />

      {/* Step 1 Inputs */}
      <AppInput
        label="Full name"
        placeholder="John Peter"
        value={fullName}
        onChangeText={onFullNameChange}
        autoCapitalize="words"
        error={errors.fullName}
      />

      <AppInput
        label="Phone Number"
        placeholder="08123456789"
        value={phoneNumber}
        onChangeText={onPhoneNumberChange}
        keyboardType="phone-pad"
        maxLength={16}
        leftAccessory={
          <View style={styles.countryCodeBadge}>
            <Text style={styles.countryCodeText}>+234</Text>
          </View>
        }
        error={errors.phoneNumber}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  countryCodeBadge: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.md,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    marginLeft: -SpacingScale.sm,
    marginRight: SpacingScale.xs,
    borderTopLeftRadius: BorderRadius.md - 1.5,
    borderBottomLeftRadius: BorderRadius.md - 1.5,
  },
  countryCodeText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
