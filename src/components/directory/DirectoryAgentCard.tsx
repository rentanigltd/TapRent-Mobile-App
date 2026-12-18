import { Palette, SpacingScale, Typography } from '@/constants/theme';
import type { PublicAgentProfile } from '@/types/directory';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface DirectoryAgentCardProps {
  agent: PublicAgentProfile;
  isSaved: boolean;
  isChatting?: boolean;
  onToggleBookmark: () => void;
  onOpenProfile: () => void;
  onSeeListings: () => void;
  onChat: () => void;
}

export const DirectoryAgentCard: React.FC<DirectoryAgentCardProps> = React.memo(({
  agent,
  isSaved,
  isChatting = false,
  onToggleBookmark,
  onOpenProfile,
  onSeeListings,
  onChat,
}) => {
  const isVerified =
    agent.verification_status === 'verified' ||
    agent.is_email_verified ||
    agent.is_phone_verified;
  const rawTotalReviews = (agent as any)?.total_reviews ?? (agent as any)?.reviews_count;
  const rawRating =
    typeof (agent as any)?.average_rating === 'number'
      ? (agent as any).average_rating
      : typeof agent.rating === 'number'
        ? agent.rating
        : null;
  const rating: number | null =
    rawRating !== null &&
      rawRating > 0 &&
      typeof rawTotalReviews === 'number' &&
      rawTotalReviews > 0
      ? rawRating
      : null;

  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={onOpenProfile}
        accessibilityRole="button"
        accessibilityLabel={`View ${agent.full_name}'s profile`}
      >
        <View style={styles.cardHeader}>
          <View style={styles.avatarPlaceholder}>
            <Ionicons
              name="briefcase"
              size={24}
              color={Palette.primary.darkGreen}
            />
          </View>
          <View style={styles.cardMainInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.cardName}>{agent.full_name}</Text>
              {isVerified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color="#059669"
                  />
                  <Text style={styles.verifiedText}>Verified Agent</Text>
                </View>
              )}
            </View>
            <Text style={styles.cardSubtitle}>
              {agent.agency_name || 'Independent Real Estate Agent'}
            </Text>
          </View>

          <TouchableOpacity
            onPress={onToggleBookmark}
            style={styles.bookmarkBtn}
            accessibilityRole="button"
            accessibilityLabel={isSaved ? 'Remove from saved' : 'Save agent'}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isSaved ? Palette.primary.darkGreen : '#9CA3AF'}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="star" size={14} color={rating !== null ? '#F59E0B' : Palette.neutrals.ash} />
            <Text style={styles.statText}>
              {rating !== null ? `${rating.toFixed(1)} Rating` : 'Not rated yet'}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons
              name="home"
              size={14}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.statText}>
              {agent.active_listings_count || 0} Active Listings
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Action Row */}
      <View style={styles.cardActionButtonsRow}>
        <TouchableOpacity
          style={[
            styles.cardSecondaryBtn,
            isChatting && { opacity: 0.65 },
          ]}
          activeOpacity={0.8}
          disabled={isChatting}
          onPress={onChat}
          accessibilityRole="button"
          accessibilityLabel={`Chat with ${agent.full_name}`}
        >
          {isChatting ? (
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          ) : (
            <>
              <Ionicons
                name="chatbubble-outline"
                size={14}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.cardSecondaryBtnText}>Chat</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cardPrimaryBtn}
          activeOpacity={0.85}
          onPress={onSeeListings}
          accessibilityRole="button"
          accessibilityLabel={`See listings by ${agent.full_name}`}
        >
          <Ionicons name="home-outline" size={14} color={Palette.neutrals.white} />
          <Text style={styles.cardPrimaryBtnText}>See Listings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

DirectoryAgentCard.displayName = 'DirectoryAgentCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMainInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  cardName: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    textTransform: 'capitalize',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  verifiedText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: '#059669',
    fontSize: 10,
  },
  cardSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  bookmarkBtn: {
    padding: 6,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 8,
    marginTop: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#E5E7EB',
  },
  statText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    fontSize: 11,
  },
  cardActionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  cardSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
  },
  cardSecondaryBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  cardPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Palette.primary.darkGreen,
  },
  cardPrimaryBtnText: {
    fontSize: 12,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});

