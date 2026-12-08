import { selectIsAuthenticated } from '@/features/auth/authSelectors';
import { api } from '@/services/api';
import {
  useLazyGetUserDevicesQuery,
  useRegisterUserDeviceMutation,
  useUnregisterUserDeviceMutation,
} from '@/services/notificationApi';
import { PushNotificationDataPayload } from '@/types/notification';
import { registerForPushNotificationAsync } from '@/utils/registerForPushNotifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';

const PUSH_ENABLED_KEY = '@taprent_push_enabled';
const PUSH_DEVICE_ID_KEY = '@taprent_push_device_id';

interface NotificationActionResult {
  ok: boolean;
  message: string;
}

interface NotificationContextType {
  expoPushToken: string | null;
  registeredDeviceId: string | null;
  notification: Notifications.Notification | null;
  lastNotificationData: PushNotificationDataPayload | null;
  isNotificationEnabled: boolean;
  isUpdatingPreference: boolean;
  error: Error | null;
  enablePushNotifications: () => Promise<NotificationActionResult>;
  disablePushNotifications: () => Promise<NotificationActionResult>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function useNotification(): NotificationContextType {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}

function parseNotificationData(raw: unknown): PushNotificationDataPayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  return raw as PushNotificationDataPayload;
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [registeredDeviceId, setRegisteredDeviceId] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);
  const [lastNotificationData, setLastNotificationData] =
    useState<PushNotificationDataPayload | null>(null);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState<boolean>(true);
  const [isPrefsHydrated, setIsPrefsHydrated] = useState<boolean>(false);
  const [isUpdatingPreference, setIsUpdatingPreference] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const [registerDeviceApi] = useRegisterUserDeviceMutation();
  const [triggerGetDevices] = useLazyGetUserDevicesQuery();
  const [unregisterDeviceApi] = useUnregisterUserDeviceMutation();

  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);
  const lastHandledIdentifierRef = useRef<string | null>(null);
  const autoRegisteredSessionRef = useRef<boolean>(false);

  // Hydrate persisted notification preference & registered device ID
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [storedEnabled, storedDeviceId] = await Promise.all([
          AsyncStorage.getItem(PUSH_ENABLED_KEY),
          AsyncStorage.getItem(PUSH_DEVICE_ID_KEY),
        ]);
        if (!active) return;
        if (storedEnabled !== null) {
          setIsNotificationEnabled(storedEnabled === 'true');
        }
        if (storedDeviceId) {
          setRegisteredDeviceId(storedDeviceId);
        }
      } catch {
        // Default to enabled if storage read fails
      } finally {
        if (active) setIsPrefsHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const navigateFromNotificationData = useCallback(
    (payload: PushNotificationDataPayload) => {
      const screen = typeof payload.screen === 'string' ? payload.screen.toLowerCase() : '';
      const type = typeof payload.type === 'string' ? payload.type.toLowerCase() : '';
      const listingId =
        typeof payload.listing_id === 'string'
          ? payload.listing_id
          : typeof payload.property_id === 'string'
            ? payload.property_id
            : undefined;
      const conversationId =
        typeof payload.conversation_id === 'string' ? payload.conversation_id : undefined;
      const notificationId =
        typeof payload.notification_id === 'string' ? payload.notification_id : undefined;

      if (conversationId || type === 'chat' || type === 'message') {
        if (conversationId) {
          router.push({ pathname: '/(app)/message/details', params: { id: conversationId } } as any);
        } else {
          router.push('/(app)/(tabs)/message' as any);
        }
        return;
      }

      if (listingId) {
        router.push({ pathname: '/(app)/property/details', params: { id: listingId } } as any);
        return;
      }

      if (screen === 'my_listings' || type === 'listing_reminder') {
        router.push('/(app)/property/listings' as any);
        return;
      }

      if (screen === 'property_listings' || type === 'new_listing') {
        router.push('/(app)/(tabs)' as any);
        return;
      }

      if (screen === 'profile' || type === 'account_verification') {
        router.push('/(app)/profile' as any);
        return;
      }

      if (notificationId) {
        router.push({ pathname: '/(app)/notification/[id]', params: { id: notificationId } } as any);
        return;
      }

      router.push('/(app)/notifications' as any);
    },
    [router],
  );

  const handleNotificationResponse = useCallback(
    (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const identifier = response.notification.request.identifier;
      if (identifier && lastHandledIdentifierRef.current === identifier) {
        return;
      }
      lastHandledIdentifierRef.current = identifier || String(Date.now());

      const parsed = parseNotificationData(response.notification.request.content.data);
      if (parsed) {
        setLastNotificationData(parsed);
        if (isAuthenticated) {
          setTimeout(() => {
            navigateFromNotificationData(parsed);
          }, 0);
        }
      }
    },
    [isAuthenticated, navigateFromNotificationData],
  );

  const enablePushNotifications = useCallback(async (): Promise<NotificationActionResult> => {
    setIsUpdatingPreference(true);
    setError(null);
    try {
      const reg = await registerForPushNotificationAsync();
      if (reg.status !== 'granted' || !reg.token || !reg.payload) {
        const msg = reg.message || 'Push notifications are not available on this device.';
        return { ok: false, message: msg };
      }

      setExpoPushToken(reg.token);

      if (isAuthenticated) {
        const res = await registerDeviceApi(reg.payload).unwrap();
        const deviceRecordId = res?.data?.id;
        if (deviceRecordId) {
          setRegisteredDeviceId(deviceRecordId);
          await AsyncStorage.setItem(PUSH_DEVICE_ID_KEY, deviceRecordId);
        }
      }

      setIsNotificationEnabled(true);
      await AsyncStorage.setItem(PUSH_ENABLED_KEY, 'true');
      return { ok: true, message: 'Push notifications enabled.' };
    } catch (err: any) {
      const message =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to enable push notifications.';
      setError(new Error(String(message)));
      return { ok: false, message: String(message) };
    } finally {
      setIsUpdatingPreference(false);
    }
  }, [isAuthenticated, registerDeviceApi]);

  const disablePushNotifications = useCallback(async (): Promise<NotificationActionResult> => {
    setIsUpdatingPreference(true);
    setError(null);
    try {
      let targetDeviceId = registeredDeviceId || (await AsyncStorage.getItem(PUSH_DEVICE_ID_KEY));

      if (!targetDeviceId && isAuthenticated) {
        try {
          const devicesRes = await triggerGetDevices().unwrap();
          const devices = Array.isArray(devicesRes?.data) ? devicesRes.data : [];
          const matched = expoPushToken
            ? devices.find((d) => d.push_token === expoPushToken && d.is_active)
            : devices.find((d) => d.is_active);
          targetDeviceId = matched?.id || null;
        } catch {
          // Proceed with local disable if device list lookup fails
        }
      }

      if (targetDeviceId && isAuthenticated) {
        await unregisterDeviceApi(targetDeviceId).unwrap();
      }

      setRegisteredDeviceId(null);
      setIsNotificationEnabled(false);
      await Promise.all([
        AsyncStorage.setItem(PUSH_ENABLED_KEY, 'false'),
        AsyncStorage.removeItem(PUSH_DEVICE_ID_KEY),
      ]);
      return { ok: true, message: 'Push notifications disabled.' };
    } catch (err: any) {
      const message =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to disable push notifications.';
      setError(new Error(String(message)));
      return { ok: false, message: String(message) };
    } finally {
      setIsUpdatingPreference(false);
    }
  }, [expoPushToken, isAuthenticated, registeredDeviceId, triggerGetDevices, unregisterDeviceApi]);

  // Auto-register device token silently once authenticated and push preference is enabled
  useEffect(() => {
    if (!isAuthenticated) {
      autoRegisteredSessionRef.current = false;
      return;
    }
    if (!isPrefsHydrated || !isNotificationEnabled || autoRegisteredSessionRef.current) {
      return;
    }

    autoRegisteredSessionRef.current = true;
    (async () => {
      const reg = await registerForPushNotificationAsync();
      if (reg.status !== 'granted' || !reg.token || !reg.payload) {
        return;
      }
      setExpoPushToken(reg.token);
      try {
        const res = await registerDeviceApi(reg.payload).unwrap();
        if (res?.data?.id) {
          setRegisteredDeviceId(res.data.id);
          await AsyncStorage.setItem(PUSH_DEVICE_ID_KEY, res.data.id);
        }
      } catch (err) {
        console.warn('[PushNotifications] Auto-registration skipped:', err);
      }
    })();
  }, [isAuthenticated, isNotificationEnabled, isPrefsHydrated, registerDeviceApi]);

  // Foreground receipt & tap listeners (including cold-start)
  useEffect(() => {
    notificationListener.current = Notifications.addNotificationReceivedListener((incoming) => {
      setNotification(incoming);
      dispatch(api.util.invalidateTags(['Notifications', 'Conversations']));
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      handleNotificationResponse(response);
    });

    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response) {
          handleNotificationResponse(response);
        }
      })
      .catch(() => {
        // Ignore cold-start lookup errors on unsupported runtimes
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [dispatch, handleNotificationResponse]);

  return (
    <NotificationContext.Provider
      value={{
        expoPushToken,
        registeredDeviceId,
        notification,
        lastNotificationData,
        isNotificationEnabled,
        isUpdatingPreference,
        error,
        enablePushNotifications,
        disablePushNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

