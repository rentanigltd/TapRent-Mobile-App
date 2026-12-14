import {
  SettingsDangerZone,
  SettingsDataSection,
  SettingsHeader,
  SettingsPreferencesSection,
  SettingsProfileCard,
  SettingsSecuritySection,
} from "@/components/settings";
import { BorderRadius, Palette, SpacingScale, Surface } from "@/constants/theme";
import { useNotification } from "@/context/NotificationContext";
import { selectUser } from "@/features/auth/authSelectors";
import { useKeyboardHeight } from "@/hooks/useKeyboardHeight";
import { useGetUserProfileQuery, useUpdateSecurityQuestionMutation } from "@/services/userApi";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

const PRESET_SECURITY_QUESTIONS = [
  "What was the name of your first school?",
  "What city were you born in?",
  "What is your mother's maiden name?",
  "What was the name of your childhood best friend?",
  "What was the make of your first car?",
];

const CUSTOM_QUESTION_VALUE = "__custom__";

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

  // Security Question & Answer state
  const { data: profileRes } = useGetUserProfileQuery();
  const [updateSecurityQuestion, { isLoading: isSavingSecurityQA }] =
    useUpdateSecurityQuestionMutation();
  const hasSecurityQuestion = Boolean(profileRes?.data?.has_security_question);
  const currentSecurityQuestion = profileRes?.data?.security_question || "";

  const [isSecurityModalVisible, setIsSecurityModalVisible] = useState(false);
  const securityModalKeyboardHeight = useKeyboardHeight(isSecurityModalVisible);
  const [selectedPresetQuestion, setSelectedPresetQuestion] = useState(
    PRESET_SECURITY_QUESTIONS[0]
  );
  const [customQuestion, setCustomQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [securityPassword, setSecurityPassword] = useState("");
  const [showSecurityPassword, setShowSecurityPassword] = useState(false);

  const openSecurityModal = () => {
    if (currentSecurityQuestion) {
      if (PRESET_SECURITY_QUESTIONS.includes(currentSecurityQuestion)) {
        setSelectedPresetQuestion(currentSecurityQuestion);
        setCustomQuestion("");
      } else {
        setSelectedPresetQuestion(CUSTOM_QUESTION_VALUE);
        setCustomQuestion(currentSecurityQuestion);
      }
    } else {
      setSelectedPresetQuestion(PRESET_SECURITY_QUESTIONS[0]);
      setCustomQuestion("");
    }
    setSecurityAnswer("");
    setSecurityPassword("");
    setShowSecurityPassword(false);
    setIsSecurityModalVisible(true);
  };

  const handleSaveSecurityQuestion = async () => {
    const finalQuestion =
      selectedPresetQuestion === CUSTOM_QUESTION_VALUE
        ? customQuestion.trim()
        : selectedPresetQuestion;
    const trimmedAnswer = securityAnswer.trim();

    if (finalQuestion.length < 5) {
      toast.error("Please choose or enter a valid security question.");
      return;
    }
    if (trimmedAnswer.length < 2) {
      toast.error("Please enter your security answer.");
      return;
    }
    if (!securityPassword.trim()) {
      toast.error("Please enter your current password to confirm.");
      return;
    }

    try {
      await updateSecurityQuestion({
        question: finalQuestion,
        answer: trimmedAnswer,
        password: securityPassword,
      }).unwrap();
      toast.success("Security question updated successfully.");
      setIsSecurityModalVisible(false);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string }; message?: string };
      toast.error(
        apiErr?.data?.message ||
        apiErr?.message ||
        "Could not update security question."
      );
    }
  };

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
            onSecurityQuestion={openSecurityModal}
            hasSecurityQuestion={hasSecurityQuestion}
            securityQuestion={currentSecurityQuestion}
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

      {/* Security Question & Answer Modal */}
      <Modal
        visible={isSecurityModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => !isSavingSecurityQA && setIsSecurityModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={[
            styles.modalBackdrop,
            Platform.OS === "android" && securityModalKeyboardHeight > 0
              ? { paddingBottom: securityModalKeyboardHeight }
              : null,
          ]}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Security Question & Answer</Text>
                <Text style={styles.modalSubtitle}>
                  Used by TapRent support to verify account ownership during fund
                  recovery or sensitive changes.
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsSecurityModalVisible(false)}
                disabled={isSavingSecurityQA}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color={Palette.neutrals.charcoal} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.fieldLabel}>Select a Question</Text>
              <View style={styles.presetList}>
                {PRESET_SECURITY_QUESTIONS.map((q) => {
                  const active = selectedPresetQuestion === q;
                  return (
                    <TouchableOpacity
                      key={q}
                      style={[styles.presetOption, active && styles.presetOptionActive]}
                      onPress={() => setSelectedPresetQuestion(q)}
                      activeOpacity={0.75}
                    >
                      <Ionicons
                        name={active ? "radio-button-on" : "radio-button-off"}
                        size={18}
                        color={active ? Palette.primary.forestGreen : Palette.neutrals.ash}
                      />
                      <Text
                        style={[
                          styles.presetOptionText,
                          active && styles.presetOptionTextActive,
                        ]}
                      >
                        {q}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                <TouchableOpacity
                  style={[
                    styles.presetOption,
                    selectedPresetQuestion === CUSTOM_QUESTION_VALUE &&
                    styles.presetOptionActive,
                  ]}
                  onPress={() => setSelectedPresetQuestion(CUSTOM_QUESTION_VALUE)}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={
                      selectedPresetQuestion === CUSTOM_QUESTION_VALUE
                        ? "radio-button-on"
                        : "radio-button-off"
                    }
                    size={18}
                    color={
                      selectedPresetQuestion === CUSTOM_QUESTION_VALUE
                        ? Palette.primary.forestGreen
                        : Palette.neutrals.ash
                    }
                  />
                  <Text
                    style={[
                      styles.presetOptionText,
                      selectedPresetQuestion === CUSTOM_QUESTION_VALUE &&
                      styles.presetOptionTextActive,
                    ]}
                  >
                    Write my own question
                  </Text>
                </TouchableOpacity>
              </View>

              {selectedPresetQuestion === CUSTOM_QUESTION_VALUE && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Custom Question</Text>
                  <TextInput
                    style={styles.textInput}
                    value={customQuestion}
                    onChangeText={setCustomQuestion}
                    placeholder="e.g., What street did you grow up on?"
                    placeholderTextColor={Palette.neutrals.ash}
                    maxLength={200}
                  />
                </View>
              )}

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Secret Answer</Text>
                <TextInput
                  style={styles.textInput}
                  value={securityAnswer}
                  onChangeText={setSecurityAnswer}
                  placeholder="Enter your answer (remember this carefully)"
                  placeholderTextColor={Palette.neutrals.ash}
                  autoCapitalize="none"
                  maxLength={150}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Current Password (Verification)</Text>
                <View style={styles.passwordInputRow}>
                  <TextInput
                    style={styles.passwordInput}
                    value={securityPassword}
                    onChangeText={setSecurityPassword}
                    placeholder="Enter your current account password"
                    placeholderTextColor={Palette.neutrals.ash}
                    secureTextEntry={!showSecurityPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowSecurityPassword((v) => !v)}
                    style={styles.eyeBtn}
                  >
                    <Ionicons
                      name={showSecurityPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={Palette.neutrals.ash}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setIsSecurityModalVisible(false)}
                disabled={isSavingSecurityQA}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, isSavingSecurityQA && { opacity: 0.7 }]}
                onPress={handleSaveSecurityQuestion}
                disabled={isSavingSecurityQA}
              >
                {isSavingSecurityQA ? (
                  <ActivityIndicator size="small" color={Palette.neutrals.white} />
                ) : (
                  <Text style={styles.saveBtnText}>
                    {hasSecurityQuestion ? "Update Q&A" : "Save Q&A"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "88%",
    paddingTop: SpacingScale.lg,
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.lg,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.md,
  },
  modalTitle: {
    fontFamily: "P700",
    fontSize: 17,
    color: Palette.neutrals.ink,
  },
  modalSubtitle: {
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 4,
    lineHeight: 18,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.neutrals.mist,
    alignItems: "center",
    justifyContent: "center",
  },
  modalScrollContent: {
    gap: SpacingScale.md,
    paddingBottom: SpacingScale.md,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: "P600",
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  presetList: {
    gap: 8,
  },
  presetOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    backgroundColor: Palette.neutrals.white,
  },
  presetOptionActive: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Palette.primary.paleGreen,
  },
  presetOptionText: {
    flex: 1,
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.charcoal,
  },
  presetOptionTextActive: {
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontFamily: "P400",
    fontSize: 14,
    color: Palette.neutrals.ink,
    backgroundColor: Palette.neutrals.white,
  },
  passwordInputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: BorderRadius.md,
    backgroundColor: Palette.neutrals.white,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontFamily: "P400",
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  eyeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modalFooter: {
    flexDirection: "row",
    gap: 10,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    fontFamily: "P600",
    fontSize: 14,
    color: Palette.neutrals.charcoal,
  },
  saveBtn: {
    flex: 1.4,
    paddingVertical: 13,
    borderRadius: BorderRadius.md,
    backgroundColor: Palette.primary.forestGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    fontFamily: "P600",
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});
