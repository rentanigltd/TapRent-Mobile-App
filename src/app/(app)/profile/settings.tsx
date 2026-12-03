import {
  SettingsDangerZone,
  SettingsDataSection,
  SettingsHeader,
  SettingsPreferencesSection,
  SettingsProfileCard,
  SettingsSecuritySection,
} from "@/components/settings";
import { SpacingScale, Surface } from "@/constants/theme";
import { useNotification } from "@/context/NotificationContext";
import { selectUser } from "@/features/auth/authSelectors";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

export default function SettingsScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);
  const {
    isNotificationEnabled,
    isUpdatingPreference,
    enablePushNotifications,
    disablePushNotifications,
  } = useNotification();

  // Notification & Preference switches
  const [emailUpdatesEnabled, setEmailUpdatesEnabled] = useState(true);
  const [listingAlertsEnabled, setListingAlertsEnabled] = useState(true);

  const handleTogglePush = async (enabled: boolean) => {
    if (isUpdatingPreference) return;
    const result = enabled
      ? await enablePushNotifications()
      : await disablePushNotifications();
    if (result.ok) {
      modal.success({
        title: "Success",
        message: result.message,
      })
    } else {
      modal.error({
        title: "Error",
        message: result.message
      })
    }
  };

  const handleChangePassword = () => {
    router.push("/(app)/profile/change-password");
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
            isSendingPasswordReset={false}
            onChangePhoneNumber={() => router.push("/(app)/profile/change-phone")}
          />

          {/* Section 2: Notifications & Communication */}
          <SettingsPreferencesSection
            pushEnabled={isNotificationEnabled}
            onTogglePush={handleTogglePush}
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
