import { selectUser } from '@/features/auth/authSelectors';
import { updateUserProfile } from '@/features/auth/authSlice';
import { fetchNigeriaStates, fetchStateLgas } from '@/services/locationApi';
import {
  useGetUserProfileQuery,
  useSendUserEmailOtpMutation,
  useSendUserPhoneOtpMutation,
  useUpdateGeneralKycMutation,
  useVerifyUserEmailOtpMutation,
  useVerifyUserPhoneOtpMutation,
} from '@/services/userApi';
import { updateStoredAuthUser } from '@/utils/authStorage';
import { pickAndUploadImage, recoverPendingCameraUpload, takePhotoAndUploadImage } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';


export interface DocumentOption {
  key: string;
  label: string;
}

export const PERSONAL_ID_OPTIONS: DocumentOption[] = [
  { key: 'nin', label: 'NIN Card/Slip' },
  { key: 'bvn', label: 'Bank Verification Number (BVN)' },
  { key: 'international_passport', label: 'International Passport' },
  { key: 'driver_license', label: "Driver's License" },
];

export const CORPORATE_ID_OPTIONS: DocumentOption[] = [
  { key: 'cac_certificate', label: 'CAC Certificate' },
  { key: 'status_report', label: 'Status Report' },
  { key: 'tin', label: 'Tax Identification Number (TIN)' },
  { key: 'business_address_proof', label: 'Proof of Business Address' },
];

