import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  GeneralUserProfileData,
  SendUserEmailOtpPayload,
  SendUserPhoneOtpPayload,
  TenantProfileResponseData,
  UpdateGeneralKycPayload,
  UpdateTenantProfilePayload,
  UserKycInfo,
  VerifyUserEmailOtpPayload,
  VerifyUserPhoneOtpPayload,
} from '@/types/user';


export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUserProfile: builder.query<ApiResponse<GeneralUserProfileData>, void>({
      query: () => '/user/profile',
      providesTags: ['User'],
    }),

    updateGeneralKyc: builder.mutation<ApiResponse<UserKycInfo>, UpdateGeneralKycPayload>({
      query: (payload) => ({
        url: '/user/profile',
        method: 'PATCH',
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

    switchRole: builder.mutation<ApiResponse<any>, { target_role: string; password?: string }>({
      query: (payload) => ({
        url: '/user/switch-role',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['User', 'Auth'],
    }),

    deleteUserAccount: builder.mutation<ApiResponse<void>, { password?: string; reason?: string } | void>({
      query: (body) => ({
        url: '/user/account',
        method: 'DELETE',
        body: body || {},
      }),
      invalidatesTags: ['User', 'Auth'],
    }),

    sendUserEmailOtp: builder.mutation<ApiResponse<{ email: string; expires_in_seconds: number; debug_otp?: string }>, SendUserEmailOtpPayload | void>({
      query: (payload) => ({
        url: '/user/email/send-otp',
        method: 'POST',
        body: payload || {},
      }),
    }),

    verifyUserEmailOtp: builder.mutation<ApiResponse<{ is_email_verified?: boolean }>, VerifyUserEmailOtpPayload>({
      query: (payload) => ({
        url: '/user/email/verify-otp',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['User'],
    }),

    sendUserPhoneOtp: builder.mutation<ApiResponse<{ phone_number: string; expires_in_seconds: number; debug_otp?: string }>, SendUserPhoneOtpPayload | void>({
      query: (payload) => ({
        url: '/user/phone/send-otp',
        method: 'POST',
        body: payload || {},
      }),
    }),

    verifyUserPhoneOtp: builder.mutation<ApiResponse<{ is_phone_verified?: boolean }>, VerifyUserPhoneOtpPayload>({
      query: (payload) => ({
        url: '/user/phone/verify-otp',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['User'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetUserProfileQuery,
  useUpdateGeneralKycMutation,
  useUpdateTenantProfileMutation,
  useUpdateActiveRoleMutation,
  useSwitchRoleMutation,
  useDeleteUserAccountMutation,
  useSendUserEmailOtpMutation,
  useVerifyUserEmailOtpMutation,
  useSendUserPhoneOtpMutation,
  useVerifyUserPhoneOtpMutation,
} = userApi;

