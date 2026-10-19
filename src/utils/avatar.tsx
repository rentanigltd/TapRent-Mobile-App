import { Palette, Typography } from '@/constants/theme';
import React from 'react';
import { Image, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';

export const getInitials = (name?: string): string => {
  if (!name || !name.trim()) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0][0].toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const isDummyAvatarUrl = (url?: string): boolean => {
  if (!url) return true;
  const lower = url.toLowerCase();
  return (
    lower.includes('unsplash.com') ||
    lower.includes('placeholder') ||
    lower.includes('example.com') ||
    lower.includes('via.placeholder') ||
    lower.includes('dummy')
  );
};

interface UserAvatarProps {
  name?: string;
  avatarUrl?: string;
  size?: number;
  containerStyle?: ViewStyle;
  textStyle?: TextStyle;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name = '',
  avatarUrl,
  size = 44,
  containerStyle,
  textStyle,
}) => {
  const hasValidAvatar = Boolean(avatarUrl && !isDummyAvatarUrl(avatarUrl));
  const initials = getInitials(name);
  const borderRadius = size / 2;
  const fontSize = Math.max(12, Math.floor(size * 0.38));

  if (hasValidAvatar) {
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={[
          {
            width: size,
            height: size,
            borderRadius,
          },
          containerStyle as any,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallbackContainer,
        {
          width: size,
          height: size,
          borderRadius,
        },
        containerStyle,
      ]}
    >
      <Text style={[styles.initialsText, { fontSize }, textStyle]}>
        {initials || 'R'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  fallbackContainer: {
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    textTransform: "uppercase"
  },
});
