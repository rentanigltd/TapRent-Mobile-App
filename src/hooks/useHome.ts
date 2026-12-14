import { CategoryOption, FilterState } from '@/components/home/FilterModal';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { setProperties, toggleFavorite } from '@/features/properties/propertiesSlice';
import { useGetNotificationsQuery } from '@/services/notificationApi';
import {
  mergePaginatedProperties,
  useAddFavoriteMutation,
  useGetFavoritesQuery,
  useGetPropertiesPaginatedQuery,
  useGetSponsoredPropertiesQuery,
  useRemoveFavoriteMutation,
} from '@/services/propertiesApi';
import { useGetUserProfileQuery } from '@/services/userApi';
import { GetPropertiesParams, Property } from '@/types/property';
import {
  isLandlordOrAgentRole,
  isServiceProviderRole,
  isSupportedMobileRole,
} from '@/utils/roles';
import { parsePropertySearchQuery } from '@/utils/searchParser';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const parseNumericPrice = (priceVal: unknown): number => {
  if (typeof priceVal === 'number' && !Number.isNaN(priceVal)) return priceVal;
  if (typeof priceVal === 'string') {
    const numeric = priceVal.replace(/[^0-9]/g, '');
    return parseInt(numeric, 10) || 0;
  }
  return 0;
};

/**
 * Authoritative check to determine if a property is a sale listing.
 * Evaluates backend status enums ('for_sale', 'sold'), listing types, and explicit textual indicators.
 */
export function isPropertyForSale(property: Property | null | undefined): boolean {
  if (!property) return false;

  const rawStatus = (property.status || '').toLowerCase().trim();
  const normalizedStatus = rawStatus.replace(/[\s_-]+/g, '');

  if (normalizedStatus === 'forsale' || normalizedStatus === 'sold') {
    return true;
  }

  const rawListingType = (property.listing_type || '').toLowerCase().trim();
  const normalizedListingType = rawListingType.replace(/[\s_-]+/g, '');

  if (normalizedListingType === 'forsale' || normalizedListingType === 'sale') {
    return true;
  }

  // Word-boundary checks on title & description to prevent false positives (e.g. 'wholesale')
  const title = (property.title || '').toLowerCase();
  const description = (property.description || '').toLowerCase();
  const saleRegex = /\bfor\s*sale\b/;

  if (saleRegex.test(title) || saleRegex.test(description)) {
    return true;
  }

  return false;
}

export const DEFAULT_FILTERS: FilterState = {
  price: 'all',
  type: 'all',
  category: 'all',
  bedrooms: 'all',
  bathrooms: 'all',
  state: '',
  city: '',
  lga: '',
  amenities: [],
};

