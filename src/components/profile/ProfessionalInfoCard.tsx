import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface ProfessionalInfoCardProps {
  accountType: string;
  verificationStatus: string;
  onVerificationPress: () => void;
  businessName?: string;
  category?: string;
  subCategories?: string[];
  yearsExperience?: string | number;
  serviceRadiusKm?: number;
  rating?: number;
  completedJobsCount?: number;
  approvalStatus?: string;
  trialDaysRemaining?: number;
  isEditing?: boolean;
  editBusinessName?: string;
  onEditBusinessNameChange?: (val: string) => void;
  editYearsExperience?: string;
  onEditYearsExperienceChange?: (val: string) => void;
  editCategory?: string;
  onEditCategoryChange?: (val: string) => void;
  onEditField?: (field: string) => void;
  agencyName?: string;
  licenseNumber?: string;
  cacNumber?: string;
  agentYearsExperience?: string | number;
  specialties?: string[];
  officeStreet?: string;
  officeCity?: string;
  officePostalCode?: string;
  totalReviews?: number;
  activeListingsCount?: number;
  editAgencyName?: string;
  onEditAgencyNameChange?: (val: string) => void;
  editLicenseNumber?: string;
  onEditLicenseNumberChange?: (val: string) => void;
  editCacNumber?: string;
  onEditCacNumberChange?: (val: string) => void;
  editAgentYearsExperience?: string;
  onEditAgentYearsExperienceChange?: (val: string) => void;
  editOfficeStreet?: string;
  onEditOfficeStreetChange?: (val: string) => void;
  editOfficeCity?: string;
  onEditOfficeCityChange?: (val: string) => void;
  editOfficePostalCode?: string;
  onEditOfficePostalCodeChange?: (val: string) => void;
  legalBarNumber?: string | null;
  legalLawFirm?: string | null;
  legalJurisdictionState?: string | null;
  legalOfficeAddress?: string | null;
  legalIsVerified?: boolean | null;
}

