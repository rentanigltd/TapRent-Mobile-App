import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  selectAccountType,
  selectIsLegalPractitioner,
  selectUser,
} from '@/features/auth/authSelectors';
import { useLazyGetDocumentHtmlQuery } from '@/services/documentsApi';
import { useGetLegalProfileQuery } from '@/services/legalProfileApi';
import {
  useApproveLegalDocumentMutation,
  useDisapproveLegalDocumentMutation,
  useGetLegalDocumentReviewDetailQuery,
} from '@/services/legalReviewApi';
import { RootState } from '@/store';
import { VaultDocument } from '@/types/documents';
import { LegalReviewAuditEntry } from '@/types/legalReview';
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
import {
  extractLegalReviewErrorMessage,
  getLegalReviewErrorStatus,
  isDocumentEligibleForLegalDecision,
  validateAndBuildApprovePayload,
  validateAndBuildDisapprovePayload,
} from '@/utils/legalReview';
import { useToast } from '@omnitoast/native';

export type LegalDecisionModalMode = 'approve' | 'disapprove' | null;

interface ScopedDetailUiState {
  contextKey: string;
  isHtmlPreviewVisible: boolean;
  sanitizedHtml: string;
  htmlPreviewError: string | null;
  isLoadingHtmlPreview: boolean;
  isDownloadingPdf: boolean;
  isExportingPdf: boolean;
  pdfDownloadError: string | null;
  savedPdfResult: SavedVaultDocumentPdfResult | null;
  decisionModalMode: LegalDecisionModalMode;
  decisionNotes: string;
  decisionError: string | null;
  decisionSuccessMessage: string | null;
}

function createInitialDetailUiState(contextKey: string): ScopedDetailUiState {
  return {
    contextKey,
    isHtmlPreviewVisible: false,
    sanitizedHtml: '',
    htmlPreviewError: null,
    isLoadingHtmlPreview: false,
    isDownloadingPdf: false,
    isExportingPdf: false,
    pdfDownloadError: null,
    savedPdfResult: null,
    decisionModalMode: null,
    decisionNotes: '',
    decisionError: null,
    decisionSuccessMessage: null,
  };
}

