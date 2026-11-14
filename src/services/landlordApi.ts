import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { DirectoryPaginatedResponse, LandlordSearchQuery, PublicLandlordProfile } from '@/types/directory';
import {
  AssignOfflineTenantPayload,
  BatchSlotsResponseData,
  CreateBatchSlotsPayload,
  CreateSingleSlotPayload,
  LandlordApplicationItem,
  LandlordDashboardData,
  LandlordProfileData,
  LandlordTenantItem,
  SingleSlotResponseData,
  UpdateLandlordProfilePayload,
} from '@/types/landlord';


export const landlordApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getLandlordProfile: builder.query<ApiResponse<LandlordProfileData>, void>({
      query: () => '/landlord/profile',
      providesTags: ['Landlord', 'User'],
    }),

    updateLandlordProfile: builder.mutation<ApiResponse<LandlordProfileData>, UpdateLandlordProfilePayload>({
      query: (payload) => ({
        url: '/landlord/profile',
        method: 'PUT',
        body: payload,
      }),
      invalidatesTags: ['Landlord', 'User'],
    }),

    getLandlordDashboard: builder.query<ApiResponse<LandlordDashboardData>, void>({
      query: () => '/landlord/dashboard',
      providesTags: ['Landlord'],
    }),

    getLandlordApplications: builder.query<ApiResponse<LandlordApplicationItem[]>, void>({
      query: () => '/landlord/applications',
      providesTags: ['Landlord'],
    }),

    getApplicationDetails: builder.query<ApiResponse<LandlordApplicationItem>, string>({
      query: (application_id) => `/landlord/applications/${application_id}`,
      providesTags: (_res, _err, id) => ['Landlord', { type: 'Landlord', id }],
    }),

    acceptApplication: builder.mutation<ApiResponse<void>, string>({
      query: (application_id) => ({
        url: `/landlord/applications/${application_id}/accept`,
        method: 'POST',
      }),
      invalidatesTags: (_res, _err, id) => [
        'Landlord',
        { type: 'Landlord', id },
        'Tenant',
        'Properties',
      ],
    }),

    rejectApplication: builder.mutation<ApiResponse<void>, { application_id: string; reason?: string }>({
      query: ({ application_id, reason }) => ({
        url: `/landlord/applications/${application_id}/reject`,
        method: 'POST',
        body: { reason: reason?.trim() ? reason.trim() : 'Application declined by landlord' },
      }),
      invalidatesTags: (_res, _err, { application_id }) => [
        'Landlord',
        { type: 'Landlord', id: application_id },
        'Tenant',
      ],
    }),

    getLandlordTenants: builder.query<ApiResponse<LandlordTenantItem[]>, void>({
      query: () => '/landlord/tenants',
      providesTags: ['Landlord'],
    }),

    getTenancyHistory: builder.query<ApiResponse<LandlordTenantItem[]>, string>({
      query: (property_id) => `/landlord/properties/${property_id}/tenants/history`,
      providesTags: ['Landlord'],
    }),

    terminateTenancy: builder.mutation<ApiResponse<void>, { tenancy_id: string; reason?: string }>({
      query: ({ tenancy_id, reason }) => ({
        url: `/landlord/tenancies/${tenancy_id}/terminate`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['Landlord', 'Tenant', 'Properties'],
    }),

    assignOfflineTenant: builder.mutation<ApiResponse<void>, { property_id: string; body: AssignOfflineTenantPayload }>({
      query: ({ property_id, body }) => {
        const tenantIdentifier =
          body.tenant_identifier ||
          body.email ||
          body.phone_number ||
          body.tenant_name ||
          '';

        const rentNum =
          typeof body.rent_amount === 'number'
            ? body.rent_amount
            : Number(String(body.rent_amount || '0').replace(/[^0-9]/g, '')) || 0;

        const normalizedBody = {
          tenant_identifier: tenantIdentifier,
          start_date: body.start_date,
          end_date: body.end_date,
          rent_amount: rentNum,
          payment_frequency: body.payment_frequency || 'annually',
          ...(body.caution_fee !== undefined ? { caution_fee: body.caution_fee } : {}),
          ...(body.service_charge !== undefined ? { service_charge: body.service_charge } : {}),
        };

        return {
          url: `/landlord/properties/${property_id}/tenants/assign`,
          method: 'POST',
          body: normalizedBody,
        };
      },
      invalidatesTags: ['Landlord', 'Tenant', 'Properties'],
    }),

    createInspectionSlot: builder.mutation<ApiResponse<SingleSlotResponseData>, { property_id: string; body: CreateSingleSlotPayload }>({
      query: ({ property_id, body }) => ({
        url: `/properties/${property_id}/inspection-slots`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inspections'],
    }),

    createInspectionSlotsBatch: builder.mutation<ApiResponse<BatchSlotsResponseData>, { property_id: string; body: CreateBatchSlotsPayload }>({
      query: ({ property_id, body }) => ({
        url: `/properties/${property_id}/inspection-slots/batch`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inspections', 'Properties'],
    }),

    searchLandlords: builder.query<ApiResponse<DirectoryPaginatedResponse<PublicLandlordProfile>>, LandlordSearchQuery | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.query) queryParams.append('query', params.query);
        if (params?.page) queryParams.append('page', String(params.page));
        if (params?.limit) queryParams.append('limit', String(params.limit));
        const queryString = queryParams.toString();
        return `/landlords/search${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: ['Landlord'],
    }),

    getLandlordPublicProfile: builder.query<ApiResponse<PublicLandlordProfile>, string>({
      query: (landlord_id) => `/landlords/${landlord_id}`,
      providesTags: ['Landlord'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetLandlordProfileQuery,
  useUpdateLandlordProfileMutation,
  useGetLandlordDashboardQuery,
  useGetLandlordApplicationsQuery,
  useGetApplicationDetailsQuery,
  useAcceptApplicationMutation,
  useRejectApplicationMutation,
  useGetLandlordTenantsQuery,
  useGetTenancyHistoryQuery,
  useTerminateTenancyMutation,
  useAssignOfflineTenantMutation,
  useCreateInspectionSlotMutation,
  useCreateInspectionSlotsBatchMutation,
  useSearchLandlordsQuery,
  useGetLandlordPublicProfileQuery,
} = landlordApi;

