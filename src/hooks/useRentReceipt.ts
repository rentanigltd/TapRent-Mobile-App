import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useGenerateRentReceiptMutation } from '@/services/documentsApi';
import {
  useGetLandlordApplicationsQuery,
  useGetLandlordTenantsQuery,
} from '@/services/landlordApi';
import { useGetMyPropertiesQuery } from '@/services/propertiesApi';
import { RentReceiptDocumentContent, VaultDocument } from '@/types/documents';
import { LandlordApplicationItem, LandlordTenantItem } from '@/types/landlord';
import { Property } from '@/types/property';
import {
  buildAndValidateRentReceiptPayload,
  extractRentReceiptError,
  getTodayIsoDate,
  isConfirmedIssuedReceiptResponse,
  isEligibleForRentReceiptRole,
  RentReceiptFieldErrors,
  RentReceiptFormValues,
  RentReceiptGenerationMode,
} from '@/utils/rentReceiptForm';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

export interface KnownRecipientOption {
  tenantId: string;
  tenantName: string;
  tenantEmail: string;
  tenantPhone: string;
  sourceLabel: string;
}

function createInitialFormValues(
  accountType: string,
  user?: { name?: string; email?: string; phone?: string } | null
): RentReceiptFormValues {
  const isLandlord = accountType === 'Landlord';
  return {
    mode: isLandlord ? 'tenancy' : 'manual',
    tenancyId: '',
    propertyId: '',
    recipientTenantId: '',
    tenantName: '',
    tenantEmail: '',
    tenantPhone: '',
    rentalPropertyAddress: '',
    landlordName: isLandlord ? (user?.name || '') : '',
    companyName: '',
    landlordAddress: '',
    landlordPhone: isLandlord ? (user?.phone || '') : '',
    landlordEmail: isLandlord ? (user?.email || '') : '',
    periodStart: '',
    periodEnd: '',
    unitNumber: '',
    dueDate: '',
    amountPaid: '',
    paymentDate: getTodayIsoDate(),
    paymentMethod: 'bank_transfer',
    paymentMethodOther: '',
    paymentReference: '',
    amountAppliedTo: 'annual_rent',
    amountAppliedToOther: '',
    outstandingBalance: '',
    sendEmail: true,
  };
}

