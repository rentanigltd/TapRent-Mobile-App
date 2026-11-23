import type { MenuItem } from '@/components/more/MoreMenuItemRow';
import type { MenuSection } from '@/components/more/MoreMenuSection';
import type { QuickActionItem } from '@/components/more/MoreQuickActions';
import { formatServiceProviderCategoryLabel } from '@/constants/serviceProviderTaxonomy';
import { Palette, Typography } from '@/constants/theme';
import {
  selectAccountType,
  selectRefreshToken,
  selectUser,
} from '@/features/auth/authSelectors';
import { useLogoutMutation } from '@/services/authApi';
import { useGetServiceProviderProfileQuery } from '@/services/serviceProviderApi';
import { clearAppSessionAndCache } from '@/utils/authStorage';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export const useMoreMenu = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const [logoutApi] = useLogoutMutation();

  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const refreshToken = useSelector(selectRefreshToken);
  const isServiceProvider = accountType === 'Service Provider';

  const {
    data: spProfileRes,
    isLoading: isLoadingSpProfile,
    error: spProfileError,
  } = useGetServiceProviderProfileQuery(undefined, { skip: !isServiceProvider });
  const spProfile = spProfileRes?.data;

  const userName = user?.name || 'User';
  const userEmail = user?.email || 'No email provided';
  const userPhone = user?.phone || 'No phone number';
  const userAvatar = user?.avatar || '';

  const rawTradeCategory = spProfile?.category || user?.tradeCategory;
  const tradeCategoryLabel = rawTradeCategory
    ? formatServiceProviderCategoryLabel(rawTradeCategory)
    : isLoadingSpProfile
      ? "Loading trade..."
      : spProfileError
        ? "Trade info unavailable"
        : "Trade setup incomplete";

  const renderPlanStatusText = useCallback(() => {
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
    if (typeof spProfile?.trial_days_remaining === 'number') {
      if (spProfile.trial_days_remaining > 0) {
        return (
          <Text style={styles.trialBannerText}>
            Free Trial:{' '}
            <Text style={styles.trialHighlight}>
              {spProfile.trial_days_remaining}{' '}
              {spProfile.trial_days_remaining === 1 ? 'Day' : 'Days'} Remaining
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
  }, [isLoadingSpProfile, spProfile, spProfileError]);

  const handleLogout = useCallback(() => {
    modal.info({
      title: 'Logout',
      message: 'Are you sure you want to log out of your account?',
      confirmLabel: 'Logout',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          await logoutApi({
            refresh_token: refreshToken || undefined,
          }).unwrap();
        } catch (error) {
          console.warn('Logout API error:', error);
        } finally {
          await clearAppSessionAndCache(dispatch);
          toast.info('Logged out successfully');
          router.replace('/(auth)/welcome');
        }
      },
    });
  }, [dispatch, logoutApi, modal, refreshToken, router, toast]);

  const handleHireAgentRequest = useCallback(() => {
    modal.info({
      title: 'Hire an Agent',
      message:
        'Connect with a verified agent to manage your properties. An agent coordinator will contact you shortly.',
      confirmLabel: 'Submit Request',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        toast.success(
          'Agent request submitted! A coordinator will contact you within 24 hours.',
        );
      },
    });
  }, [modal, toast]);

  const handleSupportPress = useCallback(() => {
    router.push({
      pathname: '/(app)/message/details',
      params: {
        id: 'cnv_support',
        userName: 'TAPRENT Customer Support',
      },
    });
  }, [router]);

  const handleProfilePress = useCallback(() => {
    router.push('/(app)/profile');
  }, [router]);

  const handleWalletPress = useCallback(() => {
    router.push('/(app)/wallet');
  }, [router]);

  const quickActions = useMemo<QuickActionItem[]>(() => {
    if (accountType === 'Landlord' || accountType === 'Agent') {
      return [
        {
          id: 'qa-listings',
          label: 'Listings',
          icon: 'business-outline',
          onPress: () => router.push('/(app)/property/listings'),
        },
        {
          id: 'qa-calendar',
          label: 'Calendar',
          icon: 'calendar-outline',
          onPress: () => router.push('/(app)/profile/calendar'),
        },
        {
          id: 'qa-portal',
          label: 'My Portal',
          icon: 'shield-checkmark-outline',
          onPress: () => router.push('/(app)/profile/porter'),
        },
        {
          id: 'qa-wallet',
          label: 'Wallet',
          icon: 'wallet-outline',
          onPress: handleWalletPress,
        },
      ];
    }

    if (accountType === 'Service Provider') {
      return [
        {
          id: 'qa-jobs',
          label: 'My Jobs',
          icon: 'briefcase-outline',
          onPress: () => router.push('/(app)/profile/jobs' as any),
        },
        {
          id: 'qa-schedule',
          label: 'Schedule',
          icon: 'calendar-outline',
          onPress: () => router.push('/(app)/profile/calendar'),
        },
        {
          id: 'qa-wallet',
          label: 'Wallet',
          icon: 'wallet-outline',
          onPress: handleWalletPress,
        },
        {
          id: 'qa-profile',
          label: 'Profile',
          icon: 'person-outline',
          onPress: handleProfilePress,
        },
      ];
    }

    if (accountType === 'Tenant') {
      return [
        {
          id: 'qa-portal',
          label: 'My Portal',
          icon: 'grid-outline',
          onPress: () => router.push('/(app)/profile/porter'),
        },
        {
          id: 'qa-inspections',
          label: 'Calendar',
          icon: 'calendar-outline',
          onPress: () => router.push('/(app)/profile/calendar'),
        },
        {
          id: 'qa-wallet',
          label: 'Wallet',
          icon: 'wallet-outline',
          onPress: handleWalletPress,
        },
        {
          id: 'qa-vault',
          label: 'Documents',
          icon: 'folder-open-outline',
          onPress: () => router.push('/(app)/profile/legal-doc/vault' as any),
        },
      ];
    }

    return [
      {
        id: 'qa-profile',
        label: 'Profile',
        icon: 'person-outline',
        onPress: handleProfilePress,
      },
      {
        id: 'qa-wallet',
        label: 'Wallet',
        icon: 'wallet-outline',
        onPress: handleWalletPress,
      },
      {
        id: 'qa-calendar',
        label: 'Calendar',
        icon: 'calendar-outline',
        onPress: () => router.push('/(app)/profile/calendar'),
      },
      {
        id: 'qa-vault',
        label: 'Documents',
        icon: 'folder-open-outline',
        onPress: () => router.push('/(app)/profile/legal-doc/vault' as any),
      },
    ];
  }, [accountType, handleProfilePress, handleWalletPress, router]);

  // Role-Aware Sectioned Menu Items Construction
  const roleSectionTitle = useMemo(() => {
    return accountType === 'Landlord'
      ? 'Landlord Management'
      : accountType === 'Agent'
        ? 'Agent Workspace'
        : accountType === 'Tenant'
          ? 'Tenant Services'
          : accountType === 'Service Provider'
            ? 'Service Provider Hub'
            : 'Account Services';
  }, [accountType]);

  const roleItems = useMemo<MenuItem[]>(() => {
    const items: MenuItem[] = [];

    if (accountType === "Landlord") {
      items.push(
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
      items.push(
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
        {
          id: "documentVault",
          title: "Document Vault",
          icon: "folder-open-outline",
          onPress: () => router.push("/(app)/profile/legal-doc/vault" as any),
        },
      );
    } else if (accountType === "Tenant") {
      items.push(
        {
          id: "porter",
          title: "My Portal",
          icon: "grid-outline",
          onPress: () => router.push("/(app)/profile/porter"),
        },
        {
          id: "documentVault",
          title: "Document Vault",
          icon: "folder-open-outline",
          onPress: () => router.push("/(app)/profile/legal-doc/vault" as any),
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
          id: "hireAgent",
          title: "Hire an Agent",
          icon: "people-outline",
          onPress: () => router.push("/(app)/directory" as any),
        },
      );
    } else if (accountType === "Service Provider") {
      items.push(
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
          title: "My Portal",
          icon: "grid-outline",
          onPress: () => router.push("/(app)/profile/porter" as any),
        },
        {
          id: "documentVault",
          title: "Document Vault",
          icon: "folder-open-outline",
          onPress: () => router.push("/(app)/profile/legal-doc/vault" as any),
        },
      );
    } else {
      items.push(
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

    return items;
  }, [accountType, handleHireAgentRequest, modal, router, toast, tradeCategoryLabel]);

  const menuSections = useMemo<MenuSection[]>(() => {
    const accountSectionItems: MenuItem[] = [
      {
        id: 'profile',
        title: 'My Profile',
        icon: 'person-outline',
        onPress: () => router.push('/(app)/profile'),
      },
      {
        id: 'switch',
        title: 'Switch Account',
        icon: 'swap-horizontal-outline',
        onPress: () => router.push('/(app)/profile/switch-type'),
      },
      {
        id: 'referrals',
        title: 'Refer & Earn',
        icon: 'gift-outline',
        onPress: () => router.push('/(app)/profile/referrals'),
      },
      {
        id: 'wallet',
        title: 'My Wallet',
        icon: 'wallet-outline',
        onPress: () => router.push('/(app)/wallet'),
      },
    ];

    if (accountType === 'Tenant') {
      accountSectionItems.push({
        id: 'matchAlerts',
        title: 'Match Alerts',
        icon: 'notifications-outline',
        onPress: () => router.push('/(app)/tenant/match-alerts'),
      });
    } else if (accountType === 'Service Provider') {
      accountSectionItems.push({
        id: 'jobAlerts',
        title: 'Job Alerts',
        icon: 'notifications-outline',
        onPress: () =>
          modal.info({
            title: 'Custom Job Alerts',
            message:
              'Set your target trade, state, LGA, and minimum budget from the Job Feed on your homepage to receive instant push alerts when matching leads are posted.',
            confirmLabel: 'Open Job Feed',
            onConfirm: () => router.push('/(app)/(tabs)' as any),
          }),
      });
    }

    return [
      {
        id: 'roleSpecific',
        title: roleSectionTitle,
        items: roleItems,
      },
      {
        id: 'account',
        title: 'Account & Identity',
        items: accountSectionItems,
      },
      {
        id: 'activities',
        title: 'Activities & Services',
        items: [
          {
            id: 'calendar',
            title:
              accountType === 'Service Provider' ? 'My Schedule' : 'My Calendar',
            icon: 'calendar-outline',
            onPress: () => router.push('/(app)/profile/calendar'),
          },
          {
            id: 'directory',
            title: 'Directory',
            icon: 'people-outline',
            onPress: () => router.push('/(app)/directory' as any),
          },
          {
            id: 'premium',
            title: 'Premium',
            icon: 'diamond-outline',
            onPress: () => router.push('/(app)/profile/premium'),
          },
        ],
      },
      {
        id: 'actions',
        title: 'Settings & Support',
        items: [
          {
            id: 'settings',
            title: 'Settings',
            icon: 'settings-outline',
            onPress: () => router.push('/(app)/profile/settings'),
          },
          {
            id: 'report',
            title: 'Report an Issue',
            icon: 'warning-outline',
            isDanger: true,
            onPress: () => router.push('/(app)/profile/report'),
          },
          {
            id: 'logout',
            title: 'Logout',
            icon: 'log-out-outline',
            isDanger: true,
            onPress: handleLogout,
          },
        ],
      },
    ];
  }, [accountType, handleLogout, modal, roleItems, roleSectionTitle, router]);

  return {
    user,
    userName,
    userEmail,
    userPhone,
    userAvatar,
    accountType,
    isServiceProvider,
    spProfile,
    tradeCategoryLabel,
    renderPlanStatusText,
    handleLogout,
    handleHireAgentRequest,
    handleSupportPress,
    handleProfilePress,
    handleWalletPress,
    quickActions,
    menuSections,
  };
};

const styles = StyleSheet.create({
  trialBannerText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.primary.forestGreen,
    fontSize: 12,
    flexShrink: 1,
    textAlign: 'left',
  },
  trialHighlight: {
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
});
