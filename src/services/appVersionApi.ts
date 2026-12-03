import { api } from '@/services/api';
import type { AppVersionApiResponse } from '@/types/appVersion';

export const appVersionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * GET /app-version (Public — no auth required)
     * Returns platform-wide app version configuration, force_update flag,
     * release_notes, and iOS/Android store URLs.
     */
    getAppVersion: builder.query<AppVersionApiResponse, void>({
      query: () => ({
        url: '/app-version',
        method: 'GET',
      }),
    }),
  }),
  overrideExisting: false,
});

export const { useGetAppVersionQuery, useLazyGetAppVersionQuery } = appVersionApi;

