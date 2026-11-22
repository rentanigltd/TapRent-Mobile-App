import { ReviewList } from '@/components/review/ReviewList';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useGetAgentPublicProfileQuery } from '@/services/agentApi';
import { useCreateConversationMutation } from '@/services/chatApi';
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

  const rawTotalReviews = (profile as any)?.total_reviews ?? (profile as any)?.reviews_count;
  const rawRating =
    typeof (profile as any)?.average_rating === 'number'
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
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Agent Profile</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.7}
          onPress={() => toast.info('Verified Agent Profile')}
        >
          <Ionicons name="briefcase" size={22} color={Palette.neutrals.white} />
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
            <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
            <Text style={styles.errorTitle}>Agent Profile Not Found</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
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
                    <Ionicons name="checkmark-circle" size={14} color="#059669" />
                    <Text style={styles.verifiedBadgeText}>Verified Agent</Text>
                  </View>
                ) : (
                  <View style={styles.unverifiedBadge}>
                    <Ionicons name="ellipse" size={8} color="#D97706" />
                    <Text style={styles.unverifiedBadgeText}>Pending Verification</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Rating & Stats Grid */}
            <View style={styles.statsGrid}>
              <View style={styles.gridCard}>
                <Ionicons name="star" size={24} color={rating !== null ? '#F59E0B' : Palette.neutrals.ash} />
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
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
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
    color: Palette.neutrals.ash,
  },
  errorTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  retryBtn: {
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Palette.primary.darkGreen,
  },
  retryBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  profileHeroCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 4,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.primary.paleGreen,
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
    color: Palette.neutrals.ash,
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
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#059669',
    fontSize: 11,
  },
  unverifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  unverifiedBadgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: '#D97706',
    fontSize: 11,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  gridCard: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 4,
  },
  gridValue: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  gridLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 10,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.sm,
  },
  infoTextContainer: {
    flex: 1,
    gap: 2,
  },
  infoTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  infoValue: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
  },
  secondaryActionBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryActionText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  primaryActionBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryActionText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
  reviewsSection: {
    marginTop: SpacingScale.md,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
});
