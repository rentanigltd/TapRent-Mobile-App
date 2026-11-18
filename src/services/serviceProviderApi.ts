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

    searchServiceProviders: builder.query<ApiResponse<any>, { query?: string; category?: string; state?: string } | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.query) queryParams.append('query', params.query);
        if (params?.category) queryParams.append('category', params.category);
        if (params?.state) queryParams.append('state', params.state);
        const qs = queryParams.toString();
        return `/service-providers${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['ServiceProvider'],
    }),

    getServiceProviderById: builder.query<ApiResponse<any>, string>({
      query: (id) => `/service-providers/${id}`,
      providesTags: (result, error, id) => [{ type: 'ServiceProvider', id }],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetServiceProviderProfileQuery,
  useUpdateServiceProviderProfileMutation,
  useClaimFreeTrialMutation,
  useSearchServiceProvidersQuery,
  useGetServiceProviderByIdQuery,
} = serviceProviderApi;
