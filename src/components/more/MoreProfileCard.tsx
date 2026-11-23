import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface MoreProfileCardProps {
  userName: string;
  userEmail: string;
  userPhone: string;
  userAvatar: string;
  accountType: string;
  isServiceProvider: boolean;
  tradeCategoryLabel?: string;
  planStatusContent?: React.ReactNode;
  onPressProfile: () => void;
  onPressWallet: () => void;
}

export const MoreProfileCard: React.FC<MoreProfileCardProps> = React.memo(({
  userName,
  userEmail,
  userPhone,
  userAvatar,
  accountType,
  isServiceProvider,
  tradeCategoryLabel,
  planStatusContent,
  onPressProfile,
  onPressWallet,
}) => {
  return (
    <TouchableOpacity
      style={styles.profileCard}
      activeOpacity={0.85}
      onPress={onPressProfile}
      accessibilityRole="button"
      accessibilityLabel={`Profile for ${userName}`}
    >
      <View style={styles.identityRow}>
        <UserAvatar name={userName} avatarUrl={userAvatar} size={52} />

        <View style={styles.identityCopy}>
          <Text style={styles.userName} numberOfLines={2}>
            {userName}
          </Text>
          <Text style={styles.userSubtitle} numberOfLines={2}>
            {userEmail}
          </Text>
          {userPhone && userPhone !== 'No phone number' ? (
            <Text style={styles.userPhone} numberOfLines={1}>
              {userPhone}
            </Text>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.walletIconBtn}
          activeOpacity={0.8}
          onPress={(e) => {
            e.stopPropagation();
            onPressWallet();
          }}
          accessibilityRole="button"
          accessibilityLabel="Open Wallet"
        >
          <Ionicons
            name="wallet-outline"
            size={20}
            color={Palette.primary.forestGreen}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.badgesRow}>
        <View style={styles.roleBadge}>
          <Ionicons
            name="shield-checkmark"
            size={12}
            color={Palette.primary.forestGreen}
          />
          <Text style={styles.roleBadgeText}>{accountType}</Text>
        </View>

        {isServiceProvider && tradeCategoryLabel ? (
          <View style={styles.tradeBadge}>
            <Ionicons
              name="construct-outline"
              size={12}
              color={Palette.neutrals.charcoal}
            />
            <Text style={styles.tradeBadgeText}>{tradeCategoryLabel}</Text>
          </View>
        ) : null}
      </View>

      {/* Service Provider Genuine Trial / Subscription Status */}
      {isServiceProvider && planStatusContent ? (
        <View style={styles.trialBanner}>
          <Ionicons
            name="time-outline"
            size={14}
            color={Palette.primary.forestGreen}
          />
          {planStatusContent}
        </View>
      ) : null}
    </TouchableOpacity>
  );
});

MoreProfileCard.displayName = 'MoreProfileCard';

const styles = StyleSheet.create({
  profileCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
  },
  identityCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  walletIconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    ...Typography.h4,
    fontFamily: 'P700',
    fontSize: 17,
    lineHeight: 22,
    color: Palette.neutrals.ink,
    textTransform: 'capitalize',
    flexShrink: 1,
    maxWidth: '100%',
  },
  userSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12.5,
    color: Palette.neutrals.ash,
    flexShrink: 1,
    maxWidth: '100%',
  },
  userPhone: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    flexShrink: 1,
    maxWidth: '100%',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  roleBadgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.forestGreen,
  },
  tradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Surface.subtle,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  tradeBadgeText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  trialBanner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 6,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.md,
    marginTop: 2,
    maxWidth: '100%',
  },
});

