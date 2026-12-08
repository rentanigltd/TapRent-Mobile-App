import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobLockedCardProps {
  isClaimingTrial: boolean;
  onClaimTrial: () => void;
  hasClaimedTrial?: boolean;
  onUpgrade?: () => void;
}

export function JobLockedCard({
  isClaimingTrial,
  onClaimTrial,
  hasClaimedTrial = false,
  onUpgrade,
}: JobLockedCardProps) {
  return (
    <View style={styles.lockedSectionCard}>
      <Ionicons name="shield-outline" size={32} color={Palette.neutrals.ash} />
      <Text style={styles.lockedTitle}>Proposals Locked</Text>
      <Text style={styles.lockedSub}>
        {hasClaimedTrial
          ? 'Your free trial has expired. Subscribe to continue submitting proposals.'
          : 'You need an active subscription or free trial to submit proposals.'}
      </Text>
      <TouchableOpacity
        style={styles.claimTrialBtn}
        activeOpacity={0.85}
        disabled={!hasClaimedTrial && isClaimingTrial}
        onPress={hasClaimedTrial ? onUpgrade || onClaimTrial : onClaimTrial}
      >
        <Text style={styles.claimTrialBtnText}>
          {hasClaimedTrial
            ? 'Upgrade / Subscribe'
            : isClaimingTrial
              ? 'Activating...'
              : 'Activate Free Trial'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  lockedSectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    gap: 8,
  },
  lockedTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
    textAlign: 'center',
    flexShrink: 1,
  },
  lockedSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 4,
    flexShrink: 1,
  },
  claimTrialBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 10,
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 20,
    maxWidth: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  claimTrialBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
    textAlign: 'center',
    flexShrink: 1,
  },
});
