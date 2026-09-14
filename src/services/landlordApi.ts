import { api } from '@/services/api';
import { ApiResponse } from '@/services/authApi';
import { EmergencyContact, GuarantorInfo } from '@/services/tenantApi';

export interface LandlordProfileData {
  id: string;
  user_id: string;
  company_name?: string;
  tax_id?: string;
  is_corporate?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateLandlordProfilePayload {
  company_name?: string;
  tax_id?: string;
  is_corporate?: boolean;
}

export interface LandlordDashboardData {
  total_properties: number;
  active_tenancies: number;
  total_revenue: number;
  pending_applications: number;
  recent_activities?: Array<{
    id: string;
    description: string;
    created_at: string;
  }>;
}

export interface LandlordApplicationItem {
  id: string;
  property_id: string;
  tenant_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  move_in_date?: string;
  lease_term_months?: number;
  additional_notes?: string;
  created_at: string;
  updated_at: string;
  tenant?: {
    id: string;
    full_name: string;
    email: string;
    phone_number: string;
    employment_status?: string;
    monthly_income_range?: string;
    credit_score?: number | string;
    emergency_contact?: EmergencyContact;
    guarantor_info?: GuarantorInfo;
  };
  property?: {
    id: string;
    title: string;
    location: string;
    price: string;
  };
}

export interface LandlordTenantItem {
  id: string;
  tenancy_id: string;
  property_id: string;
  tenant_name: string;
  email: string;
  phone_number: string;
  rent_amount: string;
  start_date: string;
  end_date: string;
  status: 'active' | 'terminated' | 'expired';
  property_title: string;
}

export interface AssignOfflineTenantPayload {
  tenant_name: string;
  phone_number: string;
  email: string;
  start_date: string;
  end_date: string;
  rent_amount: string;
}

export interface CreateBatchSlotsPayload {
  slots: Array<{
    date: string;
    start_time: string;
    end_time: string;
    max_attendees?: number;
  }>;
}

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
      providesTags: ['Landlord'],
    }),

    acceptApplication: builder.mutation<ApiResponse<void>, string>({
      query: (application_id) => ({
        url: `/landlord/applications/${application_id}/accept`,
        method: 'POST',
      }),
      invalidatesTags: ['Landlord'],
    }),

    rejectApplication: builder.mutation<ApiResponse<void>, { application_id: string; reason?: string }>({
      query: ({ application_id, reason }) => ({
        url: `/landlord/applications/${application_id}/reject`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['Landlord'],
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
      invalidatesTags: ['Landlord'],
    }),

    assignOfflineTenant: builder.mutation<ApiResponse<void>, { property_id: string; body: AssignOfflineTenantPayload }>({
      query: ({ property_id, body }) => ({
        url: `/landlord/properties/${property_id}/tenants/assign`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Landlord'],
    }),

    createInspectionSlotsBatch: builder.mutation<ApiResponse<void>, { property_id: string; body: CreateBatchSlotsPayload }>({
      query: ({ property_id, body }) => ({
        url: `/properties/${property_id}/inspection-slots/batch`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inspections'],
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
  useCreateInspectionSlotsBatchMutation,
} = landlordApi;
