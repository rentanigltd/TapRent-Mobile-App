import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type AccountRole = 'Tenant' | 'Landlord' | 'Agent' | 'Service Provider';

export interface User {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  accountType?: AccountRole | string;
  activeRole?: string;
  tradeCategory?: string;
  trialDaysLeft?: number;
  referralCode?: string;
  createdAt?: string;
  kycStatus?: string;
  country?: string;
  state?: string;
  lga?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  refreshToken: string | null;
  user: User | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  refreshToken: null,
  user: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    setAccountType: (state, action: PayloadAction<AccountRole | string>) => {
      if (state.user) {
        state.user.accountType = action.payload;
      } else {
        state.user = { accountType: action.payload };
      }
    },
    setTradeCategory: (state, action: PayloadAction<string>) => {
      if (state.user) {
        state.user.tradeCategory = action.payload;
      } else {
        state.user = { tradeCategory: action.payload };
      }
    },
    setAuthSuccess: (
      state,
      action: PayloadAction<{
        token: string;
        refreshToken?: string;
        refresh_token?: string;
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
        };
      }>
    ) => {
      const { token, refreshToken, refresh_token, user } = action.payload;
      state.isAuthenticated = true;
      state.token = token;
      state.refreshToken = refreshToken || refresh_token || null;

      // Normalize role string ('tenant' -> 'Tenant')
      const rawRole = user.active_role || user.role || user.accountType;
      let mappedRole = rawRole;
      if (mappedRole) {
        const lower = mappedRole.toLowerCase();
        if (lower === 'tenant') mappedRole = 'Tenant';
        else if (lower === 'landlord') mappedRole = 'Landlord';
        else if (lower === 'agent') mappedRole = 'Agent';
        else if (lower === 'service_provider' || lower === 'service provider') mappedRole = 'Service Provider';
      }

      state.user = {
        id: user.id,
        name: user.full_name || user.name || '',
        email: user.email || '',
        phone: user.phone_number || user.phone || '',
        accountType: mappedRole,
        activeRole: user.active_role || (user.role ? user.role.toLowerCase() : undefined),
        referralCode: user.referral_code,
        tradeCategory: user.tradeCategory,
      };
    },
    updateUserProfile: (
      state,
      action: PayloadAction<{
        name?: string;
        email?: string;
        phone?: string;
        activeRole?: string;
        avatar?: string;
        kycStatus?: string;
        country?: string;
        state?: string;
        lga?: string;
      }>
    ) => {
      if (state.user) {
        const p = action.payload;
        if (p.name) state.user.name = p.name;
        if (p.email) state.user.email = p.email;
        if (p.phone) state.user.phone = p.phone;
        if (p.activeRole) {
          state.user.activeRole = p.activeRole;
          const lower = p.activeRole.toLowerCase();
          if (lower === 'tenant') state.user.accountType = 'Tenant';
          else if (lower === 'landlord') state.user.accountType = 'Landlord';
          else if (lower === 'agent') state.user.accountType = 'Agent';
          else if (lower === 'service_provider') state.user.accountType = 'Service Provider';
        }
        if (p.avatar) state.user.avatar = p.avatar;
        if (p.kycStatus) state.user.kycStatus = p.kycStatus;
        if (p.country) state.user.country = p.country;
        if (p.state) state.user.state = p.state;
        if (p.lga) state.user.lga = p.lga;
      }
    },
    loginSuccess: (
      state,
      action: PayloadAction<{ name?: string; email?: string; phone?: string; avatar?: string } | undefined>
    ) => {
      state.isAuthenticated = true;
      if (action.payload) {
        state.user = {
          ...state.user,
          name: action.payload.name || state.user?.name,
          email: action.payload.email || state.user?.email,
          phone: action.payload.phone || state.user?.phone,
          avatar: action.payload.avatar || state.user?.avatar,
        };
      }
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.refreshToken = null;
      state.user = null;
    },
  },
});

export const { setAuthenticated, setAccountType, setTradeCategory, setAuthSuccess, updateUserProfile, loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;

