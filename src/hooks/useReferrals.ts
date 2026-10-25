import { selectUser } from '@/features/auth/authSelectors';
import { useGetUserReferralsQuery } from '@/services/userApi';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { Share } from 'react-native';
import { useSelector } from 'react-redux';

export function useReferrals() {
  const router = useRouter();
  const { toast } = useToast();
  const user = useSelector(selectUser);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetUserReferralsQuery();

  console.log('referall data', data)

  const referralCode =
    data?.data?.referral_code ||
    user?.referralCode ||
    (user as { referral_code?: string })?.referral_code ||
    '';

  const shareUrl = referralCode
    ? `https://renta.app/invite?code=${referralCode}`
    : 'https://renta.app/invite';

  const summary = data?.data?.summary;
  const referrals = data?.data?.referrals ?? [];
  const pagination = data?.data?.pagination;

  console.log('referrals', referrals)
  console.log('summary', summary)


  const handleCopyCode = () => {
    if (!referralCode) {
      toast.info('Referral code is still loading. Please try again shortly.');
      return;
    }
    toast.success(`Referral Code ${referralCode} copied to clipboard!`);
  };

  const handleShareLink = async () => {
    if (!referralCode) {
      toast.info('Referral code is still loading. Please try again shortly.');
      return;
    }
    try {
      await Share.share({
        message: `Join me on Renta App - Nigeria's premier real estate & housing platform! Use my code ${referralCode} when signing up: ${shareUrl}`,
      });
    } catch {
      toast.info(`Share link: ${shareUrl}`);
    }
  };

  const handleShowInfo = () => {
    toast.info('Share your code with friends to earn rewards when they register and verify!');
  };

  const handleGoBack = () => {
    router.back();
  };

  return {
    referralCode,
    shareUrl,
    summary,
    referrals,
    pagination,
    isLoading,
    isFetching,
    isError,
    refetch,
    handleCopyCode,
    handleShareLink,
    handleShowInfo,
    handleGoBack,
  };
}

