import RENTALOGO from "@/assets/renta-log";
import { AuthFooter } from "@/components/auth/auth-footer";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { AppButton } from "@/components/ui/app-button";
import { AppInput } from "@/components/ui/app-input";
import { normalizeServiceProviderCategory } from "@/constants/serviceProviderTaxonomy";
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { setAuthSuccess } from "@/features/auth/authSlice";
import { useBiometric } from "@/hooks/useBiometric";
import { api } from "@/services/api";
import { useLoginMutation, useRestoreAccountMutation } from "@/services/authApi";
import { saveAuthSession } from "@/utils/authStorage";
import { setOnboardingCompleted } from "@/utils/onboardingStorage";
import {
  backendRoleToAccountRole,
  normalizeBackendRole,
} from "@/utils/roles";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

const isDeletedAccountError = (message: string) => {
  if (!message) return false;
  return /(?:account.*deleted|deleted.*account|account.*deactivated|deactivated.*account|account.*revoked)/i.test(
    message
  );
};

const Welcome = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();

  const {
    supported: biometricSupported,
    enabled: biometricEnabled,
    credentialsExist: biometricCredentialsExist,
    toggleEnabled: toggleBiometricEnabled,
    saveCredentials,
    biometricLogin,
    biometricAttemptedRef,
  } = useBiometric();

  const [loginUser, { isLoading: isLoggingIn }] = useLoginMutation();
  const [restoreAccount, { isLoading: isRestoring }] = useRestoreAccountMutation();

  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    emailOrPhone?: string;
    password?: string;
  }>({});

  const validateForm = () => {
    const newErrors: { emailOrPhone?: string; password?: string } = {};
    if (!emailOrPhone.trim()) {
      newErrors.emailOrPhone = "Email or phone number is required";
    }
    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const finalizeLogin = useCallback(
    async (response: any, identifier: string, plainPassword: string) => {
      const data = response.data;
      const token = data.access_token || data.token;
      const refreshToken = data.refresh_token || data.refreshToken;
      const userObj = data.user || data;

      const rawRole =
        userObj.active_role || userObj.role || userObj.accountType;
      const normalizedBackendRole = normalizeBackendRole(rawRole);
      const displayAccountType = backendRoleToAccountRole(rawRole);
      const loginTradeCategory =
        normalizeServiceProviderCategory(
          userObj.tradeCategory ||
          userObj.trade_category ||
          userObj.service_provider_profile?.category ||
          userObj.active_profile?.category
        ) || undefined;

      const userPayload = {
        id: userObj.id || userObj.user_id,
        full_name: userObj.full_name || userObj.name,
        email: userObj.email,
        phone_number: userObj.phone_number || userObj.phone,
        role: normalizedBackendRole || rawRole,
        active_role: normalizedBackendRole || rawRole,
        accountType: displayAccountType || userObj.accountType,
        referral_code: userObj.referral_code,
        tradeCategory: loginTradeCategory,
        avatar:
          userObj.avatar || userObj.avatar_url || userObj.profile?.avatar_url,
        kycStatus: userObj.profile?.verification_status,
        country: userObj.profile?.country,
        state: userObj.profile?.state,
        lga: userObj.profile?.lga,
        profile: userObj.profile,
      };

      // Save credentials for biometric login (only if user enabled it)
      if (biometricEnabled) {
        await saveCredentials(identifier, plainPassword);
      }

      await saveAuthSession({ token, refreshToken, user: userPayload });
      await setOnboardingCompleted();

      // Clear any RTK Query cache from prior sessions before setting the new user
      dispatch(api.util.resetApiState());
      dispatch(
        setAuthSuccess({
          token,
          refresh_token: refreshToken,
          user: userPayload,
        })
      );
      router.replace("/(app)/(tabs)");
    },
    [biometricEnabled, saveCredentials, dispatch, router]
  );

  const handleRestoreAccount = useCallback(
    async (email: string, plainPass: string) => {
      try {
        const response = await restoreAccount({
          email: email.trim(),
          password: plainPass.trim(),
        }).unwrap();

        if (response.success) {
          // Check if restoration response automatically included authentication tokens
          const hasTokens = Boolean(
            response.data &&
            (response.data.access_token || (response.data as any).token) &&
            response.data.user
          );

          if (hasTokens) {
            modal.success({
              title: "Account Restored",
              message:
                response.message ||
                "Your account has been successfully restored and logged in.",
            });
            await finalizeLogin(response, email.trim(), plainPass.trim());
          } else {
            // Backend restored the account record but requires fresh credentials sign-in
            modal.success({
              title: "Account Restored",
              message:
                response.message ||
                "Your account has been restored successfully. Please sign in with your credentials.",
            });
          }
        } else {
          modal.error({
            title: "Restoration Failed",
            message:
              response.error ||
              (response as any).message ||
              "Could not restore this account.",
          });
        }
      } catch (err: any) {
        const status = err?.status;
        const errorMsg =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          "";

        if (
          status === 401 ||
          /invalid.*password|invalid.*credentials/i.test(errorMsg)
        ) {
          modal.error({
            title: "Restoration Failed",
            message: "Invalid email or password for account restoration.",
          });
        } else if (
          status === 400 ||
          /already active|not deleted/i.test(errorMsg)
        ) {
          modal.error({
            title: "Account Active",
            message:
              "This account is currently active and not deleted. Please sign in normally.",
          });
        } else {
          modal.error({
            title: "Restoration Error",
            message:
              errorMsg ||
              "Failed to restore account. Please contact customer support.",
          });
        }
      }
    },
    [restoreAccount, finalizeLogin, modal]
  );

  const handleFailedLogin = useCallback(
    (
      err: any,
      fallback: string,
      attemptedEmail?: string,
      attemptedPassword?: string
    ) => {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        (err?.message && err.message !== "Aborted" ? err.message : null) ||
        fallback;

      // Only prompt for restoration if the backend error explicitly indicates a deleted or deactivated account
      if (
        attemptedEmail &&
        attemptedPassword &&
        isDeletedAccountError(errorMessage)
      ) {
        modal.info({
          title: "Restore Account?",
          message:
            "This account was previously deleted or deactivated. Would you like to restore your account?",
          confirmLabel: "Restore Account",
          cancelLabel: "Cancel",
          onConfirm: () =>
            handleRestoreAccount(attemptedEmail, attemptedPassword),
        });
        return;
      }

      modal.error({ title: "Error", message: errorMessage });
    },
    [modal, handleRestoreAccount]
  );

  const handleBiometricLogin = useCallback(async () => {
    try {
      const creds = await biometricLogin(); // triggers FaceID/fingerprint prompt

      const response = await loginUser({
        email: creds.email,
        password: creds.password,
      }).unwrap();

      if (response.success && response.data) {
        await finalizeLogin(response, creds.email, creds.password);
      } else {
        const errorMessage =
          response.error || response.message || "Biometric login failed.";
        if (isDeletedAccountError(errorMessage)) {
          modal.info({
            title: "Restore Account?",
            message:
              "This account was previously deleted or deactivated. Would you like to restore your account?",
            confirmLabel: "Restore Account",
            cancelLabel: "Cancel",
            onConfirm: () => handleRestoreAccount(creds.email, creds.password),
          });
        } else {
          modal.error({
            title: "Error",
            message: errorMessage,
          });
        }
      }
    } catch (err: any) {
      // User cancelled the biometric prompt — stay silent
      if (
        err?.message?.includes("cancel") ||
        err?.message?.includes("BiometricAuthentication")
      ) {
        return;
      }
      handleFailedLogin(
        err,
        "Biometric login failed. Please log in manually."
      );
    }
  }, [
    biometricLogin,
    loginUser,
    finalizeLogin,
    modal,
    handleFailedLogin,
    handleRestoreAccount,
  ]);

  useEffect(() => {
    const autoLogin = async () => {
      if (biometricAttemptedRef.current) return;
      biometricAttemptedRef.current = true;

      if (biometricSupported && biometricEnabled && biometricCredentialsExist) {
        await handleBiometricLogin();
      }
    };
    autoLogin();
  }, [
    biometricSupported,
    biometricEnabled,
    biometricCredentialsExist,
    handleBiometricLogin,
    biometricAttemptedRef,
  ]);

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      const response = await loginUser({
        email: emailOrPhone.trim(),
        password: password.trim(),
      }).unwrap();

      if (response.success && response.data) {
        await finalizeLogin(response, emailOrPhone.trim(), password.trim());
      } else {
        const errorMessage =
          response.error ||
          (response as any).message ||
          "Login failed. Please check your credentials.";
        if (isDeletedAccountError(errorMessage)) {
          modal.info({
            title: "Restore Account?",
            message:
              "This account was previously deleted or deactivated. Would you like to restore your account?",
            confirmLabel: "Restore Account",
            cancelLabel: "Cancel",
            onConfirm: () =>
              handleRestoreAccount(emailOrPhone.trim(), password.trim()),
          });
        } else {
          modal.error({
            title: "Error",
            message: errorMessage,
          });
        }
      }
    } catch (err: any) {
      handleFailedLogin(
        err,
        "Invalid email or password. Please check your credentials and try again.",
        emailOrPhone.trim(),
        password.trim()
      );
    }
  };

  const handleAppleSignIn = () => {
    toast.info(
      "Apple Sign-In is not yet available. Please sign in with your email and password."
    );
  };

  const handleGoogleSignIn = () => {
    toast.info(
      "Google Sign-In is not yet available. Please sign in with your email and password."
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={true}
        >
          {/* Quiet TAPRENT Brand Emblem */}
          <View style={styles.logoContainer}>
            <RENTALOGO />
          </View>

          {/* Title & Subtitle */}
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Sign in to continue managing your TAPRENT experience.
          </Text>

          {/* Reusable Social Auth Buttons */}
          <SocialAuthButtons
            onApplePress={handleAppleSignIn}
            onGooglePress={handleGoogleSignIn}
            dividerText="Or sign in with email"
          />

          {/* Form Inputs */}
          <AppInput
            label="Email or Phone Number"
            placeholder="username@gmail.com"
            value={emailOrPhone}
            onChangeText={(text) => {
              setEmailOrPhone(text);
              if (errors.emailOrPhone)
                setErrors((prev) => ({ ...prev, emailOrPhone: undefined }));
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.emailOrPhone}
          />

          <AppInput
            label="Password"
            placeholder="enter your password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password)
                setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            isPassword={true}
            error={errors.password}
          />

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.forgotPasswordContainer}
            onPress={() => {
              router.push("/(auth)/forgot-password");
            }}
            accessibilityRole="button"
            accessibilityLabel="Forgot Password"
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Reusable Log In Button */}
          <AppButton
            title="Log In"
            onPress={handleLogin}
            loading={isLoggingIn || isRestoring}
            style={styles.continueButton}
          />

          {/* Quick Biometric Login Button */}
          {biometricSupported && biometricEnabled && biometricCredentialsExist && (
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.biometricButton}
              onPress={handleBiometricLogin}
              accessibilityRole="button"
              accessibilityLabel="Login with Biometrics"
            >
              <Ionicons
                name="finger-print"
                size={20}
                color={Palette.primary.forestGreen}
              />
              <Text style={styles.biometricButtonText}>
                Login with Biometrics
              </Text>
            </TouchableOpacity>
          )}

          {/* Reusable Auth Footer with Sign up toggle */}
          <AuthFooter mode="login" />

          {/* Biometric Toggle Section */}
          {biometricSupported && (
            <View style={styles.biometricToggleContainer}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={[
                  styles.biometricToggleBtn,
                  biometricEnabled && styles.biometricToggleBtnActive,
                ]}
                onPress={() => toggleBiometricEnabled(!biometricEnabled)}
                accessibilityRole="switch"
                accessibilityLabel={
                  biometricEnabled
                    ? "Disable biometric login"
                    : "Enable biometric login"
                }
                accessibilityState={{ checked: biometricEnabled }}
              >
                <MaterialIcons
                  name="fingerprint"
                  size={34}
                  color={
                    biometricEnabled
                      ? Palette.primary.forestGreen
                      : Palette.neutrals.ash
                  }
                />
              </TouchableOpacity>
              <Text style={styles.biometricToggleCaption}>
                {biometricEnabled
                  ? "Biometric login is ON — tap to disable"
                  : "Tap to enable biometric login"}
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Welcome;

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
    width: "100%",
    paddingHorizontal: SpacingScale.xl,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale["2xl"],
    alignItems: "center",
  },
  logoContainer: {
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.sm,
    borderRadius: Radii.lg,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SpacingScale.md,
  },
  title: {
    ...Typography.h2,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    marginBottom: SpacingScale.xs,
    textAlign: "center",
  },
  subtitle: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    marginBottom: SpacingScale.lg,
    textAlign: "center",
    paddingHorizontal: SpacingScale.md,
  },
  forgotPasswordContainer: {
    alignSelf: "flex-end",
    minHeight: TouchTarget.min,
    justifyContent: "center",
    paddingHorizontal: SpacingScale.xs,
    marginBottom: SpacingScale.sm,
    marginTop: -SpacingScale.xs,
  },
  forgotPasswordText: {
    ...Typography.bodyS,
    fontFamily: "P600",
    color: Palette.primary.forestGreen,
  },
  continueButton: {
    marginTop: SpacingScale.xs,
    marginBottom: SpacingScale.base,
  },
  biometricButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: 48,
    paddingVertical: SpacingScale.md,
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.card,
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.base,
  },
  biometricButtonText: {
    ...Typography.bodyM,
    fontFamily: "P600",
    color: Palette.primary.forestGreen,
  },
  biometricToggleContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: SpacingScale.lg,
    paddingBottom: SpacingScale.sm,
  },
  biometricToggleBtn: {
    width: 60,
    height: 60,
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: "center",
    justifyContent: "center",
  },
  biometricToggleBtnActive: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.forestGreen,
  },
  biometricToggleCaption: {
    ...Typography.bodyS,
    fontFamily: "P500",
    color: Palette.neutrals.ash,
    marginTop: SpacingScale.sm,
    textAlign: "center",
  },
});

