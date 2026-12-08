import { IssuePhotosCard } from '@/components/profile/service-request/IssuePhotosCard';
import { RequestDetailsCard } from '@/components/profile/service-request/RequestDetailsCard';
import { ServiceRequestHeader } from '@/components/profile/service-request/ServiceRequestHeader';
import { ServiceRequestSubmitButton } from '@/components/profile/service-request/ServiceRequestSubmitButton';
import { TradeSelectorCard } from '@/components/profile/service-request/TradeSelectorCard';
import { UrgencySelectorCard } from '@/components/profile/service-request/UrgencySelectorCard';
import { Palette, Radii, SpacingScale, Surface, Typography } from '@/constants/theme';
import { useServiceRequest } from '@/hooks/useServiceRequest';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ServiceRequestScreen() {
  const insets = useSafeAreaInsets();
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
    activeLeases,
    selectedTenancyId,
    handleSelectLease,
  } = useServiceRequest();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <ServiceRequestHeader
        onBack={() => router.back()}
        onInfoPress={() => toast.info('Verified artisans in your LGA will be notified.')}
      />

      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top + 56 : 24}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(120, insets.bottom + 80) },
          ]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
        {/* Active Lease / Property Selector (Tenants with active leases) */}
        {accountType === 'Tenant' && activeLeases.length > 0 && (
          <View
            style={{
              backgroundColor: Surface.card,
              borderRadius: Radii.lg,
              borderWidth: 1,
              borderColor: Surface.hairline,
              padding: SpacingScale.md,
              marginBottom: SpacingScale.md,
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontFamily: 'P600',
                color: Palette.neutrals.ink,
                marginBottom: 4,
              }}
            >
              Select Property / Active Lease
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontFamily: 'P400',
                color: Palette.neutrals.ash,
                marginBottom: SpacingScale.sm,
              }}
            >
              Choose which property this service ticket is for. Your landlord for that lease will receive it.
            </Text>
            <View style={{ gap: 8 }}>
              {activeLeases.map((lease, idx) => {
                const leaseId = lease.tenancyId || `lease-${idx}`;
                const isSelected = leaseId === selectedTenancyId;
                return (
                  <TouchableOpacity
                    key={leaseId}
                    activeOpacity={0.8}
                    onPress={() => handleSelectLease(leaseId)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      padding: 12,
                      borderRadius: Radii.md,
                      borderWidth: 1,
                      borderColor: isSelected ? Palette.primary.forestGreen : Surface.hairline,
                      backgroundColor: isSelected ? Palette.primary.paleGreen : Surface.canvas,
                    }}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={isSelected ? Palette.primary.forestGreen : Palette.neutrals.ash}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 13,
                          fontFamily: 'P600',
                          color: Palette.neutrals.ink,
                        }}
                        numberOfLines={1}
                      >
                        {lease.propertyTitle || 'Active Lease'}
                      </Text>
                      <Text
                        style={{
                          fontSize: 11,
                          fontFamily: 'P400',
                          color: Palette.neutrals.slate,
                        }}
                        numberOfLines={1}
                      >
                        {lease.propertyAddress || lease.landlordName || 'Tap to select'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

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
    backgroundColor: Surface.card,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  restrictedContainer: {
    flex: 1,
    backgroundColor: Surface.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    gap: 16,
  },
  restrictedTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginTop: 8,
  },
  restrictedMessage: {
    ...Typography.bodyM,
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 22,
  },
  backButton: {
    marginTop: 12,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radii.md,
  },
  backButtonText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
