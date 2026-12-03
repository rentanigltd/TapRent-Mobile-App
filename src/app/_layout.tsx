import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { StoreUpdateHandler } from '@/components/app-update/StoreUpdateHandler';
import { Palette } from '@/constants/theme';
import {
  Poppins_300Light,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
  Poppins_900Black
} from "@expo-google-fonts/poppins";
import { ToastProvider } from '@omnitoast/native';
import { store } from '@/store';
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider, useDispatch } from 'react-redux';
import { BiometricProvider } from "@/context/BiometricProvider";
import { NotificationProvider } from "@/context/NotificationContext";
import { setAuthSuccess, setInitialized } from '@/features/auth/authSlice';
import { getAuthSession } from '@/utils/authStorage';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
    priority: Notifications.AndroidNotificationPriority.MAX,
  }),
});

function AuthSessionInitializer() {
  const dispatch = useDispatch();

  useEffect(() => {
    async function restoreSession() {
      try {
        const session = await getAuthSession();
        if (session && session.token) {
          dispatch(
            setAuthSuccess({
              token: session.token,
              refreshToken: session.refreshToken,
              user: session.user,
            })
          );
        } else {
          dispatch(setInitialized(true));
        }
      } catch (error) {
        console.error('Failed to restore auth session:', error);
        dispatch(setInitialized(true));
      }
    }

    restoreSession();
  }, [dispatch]);

  return null;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  // Load fonts
  const [fontsLoaded] = useFonts({
    P300: Poppins_300Light,
    P400: Poppins_400Regular,
    P500: Poppins_500Medium,
    P600: Poppins_600SemiBold,
    P700: Poppins_700Bold,
    P800: Poppins_800ExtraBold,
    P900: Poppins_900Black
  });

  // Keep the splash screen visible while we fetch resources
  useEffect(() => {
    async function prepare() {
      await SplashScreen.preventAutoHideAsync();
    }
    prepare();
  }, []);

  // Hide the splash screen once the fonts are loaded
  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // If fonts are not loaded yet, return null
  if (!fontsLoaded) {
    return null;
  }

  return (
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
                <StoreUpdateHandler />
              </ThemeProvider>
            </ToastProvider>
          </GestureHandlerRootView>
        </BiometricProvider>
      </NotificationProvider>
    </Provider>
  );
}

