import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { setTradeCategory, updateUserProfile } from '@/features/auth/authSlice';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { useUpdateServiceProviderProfileMutation } from '@/services/serviceProviderApi';
import { useUpdateGeneralKycMutation } from '@/services/userApi';
import { UpdateServiceProviderProfilePayload } from '@/types/service-provider';
import { updateStoredAuthUser } from '@/utils/authStorage';
import { pickAndUploadImage, takePhotoAndUploadImage } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';

const ID_OPTIONS = [
  'National Identity Number (NIN)',
  'Driver License',
  'Voter Card',
  'International Passport',
];

const TRADE_OPTIONS = [
  'Plumber',
  'Electrician',
  'Carpenter',
  'AC Technician',
  'Painter',
  'House Cleaner',
  'Generator Technician',
  'Locksmith',
  'Interior Decorator',
];

const EXPERIENCE_OPTIONS = [
  '1 - 3 years',
  '4 - 7 years',
  '8 - 12 years',
  '12+ years',
];

const mapIdType = (type: string): 'nin' | 'bvn' | 'international_passport' | 'driver_license' => {
  const lower = type.toLowerCase();
  if (lower.includes('nin') || lower.includes('national')) return 'nin';
  if (lower.includes('driver')) return 'driver_license';
  if (lower.includes('passport')) return 'international_passport';
  return 'nin';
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

  const [updateGeneralKyc] = useUpdateGeneralKycMutation();
  const [updateServiceProviderProfile] = useUpdateServiceProviderProfileMutation();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 State
  const [governmentIdType, setGovernmentIdType] = useState('');
  const [idDocumentUrl, setIdDocumentUrl] = useState('');
  const [isUploadingId, setIsUploadingId] = useState(false);
  const [tradeType, setTradeType] = useState('');

  const {
    stateName,
    lga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setLga,
  } = useLocationPicker('');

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
      toast.error('Please select a Government Issued ID type.');
      return;
    }
    if (!idDocumentUrl) {
      toast.error('Please upload your Government Issued ID document.');
      return;
    }
    if (!stateName || !lga) {
      toast.error('Please select your State and LGA of residence.');
      return;
    }
    if (!tradeType) {
      toast.error('Please select your Trade Type.');
      return;
    }
    setStep(2);
  };

  const handleStep2Verify = () => {
    if (!businessName.trim()) {
      toast.error('Please enter your Business Name.');
      return;
    }
    if (!yearsExperience) {
      toast.error('Please select your Years of Experience.');
      return;
    }
    setStep(3);
  };

  const handleConfirmFinal = async () => {
    if (!selfieUrl) {
      toast.error('Please take or upload a selfie photo to complete verification.');
      return;
    }

    try {
      setIsSubmitting(true);

      // 1. Persist General KYC Information & Identity Documents (PATCH /user/profile)
      await updateGeneralKyc({
        country: 'Nigeria',
        state: stateName,
        lga: lga,
        id_type: mapIdType(governmentIdType),
        id_number: businessIdNumber.trim() || '12345678901',
        id_image_url: idDocumentUrl || undefined,
        avatar_url: selfieUrl || undefined,
      }).unwrap();

      // 2. Persist Service Provider Profile & Trade Qualifications (PUT /service-provider/profile)
      const spPayload: UpdateServiceProviderProfilePayload = {
        business_name: businessName.trim(),
        category: tradeType.toLowerCase().replace(/\s+/g, '_'),
        sub_categories: [],
        years_of_experience: parseYearsExperience(yearsExperience),
        certifications: certDocumentUrl ? [certDocumentUrl] : [],
        service_radius_km: 25,
      };

      await updateServiceProviderProfile(spPayload).unwrap();

      // 3. Update Redux & Persistent Session
      dispatch(
        updateUserProfile({
          state: stateName,
          lga: lga,
          avatar: selfieUrl || undefined,
          kycStatus: 'pending',
        })
      );
      dispatch(setTradeCategory(tradeType));
      await updateStoredAuthUser({
        state: stateName,
        lga: lga,
        avatar: selfieUrl || undefined,
        kycStatus: 'pending',
        tradeCategory: tradeType,
      });

      // 4. Success UI & Safe Navigation
      modal.success({
        title: "Verification Submitted",
        message: 'Your service provider credentials and identity documents have been submitted for verification review!',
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Back Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => (step > 1 ? setStep((step - 1) as any) : router.back())}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top App Logo & Screen Title */}
        <View style={styles.titleSection}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>R</Text>
          </View>
          <Text style={styles.screenTitle}>
            {step === 3 ? 'Take a Selfie' : 'Verify as a Service Provider'}
          </Text>
          <Text style={styles.screenSubtitle}>
            All information for this account is secured,{'\n'}complete the form to be a Service Provider
          </Text>
        </View>

        {/* STEP 1 */}
        {step === 1 && (
          <View style={styles.formContainer}>
            <LocationPicker
              label="Government issued ID"
              placeholder="Select an option"
              options={ID_OPTIONS}
              value={governmentIdType}
              onSelect={setGovernmentIdType}
            />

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

            <LocationPicker
              label="Trade Type"
              placeholder="Select an option"
              options={TRADE_OPTIONS}
              value={tradeType}
              onSelect={setTradeType}
            />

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
                placeholderTextColor="#9CA3AF"
                value={businessName}
                onChangeText={setBusinessName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Business ID Number</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g 1234567890"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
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
              <Text style={styles.primaryBtnText}>Verify</Text>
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
                {isSubmitting ? 'Submitting...' : 'Confirm'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Footer */}
        <Text style={styles.termsFooter}>
          By signing up to create an account, I accept the{'\n'}company's{' '}
          <Text style={styles.termsBold}>Terms of Use and Privacy Policies</Text>
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerBar: {
    height: 48,
    paddingHorizontal: SpacingScale.md,
    justifyContent: 'center',
  },
  backBtn: {
    padding: 6,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.md,
    alignItems: 'center',
    flexGrow: 1,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: SpacingScale.lg,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.primary.paleGreen,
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
    color: Palette.primary.darkGreen,
    textAlign: 'center',
  },
  screenSubtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
  },
  formContainer: {
    width: '100%',
    gap: SpacingScale.md,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    borderRadius: 12,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  uploadBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    borderRadius: 16,
    paddingVertical: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadBtnBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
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
    fontSize: 10,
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
    height: 48,
    borderRadius: 12,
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
    alignItems: 'center',
    gap: SpacingScale.lg,
  },
  selfieCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Palette.primary.paleGreen,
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
    color: Palette.neutrals.ash,
  },
  termsFooter: {
    fontFamily: 'P400',
    fontSize: 11,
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
});
