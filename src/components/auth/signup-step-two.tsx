import { AppInput } from '@/components/ui/app-input';
import { SignupErrors } from '@/hooks/useSignup';
import React from 'react';
import { StyleSheet, View } from 'react-native';

interface SignupStepTwoProps {
  email: string;
  referralCode: string;
  password: string;
  confirmPassword: string;
  errors: SignupErrors;
  onEmailChange: (text: string) => void;
  onReferralCodeChange: (text: string) => void;
  onPasswordChange: (text: string) => void;
  onConfirmPasswordChange: (text: string) => void;
}

export const SignupStepTwo: React.FC<SignupStepTwoProps> = ({
  email,
  referralCode,
  password,
  confirmPassword,
  errors,
  onEmailChange,
  onReferralCodeChange,
  onPasswordChange,
  onConfirmPasswordChange,
}) => {
  return (
    <View style={styles.container}>
      {/* Step 2 Inputs */}
      <AppInput
        label="Email"
        placeholder="username@gmail.com"
        value={email}
        onChangeText={onEmailChange}
        keyboardType="email-address"
        autoCapitalize="none"
        error={errors.email}
      />

      <AppInput
        label="Referral Code"
        placeholder="enter referral code"
        value={referralCode}
        onChangeText={onReferralCodeChange}
        autoCapitalize="none"
      />

      <AppInput
        label="Password"
        placeholder="create a new password"
        value={password}
        onChangeText={onPasswordChange}
        isPassword={true}
        error={errors.password}
      />

      <AppInput
        label="Confirm Password"
        placeholder="confirm password"
        value={confirmPassword}
        onChangeText={onConfirmPasswordChange}
        isPassword={true}
        error={errors.confirmPassword}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
