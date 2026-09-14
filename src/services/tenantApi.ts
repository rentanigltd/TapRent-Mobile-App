import { api } from '@/services/api';
import { ApiResponse } from '@/services/authApi';

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone_number: string;
  email: string;
}

export interface GuarantorInfo {
  name: string;
  relationship: string;
  phone_number: string;
  email: string;
  address: string;
  employer: string;
}

export interface TenantProfileData {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: string;
  employment_status?: string;
  monthly_income_range?: string;
  credit_score?: number | string;
  emergency_contact?: EmergencyContact;
  guarantor_info?: GuarantorInfo;
  country?: string;
  state?: string;
  lga?: string;
  id_type?: string;
  id_number?: string;
  avatar_url?: string;
  verification_status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateTenantProfilePayload {
  employment_status?: string;
  monthly_income_range?: string;
  credit_score?: number | string;
  emergency_contact?: EmergencyContact;
  guarantor_info?: GuarantorInfo;
}

export interface RentApplicationPayload {
  move_in_date?: string;
  lease_term_months?: number;
  additional_notes?: string;
}

export interface RentApplicationData {
  id: string;
  property_id: string;
  tenant_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  move_in_date?: string;
  lease_term_months?: number;
  additional_notes?: string;
  created_at: string;
  updated_at: string;
  property?: {
    id: string;
    title: string;
    location: string;
    price: string;
    images?: string[];
  };
}

export interface ActiveTenancyData {
  id: string;
  property_id: string;
  tenant_id: string;
  landlord_id: string;
  start_date: string;
  end_date: string;
  rent_amount: string;
  payment_frequency?: string;
  status: 'active' | 'terminated' | 'expired';
  property?: {
    id: string;
    title: string;
    location: string;
    price: string;
    images?: string[];
  };
  landlord?: {
    id: string;
    full_name: string;
    phone_number: string;
    email: string;
  };
}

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
