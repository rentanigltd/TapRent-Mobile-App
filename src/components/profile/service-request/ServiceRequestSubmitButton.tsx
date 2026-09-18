import { Palette, SpacingScale } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface ServiceRequestSubmitButtonProps {
  isSubmitting: boolean;
  isDisabled: boolean;
  onSubmit: () => void;
}

export function ServiceRequestSubmitButton({
  isSubmitting,
  isDisabled,
  onSubmit,
}: ServiceRequestSubmitButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.submitBtn, isDisabled && styles.submitBtnDisabled]}
      disabled={isDisabled}
      activeOpacity={0.85}
      onPress={onSubmit}
    >
      <Text style={styles.submitBtnText}>
        {isSubmitting ? 'Submitting Request...' : 'Send Request to Artisans'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  submitBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.xs,
    marginBottom: SpacingScale.lg,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.white,
  },
});
