import { checkForStoreUpdate } from '@/components/app-update/store-update';
import type { StoreUpdateState } from '@/types/appVersion';
import { useCallback, useState } from 'react';

/**
 * Manual hook for triggering an on-demand store version check (e.g., from Settings).
 * Automatic launch & foreground checks are handled globally by <StoreUpdateHandler />.
 */
export const useAppUpdates = () => {
  const [isCheckingStore, setIsCheckingStore] = useState(false);
  const [updateConfig, setUpdateConfig] = useState<StoreUpdateState | null>(null);

  const checkForStoreUpdates = useCallback(async () => {
    setIsCheckingStore(true);
    try {
      const config = await checkForStoreUpdate();
      setUpdateConfig(config);
      return config;
    } finally {
      setIsCheckingStore(false);
    }
  }, []);

  const dismissUpdate = useCallback(() => {
    setUpdateConfig((current) => (current?.forceUpdate ? current : null));
  }, []);

  return {
    isCheckingStore,
    updateConfig,
    checkForStoreUpdates,
    dismissUpdate,
  };
};
