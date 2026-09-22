import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { CreateMatchAlertPayload, MatchAlert } from '@/types/matchAlert';

export const matchAlertApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMatchAlerts: builder.query<ApiResponse<MatchAlert[]>, void>({
      query: () => '/tenant/match-alerts',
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
  useCreateMatchAlertMutation,
  useToggleMatchAlertMutation,
  useDeleteMatchAlertMutation,
} = matchAlertApi;
