import SecureStore from 'expo-secure-store';

const TOKEN_KEY = '@spotscout:access_token';
const REFRESH_KEY = '@spotscout:refresh_token';

const getStoredToken = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (e) {
    return null;
  }
};

const storeTokens = async (access: string, refresh: string): Promise<void> => {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, access);
    await SecureStore.setItemAsync(REFRESH_KEY, refresh);
  } catch (e) {
    console.warn('Failed to store tokens:', e);
  }
};

const clearTokens = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
  } catch (e) {
    console.warn('Failed to clear tokens:', e);
  }
};

export { getStoredToken, storeTokens, clearTokens };
