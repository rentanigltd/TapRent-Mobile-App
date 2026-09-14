import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { GeneralUserProfileData, TenantProfileResponseData, UpdateGeneralKycPayload, UpdateTenantProfilePayload, UserKycInfo } from '@/types/user';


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
