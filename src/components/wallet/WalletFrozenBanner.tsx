import { Palette, Radii, TouchTarget } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WalletFrozenBannerProps {
  message?: string;
  onContactSupport?: () => void;
}

export const WalletFrozenBanner: React.FC<WalletFrozenBannerProps> = React.memo(
  ({
    message = 'Top-ups and withdrawal disbursements are currently restricted on your account. Please contact TAPRENT support for verification assistance.',
    onContactSupport,
  }) => {
    return (
      <View style={styles.frozenBanner} accessibilityRole="alert">
        <View style={styles.topRow}>
          <View style={styles.frozenIconCircle}>
            <Ionicons name="lock-closed" size={18} color={Palette.semantic.error} />
          </View>
          <View style={styles.copyCol}>
            <Text style={styles.frozenBannerTitle}>Wallet Suspended / Frozen</Text>
            <Text style={styles.frozenBannerText}>{message}</Text>
          </View>
        </View>

        {onContactSupport ? (
          <TouchableOpacity
            style={styles.supportBtn}
            onPress={onContactSupport}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Contact TAPRENT Support"
          >
            <Ionicons name="headset-outline" size={15} color={Palette.semantic.error} />
            <Text style={styles.supportBtnText}>Contact TAPRENT Support</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }
);

WalletFrozenBanner.displayName = 'WalletFrozenBanner';

const styles = StyleSheet.create({
  frozenBanner: {
    gap: 10,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: 14,
    borderRadius: Radii.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  copyCol: {
    flex: 1,
    minWidth: 0,
  },
  frozenIconCircle: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frozenBannerTitle: {
    fontSize: 13.5,
    fontFamily: 'P700',
    color: Palette.semantic.error,
    marginBottom: 2,
  },
  frozenBannerText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#991B1B',
    lineHeight: 17,
  },
  supportBtn: {
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
  },
  supportBtnText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
});
