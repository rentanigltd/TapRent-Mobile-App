import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  RegisterDevicePayload,
  RegisteredDeviceRecord,
  UserNotificationItem,
} from '@/types/notification';

export const notificationApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<ApiResponse<UserNotificationItem[]>, void>({
      query: () => '/notifications',
      providesTags: ['Notifications'],
    }),

    markNotificationRead: builder.mutation<ApiResponse<void>, string>({
      query: (notification_id) => ({
        url: `/notifications/${notification_id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),

    markAllNotificationsRead: builder.mutation<ApiResponse<void>, void>({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),

    registerUserDevice: builder.mutation<ApiResponse<RegisteredDeviceRecord>, RegisterDevicePayload>({
      query: (payload) => ({
        url: '/user/devices',
        method: 'POST',
        body: payload,
      }),
    }),

    getUserDevices: builder.query<ApiResponse<RegisteredDeviceRecord[]>, void>({
      query: () => '/user/devices',
    }),

    unregisterUserDevice: builder.mutation<ApiResponse<{ device_id?: string; is_active?: boolean }>, string>({
      query: (deviceId) => ({
        url: `/user/devices/${deviceId}`,
        method: 'DELETE',
      }),
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useRegisterUserDeviceMutation,
  useGetUserDevicesQuery,
  useLazyGetUserDevicesQuery,
  useUnregisterUserDeviceMutation,
} = notificationApi;
