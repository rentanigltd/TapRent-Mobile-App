import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type AccountRole = 'Tenant' | 'Landlord' | 'Agent' | 'Service Provider';

export interface User {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  accountType?: AccountRole | string;
  tradeCategory?: string;
  trialDaysLeft?: number;
  referralCode?: string;
  createdAt?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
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
        user: {
          id?: string;
          full_name?: string;
          name?: string;
          email?: string;
          phone_number?: string;
          phone?: string;
          role?: string;
          accountType?: string;
          referral_code?: string;
          tradeCategory?: string;
        };
      }>
    ) => {
      const { token, user } = action.payload;
      state.isAuthenticated = true;
      state.token = token;

      // Normalize role string ('tenant' -> 'Tenant')
      let mappedRole = user.role || user.accountType;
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
        referralCode: user.referral_code,
        tradeCategory: user.tradeCategory,
      };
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
      state.user = null;
    },
  },
});

export const { setAuthenticated, setAccountType, setTradeCategory, setAuthSuccess, loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;

