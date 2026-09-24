import { FilterState } from '@/components/home/FilterModal';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { setProperties, toggleFavorite } from '@/features/properties/propertiesSlice';
import { useAddFavoriteMutation, useGetPropertiesQuery, useRemoveFavoriteMutation } from '@/services/propertiesApi';
import { useGetUserProfileQuery } from '@/services/userApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const parseNumericPrice = (priceStr: string): number => {
  const numeric = priceStr.replace(/[^0-9]/g, '');
  return parseInt(numeric, 10) || 0;
};

export const DEFAULT_FILTERS: FilterState = {
  price: 'all',
  type: 'all',
  bedrooms: 'all',
};

export function useHome() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const dispatch = useDispatch();

  const {
    data: liveProperties,
    isLoading: isFetchingProperties,
    refetch: refetchProperties,
  } = useGetPropertiesQuery();

  const {
    data: userProfileRes,
    refetch: refetchProfile,
  } = useGetUserProfileQuery();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refetchProperties(), refetchProfile()]);
    } catch {
      // Ignore refresh error
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (liveProperties && liveProperties.length > 0) {
      dispatch(setProperties(liveProperties));
    }
  }, [liveProperties, dispatch]);

  const allProperties = useSelector(selectAllProperties);

  const [addFavorite] = useAddFavoriteMutation();
  const [removeFavorite] = useRemoveFavoriteMutation();

  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const profileData = userProfileRes?.data;

  const activeRole = profileData?.active_role || user?.activeRole || accountType;
  const lowerRole = (activeRole || '').toLowerCase();
  const isServiceProvider = lowerRole.includes('service') || accountType === 'Service Provider';

  const rawName = profileData?.full_name || user?.name || '';
  const userName = rawName.trim().split(' ')[0] || 'User';
  const userAvatar = profileData?.kyc?.avatar_url || user?.avatar;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [matchAlertModalVisible, setMatchAlertModalVisible] = useState(false);

  // Source property listing data: Listen directly to live API properties if available, falling back to Redux store
  const sourceProperties = (liveProperties && liveProperties.length > 0) ? liveProperties : allProperties;

  // Dynamic Filter Engine listening directly to source property listing data
  const filteredProperties = sourceProperties.filter((property) => {
    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      const matchTitle = (property.title || '').toLowerCase().includes(query);
      const matchLocation = (property.location || '').toLowerCase().includes(query);
      const matchDescription = (property.description || '').toLowerCase().includes(query);
      if (!matchTitle && !matchLocation && !matchDescription) return false;
    }

    // Price range filter
    if (filters.price !== 'all') {
      const price = parseNumericPrice(property.price);
      if (filters.price === 'under50k' && price >= 50000) return false;
      if (filters.price === '50k-200k' && (price < 50000 || price > 200000)) return false;
      if (filters.price === 'above200k' && price <= 200000) return false;
    }

    // Property type filter
    if (filters.type !== 'all') {
      const targetType = filters.type.toLowerCase();
      const titleLower = (property.title || '').toLowerCase();
      const descLower = (property.description || '').toLowerCase();
      
      let isTypeMatch = titleLower.includes(targetType) || descLower.includes(targetType);
      
      // Alias handling (e.g., self-con <-> self_contain)
      if (targetType.includes('self')) {
        isTypeMatch = isTypeMatch || titleLower.includes('self') || descLower.includes('self');
      } else if (targetType.includes('flat') || targetType.includes('apartment')) {
        isTypeMatch = isTypeMatch || titleLower.includes('flat') || descLower.includes('flat') || titleLower.includes('apartment') || descLower.includes('apartment');
      }

      if (!isTypeMatch) return false;
    }

    // Bedrooms filter
    if (filters.bedrooms !== 'all') {
      const beds = property.bedrooms ?? 1;
      if (filters.bedrooms === '1' && beds !== 1) return false;
      if (filters.bedrooms === '2' && beds !== 2) return false;
      if (filters.bedrooms === '3+' && beds < 3) return false;
    }

    return true;
  });

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleFilterPress = () => {
    setFilterModalVisible(true);
  };

  const handleOpenCategoryFilter = (category?: 'price' | 'type' | 'bedrooms' | 'all') => {
    if (category === 'price') {
      setMatchAlertModalVisible(true);
    } else {
      setFilterModalVisible(true);
    }
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    toast.info('All filters reset');
  };

  const handleApplyFilters = (newFilters: FilterState) => {
    setFilters(newFilters);
    toast.success('Filters applied');
  };

  const handleNotificationPress = () => {
    router.push('/(app)/notifications');
  };

  const handlePropertyPress = (property: Property) => {
    router.push({
      pathname: '/(app)/property/details',
      params: { id: property.id },
    });
  };

  const handleToggleFavorite = async (propertyId: string) => {
    const item = allProperties.find((p) => p.id === propertyId);
    if (!item) return;

    const wasFavorite = item.isFavorite;
    dispatch(toggleFavorite(propertyId));

    try {
      if (!wasFavorite) {
        toast.success(`Added ${item.title} to favorites`);
        await addFavorite(propertyId).unwrap();
      } else {
        toast.info(`Removed ${item.title} from favorites`);
        await removeFavorite(propertyId).unwrap();
      }
    } catch {
      // Revert if API fails
      dispatch(toggleFavorite(propertyId));
      modal.error({
        title: "Error",
        message: 'Failed to update favorite',
      });
    }
  };

  return {
    userName,
    userAvatar,
    accountType,
    isServiceProvider,
    greeting: getGreeting(),
    isFetchingProperties,
    isRefreshing,
    handleRefresh,
    filteredProperties,
    filters,
    filterModalVisible,
    setFilterModalVisible,
    matchAlertModalVisible,
    setMatchAlertModalVisible,
    handleSearchChange,
    handleFilterPress,
    handleOpenCategoryFilter,
    handleResetFilters,
    handleApplyFilters,
    handleNotificationPress,
    handlePropertyPress,
    handleToggleFavorite,
  };
}
