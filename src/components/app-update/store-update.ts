import { appVersionApi } from '@/services/appVersionApi';
import { store } from '@/store';
import type { AppVersionData, StoreUpdateState } from '@/types/appVersion';
import { toast } from '@omnitoast/native';
import Constants from 'expo-constants';
import { Linking, Platform } from 'react-native';

/**
 * Safely parse numeric semver segments from version strings like:
 * "1.2.0", "1.4.0-beta.1", "v1.3.2+42", "1.0.0_rc1"
 */
export const parseVersionSegments = (version: string): number[] => {
  const cleaned = version.trim().replace(/^v/i, '').split(/[-+_]/)[0] || '';
  if (!cleaned) return [0];

  return cleaned.split('.').map((segment) => {
    const parsed = parseInt(segment, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  });
};

/**
 * Returns true if `targetVersion` is strictly newer than `installedVersion`.
 */
export const isUpdateAvailable = (
  installedVersion: string,
  targetVersion?: string | null
): boolean => {
  if (!targetVersion || !targetVersion.trim()) return false;

  const current = parseVersionSegments(installedVersion);
  const target = parseVersionSegments(targetVersion);
  const maxLength = Math.max(current.length, target.length);

  for (let i = 0; i < maxLength; i++) {
    const curr = current[i] ?? 0;
    const next = target[i] ?? 0;

    if (next > curr) return true;
    if (next < curr) return false;
  }

  return false;
};

/**
 * Evaluate backend AppVersionData against the installed app version and platform.
 * Returns null if no update prompt is needed.
 */
export const evaluateAppVersion = (
  data: AppVersionData,
  installedVersion: string = Constants.expoConfig?.version || '1.0.0',
  platformOS: string = Platform.OS
): StoreUpdateState | null => {
  if (platformOS !== 'ios' && platformOS !== 'android') {
    return null;
  }

  const latestVersion = data.current_version?.trim() || '';
  const minSupportedVersion = data.min_supported_version?.trim() || '';

  const hasNewerVersion = isUpdateAvailable(installedVersion, latestVersion);
  const belowMinSupported = isUpdateAvailable(installedVersion, minSupportedVersion);

  if (!hasNewerVersion && !belowMinSupported) {
    return null;
  }

  const forceUpdate = belowMinSupported || (Boolean(data.force_update) && hasNewerVersion);
  const rawStoreUrl =
    platformOS === 'ios' ? data.ios_store_url?.trim() : data.android_store_url?.trim();

  return {
    installedVersion,
    latestVersion: latestVersion || minSupportedVersion,
    minSupportedVersion,
    forceUpdate,
    releaseNotes: data.release_notes?.trim() || undefined,
    storeUrl: rawStoreUrl || undefined,
  };
};

/**
 * Imperative check for native store updates via RTK Query (GET /app-version).
 */
export const checkForStoreUpdate = async (): Promise<StoreUpdateState | null> => {
  try {
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') {
      return null;
    }

    const result = await store.dispatch(
      appVersionApi.endpoints.getAppVersion.initiate(undefined, { forceRefetch: true })
    );

    if (result.error || !result.data?.success || !result.data.data) {
      return null;
    }

    return evaluateAppVersion(result.data.data);
  } catch (error) {
    console.error('[AppUpdate] Error checking for store updates:', error);
    return null;
  }
};

/**
 * Open the App Store or Google Play Store.
 * Uses backend-configured URL first, falling back to Play Store package URL on Android only.
 */
export const openStore = async (storeUrl?: string): Promise<boolean> => {
  const androidPackage = Constants.expoConfig?.android?.package;

  const resolvedUrl =
    storeUrl?.trim() ||
    (Platform.OS === 'android' && androidPackage
      ? `https://play.google.com/store/apps/details?id=${androidPackage}`
      : undefined);

  if (!resolvedUrl) {
    toast.error('Store update link is not available yet. Please update manually from your app store.');
    return false;
  }

  try {
    const supported = await Linking.canOpenURL(resolvedUrl);
    if (!supported) {
      toast.error('Unable to open the app store link on this device.');
      return false;
    }

    await Linking.openURL(resolvedUrl);
    return true;
  } catch (error) {
    console.error('[AppUpdate] Failed to open store URL:', error);
    toast.error('Unable to open the app store right now. Please try again.');
    return false;
  }
};
