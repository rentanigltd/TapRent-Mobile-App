import { api } from '@/services/api';
import {
  ApiResponse,
  ForgotPasswordPayload,
  ForgotPasswordResponseData,
  LoginPayload,
  LoginResponseData,
  LogoutPayload,
  RegisterPayload,
  RegisterResponseData,
  ResetPasswordPayload,
  RestoreAccountPayload,
  RestoreAccountResponseData,
  SendPhoneOtpPayload,
  SendPhoneOtpResponseData,
  TenantProfileData,
  VerifyForgotPasswordOtpPayload,
  VerifyForgotPasswordOtpResponseData,
  VerifyPhoneOtpPayload,
  VerifyPhoneOtpResponseData,
} from '@/types/authApi';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<LoginResponseData>, LoginPayload>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth', 'User', 'Documents'],
    }),

    register: builder.mutation<ApiResponse<RegisterResponseData>, RegisterPayload>({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      invalidatesTags: ['Auth', 'User', 'Documents'],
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

    forgotPassword: builder.mutation<ApiResponse<ForgotPasswordResponseData>, ForgotPasswordPayload>({
      query: (data) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body: data,
      }),
    }),

    verifyForgotPasswordOtp: builder.mutation<ApiResponse<VerifyForgotPasswordOtpResponseData>, VerifyForgotPasswordOtpPayload>({
      query: (data) => ({
        url: '/auth/forgot-password/verify-otp',
        method: 'POST',
        body: data,
      }),
    }),

    resetPassword: builder.mutation<ApiResponse<{ message?: string }>, ResetPasswordPayload>({
      query: (data) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: data,
      }),
    }),

    restoreAccount: builder.mutation<ApiResponse<RestoreAccountResponseData>, RestoreAccountPayload>({
      query: (credentials) => ({
        url: '/auth/restore-account',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth', 'User', 'Documents'],
    }),

    logout: builder.mutation<ApiResponse<void>, LogoutPayload | void>({
      query: (payload) => ({
        url: '/auth/logout',
        method: 'POST',
        body: payload || {},
      }),
      invalidatesTags: ['Auth', 'User', 'Documents'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useRestoreAccountMutation,
  useVerifyPhoneOtpMutation,
  useSendPhoneOtpMutation,
  useSendPublicEmailOtpMutation,
  useVerifyPublicEmailOtpMutation,
  useGetTenantProfileQuery,
  useForgotPasswordMutation,
  useVerifyForgotPasswordOtpMutation,
  useResetPasswordMutation,
  useLogoutMutation,
} = authApi;


