import { Palette, SpacingScale } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const STEPS = [
  {
    num: '1',
    title: 'Share Your Code',
    sub: 'Send your code or invite link to friends via WhatsApp, SMS, or social media.',
  },
  {
    num: '2',
    title: 'Friend Signs Up',
    sub: 'They register an account using your referral code during signup.',
  },
  {
    num: '3',
    title: 'Friend Completes Free Verification',
    sub: 'Your friend completes the free account verification process to verify their identity.',
  },
  {
    num: '4',
    title: 'Both of You Get Paid',
    sub: 'Reward points and credits are shared directly into both accounts once verification is confirmed.',
  },
];

export const ReferralHowItWorksCard: React.FC = () => {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>How Referrals Work</Text>

      {STEPS.map((step) => (
        <View key={step.num} style={styles.stepRow}>
          <View style={styles.stepNumBox}>
            <Text style={styles.stepNum}>{step.num}</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepSub}>{step.sub}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SpacingScale.md,
  },
  stepNumBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  stepSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
    lineHeight: 16,
  },
});
