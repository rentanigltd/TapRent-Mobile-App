import authReducer from '@/features/auth/authSlice';
import propertiesReducer from '@/features/properties/propertiesSlice';
import { api } from '@/services/api';
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { AppState, type AppStateStatus } from 'react-native';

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

setupListeners(store.dispatch, (dispatch, { onFocus, onFocusLost }) => {
  const handleAppStateChange = (nextState: AppStateStatus) => {
    if (nextState === 'active') {
      dispatch(onFocus());
    } else if (nextState === 'background' || nextState === 'inactive') {
      dispatch(onFocusLost());
    }
  };
  const subscription = AppState.addEventListener('change', handleAppStateChange);
  return () => {
    subscription.remove();
  };
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
