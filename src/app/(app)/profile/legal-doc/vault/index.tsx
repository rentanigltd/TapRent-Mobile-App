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
import Ionicons from '@react-native-vector-icons/ionicons';
import { DocumentVaultList } from '@/components/porter/DocumentVaultList';
import { Palette, SpacingScale, Typography } from '@/constants/theme';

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
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.75}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>

        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Document Vault</Text>
          <Text style={styles.headerSubtitle}>
            Issued receipts, checklists & legal notices
          </Text>
        </View>

        <TouchableOpacity
          style={styles.portalShortcutBtn}
          onPress={() => router.push('/(app)/profile/portal' as any)}
          activeOpacity={0.8}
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
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    backgroundColor: Palette.neutrals.white,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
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
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  portalShortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  portalShortcutText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SpacingScale.md,
    paddingBottom: SpacingScale['2xl'],
  },
});
