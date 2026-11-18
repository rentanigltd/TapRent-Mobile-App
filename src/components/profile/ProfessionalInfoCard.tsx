import {
  formatServiceProviderCategoryLabel,
  normalizeServiceProviderCategory,
  resolveServiceProviderCategory,
  SERVICE_PROVIDER_CATEGORIES,
} from '@/constants/serviceProviderTaxonomy';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const SERVICE_RADIUS_OPTIONS_KM = [10, 25, 50, 100];

interface ProfessionalInfoCardProps {
  accountType: string;
  verificationStatus: string;
  onVerificationPress: () => void;
  onSpVerificationPress?: () => void;
  businessName?: string;
  category?: string;
  subCategories?: string[];
  yearsExperience?: string | number;
  serviceRadiusKm?: number;
  certifications?: string[];
  serviceState?: string;
  serviceLga?: string;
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
  editSubCategories?: string[];
  onEditSubCategoriesChange?: (val: string[]) => void;
  editServiceRadiusKm?: number;
  onEditServiceRadiusKmChange?: (val: number) => void;
  editCertifications?: string[];
  isUploadingCert?: boolean;
  onPickCertification?: () => void;
  onRemoveCertification?: (index: number) => void;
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
}

export const ProfessionalInfoCard: React.FC<ProfessionalInfoCardProps> = ({
  accountType,
  verificationStatus,
  onVerificationPress,
  onSpVerificationPress,
  businessName,
  category,
  subCategories,
  yearsExperience,
  serviceRadiusKm,
  certifications,
  serviceState,
  serviceLga,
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
  editSubCategories = [],
  onEditSubCategoriesChange,
  editServiceRadiusKm,
  onEditServiceRadiusKmChange,
  editCertifications = [],
  isUploadingCert = false,
  onPickCertification,
  onRemoveCertification,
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
}) => {
  const router = useRouter();
  const [newSubCategoryInput, setNewSubCategoryInput] = useState('');
  const isServiceProvider = accountType === 'Service Provider';
  const isAgent = accountType === 'Agent';

  const formatApprovalStatus = (status?: string) => {
    if (!status) return null;
    if (status === 'approved') return 'Approved';
    if (status === 'pending_approval') return 'Pending Admin Review';
    if (status === 'rejected') return 'Rejected';
    return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const formattedApproval = formatApprovalStatus(approvalStatus);
  const categoryResolution = category ? resolveServiceProviderCategory(category) : null;
  const isCategoryLockedAndSupported = Boolean(
    approvalStatus === 'approved' && category && categoryResolution?.status === 'supported'
  );
  const isCategoryUnsupported = Boolean(
    category && categoryResolution && categoryResolution.status !== 'supported'
  );
  const normalizedEditCategory = normalizeServiceProviderCategory(editCategory);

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
                {isCategoryLockedAndSupported && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: '#E5E7EB', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 }}>
                    <Ionicons name="lock-closed" size={10} color="#4B5563" />
                    <Text style={{ fontSize: 10, fontFamily: 'P600', color: '#4B5563' }}>Locked</Text>
                  </View>
                )}
              </View>

              {isEditing ? (
                isCategoryLockedAndSupported ? (
                  <View style={{ marginTop: 4 }}>
                    <Text style={[styles.infoText, { fontFamily: 'P600' }]}>
                      {formatServiceProviderCategoryLabel(category)}
                    </Text>
                    <Text style={{ fontSize: 11, fontFamily: 'P500', color: '#92400E', marginTop: 2 }}>
                      🔒 Cannot be modified after initial account setup.
                    </Text>
                  </View>
                ) : (
                  <View style={{ marginTop: 6 }}>
                    {isCategoryUnsupported && (
                      <Text style={{ fontSize: 11, fontFamily: 'P500', color: '#B45309', marginBottom: 6 }}>
                        ⚠️ Stored category &ldquo;{category}&rdquo; is not in the supported service catalog.
                      </Text>
                    )}
                    <View style={styles.categoryChipsWrap}>
                      {SERVICE_PROVIDER_CATEGORIES.map((catOption) => {
                        const isSelected =
                          editCategory === catOption.id ||
                          normalizedEditCategory === catOption.id;
                        return (
                          <TouchableOpacity
                            key={catOption.id}
                            activeOpacity={0.75}
                            style={[
                              styles.categoryOptionChip,
                              isSelected && styles.categoryOptionChipActive,
                            ]}
                            onPress={() => onEditCategoryChange?.(catOption.id)}
                          >
                            <Text
                              style={[
                                styles.categoryOptionChipText,
                                isSelected && styles.categoryOptionChipTextActive,
                              ]}
                            >
                              {catOption.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    <Text style={{ fontSize: 11, fontFamily: 'P500', color: '#B45309', marginTop: 4 }}>
                      ⚠️ Notice: Once saved, your primary trade category is permanently locked.
                    </Text>
                  </View>
                )
              ) : (
                <View>
                  <Text style={styles.infoText}>
                    {category
                      ? formatServiceProviderCategoryLabel(category)
                      : 'Not specified'}
                  </Text>
                  {isCategoryUnsupported && (
                    <Text style={{ fontSize: 11, fontFamily: 'P500', color: '#B45309', marginTop: 2 }}>
                      ⚠️ Unsupported legacy category ({category}). Complete trade verification or contact support.
                    </Text>
                  )}
                </View>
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

          {/* Specialties / Sub-Categories (Editable) */}
          {isEditing && (
            <View style={styles.infoRow}>
              <Ionicons name="pricetags-outline" size={18} color={Palette.primary.darkGreen} />
              <View style={styles.textStack}>
                <Text style={styles.labelTitle}>Specialties / Sub-Categories</Text>
                {editSubCategories.length > 0 && (
                  <View style={styles.subCategoryContainer}>
                    {editSubCategories.map((sub, idx) => (
                      <TouchableOpacity
                        key={`${sub}-${idx}`}
                        activeOpacity={0.75}
                        style={styles.subCategoryBadgeEditable}
                        onPress={() =>
                          onEditSubCategoriesChange?.(
                            editSubCategories.filter((_, itemIdx) => itemIdx !== idx)
                          )
                        }
                      >
                        <Text style={styles.subCategoryText}>{sub.replace(/_/g, ' ')}</Text>
                        <Ionicons name="close-circle" size={13} color="#1D4ED8" />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                <View style={styles.inlineInputRow}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    value={newSubCategoryInput}
                    onChangeText={setNewSubCategoryInput}
                    placeholder="Add specialty (e.g. Pipe Fitting)"
                    placeholderTextColor={Palette.neutrals.ash}
                  />
                  <TouchableOpacity
                    style={styles.addChipBtn}
                    activeOpacity={0.8}
                    onPress={() => {
                      const trimmed = newSubCategoryInput.trim();
                      if (!trimmed) return;
                      const exists = editSubCategories.some(
                        (item) => item.trim().toLowerCase() === trimmed.toLowerCase()
                      );
                      if (!exists) {
                        onEditSubCategoriesChange?.([...editSubCategories, trimmed]);
                      }
                      setNewSubCategoryInput('');
                    }}
                  >
                    <Text style={styles.addChipBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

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
          {/* Artisan Review & Trade Verification Status */}
          <TouchableOpacity
            style={styles.infoRow}
            activeOpacity={0.7}
            onPress={
              onSpVerificationPress ||
              (() => router.push('/(app)/verification/service-provider'))
            }
          >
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
                {formattedApproval || (category ? 'Profile Active' : 'Complete Trade Setup')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
          </TouchableOpacity>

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
          {(isEditing || (serviceRadiusKm !== undefined && serviceRadiusKm > 0)) && (
            <View style={styles.infoRow}>
              <Ionicons name="navigate-outline" size={18} color={Palette.primary.darkGreen} />
              <View style={styles.textStack}>
                <Text style={styles.labelTitle}>Service Radius</Text>
                {isEditing ? (
                  <View style={[styles.categoryChipsWrap, { marginTop: 6 }]}>
                    {Array.from(
                      new Set([
                        ...SERVICE_RADIUS_OPTIONS_KM,
                        ...(editServiceRadiusKm && editServiceRadiusKm > 0 ? [editServiceRadiusKm] : []),
                      ])
                    )
                      .sort((a, b) => a - b)
                      .map((radiusKm) => {
                        const isSelected = editServiceRadiusKm === radiusKm;
                        return (
                          <TouchableOpacity
                            key={radiusKm}
                            activeOpacity={0.75}
                            style={[
                              styles.categoryOptionChip,
                              isSelected && styles.categoryOptionChipActive,
                            ]}
                            onPress={() => onEditServiceRadiusKmChange?.(radiusKm)}
                          >
                            <Text
                              style={[
                                styles.categoryOptionChipText,
                                isSelected && styles.categoryOptionChipTextActive,
                              ]}
                            >
                              {radiusKm} km
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                  </View>
                ) : (
                  <Text style={styles.infoText}>{serviceRadiusKm} km coverage</Text>
                )}
              </View>
            </View>
          )}

          {/* Service State & LGA (from verified user KYC/location, no fabricated business address) */}
          {(serviceState || serviceLga) && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color={Palette.primary.darkGreen} />
              <View style={styles.textStack}>
                <Text style={styles.labelTitle}>Service State & LGA</Text>
                <Text style={styles.infoText}>
                  {[serviceLga, serviceState].filter(Boolean).join(', ')}
                </Text>
              </View>
            </View>
          )}

          {/* Trade Certifications */}
          <View style={styles.infoRow}>
            <Ionicons name="document-attach-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Trade Certifications</Text>
              {isEditing ? (
                <View style={{ marginTop: 6, gap: 6 }}>
                  {editCertifications.length > 0 ? (
                    editCertifications.map((_, idx) => (
                      <View key={idx} style={styles.certItemRow}>
                        <Text style={styles.infoText}>Certification #{idx + 1}</Text>
                        {onRemoveCertification && (
                          <TouchableOpacity onPress={() => onRemoveCertification(idx)}>
                            <Ionicons name="trash-outline" size={16} color="#DC2626" />
                          </TouchableOpacity>
                        )}
                      </View>
                    ))
                  ) : (
                    <Text style={styles.infoText}>No certifications uploaded</Text>
                  )}
                  {onPickCertification && (
                    <TouchableOpacity
                      style={styles.uploadCertBtn}
                      activeOpacity={0.8}
                      onPress={onPickCertification}
                      disabled={isUploadingCert}
                    >
                      {isUploadingCert ? (
                        <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                      ) : (
                        <>
                          <Ionicons name="cloud-upload-outline" size={15} color={Palette.primary.darkGreen} />
                          <Text style={styles.uploadCertBtnText}>Upload Certification</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <Text style={styles.infoText}>
                  {certifications && certifications.length > 0
                    ? `${certifications.length} ${certifications.length === 1 ? 'certification' : 'certifications'} on file`
                    : 'None uploaded'}
                </Text>
              )}
            </View>
          </View>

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
  categoryChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryOptionChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryOptionChipActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  categoryOptionChipText: {
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.neutrals.ink,
  },
  categoryOptionChipTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  subCategoryBadgeEditable: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  inlineInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  addChipBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addChipBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  certItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  uploadCertBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    paddingVertical: 8,
    borderRadius: 8,
  },
  uploadCertBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
});
