import { Palette, Surface } from '@/constants/theme';
import { selectIsAuthenticated, selectIsAuthInitialized } from '@/features/auth/authSelectors';
import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';

export default function AppLayout() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitialized = useSelector(selectIsAuthInitialized);

  if (!isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
      </View>
    );
  }

  if (!isAuthenticated) {
    // Redirect to auth entry if not authenticated
    return <Redirect href="/(auth)/welcome" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="notification/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/details" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/listings" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/create-listing" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/boost" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/booking" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/apply" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="property/post-inspection" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="wallet/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="wallet/topup" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="wallet/withdraw" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="wallet/add-bank" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="wallet/transactions" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="wallet/transaction-detail" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="verification/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="verification/service-provider" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/switch-type" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/calendar" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/portal" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/legal-doc/rent-receipt" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/legal-doc/property-inventory" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/legal-doc/guarantor-form" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/legal-doc/vault/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/legal-doc/vault/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/legal-doc/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/report" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/porter" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/service-request" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/tenant-invitations" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/add-tenant" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/referrals" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/jobs" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/post-job" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/premium" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/settings" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/change-password" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/change-phone" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile/delete-account" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="directory/index" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="directory/landlord/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="directory/agent/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="directory/service-provider/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="service-provider/job-details" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="message/details" options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Surface.canvas,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
