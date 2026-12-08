import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { SavedVaultDocumentPdfResult } from '@/utils/documentVault';

export interface DocumentDetailActionsCardProps {
  isLoadingHtmlPreview: boolean;
  onOpenHtmlPreview: () => void;
  isDownloadingPdf: boolean;
  isExportingPdf: boolean;
  pdfDownloadError: string | null;
  savedPdfResult: SavedVaultDocumentPdfResult | null;
  onDownloadPdf: () => void;
  onExportSavedPdf: () => void;
  canDownloadOrShare?: boolean;
}

export const DocumentDetailActionsCard = React.memo(
  function DocumentDetailActionsCard({
    isLoadingHtmlPreview,
    onOpenHtmlPreview,
    isDownloadingPdf,
    isExportingPdf,
    pdfDownloadError,
    savedPdfResult,
    onDownloadPdf,
    onExportSavedPdf,
    canDownloadOrShare = true,
  }: DocumentDetailActionsCardProps) {
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Ionicons
            name="document-attach-outline"
            size={18}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.title}>Document Preview & Official PDF</Text>
        </View>

        <Text style={styles.subtitle}>
          Preview the formatted legal document directly in the app or download the
          official A4 PDF to your device.
        </Text>

        {!canDownloadOrShare && (
          <View
            style={{
              backgroundColor: Palette.accent.paleGold,
              borderWidth: 1,
              borderColor: Palette.semantic.warningBorder,
              borderRadius: 10,
              padding: 12,
              marginBottom: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Ionicons name="lock-closed-outline" size={16} color={Palette.accent.darkGold} />
            <Text style={{ flex: 1, fontSize: 12, fontFamily: 'P500', color: Palette.accent.darkGold }}>
              Download and sharing are locked until this document is reviewed, approved, and stamped by a legal practitioner.
            </Text>
          </View>
        )}

        <View style={styles.buttonsCol}>
          {canDownloadOrShare && (
          <TouchableOpacity
            style={[
              styles.primaryBtn,
              isDownloadingPdf && styles.buttonDisabled,
            ]}
            onPress={onDownloadPdf}
            disabled={isDownloadingPdf}
            activeOpacity={0.82}
          >
            {isDownloadingPdf ? (
              <>
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
                <Text style={styles.primaryBtnText}>
                  Downloading Official PDF...
                </Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="download-outline"
                  size={18}
                  color={Palette.neutrals.white}
                />
                <Text style={styles.primaryBtnText}>
                  Download Official PDF
                </Text>
              </>
            )}
          </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.secondaryBtn,
              isLoadingHtmlPreview && styles.buttonDisabled,
            ]}
            onPress={onOpenHtmlPreview}
            disabled={isLoadingHtmlPreview}
            activeOpacity={0.8}
          >
            {isLoadingHtmlPreview ? (
              <>
                <ActivityIndicator
                  size="small"
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.secondaryBtnText}>
                  Loading HTML Preview...
                </Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="eye-outline"
                  size={18}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.secondaryBtnText}>
                  Preview Document HTML
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {pdfDownloadError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
            <Text style={styles.errorText}>{pdfDownloadError}</Text>
            <TouchableOpacity
              onPress={onDownloadPdf}
              style={styles.retryChip}
              activeOpacity={0.75}
            >
              <Text style={styles.retryChipText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {savedPdfResult ? (
          <View style={styles.savedPdfBox}>
            <View style={styles.savedPdfInfo}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color="#047857"
              />
              <View style={styles.savedPdfTextCol}>
                <Text style={styles.savedPdfTitle} numberOfLines={1}>
                  {savedPdfResult.fileName}
                </Text>
                <Text style={styles.savedPdfSub}>
                  Saved locally ({Math.max(1, Math.round(savedPdfResult.byteLength / 1024))} KB)
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.shareSavedBtn}
              onPress={onExportSavedPdf}
              disabled={isExportingPdf}
              activeOpacity={0.8}
            >
              <Ionicons
                name="share-outline"
                size={15}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.shareSavedBtnText}>
                {isExportingPdf ? 'Opening...' : 'Share / Save'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  subtitle: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
    lineHeight: 18,
  },
  buttonsCol: {
    gap: 10,
    marginTop: 2,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  primaryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  secondaryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },
  errorText: {
    ...Typography.caption,
    fontSize: 11,
    color: '#B91C1C',
    flex: 1,
    lineHeight: 16,
  },
  retryChip: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  retryChipText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: '#B91C1C',
  },
  savedPdfBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    padding: 12,
  },
  savedPdfInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  savedPdfTextCol: {
    flex: 1,
    gap: 2,
  },
  savedPdfTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 12,
    color: '#065F46',
  },
  savedPdfSub: {
    ...Typography.caption,
    fontSize: 10,
    color: '#047857',
  },
  shareSavedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  shareSavedBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
});
