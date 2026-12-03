export interface UserNotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  data?: any;
  created_at: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  isRead?: boolean;
  type?: string;
  data?: any;
}

export type DevicePlatform = 'android' | 'ios' | 'ipad';

export interface RegisterDevicePayload {
  push_token: string;
  platform: DevicePlatform;
  device_name: string;
  app_version: string;
}

export interface RegisteredDeviceRecord {
  id: string;
  user_id: string;
  device_id?: string;
  push_token: string;
  platform: DevicePlatform | string;
  device_name?: string;
  app_version?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  last_active_at?: string;
}

export interface PushNotificationDataPayload {
  type?: string;
  screen?: string;
  action?: string;
  listing_id?: string;
  property_id?: string;
  conversation_id?: string;
  notification_id?: string;
  deep_link?: string;
  [key: string]: unknown;
}
