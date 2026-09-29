import { Palette, SpacingScale, Typography } from "@/constants/theme";
import {
    selectAccountType,
    selectRefreshToken,
    selectUser,
} from "@/features/auth/authSelectors";
import { useLogoutMutation } from "@/services/authApi";
import { clearAppSessionAndCache } from "@/utils/authStorage";
import { UserAvatar } from "@/utils/avatar";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

interface MenuItem {
  id: string;
  title: string;
  icon: any;
  isDanger?: boolean;
  onPress: () => void;
}

interface MenuSection {
  id: string;
  title: string;
  items: MenuItem[];
}

const More = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const [logoutApi] = useLogoutMutation();

  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const refreshToken = useSelector(selectRefreshToken);

  const userName = user?.name || "User";
  const userEmail = user?.email || "No email provided";
  const userPhone = user?.phone || "No phone number";
  const userAvatar = user?.avatar || "";
  const tradeCategory = user?.tradeCategory || "Plumbing & Repairs";
  const trialDaysLeft = user?.trialDaysLeft ?? 30;

  const handleLogout = () => {
    modal.info({
      title: "Logout",
      message: "Are you sure you want to log out of your account?",
      confirmLabel: "Logout",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          await logoutApi({
            refresh_token: refreshToken || undefined,
          }).unwrap();
        } catch (error) {
          console.warn("Logout API error:", error);
        } finally {
          await clearAppSessionAndCache(dispatch);
          toast.info("Logged out successfully");
          router.replace("/(auth)/welcome");
        }
      },
    });
  };

  const handleHireAgentRequest = () => {
    modal.info({
      title: "Hire an Agent Delegation",
      message:
        "Hand off property management to a RENTA-assigned agent. An agent coordinator will contact you to review your property portfolio.",
      confirmLabel: "Submit Request",
      cancelLabel: "Cancel",
      onConfirm: () => {
        toast.success(
          "Agent delegation request submitted! A coordinator will call you within 24 hours.",
        );
      },
    });
  };

  // Role-Aware Sectioned Menu Items Construction
  const roleSectionTitle =
    accountType === "Landlord"
      ? "Landlord Management"
      : accountType === "Agent"
        ? "Agent Workspace"
        : accountType === "Tenant"
          ? "Tenant Services"
          : "Service Provider Hub";

  const roleItems: MenuItem[] = [];

  // if (accountType === 'Landlord') {
  //     roleItems.push(
  //         {
  //             id: 'listings',
  //             title: 'My Listing (Direct - No Agency Fee)',
  //             icon: 'business-outline',
  //             onPress: () => router.push('/(app)/property/listings'),
  //         },
  //         {
  //             id: 'boostListing',
  //             title: 'Boost Listing (Marketplace Visibility)',
  //             icon: 'rocket-outline',
  //             onPress: () => router.push('/(app)/property/boost'),
  //         },
  //         {
  //             id: 'porter',
  //             title: 'My Porter (Property Management)',
  //             icon: 'shield-checkmark-outline',
  //             onPress: () => router.push('/(app)/profile/porter'),
  //         },
  //         {
  //             id: 'portal',
  //             title: 'Document Vault (Legal Agreements & Receipts)',
  //             icon: 'document-text-outline',
  //             onPress: () => router.push('/(app)/profile/portal'),
  //         },
  //         {
  //             id: 'serviceRequests',
  //             title: 'Submit Service Request',
  //             icon: 'construct-outline',
  //             onPress: () => router.push('/(app)/profile/service-request'),
  //         },
  //         {
  //             id: 'myJobs',
  //             title: 'My Job Leads & Bids (Job Plug)',
  //             icon: 'briefcase-outline',
  //             onPress: () => router.push('/(app)/profile/jobs' as any),
  //         },
  //         {
  //             id: 'hireAgent',
  //             title: 'Hire an Agent (Delegate Management)',
  //             icon: 'people-outline',
  //             onPress: handleHireAgentRequest,
  //         }
  //     );
  // } else if (accountType === 'Agent') {
  //     roleItems.push(
  //         {
  //             id: 'getHired',
  //             title: 'Get Hired (Submit Availability)',
  //             icon: 'briefcase-outline',
  //             onPress: () => toast.success('Agent availability updated! You are visible for landlord hiring requests.'),
  //         },
  //         {
  //             id: 'listings',
  //             title: 'My Listing (Analytics & Re-validation)',
  //             icon: 'business-outline',
  //             onPress: () => router.push('/(app)/property/listings'),
  //         },
  //         {
  //             id: 'myJobs',
  //             title: 'Job Leads & Quotes (Job Plug)',
  //             icon: 'hammer-outline',
  //             onPress: () => router.push('/(app)/profile/jobs' as any),
  //         },
  //         {
  //             id: 'boostListing',
  //             title: 'Boost Listing (Marketplace Visibility)',
  //             icon: 'rocket-outline',
  //             onPress: () => router.push('/(app)/property/boost'),
  //         },
  //         {
  //             id: 'porter',
  //             title: 'My Porter (Management Tool)',
  //             icon: 'shield-checkmark-outline',
  //             onPress: () => router.push('/(app)/profile/porter'),
  //         },
  //         {
  //             id: 'portal',
  //             title: 'Document Vault (Legal Templates)',
  //             icon: 'document-text-outline',
  //             onPress: () => router.push('/(app)/profile/portal'),
  //         },
  //         {
  //             id: 'tenantInvites',
  //             title: 'Tenant Invitations & Applications',
  //             icon: 'mail-unread-outline',
  //             onPress: () => router.push('/(app)/profile/tenant-invitations'),
  //         }
  //     );
  // } else if (accountType === 'Tenant') {
  //     roleItems.push(
  //         {
  //             id: 'porter',
  //             title: 'My Porter (Tenancy Hub)',
  //             icon: 'shield-checkmark-outline',
  //             onPress: () => router.push('/(app)/profile/porter'),
  //         },
  //         {
  //             id: 'myJobs',
  //             title: 'My Service Requests & Jobs (Job Plug)',
  //             icon: 'construct-outline',
  //             onPress: () => router.push('/(app)/profile/jobs' as any),
  //         },
  //         {
  //             id: 'portal',
  //             title: 'Document Vault (Lease Agreements)',
  //             icon: 'document-text-outline',
  //             onPress: () => router.push('/(app)/profile/portal'),
  //         },
  //         {
  //             id: 'hireAgent',
  //             title: 'Hire an Agent',
  //             icon: 'people-outline',
  //             onPress: () => router.push('/(app)/directory' as any),
  //         },
  //         {
  //             id: 'serviceRequests',
  //             title: 'Submit Service Request',
  //             icon: 'build-outline',
  //             onPress: () => router.push('/(app)/profile/service-request'),
  //         }
  //     );
  // } else if (accountType === 'Service Provider') {
  //     roleItems.push(
  //         {
  //             id: 'availableHire',
  //             title: 'Available to Hire (Trade Isolated)',
  //             icon: 'briefcase-outline',
  //             onPress: () => toast.success(`Status set to Available for Hire in ${tradeCategory}`),
  //         },
  //         {
  //             id: 'myProposals',
  //             title: 'My Submitted Proposals (Job Plug)',
  //             icon: 'document-text-outline',
  //             onPress: () => router.push('/(app)/profile/jobs' as any),
  //         }
  //     );
  // }

  if (accountType === "Landlord") {
    roleItems.push(
      {
        id: "listings",
        title: "My Listings",
        icon: "business-outline",
        onPress: () => router.push("/(app)/property/listings"),
      },
      {
        id: "boostListing",
        title: "Boost a Listing",
        icon: "rocket-outline",
        onPress: () => router.push("/(app)/property/boost"),
      },
      {
        id: "porter",
        title: "My Porter",
        icon: "shield-checkmark-outline",
        onPress: () => router.push("/(app)/profile/porter"),
      },
      {
        id: "portal",
        title: "My Documents",
        icon: "document-text-outline",
        onPress: () => router.push("/(app)/profile/portal"),
      },
      {
        id: "serviceRequests",
        title: "Service Requests",
        icon: "construct-outline",
        onPress: () => router.push("/(app)/profile/service-request"),
      },
      {
        id: "myJobs",
        title: "Job Leads & Bids",
        icon: "briefcase-outline",
        onPress: () => router.push("/(app)/profile/jobs" as any),
      },
      {
        id: "hireAgent",
        title: "Hire an Agent",
        icon: "people-outline",
        onPress: handleHireAgentRequest,
      },
    );
  } else if (accountType === "Agent") {
    roleItems.push(
      {
        id: "getHired",
        title: "Get Hired",
        icon: "briefcase-outline",
        onPress: () =>
          modal.success({
            title: "Success",
            message:
              "Agent availability updated! You are visible for landlord hiring requests.",
          }),
      },
      {
        id: "listings",
        title: "My Listings",
        icon: "business-outline",
        onPress: () => router.push("/(app)/property/listings"),
      },
      {
        id: "myJobs",
        title: "Job Leads & Quotes",
        icon: "hammer-outline",
        onPress: () => router.push("/(app)/profile/jobs" as any),
      },
      {
        id: "boostListing",
        title: "Boost a Listing",
        icon: "rocket-outline",
        onPress: () => router.push("/(app)/property/boost"),
      },
      {
        id: "porter",
        title: "My Porter",
        icon: "shield-checkmark-outline",
        onPress: () => router.push("/(app)/profile/porter"),
      },
      {
        id: "portal",
        title: "My Documents",
        icon: "document-text-outline",
        onPress: () => router.push("/(app)/profile/portal"),
      },
      {
        id: "tenantInvites",
        title: "Tenant Invitations",
        icon: "mail-unread-outline",
        onPress: () => router.push("/(app)/profile/tenant-invitations"),
      },
    );
  } else if (accountType === "Tenant") {
    roleItems.push(
      {
        id: "porter",
        title: "My Porter",
        icon: "shield-checkmark-outline",
        onPress: () => router.push("/(app)/profile/porter"),
      },
      {
        id: "myJobs",
        title: "My Jobs & Requests",
        icon: "construct-outline",
        onPress: () => router.push("/(app)/profile/jobs" as any),
      },
      {
        id: "portal",
        title: "My Documents",
        icon: "document-text-outline",
        onPress: () => router.push("/(app)/profile/portal"),
      },
      {
        id: "hireAgent",
        title: "Hire an Agent",
        icon: "people-outline",
        onPress: () => router.push("/(app)/directory" as any),
      },
      {
        id: "serviceRequests",
        title: "Service Requests",
        icon: "build-outline",
        onPress: () => router.push("/(app)/profile/service-request"),
      },
    );
  } else if (accountType === "Service Provider") {
    roleItems.push(
      {
        id: "availableHire",
        title: "Available for Hire",
        icon: "briefcase-outline",
        onPress: () =>
          toast.success(`Status set to Available for Hire in ${tradeCategory}`),
      },
      {
        id: "myProposals",
        title: "My Proposals",
        icon: "document-text-outline",
        onPress: () => router.push("/(app)/profile/jobs" as any),
      },
    );
  }

  const menuSections: MenuSection[] = [
    {
      id: "account",
      title: "Account & Identity",
      items: [
        {
          id: "profile",
          title: "My Profile",
          icon: "person-outline",
          onPress: () => router.push("/(app)/profile"),
        },
        {
          id: "switch",
          title: "Switch Account Role",
          icon: "swap-horizontal-outline",
          onPress: () => router.push("/(app)/profile/switch-type"),
        },
        {
          id: "referrals",
          title: "Refer & Earn Rewards",
          icon: "gift-outline",
          onPress: () => router.push("/(app)/profile/referrals"),
        },
        {
          id: "matchAlerts",
          title: "Saved Match Alerts",
          icon: "notifications-outline",
          onPress: () => router.push("/(app)/tenant/match-alerts"),
        },
      ],
    },
    {
      id: "roleSpecific",
      title: roleSectionTitle,
      items: roleItems,
    },
    {
      id: "activities",
      title: "Activities & Services",
      items: [
        {
          id: "calendar",
          title:
            accountType === "Service Provider" ? "My Schedule" : "My Calendar",
          icon: "calendar-outline",
          onPress: () => router.push("/(app)/profile/calendar"),
        },
        {
          id: "directory",
          title: "Landlord & Agent Directory",
          icon: "people-outline",
          onPress: () => router.push("/(app)/directory" as any),
        },
        {
          id: "premium",
          title: "Premium Features",
          icon: "diamond-outline",
          onPress: () => router.push("/(app)/profile/premium"),
        },
      ],
    },
    {
      id: "actions",
      title: "Settings & Support",
      items: [
        {
          id: "settings",
          title: "My Settings",
          icon: "settings-outline",
          onPress: () => router.push("/(app)/profile/settings"),
        },
        {
          id: "report",
          title: "Report a Situation",
          icon: "warning-outline",
          isDanger: true,
          onPress: () => router.push("/(app)/profile/report"),
        },
        {
          id: "logout",
          title: "Logout",
          icon: "log-out-outline",
          isDanger: true,
          onPress: handleLogout,
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Dark Green Top Header */}
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Menu</Text>
        <TouchableOpacity
          style={styles.supportBtn}
          activeOpacity={0.7}
          onPress={() => toast.info("Contact Support")}
        >
          <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Card */}
        <TouchableOpacity
          style={styles.profileCard}
          activeOpacity={0.85}
          onPress={() => router.push("/(app)/profile")}
        >
          <View style={styles.avatarHeaderRow}>
            <UserAvatar name={userName} avatarUrl={userAvatar} size={54} />
            <TouchableOpacity
              style={styles.walletIconBtn}
              activeOpacity={0.8}
              onPress={(e) => {
                e.stopPropagation();
                router.push("/(app)/wallet");
              }}
            >
              <Ionicons
                name="wallet-outline"
                size={20}
                color={Palette.primary.darkGreen}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.userName}>{userName}</Text>
          <Text style={styles.userSubtitle}>
            {userEmail} | {userPhone}
          </Text>

          <View style={styles.badgesRow}>
            <View style={styles.roleBadge}>
              <Ionicons
                name="shield-checkmark"
                size={12}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.roleBadgeText}>{accountType}</Text>
            </View>

            {accountType === "Service Provider" && (
              <View style={styles.tradeBadge}>
                <Ionicons name="construct" size={12} color="#D97706" />
                <Text style={styles.tradeBadgeText}>{tradeCategory}</Text>
              </View>
            )}
          </View>

          {/* Service Provider 30-Day Free Trial Tracker */}
          {accountType === "Service Provider" && (
            <View style={styles.trialBanner}>
              <Ionicons
                name="time-outline"
                size={14}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.trialBannerText}>
                30-Day Free Trial:{" "}
                <Text style={styles.trialHighlight}>
                  {trialDaysLeft} Days Remaining
                </Text>
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Sectioned Menu Options List */}
        {menuSections.map((section) => {
          if (section.items.length === 0) return null;
          return (
            <View key={section.id} style={styles.sectionGroup}>
              <Text style={styles.sectionHeading}>
                {section.title.toUpperCase()}
              </Text>
              <View style={styles.menuList}>
                {section.items.map((item, idx) => {
                  const isLast = idx === section.items.length - 1;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.menuItemRow,
                        isLast && styles.menuItemRowLast,
                      ]}
                      activeOpacity={0.75}
                      onPress={item.onPress}
                    >
                      <View
                        style={[
                          styles.menuIconCircle,
                          item.isDanger && styles.menuIconCircleDanger,
                        ]}
                      >
                        <Ionicons
                          name={item.icon}
                          size={18}
                          color={
                            item.isDanger
                              ? "#EF4444"
                              : Palette.primary.darkGreen
                          }
                        />
                      </View>

                      <Text
                        style={[
                          styles.menuItemText,
                          item.isDanger && styles.menuItemTextDanger,
                        ]}
                      >
                        {item.title}
                      </Text>

                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#D1D5DB"
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

export default More;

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
    paddingHorizontal: SpacingScale.lg,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.neutrals.white,
  },
  supportBtn: {
    padding: 4,
  },
  scrollContent: {
    backgroundColor: "#F7F9F7",
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.lg,
  },
  profileCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    paddingVertical: SpacingScale.lg,
    paddingHorizontal: SpacingScale.md,
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 6,
  },
  avatarHeaderRow: {
    width: "100%",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: Palette.primary.darkGreen,
  },
  walletIconBtn: {
    position: "absolute",
    right: 4,
    top: 4,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  userName: {
    ...Typography.h3,
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.primary.darkGreen,
    marginBottom: 2,
  },
  userSubtitle: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    marginBottom: 6,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  roleBadgeText: {
    ...Typography.caption,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  tradeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FCD34D",
  },
  tradeBadgeText: {
    ...Typography.caption,
    fontFamily: "P700",
    color: "#D97706",
  },
  trialBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 6,
  },
  trialBannerText: {
    ...Typography.caption,
    fontFamily: "P500",
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
  trialHighlight: {
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  sectionGroup: {
    gap: 6,
  },
  sectionHeading: {
    fontFamily: "P700",
    fontSize: 12,
    color: Palette.primary.darkGreen,
    letterSpacing: 0.5,
    marginLeft: 4,
    marginBottom: 2,
  },
  menuList: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    paddingVertical: SpacingScale.xs,
    paddingHorizontal: SpacingScale.md,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  menuItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: SpacingScale.md,
  },
  menuItemRowLast: {
    borderBottomWidth: 0,
  },
  menuIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  menuIconCircleDanger: {
    backgroundColor: "#FEE2E2",
  },
  menuItemText: {
    ...Typography.bodyM,
    fontFamily: "P600",
    fontSize: 14,
    color: Palette.neutrals.ink,
    flex: 1,
  },
  menuItemTextDanger: {
    color: "#EF4444",
    fontFamily: "P700",
  },
});
