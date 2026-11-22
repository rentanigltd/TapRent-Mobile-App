import { Palette, SpacingScale, Typography } from '@/constants/theme';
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
      <View style={styles.avatarHeaderRow}>
        <UserAvatar name={userName} avatarUrl={userAvatar} size={54} />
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
            color={Palette.primary.darkGreen}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.userName}>{userName}</Text>
      <Text style={styles.userSubtitle}>
        {userEmail} | {userPhone}
      </Text>

      <View style={styles.badgesRow}>
        <View style={styles.roleBadge}>
          <Ionicons
            name="shield-checkmark"
            size={12}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.roleBadgeText}>{accountType}</Text>
        </View>

        {isServiceProvider && tradeCategoryLabel ? (
          <View style={styles.tradeBadge}>
            <Ionicons name="construct" size={12} color="#D97706" />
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
            color={Palette.primary.darkGreen}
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
    backgroundColor: Palette.primary.lightGreen,
    borderRadius: 20,
    paddingVertical: SpacingScale.lg,
    paddingHorizontal: SpacingScale.md,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    gap: 6,
  },
  avatarHeaderRow: {
    width: '100%',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  walletIconBtn: {
    position: 'absolute',
    right: 4,
    top: 4,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    ...Typography.h4,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
    marginBottom: 2,
    textTransform: 'capitalize',
    textAlign: 'center',
    flexShrink: 1,
    maxWidth: '100%',
  },
  userSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginBottom: 6,
    textAlign: 'center',
    flexShrink: 1,
    maxWidth: '100%',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  roleBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  tradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  tradeBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#D97706',
  },
  trialBanner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 6,
    maxWidth: '100%',
  },
});

