import {
  GenerateNoticeToQuitRequest,
  NoticeToQuitServiceMethod,
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

export type NoticeToQuitMode = 'tenancy' | 'manual';

export interface NoticeToQuitFormValues {
  mode: NoticeToQuitMode;

  /** Active tenancy selected via Mode A selector. */
  tenancy_id: string;
  selectedTenancy: LandlordTenantItem | null;

  // Mode B (Manual / Offline entry)
  tenant_name: string;
  tenant_phone: string;
  tenant_email: string;
  property_address: string;
  landlord_name: string;
  landlord_phone: string;
  landlord_email: string;
  tenancy_type: string;

  /**
   * Optional rent arrears (₦). Leave as empty string when not applicable.
   * Backend accepts this as a number; we store string for text-input compatibility.
   */
  rent_arrears: string;

  /**
   * Description of the period for which arrears accrued (e.g. "2025/2026 Tenancy Period").
   * Optional.
   */
  arrears_period: string;

  /**
   * Service method for delivering the notice.
   * Defaults to 'personal' (hand delivery).
   */
  service_method: NoticeToQuitServiceMethod;

  /** Optional URL to a pre-uploaded landlord signature image. */
  landlord_signature_url: string;
}

export type NoticeToQuitFieldErrors = Partial<
  Record<keyof NoticeToQuitFormValues, string>
>;

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

export const INITIAL_NOTICE_TO_QUIT_VALUES: NoticeToQuitFormValues = {
  mode: 'tenancy',
  tenancy_id: '',
  selectedTenancy: null,
  tenant_name: '',
  tenant_phone: '',
  tenant_email: '',
  property_address: '',
  landlord_name: '',
  landlord_phone: '',
  landlord_email: '',
  tenancy_type: 'annual',
  rent_arrears: '',
  arrears_period: '',
  service_method: 'personal',
  landlord_signature_url: '',
};

export const NOTICE_TO_QUIT_SERVICE_METHODS: {
  value: NoticeToQuitServiceMethod;
  label: string;
}[] = [
  { value: 'personal', label: 'Personal / Hand Delivery' },
  { value: 'registered_mail', label: 'Registered Mail' },
  { value: 'substituted', label: 'Substituted Service' },
];

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export function validateNoticeToQuitForm(
  values: NoticeToQuitFormValues
): NoticeToQuitFieldErrors {
  const errors: NoticeToQuitFieldErrors = {};

  if (values.mode === 'tenancy') {
    if (!values.tenancy_id.trim()) {
      errors.tenancy_id = 'Please select an active tenancy.';
    }
  } else {
    if (!values.tenant_name.trim()) {
      errors.tenant_name = 'Tenant full name is required.';
    }
    if (!values.property_address.trim()) {
      errors.property_address = 'Property address is required.';
    }
    if (!values.landlord_name.trim()) {
      errors.landlord_name = 'Landlord full name is required.';
    }
  }

  if (values.rent_arrears.trim() !== '') {
    const parsed = parseFloat(values.rent_arrears);
    if (isNaN(parsed) || parsed < 0) {
      errors.rent_arrears = 'Rent arrears must be a valid non-negative amount.';
    }
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Payload builder
// ---------------------------------------------------------------------------

/**
 * Converts form values into the `POST /documents/notice-to-quit` request body.
 * Supports Mode A (tenancy-linked) and Mode B (manual / offline entry).
 */
export function buildNoticeToQuitPayload(
  values: NoticeToQuitFormValues,
  payg: {
    state: string;
    payment_method: 'wallet' | 'paystack';
    disclaimer_acknowledged: boolean;
    callback_url?: string;
  }
): GenerateNoticeToQuitRequest {
  const payload: GenerateNoticeToQuitRequest = {
    state: payg.state.trim(),
    payment_method: payg.payment_method,
    disclaimer_acknowledged: payg.disclaimer_acknowledged,
    ...(payg.callback_url ? { callback_url: payg.callback_url } : {}),
  };

  if (values.mode === 'tenancy') {
    payload.tenancy_id = values.tenancy_id.trim();
  } else {
    payload.tenant_name = values.tenant_name.trim();
    if (values.tenant_phone.trim()) payload.tenant_phone = values.tenant_phone.trim();
    if (values.tenant_email.trim()) payload.tenant_email = values.tenant_email.trim();
    payload.property_address = values.property_address.trim();
    payload.landlord_name = values.landlord_name.trim();
    if (values.landlord_phone.trim()) payload.landlord_phone = values.landlord_phone.trim();
    if (values.landlord_email.trim()) payload.landlord_email = values.landlord_email.trim();
    if (values.tenancy_type.trim()) payload.tenancy_type = values.tenancy_type.trim();
  }

  const arrearsVal = values.rent_arrears.trim();
  if (arrearsVal !== '') {
    const parsed = parseFloat(arrearsVal);
    if (!isNaN(parsed) && parsed >= 0) {
      payload.rent_arrears = parsed;
    }
  }

  if (values.arrears_period.trim()) {
    payload.arrears_period = values.arrears_period.trim();
  }

  if (values.service_method) {
    payload.service_method = values.service_method;
  }

  if (values.landlord_signature_url.trim()) {
    payload.landlord_signature_url = values.landlord_signature_url.trim();
  }

  return payload;
}

