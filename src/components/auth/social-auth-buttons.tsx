import { Palette, Radii, SpacingScale, Surface, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SocialAuthButtonsProps {
  onApplePress: () => void;
  onGooglePress: () => void;
  dividerText?: string;
}

export const SocialAuthButtons: React.FC<SocialAuthButtonsProps> = ({
  onApplePress,
  onGooglePress,
  dividerText = 'Or fill details manually',
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.socialButton}
        activeOpacity={0.8}
        onPress={onApplePress}
        accessibilityRole="button"
        accessibilityLabel="Continue with Apple"
      >
        <Ionicons
          name="logo-apple"
          size={20}
          color={Palette.neutrals.ink}
          style={styles.socialIcon}
        />
        <Text style={styles.socialButtonText}>Continue with Apple</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.socialButton}
        activeOpacity={0.8}
        onPress={onGooglePress}
        accessibilityRole="button"
        accessibilityLabel="Continue with Google"
      >
        <Ionicons
          name="logo-google"
          size={19}
          color={Palette.neutrals.ink}
          style={styles.socialIcon}
        />
        <Text style={styles.socialButtonText}>Continue with Google</Text>
      </TouchableOpacity>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>{dividerText}</Text>
        <View style={styles.dividerLine} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    width: '100%',
    minHeight: 48,
    paddingVertical: SpacingScale.md,
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
    marginBottom: SpacingScale.sm,
  },
  socialIcon: {
    marginRight: SpacingScale.sm,
  },
  socialButtonText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: SpacingScale.base,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Surface.hairline,
  },
  dividerText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    paddingHorizontal: SpacingScale.sm,
  },
});
