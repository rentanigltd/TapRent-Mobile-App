import { selectIsAuthenticated } from '@/features/auth/authSelectors';
import { Redirect, Stack } from 'expo-router';
import { useSelector } from 'react-redux';

export default function AppLayout() {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (!isAuthenticated) {
    // Redirect to onboarding/auth entry if not authenticated
    return <Redirect href="/(auth)" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/details" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/listings" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/create-listing" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/boost" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/booking" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="wallet/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="verification/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="verification/service-provider" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/switch-type" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/calendar" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/portal" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/report" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/porter" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/service-request" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/tenant-invitations" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/referrals" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/premium" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/settings" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="directory/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="directory/landlord/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="directory/agent/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="service-provider/job-details" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="message/details" options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}
