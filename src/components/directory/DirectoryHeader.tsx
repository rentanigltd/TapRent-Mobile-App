import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface DirectoryHeaderProps {
  onBack: () => void;
  title?: string;
}

export const DirectoryHeader: React.FC<DirectoryHeaderProps> = React.memo(({
  onBack,
  title = 'Professional Directory',
}) => {
  return (
    <View style={styles.headerBar}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.iconBtn}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Ionicons
          name="arrow-back"
          size={22}
          color={Palette.neutrals.ink}
        />
      </TouchableOpacity>
      <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
      <View style={styles.placeholder} />
    </View>
  );
});

DirectoryHeader.displayName = 'DirectoryHeader';

const styles = StyleSheet.create({
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: TouchTarget.min,
  },
});
