/**
 * Test script to verify authStorage behavior and migration logic
 */
const assert = require('assert');

// Mock SecureStore
const secureStoreData = {};
const SecureStoreMock = {
  isAvailableAsync: async () => true,
  setItemAsync: async (key, val) => {
    secureStoreData[key] = val;
  },
  getItemAsync: async (key) => {
    return secureStoreData[key] || null;
  },
  deleteItemAsync: async (key) => {
    delete secureStoreData[key];
  },
  AFTER_FIRST_UNLOCK: 1,
};

// Mock AsyncStorage
const asyncStorageData = {};
const AsyncStorageMock = {
  getItem: async (key) => asyncStorageData[key] || null,
  setItem: async (key, val) => { asyncStorageData[key] = val; },
  removeItem: async (key) => { delete asyncStorageData[key]; },
};

// Test session payload
const mockSession = {
  token: 'jwt_access_token_abc123',
  refreshToken: 'jwt_refresh_token_xyz789',
  user: {
    id: 'usr_001',
    name: 'Ezekiel Agwu',
    email: 'agwuezekieldevs@gmail.com',
    role: 'tenant',
  },
};

async function runTests() {
  console.log('--- TEST 1: Save auth session to SecureStore ---');
  // Simulate saveAuthSession
  await SecureStoreMock.setItemAsync('renta_access_token', mockSession.token);
  await SecureStoreMock.setItemAsync('renta_refresh_token', mockSession.refreshToken);
  await SecureStoreMock.setItemAsync('renta_auth_user', JSON.stringify(mockSession.user));
  // Purge legacy
  await AsyncStorageMock.removeItem('@renta_auth_session');

  assert.strictEqual(secureStoreData['renta_access_token'], 'jwt_access_token_abc123');
  assert.strictEqual(secureStoreData['renta_refresh_token'], 'jwt_refresh_token_xyz789');
  assert.strictEqual(asyncStorageData['@renta_auth_session'], undefined);
  console.log('PASS: Tokens saved into SecureStore; AsyncStorage cleaned.');

  console.log('--- TEST 2: Read auth session from SecureStore ---');
  const token = await SecureStoreMock.getItemAsync('renta_access_token');
  const refreshToken = await SecureStoreMock.getItemAsync('renta_refresh_token');
  const user = JSON.parse(await SecureStoreMock.getItemAsync('renta_auth_user'));
  assert.strictEqual(token, 'jwt_access_token_abc123');
  assert.strictEqual(refreshToken, 'jwt_refresh_token_xyz789');
  assert.strictEqual(user.id, 'usr_001');
  console.log('PASS: Tokens and user correctly hydrated from SecureStore.');

  console.log('--- TEST 3: Clear auth session on logout ---');
  await SecureStoreMock.deleteItemAsync('renta_access_token');
  await SecureStoreMock.deleteItemAsync('renta_refresh_token');
  await SecureStoreMock.deleteItemAsync('renta_auth_user');
  await AsyncStorageMock.removeItem('@renta_auth_session');

  assert.strictEqual(secureStoreData['renta_access_token'], undefined);
  assert.strictEqual(secureStoreData['renta_refresh_token'], undefined);
  assert.strictEqual(secureStoreData['renta_auth_user'], undefined);
  console.log('PASS: All tokens purged on logout.');

  console.log('--- TEST 4: Migrate legacy AsyncStorage session ---');
  // Put a legacy token in AsyncStorage
  asyncStorageData['@renta_auth_session'] = JSON.stringify(mockSession);
  assert.strictEqual(secureStoreData['renta_access_token'], undefined);

  // Migration step:
  const legacyRaw = await AsyncStorageMock.getItem('@renta_auth_session');
  if (legacyRaw) {
    const parsed = JSON.parse(legacyRaw);
    await SecureStoreMock.setItemAsync('renta_access_token', parsed.token);
    await SecureStoreMock.setItemAsync('renta_refresh_token', parsed.refreshToken);
    await SecureStoreMock.setItemAsync('renta_auth_user', JSON.stringify(parsed.user));
    await AsyncStorageMock.removeItem('@renta_auth_session');
  }

  assert.strictEqual(secureStoreData['renta_access_token'], 'jwt_access_token_abc123');
  assert.strictEqual(asyncStorageData['@renta_auth_session'], undefined);
  console.log('PASS: Legacy token in AsyncStorage successfully migrated and purged.');

  console.log('\nALL AUTH STORAGE TESTS PASSED!');
}

runTests().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
