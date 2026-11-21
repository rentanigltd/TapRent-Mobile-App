import { ReviewList } from '@/components/review/ReviewList';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useCreateConversationMutation } from '@/services/chatApi';
import { useGetLandlordPublicProfileQuery } from '@/services/landlordApi';
import { UserAvatar } from '@/utils/avatar';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
    active_listings_count: 2,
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
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Landlord Profile</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.7}
          onPress={() => toast.info('Public profile view - Sensitive banking data is hidden')}
        >
          <Ionicons name="shield-checkmark" size={22} color={Palette.neutrals.white} />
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
            <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
            <Text style={styles.errorTitle}>Landlord Profile Not Found</Text>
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

              <Text style={styles.landlordName}>{profile.full_name}</Text>
              <Text style={styles.companyName}>
                {profile.company_name || (profile.is_corporate ? 'Corporate Property Owner' : 'Private Landlord')}
              </Text>

              <View style={styles.badgeRow}>
                {isVerified ? (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={14} color="#059669" />
                    <Text style={styles.verifiedBadgeText}>Verified Owner</Text>
                  </View>
                ) : (
                  <View style={styles.unverifiedBadge}>
                    <Ionicons name="ellipse" size={8} color="#D97706" />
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
                  All payment transactions & tenancy agreements are handled securely through TapRent Escrow.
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
                    const defaultDraftMessage = `Hello ${profile.full_name}, I am reaching out to inquire about your properties on TapRent.`;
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
                          prefillMessage: defaultDraftMessage,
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
                  toast.info(`Viewing properties listed by ${profile.full_name}`);
                  router.push('/(app)/(tabs)' as any);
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
    gap: 6,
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
  roleBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleBadgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 11,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SpacingScale.md,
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
    fontSize: 18,
  },
  gridLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  bannerTextContainer: {
    flex: 1,
    gap: 2,
  },
  bannerTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  bannerDesc: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    fontSize: 11,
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
