import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Link, Stack } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Generic Not-Found Screen for obsolete deep links and unmatched routes.
 */
export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found', headerShown: false }} />
      <View style={styles.container}>
        <View style={styles.card}>
          <Ionicons name="alert-circle-outline" size={48} color={Palette.primary.forestGreen} />
          <Text style={styles.title}>{"This screen doesn't exist."}</Text>
          <Text style={styles.body}>
            The link you followed may be outdated or the page has been moved.
          </Text>
          <Link href="/(app)/(tabs)" style={styles.link}>
            <Text style={styles.linkText}>Go to home screen</Text>
          </Link>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.xl,
    backgroundColor: Palette.primary.darkGreen,
  },
  card: {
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
  link: {
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: SpacingScale.xl,
    paddingVertical: SpacingScale.md,
    borderRadius: 12,
  },
  linkText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: '#FFFFFF',
  },
});
