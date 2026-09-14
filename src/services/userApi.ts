import { api } from '@/services/api';
import { ApiResponse } from '@/services/authApi';

export interface UserKycInfo {
  id?: string;
  user_id?: string;
  country?: string;
  state?: string;
  lga?: string;
  id_type?: string;
  id_number?: string;
  id_image_url?: string;
  avatar_url?: string;
  verification_status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ActiveProfileInfo {
  id?: string;
  user_id?: string;
  employment_status?: string;
  monthly_income_range?: string;
  agency_name?: string;
  cac_number?: string;
  experience_years?: number;
  license_number?: string;
  office_address?: Record<string, any>;
  rating?: number;
  company_name?: string;
  is_corporate?: boolean;
  tax_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PersonasInfo {
  has_tenant_profile: boolean;
  has_landlord_profile: boolean;
  has_agent_profile: boolean;
  has_service_provider_profile: boolean;
}

export interface GeneralUserProfileData {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  active_role: 'tenant' | 'landlord' | 'agent' | 'service_provider' | string;
  referral_code?: string;
  is_phone_verified: boolean;
  kyc?: UserKycInfo;
  active_profile?: ActiveProfileInfo;
  personas?: PersonasInfo;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateGeneralKycPayload {
  country?: string;
  state?: string;
  lga?: string;
  id_type?: string; // bvn, nin, international_passport, driver_license
  id_number?: string;
  id_image_url?: string;
  avatar_url?: string;
}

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

export interface UpdateTenantProfilePayload {
  employment_status: string;
  monthly_income_range: string;
  credit_score?: number;
  emergency_contact?: EmergencyContact;
  guarantor_info?: GuarantorInfo;
}

export interface TenantProfileResponseData {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  employment_status?: string;
  monthly_income_range?: string;
  credit_score?: number;
  emergency_contact?: EmergencyContact;
  guarantor_info?: GuarantorInfo;
  created_at?: string;
  updated_at?: string;
}

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUserProfile: builder.query<ApiResponse<GeneralUserProfileData>, void>({
      query: () => '/user/profile',
      providesTags: ['User'],
    }),

    updateGeneralKyc: builder.mutation<ApiResponse<UserKycInfo>, UpdateGeneralKycPayload>({
      query: (payload) => ({
        url: '/user/profile',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['User'],
    }),

    updateTenantProfile: builder.mutation<ApiResponse<TenantProfileResponseData>, UpdateTenantProfilePayload>({
      query: (payload) => ({
        url: '/tenant/profile',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['User'],
    }),

    updateActiveRole: builder.mutation<ApiResponse<GeneralUserProfileData>, { active_role: string }>({
      query: (payload) => ({
        url: '/user/profile',
        method: 'PATCH',
        body: payload,
      }),
      invalidatesTags: ['User'],
    }),

    deleteUserAccount: builder.mutation<ApiResponse<void>, void>({
      query: () => ({
        url: '/user/account',
        method: 'DELETE',
      }),
      invalidatesTags: ['User', 'Auth'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetUserProfileQuery,
  useUpdateGeneralKycMutation,
  useUpdateTenantProfileMutation,
  useUpdateActiveRoleMutation,
  useDeleteUserAccountMutation,
} = userApi;
