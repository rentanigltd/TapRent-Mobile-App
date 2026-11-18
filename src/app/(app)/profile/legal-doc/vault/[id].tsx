import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import {
  DocumentDetailActionsCard,
  DocumentDetailOverviewCard,
  DocumentDetailPartiesCard,
  DocumentHtmlPreviewModal,
} from '@/components/portal/document-vault';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useDocumentDetail } from '@/hooks/useDocumentDetail';

export default function DocumentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const {
    documentId,
    document,
    typeMeta,
    statusMeta,
    recipientDisplay,
    contentRows,
    isLoadingDetail,
    isFetchingDetail,
    isDetailError,
    detailErrorMessage,
    isNotFoundError,
    isForbiddenError,
    retryDetail,
    isHtmlPreviewVisible,
    sanitizedHtml,
    htmlPreviewError,
    isLoadingHtmlPreview,
    openHtmlPreview,
    closeHtmlPreview,
    retryHtmlPreview,
    isDownloadingPdf,
    isExportingPdf,
    pdfDownloadError,
    savedPdfResult,
    handleDownloadPdf,
    handleExportSavedPdf,
  } = useDocumentDetail(id);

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
          <Text style={styles.headerTitle} numberOfLines={1}>
            Document Details
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {document?.document_number || documentId || 'Document Vault'}
          </Text>
        </View>

        {document ? (
          <TouchableOpacity
            onPress={retryDetail}
            disabled={isFetchingDetail}
            style={styles.refreshBtn}
            activeOpacity={0.75}
          >
            {isFetchingDetail ? (
              <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={18}
                color={Palette.primary.darkGreen}
              />
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.headerRightSpacer} />
        )}
      </View>

      {isLoadingDetail ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
          <Text style={styles.stateTitle}>Loading Document Details...</Text>
          <Text style={styles.stateSubtitle}>
            Retrieving verified document metadata from the Document Vault.
          </Text>
        </View>
      ) : isDetailError || !document ? (
        <View style={styles.centerState}>
          <View style={styles.errorIconCircle}>
            <Ionicons
              name={
                isForbiddenError
                  ? 'lock-closed-outline'
                  : isNotFoundError
                    ? 'document-outline'
                    : 'alert-circle-outline'
              }
              size={34}
              color="#B91C1C"
            />
          </View>
          <Text style={styles.stateTitle}>
            {isForbiddenError
              ? 'Access Restricted'
              : isNotFoundError
                ? 'Document Not Found'
                : 'Unable to Load Document'}
          </Text>
          <Text style={styles.stateSubtitle}>
            {detailErrorMessage ||
              'The requested document could not be retrieved from the Document Vault.'}
          </Text>

          <View style={styles.errorActionsRow}>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <Ionicons
                name="arrow-back-outline"
                size={16}
                color={Palette.neutrals.charcoal}
              />
              <Text style={styles.secondaryBtnText}>Back to Vault</Text>
            </TouchableOpacity>

            {documentId ? (
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={retryDetail}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="refresh-outline"
                  size={16}
                  color={Palette.neutrals.white}
                />
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetchingDetail && !isLoadingDetail}
              onRefresh={retryDetail}
              tintColor={Palette.primary.darkGreen}
              colors={[Palette.primary.darkGreen]}
            />
          }
        >
          <DocumentDetailOverviewCard
            document={document}
            typeMeta={typeMeta}
            statusMeta={statusMeta}
          />

          <DocumentDetailActionsCard
            isLoadingHtmlPreview={isLoadingHtmlPreview}
            onOpenHtmlPreview={openHtmlPreview}
            isDownloadingPdf={isDownloadingPdf}
            isExportingPdf={isExportingPdf}
            pdfDownloadError={pdfDownloadError}
            savedPdfResult={savedPdfResult}
            onDownloadPdf={handleDownloadPdf}
            onExportSavedPdf={() => handleExportSavedPdf()}
          />

          <DocumentDetailPartiesCard
            document={document}
            recipientDisplay={recipientDisplay}
            contentRows={contentRows}
          />
        </ScrollView>
      )}

      <DocumentHtmlPreviewModal
        visible={isHtmlPreviewVisible}
        documentTitle={document?.title || typeMeta.label}
        documentNumber={document?.document_number}
        sanitizedHtml={sanitizedHtml}
        isLoading={isLoadingHtmlPreview}
        errorMessage={htmlPreviewError}
        isDownloadingPdf={isDownloadingPdf}
        onClose={closeHtmlPreview}
        onRetry={retryHtmlPreview}
        onDownloadPdf={handleDownloadPdf}
      />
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
  headerSub: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRightSpacer: {
    width: 38,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SpacingScale.md,
    paddingBottom: SpacingScale['2xl'],
    gap: SpacingScale.md,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    gap: 10,
  },
  errorIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stateTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  stateSubtitle: {
    ...Typography.bodyS,
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  errorActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  secondaryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
});
