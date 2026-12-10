import {
  GenerateFinalNoticeToVacateRequest,
  GenerateGuarantorFormRequest,
  GenerateNoticeOfOwnersIntentionRequest,
  GenerateNoticeToQuitRequest,
  GeneratePropertyInventoryRequest,
  GenerateRentReceiptRequest,
  GenerateTenancyAgreementRequest,
  ListDocumentsParams,
  PropertyInventoryInspectionType,
  RentReceiptPaymentMethod,
} from '@/types/documents';

export const VALID_RENT_RECEIPT_PAYMENT_METHODS: readonly RentReceiptPaymentMethod[] = [
  'bank_transfer',
  'card',
  'cash',
  'check',
  'other',
] as const;

export const VALID_PROPERTY_INVENTORY_INSPECTION_TYPES: readonly PropertyInventoryInspectionType[] = [
  'move_in',
  'move_out',
  'routine',
] as const;

/**
 * Safely validates and encodes a Document Vault identifier for URL path interpolation.
 */
export function encodeDocumentId(id: string): string {
  const trimmed = typeof id === 'string' ? id.trim() : '';
  if (!trimmed) {
    throw new Error('Document ID is required and cannot be empty.');
  }
  return encodeURIComponent(trimmed);
}

/**
 * Builds the `GET /documents` path with optional `document_type`, `tenancy_id`, `page`, and `limit` query parameters.
 * Never attaches a request body on GET.
 */
export function buildListDocumentsUrl(params?: ListDocumentsParams | void): string {
  if (!params) {
    return '/documents';
  }
  const searchParams = new URLSearchParams();
  if (typeof params.document_type === 'string' && params.document_type.trim() !== '') {
    searchParams.set('document_type', params.document_type.trim());
  }
  if (typeof params.tenancy_id === 'string' && params.tenancy_id.trim() !== '') {
    searchParams.set('tenancy_id', params.tenancy_id.trim());
  }
  if (typeof params.page === 'number' && Number.isFinite(params.page) && params.page > 0) {
    searchParams.set('page', String(Math.floor(params.page)));
  }
  if (typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit > 0) {
    searchParams.set('limit', String(Math.floor(params.limit)));
  }
  const queryString = searchParams.toString();
  return queryString ? `/documents?${queryString}` : '/documents';
}

/**
 * Builds the `GET /documents/:id` relative path.
 */
export function buildDocumentByIdUrl(id: string): string {
  return `/documents/${encodeDocumentId(id)}`;
}

/**
 * Builds the `GET /documents/:id/html` relative path.
 */
export function buildDocumentHtmlUrl(id: string): string {
  return `/documents/${encodeDocumentId(id)}/html`;
}

/**
 * Builds the `GET /documents/:id/pdf` relative path.
 */
export function buildDocumentPdfUrl(id: string): string {
  return `/documents/${encodeDocumentId(id)}/pdf`;
}

/**
 * Builds the `GET /documents/property-inventory/blank-pdf` relative path.
 */
export function buildBlankPropertyInventoryPdfUrl(): string {
  return '/documents/property-inventory/blank-pdf';
}

/**
 * Builds the `GET /documents/guarantor-form/blank-pdf` relative path.
 */
export function buildBlankGuarantorFormPdfUrl(): string {
  return '/documents/guarantor-form/blank-pdf';
}

const GUARANTOR_FORM_STRING_FIELDS = [
  'tenancy_id',
  'application_id',
  'property_address',
  'unit_number',
  'tenant_name',
  'tenant_phone',
  'tenant_email',
  'landlord_name',
] as const;

/**
 * Sanitizes a `POST /documents/guarantor-form` request payload.
 * All fields are optional, so `{}` or `{ is_blank: true }` is valid.
 */
