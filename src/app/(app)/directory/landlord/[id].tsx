import { ReviewList } from '@/components/review/ReviewList';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useCreateConversationMutation } from '@/services/chatApi';
import { useGetLandlordPublicProfileQuery } from '@/services/landlordApi';
import { UserAvatar } from '@/utils/avatar';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PublicLandlordProfileScreen() {
  const router = useRouter();
  const { id, name, avatar, company } = useLocalSearchParams<{
    id: string;
    name?: string;
    avatar?: string;
    company?: string;
  }>();
  const { toast } = useToast();
  const [createConversation, { isLoading: isCreatingChat }] = useCreateConversationMutation();

  const { data: res, isLoading, error, refetch } = useGetLandlordPublicProfileQuery(
    id || '',
    { skip: !id }
  );

  const profile = res?.data || (name ? {
    id: id || 'landlord_demo',
    user_id: id || 'landlord_demo',
    full_name: name,
    company_name: company || 'Property Owner / Landlord',
    verification_status: 'verified',
    is_email_verified: true,
    is_phone_verified: true,
    active_listings_count: 0,
    member_since: '2024-01-01',
    avatar_url: avatar || undefined,
  } as any : null);
  const isVerified =
    profile?.verification_status === 'verified' ||
    profile?.is_email_verified ||
    profile?.is_phone_verified;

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
        <Text style={styles.headerTitle} numberOfLines={1}>Landlord Profile</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.7}
          onPress={() => toast.info('Public profile view - Sensitive banking data is hidden')}
          accessibilityRole="button"
          accessibilityLabel="Landlord profile privacy info"
        >
          <Ionicons name="shield-checkmark-outline" size={22} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Loading Landlord Profile...</Text>
          </View>
        ) : error || !profile ? (
          <View style={styles.centerContainer}>
            <Ionicons name="alert-circle-outline" size={48} color={Palette.semantic.error} />
            <Text style={styles.errorTitle}>Landlord Profile Not Found</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()} accessibilityRole="button" accessibilityLabel="Retry loading landlord profile">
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

              <Text style={styles.landlordName}>{profile.full_name}</Text>
              <Text style={styles.companyName}>
                {profile.company_name || (profile.is_corporate ? 'Corporate Property Owner' : 'Private Landlord')}
              </Text>

              <View style={styles.badgeRow}>
                {isVerified ? (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={14} color={Palette.semantic.successGreen} />
                    <Text style={styles.verifiedBadgeText}>Verified Owner</Text>
                  </View>
                ) : (
                  <View style={styles.unverifiedBadge}>
                    <Ionicons name="ellipse" size={8} color={Palette.semantic.warning} />
                    <Text style={styles.unverifiedBadgeText}>Pending Verification</Text>
                  </View>
                )}

                <View style={styles.roleBadge}>
                  <Text style={styles.roleBadgeText}>
                    {profile.is_corporate ? 'Corporate' : 'Individual'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Quick Stats Grid */}
            <View style={styles.statsGrid}>
              <View style={styles.gridCard}>
                <Ionicons name="home" size={24} color={Palette.primary.darkGreen} />
                <Text style={styles.gridValue}>{profile.active_listings_count || 0}</Text>
                <Text style={styles.gridLabel}>Active Listings</Text>
              </View>

              <View style={styles.gridCard}>
                <Ionicons name="calendar-outline" size={24} color={Palette.primary.darkGreen} />
                <Text style={styles.gridValue}>{memberDateStr}</Text>
                <Text style={styles.gridLabel}>Member Since</Text>
              </View>
            </View>

            {/* Platform Security Note */}
            <View style={styles.securityBanner}>
              <Ionicons name="lock-closed" size={20} color={Palette.primary.darkGreen} />
              <View style={styles.bannerTextContainer}>
                <Text style={styles.bannerTitle}>Zero Financial Leakage Guarantee</Text>
                <Text style={styles.bannerDesc}>
                  All payment transactions & tenancy agreements are handled securely through TAPRENT Escrow.
                </Text>
              </View>
            </View>

            {/* Reviews & Ratings Section */}
            <View style={styles.reviewsSection}>
              <ReviewList targetType="landlord" targetId={id} />
            </View>

            {/* Direct Action Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.secondaryActionBtn, isCreatingChat && { opacity: 0.65 }]}
                activeOpacity={0.85}
                disabled={isCreatingChat}
                onPress={async () => {
                  if (isCreatingChat) return;

                  const recipientUserId = profile?.user_id;
                  if (!recipientUserId) {
                    toast.error('Landlord user account is unavailable for direct inquiry. Please try again later.');
                    return;
                  }

                  try {
                    const res = await createConversation({
                      recipient_id: recipientUserId,
                      context_type: 'direct',
                      context_id: `landlord_${recipientUserId}`,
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
                      toast.error('Failed to open conversation with landlord.');
                    }
                  } catch (err: any) {
                    const msg =
                      err?.data?.error ||
                      err?.data?.message ||
                      err?.message ||
                      'Failed to initiate conversation with landlord.';
                    toast.error(msg);
                  }
                }}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={Palette.primary.darkGreen} />
                <Text style={styles.secondaryActionText}>Inquire / Chat</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.primaryActionBtn}
                activeOpacity={0.85}
                onPress={() => {
                  const targetUserId = profile?.user_id || profile?.id || id;
                  toast.info(`Viewing properties listed by ${profile.full_name}`);
                  router.push({
                    pathname: '/(app)/(tabs)',
                    params: {
                      agent_id: String(targetUserId),
                      agent_name: profile.full_name,
                    },
                  } as any);
                }}
              >
                <Ionicons name="home-outline" size={18} color={Palette.neutrals.white} />
                <Text style={styles.primaryActionText}>View Listings</Text>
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
    gap: 6,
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
  landlordName: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textTransform: 'capitalize',
    fontSize: 20,
  },
  companyName: {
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
  roleBadge: {
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  roleBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SpacingScale.md,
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
    fontSize: 18,
  },
  gridLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.tint,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  bannerTextContainer: {
    flex: 1,
    gap: 2,
  },
  bannerTitle: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  bannerDesc: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    fontSize: 12,
    lineHeight: 17,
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
