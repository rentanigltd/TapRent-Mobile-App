import { selectAccountType, selectUser } from "@/features/auth/authSelectors";
import { api } from "@/services/api";
import { resolveNigeriaStateName } from "@/services/locationApi";
import {
  useCancelSubscriptionMutation,
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useGetSubscriptionsQuery,
  useInitiateCheckoutMutation,
} from "@/services/billingApi";
import { useGetWalletQuery } from "@/services/walletApi";
import { BillingPlan } from "@/types/billing";
import { extractAvailableWalletBalance } from "@/utils/billingHelpers";
import { useToast } from "@omnitoast/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export interface EnrichedPlanItem {
  plan: BillingPlan;
  serviceName: string;
  serviceCode: string;
}

const FALLBACK_PRIME_PLAN: EnrichedPlanItem = {
  plan: {
    id: "pln_prime_monthly_01",
    service_code: "prime_access",
    name: "Prime Access All-Inclusive",
    description:
      "Full monthly access to TAPRENT features: listing boosts, advanced match alerts, and quoting passes.",
    price: 15000,
    price_ngn: 15000,
    duration_days: 30,
    billing_type: "duration_pass",
    features: [
      "Listing Boost Quotas & Sponsorship",
      "Real-time Match Alert Notifications",
      "Unlimited Job Leads & Direct Proposals",
      "Prime Verification Badge & VIP Support",
    ],
  },
  serviceName: "Prime Access Pass",
  serviceCode: "prime_access",
};

const FALLBACK_PROFILE_BOOST_PLAN: EnrichedPlanItem = {
  plan: {
    id: "plan_boost_profile_30d",
    service_code: "boost_profile",
    name: "Directory Profile Boost",
    description:
      "Featured top placement in directory searches for clients and landlords looking for professionals.",
    price: 5000,
    price_ngn: 5000,
    duration_days: 30,
    billing_type: "duration_pass",
    features: [
      "Top placement in Directory searches",
      "Direct hire & inquiry priority",
      "Highlighted verified provider badge",
    ],
  },
  serviceName: "Profile Boost",
  serviceCode: "boost_profile",
};

