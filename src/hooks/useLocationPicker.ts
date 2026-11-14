import { fetchNigeriaStates, fetchStateLgas } from '@/services/locationApi';
import { useEffect, useState } from 'react';

export function useLocationPicker(initialState: string = '', initialLga: string = '') {
  const [stateName, setStateName] = useState(initialState);
  const [lga, setLga] = useState(initialLga);
  const [statesList, setStatesList] = useState<string[]>([]);
  const [lgasList, setLgasList] = useState<string[]>([]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingLgas, setIsLoadingLgas] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadStates = async () => {
      setIsLoadingStates(true);
      const states = await fetchNigeriaStates();
      if (isMounted) {
        setStatesList(states);
        setIsLoadingStates(false);
      }
    };
    loadStates();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadLgas = async () => {
      if (!stateName) {
        setLgasList([]);
        return;
      }
      setIsLoadingLgas(true);
      const lgas = await fetchStateLgas(stateName);
      if (isMounted) {
        setLgasList(lgas);
        setIsLoadingLgas(false);
      }
    };
    loadLgas();
    return () => {
      isMounted = false;
    };
  }, [stateName]);

  const handleStateSelect = (selectedState: string) => {
    console.log('[useLocationPicker] State selected:', selectedState);
    try {
      setStateName(selectedState);
      setLga('');
    } catch (err) {
      console.error('[useLocationPicker] Error in handleStateSelect:', err);
    }
  };

  const handleLgaSelect = (selectedLga: string) => {
    console.log('[useLocationPicker] LGA selected:', selectedLga);
    try {
      setLga(selectedLga);
    } catch (err) {
      console.error('[useLocationPicker] Error in handleLgaSelect:', err);
    }
  };

  return {
    stateName,
    setStateName,
    lga,
    setLga: handleLgaSelect,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
  };
}
