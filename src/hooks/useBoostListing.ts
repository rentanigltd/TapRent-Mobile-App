/* eslint-disable react-hooks/set-state-in-effect */
import {
  selectIsPrimeUser,
  selectUser,
} from "@/features/auth/authSelectors";
import { selectAllProperties } from "@/features/properties/propertiesSelectors";
import {
  billingApi,
  useBoostPrimeListingMutation,
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useGetPropertyBoostStatusQuery,
  useInitiatePropertyBoostCheckoutMutation,
} from "@/services/billingApi";
import { useGetMyPropertiesQuery } from "@/services/propertiesApi";
import { resolveNigeriaStateName } from "@/services/locationApi";
import { useGetUserProfileQuery } from "@/services/userApi";
import { useGetWalletQuery } from "@/services/walletApi";
import { Property } from "@/types/property";
import {
  extractAvailableWalletBalance,
  isPrimeCreditExhaustedError,
  resolvePrimeBoostCredits,
} from "@/utils/billingHelpers";
import { useToast } from "@omnitoast/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export interface BoostPackage {
  id: string;
  title: string;
  price: string;
  priceAmount: number;
  duration: string;
  badge: string;
  icon: string;
  features: string[];
}

export function useBoostListing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const searchParams = useLocalSearchParams<{
    id?: string;
    property_id?: string;
    propertyId?: string;
  }>();

  const user = useSelector(selectUser);
  const reduxProperties = useSelector(selectAllProperties);
  const {
    data: myOwnedProperties,
    isLoading: isPropertiesLoading,
    isFetching: isPropertiesFetching,
    isError: isPropertiesError,
    refetch: refetchMyProperties,
  } = useGetMyPropertiesQuery();

  // Authoritatively use /properties/me endpoint; fallback to user-filtered Redux properties offline
  const myProperties: Property[] = useMemo(() => {
    if (Array.isArray(myOwnedProperties)) {
      return myOwnedProperties;
    }
    if (user?.id) {
      return reduxProperties.filter((p) => p.owner_id === user.id);
    }
    return [];
  }, [myOwnedProperties, reduxProperties, user]);

  const routePropertyId =
    searchParams.property_id ||
    searchParams.id ||
    searchParams.propertyId ||
    "";

  // Explicit selection: do NOT auto-select first property
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("");
  const hasValidatedRouteRef = useRef(false);

  // Validate route-supplied property ID against owned listings once properties are loaded
  useEffect(() => {
    if (hasValidatedRouteRef.current) return;
    if (isPropertiesLoading) return;

    if (routePropertyId) {
      hasValidatedRouteRef.current = true;
      const isOwned = myProperties.some((p) => p.id === routePropertyId);
      if (isOwned) {
        setSelectedPropertyId(routePropertyId);
      } else {
        setSelectedPropertyId("");
        modal.error({
          title: "Invalid Property",
          message:
            "The requested property listing was not found in your owned properties. You can only boost properties you own.",
        });
      }
    } else {
      hasValidatedRouteRef.current = true;
      // No route property ID provided: require explicit selection, do NOT auto-select myProperties[0]
      setSelectedPropertyId("");
    }
  }, [routePropertyId, myProperties, isPropertiesLoading, modal]);

  const selectedProperty = useMemo(() => {
    return myProperties.find((p) => p.id === selectedPropertyId) || null;
  }, [myProperties, selectedPropertyId]);

  const effectivePricingState = useMemo(() => {
    const rawState =
      selectedProperty?.address?.state ||
      (selectedProperty as { state?: string } | null)?.state ||
      (user as { state?: string; address?: { state?: string }; profile?: { state?: string } } | null)?.state ||
      (user as { address?: { state?: string } } | null)?.address?.state ||
      (user as { profile?: { state?: string } } | null)?.profile?.state;
    const normalized = resolveNigeriaStateName(rawState);
    if (normalized) return normalized;
    return typeof rawState === "string" && rawState.trim().length > 0 ? rawState.trim() : undefined;
  }, [selectedProperty, user]);

  // Fetch catalog for listing_boost plans using property/user state pricing
  const {
    data: catalog = [],
    isLoading: isCatalogLoading,
    isFetching: isCatalogFetching,
    isError: isCatalogError,
    refetch: refetchCatalog,
  } = useGetCatalogQuery(effectivePricingState);
  const boostCatalogItem = catalog.find(
    (c) => c.service.code === "listing_boost",
  );

  const boostPackages: BoostPackage[] = useMemo(() => {
    if (
      boostCatalogItem &&
      boostCatalogItem.plans &&
      boostCatalogItem.plans.length > 0
    ) {
      return boostCatalogItem.plans.map((p, idx) => {
        const priceNum = p.price_ngn ?? p.price ?? 0;
        const durationDays = p.duration_days ?? 7;
        const isBestValue = idx === 1 || durationDays > 7;
        return {
          id: p.id,
          title: p.name || `${durationDays}-Day Boost`,
          price: `₦${priceNum.toLocaleString()}`,
          priceAmount: priceNum,
          duration: `${durationDays} Days`,
          badge: isBestValue ? "BEST VALUE" : "POPULAR",
          icon: isBestValue ? "rocket-outline" : "star-outline",
          features:
            Array.isArray(p.features) && p.features.length > 0
              ? p.features
              : [
                "Top position ranking in search results",
                "Featured listing badge for active tenants",
                "Higher inspection inquiry rate",
              ],
        };
      });
    }
    return [];
  }, [boostCatalogItem]);

  const [selectedPackage, setSelectedPackage] = useState<string>("");

  useEffect(() => {
    if (
      boostPackages.length > 0 &&
      (!selectedPackage || !boostPackages.some((p) => p.id === selectedPackage))
    ) {
      setSelectedPackage(boostPackages[0].id);
    }
  }, [boostPackages, selectedPackage]);

  // Prime status from Redux auth state or user profile query
  const isPrimeUserFromAuth = useSelector(selectIsPrimeUser);
  const { data: userProfileRes } = useGetUserProfileQuery();
  const isPrimeUser = Boolean(
    isPrimeUserFromAuth || userProfileRes?.data?.is_prime_user,
  );

  // Authoritative Prime boost credits strictly from `prime_access.units_balance`
  const {
    data: entitlements = [],
    isFetching: isEntitlementsLoading,
    refetch: refetchEntitlements,
  } = useGetEntitlementsQuery();
  const {
    primeCreditsRemaining,
    isCreditsExhausted: isPrimeCreditsExhausted,
  } = useMemo(() => resolvePrimeBoostCredits(entitlements), [entitlements]);

  // Authoritative NGN wallet balance for wallet checkout (M-08)
  const {
    data: walletRes,
    isError: isWalletError,
    refetch: refetchWallet,
  } = useGetWalletQuery();
  const isWalletLoaded = Boolean(walletRes?.data?.wallet && !isWalletError);
  const {
    availableBalance: walletAvailableBalance,
    isFrozen: isWalletFrozen,
  } = useMemo(() => extractAvailableWalletBalance(walletRes), [walletRes]);

  const isSelectedPropertyInvalid = Boolean(
    selectedPropertyId &&
      !isPropertiesLoading &&
      !isPropertiesError &&
      !selectedProperty
  );

  const isRefreshing = Boolean(
    isPropertiesFetching || isCatalogFetching || isEntitlementsLoading
  );

  const [boostPrimeListing, { isLoading: isApplyingPrimeBoost }] =
    useBoostPrimeListingMutation();

  // Boost status query for current property
  const {
    data: boostStatus,
    isLoading: isBoostStatusLoading,
    refetch: refetchBoostStatus,
  } = useGetPropertyBoostStatusQuery(selectedPropertyId, {
    skip: !selectedPropertyId,
  });

  const [initiateBoostCheckout, { isLoading: isInitiatingCheckout }] =
    useInitiatePropertyBoostCheckoutMutation();

  // Paystack checkout modal state
  const [isCheckoutModalVisible, setIsCheckoutModalVisible] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [checkoutReference, setCheckoutReference] = useState<string | null>(
    null,
  );

  const activePkg = useMemo(() => {
    return (
      boostPackages.find((p) => p.id === selectedPackage) ||
      boostPackages[0] ||
      null
    );
  }, [boostPackages, selectedPackage]);

  // Prime 1-click boost action
  const handleApplyPrimeBoost = () => {
    if (!selectedPropertyId) {
      modal.error({
        title: "No Property Selected",
        message: "Please choose a property listing to boost.",
      });
      return;
    }

    if (isPrimeCreditsExhausted) {
      modal.info({
        title: "Prime Boost Credits Exhausted",
        message:
          "You have used all available Prime boost credits for your current billing period. To boost another listing now, please choose one of the boost packages below.",
      });
      return;
    }

    if (isApplyingPrimeBoost) {
      return;
    }

    const creditNote =
      primeCreditsRemaining !== null
        ? ` (${primeCreditsRemaining} Prime boost credit${primeCreditsRemaining === 1 ? "" : "s"} remaining).`
        : ".";

    modal.info({
      title: "Apply Prime Boost",
      message: `Boost "${selectedProperty?.title || "your property"}" using your Prime boost credit at ₦0${creditNote}`,
      confirmLabel: "Confirm Boost (₦0)",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          const res: any = await boostPrimeListing(selectedPropertyId).unwrap();
          if (res && (res.success === false || res.error)) {
            const errMsg = res.error || res.message || "Unable to apply Prime boost.";
            await refetchEntitlements();
            if (isPrimeCreditExhaustedError(errMsg)) {
              modal.info({
                title: "Prime Boost Credits Exhausted",
                message:
                  "You have used all available Prime boost credits for your current billing period. To boost another listing now, please choose one of the boost packages below.",
              });
            } else {
              modal.error({
                title: "Prime Boost Failed",
                message: errMsg,
              });
            }
            return;
          }
          modal.success({
            title: "Prime Boost Activated!",
            message: res?.message || "Your listing has been boosted with your Prime benefit.",
          });
          await Promise.all([refetchBoostStatus(), refetchEntitlements()]);
          dispatch(billingApi.util.invalidateTags(["Billing", "Properties"]));
          setTimeout(() => {
            router.back();
          }, 1200);
        } catch (err: any) {
          console.error("[PrimeBoost] Error:", err);
          const errorMsg =
            err?.data?.error || err?.data?.message || err?.message || "Unable to apply Prime boost.";
          await refetchEntitlements();
          if (isPrimeCreditExhaustedError(errorMsg)) {
            modal.info({
              title: "Prime Boost Credits Exhausted",
              message:
                "You have used all available Prime boost credits for your current billing period. To boost another listing now, please choose one of the boost packages below.",
            });
          } else {
            modal.error({
              title: "Prime Boost Error",
              message: errorMsg,
            });
          }
        }
      },
    });
  };

  // Verify entitlement / boost status polling callback for PaystackCheckoutModal
  const verifyEntitlement = useCallback(async (): Promise<boolean> => {
    if (!selectedPropertyId) return false;
    try {
      const result = await refetchBoostStatus();
      if (result.data && result.data.is_boosted) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [refetchBoostStatus, selectedPropertyId]);

  const executeBoostCheckout = async (paymentMethod: "paystack" | "wallet") => {
    if (!selectedPropertyId || !activePkg) return;
    if (isInitiatingCheckout || isCheckoutModalVisible) return;

    try {
      const targetState = selectedProperty?.address?.state || "Lagos";

      const res: any = await initiateBoostCheckout({
        property_id: selectedPropertyId,
        plan_id: activePkg.id,
        payment_method: paymentMethod,
        state: targetState,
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
        res?.reference || res?.data?.reference || res?.access_code || null;

      if (paymentMethod === "wallet" && !url) {
        modal.success({
          title: "Boost Activated",
          message:
            res?.message ||
            (activePkg?.title
              ? `Your listing is now boosted with ${activePkg.title} using your wallet balance.`
              : "Your listing is now boosted using your wallet balance."),
        });
        await Promise.all([
          refetchBoostStatus(),
          refetchEntitlements(),
          refetchWallet(),
        ]);
        dispatch(
          billingApi.util.invalidateTags(["Billing", "Properties", "Wallet", "Ledger"])
        );
        setTimeout(() => {
          router.back();
        }, 1200);
        return;
      }

      if (url && typeof url === "string") {
        setCheckoutUrl(url);
        setCheckoutReference(ref);
        setIsCheckoutModalVisible(true);
      } else {
        modal.error({
          title: "Payment Error",
          message:
            res?.message ||
            res?.error ||
            "Failed to retrieve secure Paystack checkout authorization URL from server.",
        });
      }
    } catch (err: any) {
      console.error("[PropertyBoostCheckout] Error:", err);
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "Could not initiate boost checkout. Please try again.";

      modal.error({
        title: "Checkout Error",
        message: errorMessage,
      });
    }
  };

  const handleApplyBoost = async () => {
    if (!selectedPropertyId) {
      modal.error({
        title: "No Property Selected",
        message: "Please choose a property listing to boost.",
      });
      return;
    }

    if (!activePkg) {
      modal.error({
        title: "No Plan Selected",
        message: "Please choose a boost package.",
      });
      return;
    }

    // Atomic in-flight and presentation lock to prevent duplicate taps and modal collisions
    if (isInitiatingCheckout || isCheckoutModalVisible) {
      return;
    }

    if (
      !isWalletFrozen &&
      activePkg.priceAmount > 0 &&
      walletAvailableBalance >= activePkg.priceAmount
    ) {
      modal.info({
        title: "Choose Payment Method",
        message: `Proceed with the ${activePkg.title} (${activePkg.price}) `,
        confirmLabel: "Pay with Wallet",
        cancelLabel: "Pay with Paystack",
        onConfirm: () => {
          void executeBoostCheckout("wallet");
        },
        onCancel: () => {
          void executeBoostCheckout("paystack");
        },
      });
      // modal.info({
      //   title: "Choose Payment Method",
      //   message: `You have ₦${walletAvailableBalance.toLocaleString()} available in your Renta Wallet. Would you like to pay for ${activePkg.title} (${activePkg.price}) using your wallet balance or Paystack?`,
      //   confirmLabel: "Pay with Wallet",
      //   cancelLabel: "Pay with Paystack",
      //   onConfirm: () => {
      //     void executeBoostCheckout("wallet");
      //   },
      //   onCancel: () => {
      //     void executeBoostCheckout("paystack");
      //   },
      // });
      return;
    }

    await executeBoostCheckout("paystack");
  };

  const handleCheckoutSuccess = useCallback(() => {
    setIsCheckoutModalVisible(false);
    setCheckoutUrl(null);
    setCheckoutReference(null);
    modal.success({
      title: "Boost Activated",
      message: activePkg?.title
        ? `Your listing is now boosted with ${activePkg.title}.`
        : "Your listing is now boosted.",
    });
    refetchBoostStatus();
    // Invalidate properties cache so the app updates badge
    dispatch(billingApi.util.invalidateTags(["Billing", "Properties"]));
    setTimeout(() => {
      router.back();
    }, 1200);
  }, [activePkg, dispatch, modal, refetchBoostStatus, router]);

  const handleCheckoutCancel = useCallback(() => {
    setIsCheckoutModalVisible(false);
    setCheckoutUrl(null);
    setCheckoutReference(null);
    toast.info("Checkout cancelled.");
    refetchBoostStatus();
  }, [refetchBoostStatus, toast]);

  const handleCloseCheckoutModal = useCallback(() => {
    setIsCheckoutModalVisible(false);
    setCheckoutUrl(null);
    setCheckoutReference(null);
    refetchBoostStatus();
  }, [refetchBoostStatus]);

  const handleRefresh = useCallback(async () => {
    const tasks: Promise<unknown>[] = [
      refetchMyProperties(),
      refetchCatalog(),
      refetchEntitlements(),
      refetchWallet(),
    ];
    if (selectedPropertyId) {
      tasks.push(refetchBoostStatus());
    }
    await Promise.allSettled(tasks);
  }, [
    refetchBoostStatus,
    refetchCatalog,
    refetchEntitlements,
    refetchMyProperties,
    refetchWallet,
    selectedPropertyId,
  ]);

  return {
    router,
    toast,
    modal,
    boostPackages,
    isCatalogLoading,
    isCatalogError,
    refetchCatalog,
    selectedPackage,
    setSelectedPackage,
    activePkg,
    selectedProperty,
    selectedPropertyId,
    setSelectedPropertyId,
    isSelectedPropertyInvalid,
    myProperties,
    isPropertiesLoading,
    isPropertiesError,
    refetchMyProperties,
    isRefreshing,
    handleRefresh,
    boostStatus,
    isBoostStatusLoading,
    isInitiatingCheckout,
    isPrimeUser,
    primeCreditsRemaining,
    isPrimeCreditsExhausted,
    isEntitlementsLoading,
    isWalletLoaded,
    walletAvailableBalance,
    isWalletFrozen,
    isApplyingPrimeBoost,
    handleApplyPrimeBoost,
    // Paystack checkout modal props
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    verifyEntitlement,
    handleApplyBoost,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
  };
}
