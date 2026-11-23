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

interface WalletHeaderProps {
  onBack: () => void;
  onPremiumPress: () => void;
  title?: string;
}

export const WalletHeader: React.FC<WalletHeaderProps> = React.memo(
  ({ onBack, onPremiumPress, title = 'My Wallet' }) => {
    return (
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.headerIconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>

        <TouchableOpacity
          onPress={onPremiumPress}
          style={styles.premiumBadgeBtn}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Prime membership"
        >
          <Ionicons name="diamond-outline" size={15} color={Palette.primary.forestGreen} />
          <Text style={styles.premiumBadgeText}>Prime</Text>
        </TouchableOpacity>
      </View>
    );
  }
);

WalletHeader.displayName = 'WalletHeader';

const styles = StyleSheet.create({
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 6,
    gap: SpacingScale.xs,
  },
  headerIconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  premiumBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: TouchTarget.min,
    backgroundColor: Surface.tint,
    paddingHorizontal: 12,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  premiumBadgeText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
});
