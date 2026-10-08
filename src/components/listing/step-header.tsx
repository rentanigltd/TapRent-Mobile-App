import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Typography, SpacingScale } from '@/constants/theme';

interface StepHeaderProps {
  step: 1 | 2 | 3;
  setStep: (step: 1 | 2 | 3) => void;
  onNextStep: () => void;
}

export function StepHeader({ step, setStep, onNextStep }: StepHeaderProps) {
  return (
    <View style={styles.stepHeaderContainer}>
      {/* Step 1 */}
      <TouchableOpacity
        style={[styles.stepTab, step === 1 && styles.stepTabActive]}
        onPress={() => setStep(1)}
        activeOpacity={0.8}
      >
        <View style={[styles.stepBadge, step === 1 && styles.stepBadgeActive]}>
          <Text style={[styles.stepBadgeText, step === 1 && styles.stepBadgeTextActive]}>1</Text>
        </View>
        <Text style={[styles.stepTabText, step === 1 && styles.stepTabTextActive]} numberOfLines={1}>
          Location
        </Text>
      </TouchableOpacity>

      <View style={styles.stepDividerLine} />

      {/* Step 2 */}
      <TouchableOpacity
        style={[styles.stepTab, step === 2 && styles.stepTabActive]}
        onPress={() => {
          if (step === 1) {
            onNextStep();
          } else {
            setStep(2);
          }
        }}
        activeOpacity={0.8}
      >
        <View style={[styles.stepBadge, step === 2 && styles.stepBadgeActive]}>
          <Text style={[styles.stepBadgeText, step === 2 && styles.stepBadgeTextActive]}>2</Text>
        </View>
        <Text style={[styles.stepTabText, step === 2 && styles.stepTabTextActive]} numberOfLines={1}>
          Features
        </Text>
      </TouchableOpacity>

      <View style={styles.stepDividerLine} />

      {/* Step 3 */}
      <TouchableOpacity
        style={[styles.stepTab, step === 3 && styles.stepTabActive]}
        onPress={() => {
          if (step < 3) {
            onNextStep();
          }
        }}
        activeOpacity={0.8}
      >
        <View style={[styles.stepBadge, step === 3 && styles.stepBadgeActive]}>
          <Text style={[styles.stepBadgeText, step === 3 && styles.stepBadgeTextActive]}>3</Text>
        </View>
        <Text style={[styles.stepTabText, step === 3 && styles.stepTabTextActive]} numberOfLines={1}>
          Preview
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
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.sm + 2,
    paddingTop: 4,
    gap: 4,
  },
  stepTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    opacity: 0.65,
  },
  stepTabActive: {
    opacity: 1,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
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
    fontSize: 11,
  },
  stepBadgeTextActive: {
    color: Palette.primary.darkGreen,
  },
  stepTabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 11,
  },
  stepTabTextActive: {
    fontFamily: 'P700',
  },
  stepDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 2,
  },
});

