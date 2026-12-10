import { PaystackCheckoutModal } from '@/components/billing';
import {
  LegalDocFormSection,
  LegalDocIntro,
} from '@/components/portal/legal-doc/LegalDocLayout';
import {
  LegalDocPayAsYouGoCard,
  LegalDocStatePicker,
} from '@/components/portal/legal-doc/LegalDocPayAsYouGoSection';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { AppInput } from '@/components/ui/app-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import {
  useGenerateNoticeToQuitMutation,
  useLazyGetDocumentByIdQuery,
} from '@/services/documentsApi';
import { useGetLandlordTenantsQuery } from '@/services/landlordApi';
import {
  LegalDocPaymentMethod,
  LegalDocPricingQuote,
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
  NoticeToQuitMode,
  validateNoticeToQuitForm,
} from '@/utils/noticeToQuitForm';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { NoticeSuccessView } from './NoticeSuccessView';

export interface NoticeToQuitFormViewProps {
  onDone: () => void;
}

export const NoticeToQuitFormView: React.FC<NoticeToQuitFormViewProps> =
  React.memo(({ onDone }) => {
    const { toast } = useToast();
    const user = useSelector(selectUser);

    const [values, setValues] = useState<NoticeToQuitFormValues>(
      INITIAL_NOTICE_TO_QUIT_VALUES
    );
    const [fieldErrors, setFieldErrors] = useState<NoticeToQuitFieldErrors>({});
    const [createdDoc, setCreatedDoc] =
      useState<VaultDocument<NoticeToQuitDocumentContent> | null>(null);
    const [selectedState, setSelectedState] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState<LegalDocPaymentMethod>('paystack');
    const [disclaimerAcknowledged, setDisclaimerAcknowledged] = useState<boolean>(false);
    const [pricingQuote, setPricingQuote] = useState<LegalDocPricingQuote | null>(null);
    const [paystackDoc, setPaystackDoc] =
      useState<VaultDocument<NoticeToQuitDocumentContent> | null>(null);
    const [isPaystackVisible, setIsPaystackVisible] = useState(false);

    const [triggerGetDoc] = useLazyGetDocumentByIdQuery();

    const {
      data: tenantsResponse,
      isLoading: isLoadingTenancies,
      isError: isTenanciesError,
      refetch: refetchTenancies,
    } = useGetLandlordTenantsQuery();
    const activeTenancies: LandlordTenantItem[] = tenantsResponse?.data || [];

    const [generateNoticeToQuit, { isLoading: isSubmitting }] =
      useGenerateNoticeToQuitMutation();

    useEffect(() => {
      if (user) {
        setValues((prev) => ({
          ...prev,
          landlord_name:
            prev.landlord_name ||
            `${(user as any)?.first_name || ''} ${(user as any)?.last_name || ''}`.trim() ||
            user.name ||
            '',
          landlord_email: prev.landlord_email || user.email || '',
          landlord_phone: prev.landlord_phone || (user as any)?.phone || '',
        }));
      }
    }, [user]);

    const handleSelectMode = useCallback((mode: NoticeToQuitMode) => {
      setValues((prev) => ({ ...prev, mode }));
      setFieldErrors({});
    }, []);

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
      if (!selectedState.trim()) {
        toast.error('Please select the property state from the dropdown.');
        return;
      }

      const errors = validateNoticeToQuitForm(values);
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return;
      }

      if (!disclaimerAcknowledged) {
        toast.error('Please acknowledge the TAPRENT legal platform disclaimer.');
        return;
      }

      try {
        const payload = buildNoticeToQuitPayload(values, {
          state: selectedState,
          payment_method: paymentMethod,
          disclaimer_acknowledged: disclaimerAcknowledged,
        });
        const result = await generateNoticeToQuit(payload).unwrap();
        const doc =
          result?.data ??
          (result as unknown as VaultDocument<NoticeToQuitDocumentContent>);
        if (doc) {
          if (doc.authorization_url && doc.payment_status !== 'paid') {
            setPaystackDoc(doc);
            setIsPaystackVisible(true);
          } else {
            setCreatedDoc(doc);
            toast.success('Payment confirmed! Notice to Quit submitted for legal review.');
          }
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
    }, [
      selectedState,
      values,
      disclaimerAcknowledged,
      paymentMethod,
      generateNoticeToQuit,
      toast,
    ]);

    const handleVerifyPaystackDoc = useCallback(async (): Promise<boolean> => {
      if (!paystackDoc?.id) return false;
      try {
        const res = await triggerGetDoc(paystackDoc.id, false).unwrap();
        const latest = res?.data;
        const status = String(latest?.status || '').toLowerCase();
        const payStatus = String(latest?.payment_status || '').toLowerCase();
        return (
          payStatus === 'paid' ||
          status === 'pending_legal_review' ||
          status === 'approved' ||
          status === 'issued'
        );
      } catch {
        return false;
      }
    }, [paystackDoc?.id, triggerGetDoc]);

    const isModeValid =
      values.mode === 'tenancy'
        ? Boolean(values.tenancy_id.trim())
        : Boolean(
            values.tenant_name.trim() &&
              values.property_address.trim() &&
              values.landlord_name.trim()
          );
    const isSubmitDisabled =
      isSubmitting || !isModeValid || !selectedState || !disclaimerAcknowledged;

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
            landlord/tenant law and the nature of the tenancy — not by this form.
          </Text>
        </View>

        {/* Step 2: Property State Dropdown */}
        <LegalDocStatePicker value={selectedState} onSelect={setSelectedState} />

        {/* Mode Selector (Active Tenancy vs Manual / Offline Entry) */}
        <View style={styles.modeTabs}>
          <TouchableOpacity
            style={[styles.modeTab, values.mode === 'tenancy' && styles.modeTabActive]}
            onPress={() => handleSelectMode('tenancy')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: values.mode === 'tenancy' }}
          >
            <Ionicons
              name="link-outline"
              size={16}
              color={values.mode === 'tenancy' ? C.green : C.muted}
            />
            <Text
              style={[
                styles.modeTabText,
                values.mode === 'tenancy' && styles.modeTabTextActive,
              ]}
            >
              Active Tenancy
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeTab, values.mode === 'manual' && styles.modeTabActive]}
            onPress={() => handleSelectMode('manual')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: values.mode === 'manual' }}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color={values.mode === 'manual' ? C.green : C.muted}
            />
            <Text
              style={[
                styles.modeTabText,
                values.mode === 'manual' && styles.modeTabTextActive,
              ]}
            >
              Manual / Offline
            </Text>
          </TouchableOpacity>
        </View>

        {/* Section 1: Tenancy Selection or Manual Entry */}
        {values.mode === 'tenancy' ? (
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
                  No active tenancies found. Switch to Manual / Offline Entry above to proceed.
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
        ) : (
          <LegalDocFormSection number="01" title="Tenant, Property & Landlord Particulars">
            <AppInput
              label="Tenant Full Name *"
              value={values.tenant_name}
              onChangeText={(v) => handleField('tenant_name', v)}
              placeholder="e.g. Chinedu Eze"
              error={fieldErrors.tenant_name}
            />
            <AppInput
              label="Tenant Phone Number"
              value={values.tenant_phone}
              onChangeText={(v) => handleField('tenant_phone', v)}
              keyboardType="phone-pad"
              placeholder="e.g. +2348055556666"
              containerStyle={styles.inputGap}
            />
            <AppInput
              label="Tenant Email Address"
              value={values.tenant_email}
              onChangeText={(v) => handleField('tenant_email', v)}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="e.g. tenant@example.com"
              containerStyle={styles.inputGap}
            />
            <AppInput
              label="Property Address *"
              value={values.property_address}
              onChangeText={(v) => handleField('property_address', v)}
              placeholder="e.g. Flat 2B, 14 Admiralty Way, Lekki Phase 1"
              error={fieldErrors.property_address}
              containerStyle={styles.inputGap}
            />
            <AppInput
              label="Landlord Full Name *"
              value={values.landlord_name}
              onChangeText={(v) => handleField('landlord_name', v)}
              placeholder="e.g. Chief Adewale Ogunleye"
              error={fieldErrors.landlord_name}
              containerStyle={styles.inputGap}
            />
            <AppInput
              label="Landlord Phone Number"
              value={values.landlord_phone}
              onChangeText={(v) => handleField('landlord_phone', v)}
              keyboardType="phone-pad"
              placeholder="e.g. +2348031112233"
              containerStyle={styles.inputGap}
            />
            <AppInput
              label="Landlord Email Address"
              value={values.landlord_email}
              onChangeText={(v) => handleField('landlord_email', v)}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="e.g. landlord@example.com"
              containerStyle={styles.inputGap}
            />
          </LegalDocFormSection>
        )}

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

        {/* Steps 4 & 5: Split Fee Summary, Payment Method & Mandatory Disclaimer */}
        <LegalDocPayAsYouGoCard
          documentType="notice_to_quit"
          selectedState={selectedState}
          paymentMethod={paymentMethod}
          onSelectPaymentMethod={setPaymentMethod}
          disclaimerAcknowledged={disclaimerAcknowledged}
          onToggleDisclaimer={() => setDisclaimerAcknowledged((prev) => !prev)}
          onQuoteLoaded={setPricingQuote}
        />

        {/* Step 6: Pay & Submit */}
        <View style={styles.submitRow}>
          <TouchableOpacity
            style={[styles.submitBtn, isSubmitDisabled && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitDisabled}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Pay and Submit Notice to Quit"
          >
            {isSubmitting ? (
              <ActivityIndicator color={Palette.neutrals.white} size="small" />
            ) : (
              <>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={Palette.neutrals.white}
                />
                <Text style={styles.submitBtnText}>
                  {pricingQuote?.total_amount
                    ? `Pay ₦${Number(pricingQuote.total_amount).toLocaleString()} & Submit`
                    : 'Pay & Submit for Legal Review'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <PaystackCheckoutModal
          visible={isPaystackVisible}
          checkoutUrl={paystackDoc?.authorization_url || null}
          initialReference={paystackDoc?.payment_reference || null}
          planName="Notice to Quit"
          amountFormatted={
            paystackDoc?.total_amount
              ? `₦${Number(paystackDoc.total_amount).toLocaleString()}`
              : pricingQuote?.total_amount
                ? `₦${Number(pricingQuote.total_amount).toLocaleString()}`
                : undefined
          }
          onClose={() => setIsPaystackVisible(false)}
          onCancel={() => {
            setIsPaystackVisible(false);
            toast.info('Payment cancelled. Your notice remains unpaid until completed.');
          }}
          onSuccess={() => {
            setIsPaystackVisible(false);
            if (paystackDoc) {
              setCreatedDoc({ ...paystackDoc, status: 'pending_legal_review', payment_status: 'paid' });
            }
            toast.success('Payment confirmed! Notice to Quit submitted for legal review.');
          }}
          onVerifyEntitlement={handleVerifyPaystackDoc}
        />
      </ScrollView>
    );
  });

NoticeToQuitFormView.displayName = 'NoticeToQuitFormView';

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 4,
    gap: 6,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: Palette.neutrals.white,
  },
  modeTabText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: C.muted,
  },
  modeTabTextActive: {
    color: C.green,
    fontFamily: 'P600',
  },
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
