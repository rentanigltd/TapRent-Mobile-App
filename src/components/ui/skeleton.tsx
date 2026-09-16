import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, ViewStyle } from 'react-native';

interface SkeletonProps {
  width?: number | `${number}%` | 'auto';
  height?: number | `${number}%`;
  circle?: boolean;
  style?: StyleProp<ViewStyle>;
  skeletonStyle?: StyleProp<ViewStyle>;
  animation?: 'wave' | 'pulse' | 'none';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  circle = false,
  style,
  skeletonStyle,
}) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  const circleStyle: ViewStyle = circle
    ? {
        width: typeof width === 'number' ? width : 40,
        height: typeof height === 'number' ? height : 40,
        borderRadius: (typeof width === 'number' ? width : 40) / 2,
      }
    : {};

  return (
    <Animated.View
      style={[
        styles.skeleton,
        width !== undefined ? ({ width } as ViewStyle) : null,
        height !== undefined ? ({ height } as ViewStyle) : null,
        circleStyle,
        style,
        skeletonStyle,
        { opacity },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
  },
});
