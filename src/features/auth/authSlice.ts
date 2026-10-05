import { AccountRole, AuthState } from "@/types/user";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: AuthState = {
  isAuthenticated: false,
  isInitialized: false,
  token: null,
  refreshToken: null,
  user: null,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
    },
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    setAccountType: (state, action: PayloadAction<AccountRole | string>) => {
      if (state.user) {
        state.user.accountType = action.payload;
        const lower = (action.payload || "").toLowerCase();
        if (lower === "tenant") state.user.activeRole = "tenant";
        else if (lower === "landlord") state.user.activeRole = "landlord";
        else if (lower === "agent") state.user.activeRole = "agent";
        else if (lower === "service provider" || lower === "service_provider")
          state.user.activeRole = "service_provider";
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
        refreshToken?: string | null;
        refresh_token?: string | null;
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
          kycStatus?: string;
          country?: string;
          state?: string;
          lga?: string;
          profile?: any;
          is_prime_user?: boolean;
          isPrimeUser?: boolean;
        };
      }>,
    ) => {
      const { token, refreshToken, refresh_token, user } = action.payload;
      state.isAuthenticated = true;
      state.isInitialized = true;
      state.token = token;
      state.refreshToken = refreshToken || refresh_token || null;

      // Normalize role string ('tenant' -> 'Tenant')
      const rawRole = user.active_role || user.role || user.accountType;
      let mappedRole = rawRole;
      if (mappedRole) {
        const lower = mappedRole.toLowerCase();
        if (lower === "tenant") mappedRole = "Tenant";
        else if (lower === "landlord") mappedRole = "Landlord";
        else if (lower === "agent") mappedRole = "Agent";
        else if (lower === "service_provider" || lower === "service provider")
          mappedRole = "Service Provider";
      }

      state.user = {
        id: user.id,
        name: user.full_name || user.name || "",
        email: user.email || "",
        phone: user.phone_number || user.phone || "",
        accountType: mappedRole,
        activeRole:
          user.active_role || (user.role ? user.role.toLowerCase() : undefined),
        referralCode: user.referral_code,
        tradeCategory: user.tradeCategory,
        avatar: user.avatar || user.avatar_url || user.profile?.avatar_url,
        kycStatus: user.kycStatus || user.profile?.verification_status,
        country: user.country || user.profile?.country,
        state: user.state || user.profile?.state,
        lga: user.lga || user.profile?.lga,
        is_prime_user: user.is_prime_user ?? user.isPrimeUser ?? Boolean(user.profile?.is_prime_user),
        isPrimeUser: user.isPrimeUser ?? user.is_prime_user ?? Boolean(user.profile?.is_prime_user),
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
        is_prime_user?: boolean;
        isPrimeUser?: boolean;
        lastNameChangeDate?: string;
      }>,
    ) => {
      if (state.user) {
        const p = action.payload;
        if (p.name) state.user.name = p.name;
        if (p.email) state.user.email = p.email;
        if (p.phone) state.user.phone = p.phone;
        if (p.activeRole) {
          state.user.activeRole = p.activeRole;
          const lower = p.activeRole.toLowerCase();
          if (lower === "tenant") state.user.accountType = "Tenant";
          else if (lower === "landlord") state.user.accountType = "Landlord";
          else if (lower === "agent") state.user.accountType = "Agent";
          else if (lower === "service_provider")
            state.user.accountType = "Service Provider";
        }
        if (p.avatar) state.user.avatar = p.avatar;
        if (p.kycStatus) state.user.kycStatus = p.kycStatus;
        if (p.country) state.user.country = p.country;
        if (p.state) state.user.state = p.state;
        if (p.lga) state.user.lga = p.lga;
        if (p.is_prime_user !== undefined) {
          state.user.is_prime_user = p.is_prime_user;
          state.user.isPrimeUser = p.is_prime_user;
        } else if (p.isPrimeUser !== undefined) {
          state.user.is_prime_user = p.isPrimeUser;
          state.user.isPrimeUser = p.isPrimeUser;
        }
      }
    },
    setPrimeStatus: (state, action: PayloadAction<boolean>) => {
      if (state.user) {
        state.user.is_prime_user = action.payload;
        state.user.isPrimeUser = action.payload;
      }
    },
    loginSuccess: (
      state,
      action: PayloadAction<
        | { name?: string; email?: string; phone?: string; avatar?: string }
        | undefined
      >,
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
      state.isInitialized = true;
      state.token = null;
      state.refreshToken = null;
      state.user = null;
    },
  },
});

export const {
  setInitialized,
  setAuthenticated,
  setAccountType,
  setTradeCategory,
  setAuthSuccess,
  updateUserProfile,
  setPrimeStatus,
  loginSuccess,
  logout,
} = authSlice.actions;
export default authSlice.reducer;
