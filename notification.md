// NotificationContext.tsx:
import { registerForPushNotificationAsync } from "@/utils/registerForPushNotificationAsync"
import * as Notifications from "expo-notifications"
import { createContext, ReactNode, useContext, useEffect, useRef, useState } from "react"
import { useMMKVBoolean } from "react-native-mmkv"

interface NotificationContextType {
  expoPushToken: string | null
  notification: Notifications.Notification | null
  error: Error | null
  data: string | null
  isNotificationEnabled: boolean | undefined
  setIsNotificationEnabled: (value: boolean) => void
  getExpoPushToken: () => Promise<string | null>
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export const useNotification = () => {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error("useNotification must be used within a NotificationProvider")
  }
  return context
}

interface NotificationProviderProps {
  children: ReactNode
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null)
  const [notification, setNotification] = useState<Notifications.Notification | null>(null)
  const [data, setData] = useState<string | null>(null)
  const [error, setError] = useState<Error | null>(null)

  // ✅ Store user's notification preference
  const [isNotificationEnabled, setIsNotificationEnabled] = useMMKVBoolean(
    "NotificationProvider.isEnabled"
  )

  const notificationListener = useRef<Notifications.EventSubscription | null>(null)
  const responseListener = useRef<Notifications.EventSubscription | null>(null)
  const notificationHandled = useRef(false) // prevent double-handling

  // ✅ Function to get Expo push token
  const getExpoPushToken = async (): Promise<string | null> => {
    try {
      const token = await registerForPushNotificationAsync()
      setExpoPushToken(token ?? null)
      return token ?? null
    } catch (err) {
      setError(err as Error)
      return null
    }
  }

  useEffect(() => {
    // ✅ Handle foreground notifications
    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      console.log(
        "🔔 Notification Received while app is running",
        notification.request.content.data,
      )
      setNotification(notification)
    })

    // ✅ Handle taps from background/foreground
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      if (notificationHandled.current) return
      notificationHandled.current = true

      const data = JSON.parse(JSON.stringify(response.notification.request.content.data, null, 2))

      console.log("🔁 Notification tapped (background/foreground):", data)
      // Set timeout to avoid state update during render
      setTimeout(() => {
        setData(data)
      }, 0)
    })

    // ✅ Handle taps from cold-start
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response && !notificationHandled.current) {
        notificationHandled.current = true

        const data = JSON.parse(JSON.stringify(response.notification.request.content.data, null, 2))
        setData(data)
      }
    })

    // Cleanup listeners on unmount
    return () => {
      notificationListener.current?.remove()
      responseListener.current?.remove()
    }
  }, [])

  return (
    <NotificationContext.Provider
      value={{
        expoPushToken,
        notification,
        error,
        data,
        isNotificationEnabled,
        setIsNotificationEnabled,
        getExpoPushToken,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}


// registerForPushNotificationAsync.ts: 


import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';


export async function registerForPushNotificationAsync() {

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
      showBadge: true,
      enableVibrate: true,
    });
  }

  if (Device.isDevice || Platform.OS === 'ios') {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Only ask if permissions have not already been determined, because
    // iOS won't necessarily prompt the user a second time.
    if (existingStatus !== 'granted') {
      // Android remote notification permissions are granted during the app
      // install, so this will only ask on iOS.
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    // Stop here if the user did not grant permissions
    if (finalStatus !== 'granted') {
      alert('Failed to get push token for push notification!');
      return;
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    if (!projectId) {
      alert('Project ID not found. Push notifications will not work.');
      return;
    }

    try {
      // Add a slight delay to ensure network is fully established
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Get the token with explicit logging for better diagnostics
      console.log('🔄 Attempting to fetch Expo Push Token for Project ID:', projectId);
      
      const tokenResponse = await Notifications.getExpoPushTokenAsync({ 
        projectId,
      });

      const token = tokenResponse.data;

      // If using Firebase, make sure to add the token to your database
      console.log('✅ Expo Push Token successfully fetched:', token);

      return token;

    } catch (error: any) {
      console.error('❌ CRITICAL: Error fetching push token', {
        message: error.message,
        code: error.code,
        details: error.details,
        stack: error.stack
      });

      // Special check for common Expo errors
      if (error.message?.includes('Network request failed')) {
        console.warn('⚠️ Network Issue: The app cannot reach Expo servers. Check your wifi/data and ensuring the device is NOT on a VPN.');
      }
      
      alert('Error getting a token for push notification!');
      return;
    }
  } else {
    alert('Must use physical device for Push Notifications');
  }
}

PushNotification.tsx:
import { COLORS } from '@/constants/theme';
import { useModal } from '@/context/ModalContext';
import { useNotification } from '@/context/NotificationsContext';
import { useRegisterForPushNotificationMutation, useUnSubscribeForPushNotificationMutation } from '@/service/endpoints/notification';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';


const PushNotification = () => {
  const { showSuccess, showError, showInfo, showProcessing} = useModal()
  const {
    expoPushToken,
    isNotificationEnabled,
    setIsNotificationEnabled,
    getExpoPushToken
  } = useNotification()

  const [registerMutation, { isLoading: isRegistering }] =
    useRegisterForPushNotificationMutation()
  const [unsubscribeMutation, { isLoading: isUnsubscribing }] =
    useUnSubscribeForPushNotificationMutation()

  const handleNotifications = async (value: boolean) => {
    try {
      if (value) {
        // ✅ STEP 1: Get Expo push token (only when user toggles ON)
        const token = await getExpoPushToken()

        if (!token) {
          showError("Push notifications not available. Please check your notification permissions")
          return
        }

        // ✅ STEP 2: Register with backend
        await registerMutation({ token }).unwrap()
        setIsNotificationEnabled(true)
        showSuccess("Push notifications enabled")
      } else {
        showProcessing()

        // ✅ STEP 1: Re-fetch the token (don't rely on in-memory state which can be null after restart)
        const token = expoPushToken ?? await getExpoPushToken()

        if (!token) {
          showError("Push notifications not available. Please check your notification permissions")
          return
        }

        // ✅ STEP 2: Unregister from backend using the resolved token
        await unsubscribeMutation({ token }).unwrap()
        setIsNotificationEnabled(false)
        showSuccess("Push notifications disabled")
      }
    } catch (error: any) {
      showError(error?.data?.message || "Failed to update notifications")
      console.error("Notification toggle error:", error)
    }
  }



  return (
    <View style={styles.sectionItem}>
      <View style={styles.sectionIcon}>
        {!isNotificationEnabled ? (
          <MaterialIcons name="notifications-off" size={20} color="black" />
        ) : (
          <MaterialIcons name="notifications-on" size={20} color="black" />
        )}
        <Text style={styles.sectionText}>
          Push Notifications
        </Text>
      </View>
      <Switch
        style={{
          transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
        }}
        trackColor={{
          false: COLORS.grey300,
          true: COLORS.primary,
        }}
        thumbColor={
          isNotificationEnabled
            ? COLORS.white
            : COLORS.white
        }
        ios_backgroundColor={COLORS.white}
        onValueChange={handleNotifications}
        value={isNotificationEnabled ?? false}
        disabled={isRegistering || isUnsubscribing}
      />
    </View>
  )
}

export default PushNotification

const styles = StyleSheet.create({
      section: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 20,
    borderRadius: 5,
  },
  sectionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomColor: "#eee",
  },

  sectionTitle: {
    fontSize: 16,
    fontFamily: "P500",
    paddingHorizontal: 10,
  },

  sectionIcon: {
    paddingHorizontal: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionText: {
    fontSize: 14,
    fontFamily: "P400",
    paddingHorizontal: 8,
  },
  sectionSwitch: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
  },
})


 
app/_layout,tsx:
import * as Notifications from 'expo-notifications';
import { NotificationProvider } from '@/context/NotificationsContext';


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
    priority: Notifications.AndroidNotificationPriority.MAX,
  }),
})


return(


        <Provider store={store}>
          <NotificationProvider>
      <BiometricProvider>
        <AuthSessionInitializer />
        <GestureHandlerRootView style={{ flex: 1 }}>
          <ToastProvider
            defaultPosition="top"
            topOffset={60}
            maxToasts={4}
            theme={{
              colors: {
                background: Palette.primary.darkGreen,
                success: Palette.primary.forestGreen,
                error: Palette.semantic.error,
                info: Palette.primary.forestGreen,
              },
              fontFamily: "P400",
            }}
          >
            <ThemeProvider value={DefaultTheme}>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(app)" />
                <Stack.Screen name="+not-found" />
              </Stack>
              <AnimatedSplashOverlay />
            </ThemeProvider>
          </ToastProvider>
        </GestureHandlerRootView>
      </BiometricProvider>
        </NotificationProvider>
    </Provider>
  );
)