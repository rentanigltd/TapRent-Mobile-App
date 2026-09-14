import { AppInput } from '@/components/ui/app-input';
import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { fetchNigeriaStates, fetchStateLgas } from '@/services/locationApi';
import { useUpdateGeneralKycMutation } from '@/services/userApi';
import { pickAndUploadImage } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VerificationScreen() {
  const router = useRouter();
  const { toast } = useToast();

  const [step, setStep] = useState<1 | 2>(1);
  const [idTypeKey, setIdTypeKey] = useState<'nin' | 'bvn' | 'international_passport' | 'driver_license'>('nin');
  const [docTypeLabel, setDocTypeLabel] = useState('National Identity Number (NIN)');
  const [idNumber, setIdNumber] = useState('12345678901');
  const [stateName, setStateName] = useState('Edo');
  const [lga, setLga] = useState('Ikpoba-okha');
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

  const handlePickDocument = async () => {
    try {
      setIsUploadingDocument(true);
      const url = await pickAndUploadImage();
      if (url) {
        setIdImageUrl(url);
        toast.success('ID document uploaded successfully!');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload document image');
    } finally {
      setIsUploadingDocument(false);
    }
  };

  const handlePickSelfie = async () => {
    try {
      setIsUploadingSelfie(true);
      const url = await pickAndUploadImage();
      if (url) {
        setAvatarUrl(url);
        toast.success('Selfie uploaded successfully!');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload selfie image');
    } finally {
      setIsUploadingSelfie(false);
    }
  };

  const handleVerifyStep1 = () => {
    if (!idNumber.trim()) {
      toast.error('Please enter a valid ID Number');
      return;
    }
    toast.info('Document details recorded. Proceeding to Selfie Verification.');
    setStep(2);
  };

  const handleConfirmSelfie = async () => {
    try {
      const response = await updateGeneralKyc({
        country,
        state: stateName,
        lga,
        id_type: idTypeKey,
        id_number: idNumber,
        id_image_url: idImageUrl || 'https://placeimg.com/640/480',
        avatar_url: avatarUrl || 'https://placeimg.com/640/480/abstract',
      }).unwrap();

      if (response.success) {
        toast.success(response.message || 'KYC Information submitted successfully!');
        router.back();
      } else {
        toast.error(response.error || 'Failed to submit KYC details.');
      }
    } catch (err: any) {
      const errorMessage =
        typeof err?.data?.message === 'string'
          ? err.data.message
          : Array.isArray(err?.data?.message)
          ? err.data.message.join(', ')
          : 'Failed to submit KYC verification.';
      toast.error(errorMessage);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Dark Green Banner Header */}
      <View style={styles.headerBanner}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>R</Text>
        </View>
        <Text style={styles.bannerSubtitle}>
          All information for this account is secured, complete the form to be verified.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {step === 1 ? (
          /* Step 1: Government Issued ID & Address */
          <View style={styles.card}>
            <Text style={styles.stepTitle}>Government Issued ID</Text>
            
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Select ID Type</Text>
              <View style={styles.dropdownBox}>
                <Text style={styles.dropdownText}>{docTypeLabel}</Text>
                <Ionicons name="chevron-down" size={18} color={Palette.neutrals.ink} />
              </View>
            </View>

            <AppInput
              label="ID Number"
              placeholder="Enter your ID / NIN number"
              value={idNumber}
              onChangeText={setIdNumber}
              keyboardType="number-pad"
            />

            <TouchableOpacity
              style={styles.uploadDropzone}
              activeOpacity={0.8}
              onPress={handlePickDocument}
              disabled={isUploadingDocument}
            >
              {isUploadingDocument ? (
                <ActivityIndicator color={Palette.primary.darkGreen} />
              ) : idImageUrl ? (
                <>
                  <Ionicons name="checkmark-circle-outline" size={32} color={Palette.primary.darkGreen} />
                  <Text style={styles.uploadTitle}>Document Uploaded to Cloudinary!</Text>
                  <Text numberOfLines={1} style={styles.uploadSubtext}>{idImageUrl}</Text>
                </>
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={32} color={Palette.primary.darkGreen} />
                  <Text style={styles.uploadTitle}>Upload ID Document</Text>
                  <Text style={styles.uploadSubtext}>Tap to pick photo from gallery or camera</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={{ marginBottom: 12 }}>
              <LocationPicker
                label="State of Residence"
                placeholder="Select State"
                value={stateName}
                options={statesList}
                isLoading={isLoadingStates}
                onSelect={handleStateSelect}
              />
            </View>

            <View style={{ marginBottom: 12 }}>
              <LocationPicker
                label="LGA of Residence"
                placeholder="Select LGA"
                value={lga}
                options={lgasList}
                isLoading={isLoadingLgas}
                onSelect={setLga}
              />
            </View>

            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.85}
              onPress={handleVerifyStep1}
            >
              <Text style={styles.actionBtnText}>Verify</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Step 2: Take a Selfie */
          <View style={styles.card}>
            <Text style={styles.stepTitleCenter}>Take a Selfie</Text>

            <View style={styles.selfieGraphicWrapper}>
              <TouchableOpacity
                style={styles.selfieCircle}
                onPress={handlePickSelfie}
                disabled={isUploadingSelfie}
                activeOpacity={0.8}
              >
                {isUploadingSelfie ? (
                  <ActivityIndicator color={Palette.primary.darkGreen} />
                ) : avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} style={{ width: 120, height: 120, borderRadius: 60 }} />
                ) : (
                  <Ionicons name="camera-outline" size={44} color={Palette.primary.darkGreen} />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.selfieGuidance}>
              Tap the circle above to take or upload your selfie photo to Cloudinary. Ensure environment has good lighting.
            </Text>

            <TouchableOpacity
              style={[styles.actionBtn, isSubmittingKyc && styles.actionBtnDisabled]}
              activeOpacity={0.85}
              onPress={handleConfirmSelfie}
              disabled={isSubmittingKyc}
            >
              {isSubmittingKyc ? (
                <ActivityIndicator color={Palette.neutrals.white} />
              ) : (
                <Text style={styles.actionBtnText}>Confirm</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBanner: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.sm,
    paddingBottom: SpacingScale.lg,
    alignItems: 'center',
  },
  backBtn: {
    alignSelf: 'flex-start',
    padding: 4,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  logoText: {
    ...Typography.h1,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 24,
  },
  bannerSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.white,
    textAlign: 'center',
    paddingHorizontal: SpacingScale.md,
    fontSize: 12,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    flexGrow: 1,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
  },
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stepTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  stepTitleCenter: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 18,
    textAlign: 'center',
  },
  fieldGroup: {
    gap: 4,
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  dropdownBox: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  uploadDropzone: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    borderStyle: 'dashed',
    backgroundColor: Palette.primary.paleGreen,
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  uploadSubtext: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    textAlign: 'center',
  },
  actionBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
  },
  actionBtnDisabled: {
    opacity: 0.6,
  },
  actionBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  selfieGraphicWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale.xl,
  },
  selfieCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 2,
    borderColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfieGuidance: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: SpacingScale.md,
  },
});
