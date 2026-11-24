import RENTALOGO from '@/assets/renta-log';
import { AuthFooter } from '@/components/auth/auth-footer';
import { SignupStepOne } from '@/components/auth/signup-step-one';
import { SignupStepTwo } from '@/components/auth/signup-step-two';
import { AppButton } from '@/components/ui/app-button';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useSignup } from '@/hooks/useSignup';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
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
      <StatusBar style="dark" />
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
          {/* Top Bar: Step 2 Back Action & Step Counter */}
          <View style={styles.topNavigation}>
            {step === 2 ? (
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setStep(1)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Back to step 1"
              >
                <Ionicons
                  name="arrow-back"
                  size={22}
                  color={Palette.neutrals.ink}
                />
              </TouchableOpacity>
            ) : (
              <View style={styles.backPlaceholder} />
            )}

            <Text style={styles.stepLabel}>Step {step} of 2</Text>

            <View style={styles.backPlaceholder} />
          </View>

          {/* Restrained Two-Segment Progress Indicator */}
          <View
            style={styles.progressTrack}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
          >
            <View
              style={[
                styles.progressSegment,
                styles.progressSegmentActive,
              ]}
            />
            <View
              style={[
                styles.progressSegment,
                step === 2 && styles.progressSegmentActive,
              ]}
            />
          </View>

          {/* Top Logo */}
          <View style={styles.logoContainer}>
            <RENTALOGO />
          </View>

          {/* Title & Subtitle */}
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            {step === 1
              ? 'Enter your name and phone number to get started.'
              : 'Add your email and create a secure password.'}
          </Text>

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
    backgroundColor: Surface.canvas,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
    paddingHorizontal: SpacingScale.xl,
    paddingTop: SpacingScale.xs,
    paddingBottom: SpacingScale['2xl'],
    alignItems: 'center',
  },
  topNavigation: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: TouchTarget.min,
    marginBottom: SpacingScale.xs,
  },
  backButton: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    marginLeft: -SpacingScale.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  backPlaceholder: {
    width: TouchTarget.min,
    height: TouchTarget.min,
  },
  stepLabel: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  progressTrack: {
    width: '100%',
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.lg,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: Radii.pill,
    backgroundColor: Surface.muted,
  },
  progressSegmentActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  logoContainer: {
    marginBottom: SpacingScale.sm,
    alignItems: 'center',
  },
  title: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: SpacingScale.xs,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginBottom: SpacingScale.lg,
    textAlign: 'center',
    paddingHorizontal: SpacingScale.md,
  },
  continueButton: {
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.base,
  },
});
