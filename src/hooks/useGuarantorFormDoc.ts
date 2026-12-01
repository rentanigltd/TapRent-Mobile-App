import { selectAccountType, selectToken, selectUser } from '@/features/auth/authSelectors';
import { useGenerateGuarantorFormMutation } from '@/services/documentsApi';
import { useGetActiveTenancyQuery } from '@/services/tenantApi';
import { extractPrimaryActiveTenancy } from '@/types/tenant';
import { GuarantorFormDocumentContent, VaultDocument } from '@/types/documents';
import {
  buildGuarantorFormPayload,
  downloadAndSaveBlankGuarantorPdf,
  exportSavedBlankPdfToUser,
  extractGuarantorFormError,
  GuarantorFormDocValues,
  GuarantorFormVaultMode,
  INITIAL_GUARANTOR_FORM_DOC_VALUES,
  isConfirmedIssuedGuarantorFormResponse,
  isEligibleForGuarantorFormRole,
  SavedBlankInventoryPdfResult,
} from '@/utils/guarantorFormDoc';
import { isTenantRole } from '@/utils/roles';
import { useCallback, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

export function useGuarantorFormDoc(visible: boolean) {
  const accountType = useSelector(selectAccountType);
  const user = useSelector(selectUser);
  const token = useSelector(selectToken);
  const isEligibleRole = isEligibleForGuarantorFormRole(accountType);
  const isTenant = isTenantRole(accountType);

  const [values, setValues] = useState<GuarantorFormDocValues>(INITIAL_GUARANTOR_FORM_DOC_VALUES);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [issuedDocument, setIssuedDocument] =
    useState<VaultDocument<GuarantorFormDocumentContent> | null>(null);

  // Blank PDF download & export state (binary bytes kept in ref, never in Redux)
  const [isDownloadingBlankPdf, setIsDownloadingBlankPdf] = useState(false);
  const [blankPdfError, setBlankPdfError] = useState<string | null>(null);
  const [savedBlankPdf, setSavedBlankPdf] = useState<SavedBlankInventoryPdfResult | null>(null);
  const [blankPdfExportMessage, setBlankPdfExportMessage] = useState<string | null>(null);
  const [isExportingBlankPdf, setIsExportingBlankPdf] = useState(false);

  const isSubmittingRef = useRef(false);
  const isDownloadingBlankPdfRef = useRef(false);
  const savedBlankPdfBytesRef = useRef<Uint8Array | null>(null);

  const [generateGuarantorForm, { isLoading: isSubmittingMutation }] =
    useGenerateGuarantorFormMutation();

  // Authoritative active tenancy lookup for Tenant users only (used solely for explicit user prefill)
  const { data: activeTenancyRes } = useGetActiveTenancyQuery(undefined, {
    skip: !visible || !isEligibleRole || !isTenant,
  });

  const activeTenancy = extractPrimaryActiveTenancy(activeTenancyRes?.data);
  const canPrefillFromTenantAccount = Boolean(
    isTenant && (activeTenancy?.tenancy_id || activeTenancy?.id || user?.name || user?.email || user?.phone)
  );

  const setField = useCallback(
    <K extends keyof GuarantorFormDocValues>(field: K, value: GuarantorFormDocValues[K]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setSubmitError(null);
    },
    []
  );

  const setMode = useCallback((mode: GuarantorFormVaultMode) => {
    setValues((prev) => ({ ...prev, mode }));
    setSubmitError(null);
  }, []);

  /**
   * Explicitly prefills only authoritative fields from the signed-in Tenant's
   * active tenancy and profile without inventing IDs or guessing Landlord names.
   */
  const applyAuthoritativeTenantPrefill = useCallback(() => {
    if (!isTenant) return;
    setValues((prev) => ({
      ...prev,
      mode: 'prefilled',
      tenancyId: activeTenancy?.tenancy_id || activeTenancy?.id || prev.tenancyId,
      propertyAddress:
        activeTenancy?.property_address || activeTenancy?.property?.address || prev.propertyAddress,
      tenantName: user?.name || prev.tenantName,
      tenantPhone: user?.phone || prev.tenantPhone,
      tenantEmail: user?.email || prev.tenantEmail,
      landlordName:
        activeTenancy?.landlord_name || activeTenancy?.landlord?.full_name || prev.landlordName,
    }));
    setSubmitError(null);
  }, [isTenant, activeTenancy, user]);

  const handleDownloadBlankPdf = useCallback(async (): Promise<SavedBlankInventoryPdfResult | null> => {
    if (!isEligibleRole) {
      setBlankPdfError(
        'Tenant Guarantor Forms can only be accessed by Tenant, Landlord, or Agent accounts.'
      );
      return null;
    }

    if (isDownloadingBlankPdfRef.current || isDownloadingBlankPdf) {
      return null;
    }

    isDownloadingBlankPdfRef.current = true;
    setIsDownloadingBlankPdf(true);
    setBlankPdfError(null);
    setBlankPdfExportMessage(null);

    try {
      const outcome = await downloadAndSaveBlankGuarantorPdf({
        token: token ?? undefined,
      });
      savedBlankPdfBytesRef.current = outcome.bytes;
      setSavedBlankPdf(outcome.savedFile);
      return outcome.savedFile;
    } catch (err) {
      savedBlankPdfBytesRef.current = null;
      setSavedBlankPdf(null);
      setBlankPdfError(
        extractGuarantorFormError(
          err,
          'Failed to download and save the blank Tenant Guarantor Form PDF.'
        )
      );
      return null;
    } finally {
      isDownloadingBlankPdfRef.current = false;
      setIsDownloadingBlankPdf(false);
    }
  }, [isEligibleRole, isDownloadingBlankPdf, token]);

  const handleExportSavedBlankPdf = useCallback(async () => {
    if (!savedBlankPdf || !savedBlankPdfBytesRef.current) {
      setBlankPdfError('Download the blank PDF first before sharing or saving.');
      return;
    }

    setIsExportingBlankPdf(true);
    setBlankPdfError(null);
    setBlankPdfExportMessage(null);

    try {
      const res = await exportSavedBlankPdfToUser(savedBlankPdf, savedBlankPdfBytesRef.current);
      setBlankPdfExportMessage(res.message);
    } catch (err) {
      setBlankPdfError(
        extractGuarantorFormError(err, 'Unable to open or save the downloaded PDF.')
      );
    } finally {
      setIsExportingBlankPdf(false);
    }
  }, [savedBlankPdf]);

  const handleSubmit = useCallback(async (): Promise<boolean> => {
    if (!isEligibleRole) {
      setSubmitError(
        'Only Tenant, Landlord, and Agent accounts can generate a Tenant Guarantor Form.'
      );
      return false;
    }

    if (isSubmittingRef.current || isSubmittingMutation) {
      return false;
    }

    isSubmittingRef.current = true;
    setSubmitError(null);

    try {
      const payload = buildGuarantorFormPayload(values);
      const response = await generateGuarantorForm(payload).unwrap();
      if (!isConfirmedIssuedGuarantorFormResponse(response)) {
        const msg =
          (response as { error?: string; message?: string } | undefined)?.error ||
          (response as { message?: string } | undefined)?.message ||
          'Backend did not confirm an issued Tenant Guarantor Form.';
        setSubmitError(msg);
        return false;
      }

      setIssuedDocument(response.data ?? null);
      return true;
    } catch (err) {
      // Preserve all entered form values on failure so the user can retry cleanly
      setSubmitError(extractGuarantorFormError(err));
      return false;
    } finally {
      isSubmittingRef.current = false;
    }
  }, [isEligibleRole, isSubmittingMutation, values, generateGuarantorForm]);

  const resetForAnother = useCallback(() => {
    setIssuedDocument(null);
    setSubmitError(null);
    setValues(INITIAL_GUARANTOR_FORM_DOC_VALUES);
  }, []);

  return {
    accountType,
    isEligibleRole,
    isTenant,
    canPrefillFromTenantAccount,
    values,
    submitError,
    isSubmitting: isSubmittingMutation,
    issuedDocument,
    isDownloadingBlankPdf,
    blankPdfError,
    savedBlankPdf,
    blankPdfExportMessage,
    isExportingBlankPdf,
    setField,
    setMode,
    applyAuthoritativeTenantPrefill,
    handleDownloadBlankPdf,
    handleExportSavedBlankPdf,
    handleSubmit,
    resetForAnother,
  };
}
