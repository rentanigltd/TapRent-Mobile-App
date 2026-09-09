import { Palette, Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface AuthFooterProps {
  loginText?: string;
  onLoginPress?: () => void;
}

export const AuthFooter: React.FC<AuthFooterProps> = ({
  onLoginPress,
}) => {
  const router = useRouter();

  const handleLogin = () => {
    if (onLoginPress) {
      onLoginPress();
    } else {
      router.push('/(auth)/welcome');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.accountLinkContainer}>
        <Text style={styles.accountLinkPrompt}>Already have an account? </Text>
        <TouchableOpacity onPress={handleLogin}>
          <Text style={styles.accountLinkHighlight}>Log in</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.termsText}>
        By signing up to create an account, I accept the company's{' '}
        <Text style={styles.termsBold}>Terms of Use and Privacy Policies</Text>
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
    marginBottom: 16,
  },
  accountLinkPrompt: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  accountLinkHighlight: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  termsText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 16,
    fontSize: 11,
  },
  termsBold: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
});
