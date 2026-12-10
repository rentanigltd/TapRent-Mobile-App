import { GenerateFinalNoticeToVacateRequest } from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';

export type FinalNoticeToVacateMode = 'tenancy' | 'manual';

export interface FinalNoticeToVacateFormValues {
  mode: FinalNoticeToVacateMode;

  // Mode A
  tenancy_id: string;
  selectedTenancy: LandlordTenantItem | null;

  // Mode B
  recipient_tenant_id: string;
  tenant_name: string;
  tenant_phone: string;
  tenant_email: string;
  property_address: string;
  unit_number: string;
  landlord_name: string;
  company_name: string;
  landlord_phone: string;
  landlord_email: string;
  landlord_address: string;

  // Notice particulars (Both modes)
  vacate_date: string;
  reason: string;
  prior_notice_to_quit_date: string;
  outstanding_description: string;
  amount_due: string;
  landlord_signature_url: string;
}

export type FinalNoticeToVacateFieldErrors = Partial<
  Record<keyof FinalNoticeToVacateFormValues, string>
>;

export const INITIAL_FINAL_NOTICE_TO_VACATE_VALUES: FinalNoticeToVacateFormValues =
  {
    mode: 'tenancy',
    tenancy_id: '',
    selectedTenancy: null,
    recipient_tenant_id: '',
    tenant_name: '',
    tenant_phone: '',
    tenant_email: '',
    property_address: '',
    unit_number: '',
    landlord_name: '',
    company_name: '',
    landlord_phone: '',
    landlord_email: '',
    landlord_address: '',
    vacate_date: '',
    reason: '',
    prior_notice_to_quit_date: '',
    outstanding_description: '',
    amount_due: '',
    landlord_signature_url: '',
  };

export function validateFinalNoticeToVacateForm(
  values: FinalNoticeToVacateFormValues
): FinalNoticeToVacateFieldErrors {
  const errors: FinalNoticeToVacateFieldErrors = {};

  if (values.mode === 'tenancy') {
    if (!values.tenancy_id.trim()) {
      errors.tenancy_id = 'Please select an active tenancy.';
    }
  } else {
    // Mode B
    if (!values.tenant_name.trim()) {
      errors.tenant_name = 'Tenant name is required.';
    }
    if (!values.property_address.trim()) {
      errors.property_address = 'Property address is required.';
    }
    if (!values.landlord_name.trim()) {
      errors.landlord_name = 'Landlord name is required.';
    }
  }

  if (values.amount_due.trim() !== '') {
    const parsed = parseFloat(values.amount_due);
    if (isNaN(parsed) || parsed < 0) {
      errors.amount_due = 'Amount due must be a valid non-negative number.';
    }
  }

  return errors;
}

export function buildFinalNoticeToVacatePayload(
  values: FinalNoticeToVacateFormValues,
  payg: {
    state: string;
    payment_method: 'wallet' | 'paystack';
    disclaimer_acknowledged: boolean;
    callback_url?: string;
  }
): GenerateFinalNoticeToVacateRequest {
  const payload: GenerateFinalNoticeToVacateRequest = {
    state: payg.state.trim(),
    payment_method: payg.payment_method,
    disclaimer_acknowledged: payg.disclaimer_acknowledged,
    ...(payg.callback_url ? { callback_url: payg.callback_url } : {}),
  };

  if (values.mode === 'tenancy') {
    payload.tenancy_id = values.tenancy_id.trim();
  } else {
    if (values.recipient_tenant_id.trim()) {
      payload.recipient_tenant_id = values.recipient_tenant_id.trim();
    }
    payload.tenant_name = values.tenant_name.trim();
    if (values.tenant_phone.trim()) {
      payload.tenant_phone = values.tenant_phone.trim();
    }
    if (values.tenant_email.trim()) {
      payload.tenant_email = values.tenant_email.trim();
    }
    payload.property_address = values.property_address.trim();
    if (values.unit_number.trim()) {
      payload.unit_number = values.unit_number.trim();
    }
    payload.landlord_name = values.landlord_name.trim();
    if (values.company_name.trim()) {
      payload.company_name = values.company_name.trim();
    }
    if (values.landlord_phone.trim()) {
      payload.landlord_phone = values.landlord_phone.trim();
    }
    if (values.landlord_email.trim()) {
      payload.landlord_email = values.landlord_email.trim();
    }
    if (values.landlord_address.trim()) {
      payload.landlord_address = values.landlord_address.trim();
    }
  }

  // Common particulars
  if (values.vacate_date.trim()) {
    payload.vacate_date = values.vacate_date.trim();
  }
  if (values.reason.trim()) {
    payload.reason = values.reason.trim();
  }
  if (values.prior_notice_to_quit_date.trim()) {
    payload.prior_notice_to_quit_date = values.prior_notice_to_quit_date.trim();
  }
  if (values.outstanding_description.trim()) {
    payload.outstanding_description = values.outstanding_description.trim();
  }
  if (values.amount_due.trim() !== '') {
    const parsed = parseFloat(values.amount_due);
    if (!isNaN(parsed) && parsed >= 0) {
      payload.amount_due = parsed;
    }
  }
  if (values.landlord_signature_url.trim()) {
    payload.landlord_signature_url = values.landlord_signature_url.trim();
  }

  return payload;
}

