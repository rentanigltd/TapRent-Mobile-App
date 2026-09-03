import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { AppInput } from '@/components/ui/app-input';
import { RentaLogo } from '@/components/ui/renta-logo';
import { ShieldIllustration } from '@/components/ui/shield-illustration';
import { Palette, Typography, BorderRadius, SpacingScale } from '@/constants/theme';
import { useToast } from '@omnitoast/native';

const Signup = () => {
  const router = useRouter();
  const toast = useToast();

  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Step 2 fields
  const [email, setEmail] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Errors state
  const [errors, setErrors] = useState<{
    fullName?: string;
    phoneNumber?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validateStep1 = () => {
    const newErrors: typeof errors = {};
    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (validateStep1()) {
        setStep(2);
      }
    } else {
      if (validateStep2()) {
        toast.show({
          type: 'success',
          title: 'Account Created',
          message: 'Welcome to RENTA! Redirecting...',
        });
        // In real app, dispatch registration API action here
      }
    }
  };

  const handleAppleSignIn = () => {
    toast.show({
      type: 'info',
      title: 'Apple Sign Up',
      message: 'Connecting to Apple...',
    });
  };

  const handleGoogleSignIn = () => {
    toast.show({
      type: 'info',
      title: 'Google Sign Up',
      message: 'Connecting to Google...',
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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
            <RentaLogo size={44} />
          </View>

          {/* Title */}
          <Text style={styles.title}>Register an Account</Text>

          {step === 1 ? (
            /* STEP 1 FLOW */
            <>
              {/* Social Buttons */}
              <TouchableOpacity
                style={styles.socialButton}
                activeOpacity={0.8}
                onPress={handleAppleSignIn}
              >
                <Ionicons name="logo-apple" size={20} color="#FFFFFF" style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Continue with Apple</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.socialButton}
                activeOpacity={0.8}
                onPress={handleGoogleSignIn}
              >
                <Ionicons name="logo-google" size={20} color="#FFFFFF" style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Continue with Google</Text>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerContainer}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Or fill details manually</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Step 1 Inputs */}
              <AppInput
                label="Full name"
                placeholder="John Peter"
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                }}
                autoCapitalize="words"
                error={errors.fullName}
              />

              <AppInput
                label="Phone Number"
                placeholder="_ _ _ _ _ _ _ _ _ _"
                value={phoneNumber}
                onChangeText={(text) => {
                  setPhoneNumber(text);
                  if (errors.phoneNumber) setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                }}
                keyboardType="phone-pad"
                leftAccessory={
                  <View style={styles.countryCodeBadge}>
                    <Text style={styles.countryCodeText}>+234</Text>
                  </View>
                }
                error={errors.phoneNumber}
              />
            </>
          ) : (
            /* STEP 2 FLOW */
            <>
              {/* Shield Illustration */}
              <ShieldIllustration width={150} height={150} />

              {/* Step 2 Inputs */}
              <AppInput
                label="Email"
                placeholder="username@gmail.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
              />

              <AppInput
                label="Referral Code"
                placeholder="enter referral code"
                value={referralCode}
                onChangeText={setReferralCode}
                autoCapitalize="none"
              />

              <AppInput
                label="Password"
                placeholder="create a new password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                isPassword={true}
                error={errors.password}
              />

              <AppInput
                label="Confirm Password"
                placeholder="confirm password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }}
                isPassword={true}
                error={errors.confirmPassword}
              />
            </>
          )}

          {/* Continue Action Button */}
          <TouchableOpacity
            style={styles.continueButton}
            activeOpacity={0.85}
            onPress={handleNextStep}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>

          {/* Already have an account link */}
          <View style={styles.accountLinkContainer}>
            <Text style={styles.accountLinkPrompt}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/welcome')}>
              <Text style={styles.accountLinkHighlight}>Log in</Text>
            </TouchableOpacity>
          </View>

          {/* Legal Footer */}
          <Text style={styles.termsText}>
            By signing up to create an account, I accept the company's{' '}
            <Text style={styles.termsBold}>Terms of Use and Privacy Policies</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Signup;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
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
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primary.darkGreen,
    width: '100%',
    height: 48,
    borderRadius: BorderRadius.md,
    marginBottom: SpacingScale.md,
  },
  socialIcon: {
    marginRight: SpacingScale.sm,
  },
  socialButtonText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: SpacingScale.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D1D5DB',
  },
  dividerText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    paddingHorizontal: SpacingScale.sm,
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
  continueButton: {
    backgroundColor: Palette.primary.darkGreen,
    width: 180,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.sm,
  },
  continueButtonText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  accountLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SpacingScale['2xl'],
  },
  accountLinkPrompt: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  accountLinkHighlight: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  termsText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    paddingHorizontal: SpacingScale.lg,
    lineHeight: 16,
  },
  termsBold: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
});
