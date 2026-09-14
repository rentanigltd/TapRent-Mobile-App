import { fetchNigeriaStates, fetchStateLgas } from '@/services/locationApi';
import { useEffect, useState } from 'react';

export function useLocationPicker(initialState: string = 'Oyo') {
  const [stateName, setStateName] = useState(initialState);
  const [lga, setLga] = useState('');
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
    setStateName(selectedState);
    setLga('');
  };

  return {
    stateName,
    setStateName,
    lga,
    setLga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
  };
}
