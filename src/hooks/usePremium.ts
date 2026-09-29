import { selectAccountType } from '@/features/auth/authSelectors';
import {
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useInitiateCheckoutMutation,
} from '@/services/billingApi';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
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
  const { toast, modal } = useToast();
  const accountType = useSelector(selectAccountType);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<string>('');

  // API Queries
  const { data: catalog, isLoading: isCatalogLoading, refetch: refetchCatalog } = useGetCatalogQuery(selectedState);
  const { data: entitlements, isLoading: isEntitlementsLoading, refetch: refetchEntitlements } = useGetEntitlementsQuery();
  const [initiateCheckout, { isLoading: isCheckoutLoading }] = useInitiateCheckoutMutation();

  // Map account role to target service code
  let targetServiceCode = 'match_alerts';
  if (accountType === 'Landlord') targetServiceCode = 'listing_boost';
  else if (accountType === 'Agent') targetServiceCode = 'listing_boost';
  else if (accountType === 'Service Provider') targetServiceCode = 'job_plug';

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

    // Default fallbacks matching real backend catalog schema
    if (accountType === 'Landlord' || accountType === 'Agent') {
      return [
        {
          id: 'pln_boost_7d_01',
          title: 'Listing Boost (7 Days)',
          price: 4000,
          formattedPrice: '₦4,000',
          durationLabel: '/ 7 days',
          billingType: 'duration_pass',
          monthlyPrice: '₦4,000',
          annualPrice: '₦4,000',
          features: [
            'Post unlimited direct property listings',
            'Top search ranking boost for active listings',
            'Automated SMS rent due reminders to tenants',
            'Full access to Legal Vault contract generator',
          ],
          serviceCode: 'listing_boost',
        },
        {
          id: 'pln_boost_14d_01',
          title: 'Listing Boost (14 Days)',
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
            'Full access to Legal Vault contract generator',
          ],
          serviceCode: 'listing_boost',
        },
      ];
    } else if (accountType === 'Service Provider') {
      return [
        {
          id: 'pln_jp_weekly_01',
          title: 'Job Plug (1-Week Pass)',
          price: 1000,
          formattedPrice: '₦1,000',
          durationLabel: '/ 7 days',
          billingType: 'duration_pass',
          monthlyPrice: '₦1,000',
          annualPrice: '₦1,000',
          features: [
            'Top listing placement in trade directory',
            'Direct phone call & WhatsApp client connection',
            '0% platform commission on completed jobs',
          ],
          serviceCode: 'job_plug',
        },
        {
          id: 'pln_jp_monthly_01',
          title: 'Job Plug (Monthly)',
          price: 3500,
          formattedPrice: '₦3,500',
          durationLabel: '/ month',
          billingType: 'recurring',
          monthlyPrice: '₦3,500',
          annualPrice: '₦3,500',
          features: [
            'Top listing placement for 30 days',
            'Unlimited leads & client calls',
            'Verified Service Provider badge',
          ],
          serviceCode: 'job_plug',
        },
      ];
    }

    return [
      {
        id: 'pln_ma_monthly_01',
        title: 'Match Alerts Premium (Monthly)',
        price: 1500,
        formattedPrice: '₦1,500',
        durationLabel: '/ month',
        billingType: 'recurring',
        monthlyPrice: '₦1,500',
        annualPrice: '₦1,500',
        features: [
          'Verified Tenant badge on application submissions',
          'Priority inspection booking with landlords',
          'Instant Match Alert notifications for new listings',
          '0% processing fee on rent wallet transfers',
          'Free tenancy agreement downloads in Vault',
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
      // Guard against rapid duplicate taps
      return;
    }

    modal.info({
      title: `Subscribe to ${plan.title}`,
      message: `Total charge: ${plan.formattedPrice} (${plan.durationLabel.replace(/^\/\s*/, '')}). Cancel anytime from settings.`,
      confirmLabel: 'Proceed to Checkout',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          const planIdToUse = plan.id;
          const checkoutRes: any = await initiateCheckout({
            plan_id: planIdToUse,
            state: selectedState || 'Lagos',
            redirect_url: 'https://renta.ng/billing/callback',
          }).unwrap();

          console.log('[Checkout API Response]:', checkoutRes);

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

          if (url && typeof url === 'string') {
            setCheckoutUrl(url);
            setCheckoutReference(ref);
            setIsCheckoutModalVisible(true);
          } else {
            console.warn('No checkout URL returned:', checkoutRes);
            modal.error({
              title: 'Checkout Error',
              message: checkoutRes?.message || checkoutRes?.error || 'No payment checkout URL returned from server.',
            });
            refetchEntitlements();
          }
        } catch (err: any) {
          console.error('[Checkout] Full error:', err);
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
      },
    });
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
    toast.info('Unlock maximum reach & role privileges.');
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
    catalog,
    entitlements,
    currentEntitlement,
    isCatalogLoading,
    isEntitlementsLoading,
    isCheckoutLoading,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    handleSubscribe,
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
