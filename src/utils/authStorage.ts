import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const SECURE_ACCESS_TOKEN_KEY = 'renta_access_token';
const SECURE_REFRESH_TOKEN_KEY = 'renta_refresh_token';
const SECURE_USER_SESSION_KEY = 'renta_auth_user';
const LEGACY_ASYNC_STORAGE_KEY = '@renta_auth_session';

// In-memory fallback if neither SecureStore nor localStorage is available (e.g. during SSR/testing)
const inMemoryStorage: Record<string, string> = {};

async function isSecureStoreAvailable(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    if (typeof SecureStore.isAvailableAsync === 'function') {
      return await SecureStore.isAvailableAsync();
    }
    return true;
  } catch {
    return false;
  }
}

export interface StoredAuthSession {
  token: string;
  refreshToken?: string | null;
  user: {
    id?: string;
    full_name?: string;
    name?: string;
    email?: string;
    phone_number?: string;
    phone?: string;
    role?: string;
    active_role?: string;
    accountType?: string;
    referral_code?: string;
    tradeCategory?: string;
    avatar?: string;
    avatar_url?: string;
    profile?: any;
    kycStatus?: string;
    country?: string;
    state?: string;
    lga?: string;
    lastNameChangeDate?: string;
    is_prime_user?: boolean;
    isPrimeUser?: boolean;
  };
}

/**
 * Persist authentication session securely using Expo SecureStore across app launches.
 */
export const saveAuthSession = async (session: StoredAuthSession): Promise<void> => {
  try {
    const isSecure = await isSecureStoreAvailable();
    if (isSecure) {
      if (session.token) {
        await SecureStore.setItemAsync(SECURE_ACCESS_TOKEN_KEY, session.token, {
          keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
        });
      } else {
        await SecureStore.deleteItemAsync(SECURE_ACCESS_TOKEN_KEY);
      }

      if (session.refreshToken) {
        await SecureStore.setItemAsync(SECURE_REFRESH_TOKEN_KEY, session.refreshToken, {
          keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
        });
      } else {
        await SecureStore.deleteItemAsync(SECURE_REFRESH_TOKEN_KEY);
      }

      if (session.user) {
        await SecureStore.setItemAsync(
          SECURE_USER_SESSION_KEY,
          JSON.stringify(session.user),
          {
            keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
          }
        );
      }

      // Purge any legacy plaintext session from AsyncStorage so credentials don't linger
      await AsyncStorage.removeItem(LEGACY_ASYNC_STORAGE_KEY).catch(() => {});
      return;
    }

    // Web / local development fallback
    if (typeof window !== 'undefined' && window.localStorage) {
      if (session.token) window.localStorage.setItem(SECURE_ACCESS_TOKEN_KEY, session.token);
      if (session.refreshToken) window.localStorage.setItem(SECURE_REFRESH_TOKEN_KEY, session.refreshToken);
      if (session.user) window.localStorage.setItem(SECURE_USER_SESSION_KEY, JSON.stringify(session.user));
      return;
    }

    if (session.token) inMemoryStorage[SECURE_ACCESS_TOKEN_KEY] = session.token;
    if (session.refreshToken) inMemoryStorage[SECURE_REFRESH_TOKEN_KEY] = session.refreshToken;
    if (session.user) inMemoryStorage[SECURE_USER_SESSION_KEY] = JSON.stringify(session.user);
  } catch (error) {
    console.error('Failed to save auth session to SecureStore:', error);
  }
};

/**
 * Retrieve saved authentication session on app startup from SecureStore.
 * Transparently migrates any legacy AsyncStorage session if found.
 */
