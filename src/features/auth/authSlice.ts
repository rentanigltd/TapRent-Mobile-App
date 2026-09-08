import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  name?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  accountType?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

const DEFAULT_USER: User = {
  name: 'Mark Watchman',
  email: 'username@gmail.com',
  phone: '09012345678',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
  accountType: 'Landlord/Agent',
};

const initialState: AuthState = {
  isAuthenticated: false,
  user: DEFAULT_USER,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    setAccountType: (state, action: PayloadAction<string>) => {
      if (state.user) {
        state.user.accountType = action.payload;
      } else {
        state.user = { ...DEFAULT_USER, accountType: action.payload };
      }
    },
    loginSuccess: (state, action: PayloadAction<{ name?: string; email?: string; phone?: string; avatar?: string } | undefined>) => {
      state.isAuthenticated = true;
      if (action.payload) {
        state.user = { ...DEFAULT_USER, ...state.user, ...action.payload };
      }
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = DEFAULT_USER;
    },
  },
});

export const { setAuthenticated, setAccountType, loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
