import { Palette, Radii, Surface, TouchTarget, Typography } from '@/constants/theme';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';

interface AppButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'md' | 'sm';
  loading?: boolean;
  disabled?: boolean;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  ...props
}) => {
  const isLightSurface =
    variant === 'outline' || variant === 'secondary' || variant === 'ghost';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        styles.button,
        size === 'sm' && styles.buttonSmall,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'outline' && styles.buttonOutline,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'danger' && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={isLightSurface ? Palette.primary.forestGreen : Palette.neutrals.white}
        />
      ) : (
        <Text
          style={[
            styles.buttonText,
            size === 'sm' && styles.buttonTextSmall,
            isLightSurface && styles.buttonTextBrand,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: Palette.primary.darkGreen,
    width: '100%',
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSmall: {
    minHeight: TouchTarget.min,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  buttonSecondary: {
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  buttonOutline: {
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.primary.forestGreen,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonDanger: {
    backgroundColor: Palette.semantic.error,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    textAlign: 'center',
    flexShrink: 1,
  },
  buttonTextSmall: {
    ...Typography.labelM,
    fontFamily: 'P600',
  },
  buttonTextBrand: {
    color: Palette.primary.darkGreen,
  },
});
