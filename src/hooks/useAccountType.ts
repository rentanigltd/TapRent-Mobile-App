import { setAuthSuccess } from '@/features/auth/authSlice';
import { useRegisterMutation } from '@/services/authApi';
import { AccountRole } from '@/types/user';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useDispatch } from 'react-redux';

export function useAccountType() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast } = useToast();

  const params = useLocalSearchParams<{
    fullName?: string;
    phoneNumber?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    referralCode?: string;
  }>();

  const [selectedType, setSelectedType] = useState<AccountRole | null>('Landlord');
  const [selectedTrade, setSelectedTrade] = useState<string>('Plumbing & Water Systems');

  const [registerUser, { isLoading: isRegistering }] = useRegisterMutation();

  const handleContinue = async () => {
    if (!selectedType) {
      toast.info('Please select an account type to continue');
      return;
    }

    let backendRole: 'tenant' | 'landlord' | 'agent' | 'service_provider' = 'tenant';
    if (selectedType === 'Landlord') backendRole = 'landlord';
    else if (selectedType === 'Agent') backendRole = 'agent';
    else if (selectedType === 'Service Provider') backendRole = 'service_provider';

    const payload = {
      password: params.password || '',
      confirm_password: params.confirmPassword || params.password || '',
      full_name: params.fullName || '',
      phone_number: params.phoneNumber || '',
      email: params.email || '',
      role: backendRole,
      referral_code: params.referralCode ? params.referralCode : undefined,
    };

    try {
      const response = await registerUser(payload).unwrap();
      const token = response.data?.access_token || response.data?.token;
      const refreshToken = response.data?.refresh_token;

      if (response.success && response.data && token) {
        dispatch(
          setAuthSuccess({
            token,
            refresh_token: refreshToken,
            user: {
              id: response.data.user?.id,
              full_name: response.data.user?.full_name || params.fullName,
              email: response.data.user?.email || params.email,
              phone_number: response.data.user?.phone_number || params.phoneNumber,
              role: response.data.user?.role || backendRole,
              referral_code: response.data.user?.referral_code || params.referralCode,
              tradeCategory: selectedType === 'Service Provider' ? selectedTrade : undefined,
            },
          })
        );
        toast.success(response.message || 'Account registered successfully!');
        router.replace('/(app)/(tabs)');
      } else if (response.success && response.message) {
        toast.success(response.message);
        router.replace('/(auth)/welcome');
      } else {
        toast.error(response.error || 'Registration failed');
      }
    } catch (err: any) {
      const errorMessage = err?.data?.message || err?.message || 'Registration failed';
      toast.error(errorMessage);
    }
  };

  return {
    router,
    selectedType,
    setSelectedType,
    selectedTrade,
    setSelectedTrade,
    isRegistering,
    handleContinue,
  };
}
