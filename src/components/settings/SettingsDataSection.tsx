import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SettingsDataSectionProps {
  onClearCache: () => void;
  version?: string;
  build?: string;
}

export function SettingsDataSection({
  onClearCache,
  version = 'v2.4.1',
  build = 'Build 2026.09 (Production release)',
}: SettingsDataSectionProps) {
  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionHeaderTitle}>Data & About</Text>
      <View style={styles.cardGroup}>
        <TouchableOpacity
          style={styles.menuRow}
          activeOpacity={0.7}
          onPress={onClearCache}
        >
          <View style={styles.iconBox}>
            <Ionicons name="trash-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Clear Cached Media</Text>
            <Text style={styles.menuRowSubtitle}>Free up local temporary query storage</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Palette.neutrals.silver} />
        </TouchableOpacity>

        <View style={styles.rowDivider} />

        <View style={styles.menuRow}>
          <View style={styles.iconBox}>
            <Ionicons name="information-circle-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Version</Text>
            <Text style={styles.menuRowSubtitle}>{build}</Text>
          </View>
          <Text style={styles.versionTag}>{version}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    gap: 8,
  },
  sectionHeaderTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: 4,
  },
  cardGroup: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    overflow: 'hidden',
    shadowColor: Palette.neutrals.ink,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 14,
    gap: SpacingScale.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRowTextContainer: {
    flex: 1,
  },
  menuRowTitle: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  menuRowSubtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: Palette.neutrals.mist,
    marginLeft: 56,
  },
  versionTag: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.silver,
  },
});
