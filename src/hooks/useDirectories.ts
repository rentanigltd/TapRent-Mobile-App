import { useState, useCallback, useMemo } from 'react';
import { useSearchLandlordsQuery } from '@/services/landlordApi';
import { useSearchAgentsQuery } from '@/services/agentApi';
import { PublicLandlordProfile, PublicAgentProfile } from '@/types/directory';

export type DirectoryTab = 'agents' | 'landlords';

export function useDirectories() {
  const [activeTab, setActiveTab] = useState<DirectoryTab>('agents');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Landlords Query
  const {
    data: landlordRes,
    isLoading: isLandlordsLoading,
    isFetching: isLandlordsFetching,
    refetch: refetchLandlords,
  } = useSearchLandlordsQuery(
    { query: debouncedQuery || undefined },
    { /* skip: activeTab !== 'landlords', */ refetchOnMountOrArgChange: true }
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
    { /* skip: activeTab !== 'agents', */ refetchOnMountOrArgChange: true }
  );

  // Extract Landlord List
  const landlordsList = useMemo<PublicLandlordProfile[]>(() => {
    console.log('[Directory] Raw landlordRes:', JSON.stringify(landlordRes, null, 2));
    if (!landlordRes?.data) return [];
    if (Array.isArray(landlordRes.data)) return landlordRes.data;
    if (Array.isArray(landlordRes.data.landlords)) return landlordRes.data.landlords;
    return [];
  }, [landlordRes]);

  // Extract Agent List
  const agentsList = useMemo<PublicAgentProfile[]>(() => {
    console.log('[Directory] Raw agentRes:', JSON.stringify(agentRes, null, 2));
    if (!agentRes?.data) return [];
    if (Array.isArray(agentRes.data)) return agentRes.data;
    if (Array.isArray(agentRes.data.agents)) return agentRes.data.agents;
    return [];
  }, [agentRes]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (activeTab === 'landlords') {
      await refetchLandlords();
    } else {
      await refetchAgents();
    }
    setRefreshing(false);
  }, [activeTab, refetchLandlords, refetchAgents]);

  const handleSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
    // Simple debounce logic
    setDebouncedQuery(text.trim());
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
    isLoading: activeTab === 'landlords' ? isLandlordsLoading || isLandlordsFetching : isAgentsLoading || isAgentsFetching,
    refreshing,
    handleRefresh,
  };
}
