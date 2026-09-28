import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { ClaimTrialResponseData, ServiceProviderProfileData, UpdateServiceProviderProfilePayload } from '@/types/service-provider';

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

    claimFreeTrial: builder.mutation<ApiResponse<ClaimTrialResponseData>, void>({
      query: () => ({
        url: '/service-provider/trial/claim',
        method: 'POST',
      }),
      invalidatesTags: ['ServiceProvider', 'User'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetServiceProviderProfileQuery,
  useUpdateServiceProviderProfileMutation,
  useClaimFreeTrialMutation,
} = serviceProviderApi;
