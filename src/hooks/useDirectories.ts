import { useState, useCallback, useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectUser } from '@/features/auth/authSelectors';
import { useSearchLandlordsQuery } from '@/services/landlordApi';
import { useSearchAgentsQuery } from '@/services/agentApi';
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
  full_name: string;
  trade: string;
  rating: number;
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
    if (!debouncedQuery) return DEFAULT_SERVICE_PROVIDERS;
    const q = debouncedQuery.toLowerCase();
    return DEFAULT_SERVICE_PROVIDERS.filter(
      (sp) =>
        sp.full_name.toLowerCase().includes(q) ||
        sp.trade.toLowerCase().includes(q) ||
        sp.location.toLowerCase().includes(q)
    );
  }, [debouncedQuery]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (activeTab === 'landlords') {
      await refetchLandlords();
    } else if (activeTab === 'agents') {
      await refetchAgents();
    }
    setRefreshing(false);
  }, [activeTab, refetchLandlords, refetchAgents]);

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
        : false,
    refreshing,
    handleRefresh,
    toggleSaveToDirectory,
    isItemSaved,
    autoAddToDirectoryOnEngagement,
  };
}
