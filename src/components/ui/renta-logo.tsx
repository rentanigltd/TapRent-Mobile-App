import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { Palette } from '@/constants/theme';

interface RentaLogoProps {
  size?: number;
  color?: string;
}

export const RentaLogo: React.FC<RentaLogoProps> = ({
  size = 48,
  color = Palette.primary.darkGreen,
}) => {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <G stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Roof structure */}
          <Path d="M12 28L32 12L52 28" />
          <Path d="M22 20V15H26" />
          
          {/* Stylized R & keyhole body */}
          <Path d="M25 24V48" />
          <Path d="M25 24H37C42 24 44 27 44 31C44 35 41 38 36 38H25" />
          <Path d="M34 38L44 48" />
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RentaLogo;
