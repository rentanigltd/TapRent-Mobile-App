import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { formatByteSize, SavedBlankInventoryPdfResult } from '@/utils/propertyInventoryForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface PropertyInventoryIntroHeaderProps {
  submitError: string | null;
  isDownloadingBlankPdf: boolean;
  blankPdfError: string | null;
  savedBlankPdf: SavedBlankInventoryPdfResult | null;
  blankPdfExportMessage: string | null;
  isExportingBlankPdf: boolean;
  onDownloadBlankPdf: () => void;
  onExportSavedBlankPdf: () => void;
}

export function PropertyInventoryIntroHeader({
  submitError,
  isDownloadingBlankPdf,
  blankPdfError,
  savedBlankPdf,
  blankPdfExportMessage,
  isExportingBlankPdf,
  onDownloadBlankPdf,
  onExportSavedBlankPdf,
}: PropertyInventoryIntroHeaderProps) {
  const exportActionLabel =
    Platform.OS === 'ios'
      ? 'Share / Save PDF to Files'
      : 'Save PDF to Device Folder';

  return (
    <>
      {Boolean(submitError) && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color={C.error} />
          <Text style={styles.errorBannerText}>{submitError}</Text>
        </View>
      )}

      <View style={styles.pageIntro}>
        <View style={styles.introTopline}>
          <Ionicons name="clipboard-outline" size={16} color={C.green} />
          <Text style={styles.eyebrow}>PROPERTY INVENTORY</Text>
        </View>
        <Text style={styles.pageTitle}>Property condition checklist</Text>
        <Text style={styles.pageDescription}>
          Generate an official vaulted inventory checklist or download a printable 4-page blank A4 PDF for physical walk-throughs.
        </Text>
        <View style={styles.introDivider} />
        <View style={styles.formMetaRow}>
          <Ionicons name="shield-checkmark-outline" size={15} color={C.muted} />
          <Text style={styles.formMetaText}>
            Vaulted checklists receive an official DOC-YYYY-INV number
          </Text>
        </View>
      </View>

      {/* Printable 4-page A4 Blank PDF Direct Download Card */}
      <View style={localStyles.blankPdfCard}>
        <View style={localStyles.blankPdfHeader}>
          <View style={localStyles.blankPdfIconBox}>
            <Ionicons name="document-text-outline" size={18} color={C.green} />
          </View>
          <View style={localStyles.blankPdfTextWrap}>
            <Text style={localStyles.blankPdfTitle}>
              Printable 4-page A4 blank checklist
            </Text>
            <Text style={localStyles.blankPdfDesc}>
              Direct PDF download with write-in lines and checkboxes for offline walk-through inspections (does not create a new vault record).
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            localStyles.downloadBtn,
            isDownloadingBlankPdf && localStyles.downloadBtnDisabled,
          ]}
          onPress={onDownloadBlankPdf}
          disabled={isDownloadingBlankPdf}
          activeOpacity={0.82}
          accessibilityRole="button"
          accessibilityLabel="Download Blank Inventory PDF"
          accessibilityState={{ disabled: isDownloadingBlankPdf, busy: isDownloadingBlankPdf }}
        >
          {isDownloadingBlankPdf ? (
            <>
              <ActivityIndicator size="small" color={C.green} />
              <Text style={localStyles.downloadBtnText}>Downloading blank PDF...</Text>
            </>
          ) : (
            <>
              <Ionicons name="download-outline" size={17} color={C.green} />
              <Text style={localStyles.downloadBtnText}>
                Download Blank Inventory PDF
              </Text>
            </>
          )}
        </TouchableOpacity>

        {Boolean(blankPdfError) && (
          <View style={localStyles.inlineErrorBox}>
            <Ionicons name="alert-circle-outline" size={16} color={C.error} />
            <Text style={localStyles.inlineErrorText}>{blankPdfError}</Text>
          </View>
        )}

        {savedBlankPdf && (
          <View style={localStyles.savedPdfBanner}>
            <View style={localStyles.savedPdfInfoRow}>
              <Ionicons name="checkmark-circle" size={18} color={C.green} />
              <View style={{ flex: 1 }}>
                <Text style={localStyles.savedPdfTitle}>
                  Saved {savedBlankPdf.fileName} ({formatByteSize(savedBlankPdf.byteLength)})
                </Text>
                <Text style={localStyles.savedPdfSubtitle}>
                  Verified PDF saved to app document storage. Use the action below to share or save a copy to your device files.
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={localStyles.exportBtn}
              onPress={onExportSavedBlankPdf}
              disabled={isExportingBlankPdf}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel={exportActionLabel}
            >
              {isExportingBlankPdf ? (
                <ActivityIndicator size="small" color={C.paper} />
              ) : (
                <>
                  <Ionicons
                    name={Platform.OS === 'ios' ? 'share-outline' : 'folder-open-outline'}
                    size={16}
                    color={C.paper}
                  />
                  <Text style={localStyles.exportBtnText}>{exportActionLabel}</Text>
                </>
              )}
            </TouchableOpacity>

            {Boolean(blankPdfExportMessage) && (
              <Text style={localStyles.exportFeedbackText}>{blankPdfExportMessage}</Text>
            )}
          </View>
        )}
      </View>
    </>
  );
}

const localStyles = StyleSheet.create({
  blankPdfCard: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 16,
    backgroundColor: C.canvas,
    marginBottom: 22,
    gap: 12,
  },
  blankPdfHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  blankPdfIconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: C.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blankPdfTextWrap: {
    flex: 1,
    gap: 4,
  },
  blankPdfTitle: {
    fontFamily: 'P600',
    fontSize: 13,
    color: C.ink,
    lineHeight: 19,
  },
  blankPdfDesc: {
    fontFamily: 'P400',
    fontSize: 12,
    color: C.muted,
    lineHeight: 18,
  },
  downloadBtn: {
    minHeight: 42,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: C.green,
    backgroundColor: C.paper,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  downloadBtnDisabled: {
    opacity: 0.6,
  },
  downloadBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.green,
  },
  inlineErrorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: C.errorBg,
    borderRadius: 8,
    padding: 10,
  },
  inlineErrorText: {
    fontFamily: 'P500',
    fontSize: 11,
    color: C.error,
    flex: 1,
    lineHeight: 16,
  },
  savedPdfBanner: {
    backgroundColor: C.tint,
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  savedPdfInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  savedPdfTitle: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.ink,
    lineHeight: 18,
  },
  savedPdfSubtitle: {
    fontFamily: 'P400',
    fontSize: 11,
    color: C.muted,
    lineHeight: 16,
    marginTop: 2,
  },
  exportBtn: {
    minHeight: 38,
    borderRadius: 8,
    backgroundColor: C.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  exportBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.paper,
  },
  exportFeedbackText: {
    fontFamily: 'P500',
    fontSize: 11,
    color: C.green,
    lineHeight: 16,
  },
});

