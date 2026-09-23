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
      transformResponse: (response: ApiResponse<UserReportItem>) => response.data,
      invalidatesTags: ['Reports'],
    }),

    getMyReports: builder.query<UserReportItem[], void>({
      query: () => '/user/reports',
      transformResponse: (response: ApiResponse<UserReportsResponse | UserReportItem[]>) => {
        if (Array.isArray(response.data)) {
          return response.data;
        }
        return response.data?.reports || [];
      },
      providesTags: ['Reports'],
    }),
  }),
  overrideExisting: false,
});

export const { useSubmitReportMutation, useGetMyReportsQuery } = reportApi;
