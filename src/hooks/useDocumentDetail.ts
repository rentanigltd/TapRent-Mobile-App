import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useToast } from '@omnitoast/native';
import {
  extractDocumentVaultErrorMessage,
  useGetDocumentByIdQuery,
  useLazyGetDocumentHtmlQuery,
} from '@/services/documentsApi';
import { RootState } from '@/store';
import { VaultDocument } from '@/types/documents';
import {
  downloadAndSaveVaultDocumentPdf,
  exportSavedVaultDocumentPdf,
  extractDocumentContentSummaryRows,
  getDocumentStatusMeta,
  getDocumentTypeMeta,
  resolveRecipientDisplay,
  SavedVaultDocumentPdfResult,
  validateHtmlPreviewResponse,
} from '@/utils/documentVault';

export function useDocumentDetail(rawDocumentId?: string | string[] | null) {
  const { toast } = useToast();

  const normalizedDocumentId = useMemo(() => {
    const candidate = Array.isArray(rawDocumentId) ? rawDocumentId[0] : rawDocumentId;
    if (typeof candidate !== 'string') {
      return '';
    }
    try {
      return decodeURIComponent(candidate.trim());
    } catch {
      return candidate.trim();
    }
  }, [rawDocumentId]);

  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);

  const accountSessionKey = useMemo(() => {
    if (!isAuthenticated || !token) {
      return 'unauthenticated';
    }
    const userId = user?.id || 'unknown-user';
    const role = user?.activeRole || user?.accountType || 'default-role';
    const tokenSuffix = token.slice(-12);
    return `${userId}:${role}:${tokenSuffix}`;
  }, [isAuthenticated, token, user?.id, user?.activeRole, user?.accountType]);

  const contextKey = `${accountSessionKey}::${normalizedDocumentId || 'no-id'}`;
  const activeContextKeyRef = useRef<string>(contextKey);

  const [isHtmlPreviewVisible, setIsHtmlPreviewVisible] = useState<boolean>(false);
  const [sanitizedHtml, setSanitizedHtml] = useState<string>('');
  const [htmlPreviewError, setHtmlPreviewError] = useState<string | null>(null);
  const [isLoadingHtmlPreview, setIsLoadingHtmlPreview] = useState<boolean>(false);

  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfDownloadError, setPdfDownloadError] = useState<string | null>(null);
  const [savedPdfResult, setSavedPdfResult] = useState<SavedVaultDocumentPdfResult | null>(null);

  const downloadInFlightRef = useRef<boolean>(false);

  // Reset all transient preview/download state when account session or document ID changes
  useEffect(() => {
    if (activeContextKeyRef.current !== contextKey) {
      activeContextKeyRef.current = contextKey;
      setIsHtmlPreviewVisible(false);
      setSanitizedHtml('');
      setHtmlPreviewError(null);
      setIsLoadingHtmlPreview(false);
      setIsDownloadingPdf(false);
      setIsExportingPdf(false);
      setPdfDownloadError(null);
      setSavedPdfResult(null);
      downloadInFlightRef.current = false;
    }
  }, [contextKey]);

  const shouldSkipDetail = !isAuthenticated || !token || normalizedDocumentId.length === 0;

  const {
    data: detailResponse,
    error: detailError,
    isLoading: isLoadingDetail,
    isFetching: isFetchingDetail,
    isError: isDetailError,
    refetch: refetchDetail,
  } = useGetDocumentByIdQuery(normalizedDocumentId, {
    skip: shouldSkipDetail,
  });

  const [triggerGetDocumentHtml] = useLazyGetDocumentHtmlQuery();

  const document = useMemo<VaultDocument | null>(() => {
    if (shouldSkipDetail) {
      return null;
    }
    const doc = detailResponse?.data;
    if (!doc || typeof doc.id !== 'string' || !doc.id.trim()) {
      return null;
    }
    return doc;
  }, [detailResponse?.data, shouldSkipDetail]);

  const detailStatusCode = useMemo<number | null>(() => {
    if (!detailError || typeof detailError !== 'object') {
      return null;
    }
    const status = (detailError as Record<string, unknown>).status;
    return typeof status === 'number' ? status : null;
  }, [detailError]);

  const isNotFoundError = detailStatusCode === 404;
  const isForbiddenError = detailStatusCode === 403 || detailStatusCode === 401;

  const detailErrorMessage = useMemo<string | null>(() => {
    if (!normalizedDocumentId) {
      return 'Document ID is missing or invalid.';
    }
    if (!isDetailError && detailResponse && detailResponse.success === false) {
      return detailResponse.error || detailResponse.message || 'Unable to retrieve document details.';
    }
    if (!isDetailError || !detailError) {
      return null;
    }
    if (isNotFoundError) {
      return extractDocumentVaultErrorMessage(
        detailError,
        'This document could not be found in your Document Vault.'
      );
    }
    if (isForbiddenError) {
      return extractDocumentVaultErrorMessage(
        detailError,
        'You do not have permission to view this document.'
      );
    }
    return extractDocumentVaultErrorMessage(
      detailError,
      'Failed to load document details. Please try again.'
    );
  }, [
    normalizedDocumentId,
    isDetailError,
    detailResponse,
    detailError,
    isNotFoundError,
    isForbiddenError,
  ]);

  const typeMeta = useMemo(
    () => getDocumentTypeMeta(document?.document_type),
    [document?.document_type]
  );

  const statusMeta = useMemo(
    () => getDocumentStatusMeta(document?.status),
    [document?.status]
  );

  const recipientDisplay = useMemo(
    () => resolveRecipientDisplay(document),
    [document]
  );

  const contentRows = useMemo(
    () => extractDocumentContentSummaryRows(document),
    [document]
  );

  const retryDetail = useCallback(() => {
    if (shouldSkipDetail) {
      return;
    }
    refetchDetail();
  }, [refetchDetail, shouldSkipDetail]);

  const fetchHtmlPreview = useCallback(async () => {
    if (!normalizedDocumentId || shouldSkipDetail) {
      setHtmlPreviewError('Document ID is required before loading the HTML preview.');
      return;
    }

    const requestContextKey = activeContextKeyRef.current;
    setIsLoadingHtmlPreview(true);
    setHtmlPreviewError(null);

    try {
      const rawHtml = await triggerGetDocumentHtml(normalizedDocumentId, false).unwrap();

      if (activeContextKeyRef.current !== requestContextKey) {
        return;
      }

      const validation = validateHtmlPreviewResponse(rawHtml);
      if (!validation.valid) {
        setSanitizedHtml('');
        setHtmlPreviewError(
          validation.errorMessage || 'Unable to render the HTML preview for this document.'
        );
        return;
      }

      setSanitizedHtml(validation.sanitizedHtml);
      setHtmlPreviewError(null);
    } catch (err) {
      if (activeContextKeyRef.current !== requestContextKey) {
        return;
      }
      setSanitizedHtml('');
      const msg = extractDocumentVaultErrorMessage(
        err,
        'Failed to load the document HTML preview from the server.'
      );
      setHtmlPreviewError(msg);
    } finally {
      if (activeContextKeyRef.current === requestContextKey) {
        setIsLoadingHtmlPreview(false);
      }
    }
  }, [normalizedDocumentId, shouldSkipDetail, triggerGetDocumentHtml]);

  const openHtmlPreview = useCallback(async () => {
    if (!normalizedDocumentId || shouldSkipDetail) {
      toast.error('Document ID is missing or your session has expired.');
      return;
    }

    setIsHtmlPreviewVisible(true);
    await fetchHtmlPreview();
  }, [normalizedDocumentId, shouldSkipDetail, fetchHtmlPreview, toast]);

  const closeHtmlPreview = useCallback(() => {
    setIsHtmlPreviewVisible(false);
  }, []);

  const retryHtmlPreview = useCallback(async () => {
    await fetchHtmlPreview();
  }, [fetchHtmlPreview]);

  const handleExportSavedPdf = useCallback(
    async (targetResult?: SavedVaultDocumentPdfResult | null) => {
      const target = targetResult || savedPdfResult;
      if (!target?.fileUri) {
        return;
      }

      const requestContextKey = activeContextKeyRef.current;
      setIsExportingPdf(true);
      try {
        const outcome = await exportSavedVaultDocumentPdf(target.fileUri, target.fileName);
        if (activeContextKeyRef.current !== requestContextKey) {
          return;
        }
        if (outcome === 'saved') {
          toast.success(`${target.fileName} was saved to your selected folder.`);
        }
      } catch (err) {
        if (activeContextKeyRef.current !== requestContextKey) {
          return;
        }
        const msg = extractDocumentVaultErrorMessage(
          err,
          'The PDF was downloaded locally, but sharing/exporting was cancelled or failed.'
        );
        toast.error(msg);
      } finally {
        if (activeContextKeyRef.current === requestContextKey) {
          setIsExportingPdf(false);
        }
      }
    },
    [savedPdfResult, toast]
  );

  const documentNumber = document?.document_number;

  const handleDownloadPdf = useCallback(async () => {
    if (downloadInFlightRef.current || isDownloadingPdf) {
      return;
    }

    if (!normalizedDocumentId || shouldSkipDetail) {
      const msg = 'Document ID is required before downloading the official PDF.';
      setPdfDownloadError(msg);
      toast.error(msg);
      return;
    }

    const requestContextKey = activeContextKeyRef.current;
    downloadInFlightRef.current = true;
    setIsDownloadingPdf(true);
    setPdfDownloadError(null);

    try {
      const saved = await downloadAndSaveVaultDocumentPdf(normalizedDocumentId, {
        documentNumber,
        token,
      });

      if (activeContextKeyRef.current !== requestContextKey) {
        return;
      }

      setSavedPdfResult(saved);
      toast.success(`${saved.fileName} is ready.`);

      await handleExportSavedPdf(saved);
    } catch (err) {
      if (activeContextKeyRef.current !== requestContextKey) {
        return;
      }
      const msg = extractDocumentVaultErrorMessage(
        err,
        'Failed to download the official document PDF. Please try again.'
      );
      setPdfDownloadError(msg);
      toast.error(msg);
    } finally {
      if (activeContextKeyRef.current === requestContextKey) {
        downloadInFlightRef.current = false;
        setIsDownloadingPdf(false);
      } else {
        downloadInFlightRef.current = false;
      }
    }
  }, [
    isDownloadingPdf,
    normalizedDocumentId,
    shouldSkipDetail,
    documentNumber,
    token,
    toast,
    handleExportSavedPdf,
  ]);

  return {
    documentId: normalizedDocumentId,
    document,
    typeMeta,
    statusMeta,
    recipientDisplay,
    contentRows,
    isLoadingDetail: isLoadingDetail || (isFetchingDetail && !document),
    isFetchingDetail,
    isDetailError: Boolean(detailErrorMessage && !document),
    detailErrorMessage,
    detailStatusCode,
    isNotFoundError,
    isForbiddenError,
    retryDetail,

    // HTML Preview state & handlers
    isHtmlPreviewVisible,
    sanitizedHtml,
    htmlPreviewError,
    isLoadingHtmlPreview,
    openHtmlPreview,
    closeHtmlPreview,
    retryHtmlPreview,

    // PDF Download state & handlers
    isDownloadingPdf,
    isExportingPdf,
    pdfDownloadError,
    savedPdfResult,
    handleDownloadPdf,
    handleExportSavedPdf,
  };
}
