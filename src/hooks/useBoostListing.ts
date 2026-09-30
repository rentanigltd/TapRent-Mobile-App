import { selectAccountType } from "@/features/auth/authSelectors";
import { selectAllProperties } from "@/features/properties/propertiesSelectors";
import {
  billingApi,
  useGetCatalogQuery,
  useGetPropertyBoostStatusQuery,
  useInitiatePropertyBoostCheckoutMutation,
} from "@/services/billingApi";
import { useGetPropertiesQuery } from "@/services/propertiesApi";
import { Property } from "@/types/property";
import { useToast } from "@omnitoast/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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

export const FALLBACK_BOOST_PACKAGES: BoostPackage[] = [
  {
    id: "pln_boost_7d_01",
    title: "7-Day Listing Boost",
    price: "₦4,000",
    priceAmount: 4000,
    duration: "7 Days",
    badge: "POPULAR",
    icon: "star-outline",
    features: [
      "Top ranking boost in search results",
      "Priority badge on listing card",
      "3x more tenant views on average",
    ],
  },
  {
    id: "pln_boost_14d_01",
    title: "14-Day Super Boost",
    price: "₦7,500",
    priceAmount: 7500,
    duration: "14 Days",
    badge: "BEST VALUE",
    icon: "rocket-outline",
    features: [
      "Top ranking boost in search & category filters",
      "Featured placement on app homepage carousel",
      "Up to 10x higher inspection booking requests",
      "Dedicated verified badge highlight",
    ],
  },
];

export function useBoostListing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const searchParams = useLocalSearchParams<{
    id?: string;
    property_id?: string;
    propertyId?: string;
  }>();

  const accountType = useSelector(selectAccountType);
  const reduxProperties = useSelector(selectAllProperties);
  const { data: apiProperties } = useGetPropertiesQuery();

  // Combine properties to allow selecting a property if none passed in route
  const myProperties: Property[] = useMemo(() => {
    return (apiProperties && apiProperties.length > 0)
      ? apiProperties
      : reduxProperties;
  }, [apiProperties, reduxProperties]);

  const initialPropertyId =
    searchParams.property_id ||
    searchParams.id ||
    searchParams.propertyId ||
    myProperties[0]?.id ||
    "";

  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(initialPropertyId);

  // If initialPropertyId was empty but properties loaded later, set it
  useEffect(() => {
    if (!selectedPropertyId && myProperties.length > 0 && myProperties[0]?.id) {
      setSelectedPropertyId(myProperties[0].id);
    }
  }, [selectedPropertyId, myProperties]);

  const selectedProperty = useMemo(() => {
    return myProperties.find((p) => p.id === selectedPropertyId) || null;
  }, [myProperties, selectedPropertyId]);

  // Fetch catalog for listing_boost plans
  const { data: catalog = [] } = useGetCatalogQuery();
  const boostCatalogItem = catalog.find((c) => c.service.code === "listing_boost");

  const boostPackages: BoostPackage[] = useMemo(() => {
    if (boostCatalogItem && boostCatalogItem.plans && boostCatalogItem.plans.length > 0) {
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
          features: Array.isArray(p.features) && p.features.length > 0
            ? p.features
            : [
                "Top position ranking in search results",
                "Featured listing badge for active tenants",
                "Higher inspection inquiry rate",
              ],
        };
      });
    }
    return FALLBACK_BOOST_PACKAGES;
  }, [boostCatalogItem]);

  const [selectedPackage, setSelectedPackage] = useState<string>(
    boostPackages[0]?.id || "pln_boost_7d_01"
  );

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
  const [checkoutReference, setCheckoutReference] = useState<string | null>(null);

  const activePkg = useMemo(() => {
    return boostPackages.find((p) => p.id === selectedPackage) || boostPackages[0];
  }, [boostPackages, selectedPackage]);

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

  const handleApplyBoost = () => {
    if (!selectedPropertyId) {
      modal.error({
        title: "No Property Selected",
        message: "Please choose a property listing to boost.",
      });
      return;
    }

    if (isInitiatingCheckout || isCheckoutModalVisible) {
      return;
    }

    modal.info({
      title: `Confirm ${activePkg?.title}`,
      message: `Activate ${activePkg?.title} for ${selectedProperty?.title || 'your property'} at ${activePkg?.price} via secure Paystack checkout.`,
      confirmLabel: "Proceed to Payment",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          const res: any = await initiateBoostCheckout({
            property_id: selectedPropertyId,
            plan_id: activePkg.id,
            state: "Lagos",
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
                "Failed to retrieve Paystack authorization URL from server.",
            });
          }
        } catch (err: any) {
          console.error("[PropertyBoostCheckout] Error:", err);
          modal.error({
            title: "Checkout Error",
            message:
              err?.data?.message ||
              err?.data?.error ||
              err?.message ||
              "Unable to initialize property boost checkout.",
          });
        }
      },
    });
  };

  const handleCheckoutSuccess = useCallback(() => {
    setIsCheckoutModalVisible(false);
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
  }, [activePkg?.title, dispatch, modal, refetchBoostStatus, router]);

  const handleCheckoutCancel = useCallback(() => {
    setIsCheckoutModalVisible(false);
    toast.info("Checkout cancelled.");
    refetchBoostStatus();
  }, [refetchBoostStatus, toast]);

  const handleCloseCheckoutModal = useCallback(() => {
    setIsCheckoutModalVisible(false);
    refetchBoostStatus();
  }, [refetchBoostStatus]);

  return {
    router,
    toast,
    modal,
    boostPackages,
    selectedPackage,
    setSelectedPackage,
    activePkg,
    selectedProperty,
    selectedPropertyId,
    setSelectedPropertyId,
    myProperties,
    boostStatus,
    isBoostStatusLoading,
    isInitiatingCheckout,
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
