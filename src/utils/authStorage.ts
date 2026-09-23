import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_SESSION_KEY = '@renta_auth_session';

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
  };
}

/**
 * Persist authentication session across app launches.
 */
export const saveAuthSession = async (session: StoredAuthSession): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(session);
    await AsyncStorage.setItem(AUTH_SESSION_KEY, jsonValue);
  } catch (error) {
    console.error('Failed to save auth session to storage:', error);
  }
};

/**
 * Retrieve saved authentication session on app startup.
 */
export const getAuthSession = async (): Promise<StoredAuthSession | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(AUTH_SESSION_KEY);
    if (!jsonValue) return null;
    return JSON.parse(jsonValue) as StoredAuthSession;
  } catch (error) {
    console.error('Failed to retrieve auth session from storage:', error);
    return null;
  }
};

/**
 * Update partial user profile in saved session.
 */
export const updateStoredAuthUser = async (partialUser: Partial<StoredAuthSession['user']>): Promise<void> => {
  try {
    const session = await getAuthSession();
    if (session) {
      session.user = { ...session.user, ...partialUser };
      await saveAuthSession(session);
    }
  } catch (error) {
    console.error('Failed to update stored auth user:', error);
  }
};

/**
 * Remove stored session on logout or invalid token.
 */
export const clearAuthSession = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(AUTH_SESSION_KEY);
  } catch (error) {
    console.error('Failed to clear auth session from storage:', error);
  }
};
