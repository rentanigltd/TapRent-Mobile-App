import { AnimatedSplashOverlay } from '@/components/animated-icon';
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
import { Provider } from 'react-redux';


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
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(app)" />
            </Stack>
            <AnimatedSplashOverlay />
          </ThemeProvider>
        </ToastProvider>
      </GestureHandlerRootView>
    </Provider>
  );
}

