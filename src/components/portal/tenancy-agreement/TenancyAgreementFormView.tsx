import { PaystackCheckoutModal } from '@/components/billing';
import {
  LegalDocFormSection,
  LegalDocHalf,
  LegalDocHalfRow,
} from '@/components/portal/legal-doc/LegalDocLayout';
import {
  LegalDocPayAsYouGoCard,
  LegalDocStatePicker,
} from '@/components/portal/legal-doc/LegalDocPayAsYouGoSection';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { AppInput } from '@/components/ui/app-input';
import { DatePickerField } from '@/components/ui/date-picker-field';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import {
  useGenerateTenancyAgreementMutation,
  useLazyGetDocumentByIdQuery,
} from '@/services/documentsApi';
import { useGetLandlordTenantsQuery } from '@/services/landlordApi';
import {
  LegalDocPaymentMethod,
  LegalDocPricingQuote,
  TenancyAgreementDocumentContent,
  VaultDocument,
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';
import {
  buildTenancyAgreementPayload,
  INITIAL_TENANCY_AGREEMENT_VALUES,
  TenancyAgreementFieldErrors,
  TenancyAgreementFormValues,
  TenancyAgreementMode,
  validateTenancyAgreementForm,
} from '@/utils/tenancyAgreementForm';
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
import { TenancyAgreementSuccessView } from './TenancyAgreementSuccessView';

export interface TenancyAgreementFormViewProps {
  onDone: () => void;
}

export const TenancyAgreementFormView: React.FC<
  TenancyAgreementFormViewProps
> = ({ onDone }) => {
  const { modal, toast } = useToast();
  const user = useSelector(selectUser);

  const [values, setValues] = useState<TenancyAgreementFormValues>(
    INITIAL_TENANCY_AGREEMENT_VALUES
  );
  const [fieldErrors, setFieldErrors] = useState<TenancyAgreementFieldErrors>({});
  const [createdDoc, setCreatedDoc] =
    useState<VaultDocument<TenancyAgreementDocumentContent> | null>(null);
  const [selectedState, setSelectedState] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<LegalDocPaymentMethod>('paystack');
  const [disclaimerAcknowledged, setDisclaimerAcknowledged] = useState<boolean>(false);
  const [pricingQuote, setPricingQuote] = useState<LegalDocPricingQuote | null>(null);
  const [paystackDoc, setPaystackDoc] =
    useState<VaultDocument<TenancyAgreementDocumentContent> | null>(null);
  const [isPaystackVisible, setIsPaystackVisible] = useState(false);

  const [triggerGetDoc] = useLazyGetDocumentByIdQuery();

  // Fetch active tenancies for Mode A
  const {
    data: tenantsResponse,
    isLoading: isLoadingTenancies,
    isError: isTenanciesError,
    refetch: refetchTenancies,
  } = useGetLandlordTenantsQuery();

  const activeTenancies: LandlordTenantItem[] = tenantsResponse?.data || [];

  // Generate Tenancy Agreement Mutation
  const [generateAgreement, { isLoading: isSubmitting }] =
    useGenerateTenancyAgreementMutation();

  // Prefill landlord info from authenticated user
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

  // Handle Mode Switch
  const handleSelectMode = (mode: TenancyAgreementMode) => {
    setValues((prev) => ({ ...prev, mode }));
    setFieldErrors({});
  };

  // Handle Tenancy Selection in Mode A
  const handleSelectTenancy = (tenancy: LandlordTenantItem) => {
    setValues((prev) => ({
      ...prev,
      tenancy_id: tenancy.tenancy_id || tenancy.id,
      selectedTenancy: tenancy,
      property_address: tenancy.property_address || tenancy.property_title || '',
      tenant_name: tenancy.tenant_name || '',
      tenant_email: tenancy.tenant_email || tenancy.email || '',
      tenant_phone: tenancy.tenant_phone || tenancy.phone_number || '',
      recipient_tenant_id: tenancy.tenant_id,
      agreed_rent: tenancy.rent_amount ? String(tenancy.rent_amount) : '',
      caution_deposit: tenancy.caution_fee ? String(tenancy.caution_fee) : '',
      service_charge: tenancy.service_charge ? String(tenancy.service_charge) : '',
      commencement_date: tenancy.start_date || '',
      expiration_date: tenancy.end_date || '',
    }));
    setFieldErrors((prev) => ({
      ...prev,
      tenancy_id: undefined,
      property_address: undefined,
      tenant_name: undefined,
    }));
  };

  // Field change handler
  const setField = useCallback(
    <K extends keyof TenancyAgreementFormValues>(
      field: K,
      value: TenancyAgreementFormValues[K]
    ) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    },
    []
  );

  // Submit Handler
  const handleSubmit = async () => {
    if (!selectedState.trim()) {
      modal.error({
        title: 'Property State Required',
        message: 'Please select the state where the property is located from the dropdown.',
      });
      return;
    }

    const errors = validateTenancyAgreementForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      modal.error({
        title: 'Incomplete Details',
        message: 'Please fill in all required fields highlighted in red before submitting.',
      });
      return;
    }

    if (!disclaimerAcknowledged) {
      modal.error({
        title: 'Disclaimer Required',
        message:
          'Please acknowledge the TAPRENT platform disclaimer before proceeding to payment.',
      });
      return;
    }

    try {
      const payload = buildTenancyAgreementPayload(values, {
        state: selectedState,
        payment_method: paymentMethod,
        disclaimer_acknowledged: disclaimerAcknowledged,
      });
      const res: any = await generateAgreement(payload).unwrap();
      const doc: VaultDocument<TenancyAgreementDocumentContent> = res?.data || res;

      if (doc?.authorization_url && doc?.payment_status !== 'paid') {
        setPaystackDoc(doc);
        setIsPaystackVisible(true);
      } else {
        setCreatedDoc(doc);
        toast.success('Payment confirmed! Tenancy agreement submitted for legal review.');
      }
    } catch (err: any) {
      const errorMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to generate tenancy agreement. Please check details and retry.';
      modal.error({
        title: 'Generation Failed',
        message: errorMsg,
      });
    }
  };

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
    return <TenancyAgreementSuccessView document={createdDoc} onDone={onDone} />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Intro Banner */}
      <View style={styles.introBox}>
        <View style={styles.introIcon}>
          <Ionicons name="document-text" size={24} color={Palette.primary.darkGreen} />
        </View>
        <View style={styles.introTextCol}>
          <Text style={styles.introTitle}>Residential Tenancy Agreement</Text>
          <Text style={styles.introSub}>
            Pay-as-you-go enforceable tenancy contract reviewed and stamped by an independent
            licensed legal practitioner.
          </Text>
        </View>
      </View>

      {/* Step 2: Property State Dropdown */}
      <LegalDocStatePicker
        value={selectedState}
        onSelect={(state) => {
          setSelectedState(state);
          setField('governing_state', state);
        }}
      />

      {/* Section 01: Mode Selector */}
      <LegalDocFormSection
        number="01"
        title="Tenancy Source"
        description="Select an active tenancy on TAPRENT or enter custom property details"
      >
        <View style={styles.segmentWrap}>
          <TouchableOpacity
            style={[styles.segment, values.mode === 'tenancy' && styles.segmentSelected]}
            onPress={() => handleSelectMode('tenancy')}
            activeOpacity={0.8}
            accessibilityRole="radio"
            accessibilityState={{ checked: values.mode === 'tenancy' }}
          >
            <Ionicons
              name="link-outline"
              size={16}
              color={values.mode === 'tenancy' ? C.green : C.muted}
            />
            <Text
              style={[
                styles.segmentText,
                values.mode === 'tenancy' && styles.segmentTextSelected,
              ]}
            >
              Active Tenancy
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segment, values.mode === 'manual' && styles.segmentSelected]}
            onPress={() => handleSelectMode('manual')}
            activeOpacity={0.8}
            accessibilityRole="radio"
            accessibilityState={{ checked: values.mode === 'manual' }}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color={values.mode === 'manual' ? C.green : C.muted}
            />
            <Text
              style={[
                styles.segmentText,
                values.mode === 'manual' && styles.segmentTextSelected,
              ]}
            >
              Manual Entry
            </Text>
          </TouchableOpacity>
        </View>

        {/* Mode A: Tenancy Picker */}
        {values.mode === 'tenancy' ? (
          <View style={styles.tenancyPickerBox}>
            <Text style={styles.pickerLabel}>Choose Active Tenancy</Text>
            {isLoadingTenancies ? (
              <View style={styles.centerLoading}>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Loading your tenancies...</Text>
              </View>
            ) : isTenanciesError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>Failed to load tenancies.</Text>
                <TouchableOpacity onPress={refetchTenancies} style={styles.retryBtn}>
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : activeTenancies.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="folder-open-outline" size={24} color="#94A3B8" />
                <Text style={styles.emptyText}>
                  No active tenancies found on your account. Switch to Manual Entry to create an agreement.
                </Text>
              </View>
            ) : (
              <View style={styles.tenancyList}>
                {activeTenancies.map((t) => {
                  const isSelected =
                    values.tenancy_id === (t.tenancy_id || t.id);
                  return (
                    <TouchableOpacity
                      key={t.tenancy_id || t.id}
                      style={[
                        styles.tenancyCard,
                        isSelected && styles.tenancyCardSelected,
                      ]}
                      onPress={() => handleSelectTenancy(t)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.radioRow}>
                        <View
                          style={[
                            styles.radioCircle,
                            isSelected && styles.radioCircleSelected,
                          ]}
                        >
                          {isSelected ? <View style={styles.radioInner} /> : null}
                        </View>
                        <View style={styles.tenancyCardInfo}>
                          <Text style={styles.tenancyTenantName}>
                            {t.tenant_name}
                          </Text>
                          <Text style={styles.tenancyPropertyAddr} numberOfLines={1}>
                            {t.property_address || t.property_title}
                          </Text>
                          <Text style={styles.tenancyRent}>
                            ₦{Number(t.rent_amount || 0).toLocaleString()} / year
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
            {fieldErrors.tenancy_id ? (
              <Text style={styles.inlineError}>{fieldErrors.tenancy_id}</Text>
            ) : null}
          </View>
        ) : null}
      </LegalDocFormSection>

      {/* Section 02: Property Details */}
      <LegalDocFormSection
        number="02"
        title="Property Details"
        description="Physical location and specifications of the leased premises"
      >
        <AppInput
          label="Property Address *"
          value={values.property_address}
          onChangeText={(v) => setField('property_address', v)}
          placeholder="e.g. Flat 4B, 12 Alexander Avenue, Ikoyi, Lagos"
          error={fieldErrors.property_address}
        />
        <LegalDocHalfRow>
          <LegalDocHalf>
            <AppInput
              label="Estate / Building"
              value={values.estate_name}
              onChangeText={(v) => setField('estate_name', v)}
              placeholder="e.g. Alexander Heights"
            />
          </LegalDocHalf>
          <LegalDocHalf>
            <AppInput
              label="Property Type"
              value={values.property_type}
              onChangeText={(v) => setField('property_type', v)}
              placeholder="e.g. 3-Bed Apartment"
            />
          </LegalDocHalf>
        </LegalDocHalfRow>
        <LegalDocHalfRow>
          <LegalDocHalf>
            <AppInput
              label="Floor Level"
              value={values.floor_level}
              onChangeText={(v) => setField('floor_level', v)}
              placeholder="e.g. 2nd Floor"
            />
          </LegalDocHalf>
          <LegalDocHalf>
            <AppInput
              label="Number of Bedrooms"
              value={values.bedrooms_count}
              onChangeText={(v) => setField('bedrooms_count', v)}
              placeholder="e.g. 3"
              keyboardType="numeric"
            />
          </LegalDocHalf>
        </LegalDocHalfRow>
        <AppInput
          label="Fixtures & Inclusions"
          value={values.other_details}
          onChangeText={(v) => setField('other_details', v)}
          placeholder="e.g. Fitted kitchen, 2 parking slots, standby generator"
        />
      </LegalDocFormSection>

      {/* Section 03: Tenant Details */}
      <LegalDocFormSection
        number="03"
        title="Tenant Information"
        description="Full legal name and contact details of the tenant"
      >
        <AppInput
          label="Tenant Full Legal Name *"
          value={values.tenant_name}
          onChangeText={(v) => setField('tenant_name', v)}
          placeholder="e.g. Dr. Babatunde Johnson"
          error={fieldErrors.tenant_name}
        />
        <LegalDocHalfRow>
          <LegalDocHalf>
            <AppInput
              label="Phone Number"
              value={values.tenant_phone}
              onChangeText={(v) => setField('tenant_phone', v)}
              placeholder="+234"
              keyboardType="phone-pad"
            />
          </LegalDocHalf>
          <LegalDocHalf>
            <AppInput
              label="Email Address"
              value={values.tenant_email}
              onChangeText={(v) => setField('tenant_email', v)}
              placeholder="tenant@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </LegalDocHalf>
        </LegalDocHalfRow>
      </LegalDocFormSection>

      {/* Section 04: Lease Term & Rent Financials */}
      <LegalDocFormSection
        number="04"
        title="Term & Financial Terms"
        description="Lease period and itemized financial breakdown"
      >
        <LegalDocHalfRow>
          <LegalDocHalf>
            <DatePickerField
              label="Commencement Date *"
              value={values.commencement_date}
              onChange={(v) => setField('commencement_date', v)}
              placeholder="Select start date"
              error={fieldErrors.commencement_date}
            />
          </LegalDocHalf>
          <LegalDocHalf>
            <DatePickerField
              label="Expiration Date *"
              value={values.expiration_date}
              onChange={(v) => setField('expiration_date', v)}
              placeholder="Select end date"
              error={fieldErrors.expiration_date}
            />
          </LegalDocHalf>
        </LegalDocHalfRow>

        <AppInput
          label="Duration Display"
          value={values.duration_display}
          onChangeText={(v) => setField('duration_display', v)}
          placeholder="e.g. One (1) Year"
        />

        <AppInput
          label="Agreed Annual Rent (₦) *"
          value={values.agreed_rent}
          onChangeText={(v) => setField('agreed_rent', v)}
          placeholder="e.g. 5,000,000"
          keyboardType="numeric"
          error={fieldErrors.agreed_rent}
        />

        <LegalDocHalfRow>
          <LegalDocHalf>
            <AppInput
              label="Caution Deposit (₦)"
              value={values.caution_deposit}
              onChangeText={(v) => setField('caution_deposit', v)}
              placeholder="e.g. 500,000"
              keyboardType="numeric"
            />
          </LegalDocHalf>
          <LegalDocHalf>
            <AppInput
              label="Service Charge (₦)"
              value={values.service_charge}
              onChangeText={(v) => setField('service_charge', v)}
              placeholder="e.g. 1,000,000"
              keyboardType="numeric"
            />
          </LegalDocHalf>
        </LegalDocHalfRow>

        <LegalDocHalfRow>
          <LegalDocHalf>
            <AppInput
              label="Agency Fee (₦)"
              value={values.agency_fee}
              onChangeText={(v) => setField('agency_fee', v)}
              placeholder="e.g. 250,000"
              keyboardType="numeric"
            />
          </LegalDocHalf>
          <LegalDocHalf>
            <AppInput
              label="Legal Fee (₦)"
              value={values.legal_fee}
              onChangeText={(v) => setField('legal_fee', v)}
              placeholder="e.g. 250,000"
              keyboardType="numeric"
            />
          </LegalDocHalf>
        </LegalDocHalfRow>
      </LegalDocFormSection>

      {/* Section 05: Designated Bank Account */}
      <LegalDocFormSection
        number="05"
        title="Rent Payment Account"
        description="Designated landlord or escrow bank account for rent remittance"
      >
        <AppInput
          label="Bank Name"
          value={values.bank_name}
          onChangeText={(v) => setField('bank_name', v)}
          placeholder="e.g. Guaranty Trust Bank (GTBank)"
        />
        <LegalDocHalfRow>
          <LegalDocHalf>
            <AppInput
              label="Account Name"
              value={values.account_name}
              onChangeText={(v) => setField('account_name', v)}
              placeholder="e.g. Adeleke Properties Escrow"
            />
          </LegalDocHalf>
          <LegalDocHalf>
            <AppInput
              label="Account Number"
              value={values.account_number}
              onChangeText={(v) => setField('account_number', v)}
              placeholder="e.g. 0123456789"
              keyboardType="numeric"
            />
          </LegalDocHalf>
        </LegalDocHalfRow>
      </LegalDocFormSection>

      {/* Section 06: Occupants & Rules */}
      <LegalDocFormSection
        number="06"
        title="Occupants & Rules"
        description="Permitted residents and property covenants"
      >
        <AppInput
          label="Approved Occupants"
          value={values.approved_occupants}
          onChangeText={(v) => setField('approved_occupants', v)}
          placeholder="e.g. Dr. Babatunde Johnson, spouse, and 2 dependants"
        />

        <Text style={styles.petPolicyLabel}>Pet Policy</Text>
        <View style={styles.petPolicyRow}>
          {[
            { label: 'With Consent', value: 'with_written_consent' },
            { label: 'No Pets', value: 'no_pets' },
            { label: 'Pets Allowed', value: 'allowed' },
          ].map((opt) => {
            const isSelected = values.pet_policy === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.petOptionBtn,
                  isSelected && styles.petOptionBtnSelected,
                ]}
                onPress={() => setField('pet_policy', opt.value as any)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.petOptionText,
                    isSelected && styles.petOptionTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </LegalDocFormSection>

      {/* Steps 4 & 5: Split Fee Summary, Payment Method & Mandatory Disclaimer */}
      <LegalDocPayAsYouGoCard
        documentType="residential_tenancy_agreement"
        selectedState={selectedState}
        paymentMethod={paymentMethod}
        onSelectPaymentMethod={setPaymentMethod}
        disclaimerAcknowledged={disclaimerAcknowledged}
        onToggleDisclaimer={() => setDisclaimerAcknowledged((prev) => !prev)}
        onQuoteLoaded={setPricingQuote}
      />

      {/* Step 6: Pay & Submit */}
      <View style={styles.submitContainer}>
        <TouchableOpacity
          style={[
            styles.submitBtn,
            (isSubmitting || !selectedState || !disclaimerAcknowledged) &&
              styles.submitBtnDisabled,
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting || !selectedState || !disclaimerAcknowledged}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Pay and Submit Tenancy Agreement"
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
          ) : (
            <>
              <Ionicons name="shield-checkmark-outline" size={20} color={Palette.neutrals.white} />
              <Text style={styles.submitBtnText}>
                {pricingQuote?.total_amount
                  ? `Pay ₦${Number(pricingQuote.total_amount).toLocaleString()} & Submit for Legal Review`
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
        planName="Residential Tenancy Agreement"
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
          toast.info('Payment cancelled. Your draft remains unpaid until completed.');
        }}
        onSuccess={() => {
          setIsPaystackVisible(false);
          if (paystackDoc) {
            setCreatedDoc({ ...paystackDoc, status: 'pending_legal_review', payment_status: 'paid' });
          }
          toast.success('Payment confirmed! Tenancy agreement submitted for legal review.');
        }}
        onVerifyEntitlement={handleVerifyPaystackDoc}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFBF9',
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    paddingBottom: 60,
    gap: SpacingScale.md,
  },
  introBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    padding: SpacingScale.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: SpacingScale.sm,
  },
  introIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  introTextCol: {
    flex: 1,
  },
  introTitle: {
    ...Typography.h4,
    fontWeight: '700',
    color: '#0F172A',
  },
  introSub: {
    ...Typography.bodyS,
    color: '#64748B',
    marginTop: 2,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 3,
    gap: 4,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  segmentSelected: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  segmentText: {
    ...Typography.bodyS,
    color: '#64748B',
    fontWeight: '500',
  },
  segmentTextSelected: {
    color: Palette.primary.darkGreen,
    fontWeight: '700',
  },
  tenancyPickerBox: {
    marginTop: 8,
    gap: 8,
  },
  pickerLabel: {
    ...Typography.labelM,
    color: '#334155',
    fontWeight: '600',
  },
  centerLoading: {
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    ...Typography.bodyS,
    color: '#64748B',
  },
  errorBox: {
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    ...Typography.bodyS,
    color: '#DC2626',
  },
  retryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
  },
  retryText: {
    ...Typography.labelM,
    color: '#DC2626',
    fontWeight: '600',
  },
  emptyBox: {
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    ...Typography.bodyS,
    color: '#64748B',
    textAlign: 'center',
  },
  tenancyList: {
    gap: 8,
  },
  tenancyCard: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    backgroundColor: Palette.neutrals.white,
    padding: SpacingScale.sm,
  },
  tenancyCardSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: '#F0FDF4',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: Palette.primary.darkGreen,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Palette.primary.darkGreen,
  },
  tenancyCardInfo: {
    flex: 1,
  },
  tenancyTenantName: {
    ...Typography.labelL,
    textTransform: 'capitalize',
    color: Palette.neutrals.charcoal
  },
  tenancyPropertyAddr: {
    ...Typography.bodyS,
    color: '#64748B',
    marginTop: 2,
  },
  tenancyRent: {
    ...Typography.caption,
    fontWeight: '600',
    color: Palette.primary.darkGreen,
    marginTop: 2,
  },
  inlineError: {
    ...Typography.caption,
    color: '#DC2626',
  },
  petPolicyLabel: {
    ...Typography.labelM,
    color: '#334155',
    marginBottom: 4,
  },
  petPolicyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  petOptionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petOptionBtnSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: '#F0FDF4',
  },
  petOptionText: {
    ...Typography.bodyS,
    color: '#64748B',
    fontWeight: '500',
  },
  petOptionTextSelected: {
    color: Palette.primary.darkGreen,
    fontWeight: '700',
  },
  submitContainer: {
    gap: SpacingScale.md,
    marginTop: SpacingScale.sm,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    padding: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  disclaimerText: {
    ...Typography.bodyS,
    color: '#166534',
    flex: 1,
    lineHeight: 18,
  },
  submitBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: Palette.primary.darkGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    ...Typography.labelL,
    color: Palette.neutrals.white,
    fontWeight: '700',
    fontSize: 16,
  },
});

