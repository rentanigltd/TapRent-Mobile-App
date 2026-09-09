import { api } from '@/services/api';

export interface LoginRequest {
  emailOrPhone: string;
  password?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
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

export interface AuthResponse {
  token: string;
  user: RegisteredUser;
}

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginRequest>({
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

    resetPassword: builder.mutation<{ message: string }, { email?: string; phoneNumber?: string; newPassword?: string }>({
      query: (data) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useVerifyPhoneOtpMutation,
  useResetPasswordMutation,
} = authApi;

