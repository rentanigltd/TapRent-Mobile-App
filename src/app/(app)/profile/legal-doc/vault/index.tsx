import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@react-native-vector-icons/ionicons';
import { DocumentVaultList } from '@/components/porter/DocumentVaultList';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';

export default function DocumentVaultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    document_type?: string;
    tenancy_id?: string;
  }>();

  const initialDocumentType =
    typeof params.document_type === 'string' ? params.document_type : '';
  const initialTenancyId =
    typeof params.tenancy_id === 'string' ? params.tenancy_id : '';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>

        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle} numberOfLines={1}>Document Vault</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            Issued receipts, checklists & legal notices
          </Text>
        </View>

        <TouchableOpacity
          style={styles.portalShortcutBtn}
          onPress={() => router.push('/(app)/profile/portal' as any)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Open Legal Document Templates"
        >
          <Ionicons
            name="add-circle-outline"
            size={16}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.portalShortcutText}>Templates</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <DocumentVaultList
          initialDocumentType={initialDocumentType}
          initialTenancyId={initialTenancyId}
          onOpenGeneratorPortal={() => router.push('/(app)/profile/portal' as any)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 8,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    gap: 8,
  },
  backBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    gap: 1,
  },
  headerTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  headerSubtitle: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  portalShortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    gap: 4,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.sm,
  },
  portalShortcutText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  scroll: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    padding: SpacingScale.md,
    paddingBottom: SpacingScale['2xl'],
  },
});
