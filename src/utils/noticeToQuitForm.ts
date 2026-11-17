import {
  GenerateNoticeToQuitRequest,
  NoticeToQuitServiceMethod,
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

export interface NoticeToQuitFormValues {
  /** Active tenancy selected via Mode A selector. */
  tenancy_id: string;
  selectedTenancy: LandlordTenantItem | null;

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
  tenancy_id: '',
  selectedTenancy: null,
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

  if (!values.tenancy_id.trim()) {
    errors.tenancy_id = 'Please select an active tenancy.';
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
 * Only includes optional fields when they carry a meaningful value.
 */
export function buildNoticeToQuitPayload(
  values: NoticeToQuitFormValues
): GenerateNoticeToQuitRequest {
  const payload: GenerateNoticeToQuitRequest = {
    tenancy_id: values.tenancy_id.trim(),
  };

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

