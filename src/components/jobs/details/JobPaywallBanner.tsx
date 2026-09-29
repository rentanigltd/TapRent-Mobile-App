import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobPaywallBannerProps {
  isClaimingTrial: boolean;
  onClaimTrial: () => void;
}

export function JobPaywallBanner({ isClaimingTrial, onClaimTrial }: JobPaywallBannerProps) {
  return (
    <View style={styles.paywallBanner}>
      <View style={styles.paywallHeader}>
        <Ionicons name="lock-closed" size={20} color="#D97706" />
        <Text style={styles.paywallTitle}>Full Details Redacted</Text>
      </View>
      <Text style={styles.paywallText}>
        Client phone number, full street address, and bidding are locked. Activate your 30-Day Free Trial
        or upgrade to Job Plug Pro to unlock unlimited leads.
      </Text>
      <TouchableOpacity
        style={[styles.claimTrialBtn, isClaimingTrial && { opacity: 0.7 }]}
        activeOpacity={0.85}
        disabled={isClaimingTrial}
        onPress={onClaimTrial}
      >
        {isClaimingTrial ? (
          <ActivityIndicator size="small" color={Palette.neutrals.white} />
        ) : (
          <>
            <Ionicons name="gift-outline" size={18} color={Palette.neutrals.white} />
            <Text style={styles.claimTrialBtnText}>Claim 30-Day Free Trial</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  paywallBanner: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#F59E0B',
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: 8,
  },
  paywallHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paywallTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: '#92400E',
  },
  paywallText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: '#78350F',
    lineHeight: 17,
  },
  claimTrialBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 10,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  claimTrialBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
});
