import { ReviewList } from '@/components/review/ReviewList';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useGetServiceProviderByIdQuery } from '@/services/serviceProviderApi';
import { UserAvatar } from '@/utils/avatar';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Provider Profile</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.7}
          onPress={() => toast.info('Verified Service Provider on TapRent')}
        >
          <Ionicons name="shield-checkmark" size={22} color={Palette.neutrals.white} />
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
              <Ionicons name="checkmark" size={14} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.providerName}>{providerName}</Text>
          <View style={styles.tradeBadge}>
            <Ionicons name="construct-outline" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.tradeBadgeText}>{providerTrade}</Text>
          </View>

          <View style={styles.badgeRow}>
            <View style={styles.verifiedBadge}>
              <Ionicons name="shield-checkmark" size={14} color="#059669" />
              <Text style={styles.verifiedBadgeText}>Verified Artisan</Text>
            </View>
            <View style={styles.guaranteeBadge}>
              <Ionicons name="ribbon-outline" size={14} color="#2563EB" />
              <Text style={styles.guaranteeBadgeText}>TapRent Escrow Protected</Text>
            </View>
          </View>
        </View>

        {/* Rating & Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.gridCard}>
            <Ionicons
              name="star"
              size={24}
              color={providerRating !== null ? '#F59E0B' : Palette.neutrals.ash}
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
            <Ionicons name="time" size={24} color="#2563EB" />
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
            <Ionicons name="flash-outline" size={20} color="#D97706" />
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
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 17,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  profileHeroCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 4,
  },
  verifiedCheckBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#059669',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.neutrals.white,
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
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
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
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: '#059669',
  },
  guaranteeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  guaranteeBadgeText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: '#2563EB',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  gridCard: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 4,
  },
  gridValue: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  gridLabel: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    backgroundColor: '#F3F4F6',
  },
  reviewsSection: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    borderRadius: 12,
    height: 46,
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
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    borderRadius: 12,
    height: 46,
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
    borderRadius: 12,
    height: 46,
    gap: 6,
  },
  primaryActionText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  unavailableReviewsCard: {
    backgroundColor: Palette.neutrals.snow,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.mist,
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
