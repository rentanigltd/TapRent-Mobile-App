import { LEGAL_DOCUMENTS, LegalDocDef } from '@/components/portal/legalDocuments';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import { isEligibleForRentReceiptRole } from '@/utils/rentReceiptForm';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function GenerateLegalDocumentScreen() {
  const router = useRouter();
  const { modal } = useToast();
  const accountType = useSelector(selectAccountType);
  const isEligibleForRentReceipt = isEligibleForRentReceiptRole(accountType);

  const handleOpenDocPage = (doc: LegalDocDef) => {
    if (doc.id === '2') {
      if (!isEligibleForRentReceipt) {
        modal.error({
          title: 'Access Restricted',
          message: 'Rent payment receipts can only be issued by Landlord or Agent accounts.',
        });
        return;
      }
      router.push('/(app)/profile/legal-doc/rent-receipt');
      return;
    }

    router.push({
      pathname: '/(app)/profile/legal-doc/[id]',
      params: { id: doc.id },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Generate Legal Document</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.infoBanner}>
          <Ionicons
            name="document-attach-outline"
            size={22}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.infoBannerText}>
            Select a legal document template below to fill in jurisdiction, party
            information, and generate an enforceable digital copy.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Document Templates</Text>

        <View style={styles.docList}>
          {LEGAL_DOCUMENTS.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.docCard}
              activeOpacity={0.8}
              onPress={() => handleOpenDocPage(doc)}
            >
              <View style={styles.docIconBox}>
                <Ionicons
                  name={doc.icon as any}
                  size={24}
                  color={Palette.primary.darkGreen}
                />
              </View>

              <View style={styles.docMeta}>
                <Text style={styles.docTitle}>{doc.title}</Text>
                <Text style={styles.docType}>{doc.type}</Text>
                <Text style={styles.docDesc} numberOfLines={2}>
                  {doc.description}
                </Text>
              </View>

              <View style={styles.generateBadge}>
                <Ionicons
                  name="create-outline"
                  size={16}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.generateBadgeText}>Open</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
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
    fontSize: 18,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: 40,
  },
  infoBanner: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  infoBannerText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.primary.darkGreen,
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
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
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  docIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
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
    fontSize: 14,
  },
  docType: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
    fontSize: 11,
    marginTop: 2,
  },
  docDesc: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 2,
    lineHeight: 14,
  },
  generateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  generateBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
});
