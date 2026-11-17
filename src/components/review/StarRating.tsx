import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  color?: string;
  emptyColor?: string;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  style?: object;
}

export function StarRating({
  rating,
  maxStars = 5,
  size = 18,
  color = '#F59E0B',
  emptyColor = Palette.neutrals.fog,
  interactive = false,
  onRate,
  style,
}: StarRatingProps) {
  const clampedRating = Math.min(Math.max(rating || 0, 0), maxStars);
  const stars = [];

  for (let i = 1; i <= maxStars; i++) {
    const filled = clampedRating >= i;
    const halfFilled = !filled && clampedRating >= i - 0.5;

    const iconName = filled
      ? 'star'
      : halfFilled
        ? 'star-half'
        : 'star-outline';

    const iconColor = filled || halfFilled ? color : emptyColor;

    const star = (
      <TouchableOpacity
        key={i}
        disabled={!interactive}
        onPress={() => onRate?.(i)}
        activeOpacity={interactive ? 0.6 : 1}
        style={styles.starTouchable}
      >
        <Ionicons name={iconName} size={size} color={iconColor} />
      </TouchableOpacity>
    );

    stars.push(star);
  }

  return <View style={[styles.container, style]}>{stars}</View>;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starTouchable: {
    paddingHorizontal: 1,
  },
});
