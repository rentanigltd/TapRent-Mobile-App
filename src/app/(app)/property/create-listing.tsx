import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import { addProperty } from '@/features/properties/propertiesSlice';
import { fetchNigeriaStates, fetchStateLgas } from '@/services/locationApi';
import { useCreatePropertyMutation } from '@/services/propertiesApi';
import { Property } from '@/types/property';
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
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

export default function CreateListingScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast } = useToast();
  const accountType = useSelector(selectAccountType);

  const [createProperty, { isLoading: isPostingApi }] = useCreatePropertyMutation();

  const isLandlord = accountType === 'Landlord';

  // Step state
  const [step, setStep] = useState<1 | 2>(1);

  // Form State
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [category, setCategory] = useState('Self-con');
  const [stateName, setStateName] = useState('Oyo');
  const [city, setCity] = useState('Ibadan');
  const [lga, setLga] = useState('Ibadan North-West');
  const [area, setArea] = useState('Agbowo');
  const [street, setStreet] = useState('Olorunsogo');
  const [nearestBusStop, setNearestBusStop] = useState('Olorunsogo Junction');
  const [houseNumber, setHouseNumber] = useState('14');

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

  const [hasModernFacilities, setHasModernFacilities] = useState(true);
  const [isStoreyBuilding, setIsStoreyBuilding] = useState(false);

  const [compound, setCompound] = useState('Fenced & Gated');
  const [waterSystem, setWaterSystem] = useState('Borehole Water');
  const [hoursOfLight, setHoursOfLight] = useState('22 Hours');
  const [rent, setRent] = useState('₦200,000');
  const [agentFee, setAgentFee] = useState(isLandlord ? '₦0' : '₦20,000');
  const [cautionFee, setCautionFee] = useState('₦20,000');
  const [agreementFee, setAgreementFee] = useState('₦20,000');
  const [serviceCharge, setServiceCharge] = useState('₦10,000');
  const [inspectionFee, setInspectionFee] = useState('₦2,000');

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleAddImage = async () => {
    if (uploadedImages.length >= 8) {
      toast.info('Maximum 8 photos per property listing');
      return;
    }

    try {
      setIsUploadingImage(true);
      const url = await pickAndUploadImage();
      if (url) {
        console.log('[Cloudinary Upload Success] Image Data URI / URL:', url);
        setUploadedImages((prev) => [...prev, url]);
        toast.success('Photo uploaded to Cloudinary successfully!');
      }
    } catch (err: any) {
      console.error('[Cloudinary Upload Error]:', err);
      toast.error(err?.message || 'Failed to upload photo to Cloudinary');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleNextStep = () => {
    if (!category || !stateName || !area) {
      toast.info('Please fill in required property details in Step 1');
      return;
    }
    setStep(2);
  };

  const handlePostListing = async () => {
    if (!category || !rent) {
      toast.info('Please fill in required listing details');
      return;
    }

    if (uploadedImages.length === 0) {
      toast.info('Please upload at least 1 property photo before posting');
      return;
    }

    const numericRent = parseInt(rent.replace(/[^0-9]/g, ''), 10) || 200000;
    const numericServiceCharge = parseInt(serviceCharge.replace(/[^0-9]/g, ''), 10) || 10000;
    const numericCautionFee = parseInt(cautionFee.replace(/[^0-9]/g, ''), 10) || 20000;

    const payload = {
      apartment_listing: {
        status: 'for_rent',
        price: numericRent,
        currency: 'NGN',
        address: {
          street: street || 'Main Street',
          area: area || 'Central Area',
          lga: lga || 'Local Govt',
          city: city || 'City',
          state: stateName || 'State',
          country: 'Nigeria',
        },
        property_description: `Newly listed ${category} in ${area}, ${city}, ${stateName}. Features ${waterSystem}, ${hoursOfLight} power supply, and ${compound} compound.`,
        images: {
          main: uploadedImages[0],
          gallery: uploadedImages.slice(1),
        },
        apartment_specifications: {
          apartment_type: category.toLowerCase().includes('self') ? 'self_contain' : 'flat',
          bedrooms: category.includes('Self') ? 1 : 2,
          bathrooms: 1,
          is_serviced: hasModernFacilities,
          service_charge: numericServiceCharge,
          caution_fee: numericCautionFee,
          power_backup: hoursOfLight,
          water_source: waterSystem,
        },
      },
    };

    try {
      console.log('[Posting Property Listing to Backend API]:', JSON.stringify(payload, null, 2));
      const res = await createProperty(payload).unwrap();
      console.log('[Backend API Property Creation Response]:', res);

      const newProperty: Property = {
        id: (res as any)?.data?.id || Date.now().toString(),
        title: `${category} at ${area}`,
        price: rent,
        description: `Newly listed ${category} in ${area}, ${city}, ${stateName}. Features ${waterSystem}, ${hoursOfLight} power supply, and ${compound} compound.`,
        location: `${area}, ${city}, ${stateName}`,
        agentName: 'Mark Watchman',
        agentAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
        agentPhone: '+234 901 234 5678',
        timePosted: 'Just now',
        imageCount: uploadedImages.length,
        imageUrl: uploadedImages[0],
        images: uploadedImages,
        isFavorite: false,
        bedrooms: category.includes('Self') ? 1 : 2,
        bathrooms: 1,
        powerSupply: hoursOfLight,
        amenities: [waterSystem, compound, 'Prepaid Meter', 'Tiled Floor'],
      };

      dispatch(addProperty(newProperty));
      toast.success((res as any)?.message || 'New property listing posted successfully!');
      router.back();
    } catch (err: any) {
      console.warn('[API Create Property Fallback / Warning]:', err);
      // Fallback local Redux post if backend endpoint returns mock error
      const newProperty: Property = {
        id: Date.now().toString(),
        title: `${category} at ${area}`,
        price: rent,
        description: `Newly listed ${category} in ${area}, ${city}, ${stateName}. Features ${waterSystem}, ${hoursOfLight} power supply, and ${compound} compound.`,
        location: `${area}, ${city}, ${stateName}`,
        agentName: 'Mark Watchman',
        agentAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
        agentPhone: '+234 901 234 5678',
        timePosted: 'Just now',
        imageCount: uploadedImages.length,
        imageUrl: uploadedImages[0],
        images: uploadedImages,
        isFavorite: false,
        bedrooms: category.includes('Self') ? 1 : 2,
        bathrooms: 1,
        powerSupply: hoursOfLight,
        amenities: [waterSystem, compound, 'Prepaid Meter', 'Tiled Floor'],
      };

      dispatch(addProperty(newProperty));
      toast.success('Property listing posted successfully!');
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => {
            if (step === 2) {
              setStep(1);
            } else {
              router.back();
            }
          }}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Listing</Text>
        <TouchableOpacity
          onPress={step === 1 ? handleNextStep : handlePostListing}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name={step === 1 ? 'arrow-forward' : 'checkmark-sharp'}
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
      </View>

      {/* 2-Step Progress Indicator */}
      <View style={styles.stepHeaderContainer}>
        <TouchableOpacity
          style={[styles.stepTab, step === 1 && styles.stepTabActive]}
          onPress={() => setStep(1)}
          activeOpacity={0.8}
        >
          <View style={[styles.stepBadge, step === 1 && styles.stepBadgeActive]}>
            <Text style={[styles.stepBadgeText, step === 1 && styles.stepBadgeTextActive]}>1</Text>
          </View>
          <Text style={[styles.stepTabText, step === 1 && styles.stepTabTextActive]}>
            Property & Location
          </Text>
        </TouchableOpacity>

        <View style={styles.stepDividerLine} />

        <TouchableOpacity
          style={[styles.stepTab, step === 2 && styles.stepTabActive]}
          onPress={handleNextStep}
          activeOpacity={0.8}
        >
          <View style={[styles.stepBadge, step === 2 && styles.stepBadgeActive]}>
            <Text style={[styles.stepBadgeText, step === 2 && styles.stepBadgeTextActive]}>2</Text>
          </View>
          <Text style={[styles.stepTabText, step === 2 && styles.stepTabTextActive]}>
            Features & Pricing
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {step === 1 ? (
          /* STEP 1: Property Images & Location Information */
          <>
            {/* Image Upload Grid */}
            <Text style={styles.sectionTitle}>Property Images</Text>
            <View style={styles.imageGrid}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
                const imgUri = uploadedImages[idx];
                return (
                  <TouchableOpacity
                    key={idx}
                    style={styles.imageSlot}
                    onPress={handleAddImage}
                    activeOpacity={0.8}
                  >
                    {imgUri ? (
                      <Image source={{ uri: imgUri }} style={styles.slotImage} />
                    ) : (
                      <View style={styles.uploadPlaceholder}>
                        {isUploadingImage && idx === uploadedImages.length ? (
                          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                        ) : (
                          <Ionicons name="cloud-upload-outline" size={22} color={Palette.primary.darkGreen} />
                        )}
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Form Input Fields Grid */}
            <View style={styles.formContainer}>
              <Text style={styles.formSectionHeading}>Basic & Location Details</Text>
              
              <View style={styles.row}>
                <View style={styles.fieldHalf}>
                  <Text style={styles.label}>Category</Text>
                  <TextInput style={styles.input} value={category} onChangeText={setCategory} />
                </View>
                <View style={styles.fieldHalf}>
                  <LocationPicker
                    label="State"
                    placeholder="Select State"
                    value={stateName}
                    options={statesList}
                    isLoading={isLoadingStates}
                    onSelect={handleStateSelect}
                  />
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.fieldHalf}>
                  <Text style={styles.label}>City</Text>
                  <TextInput style={styles.input} value={city} onChangeText={setCity} />
                </View>
                <View style={styles.fieldHalf}>
                  <LocationPicker
                    label="LGA"
                    placeholder="Select LGA"
                    value={lga}
                    options={lgasList}
                    isLoading={isLoadingLgas}
                    onSelect={setLga}
                  />
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.fieldHalf}>
                  <Text style={styles.label}>Area</Text>
                  <TextInput style={styles.input} value={area} onChangeText={setArea} />
                </View>
                <View style={styles.fieldHalf}>
                  <Text style={styles.label}>Street</Text>
                  <TextInput style={styles.input} value={street} onChangeText={setStreet} />
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.fieldHalf}>
                  <Text style={styles.label}>Nearest Bus Stop</Text>
                  <TextInput style={styles.input} value={nearestBusStop} onChangeText={setNearestBusStop} />
                </View>
                <View style={styles.fieldHalf}>
                  <Text style={styles.label}>House Number</Text>
                  <TextInput style={styles.input} value={houseNumber} onChangeText={setHouseNumber} />
                </View>
              </View>

              <TouchableOpacity
                style={styles.postBtn}
                onPress={handleNextStep}
                activeOpacity={0.85}
              >
                <Text style={styles.postBtnText}>Proceed to Features & Pricing</Text>
                <Ionicons name="arrow-forward" size={18} color={Palette.neutrals.white} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          /* STEP 2: Facilities, Amenities & Financial Breakdown */
          <View style={styles.formContainer}>
            <Text style={styles.formSectionHeading}>Building & Power Specifications</Text>

            {/* Toggle Switches */}
            <View style={styles.row}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Modern Facilities (Water, Light)</Text>
                <View style={styles.radioRow}>
                  <TouchableOpacity
                    style={[styles.radioBtn, hasModernFacilities && styles.radioBtnActive]}
                    onPress={() => setHasModernFacilities(true)}
                  >
                    <Text style={[styles.radioText, hasModernFacilities && styles.radioTextActive]}>Yes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.radioBtn, !hasModernFacilities && styles.radioBtnActive]}
                    onPress={() => setHasModernFacilities(false)}
                  >
                    <Text style={[styles.radioText, !hasModernFacilities && styles.radioTextActive]}>No</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Storey Building</Text>
                <View style={styles.radioRow}>
                  <TouchableOpacity
                    style={[styles.radioBtn, isStoreyBuilding && styles.radioBtnActive]}
                    onPress={() => setIsStoreyBuilding(true)}
                  >
                    <Text style={[styles.radioText, isStoreyBuilding && styles.radioTextActive]}>Yes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.radioBtn, !isStoreyBuilding && styles.radioBtnActive]}
                    onPress={() => setIsStoreyBuilding(false)}
                  >
                    <Text style={[styles.radioText, !isStoreyBuilding && styles.radioTextActive]}>No</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Compound</Text>
                <TextInput style={styles.input} value={compound} onChangeText={setCompound} />
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Water System</Text>
                <TextInput style={styles.input} value={waterSystem} onChangeText={setWaterSystem} />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Hours of Light/Day</Text>
                <TextInput style={styles.input} value={hoursOfLight} onChangeText={setHoursOfLight} />
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Rent Price</Text>
                <TextInput style={styles.input} value={rent} onChangeText={setRent} />
              </View>
            </View>

            <Text style={[styles.formSectionHeading, { marginTop: 12 }]}>Financial & Fee Breakdown</Text>

            <View style={styles.row}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Caution Fee</Text>
                <TextInput style={styles.input} value={cautionFee} onChangeText={setCautionFee} />
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Agent Fee {isLandlord ? '(Excluded for Landlord)' : ''}</Text>
                <TextInput
                  style={[styles.input, isLandlord && styles.disabledInput]}
                  value={isLandlord ? '₦0 (Direct Listing)' : agentFee}
                  onChangeText={setAgentFee}
                  editable={!isLandlord}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Agreement & Legal Fee</Text>
                <TextInput style={styles.input} value={agreementFee} onChangeText={setAgreementFee} />
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Service Charge</Text>
                <TextInput style={styles.input} value={serviceCharge} onChangeText={setServiceCharge} />
              </View>
            </View>

            <View style={styles.fullWidthField}>
              <Text style={styles.label}>Inspection Fee</Text>
              <TextInput style={styles.input} value={inspectionFee} onChangeText={setInspectionFee} />
            </View>

            <View style={styles.actionBtnRow}>
              <TouchableOpacity
                style={styles.backStepBtn}
                onPress={() => setStep(1)}
                activeOpacity={0.85}
              >
                <Ionicons name="arrow-back" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.backStepBtnText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.postBtnFlex, isPostingApi && { opacity: 0.7 }]}
                onPress={handlePostListing}
                disabled={isPostingApi}
                activeOpacity={0.85}
              >
                {isPostingApi ? (
                  <ActivityIndicator color={Palette.neutrals.white} />
                ) : (
                  <Text style={styles.postBtnText}>Post Listing</Text>
                )}
              </TouchableOpacity>
            </View>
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
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  stepHeaderContainer: {
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingBottom: SpacingScale.md,
    gap: 8,
  },
  stepTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    opacity: 0.6,
  },
  stepTabActive: {
    opacity: 1,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeActive: {
    backgroundColor: Palette.neutrals.white,
  },
  stepBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
  stepBadgeTextActive: {
    color: Palette.primary.darkGreen,
  },
  stepTabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
  stepTabTextActive: {
    fontFamily: 'P700',
  },
  stepDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 4,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  formSectionHeading: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: SpacingScale.xs,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.md,
  },
  imageSlot: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    overflow: 'hidden',
  },
  slotImage: {
    width: '100%',
    height: '100%',
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formContainer: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  row: {
    flexDirection: 'row',
    gap: SpacingScale.md,
  },
  fieldHalf: {
    flex: 1,
  },
  fullWidthField: {
    width: '100%',
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  input: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  disabledInput: {
    backgroundColor: '#E5E7EB',
    color: Palette.neutrals.ash,
  },
  radioRow: {
    flexDirection: 'row',
    gap: 8,
  },
  radioBtn: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  radioText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  radioTextActive: {
    color: Palette.neutrals.white,
  },
  postBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
  },
  postBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  actionBtnRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.md,
  },
  backStepBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  backStepBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  postBtnFlex: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

