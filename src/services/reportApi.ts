import { ReportPayload, UserReportItem, UserReportsResponse } from '@/types/report';
import { api } from './api';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const reportApi = api.injectEndpoints({
  endpoints: (builder) => ({
    submitReport: builder.mutation<UserReportItem, ReportPayload>({
      query: (body) => ({
        url: '/reports',
        method: 'POST',
        body,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      invalidatesTags: ['Reports'],
    }),

    getMyReports: builder.query<UserReportItem[], void>({
      query: () => '/user/reports',
      transformResponse: (response: any) => {
        const payload = response?.data ?? response;
        if (Array.isArray(payload)) {
          return payload;
        }
        return payload?.reports || [];
      },
      providesTags: ['Reports'],
    }),
  }),
  overrideExisting: false,
});

export const { useSubmitReportMutation, useGetMyReportsQuery } = reportApi;
