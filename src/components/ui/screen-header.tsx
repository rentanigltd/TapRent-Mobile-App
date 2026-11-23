import { Palette, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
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

export interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  variant?: 'brand' | 'light';
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  tintColor?: string;
  accessibilityLabel?: string;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  onBack,
  showBack = true,
  rightAction,
  variant = 'brand',
  style,
  titleStyle,
  tintColor,
  accessibilityLabel,
}) => {
  const isLight = variant === 'light';
  const resolvedTint =
    tintColor ?? (isLight ? Palette.neutrals.ink : Palette.neutrals.white);

  return (
    <View
      style={[
        styles.headerBar,
        isLight && styles.headerBarLight,
        style,
      ]}
    >
      {showBack && onBack ? (
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel || 'Go back'}
        >
          <Ionicons name="arrow-back" size={22} color={resolvedTint} />
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}

      <Text
        style={[styles.headerTitle, { color: resolvedTint }, titleStyle]}
        numberOfLines={1}
        ellipsizeMode="tail"
        accessibilityRole="header"
      >
        {title}
      </Text>

      {rightAction ? (
        <View style={styles.rightContainer}>{rightAction}</View>
      ) : (
        <View style={styles.placeholder} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  headerBar: {
    minHeight: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.base,
  },
  headerBarLight: {
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  backButton: {
    padding: SpacingScale.xs,
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P600',
    fontSize: 17,
    textAlign: 'center',
    flex: 1,
  },
  rightContainer: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  placeholder: {
    width: TouchTarget.min,
  },
});
