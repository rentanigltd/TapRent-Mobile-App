import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobLockedCardProps {
  isClaimingTrial: boolean;
  onClaimTrial: () => void;
}

export function JobLockedCard({ isClaimingTrial, onClaimTrial }: JobLockedCardProps) {
  return (
    <View style={styles.lockedSectionCard}>
      <Ionicons name="shield-outline" size={32} color={Palette.neutrals.ash} />
      <Text style={styles.lockedTitle}>Bidding Locked</Text>
      <Text style={styles.lockedSub}>
        You need an active subscription or free trial to submit fee proposals to clients.
      </Text>
      <TouchableOpacity
        style={styles.claimTrialBtn}
        activeOpacity={0.85}
        disabled={isClaimingTrial}
        onPress={onClaimTrial}
      >
        <Text style={styles.claimTrialBtnText}>
          {isClaimingTrial ? 'Activating...' : 'Activate Free Trial'}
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
  },
  lockedSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 4,
  },
  claimTrialBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 10,
    height: 42,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  claimTrialBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
});
