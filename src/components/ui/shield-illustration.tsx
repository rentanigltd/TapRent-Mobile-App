import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { Palette } from '@/constants/theme';

interface ShieldIllustrationProps {
  width?: number;
  height?: number;
}

export const ShieldIllustration: React.FC<ShieldIllustrationProps> = ({
  width = 160,
  height = 160,
}) => {
  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height} viewBox="0 0 160 160" fill="none">
        {/* Organic green brush stroke background */}
        <Path
          d="M30 40C20 60 15 90 35 115C55 140 105 145 125 125C145 105 140 60 120 40C100 20 50 20 30 40Z"
          fill="#48A174"
          fillOpacity="0.85"
        />
        <Path
          d="M20 70C15 85 25 110 45 125C65 140 115 130 135 105C150 80 130 45 105 35C80 25 30 45 20 70Z"
          fill="#5CB885"
          fillOpacity="0.7"
        />

        {/* Shield Outline */}
        <G stroke={Palette.primary.darkGreen} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M80 25L42 42V78C42 108 80 135 80 135C80 135 118 108 118 78V42L80 25Z" fill="#FFFFFF" fillOpacity="0.85" />
        </G>

        {/* Outer Shield Inner Line */}
        <Path
          d="M80 32L48 47V78C48 102 80 125 80 125C80 125 112 102 112 78V47L80 32Z"
          stroke={Palette.primary.darkGreen}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Lock Body */}
        <Rect
          x="66"
          y="74"
          width="28"
          height="24"
          rx="4"
          stroke={Palette.primary.darkGreen}
          strokeWidth="3.5"
          fill="#FFFFFF"
        />

        {/* Lock Shackle */}
        <Path
          d="M72 74V66C72 61.5817 75.5817 58 80 58C84.4183 58 88 61.5817 88 66V74"
          stroke={Palette.primary.darkGreen}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Keyhole */}
        <Circle cx="80" cy="83" r="2.5" fill={Palette.primary.darkGreen} />
        <Path d="M80 84.5V89" stroke={Palette.primary.darkGreen} strokeWidth="2.5" strokeLinecap="round" />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
});

export default ShieldIllustration;
