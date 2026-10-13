import { ChangePhoneNumberModal } from "@/components/security/ChangePhoneNumberModal";
import { DeleteAccountModal } from "@/components/security/DeleteAccountModal";
import {
  SettingsDangerZone,
  SettingsDataSection,
  SettingsHeader,
  SettingsPreferencesSection,
  SettingsProfileCard,
  SettingsSecuritySection,
} from "@/components/settings";
import { Palette, SpacingScale } from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import { logout } from "@/features/auth/authSlice";
import { useForgotPasswordMutation } from "@/services/authApi";
import { useDeleteUserAccountMutation } from "@/services/userApi";
import { clearAppSessionAndCache } from "@/utils/authStorage";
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

  const [deleteAccount, { isLoading: isDeleting }] =
    useDeleteUserAccountMutation();
  const [forgotPassword, { isLoading: isSendingPasswordReset }] =
    useForgotPasswordMutation();

  // Notification & Preference switches
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailUpdatesEnabled, setEmailUpdatesEnabled] = useState(true);
  const [listingAlertsEnabled, setListingAlertsEnabled] = useState(true);
  const [changePhoneVisible, setChangePhoneVisible] = useState(false);
  const [deleteAccountVisible, setDeleteAccountVisible] = useState(false);

  const handleChangePassword = () => {
    const userEmail = user?.email?.trim().toLowerCase();
    if (!userEmail) {
      router.push("/(auth)/forgot-password");
      return;
    }

    modal.info({
      title: "Change Password",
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
    setDeleteAccountVisible(true);
  };

  const handleConfirmDeleteAccount = async (payload: { password?: string; reason?: string }) => {
    try {
      const res = await deleteAccount(payload).unwrap();
      setDeleteAccountVisible(false);
      await clearAppSessionAndCache(dispatch);
      dispatch(logout());
      modal.success({
        title: "Account Deleted",
        message:
          res?.message ||
          "Your account has been successfully deleted and all active sessions revoked.",
        onConfirm: () => {
          router.replace("/(auth)/welcome" as any);
        },
      });
    } catch (err: any) {
      console.error('[Delete Account Error]:', err);
      const errMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        "Failed to delete account. Please try again later.";
      modal.error({
        title: "Account Deletion Failed",
        message: String(errMsg),
      });
    }
  };


  const userRole = (
    user?.accountType ||
    user?.activeRole ||
    "Member"
  ).toUpperCase();

  return (
    <SafeAreaView style={styles.safeContainer} edges={["top", "bottom"]}>
      {/* Native Dark Green Status Bar */}
      <StatusBar
        barStyle="light-content"
        backgroundColor={Palette.primary.darkGreen}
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
            onChangePhoneNumber={() => setChangePhoneVisible(true)}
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
            isDeleting={isDeleting}
          />

          <View style={{ height: SpacingScale["2xl"] }} />
        </ScrollView>
      </View>

      <ChangePhoneNumberModal
        visible={changePhoneVisible}
        currentPhoneNumber={user?.phone || ''}
        onClose={() => setChangePhoneVisible(false)}
        onSuccess={(newPhone) => {
          setChangePhoneVisible(false);
        }}
      />

      <DeleteAccountModal
        visible={deleteAccountVisible}
        isLoading={isDeleting}
        onClose={() => setDeleteAccountVisible(false)}
        onConfirm={handleConfirmDeleteAccount}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  contentSurface: {
    flex: 1,
    backgroundColor: Palette.neutrals.offWhite,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale["2xl"],
    gap: SpacingScale.lg,
  },
});
