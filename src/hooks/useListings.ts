import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { useGetMyPropertiesQuery } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { useRouter } from 'expo-router';
import { useSelector } from 'react-redux';

export function useListings() {
  const router = useRouter();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const reduxProperties = useSelector(selectAllProperties);

  const {
    data: apiProperties,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetMyPropertiesQuery();

  const currentUserName = user?.name || (accountType === 'Landlord' ? 'Property Owner' : 'Verified Agent');
  const currentUserAvatar = user?.avatar || '';
  const userId = user?.id;

  // Prioritize own properties from /properties/me API. In offline mode, filter redux by owner_id
  const rawListings = apiProperties !== undefined
    ? apiProperties
    : (userId ? reduxProperties.filter((p) => p.owner_id === userId) : []);

  const displayProperties: Property[] = rawListings.map((prop) => {
    const cachedMatch = reduxProperties.find((p) => p.id === prop.id);
    const resolvedInspectionFee =
      typeof prop.inspection_fee === 'number' && prop.inspection_fee > 0
        ? prop.inspection_fee
        : typeof cachedMatch?.inspection_fee === 'number' && cachedMatch.inspection_fee > 0
          ? cachedMatch.inspection_fee
          : typeof prop.inspection_fee === 'number'
            ? prop.inspection_fee
            : 0;

    return {
      ...prop,
      inspection_fee: resolvedInspectionFee,
      agentName: (prop.agentName && prop.agentName !== 'Verified Agent') ? prop.agentName : currentUserName,
      agentAvatar: prop.agentAvatar || currentUserAvatar,
    };
  });

  const handlePropertyPress = (property: Property) => {
    router.push({
      pathname: '/(app)/property/details',
      params: { id: property.id },
    });
  };

  const handleCreatePress = () => {
    router.push('/(app)/property/create-listing');
  };

  return {
    properties: displayProperties,
    isLoading,
    isFetching,
    isError,
    refetch,
    handlePropertyPress,
    handleCreatePress,
    router,
  };
}
