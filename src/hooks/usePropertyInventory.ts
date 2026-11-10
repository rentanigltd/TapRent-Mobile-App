import { selectAccountType, selectToken, selectUser } from '@/features/auth/authSelectors';
import { KnownRecipientOption } from '@/hooks/useRentReceipt';
import { useGeneratePropertyInventoryMutation } from '@/services/documentsApi';
import {
  useGetLandlordApplicationsQuery,
  useGetLandlordTenantsQuery,
} from '@/services/landlordApi';
import { useGetMyPropertiesQuery } from '@/services/propertiesApi';
import { PropertyInventoryDocumentContent, VaultDocument } from '@/types/documents';
import { LandlordApplicationItem, LandlordTenantItem } from '@/types/landlord';
import { Property } from '@/types/property';
import {
  buildAndValidatePropertyInventoryPayload,
  downloadAndSaveBlankInventoryPdf,
  exportSavedBlankPdfToUser,
  extractPropertyInventoryError,
  getTodayIsoDate,
  isConfirmedIssuedInventoryResponse,
  isEligibleForPropertyInventoryRole,
  PropertyInventoryFieldErrors,
  PropertyInventoryFormValues,
  PropertyInventoryGenerationMode,
  SavedBlankInventoryPdfResult,
} from '@/utils/propertyInventoryForm';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

function createInitialFormValues(accountType: string): PropertyInventoryFormValues {
  const isLandlord = accountType === 'Landlord';
  return {
    mode: isLandlord ? 'tenancy' : 'blank',
    tenancyId: '',
    inspectionType: isLandlord ? 'move_in' : '',
    inspectionDate: isLandlord ? getTodayIsoDate() : '',
    unitNumber: '',
    propertyId: '',
    tenantId: '',
    propertyAddress: '',
    tenantName: '',
    landlordName: '',
  };
}

