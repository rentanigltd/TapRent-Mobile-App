import { LEGAL_URLS, openLegalUrl } from '@/constants/legalUrls';
import { Palette, SpacingScale, TouchTarget, Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface AuthFooterProps {
  mode?: 'signup' | 'login';
  promptText?: string;
  actionText?: string;
  onActionPress?: () => void;
  onLoginPress?: () => void;
}

export const AuthFooter: React.FC<AuthFooterProps> = ({
  mode = 'signup',
  promptText,
  actionText,
  onActionPress,
  onLoginPress,
}) => {
  const router = useRouter();

  const isLoginMode = mode === 'login';

  const defaultPrompt = isLoginMode ? "Don't have an account? " : 'Already have an account? ';
  const defaultAction = isLoginMode ? 'Sign up' : 'Log in';
  const defaultTarget = isLoginMode ? '/(auth)/signup' : '/(auth)/welcome';
  const resolvedAction = actionText || defaultAction;

  const handlePress = () => {
    if (onActionPress) {
      onActionPress();
    } else if (onLoginPress) {
      onLoginPress();
    } else {
      router.push(defaultTarget as any);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.accountLinkContainer}>
        <Text style={styles.accountLinkPrompt}>{promptText || defaultPrompt}</Text>
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={0.7}
          style={styles.accountLinkButton}
          hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={resolvedAction}
        >
          <Text style={styles.accountLinkHighlight}>{resolvedAction}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.termsText}>
        By signing up to create an account, I accept the company&apos;s{' '}
        <Text
          style={styles.termsBold}
          onPress={() => void openLegalUrl(LEGAL_URLS.terms)}
          accessibilityRole="link"
        >
          Terms of Use
        </Text>
        {' '}and{' '}
        <Text
          style={styles.termsBold}
          onPress={() => void openLegalUrl(LEGAL_URLS.privacy)}
          accessibilityRole="link"
        >
          Privacy Policy
        </Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
  },
  accountLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: SpacingScale.sm,
  },
  accountLinkPrompt: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  accountLinkButton: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xs,
  },
  accountLinkHighlight: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  termsText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    paddingHorizontal: SpacingScale.md,
    lineHeight: 18,
  },
  termsBold: {
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    textDecorationLine: 'underline',
  },
});
