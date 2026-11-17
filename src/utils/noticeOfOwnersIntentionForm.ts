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

export interface NoticeOfOwnersIntentionFormValues {
  /** Active tenancy selected via Mode A selector. */
  tenancy_id: string;
  selectedTenancy: LandlordTenantItem | null;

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
    tenancy_id: '',
    selectedTenancy: null,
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

  if (!values.tenancy_id.trim()) {
    errors.tenancy_id = 'Please select an active tenancy.';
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
  values: NoticeOfOwnersIntentionFormValues
): GenerateNoticeOfOwnersIntentionRequest {
  const payload: GenerateNoticeOfOwnersIntentionRequest = {
    tenancy_id: values.tenancy_id.trim(),
  };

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

