import { selectAccountType, selectRefreshToken, selectUser } from '@/features/auth/authSelectors';
import { logout, updateUserProfile } from '@/features/auth/authSlice';
import { clearAppSessionAndCache, clearAuthSession, updateStoredAuthUser } from '@/utils/authStorage';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { useGetTenantProfileQuery, useLogoutMutation } from '@/services/authApi';
import { useGetUserProfileQuery, useUpdateGeneralKycMutation } from '@/services/userApi';
import { pickAndUploadImage } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

export function useProfile() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();

  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const refreshToken = useSelector(selectRefreshToken);

  const [logoutApi] = useLogoutMutation();
  const { data: generalProfileRes } = useGetUserProfileQuery();
  const generalData = generalProfileRes?.data;

  const [updateGeneralKyc, { isLoading: isSavingProfile }] = useUpdateGeneralKycMutation();

  const { data: tenantProfileRes } = useGetTenantProfileQuery(undefined, {
    skip: (generalData?.active_role || user?.activeRole || accountType?.toLowerCase()) !== 'tenant',
  });
  const tenantData = tenantProfileRes?.data;

  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const {
    stateName: editState,
    setStateName: setEditState,
    lga: editLga,
    setLga: setEditLga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
  } = useLocationPicker(generalData?.kyc?.state || '');

  useEffect(() => {
    if (generalData) {
      setEditName(generalData.full_name || '');
      setEditPhone(generalData.phone_number || '');
      if (generalData.kyc?.state) {
        setEditState(generalData.kyc.state);
      }
      if (generalData.kyc?.lga) {
        setEditLga(generalData.kyc.lga);
      }
      setEditAvatar(generalData.kyc?.avatar_url || '');

      dispatch(
        updateUserProfile({
          name: generalData.full_name,
          email: generalData.email,
          phone: generalData.phone_number,
          activeRole: generalData.active_role,
          avatar: generalData.kyc?.avatar_url,
          kycStatus: generalData.kyc?.verification_status,
          country: generalData.kyc?.country,
          state: generalData.kyc?.state,
          lga: generalData.kyc?.lga,
        })
      );
      updateStoredAuthUser({
        full_name: generalData.full_name,
        name: generalData.full_name,
        email: generalData.email,
        phone_number: generalData.phone_number,
        phone: generalData.phone_number,
        avatar: generalData.kyc?.avatar_url,
        kycStatus: generalData.kyc?.verification_status,
        country: generalData.kyc?.country,
        state: generalData.kyc?.state,
        lga: generalData.kyc?.lga,
      });
    } else if (user) {
      setEditName(user.name || '');
      setEditPhone(user.phone || '');
      setEditAvatar(user.avatar || '');
    }
  }, [generalData, user, dispatch]);

  const userName = generalData?.full_name || tenantData?.full_name || user?.name || '';
  const userEmail = generalData?.email || tenantData?.email || user?.email || '';
  const userPhone = generalData?.phone_number || tenantData?.phone_number || user?.phone || '';
  const userAvatar = editAvatar || generalData?.kyc?.avatar_url || tenantData?.avatar_url || tenantData?.profile_image_url || user?.avatar || '';
  const userLocation = (generalData?.kyc?.lga && generalData?.kyc?.state)
    ? `${generalData.kyc.lga}, ${generalData.kyc.state}${generalData.kyc.country ? `, ${generalData.kyc.country}` : ''}`
    : (tenantData?.lga && tenantData?.state)
      ? `${tenantData.lga}, ${tenantData.state}${tenantData.country ? `, ${tenantData.country}` : ''}`
      : '';

  const rawKycStatus = generalData?.kyc?.verification_status || tenantData?.verification_status;
  const verificationStatus = rawKycStatus
    ? `KYC Identity ${rawKycStatus.charAt(0).toUpperCase() + rawKycStatus.slice(1)}`
    : 'KYC Identity Status';

  const handlePickAvatar = async () => {
    try {
      setIsUploadingAvatar(true);
      const url = await pickAndUploadImage();
      if (url) {
        setEditAvatar(url);
        toast.success('New profile photo uploaded!');
      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.message || 'Failed to upload profile photo',
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const payload = {
        country: 'Nigeria',
        state: editState || generalData?.kyc?.state || 'State',
        lga: editLga || generalData?.kyc?.lga || 'LGA',
        id_type: (generalData?.kyc?.id_type as any) || 'nin',
        id_number: generalData?.kyc?.id_number || '12345678901',
        avatar_url: editAvatar || userAvatar,
      };

      const res = await updateGeneralKyc(payload).unwrap();
      if (res.success || res.data) {
        dispatch(
          updateUserProfile({
            name: editName,
            phone: editPhone,
            avatar: editAvatar || userAvatar,
            state: editState,
            lga: editLga,
          })
        );
        updateStoredAuthUser({
          full_name: editName,
          name: editName,
          phone_number: editPhone,
          phone: editPhone,
          avatar: editAvatar || userAvatar,
          state: editState,
          lga: editLga,
        });
        modal.success({
          title: "Success",
          message: 'Profile updated successfully!',
        });
        setIsEditing(false);
      } else {
        modal.error({
          title: "Error",
          message: res.error || 'Failed to update profile',
        });
      }
    } catch (err: any) {
      console.error('[Update Profile Error]:', err);
      modal.error({
        title: "Error",
        message: err?.data?.message || err?.message || 'Failed to update profile details',
      });
    }
  };

  const handleLogoutPress = () => {
    modal.info({
      title: 'Logout',
      message: 'Are you sure you want to log out of your account?',
      confirmLabel: 'Logout',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          await logoutApi({ refresh_token: refreshToken || undefined }).unwrap();
        } catch (error) {
          console.warn('Logout API error:', error);
        } finally {
          await clearAppSessionAndCache(dispatch);
          toast.info('Logged out successfully');
          router.replace('/(auth)/welcome');
        }
      },
    });
  };

  return {
    router,
    isEditing,
    setIsEditing,
    editName,
    setEditName,
    editPhone,
    setEditPhone,
    editAvatar,
    isUploadingAvatar,
    editState,
    editLga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setEditLga,
    isSavingProfile,
    generalData,
    accountType,
    userName,
    userEmail,
    userPhone,
    userAvatar,
    userLocation,
    verificationStatus,
    handlePickAvatar,
    handleSaveProfile,
    handleLogoutPress,
  };
}
