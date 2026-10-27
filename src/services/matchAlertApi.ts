import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  CreateMatchAlertPayload,
  MatchAlert,
  MatchAlertFilterOptions,
} from '@/types/matchAlert';

export const matchAlertApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMatchAlerts: builder.query<ApiResponse<MatchAlert[]>, void>({
      query: () => '/tenant/match-alerts',
      providesTags: ['MatchAlerts' as any],
    }),

    getMatchAlertFilterOptions: builder.query<
      ApiResponse<MatchAlertFilterOptions>,
      { listing_type?: string } | void
    >({
      query: (params) => {
        const listingType = params && typeof params === 'object' ? params.listing_type : undefined;
        return {
          url: listingType
            ? `/tenant/match-alerts/filter-options?listing_type=${encodeURIComponent(listingType)}`
            : '/tenant/match-alerts/filter-options',
        };
      },
      providesTags: ['MatchAlerts' as any],
    }),

    createMatchAlert: builder.mutation<ApiResponse<MatchAlert>, CreateMatchAlertPayload>({
      query: (body) => ({
        url: '/tenant/match-alerts',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['MatchAlerts' as any],
    }),

    toggleMatchAlert: builder.mutation<ApiResponse<MatchAlert>, string>({
      query: (id) => ({
        url: `/tenant/match-alerts/${id}/toggle`,
        method: 'PATCH',
      }),
      invalidatesTags: ['MatchAlerts' as any],
    }),

    deleteMatchAlert: builder.mutation<ApiResponse<void>, string>({
      query: (id) => ({
        url: `/tenant/match-alerts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['MatchAlerts' as any],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetMatchAlertsQuery,
  useGetMatchAlertFilterOptionsQuery,
  useCreateMatchAlertMutation,
  useToggleMatchAlertMutation,
  useDeleteMatchAlertMutation,
} = matchAlertApi;

