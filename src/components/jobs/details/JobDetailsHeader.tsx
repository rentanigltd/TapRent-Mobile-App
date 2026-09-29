import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobDetailsHeaderProps {
  onBack: () => void;
  onChat: () => void;
  isRedacted: boolean;
}

export function JobDetailsHeader({ onBack, onChat, isRedacted }: JobDetailsHeaderProps) {
  return (
    <View style={styles.headerBar}>
      <TouchableOpacity onPress={onBack} style={styles.iconBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Job Details</Text>
      <TouchableOpacity
        onPress={onChat}
        style={styles.iconBtn}
        activeOpacity={0.7}
        disabled={isRedacted}
      >
        <Ionicons
          name="chatbubble-ellipses-outline"
          size={22}
          color={isRedacted ? Palette.neutrals.ash : Palette.neutrals.white}
        />
      </TouchableOpacity>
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
  },
});
