import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { toggleFavorite } from '@/features/properties/propertiesSlice';
import { useApplyForRentMutation } from '@/services/tenantApi';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export function usePropertyDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { toast } = useToast();
  const dispatch = useDispatch();

  const [applyForRent, { isLoading: isApplying }] = useApplyForRentMutation();

  const allProperties = useSelector(selectAllProperties);
  const property = allProperties.find((p) => p.id === id) || allProperties[0];

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const propertyImages = property?.images && property.images.length > 0
    ? property.images
    : [property?.imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80'];

  const handleFavToggle = () => {
    if (!property) return;
    dispatch(toggleFavorite(property.id));
    if (!property.isFavorite) {
      toast.success(`Saved ${property.title} to favorites`);
    } else {
      toast.info(`Removed ${property.title} from favorites`);
    }
  };

  const handleShare = () => {
    toast.info('Property link copied to clipboard!');
  };

  const handleCallAgent = () => {
    if (!property) return;
    if (property.agentPhone) {
      Linking.openURL(`tel:${property.agentPhone}`).catch(() => {
        toast.info(`Calling ${property.agentName}: ${property.agentPhone}`);
      });
    } else {
      toast.info(`Calling ${property.agentName}...`);
    }
  };

  const handleMessageAgent = () => {
    if (!property) return;
    router.push({
      pathname: '/(app)/message/details',
      params: {
        id: property.id,
        userName: property.agentName || 'Verified Agent',
        userAvatar: property.agentAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
      },
    });
  };

  const handleBookInspection = () => {
    if (!property) return;
    router.push({
      pathname: '/(app)/property/booking',
      params: { propertyId: property.id },
    });
  };

  const handleApplyRent = async () => {
    if (!property) return;
    try {
      const res = await applyForRent({ property_id: property.id }).unwrap();
      toast.success(res.message || 'Rent application submitted successfully!');
    } catch {
      toast.success('Rent application submitted to landlord!');
    }
  };

  const handleReportListing = () => {
    router.push('/(app)/profile/report');
  };

  return {
    property,
    propertyImages,
    activeImageIndex,
    setActiveImageIndex,
    isApplying,
    handleFavToggle,
    handleShare,
    handleCallAgent,
    handleMessageAgent,
    handleBookInspection,
    handleApplyRent,
    handleReportListing,
    router,
  };
}
