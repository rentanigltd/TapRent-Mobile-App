import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobPaywallBannerProps {
  isClaimingTrial: boolean;
  onClaimTrial: () => void;
  hasClaimedTrial?: boolean;
  onUpgrade?: () => void;
}

export function JobPaywallBanner({
  isClaimingTrial,
  onClaimTrial,
  hasClaimedTrial = false,
  onUpgrade,
}: JobPaywallBannerProps) {
  return (
    <View style={styles.paywallBanner}>
      <View style={styles.paywallHeader}>
        <Ionicons name="lock-closed" size={20} color="#D97706" />
        <Text style={styles.paywallTitle}>
          {hasClaimedTrial ? 'Free Trial Expired' : 'Client Details Locked'}
        </Text>
      </View>
      <Text style={styles.paywallText}>
        {hasClaimedTrial
          ? 'Your free trial has expired. Subscribe to Job Plug or Prime Access to unlock client details and submit proposals.'
          : 'Client contact details, address, and proposal submissions are locked. Activate your free trial or subscribe to access all leads.'}
      </Text>
      <TouchableOpacity
        style={[styles.claimTrialBtn, isClaimingTrial && { opacity: 0.7 }]}
        activeOpacity={0.85}
        disabled={!hasClaimedTrial && isClaimingTrial}
        onPress={hasClaimedTrial ? onUpgrade || onClaimTrial : onClaimTrial}
      >
        {!hasClaimedTrial && isClaimingTrial ? (
          <ActivityIndicator size="small" color={Palette.neutrals.white} />
        ) : (
          <>
            <Ionicons
              name={hasClaimedTrial ? 'sparkles-outline' : 'gift-outline'}
              size={18}
              color={Palette.neutrals.white}
            />
            <Text style={styles.claimTrialBtnText}>
              {hasClaimedTrial ? 'Subscribe to Unlock' : 'Activate Free Trial'}
            </Text>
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
    width: '100%',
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
    flex: 1,
    flexShrink: 1,
  },
  paywallText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: '#78350F',
    lineHeight: 17,
    flexShrink: 1,
  },
  claimTrialBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 10,
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    width: '100%',
  },
  claimTrialBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
    flexShrink: 1,
    textAlign: 'center',
  },
});
