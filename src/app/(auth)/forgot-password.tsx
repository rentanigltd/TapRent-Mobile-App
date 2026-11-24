import RENTALOGO from "@/assets/renta-log";
import { AppButton } from "@/components/ui/app-button";
import { AppInput } from "@/components/ui/app-input";
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useForgotPasswordMutation } from "@/services/authApi";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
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

const ForgotPassword = () => {
  const router = useRouter();
  const { modal } = useToast();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{
    email?: string;
  }>({});

  const validateForm = () => {
    const newErrors: { email?: string } = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(trimmedEmail)) {
      newErrors.email = "Please enter a valid email address";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOTP = async () => {
    if (!validateForm() || isLoading) return;

    const trimmedEmail = email.trim().toLowerCase();

    try {
      const response = await forgotPassword({ email: trimmedEmail }).unwrap();

      modal.success({
        title: "Code Sent",
        message:
          response.message ||
          "If an account is associated with this email, a verification code has been sent.",
      });

      router.push({
        pathname: "/(auth)/verify-otp",
        params: { email: trimmedEmail, mode: "reset-password" },
      });
    } catch (err: any) {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "Unable to send password reset code. Please try again.";

      modal.error({
        title: "Request Failed",
        message: errorMessage,
      });
    }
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
          {/* Back Button & Header */}
          <View style={styles.topNavigation}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color={Palette.neutrals.ink}
              />
            </TouchableOpacity>
          </View>

          {/* Logo */}
          <View style={styles.logoContainer}>
            <RENTALOGO />
          </View>

          {/* Title & Subtitle */}
          <Text style={styles.title}>Forgot Password</Text>
          <Text style={styles.subtitle}>
            Enter your email address to receive a password reset code.
          </Text>

          {/* Email Input */}
          <AppInput
            label="Email Address"
            placeholder="username@gmail.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email)
                setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.email}
          />

          {/* Send Code Button */}
          <AppButton
            title="Send Code"
            onPress={handleSendOTP}
            loading={isLoading}
            disabled={isLoading}
            style={styles.continueButton}
          />

          {/* Back to Login Link */}
          <View style={styles.accountLinkContainer}>
            <Text style={styles.accountLinkPrompt}>
              Remember your password?{" "}
            </Text>
            <TouchableOpacity
              onPress={() => router.replace("/(auth)/welcome")}
              activeOpacity={0.7}
              style={styles.accountLinkButton}
              hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Log in"
            >
              <Text style={styles.accountLinkHighlight}>Log in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPassword;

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
    paddingTop: SpacingScale.xs,
    paddingBottom: SpacingScale["2xl"],
    alignItems: "center",
  },
  topNavigation: {
    width: "100%",
    alignItems: "flex-start",
    marginBottom: SpacingScale.xs,
  },
  backButton: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    marginLeft: -SpacingScale.sm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radii.pill,
  },
  logoContainer: {
    marginBottom: SpacingScale.sm,
    alignItems: "center",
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
    textAlign: "center",
    marginBottom: SpacingScale.xl,
    paddingHorizontal: SpacingScale.md,
  },
  continueButton: {
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.base,
  },
  accountLinkContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: SpacingScale.sm,
  },
  accountLinkPrompt: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
  },
  accountLinkButton: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    justifyContent: "center",
    paddingHorizontal: SpacingScale.xs,
  },
  accountLinkHighlight: {
    ...Typography.bodyS,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
});
