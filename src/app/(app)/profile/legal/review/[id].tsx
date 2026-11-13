import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Safe fallback for deprecated/removed Legal Document Review detail route.
 * Redirects deep links to the main application screens.
 */
export default function RemovedLegalReviewDetailScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/(app)/(tabs)');
    }, 1500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.content}>
        <Ionicons name="document-text-outline" size={48} color={Palette.primary.forestGreen} />
        <Text style={styles.title}>Admin Platform Feature</Text>
        <Text style={styles.body}>
          Document review and approval actions are managed through the web Admin Portal and are not available in the mobile application.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace('/(app)/(tabs)')}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Return Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.lg,
  },
  content: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.xs,
    textAlign: 'center',
  },
  body: {
    ...Typography.bodyM,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SpacingScale.lg,
  },
  button: {
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: SpacingScale.xl,
    paddingVertical: SpacingScale.md,
    borderRadius: 12,
  },
  buttonText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: '#FFFFFF',
  },
});
