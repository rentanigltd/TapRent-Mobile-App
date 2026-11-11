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
  LegalReviewDecisionModal,
  LegalReviewHistoryCard,
} from '@/components/legal-review';
import {
  DocumentDetailActionsCard,
  DocumentDetailOverviewCard,
  DocumentDetailPartiesCard,
  DocumentHtmlPreviewModal,
} from '@/components/portal/document-vault';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useLegalReviewDetail } from '@/hooks/useLegalReviewDetail';

export default function LegalReviewDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const {
    accountSessionKey,
    documentId,
    isLegalPractitioner,
    isPractitionerVerified,
    document,
    reviews,
    typeMeta,
    statusMeta,
    recipientDisplay,
    contentRows,
    isEligibleForDecision,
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
    decisionModalMode,
    decisionNotes,
    decisionError,
    decisionSuccessMessage,
    isSubmittingDecision,
    openDecisionModal,
    closeDecisionModal,
    setDecisionNotes,
    handleConfirmDecision,
  } = useLegalReviewDetail(id);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.75}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>

        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Legal Review Details
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {document?.document_number || documentId || 'Legal Review'}
          </Text>
        </View>

        {isLegalPractitioner && document ? (
          <TouchableOpacity
            onPress={retryDetail}
            disabled={isFetchingDetail || isSubmittingDecision}
            style={styles.refreshBtn}
            activeOpacity={0.75}
          >
            {isFetchingDetail ? (
              <ActivityIndicator size="small" color={Palette.neutrals.white} />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={20}
                color={Palette.neutrals.white}
              />
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      {!isLegalPractitioner ? (
        <View style={styles.centerCardWrap}>
          <View style={styles.stateCard}>
            <View style={styles.stateIconCircle}>
              <Ionicons
                name="lock-closed-outline"
                size={28}
                color={Palette.primary.darkGreen}
              />
            </View>
            <Text style={styles.stateTitle}>Access Restricted</Text>
            <Text style={styles.stateMessage}>
              Legal review details and stamping actions are restricted to authenticated Legal Practitioner accounts.
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => router.back()}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>Return to Previous Screen</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : isLoadingDetail ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
          <Text style={styles.loadingTitle}>Loading Legal Review Details...</Text>
          <Text style={styles.loadingSub}>
            Retrieving full document particulars and audit trail.
          </Text>
        </View>
      ) : isDetailError || !document ? (
        <View style={styles.centerCardWrap}>
          <View style={styles.stateCard}>
            <View style={styles.stateIconCircle}>
              <Ionicons
                name={
                  isForbiddenError
                    ? 'lock-closed-outline'
                    : isNotFoundError
                    ? 'document-outline'
                    : 'cloud-offline-outline'
                }
                size={28}
                color={Palette.primary.darkGreen}
              />
            </View>
            <Text style={styles.stateTitle}>
              {isForbiddenError
                ? 'Access Restricted'
                : isNotFoundError
                ? 'Document Not Found'
                : 'Unable to Load Review Details'}
            </Text>
            <Text style={styles.stateMessage}>
              {detailErrorMessage ||
                'We could not load this legal document for review.'}
            </Text>
            {!isNotFoundError && !isForbiddenError && documentId ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={retryDetail}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>Retry</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => router.back()}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>Back to Review Queue</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : (
        <ScrollView
          key={`${accountSessionKey}:${document.id}`}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetchingDetail && !isLoadingDetail}
              onRefresh={retryDetail}
              tintColor={Palette.primary.darkGreen}
            />
          }
        >
          {decisionSuccessMessage ? (
            <View style={styles.successBanner}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.successBannerText}>
                {decisionSuccessMessage}
              </Text>
            </View>
          ) : null}

          {isPractitionerVerified === false ? (
            <View style={styles.warningBanner}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={Palette.semantic.warning}
              />
              <Text style={styles.warningBannerText}>
                Your Legal Practitioner profile is currently marked unverified by the backend. Backend authorization may reject approval/stamping until verified.
              </Text>
            </View>
          ) : null}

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
            onExportSavedPdf={handleExportSavedPdf}
          />

          <DocumentDetailPartiesCard
            document={document}
            recipientDisplay={recipientDisplay}
            contentRows={contentRows}
          />

          <LegalReviewHistoryCard reviews={reviews} />

          {/* Decision Controls */}
          <View style={styles.decisionCard}>
            <View style={styles.decisionHeaderRow}>
              <Ionicons
                name="document-text-outline"
                size={18}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.decisionTitle}>Practitioner Decision</Text>
            </View>

            {isEligibleForDecision ? (
              <>
                <Text style={styles.decisionSub}>
                  Review the statutory notice particulars and HTML preview carefully before approving & stamping or requesting changes.
                </Text>

                <View style={styles.decisionButtonsCol}>
                  <TouchableOpacity
                    style={[
                      styles.approveBtn,
                      isSubmittingDecision && styles.btnDisabled,
                    ]}
                    onPress={() => openDecisionModal('approve')}
                    disabled={isSubmittingDecision}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="checkmark-done-outline"
                      size={18}
                      color={Palette.neutrals.white}
                    />
                    <Text style={styles.approveBtnText}>
                      Approve & Stamp Document
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.disapproveBtn,
                      isSubmittingDecision && styles.btnDisabled,
                    ]}
                    onPress={() => openDecisionModal('disapprove')}
                    disabled={isSubmittingDecision}
                    activeOpacity={0.82}
                  >
                    <Ionicons
                      name="close-circle-outline"
                      size={18}
                      color={Palette.semantic.error}
                    />
                    <Text style={styles.disapproveBtnText}>
                      Disapprove & Request Changes
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <View style={styles.alreadyReviewedBox}>
                <Ionicons
                  name="lock-closed-outline"
                  size={16}
                  color={Palette.neutrals.ash}
                />
                <Text style={styles.alreadyReviewedText}>
                  Current status is “{statusMeta.label}”. Only documents with status “Pending Legal Review” are eligible for approval or disapproval actions.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}

      <DocumentHtmlPreviewModal
        visible={isHtmlPreviewVisible}
        documentTitle={document?.title}
        documentNumber={document?.document_number}
        sanitizedHtml={sanitizedHtml}
        isLoading={isLoadingHtmlPreview}
        errorMessage={htmlPreviewError}
        isDownloadingPdf={isDownloadingPdf}
        onClose={closeHtmlPreview}
        onRetry={retryHtmlPreview}
        onDownloadPdf={handleDownloadPdf}
      />

      <LegalReviewDecisionModal
        mode={decisionModalMode}
        documentNumber={document?.document_number}
        documentTitle={document?.title}
        notes={decisionNotes}
        errorMessage={decisionError}
        isSubmitting={isSubmittingDecision}
        onChangeNotes={setDecisionNotes}
        onCancel={closeDecisionModal}
        onConfirm={handleConfirmDecision}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    backgroundColor: Palette.primary.darkGreen,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    marginHorizontal: 8,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 17,
    color: Palette.neutrals.white,
  },
  headerSub: {
    ...Typography.caption,
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 36,
  },
  scroll: {
    flex: 1,
    backgroundColor: '#F7F9F7',
  },
  scrollContent: {
    padding: SpacingScale.md,
    gap: 14,
    paddingBottom: SpacingScale['2xl'],
  },
  centerState: {
    flex: 1,
    backgroundColor: '#F7F9F7',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    gap: 10,
  },
  loadingTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  loadingSub: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  centerCardWrap: {
    flex: 1,
    backgroundColor: '#F7F9F7',
    padding: SpacingScale.md,
    justifyContent: 'center',
  },
  stateCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.xl,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    gap: 10,
  },
  stateIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  stateMessage: {
    ...Typography.bodyS,
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 19,
  },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
  },
  primaryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  successBannerText: {
    flex: 1,
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Palette.semantic.warningBg,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.semantic.warningBorder,
  },
  warningBannerText: {
    flex: 1,
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ink,
    lineHeight: 17,
  },
  decisionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 10,
  },
  decisionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  decisionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  decisionSub: {
    ...Typography.caption,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.neutrals.charcoal,
  },
  decisionButtonsCol: {
    gap: 10,
    marginTop: 4,
  },
  approveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 13,
    borderRadius: 12,
  },
  approveBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  disapproveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    paddingVertical: 13,
    borderRadius: 12,
  },
  disapproveBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.semantic.error,
  },
  btnDisabled: {
    opacity: 0.65,
  },
  alreadyReviewedBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 12,
  },
  alreadyReviewedText: {
    flex: 1,
    ...Typography.caption,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.neutrals.ash,
  },
});
