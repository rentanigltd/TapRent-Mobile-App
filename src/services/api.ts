import { setAuthSuccess } from '@/features/auth/authSlice';
import { clearAppSessionAndCache, saveAuthSession } from '@/utils/authStorage';
import { BaseQueryFn, createApi, FetchArgs, fetchBaseQuery, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

const rawBaseUrl = process.env.EXPO_PUBLIC_BASE_URL;
const BASE_URL = rawBaseUrl?.replace(/\/+$/, '');

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as any;
    const token = state.auth?.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  const url = typeof args === 'string' ? args : args.url;
  const isAuthRoute =
    url.startsWith('/auth/') ||
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/refresh') ||
    url.includes('/auth/forgot-password') ||
    url.includes('/auth/reset-password');

  let result = await baseQuery(args, api, extraOptions);

  if (!isAuthRoute && result.error && result.error.status === 401) {
    const state = api.getState() as any;
    const refreshToken = state.auth?.refreshToken;

    if (refreshToken) {
      // Attempt to refresh access token
      const refreshResult = await baseQuery(
        {
          url: '/auth/refresh',
          method: 'POST',
          body: { refresh_token: refreshToken },
        },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        const refreshData = refreshResult.data as any;
        const newAccessToken = refreshData?.data?.access_token || refreshData?.data?.token;
        const newRefreshToken = refreshData?.data?.refresh_token || refreshToken;
        const userPayload = refreshData?.data?.user || state.auth?.user;

        if (newAccessToken) {
          api.dispatch(
            setAuthSuccess({
              token: newAccessToken,
              refresh_token: newRefreshToken,
              user: userPayload,
            })
          );
          await saveAuthSession({
            token: newAccessToken,
            refreshToken: newRefreshToken,
            user: userPayload,
          });
          // Retry initial request with new token
          result = await baseQuery(args, api, extraOptions);
        } else {
          await clearAppSessionAndCache(api.dispatch);
        }
      } else {
        await clearAppSessionAndCache(api.dispatch);
      }
    } else {
      await clearAppSessionAndCache(api.dispatch);
    }
  }

  if (result.error && result.error.status === 'PARSING_ERROR') {
    const rawData = typeof result.error.data === 'string' ? result.error.data.trim() : '';
    const originalStatus = result.error.originalStatus;
    const is404 = originalStatus === 404 || rawData.toLowerCase().includes('page not found');

    const cleanMessage = is404
      ? 'The requested endpoint is not available on the server (404 Not Found).'
      : rawData && rawData.length < 120 && !rawData.includes('<html')
      ? rawData
      : `Server returned an unexpected response (${originalStatus || 'Non-JSON'}).`;

    result = {
      error: {
        status: result.error.status,
        originalStatus,
        data: {
          success: false,
          error: cleanMessage,
          message: cleanMessage,
        },
        error: cleanMessage,
      } as any,
    };
  }

  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth',
    'Properties',
    'Favorites',
    'User',
    'Tenant',
    'Landlord',
    'Agent',
    'ServiceProvider',
    'Inspections',
    'Notifications',
    'Conversations',
    'MatchAlerts',
    'Billing',
    'Reports',
    'Reviews',
    'Jobs',
    'Banks',
    'BankAccounts',
    'Referrals',
    'Wallet',
    'Ledger',
  ],
  endpoints: () => ({}),
});
