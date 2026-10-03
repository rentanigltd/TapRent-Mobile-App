import { IssuePhotosCard } from '@/components/profile/service-request/IssuePhotosCard';
import { RequestDetailsCard } from '@/components/profile/service-request/RequestDetailsCard';
import { ServiceRequestHeader } from '@/components/profile/service-request/ServiceRequestHeader';
import { ServiceRequestSubmitButton } from '@/components/profile/service-request/ServiceRequestSubmitButton';
import { TradeSelectorCard } from '@/components/profile/service-request/TradeSelectorCard';
import { UrgencySelectorCard } from '@/components/profile/service-request/UrgencySelectorCard';
import { Palette, SpacingScale } from '@/constants/theme';
import { useServiceRequest } from '@/hooks/useServiceRequest';
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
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
  } = useServiceRequest();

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
});
