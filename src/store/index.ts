import { configureStore, createSlice } from '@reduxjs/toolkit';

// TODO: Replace with real slices as features are built out
// e.g. import authReducer from '@/features/auth/authSlice';

// Minimal stub so Redux doesn't crash on an empty reducer map
const stubSlice = createSlice({ name: '_stub', initialState: {}, reducers: {} });

export const store = configureStore({
  reducer: {
    _stub: stubSlice.reducer,
    // auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
