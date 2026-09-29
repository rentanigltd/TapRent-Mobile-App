import { selectAccountType, selectUser } from "@/features/auth/authSelectors";
import {
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useInitiateCheckoutMutation,
} from "@/services/billingApi";
import { BillingPlan } from "@/types/billing";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { useSelector } from "react-redux";

export interface EnrichedPlanItem {
  plan: BillingPlan;
  serviceName: string;
  serviceCode: string;
}

export function useSubscriptions() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [activeTab, setActiveTab] = useState<"entitlements" | "catalog">(
    "entitlements",
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [checkingOutPlanId, setCheckingOutPlanId] = useState<string | null>(
    null,
  );

  // In-app Paystack checkout state
  const [isCheckoutModalVisible, setIsCheckoutModalVisible] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [checkoutReference, setCheckoutReference] = useState<string | null>(null);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] =
    useState<BillingPlan | null>(null);

  const {
    data: entitlements = [],
    isLoading: isEntitlementsLoading,
    isFetching: isEntitlementsFetching,
    refetch: refetchEntitlements,
  } = useGetEntitlementsQuery();

  const {
    data: catalog = [],
    isLoading: isCatalogLoading,
    isFetching: isCatalogFetching,
    refetch: refetchCatalog,
  } = useGetCatalogQuery();

  const [initiateCheckout] = useInitiateCheckoutMutation();

  const isRefreshing = isEntitlementsFetching || isCatalogFetching;

  const handleRefresh = async () => {
    await Promise.all([refetchEntitlements(), refetchCatalog()]);
  };

  const verifyEntitlement = useCallback(async (): Promise<boolean> => {
    try {
      const updated = await refetchEntitlements();
      const targetServiceCode = selectedPlanForCheckout?.service_code;
      if (!targetServiceCode) return false;
      const ent = (updated.data || []).find((e) => e.service_code === targetServiceCode);
      return Boolean(ent && ent.has_access && ent.status !== 'expired');
    } catch {
      return false;
    }
  }, [refetchEntitlements, selectedPlanForCheckout?.service_code]);

  const handleCheckout = async (plan: BillingPlan) => {
    if (checkingOutPlanId || isCheckoutModalVisible) {
      // Guard against duplicate taps
      return;
    }

    try {
      setCheckingOutPlanId(plan.id);
      setSelectedPlanForCheckout(plan);

      const res: any = await initiateCheckout({
        plan_id: plan.id,
        redirect_url: 'https://renta.ng/billing/callback',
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
        setCheckoutUrl(url);
        setCheckoutReference(ref);
        setIsCheckoutModalVisible(true);
      } else {
        modal.error({
          title: "Error",
          message: res?.message || res?.error || "Failed to retrieve checkout URL from server.",
        });
        await refetchEntitlements();
      }
    } catch (err: any) {
      console.log("checkout error", err);
      modal.error({
        title: "Error",
        message: err?.data?.message || err?.data?.error || err?.message || "Failed to initiate payment",
      });
    } finally {
      setCheckingOutPlanId(null);
    }
  };

  const handleCheckoutSuccess = useCallback(() => {
    setIsCheckoutModalVisible(false);
    modal.success({
      title: "Subscription Active",
      message: `Your plan ${selectedPlanForCheckout?.name || 'Package'} has been activated!`,
    });
    refetchEntitlements();
  }, [modal, refetchEntitlements, selectedPlanForCheckout?.name]);

  const handleCheckoutCancel = useCallback(() => {
    setIsCheckoutModalVisible(false);
    toast.info("Checkout cancelled. No subscription was activated.");
    refetchEntitlements();
  }, [refetchEntitlements, toast]);

  const handleCloseCheckoutModal = useCallback(() => {
    setIsCheckoutModalVisible(false);
    refetchEntitlements();
  }, [refetchEntitlements]);

  const activeCount = entitlements.filter(
    (e) => e.has_access && e.status !== "expired" && e.status !== "inactive",
  ).length;

  const allPlans: EnrichedPlanItem[] = [];
  catalog.forEach((item) => {
    if (item.plans && Array.isArray(item.plans)) {
      item.plans.forEach((p) => {
        allPlans.push({
          plan: p,
          serviceName: item.service.name,
          serviceCode: item.service.code,
        });
      });
    }
  });

  const filteredPlans =
    selectedCategory === "all"
      ? allPlans
      : allPlans.filter((item) => item.serviceCode === selectedCategory);

  return {
    router,
    user,
    accountType,
    activeTab,
    setActiveTab,
    selectedCategory,
    setSelectedCategory,
    checkingOutPlanId,
    entitlements,
    catalog,
    isEntitlementsLoading,
    isCatalogLoading,
    isRefreshing,
    activeCount,
    filteredPlans,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    selectedPlanForCheckout,
    handleRefresh,
    handleCheckout,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
    verifyEntitlement,
  };
}
