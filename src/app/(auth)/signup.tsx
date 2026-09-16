import RENTALOGO from '@/assets/renta-log';
import { AuthFooter } from '@/components/auth/auth-footer';
import { SignupStepOne } from '@/components/auth/signup-step-one';
import { SignupStepTwo } from '@/components/auth/signup-step-two';
import { AppButton } from '@/components/ui/app-button';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useSignup } from '@/hooks/useSignup';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Signup = () => {
  const {
    step,
    setStep,
    fullName,
    setFullName,
    phoneNumber,
    setPhoneNumber,
    email,
    setEmail,
    referralCode,
    setReferralCode,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    errors,
    clearError,
    handleNextStep,
    handleAppleSignIn,
    handleGoogleSignIn,
  } = useSignup();

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={true}
        >
          {/* Top Bar / Back button for Step 2 */}
          {step === 2 && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setStep(1)}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color={Palette.primary.darkGreen} />
            </TouchableOpacity>
          )}

          {/* Top Logo */}
          <View style={styles.logoContainer}>
            <RENTALOGO />
          </View>

          {/* Title */}
          <Text style={styles.title}>Register an Account</Text>

          {/* STEP 1 FLOW */}
          {step === 1 && (
            <SignupStepOne
              fullName={fullName}
              phoneNumber={phoneNumber}
              errors={errors}
              onFullNameChange={(text) => {
                setFullName(text);
                clearError('fullName');
              }}
              onPhoneNumberChange={(text) => {
                setPhoneNumber(text);
                clearError('phoneNumber');
              }}
              onApplePress={handleAppleSignIn}
              onGooglePress={handleGoogleSignIn}
            />
          )}

          {/* STEP 2 FLOW */}
          {step === 2 && (
            <SignupStepTwo
              email={email}
              referralCode={referralCode}
              password={password}
              confirmPassword={confirmPassword}
              errors={errors}
              onEmailChange={(text) => {
                setEmail(text);
                clearError('email');
              }}
              onReferralCodeChange={setReferralCode}
              onPasswordChange={(text) => {
                setPassword(text);
                clearError('password');
              }}
              onConfirmPasswordChange={(text) => {
                setConfirmPassword(text);
                clearError('confirmPassword');
              }}
            />
          )}

          {/* Continue Action Button */}
          <AppButton
            title="Continue"
            onPress={handleNextStep}
            style={styles.continueButton}
          />

          {/* Legal Footer & Account Link */}
          <AuthFooter />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Signup;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
    paddingHorizontal: SpacingScale.xl,
    paddingTop: SpacingScale.base,
    paddingBottom: SpacingScale['2xl'],
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: SpacingScale.xs,
    marginBottom: SpacingScale.xs,
  },
  logoContainer: {
    marginBottom: SpacingScale.sm,
    alignItems: 'center',
  },
  title: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: SpacingScale.xl,
    textAlign: 'center',
  },
  continueButton: {
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
});
