import { selectAccountType } from '@/features/auth/authSelectors';
import {
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useInitiateCheckoutMutation,
} from '@/services/billingApi';
import { useGetWalletQuery } from '@/services/walletApi';
import { extractAvailableWalletBalance } from '@/utils/billingHelpers';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

export interface PlanOption {
  id: string;
  title: string;
  price: number;
  formattedPrice: string;
  durationLabel: string;
  billingType?: string;
  features: string[];
  serviceCode: string;
  monthlyPrice?: string;
  annualPrice?: string;
}

export type PlanDetails = PlanOption;
export type BillingCycle = 'monthly' | 'annual' | string;

export function usePremium() {
  const router = useRouter();
  const params = useLocalSearchParams<{ serviceCode?: string }>();
  const requestedServiceCode = params?.serviceCode;

  const { toast, modal } = useToast();
  const accountType = useSelector(selectAccountType);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<string>('');

  // API Queries
  const { data: catalog, isLoading: isCatalogLoading, refetch: refetchCatalog } = useGetCatalogQuery(selectedState);
  const { data: entitlements, isLoading: isEntitlementsLoading, refetch: refetchEntitlements } = useGetEntitlementsQuery();
  const [initiateCheckout, { isLoading: isCheckoutLoading }] = useInitiateCheckoutMutation();

  // Map account role to target service code, respecting requestedServiceCode if passed
  let targetServiceCode = requestedServiceCode || 'match_alerts';
  if (!requestedServiceCode) {
    if (accountType === 'Landlord' || accountType === 'Agent') targetServiceCode = 'listing_boost';
    else if (accountType === 'Service Provider') targetServiceCode = 'job_plug';
    else targetServiceCode = 'match_alerts';
  }

  const catalogItem = catalog?.find((item) => item.service.code === targetServiceCode);

  // Real plans from catalog
  const availablePlans: PlanOption[] = useMemo(() => {
    if (catalogItem && catalogItem.plans && catalogItem.plans.length > 0) {
      return catalogItem.plans.map((p) => {
        const priceVal = p.price_ngn ?? p.price ?? 0;
        let duration = '/ month';
        if (p.duration_days) {
          duration = p.duration_days === 30 ? '/ month' : `/ ${p.duration_days} days`;
        } else if (p.billing_type === 'pay_per_use') {
          duration = '/ use';
        }

        const formatted = `₦${priceVal.toLocaleString()}`;

        return {
          id: p.id,
          title: p.name || catalogItem.service.name,
          price: priceVal,
          formattedPrice: formatted,
          durationLabel: duration,
          billingType: p.billing_type,
          monthlyPrice: formatted,
          annualPrice: formatted,
          features:
            Array.isArray(p.features) && p.features.length > 0
              ? p.features
              : [
                  catalogItem.service.description || 'Full platform access',
                  'Instant real-time platform priority',
                  '0% hidden charges or lock-in contracts',
                ],
          serviceCode: targetServiceCode,
        };
      });
    }

    // If user explicitly requested Match Alerts (e.g. from match alert upgrade pop-up)
    if (targetServiceCode === 'match_alerts') {
      return [
        {
          id: 'pln_ma_monthly_30d',
          title: 'Match Alerts — 30 Days',
          price: 2500,
          formattedPrice: '₦2,500',
          durationLabel: '/ 30 days',
          billingType: 'recurring',
          monthlyPrice: '₦2,500',
          annualPrice: '₦2,500',
          features: [
            'Up to 10 active Match Alerts with precise city & neighborhood filters',
            'Instant priority SMS & email alerts when matching listings are published',
            'Price range and bedroom/amenity filter matching',
            'Verified priority inspection booking',
            'Unlimited agreements in Document Vault',
          ],
          serviceCode: 'match_alerts',
        },
        {
          id: 'pln_ma_weekly_01',
          title: 'Match Alerts — 7 Days',
          price: 800,
          formattedPrice: '₦800',
          durationLabel: '/ 7 days',
          billingType: 'duration_pass',
          monthlyPrice: '₦800',
          annualPrice: '₦800',
          features: [
            'Up to 3 active Match Alerts',
            'Instant priority push notifications for matching properties',
            'Unlimited agreements in Document Vault',
          ],
          serviceCode: 'match_alerts',
        },
      ];
    }

    // Role-specific plans matching testing-document.md
    if (accountType === 'Landlord' || accountType === 'Agent') {
      return [
        {
          id: 'pln_prime_monthly',
          title: 'PRIME ACCESS — Monthly',
          price: 12500,
          formattedPrice: '₦12,500',
          durationLabel: '/ month',
          billingType: 'recurring',
          monthlyPrice: '₦12,500',
          annualPrice: '₦12,500',
          features: [
            'All-in-One full platform access for Landlord & Agent',
            'Unlimited direct property listings with boosted search ranking',
            'Full access to Generate Legal Document forms',
            'Automated SMS rent due reminders and tenant invitations',
            'Direct tenant messaging and Ticket Review dashboard',
            '0% platform commission on completed rental deals',
          ],
          serviceCode: 'listing_boost',
        },
        {
          id: 'pln_boost_14d_01',
          title: '14-Day Listing Boost',
          price: 7500,
          formattedPrice: '₦7,500',
          durationLabel: '/ 14 days',
          billingType: 'duration_pass',
          monthlyPrice: '₦7,500',
          annualPrice: '₦7,500',
          features: [
            'Post unlimited direct property listings',
            'Top search ranking boost for 14 days',
            'Automated SMS rent due reminders to tenants',
            'Full access to Legal contract generator',
          ],
          serviceCode: 'listing_boost',
        },
        {
          id: 'pln_boost_7d_01',
          title: '7-Day Listing Boost',
          price: 4000,
          formattedPrice: '₦4,000',
          durationLabel: '/ 7 days',
          billingType: 'duration_pass',
          monthlyPrice: '₦4,000',
          annualPrice: '₦4,000',
          features: [
            'Post direct property listings',
            'Top search ranking boost for 7 days',
            'Access to Legal contract generator',
          ],
          serviceCode: 'listing_boost',
        },
      ];
    } else if (accountType === 'Service Provider') {
      return [
        {
          id: 'pln_jp_monthly_30d',
          title: 'Job Plug — 30 Days',
          price: 3500,
          formattedPrice: '₦3,500',
          durationLabel: '/ 30 days',
          billingType: 'recurring',
          monthlyPrice: '₦3,500',
          annualPrice: '₦3,500',
          features: [
            'Top listing placement in trade directory for 30 days',
            'Unlimited job leads, direct client phone calls & WhatsApp',
            'Verified Artisan / Service Provider badge',
            'Instant notifications for new job postings in your trade & city',
            '0% platform commission on completed jobs',
          ],
          serviceCode: 'job_plug',
        },
        {
          id: 'pln_jp_weekly_01',
          title: 'Job Plug — 7 Days',
          price: 1000,
          formattedPrice: '₦1,000',
          durationLabel: '/ 7 days',
          billingType: 'duration_pass',
          monthlyPrice: '₦1,000',
          annualPrice: '₦1,000',
          features: [
            'Top listing placement in trade directory for 7 days',
            'Direct phone call & WhatsApp client connection',
            '0% platform commission on completed jobs',
          ],
          serviceCode: 'job_plug',
        },
      ];
    }

    // Tenant Plans: Match Alerts only
    return [
      {
        id: 'pln_ma_monthly_30d',
        title: 'Match Alerts — 30 Days',
        price: 2500,
        formattedPrice: '₦2,500',
        durationLabel: '/ 30 days',
        billingType: 'recurring',
        monthlyPrice: '₦2,500',
        annualPrice: '₦2,500',
        features: [
          'Up to 10 active Match Alerts with precise city & neighborhood filters',
          'Instant priority SMS & email alerts when matching listings are published',
          'Price range and bedroom/amenity filter matching',
          'Verified Tenant priority inspection booking',
          'Unlimited agreements in Document Vault',
        ],
        serviceCode: 'match_alerts',
      },
      {
        id: 'pln_ma_weekly_7d',
        title: 'Match Alerts — 7 Days',
        price: 1000,
        formattedPrice: '₦1,000',
        durationLabel: '/ 7 days',
        billingType: 'duration_pass',
        monthlyPrice: '₦1,000',
        annualPrice: '₦1,000',
        features: [
          'Up to 5 active Match Alerts',
          'Instant alert notifications for new listings in your target city',
          'Priority inspection booking',
        ],
        serviceCode: 'match_alerts',
      },
    ];
  }, [catalogItem, accountType, targetServiceCode]);

  const activePlan = availablePlans.find((p) => p.id === selectedPlanId) || availablePlans[0];
  const plan = activePlan;

  const [isCheckoutModalVisible, setIsCheckoutModalVisible] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [checkoutReference, setCheckoutReference] = useState<string | null>(null);

  // Authoritative NGN Wallet balance for checkout (M-08)
  const { data: walletRes, refetch: refetchWallet } = useGetWalletQuery();
  const { availableBalance: walletCashBalance, isFrozen: isWalletFrozen } = useMemo(
    () => extractAvailableWalletBalance(walletRes),
    [walletRes]
  );
  const [isPaymentOptionsModalVisible, setIsPaymentOptionsModalVisible] = useState(false);
  const [applyRewardPoints, setApplyRewardPoints] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'card' | 'wallet'>('card');
  const userRewardPoints = 0;

  const pointsDiscount = 0;
  const finalPriceNgn = Math.max(0, plan.price);

  // Active entitlement for current service (strictly server-authoritative)
  const currentEntitlement = entitlements?.find((e) => e.service_code === plan.serviceCode);

  const verifyEntitlement = useCallback(async (): Promise<boolean> => {
    try {
      const refreshed = await refetchEntitlements();
      const ent = (refreshed.data || []).find((e) => e.service_code === plan.serviceCode);
      return Boolean(ent && ent.has_access && ent.status !== 'expired');
    } catch {
      return false;
    }
  }, [plan.serviceCode, refetchEntitlements]);

  const handleSubscribe = () => {
    if (isCheckoutLoading || isCheckoutModalVisible) {
      return;
    }
    // Open payment options modal to allow wallet or points
    setIsPaymentOptionsModalVisible(true);
  };

  const handleConfirmPayment = async () => {
    setIsPaymentOptionsModalVisible(false);

    if (selectedPaymentMethod === 'wallet') {
      if (isWalletFrozen) {
        toast.error('Your wallet is currently frozen. Please pay with Paystack.');
        return;
      }
      if (walletCashBalance < plan.price) {
        toast.error(
          `Insufficient wallet balance (₦${walletCashBalance.toLocaleString()} available). Please top up or pay with Paystack.`
        );
        return;
      }
    }

    const paymentMethod: 'wallet' | 'paystack' =
      selectedPaymentMethod === 'wallet' ? 'wallet' : 'paystack';

    try {
      const planIdToUse = plan.id;
      const checkoutRes: any = await initiateCheckout({
        plan_id: planIdToUse,
        state: selectedState || 'Lagos',
        payment_method: paymentMethod,
        redirect_url: 'https://taprent.ng/billing/callback',
      }).unwrap();

      const url =
        (typeof checkoutRes === 'string' ? checkoutRes : null) ||
        checkoutRes?.authorization_url ||
        checkoutRes?.checkout_url ||
        checkoutRes?.payment_url ||
        checkoutRes?.url ||
        checkoutRes?.data?.authorization_url ||
        checkoutRes?.data?.checkout_url ||
        checkoutRes?.data?.payment_url;

      const ref =
        checkoutRes?.reference ||
        checkoutRes?.data?.reference ||
        checkoutRes?.access_code ||
        null;

      if (paymentMethod === 'wallet' && !url) {
        modal.success({
          title: 'Subscription Activated',
          message:
            checkoutRes?.message ||
            `Your ${plan.title} is now active using your wallet balance.`,
        });
        await Promise.all([refetchEntitlements(), refetchWallet()]);
        return;
      }

      if (url && typeof url === 'string') {
        setCheckoutUrl(url);
        setCheckoutReference(ref);
        setIsCheckoutModalVisible(true);
      } else {
        modal.error({
          title: 'Checkout Error',
          message: checkoutRes?.message || checkoutRes?.error || 'No payment checkout URL returned from server.',
        });
        refetchEntitlements();
      }
    } catch (err: any) {
      const errorMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to initiate payment. Please try again later.';

      modal.error({
        title: 'Checkout Error',
        message: errorMsg,
      });
    }
  };

  const handleCheckoutSuccess = useCallback(() => {
    setIsCheckoutModalVisible(false);
    modal.success({
      title: 'Subscription Activated',
      message: `Congratulations! Your ${plan.title} is now active.`,
    });
    refetchEntitlements();
  }, [modal, plan.title, refetchEntitlements]);

  const handleCheckoutCancel = useCallback(() => {
    setIsCheckoutModalVisible(false);
    toast.info('Checkout cancelled. No subscription was activated.');
    refetchEntitlements();
  }, [refetchEntitlements, toast]);

  const handleCloseCheckoutModal = useCallback(() => {
    setIsCheckoutModalVisible(false);
    refetchEntitlements();
  }, [refetchEntitlements]);

  const handleShowInfo = () => {
    toast.info('Unlock maximum reach and features.');
  };

  const handleGoBack = () => {
    router.back();
  };

  return {
    accountType,
    availablePlans,
    activePlan,
    selectedPlanId,
    setSelectedPlanId,
    selectedState,
    setSelectedState,
    plan,
    currentEntitlement,
    isCatalogLoading,
    isCheckoutLoading,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    isPaymentOptionsModalVisible,
    setIsPaymentOptionsModalVisible,
    applyRewardPoints,
    setApplyRewardPoints,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    walletCashBalance,
    userRewardPoints,
    pointsDiscount,
    finalPriceNgn,
    handleSubscribe,
    handleConfirmPayment,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
    verifyEntitlement,
    handleShowInfo,
    handleGoBack,
    refetchCatalog,
    refetchEntitlements,
  };
}
