import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Typography, SpacingScale } from '@/constants/theme';

interface StepHeaderProps {
  step: 1 | 2;
  setStep: (step: 1 | 2) => void;
  onNextStep: () => void;
}

export function StepHeader({ step, setStep, onNextStep }: StepHeaderProps) {
  return (
    <View style={styles.stepHeaderContainer}>
      <TouchableOpacity
        style={[styles.stepTab, step === 1 && styles.stepTabActive]}
        onPress={() => setStep(1)}
        activeOpacity={0.8}
      >
        <View style={[styles.stepBadge, step === 1 && styles.stepBadgeActive]}>
          <Text style={[styles.stepBadgeText, step === 1 && styles.stepBadgeTextActive]}>1</Text>
        </View>
        <Text style={[styles.stepTabText, step === 1 && styles.stepTabTextActive]}>
          Property & Location
        </Text>
      </TouchableOpacity>

      <View style={styles.stepDividerLine} />

      <TouchableOpacity
        style={[styles.stepTab, step === 2 && styles.stepTabActive]}
        onPress={onNextStep}
        activeOpacity={0.8}
      >
        <View style={[styles.stepBadge, step === 2 && styles.stepBadgeActive]}>
          <Text style={[styles.stepBadgeText, step === 2 && styles.stepBadgeTextActive]}>2</Text>
        </View>
        <Text style={[styles.stepTabText, step === 2 && styles.stepTabTextActive]}>
          Features & Pricing
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  stepHeaderContainer: {
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingBottom: SpacingScale.md,
    gap: 8,
  },
  stepTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    opacity: 0.6,
  },
  stepTabActive: {
    opacity: 1,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeActive: {
    backgroundColor: Palette.neutrals.white,
  },
  stepBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
  stepBadgeTextActive: {
    color: Palette.primary.darkGreen,
  },
  stepTabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
  stepTabTextActive: {
    fontFamily: 'P700',
  },
  stepDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 4,
  },
});