export const getAuthSession = async (): Promise<StoredAuthSession | null> => {
  try {
    const isSecure = await isSecureStoreAvailable();
    if (isSecure) {
      const token = await SecureStore.getItemAsync(SECURE_ACCESS_TOKEN_KEY);
      const refreshToken = await SecureStore.getItemAsync(SECURE_REFRESH_TOKEN_KEY);
      const userRaw = await SecureStore.getItemAsync(SECURE_USER_SESSION_KEY);

      if (token) {
        let userObj = {};
        if (userRaw) {
          try {
            userObj = JSON.parse(userRaw);
          } catch (e) {
            console.error('Failed to parse stored user profile from SecureStore:', e);
          }
        }
        return {
          token,
          refreshToken: refreshToken || null,
          user: userObj,
        };
      }

      // Check for legacy session in AsyncStorage to migrate
      try {
        const legacyRaw = await AsyncStorage.getItem(LEGACY_ASYNC_STORAGE_KEY);
        if (legacyRaw) {
          const parsed = JSON.parse(legacyRaw) as StoredAuthSession;
          if (parsed && parsed.token) {
            await saveAuthSession(parsed);
            await AsyncStorage.removeItem(LEGACY_ASYNC_STORAGE_KEY).catch(() => {});
            return parsed;
          }
        }
      } catch (migrationErr) {
        console.warn('Failed to migrate legacy auth session to SecureStore:', migrationErr);
      }

      return null;
    }

    // Web / local development fallback
    if (typeof window !== 'undefined' && window.localStorage) {
      const token = window.localStorage.getItem(SECURE_ACCESS_TOKEN_KEY);
      const refreshToken = window.localStorage.getItem(SECURE_REFRESH_TOKEN_KEY);
      const userRaw = window.localStorage.getItem(SECURE_USER_SESSION_KEY);
      if (token) {
        return {
          token,
          refreshToken: refreshToken || null,
          user: userRaw ? JSON.parse(userRaw) : {},
        };
      }
      return null;
    }

    if (inMemoryStorage[SECURE_ACCESS_TOKEN_KEY]) {
      return {
        token: inMemoryStorage[SECURE_ACCESS_TOKEN_KEY],
        refreshToken: inMemoryStorage[SECURE_REFRESH_TOKEN_KEY] || null,
        user: inMemoryStorage[SECURE_USER_SESSION_KEY]
          ? JSON.parse(inMemoryStorage[SECURE_USER_SESSION_KEY])
          : {},
      };
    }

    return null;
  } catch (error) {
    console.error('Failed to retrieve auth session from SecureStore:', error);
    return null;
  }
};

/**
 * Update partial user profile in saved session within SecureStore.
 */
export const updateStoredAuthUser = async (partialUser: Partial<StoredAuthSession['user']>): Promise<void> => {
  try {
    const session = await getAuthSession();
    if (session) {
      session.user = { ...session.user, ...partialUser };
      await saveAuthSession(session);
    }
  } catch (error) {
    console.error('Failed to update stored auth user in SecureStore:', error);
  }
};

/**
 * Remove stored session on logout or invalid token from SecureStore and clear legacy storage.
 */
export const clearAuthSession = async (): Promise<void> => {
  try {
    const isSecure = await isSecureStoreAvailable();
    if (isSecure) {
      await SecureStore.deleteItemAsync(SECURE_ACCESS_TOKEN_KEY).catch(() => {});
      await SecureStore.deleteItemAsync(SECURE_REFRESH_TOKEN_KEY).catch(() => {});
      await SecureStore.deleteItemAsync(SECURE_USER_SESSION_KEY).catch(() => {});
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(SECURE_ACCESS_TOKEN_KEY);
      window.localStorage.removeItem(SECURE_REFRESH_TOKEN_KEY);
      window.localStorage.removeItem(SECURE_USER_SESSION_KEY);
    }

    delete inMemoryStorage[SECURE_ACCESS_TOKEN_KEY];
    delete inMemoryStorage[SECURE_REFRESH_TOKEN_KEY];
    delete inMemoryStorage[SECURE_USER_SESSION_KEY];

    // Purge legacy AsyncStorage key
    await AsyncStorage.removeItem(LEGACY_ASYNC_STORAGE_KEY).catch(() => {});
  } catch (error) {
    console.error('Failed to clear auth session from SecureStore:', error);
  }
};

/**
 * Completely wipe all authenticated tokens, cached data, and state upon logout.
 * Clears:
 * 1. SecureStore tokens and user session
 * 2. Cached app data from AsyncStorage
 * 3. RTK Query API cache across all endpoints
 * 4. Redux auth slice state
 * 5. Redux properties slice state
 */
export const clearAppSessionAndCache = async (dispatch?: (action: any) => void): Promise<void> => {
  // 1. Clear tokens & session from SecureStore / storage fallbacks
  await clearAuthSession();

  // 2. Clear any lingering app cache from AsyncStorage
  try {
    const keys = await AsyncStorage.getAllKeys();
    const appDataKeys = keys.filter(
      (k) => k.startsWith('@renta') || k.startsWith('renta') || k.includes('cache')
    );
    if (appDataKeys.length > 0) {
      await AsyncStorage.multiRemove(appDataKeys);
    }
  } catch (err) {
    console.warn('Failed to clear AsyncStorage keys:', err);
  }

  // 3. Reset Redux and RTK Query state
  if (dispatch) {
    try {
      const { api } = require('@/services/api');
      dispatch(api.util.resetApiState());
    } catch {
      // Ignore if circular
    }

    try {
      const { logout } = require('@/features/auth/authSlice');
      dispatch(logout());
    } catch {
      // Ignore
    }

    try {
      const { setProperties, clearAllFavorites } = require('@/features/properties/propertiesSlice');
      dispatch(setProperties([]));
      dispatch(clearAllFavorites());
    } catch {
      // Ignore
    }
  }
};