export function sanitizeGuarantorFormPayload(
  payload?: GenerateGuarantorFormRequest | null
): GenerateGuarantorFormRequest {
  if (!payload || typeof payload !== 'object') {
    return {};
  }

  const sanitized: GenerateGuarantorFormRequest = {};
  for (const field of GUARANTOR_FORM_STRING_FIELDS) {
    const val = payload[field];
    if (typeof val === 'string' && val.trim() !== '') {
      sanitized[field] = val.trim();
    }
  }

  if (typeof payload.is_blank === 'boolean') {
    sanitized.is_blank = payload.is_blank;
  }

  return sanitized;
}

/**
 * Validates a `POST /documents/rent-receipt` request payload against both documented modes:
 * - Mode 1 (Tenancy-linked): `tenancy_id` + `payment_method`
 * - Mode 2 (Offline/manual): `property_id`, `recipient_tenant_id`, `tenant_name`,
 *   `rental_property_address`, `landlord_name`, `period_start`, `period_end`,
 *   `payment_date`, `payment_method`, and `amount_paid`.
 */
export function validateRentReceiptPayload(payload: GenerateRentReceiptRequest): void {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Rent receipt request payload is required.');
  }

  if (
    typeof payload.payment_method !== 'string' ||
    !(VALID_RENT_RECEIPT_PAYMENT_METHODS as readonly string[]).includes(payload.payment_method)
  ) {
    throw new Error(
      `Invalid payment_method. Expected one of: ${VALID_RENT_RECEIPT_PAYMENT_METHODS.join(', ')}.`
    );
  }

  if (
    payload.payment_method === 'other' &&
    (!payload.payment_method_other || !payload.payment_method_other.trim())
  ) {
    throw new Error('payment_method_other is required when payment_method is "other".');
  }

  if (
    payload.amount_applied_to === 'other' &&
    (!payload.amount_applied_to_other || !payload.amount_applied_to_other.trim())
  ) {
    throw new Error('amount_applied_to_other is required when amount_applied_to is "other".');
  }

  const hasTenancyId = typeof payload.tenancy_id === 'string' && payload.tenancy_id.trim().length > 0;

  if (hasTenancyId) {
    if (
      payload.amount_paid !== undefined &&
      (typeof payload.amount_paid !== 'number' ||
        !Number.isFinite(payload.amount_paid) ||
        payload.amount_paid <= 0)
    ) {
      throw new Error('amount_paid must be a positive number when provided.');
    }
    return;
  }

  // Mode 2 — Offline/manual receipt validation
  const requiredManualStringFields: { key: keyof GenerateRentReceiptRequest; label: string }[] = [
    { key: 'property_id', label: 'property_id' },
    { key: 'recipient_tenant_id', label: 'recipient_tenant_id' },
    { key: 'tenant_name', label: 'tenant_name' },
    { key: 'rental_property_address', label: 'rental_property_address' },
    { key: 'landlord_name', label: 'landlord_name' },
    { key: 'period_start', label: 'period_start' },
    { key: 'period_end', label: 'period_end' },
    { key: 'payment_date', label: 'payment_date' },
  ];

  const recordPayload = payload as unknown as Record<string, unknown>;
  for (const { key, label } of requiredManualStringFields) {
    const val = recordPayload[key];
    if (typeof val !== 'string' || val.trim().length === 0) {
      throw new Error(
        `${label} is required when generating an offline rent receipt without tenancy_id.`
      );
    }
  }

  if (
    typeof payload.amount_paid !== 'number' ||
    !Number.isFinite(payload.amount_paid) ||
    payload.amount_paid <= 0
  ) {
    throw new Error(
      'amount_paid must be a positive number when generating an offline rent receipt without tenancy_id.'
    );
  }
}

/**
 * Parses a strictly formatted `YYYY-MM-DD` string into UTC date components.
 * Rejects malformed strings and invalid calendar dates (e.g. 2026-02-30 or "15 Nov 2026").
 */
