import { isPaidLegalDocument } from '@/components/portal/legalDocuments';
import { selectUser } from '@/features/auth/authSelectors';
import {
  useGetCatalogQuery,
  useGetServiceAccessQuery,
  useInitiateCheckoutMutation,
} from '@/services/billingApi';
import { BillingPlan } from '@/types/billing';
import { useToast } from '@omnitoast/native';
import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

export const LEGAL_DOCS_SERVICE_CODE = 'legal_docs';
export const LEGAL_DOCS_CALLBACK_URL = 'https://app.taprent.ng/billing/callback';

export function useLegalDocBilling() {
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);

  // Extract user state for regional localized catalog pricing if available
  const userState: string | undefined = useMemo(() => {
    const rawState =
      (user as any)?.state ||
      (user as any)?.address?.state ||
      (user as any)?.profile?.state;
    return typeof rawState === 'string' && rawState.trim().length > 0
      ? rawState.trim()
      : undefined;
  }, [user]);

  // RTK Query: Check service access for legal documents
  const {
    data: serviceAccess,
    isLoading: isAccessLoading,
    isFetching: isAccessFetching,
    refetch: refetchAccess,
  } = useGetServiceAccessQuery(LEGAL_DOCS_SERVICE_CODE);

  // RTK Query: Fetch pricing catalog (supports localized state pricing)
  const {
    data: catalog = [],
    isLoading: isCatalogLoading,
    isFetching: isCatalogFetching,
    refetch: refetchCatalog,
  } = useGetCatalogQuery(userState);

  // RTK Query: Checkout mutation
  const [initiateCheckout, { isLoading: isInitiatingCheckout }] =
    useInitiateCheckoutMutation();

  // Modal & Selection state
  const [isInsufficientCreditModalVisible, setIsInsufficientCreditModalVisible] =
    useState(false);
  const [isCheckoutModalVisible, setIsCheckoutModalVisible] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [checkoutReference, setCheckoutReference] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<BillingPlan | null>(null);

  // Extracted legal document plans from catalog
  const legalDocPlans: BillingPlan[] = useMemo(() => {
    if (!catalog || !Array.isArray(catalog)) return [];
    const item = catalog.find(
      (entry) => entry?.service?.code === LEGAL_DOCS_SERVICE_CODE
    );
    if (!item?.plans || !Array.isArray(item.plans)) return [];
    return item.plans.filter((p) => p && p.is_active !== false);
  }, [catalog]);

  // Single document plan (1 credit)
  const singleDocPlan = useMemo(() => {
    return (
      legalDocPlans.find(
        (p) =>
          p.units_credited === 1 ||
          p.id?.includes('single') ||
          p.code?.includes('single')
      ) ||
      legalDocPlans[0] ||
      null
    );
  }, [legalDocPlans]);

  // Unlimited package plan (e.g. 30 days unlimited pass)
  const unlimitedDocPlan = useMemo(() => {
    return (
      legalDocPlans.find(
        (p) =>
          p.id?.includes('unlimited') ||
          p.code?.includes('unlimited') ||
          p.billing_type === 'recurring' ||
          (p.duration_days ?? 0) > 0
      ) || null
    );
  }, [legalDocPlans]);

  // Current credits and access calculations
  const unitsBalance = serviceAccess?.units_balance ?? 0;
  const hasAccess = Boolean(serviceAccess?.has_access);
  const isUnlimitedActive = Boolean(
    serviceAccess?.has_access &&
      serviceAccess?.status === 'active' &&
      (serviceAccess?.days_remaining ?? 0) > 0
  );

  // User can generate paid document if they hold at least 1 credit or have active unlimited pass
  const canGeneratePaidDoc = unitsBalance >= 1 || isUnlimitedActive;

  // Open / Close insufficient credit modal
  const openInsufficientCreditModal = useCallback(() => {
    if (!selectedPlan && singleDocPlan) {
      setSelectedPlan(singleDocPlan);
    }
    setIsInsufficientCreditModalVisible(true);
  }, [selectedPlan, singleDocPlan]);

  const closeInsufficientCreditModal = useCallback(() => {
    setIsInsufficientCreditModalVisible(false);
  }, []);

  // Preflight check before proceeding to document generation
  const checkCreditsBeforeProceed = useCallback(
    (docId: string, onProceed: () => void): boolean => {
      // Free documents (Guarantor Form, Rent Receipt, Inventory) always proceed without credit check
      if (!isPaidLegalDocument(docId)) {
        onProceed();
        return true;
      }

      // Paid documents require available credit or unlimited access
      if (canGeneratePaidDoc) {
        onProceed();
        return true;
      }

      // No credit available: prompt purchase modal
      openInsufficientCreditModal();
      return false;
    },
    [canGeneratePaidDoc, openInsufficientCreditModal]
  );

  // Verify entitlement polling callback passed to PaystackCheckoutModal
  const verifyEntitlement = useCallback(
    async (_ref?: string): Promise<boolean> => {
      try {
        const result = await refetchAccess();
        if (result?.data) {
          const newBalance = result.data.units_balance ?? 0;
          const newHasAccess = Boolean(
            result.data.has_access && result.data.status === 'active'
          );
          if (newBalance > unitsBalance || newHasAccess) {
            return true;
          }
        }
        return false;
      } catch {
        return false;
      }
    },
    [refetchAccess, unitsBalance]
  );

  // Initiate Paystack checkout
  const handleInitiateCheckout = useCallback(
    async (planToCheckout?: BillingPlan) => {
      const plan = planToCheckout || selectedPlan || singleDocPlan;
      if (!plan) {
        modal.error({
          title: 'No Package Selected',
          message: 'Please select a document credit package to proceed.',
        });
        return;
      }

      if (isInitiatingCheckout || isCheckoutModalVisible) {
        return;
      }

      try {
        const res: any = await initiateCheckout({
          plan_id: plan.id,
          state: userState,
          redirect_url: LEGAL_DOCS_CALLBACK_URL,
        }).unwrap();

        const url =
          (typeof res === 'string' ? res : null) ||
          res?.authorization_url ||
          res?.checkout_url ||
          res?.payment_url ||
          res?.url ||
          res?.data?.authorization_url ||
          res?.data?.checkout_url ||
          res?.data?.payment_url;

        const ref =
          res?.reference ||
          res?.data?.reference ||
          res?.access_code ||
          null;

        if (url && typeof url === 'string') {
          setSelectedPlan(plan);
          setCheckoutUrl(url);
          setCheckoutReference(ref);
          setIsInsufficientCreditModalVisible(false);
          setIsCheckoutModalVisible(true);
        } else {
          modal.error({
            title: 'Payment Error',
            message:
              res?.message ||
              res?.error ||
              'Failed to retrieve secure Paystack checkout authorization URL from server.',
          });
        }
      } catch (err: any) {
        const errorMessage =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to initialize Paystack checkout. Please try again.';
        modal.error({
          title: 'Payment Initialization Failed',
          message: errorMessage,
        });
      }
    },
    [
      initiateCheckout,
      isCheckoutModalVisible,
      isInitiatingCheckout,
      modal,
      selectedPlan,
      singleDocPlan,
      userState,
    ]
  );

  // Handlers for PaystackCheckoutModal
  const handleCheckoutSuccess = useCallback(
    (_reference?: string) => {
      setIsCheckoutModalVisible(false);
      modal.success({
        title: 'Credits Activated',
        message:
          'Your legal document credit has been successfully credited to your account!',
      });
      refetchAccess();
    },
    [modal, refetchAccess]
  );

  const handleCheckoutCancel = useCallback(() => {
    setIsCheckoutModalVisible(false);
    toast.info('Checkout cancelled. No document credits were charged.');
    refetchAccess();
  }, [refetchAccess, toast]);

  const handleCloseCheckoutModal = useCallback(() => {
    setIsCheckoutModalVisible(false);
    refetchAccess();
  }, [refetchAccess]);

  const handleRefresh = useCallback(async () => {
    await Promise.all([refetchAccess(), refetchCatalog()]);
  }, [refetchAccess, refetchCatalog]);

  return {
    unitsBalance,
    hasAccess,
    isUnlimitedActive,
    canGeneratePaidDoc,
    serviceAccess,
    isAccessLoading,
    isAccessFetching,
    catalog,
    legalDocPlans,
    singleDocPlan,
    unlimitedDocPlan,
    selectedPlan,
    setSelectedPlan,
    isCatalogLoading,
    isCatalogFetching,
    isInitiatingCheckout,
    isInsufficientCreditModalVisible,
    openInsufficientCreditModal,
    closeInsufficientCreditModal,
    checkCreditsBeforeProceed,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    handleInitiateCheckout,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
    verifyEntitlement,
    handleRefresh,
  };
}

