import { LegalDocTopBar } from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { Radii, Surface } from '@/constants/theme';
import {
  getLegalDocumentAvailability,
  LEGAL_DOC_UNAVAILABLE_BADGE_LABEL,
  LEGAL_DOC_UNAVAILABLE_MESSAGE,
  LEGAL_DOC_UNAVAILABLE_TITLE,
  LEGAL_DOCUMENTS,
} from '@/components/portal/legalDocuments';
import { AppButton } from '@/components/ui/app-button';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const UNAVAILABLE_NOTICE_COPY = {
  title: 'Document generation unavailable',
  message: LEGAL_DOC_UNAVAILABLE_MESSAGE,
} as const;

export default function LegalDocumentTemplatePage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  // Supported templates use their dedicated backend-backed generator screens.
  if (id === '1') {
    return <Redirect href="/(app)/profile/legal-doc/tenancy-agreement" />;
  }
  if (id === '2') {
    return <Redirect href="/(app)/profile/legal-doc/rent-receipt" />;
  }
  if (id === '3') {
    return <Redirect href="/(app)/profile/legal-doc/notice-to-quit" />;
  }
  if (id === '4') {
    return <Redirect href="/(app)/profile/legal-doc/notice-of-owners-intention" />;
  }
  if (id === '5') {
    return <Redirect href="/(app)/profile/legal-doc/property-inventory" />;
  }
  if (id === '6') {
    return <Redirect href="/(app)/profile/legal-doc/guarantor-form" />;
  }
  if (id === '8') {
    return <Redirect href="/(app)/profile/legal-doc/final-notice-to-vacate" />;
  }

  const availability = getLegalDocumentAvailability(id);
  const selectedDoc = LEGAL_DOCUMENTS.find((doc) => doc.id === availability.id);
  const screenTitle = selectedDoc?.title ?? 'Unsupported Document';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <LegalDocTopBar title={screenTitle} onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={styles.noticeCard}
          accessible
          accessibilityRole="alert"
          accessibilityLabel={`${screenTitle}. ${LEGAL_DOC_UNAVAILABLE_TITLE}. ${LEGAL_DOC_UNAVAILABLE_MESSAGE}`}
        >
          <View style={styles.badgeRow}>
            <Ionicons name="time-outline" size={16} color={C.ink} />
            <Text style={styles.badgeText}>{LEGAL_DOC_UNAVAILABLE_BADGE_LABEL}</Text>
          </View>

          <Text style={styles.noticeTitle}>
            {availability.title || UNAVAILABLE_NOTICE_COPY.title}
          </Text>
          <Text style={styles.noticeBody}>{UNAVAILABLE_NOTICE_COPY.message}</Text>

          {selectedDoc ? (
            <View style={styles.docSummaryBox}>
              <Text style={styles.docSummaryLabel}>{selectedDoc.type}</Text>
              <Text style={styles.docSummaryTitle}>{selectedDoc.title}</Text>
              <Text style={styles.docSummaryDesc}>{selectedDoc.description}</Text>
            </View>
          ) : (
            <View style={styles.docSummaryBox}>
              <Text style={styles.docSummaryDesc}>
                No generator template matches this document identifier.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.actionRow}>
          <AppButton
            title="Back to Legal Documents"
            variant="outline"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 40,
    gap: 18,
  },
  noticeCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: 18,
    gap: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.ink,
  },
  noticeTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: C.ink,
  },
  noticeBody: {
    fontFamily: 'P400',
    fontSize: 14,
    lineHeight: 20,
    color: C.muted,
  },
  docSummaryBox: {
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    gap: 4,
  },
  docSummaryLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.muted,
    textTransform: 'uppercase',
  },
  docSummaryTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: C.ink,
  },
  docSummaryDesc: {
    fontFamily: 'P400',
    fontSize: 13,
    lineHeight: 18,
    color: C.muted,
  },
  actionRow: {
    marginTop: 4,
  },
});
