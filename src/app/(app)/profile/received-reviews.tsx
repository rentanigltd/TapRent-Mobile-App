/**
 * REV-03 — Received Reviews Hub
 *
 * Displays reviews received by the authenticated Landlord, Agent or Service Provider.
 * Target ID is resolved from the authenticated role profile (never fabricated).
 * Reuses ReviewList (mode="received") which enables canRespond on every ReviewItem.
 *
 * Access:  Landlord | Agent | Service Provider only.
 * Hidden:  Tenant, unauthenticated users.
 */

import { ReviewList } from '@/components/review/ReviewList';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  selectAccountType,
  selectIsAuthenticated,
  selectUser,
} from '@/features/auth/authSelectors';
import {
  useGetAgentProfileQuery,
} from '@/services/agentApi';
import {
  useGetLandlordProfileQuery,
} from '@/services/landlordApi';
import {
  useGetServiceProviderProfileQuery,
} from '@/services/serviceProviderApi';
import { ReviewTargetType } from '@/types/review';
import { resolveUserRoleInfo } from '@/utils/roles';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

/**
 * Map active backend role → review target type.
 * Returns null for Tenant and unrecognised roles (they have no received-review hub).
 */
function resolveReviewTarget(accountType: string): ReviewTargetType | null {
  switch (accountType) {
    case 'Landlord':
      return 'landlord';
    case 'Agent':
      return 'agent';
    case 'Service Provider':
      return 'service_provider';
    default:
      return null;
  }
}

export default function ReceivedReviewsScreen() {
  const router = useRouter();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const roleInfo = resolveUserRoleInfo({
    activeRole: user?.activeRole,
    accountType: user?.accountType || accountType,
  });

  const isLandlord = roleInfo.isLandlord;
  const isAgent = roleInfo.isAgent;
  const isServiceProvider = roleInfo.isServiceProvider;
  const isEligibleRole = isLandlord || isAgent || isServiceProvider;

  // Fetch authenticated role profiles — skip when role doesn't match.
  const {
    data: landlordRes,
    isLoading: isLoadingLandlord,
    refetch: refetchLandlord,
  } = useGetLandlordProfileQuery(undefined, { skip: !isLandlord });

  const {
    data: agentRes,
    isLoading: isLoadingAgent,
    refetch: refetchAgent,
  } = useGetAgentProfileQuery(undefined, { skip: !isAgent });

  const {
    data: spRes,
    isLoading: isLoadingSP,
    refetch: refetchSP,
  } = useGetServiceProviderProfileQuery(undefined, { skip: !isServiceProvider });

  // Resolve target ID from the authenticated profile.
  // Landlord and Agent reviews target user_id (matching property.owner_id).
  // Service Provider reviews target provider profile ID.
  const targetId: string = (() => {
    if (isLandlord) return landlordRes?.data?.user_id || user?.id || landlordRes?.data?.id || '';
    if (isAgent) return agentRes?.data?.user_id || user?.id || agentRes?.data?.id || '';
    if (isServiceProvider) return spRes?.data?.id || spRes?.data?.user_id || user?.id || '';
    return '';
  })();

  const targetType: ReviewTargetType | null = resolveReviewTarget(accountType);

  const isLoadingProfile =
    (isLandlord && isLoadingLandlord) ||
    (isAgent && isLoadingAgent) ||
    (isServiceProvider && isLoadingSP);

  const handleRefresh = () => {
    if (isLandlord) refetchLandlord();
    else if (isAgent) refetchAgent();
    else if (isServiceProvider) refetchSP();
  };

  const isValidTarget = Boolean(
    targetId &&
    targetId.trim() !== '' &&
    targetId !== 'undefined' &&
    targetId !== 'null' &&
    targetType
  );

  // Guard: unauthenticated
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <HeaderBar title="Reviews Received" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <Ionicons name="lock-closed-outline" size={40} color={Palette.neutrals.silver} />
          <Text style={styles.stateTitle}>Sign in required</Text>
          <Text style={styles.stateSubtitle}>Please sign in to view your received reviews.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Guard: Tenant or unrecognised role
  if (!isEligibleRole) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <HeaderBar title="Reviews Received" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <Ionicons name="chatbubbles-outline" size={40} color={Palette.neutrals.silver} />
          <Text style={styles.stateTitle}>Not available</Text>
          <Text style={styles.stateSubtitle}>
            Received reviews are available to Landlords, Agents and Service Providers.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Loading profile to discover target ID
  if (isLoadingProfile && !isValidTarget) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <HeaderBar title="Reviews Received" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
          <Text style={styles.stateSubtitle}>Loading your profile…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Profile ID could not be resolved — do not send any review requests
  if (!isValidTarget) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <HeaderBar title="Reviews Received" onBack={() => router.back()} />
        <View style={styles.centeredState}>
          <Ionicons name="cloud-offline-outline" size={40} color={Palette.neutrals.silver} />
          <Text style={styles.stateTitle}>Profile unavailable</Text>
          <Text style={styles.stateSubtitle}>
            Your profile details could not be loaded. Please try again.
          </Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={handleRefresh}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Retry"
          >
            <Ionicons name="refresh-outline" size={16} color={Palette.neutrals.white} />
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const roleLabelMap: Record<string, string> = {
    Landlord: 'Landlord',
    Agent: 'Agent',
    'Service Provider': 'Service Provider',
  };
  const roleLabel = roleLabelMap[accountType] ?? accountType;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <HeaderBar title="Reviews Received" onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={handleRefresh}
            tintColor={Palette.primary.forestGreen}
          />
        }
      >
        {/* Role context banner */}
        <View style={styles.contextBanner}>
          <Ionicons name="person-circle-outline" size={18} color={Palette.primary.forestGreen} />
          <Text style={styles.contextBannerText}>
            Showing reviews received as a{' '}
            <Text style={styles.contextBannerRole}>{roleLabel}</Text>
          </Text>
        </View>

        {/* ReviewList in received mode:
            - Suppresses Write / Edit Review controls
            - Passes canRespond=true to every ReviewItem so owner can respond
            - Shows all summary and rating data */}
        <ReviewList
          targetType={targetType!}
          targetId={targetId}
          mode="received"
          showErrorRetry
        />
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// Shared header bar component (matches referrals.tsx / jobs.tsx pattern)
// ---------------------------------------------------------------------------
interface HeaderBarProps {
  title: string;
  onBack: () => void;
}

function HeaderBar({ title, onBack }: HeaderBarProps) {
  return (
    <View style={styles.headerBar}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.iconBtn}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      {/* Spacer to keep title centred */}
      <View style={styles.iconBtn} />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.white,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  contextBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  contextBannerText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    flex: 1,
  },
  contextBannerRole: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  centeredState: {
    flex: 1,
    backgroundColor: '#F7F9F7',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.lg,
    gap: 12,
  },
  stateTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  stateSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 4,
  },
  retryText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});