export const ProfessionalInfoCard: React.FC<ProfessionalInfoCardProps> = ({
  accountType,
  verificationStatus,
  onVerificationPress,
  businessName,
  category,
  subCategories,
  yearsExperience,
  serviceRadiusKm,
  rating,
  completedJobsCount,
  approvalStatus,
  trialDaysRemaining,
  isEditing,
  editBusinessName,
  onEditBusinessNameChange,
  editYearsExperience,
  onEditYearsExperienceChange,
  editCategory,
  onEditCategoryChange,
  onEditField,
  agencyName,
  licenseNumber,
  cacNumber,
  agentYearsExperience,
  specialties,
  officeStreet,
  officeCity,
  officePostalCode,
  totalReviews,
  activeListingsCount,
  editAgencyName,
  onEditAgencyNameChange,
  editLicenseNumber,
  onEditLicenseNumberChange,
  editCacNumber,
  onEditCacNumberChange,
  editAgentYearsExperience,
  onEditAgentYearsExperienceChange,
  editOfficeStreet,
  onEditOfficeStreetChange,
  editOfficeCity,
  onEditOfficeCityChange,
  editOfficePostalCode,
  onEditOfficePostalCodeChange,
  legalBarNumber,
  legalLawFirm,
  legalJurisdictionState,
  legalOfficeAddress,
  legalIsVerified,
}) => {
  const router = useRouter();
  const isServiceProvider = accountType === 'Service Provider';
  const isAgent = accountType === 'Agent';
  const isLegalPractitioner = accountType === 'Legal Practitioner';

  const formatApprovalStatus = (status?: string) => {
    if (!status) return null;
    if (status === 'approved') return 'Approved';
    if (status === 'pending_approval') return 'Pending Admin Review';
    if (status === 'rejected') return 'Rejected';
    return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const formattedApproval = formatApprovalStatus(approvalStatus);

  return (
    <View style={[styles.card, isServiceProvider && styles.cardServiceProvider]}>
      <Text style={styles.cardTitle}>Professional Information</Text>

      {/* Account Type */}
      <View style={styles.infoRow}>
        <Ionicons name="person-outline" size={18} color={Palette.primary.darkGreen} />
        <View style={styles.textStack}>
          <Text style={styles.labelTitle}>Account Type</Text>
          <Text style={styles.infoText}>{accountType}</Text>
        </View>
      </View>

      {isLegalPractitioner && (
        <>
          <View style={styles.infoRow}>
            <Ionicons name="ribbon-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>NBA Bar Number</Text>
              <Text style={styles.infoText}>
                {legalBarNumber || 'Not configured yet'}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="business-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Law Firm / Chambers</Text>
              <Text style={styles.infoText}>
                {legalLawFirm || 'Independent Practitioner / Not specified'}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Jurisdiction & Office Address</Text>
              <Text style={styles.infoText}>
                {[legalJurisdictionState, legalOfficeAddress]
                  .filter(Boolean)
                  .join(' — ') || 'Not configured yet'}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="document-text-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Credential Status</Text>
              <Text style={styles.infoText}>
                {legalIsVerified === true
                  ? 'Credentials Verified'
                  : legalBarNumber
                  ? 'Professional profile saved'
                  : 'Onboarding required'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.infoRow}
            activeOpacity={0.7}
            onPress={() => router.push('/(app)/profile/legal/profile' as any)}
          >
            <Ionicons name="briefcase-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Legal Practitioner Credentials</Text>
              <Text style={[styles.infoText, styles.linkText]}>
                {legalBarNumber
                  ? 'Manage Professional Profile & Stamp URLs'
                  : 'Complete Legal Practitioner Profile'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
          </TouchableOpacity>
        </>
      )}

      {isAgent && (
        <>
          {/* Agency Name */}
          <View style={styles.infoRow}>
            <Ionicons name="business-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Agency Name</Text>
              {isEditing ? (
                <TextInput
                  style={styles.input}
                  value={editAgencyName}
                  onChangeText={onEditAgencyNameChange}
                  placeholder="Enter agency name"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              ) : (
                <Text style={styles.infoText}>{agencyName || 'Independent Agency'}</Text>
              )}
            </View>
          </View>

          {/* License Number */}
          <View style={styles.infoRow}>
            <Ionicons name="ribbon-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>License Number</Text>
              {isEditing ? (
                <TextInput
                  style={styles.input}
                  value={editLicenseNumber}
                  onChangeText={onEditLicenseNumberChange}
                  placeholder="e.g. REA-2026-001"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              ) : (
                <Text style={styles.infoText}>{licenseNumber || 'Not specified'}</Text>
              )}
            </View>
          </View>

          {/* CAC Number */}
          <View style={styles.infoRow}>
            <Ionicons name="document-text-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>CAC Number</Text>
              {isEditing ? (
                <TextInput
                  style={styles.input}
                  value={editCacNumber}
                  onChangeText={onEditCacNumberChange}
                  placeholder="e.g. RC1234567"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              ) : (
                <Text style={styles.infoText}>{cacNumber || 'Not specified'}</Text>
              )}
            </View>
          </View>

          {/* Years of Experience */}
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Years of Experience</Text>
              {isEditing ? (
                <TextInput
                  style={styles.input}
                  value={editAgentYearsExperience}
                  onChangeText={onEditAgentYearsExperienceChange}
                  placeholder="e.g. 5"
                  keyboardType="numeric"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              ) : (
                <Text style={styles.infoText}>
                  {agentYearsExperience !== undefined && agentYearsExperience !== null && agentYearsExperience !== ''
                    ? `${agentYearsExperience} ${Number(agentYearsExperience) === 1 ? 'year' : 'years'}`
                    : 'Not specified'}
                </Text>
              )}
            </View>
          </View>

          {/* Office Address */}
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Office Address</Text>
              {isEditing ? (
                <View style={{ gap: 6, marginTop: 4 }}>
                  <TextInput
                    style={styles.input}
                    value={editOfficeStreet}
                    onChangeText={onEditOfficeStreetChange}
                    placeholder="Street address (e.g. 15 Admiralty Way)"
                    placeholderTextColor={Palette.neutrals.ash}
                  />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TextInput
                      style={[styles.input, { flex: 1 }]}
                      value={editOfficeCity}
                      onChangeText={onEditOfficeCityChange}
                      placeholder="City (e.g. Lekki)"
                      placeholderTextColor={Palette.neutrals.ash}
                    />
                    <TextInput
                      style={[styles.input, { width: 100 }]}
                      value={editOfficePostalCode}
                      onChangeText={onEditOfficePostalCodeChange}
                      placeholder="Postal code"
                      placeholderTextColor={Palette.neutrals.ash}
                    />
                  </View>
                </View>
              ) : (
                <Text style={styles.infoText}>
                  {[officeStreet, officeCity, officePostalCode].filter(Boolean).join(', ') || 'Not specified'}
                </Text>
              )}
            </View>
          </View>

          {/* Specialties (if present) */}
          {specialties && specialties.length > 0 && !isEditing && (
            <View style={styles.infoRow}>
              <Ionicons name="pricetags-outline" size={18} color={Palette.primary.darkGreen} />
              <View style={styles.textStack}>
                <Text style={styles.labelTitle}>Specialties</Text>
                <View style={styles.subCategoryContainer}>
                  {specialties.map((spec, idx) => (
                    <View key={idx} style={styles.subCategoryBadge}>
                      <Text style={styles.subCategoryText}>{spec}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Active Listings Count */}
          {!isEditing && activeListingsCount !== undefined && activeListingsCount > 0 && (
            <View style={styles.infoRow}>
              <Ionicons name="home-outline" size={18} color={Palette.primary.darkGreen} />
              <View style={styles.textStack}>
                <Text style={styles.labelTitle}>Managed Listings</Text>
                <Text style={styles.infoText}>
                  {activeListingsCount} {activeListingsCount === 1 ? 'property' : 'properties'} listed
                </Text>
              </View>
            </View>
          )}
        </>
      )}

      {isServiceProvider && (
        <>
          {/* Business / Trade Name */}
          <View style={styles.infoRow}>
            <Ionicons name="business-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Business Name</Text>
              {isEditing ? (
                <TextInput
                  style={styles.input}
                  value={editBusinessName}
                  onChangeText={onEditBusinessNameChange}
                  placeholder="Enter business name"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              ) : (
                <Text style={styles.infoText}>{businessName || 'Not specified'}</Text>
              )}
            </View>
            {!isEditing && onEditField && (
              <TouchableOpacity onPress={() => onEditField('businessName')}>
                <Ionicons name="pencil-outline" size={16} color={Palette.neutrals.ash} />
              </TouchableOpacity>
            )}
          </View>

          {/* Trade Category */}
          <View style={styles.infoRow}>
            <Ionicons name="construct-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.labelTitle}>Primary Trade Category</Text>
                {Boolean(category) && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: '#E5E7EB', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 }}>
                    <Ionicons name="lock-closed" size={10} color="#4B5563" />
                    <Text style={{ fontSize: 10, fontFamily: 'P600', color: '#4B5563' }}>Locked</Text>
                  </View>
                )}
              </View>

              {isEditing ? (
                category ? (
                  <View style={{ marginTop: 4 }}>
                    <Text style={[styles.infoText, { fontFamily: 'P600' }]}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Text>
                    <Text style={{ fontSize: 11, fontFamily: 'P500', color: '#92400E', marginTop: 2 }}>
                      🔒 Cannot be modified after initial account setup.
                    </Text>
                  </View>
                ) : (
                  <View style={{ marginTop: 4 }}>
                    <TextInput
                      style={styles.input}
                      value={editCategory}
                      onChangeText={onEditCategoryChange}
                      placeholder="Select / Enter Trade (e.g. Plumbing, Electrical)"
                      placeholderTextColor={Palette.neutrals.ash}
                    />
                    <Text style={{ fontSize: 11, fontFamily: 'P500', color: '#B45309', marginTop: 2 }}>
                      ⚠️ Notice: Once saved, your profession cannot be changed later.
                    </Text>
                  </View>
                )
              ) : (
                <Text style={styles.infoText}>
                  {category
                    ? category.charAt(0).toUpperCase() + category.slice(1)
                    : 'Not specified'}
                </Text>
              )}
              {subCategories && subCategories.length > 0 && !isEditing && (
                <View style={styles.subCategoryContainer}>
                  {subCategories.map((sub, idx) => (
                    <View key={idx} style={styles.subCategoryBadge}>
                      <Text style={styles.subCategoryText}>{sub.replace(/_/g, ' ')}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* Years of Experience */}
          <View style={styles.infoRow}>
            <Ionicons name="ribbon-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Years of Experience</Text>
              {isEditing ? (
                <TextInput
                  style={styles.input}
                  value={editYearsExperience}
                  onChangeText={onEditYearsExperienceChange}
                  placeholder="e.g. 5"
                  keyboardType="numeric"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              ) : (
                <Text style={styles.infoText}>
                  {yearsExperience !== undefined && yearsExperience !== null && yearsExperience !== ''
                    ? `${yearsExperience} ${Number(yearsExperience) === 1 ? 'year' : 'years'}`
                    : 'Not specified'}
                </Text>
              )}
            </View>
            {!isEditing && onEditField && (
              <TouchableOpacity onPress={() => onEditField('yearsExperience')}>
                <Ionicons name="pencil-outline" size={16} color={Palette.neutrals.ash} />
              </TouchableOpacity>
            )}
          </View>
        </>
      )}

      {/* Verification Status */}
      <TouchableOpacity
        style={styles.infoRow}
        activeOpacity={0.7}
        onPress={onVerificationPress}
      >
        <Ionicons name="shield-checkmark-outline" size={18} color={Palette.primary.darkGreen} />
        <View style={styles.textStack}>
          <Text style={styles.labelTitle}>Verification Status</Text>
          <Text style={[styles.infoText, styles.linkText]}>{verificationStatus}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
      </TouchableOpacity>

      {isServiceProvider && (
        <>
          {/* Approval Status (if present) */}
          {formattedApproval && (
            <View style={styles.infoRow}>
              <Ionicons
                name={approvalStatus === 'approved' ? 'checkmark-circle-outline' : 'time-outline'}
                size={18}
                color={approvalStatus === 'approved' ? Palette.semantic.successGreen : Palette.semantic.warning}
              />
              <View style={styles.textStack}>
                <Text style={styles.labelTitle}>Artisan Review Status</Text>
                <Text
                  style={[
                    styles.infoText,
                    approvalStatus === 'approved'
                      ? styles.approvedText
                      : approvalStatus === 'rejected'
                      ? styles.rejectedText
                      : styles.pendingText,
                  ]}
                >
                  {formattedApproval}
                </Text>
              </View>
            </View>
          )}

          {/* Rating */}
          <View style={styles.infoRow}>
            <Ionicons name="star-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Client Rating</Text>
              <Text style={styles.infoText}>
                {rating !== undefined && rating > 0
                  ? `⭐ ${rating.toFixed(1)} / 5.0`
                  : 'No ratings yet'}
              </Text>
            </View>
          </View>

          {/* Completed Jobs */}
          <View style={styles.infoRow}>
            <Ionicons name="briefcase-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Completed Jobs</Text>
              <Text style={styles.infoText}>
                {completedJobsCount !== undefined
                  ? `${completedJobsCount} ${completedJobsCount === 1 ? 'job' : 'jobs'} completed`
                  : '0 jobs completed'}
              </Text>
            </View>
          </View>

          {/* Service Radius */}
          {serviceRadiusKm !== undefined && serviceRadiusKm > 0 && (
            <View style={styles.infoRow}>
              <Ionicons name="navigate-outline" size={18} color={Palette.primary.darkGreen} />
              <View style={styles.textStack}>
                <Text style={styles.labelTitle}>Service Radius</Text>
                <Text style={styles.infoText}>{serviceRadiusKm} km coverage</Text>
              </View>
            </View>
          )}

          {/* Free Trial Remaining (if applicable) */}
          {trialDaysRemaining !== undefined && trialDaysRemaining > 0 && (
            <View style={styles.infoRow}>
              <Ionicons name="gift-outline" size={18} color={Palette.primary.darkGreen} />
              <View style={styles.textStack}>
                <Text style={styles.labelTitle}>Free Trial</Text>
                <Text style={styles.infoText}>{trialDaysRemaining} days remaining</Text>
              </View>
            </View>
          )}

          {/* My Calendar / Schedule */}
          <TouchableOpacity
            style={[styles.infoRow, { borderBottomWidth: 0 }]}
            activeOpacity={0.7}
            onPress={() => router.push('/(app)/profile/calendar')}
          >
            <Ionicons name="calendar-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>My Schedule & Bookings</Text>
              <Text style={[styles.infoText, styles.linkText]}>View Availability & Calendar</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  cardServiceProvider: {
    borderWidth: 1.5,
    borderColor: '#2563EB',
  },
  cardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  textStack: {
    flex: 1,
  },
  labelTitle: {
    fontFamily: 'P400',
    fontSize: 10,
    color: Palette.neutrals.ash,
  },
  infoText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  linkText: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  approvedText: {
    color: Palette.semantic.successGreen,
    fontFamily: 'P700',
  },
  pendingText: {
    color: Palette.semantic.warning,
    fontFamily: 'P700',
  },
  rejectedText: {
    color: Palette.neutrals.ink,
    fontFamily: 'P700',
  },
  rightIcon: {
    marginLeft: 'auto',
  },
  input: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 13,
    borderBottomWidth: 1,
    borderBottomColor: Palette.primary.darkGreen,
    paddingVertical: 2,
    marginTop: 2,
  },
  subCategoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  subCategoryBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  subCategoryText: {
    fontFamily: 'P400',
    fontSize: 10,
    color: '#1D4ED8',
    textTransform: 'capitalize',
  },
});
