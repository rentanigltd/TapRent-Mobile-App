import { selectAccountType } from '@/features/auth/authSelectors';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useSelector } from 'react-redux';

export type BillingCycle = 'monthly' | 'annual';

export interface PlanDetails {
  title: string;
  monthlyPrice: string;
  annualPrice: string;
  features: string[];
}

export function usePremium() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const accountType = useSelector(selectAccountType);

  const [billingCycle, setBillingCycle] = useState<BillingCycle>('annual');

  const getPlanDetails = (): PlanDetails => {
    switch (accountType) {
      case 'Landlord':
        return {
          title: 'Landlord Unlimited',
          monthlyPrice: '₦9,999',
          annualPrice: '₦7,999',
          features: [
            'Post unlimited direct property listings',
            'No agency commission fees charged',
            'Automated SMS rent due reminders to tenants',
            'Full access to Legal Vault contract generator',
            'Tenant background credit check tools',
          ],
        };
      case 'Agent':
        return {
          title: 'Agent Pro Plan',
          monthlyPrice: '₦14,999',
          annualPrice: '₦11,999',
          features: [
            'Post unlimited property listings across states',
            'Top search ranking boost for all active listings',
            'Lead phone call analytics & inquiry tracking',
            'Verified Agent badge on public directory',
            'Direct tenant application management portal',
          ],
        };
      case 'Service Provider':
        return {
          title: 'Artisan Job Plug Pro',
          monthlyPrice: '₦4,999',
          annualPrice: '₦3,999',
          features: [
            'Top listing placement in trade directory',
            'Direct phone call & WhatsApp client connection',
            '0% platform commission on completed jobs',
            'Job request push notifications in real-time',
            'Verified Service Provider badge',
          ],
        };
      default:
        return {
          title: 'Tenant Pro VIP',
          monthlyPrice: '₦2,999',
          annualPrice: '₦1,999',
          features: [
            'Verified Tenant badge on application submissions',
            'Priority inspection booking with landlords',
            'Instant Match Alert notifications for new listings',
            '0% processing fee on rent wallet transfers',
            'Free tenancy agreement downloads in Vault',
          ],
        };
    }
  };

  const plan = getPlanDetails();

  const handleSubscribe = () => {
    const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
    modal.info({
      title: `Subscribe to ${plan.title}`,
      message: `Total charge: ${price}/month (billed ${billingCycle}). Cancel anytime from app settings.`,
      confirmLabel: 'Pay & Activate',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        toast.success(`Welcome to ${plan.title}! Your premium perks are now active.`);
        router.back();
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
    plan,
    handleSubscribe,
    handleShowInfo,
    handleGoBack,
  };
}
