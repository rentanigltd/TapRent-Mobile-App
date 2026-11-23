import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

export interface EmptyStateProps {
  iconName?: React.ComponentProps<typeof Ionicons>['name'];
  iconSize?: number;
  iconColor?: string;
  iconCircleColor?: string;
  variant?: 'empty' | 'error';
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  iconName = 'alert-circle-outline',
  iconSize = 30,
  iconColor,
  iconCircleColor,
  variant = 'empty',
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
  titleStyle,
  subtitleStyle,
}) => {
  const isError = variant === 'error';
  const resolvedIconColor =
    iconColor ?? (isError ? Palette.semantic.error : Palette.primary.forestGreen);
  const resolvedCircleColor =
    iconCircleColor ?? (isError ? Palette.semantic.errorLight : Surface.tint);

  return (
    <View style={[styles.emptyContainer, style]}>
      {iconName ? (
        <View style={[styles.emptyIconCircle, { backgroundColor: resolvedCircleColor }]}>
          <Ionicons name={iconName} size={iconSize} color={resolvedIconColor} />
        </View>
      ) : null}

      <Text style={[styles.emptyTitle, isError && styles.errorTitle, titleStyle]}>
        {title}
      </Text>

      {subtitle ? (
        <Text style={[styles.emptySubtitle, subtitleStyle]}>{subtitle}</Text>
      ) : null}

      {actionLabel && onAction ? (
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={onAction}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.actionBtnText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    paddingVertical: SpacingScale['2xl'],
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.base,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: SpacingScale.xs,
    textAlign: 'center',
  },
  errorTitle: {
    color: Palette.semantic.error,
  },
  emptySubtitle: {
    ...Typography.bodyM,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
  actionBtn: {
    marginTop: SpacingScale.lg,
    paddingHorizontal: SpacingScale.xl,
    paddingVertical: 11,
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: Radii.md,
  },
  actionBtnText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
