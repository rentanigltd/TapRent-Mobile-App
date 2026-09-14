import type { RootState } from '@/store';

export const selectIsAuthenticated = (state: RootState): boolean =>
  state.auth?.isAuthenticated ?? false;

export const selectUser = (state: RootState) => state.auth?.user;

export const selectToken = (state: RootState) => state.auth?.token;

export const selectRefreshToken = (state: RootState) => state.auth?.refreshToken;

export const selectAccountType = (state: RootState): string =>
  state.auth?.user?.accountType || 'Tenant';

