import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface MoreHeaderProps {
  onSupportPress: () => void;
}

export const MoreHeader: React.FC<MoreHeaderProps> = React.memo(({ onSupportPress }) => {
  return (
    <View style={styles.headerBar}>
      <Text style={styles.headerTitle} accessibilityRole="header">
        Menu
      </Text>
      <TouchableOpacity
        style={styles.supportBtn}
        activeOpacity={0.7}
        onPress={onSupportPress}
        accessibilityRole="button"
        accessibilityLabel="Customer Support"
      >
        <Ionicons name="headset" size={20} color={Palette.primary.forestGreen} />
      </TouchableOpacity>
    </View>
  );
});

MoreHeader.displayName = 'MoreHeader';

const styles = StyleSheet.create({
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.xs,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  supportBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

