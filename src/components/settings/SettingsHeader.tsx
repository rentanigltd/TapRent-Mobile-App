import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SettingsHeaderProps {
  onBack: () => void;
  title?: string;
}

export function SettingsHeader({ onBack, title = 'Settings' }: SettingsHeaderProps) {
  return (
    <View style={styles.headerBar}>
      <TouchableOpacity onPress={onBack} style={styles.iconBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Palette.neutrals.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.securityPill}>
        {/* Placeholder for header badge alignment */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 18,
  },
  securityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
});
