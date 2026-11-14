import { Palette, SpacingScale } from '@/constants/theme';
import { GuarantorInfo, TenantProfileData } from '@/types/tenant';
import {
  createGuarantorFormState,
  GuarantorFormErrors,
  hasGuarantorInfo,
  validateGuarantorForm,
} from '@/utils/guarantorForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface TenantGuarantorCardProps {
  tenantData?: TenantProfileData;
  isLoading: boolean;
  error?: unknown;
  isSaving: boolean;
  onRetryLoad: () => void;
  onSaveGuarantor: (guarantor: GuarantorInfo) => Promise<{ ok: boolean; errorMessage?: string }>;
}

const isNotFoundError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') return false;
  const status = (error as { status?: number | string }).status;
  return status === 404;
};

export const TenantGuarantorCard: React.FC<TenantGuarantorCardProps> = ({
  tenantData,
  isLoading,
  error,
  isSaving,
  onRetryLoad,
  onSaveGuarantor,
}) => {
  const [isEditingGuarantor, setIsEditingGuarantor] = useState(false);
  const [form, setForm] = useState<GuarantorInfo>(() =>
    createGuarantorFormState(tenantData?.guarantor_info)
  );
  const [fieldErrors, setFieldErrors] = useState<GuarantorFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditingGuarantor) {
      setForm(createGuarantorFormState(tenantData?.guarantor_info));
      setFieldErrors({});
      setSubmitError(null);
    }
  }, [tenantData?.guarantor_info, isEditingGuarantor]);

  const savedGuarantor = tenantData?.guarantor_info;
  const hasSaved = hasGuarantorInfo(savedGuarantor);
  const is404 = isNotFoundError(error);

  const handleFieldChange = (field: keyof GuarantorInfo, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleOpenEditor = () => {
    setForm(createGuarantorFormState(tenantData?.guarantor_info));
    setFieldErrors({});
    setSubmitError(null);
    setIsEditingGuarantor(true);
  };

  const handleCancel = () => {
    if (isSaving) return;
    setForm(createGuarantorFormState(tenantData?.guarantor_info));
    setFieldErrors({});
    setSubmitError(null);
    setIsEditingGuarantor(false);
  };

  const handleSave = async () => {
    if (isSaving) return;
    const validation = validateGuarantorForm(form);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);

    const result = await onSaveGuarantor(validation.sanitized);
    if (result.ok) {
      setIsEditingGuarantor(false);
    } else if (result.errorMessage) {
      setSubmitError(result.errorMessage);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.cardTitle}>Guarantor Information</Text>
          <Text style={styles.cardSubtitle}>
            Optional contact details of a person willing to act as your guarantor.
          </Text>
        </View>
        {!isEditingGuarantor && tenantData && (
          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={handleOpenEditor}
            activeOpacity={0.75}
          >
            <Ionicons
              name={hasSaved ? 'pencil-outline' : 'add-circle-outline'}
              size={15}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.headerActionText}>{hasSaved ? 'Edit' : 'Add'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {isLoading && !tenantData ? (
        <View style={styles.stateBox}>
          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          <Text style={styles.stateText}>Loading guarantor information...</Text>
        </View>
      ) : error && !tenantData && !is404 ? (
        <View style={styles.stateBox}>
          <Ionicons name="alert-circle-outline" size={20} color="#DC2626" />
          <Text style={styles.errorText}>
            Unable to load your Tenant profile right now. Please try again.
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRetryLoad} activeOpacity={0.8}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : is404 && !tenantData ? (
        <View style={styles.stateBox}>
          <Ionicons name="information-circle-outline" size={20} color={Palette.primary.darkGreen} />
          <Text style={styles.stateText}>
            Complete your Tenant employment profile first before adding optional guarantor details.
          </Text>
        </View>
      ) : isEditingGuarantor ? (
        <View style={styles.formContainer}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Full Name *</Text>
            <TextInput
              style={[styles.input, fieldErrors.name && styles.inputError]}
              value={form.name}
              onChangeText={(val) => handleFieldChange('name', val)}
              placeholder="Enter guarantor's full name"
              placeholderTextColor={Palette.neutrals.ash}
              editable={!isSaving}
            />
            {fieldErrors.name && <Text style={styles.inlineError}>{fieldErrors.name}</Text>}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Relationship</Text>
            <TextInput
              style={styles.input}
              value={form.relationship}
              onChangeText={(val) => handleFieldChange('relationship', val)}
              placeholder="e.g. Parent, Sibling, Colleague"
              placeholderTextColor={Palette.neutrals.ash}
              editable={!isSaving}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone Number *</Text>
            <TextInput
              style={[styles.input, fieldErrors.phone_number && styles.inputError]}
              value={form.phone_number}
              onChangeText={(val) => handleFieldChange('phone_number', val)}
              placeholder="Enter guarantor's phone number"
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="phone-pad"
              editable={!isSaving}
            />
            {fieldErrors.phone_number && (
              <Text style={styles.inlineError}>{fieldErrors.phone_number}</Text>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              style={[styles.input, fieldErrors.email && styles.inputError]}
              value={form.email}
              onChangeText={(val) => handleFieldChange('email', val)}
              placeholder="Enter guarantor's email address"
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isSaving}
            />
            {fieldErrors.email && <Text style={styles.inlineError}>{fieldErrors.email}</Text>}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Residential / Contact Address</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={form.address}
              onChangeText={(val) => handleFieldChange('address', val)}
              placeholder="Enter guarantor's address"
              placeholderTextColor={Palette.neutrals.ash}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              editable={!isSaving}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Employer / Organization</Text>
            <TextInput
              style={styles.input}
              value={form.employer}
              onChangeText={(val) => handleFieldChange('employer', val)}
              placeholder="Enter guarantor's employer"
              placeholderTextColor={Palette.neutrals.ash}
              editable={!isSaving}
            />
          </View>

          {submitError && (
            <View style={styles.submitErrorBanner}>
              <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
              <Text style={styles.submitErrorText}>{submitError}</Text>
            </View>
          )}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.cancelBtn, isSaving && styles.btnDisabled]}
              onPress={handleCancel}
              disabled={isSaving}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, isSaving && styles.btnDisabled]}
              onPress={handleSave}
              disabled={isSaving}
              activeOpacity={0.85}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
              ) : (
                <Text style={styles.saveBtnText}>Save Guarantor Details</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : hasSaved ? (
        <View style={styles.detailsList}>
          <InfoRow icon="person-outline" label="Full Name" value={savedGuarantor?.name} />
          <InfoRow icon="people-outline" label="Relationship" value={savedGuarantor?.relationship} />
          <InfoRow
            icon="call-outline"
            label="Phone Number"
            value={savedGuarantor?.phone_number || savedGuarantor?.phone}
          />
          <InfoRow icon="mail-outline" label="Email Address" value={savedGuarantor?.email} />
          <InfoRow icon="location-outline" label="Address" value={savedGuarantor?.address} />
          <InfoRow icon="briefcase-outline" label="Employer" value={savedGuarantor?.employer} isLast />
        </View>
      ) : (
        <View style={styles.emptyStateBox}>
          <Text style={styles.stateText}>
            No guarantor information added yet. Adding guarantor details is optional.
          </Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={handleOpenEditor}
            activeOpacity={0.85}
            disabled={!tenantData}
          >
            <Ionicons name="add-outline" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.addBtnText}>Add Guarantor Information</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

function InfoRow({
  icon,
  label,
  value,
  isLast = false,
}: {
  icon: any;
  label: string;
  value?: string;
  isLast?: boolean;
}) {
  return (
    <View style={[styles.infoRow, isLast && { borderBottomWidth: 0, paddingBottom: 0 }]}>
      <Ionicons name={icon} size={17} color={Palette.primary.darkGreen} />
      <View style={styles.infoStack}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value && value.trim() ? value : 'Not provided'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleBlock: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  cardSubtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
    lineHeight: 17,
  },
  headerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: Palette.primary.paleGreen,
  },
  headerActionText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  stateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  stateText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 19,
  },
  errorText: {
    fontFamily: 'P500',
    fontSize: 13,
    color: '#B91C1C',
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  retryBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  emptyStateBox: {
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
  },
  addBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  detailsList: {
    gap: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoStack: {
    flex: 1,
  },
  infoLabel: {
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  infoValue: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ink,
    marginTop: 1,
  },
  formContainer: {
    gap: 10,
  },
  fieldGroup: {
    gap: 4,
  },
  fieldLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
    backgroundColor: '#FAFAFA',
  },
  multilineInput: {
    minHeight: 72,
    paddingTop: 9,
  },
  inputError: {
    borderColor: '#DC2626',
  },
  inlineError: {
    fontFamily: 'P500',
    fontSize: 11,
    color: '#DC2626',
  },
  submitErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 10,
  },
  submitErrorText: {
    flex: 1,
    fontFamily: 'P500',
    fontSize: 12,
    color: '#B91C1C',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  saveBtn: {
    flex: 1.6,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
