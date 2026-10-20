import AsyncStorage from '@react-native-async-storage/async-storage';

const DIRECTORY_KEY_PREFIX = '@renta_saved_directory_ids_';

export const getDirectoryStorageKey = (userId?: string): string => {
  return `${DIRECTORY_KEY_PREFIX}${userId || 'guest'}`;
};

export const getSavedDirectoryIds = async (userId?: string): Promise<string[]> => {
  try {
    const raw = await AsyncStorage.getItem(getDirectoryStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('[directoryStorage] Failed to read saved directory IDs:', e);
    return [];
  }
};

export const autoAddDirectoryId = async (
  userId: string | undefined,
  id: string
): Promise<string[]> => {
  try {
    const current = await getSavedDirectoryIds(userId);
    if (!current.includes(id)) {
      const updated = [...current, id];
      await AsyncStorage.setItem(getDirectoryStorageKey(userId), JSON.stringify(updated));
      return updated;
    }
    return current;
  } catch (e) {
    console.warn('[directoryStorage] Failed to auto-add directory ID:', e);
    return [];
  }
};

export const toggleSaveDirectoryId = async (
  userId: string | undefined,
  id: string
): Promise<{ ids: string[]; saved: boolean }> => {
  try {
    const current = await getSavedDirectoryIds(userId);
    const exists = current.includes(id);
    const updated = exists ? current.filter((item) => item !== id) : [...current, id];
    await AsyncStorage.setItem(getDirectoryStorageKey(userId), JSON.stringify(updated));
    return { ids: updated, saved: !exists };
  } catch (e) {
    console.warn('[directoryStorage] Failed to toggle directory ID:', e);
    return { ids: [], saved: false };
  }
};
