import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Define base URL for API endpoints from .env or fallback
const rawBaseUrl =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  'https://rental-backend-mv67.onrender.com/api/v1';

const BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      // Inject Authorization Bearer token if present
      const state = getState() as any;
      const token = state.auth?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Auth', 'Properties', 'Favorites', 'User'],
  endpoints: () => ({}),
});