export function filterPropertiesList(
  properties: Property[],
  targetFilters: FilterState,
  targetSearchQuery: string,
  excludedSponsoredIds?: Set<string>,
): Property[] {
  return (properties || []).filter((property) => {
    if (!property) return false;

    // Search query filter (tokenized & normalized across title, location, address, landmark, specs, and description)
    if (targetSearchQuery.trim()) {
      const parsed = parsePropertySearchQuery(targetSearchQuery);
      const propBeds = Number(property.bedrooms ?? (property.details as any)?.bedrooms ?? 0);
      if (parsed.bedrooms && propBeds > 0 && propBeds !== parsed.bedrooms) {
        return false;
      }

      const haystack = [
        property.title || '',
        property.location || '',
        (property as any).landmark || '',
        (property as any).estate_name || '',
        ((property as any).address?.city || '') as string,
        ((property as any).address?.area || '') as string,
        ((property as any).address?.state || '') as string,
        ((property as any).address?.lga || '') as string,
        ((property as any).address?.street || '') as string,
        property.listing_type || '',
        property.subtype || '',
        propBeds > 0 ? `${propBeds} bedroom ${propBeds} bedrooms ${propBeds}br` : '',
        property.description || '',
      ]
        .join(' ')
        .toLowerCase()
        .replace(/[-_]/g, ' ');

      const meaningfulTokens = parsed.tokens.filter(
        (t) => !['bedroom', 'bedrooms', 'bed', 'beds', 'br'].includes(t)
      );
      if (meaningfulTokens.length > 0) {
        const allMatch = meaningfulTokens.every((token) => {
          if (/^\d+$/.test(token) && parsed.bedrooms && Number(token) === parsed.bedrooms) {
            return propBeds === parsed.bedrooms || haystack.includes(token);
          }
          return haystack.includes(token);
        });
        if (!allMatch) return false;
      } else if (parsed.bedrooms && propBeds !== parsed.bedrooms) {
        return false;
      }
    }

    // Listing Type filter (For Rent vs For Sale)
    if (targetFilters.type !== 'all') {
      const isForSaleRequested = targetFilters.type === 'For Sale';
      const isSale = isPropertyForSale(property);

      if (isForSaleRequested && !isSale) return false;
      if (!isForSaleRequested && isSale) return false;
    }

    // Property Category filter (House, Land, Apartment, Duplex, etc.)
    if (targetFilters.category !== 'all') {
      const targetCategory = targetFilters.category.toLowerCase();
      const titleLower = (property.title || '').toLowerCase();
      const descLower = (property.description || '').toLowerCase();
      const catLower = (property.listing_type || property.subtype || '').toLowerCase();

      let isCategoryMatch =
        titleLower.includes(targetCategory) ||
        descLower.includes(targetCategory) ||
        catLower.includes(targetCategory);

      if (targetCategory === 'apartment') {
        isCategoryMatch =
          isCategoryMatch ||
          titleLower.includes('flat') ||
          descLower.includes('flat') ||
          titleLower.includes('self-con') ||
          descLower.includes('self-con');
      } else if (targetCategory === 'house') {
        isCategoryMatch =
          isCategoryMatch ||
          titleLower.includes('bungalow') ||
          descLower.includes('bungalow') ||
          titleLower.includes('villa') ||
          descLower.includes('villa');
      } else if (targetCategory === 'others') {
        isCategoryMatch =
          isCategoryMatch ||
          catLower === 'others' ||
          catLower === 'other';
      }

      if (!isCategoryMatch) return false;
    }

    // Price range filter (realistic ranges: Under 200k, Under 500k, Above 500k)
    if (targetFilters.price !== 'all') {
      const price = parseNumericPrice(property.raw_price ?? property.price);
      if (targetFilters.price === 'under200k' && price >= 200000) return false;
      if (targetFilters.price === 'under500k' && price >= 500000) return false;
      if (targetFilters.price === 'above500k' && price <= 500000) return false;
    }

    // Bedrooms filter
    if (targetFilters.bedrooms !== 'all') {
      const beds = property.bedrooms ?? 1;
      if (targetFilters.bedrooms === '1' && beds !== 1) return false;
      if (targetFilters.bedrooms === '2' && beds !== 2) return false;
      if (targetFilters.bedrooms === '3+' && beds < 3) return false;
      if (targetFilters.bedrooms === '4+' && beds < 4) return false;
    }

    // Bathrooms filter
    if (targetFilters.bathrooms !== 'all') {
      const baths = property.bathrooms ?? 1;
      if (targetFilters.bathrooms === '1' && baths !== 1) return false;
      if (targetFilters.bathrooms === '2' && baths !== 2) return false;
      if (targetFilters.bathrooms === '3+' && baths < 3) return false;
    }

    // Location / State filter
    if (targetFilters.state && targetFilters.state !== 'all') {
      const stateTarget = targetFilters.state.toLowerCase();
      const propLocation = (property.location || '').toLowerCase();
      const addrState = (((property as any).address?.state || '') as string).toLowerCase();
      const addrCity = (((property as any).address?.city || '') as string).toLowerCase();
      if (
        !propLocation.includes(stateTarget) &&
        !addrState.includes(stateTarget) &&
        !addrCity.includes(stateTarget)
      ) {
        return false;
      }
    }

    // Location / City filter
    if (targetFilters.city && targetFilters.city.trim() && targetFilters.city !== 'all') {
      const cityTarget = targetFilters.city.toLowerCase().trim();
      const propLocation = (property.location || '').toLowerCase();
      const addrCity = (((property as any).address?.city || '') as string).toLowerCase();
      const addrArea = (((property as any).address?.area || '') as string).toLowerCase();
      const addrLga = (((property as any).address?.lga || '') as string).toLowerCase();
      if (
        !propLocation.includes(cityTarget) &&
        !addrCity.includes(cityTarget) &&
        !addrArea.includes(cityTarget) &&
        !addrLga.includes(cityTarget)
      ) {
        return false;
      }
    }

    // Amenities filter
    if (targetFilters.amenities && targetFilters.amenities.length > 0) {
      const descLower = (property.description || '').toLowerCase();
      const titleLower = (property.title || '').toLowerCase();
      const amenitiesList = Array.isArray(property.amenities)
        ? property.amenities.map((a: string) => a.toLowerCase())
        : [];
      const allText = `${titleLower} ${descLower} ${amenitiesList.join(' ')}`;
      const matchesAll = targetFilters.amenities.every((amenity) => {
        const aLower = amenity.toLowerCase();
        if (aLower.includes('furnish')) {
          return allText.includes('furnish') || (property as any).is_furnished || (property as any).details?.is_furnished;
        }
        if (aLower.includes('fence')) {
          return allText.includes('fence') || (property as any).is_fenced || (property as any).details?.is_fenced;
        }
        if (aLower.includes('parking')) {
          return (
            allText.includes('parking') ||
            (property as any).has_parking ||
            (property as any).details?.has_parking ||
            (property as any).details?.parking_spaces > 0
          );
        }
        if (aLower.includes('pool')) return allText.includes('pool');
        if (aLower.includes('gym')) return allText.includes('gym');
        if (aLower.includes('security')) return allText.includes('security') || allText.includes('fenced');
        if (aLower.includes('generator')) return allText.includes('light') || allText.includes('generator') || allText.includes('power');
        if (aLower.includes('water') || aLower.includes('borehole')) return allText.includes('water') || allText.includes('borehole');
        if (aLower.includes('kitchen')) return allText.includes('kitchen');
        return allText.includes(aLower);
      });
      if (!matchesAll) return false;
    }

    // Exclude properties already shown in top sponsored section to prevent repetition
    if (excludedSponsoredIds && excludedSponsoredIds.size > 0) {
      if (excludedSponsoredIds.has(String(property.id))) return false;
    }

    return true;
  });
}

