import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Typography } from '@/constants/theme';
import { getDocumentStatusMeta } from '@/utils/documentVault';

export interface DocumentStatusBadgeProps {
  status?: string | null;
  size?: 'sm' | 'md';
}

export const DocumentStatusBadge = React.memo(function DocumentStatusBadge({
  status,
  size = 'sm',
}: DocumentStatusBadgeProps) {
  const meta = getDocumentStatusMeta(status);
  const isMedium = size === 'md';

  return (
    <View
      style={[
        styles.badge,
        isMedium && styles.badgeMd,
        {
          backgroundColor: meta.badgeBg,
          borderColor: meta.badgeBorder,
        },
      ]}
    >
      <Ionicons
        name={meta.icon as any}
        size={isMedium ? 14 : 12}
        color={meta.badgeText}
      />
      <Text
        style={[
          styles.badgeText,
          isMedium && styles.badgeTextMd,
          { color: meta.badgeText },
        ]}
        numberOfLines={1}
      >
        {meta.label}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 5,
  },
  badgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 10,
    letterSpacing: 0.2,
  },
  badgeTextMd: {
    fontSize: 11,
  },
});

