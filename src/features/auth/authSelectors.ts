import type { RootState } from '@/store';

export const selectIsAuthenticated = (state: RootState): boolean =>
  state.auth?.isAuthenticated ?? false;

export const selectIsAuthInitialized = (state: RootState): boolean =>
  state.auth?.isInitialized ?? false;

export const selectUser = (state: RootState) => state.auth?.user;

export const selectToken = (state: RootState) => state.auth?.token;

export const selectRefreshToken = (state: RootState) => state.auth?.refreshToken;

export const selectAccountType = (state: RootState): string => {
  const rawRole = state.auth?.user?.accountType || state.auth?.user?.activeRole || 'Tenant';
  const lower = (rawRole || '').toLowerCase();
  if (lower === 'tenant') return 'Tenant';
  if (lower === 'landlord') return 'Landlord';
  if (lower === 'agent') return 'Agent';
  if (lower.includes('service')) return 'Service Provider';
  return rawRole || 'Tenant';
};

export const selectIsPrimeUser = (state: RootState): boolean =>
  Boolean(state.auth?.user?.is_prime_user ?? state.auth?.user?.isPrimeUser ?? false);

