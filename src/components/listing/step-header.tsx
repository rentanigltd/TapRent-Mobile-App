import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';

interface StepHeaderProps {
  step: 1 | 2 | 3;
  setStep: (step: 1 | 2 | 3) => void;
  onNextStep: () => void;
}

export function StepHeader({ step, setStep, onNextStep }: StepHeaderProps) {
  return (
    <View style={styles.stepHeaderContainer} accessibilityRole="tablist">
      {/* Step 1 */}
      <TouchableOpacity
        style={styles.stepTab}
        onPress={() => setStep(1)}
        activeOpacity={0.8}
        accessibilityRole="tab"
        accessibilityLabel="Step 1: Location"
        accessibilityState={{ selected: step === 1 }}
      >
        <View
          style={[
            styles.stepBadge,
            step === 1 && styles.stepBadgeActive,
            step > 1 && styles.stepBadgeCompleted,
          ]}
        >
          <Text
            style={[
              styles.stepBadgeText,
              step === 1 && styles.stepBadgeTextActive,
              step > 1 && styles.stepBadgeTextCompleted,
            ]}
          >
            1
          </Text>
        </View>
        <Text
          style={[
            styles.stepTabText,
            step === 1 && styles.stepTabTextActive,
            step > 1 && styles.stepTabTextCompleted,
          ]}
          numberOfLines={1}
        >
          Location
        </Text>
      </TouchableOpacity>

      <View style={[styles.stepDividerLine, step > 1 && styles.stepDividerLineCompleted]} />

      {/* Step 2 */}
      <TouchableOpacity
        style={styles.stepTab}
        onPress={() => {
          if (step === 1) {
            onNextStep();
          } else {
            setStep(2);
          }
        }}
        activeOpacity={0.8}
        accessibilityRole="tab"
        accessibilityLabel="Step 2: Features"
        accessibilityState={{ selected: step === 2 }}
      >
        <View
          style={[
            styles.stepBadge,
            step === 2 && styles.stepBadgeActive,
            step > 2 && styles.stepBadgeCompleted,
          ]}
        >
          <Text
            style={[
              styles.stepBadgeText,
              step === 2 && styles.stepBadgeTextActive,
              step > 2 && styles.stepBadgeTextCompleted,
            ]}
          >
            2
          </Text>
        </View>
        <Text
          style={[
            styles.stepTabText,
            step === 2 && styles.stepTabTextActive,
            step > 2 && styles.stepTabTextCompleted,
          ]}
          numberOfLines={1}
        >
          Features
        </Text>
      </TouchableOpacity>

      <View style={[styles.stepDividerLine, step > 2 && styles.stepDividerLineCompleted]} />

      {/* Step 3 */}
      <TouchableOpacity
        style={styles.stepTab}
        onPress={() => {
          if (step < 3) {
            onNextStep();
          }
        }}
        activeOpacity={0.8}
        accessibilityRole="tab"
        accessibilityLabel="Step 3: Preview"
        accessibilityState={{ selected: step === 3 }}
      >
        <View style={[styles.stepBadge, step === 3 && styles.stepBadgeActive]}>
          <Text style={[styles.stepBadgeText, step === 3 && styles.stepBadgeTextActive]}>3</Text>
        </View>
        <Text
          style={[styles.stepTabText, step === 3 && styles.stepTabTextActive]}
          numberOfLines={1}
        >
          Preview
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  stepHeaderContainer: {
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.xs,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  stepTab: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  stepBadgeCompleted: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.darkGreen,
  },
  stepBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  stepBadgeTextActive: {
    color: Palette.neutrals.white,
  },
  stepBadgeTextCompleted: {
    color: Palette.primary.darkGreen,
  },
  stepTabText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  stepTabTextActive: {
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  stepTabTextCompleted: {
    color: Palette.primary.darkGreen,
  },
  stepDividerLine: {
    flex: 1,
    height: 1.5,
    backgroundColor: Surface.hairline,
    marginHorizontal: 2,
  },
  stepDividerLineCompleted: {
    backgroundColor: Palette.primary.darkGreen,
  },
});
