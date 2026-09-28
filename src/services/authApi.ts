import { api } from '@/services/api';
import { ApiResponse, LoginPayload, LoginResponseData, LogoutPayload, RegisterPayload, RegisterResponseData, SendPhoneOtpPayload, SendPhoneOtpResponseData, TenantProfileData, VerifyPhoneOtpPayload, VerifyPhoneOtpResponseData } from '@/types/authApi';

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

    sendPublicEmailOtp: builder.mutation<ApiResponse<{ email: string; expires_in_seconds: number; debug_otp?: string }>, { email: string }>({
      query: (data) => ({
        url: '/auth/email/send-otp',
        method: 'POST',
        body: data,
      }),
    }),

    verifyPublicEmailOtp: builder.mutation<ApiResponse<{ is_email_verified?: boolean }>, { email: string; otp: string }>({
      query: (data) => ({
        url: '/auth/email/verify-otp',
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
  useSendPublicEmailOtpMutation,
  useVerifyPublicEmailOtpMutation,
  useGetTenantProfileQuery,
  useResetPasswordMutation,
  useLogoutMutation,
} = authApi;


