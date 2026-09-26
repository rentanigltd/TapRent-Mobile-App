import {
  JobApplication,
  JobAuditEvent,
  JobCancelPayload,
  JobCompletePayload,
  JobCreatePayload,
  JobFeedFilterParams,
  JobListing,
  JobsListResponse,
  JobUpdatePayload,
  ProposalRejectPayload,
  ProposalSubmitPayload,
} from '@/types/job';
import { api } from './api';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const jobsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Create Job
    createJob: builder.mutation<JobListing, JobCreatePayload>({
      query: (body) => ({
        url: '/jobs',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      invalidatesTags: ['Jobs'],
    }),

    // Public Job Feed (Artisan Search)
    getJobs: builder.query<JobListing[], JobFeedFilterParams | void>({
      query: (params) => ({
        url: '/jobs',
        params: params || undefined,
      }),
      transformResponse: (res: ApiResponse<JobsListResponse | JobListing[]>) => {
        if (Array.isArray(res.data)) return res.data;
        return res.data?.jobs || [];
      },
      providesTags: ['Jobs'],
    }),

    // Get Job Details
    getJobById: builder.query<JobListing, string>({
      query: (id) => `/jobs/${id}`,
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      providesTags: (_res, _err, id) => [{ type: 'Jobs', id }],
    }),

    // Update Job (Owner only)
    updateJob: builder.mutation<JobListing, { id: string; body: JobUpdatePayload }>({
      query: ({ id, body }) => ({
        url: `/jobs/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      invalidatesTags: (_res, _err, { id }) => [{ type: 'Jobs', id }, 'Jobs'],
    }),

    // My Posted Jobs (Job Poster / Client)
    getMyPostedJobs: builder.query<JobListing[], { status?: string; page?: number; limit?: number } | void>({
      query: (params) => ({
        url: '/user/jobs',
        params: params || undefined,
      }),
      transformResponse: (res: ApiResponse<JobsListResponse | JobListing[]>) => {
        if (Array.isArray(res.data)) return res.data;
        return res.data?.jobs || [];
      },
      providesTags: ['Jobs'],
    }),

    // Delete Draft Job
    deleteJob: builder.mutation<void, string>({
      query: (id) => ({
        url: `/jobs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Jobs'],
    }),

    // Job Lifecycle Actions
    publishJob: builder.mutation<JobListing, string>({
      query: (id) => ({
        url: `/jobs/${id}/publish`,
        method: 'POST',
      }),
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      invalidatesTags: (_res, _err, id) => [{ type: 'Jobs', id }, 'Jobs'],
    }),

    closeApplications: builder.mutation<JobListing, string>({
      query: (id) => ({
        url: `/jobs/${id}/close-applications`,
        method: 'POST',
      }),
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      invalidatesTags: (_res, _err, id) => [{ type: 'Jobs', id }, 'Jobs'],
    }),

    startJob: builder.mutation<JobListing, string>({
      query: (id) => ({
        url: `/jobs/${id}/start`,
        method: 'POST',
      }),
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      invalidatesTags: (_res, _err, id) => [{ type: 'Jobs', id }, 'Jobs'],
    }),

    completeJob: builder.mutation<JobListing, { id: string; body?: JobCompletePayload }>({
      query: ({ id, body }) => ({
        url: `/jobs/${id}/complete`,
        method: 'POST',
        body: body || {},
      }),
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      invalidatesTags: (_res, _err, { id }) => [{ type: 'Jobs', id }, 'Jobs'],
    }),

    cancelJob: builder.mutation<JobListing, { id: string; body: JobCancelPayload }>({
      query: ({ id, body }) => ({
        url: `/jobs/${id}/cancel`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      invalidatesTags: (_res, _err, { id }) => [{ type: 'Jobs', id }, 'Jobs'],
    }),

    getJobEvents: builder.query<JobAuditEvent[], string>({
      query: (id) => `/jobs/${id}/events`,
      transformResponse: (res: ApiResponse<JobAuditEvent[]>) => res.data || [],
      providesTags: (_res, _err, id) => [{ type: 'Jobs', id }],
    }),

    // Proposals & Applications
    submitProposal: builder.mutation<JobApplication, { jobId: string; body: ProposalSubmitPayload }>({
      query: ({ jobId, body }) => ({
        url: `/jobs/${jobId}/applications`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiResponse<JobApplication>) => res.data,
      invalidatesTags: (_res, _err, { jobId }) => [{ type: 'Jobs', id: jobId }, 'Jobs'],
    }),

    getJobApplications: builder.query<JobApplication[], string>({
      query: (jobId) => `/jobs/${jobId}/applications`,
      transformResponse: (res: ApiResponse<JobApplication[]>) => res.data || [],
      providesTags: (_res, _err, jobId) => [{ type: 'Jobs', id: jobId }],
    }),

    getApplicationDetails: builder.query<JobApplication, { jobId: string; appId: string }>({
      query: ({ jobId, appId }) => `/jobs/${jobId}/applications/${appId}`,
      transformResponse: (res: ApiResponse<JobApplication>) => res.data,
      providesTags: (_res, _err, { appId }) => [{ type: 'Jobs', id: appId }],
    }),

    getMySubmittedProposals: builder.query<JobApplication[], void>({
      query: () => '/user/job-applications',
      transformResponse: (res: ApiResponse<JobApplication[]>) => res.data || [],
      providesTags: ['Jobs'],
    }),

    acceptProposal: builder.mutation<JobListing, { jobId: string; appId: string }>({
      query: ({ jobId, appId }) => ({
        url: `/jobs/${jobId}/applications/${appId}/accept`,
        method: 'POST',
      }),
      transformResponse: (res: ApiResponse<JobListing>) => res.data,
      invalidatesTags: (_res, _err, { jobId }) => [{ type: 'Jobs', id: jobId }, 'Jobs'],
    }),

    rejectProposal: builder.mutation<JobApplication, { jobId: string; appId: string; body?: ProposalRejectPayload }>({
      query: ({ jobId, appId, body }) => ({
        url: `/jobs/${jobId}/applications/${appId}/reject`,
        method: 'POST',
        body: body || {},
      }),
      transformResponse: (res: ApiResponse<JobApplication>) => res.data,
      invalidatesTags: (_res, _err, { jobId }) => [{ type: 'Jobs', id: jobId }, 'Jobs'],
    }),

    withdrawProposal: builder.mutation<JobApplication, { jobId: string; appId: string }>({
      query: ({ jobId, appId }) => ({
        url: `/jobs/${jobId}/applications/${appId}/withdraw`,
        method: 'POST',
      }),
      transformResponse: (res: ApiResponse<JobApplication>) => res.data,
      invalidatesTags: (_res, _err, { jobId }) => [{ type: 'Jobs', id: jobId }, 'Jobs'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateJobMutation,
  useGetJobsQuery,
  useGetJobByIdQuery,
  useUpdateJobMutation,
  useGetMyPostedJobsQuery,
  useDeleteJobMutation,
  usePublishJobMutation,
  useCloseApplicationsMutation,
  useStartJobMutation,
  useCompleteJobMutation,
  useCancelJobMutation,
  useGetJobEventsQuery,
  useSubmitProposalMutation,
  useGetJobApplicationsQuery,
  useGetApplicationDetailsQuery,
  useGetMySubmittedProposalsQuery,
  useAcceptProposalMutation,
  useRejectProposalMutation,
  useWithdrawProposalMutation,
} = jobsApi;
