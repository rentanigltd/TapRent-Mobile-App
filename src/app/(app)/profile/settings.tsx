import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { logout } from "@/features/auth/authSlice";
import { useDeleteUserAccountMutation } from "@/services/userApi";
import { clearAuthSession } from "@/utils/authStorage";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

export default function SettingsScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();

  const [deleteAccount, { isLoading: isDeleting }] =
    useDeleteUserAccountMutation();

  const handleChangePassword = () => {
    toast.info("Password reset instructions sent to your email.");
  };

  const handleDeleteAccount = () => {
    modal.error({
      title: "Delete Account",
      message:
        "Are you sure you want to permanently delete your Renta account? All your profile information, listings, and messages will be removed permanently.",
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

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Dark Green Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Security Settings Section */}
        <View style={styles.sectionGroup}>
          <Text style={styles.sectionHeading}>Security Settings</Text>
          <TouchableOpacity
            style={styles.settingItem}
            activeOpacity={0.7}
            onPress={handleChangePassword}
          >
            <Text style={styles.itemText}>Change your password</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* Account Settings Section */}
        <View style={styles.sectionGroup}>
          <Text style={styles.sectionHeading}>Account Settings</Text>
          <TouchableOpacity
            style={[styles.settingItem, isDeleting && { opacity: 0.6 }]}
            activeOpacity={0.7}
            onPress={handleDeleteAccount}
            disabled={isDeleting}
          >
            <View style={styles.deleteRow}>
              <Text style={[styles.itemText, styles.dangerText]}>
                {isDeleting ? "Deleting Account..." : "Delete Account"}
              </Text>
              {isDeleting && <ActivityIndicator size="small" color="#EF4444" />}
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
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
  scrollContent: {
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.xl,
    gap: SpacingScale.lg,
  },
  sectionGroup: {
    gap: 4,
  },
  sectionHeading: {
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  settingItem: {
    paddingVertical: 10,
  },
  deleteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  itemText: {
    fontFamily: "P400",
    fontSize: 14,
    color: Palette.neutrals.ash,
  },
  dangerText: {
    color: "#EF4444",
    fontFamily: "P600",
  },
  divider: {
    height: 1,
    backgroundColor: Palette.neutrals.border,
  },
});
