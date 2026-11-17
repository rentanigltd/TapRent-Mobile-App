import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface MoreHeaderProps {
  onSupportPress: () => void;
}

export const MoreHeader: React.FC<MoreHeaderProps> = React.memo(({ onSupportPress }) => {
  return (
    <View style={styles.headerBar}>
      <Text style={styles.headerTitle}>Menu</Text>
      <TouchableOpacity
        style={styles.supportBtn}
        activeOpacity={0.7}
        onPress={onSupportPress}
        accessibilityRole="button"
        accessibilityLabel="Customer Support"
      >
        <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
      </TouchableOpacity>
    </View>
  );
});

MoreHeader.displayName = 'MoreHeader';

const styles = StyleSheet.create({
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.white,
  },
  supportBtn: {
    padding: 4,
  },
});

