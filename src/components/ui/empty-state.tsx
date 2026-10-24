import { Palette, SpacingScale, Typography } from '@/constants/theme';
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
  iconSize = 48,
  iconColor = Palette.primary.darkGreen,
  iconCircleColor = Palette.primary.paleGreen,
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
  titleStyle,
  subtitleStyle,
}) => {
  return (
    <View style={[styles.emptyContainer, style]}>
      {iconName ? (
        <View style={[styles.emptyIconCircle, { backgroundColor: iconCircleColor }]}>
          <Ionicons name={iconName} size={iconSize} color={iconColor} />
        </View>
      ) : null}

      <Text style={[styles.emptyTitle, titleStyle]}>{title}</Text>

      {subtitle ? (
        <Text style={[styles.emptySubtitle, subtitleStyle]}>{subtitle}</Text>
      ) : null}

      {actionLabel && onAction ? (
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={onAction}
          activeOpacity={0.8}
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
  },
  emptyIconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: SpacingScale.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  actionBtn: {
    marginTop: SpacingScale.lg,
    paddingHorizontal: SpacingScale.xl,
    paddingVertical: SpacingScale.sm,
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 8,
  },
  actionBtnText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