export function useHome() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const dispatch = useDispatch();

  const { agent_id: queryAgentId, agent_name: queryAgentName } = useLocalSearchParams<{
    agent_id?: string;
    agent_name?: string;
  }>();

  const [dismissedAgentId, setDismissedAgentId] = useState<string | null>(null);

  const selectedAgentFilter = useMemo(
    () =>
      queryAgentId && queryAgentId !== dismissedAgentId
        ? { id: queryAgentId, name: queryAgentName || 'Agent' }
        : null,
    [queryAgentId, dismissedAgentId, queryAgentName]
  );

  const handleClearAgentFilter = () => {
    if (queryAgentId) {
      setDismissedAgentId(queryAgentId);
    }
  };

  const { data: notificationRes } = useGetNotificationsQuery();
  const hasUnreadNotifications = useMemo(() => {
    const rawList = Array.isArray(notificationRes)
      ? notificationRes
      : Array.isArray(notificationRes?.data)
        ? notificationRes.data
        : Array.isArray((notificationRes?.data as any)?.notifications)
          ? (notificationRes?.data as any).notifications
          : [];
    return rawList.some((item: any) => item && item.is_read === false);
  }, [notificationRes]);

  const HOME_PAGE_LIMIT = 20;
  const [page, setPage] = useState(1);
  const [accumulatedProperties, setAccumulatedProperties] = useState<Property[]>([]);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [matchAlertModalVisible, setMatchAlertModalVisible] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset pagination to page 1 whenever search, agent filter, or server-side filters change
  const filterResetKey = useMemo(
    () =>
      JSON.stringify({
        agentId: selectedAgentFilter?.id || '',
        search: debouncedSearchQuery,
        category: filters.category,
        state: filters.state,
        city: filters.city,
        lga: filters.lga,
        type: filters.type,
        price: filters.price,
        bedrooms: filters.bedrooms,
        bathrooms: filters.bathrooms,
        amenities: filters.amenities,
      }),
    [selectedAgentFilter?.id, debouncedSearchQuery, filters]
  );

  useEffect(() => {
    setPage(1);
    setAccumulatedProperties([]);
  }, [filterResetKey]);

  const propertyQueryParams = useMemo<GetPropertiesParams>(() => {
    const params: GetPropertiesParams = {
      page,
      limit: HOME_PAGE_LIMIT,
    };
    if (selectedAgentFilter?.id) {
      params.owner_id = selectedAgentFilter.id;
    }
    if (debouncedSearchQuery) {
      const parsed = parsePropertySearchQuery(debouncedSearchQuery);
      if (parsed.bedrooms) {
        params.bedrooms = parsed.bedrooms;
      }
      if (parsed.listing_type && !params.listing_type) {
        params.listing_type = parsed.listing_type;
      }
      if (parsed.remainingSearch) {
        params.search = parsed.remainingSearch;
      } else if (!parsed.bedrooms && !parsed.listing_type) {
        params.search = debouncedSearchQuery;
      }
    }
    if (filters.category && filters.category.toLowerCase() === 'others') {
      params.listing_type = 'others';
    }
    if (filters.state && filters.state !== 'all') {
      params.state = filters.state;
    }
    if (filters.city && filters.city.trim() && filters.city !== 'all') {
      params.city = filters.city.trim();
    }
    if (filters.lga && filters.lga.trim() && filters.lga !== 'all') {
      params.lga = filters.lga.trim();
    }
    // B-02: Rotate homepage properties randomly across DB on default discovery feed
    if (!selectedAgentFilter?.id && !debouncedSearchQuery) {
      params.sort_by = 'random';
    }
    return params;
  }, [
    page,
    selectedAgentFilter,
    debouncedSearchQuery,
    filters.category,
    filters.state,
    filters.city,
    filters.lga,
  ]);

  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const {
    data: userProfileRes,
    refetch: refetchProfile,
  } = useGetUserProfileQuery();

  const profileData = userProfileRes?.data;
  const activeRole = profileData?.active_role || user?.activeRole || accountType;
  const isServiceProvider =
    isServiceProviderRole(activeRole) || isServiceProviderRole(accountType);
  const isLandlordOrAgent =
    isLandlordOrAgentRole(activeRole) || isLandlordOrAgentRole(accountType);
  const isUnsupportedRole =
    !isSupportedMobileRole(activeRole) || !isSupportedMobileRole(accountType);

  const {
    data: paginatedPropertiesData,
    isLoading: isInitialPropertiesLoading,
    isFetching: isFetchingPropertiesRaw,
    isError: isPropertiesError,
    refetch: refetchProperties,
  } = useGetPropertiesPaginatedQuery(propertyQueryParams, { skip: isServiceProvider });

  const liveProperties = paginatedPropertiesData?.properties;
  const paginationMeta = paginatedPropertiesData?.pagination;
  const hasMoreProperties = Boolean(paginationMeta?.has_next);
  const isLoadingMore = page > 1 && isFetchingPropertiesRaw;
  const isPaginationError = page > 1 && isPropertiesError && !isFetchingPropertiesRaw;
  const isInitialLoadError =
    page === 1 && isPropertiesError && !isFetchingPropertiesRaw && accumulatedProperties.length === 0;
  const isFetchingProperties =
    isInitialPropertiesLoading || (page === 1 && isFetchingPropertiesRaw && accumulatedProperties.length === 0);

  // Accumulate deduplicated pages as paginated results arrive
  useEffect(() => {
    if (!paginatedPropertiesData) return;
    const incoming = paginatedPropertiesData.properties || [];
    const currentPage = paginatedPropertiesData.pagination?.current_page ?? page;
    if (currentPage <= 1) {
      setAccumulatedProperties(mergePaginatedProperties([], incoming));
    } else {
      setAccumulatedProperties((prev) => mergePaginatedProperties(prev, incoming));
    }
  }, [paginatedPropertiesData, page]);

  const handleLoadMore = useCallback(() => {
    if (isServiceProvider || isFetchingPropertiesRaw || !hasMoreProperties || isPaginationError) {
      return;
    }
    setPage((prev) => prev + 1);
  }, [isServiceProvider, isFetchingPropertiesRaw, hasMoreProperties, isPaginationError]);

  const handleRetryLoadMore = useCallback(() => {
    if (isFetchingPropertiesRaw) return;
    refetchProperties();
  }, [isFetchingPropertiesRaw, refetchProperties]);

  const {
    data: sponsoredProperties = [],
    isLoading: isFetchingSponsored,
    refetch: refetchSponsored,
  } = useGetSponsoredPropertiesQuery(undefined, { skip: isServiceProvider });

  const {
    data: favoritesRes,
    refetch: refetchFavorites,
  } = useGetFavoritesQuery(undefined, { skip: !user || isServiceProvider });

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (isServiceProvider) {
        await refetchProfile();
      } else {
        if (page !== 1) {
          setPage(1);
          setAccumulatedProperties([]);
        }
        if (user) {
          await Promise.all([refetchProperties(), refetchProfile(), refetchSponsored(), refetchFavorites()]);
        } else {
          await Promise.all([refetchProperties(), refetchProfile(), refetchSponsored()]);
        }
      }
    } catch {
      // Ignore refresh error
    } finally {
      setIsRefreshing(false);
    }
  };

  const allProperties = useSelector(selectAllProperties);

  const hasActiveServerFilter = Boolean(
    debouncedSearchQuery ||
    selectedAgentFilter ||
    (filters.state && filters.state !== 'all') ||
    (filters.city && filters.city.trim() && filters.city !== 'all') ||
    (filters.lga && filters.lga.trim() && filters.lga !== 'all')
  );

  useEffect(() => {
    if (!hasActiveServerFilter && accumulatedProperties.length > 0) {
      const serverFavIds = new Set(
        Array.isArray(favoritesRes?.data?.properties)
          ? favoritesRes.data.properties.map((p) => p.id)
          : []
      );
      const merged = accumulatedProperties.map((p) => ({
        ...p,
        isFavorite: Boolean(p.isFavorite || serverFavIds.has(p.id)),
      }));
      dispatch(setProperties(merged));
    }
  }, [accumulatedProperties, favoritesRes, dispatch, hasActiveServerFilter]);

  const [addFavorite] = useAddFavoriteMutation();
  const [removeFavorite] = useRemoveFavoriteMutation();

  const rawName = user?.name || profileData?.full_name || '';
  const userName = rawName.trim().split(' ')[0] || 'User';
  const userEmail = user?.email || profileData?.email || '';
  const userAvatar = user?.avatar || profileData?.kyc?.avatar_url;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const serverFavIds = useMemo(() => {
    return new Set(
      Array.isArray(favoritesRes?.data?.properties)
        ? favoritesRes.data.properties.map((p) => p.id)
        : []
    );
  }, [favoritesRes]);

  // Source property listing data: Read from accumulated paginated results, syncing favorite state from Redux/server
  const sourceProperties = useMemo(() => {
    const reduxFavMap = new Map(
      (allProperties || []).filter(Boolean).map((p) => [p.id, Boolean(p.isFavorite)])
    );
    const activeList =
      accumulatedProperties.length > 0
        ? accumulatedProperties
        : !hasActiveServerFilter && allProperties.length > 0
          ? allProperties
          : liveProperties || [];

    return activeList.filter(Boolean).map((p) => ({
      ...p,
      isFavorite: Boolean(reduxFavMap.get(p.id) ?? p.isFavorite ?? serverFavIds.has(p.id)),
    }));
  }, [accumulatedProperties, hasActiveServerFilter, allProperties, liveProperties, serverFavIds]);

  const displayedSponsoredProperties = useMemo(() => {
    if (!sponsoredProperties || sponsoredProperties.length === 0) return [];
    const favMap = new Map((allProperties || []).filter(Boolean).map((p) => [p.id, p.isFavorite]));
    const hydratedSponsored = (sponsoredProperties || [])
      .filter(Boolean)
      .filter((p) => {
        if (selectedAgentFilter?.id) {
          return String(p.owner_id || '') === String(selectedAgentFilter.id);
        }
        return true;
      })
      .map((p) => ({
        ...p,
        isFavorite: Boolean(favMap.get(p.id) ?? p.isFavorite ?? false),
      }));

    return filterPropertiesList(hydratedSponsored, filters, searchQuery);
  }, [sponsoredProperties, allProperties, selectedAgentFilter, filters, searchQuery]);

  const sponsoredIdSet = useMemo(
    () => new Set(displayedSponsoredProperties.map((sp) => String(sp.id))),
    [displayedSponsoredProperties]
  );

  // Dynamic Filter Engine listening directly to source property listing data
  const filteredProperties = useMemo(
    () => filterPropertiesList(sourceProperties, filters, searchQuery, sponsoredIdSet),
    [sourceProperties, filters, searchQuery, sponsoredIdSet]
  );

  const computeMatchingCount = useCallback(
    (draftFilters: FilterState) =>
      filterPropertiesList(sourceProperties, draftFilters, searchQuery, sponsoredIdSet).length,
    [sourceProperties, searchQuery, sponsoredIdSet]
  );

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setDebouncedSearchQuery('');
  };

  const isSearching = isFetchingPropertiesRaw && Boolean(debouncedSearchQuery);

  const handleFilterPress = () => {
    setFilterModalVisible(true);
  };

  const handleOpenTypeFilter = () => {
    // Cycle Type: all -> For Rent -> For Sale -> all
    setFilters((prev) => {
      let nextType: FilterState['type'] = 'all';
      if (prev.type === 'all') nextType = 'For Rent';
      else if (prev.type === 'For Rent') nextType = 'For Sale';
      else nextType = 'all';
      return { ...prev, type: nextType };
    });
  };

  const handleOpenCategoryFilter = () => {
    setFilterModalVisible(true);
  };

  const handleSelectCategory = (category: CategoryOption) => {
    setFilters((prev) => ({ ...prev, category }));
  };

  const handleOpenMatchAlert = () => {
    setMatchAlertModalVisible(true);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    toast.info('All filters reset');
  };

  const handleApplyFilters = (newFilters: FilterState) => {
    setFilters(newFilters);
    toast.success('Filters applied');
  };

  const handleCreateListingPress = () => {
    router.push('/(app)/property/create-listing' as any);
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
    const item = sourceProperties.find((p) => p.id === propertyId);
    if (!item) return;

    const wasFavorite = Boolean(item.isFavorite);
    dispatch(toggleFavorite(propertyId));

    try {
      if (!wasFavorite) {
        toast.success('Saved to favorites');
        await addFavorite(propertyId).unwrap();
      } else {
        toast.info('Removed from favorites');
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
    userEmail,
    userAvatar,
    accountType,
    isServiceProvider,
    isUnsupportedRole,
    greeting: getGreeting(),
    isFetchingProperties,
    isLoadingMore,
    hasMoreProperties,
    isPaginationError,
    isInitialLoadError,
    handleLoadMore,
    handleRetryLoadMore,
    isRefreshing,
    handleRefresh,
    filteredProperties,
    computeMatchingCount,
    filters,
    filterModalVisible,
    setFilterModalVisible,
    matchAlertModalVisible,
    isLandlordOrAgent,
    handleCreateListingPress,
    setMatchAlertModalVisible,
    searchQuery,
    isSearching,
    handleSearchChange,
    handleClearSearch,
    handleFilterPress,
    handleOpenTypeFilter,
    handleOpenCategoryFilter,
    handleSelectCategory,
    handleOpenMatchAlert,
    handleResetFilters,
    handleApplyFilters,
    handleNotificationPress,
    hasUnreadNotifications,
    handlePropertyPress,
    handleToggleFavorite,
    sponsoredProperties: displayedSponsoredProperties,
    isFetchingSponsored,
    selectedAgentFilter,
    handleClearAgentFilter,
  };
}
