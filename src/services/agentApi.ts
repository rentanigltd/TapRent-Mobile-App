import { api } from '@/services/api';
import { AgentProfileData, UpdateAgentProfilePayload } from '@/types/agent';
import { ApiResponse } from '@/types/authApi';
import { AgentSearchQuery, DirectoryPaginatedResponse, PublicAgentProfile } from '@/types/directory';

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

    searchAgents: builder.query<ApiResponse<DirectoryPaginatedResponse<PublicAgentProfile> | PublicAgentProfile[]>, AgentSearchQuery | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.query) queryParams.append('query', params.query);
        if (params?.state) queryParams.append('state', params.state);
        if (params?.specialty) queryParams.append('specialty', params.specialty);
        if (params?.page) queryParams.append('page', String(params.page));
        if (params?.limit) queryParams.append('limit', String(params.limit));
        const queryString = queryParams.toString();
        return `/agents${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: ['Agent'],
    }),

    getAgentPublicProfile: builder.query<ApiResponse<PublicAgentProfile>, string>({
      query: (agent_id) => `/agents/${agent_id}`,
      providesTags: ['Agent'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetAgentProfileQuery,
  useUpdateAgentProfileMutation,
  useSearchAgentsQuery,
  useGetAgentPublicProfileQuery,
} = agentApi;

