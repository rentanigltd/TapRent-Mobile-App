import {
  LegalDocFormSection,
  LegalDocIntro,
} from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { AppInput } from '@/components/ui/app-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useGenerateNoticeToQuitMutation } from '@/services/documentsApi';
import { useGetLandlordTenantsQuery } from '@/services/landlordApi';
import {
  NoticeToQuitDocumentContent,
  VaultDocument,
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';
import {
  buildNoticeToQuitPayload,
  INITIAL_NOTICE_TO_QUIT_VALUES,
  NOTICE_TO_QUIT_SERVICE_METHODS,
  NoticeToQuitFieldErrors,
  NoticeToQuitFormValues,
  validateNoticeToQuitForm,
} from '@/utils/noticeToQuitForm';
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

export interface NoticeToQuitFormViewProps {
  onDone: () => void;
}

export const NoticeToQuitFormView: React.FC<NoticeToQuitFormViewProps> =
  React.memo(({ onDone }) => {
    const { toast } = useToast();

    const [values, setValues] = useState<NoticeToQuitFormValues>(
      INITIAL_NOTICE_TO_QUIT_VALUES
    );
    const [fieldErrors, setFieldErrors] = useState<NoticeToQuitFieldErrors>({});
    const [createdDoc, setCreatedDoc] =
      useState<VaultDocument<NoticeToQuitDocumentContent> | null>(null);

    const {
      data: tenantsResponse,
      isLoading: isLoadingTenancies,
      isError: isTenanciesError,
      refetch: refetchTenancies,
    } = useGetLandlordTenantsQuery();
    const activeTenancies: LandlordTenantItem[] = tenantsResponse?.data || [];

    const [generateNoticeToQuit, { isLoading: isSubmitting }] =
      useGenerateNoticeToQuitMutation();

    const handleSelectTenancy = useCallback((tenancy: LandlordTenantItem) => {
      setValues((prev) => ({
        ...prev,
        tenancy_id: tenancy.tenancy_id || tenancy.id,
        selectedTenancy: tenancy,
      }));
      setFieldErrors((prev) => ({ ...prev, tenancy_id: undefined }));
    }, []);

    const handleField = useCallback(
      <K extends keyof NoticeToQuitFormValues>(
        key: K,
        value: NoticeToQuitFormValues[K]
      ) => {
        setValues((prev) => ({ ...prev, [key]: value }));
        setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
      },
      []
    );

    const handleSubmit = useCallback(async () => {
      const errors = validateNoticeToQuitForm(values);
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return;
      }

      try {
        const payload = buildNoticeToQuitPayload(values);
        const result = await generateNoticeToQuit(payload).unwrap();
        const doc =
          result?.data ??
          (result as unknown as VaultDocument<NoticeToQuitDocumentContent>);
        if (doc) {
          setCreatedDoc(doc);
          toast.success('Notice to Quit submitted for legal review.');
        } else {
          toast.error('Unexpected response from server. Please try again.');
        }
      } catch (err: unknown) {
        const message =
          err && typeof err === 'object' && 'data' in err
            ? (err as { data?: { message?: string } }).data?.message
            : undefined;
        toast.error(
          message ?? 'Failed to generate Notice to Quit. Please check your connection.'
        );
      }
    }, [values, generateNoticeToQuit, toast]);

    if (createdDoc) {
      return (
        <NoticeSuccessView
          document={createdDoc}
          title="Notice to Quit Generated"
          description={
            'Your Notice to Quit has been created and submitted for legal practitioner review and vetting. ' +
            'The statutory notice period is determined by applicable Nigerian landlord/tenant law and will appear in your document. ' +
            'Track its status and download copies anytime from your Document Vault.'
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
          title="Notice to Quit"
          description={
            'This notice formally requires the tenant to vacate and deliver up possession of the premises. ' +
            'The applicable statutory notice period is determined by the backend based on the tenancy type and Nigerian law — ' +
            'it is not set here by you.'
          }
        />

        {/* Legal Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Ionicons name="information-circle-outline" size={16} color="#B45309" />
          <Text style={styles.disclaimerText}>
            The notice period shown in the generated document is determined by applicable Nigerian
            landlord/tenant law and the nature of the tenancy — not by this form. The portal card
            label "7-Day Notice to Quit" reflects a common short tenancy category only.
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
                    style={[styles.tenancyCard, isSelected && styles.tenancyCardSelected]}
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

        {/* Section 2: Arrears (Optional) */}
        <LegalDocFormSection number="02" title="Rent Arrears (Optional)">
          <AppInput
            label="Rent Arrears (₦)"
            value={values.rent_arrears}
            onChangeText={(v) => handleField('rent_arrears', v)}
            keyboardType="numeric"
            placeholder="e.g. 4500000"
            error={fieldErrors.rent_arrears}
          />
          <AppInput
            label="Arrears Period"
            value={values.arrears_period}
            onChangeText={(v) => handleField('arrears_period', v)}
            placeholder="e.g. 2025/2026 Tenancy Period"
            containerStyle={styles.inputGap}
          />
        </LegalDocFormSection>

        {/* Section 3: Service Method */}
        <LegalDocFormSection number="03" title="Service Method">
          <Text style={styles.sectionHint}>How will the notice be delivered to the tenant?</Text>
          <View style={styles.optionList}>
            {NOTICE_TO_QUIT_SERVICE_METHODS.map((opt) => {
              const isSelected = values.service_method === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                  onPress={() => handleField('service_method', opt.value)}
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

        {/* Section 4: Signature URL (Optional) */}
        <LegalDocFormSection number="04" title="Landlord Signature (Optional)">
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
            accessibilityLabel="Generate Notice to Quit"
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
                <Text style={styles.submitBtnText}>Generate Notice to Quit</Text>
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

NoticeToQuitFormView.displayName = 'NoticeToQuitFormView';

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
