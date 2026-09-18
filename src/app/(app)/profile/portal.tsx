import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const LEGAL_DOCUMENTS = [
  { id: '1', title: 'Standard Tenancy Agreement', type: 'PDF Document', icon: 'document-text-outline' },
  { id: '2', title: 'Rent Payment Receipt Generator', type: 'Interactive Form', icon: 'receipt-outline' },
  { id: '3', title: '7-Day Notice to Quit Template', type: 'Legal Notice', icon: 'warning-outline' },
  { id: '4', title: 'Property Condition & Inventory Form', type: 'Checklist', icon: 'clipboard-outline' },
  { id: '5', title: 'Tenant Invitations & Applications', type: 'Management Tool', icon: 'mail-unread-outline' },
];

export default function PortalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ isExternal?: string }>();
  const isExternal = params.isExternal === 'true';
  const { toast, modal } = useToast();

  const handleGenerateDoc = (title: string) => {
    toast.success(`Generated: ${title}`);
  };

  const handleReportAccount = () => {
    modal.error({
      title: 'Report Account',
      message: 'Are you sure you want to flag this account for violation of terms?',
      confirmLabel: 'Submit Report',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        toast.error('Account report submitted to legal review team.');
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Portal</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="shield-checkmark-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Generate Legal Document</Text>

        <View style={styles.docList}>
          {LEGAL_DOCUMENTS.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.docCard}
              activeOpacity={0.8}
              onPress={() => handleGenerateDoc(doc.title)}
            >
              <View style={styles.docIconBox}>
                <Ionicons name={doc.icon as any} size={22} color={Palette.primary.darkGreen} />
              </View>

              <View style={styles.docMeta}>
                <Text style={styles.docTitle}>{doc.title}</Text>
                <Text style={styles.docType}>{doc.type}</Text>
              </View>

              <Ionicons name="download-outline" size={20} color={Palette.primary.darkGreen} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Bottom Red Report Action Button (Only visible for external user views) */}
        {isExternal && (
          <TouchableOpacity
            style={styles.reportAccountBtn}
            activeOpacity={0.85}
            onPress={handleReportAccount}
          >
            <Text style={styles.reportAccountBtnText}>Report Account</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.lg,
    flexGrow: 1,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  docList: {
    gap: SpacingScale.md,
  },
  docCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  docIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docMeta: {
    flex: 1,
  },
  docTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  docType: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 2,
  },
  reportAccountBtn: {
    backgroundColor: Palette.semantic.error,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: SpacingScale.md,
  },
  reportAccountBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
