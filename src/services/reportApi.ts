import { ReportPayload, UserReportItem } from '@/types/report';
import { api } from './api';

export const reportApi = api.injectEndpoints({
  endpoints: (builder) => ({
    submitReport: builder.mutation<UserReportItem, ReportPayload>({
      query: (body) => {
        // Backend POST /reports strictly accepts: property, user, inspection, service_request
        let normalizedTargetType: 'property' | 'user' | 'inspection' | 'service_request' = 'user';
        if (body.target_type === 'property') {
          normalizedTargetType = 'property';
        } else if (body.target_type === 'inspection') {
          normalizedTargetType = 'inspection';
        } else if (body.target_type === 'service_request') {
          normalizedTargetType = 'service_request';
        } else {
          normalizedTargetType = 'user';
        }

        const normalizedBody = {
          target_type: normalizedTargetType,
          target_id: body.target_id,
          reason_category: body.reason_category || 'other_policy_violation',
          title: body.title || body.reason || 'Safety issue reported',
          description:
            body.description ||
            body.details ||
            body.title ||
            body.reason ||
            'Report submitted via mobile app.',
          attachments: body.attachments || [],
        };

        return {
          url: '/reports',
          method: 'POST',
          body: normalizedBody,
        };
      },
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
