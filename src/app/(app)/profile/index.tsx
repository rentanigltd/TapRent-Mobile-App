import { BasicInfoCard } from '@/components/profile/BasicInfoCard';
import { ProfessionalInfoCard } from '@/components/profile/ProfessionalInfoCard';
import { ProfileActions } from '@/components/profile/ProfileActions';
import { ProfileAvatarHero } from '@/components/profile/ProfileAvatarHero';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { TenantGuarantorCard } from '@/components/profile/TenantGuarantorCard';
import { SpacingScale, Surface } from '@/constants/theme';
import { useProfile } from '@/hooks/useProfile';
import { useGetReviewsQuery } from '@/services/reviewApi';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const {
    router,
    isEditing,
    setIsEditing,
    editName,
    setEditName,
    editPhone,
    setEditPhone,
    isUploadingAvatar,
    editState,
    editLga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setEditLga,
    isSavingProfile,
    generalData,
    accountType,
    userName,
    userEmail,
    userPhone,
    userAvatar,
    userLocation,
    verificationStatus,
    serviceProviderData,
    editBusinessName,
    setEditBusinessName,
    editYearsExperience,
    setEditYearsExperience,
    editCategory,
    setEditCategory,
    editSubCategories,
    setEditSubCategories,
    editServiceRadiusKm,
    setEditServiceRadiusKm,
    editCertifications,
    isUploadingCert,
    handlePickCertification,
    handleRemoveCertification,
    isPrimeUser,
    isAgent,
    agentData,
    editAgencyName,
    setEditAgencyName,
    editLicenseNumber,
    setEditLicenseNumber,
    editCacNumber,
    setEditCacNumber,
    editAgentYearsExperience,
    setEditAgentYearsExperience,
    editOfficeStreet,
    setEditOfficeStreet,
    editOfficeCity,
    setEditOfficeCity,
    editOfficePostalCode,
    setEditOfficePostalCode,
    handlePickAvatar,
    handleSaveProfile,
    handleSaveGuarantorInfo,
    isTenant,
    tenantData,
    isLoadingTenantProfile,
    tenantProfileError,
    refetchTenantProfile,
    isSavingGuarantor,
    isNameLocked,
    nameCooldownDaysRemaining,
  } = useProfile();

  const profileUserId = generalData?.id || (generalData as any)?.user_id || '';
  const reviewTargetType =
    accountType === 'Agent'
      ? 'agent'
      : accountType === 'Landlord'
        ? 'landlord'
        : accountType === 'Service Provider'
          ? 'service_provider'
          : undefined;
  const { data: reviewsRes } = useGetReviewsQuery(
    { targetType: reviewTargetType!, targetId: profileUserId, limit: 20 },
    { skip: !profileUserId || !reviewTargetType, refetchOnMountOrArgChange: true },
  );
  const fetchedReviewsList: any[] =
    (reviewsRes as any)?.data?.reviews ||
    (Array.isArray((reviewsRes as any)?.data) ? (reviewsRes as any).data : []) ||
    [];
  const computedAvgFromList =
    fetchedReviewsList.length > 0
      ? fetchedReviewsList.reduce((acc, r) => acc + (Number(r?.rating) || 0), 0) /
        fetchedReviewsList.length
      : undefined;
  const resolvedTotalReviews = Number(
    (reviewsRes as any)?.data?.total_reviews ??
    (reviewsRes as any)?.total_reviews ??
    (fetchedReviewsList.length > 0 ? fetchedReviewsList.length : undefined) ??
    agentData?.total_reviews ??
    0,
  );
  const resolvedProfileRating = Number(
    (reviewsRes as any)?.data?.average_rating ??
    (reviewsRes as any)?.average_rating ??
    computedAvgFromList ??
    (resolvedTotalReviews > 0
      ? accountType === 'Agent'
        ? agentData?.rating
        : accountType === 'Service Provider'
          ? serviceProviderData?.rating
          : 0
      : 0) ??
    0,
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <ProfileHeader
        isEditing={isEditing}
        isSavingProfile={isSavingProfile}
        onBack={() => router.back()}
        onSave={handleSaveProfile}
        onEditToggle={() => setIsEditing(true)}
        accountType={accountType}
      />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Avatar Hero Section */}
          <ProfileAvatarHero
            userAvatar={userAvatar}
            userName={userName}
            isEditing={isEditing}
            isUploadingAvatar={isUploadingAvatar}
            editName={editName}
            onNameChange={setEditName}
            onPickAvatar={handlePickAvatar}
            ratingStars={Number.isFinite(resolvedProfileRating) ? resolvedProfileRating : 0}
            isPrimeUser={isPrimeUser}
            isNameLocked={isNameLocked}
          />

          {/* Basic Information Section */}
          <BasicInfoCard
            isEditing={isEditing}
            userName={userName}
            userPhone={userPhone}
            userEmail={userEmail}
            userLocation={userLocation}
            editName={editName}
            editPhone={editPhone}
            editState={editState}
            editLga={editLga}
            statesList={statesList}
            lgasList={lgasList}
            isLoadingStates={isLoadingStates}
            isLoadingLgas={isLoadingLgas}
            generalData={generalData}
            onNameChange={setEditName}
            onPhoneChange={setEditPhone}
            onStateSelect={handleStateSelect}
            onLgaSelect={setEditLga}
            onEditPress={() => setIsEditing(true)}
            isNameLocked={isNameLocked}
            nameCooldownDaysRemaining={nameCooldownDaysRemaining}
            onVerifyPhone={() =>
              router.push({
                pathname: '/(app)/verification',
                params: { activeTab: 'contact', mode: 'phone' },
              })
            }
            onVerifyEmail={() =>
              router.push({
                pathname: '/(app)/verification',
                params: { activeTab: 'contact', mode: 'email' },
              })
            }
          />

          {/* Professional Information Section */}
          <ProfessionalInfoCard
            accountType={accountType}
            verificationStatus={verificationStatus}
            onVerificationPress={() => router.push('/(app)/verification')}
            onSpVerificationPress={() => router.push('/(app)/verification/service-provider')}
            businessName={serviceProviderData?.business_name}
            category={serviceProviderData?.category}
            subCategories={serviceProviderData?.sub_categories}
            yearsExperience={serviceProviderData?.years_of_experience}
            serviceRadiusKm={serviceProviderData?.service_radius_km}
            certifications={serviceProviderData?.certifications}
            serviceState={generalData?.kyc?.state}
            serviceLga={generalData?.kyc?.lga}
            rating={resolvedProfileRating ?? (isAgent ? agentData?.rating : serviceProviderData?.rating)}
            totalReviews={resolvedTotalReviews ?? agentData?.total_reviews}
            activeListingsCount={agentData?.active_listings_count}
            completedJobsCount={serviceProviderData?.completed_jobs_count}
            approvalStatus={serviceProviderData?.approval_status}
            trialDaysRemaining={serviceProviderData?.trial_days_remaining}
            isEditing={isEditing}
            editBusinessName={editBusinessName}
            onEditBusinessNameChange={setEditBusinessName}
            editYearsExperience={editYearsExperience}
            onEditYearsExperienceChange={setEditYearsExperience}
            editCategory={editCategory}
            onEditCategoryChange={setEditCategory}
            editSubCategories={editSubCategories}
            onEditSubCategoriesChange={setEditSubCategories}
            editServiceRadiusKm={editServiceRadiusKm}
            onEditServiceRadiusKmChange={setEditServiceRadiusKm}
            editCertifications={editCertifications}
            isUploadingCert={isUploadingCert}
            onPickCertification={handlePickCertification}
            onRemoveCertification={handleRemoveCertification}
            agencyName={agentData?.agency_name}
            licenseNumber={agentData?.license_number}
            cacNumber={agentData?.cac_number}
            agentYearsExperience={agentData?.experience_years}
            specialties={agentData?.specialties}
            officeStreet={agentData?.office_address?.street}
            officeCity={agentData?.office_address?.city}
            officePostalCode={agentData?.office_address?.postal_code}
            editAgencyName={editAgencyName}
            onEditAgencyNameChange={setEditAgencyName}
            editLicenseNumber={editLicenseNumber}
            onEditLicenseNumberChange={setEditLicenseNumber}
            editCacNumber={editCacNumber}
            onEditCacNumberChange={setEditCacNumber}
            editAgentYearsExperience={editAgentYearsExperience}
            onEditAgentYearsExperienceChange={setEditAgentYearsExperience}
            editOfficeStreet={editOfficeStreet}
            onEditOfficeStreetChange={setEditOfficeStreet}
            editOfficeCity={editOfficeCity}
            onEditOfficeCityChange={setEditOfficeCity}
            editOfficePostalCode={editOfficePostalCode}
            onEditOfficePostalCodeChange={setEditOfficePostalCode}
          />

          {/* Tenant Guarantor Information Section (Optional) */}
          {isTenant && (
            <TenantGuarantorCard
              tenantData={tenantData}
              isLoading={isLoadingTenantProfile}
              error={tenantProfileError}
              isSaving={isSavingGuarantor}
              onRetryLoad={refetchTenantProfile}
              onSaveGuarantor={handleSaveGuarantorInfo}
            />
          )}

          {/* Save / Cancel Action Buttons */}
          <ProfileActions
            isEditing={isEditing}
            isSavingProfile={isSavingProfile}
            onCancel={() => setIsEditing(false)}
            onSave={handleSaveProfile}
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
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    paddingBottom: 140,
  },
});
