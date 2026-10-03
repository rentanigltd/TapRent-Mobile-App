import { IssuePhotosCard } from '@/components/profile/service-request/IssuePhotosCard';
import { RequestDetailsCard } from '@/components/profile/service-request/RequestDetailsCard';
import { ServiceRequestHeader } from '@/components/profile/service-request/ServiceRequestHeader';
import { ServiceRequestSubmitButton } from '@/components/profile/service-request/ServiceRequestSubmitButton';
import { TradeSelectorCard } from '@/components/profile/service-request/TradeSelectorCard';
import { UrgencySelectorCard } from '@/components/profile/service-request/UrgencySelectorCard';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useServiceRequest } from '@/hooks/useServiceRequest';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ServiceRequestScreen() {
  const {
    router,
    toast,
    tradeCategories,
    selectedTrade,
    setSelectedTrade,
    urgency,
    setUrgency,
    description,
    setDescription,
    address,
    setAddress,
    contactPhone,
    setContactPhone,
    photos,
    isUploading,
    isSubmitting,
    handlePickImages,
    handleRemovePhoto,
    handleSubmit,
    accountType,
  } = useServiceRequest();

  if (accountType === 'Landlord' || accountType === 'Agent') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ServiceRequestHeader
          onBack={() => router.back()}
          onInfoPress={() => router.back()}
        />
        <View style={styles.restrictedContainer}>
          <Ionicons name="shield-outline" size={56} color="#DC2626" />
          <Text style={styles.restrictedTitle}>Access Restricted</Text>
          <Text style={styles.restrictedMessage}>
            Only Tenants can create maintenance service requests. Landlords and Agents manage property maintenance issues from their Property Hub.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>Return to Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <ServiceRequestHeader
        onBack={() => router.back()}
        onInfoPress={() => toast.info('Verified artisans in your LGA will be notified.')}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 16 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
        {/* Trade Selector */}
        <TradeSelectorCard
          categories={tradeCategories}
          selectedTrade={selectedTrade}
          onSelectTrade={setSelectedTrade}
        />

        {/* Urgency Picker */}
        <UrgencySelectorCard urgency={urgency} onSelectUrgency={setUrgency} />

        {/* Details Form */}
        <RequestDetailsCard
          address={address}
          onAddressChange={setAddress}
          contactPhone={contactPhone}
          onContactPhoneChange={setContactPhone}
          description={description}
          onDescriptionChange={setDescription}
        />

        {/* Photo Upload & Gallery */}
        <IssuePhotosCard
          photos={photos}
          isUploading={isUploading}
          onPickImages={handlePickImages}
          onRemovePhoto={handleRemovePhoto}
        />

        {/* Submit Action */}
        <ServiceRequestSubmitButton
          isSubmitting={isSubmitting}
          isDisabled={isSubmitting || isUploading}
          onSubmit={handleSubmit}
        />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  restrictedContainer: {
    flex: 1,
    backgroundColor: '#F7F9F7',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    gap: 16,
  },
  restrictedTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: '#1F2937',
    marginTop: 8,
  },
  restrictedMessage: {
    ...Typography.bodyM,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  backButton: {
    marginTop: 12,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
