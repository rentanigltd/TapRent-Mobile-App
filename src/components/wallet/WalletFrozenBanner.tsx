import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface WalletFrozenBannerProps {
  message?: string;
}

export const WalletFrozenBanner: React.FC<WalletFrozenBannerProps> = ({
  message = 'Top-ups and withdrawal disbursements are currently restricted on your account. Please contact TapRent support for verification assistance.',
}) => {
  return (
    <View style={styles.frozenBanner}>
      <View style={styles.frozenIconCircle}>
        <Ionicons name="lock-closed" size={18} color={Palette.semantic.error} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.frozenBannerTitle}>Wallet Suspended / Frozen</Text>
        <Text style={styles.frozenBannerText}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  frozenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: 14,
    borderRadius: 16,
  },
  frozenIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frozenBannerTitle: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.semantic.error,
    marginBottom: 2,
  },
  frozenBannerText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.semantic.error,
    lineHeight: 16,
  },
});
