import { Palette } from '@/constants/theme';
import { selectIsAuthenticated, selectIsAuthInitialized } from '@/features/auth/authSelectors';
import { setAuthSuccess, setInitialized } from '@/features/auth/authSlice';
import { getAuthSession } from '@/utils/authStorage';
import { getOnboardingCompleted } from '@/utils/onboardingStorage';
import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function Index() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitialized = useSelector(selectIsAuthInitialized);
  const [destination, setDestination] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function checkAuthAndRoute() {
      // 1. If already marked authenticated in Redux
      if (isAuthenticated) {
        if (isMounted) setDestination('/(app)/(tabs)');
        return;
      }

      // 2. Check persistent storage for saved auth session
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
          if (isMounted) setDestination('/(app)/(tabs)');
          return;
        }
      } catch (error) {
        console.error('Error retrieving session in Index:', error);
      }

      // 3. No active session found
      dispatch(setInitialized(true));

      // 4. Check if user already completed onboarding
      try {
        const onboardingDone = await getOnboardingCompleted();
        if (isMounted) {
          if (onboardingDone) {
            setDestination('/(auth)/welcome');
          } else {
            setDestination('/(auth)');
          }
        }
      } catch (error) {
        if (isMounted) setDestination('/(auth)');
      }
    }

    checkAuthAndRoute();

    return () => {
      isMounted = false;
    };
  }, [dispatch, isAuthenticated]);

  if (destination) {
    return <Redirect href={destination as any} />;
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
