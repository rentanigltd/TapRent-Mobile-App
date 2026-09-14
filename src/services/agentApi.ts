import { api } from '@/services/api';
import { ApiResponse } from '@/services/authApi';

export interface AgentProfileData {
  id: string;
  user_id: string;
  agency_name?: string;
  license_number?: string;
  verification_status?: string;
  assigned_landlords_count?: number;
  managed_properties_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateAgentProfilePayload {
  agency_name?: string;
  license_number?: string;
}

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