export function isValidDocumentIsoDate(dateStr: string): boolean {
  const trimmed = typeof dateStr === 'string' ? dateStr.trim() : '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Validates a `POST /documents/property-inventory` request payload against the Postman contract.
 */
export function validatePropertyInventoryPayload(payload: GeneratePropertyInventoryRequest): void {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Property inventory request payload is required.');
  }
  if (typeof payload.is_blank !== 'boolean') {
    throw new Error('is_blank (boolean) is required for property inventory generation.');
  }
  if (
    payload.inspection_type !== undefined &&
    !(VALID_PROPERTY_INVENTORY_INSPECTION_TYPES as readonly string[]).includes(
      payload.inspection_type
    )
  ) {
    throw new Error(
      `Invalid inspection_type. Expected one of: ${VALID_PROPERTY_INVENTORY_INSPECTION_TYPES.join(', ')}.`
    );
  }
  if (
    payload.inspection_date !== undefined &&
    !isValidDocumentIsoDate(payload.inspection_date)
  ) {
    throw new Error('Invalid inspection_date. Expected a valid calendar date in YYYY-MM-DD format.');
  }
  if (payload.is_blank === false) {
    if (typeof payload.tenancy_id !== 'string' || !payload.tenancy_id.trim()) {
      throw new Error('tenancy_id is required when generating a tenancy-linked property inventory (is_blank: false).');
    }
  } else if (payload.tenancy_id !== undefined) {
    throw new Error('tenancy_id must not be included when generating a blank property inventory (is_blank: true).');
  }
}


export function validateTenancyAgreementPayload(payload: GenerateTenancyAgreementRequest): void {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Tenancy agreement request payload is required.');
  }

  const propAddress = typeof payload.property_address === 'string' ? payload.property_address.trim() : '';
  if (!propAddress) {
    throw new Error('Property address is required for tenancy agreement generation.');
  }

  const tenantName = typeof payload.tenant_name === 'string' ? payload.tenant_name.trim() : '';
  if (!tenantName) {
    throw new Error('Tenant name is required for tenancy agreement generation.');
  }

  if (typeof payload.agreed_rent !== 'number' || !Number.isFinite(payload.agreed_rent) || payload.agreed_rent <= 0) {
    throw new Error('Agreed rent must be a positive number.');
  }

  const commencement = typeof payload.commencement_date === 'string' ? payload.commencement_date.trim() : '';
  if (!commencement) {
    throw new Error('Commencement date is required.');
  }

  const expiration = typeof payload.expiration_date === 'string' ? payload.expiration_date.trim() : '';
  if (!expiration) {
    throw new Error('Expiration date is required.');
  }
  if (payload.disclaimer_acknowledged !== true) {
    throw new Error('You must acknowledge the TAPRENT legal platform disclaimer before submitting.');
  }
}

/**
 * Validates a `POST /documents/notice-to-quit` request payload.
 * Supports Mode A (linked to `tenancy_id`) and Mode B (manual / offline entry).
 */
export function validateNoticeToQuitPayload(payload: GenerateNoticeToQuitRequest): void {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Notice to Quit request payload is required.');
  }
  const hasTenancyId = typeof payload.tenancy_id === 'string' && payload.tenancy_id.trim().length > 0;
  if (!hasTenancyId) {
    if (typeof payload.tenant_name !== 'string' || !payload.tenant_name.trim()) {
      throw new Error('tenant_name is required when creating a Notice to Quit without tenancy_id.');
    }
    if (typeof payload.property_address !== 'string' || !payload.property_address.trim()) {
      throw new Error('property_address is required when creating a Notice to Quit without tenancy_id.');
    }
    if (typeof payload.landlord_name !== 'string' || !payload.landlord_name.trim()) {
      throw new Error('landlord_name is required when creating a Notice to Quit without tenancy_id.');
    }
  }
  if (payload.disclaimer_acknowledged !== true) {
    throw new Error('You must acknowledge the TAPRENT legal platform disclaimer before submitting.');
  }
  if (
    payload.rent_arrears !== undefined &&
    (typeof payload.rent_arrears !== 'number' ||
      !Number.isFinite(payload.rent_arrears) ||
      payload.rent_arrears < 0)
  ) {
    throw new Error('rent_arrears must be a non-negative number when provided.');
  }
}

