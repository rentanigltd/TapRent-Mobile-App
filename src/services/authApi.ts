import { api } from '@/services/api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface UserProfileInfo {
  id?: string;
  user_id?: string;
  country?: string;
  state?: string;
  lga?: string;
  id_type?: string;
  id_number?: string;
  verification_status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LoginUser {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: string;
  referral_code?: string;
  profile?: UserProfileInfo;
  created_at?: string;
  updated_at?: string;
}

export interface LoginResponseData {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
  expires_at?: number;
  user: LoginUser;
}

export interface RegisterPayload {
  password: string;
  confirm_password: string;
  full_name: string;
  phone_number: string;
  email: string;
  role: 'tenant' | 'landlord' | 'service_provider' | 'agent';
  referral_code?: string;
}

export interface RegisteredUser {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: string;
  referral_code?: string;
  created_at?: string;
  updated_at?: string;
}

export interface RegisterResponseData {
  token: string;
  user: RegisteredUser;
}

export interface VerifyPhoneOtpPayload {
  phone_number: string;
  otp: string;
}

export interface VerifyPhoneOtpResponseData {
  is_phone_verified: boolean;
}

export interface SendPhoneOtpPayload {
  phone_number: string;
}

export interface SendPhoneOtpResponseData {
  phone_number?: string;
  expires_in_seconds?: number;
  debug_otp?: string;
}

export interface TenantProfileData {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: string;
  country?: string;
  state?: string;
  lga?: string;
  id_type?: string;
  id_number?: string;
  national_id?: string;
  avatar_url?: string;
  profile_image_url?: string;
  id_image_url?: string;
  id_scan_url?: string;
  verification_status?: string;
  verified_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LogoutPayload {
  refresh_token?: string;
}

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<LoginResponseData>, LoginPayload>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth', 'User'],
    }),

    register: builder.mutation<ApiResponse<RegisterResponseData>, RegisterPayload>({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      invalidatesTags: ['Auth', 'User'],
    }),

    verifyPhoneOtp: builder.mutation<ApiResponse<VerifyPhoneOtpResponseData>, VerifyPhoneOtpPayload>({
      query: (data) => ({
        url: '/auth/phone/verify-otp',
        method: 'POST',
        body: data,
      }),
    }),

    sendPhoneOtp: builder.mutation<ApiResponse<SendPhoneOtpResponseData>, SendPhoneOtpPayload>({
      query: (data) => ({
        url: '/auth/phone/send-otp',
        method: 'POST',
        body: data,
      }),
    }),

    getTenantProfile: builder.query<ApiResponse<TenantProfileData>, void>({
      query: () => '/tenant/profile',
      providesTags: ['User'],
    }),

    resetPassword: builder.mutation<{ message: string }, { email?: string; phoneNumber?: string; newPassword?: string }>({
      query: (data) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: data,
      }),
    }),

    logout: builder.mutation<ApiResponse<void>, LogoutPayload | void>({
      query: (payload) => ({
        url: '/auth/logout',
        method: 'POST',
        body: payload || {},
      }),
      invalidatesTags: ['Auth', 'User'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useVerifyPhoneOtpMutation,
  useSendPhoneOtpMutation,
  useGetTenantProfileQuery,
  useResetPasswordMutation,
  useLogoutMutation,
} = authApi;


