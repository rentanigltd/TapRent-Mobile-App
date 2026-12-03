import { useGetAppVersionQuery } from '@/services/appVersionApi';
import type { StoreUpdateState } from '@/types/appVersion';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { evaluateAppVersion, openStore } from './store-update';
import { StoreUpdateModal } from './StoreUpdateModal';

const DISMISSED_VERSION_KEY = '@taprent/dismissed_update_version';
const FOREGROUND_REFETCH_THROTTLE_MS = 30_000;
const POLLING_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

export const StoreUpdateHandler = () => {
  const isMobilePlatform = Platform.OS === 'ios' || Platform.OS === 'android';

  const [updateState, setUpdateState] = useState<StoreUpdateState | null>(null);
  const [visible, setVisible] = useState(false);
  const lastForegroundCheckRef = useRef<number>(Date.now());

  const { data, isSuccess, refetch } = useGetAppVersionQuery(undefined, {
    skip: !isMobilePlatform,
    pollingInterval: POLLING_INTERVAL_MS,
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });

  // Refetch version config when returning to foreground (throttled)
  useEffect(() => {
    if (!isMobilePlatform) return;

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        const now = Date.now();
        if (now - lastForegroundCheckRef.current >= FOREGROUND_REFETCH_THROTTLE_MS) {
          lastForegroundCheckRef.current = now;
          void refetch();
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isMobilePlatform, refetch]);

  // Evaluate version response and respect dismissed optional versions
  useEffect(() => {
    if (!isMobilePlatform || !isSuccess || !data?.success || !data.data) {
      return;
    }

    let cancelled = false;

    const processVersion = async () => {
      const evaluated = evaluateAppVersion(data.data);

      if (!evaluated) {
        if (!cancelled) {
          setUpdateState(null);
          setVisible(false);
        }
        return;
      }

      if (!evaluated.forceUpdate) {
        try {
          const dismissedVersion = await AsyncStorage.getItem(DISMISSED_VERSION_KEY);
          if (dismissedVersion && dismissedVersion === evaluated.latestVersion) {
            if (!cancelled) {
              setUpdateState(evaluated);
              setVisible(false);
            }
            return;
          }
        } catch {
          // Non-fatal: show modal if AsyncStorage read fails
        }
      }

      if (!cancelled) {
        setUpdateState(evaluated);
        setVisible(true);
      }
    };

    void processVersion();

    return () => {
      cancelled = true;
    };
  }, [data, isSuccess, isMobilePlatform]);

  const handleDismiss = useCallback(() => {
    if (!updateState || updateState.forceUpdate) return;
    setVisible(false);
    void AsyncStorage.setItem(DISMISSED_VERSION_KEY, updateState.latestVersion).catch(() => {});
  }, [updateState]);

  const handleUpdate = useCallback(() => {
    return openStore(updateState?.storeUrl);
  }, [updateState?.storeUrl]);

  if (!isMobilePlatform || !visible || !updateState) {
    return null;
  }

  return (
    <StoreUpdateModal
      visible={visible}
      latestVersion={updateState.latestVersion}
      installedVersion={updateState.installedVersion}
      forceUpdate={updateState.forceUpdate}
      releaseNotes={updateState.releaseNotes}
      onUpdate={handleUpdate}
      onDismiss={handleDismiss}
    />
  );
};
