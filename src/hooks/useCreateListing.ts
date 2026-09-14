import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { addProperty } from '@/features/properties/propertiesSlice';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { useCreatePropertyMutation } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { pickAndUploadImage } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

export function useCreateListing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [createProperty, { isLoading: isPostingApi }] = useCreatePropertyMutation();

  const isLandlord = accountType === 'Landlord';

  const currentUserName =
    user?.name || (isLandlord ? 'Property Owner' : 'Verified Agent');
  const currentUserPhone = user?.phone || '+234 800 000 0000';
  const currentUserAvatar =
    user?.avatar ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80';

  // Step state
  const [step, setStep] = useState<1 | 2>(1);

  // Form State
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [category, setCategory] = useState('Self-con');
  const [city, setCity] = useState('Ibadan');
  const [area, setArea] = useState('Agbowo');
  const [street, setStreet] = useState('Olorunsogo');
  const [nearestBusStop, setNearestBusStop] = useState('Olorunsogo Junction');
  const [houseNumber, setHouseNumber] = useState('14');

  // Location Hook
  const location = useLocationPicker('Oyo');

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
    if (!category || !location.stateName || !area) {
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
          lga: location.lga || 'Local Govt',
          city: city || 'City',
          state: location.stateName || 'State',
          country: 'Nigeria',
        },
        agent_contact: {
          name: currentUserName,
          phone: currentUserPhone,
          email: user?.email || '',
        },
        property_description: `Newly listed ${category} in ${area}, ${city}, ${location.stateName}. Features ${waterSystem}, ${hoursOfLight} power supply, and ${compound} compound.`,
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

      const createdItem = res?.data;

      const newProperty: Property = {
        id: (createdItem as any)?.id || Date.now().toString(),
        title: `${category} at ${area}`,
        price: rent,
        description:
          (createdItem as any)?.property_description ||
          `Newly listed ${category} in ${area}, ${city}, ${location.stateName}.`,
        location: `${area}, ${city}, ${location.stateName}`,
        agentName: currentUserName,
        agentAvatar: currentUserAvatar,
        agentPhone: currentUserPhone,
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
      toast.success(res?.message || 'New property listing posted successfully!');
      router.back();
    } catch (err: any) {
      console.error('[API Create Property Error]:', err);
      const errorMessage =
        typeof err?.data?.message === 'string'
          ? err.data.message
          : Array.isArray(err?.data?.message)
          ? err.data.message.join(', ')
          : err?.message || 'Failed to post property listing to backend server.';
      toast.error(errorMessage);
    }
  };

  return {
    step,
    setStep,
    isLandlord,
    uploadedImages,
    category,
    setCategory,
    city,
    setCity,
    area,
    setArea,
    street,
    setStreet,
    nearestBusStop,
    setNearestBusStop,
    houseNumber,
    setHouseNumber,
    hasModernFacilities,
    setHasModernFacilities,
    isStoreyBuilding,
    setIsStoreyBuilding,
    compound,
    setCompound,
    waterSystem,
    setWaterSystem,
    hoursOfLight,
    setHoursOfLight,
    rent,
    setRent,
    agentFee,
    setAgentFee,
    cautionFee,
    setCautionFee,
    agreementFee,
    setAgreementFee,
    serviceCharge,
    setServiceCharge,
    inspectionFee,
    setInspectionFee,
    isUploadingImage,
    isPostingApi,
    location,
    handleAddImage,
    handleNextStep,
    handlePostListing,
    router,
  };
}