export function usePropertyInventory(visible: boolean) {
  const accountType = useSelector(selectAccountType);
  const user = useSelector(selectUser);
  const token = useSelector(selectToken);
  const isEligibleRole = isEligibleForPropertyInventoryRole(accountType);
  const isLandlord = accountType === 'Landlord';

  const [values, setValues] = useState<PropertyInventoryFormValues>(() =>
    createInitialFormValues(accountType)
  );
  const [fieldErrors, setFieldErrors] = useState<PropertyInventoryFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [issuedDocument, setIssuedDocument] =
    useState<VaultDocument<PropertyInventoryDocumentContent> | null>(null);

  // Blank PDF download & export state (binary bytes kept in ref, never in Redux)
  const [isDownloadingBlankPdf, setIsDownloadingBlankPdf] = useState(false);
  const [blankPdfError, setBlankPdfError] = useState<string | null>(null);
  const [savedBlankPdf, setSavedBlankPdf] =
    useState<SavedBlankInventoryPdfResult | null>(null);
  const [blankPdfExportMessage, setBlankPdfExportMessage] = useState<string | null>(null);
  const [isExportingBlankPdf, setIsExportingBlankPdf] = useState(false);

  const isSubmittingRef = useRef(false);
  const isDownloadingBlankPdfRef = useRef(false);
  const savedBlankPdfBytesRef = useRef<Uint8Array | null>(null);

  const [generatePropertyInventory, { isLoading: isSubmittingMutation }] =
    useGeneratePropertyInventoryMutation();

  // Only landlords are documented for GET /landlord/tenants
  const {
    data: landlordTenantsRes,
    isLoading: isLoadingTenancies,
    isError: isTenanciesError,
    error: tenanciesError,
    refetch: refetchTenancies,
  } = useGetLandlordTenantsQuery(undefined, {
    skip: !visible || !isEligibleRole || !isLandlord,
  });

  // Properties owned by or assigned to the authenticated Landlord / Agent (GET /properties/me)
  const {
    data: myProperties,
    isLoading: isLoadingProperties,
    isError: isPropertiesError,
    refetch: refetchProperties,
  } = useGetMyPropertiesQuery(undefined, {
    skip: !visible || !isEligibleRole,
  });

  // Known tenants from applications for optional header quick-fill
  const { data: applicationsRes } = useGetLandlordApplicationsQuery(undefined, {
    skip: !visible || !isEligibleRole || !isLandlord,
  });

  const wasVisibleRef = useRef(false);
  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      setSubmitError(null);
      setFieldErrors({});
      setValues((prev) => ({
        ...prev,
        mode: isLandlord ? prev.mode : 'blank',
        inspectionType:
          prev.mode === 'tenancy' ? prev.inspectionType || 'move_in' : prev.inspectionType,
        inspectionDate:
          prev.mode === 'tenancy'
            ? prev.inspectionDate || getTodayIsoDate()
            : prev.inspectionDate,
      }));
    }
    wasVisibleRef.current = visible;
  }, [visible, isLandlord]);

  const activeTenancies: LandlordTenantItem[] = useMemo(() => {
    const raw = landlordTenantsRes?.data;
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => Boolean(item && (item.tenancy_id || item.id)));
  }, [landlordTenantsRes]);

  const selectedTenancy = useMemo(() => {
    if (!values.tenancyId) return null;
    return (
      activeTenancies.find((t) => (t.tenancy_id || t.id) === values.tenancyId) || null
    );
  }, [activeTenancies, values.tenancyId]);

  const availableProperties: Property[] = useMemo(() => {
    return Array.isArray(myProperties) ? myProperties : [];
  }, [myProperties]);

  const knownRecipients: KnownRecipientOption[] = useMemo(() => {
    const map = new Map<string, KnownRecipientOption>();
    for (const t of activeTenancies) {
      if (t.tenant_id && t.tenant_name) {
        map.set(t.tenant_id, {
          tenantId: t.tenant_id,
          tenantName: t.tenant_name,
          tenantEmail: t.tenant_email || t.email || '',
          tenantPhone: t.tenant_phone || t.phone_number || '',
          sourceLabel: 'Active Tenancy',
        });
      }
    }
    const apps: LandlordApplicationItem[] = Array.isArray(applicationsRes?.data)
      ? applicationsRes.data
      : [];
    for (const app of apps) {
      const tid = app.tenant_id || app.tenant?.id;
      const tname = app.tenant?.full_name;
      if (tid && tname && !map.has(tid)) {
        map.set(tid, {
          tenantId: tid,
          tenantName: tname,
          tenantEmail: app.tenant?.email || '',
          tenantPhone: app.tenant?.phone_number || '',
          sourceLabel: 'Applicant',
        });
      }
    }
    return Array.from(map.values());
  }, [activeTenancies, applicationsRes]);

  const setField = useCallback(
    <K extends keyof PropertyInventoryFormValues>(
      key: K,
      val: PropertyInventoryFormValues[K]
    ) => {
      setValues((prev) => ({ ...prev, [key]: val }));
      setFieldErrors((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
      setSubmitError(null);
    },
    []
  );

  const setMode = useCallback((mode: PropertyInventoryGenerationMode) => {
    setValues((prev) => ({
      ...prev,
      mode,
      inspectionType:
        mode === 'tenancy' ? prev.inspectionType || 'move_in' : '',
      inspectionDate:
        mode === 'tenancy' ? prev.inspectionDate || getTodayIsoDate() : '',
    }));
    setFieldErrors({});
    setSubmitError(null);
  }, []);

  const selectTenancy = useCallback((tenancy: LandlordTenantItem) => {
    const id = tenancy.tenancy_id || tenancy.id;
    setValues((prev) => ({
      ...prev,
      tenancyId: id,
    }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.tenancyId;
      return next;
    });
    setSubmitError(null);
  }, []);

  const selectPropertyForBlank = useCallback((prop: Property) => {
    setValues((prev) => ({
      ...prev,
      propertyId: prop.id,
      propertyAddress: prop.location || prop.title || prev.propertyAddress,
      landlordName: prev.landlordName || user?.name || '',
    }));
    setSubmitError(null);
  }, [user?.name]);

  const selectRecipientForBlank = useCallback((option: KnownRecipientOption) => {
    setValues((prev) => ({
      ...prev,
      tenantId: option.tenantId,
      tenantName: option.tenantName,
    }));
    setSubmitError(null);
  }, []);

  const handleSubmit = useCallback(async (): Promise<boolean> => {
    if (!isEligibleRole) {
      setSubmitError(
        'Only Landlord and Agent accounts can generate property inventory checklists.'
      );
      return false;
    }

    if (isSubmittingRef.current || isSubmittingMutation) {
      return false;
    }

    const validation = buildAndValidatePropertyInventoryPayload(values);
    if (!validation.valid || !validation.payload) {
      setFieldErrors(validation.errors);
      const firstError = Object.values(validation.errors)[0];
      setSubmitError(firstError || 'Please complete all required fields accurately.');
      return false;
    }

    isSubmittingRef.current = true;
    setSubmitError(null);
    setFieldErrors({});

    try {
      const response = await generatePropertyInventory(validation.payload).unwrap();
      if (!isConfirmedIssuedInventoryResponse(response)) {
        const msg =
          (response as { message?: string; error?: string } | undefined)?.error ||
          (response as { message?: string } | undefined)?.message ||
          'Backend did not confirm an issued property inventory document.';
        setSubmitError(msg);
        return false;
      }

      setIssuedDocument(response.data);
      return true;
    } catch (err) {
      // Preserve form state completely on failure
      setSubmitError(extractPropertyInventoryError(err));
      return false;
    } finally {
      isSubmittingRef.current = false;
    }
  }, [isEligibleRole, isSubmittingMutation, values, generatePropertyInventory]);

  const handleDownloadBlankPdf = useCallback(async (): Promise<SavedBlankInventoryPdfResult | null> => {
    if (!isEligibleRole) {
      setBlankPdfError(
        'Only Landlord and Agent accounts can download the blank property inventory PDF.'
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
      const outcome = await downloadAndSaveBlankInventoryPdf({
        token: token ?? undefined,
      });
      savedBlankPdfBytesRef.current = outcome.bytes;
      setSavedBlankPdf(outcome.savedFile);
      return outcome.savedFile;
    } catch (err) {
      savedBlankPdfBytesRef.current = null;
      setSavedBlankPdf(null);
      setBlankPdfError(
        extractPropertyInventoryError(
          err,
          'Failed to download and save the blank property inventory PDF.'
        )
      );
      return null;
    } finally {
      isDownloadingBlankPdfRef.current = false;
      setIsDownloadingBlankPdf(false);
    }
  }, [isEligibleRole, isDownloadingBlankPdf, token]);

  const handleExportSavedBlankPdf = useCallback(async (): Promise<boolean> => {
    if (!savedBlankPdf || !savedBlankPdfBytesRef.current || isExportingBlankPdf) {
      return false;
    }

    setIsExportingBlankPdf(true);
    setBlankPdfError(null);
    setBlankPdfExportMessage(null);

    try {
      const res = await exportSavedBlankPdfToUser(
        savedBlankPdf,
        savedBlankPdfBytesRef.current
      );
      setBlankPdfExportMessage(res.message);
      return res.completed;
    } catch (err) {
      setBlankPdfError(
        extractPropertyInventoryError(
          err,
          'Unable to export or share the saved PDF on this device.'
        )
      );
      return false;
    } finally {
      setIsExportingBlankPdf(false);
    }
  }, [savedBlankPdf, isExportingBlankPdf]);

  const dismissSuccess = useCallback(() => {
    setIssuedDocument(null);
    setSubmitError(null);
    setFieldErrors({});
  }, []);

  const resetForAnother = useCallback(() => {
    setIssuedDocument(null);
    setSubmitError(null);
    setFieldErrors({});
    setValues(createInitialFormValues(accountType));
  }, [accountType]);

  return {
    accountType,
    isEligibleRole,
    isLandlord,
    values,
    fieldErrors,
    submitError,
    isSubmitting: isSubmittingMutation,
    issuedDocument,
    // Mode A tenancies
    activeTenancies,
    selectedTenancy,
    isLoadingTenancies,
    isTenanciesError,
    tenanciesErrorMessage: isTenanciesError
      ? extractPropertyInventoryError(tenanciesError, 'Unable to load active tenancies.')
      : null,
    refetchTenancies,
    // Mode B optional header helpers
    availableProperties,
    isLoadingProperties,
    isPropertiesError,
    refetchProperties,
    knownRecipients,
    // Blank PDF download & export
    isDownloadingBlankPdf,
    blankPdfError,
    savedBlankPdf,
    blankPdfExportMessage,
    isExportingBlankPdf,
    handleDownloadBlankPdf,
    handleExportSavedBlankPdf,
    // Actions
    setField,
    setMode,
    selectTenancy,
    selectPropertyForBlank,
    selectRecipientForBlank,
    handleSubmit,
    dismissSuccess,
    resetForAnother,
  };
}

