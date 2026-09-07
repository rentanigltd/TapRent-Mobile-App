import { Platform } from 'react-native';

const ONBOARDING_COMPLETED_KEY = 'has_completed_onboarding';

// In-memory fallback if neither SecureStore nor localStorage is available
let inMemoryStorage: Record<string, string> = {};

let SecureStoreModule: typeof import('expo-secure-store') | null = null;
try {
  SecureStoreModule = require('expo-secure-store');
} catch {
  SecureStoreModule = null;
}

async function isSecureStoreAvailable(): Promise<boolean> {
  if (Platform.OS === 'web' || !SecureStoreModule) return false;
  try {
    if (typeof SecureStoreModule.isAvailableAsync === 'function') {
      return await SecureStoreModule.isAvailableAsync();
    }
    return true;
  } catch {
    return false;
  }
}

export const setOnboardingCompleted = async (): Promise<void> => {
  try {
    const isSecureAvailable = await isSecureStoreAvailable();
    if (isSecureAvailable && SecureStoreModule) {
      await SecureStoreModule.setItemAsync(ONBOARDING_COMPLETED_KEY, 'true');
      return;
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
      return;
    }

    inMemoryStorage[ONBOARDING_COMPLETED_KEY] = 'true';
  } catch (error) {
    console.error('Failed to set onboarding status:', error);
    inMemoryStorage[ONBOARDING_COMPLETED_KEY] = 'true';
  }
};

export const getOnboardingCompleted = async (): Promise<boolean> => {
  try {
    const isSecureAvailable = await isSecureStoreAvailable();
    if (isSecureAvailable && SecureStoreModule) {
      const result = await SecureStoreModule.getItemAsync(ONBOARDING_COMPLETED_KEY);
      return result === 'true';
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(ONBOARDING_COMPLETED_KEY) === 'true';
    }

    return inMemoryStorage[ONBOARDING_COMPLETED_KEY] === 'true';
  } catch (error) {
    console.error('Failed to get onboarding status:', error);
    return false;
  }
};

export const clearOnboardingCompleted = async (): Promise<void> => {
  try {
    const isSecureAvailable = await isSecureStoreAvailable();
    if (isSecureAvailable && SecureStoreModule) {
      await SecureStoreModule.deleteItemAsync(ONBOARDING_COMPLETED_KEY);
      return;
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(ONBOARDING_COMPLETED_KEY);
      return;
    }

    delete inMemoryStorage[ONBOARDING_COMPLETED_KEY];
  } catch (error) {
    console.error('Failed to clear onboarding status:', error);
  }
};
