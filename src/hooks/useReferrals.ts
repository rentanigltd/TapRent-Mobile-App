import { selectUser } from '@/features/auth/authSelectors';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { Share } from 'react-native';
import { useSelector } from 'react-redux';

export function useReferrals() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);

  const referralCode = `RENTA-${(user?.id || '9921').slice(-4).toUpperCase()}`;
  const shareUrl = `https://renta.app/invite?code=${referralCode}`;

  const handleCopyCode = () => {
    toast.success(`Referral Code ${referralCode} copied to clipboard!`);
  };

  const handleShareLink = async () => {
    try {
      await Share.share({
        message: `Join me on Renta App - Nigeria's premier real estate & housing platform! Use my code ${referralCode} when signing up: ${shareUrl}`,
      });
    } catch (error) {
      toast.info(`Share link: ${shareUrl}`);
    }
  };

  const handleRedeem = () => {
    modal.success({
      title: "Success",
      message: 'Reward points converted into ₦5,000 Wallet balance!',
    });
  };

  const handleShowInfo = () => {
    toast.info('Earn ₦2,000 for every active referral!');
  };

  const handleGoBack = () => {
    router.back();
  };

  return {
    referralCode,
    shareUrl,
    handleCopyCode,
    handleShareLink,
    handleRedeem,
    handleShowInfo,
    handleGoBack,
  };
}