export function useSubscriptions() {
  const router = useRouter();
  const dispatch = useDispatch();
  const params = useLocalSearchParams<{ serviceCode?: string; tab?: string }>();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const initialServiceCode = typeof params.serviceCode === "string" && params.serviceCode.trim()
    ? params.serviceCode.trim()
    : "";

  const [activeTab, setActiveTab] = useState<"entitlements" | "catalog">(
    initialServiceCode || params.tab === "catalog" ? "catalog" : "entitlements",
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialServiceCode || "all",
  );

  // Resolve initial pricing state from user profile if available
  const defaultUserState = useMemo(() => {
    const rawState =
      (user as { state?: string; address?: { state?: string }; profile?: { state?: string } } | null)?.state ||
      (user as { address?: { state?: string } } | null)?.address?.state ||
      (user as { profile?: { state?: string } } | null)?.profile?.state;
    return resolveNigeriaStateName(rawState) || (typeof rawState === "string" ? rawState.trim() : "");
  }, [user]);

  const [selectedState, setSelectedState] = useState<string>(defaultUserState);

  useEffect(() => {
    if (!selectedState && defaultUserState) {
      setSelectedState(defaultUserState);
    }
  }, [defaultUserState, selectedState]);

  useEffect(() => {
    if (initialServiceCode) {
      setActiveTab("catalog");
      setSelectedCategory(initialServiceCode);
    }
  }, [initialServiceCode]);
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
    isError: isEntitlementsError,
    refetch: refetchEntitlements,
  } = useGetEntitlementsQuery();

  const {
    data: catalog = [],
    isLoading: isCatalogLoading,
    isFetching: isCatalogFetching,
    isError: isCatalogError,
    refetch: refetchCatalog,
  } = useGetCatalogQuery(selectedState || undefined);

  const {
    data: subscriptions = [],
    isLoading: isSubscriptionsLoading,
    isFetching: isSubscriptionsFetching,
    isError: isSubscriptionsError,
    refetch: refetchSubscriptions,
  } = useGetSubscriptionsQuery();

  const [cancelSubscription, { isLoading: isCancelling }] =
    useCancelSubscriptionMutation();

  const [initiateCheckout] = useInitiateCheckoutMutation();
  const {
    data: walletRes,
    isError: isWalletError,
    refetch: refetchWallet,
  } = useGetWalletQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });
  const isWalletLoaded = Boolean(walletRes?.data?.wallet && !isWalletError);
  const {
    availableBalance: walletAvailableBalance,
    isFrozen: isWalletFrozen,
  } = useMemo(() => extractAvailableWalletBalance(walletRes), [walletRes]);

  const isRefreshing =
    isEntitlementsFetching || isCatalogFetching || isSubscriptionsFetching;

  const handleRefresh = async () => {
    await Promise.all([
      refetchEntitlements(),
      refetchCatalog(),
      refetchSubscriptions(),
      refetchWallet(),
    ]);
  };

  const handleCancelSubscription = async (id: string, reason?: string) => {
    try {
      const payload = {
        id,
        reason: reason || 'User requested cancellation',
      };
      const response = await cancelSubscription(payload).unwrap();
      if (response.success) {
        toast.success(response.message || 'Subscription cancelled successfully.');
        setTimeout(() => {
          modal.success({
            title: 'Subscription Cancelled',
            message:
              response.message ||
              'Your subscription has been cancelled. You will retain access until the end of your current billing period.',
          });
        }, 350);
        await handleRefresh();
      } else {
        toast.error(response.message || 'Failed to cancel subscription.');
        setTimeout(() => {
          modal.error({
            title: 'Cancellation Failed',
            message: response.message || 'Failed to cancel subscription. Please try again.',
          });
        }, 350);
      }
    } catch (err: any) {
      console.error('[useSubscriptions] cancel sub error:', err);
      const msg =
        err?.data?.error || err?.data?.message || err?.message || 'Failed to cancel subscription.';
      toast.error(msg);
      setTimeout(() => {
        modal.error({
          title: 'Cancellation Failed',
          message: msg,
        });
      }, 350);
    }
  };

  const verifyEntitlement = useCallback(async (): Promise<boolean> => {
    try {
      const updated = await refetchEntitlements();
      const targetServiceCode = selectedPlanForCheckout?.service_code;
      if (!targetServiceCode) return false;
      const ent = (updated.data || []).find((e) => e.service_code === targetServiceCode);
      return Boolean(ent && ent.has_access && ent.status !== "expired");
    } catch {
      return false;
    }
  }, [refetchEntitlements, selectedPlanForCheckout]);

  const handleCheckout = async (plan: BillingPlan) => {
    if (checkingOutPlanId || isCheckoutModalVisible) {
      // Guard against duplicate taps
      return;
    }

    // Restrict Boost checkout without selecting a target property first
    if (plan.service_code === "listing_boost") {
      toast.info("Please select the property you want to boost first.");
      router.push({
        pathname: "/(app)/property/boost",
        params: { planId: plan.id },
      } as any);
      return;
    }

    const planPrice = Number(plan.price_ngn ?? plan.price ?? 0);

    const executeCheckout = async (paymentMethod: 'paystack' | 'wallet') => {
      try {
        setCheckingOutPlanId(plan.id);
        setSelectedPlanForCheckout(plan);

        const res: any = await initiateCheckout({
          plan_id: plan.id,
          state: selectedState || undefined,
          redirect_url: "https://taprent.ng/billing/callback",
          payment_method: paymentMethod,
        }).unwrap();

        const url =
          (typeof res === "string" ? res : null) ||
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

        if (paymentMethod === 'wallet' && !url) {
          modal.success({
            title: "Plan Activated",
            message:
              res?.message ||
              `${plan.name} has been successfully activated using your wallet balance.`,
          });
          await Promise.all([
            refetchEntitlements(),
            refetchSubscriptions(),
            refetchWallet(),
          ]);
          return;
        }

        if (url && typeof url === "string") {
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
        modal.error({
          title: "Checkout Error",
          message: err?.data?.message || err?.data?.error || err?.message || "Failed to initiate payment",
        });
      } finally {
        setCheckingOutPlanId(null);
      }
    };

    // Always check fresh wallet balance before evaluating wallet payment eligibility
    let liveWalletBalance = walletAvailableBalance;
    let liveWalletFrozen = isWalletFrozen;
    try {
      const freshWallet = await refetchWallet();
      if (freshWallet?.data) {
        const extracted = extractAvailableWalletBalance(freshWallet.data);
        liveWalletBalance = extracted.availableBalance;
        liveWalletFrozen = extracted.isFrozen;
      }
    } catch {
      // Fall back to latest cached wallet summary
    }

    if (!liveWalletFrozen && liveWalletBalance >= planPrice && planPrice > 0) {
      modal.info({
        title: "Choose Payment Method",
        message: `You have ₦${liveWalletBalance.toLocaleString()} available in your TapRent Wallet. Would you like to pay for ${plan.name} (₦${planPrice.toLocaleString()}) using your wallet balance or Paystack?`,
        confirmLabel: "Pay with Wallet",
        cancelLabel: "Pay with Paystack",
        onConfirm: () => {
          void executeCheckout('wallet');
        },
        onCancel: () => {
          void executeCheckout('paystack');
        },
      });
      return;
    }

    await executeCheckout('paystack');
  };

  const handleCheckoutSuccess = useCallback(() => {
    setIsCheckoutModalVisible(false);
    modal.success({
      title: "Subscription Active",
      message: `Your plan ${selectedPlanForCheckout?.name || "Package"} has been activated!`,
    });
    dispatch(api.util.invalidateTags(["Billing", "MatchAlerts"]));
    refetchEntitlements();
    refetchSubscriptions();
  }, [dispatch, modal, refetchEntitlements, refetchSubscriptions, selectedPlanForCheckout?.name]);

  const handleCheckoutCancel = useCallback(() => {
    setIsCheckoutModalVisible(false);
    toast.info("Checkout cancelled. No subscription was activated.");
    refetchEntitlements();
    refetchSubscriptions();
  }, [refetchEntitlements, refetchSubscriptions, toast]);

  const handleCloseCheckoutModal = useCallback(() => {
    setIsCheckoutModalVisible(false);
    refetchEntitlements();
    refetchSubscriptions();
  }, [refetchEntitlements, refetchSubscriptions]);

  // Role-disallowed services (legal_docs is now strictly pay-as-you-go for all roles)
  const roleDisallowedServices = useMemo(() => {
    switch (accountType) {
      case "Tenant":
        return ["job_plug", "legal_docs", "listing_boost", "boost_profile", "property_listing_access", "listing_access"];
      case "Landlord":
        return ["job_plug", "legal_docs", "boost_profile"];
      case "Agent":
        return ["job_plug", "legal_docs"];
      case "Service Provider":
        return ["match_alerts", "legal_docs", "listing_boost", "property_listing_access", "listing_access"];
      default:
        return ["legal_docs"];
    }
  }, [accountType]);

  const activeCount = entitlements.filter(
    (e) => e.has_access && e.status !== "expired" && e.status !== "inactive",
  ).length;

  const allPlans = useMemo(() => {
    const plansList: EnrichedPlanItem[] = [];
    const seenServiceCodes = new Set<string>();

    catalog.forEach((item) => {
      if (item.plans && Array.isArray(item.plans)) {
        item.plans.forEach((p) => {
          seenServiceCodes.add(item.service.code);
          plansList.push({
            plan: p,
            serviceName: item.service.name,
            serviceCode: item.service.code,
          });
        });
      }
    });

    // Provide Prime Access universal monthly pass if backend catalog doesn't include it yet
    if (!seenServiceCodes.has("prime_access")) {
      plansList.unshift(FALLBACK_PRIME_PLAN);
    }

    // Provide Profile Boost pass if user is Agent or Service Provider and not in catalog yet
    if (
      (accountType === "Agent" || accountType === "Service Provider") &&
      !seenServiceCodes.has("boost_profile")
    ) {
      plansList.push(FALLBACK_PROFILE_BOOST_PLAN);
    }

    // Role-filter the plans without dropping newly introduced backend services
    return plansList.filter((item) => !roleDisallowedServices.includes(item.serviceCode));
  }, [catalog, accountType, roleDisallowedServices]);

  const filteredPlans = useMemo(() => {
    if (selectedCategory === "all") {
      return allPlans;
    }
    return allPlans.filter((item) => item.serviceCode === selectedCategory);
  }, [allPlans, selectedCategory]);

  return {
    router,
    user,
    accountType,
    activeTab,
    setActiveTab,
    selectedCategory,
    setSelectedCategory,
    selectedState,
    setSelectedState,
    isCatalogFetching,
    checkingOutPlanId,
    entitlements,
    catalog,
    isEntitlementsLoading,
    isEntitlementsError,
    isCatalogLoading,
    isCatalogError,
    isRefreshing,
    activeCount,
    filteredPlans,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    selectedPlanForCheckout,
    subscriptions,
    isSubscriptionsLoading,
    isSubscriptionsError,
    isWalletLoaded,
    walletAvailableBalance,
    isWalletFrozen,
    refetchEntitlements,
    refetchCatalog,
    refetchSubscriptions,
    handleCancelSubscription,
    isCancelling,
    handleRefresh,
    handleCheckout,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
    verifyEntitlement,
    modal
  };
}
