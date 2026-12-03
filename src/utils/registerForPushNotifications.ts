import { DevicePlatform, RegisterDevicePayload } from '@/types/notification';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export interface PushTokenRegistrationResult {
  status: 'granted' | 'denied' | 'unsupported_simulator' | 'error';
  token?: string;
  payload?: RegisterDevicePayload;
  message?: string;
}

const ANDROID_NOTIFICATION_CHANNELS = [
  { id: 'default', name: 'Default Notifications' },
  { id: 'property_updates', name: 'Property Updates' },
  { id: 'general_notifications', name: 'General Announcements' },
  { id: 'messages', name: 'Chat Messages' },
  { id: 'inspections', name: 'Inspection Updates' },
] as const;

export async function ensureAndroidNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Promise.all(
    ANDROID_NOTIFICATION_CHANNELS.map((channel) =>
      Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1A5C3A',
        showBadge: true,
        enableVibrate: true,
        sound: 'default',
      }),
    ),
  );
}

function resolveDevicePlatform(): DevicePlatform {
  if (Platform.OS === 'ios') {
    return Device.deviceType === Device.DeviceType.TABLET ? 'ipad' : 'ios';
  }
  return 'android';
}

function resolveDeviceName(): string {
  return (
    Device.deviceName ||
    Device.modelName ||
    (Platform.OS === 'ios' ? 'iPhone' : 'Android Device')
  );
}

function resolveAppVersion(): string {
  return Constants.expoConfig?.version || '1.0.0';
}

export async function registerForPushNotificationAsync(): Promise<PushTokenRegistrationResult> {
  try {
    await ensureAndroidNotificationChannels();

    if (!Device.isDevice) {
      return {
        status: 'unsupported_simulator',
        message: 'Push notifications require a physical iOS or Android device.',
      };
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return {
        status: 'denied',
        message: 'Notification permissions were not granted. Enable them in device settings.',
      };
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    if (!projectId) {
      return {
        status: 'error',
        message: 'EAS Project ID is missing from app configuration.',
      };
    }

    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenResponse.data;

    const payload: RegisterDevicePayload = {
      push_token: token,
      platform: resolveDevicePlatform(),
      device_name: resolveDeviceName(),
      app_version: resolveAppVersion(),
    };

    return {
      status: 'granted',
      token,
      payload,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to fetch Expo push notification token.';
    console.error('[PushNotifications] Error fetching Expo push token:', error);
    return {
      status: 'error',
      message,
    };
  }
}

