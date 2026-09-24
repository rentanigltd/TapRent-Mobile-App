import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export interface BoostPackage {
  id: string;
  title: string;
  price: string;
  duration: string;
  badge: string;
  icon: string;
  features: string[];
}

export const BOOST_PACKAGES: BoostPackage[] = [
  {
    id: 'featured_7',
    title: '7-Day Featured Badge',
    price: '₦5,000',
    duration: '7 Days',
    badge: 'POPULAR',
    icon: 'star-outline',
    features: [
      'Gold verified badge on listing card',
      'Highlighted top position in search results',
      '3x more tenant views on average',
    ],
  },
  {
    id: 'super_30',
    title: '30-Day Super Boost + Home Banner',
    price: '₦15,000',
    duration: '30 Days',
    badge: 'BEST VALUE',
    icon: 'rocket-outline',
    features: [
      'Featured placement on app homepage carousel',
      'Priority rank in search & category filters',
      '10x higher inspection booking requests',
      'Dedicated social media feature',
    ],
  },
  {
    id: 'match_alert_push',
    title: 'Match Alert Instant Push',
    price: '₦10,000',
    duration: 'One-time Push',
    badge: 'INSTANT LEADS',
    icon: 'notifications-outline',
    features: [
      'Instant push notification sent to matching tenants',
      'Direct SMS alert to active home seekers in your LGA',
      'Guaranteed high-intent inquiry leads',
    ],
  },
];

export function useBoostListing() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const [selectedPackage, setSelectedPackage] = useState('featured_7');

  const handleApplyBoost = () => {
    const activePkg = BOOST_PACKAGES.find((p) => p.id === selectedPackage);
    modal.info({
      title: `Confirm ${activePkg?.title}`,
      message: `You will be charged ${activePkg?.price} from your Renta Wallet for ${activePkg?.duration} boost duration.`,
      confirmLabel: 'Pay & Boost',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        modal.success({
          title: "Success",
          message: `Boost activated successfully for ${activePkg?.title}!`,
        });
        router.back();
      },
    });
  };

  return {
    router,
    toast,
    boostPackages: BOOST_PACKAGES,
    selectedPackage,
    setSelectedPackage,
    handleApplyBoost,
  };
}
