import { ReviewList } from '@/components/review/ReviewList';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { StatusBar } from 'expo-status-bar';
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
            colors={[Palette.primary.forestGreen]}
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

interface HeaderBarProps {
  title: string;
  onBack: () => void;
}

function HeaderBar({ title, onBack }: HeaderBarProps) {
  return (
    <>
      <StatusBar style="dark" />
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
        {/* Spacer to keep title centred */}
        <View style={styles.iconBtn} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  contextBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Surface.tint,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  contextBannerText: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.primary.darkGreen,
    flex: 1,
  },
  contextBannerRole: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  centeredState: {
    flex: 1,
    backgroundColor: Surface.canvas,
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
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: 10,
    borderRadius: Radii.md,
    marginTop: 4,
  },
  retryText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});

