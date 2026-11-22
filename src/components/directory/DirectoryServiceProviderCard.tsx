import { Palette, SpacingScale, Typography } from '@/constants/theme';
import type { PublicServiceProviderProfile } from '@/hooks/useDirectories';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface DirectoryServiceProviderCardProps {
  serviceProvider: PublicServiceProviderProfile;
  isSaved: boolean;
  onToggleBookmark: () => void;
  onRequestService: () => void;
  onPress?: () => void;
}

export const DirectoryServiceProviderCard: React.FC<DirectoryServiceProviderCardProps> = React.memo(({
  serviceProvider,
  isSaved,
  onToggleBookmark,
  onRequestService,
  onPress,
}) => {
  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        disabled={!onPress}
      >
        <View style={styles.cardHeader}>
          <View
            style={[styles.avatarPlaceholder, { backgroundColor: '#EFF6FF' }]}
          >
            <Ionicons name="construct" size={24} color="#2563EB" />
          </View>
          <View style={styles.cardMainInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.cardName}>{serviceProvider.full_name}</Text>
              {serviceProvider.is_verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={14} color="#059669" />
                  <Text style={styles.verifiedText}>Certified</Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.cardSubtitle,
                { color: '#2563EB', fontFamily: 'P600' },
              ]}
            >
              {serviceProvider.trade}
            </Text>
          </View>

          <TouchableOpacity
            onPress={onToggleBookmark}
            style={styles.bookmarkBtn}
            accessibilityRole="button"
            accessibilityLabel={isSaved ? 'Remove from saved' : 'Save artisan'}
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
            <Ionicons
              name="star"
              size={14}
              color={serviceProvider.rating !== null ? '#F59E0B' : Palette.neutrals.ash}
            />
            <Text style={styles.statText}>
              {serviceProvider.rating !== null
                ? `${serviceProvider.rating.toFixed(1)} Rating`
                : 'Not rated yet'}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="checkmark-done-circle" size={14} color="#059669" />
            <Text style={styles.statText}>
              {serviceProvider.completed_jobs_count} Jobs Done
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="location-outline" size={14} color="#4B5563" />
            <Text style={styles.statText}>{serviceProvider.location}</Text>
          </View>
        </View>

        {serviceProvider.bio && (
          <Text style={styles.spBioText} numberOfLines={2}>
            {serviceProvider.bio}
          </Text>
        )}
      </TouchableOpacity>

      {/* Action Row - Artisans ONLY have Request Service button to protect subscription requirement */}
      <View style={styles.cardActionButtonsRow}>
        <TouchableOpacity
          style={[styles.cardPrimaryBtn, { flex: 1 }]}
          activeOpacity={0.85}
          onPress={onRequestService}
          accessibilityRole="button"
          accessibilityLabel={`Request service from ${serviceProvider.full_name}`}
        >
          <Ionicons name="construct-outline" size={14} color="#FFFFFF" />
          <Text style={styles.cardPrimaryBtnText}>Request Service</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

DirectoryServiceProviderCard.displayName = 'DirectoryServiceProviderCard';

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
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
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
  spBioText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: '#6B7280',
    marginTop: 2,
    lineHeight: 16,
  },
  cardActionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  cardPrimaryBtn: {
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

