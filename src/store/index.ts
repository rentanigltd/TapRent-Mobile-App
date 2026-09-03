import { configureStore } from '@reduxjs/toolkit';

// TODO: Add real slices here as features are built out
// e.g. import authReducer from '@/features/auth/authSlice';

export const store = configureStore({
  reducer: {
    // auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
