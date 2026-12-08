import React from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { isAllowedPreviewNavigationUrl } from '@/utils/documentVault';

export interface DocumentHtmlPreviewModalProps {
  visible: boolean;
  documentTitle?: string;
  documentNumber?: string;
  sanitizedHtml: string;
  isLoading: boolean;
  errorMessage: string | null;
  isDownloadingPdf: boolean;
  canDownloadOrShare?: boolean;
  onClose: () => void;
  onRetry: () => void;
  onDownloadPdf: () => void;
}

export const DocumentHtmlPreviewModal = React.memo(
  function DocumentHtmlPreviewModal({
    visible,
    documentTitle,
    documentNumber,
    sanitizedHtml,
    isLoading,
    errorMessage,
    isDownloadingPdf,
    canDownloadOrShare = true,
    onClose,
    onRetry,
    onDownloadPdf,
  }: DocumentHtmlPreviewModalProps) {
    const nonSelectableHtml = sanitizedHtml
      ? `<style>html, body, * { -webkit-user-select: none !important; user-select: none !important; -webkit-touch-callout: none !important; }</style>${sanitizedHtml}`
      : '';
    return (
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.75}
            >
              <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
            </TouchableOpacity>

            <View style={styles.headerTitleCol}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {documentTitle || 'Document HTML Preview'}
              </Text>
              {documentNumber ? (
                <Text style={styles.headerSub} numberOfLines={1}>
                  {documentNumber} • Read-Only Vault Preview
                </Text>
              ) : (
                <Text style={styles.headerSub}>Read-Only Vault Preview</Text>
              )}
            </View>

            {canDownloadOrShare && (
              <TouchableOpacity
                style={[
                  styles.pdfActionBtn,
                  isDownloadingPdf && styles.pdfActionBtnDisabled,
                ]}
                onPress={onDownloadPdf}
                disabled={isDownloadingPdf}
                activeOpacity={0.8}
              >
                {isDownloadingPdf ? (
                  <ActivityIndicator size="small" color={Palette.neutrals.white} />
                ) : (
                  <>
                    <Ionicons
                      name="download-outline"
                      size={15}
                      color={Palette.neutrals.white}
                    />
                    <Text style={styles.pdfActionText}>PDF</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.body}>
            {isLoading ? (
              <View style={styles.centerState}>
                <ActivityIndicator
                  size="large"
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.stateTitle}>Loading HTML Preview...</Text>
                <Text style={styles.stateSubtitle}>
                  Retrieving formatted document HTML from the Document Vault.
                </Text>
              </View>
            ) : errorMessage ? (
              <View style={styles.centerState}>
                <View style={styles.errorIconCircle}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={32}
                    color="#B91C1C"
                  />
                </View>
                <Text style={styles.stateTitle}>Preview Unavailable</Text>
                <Text style={styles.stateSubtitle}>{errorMessage}</Text>
                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={onRetry}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={16}
                    color={Palette.neutrals.white}
                  />
                  <Text style={styles.retryBtnText}>Retry Preview</Text>
                </TouchableOpacity>
              </View>
            ) : sanitizedHtml ? (
              <>
                <View style={styles.previewHintBar}>
                  <Ionicons name="resize-outline" size={13} color={Palette.primary.darkGreen} />
                  <Text style={styles.previewHintText}>
                    Scroll horizontally or pinch to zoom for full tables, or tap PDF to download.
                  </Text>
                </View>
                <WebView
                  originWhitelist={['about:blank', 'about:srcdoc']}
                  source={{ html: nonSelectableHtml, baseUrl: 'about:blank' }}
                  javaScriptEnabled={false}
                  domStorageEnabled={false}
                  allowFileAccess={false}
                  allowUniversalAccessFromFileURLs={false}
                  setSupportMultipleWindows={false}
                  scalesPageToFit
                  nestedScrollEnabled
                  onShouldStartLoadWithRequest={(request) =>
                    isAllowedPreviewNavigationUrl(request.url)
                  }
                  style={styles.webView}
                  showsVerticalScrollIndicator
                  showsHorizontalScrollIndicator
                />
              </>
            ) : (
              <View style={styles.centerState}>
                <Text style={styles.stateTitle}>Empty HTML Document</Text>
                <Text style={styles.stateSubtitle}>
                  No previewable HTML content was returned for this document.
                </Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
    gap: 10,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  headerSub: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  pdfActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  pdfActionBtnDisabled: {
    opacity: 0.65,
  },
  pdfActionText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.neutrals.white,
  },
  body: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  previewHintBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 7,
    backgroundColor: Palette.primary.paleGreen,
    borderBottomWidth: 1,
    borderBottomColor: '#DCFCE7',
  },
  previewHintText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.primary.darkGreen,
    flex: 1,
  },
  webView: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    gap: 10,
  },
  errorIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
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
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 6,
  },
  retryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.white,
  },
});

