import { formatServiceProviderCategoryLabel } from "@/constants/serviceProviderTaxonomy";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import {
  selectAccountType,
  selectRefreshToken,
  selectUser,
} from "@/features/auth/authSelectors";
import { useLogoutMutation } from "@/services/authApi";
import { useGetServiceProviderProfileQuery } from "@/services/serviceProviderApi";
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
  const isServiceProvider = accountType === "Service Provider";

  const {
    data: spProfileRes,
    isLoading: isLoadingSpProfile,
    error: spProfileError,
  } = useGetServiceProviderProfileQuery(undefined, { skip: !isServiceProvider });
  const spProfile = spProfileRes?.data;

  const userName = user?.name || "User";
  const userEmail = user?.email || "No email provided";
  const userPhone = user?.phone || "No phone number";
  const userAvatar = user?.avatar || "";

  const rawTradeCategory = spProfile?.category || user?.tradeCategory;
  const tradeCategoryLabel = rawTradeCategory
    ? formatServiceProviderCategoryLabel(rawTradeCategory)
    : isLoadingSpProfile
    ? "Loading trade..."
    : spProfileError
    ? "Trade info unavailable"
    : "Trade setup incomplete";

  const renderPlanStatusText = () => {
    if (isLoadingSpProfile && !spProfile) {
      return <Text style={styles.trialBannerText}>Loading plan status...</Text>;
    }
    if (spProfileError && !spProfile) {
      return <Text style={styles.trialBannerText}>Subscription status unavailable</Text>;
    }
    if (spProfile?.is_subscribed) {
      return (
        <Text style={styles.trialBannerText}>
          Plan Status: <Text style={styles.trialHighlight}>Active Subscription</Text>
        </Text>
      );
    }
    if (typeof spProfile?.trial_days_remaining === "number") {
      if (spProfile.trial_days_remaining > 0) {
        return (
          <Text style={styles.trialBannerText}>
            Free Trial:{" "}
            <Text style={styles.trialHighlight}>
              {spProfile.trial_days_remaining}{" "}
              {spProfile.trial_days_remaining === 1 ? "Day" : "Days"} Remaining
            </Text>
          </Text>
        );
      }
      return (
        <Text style={styles.trialBannerText}>
          Free Trial: <Text style={styles.trialHighlight}>Expired</Text>
        </Text>
      );
    }
    if (spProfile?.has_claimed_trial === false) {
      return <Text style={styles.trialBannerText}>Free Trial Not Claimed</Text>;
    }
    return <Text style={styles.trialBannerText}>Trial status unavailable</Text>;
  };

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
      title: "Hire an Agent",
      message:
        "Connect with a verified agent to manage your properties. An agent coordinator will contact you shortly.",
      confirmLabel: "Submit Request",
      cancelLabel: "Cancel",
      onConfirm: () => {
        toast.success(
          "Agent request submitted! A coordinator will contact you within 24 hours.",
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
          : accountType === "Service Provider"
            ? "Service Provider Hub"
            : "Account Services";

  const roleItems: MenuItem[] = [];

  if (accountType === "Landlord") {
    roleItems.push(
      {
        id: "receivedReviews",
        title: "Reviews Received",
        icon: "star-outline",
        onPress: () => router.push("/(app)/profile/received-reviews" as any),
      },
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
        title: "My Portal",
        icon: "shield-checkmark-outline",
        onPress: () => router.push("/(app)/profile/porter"),
      },
      {
        id: "portal",
        title: "Generate Legal Document",
        icon: "document-text-outline",
        onPress: () => router.push("/(app)/profile/portal"),
      },
      {
        id: "ticketReview",
        title: "Ticket Review",
        icon: "ticket-outline",
        onPress: () => router.push({ pathname: "/(app)/profile/porter", params: { tab: "tickets" } } as any),
      },
      {
        id: "myJobs",
        title: "Job Leads & Quotes",
        icon: "briefcase-outline",
        onPress: () => router.push("/(app)/profile/jobs" as any),
      },
      {
        id: "hireAgent",
        title: "Hire an Agent",
        icon: "people-outline",
        onPress: handleHireAgentRequest,
      },
      {
        id: "tenantInvites",
        title: "Tenant Invitations",
        icon: "mail-unread-outline",
        onPress: () => router.push("/(app)/profile/tenant-invitations"),
      },
    );
  } else if (accountType === "Agent") {
    roleItems.push(
      {
        id: "receivedReviews",
        title: "Reviews Received",
        icon: "star-outline",
        onPress: () => router.push("/(app)/profile/received-reviews" as any),
      },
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
        id: "boostListing",
        title: "Boost a Listing",
        icon: "rocket-outline",
        onPress: () => router.push("/(app)/property/boost"),
      },
      {
        id: "porter",
        title: "My Portal",
        icon: "shield-checkmark-outline",
        onPress: () => router.push("/(app)/profile/porter"),
      },
      {
        id: "portal",
        title: "Generate Legal Document",
        icon: "document-text-outline",
        onPress: () => router.push("/(app)/profile/portal"),
      },
      {
        id: "ticketReview",
        title: "Ticket Review",
        icon: "ticket-outline",
        onPress: () => router.push({ pathname: "/(app)/profile/porter", params: { tab: "tickets" } } as any),
      },
      {
        id: "myJobs",
        title: "Job Leads & Quotes",
        icon: "hammer-outline",
        onPress: () => router.push("/(app)/profile/jobs" as any),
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
        title: "My Portal",
        icon: "shield-checkmark-outline",
        onPress: () => router.push("/(app)/profile/porter"),
      },
      {
        id: "tenantApplications",
        title: "My Applications",
        icon: "document-attach-outline",
        onPress: () => router.push("/(app)/profile/tenant-invitations"),
      },
      {
        id: "myInspections",
        title: "Booked Inspections",
        icon: "calendar-outline",
        onPress: () => router.push("/(app)/profile/calendar"),
      },
      {
        id: "myJobs",
        title: "My Jobs",
        icon: "construct-outline",
        onPress: () => router.push("/(app)/profile/jobs" as any),
      },
      {
        id: "portal",
        title: "Document Vault",
        icon: "document-text-outline",
        onPress: () => router.push({ pathname: "/(app)/profile/porter", params: { tab: "documents" } } as any),
      },
      {
        id: "hireAgent",
        title: "Hire an Agent",
        icon: "people-outline",
        onPress: () => router.push("/(app)/directory" as any),
      },
    );
  } else if (accountType === "Service Provider") {
    roleItems.push(
      {
        id: "receivedReviews",
        title: "Reviews Received",
        icon: "star-outline",
        onPress: () => router.push("/(app)/profile/received-reviews" as any),
      },
      {
        id: "availableHire",
        title: "Available for Hire",
        icon: "briefcase-outline",
        onPress: () =>
          toast.success(`Status set to Available for Hire in ${tradeCategoryLabel}`),
      },
      {
        id: "myProposals",
        title: "My Proposals",
        icon: "document-text-outline",
        onPress: () => router.push("/(app)/profile/jobs" as any),
      },
      {
        id: "portal",
        title: "Document Vault",
        icon: "document-text-outline",
        onPress: () => router.push({ pathname: "/(app)/profile/porter", params: { tab: "documents" } } as any),
      },
    );
  } else {
    roleItems.push(
      {
        id: "documentVault",
        title: "Document Vault",
        icon: "folder-open-outline",
        onPress: () => router.push("/(app)/profile/legal-doc/vault" as any),
      },
      {
        id: "verification",
        title: "Account Verification",
        icon: "checkmark-done-circle-outline",
        onPress: () => router.push("/(app)/verification" as any),
      },
    );
  }

  const accountSectionItems: MenuItem[] = [
    {
      id: "profile",
      title: "My Profile",
      icon: "person-outline",
      onPress: () => router.push("/(app)/profile"),
    },
    {
      id: "switch",
      title: "Switch Account",
      icon: "swap-horizontal-outline",
      onPress: () => router.push("/(app)/profile/switch-type"),
    },
    {
      id: "referrals",
      title: "Refer & Earn",
      icon: "gift-outline",
      onPress: () => router.push("/(app)/profile/referrals"),
    },
    {
      id: "wallet",
      title: "My Wallet",
      icon: "wallet-outline",
      onPress: () => router.push("/(app)/wallet"),
    },
  ];

  if (accountType === "Tenant") {
    accountSectionItems.push({
      id: "matchAlerts",
      title: "Match Alerts",
      icon: "notifications-outline",
      onPress: () => router.push("/(app)/tenant/match-alerts"),
    });
  } else if (accountType === "Service Provider") {
    accountSectionItems.push({
      id: "jobAlerts",
      title: "Job Alerts",
      icon: "notifications-outline",
      onPress: () =>
        modal.info({
          title: "Custom Job Alerts",
          message:
            "Set your target trade, state, LGA, and minimum budget from the Job Feed on your homepage to receive instant push alerts when matching leads are posted.",
          confirmLabel: "Open Job Feed",
          onConfirm: () => router.push("/(app)/(tabs)" as any),
        }),
    });
  }

  const menuSections: MenuSection[] = [
    {
      id: "account",
      title: "Account & Identity",
      items: accountSectionItems,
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
          title: "Directory",
          icon: "people-outline",
          onPress: () => router.push("/(app)/directory" as any),
        },
        {
          id: "premium",
          title: "Premium",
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
          title: "Settings",
          icon: "settings-outline",
          onPress: () => router.push("/(app)/profile/settings"),
        },
        {
          id: "report",
          title: "Report an Issue",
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
          onPress={() =>
            router.push({
              pathname: '/(app)/message/details',
              params: {
                id: 'cnv_support',
                userName: 'Renta Customer Support',
              },
            })
          }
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

            {isServiceProvider && (
              <View style={styles.tradeBadge}>
                <Ionicons name="construct" size={12} color="#D97706" />
                <Text style={styles.tradeBadgeText}>{tradeCategoryLabel}</Text>
              </View>
            )}
          </View>

          {/* Service Provider Genuine Trial / Subscription Status */}
          {isServiceProvider && (
            <View style={styles.trialBanner}>
              <Ionicons
                name="time-outline"
                size={14}
                color={Palette.primary.darkGreen}
              />
              {renderPlanStatusText()}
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
    backgroundColor: Palette.primary.lightGreen,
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
    borderColor: '#D1FAE5',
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
    ...Typography.h4,
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.primary.darkGreen,
    marginBottom: 2,
    textTransform: "capitalize"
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