export function useLegalReviewDetail(rawDocumentId?: string | string[] | null) {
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

  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const isLegalPractitioner = useSelector(selectIsLegalPractitioner);

  const accountSessionKey = useMemo(() => {
    if (!isAuthenticated || !token) {
      return 'unauthenticated';
    }
    const userId = user?.id || 'unknown-user';
    const role = user?.activeRole || user?.accountType || accountType || 'default-role';
    const tokenSuffix = token.slice(-12);
    return `${userId}:${role}:${tokenSuffix}`;
  }, [isAuthenticated, token, user?.id, user?.activeRole, user?.accountType, accountType]);

  const contextKey = `${accountSessionKey}::${normalizedDocumentId || 'no-id'}`;
  const activeContextKeyRef = useRef<string>(contextKey);
  useEffect(() => {
    activeContextKeyRef.current = contextKey;
  }, [contextKey]);

  const [uiState, setUiState] = useState<ScopedDetailUiState>(() =>
    createInitialDetailUiState(contextKey)
  );

  const effectiveUi = useMemo<ScopedDetailUiState>(() => {
    if (uiState.contextKey !== contextKey) {
      return createInitialDetailUiState(contextKey);
    }
    return uiState;
  }, [uiState, contextKey]);

  const patchUi = useCallback(
    (
      updater: (
        prev: ScopedDetailUiState
      ) => Partial<ScopedDetailUiState>
    ) => {
      setUiState((prev) => {
        const base =
          prev.contextKey === contextKey
            ? prev
            : createInitialDetailUiState(contextKey);
        return {
          ...base,
          ...updater(base),
          contextKey,
        };
      });
    },
    [contextKey]
  );

  const canAccessLegalReview = Boolean(
    isAuthenticated && token && isLegalPractitioner
  );
  const shouldSkipDetail = !canAccessLegalReview || normalizedDocumentId.length === 0;

  const {
    data: detailResponse,
    error: detailError,
    isLoading: isLoadingDetail,
    isFetching: isFetchingDetail,
    isError: isDetailError,
    refetch: refetchDetail,
  } = useGetLegalDocumentReviewDetailQuery(normalizedDocumentId, {
    skip: shouldSkipDetail,
  });

  const { data: legalProfileRes } = useGetLegalProfileQuery(undefined, {
    skip: !canAccessLegalReview,
  });

  const [triggerGetDocumentHtml] = useLazyGetDocumentHtmlQuery();
  const [approveLegalDocument, { isLoading: isApprovingMutation }] =
    useApproveLegalDocumentMutation();
  const [disapproveLegalDocument, { isLoading: isDisapprovingMutation }] =
    useDisapproveLegalDocumentMutation();

  const isDecisionSubmittingRef = useRef<boolean>(false);
  const downloadInFlightRef = useRef<boolean>(false);

  const document = useMemo<VaultDocument | null>(() => {
    if (shouldSkipDetail) {
      return null;
    }
    const doc = detailResponse?.data?.document;
    if (!doc || typeof doc.id !== 'string' || !doc.id.trim()) {
      return null;
    }
    return doc;
  }, [shouldSkipDetail, detailResponse?.data?.document]);

  const reviews = useMemo<LegalReviewAuditEntry[]>(() => {
    if (shouldSkipDetail) {
      return [];
    }
    const list = detailResponse?.data?.reviews;
    return Array.isArray(list) ? list : [];
  }, [shouldSkipDetail, detailResponse?.data?.reviews]);

  const detailStatusCode = useMemo(
    () => getLegalReviewErrorStatus(detailError),
    [detailError]
  );
  const isNotFoundError = detailStatusCode === 404;
  const isForbiddenError = detailStatusCode === 403 || detailStatusCode === 401;

  const detailErrorMessage = useMemo<string | null>(() => {
    if (!canAccessLegalReview) {
      return 'Legal Review details are restricted to authenticated Legal Practitioner accounts.';
    }
    if (!normalizedDocumentId) {
      return 'Invalid or missing legal document identifier.';
    }
    if (!isDetailError || !detailError) {
      return null;
    }
    if (isNotFoundError) {
      return 'This document could not be found in the Legal Review Suite.';
    }
    if (isForbiddenError) {
      return 'You do not have permission to review this legal document.';
    }
    return extractLegalReviewErrorMessage(
      detailError,
      'Unable to load legal review details. Please retry.'
    );
  }, [
    canAccessLegalReview,
    normalizedDocumentId,
    isDetailError,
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

  const isEligibleForDecision = useMemo(
    () => canAccessLegalReview && isDocumentEligibleForLegalDecision(document),
    [canAccessLegalReview, document]
  );

  const isPractitionerVerified = useMemo<boolean | null>(() => {
    if (!canAccessLegalReview) {
      return null;
    }
    const profile = legalProfileRes?.data;
    if (!profile) {
      return null;
    }
    if (user?.id && profile.user_id && profile.user_id !== user.id) {
      return null;
    }
    return typeof profile.is_verified === 'boolean' ? profile.is_verified : null;
  }, [canAccessLegalReview, legalProfileRes?.data, user?.id]);

  const retryDetail = useCallback(async () => {
    if (shouldSkipDetail) {
      return;
    }
    await refetchDetail();
  }, [shouldSkipDetail, refetchDetail]);

  const openHtmlPreview = useCallback(async () => {
    if (!canAccessLegalReview || !document?.id || !token) {
      return;
    }
    const reqContext = contextKey;
    patchUi(() => ({
      isHtmlPreviewVisible: true,
      htmlPreviewError: null,
      isLoadingHtmlPreview: true,
    }));

    try {
      const rawHtml = await triggerGetDocumentHtml(document.id, false).unwrap();
      if (activeContextKeyRef.current !== reqContext) {
        return;
      }
      const validated = validateHtmlPreviewResponse(rawHtml);
      if (!validated.valid) {
        patchUi(() => ({
          sanitizedHtml: '',
          htmlPreviewError:
            validated.errorMessage || 'Document HTML preview is unavailable.',
          isLoadingHtmlPreview: false,
        }));
        return;
      }
      patchUi(() => ({
        sanitizedHtml: validated.sanitizedHtml,
        htmlPreviewError: null,
        isLoadingHtmlPreview: false,
      }));
    } catch (err: unknown) {
      if (activeContextKeyRef.current !== reqContext) {
        return;
      }
      patchUi(() => ({
        sanitizedHtml: '',
        htmlPreviewError: extractLegalReviewErrorMessage(
          err,
          'Unable to load HTML preview for this document.'
        ),
        isLoadingHtmlPreview: false,
      }));
    }
  }, [canAccessLegalReview, document?.id, token, contextKey, patchUi, triggerGetDocumentHtml]);

  const closeHtmlPreview = useCallback(() => {
    patchUi(() => ({ isHtmlPreviewVisible: false }));
  }, [patchUi]);

  const retryHtmlPreview = useCallback(async () => {
    await openHtmlPreview();
  }, [openHtmlPreview]);

  const handleDownloadPdf = useCallback(async () => {
    if (!canAccessLegalReview || !document?.id || !token) {
      return;
    }
    if (downloadInFlightRef.current) {
      return;
    }

    const reqContext = contextKey;
    downloadInFlightRef.current = true;
    patchUi(() => ({
      isDownloadingPdf: true,
      pdfDownloadError: null,
    }));

    try {
      const result = await downloadAndSaveVaultDocumentPdf(document.id, {
        documentNumber: document.document_number,
        token,
      });
      if (activeContextKeyRef.current !== reqContext) {
        return;
      }
      patchUi(() => ({
        savedPdfResult: result,
        pdfDownloadError: null,
        isDownloadingPdf: false,
      }));
      toast.success(`Official PDF saved (${result.fileName}).`);
    } catch (err: unknown) {
      if (activeContextKeyRef.current !== reqContext) {
        return;
      }
      const message = extractLegalReviewErrorMessage(
        err,
        'Unable to download official PDF.'
      );
      patchUi(() => ({
        pdfDownloadError: message,
        isDownloadingPdf: false,
      }));
      toast.error(message);
    } finally {
      downloadInFlightRef.current = false;
    }
  }, [canAccessLegalReview, document, token, contextKey, patchUi, toast]);

  const handleExportSavedPdf = useCallback(async () => {
    if (!effectiveUi.savedPdfResult) {
      return;
    }
    const reqContext = contextKey;
    patchUi(() => ({ isExportingPdf: true }));
    try {
      await exportSavedVaultDocumentPdf(
        effectiveUi.savedPdfResult.fileUri,
        effectiveUi.savedPdfResult.fileName
      );
    } catch (err: unknown) {
      if (activeContextKeyRef.current === reqContext) {
        toast.error(
          extractLegalReviewErrorMessage(err, 'Unable to share/save the PDF file.')
        );
      }
    } finally {
      if (activeContextKeyRef.current === reqContext) {
        patchUi(() => ({ isExportingPdf: false }));
      }
    }
  }, [effectiveUi.savedPdfResult, contextKey, patchUi, toast]);

  const openDecisionModal = useCallback(
    (mode: 'approve' | 'disapprove') => {
      if (!canAccessLegalReview || !isEligibleForDecision || isDecisionSubmittingRef.current) {
        return;
      }
      patchUi((prev) => ({
        decisionModalMode: mode,
        decisionNotes: prev.decisionModalMode === mode ? prev.decisionNotes : '',
        decisionError: null,
      }));
    },
    [canAccessLegalReview, isEligibleForDecision, patchUi]
  );

  const closeDecisionModal = useCallback(() => {
    if (isDecisionSubmittingRef.current) {
      return;
    }
    patchUi(() => ({
      decisionModalMode: null,
      decisionError: null,
    }));
  }, [patchUi]);

  const setDecisionNotes = useCallback(
    (notes: string) => {
      patchUi(() => ({
        decisionNotes: notes,
        decisionError: null,
      }));
    },
    [patchUi]
  );

  const handleConfirmDecision = useCallback(async (): Promise<boolean> => {
    const mode = effectiveUi.decisionModalMode;
    if (!mode || !canAccessLegalReview || !document?.id) {
      return false;
    }
    if (!isDocumentEligibleForLegalDecision(document)) {
      patchUi(() => ({
        decisionError: 'This document is no longer pending legal review.',
      }));
      return false;
    }
    if (
      isDecisionSubmittingRef.current ||
      isApprovingMutation ||
      isDisapprovingMutation
    ) {
      return false;
    }

    const reqContext = contextKey;
    const rawNotes = effectiveUi.decisionNotes;

    if (mode === 'approve') {
      const validation = validateAndBuildApprovePayload(rawNotes);
      if (!validation.isValid) {
        patchUi(() => ({ decisionError: validation.error || 'Invalid approval payload.' }));
        return false;
      }

      isDecisionSubmittingRef.current = true;
      patchUi(() => ({ decisionError: null }));

      try {
        const res = await approveLegalDocument({
          id: document.id,
          notes: validation.payload.notes,
        }).unwrap();

        if (activeContextKeyRef.current !== reqContext) {
          return false;
        }

        if (!res?.success || res?.data?.status !== 'issued') {
          const msg =
            res?.error ||
            res?.message ||
            'Backend did not confirm document approval and issuance.';
          patchUi(() => ({ decisionError: msg }));
          toast.error(msg);
          return false;
        }

        const successMsg = res.message || 'Document officially approved and stamped.';
        patchUi(() => ({
          decisionModalMode: null,
          decisionNotes: '',
          decisionError: null,
          decisionSuccessMessage: successMsg,
        }));
        toast.success(successMsg);
        return true;
      } catch (err: unknown) {
        if (activeContextKeyRef.current !== reqContext) {
          return false;
        }
        const status = getLegalReviewErrorStatus(err);
        const message = extractLegalReviewErrorMessage(
          err,
          'Failed to approve document. Your notes have been preserved.'
        );
        patchUi(() => ({ decisionError: message }));
        toast.error(message);
        if (status === 409) {
          refetchDetail();
        }
        return false;
      } finally {
        isDecisionSubmittingRef.current = false;
      }
    }

    // Disapprove flow
    const validation = validateAndBuildDisapprovePayload(rawNotes);
    if (!validation.isValid) {
      patchUi(() => ({
        decisionError:
          validation.error || 'Please provide legal deficiency notes before disapproving.',
      }));
      return false;
    }

    isDecisionSubmittingRef.current = true;
    patchUi(() => ({ decisionError: null }));

    try {
      const res = await disapproveLegalDocument({
        id: document.id,
        notes: validation.payload.notes,
      }).unwrap();

      if (activeContextKeyRef.current !== reqContext) {
        return false;
      }

      if (!res?.success) {
        const msg =
          res?.error ||
          res?.message ||
          'Backend did not confirm document disapproval.';
        patchUi(() => ({ decisionError: msg }));
        toast.error(msg);
        return false;
      }

      const successMsg =
        res.message || 'Document review completed: changes requested.';
      patchUi(() => ({
        decisionModalMode: null,
        decisionNotes: '',
        decisionError: null,
        decisionSuccessMessage: successMsg,
      }));
      toast.success(successMsg);
      return true;
    } catch (err: unknown) {
      if (activeContextKeyRef.current !== reqContext) {
        return false;
      }
      const status = getLegalReviewErrorStatus(err);
      const message = extractLegalReviewErrorMessage(
        err,
        'Failed to submit disapproval notes. Your notes have been preserved.'
      );
      patchUi(() => ({ decisionError: message }));
      toast.error(message);
      if (status === 409) {
        refetchDetail();
      }
      return false;
    } finally {
      isDecisionSubmittingRef.current = false;
    }
  }, [
    effectiveUi.decisionModalMode,
    effectiveUi.decisionNotes,
    canAccessLegalReview,
    document,
    isApprovingMutation,
    isDisapprovingMutation,
    contextKey,
    patchUi,
    approveLegalDocument,
    disapproveLegalDocument,
    toast,
    refetchDetail,
  ]);

  return {
    accountSessionKey,
    documentId: normalizedDocumentId,
    isLegalPractitioner,
    canAccessLegalReview,
    isPractitionerVerified,
    document,
    reviews,
    typeMeta,
    statusMeta,
    recipientDisplay,
    contentRows,
    isEligibleForDecision,
    isLoadingDetail: !shouldSkipDetail && isLoadingDetail,
    isFetchingDetail: !shouldSkipDetail && isFetchingDetail,
    isDetailError,
    detailErrorMessage,
    isNotFoundError,
    isForbiddenError,
    retryDetail,
    isHtmlPreviewVisible: effectiveUi.isHtmlPreviewVisible,
    sanitizedHtml: effectiveUi.sanitizedHtml,
    htmlPreviewError: effectiveUi.htmlPreviewError,
    isLoadingHtmlPreview: effectiveUi.isLoadingHtmlPreview,
    openHtmlPreview,
    closeHtmlPreview,
    retryHtmlPreview,
    isDownloadingPdf: effectiveUi.isDownloadingPdf,
    isExportingPdf: effectiveUi.isExportingPdf,
    pdfDownloadError: effectiveUi.pdfDownloadError,
    savedPdfResult: effectiveUi.savedPdfResult,
    handleDownloadPdf,
    handleExportSavedPdf,
    decisionModalMode: effectiveUi.decisionModalMode,
    decisionNotes: effectiveUi.decisionNotes,
    decisionError: effectiveUi.decisionError,
    decisionSuccessMessage: effectiveUi.decisionSuccessMessage,
    isSubmittingDecision: isApprovingMutation || isDisapprovingMutation,
    openDecisionModal,
    closeDecisionModal,
    setDecisionNotes,
    handleConfirmDecision,
  };
}
