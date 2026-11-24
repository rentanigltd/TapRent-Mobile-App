import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Link, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Generic Not-Found Screen for obsolete deep links and unmatched routes.
 */
export default function NotFoundScreen() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: 'Not Found', headerShown: false }} />
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Ionicons name="alert-circle-outline" size={36} color={Palette.primary.darkGreen} />
          </View>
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
    backgroundColor: Surface.canvas,
  },
  card: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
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
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SpacingScale.lg,
  },
  link: {
    backgroundColor: Palette.primary.darkGreen,
    minHeight: TouchTarget.min,
    paddingHorizontal: SpacingScale.xl,
    paddingVertical: SpacingScale.md,
    borderRadius: Radii.md,
  },
  linkText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