/**
 * Validates a `POST /documents/notice-of-owners-intention` request payload.
 * Supports Mode A (linked to `tenancy_id`) and Mode B (manual / offline entry).
 */
export function validateNoticeOfOwnersIntentionPayload(
  payload: GenerateNoticeOfOwnersIntentionRequest
): void {
  if (!payload || typeof payload !== 'object') {
    throw new Error("Notice of Owner's Intention request payload is required.");
  }
  const hasTenancyId = typeof payload.tenancy_id === 'string' && payload.tenancy_id.trim().length > 0;
  if (!hasTenancyId) {
    if (typeof payload.tenant_name !== 'string' || !payload.tenant_name.trim()) {
      throw new Error("tenant_name is required when creating a Notice of Owner's Intention without tenancy_id.");
    }
    if (typeof payload.property_address !== 'string' || !payload.property_address.trim()) {
      throw new Error("property_address is required when creating a Notice of Owner's Intention without tenancy_id.");
    }
    if (typeof payload.landlord_name !== 'string' || !payload.landlord_name.trim()) {
      throw new Error("landlord_name is required when creating a Notice of Owner's Intention without tenancy_id.");
    }
  }
  if (payload.disclaimer_acknowledged !== true) {
    throw new Error('You must acknowledge the TAPRENT legal platform disclaimer before submitting.');
  }
  if (
    payload.rent_outstanding !== undefined &&
    (typeof payload.rent_outstanding !== 'number' ||
      !Number.isFinite(payload.rent_outstanding) ||
      payload.rent_outstanding < 0)
  ) {
    throw new Error('rent_outstanding must be a non-negative number when provided.');
  }
  if (
    payload.other_charges !== undefined &&
    (typeof payload.other_charges !== 'number' ||
      !Number.isFinite(payload.other_charges) ||
      payload.other_charges < 0)
  ) {
    throw new Error('other_charges must be a non-negative number when provided.');
  }
  if (payload.reasons !== undefined && !Array.isArray(payload.reasons)) {
    throw new Error('reasons must be an array of valid reason strings when provided.');
  }
}

/**
 * Validates a `POST /documents/final-notice-to-vacate` request payload.
 * Supports Mode A (linked to `tenancy_id`) and Mode B (manual offline mode).
 */
export function validateFinalNoticeToVacatePayload(
  payload: GenerateFinalNoticeToVacateRequest
): void {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Final notice to vacate request payload is required.');
  }

  const hasTenancyId = typeof payload.tenancy_id === 'string' && payload.tenancy_id.trim().length > 0;

  if (!hasTenancyId) {
    // Mode B: manual / offline requirements
    if (typeof payload.tenant_name !== 'string' || !payload.tenant_name.trim()) {
      throw new Error('tenant_name is required when creating a final notice to vacate without tenancy_id.');
    }
    if (typeof payload.property_address !== 'string' || !payload.property_address.trim()) {
      throw new Error('property_address is required when creating a final notice to vacate without tenancy_id.');
    }
    if (typeof payload.landlord_name !== 'string' || !payload.landlord_name.trim()) {
      throw new Error('landlord_name is required when creating a final notice to vacate without tenancy_id.');
    }
  }

  if (payload.disclaimer_acknowledged !== true) {
    throw new Error('You must acknowledge the TAPRENT legal platform disclaimer before submitting.');
  }

  if (
    payload.amount_due !== undefined &&
    (typeof payload.amount_due !== 'number' ||
      !Number.isFinite(payload.amount_due) ||
      payload.amount_due < 0)
  ) {
    throw new Error('amount_due must be a non-negative number when provided.');
  }
}

