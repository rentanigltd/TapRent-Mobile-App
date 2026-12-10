import {
  GenerateNoticeOfOwnersIntentionRequest,
  NoticeOfOwnersIntentionReason,
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';

// ---------------------------------------------------------------------------
// Reason definitions
// ---------------------------------------------------------------------------

export interface ReasonOption {
  value: NoticeOfOwnersIntentionReason;
  label: string;
}

export const NOTICE_OF_OWNERS_INTENTION_REASONS: ReasonOption[] = [
  { value: 'expiration_of_tenancy', label: 'Expiration of Tenancy' },
  { value: 'non_payment_of_rent', label: 'Non-Payment of Rent' },
  { value: 'personal_use', label: 'Personal Use' },
  { value: 'family_use', label: 'Family Use' },
  { value: 'renovation', label: 'Renovation' },
  { value: 'intend_to_sell', label: 'Intention to Sell' },
  { value: 'breach_of_agreement', label: 'Breach of Agreement' },
  { value: 'other', label: 'Other' },
];

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

export type NoticeOfOwnersIntentionMode = 'tenancy' | 'manual';

export interface NoticeOfOwnersIntentionFormValues {
  mode: NoticeOfOwnersIntentionMode;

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

  /**
   * Tenancy type override (e.g. 'annual', 'monthly').
   * When empty, the backend infers from the tenancy record.
   */
  tenancy_type: string;

  /**
   * Target vacate date (free-form string to match Postman, e.g. "25 Dec 2026").
   * Optional — backend will use tenancy expiry if not provided.
   */
  vacate_date: string;

  /** Selected reason codes — at least one is recommended but not enforced client-side. */
  reasons: Set<NoticeOfOwnersIntentionReason>;

  /**
   * Outstanding rent balance (₦). Stored as string for text-input compatibility.
   * Optional.
   */
  rent_outstanding: string;

  /**
   * Other charges (₦), e.g. service charges, levies. Optional.
   */
  other_charges: string;

  /**
   * Description of `other_charges` (e.g. "Estate service charge and diesel levy arrears").
   * Required when `other_charges` is provided.
   */
  other_charges_description: string;

  /** Optional URL to a pre-uploaded landlord signature image. */
  landlord_signature_url: string;
}

export type NoticeOfOwnersIntentionFieldErrors = Partial<
  Record<keyof NoticeOfOwnersIntentionFormValues, string>
>;

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

export const INITIAL_NOTICE_OF_OWNERS_INTENTION_VALUES: NoticeOfOwnersIntentionFormValues =
  {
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
    vacate_date: '',
    reasons: new Set<NoticeOfOwnersIntentionReason>(),
    rent_outstanding: '',
    other_charges: '',
    other_charges_description: '',
    landlord_signature_url: '',
  };

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export function validateNoticeOfOwnersIntentionForm(
  values: NoticeOfOwnersIntentionFormValues
): NoticeOfOwnersIntentionFieldErrors {
  const errors: NoticeOfOwnersIntentionFieldErrors = {};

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

  if (values.rent_outstanding.trim() !== '') {
    const parsed = parseFloat(values.rent_outstanding);
    if (isNaN(parsed) || parsed < 0) {
      errors.rent_outstanding =
        'Rent outstanding must be a valid non-negative amount.';
    }
  }

  if (values.other_charges.trim() !== '') {
    const parsed = parseFloat(values.other_charges);
    if (isNaN(parsed) || parsed < 0) {
      errors.other_charges =
        'Other charges must be a valid non-negative amount.';
    }
    if (!values.other_charges_description.trim()) {
      errors.other_charges_description =
        'Please describe the other charges when an amount is entered.';
    }
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Payload builder
// ---------------------------------------------------------------------------

/**
 * Converts form values into the `POST /documents/notice-of-owners-intention` request body.
 * Only includes optional fields when they carry a meaningful value.
 * `notice_days` and `notice_expiry_date` are always computed server-side.
 */
export function buildNoticeOfOwnersIntentionPayload(
  values: NoticeOfOwnersIntentionFormValues,
  payg: {
    state: string;
    payment_method: 'wallet' | 'paystack';
    disclaimer_acknowledged: boolean;
    callback_url?: string;
  }
): GenerateNoticeOfOwnersIntentionRequest {
  const payload: GenerateNoticeOfOwnersIntentionRequest = {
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
  }

  if (values.tenancy_type.trim()) {
    payload.tenancy_type = values.tenancy_type.trim() as
      | 'annual'
      | 'monthly'
      | 'weekly';
  }

  if (values.vacate_date.trim()) {
    payload.vacate_date = values.vacate_date.trim();
  }

  if (values.reasons.size > 0) {
    payload.reasons = Array.from(values.reasons);
  }

  const rentOutstanding = values.rent_outstanding.trim();
  if (rentOutstanding !== '') {
    const parsed = parseFloat(rentOutstanding);
    if (!isNaN(parsed) && parsed >= 0) {
      payload.rent_outstanding = parsed;
    }
  }

  const otherCharges = values.other_charges.trim();
  if (otherCharges !== '') {
    const parsed = parseFloat(otherCharges);
    if (!isNaN(parsed) && parsed >= 0) {
      payload.other_charges = parsed;
      if (values.other_charges_description.trim()) {
        payload.other_charges_description =
          values.other_charges_description.trim();
      }
    }
  }

  if (values.landlord_signature_url.trim()) {
    payload.landlord_signature_url = values.landlord_signature_url.trim();
  }

  return payload;
}

