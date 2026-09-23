import { selectIsAuthenticated, selectIsAuthInitialized } from '@/features/auth/authSelectors';
import { Redirect, Stack } from 'expo-router';
import { useSelector } from 'react-redux';

export default function AuthLayout() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitialized = useSelector(selectIsAuthInitialized);

  if (isInitialized && isAuthenticated) {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="welcome" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="verify-otp" />
      <Stack.Screen name="account-type" />
    </Stack>
  );
}
