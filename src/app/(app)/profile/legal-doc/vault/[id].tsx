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
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@react-native-vector-icons/ionicons';
import {
  DocumentDetailActionsCard,
  DocumentDetailOverviewCard,
  DocumentDetailPartiesCard,
  DocumentHtmlPreviewModal,
} from '@/components/portal/document-vault';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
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
            accessibilityRole="button"
            accessibilityLabel="Refresh document details"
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
              color={Palette.semantic.error}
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
            canDownloadOrShare={
              !document?.status ||
              ['approved', 'issued', 'stamped', 'completed'].includes(
                String(document.status).toLowerCase()
              )
            }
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
        canDownloadOrShare={
          !document?.status ||
          ['approved', 'issued', 'stamped', 'completed'].includes(
            String(document.status).toLowerCase()
          )
        }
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
  headerSub: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  refreshBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRightSpacer: {
    width: TouchTarget.min,
  },
  scroll: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    padding: SpacingScale.md,
    paddingBottom: SpacingScale['2xl'],
    gap: SpacingScale.md,
  },
  centerState: {
    flex: 1,
    backgroundColor: Surface.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    gap: 10,
  },
  errorIconCircle: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.errorLight,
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
    color: Palette.neutrals.charcoal,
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
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Radii.md,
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
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radii.md,
  },
  secondaryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
});
