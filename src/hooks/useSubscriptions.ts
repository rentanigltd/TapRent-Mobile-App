import { selectAccountType, selectUser } from "@/features/auth/authSelectors";
import {
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useInitiateCheckoutMutation,
} from "@/services/billingApi";
import { BillingPlan } from "@/types/billing";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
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

  const handleCheckout = async (plan: BillingPlan) => {
    try {
      setCheckingOutPlanId(plan.id);
      const res = await initiateCheckout({ plan_id: plan.id }).unwrap();
      const checkoutUrl = res.checkout_url || res.authorization_url;

      if (checkoutUrl) {
        const browserRes = await WebBrowser.openBrowserAsync(checkoutUrl);
        if (browserRes.type === 'cancel') {
          toast.info("Checkout cancelled. No subscription was activated.");
          await refetchEntitlements();
          return;
        }

        toast.info("Verifying subscription with server...");
        let confirmed = false;
        for (let i = 0; i < 3; i++) {
          const updated = await refetchEntitlements();
          const ent = (updated.data || []).find((e) => e.service_code === plan.service_code);
          if (ent && ent.has_access && ent.status !== 'expired') {
            confirmed = true;
            break;
          }
          if (i < 2) {
            await new Promise((r) => setTimeout(r, 2500));
          }
        }

        if (confirmed) {
          modal.success({
            title: "Subscription Active",
            message: `Your plan ${plan.name} has been activated!`,
          });
        } else {
          modal.info({
            title: "Payment Processing",
            message: "Payment submitted. Your plan will activate once confirmed by the payment gateway.",
          });
        }
      } else {
        modal.error({
          title: "Error",
          message: res.message || "Failed to retrieve checkout URL from server.",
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
    handleRefresh,
    handleCheckout,
  };
}
