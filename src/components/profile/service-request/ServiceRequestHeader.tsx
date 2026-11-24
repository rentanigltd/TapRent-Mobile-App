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

interface ServiceRequestHeaderProps {
  onBack: () => void;
  onInfoPress: () => void;
}

export function ServiceRequestHeader({ onBack, onInfoPress }: ServiceRequestHeaderProps) {
  return (
    <View style={styles.headerBar}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.iconBtn}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
      </TouchableOpacity>
      <Text style={styles.headerTitle} numberOfLines={1}>Service Request</Text>
      <TouchableOpacity
        onPress={onInfoPress}
        style={styles.iconBtn}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Service request information"
      >
        <Ionicons name="information-circle-outline" size={22} color={Palette.primary.darkGreen} />
      </TouchableOpacity>
    </View>
  );
}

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
});
