import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { useGetPropertiesQuery } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { useRouter } from 'expo-router';
import { useSelector } from 'react-redux';

export function useListings() {
  const router = useRouter();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const reduxProperties = useSelector(selectAllProperties);

  const { data: apiProperties, isLoading, refetch } = useGetPropertiesQuery();

  const currentUserName = user?.name || (accountType === 'Landlord' ? 'Property Owner' : 'Verified Agent');
  const currentUserAvatar =
    user?.avatar ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80';

  const rawListings = (apiProperties && apiProperties.length > 0) ? apiProperties : reduxProperties;

  const displayProperties: Property[] = rawListings.map((prop) => ({
    ...prop,
    agentName: (prop.agentName && prop.agentName !== 'Verified Agent') ? prop.agentName : currentUserName,
    agentAvatar: prop.agentAvatar || currentUserAvatar,
  }));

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
    refetch,
    handlePropertyPress,
    handleCreatePress,
    router,
  };
}
