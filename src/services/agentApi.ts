import { api } from '@/services/api';
import { AgentProfileData, UpdateAgentProfilePayload } from '@/types/agent';
import { ApiResponse } from '@/types/authApi';

export const agentApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAgentProfile: builder.query<ApiResponse<AgentProfileData>, void>({
      query: () => '/agent/profile',
      providesTags: ['Agent', 'User'],
    }),

    updateAgentProfile: builder.mutation<ApiResponse<AgentProfileData>, UpdateAgentProfilePayload>({
      query: (payload) => ({
        url: '/agent/profile',
        method: 'PUT',
        body: payload,
      }),
      invalidatesTags: ['Agent', 'User'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetAgentProfileQuery,
  useUpdateAgentProfileMutation,
} = agentApi;
