import RENTALOGO from '@/assets/renta-log';
import { AuthFooter } from '@/components/auth/auth-footer';
import { SocialAuthButtons } from '@/components/auth/social-auth-buttons';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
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
  const router = useRouter();
  const { toast } = useToast();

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
        let formattedPhone = phoneNumber.trim();
        if (formattedPhone.startsWith('0')) {
          formattedPhone = '+234' + formattedPhone.slice(1);
        } else if (!formattedPhone.startsWith('+')) {
          formattedPhone = '+234' + formattedPhone;
        }

        toast.success('Registration details saved. Please verify your OTP code.');
        router.push({
          pathname: '/(auth)/verify-otp',
          params: {
            fullName,
            phoneNumber: formattedPhone,
            email,
            password,
            confirmPassword,
            referralCode,
            mode: 'signup',
          },
        });
      }
    }
  };

  const handleAppleSignIn = () => {
    toast.success('Connected to Apple!');
  };

  const handleGoogleSignIn = () => {
    toast.info('Connecting to Google...');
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
            <RENTALOGO />
          </View>

          {/* Title */}
          <Text style={styles.title}>Register an Account</Text>

          {step === 1 ? (
            /* STEP 1 FLOW */
            <>
              {/* Social Buttons */}
              <SocialAuthButtons
                onApplePress={handleAppleSignIn}
                onGooglePress={handleGoogleSignIn}
              />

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
                placeholder="08123456789"
                value={phoneNumber}
                onChangeText={(text) => {
                  setPhoneNumber(text);
                  if (errors.phoneNumber) setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                }}
                keyboardType="phone-pad"
                maxLength={11}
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
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
});

