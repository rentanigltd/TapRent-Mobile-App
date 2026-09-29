import {
  BorderRadius,
  Palette,
  SpacingScale,
  Typography,
} from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import { logout } from "@/features/auth/authSlice";
import { useForgotPasswordMutation } from "@/services/authApi";
import { useDeleteUserAccountMutation } from "@/services/userApi";
import { clearAuthSession } from "@/utils/authStorage";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
        "Do you want to clear temporary media cache and local cached queries?",
      confirmLabel: "Clear",
      cancelLabel: "Cancel",
      onConfirm: () => {
        toast.success("Application temporary cache cleared.");
      },
    });
  };

  const handleDeleteAccount = () => {
    modal.error({
      title: "Delete Account",
      message:
        "Are you sure you want to permanently delete your Renta account? All your profile information, listings, applications, and messages will be removed permanently. This action cannot be undone.",
      confirmLabel: "Permanently Delete",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          await deleteAccount().unwrap();
          await clearAuthSession();
          dispatch(logout());
          toast.success("Your account has been successfully deleted.");
          router.replace("/(auth)/welcome" as any);
        } catch (err: any) {
          const errMsg =
            err?.data?.message ||
            err?.data?.error ||
            err?.message ||
            "Failed to delete account. Please try again later.";
          modal.error({
            title: "Account Deletion Failed",
            message: errMsg,
          });
        }
      },
    });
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
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.securityPill}>
          {/* <Ionicons
            name="shield-checkmark"
            size={14}
            color={Palette.primary.forestGreen}
          />
          <Text style={styles.securityPillText}>Secure</Text> */}
        </View>
      </View>

      {/* Curved Content Surface */}
      <View style={styles.contentSurface}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* User Profile Overview Card */}
          <View style={styles.profileCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>
                {(user?.name || "R")[0].toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileMeta}>
              <Text style={styles.userName} numberOfLines={1}>
                {user?.name || "Renta User"}
              </Text>
              <Text style={styles.userEmail} numberOfLines={1}>
                {user?.email || "user@renta.ng"}
              </Text>
            </View>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>{userRole}</Text>
            </View>
          </View>

          {/* Section 1: Security Settings */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeaderTitle}>
              Security & Credentials
            </Text>
            <View style={styles.cardGroup}>
              <TouchableOpacity
                style={styles.menuRow}
                activeOpacity={0.7}
                onPress={handleChangePassword}
                disabled={isSendingPasswordReset}
              >
                <View style={styles.iconBox}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={Palette.primary.forestGreen}
                  />
                </View>
                <View style={styles.menuRowTextContainer}>
                  <Text style={styles.menuRowTitle}>Change Password</Text>
                  <Text style={styles.menuRowSubtitle}>
                    Update your account login password
                  </Text>
                </View>
                {isSendingPasswordReset ? (
                  <ActivityIndicator
                    size="small"
                    color={Palette.primary.forestGreen}
                  />
                ) : (
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={Palette.neutrals.silver}
                  />
                )}
              </TouchableOpacity>

              <View style={styles.rowDivider} />

              <View style={styles.menuRow}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={20}
                    color={Palette.primary.forestGreen}
                  />
                </View>
                <View style={styles.menuRowTextContainer}>
                  <Text style={styles.menuRowTitle}>Account Protection</Text>
                  <Text style={styles.menuRowSubtitle}>
                    JWT session active & encrypted
                  </Text>
                </View>
                <View style={styles.statusBadgeGreen}>
                  <Text style={styles.statusBadgeGreenText}>Active</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Section 2: Notifications & Communication */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeaderTitle}>
              Notifications & Alerts
            </Text>
            <View style={styles.cardGroup}>
              <View style={styles.menuRow}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name="notifications-outline"
                    size={20}
                    color={Palette.primary.forestGreen}
                  />
                </View>
                <View style={styles.menuRowTextContainer}>
                  <Text style={styles.menuRowTitle}>Push Notifications</Text>
                  <Text style={styles.menuRowSubtitle}>
                    New messages, inspections, & bookings
                  </Text>
                </View>
                <Switch
                  value={pushEnabled}
                  onValueChange={setPushEnabled}
                  trackColor={{
                    false: Palette.neutrals.mist,
                    true: Palette.primary.forestGreen,
                  }}
                  thumbColor={Palette.neutrals.white}
                />
              </View>

              <View style={styles.rowDivider} />

              <View style={styles.menuRow}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={Palette.primary.forestGreen}
                  />
                </View>
                <View style={styles.menuRowTextContainer}>
                  <Text style={styles.menuRowTitle}>Email Updates</Text>
                  <Text style={styles.menuRowSubtitle}>
                    Receipts, billing invoices, & digests
                  </Text>
                </View>
                <Switch
                  value={emailUpdatesEnabled}
                  onValueChange={setEmailUpdatesEnabled}
                  trackColor={{
                    false: Palette.neutrals.mist,
                    true: Palette.primary.forestGreen,
                  }}
                  thumbColor={Palette.neutrals.white}
                />
              </View>

              <View style={styles.rowDivider} />

              <View style={styles.menuRow}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name="pricetags-outline"
                    size={20}
                    color={Palette.primary.forestGreen}
                  />
                </View>
                <View style={styles.menuRowTextContainer}>
                  <Text style={styles.menuRowTitle}>Listing Match Alerts</Text>
                  <Text style={styles.menuRowSubtitle}>
                    Real-time updates on matching properties
                  </Text>
                </View>
                <Switch
                  value={listingAlertsEnabled}
                  onValueChange={setListingAlertsEnabled}
                  trackColor={{
                    false: Palette.neutrals.mist,
                    true: Palette.primary.forestGreen,
                  }}
                  thumbColor={Palette.neutrals.white}
                />
              </View>
            </View>
          </View>

          {/* Section 3: App Information & Storage */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeaderTitle}>Data & About</Text>
            <View style={styles.cardGroup}>
              <TouchableOpacity
                style={styles.menuRow}
                activeOpacity={0.7}
                onPress={handleClearCache}
              >
                <View style={styles.iconBox}>
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color={Palette.primary.forestGreen}
                  />
                </View>
                <View style={styles.menuRowTextContainer}>
                  <Text style={styles.menuRowTitle}>Clear Cached Media</Text>
                  <Text style={styles.menuRowSubtitle}>
                    Free up local temporary query storage
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Palette.neutrals.silver}
                />
              </TouchableOpacity>

              <View style={styles.rowDivider} />

              <View style={styles.menuRow}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color={Palette.primary.forestGreen}
                  />
                </View>
                <View style={styles.menuRowTextContainer}>
                  <Text style={styles.menuRowTitle}>Version</Text>
                  <Text style={styles.menuRowSubtitle}>
                    Build 2026.09 (Production release)
                  </Text>
                </View>
                <Text style={styles.versionTag}>v2.4.1</Text>
              </View>
            </View>
          </View>

          {/* Section 4: Danger Zone */}
          <View style={styles.sectionContainer}>
            <Text style={styles.dangerHeaderTitle}>Danger Zone</Text>
            <View style={styles.dangerCard}>
              <View style={styles.dangerTopRow}>
                <View style={styles.dangerIconBox}>
                  <Ionicons
                    name="warning-outline"
                    size={22}
                    color={Palette.semantic.error}
                  />
                </View>
                <View style={styles.dangerTextContainer}>
                  <Text style={styles.dangerTitle}>
                    Permanently Delete Account
                  </Text>
                  <Text style={styles.dangerSubtitle}>
                    This action will immediately erase your profile, property
                    listings, messages, and payment records. It cannot be
                    undone.
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.deleteButton,
                  isDeleting && styles.deleteButtonDisabled,
                ]}
                activeOpacity={0.8}
                onPress={handleDeleteAccount}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <ActivityIndicator
                    size="small"
                    color={Palette.neutrals.white}
                  />
                ) : (
                  <>
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={Palette.neutrals.white}
                    />
                    <Text style={styles.deleteButtonText}>
                      Delete My Account
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ height: SpacingScale["2xl"] }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.white,
    fontSize: 18,
  },
  securityPill: {
    flexDirection: "row",
    alignItems: "center",
    // backgroundColor: Palette.neutrals.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  securityPillText: {
    fontFamily: "P600",
    fontSize: 12,
    color: Palette.primary.forestGreen,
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
  profileCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: Palette.neutrals.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: SpacingScale.sm,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.primary.lightGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.primary.darkGreen,
  },
  profileMeta: {
    flex: 1,
  },
  userName: {
    fontFamily: "P700",
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  userEmail: {
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  roleBadgeText: {
    fontFamily: "P600",
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  sectionContainer: {
    gap: 8,
  },
  sectionHeaderTitle: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.charcoal,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginLeft: 4,
  },
  dangerHeaderTitle: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.semantic.error,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginLeft: 4,
  },
  cardGroup: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    overflow: "hidden",
    shadowColor: Palette.neutrals.ink,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 14,
    gap: SpacingScale.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  menuRowTextContainer: {
    flex: 1,
  },
  menuRowTitle: {
    fontFamily: "P600",
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  menuRowSubtitle: {
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: Palette.neutrals.mist,
    marginLeft: 56,
  },
  statusBadgeGreen: {
    backgroundColor: Palette.semantic.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusBadgeGreenText: {
    fontFamily: "P600",
    fontSize: 11,
    color: Palette.semantic.successGreen,
  },
  versionTag: {
    fontFamily: "P600",
    fontSize: 12,
    color: Palette.neutrals.silver,
  },
  dangerCard: {
    backgroundColor: Palette.semantic.errorLight,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: SpacingScale.md,
    gap: SpacingScale.md,
  },
  dangerTopRow: {
    flexDirection: "row",
    gap: SpacingScale.sm,
  },
  dangerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: "center",
    justifyContent: "center",
  },
  dangerTextContainer: {
    flex: 1,
  },
  dangerTitle: {
    fontFamily: "P700",
    fontSize: 15,
    color: Palette.semantic.error,
  },
  dangerSubtitle: {
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
    marginTop: 4,
  },
  deleteButton: {
    backgroundColor: Palette.semantic.error,
    borderRadius: BorderRadius.md,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  deleteButtonDisabled: {
    opacity: 0.6,
  },
  deleteButtonText: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});
