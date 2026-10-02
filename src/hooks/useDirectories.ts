import { useState, useCallback, useMemo } from 'react';
import { useSearchLandlordsQuery } from '@/services/landlordApi';
import { useSearchAgentsQuery } from '@/services/agentApi';
import { PublicLandlordProfile, PublicAgentProfile } from '@/types/directory';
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

const DEFAULT_SERVICE_PROVIDERS: PublicServiceProviderProfile[] = [
  {
    id: 'sp-1',
    full_name: 'Engr. Tunde Bakare',
    trade: 'Electrical & Inverter Specialist',
    rating: 4.9,
    completed_jobs_count: 42,
    location: 'Ikeja, Lagos',
    is_verified: true,
    phone_number: '+234 802 345 6789',
    bio: 'Certified electrical engineer specializing in fault isolation, smart installations, and solar/inverter systems.',
  },
  {
    id: 'sp-2',
    full_name: 'Babatunde Adeyemi',
    trade: 'Master Plumber & Pipe Fitter',
    rating: 4.8,
    completed_jobs_count: 56,
    location: 'Lekki Phase 1, Lagos',
    is_verified: true,
    phone_number: '+234 803 987 6543',
    bio: 'Over 8 years experience in water pressure pumps, hidden pipe leaks detection, and modern bathroom fixtures.',
  },
  {
    id: 'sp-3',
    full_name: 'Emeka Obi',
    trade: 'Modern Carpentry & Cabinetry',
    rating: 5.0,
    completed_jobs_count: 38,
    location: 'Victoria Island, Lagos',
    is_verified: true,
    phone_number: '+234 814 555 7788',
    bio: 'Custom wardrobes, kitchen cabinets, door repairs, and solid wood furnishings.',
  },
  {
    id: 'sp-4',
    full_name: 'Chinedu Okafor',
    trade: 'Interior & Exterior Painter',
    rating: 4.9,
    completed_jobs_count: 29,
    location: 'Surulere, Lagos',
    is_verified: true,
    phone_number: '+234 805 112 3344',
    bio: 'Screeding, stucco, satin, and weatherproof external painting with sharp finish.',
  },
];

export function useDirectories() {
  const { toast, modal } = useToast();
  const [activeTab, setActiveTab] = useState<DirectoryTab>('agents');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Saved / Added Directory IDs
  const [savedDirectoryIds, setSavedDirectoryIds] = useState<string[]>(['sp-1']);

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

  const toggleSaveToDirectory = useCallback((id: string, name: string) => {
    setSavedDirectoryIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        toast.info(`Removed ${name} from your saved directory.`);
        return prev.filter((item) => item !== id);
      } else {
        toast.success(`Saved ${name} to your directory for quick future access!`);
        return [...prev, id];
      }
    });
  }, [toast]);

  const isItemSaved = useCallback(
    (id: string) => savedDirectoryIds.includes(id),
    [savedDirectoryIds]
  );

  const autoAddToDirectoryOnEngagement = useCallback((id: string, name: string) => {
    setSavedDirectoryIds((prev) => {
      if (!prev.includes(id)) {
        return [...prev, id];
      }
      return prev;
    });
  }, []);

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
