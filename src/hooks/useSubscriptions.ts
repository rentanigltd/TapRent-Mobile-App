import { selectAccountType, selectUser } from "@/features/auth/authSelectors";
import {
  useCancelSubscriptionMutation,
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useGetSubscriptionsQuery,
  useInitiateCheckoutMutation,
} from "@/services/billingApi";
import { useGetWalletQuery } from "@/services/walletApi";
import { BillingPlan } from "@/types/billing";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";

export interface EnrichedPlanItem {
  plan: BillingPlan;
  serviceName: string;
  serviceCode: string;
}

const FALLBACK_PRIME_PLAN: EnrichedPlanItem = {
  plan: {
    id: "plan_prime_monthly",
    service_code: "prime_access",
    name: "Prime Access All-Inclusive",
    description:
      "Full monthly access to all TapRent features: legal docs, listing boosts, advanced alerts, and quoting passes.",
    price: 15000,
    price_ngn: 15000,
    duration_days: 30,
    billing_type: "duration_pass",
    features: [
      "Unlimited Legal Document Generation",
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

  const {
    data: subscriptions = [],
    isLoading: isSubscriptionsLoading,
    isFetching: isSubscriptionsFetching,
    refetch: refetchSubscriptions,
  } = useGetSubscriptionsQuery();

  const [cancelSubscription, { isLoading: isCancelling }] =
    useCancelSubscriptionMutation();

  const [initiateCheckout] = useInitiateCheckoutMutation();
  const { data: walletRes } = useGetWalletQuery();

  const isRefreshing =
    isEntitlementsFetching || isCatalogFetching || isSubscriptionsFetching;

  const handleRefresh = async () => {
    await Promise.all([
      refetchEntitlements(),
      refetchCatalog(),
      refetchSubscriptions(),
    ]);
  };

  const handleCancelSubscription = async (id: string, reason?: string) => {
    console.log('[useSubscriptions] handleCancelSubscription called with id:', id, 'reason:', reason);
    try {
      const payload = {
        id,
        reason: reason || 'User requested cancellation',
      };
      console.log('[useSubscriptions] Executing cancelSubscription with payload:', payload);
      const response = await cancelSubscription(payload).unwrap();
      console.log('[useSubscriptions] cancel sub response:', response);
      if (response.success) {
        toast.success(response.message || 'Subscription cancelled successfully.');
        setTimeout(() => {
          modal.success({
            title: 'Subscription Cancelled',
            message: response.message || 'Subscription cancelled successfully.',
          });
        }, 350);
        await handleRefresh();
      } else {
        toast.error(response.message || 'Failed to cancel subscription.');
        setTimeout(() => {
          modal.error({
            title: 'Subscription Cancelled',
            message: response.message || 'Failed to cancel subscription.',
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
          title: 'Subscription Cancelled',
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

    const walletData = walletRes?.data as any;
    const walletBalance = Number(walletData?.balance_amount ?? walletData?.balance ?? 0);
    const planPrice = Number(plan.price || plan.price_ngn || 0);

    const executeCheckout = async (paymentMethod: 'paystack' | 'wallet') => {
      try {
        setCheckingOutPlanId(plan.id);
        setSelectedPlanForCheckout(plan);

        const res: any = await initiateCheckout({
          plan_id: plan.id,
          redirect_url: "https://taprent.ng/billing/callback",
          payment_method: paymentMethod,
          use_wallet_points: paymentMethod === 'wallet',
        } as any).unwrap();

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
            message: `${plan.name} has been successfully activated using your wallet points!`,
          });
          await refetchEntitlements();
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
        console.log("checkout error", err);
        modal.error({
          title: "Error",
          message: err?.data?.message || err?.data?.error || err?.message || "Failed to initiate payment",
        });
      } finally {
        setCheckingOutPlanId(null);
      }
    };

    if (walletBalance >= planPrice && planPrice > 0) {
      modal.info({
        title: "Payment Option",
        message: `You have ₦${walletBalance.toLocaleString()} available in your wallet. Would you like to use your wallet balance to pay for ${plan.name} (₦${planPrice.toLocaleString()})?`,
        confirmLabel: "Pay with Wallet",
        cancelLabel: "Pay with Paystack",
        onConfirm: () => {
          executeCheckout('wallet');
        },
        onCancel: () => {
          executeCheckout('paystack');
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

  // Allowed service categories per role based on client specification matrix
  const roleAllowedServices = useMemo(() => {
    switch (accountType) {
      case "Tenant":
        return ["match_alerts", "prime_access"];
      case "Landlord":
        return ["match_alerts", "legal_docs", "listing_boost", "prime_access"];
      case "Agent":
        return ["match_alerts", "legal_docs", "listing_boost", "boost_profile", "prime_access"];
      case "Service Provider":
        return ["job_plug", "boost_profile", "prime_access"];
      default:
        return ["match_alerts", "legal_docs", "listing_boost", "job_plug", "boost_profile", "prime_access"];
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

    // Role-filter the plans
    return plansList.filter((item) => roleAllowedServices.includes(item.serviceCode));
  }, [catalog, accountType, roleAllowedServices]);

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
    subscriptions,
    isSubscriptionsLoading,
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
