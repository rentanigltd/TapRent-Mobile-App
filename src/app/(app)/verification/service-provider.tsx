import { LEGAL_URLS, openLegalUrl } from '@/constants/legalUrls';
import { LocationPicker } from '@/components/ui/location-picker';
import {
  formatServiceProviderCategoryLabel,
  normalizeServiceProviderCategory,
  preserveValidSubCategories,
  resolveServiceProviderCategory,
  SERVICE_PROVIDER_CATEGORIES,
} from '@/constants/serviceProviderTaxonomy';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { StatusBar } from 'expo-status-bar';
import { selectUser } from '@/features/auth/authSelectors';
import { setTradeCategory, updateUserProfile } from '@/features/auth/authSlice';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import {
  useGetServiceProviderProfileQuery,
  useUpdateServiceProviderProfileMutation,
} from '@/services/serviceProviderApi';
import {
  useGetUserProfileQuery,
  useUpdateGeneralKycMutation,
} from '@/services/userApi';
import { UpdateServiceProviderProfilePayload } from '@/types/service-provider';
import { updateStoredAuthUser } from '@/utils/authStorage';
import { pickAndUploadImage, takePhotoAndUploadImage } from '@/utils/cloudinary';
import {
  resolveServiceProviderProfileState,
  resolveServiceProviderVerificationState,
} from '@/utils/serviceProviderState';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const ID_OPTIONS = [
  'National Identity Number (NIN)',
  'Bank Verification Number (BVN)',
  'Driver License',
  'International Passport',
];

const TRADE_OPTIONS = SERVICE_PROVIDER_CATEGORIES.map((c) => c.label);

const EXPERIENCE_OPTIONS = [
  '1 - 3 years',
  '4 - 7 years',
  '8 - 12 years',
  '12+ years',
];

const mapIdType = (type: string): 'nin' | 'bvn' | 'international_passport' | 'driver_license' => {
  const lower = type.toLowerCase();
  if (lower.includes('bvn') || lower.includes('bank verification')) return 'bvn';
  if (lower.includes('nin') || lower.includes('national')) return 'nin';
  if (lower.includes('driver')) return 'driver_license';
  if (lower.includes('passport')) return 'international_passport';
  return 'nin';
};

const formatIdTypeLabel = (idType?: string | null): string => {
  switch (idType) {
    case 'bvn':
      return 'Bank Verification Number (BVN)';
    case 'driver_license':
      return 'Driver License';
    case 'international_passport':
      return 'International Passport';
    case 'nin':
      return 'National Identity Number (NIN)';
    default:
      return '';
  }
};

const parseYearsExperience = (val: string): number => {
  if (val.includes('1 - 3')) return 2;
  if (val.includes('4 - 7')) return 5;
  if (val.includes('8 - 12')) return 10;
  if (val.includes('12+')) return 12;
  const parsed = parseInt(val, 10);
  return Number.isNaN(parsed) ? 2 : parsed;
};

