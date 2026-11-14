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
      invalidatesTags: ['Tenant', 'Landlord'],
    }),

    getTenantApplications: builder.query<ApiResponse<RentApplicationData[]>, void>({
      query: () => '/tenant/applications',
      providesTags: ['Tenant'],
    }),

    getTenantApplicationById: builder.query<ApiResponse<RentApplicationData>, string>({
      query: (application_id) => `/tenant/applications/${application_id}`,
      providesTags: (_res, _err, id) => ['Tenant', { type: 'Tenant', id }],
    }),

    cancelTenantApplication: builder.mutation<ApiResponse<RentApplicationData>, { application_id: string; reason?: string }>({
      query: ({ application_id, reason }) => ({
        //url: `/tenant/applications/${application_id}/cancel`,
        url: `/properties/${application_id}/apply/cancel`,
        method: 'POST',
        body: reason?.trim() ? { reason: reason.trim() } : {},
      }),
      invalidatesTags: (_res, _err, { application_id }) => [
        'Tenant',
        { type: 'Tenant', id: application_id },
        'Landlord',
      ],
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
  useGetTenantApplicationByIdQuery,
  useCancelTenantApplicationMutation,
  useGetActiveTenancyQuery,
} = tenantApi;
