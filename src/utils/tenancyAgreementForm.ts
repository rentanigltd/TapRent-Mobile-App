import {
  GenerateTenancyAgreementRequest,
  TenancyAgreementPetPolicy
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';

export type TenancyAgreementMode = 'tenancy' | 'manual';

export interface TenancyAgreementFormValues {
  mode: TenancyAgreementMode;
  tenancy_id?: string;
  selectedTenancy?: LandlordTenantItem | null;

  // Property Details
  property_address: string;
  estate_name: string;
  property_type: string;
  floor_level: string;
  bedrooms_count: string;
  other_details: string;

  // Tenant Details
  tenant_name: string;
  tenant_phone: string;
  tenant_email: string;
  tenant_address: string;
  recipient_tenant_id?: string;

  // Landlord Details
  landlord_name: string;
  company_name: string;
  landlord_phone: string;
  landlord_email: string;
  landlord_address: string;

  // Agent Details
  has_agent: boolean;
  agent_name: string;
  agency_name: string;
  agent_address: string;
  agent_phone: string;
  agent_email: string;
  lasrera_number: string;

  // Lease Terms
  commencement_date: string;
  expiration_date: string;
  duration_display: string;
  governing_state: string;

  // Financial Terms
  agreed_rent: string;
  caution_deposit: string;
  service_charge: string;
  agency_fee: string;
  legal_fee: string;
  other_charges: string;
  caution_refund_days: string;

  // Bank Account
  bank_name: string;
  account_name: string;
  account_number: string;

  // Occupants & Rules
  approved_occupants: string;
  pet_policy: TenancyAgreementPetPolicy;

  // Witnesses (Optional)
  landlord_witness_name: string;
  landlord_witness_address: string;
  landlord_witness_occupation: string;
  tenant_witness_name: string;
  tenant_witness_address: string;
  tenant_witness_occupation: string;
}

export type TenancyAgreementFieldErrors = Partial<
  Record<keyof TenancyAgreementFormValues, string>
>;

export const INITIAL_TENANCY_AGREEMENT_VALUES: TenancyAgreementFormValues = {
  mode: 'tenancy',
  property_address: '',
  estate_name: '',
  property_type: 'Apartment',
  floor_level: '',
  bedrooms_count: '',
  other_details: '',
  tenant_name: '',
  tenant_phone: '',
  tenant_email: '',
  tenant_address: '',
  landlord_name: '',
  company_name: '',
  landlord_phone: '',
  landlord_email: '',
  landlord_address: '',
  has_agent: false,
  agent_name: '',
  agency_name: '',
  agent_address: '',
  agent_phone: '',
  agent_email: '',
  lasrera_number: '',
  commencement_date: '',
  expiration_date: '',
  duration_display: '',
  governing_state: '',
  agreed_rent: '',
  caution_deposit: '',
  service_charge: '',
  agency_fee: '',
  legal_fee: '',
  other_charges: '',
  caution_refund_days: '14',
  bank_name: '',
  account_name: '',
  account_number: '',
  approved_occupants: '',
  pet_policy: 'with_written_consent',
  landlord_witness_name: '',
  landlord_witness_address: '',
  landlord_witness_occupation: '',
  tenant_witness_name: '',
  tenant_witness_address: '',
  tenant_witness_occupation: '',
};

export function validateTenancyAgreementForm(
  values: TenancyAgreementFormValues
): TenancyAgreementFieldErrors {
  const errors: TenancyAgreementFieldErrors = {};

  if (!values.property_address || !values.property_address.trim()) {
    errors.property_address = 'Property address is required.';
  }

  if (!values.tenant_name || !values.tenant_name.trim()) {
    errors.tenant_name = 'Tenant name is required.';
  }

  const rawRent = Number(values.agreed_rent.replace(/[^0-9.]/g, ''));
  if (!values.agreed_rent || isNaN(rawRent) || rawRent <= 0) {
    errors.agreed_rent = 'Valid agreed annual rent is required.';
  }

  if (!values.commencement_date || !values.commencement_date.trim()) {
    errors.commencement_date = 'Lease commencement date is required.';
  }

  if (!values.expiration_date || !values.expiration_date.trim()) {
    errors.expiration_date = 'Lease expiration date is required.';
  }

  if (values.mode === 'tenancy' && !values.tenancy_id) {
    errors.tenancy_id = 'Please select an existing tenancy from the list.';
  }

  return errors;
}

export function buildTenancyAgreementPayload(
  values: TenancyAgreementFormValues,
  payg: {
    state: string;
    payment_method: 'wallet' | 'paystack';
    disclaimer_acknowledged: boolean;
    callback_url?: string;
  }
): GenerateTenancyAgreementRequest {
  const parseNum = (val?: string): number | undefined => {
    if (!val) return undefined;
    const clean = val.replace(/[^0-9.]/g, '');
    const num = Number(clean);
    return isNaN(num) || num <= 0 ? undefined : num;
  };

  const resolvedState = payg.state.trim() || values.governing_state.trim() || 'Lagos';

  const payload: GenerateTenancyAgreementRequest = {
    // Pay-As-You-Go split-fee & legal compliance fields
    state: resolvedState,
    payment_method: payg.payment_method,
    disclaimer_acknowledged: payg.disclaimer_acknowledged,
    ...(payg.callback_url ? { callback_url: payg.callback_url } : {}),

    // Mode A: pass tenancy_id if in tenancy mode
    tenancy_id:
      values.mode === 'tenancy' && values.tenancy_id ? values.tenancy_id : undefined,

    // Property Address and Tenant Name ALWAYS passed (eliminates Mode A 400 error)
    property_address: values.property_address.trim(),
    tenant_name: values.tenant_name.trim(),

    // Lease terms
    commencement_date: values.commencement_date.trim(),
    expiration_date: values.expiration_date.trim(),
    duration_display: values.duration_display.trim() || 'One (1) Year',
    governing_state: resolvedState,

    // Financial terms
    agreed_rent: Number(values.agreed_rent.replace(/[^0-9.]/g, '')) || 0,
    caution_deposit: parseNum(values.caution_deposit),
    service_charge: parseNum(values.service_charge),
    agency_fee: parseNum(values.agency_fee),
    legal_fee: parseNum(values.legal_fee),
    other_charges: parseNum(values.other_charges),
    caution_refund_days: Number(values.caution_refund_days) || 14,

    // Tenant info
    tenant_phone: values.tenant_phone?.trim() || undefined,
    tenant_email: values.tenant_email?.trim() || undefined,
    tenant_address: values.tenant_address?.trim() || undefined,
    recipient_tenant_id: values.recipient_tenant_id || undefined,

    // Property info
    estate_name: values.estate_name?.trim() || undefined,
    property_type: values.property_type?.trim() || undefined,
    floor_level: values.floor_level?.trim() || undefined,
    bedrooms_count: values.bedrooms_count
      ? Number(values.bedrooms_count) || undefined
      : undefined,
    other_details: values.other_details?.trim() || undefined,

    // Landlord info
    landlord_name: values.landlord_name?.trim() || undefined,
    company_name: values.company_name?.trim() || undefined,
    landlord_phone: values.landlord_phone?.trim() || undefined,
    landlord_email: values.landlord_email?.trim() || undefined,
    landlord_address: values.landlord_address?.trim() || undefined,

    // Agent info
    has_agent: values.has_agent,
    agent_name: values.has_agent ? values.agent_name?.trim() || undefined : undefined,
    agency_name: values.has_agent ? values.agency_name?.trim() || undefined : undefined,
    agent_address: values.has_agent ? values.agent_address?.trim() || undefined : undefined,
    agent_phone: values.has_agent ? values.agent_phone?.trim() || undefined : undefined,
    agent_email: values.has_agent ? values.agent_email?.trim() || undefined : undefined,
    lasrera_number: values.has_agent ? values.lasrera_number?.trim() || undefined : undefined,

    // Bank Account
    bank_name: values.bank_name?.trim() || undefined,
    account_name: values.account_name?.trim() || undefined,
    account_number: values.account_number?.trim() || undefined,

    // Occupants and rules
    approved_occupants: values.approved_occupants?.trim() || undefined,
    pet_policy: values.pet_policy || 'with_written_consent',
  };

  // Optional witnesses
  if (values.landlord_witness_name?.trim()) {
    payload.landlord_witness = {
      name: values.landlord_witness_name.trim(),
      address: values.landlord_witness_address?.trim() || '',
      occupation: values.landlord_witness_occupation?.trim() || '',
    };
  }

  if (values.tenant_witness_name?.trim()) {
    payload.tenant_witness = {
      name: values.tenant_witness_name.trim(),
      address: values.tenant_witness_address?.trim() || '',
      occupation: values.tenant_witness_occupation?.trim() || '',
    };
  }

  return payload;
}