export function useRentReceipt(visible: boolean) {
  const accountType = useSelector(selectAccountType);
  const user = useSelector(selectUser);
  const isEligibleRole = isEligibleForRentReceiptRole(accountType);
  const isLandlord = accountType === 'Landlord';

  const [values, setValues] = useState<RentReceiptFormValues>(() =>
    createInitialFormValues(accountType, user)
  );
  const [fieldErrors, setFieldErrors] = useState<RentReceiptFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [issuedDocument, setIssuedDocument] =
    useState<VaultDocument<RentReceiptDocumentContent> | null>(null);
  const [emailRequestedOnSuccess, setEmailRequestedOnSuccess] = useState(false);

  const isSubmittingRef = useRef(false);

  const [generateRentReceipt, { isLoading: isSubmittingMutation }] =
    useGenerateRentReceiptMutation();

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

  // Known tenants from applications for optional manual quick-fill
  const { data: applicationsRes } = useGetLandlordApplicationsQuery(undefined, {
    skip: !visible || !isEligibleRole || !isLandlord,
  });

  // Sync role defaults only when modal opens cleanly without preserving stale issued state
  const wasVisibleRef = useRef(false);
  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      setSubmitError(null);
      setFieldErrors({});
      setValues((prev) => ({
        ...prev,
        mode: isLandlord ? prev.mode : 'manual',
        landlordName: prev.landlordName || (isLandlord ? user?.name || '' : ''),
        landlordEmail: prev.landlordEmail || (isLandlord ? user?.email || '' : ''),
        landlordPhone: prev.landlordPhone || (isLandlord ? user?.phone || '' : ''),
        paymentDate: prev.paymentDate || getTodayIsoDate(),
      }));
    }
    wasVisibleRef.current = visible;
  }, [visible, isLandlord, user?.name, user?.email, user?.phone]);

  const activeTenancies: LandlordTenantItem[] = useMemo(() => {
    const raw = landlordTenantsRes?.data;
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => Boolean(item && (item.tenancy_id || item.id)));
  }, [landlordTenantsRes]);

  const selectedTenancy = useMemo(() => {
    if (!values.tenancyId) return null;
    return (
      activeTenancies.find(
        (t) => (t.tenancy_id || t.id) === values.tenancyId
      ) || null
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
    <K extends keyof RentReceiptFormValues>(key: K, val: RentReceiptFormValues[K]) => {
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

  const setMode = useCallback((mode: RentReceiptGenerationMode) => {
    setValues((prev) => ({ ...prev, mode }));
    setFieldErrors({});
    setSubmitError(null);
  }, []);

  const selectTenancy = useCallback((tenancy: LandlordTenantItem) => {
    const id = tenancy.tenancy_id || tenancy.id;
    const rawRent = tenancy.rent_amount;
    const rentStr =
      typeof rawRent === 'number' && Number.isFinite(rawRent) && rawRent > 0
        ? String(rawRent)
        : typeof rawRent === 'string' && rawRent.trim()
          ? rawRent.replace(/[₦,\s]/g, '')
          : '';

    setValues((prev) => ({
      ...prev,
      tenancyId: id,
      amountPaid: prev.amountPaid || rentStr,
    }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.tenancyId;
      return next;
    });
    setSubmitError(null);
  }, []);

  const selectPropertyForManual = useCallback((prop: Property) => {
    setValues((prev) => ({
      ...prev,
      propertyId: prop.id,
      rentalPropertyAddress: prop.location || prop.title || prev.rentalPropertyAddress,
    }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.propertyId;
      delete next.rentalPropertyAddress;
      return next;
    });
    setSubmitError(null);
  }, []);

  const selectRecipientForManual = useCallback((option: KnownRecipientOption) => {
    setValues((prev) => ({
      ...prev,
      recipientTenantId: option.tenantId,
      tenantName: option.tenantName,
      tenantEmail: option.tenantEmail,
      tenantPhone: option.tenantPhone,
    }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.recipientTenantId;
      delete next.tenantName;
      return next;
    });
    setSubmitError(null);
  }, []);

  const validateBeforePreview = useCallback((): boolean => {
    if (!isEligibleRole) {
      setSubmitError('Only Landlord and Agent accounts can issue rent receipts.');
      return false;
    }

    const validation = buildAndValidateRentReceiptPayload(values);
    if (!validation.valid || !validation.payload) {
      setFieldErrors(validation.errors);
      const firstError = Object.values(validation.errors)[0];
      setSubmitError(firstError || 'Please complete all required fields accurately.');
      return false;
    }

    setFieldErrors({});
    setSubmitError(null);
    return true;
  }, [isEligibleRole, values]);

  const handleSubmit = useCallback(async (): Promise<boolean> => {
    if (!isEligibleRole) {
      setSubmitError('Only Landlord and Agent accounts can issue rent receipts.');
      return false;
    }

    if (isSubmittingRef.current || isSubmittingMutation) {
      return false;
    }

    const validation = buildAndValidateRentReceiptPayload(values);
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
      const response = await generateRentReceipt(validation.payload).unwrap();
      if (!isConfirmedIssuedReceiptResponse(response)) {
        const msg =
          (response as { message?: string; error?: string } | undefined)?.error ||
          (response as { message?: string } | undefined)?.message ||
          'Backend did not confirm an issued rent receipt.';
        setSubmitError(msg);
        return false;
      }

      setEmailRequestedOnSuccess(Boolean(validation.payload.send_email));
      setIssuedDocument(response.data);
      return true;
    } catch (err) {
      // Preserve form state completely on failure
      setSubmitError(extractRentReceiptError(err));
      return false;
    } finally {
      isSubmittingRef.current = false;
    }
  }, [isEligibleRole, isSubmittingMutation, values, generateRentReceipt]);

  const dismissSuccess = useCallback(() => {
    setIssuedDocument(null);
    setEmailRequestedOnSuccess(false);
    setSubmitError(null);
    setFieldErrors({});
  }, []);

  const resetForAnother = useCallback(() => {
    setIssuedDocument(null);
    setEmailRequestedOnSuccess(false);
    setSubmitError(null);
    setFieldErrors({});
    setValues(createInitialFormValues(accountType, user));
  }, [accountType, user]);

  return {
    accountType,
    isEligibleRole,
    isLandlord,
    values,
    fieldErrors,
    submitError,
    isSubmitting: isSubmittingMutation,
    issuedDocument,
    emailRequestedOnSuccess,
    // Mode A tenancies
    activeTenancies,
    selectedTenancy,
    isLoadingTenancies,
    isTenanciesError,
    tenanciesErrorMessage: isTenanciesError
      ? extractRentReceiptError(tenanciesError, 'Unable to load active tenancies.')
      : null,
    refetchTenancies,
    // Mode B helpers
    availableProperties,
    isLoadingProperties,
    isPropertiesError,
    refetchProperties,
    knownRecipients,
    // Actions
    setField,
    setMode,
    selectTenancy,
    selectPropertyForManual,
    selectRecipientForManual,
    validateBeforePreview,
    handleSubmit,
    dismissSuccess,
    resetForAnother,
  };
}

