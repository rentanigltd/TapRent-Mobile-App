import authReducer from '@/features/auth/authSlice';
import propertiesReducer from '@/features/properties/propertiesSlice';
import { api } from '@/services/api';
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    properties: propertiesReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        warnAfter: 200,
        ignoredActions: ['persist/PERSIST', 'api/executeMutation/fulfilled'],
      },
      immutableCheck: {
        warnAfter: 200,
      },
    }).concat(api.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