export default function ServiceProviderVerificationScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);

  const {
    data: userProfileRes,
    isLoading: isLoadingUserProfile,
    error: userProfileError,
    refetch: refetchUserProfile,
  } = useGetUserProfileQuery();
  const generalData = userProfileRes?.data;

  const {
    data: spProfileRes,
    isLoading: isLoadingSpProfile,
    error: spProfileError,
    refetch: refetchSpProfile,
  } = useGetServiceProviderProfileQuery();
  const spProfileData = spProfileRes?.data;

  const spProfileState = resolveServiceProviderProfileState({
    generalData,
    isLoadingUserProfile,
    userProfileError,
    serviceProviderData: spProfileData,
    isLoadingSpProfile,
    spProfileError,
  });

  const spVerificationState = resolveServiceProviderVerificationState({
    generalData,
    isLoadingUserProfile,
    userProfileError,
    serviceProviderData: spProfileData,
    isLoadingSpProfile,
    spProfileError,
    profileState: spProfileState,
  });

  const [isResubmitting, setIsResubmitting] = useState(false);

  const [updateGeneralKyc] = useUpdateGeneralKycMutation();
  const [updateServiceProviderProfile] = useUpdateServiceProviderProfileMutation();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 State
  const [governmentIdType, setGovernmentIdType] = useState('');
  const [governmentIdNumber, setGovernmentIdNumber] = useState('');
  const [idDocumentUrl, setIdDocumentUrl] = useState('');
  const [isUploadingId, setIsUploadingId] = useState(false);
  const [tradeType, setTradeType] = useState('');

  const {
    stateName,
    setStateName,
    lga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setLga,
  } = useLocationPicker(generalData?.kyc?.state || '');

  // Step 2 State
  const [businessName, setBusinessName] = useState('');
  const [businessIdNumber, setBusinessIdNumber] = useState('');
  const [certDocumentUrl, setCertDocumentUrl] = useState('');
  const [isUploadingCert, setIsUploadingCert] = useState(false);
  const [yearsExperience, setYearsExperience] = useState('');

  // Step 3 State
  const [selfieUrl, setSelfieUrl] = useState('');
  const [isUploadingSelfie, setIsUploadingSelfie] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const lockedBackendCategory =
    spProfileData?.category &&
      resolveServiceProviderCategory(spProfileData.category).status === 'supported'
      ? normalizeServiceProviderCategory(spProfileData.category)
      : null;

  useEffect(() => {
    if (spProfileData) {
      if (spProfileData.business_name && !businessName) {
        setBusinessName(spProfileData.business_name);
      }
      if (spProfileData.category && !tradeType) {
        const label = formatServiceProviderCategoryLabel(spProfileData.category);
        setTradeType(label);
      }
      if (spProfileData.years_of_experience !== undefined && !yearsExperience) {
        const yrs = spProfileData.years_of_experience;
        if (yrs <= 3) setYearsExperience('1 - 3 years');
        else if (yrs <= 7) setYearsExperience('4 - 7 years');
        else if (yrs <= 12) setYearsExperience('8 - 12 years');
        else setYearsExperience('12+ years');
      }
    } else if (user?.tradeCategory && !tradeType) {
      const normalized = normalizeServiceProviderCategory(user.tradeCategory);
      if (normalized) {
        setTradeType(formatServiceProviderCategoryLabel(normalized));
      }
    }
  }, [spProfileData, user?.tradeCategory, businessName, tradeType, yearsExperience]);

  useEffect(() => {
    if (generalData?.kyc) {
      if (generalData.kyc.state && !stateName) {
        setStateName(generalData.kyc.state);
      }
      if (generalData.kyc.lga && !lga) {
        setLga(generalData.kyc.lga);
      }
      if (generalData.kyc.id_type && !governmentIdType) {
        const label = formatIdTypeLabel(generalData.kyc.id_type);
        if (label) setGovernmentIdType(label);
      }
      if (generalData.kyc.id_number && !governmentIdNumber) {
        setGovernmentIdNumber(generalData.kyc.id_number);
      }
      if (generalData.kyc.id_image_url && !idDocumentUrl) {
        setIdDocumentUrl(generalData.kyc.id_image_url);
      }
    }
  }, [generalData?.kyc, stateName, lga, governmentIdType, governmentIdNumber, idDocumentUrl, setStateName, setLga]);

  // Pick Document Helper
  const handlePickDocument = async (setter: (url: string) => void, loader: (val: boolean) => void) => {
    try {
      loader(true);
      const url = await pickAndUploadImage({
        onImageSelected: (localUri) => setter(localUri),
      });
      if (url) {
        setter(url);
        toast.success('Document uploaded successfully!');
      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.message || 'Failed to upload document',
      });
    } finally {
      loader(false);
    }
  };

  const handleTakeSelfie = async () => {
    try {
      setIsUploadingSelfie(true);
      const url = await takePhotoAndUploadImage({
        onPhotoCaptured: (localUri) => setSelfieUrl(localUri),
      });
      if (url) {
        setSelfieUrl(url);
        toast.success('Selfie captured successfully!');
      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.message || 'Failed to take selfie',
      });
    } finally {
      setIsUploadingSelfie(false);
    }
  };

  const handleStep1Continue = () => {
    if (!governmentIdType) {
      toast.error('Please select an ID type.');
      return;
    }
    if (!governmentIdNumber.trim()) {
      toast.error('Please enter your personal Government ID number.');
      return;
    }
    if (!idDocumentUrl) {
      toast.error('Please upload your ID document.');
      return;
    }
    if (!stateName || !lga) {
      toast.error('Please select your State and LGA.');
      return;
    }
    const effectiveCategoryInput = lockedBackendCategory || tradeType;
    const categoryResolution = resolveServiceProviderCategory(effectiveCategoryInput);
    if (categoryResolution.status !== 'supported') {
      toast.error(
        categoryResolution.reason || 'Please select a supported trade category.'
      );
      return;
    }
    setStep(2);
  };

  const handleStep2Verify = () => {
    if (!businessName.trim()) {
      toast.error('Please enter your business name.');
      return;
    }
    if (!yearsExperience) {
      toast.error('Please select your experience.');
      return;
    }
    setStep(3);
  };

  const handleConfirmFinal = async () => {
    if (!selfieUrl) {
      toast.error('Please take a selfie to complete verification.');
      return;
    }

    const effectiveCategoryInput = lockedBackendCategory || tradeType;
    const categoryResolution = resolveServiceProviderCategory(effectiveCategoryInput);
    if (categoryResolution.status !== 'supported') {
      modal.error({
        title: 'Unsupported Trade Category',
        message:
          categoryResolution.reason ||
          'Please select a supported trade category before submitting verification.',
      });
      return;
    }

    const canonicalCategory = categoryResolution.category;

    try {
      setIsSubmitting(true);

      // 1. Persist General KYC Information & Identity Documents (PATCH /user/profile)
      await updateGeneralKyc({
        country: 'Nigeria',
        state: stateName,
        lga: lga,
        id_type: mapIdType(governmentIdType),
        id_number: governmentIdNumber.trim(),
        id_image_url: idDocumentUrl || undefined,
        avatar_url: selfieUrl || undefined,
      }).unwrap();

      // 2. Persist Service Provider Profile & Trade Qualifications (PUT /service-provider/profile)
      const spPayload: UpdateServiceProviderProfilePayload = {
        business_name: businessName.trim(),
        category: canonicalCategory,
        sub_categories: preserveValidSubCategories(spProfileData?.sub_categories),
        years_of_experience: parseYearsExperience(yearsExperience),
        certifications: certDocumentUrl
          ? [certDocumentUrl]
          : spProfileData?.certifications || [],
        service_radius_km: spProfileData?.service_radius_km ?? 25,
      };

      await updateServiceProviderProfile(spPayload).unwrap();

      // 3. Update Redux & Persistent Session with canonical category ID
      dispatch(
        updateUserProfile({
          state: stateName,
          lga: lga,
          avatar: selfieUrl || undefined,
          kycStatus: 'pending',
          tradeCategory: canonicalCategory,
        })
      );
      dispatch(setTradeCategory(canonicalCategory));
      await updateStoredAuthUser({
        state: stateName,
        lga: lga,
        avatar: selfieUrl || undefined,
        kycStatus: 'pending',
        tradeCategory: canonicalCategory,
      });

      // 4. Success UI & Safe Navigation
      modal.success({
        title: "Verification Submitted",
        message: 'Your verification details have been submitted for review.',
        confirmLabel: 'Continue',
        onConfirm: () => {
          router.replace('/(app)/(tabs)');
        },
      });
    } catch (err: any) {
      console.error('[Service Provider Verification Submit Error]:', err);
      const errMsg =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        'Failed to submit verification details. Please try again.';
      modal.error({
        title: "Verification Failed",
        message: errMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasSubmittedKycAndProfile = Boolean(
    spProfileData?.category &&
    (spProfileData?.approval_status === 'pending_approval' ||
      generalData?.kyc?.verification_status === 'pending' ||
      generalData?.kyc?.verification_status === 'verified' ||
      spProfileData?.approval_status === 'approved')
  );

  if (spVerificationState === 'loading') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>Artisan Verification</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.statusContainer}>
          <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
          <Text style={styles.statusSubText}>Checking your Service Provider verification status...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (spVerificationState === 'error') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>Artisan Verification</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: Palette.semantic.errorLight }]}>
            <Ionicons name="cloud-offline-outline" size={44} color={Palette.semantic.error} />
          </View>
          <Text style={styles.statusTitleText}>Unable to Load Verification Status</Text>
          <Text style={styles.statusSubText}>
            We could not verify your Service Provider profile right now. Please check your connection and try again.
          </Text>
          <TouchableOpacity
            style={[styles.primaryBtn, { width: '100%' }]}
            activeOpacity={0.85}
            onPress={() => {
              refetchUserProfile();
              refetchSpProfile();
            }}
          >
            <Text style={styles.primaryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!isResubmitting && spVerificationState === 'approved') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>Artisan Verification</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: Palette.semantic.successBg }]}>
            <Ionicons name="checkmark-circle" size={48} color={Palette.semantic.successGreen} />
          </View>
          <Text style={styles.statusTitleText}>Service Provider Verified</Text>
          <Text style={styles.statusSubText}>
            Your artisan profile ({formatServiceProviderCategoryLabel(spProfileData?.category)}) has been approved and verified.
          </Text>
          <TouchableOpacity
            style={[styles.primaryBtn, { width: '100%' }]}
            activeOpacity={0.85}
            onPress={() => router.back()}
          >
            <Text style={styles.primaryBtnText}>Back to Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!isResubmitting && spVerificationState === 'pending' && hasSubmittedKycAndProfile) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>Artisan Verification</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: Palette.semantic.warningBg }]}>
            <Ionicons name="time" size={48} color={Palette.semantic.warning} />
          </View>
          <Text style={styles.statusTitleText}>Verification Under Review</Text>
          <Text style={styles.statusSubText}>
            Your Service Provider profile ({formatServiceProviderCategoryLabel(spProfileData?.category)}) and identity documents are currently under review.
          </Text>
          <TouchableOpacity
            style={[styles.primaryBtn, { width: '100%' }]}
            activeOpacity={0.85}
            onPress={() => router.back()}
          >
            <Text style={styles.primaryBtnText}>Back to Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!isResubmitting && spVerificationState === 'rejected') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>Artisan Verification</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: Palette.semantic.errorBg }]}>
            <Ionicons name="alert-circle" size={48} color={Palette.semantic.error} />
          </View>
          <Text style={styles.statusTitleText}>Verification Declined</Text>
          <Text style={styles.statusSubText}>
            {generalData?.kyc?.rejection_reason ||
              'Your previous verification submission was declined. Please review your documents and resubmit.'}
          </Text>
          <TouchableOpacity
            style={[styles.primaryBtn, { width: '100%' }]}
            activeOpacity={0.85}
            onPress={() => setIsResubmitting(true)}
          >
            <Text style={styles.primaryBtnText}>Update & Resubmit</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => (step > 1 ? setStep((step - 1) as any) : router.back())}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Artisan Verification</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Top App Logo & Screen Title */}
          <View style={styles.titleSection}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>T</Text>
            </View>
            <Text style={styles.screenTitle}>
              {step === 3 ? 'Take a Selfie' : 'Verify as a Service Provider'}
            </Text>
            <Text style={styles.screenSubtitle}>
              Complete your verification to get hired as a Service Provider.
            </Text>
          </View>

          {/* STEP 1 */}
          {step === 1 && (
            <View style={styles.formContainer}>
              <LocationPicker
                label="Government ID"
                placeholder="Select an option"
                options={ID_OPTIONS}
                value={governmentIdType}
                onSelect={setGovernmentIdType}
              />

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Government ID Number</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your personal ID number"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={governmentIdNumber}
                  onChangeText={setGovernmentIdNumber}
                />
              </View>

              {/* Upload Area */}
              <TouchableOpacity
                style={styles.uploadBox}
                activeOpacity={0.8}
                onPress={() => handlePickDocument(setIdDocumentUrl, setIsUploadingId)}
                disabled={isUploadingId}
              >
                {isUploadingId ? (
                  <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                ) : idDocumentUrl ? (
                  <View style={styles.uploadedPreview}>
                    <Image source={{ uri: idDocumentUrl }} style={{ width: '100%', height: 160, borderRadius: 12 }} resizeMode="cover" />
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
                      <Ionicons name="camera-reverse-outline" size={16} color={Palette.primary.darkGreen} />
                      <Text style={styles.uploadedText}>Change Document</Text>
                    </View>
                  </View>
                ) : (
                  <>
                    <View style={styles.uploadBtnBadge}>
                      <Ionicons name="arrow-up-outline" size={16} color={Palette.primary.darkGreen} />
                      <Text style={styles.uploadBtnBadgeText}>Upload</Text>
                    </View>
                    <Text style={styles.uploadTextTitle}>Choose a file or drag & drop it here</Text>
                    <Text style={styles.uploadTextSub}>JPEG, PNG, PDF, up to 20 MB</Text>
                  </>
                )}
              </TouchableOpacity>

              <LocationPicker
                label="State of Residence"
                placeholder="Select an option"
                options={statesList}
                value={stateName}
                onSelect={handleStateSelect}
                isLoading={isLoadingStates}
              />

              <LocationPicker
                label="LGA of Residence"
                placeholder="Select an option"
                options={lgasList}
                value={lga}
                onSelect={setLga}
                isLoading={isLoadingLgas}
              />

              {lockedBackendCategory ? (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Trade Category (Locked)</Text>
                  <View style={[styles.textInput, { backgroundColor: Surface.subtle, justifyContent: 'center' }]}>
                    <Text style={{ fontFamily: 'P600', fontSize: 14, color: Palette.neutrals.ink }}>
                      🔒 {formatServiceProviderCategoryLabel(lockedBackendCategory)}
                    </Text>
                  </View>
                </View>
              ) : (
                <LocationPicker
                  label="Trade Category"
                  placeholder="Select an option"
                  options={TRADE_OPTIONS}
                  value={tradeType}
                  onSelect={setTradeType}
                />
              )}

              <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85} onPress={handleStep1Continue}>
                <Text style={styles.primaryBtnText}>Continue</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <View style={styles.formContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Business Name</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g ABC Business Enterprises"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={businessName}
                  onChangeText={setBusinessName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Business / CAC Registration Number (Optional)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g RC1234567 (optional)"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={businessIdNumber}
                  onChangeText={setBusinessIdNumber}
                />
              </View>

              {/* Evidence of Certification Upload Box */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Evidence of Certification</Text>
                <TouchableOpacity
                  style={styles.uploadBox}
                  activeOpacity={0.8}
                  onPress={() => handlePickDocument(setCertDocumentUrl, setIsUploadingCert)}
                  disabled={isUploadingCert}
                >
                  {isUploadingCert ? (
                    <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                  ) : certDocumentUrl ? (
                    <View style={styles.uploadedPreview}>
                      <Ionicons name="checkmark-circle" size={32} color={Palette.primary.darkGreen} />
                      <Text style={styles.uploadedText}>Certification Uploaded</Text>
                    </View>
                  ) : (
                    <>
                      <View style={styles.uploadBtnBadge}>
                        <Ionicons name="arrow-up-outline" size={16} color={Palette.primary.darkGreen} />
                        <Text style={styles.uploadBtnBadgeText}>Upload</Text>
                      </View>
                      <Text style={styles.uploadTextTitle}>Choose a file or drag & drop it here</Text>
                      <Text style={styles.uploadTextSub}>JPEG, PNG, PDF, up to 20 MB</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              <LocationPicker
                label="Years of Experience"
                placeholder="Select an option"
                options={EXPERIENCE_OPTIONS}
                value={yearsExperience}
                onSelect={setYearsExperience}
              />

              <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85} onPress={handleStep2Verify}>
                <Text style={styles.primaryBtnText}>Continue</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <View style={styles.selfieContainer}>
              <TouchableOpacity
                style={styles.selfieCircle}
                activeOpacity={0.8}
                onPress={handleTakeSelfie}
                disabled={isUploadingSelfie}
              >
                {selfieUrl ? (
                  <>
                    <Image source={{ uri: selfieUrl }} style={styles.selfieImage} />
                    {isUploadingSelfie && (
                      <View style={styles.uploadingOverlay}>
                        <ActivityIndicator size="small" color={Palette.neutrals.white} />
                      </View>
                    )}
                  </>
                ) : isUploadingSelfie ? (
                  <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
                ) : (
                  <Ionicons name="camera" size={60} color={Palette.primary.darkGreen} />
                )}
              </TouchableOpacity>

              <View style={styles.bulletList}>
                <Text style={styles.bulletText}>• Align your face inside the frame or outline.</Text>
                <Text style={styles.bulletText}>• Ensure your environment has enough light</Text>
                <Text style={styles.bulletText}>• Use plain background</Text>
              </View>

              <TouchableOpacity
                style={[styles.primaryBtn, isSubmitting && { opacity: 0.6 }]}
                disabled={isSubmitting}
                activeOpacity={0.85}
                onPress={handleConfirmFinal}
              >
                <Text style={styles.primaryBtnText}>
                  {isSubmitting ? 'Submitting...' : 'Submit Verification'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Footer */}
          <Text style={styles.termsFooter}>
            By signing up to create an account, I accept the{'\n'}{"company's"}{' '}
            <Text
              style={styles.termsBold}
              onPress={() => void openLegalUrl(LEGAL_URLS.terms)}
              accessibilityRole="link"
            >
              Terms of Use
            </Text>
            {' '}and{' '}
            <Text
              style={styles.termsBold}
              onPress={() => void openLegalUrl(LEGAL_URLS.privacy)}
              accessibilityRole="link"
            >
              Privacy Policy
            </Text>
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  backBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: TouchTarget.min,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.md,
    alignItems: 'center',
    flexGrow: 1,
    paddingBottom: 140,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: SpacingScale.lg,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.sm,
  },
  logoText: {
    fontFamily: 'P700',
    fontSize: 24,
    color: Palette.primary.darkGreen,
  },
  screenTitle: {
    ...Typography.h2,
    fontFamily: 'P700',
    fontSize: 22,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  screenSubtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 17,
  },
  formContainer: {
    width: '100%',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    gap: SpacingScale.md,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  textInput: {
    minHeight: 46,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.sm,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  uploadBox: {
    backgroundColor: Surface.tint,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    borderStyle: 'dashed',
    borderRadius: Radii.md,
    paddingVertical: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadBtnBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radii.sm,
  },
  uploadBtnBadgeText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  uploadTextTitle: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  uploadTextSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  uploadedPreview: {
    alignItems: 'center',
    gap: 6,
  },
  uploadedText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  primaryBtn: {
    backgroundColor: Palette.primary.darkGreen,
    minHeight: 50,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
  },
  primaryBtnText: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.white,
  },
  selfieContainer: {
    width: '100%',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.lg,
    alignItems: 'center',
    gap: SpacingScale.lg,
  },
  selfieCircle: {
    width: 180,
    height: 180,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.primary.lightGreen,
    overflow: 'hidden',
  },
  selfieImage: {
    width: '100%',
    height: '100%',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletList: {
    gap: 6,
    alignItems: 'flex-start',
  },
  bulletText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  termsFooter: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    marginTop: 'auto',
    paddingTop: SpacingScale.xl,
    paddingBottom: SpacingScale.md,
  },
  termsBold: {
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  statusContainer: {
    flex: 1,
    backgroundColor: Surface.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    gap: SpacingScale.md,
  },
  statusBadge: {
    width: 84,
    height: 84,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTitleText: {
    ...Typography.h2,
    fontFamily: 'P700',
    fontSize: 20,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  statusSubText: {
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 20,
  },
});
