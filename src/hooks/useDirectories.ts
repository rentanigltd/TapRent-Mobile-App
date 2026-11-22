import { useState, useCallback, useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectUser } from '@/features/auth/authSelectors';
import { useSearchLandlordsQuery } from '@/services/landlordApi';
import { useSearchAgentsQuery } from '@/services/agentApi';
import {
  useGetServiceProviderProfileQuery,
  useSearchServiceProvidersQuery,
} from '@/services/serviceProviderApi';
import { PublicLandlordProfile, PublicAgentProfile } from '@/types/directory';
import {
  getSavedDirectoryIds,
  toggleSaveDirectoryId,
  autoAddDirectoryId,
} from '@/utils/directoryStorage';
import { useToast } from '@omnitoast/native';

export type DirectoryTab = 'agents' | 'landlords' | 'service_providers';

export interface PublicServiceProviderProfile {
  id: string;
  user_id?: string;
  full_name: string;
  trade: string;
  rating: number | null;
  total_reviews?: number;
  completed_jobs_count: number;
  avatar_url?: string;
  location: string;
  is_verified: boolean;
  phone_number?: string;
  bio?: string;
}

const DEFAULT_SERVICE_PROVIDERS: PublicServiceProviderProfile[] = [];

export function useDirectories() {
  const { toast } = useToast();
  const currentUser = useSelector(selectUser);
  const currentUserId = currentUser?.id;

  const [activeTab, setActiveTab] = useState<DirectoryTab>('agents');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Saved / Added Directory IDs (Persisted across restarts per account)
  const [savedDirectoryIds, setSavedDirectoryIds] = useState<string[]>([]);

  useEffect(() => {
    let isCancelled = false;

    (async () => {
      if (!currentUserId) {
        if (!isCancelled) {
          setSavedDirectoryIds([]);
        }
        return;
      }

      const persisted = await getSavedDirectoryIds(currentUserId);
      if (!isCancelled) {
        setSavedDirectoryIds(persisted);
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [currentUserId]);

  // Landlords Query
  const {
    data: landlordRes,
    isLoading: isLandlordsLoading,
    isFetching: isLandlordsFetching,
    refetch: refetchLandlords,
  } = useSearchLandlordsQuery(
    { query: debouncedQuery || undefined },
    { refetchOnMountOrArgChange: true }
  );

  // Agents Query
  const {
    data: agentRes,
    isLoading: isAgentsLoading,
    isFetching: isAgentsFetching,
    refetch: refetchAgents,
  } = useSearchAgentsQuery(
    {
      query: debouncedQuery || undefined,
      state: selectedState || undefined,
      specialty: selectedSpecialty || undefined,
    },
    { refetchOnMountOrArgChange: true }
  );

  // Service Providers Query
  const {
    data: spRes,
    isLoading: isSpLoading,
    isFetching: isSpFetching,
    refetch: refetchSp,
  } = useSearchServiceProvidersQuery(
    {
      query: debouncedQuery || undefined,
      state: selectedState || undefined,
    },
    { refetchOnMountOrArgChange: true }
  );

  const { data: currentSpProfileRes } = useGetServiceProviderProfileQuery(undefined, {
    skip: !currentUserId,
  });

  // Extract Landlord List
  const landlordsList = useMemo<PublicLandlordProfile[]>(() => {
    if (!landlordRes?.data) return [];
    if (Array.isArray(landlordRes.data)) return landlordRes.data;
    if (Array.isArray(landlordRes.data.landlords)) return landlordRes.data.landlords;
    return [];
  }, [landlordRes]);

  // Extract Agent List
  const agentsList = useMemo<PublicAgentProfile[]>(() => {
    if (!agentRes?.data) return [];
    if (Array.isArray(agentRes.data)) return agentRes.data;
    if (Array.isArray(agentRes.data.agents)) return agentRes.data.agents;
    return [];
  }, [agentRes]);

  // Filtered Service Providers List
  const serviceProvidersList = useMemo<PublicServiceProviderProfile[]>(() => {
    const list: PublicServiceProviderProfile[] = [];
    const seenIds = new Set<string>();
    const seenUserIds = new Set<string>();

    const resolveVerifiedRating = (
      rawRatingVal: unknown,
      rawTotalReviewsVal: unknown
    ): number | null => {
      const numericRating =
        typeof rawRatingVal === 'number'
          ? rawRatingVal
          : typeof rawRatingVal === 'string' && rawRatingVal.trim() !== ''
            ? Number(rawRatingVal)
            : NaN;
      const numericReviews =
        typeof rawTotalReviewsVal === 'number'
          ? rawTotalReviewsVal
          : typeof rawTotalReviewsVal === 'string' && rawTotalReviewsVal.trim() !== ''
            ? Number(rawTotalReviewsVal)
            : undefined;

      if (!Number.isFinite(numericRating) || numericRating <= 0) return null;
      if (numericReviews !== undefined && Number.isFinite(numericReviews) && numericReviews <= 0) {
        return null;
      }
      return numericRating;
    };

    // 1. Backend service providers if returned
    const rawSpData = spRes?.data;
    const apiSpList = Array.isArray(rawSpData)
      ? rawSpData
      : Array.isArray(rawSpData?.service_providers)
      ? rawSpData.service_providers
      : Array.isArray(rawSpData?.providers)
      ? rawSpData.providers
      : [];

    for (const item of apiSpList) {
      const profileId = String(item.id || '').trim();
      const userId = String(item.user_id || '').trim();
      const canonicalId = profileId || userId;
      if (!canonicalId) continue;

      if (seenIds.has(canonicalId) || (userId && seenUserIds.has(userId))) {
        continue;
      }

      seenIds.add(canonicalId);
      if (profileId) seenIds.add(profileId);
      if (userId) {
        seenUserIds.add(userId);
        seenIds.add(userId);
      }

      const totalReviews =
        typeof item.total_reviews === 'number'
          ? item.total_reviews
          : typeof item.reviews_count === 'number'
            ? item.reviews_count
            : undefined;

      list.push({
        id: canonicalId,
        user_id: userId || undefined,
        full_name: item.full_name || item.name || item.business_name || 'Artisan',
        trade: item.category || item.trade || 'General Maintenance',
        rating: resolveVerifiedRating(item.average_rating ?? item.rating, totalReviews),
        total_reviews: totalReviews,
        completed_jobs_count: Number(item.completed_jobs_count) || 0,
        avatar_url: item.avatar_url || item.avatar,
        location: item.location || (item.state ? `${item.lga ? item.lga + ', ' : ''}${item.state}` : 'Nigeria'),
        is_verified: Boolean(item.is_verified || item.cac_number || item.approval_status === 'approved'),
        phone_number: item.phone_number,
        bio: item.bio || item.business_name,
      });
    }

    // 2. Automatically include current user ONLY if not already present by user_id OR profile id
    const spProfile = currentSpProfileRes?.data;
    const isCurrentUserSp =
      spProfile?.business_name ||
      spProfile?.category ||
      (currentUser as any)?.role === 'service_provider' ||
      currentUser?.accountType === 'Service Provider';

    if (currentUser && isCurrentUserSp) {
      const myUserId = String(spProfile?.user_id || currentUser.id || '').trim();
      const myProfileId = String(spProfile?.id || '').trim();
      const alreadyListed =
        (myUserId && (seenUserIds.has(myUserId) || seenIds.has(myUserId))) ||
        (myProfileId && seenIds.has(myProfileId));

      if (myUserId && !alreadyListed) {
        seenUserIds.add(myUserId);
        seenIds.add(myUserId);
        if (myProfileId) seenIds.add(myProfileId);

        const myTotalReviews =
          typeof (spProfile as any)?.total_reviews === 'number'
            ? (spProfile as any).total_reviews
            : typeof (spProfile as any)?.reviews_count === 'number'
              ? (spProfile as any).reviews_count
              : undefined;

        list.unshift({
          id: myProfileId || myUserId,
          user_id: myUserId,
          full_name: currentUser.name || spProfile?.business_name || 'My Artisan Profile',
          trade: spProfile?.category || 'Service Provider',
          rating: resolveVerifiedRating((spProfile as any)?.average_rating ?? spProfile?.rating, myTotalReviews),
          total_reviews: myTotalReviews,
          completed_jobs_count: spProfile?.completed_jobs_count || 0,
          avatar_url: currentUser.avatar || (currentUser as any)?.avatar_url,
          location: currentUser.state ? `${currentUser.lga ? currentUser.lga + ', ' : ''}${currentUser.state}` : 'Nigeria',
          is_verified: Boolean(
            (currentUser as any)?.is_verified ||
            (currentUser as any)?.is_email_verified ||
            spProfile?.approval_status === 'approved' ||
            (spProfile as any)?.cac_number
          ),
          phone_number: currentUser.phone || (currentUser as any)?.phone_number,
          bio: spProfile?.business_name ? `${spProfile.business_name} - Verified on TapRent` : undefined,
        });
      }
    }

    if (!debouncedQuery) return list;
    const q = debouncedQuery.toLowerCase();
    return list.filter(
      (sp) =>
        sp.full_name.toLowerCase().includes(q) ||
        sp.trade.toLowerCase().includes(q) ||
        sp.location.toLowerCase().includes(q)
    );
  }, [spRes, currentSpProfileRes, currentUser, debouncedQuery]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (activeTab === 'landlords') {
      await refetchLandlords();
    } else if (activeTab === 'agents') {
      await refetchAgents();
    } else if (activeTab === 'service_providers') {
      await refetchSp();
    }
    setRefreshing(false);
  }, [activeTab, refetchLandlords, refetchAgents, refetchSp]);

  const handleSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
    setDebouncedQuery(text.trim());
  }, []);

  const toggleSaveToDirectory = useCallback(
    async (id: string, name: string) => {
      if (!currentUserId) {
        toast.info('Sign in to save providers to your directory.');
        return;
      }
      const { ids, saved } = await toggleSaveDirectoryId(currentUserId, id);
      setSavedDirectoryIds(ids);
      if (saved) {
        toast.success(`Saved ${name} to your directory for quick future access!`);
      } else {
        toast.info(`Removed ${name} from your saved directory.`);
      }
    },
    [currentUserId, toast]
  );

  const isItemSaved = useCallback(
    (id: string) => savedDirectoryIds.includes(id),
    [savedDirectoryIds]
  );

  const autoAddToDirectoryOnEngagement = useCallback(
    async (id: string, name: string) => {
      if (!currentUserId) return;
      const updated = await autoAddDirectoryId(currentUserId, id);
      setSavedDirectoryIds(updated);
    },
    [currentUserId]
  );

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery: handleSearchChange,
    selectedState,
    setSelectedState,
    selectedSpecialty,
    setSelectedSpecialty,
    landlordsList,
    agentsList,
    serviceProvidersList,
    isLoading:
      activeTab === 'landlords'
        ? isLandlordsLoading || isLandlordsFetching
        : activeTab === 'agents'
        ? isAgentsLoading || isAgentsFetching
        : isSpLoading || isSpFetching,
    refreshing,
    handleRefresh,
    toggleSaveToDirectory,
    isItemSaved,
    autoAddToDirectoryOnEngagement,
  };
}
