import type { RootState } from '@/store';

export const selectIsAuthenticated = (state: RootState): boolean =>
  state.auth?.isAuthenticated ?? false;

export const selectUser = (state: RootState) => state.auth?.user;
