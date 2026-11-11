import type { RootState } from '@/store';
import {
  BackendRole,
  isLegalPractitionerRole,
  resolveUserRoleInfo,
} from '@/utils/roles';

export const selectIsAuthenticated = (state: RootState): boolean =>
  state.auth?.isAuthenticated ?? false;

export const selectIsAuthInitialized = (state: RootState): boolean =>
  state.auth?.isInitialized ?? false;

export const selectUser = (state: RootState) => state.auth?.user;

export const selectToken = (state: RootState) => state.auth?.token;

export const selectRefreshToken = (state: RootState) => state.auth?.refreshToken;

export const selectAccountType = (state: RootState): string => {
  const user = state.auth?.user;
  return resolveUserRoleInfo({
    activeRole: user?.activeRole,
    accountType: user?.accountType,
  }).accountType;
};

export const selectActiveBackendRole = (state: RootState): BackendRole | null => {
  const user = state.auth?.user;
  return resolveUserRoleInfo({
    activeRole: user?.activeRole,
    accountType: user?.accountType,
  }).backendRole;
};

export const selectIsLegalPractitioner = (state: RootState): boolean => {
  const user = state.auth?.user;
  return (
    isLegalPractitionerRole(user?.activeRole) ||
    isLegalPractitionerRole(user?.accountType)
  );
};

export const selectIsPrimeUser = (state: RootState): boolean =>
  Boolean(state.auth?.user?.is_prime_user ?? state.auth?.user?.isPrimeUser ?? false);
