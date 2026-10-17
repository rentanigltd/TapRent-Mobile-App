import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface WalletFeePolicyCardProps {
  feePercentage?: number;
  feeCap?: number;
}

export const WalletFeePolicyCard: React.FC<WalletFeePolicyCardProps> = ({
  feePercentage = 10,
  feeCap = 500,
}) => {
  return (
    <View style={styles.feeCard}>
      <View style={styles.feeIconCircle}>
        <Ionicons name="information" size={18} color={Palette.primary.forestGreen} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.feeTitle}>Platform Fee & Settlement Rules</Text>
        <Text style={styles.feeText}>
          • Withdrawals incur a {feePercentage}% platform fee, capped at ₦{feeCap.toLocaleString()} maximum.
        </Text>
        <Text style={styles.feeText}>
          • Payouts are settled directly to your verified settlement account via Paystack.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  feeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.primary.lightGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#C7EAD4',
  },
  feeIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feeTitle: {
    fontSize: 12,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 2,
  },
  feeText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    lineHeight: 16,
  },
});
