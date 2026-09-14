import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { ActiveTenancyData, RentApplicationData, RentApplicationPayload, TenantProfileData, UpdateTenantProfilePayload } from '@/types/tenant';


export const tenantApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getTenantProfile: builder.query<ApiResponse<TenantProfileData>, void>({
      query: () => '/tenant/profile',
      providesTags: ['Tenant', 'User'],
    }),

    updateTenantProfile: builder.mutation<ApiResponse<TenantProfileData>, UpdateTenantProfilePayload>({
      query: (payload) => ({
        url: '/tenant/profile',
        method: 'PUT',
        body: payload,
      }),
      invalidatesTags: ['Tenant', 'User'],
    }),

    applyForRent: builder.mutation<ApiResponse<RentApplicationData>, { property_id: string; body?: RentApplicationPayload }>({
      query: ({ property_id, body }) => ({
        url: `/properties/${property_id}/apply`,
        method: 'POST',
        body: body || {},
      }),
      invalidatesTags: ['Tenant'],
    }),

    getTenantApplications: builder.query<ApiResponse<RentApplicationData[]>, void>({
      query: () => '/tenant/applications',
      providesTags: ['Tenant'],
    }),

    getActiveTenancy: builder.query<ApiResponse<ActiveTenancyData>, void>({
      query: () => '/tenant/tenancies/active',
      providesTags: ['Tenant'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetTenantProfileQuery,
  useUpdateTenantProfileMutation,
  useApplyForRentMutation,
  useGetTenantApplicationsQuery,
  useGetActiveTenancyQuery,
} = tenantApi;
