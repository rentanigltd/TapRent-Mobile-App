import { Palette, Radii, SpacingScale, Surface } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export const OtpIllustration: React.FC = () => {
  return (
    <View
      style={styles.outerRing}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.innerEmblem}>
        <Ionicons
          name="shield-checkmark-outline"
          size={34}
          color={Palette.primary.forestGreen}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerRing: {
    width: 88,
    height: 88,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SpacingScale.md,
  },
  innerEmblem: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
