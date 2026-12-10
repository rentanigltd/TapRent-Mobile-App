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
  useGenerateFinalNoticeToVacateMutation,
  useLazyGetDocumentByIdQuery,
} from '@/services/documentsApi';
import { useGetLandlordTenantsQuery } from '@/services/landlordApi';
import {
  FinalNoticeToVacateDocumentContent,
  LegalDocPaymentMethod,
  LegalDocPricingQuote,
  VaultDocument,
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';
import {
  buildFinalNoticeToVacatePayload,
  FinalNoticeToVacateFieldErrors,
  FinalNoticeToVacateFormValues,
  FinalNoticeToVacateMode,
  INITIAL_FINAL_NOTICE_TO_VACATE_VALUES,
  validateFinalNoticeToVacateForm,
} from '@/utils/finalNoticeToVacateForm';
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

export interface FinalNoticeToVacateFormViewProps {
  onDone: () => void;
}

export const FinalNoticeToVacateFormView: React.FC<FinalNoticeToVacateFormViewProps> =
  React.memo(({ onDone }) => {
    const { toast } = useToast();
    const user = useSelector(selectUser);

    const [values, setValues] = useState<FinalNoticeToVacateFormValues>(
      INITIAL_FINAL_NOTICE_TO_VACATE_VALUES
    );
    const [fieldErrors, setFieldErrors] =
      useState<FinalNoticeToVacateFieldErrors>({});
    const [createdDoc, setCreatedDoc] =
      useState<VaultDocument<FinalNoticeToVacateDocumentContent> | null>(null);
    const [selectedState, setSelectedState] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState<LegalDocPaymentMethod>('paystack');
    const [disclaimerAcknowledged, setDisclaimerAcknowledged] = useState<boolean>(false);
    const [pricingQuote, setPricingQuote] = useState<LegalDocPricingQuote | null>(null);
    const [paystackDoc, setPaystackDoc] =
      useState<VaultDocument<FinalNoticeToVacateDocumentContent> | null>(null);
    const [isPaystackVisible, setIsPaystackVisible] = useState(false);

    const [triggerGetDoc] = useLazyGetDocumentByIdQuery();

    const {
      data: tenantsResponse,
      isLoading: isLoadingTenancies,
      isError: isTenanciesError,
      refetch: refetchTenancies,
    } = useGetLandlordTenantsQuery();
    const activeTenancies: LandlordTenantItem[] = tenantsResponse?.data || [];

    const [generateNotice, { isLoading: isSubmitting }] =
      useGenerateFinalNoticeToVacateMutation();

    // Prefill landlord info from authenticated user for Mode B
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

    const handleSelectMode = useCallback((mode: FinalNoticeToVacateMode) => {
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
      <K extends keyof FinalNoticeToVacateFormValues>(
        key: K,
        value: FinalNoticeToVacateFormValues[K]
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

      const errors = validateFinalNoticeToVacateForm(values);
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return;
      }

      if (!disclaimerAcknowledged) {
        toast.error('Please acknowledge the TAPRENT legal platform disclaimer.');
        return;
      }

      try {
        const payload = buildFinalNoticeToVacatePayload(values, {
          state: selectedState,
          payment_method: paymentMethod,
          disclaimer_acknowledged: disclaimerAcknowledged,
        });
        const result = await generateNotice(payload).unwrap();
        const doc =
          result?.data ??
          (result as unknown as VaultDocument<FinalNoticeToVacateDocumentContent>);
        if (doc) {
          if (doc.authorization_url && doc.payment_status !== 'paid') {
            setPaystackDoc(doc);
            setIsPaystackVisible(true);
          } else {
            setCreatedDoc(doc);
            toast.success('Payment confirmed! Final Notice to Vacate submitted for legal review.');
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
          message ??
            'Failed to generate Final Notice to Vacate. Please check your connection.'
        );
      }
    }, [
      selectedState,
      values,
      disclaimerAcknowledged,
      paymentMethod,
      generateNotice,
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

    if (createdDoc) {
      return (
        <NoticeSuccessView
          document={createdDoc as any}
          title="Final Notice to Vacate Generated"
          description={
            'Your Final Notice to Vacate Premises has been created and submitted for legal practitioner review. ' +
            'Under statutory rules, at least 7 clear days must lapse before court recovery. Track status and download copies anytime from your Document Vault.'
          }
          onDone={onDone}
        />
      );
    }

    const isSubmitDisabled =
      isSubmitting ||
      (values.mode === 'tenancy' && !values.tenancy_id) ||
      (values.mode === 'manual' &&
        (!values.tenant_name || !values.property_address || !values.landlord_name));

    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LegalDocIntro
          eyebrow="Vacate Notice"
          title="Final Notice to Vacate Premises"
          description={
            'Final formal demand requiring the tenant to deliver up keys and peaceful vacant possession. ' +
            'Statutory recovery rules require at least 7 clear days between service and the vacate date.'
          }
        />

        {/* Legal Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Ionicons name="information-circle-outline" size={16} color="#B45309" />
          <Text style={styles.disclaimerText}>
            Enforces a minimum of 7 clear days between service and the vacate date pursuant to
            applicable Nigerian recovery laws. The generated notice enters the legal review queue for vetting.
          </Text>
        </View>

        {/* Step 2: Property State Dropdown */}
        <LegalDocStatePicker value={selectedState} onSelect={setSelectedState} />

        {/* Mode Selector */}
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

        {/* Section 01: Mode-specific details */}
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
                  No active tenancies found. Switch to Manual Mode or add a tenancy first.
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
        ) : (
          <>
            <LegalDocFormSection number="01" title="Tenant Particulars">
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
                label="Tenant Email"
                value={values.tenant_email}
                onChangeText={(v) => handleField('tenant_email', v)}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="e.g. chinedu.eze@example.ng"
                containerStyle={styles.inputGap}
              />
              <AppInput
                label="Property Address *"
                value={values.property_address}
                onChangeText={(v) => handleField('property_address', v)}
                placeholder="e.g. 22 Glover Road, Ikoyi, Lagos"
                error={fieldErrors.property_address}
                containerStyle={styles.inputGap}
              />
              <AppInput
                label="Unit / Flat Number"
                value={values.unit_number}
                onChangeText={(v) => handleField('unit_number', v)}
                placeholder="e.g. Flat 4B"
                containerStyle={styles.inputGap}
              />
            </LegalDocFormSection>

            <LegalDocFormSection number="02" title="Landlord Particulars">
              <AppInput
                label="Landlord Full Name *"
                value={values.landlord_name}
                onChangeText={(v) => handleField('landlord_name', v)}
                placeholder="e.g. Otunba Adeleke Babatunde"
                error={fieldErrors.landlord_name}
              />
              <AppInput
                label="Company / Entity Name"
                value={values.company_name}
                onChangeText={(v) => handleField('company_name', v)}
                placeholder="e.g. Adeleke Properties Ltd"
                containerStyle={styles.inputGap}
              />
              <AppInput
                label="Landlord Phone"
                value={values.landlord_phone}
                onChangeText={(v) => handleField('landlord_phone', v)}
                keyboardType="phone-pad"
                placeholder="e.g. +2348022223333"
                containerStyle={styles.inputGap}
              />
              <AppInput
                label="Landlord Email"
                value={values.landlord_email}
                onChangeText={(v) => handleField('landlord_email', v)}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="e.g. otunba@adeleke.ng"
                containerStyle={styles.inputGap}
              />
              <AppInput
                label="Landlord Contact Address"
                value={values.landlord_address}
                onChangeText={(v) => handleField('landlord_address', v)}
                placeholder="e.g. Plot 10 Adeola Odeku, VI, Lagos"
                containerStyle={styles.inputGap}
              />
            </LegalDocFormSection>
          </>
        )}

        {/* Section: Notice Particulars */}
        <LegalDocFormSection
          number={values.mode === 'tenancy' ? '02' : '03'}
          title="Notice Particulars"
        >
          <AppInput
            label="Vacate Date"
            value={values.vacate_date}
            onChangeText={(v) => handleField('vacate_date', v)}
            placeholder="e.g. 20 Dec 2026"
            error={fieldErrors.vacate_date}
          />
          <Text style={styles.sectionHint}>
            Must allow at least 7 clear days between service and this date.
          </Text>

          <AppInput
            label="Reason for Recovery"
            value={values.reason}
            onChangeText={(v) => handleField('reason', v)}
            placeholder="e.g. Expiration of statutory Notice to Quit, accumulated rent arrears..."
            containerStyle={styles.inputGap}
          />

          <AppInput
            label="Prior Notice to Quit Date"
            value={values.prior_notice_to_quit_date}
            onChangeText={(v) => handleField('prior_notice_to_quit_date', v)}
            placeholder="e.g. 01 Nov 2026"
            containerStyle={styles.inputGap}
          />
          <Text style={styles.sectionHint}>
            Date on which the preceding Notice to Quit was served, if applicable.
          </Text>
        </LegalDocFormSection>

        {/* Section: Arrears & Amount Due */}
        <LegalDocFormSection
          number={values.mode === 'tenancy' ? '03' : '04'}
          title="Outstanding Arrears (Optional)"
        >
          <AppInput
            label="Total Amount Due (₦)"
            value={values.amount_due}
            onChangeText={(v) => handleField('amount_due', v)}
            keyboardType="numeric"
            placeholder="e.g. 3500000"
            error={fieldErrors.amount_due}
          />

          <AppInput
            label="Arrears Description"
            value={values.outstanding_description}
            onChangeText={(v) => handleField('outstanding_description', v)}
            placeholder="e.g. Arrears of annual residential rent for 2025/2026 tenancy term"
            containerStyle={styles.inputGap}
          />
        </LegalDocFormSection>

        {/* Section: Landlord Signature */}
        <LegalDocFormSection
          number={values.mode === 'tenancy' ? '04' : '05'}
          title="Landlord Signature (Optional)"
        >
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
          documentType="final_notice_to_vacate"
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
            style={[
              styles.submitBtn,
              (isSubmitDisabled || !selectedState || !disclaimerAcknowledged) &&
                styles.submitBtnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isSubmitDisabled || !selectedState || !disclaimerAcknowledged}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Pay and Submit Final Notice to Vacate"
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
          planName="Final Notice to Vacate"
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
            toast.success('Payment confirmed! Final Notice to Vacate submitted for legal review.');
          }}
          onVerifyEntitlement={handleVerifyPaystackDoc}
        />
      </ScrollView>
    );
  });

FinalNoticeToVacateFormView.displayName = 'FinalNoticeToVacateFormView';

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
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#EEF2EE',
    borderRadius: 10,
    padding: 4,
    gap: 6,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  modeTabText: {
    ...Typography.labelM,
    color: C.muted,
  },
  modeTabTextActive: {
    color: C.green,
    fontWeight: '700',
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
    marginTop: 4,
    marginBottom: 4,
  },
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

