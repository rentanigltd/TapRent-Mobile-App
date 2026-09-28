import { selectAccountType } from '@/features/auth/authSelectors';
import {
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useInitiateCheckoutMutation,
} from '@/services/billingApi';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking } from 'react-native';
import { useSelector } from 'react-redux';

export type BillingCycle = 'monthly' | 'annual';

export interface PlanDetails {
  id?: string;
  title: string;
  monthlyPrice: string;
  annualPrice: string;
  features: string[];
  serviceCode?: string;
}

export function usePremium() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const accountType = useSelector(selectAccountType);

  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedState, setSelectedState] = useState<string>('');

  // API Queries
  const { data: catalog, isLoading: isCatalogLoading, refetch: refetchCatalog } = useGetCatalogQuery(selectedState);
  const { data: entitlements, isLoading: isEntitlementsLoading, refetch: refetchEntitlements } = useGetEntitlementsQuery();
  const [initiateCheckout, { isLoading: isCheckoutLoading }] = useInitiateCheckoutMutation();

  // Find dynamic plan based on account role or service
  const getPlanDetails = (): PlanDetails => {
    // Map account role to target service code
    let targetServiceCode = 'match_alerts';
    if (accountType === 'Landlord') targetServiceCode = 'listing_boost';
    else if (accountType === 'Agent') targetServiceCode = 'listing_boost';
    else if (accountType === 'Service Provider') targetServiceCode = 'job_plug';

    // Find in catalog
    const catalogItem = catalog?.find((item) => item.service.code === targetServiceCode);
    if (catalogItem && catalogItem.plans && catalogItem.plans.length > 0) {
      const activePlan = catalogItem.plans[0];
      const priceNgn = activePlan.price_ngn ?? activePlan.price ?? 0;
      const formattedPrice = `₦${priceNgn.toLocaleString()}`;

      return {
        id: activePlan.id,
        title: activePlan.name || catalogItem.service.name,
        monthlyPrice: formattedPrice,
        annualPrice: `₦${Math.round(priceNgn * 0.8).toLocaleString()}`,
        features:
          Array.isArray(activePlan.features) && activePlan.features.length > 0
            ? activePlan.features
            : [
              catalogItem.service.description || 'Full platform access',
              'Instant real-time platform priority',
              '0% hidden charges or lock-in contracts',
            ],
        serviceCode: targetServiceCode,
      };
    }

    // Fallback plans aligned with live backend catalog pricing
    switch (accountType) {
      case 'Landlord':
        return {
          id: 'pln_boost_7d_01',
          title: 'Landlord Listing Boost (7 Days)',
          monthlyPrice: '₦4,000',
          annualPrice: '₦3,200',
          features: [
            'Post unlimited direct property listings',
            'Top search ranking boost for active listings',
            'Automated SMS rent due reminders to tenants',
            'Full access to Legal Vault contract generator',
            'Tenant background credit check tools',
          ],
          serviceCode: 'listing_boost',
        };
      case 'Agent':
        return {
          id: 'pln_boost_7d_01',
          title: 'Agent Listing Boost (7 Days)',
          monthlyPrice: '₦4,000',
          annualPrice: '₦3,200',
          features: [
            'Post unlimited property listings across states',
            'Top search ranking boost for all active listings',
            'Lead phone call analytics & inquiry tracking',
            'Verified Agent badge on public directory',
            'Direct tenant application management portal',
          ],
          serviceCode: 'listing_boost',
        };
      case 'Service Provider':
        return {
          id: 'pln_jp_weekly_01',
          title: 'Artisan Job Plug (1-Week Pass)',
          monthlyPrice: '₦1,000',
          annualPrice: '₦800',
          features: [
            'Top listing placement in trade directory',
            'Direct phone call & WhatsApp client connection',
            '0% platform commission on completed jobs',
            'Job request push notifications in real-time',
            'Verified Service Provider badge',
          ],
          serviceCode: 'job_plug',
        };
      default:
        return {
          id: 'pln_ma_monthly_01',
          title: 'Tenant Match Alerts (Monthly)',
          monthlyPrice: '₦1,500',
          annualPrice: '₦1,200',
          features: [
            'Verified Tenant badge on application submissions',
            'Priority inspection booking with landlords',
            'Instant Match Alert notifications for new listings',
            '0% processing fee on rent wallet transfers',
            'Free tenancy agreement downloads in Vault',
          ],
          serviceCode: 'match_alerts',
        };
    }
  };

  const plan = getPlanDetails();

  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  // Active entitlement for current service (strictly server-authoritative)
  const currentEntitlement = entitlements?.find((e) => e.service_code === plan.serviceCode);

  const handleSubscribe = () => {
    const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
    modal.info({
      title: `Subscribe to ${plan.title}`,
      message: `Total charge: ${price} (billed ${billingCycle}). Cancel anytime from settings.`,
      confirmLabel: 'Proceed to Checkout',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          const planIdToUse = plan.id || 'pln_ma_monthly_01';
          const checkoutRes: any = await initiateCheckout({
            plan_id: planIdToUse,
            state: selectedState || 'Lagos',
            redirect_url: 'https://app.renta.ng/billing/callback',
          }).unwrap();

          console.log('[Checkout API Response]:', checkoutRes);

          const checkoutUrl =
            (typeof checkoutRes === 'string' ? checkoutRes : null) ||
            checkoutRes?.checkout_url ||
            checkoutRes?.authorization_url ||
            checkoutRes?.payment_url ||
            checkoutRes?.url ||
            checkoutRes?.data?.checkout_url ||
            checkoutRes?.data?.authorization_url ||
            checkoutRes?.data?.payment_url;

          if (checkoutUrl && typeof checkoutUrl === 'string') {
            toast.info('Opening secure Paystack checkout...');

            let opened = false;
            let browserResult: WebBrowser.WebBrowserResult | null = null;
            try {
              browserResult = await WebBrowser.openBrowserAsync(checkoutUrl);
              opened = true;
            } catch (wErr) {
              console.warn('WebBrowser.openBrowserAsync failed, trying Linking:', wErr);
            }

            if (!opened) {
              const canOpen = await Linking.canOpenURL(checkoutUrl);
              if (canOpen) {
                await Linking.openURL(checkoutUrl);
                opened = true;
              } else {
                modal.error({
                  title: 'Error',
                  message: 'Could not open checkout URL in browser.',
                });
                return;
              }
            }

            // If user explicitly dismissed or cancelled the browser session
            if (browserResult && browserResult.type === 'cancel') {
              toast.info('Checkout cancelled. No subscription was activated.');
              await refetchEntitlements();
              return;
            }

            // User returned from browser: verify server-side entitlement
            setIsVerifyingPayment(true);
            toast.info('Verifying subscription with server...');

            let verified = false;
            try {
              for (let attempt = 0; attempt < 3; attempt++) {
                const refreshed = await refetchEntitlements();
                const ent = (refreshed.data || []).find((e) => e.service_code === plan.serviceCode);
                if (ent && ent.has_access && ent.status !== 'expired') {
                  verified = true;
                  break;
                }
                if (attempt < 2) {
                  await new Promise((r) => setTimeout(r, 2500));
                }
              }

              if (verified) {
                modal.success({
                  title: 'Subscription Activated',
                  message: `Congratulations! Your ${plan.title} is now active.`,
                });
              } else {
                modal.info({
                  title: 'Payment Processing',
                  message: 'Your payment was submitted. Your account will automatically activate once confirmation is received from Paystack.',
                });
              }
            } finally {
              setIsVerifyingPayment(false);
            }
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

  const handleShowInfo = () => {
    toast.info('Unlock maximum reach & role privileges.');
  };

  const handleGoBack = () => {
    router.back();
  };

  return {
    accountType,
    billingCycle,
    setBillingCycle,
    selectedState,
    setSelectedState,
    plan,
    catalog,
    entitlements,
    currentEntitlement,
    isCatalogLoading,
    isEntitlementsLoading,
    isCheckoutLoading,
    isVerifyingPayment,
    handleSubscribe,
    handleShowInfo,
    handleGoBack,
    refetchCatalog,
    refetchEntitlements,
  };
}
