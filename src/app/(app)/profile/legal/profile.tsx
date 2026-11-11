import { LegalProfileFormView } from '@/components/profile/LegalProfileFormView';
import { LegalProfileStateView } from '@/components/profile/LegalProfileSubcomponents';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useLegalProfile } from '@/hooks/useLegalProfile';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LegalPractitionerProfileScreen() {
  const router = useRouter();
  const {
    accountSessionKey,
    isLegalPractitioner,
    existingProfile,
    isOnboardingMode,
    isInitialLoading,
    isFetchingProfile,
    isHardQueryError,
    queryErrorMessage,
    isAccountVerificationError,
    isSaving,
    formValues,
    fieldErrors,
    submitError,
    lastSavedMessage,
    hasUserEdited,
    statusSummary,
    updateField,
    resetFormToSavedProfile,
    retryLoadProfile,
    handleSaveLegalProfile,
  } = useLegalProfile();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.75}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>

        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Legal Practitioner Profile</Text>
          <Text style={styles.headerSubtitle}>
            NBA Bar Number, Firm & Stamp Credentials
          </Text>
        </View>

        {isLegalPractitioner ? (
          <TouchableOpacity
            onPress={retryLoadProfile}
            style={styles.refreshBtn}
            activeOpacity={0.75}
            disabled={isFetchingProfile || isSaving}
          >
            {isFetchingProfile ? (
              <ActivityIndicator size="small" color={Palette.neutrals.white} />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={20}
                color={Palette.neutrals.white}
              />
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      <KeyboardAvoidingView
        key={accountSessionKey}
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            isLegalPractitioner ? (
              <RefreshControl
                refreshing={isFetchingProfile && !isInitialLoading}
                onRefresh={retryLoadProfile}
                tintColor={Palette.primary.darkGreen}
              />
            ) : undefined
          }
        >
          {!isLegalPractitioner ? (
            <LegalProfileStateView
              iconName="lock-closed-outline"
              title="Access Restricted"
              message="The Legal Practitioner professional profile workflow is only available to authenticated Legal Practitioner accounts."
              actionLabel="Return to Previous Screen"
              onActionPress={() => router.back()}
            />
          ) : isInitialLoading ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator
                size="large"
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.loadingTitle}>
                Loading Professional Profile...
              </Text>
              <Text style={styles.loadingSub}>
                Retrieving your saved Legal Practitioner credentials.
              </Text>
            </View>
          ) : isHardQueryError ? (
            <LegalProfileStateView
              iconName={
                isAccountVerificationError
                  ? 'shield-outline'
                  : 'cloud-offline-outline'
              }
              title={
                isAccountVerificationError
                  ? 'Account Verification Required'
                  : 'Unable to Load Legal Profile'
              }
              message={
                queryErrorMessage ||
                'An unexpected error occurred while retrieving your Legal Practitioner profile.'
              }
              actionLabel="Retry"
              onActionPress={retryLoadProfile}
              secondaryActionLabel={
                isAccountVerificationError
                  ? 'Go to Account Verification'
                  : undefined
              }
              onSecondaryActionPress={
                isAccountVerificationError
                  ? () => router.push('/(app)/verification' as any)
                  : undefined
              }
            />
          ) : (
            <LegalProfileFormView
              isOnboardingMode={isOnboardingMode}
              existingProfile={existingProfile}
              statusSummary={statusSummary}
              formValues={formValues}
              fieldErrors={fieldErrors}
              submitError={submitError}
              lastSavedMessage={lastSavedMessage}
              isSaving={isSaving}
              hasUserEdited={hasUserEdited}
              onUpdateField={updateField}
              onSave={handleSaveLegalProfile}
              onReset={resetFormToSavedProfile}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    backgroundColor: Palette.primary.darkGreen,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    marginHorizontal: 8,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 17,
    color: Palette.neutrals.white,
  },
  headerSubtitle: {
    ...Typography.caption,
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 36,
  },
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#F7F9F7',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#F7F9F7',
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    paddingBottom: SpacingScale['2xl'],
  },
  loadingCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.xl,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    gap: 10,
    marginVertical: SpacingScale.md,
  },
  loadingTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  loadingSub: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
});
