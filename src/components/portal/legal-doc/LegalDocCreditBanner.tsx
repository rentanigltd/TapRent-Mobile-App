import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface LegalDocCreditBannerProps {
  unitsBalance: number;
  isUnlimitedActive?: boolean;
  isLoading?: boolean;
  onBuyCredits: () => void;
}

export const LegalDocCreditBanner: React.FC<LegalDocCreditBannerProps> = ({
  unitsBalance,
  isUnlimitedActive = false,
  isLoading = false,
  onBuyCredits,
}) => {
  const hasCredits = unitsBalance > 0 || isUnlimitedActive;

  return (
    <View
      style={styles.bannerContainer}
      accessible
      accessibilityRole="summary"
      accessibilityLabel={
        isUnlimitedActive
          ? 'Legal Document Credits: Unlimited Pack Active'
          : `Legal Document Credits: ${unitsBalance} available`
      }
    >
      <View style={styles.contentRow}>
        <View style={styles.iconBox}>
          <Ionicons
            name="document-text"
            size={22}
            color={Palette.primary.darkGreen}
          />
        </View>

        <View style={styles.infoCol}>
          <Text style={styles.label}>Legal Document Credits</Text>
          <View style={styles.balanceRow}>
            {isLoading ? (
              <ActivityIndicator
                size="small"
                color={Palette.primary.darkGreen}
              />
            ) : isUnlimitedActive ? (
              <View style={styles.unlimitedBadge}>
                <Ionicons
                  name="infinite"
                  size={14}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.unlimitedBadgeText}>Unlimited Pack</Text>
              </View>
            ) : (
              <Text
                style={[
                  styles.balanceText,
                  !hasCredits && styles.zeroBalanceText,
                ]}
              >
                {unitsBalance}{' '}
                <Text style={styles.unitSuffix}>
                  {unitsBalance === 1 ? 'Credit' : 'Credits'} Available
                </Text>
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={styles.buyBtn}
          onPress={onBuyCredits}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Buy legal document credits"
        >
          <Ionicons
            name="cart-outline"
            size={16}
            color={Palette.neutrals.white}
          />
          <Text style={styles.buyBtnText}>Buy Credits</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: SpacingScale.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    ...Typography.bodyS,
    color: '#64748B',
    fontSize: 12,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  balanceText: {
    ...Typography.h4,
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 15,
  },
  zeroBalanceText: {
    color: '#B91C1C',
  },
  unitSuffix: {
    ...Typography.bodyS,
    color: '#64748B',
    fontWeight: '400',
    fontSize: 13,
  },
  unlimitedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    gap: 4,
  },
  unlimitedBadgeText: {
    ...Typography.caption,
    color: Palette.primary.darkGreen,
    fontWeight: '600',
  },
  buyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buyBtnText: {
    ...Typography.labelM,
    color: Palette.neutrals.white,
    fontSize: 13,
    fontWeight: '600',
  },
});
