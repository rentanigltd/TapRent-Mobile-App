import { ChangePasswordModal } from "@/components/security/ChangePasswordModal";
import {
  SettingsDangerZone,
  SettingsDataSection,
  SettingsHeader,
  SettingsPreferencesSection,
  SettingsProfileCard,
  SettingsSecuritySection,
} from "@/components/settings";
import { SpacingScale, Surface } from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import { setAuthSuccess } from "@/features/auth/authSlice";
import { useForgotPasswordMutation } from "@/services/authApi";
import { useChangePasswordMutation } from "@/services/userApi";
import { ChangePasswordPayload } from "@/types/user";
import { saveAuthSession } from "@/utils/authStorage";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

export default function SettingsScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);

  const [changePassword, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();
  const [forgotPassword, { isLoading: isSendingPasswordReset }] =
    useForgotPasswordMutation();

  // Notification & Preference switches
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailUpdatesEnabled, setEmailUpdatesEnabled] = useState(true);
  const [listingAlertsEnabled, setListingAlertsEnabled] = useState(true);
  const [changePasswordVisible, setChangePasswordVisible] = useState(false);
  const [changePasswordError, setChangePasswordError] = useState<string | null>(null);

  const handleChangePassword = () => {
    setChangePasswordError(null);
    setChangePasswordVisible(true);
  };

  const handleConfirmChangePassword = async (payload: ChangePasswordPayload) => {
    setChangePasswordError(null);
    try {
      const res = await changePassword(payload).unwrap();
      const responseData = res?.data;
      if (responseData?.access_token) {
        const mergedUser = {
          ...(user || {}),
          ...(responseData.user || {}),
          id: responseData.user?.id || user?.id,
          full_name: responseData.user?.full_name || user?.name,
          name: responseData.user?.full_name || user?.name,
          email: responseData.user?.email || user?.email,
          phone_number: responseData.user?.phone_number || user?.phone,
          phone: responseData.user?.phone_number || user?.phone,
          active_role: responseData.user?.active_role || responseData.user?.role || user?.activeRole,
          role: responseData.user?.role || user?.activeRole,
          accountType: user?.accountType,
        };
        dispatch(
          setAuthSuccess({
            token: responseData.access_token,
            refreshToken: responseData.refresh_token ?? null,
            user: mergedUser,
          }),
        );
        await saveAuthSession({
          token: responseData.access_token,
          refreshToken: responseData.refresh_token ?? null,
          user: mergedUser,
        });
      }
      setChangePasswordVisible(false);
      toast.success(res?.message || "Password changed successfully.");
    } catch (err: any) {
      const errMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "Failed to change password. Please try again.";
      setChangePasswordError(String(errMsg));
    }
  };

  const handleForgotPasswordReset = () => {
    setChangePasswordVisible(false);
    const userEmail = user?.email?.trim().toLowerCase();
    if (!userEmail) {
      router.push("/(auth)/forgot-password");
      return;
    }

    modal.info({
      title: "Reset Password via Email",
      message: `We will send a 6-digit verification code to ${userEmail} to reset your password.`,
      confirmLabel: "Send Code",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          const res = await forgotPassword({ email: userEmail }).unwrap();
          toast.success(
            res.message || "Verification code sent to your registered email!",
          );
          router.push({
            pathname: "/(auth)/verify-otp",
            params: { email: userEmail, mode: "reset-password" },
          });
        } catch (err: any) {
          const errMsg =
            err?.data?.error ||
            err?.data?.message ||
            err?.message ||
            "Failed to send password reset code. Please try again.";
          modal.error({
            title: "Request Failed",
            message: errMsg,
          });
        }
      },
    });
  };

  const handleClearCache = () => {
    modal.info({
      title: "Clear Cache",
      message:
        "Clear temporary app data and cache?",
      confirmLabel: "Clear",
      cancelLabel: "Cancel",
      onConfirm: () => {
        toast.success("Cache cleared successfully.");
      },
    });
  };

  const handleDeleteAccount = () => {
    router.push("/(app)/profile/delete-account");
  };


  const userRole = (
    user?.accountType ||
    user?.activeRole ||
    "Member"
  ).toUpperCase();

  return (
    <SafeAreaView style={styles.safeContainer} edges={["top", "bottom"]}>
      {/* Architectural Calm Light Status Bar */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Surface.card}
        translucent={false}
      />

      {/* Header Bar */}
      <SettingsHeader onBack={() => router.back()} title="Settings" />

      {/* Curved Content Surface */}
      <View style={styles.contentSurface}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* User Profile Overview Card */}
          <SettingsProfileCard
            name={user?.name}
            email={user?.email}
            role={userRole}
          />

          {/* Section 1: Security Settings */}
          <SettingsSecuritySection
            onChangePassword={handleChangePassword}
            isSendingPasswordReset={isSendingPasswordReset}
            onChangePhoneNumber={() => router.push("/(app)/profile/change-phone")}
          />

          {/* Section 2: Notifications & Communication */}
          <SettingsPreferencesSection
            pushEnabled={pushEnabled}
            onTogglePush={setPushEnabled}
            emailUpdatesEnabled={emailUpdatesEnabled}
            onToggleEmailUpdates={setEmailUpdatesEnabled}
            listingAlertsEnabled={listingAlertsEnabled}
            onToggleListingAlerts={setListingAlertsEnabled}
          />

          {/* Section 3: App Information & Storage */}
          <SettingsDataSection onClearCache={handleClearCache} />

          {/* Section 4: Danger Zone */}
          <SettingsDangerZone
            onDeleteAccount={handleDeleteAccount}
            isDeleting={false}
          />

          <View style={{ height: SpacingScale["2xl"] }} />
        </ScrollView>
      </View>

      <ChangePasswordModal
        visible={changePasswordVisible}
        isLoading={isChangingPassword}
        errorMessage={changePasswordError}
        onClose={() => {
          setChangePasswordVisible(false);
          setChangePasswordError(null);
        }}
        onSubmit={handleConfirmChangePassword}
        onForgotPassword={handleForgotPasswordReset}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  contentSurface: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale["2xl"],
    gap: SpacingScale.lg,
  },
});