export function useVerification() {
  const router = useRouter();
  const dispatch = useDispatch();
  const searchParams = useLocalSearchParams<{ activeTab?: string; mode?: 'email' | 'phone' }>();
  const { toast, modal } = useToast();

  const user = useSelector(selectUser);
  const { data: generalProfileRes } = useGetUserProfileQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const generalData = generalProfileRes?.data;

  // Verification Status Locking State
  const rawStatus = (
    generalData?.kyc?.verification_status ||
    user?.kycStatus ||
    (user as any)?.verification_status ||
    'unverified'
  ).toLowerCase();

  // Guard: If no identity document was ever uploaded, do not lock screen as 'pending'
  const hasUploadedKycDoc = Boolean(
    generalData?.kyc?.id_image_url ||
    generalData?.kyc?.id_number ||
    (generalData?.kyc as any)?.document_url ||
    generalData?.kyc?.avatar_url
  );

  const verificationStatus =
    rawStatus === 'pending' && !hasUploadedKycDoc
      ? 'unverified'
      : rawStatus;

  const rejectionReason =
    generalData?.kyc?.rejection_reason ||
    generalData?.kyc?.notes ||
    'Document was unclear or details could not be validated. Please upload a clear valid document.';


  const [isLockedStatusOverridden, setIsLockedStatusOverridden] = useState(false);

  // Account Category: 'personal' vs 'corporate'
  const [accountCategory, setAccountCategory] = useState<'personal' | 'corporate'>('personal');

  // Tabs: 'contact' | 'kyc'
  const [activeTab, setActiveTab] = useState<'contact' | 'kyc'>(
    searchParams.activeTab === 'kyc' && !searchParams.mode ? 'kyc' : 'contact'
  );

  // Email Verification State
  const userEmail = generalData?.email || user?.email || '';
  const isEmailVerified = Boolean(generalData?.is_email_verified);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState(['', '', '', '', '', '']);
  const [sendUserEmailOtp, { isLoading: isSendingEmailOtp }] = useSendUserEmailOtpMutation();
  const [verifyUserEmailOtp, { isLoading: isVerifyingEmailOtp }] = useVerifyUserEmailOtpMutation();

  // Phone Verification State
  const userPhone = generalData?.phone_number || user?.phone || '';
  const isPhoneVerified = Boolean(generalData?.is_phone_verified);
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState(['', '', '', '', '', '']);
  const [sendUserPhoneOtp, { isLoading: isSendingPhoneOtp }] = useSendUserPhoneOtpMutation();
  const [verifyUserPhoneOtp, { isLoading: isVerifyingPhoneOtp }] = useVerifyUserPhoneOtpMutation();

  // KYC Verification State
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedDocOption, setSelectedDocOption] = useState<DocumentOption>(PERSONAL_ID_OPTIONS[0]);
  const [idNumber, setIdNumber] = useState('');
  const [stateName, setStateName] = useState('');
  const [lga, setLga] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [idImageUrl, setIdImageUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);
  const [isUploadingSelfie, setIsUploadingSelfie] = useState(false);

  const [statesList, setStatesList] = useState<string[]>([]);
  const [lgasList, setLgasList] = useState<string[]>([]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingLgas, setIsLoadingLgas] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadStates = async () => {
      setIsLoadingStates(true);
      const states = await fetchNigeriaStates();
      if (isMounted) {
        setStatesList(states);
        setIsLoadingStates(false);
      }
    };
    loadStates();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadLgas = async () => {
      if (!stateName) {
        setLgasList([]);
        return;
      }
      setIsLoadingLgas(true);
      const lgas = await fetchStateLgas(stateName);
      if (isMounted) {
        setLgasList(lgas);
        setIsLoadingLgas(false);
      }
    };
    loadLgas();
    return () => {
      isMounted = false;
    };
  }, [stateName]);

  const handleStateSelect = (selectedState: string) => {
    setStateName(selectedState);
    setLga('');
  };

  const [updateGeneralKyc, { isLoading: isSubmittingKyc }] = useUpdateGeneralKycMutation();

  // --- EMAIL VERIFICATION HANDLERS ---
  const handleSendEmailOtp = async () => {
    try {
      const response = await sendUserEmailOtp({ email: userEmail }).unwrap();
      if (response.success) {
        setEmailOtpSent(true);
        const debugOtp = response.data?.debug_otp;
        const msg = debugOtp
          ? `OTP sent to ${userEmail}! (Debug Code: ${debugOtp})`
          : response.message || `Verification code sent to ${userEmail}`;
        toast.success(msg);
      } else {
        modal.error({
          title: "Error",
          message: response.error || "Failed to send email verification code",
        });

      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.data?.error || err?.data?.message || err?.message || "Failed to send email verification code",
      });
    }
  };

  const handleVerifyEmailOtp = async () => {
    const code = emailOtp.join('');
    if (code.length < 6) {
      toast.error('Please enter the 6-digit code sent to your email');
      return;
    }

    try {
      const response = await verifyUserEmailOtp({ email: userEmail, otp: code }).unwrap();
      if (response.success) {
        modal.success({
          title: "Success",
          message: response.message || 'Email address verified successfully!',
        });
        setEmailOtpSent(false);
        setEmailOtp(['', '', '', '', '', '']);
      } else {
        modal.error({
          title: "Error",
          message: response.error || "Email verification failed",
        });
      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.data?.error || err?.data?.message || err?.message || "Email verification failed",
      });
    }
  };

  // --- PHONE VERIFICATION HANDLERS ---
  const handleSendPhoneOtp = async () => {
    try {
      const response = await sendUserPhoneOtp({ phone_number: userPhone }).unwrap();
      if (response.success) {
        setPhoneOtpSent(true);
        const debugOtp = response.data?.debug_otp;
        const msg = debugOtp
          ? `Code sent to ${userPhone}! (Debug Code: ${debugOtp})`
          : response.message || `Verification code sent to ${userPhone}`;
        toast.success(msg);
      } else {
        modal.error({
          title: "Error",
          message: response.error || "Failed to send phone verification code",
        });
      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.data?.error || err?.data?.message || err?.message || "Failed to send verification code",
      });
    }
  };

  const handleVerifyPhoneOtp = async () => {
    const code = phoneOtp.join('');
    if (code.length < 6) {
      toast.error('Please enter the 6-digit code sent to your phone');
      return;
    }

    try {
      const response = await verifyUserPhoneOtp({ phone_number: userPhone, otp: code }).unwrap();
      if (response.success || response.data?.is_phone_verified) {
        modal.success({
          title: "Success",
          message: response.message || 'Phone number verified successfully!',
        });
        setPhoneOtpSent(false);
        setPhoneOtp(['', '', '', '', '', '']);
      } else {
        modal.error({
          title: "Error",
          message: response.error || "Phone verification failed",
        });
      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.data?.error || err?.data?.message || err?.message || "Phone verification failed",
      });
    }
  };

  // Recover pending Android camera capture if OS killed MainActivity during selfie
  useEffect(() => {
    let active = true;
    (async () => {
      const recovered = await recoverPendingCameraUpload((localUri) => {
        if (active) setAvatarUrl(localUri);
      });
      if (active && recovered) {
        setAvatarUrl(recovered);
        toast.success('Photo recovered and uploaded.');
      }
    })();
    return () => {
      active = false;
    };
  }, [toast]);

  // --- KYC HANDLERS ---
  const handlePickDocument = async () => {
    const prevUrl = idImageUrl;
    try {
      setIsUploadingDocument(true);
      const url = await pickAndUploadImage({
        onImageSelected: (localUri) => setIdImageUrl(localUri),
      });
      if (url) {
        setIdImageUrl(url);
        toast.success('Document uploaded.');
      }
    } catch (err: any) {
      setIdImageUrl(prevUrl);
      modal.error({
        title: "Error",
        message: err.message || "Failed to upload document image",
      });
    } finally {
      setIsUploadingDocument(false);
    }
  };

  const handlePickSelfie = async () => {
    const prevUrl = avatarUrl;
    try {
      setIsUploadingSelfie(true);
      const url = await takePhotoAndUploadImage({
        onPhotoCaptured: (localUri) => setAvatarUrl(localUri),
      });
      if (url) {
        setAvatarUrl(url);
        toast.success('Photo captured.');
      }
    } catch (err: any) {
      setAvatarUrl(prevUrl);
      modal.error({
        title: "Error",
        message: err.message || "Failed to take selfie",
      });
    } finally {
      setIsUploadingSelfie(false);
    }
  };

  const handleVerifyStep1 = () => {
    if (!idNumber.trim()) {
      modal.error({
        title: "Error",
        message: "Please enter a valid ID Number",
      });
      return;
    }
    if (!idImageUrl) {
      modal.error({
        title: "Document Required",
        message: "Please upload a clear photo or copy of your identification document.",
      });
      return;
    }
    if (!stateName || !lga) {
      modal.error({
        title: "Location Required",
        message: "Please select your State and LGA of operation or residence.",
      });
      return;
    }
    toast.info('Details saved. Please take a selfie to continue.');
    setStep(2);
  };

  const handleConfirmSelfie = async () => {
    if (!avatarUrl) {
      modal.error({
        title: "Selfie Required",
        message: "Please capture a clear selfie photo to complete your verification.",
      });
      return;
    }

    try {
      const response = await updateGeneralKyc({
        country,
        state: stateName,
        lga,
        id_type: selectedDocOption.key,
        id_number: idNumber,
        id_image_url: idImageUrl,
        avatar_url: avatarUrl,
      }).unwrap();

      if (response.success) {
        dispatch(
          updateUserProfile({
            state: stateName,
            lga,
            avatar: avatarUrl || undefined,
            kycStatus: 'pending',
          })
        );
        await updateStoredAuthUser({
          state: stateName,
          lga,
          avatar: avatarUrl || undefined,
          kycStatus: 'pending',
        });
        modal.success({
          title: "Success",
          message: response.message || 'Verification submitted successfully.',
        });
        router.back();
      } else {
        modal.error({
          title: "Error",
          message: response.error || "Failed to submit verification details.",
        });
      }
    } catch (err: any) {
      const errorMessage =
        typeof err?.data?.message === 'string'
          ? err.data.message
          : Array.isArray(err?.data?.message)
            ? err.data.message.join(', ')
            : 'Failed to submit verification.';
      modal.error({
        title: "Error",
        message: errorMessage,
      });
    }
  };

  return {
    router,
    activeTab,
    setActiveTab,
    verificationStatus,
    rejectionReason,
    isLockedStatusOverridden,
    setIsLockedStatusOverridden,
    accountCategory,
    setAccountCategory,
    selectedDocOption,
    setSelectedDocOption,
    // Email OTP
    userEmail,
    isEmailVerified,
    emailOtpSent,
    setEmailOtpSent,
    emailOtp,
    setEmailOtp,
    isSendingEmailOtp,
    isVerifyingEmailOtp,
    handleSendEmailOtp,
    handleVerifyEmailOtp,
    // Phone OTP
    userPhone,
    isPhoneVerified,
    phoneOtpSent,
    setPhoneOtpSent,
    phoneOtp,
    setPhoneOtp,
    isSendingPhoneOtp,
    isVerifyingPhoneOtp,
    handleSendPhoneOtp,
    handleVerifyPhoneOtp,
    // KYC
    step,
    setStep,
    idNumber,
    setIdNumber,
    stateName,
    setStateName,
    lga,
    setLga,
    country,
    setCountry,
    idImageUrl,
    avatarUrl,
    isUploadingDocument,
    isUploadingSelfie,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    isSubmittingKyc,
    handleStateSelect,
    handlePickDocument,
    handlePickSelfie,
    handleVerifyStep1,
    handleConfirmSelfie,
    handleRestartVerification: () => {
      setStep(1);
      setIdNumber('');
      setIdImageUrl('');
      setAvatarUrl('');
      setIsLockedStatusOverridden(true);
    },
  };
}
