import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface User {
  name?: string;
  email?: string;
  accountType?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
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
        state.user = { accountType: action.payload };
      }
    },
    loginSuccess: (state, action: PayloadAction<{ name?: string; email?: string } | undefined>) => {
      state.isAuthenticated = true;
      if (action.payload) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
    },
  },
});

export const { setAuthenticated, setAccountType, loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
