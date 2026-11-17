import {
  LegalDocFormSection,
  LegalDocIntro,
} from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { AppInput } from '@/components/ui/app-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useGenerateNoticeOfOwnersIntentionMutation } from '@/services/documentsApi';
import { useGetLandlordTenantsQuery } from '@/services/landlordApi';
import {
  NoticeOfOwnersIntentionDocumentContent,
  NoticeOfOwnersIntentionReason,
  VaultDocument,
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';
import {
  buildNoticeOfOwnersIntentionPayload,
  INITIAL_NOTICE_OF_OWNERS_INTENTION_VALUES,
  NOTICE_OF_OWNERS_INTENTION_REASONS,
  NoticeOfOwnersIntentionFieldErrors,
  NoticeOfOwnersIntentionFormValues,
  validateNoticeOfOwnersIntentionForm,
} from '@/utils/noticeOfOwnersIntentionForm';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NoticeSuccessView } from './NoticeSuccessView';

export interface NoticeOfOwnersIntentionFormViewProps {
  onDone: () => void;
}

const TENANCY_TYPES: { value: string; label: string }[] = [
  { value: 'annual', label: 'Annual' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'weekly', label: 'Weekly' },
];

export const NoticeOfOwnersIntentionFormView: React.FC<NoticeOfOwnersIntentionFormViewProps> =
  React.memo(({ onDone }) => {
    const { toast } = useToast();

    const [values, setValues] = useState<NoticeOfOwnersIntentionFormValues>(
      INITIAL_NOTICE_OF_OWNERS_INTENTION_VALUES
    );
    const [fieldErrors, setFieldErrors] =
      useState<NoticeOfOwnersIntentionFieldErrors>({});
    const [createdDoc, setCreatedDoc] =
      useState<VaultDocument<NoticeOfOwnersIntentionDocumentContent> | null>(null);

    const {
      data: tenantsResponse,
      isLoading: isLoadingTenancies,
      isError: isTenanciesError,
      refetch: refetchTenancies,
    } = useGetLandlordTenantsQuery();
    const activeTenancies: LandlordTenantItem[] = tenantsResponse?.data || [];

    const [generateNOI, { isLoading: isSubmitting }] =
      useGenerateNoticeOfOwnersIntentionMutation();

    const handleSelectTenancy = useCallback((tenancy: LandlordTenantItem) => {
      setValues((prev) => ({
        ...prev,
        tenancy_id: tenancy.tenancy_id || tenancy.id,
        selectedTenancy: tenancy,
      }));
      setFieldErrors((prev) => ({ ...prev, tenancy_id: undefined }));
    }, []);

    const handleField = useCallback(
      <K extends keyof NoticeOfOwnersIntentionFormValues>(
        key: K,
        value: NoticeOfOwnersIntentionFormValues[K]
      ) => {
        setValues((prev) => ({ ...prev, [key]: value }));
        setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
      },
      []
    );

    const handleToggleReason = useCallback(
      (reason: NoticeOfOwnersIntentionReason) => {
        setValues((prev) => {
          const next = new Set(prev.reasons);
          if (next.has(reason)) {
            next.delete(reason);
          } else {
            next.add(reason);
          }
          return { ...prev, reasons: next };
        });
      },
      []
    );

    const handleSubmit = useCallback(async () => {
      const errors = validateNoticeOfOwnersIntentionForm(values);
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return;
      }

      try {
        const payload = buildNoticeOfOwnersIntentionPayload(values);
        const result = await generateNOI(payload).unwrap();
        const doc =
          result?.data ??
          (result as unknown as VaultDocument<NoticeOfOwnersIntentionDocumentContent>);
        if (doc) {
          setCreatedDoc(doc);
          toast.success("Notice of Owner's Intention submitted for legal review.");
        } else {
          toast.error('Unexpected response from server. Please try again.');
        }
      } catch (err: unknown) {
        const message =
          err && typeof err === 'object' && 'data' in err
            ? (err as { data?: { message?: string } }).data?.message
            : undefined;
        toast.error(
          message ??
            "Failed to generate Notice of Owner's Intention. Please check your connection."
        );
      }
    }, [values, generateNOI, toast]);

    if (createdDoc) {
      return (
        <NoticeSuccessView
          document={createdDoc}
          title="Notice of Owner's Intention Generated"
          description={
            "Your Notice of Owner's Intention to Recover Possession has been created and submitted " +
            'for legal practitioner review and vetting. The notice period is determined by the backend ' +
            'based on tenancy type and applicable Nigerian law. Track status and download copies from your Document Vault.'
          }
          onDone={onDone}
        />
      );
    }

    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LegalDocIntro
          eyebrow="Statutory Notice"
          title="Notice of Owner's Intention"
          description={
            "Formal notice of the owner's intention to apply to court to recover possession of the premises. " +
            'The notice period is calculated by the backend from the tenancy type and applicable law.'
          }
        />

        {/* Legal Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Ionicons name="information-circle-outline" size={16} color="#B45309" />
          <Text style={styles.disclaimerText}>
            The notice period shown in the generated document is determined by applicable Nigerian
            landlord/tenant law — not by this form. The portal card label "30-Day Notice" reflects
            a common category only.
          </Text>
        </View>

        {/* Section 1: Tenancy Selection */}
        <LegalDocFormSection number="01" title="Select Tenancy">
          {isLoadingTenancies ? (
            <ActivityIndicator color={C.green} style={styles.loader} />
          ) : isTenanciesError ? (
            <TouchableOpacity onPress={refetchTenancies} style={styles.retryRow}>
              <Ionicons name="refresh-outline" size={16} color={C.green} />
              <Text style={styles.retryText}>Failed to load tenancies. Tap to retry.</Text>
            </TouchableOpacity>
          ) : activeTenancies.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                No active tenancies found. Add a tenant via the Tenants tab first.
              </Text>
            </View>
          ) : (
            <View style={styles.tenancyList}>
              {activeTenancies.map((t) => {
                const tid = t.tenancy_id || t.id;
                const isSelected = values.tenancy_id === tid;
                return (
                  <TouchableOpacity
                    key={tid}
                    style={[
                      styles.tenancyCard,
                      isSelected && styles.tenancyCardSelected,
                    ]}
                    onPress={() => handleSelectTenancy(t)}
                    activeOpacity={0.75}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={`${t.tenant_name} — ${t.property_title}`}
                  >
                    <View style={styles.tenancyCardInner}>
                      <Ionicons
                        name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                        size={20}
                        color={isSelected ? C.green : C.muted}
                      />
                      <View style={styles.tenancyCardText}>
                        <Text
                          style={[
                            styles.tenancyName,
                            isSelected && styles.tenancyNameSelected,
                          ]}
                        >
                          {t.tenant_name}
                        </Text>
                        <Text style={styles.tenancyAddress}>
                          {t.property_address || t.property_title}
                          {t.unit_number ? ` · Unit ${t.unit_number}` : ''}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
          {fieldErrors.tenancy_id ? (
            <Text style={styles.fieldError}>{fieldErrors.tenancy_id}</Text>
          ) : null}
        </LegalDocFormSection>

        {/* Section 2: Tenancy Type */}
        <LegalDocFormSection number="02" title="Tenancy Type">
          <Text style={styles.sectionHint}>
            Select the type of tenancy (used by the backend to compute the notice period).
          </Text>
          <View style={styles.optionList}>
            {TENANCY_TYPES.map((opt) => {
              const isSelected = values.tenancy_type === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                  onPress={() => handleField('tenancy_type', opt.value)}
                  activeOpacity={0.75}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                >
                  <Ionicons
                    name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={isSelected ? C.green : C.muted}
                  />
                  <Text
                    style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </LegalDocFormSection>

        {/* Section 3: Vacate Date */}
        <LegalDocFormSection number="03" title="Vacate Date (Optional)">
          <AppInput
            label="Required Vacate Date"
            value={values.vacate_date}
            onChangeText={(v) => handleField('vacate_date', v)}
            placeholder="e.g. 25 Dec 2026"
            error={fieldErrors.vacate_date}
          />
          <Text style={styles.sectionHint}>
            Enter the date by which the tenant must vacate. If left blank, the backend uses the
            tenancy expiry date.
          </Text>
        </LegalDocFormSection>

        {/* Section 4: Reasons */}
        <LegalDocFormSection number="04" title="Reason(s) for Recovery">
          <Text style={styles.sectionHint}>
            Select all applicable reasons. At least one is recommended.
          </Text>
          <View style={styles.reasonList}>
            {NOTICE_OF_OWNERS_INTENTION_REASONS.map((opt) => {
              const isChecked = values.reasons.has(opt.value);
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.checkRow, isChecked && styles.checkRowSelected]}
                  onPress={() => handleToggleReason(opt.value)}
                  activeOpacity={0.75}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isChecked }}
                >
                  <Ionicons
                    name={isChecked ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={isChecked ? C.green : C.muted}
                  />
                  <Text
                    style={[styles.checkLabel, isChecked && styles.checkLabelSelected]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </LegalDocFormSection>

        {/* Section 5: Outstanding Amounts */}
        <LegalDocFormSection number="05" title="Outstanding Amounts (Optional)">
          <AppInput
            label="Rent Outstanding (₦)"
            value={values.rent_outstanding}
            onChangeText={(v) => handleField('rent_outstanding', v)}
            keyboardType="numeric"
            placeholder="e.g. 1750000"
            error={fieldErrors.rent_outstanding}
          />
          <AppInput
            label="Other Charges (₦)"
            value={values.other_charges}
            onChangeText={(v) => handleField('other_charges', v)}
            keyboardType="numeric"
            placeholder="e.g. 150000"
            error={fieldErrors.other_charges}
            containerStyle={styles.inputGap}
          />
          <AppInput
            label="Description of Other Charges"
            value={values.other_charges_description}
            onChangeText={(v) => handleField('other_charges_description', v)}
            placeholder="e.g. Estate service charge and diesel levy arrears"
            error={fieldErrors.other_charges_description}
            containerStyle={styles.inputGap}
          />
        </LegalDocFormSection>

        {/* Section 6: Signature URL */}
        <LegalDocFormSection number="06" title="Landlord Signature (Optional)">
          <AppInput
            label="Signature Image URL"
            value={values.landlord_signature_url}
            onChangeText={(v) => handleField('landlord_signature_url', v)}
            placeholder="https://..."
            autoCapitalize="none"
            keyboardType="url"
          />
          <Text style={styles.sectionHint}>
            Upload your signature to a hosting service and paste the URL here.
          </Text>
        </LegalDocFormSection>

        {/* Submit */}
        <View style={styles.submitRow}>
          <TouchableOpacity
            style={[
              styles.submitBtn,
              (isSubmitting || !values.tenancy_id) && styles.submitBtnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting || !values.tenancy_id}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Generate Notice of Owner's Intention"
          >
            {isSubmitting ? (
              <ActivityIndicator color={Palette.neutrals.white} size="small" />
            ) : (
              <>
                <Ionicons
                  name="document-text-outline"
                  size={18}
                  color={Palette.neutrals.white}
                />
                <Text style={styles.submitBtnText}>
                  Generate Notice of Owner's Intention
                </Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.creditNote}>
            Consumes 1 legal document credit · Submitted for legal review
          </Text>
        </View>
      </ScrollView>
    );
  });

NoticeOfOwnersIntentionFormView.displayName = 'NoticeOfOwnersIntentionFormView';

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 48,
    gap: SpacingScale.lg,
  },
  loader: { marginVertical: 12 },
  retryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  retryText: {
    ...Typography.bodyS,
    color: C.green,
  },
  emptyBox: {
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  emptyText: {
    ...Typography.bodyS,
    color: C.muted,
    lineHeight: 20,
  },
  disclaimerBox: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 12,
    gap: 8,
    alignItems: 'flex-start',
  },
  disclaimerText: {
    ...Typography.bodyS,
    color: '#92400E',
    lineHeight: 18,
    flex: 1,
  },
  tenancyList: { gap: 8 },
  tenancyCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.line,
    padding: 12,
    backgroundColor: '#FAFBF9',
  },
  tenancyCardSelected: {
    borderColor: C.green,
    backgroundColor: '#F0FBF4',
  },
  tenancyCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tenancyCardText: { flex: 1 },
  tenancyName: {
    ...Typography.labelM,
    color: C.ink,
  },
  tenancyNameSelected: { color: C.green },
  tenancyAddress: {
    ...Typography.bodyS,
    color: C.muted,
    marginTop: 2,
  },
  fieldError: {
    ...Typography.caption,
    color: C.error,
    marginTop: 4,
  },
  inputGap: { marginTop: SpacingScale.sm },
  sectionHint: {
    ...Typography.bodyS,
    color: C.muted,
    lineHeight: 18,
    marginBottom: 8,
  },
  optionList: { gap: 8 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: '#FAFBF9',
  },
  optionRowSelected: {
    borderColor: C.green,
    backgroundColor: '#F0FBF4',
  },
  optionLabel: {
    ...Typography.bodyS,
    color: C.ink,
  },
  optionLabelSelected: { color: C.green, fontWeight: '600' },
  reasonList: { gap: 8 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: '#FAFBF9',
  },
  checkRowSelected: {
    borderColor: C.green,
    backgroundColor: '#F0FBF4',
  },
  checkLabel: {
    ...Typography.bodyS,
    color: C.ink,
  },
  checkLabelSelected: { color: C.green, fontWeight: '600' },
  submitRow: {
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
  },
  submitBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 50,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: {
    ...Typography.labelL,
    color: Palette.neutrals.white,
    fontWeight: '700',
  },
  creditNote: {
    ...Typography.caption,
    color: C.muted,
    textAlign: 'center',
  },
});
