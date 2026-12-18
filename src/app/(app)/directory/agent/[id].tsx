import { ReviewList } from '@/components/review/ReviewList';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useGetAgentPublicProfileQuery } from '@/services/agentApi';
import { useCreateConversationMutation } from '@/services/chatApi';
import { useGetReviewsQuery } from '@/services/reviewApi';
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

export default function PublicAgentProfileScreen() {
  const router = useRouter();
  const { id, name, avatar, agency } = useLocalSearchParams<{
    id: string;
    name?: string;
    avatar?: string;
    agency?: string;
  }>();
  const { toast, modal } = useToast();

  const [createConversation, { isLoading: isCreatingChat }] = useCreateConversationMutation();

  const { data: res, isLoading, error, refetch } = useGetAgentPublicProfileQuery(
    id || '',
    { skip: !id }
  );

  const profile = res?.data || (name ? {
    id: id || 'agent_demo',
    user_id: id || 'agent_demo',
    full_name: name,
    agency_name: agency || 'Licensed Real Estate Professional',
    verification_status: 'verified',
    is_email_verified: true,
    is_phone_verified: true,
    experience_years: 3,
    member_since: '2024-01-01',
    avatar_url: avatar || undefined,
  } as any : null);
  const isVerified =
    profile?.verification_status === 'verified' ||
    profile?.is_email_verified ||
    profile?.is_phone_verified;

  const resolvedAgentTargetId = profile?.user_id || profile?.id || id || '';
  const { data: agentReviewsRes } = useGetReviewsQuery(
    { targetType: 'agent', targetId: resolvedAgentTargetId, limit: 1 },
    { skip: !resolvedAgentTargetId }
  );

  const liveAvgRating =
    typeof (agentReviewsRes as any)?.data?.average_rating === 'number'
      ? (agentReviewsRes as any).data.average_rating
      : typeof (agentReviewsRes as any)?.average_rating === 'number'
        ? (agentReviewsRes as any).average_rating
        : undefined;
  const liveTotalReviews =
    typeof (agentReviewsRes as any)?.data?.total_reviews === 'number'
      ? (agentReviewsRes as any).data.total_reviews
      : typeof (agentReviewsRes as any)?.total_reviews === 'number'
        ? (agentReviewsRes as any).total_reviews
        : undefined;

  const rawTotalReviews =
    liveTotalReviews ?? (profile as any)?.total_reviews ?? (profile as any)?.reviews_count;
  const rawRating =
    liveAvgRating !== undefined
      ? liveAvgRating
      : typeof (profile as any)?.average_rating === 'number'
        ? (profile as any).average_rating
        : typeof profile?.rating === 'number'
          ? profile.rating
          : null;
  const rating: number | null =
    rawRating !== null &&
    rawRating > 0 &&
    (typeof rawTotalReviews !== 'number' || rawTotalReviews > 0)
      ? rawRating
      : null;
  const experienceYears = profile?.experience_years || 2;

  const memberDateStr = profile?.member_since
    ? new Date(profile.member_since).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    })
    : '2026';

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
        <Text style={styles.headerTitle} numberOfLines={1}>Agent Profile</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.7}
          onPress={() => toast.info('Verified Agent Profile')}
          accessibilityRole="button"
          accessibilityLabel="Agent profile verification info"
        >
          <Ionicons name="briefcase-outline" size={22} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Loading Agent Profile...</Text>
          </View>
        ) : error || !profile ? (
          <View style={styles.centerContainer}>
            <Ionicons name="alert-circle-outline" size={48} color={Palette.semantic.error} />
            <Text style={styles.errorTitle}>Agent Profile Not Found</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()} accessibilityRole="button" accessibilityLabel="Retry loading agent profile">
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Top Profile Header Card */}
            <View style={styles.profileHeroCard}>
              <View style={styles.avatarLarge}>
                <UserAvatar name={profile.full_name} avatarUrl={profile.avatar_url} size={64} />
              </View>

              <Text style={styles.agentName}>{profile.full_name}</Text>
              <Text style={styles.agencyName}>
                {profile.agency_name || 'Licensed Real Estate Professional'}
              </Text>

              <View style={styles.badgeRow}>
                {isVerified ? (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={14} color={Palette.semantic.successGreen} />
                    <Text style={styles.verifiedBadgeText}>Verified Agent</Text>
                  </View>
                ) : (
                  <View style={styles.unverifiedBadge}>
                    <Ionicons name="ellipse" size={8} color={Palette.semantic.warning} />
                    <Text style={styles.unverifiedBadgeText}>Pending Verification</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Rating & Stats Grid */}
            <View style={styles.statsGrid}>
              <View style={styles.gridCard}>
                <Ionicons name="star" size={24} color={rating !== null ? Palette.accent.gold : Palette.neutrals.ash} />
                <Text style={styles.gridValue}>
                  {rating !== null ? `${rating.toFixed(1)} / 5.0` : 'Not rated yet'}
                </Text>
                <Text style={styles.gridLabel}>Client Rating</Text>
              </View>

              <View style={styles.gridCard}>
                <Ionicons name="ribbon" size={24} color={Palette.primary.darkGreen} />
                <Text style={styles.gridValue}>{experienceYears} Yrs</Text>
                <Text style={styles.gridLabel}>Experience</Text>
              </View>

              <View style={styles.gridCard}>
                <Ionicons name="home" size={24} color={Palette.primary.darkGreen} />
                <Text style={styles.gridValue}>{profile.active_listings_count || 0}</Text>
                <Text style={styles.gridLabel}>Listings</Text>
              </View>
            </View>

            {/* Office Address / State Location Card */}
            <View style={styles.infoCard}>
              <Ionicons name="location" size={20} color={Palette.primary.darkGreen} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoTitle}>Operational State & Location</Text>
                <Text style={styles.infoValue}>
                  {[
                    profile.office_address?.street,
                    profile.office_address?.city,
                    profile.office_address?.state || (profile as any).state || (profile as any).location || 'Lagos, Nigeria',
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </Text>
              </View>
            </View>

            {/* Member Since Banner */}
            <View style={styles.infoCard}>
              <Ionicons name="calendar" size={20} color={Palette.primary.darkGreen} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoTitle}>Platform Membership</Text>
                <Text style={styles.infoValue}>Member since {memberDateStr}</Text>
              </View>
            </View>

            {/* Reviews & Ratings Section */}
            <View style={styles.reviewsSection}>
              <ReviewList targetType="agent" targetId={id} />
            </View>

            {/* Direct Action Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.secondaryActionBtn, isCreatingChat && { opacity: 0.65 }]}
                activeOpacity={0.85}
                disabled={isCreatingChat}
                onPress={async () => {
                  if (isCreatingChat) return;

                  // The conversation API strictly requires the recipient's authenticated user UUID.
                  // Block conversation creation if user_id is unavailable to prevent submitting agent profile IDs.
                  const recipientUserId = profile?.user_id;
                  if (!recipientUserId) {
                    toast.error('Agent user account is unavailable for direct inquiry. Please try again later.');
                    return;
                  }

                  try {
                    const res = await createConversation({
                      recipient_id: recipientUserId,
                      context_type: 'hire_agent',
                      context_id: `agent_${recipientUserId}`,
                      media_urls: [],
                    }).unwrap();

                    const convId = res?.data?.id || (res as any)?.id;
                    if (convId) {
                      router.push({
                        pathname: '/(app)/message/details',
                        params: {
                          id: convId,
                          userName: profile.full_name,
                          userAvatar: profile.avatar_url,
                        },
                      });
                    } else {
                      toast.error('Failed to open conversation with agent.');
                    }
                  } catch (err: any) {
                    const msg =
                      err?.data?.error ||
                      err?.data?.message ||
                      err?.message ||
                      'Failed to initiate conversation with agent.';
                    toast.error(msg);
                  }
                }}
              >
                {isCreatingChat ? (
                  <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                ) : (
                  <>
                    <Ionicons name="chatbubble-ellipses" size={18} color={Palette.primary.darkGreen} />
                    <Text style={styles.secondaryActionText}>Inquire Agent</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.primaryActionBtn}
                activeOpacity={0.85}
                onPress={() => {
                  const targetUserId = profile?.user_id || profile?.id || id;
                  router.push({
                    pathname: '/(app)/(tabs)',
                    params: {
                      agent_id: targetUserId,
                      agent_name: profile.full_name,
                    },
                  } as any);
                }}
              >
                <Ionicons name="search" size={18} color={Palette.neutrals.white} />
                <Text style={styles.primaryActionText}>View Agent Listings</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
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
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  centerContainer: {
    paddingVertical: SpacingScale['2xl'],
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  errorTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  retryBtn: {
    minHeight: TouchTarget.min,
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: 10,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  profileHeroCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 4,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  agentName: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textTransform: 'capitalize',
    fontSize: 20,
  },
  agencyName: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.semantic.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  verifiedBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.semantic.successGreen,
    fontSize: 12,
  },
  unverifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.semantic.warningBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  unverifiedBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.semantic.warning,
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  gridCard: {
    flex: 1,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 4,
  },
  gridValue: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 15,
    textAlign: 'center',
  },
  gridLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  infoTextContainer: {
    flex: 1,
    gap: 2,
  },
  infoTitle: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  infoValue: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.lg,
  },
  secondaryActionBtn: {
    flex: 1,
    minHeight: 50,
    borderRadius: Radii.md,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryActionText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },
  primaryActionBtn: {
    flex: 1,
    minHeight: 50,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryActionText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 13,
  },
  reviewsSection: {
    marginTop: SpacingScale.xs,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
});
