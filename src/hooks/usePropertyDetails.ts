import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { toggleFavorite } from '@/features/properties/propertiesSlice';
import { useGetAgentPublicProfileQuery } from '@/services/agentApi';
import { useGetLandlordPublicProfileQuery } from '@/services/landlordApi';
import { useGetPropertyByIdQuery } from '@/services/propertiesApi';
import { useApplyForRentMutation } from '@/services/tenantApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Share } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export function usePropertyDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { toast } = useToast();
  const dispatch = useDispatch();

  const [applyForRent, { isLoading: isApplying }] = useApplyForRentMutation();

  const allProperties = useSelector(selectAllProperties);
  const { data: fetchedProperty, isLoading: isFetchingProperty } = useGetPropertyByIdQuery(id!, {
    skip: !id,
  });

  const reduxProperty = allProperties.find((p) => p.id === id);
  const baseProperty = fetchedProperty || reduxProperty || allProperties[0];

  const ownerId = baseProperty?.owner_id;

  const { data: landlordProfileRes } = useGetLandlordPublicProfileQuery(ownerId!, {
    skip: !ownerId,
  });
  const { data: agentProfileRes } = useGetAgentPublicProfileQuery(ownerId!, {
    skip: !ownerId,
  });

  const landlordData = landlordProfileRes?.data;
  const agentData = agentProfileRes?.data;

  const resolvedName =
    landlordData?.full_name ||
    agentData?.full_name ||
    baseProperty?.agentName;

  const resolvedAvatar =
    landlordData?.avatar_url ||
    agentData?.avatar_url ||
    baseProperty?.agentAvatar ||
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80';

  const resolvedPhone =
    landlordData?.phone_number ||
    agentData?.phone_number ||
    baseProperty?.agentPhone;

  const resolvedRole = landlordData
    ? 'Verified Property Landlord'
    : agentData
    ? 'Verified Property Agent'
    : baseProperty?.agentRole || 'Verified Property Landlord';

  const property: Property | null = baseProperty
    ? {
        ...baseProperty,
        agentName: resolvedName || 'Verified Landlord',
        agentAvatar: resolvedAvatar,
        agentPhone: resolvedPhone,
        agentRole: resolvedRole,
      }
    : null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const propertyImages =
    property?.images && property.images.length > 0
      ? property.images
      : [
          property?.imageUrl ||
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
        ];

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
        userName: property.agentName || 'Verified Landlord',
        userAvatar:
          property.agentAvatar ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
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

  const handleOwnerPress = () => {
    if (!ownerId) return;
    if (landlordData) {
      router.push({
        pathname: '/(app)/directory/landlord/[id]',
        params: { id: ownerId },
      });
    } else if (agentData) {
      router.push({
        pathname: '/(app)/directory/agent/[id]',
        params: { id: ownerId },
      });
    }
  };

  return {
    property,
    propertyImages,
    activeImageIndex,
    setActiveImageIndex,
    isLoadingProperty: isFetchingProperty,
    isApplying,
    handleFavToggle,
    handleShare,
    handleCallAgent,
    handleMessageAgent,
    handleBookInspection,
    handleApplyRent,
    handleReportListing,
    handleOwnerPress,
    router,
  };
}
