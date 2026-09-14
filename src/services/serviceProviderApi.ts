import { api } from '@/services/api';
import { ApiResponse } from '@/services/authApi';

export interface ServiceProviderProfileData {
  id: string;
  user_id: string;
  trade_category?: string;
  business_name?: string;
  hourly_rate?: string | number;
  rating?: number;
  verification_status?: string;
  completed_jobs_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateServiceProviderProfilePayload {
  trade_category?: string;
  business_name?: string;
  hourly_rate?: string | number;
}

export interface ServiceJobItem {
  id: string;
  title: string;
  description: string;
  property_location: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  requested_by: string;
  created_at: string;
}

export const serviceProviderApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getServiceProviderProfile: builder.query<ApiResponse<ServiceProviderProfileData>, void>({
      query: () => '/service-provider/profile',
      providesTags: ['ServiceProvider', 'User'],
    }),

    updateServiceProviderProfile: builder.mutation<ApiResponse<ServiceProviderProfileData>, UpdateServiceProviderProfilePayload>({
      query: (payload) => ({
        url: '/service-provider/profile',
        method: 'PUT',
        body: payload,
      }),
      invalidatesTags: ['ServiceProvider', 'User'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetServiceProviderProfileQuery,
  useUpdateServiceProviderProfileMutation,
} = serviceProviderApi;
