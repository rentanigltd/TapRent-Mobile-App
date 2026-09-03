import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" />
      {/* <Stack.Screen name="welcome" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="otp" />
      <Stack.Screen name="welcome-invite" />
      <Stack.Screen name="invite-partner" />
      <Stack.Screen name="connected" />
      <Stack.Screen name="verify-bvn" />
      <Stack.Screen name="invite" />  */}
    </Stack>
  );
}
