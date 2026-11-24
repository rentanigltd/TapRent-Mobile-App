import { ReviewList } from '@/components/review/ReviewList';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useGetServiceProviderByIdQuery } from '@/services/serviceProviderApi';
import { UserAvatar } from '@/utils/avatar';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PublicServiceProviderProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string | string[];
    userId?: string;
    profileId?: string;
    name?: string;
    avatar?: string;
    trade?: string;
    phone?: string;
    rating?: string;
    location?: string;
    state?: string;
  }>();
  const { toast } = useToast();

  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const providerId = typeof rawId === 'string' ? rawId.trim() : '';
  const isValidProviderId = Boolean(
    providerId &&
    providerId !== 'sp_demo' &&
    providerId !== 'undefined' &&
    providerId !== 'null'
  );

  const { data: providerDetailsRes, isLoading: isDetailsLoading } = useGetServiceProviderByIdQuery(
    providerId,
    { skip: !isValidProviderId }
  );

  const providerData = providerDetailsRes?.data;

  const providerName =
    providerData?.full_name ||
    providerData?.business_name ||
    params.name ||
    'Verified Service Provider';
  const providerAvatar =
    providerData?.avatar_url ||
    providerData?.avatar ||
    params.avatar ||
    '';
  const providerTrade =
    providerData?.category ||
    providerData?.trade ||
    params.trade ||
    'Professional Artisan & Specialist';
  const rawTotalReviews =
    typeof (providerData as any)?.total_reviews === 'number'
      ? (providerData as any).total_reviews
      : typeof (providerData as any)?.reviews_count === 'number'
        ? (providerData as any).reviews_count
        : undefined;
  const rawProviderRating =
    typeof (providerData as any)?.average_rating === 'number'
      ? (providerData as any).average_rating
      : typeof providerData?.rating === 'number'
        ? providerData.rating
        : params.rating && params.rating.trim() !== ''
          ? parseFloat(params.rating)
          : null;
  const providerRating: number | null =
    rawProviderRating !== null &&
    Number.isFinite(rawProviderRating) &&
    rawProviderRating > 0 &&
    (rawTotalReviews === undefined || rawTotalReviews > 0)
      ? rawProviderRating
      : null;

  const recipientUserId =
    (typeof providerData?.user_id === 'string' && providerData.user_id.trim()) ||
    (typeof params.userId === 'string' && params.userId.trim()) ||
    '';

  const completedJobsCount =
    typeof providerData?.completed_jobs_count === 'number'
      ? providerData.completed_jobs_count
      : null;
  const coverageLocation =
    providerData?.state
      ? `${providerData?.lga ? providerData.lga + ', ' : ''}${providerData.state} State`
      : params.location || params.state || 'Operational across Nigeria';

  const handleRequestService = () => {
    if (!recipientUserId) {
      toast.error('Artisan user account is unavailable for direct requests. Please try again shortly.');
      return;
    }
    router.push({
      pathname: '/(app)/profile/service-request',
      params: {
        recipientId: recipientUserId,
        providerId: providerData?.id || providerId,
        providerName: providerName,
        trade: providerTrade,
      },
    } as any);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Provider Profile</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.7}
          onPress={() => toast.info('Verified Service Provider on TAPRENT')}
          accessibilityRole="button"
          accessibilityLabel="Verified service provider info"
        >
          <Ionicons name="shield-checkmark-outline" size={22} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Profile Hero Card */}
        <View style={styles.profileHeroCard}>
          <View style={styles.avatarWrapper}>
            <UserAvatar name={providerName} avatarUrl={providerAvatar} size={84} />
            <View style={styles.verifiedCheckBadge}>
              <Ionicons name="checkmark" size={14} color={Palette.neutrals.white} />
            </View>
          </View>

          <Text style={styles.providerName}>{providerName}</Text>
          <View style={styles.tradeBadge}>
            <Ionicons name="construct-outline" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.tradeBadgeText}>{providerTrade}</Text>
          </View>

          <View style={styles.badgeRow}>
            <View style={styles.verifiedBadge}>
              <Ionicons name="shield-checkmark" size={14} color={Palette.semantic.successGreen} />
              <Text style={styles.verifiedBadgeText}>Verified Artisan</Text>
            </View>
            <View style={styles.guaranteeBadge}>
              <Ionicons name="ribbon-outline" size={14} color={Palette.semantic.info} />
              <Text style={styles.guaranteeBadgeText}>TAPRENT Escrow Protected</Text>
            </View>
          </View>
        </View>

        {/* Rating & Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.gridCard}>
            <Ionicons
              name="star"
              size={24}
              color={providerRating !== null ? Palette.accent.gold : Palette.neutrals.ash}
            />
            <Text style={styles.gridValue}>
              {providerRating !== null ? `${providerRating.toFixed(1)} / 5.0` : 'Not rated yet'}
            </Text>
            <Text style={styles.gridLabel}>Client Rating</Text>
          </View>

          <View style={styles.gridCard}>
            <Ionicons name="checkmark-done-circle" size={24} color={Palette.primary.darkGreen} />
            <Text style={styles.gridValue}>
              {completedJobsCount !== null ? completedJobsCount : '—'}
            </Text>
            <Text style={styles.gridLabel}>Completed</Text>
          </View>

          <View style={styles.gridCard}>
            <Ionicons name="time" size={24} color={Palette.semantic.info} />
            <Text style={styles.gridValue}>Available</Text>
            <Text style={styles.gridLabel}>Avg Response</Text>
          </View>
        </View>

        {/* Service Scope & Guarantees */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color={Palette.primary.darkGreen} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Operational State & Coverage Area</Text>
              <Text style={styles.infoValue}>
                {coverageLocation}
              </Text>
            </View>
          </View>

          <View style={styles.infoDivider} />

          <View style={styles.infoRow}>
            <Ionicons name="flash-outline" size={20} color={Palette.semantic.warning} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Emergency Callouts</Text>
              <Text style={styles.infoValue}>Available for 24/7 urgent repair calls</Text>
            </View>
          </View>
        </View>

        {/* Reviews & Ratings Section */}
        <View style={styles.reviewsSection}>
          <Text style={styles.sectionHeaderTitle}>Verified Customer Reviews</Text>
          {isValidProviderId ? (
            <ReviewList targetType="service_provider" targetId={providerId} />
          ) : (
            <View style={styles.unavailableReviewsCard}>
              <Ionicons name="chatbubbles-outline" size={24} color={Palette.neutrals.silver} />
              <Text style={styles.unavailableReviewsText}>
                Reviews are unavailable for this provider profile.
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons - Single Request Service button to enforce subscription flow */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.primaryActionBtn, { flex: 1 }]}
            activeOpacity={0.85}
            onPress={handleRequestService}
          >
            <Ionicons name="construct" size={18} color={Palette.neutrals.white} />
            <Text style={styles.primaryActionText}>Request Service</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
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
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 17,
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  profileHeroCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 4,
  },
  verifiedCheckBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: Palette.semantic.successGreen,
    width: 24,
    height: 24,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Surface.card,
  },
  providerName: {
    fontSize: 20,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  tradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.tint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 6,
  },
  tradeBadgeText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.semantic.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  verifiedBadgeText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.semantic.successGreen,
  },
  guaranteeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.semantic.infoLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  guaranteeBadgeText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.semantic.info,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  gridCard: {
    flex: 1,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 4,
  },
  gridValue: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  gridLabel: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  infoDivider: {
    height: 1,
    backgroundColor: Surface.hairline,
  },
  reviewsSection: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  sectionHeaderTitle: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: SpacingScale.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
    marginBottom: SpacingScale.lg,
  },
  secondaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    borderRadius: Radii.md,
    minHeight: 50,
    gap: 6,
  },
  secondaryActionText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  messageActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    borderRadius: Radii.md,
    minHeight: 50,
    gap: 6,
  },
  messageActionText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  primaryActionBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: Radii.md,
    minHeight: 50,
    gap: 6,
  },
  primaryActionText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  unavailableReviewsCard: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: SpacingScale.sm,
  },
  unavailableReviewsText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
});
