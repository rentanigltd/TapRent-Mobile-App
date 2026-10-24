import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WalletHeaderProps {
  onBack: () => void;
  onPremiumPress: () => void;
  title?: string;
}

export const WalletHeader: React.FC<WalletHeaderProps> = ({
  onBack,
  onPremiumPress,
  title = 'My Wallet',
}) => {
  return (
    <View style={styles.headerBar}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.headerIconBtn}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
      </TouchableOpacity>

      <Text style={styles.headerTitle}>{title}</Text>

      <TouchableOpacity
        onPress={onPremiumPress}
        style={styles.premiumBadgeBtn}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Prime membership"
      >
        <Ionicons name="diamond" size={16} color={Palette.accent.warmGold} />
        <Text style={styles.premiumBadgeText}>Prime</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  headerIconBtn: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  premiumBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(229, 184, 11, 0.4)',
  },
  premiumBadgeText: {
    fontSize: 12,
    fontFamily: 'P700',
    color: Palette.accent.warmGold,
  },
});
