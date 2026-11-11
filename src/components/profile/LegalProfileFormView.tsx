import {
  LegalAssetPreview,
  LegalProfileStatusCard,
} from '@/components/profile/LegalProfileSubcomponents';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  LegalPractitionerProfileData,
  LegalProfileFieldErrors,
  LegalProfileFieldKey,
  LegalProfileFormValues,
  LegalProfileStatusSummary,
} from '@/types/legalProfile';
import { NIGERIA_JURISDICTION_STATES } from '@/utils/legalProfileForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export interface LegalProfileFormViewProps {
  isOnboardingMode: boolean;
  existingProfile?: LegalPractitionerProfileData | null;
  statusSummary: LegalProfileStatusSummary;
  formValues: LegalProfileFormValues;
  fieldErrors: LegalProfileFieldErrors;
  submitError: string | null;
  lastSavedMessage: string | null;
  isSaving: boolean;
  hasUserEdited: boolean;
  onUpdateField: (field: LegalProfileFieldKey, value: string) => void;
  onSave: () => void;
  onReset: () => void;
}

export const LegalProfileFormView = React.memo(function LegalProfileFormView({
  isOnboardingMode,
  existingProfile,
  statusSummary,
  formValues,
  fieldErrors,
  submitError,
  lastSavedMessage,
  isSaving,
  hasUserEdited,
  onUpdateField,
  onSave,
  onReset,
}: LegalProfileFormViewProps) {
  const [isJurisdictionPickerOpen, setIsJurisdictionPickerOpen] =
    useState(false);

  return (
    <View style={styles.container}>
      <LegalProfileStatusCard
        isOnboardingMode={isOnboardingMode}
        statusSummary={statusSummary}
        existingProfile={existingProfile}
      />

      {isOnboardingMode ? (
        <View style={styles.onboardingInfoBanner}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.onboardingInfoText}>
            Why we request these details: Your Supreme Court / NBA Bar Number,
            practice jurisdiction, office address, and hosted signature & stamp
            URLs are saved to your Legal Practitioner profile so you do not have
            to re-enter them during statutory document reviews.
          </Text>
        </View>
      ) : null}

      {lastSavedMessage ? (
        <View style={styles.savedBanner}>
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.savedBannerText}>{lastSavedMessage}</Text>
        </View>
      ) : null}

      {submitError ? (
        <View style={styles.errorBanner}>
          <Ionicons
            name="alert-circle"
            size={18}
            color={Palette.semantic.errorRed}
          />
          <Text style={styles.errorBannerText}>{submitError}</Text>
        </View>
      ) : null}

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Professional Identity</Text>
        <Text style={styles.sectionSubtitle}>
          Required fields are marked with an asterisk (*). Independent
          practitioners may leave Law Firm / Chambers blank.
        </Text>

        {/* NBA Bar Number (Required) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>
            NBA / Supreme Court Bar Number <Text style={styles.requiredMark}>*</Text>
          </Text>
          <TextInput
            style={[
              styles.input,
              fieldErrors.bar_number ? styles.inputError : null,
            ]}
            value={formValues.bar_number}
            onChangeText={(text) => onUpdateField('bar_number', text)}
            placeholder="e.g. SCN/048192"
            placeholderTextColor={Palette.neutrals.ash}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!isSaving}
          />
          {fieldErrors.bar_number ? (
            <Text style={styles.fieldErrorText}>{fieldErrors.bar_number}</Text>
          ) : (
            <Text style={styles.fieldHint}>
              Enter your enrollment number exactly as issued (slashes, hyphens,
              and alphanumeric characters are preserved).
            </Text>
          )}
        </View>

        {/* Full Name (Optional / Documented) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>
            Official Legal Name / Title (Optional)
          </Text>
          <TextInput
            style={styles.input}
            value={formValues.full_name}
            onChangeText={(text) => onUpdateField('full_name', text)}
            placeholder="e.g. Barrister Adewale Bello SAN"
            placeholderTextColor={Palette.neutrals.ash}
            editable={!isSaving}
          />
        </View>

        {/* Law Firm / Chambers (Optional) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>
            Law Firm or Chambers (Optional for Independent Practitioners)
          </Text>
          <TextInput
            style={styles.input}
            value={formValues.law_firm}
            onChangeText={(text) => onUpdateField('law_firm', text)}
            placeholder="e.g. Adewale Bello & Co. Legal Practitioners"
            placeholderTextColor={Palette.neutrals.ash}
            editable={!isSaving}
          />
        </View>

        {/* Jurisdiction State (Required) */}
        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.fieldLabel}>
              Primary Jurisdiction State <Text style={styles.requiredMark}>*</Text>
            </Text>
            <TouchableOpacity
              onPress={() => setIsJurisdictionPickerOpen(true)}
              disabled={isSaving}
              activeOpacity={0.75}
            >
              <Text style={styles.pickerActionLink}>Choose from Nigerian States</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={[
              styles.input,
              fieldErrors.jurisdiction_state ? styles.inputError : null,
            ]}
            value={formValues.jurisdiction_state}
            onChangeText={(text) => onUpdateField('jurisdiction_state', text)}
            placeholder="e.g. Lagos or Lagos State"
            placeholderTextColor={Palette.neutrals.ash}
            editable={!isSaving}
          />
          {fieldErrors.jurisdiction_state ? (
            <Text style={styles.fieldErrorText}>
              {fieldErrors.jurisdiction_state}
            </Text>
          ) : null}
        </View>

        {/* Office Address (Required) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>
            Chambers / Practice Office Address{' '}
            <Text style={styles.requiredMark}>*</Text>
          </Text>
          <TextInput
            style={[
              styles.input,
              styles.multilineInput,
              fieldErrors.office_address ? styles.inputError : null,
            ]}
            value={formValues.office_address}
            onChangeText={(text) => onUpdateField('office_address', text)}
            placeholder="e.g. Plot 15 Marina Street, Lagos Island, Lagos"
            placeholderTextColor={Palette.neutrals.ash}
            multiline
            numberOfLines={2}
            editable={!isSaving}
          />
          {fieldErrors.office_address ? (
            <Text style={styles.fieldErrorText}>
              {fieldErrors.office_address}
            </Text>
          ) : null}
        </View>

        {/* Phone Number (Optional / Documented) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Practice Phone Number (Optional)</Text>
          <TextInput
            style={styles.input}
            value={formValues.phone_number}
            onChangeText={(text) => onUpdateField('phone_number', text)}
            placeholder="e.g. +2348031234567"
            placeholderTextColor={Palette.neutrals.ash}
            keyboardType="phone-pad"
            editable={!isSaving}
          />
        </View>
      </View>

      {/* Signature & Stamp/Seal URL Section */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          Digital Signature & NBA Stamp / Seal URLs
        </Text>
        <View style={styles.uploadLimitationBox}>
          <Ionicons
            name="cloud-outline"
            size={18}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.uploadLimitationText}>
            The Legal Practitioner Profile API accepts hosted HTTPS image URLs
            (such as Cloudinary links) for your signature and official NBA
            stamp/seal. Direct binary file upload is not exposed on this
            endpoint.
          </Text>
        </View>

        {/* Signature URL */}
        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.fieldLabel}>Signature Image URL (Optional)</Text>
            {formValues.signature_url ? (
              <TouchableOpacity
                onPress={() => onUpdateField('signature_url', '')}
                disabled={isSaving}
              >
                <Text style={styles.clearLink}>Clear</Text>
              </TouchableOpacity>
            ) : null}
          </View>
          <TextInput
            style={[
              styles.input,
              fieldErrors.signature_url ? styles.inputError : null,
            ]}
            value={formValues.signature_url}
            onChangeText={(text) => onUpdateField('signature_url', text)}
            placeholder="https://res.cloudinary.com/.../signature.png"
            placeholderTextColor={Palette.neutrals.ash}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            editable={!isSaving}
          />
          {fieldErrors.signature_url ? (
            <Text style={styles.fieldErrorText}>
              {fieldErrors.signature_url}
            </Text>
          ) : null}
          <LegalAssetPreview
            label="Signature"
            assetUrl={formValues.signature_url}
          />
        </View>

        {/* Stamp / Seal URL */}
        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.fieldLabel}>
              NBA Stamp / Seal Image URL (Optional)
            </Text>
            {formValues.stamp_seal_url ? (
              <TouchableOpacity
                onPress={() => onUpdateField('stamp_seal_url', '')}
                disabled={isSaving}
              >
                <Text style={styles.clearLink}>Clear</Text>
              </TouchableOpacity>
            ) : null}
          </View>
          <TextInput
            style={[
              styles.input,
              fieldErrors.stamp_seal_url ? styles.inputError : null,
            ]}
            value={formValues.stamp_seal_url}
            onChangeText={(text) => onUpdateField('stamp_seal_url', text)}
            placeholder="https://res.cloudinary.com/.../nba_seal.png"
            placeholderTextColor={Palette.neutrals.ash}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            editable={!isSaving}
          />
          {fieldErrors.stamp_seal_url ? (
            <Text style={styles.fieldErrorText}>
              {fieldErrors.stamp_seal_url}
            </Text>
          ) : null}
          <LegalAssetPreview
            label="NBA Stamp / Seal"
            assetUrl={formValues.stamp_seal_url}
          />
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsFooter}>
        <TouchableOpacity
          style={[styles.saveBtn, isSaving ? styles.saveBtnDisabled : null]}
          activeOpacity={0.85}
          disabled={isSaving}
          onPress={onSave}
        >
          {isSaving ? (
            <View style={styles.savingRow}>
              <ActivityIndicator size="small" color={Palette.neutrals.white} />
              <Text style={styles.saveBtnText}>Saving Profile...</Text>
            </View>
          ) : (
            <Text style={styles.saveBtnText}>
              {isOnboardingMode
                ? 'Save Professional Profile'
                : 'Update Professional Profile'}
            </Text>
          )}
        </TouchableOpacity>

        {hasUserEdited && !isSaving ? (
          <TouchableOpacity
            style={styles.resetBtn}
            activeOpacity={0.75}
            onPress={onReset}
          >
            <Text style={styles.resetBtnText}>Discard Unsaved Edits</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Jurisdiction Picker Modal */}
      <Modal
        visible={isJurisdictionPickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsJurisdictionPickerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Jurisdiction State</Text>
              <TouchableOpacity
                onPress={() => setIsJurisdictionPickerOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={Palette.neutrals.ink}
                />
              </TouchableOpacity>
            </View>
            <ScrollView
              style={styles.modalList}
              showsVerticalScrollIndicator={false}
            >
              {NIGERIA_JURISDICTION_STATES.map((stateName) => {
                const isSelected =
                  formValues.jurisdiction_state.trim().toLowerCase() ===
                    stateName.toLowerCase() ||
                  formValues.jurisdiction_state.trim().toLowerCase() ===
                    `${stateName.toLowerCase()} state`;
                return (
                  <TouchableOpacity
                    key={stateName}
                    style={[
                      styles.stateRow,
                      isSelected ? styles.stateRowSelected : null,
                    ]}
                    onPress={() => {
                      onUpdateField('jurisdiction_state', stateName);
                      setIsJurisdictionPickerOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.stateRowText,
                        isSelected ? styles.stateRowTextSelected : null,
                      ]}
                    >
                      {stateName}
                    </Text>
                    {isSelected ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={Palette.primary.darkGreen}
                      />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: SpacingScale.md,
  },
  onboardingInfoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  onboardingInfoText: {
    flex: 1,
    ...Typography.caption,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.neutrals.charcoal,
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  savedBannerText: {
    flex: 1,
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorBannerText: {
    flex: 1,
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.semantic.errorRed,
  },
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  sectionSubtitle: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
    lineHeight: 17,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  fieldLabel: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  requiredMark: {
    color: Palette.semantic.errorRed,
  },
  pickerActionLink: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  clearLink: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.semantic.errorRed,
  },
  input: {
    ...Typography.bodyS,
    fontSize: 14,
    color: Palette.neutrals.ink,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  multilineInput: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: Palette.semantic.errorRed,
    backgroundColor: '#FEF2F2',
  },
  fieldErrorText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.semantic.errorRed,
  },
  fieldHint: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
    lineHeight: 16,
  },
  uploadLimitationBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  uploadLimitationText: {
    flex: 1,
    ...Typography.caption,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.neutrals.charcoal,
  },
  actionsFooter: {
    gap: 10,
    marginTop: 4,
  },
  saveBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  resetBtn: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '72%',
    paddingBottom: SpacingScale.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.neutrals.border,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalList: {
    paddingHorizontal: SpacingScale.lg,
  },
  stateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.neutrals.border,
  },
  stateRowSelected: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  stateRowText: {
    ...Typography.bodyS,
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  stateRowTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
});
