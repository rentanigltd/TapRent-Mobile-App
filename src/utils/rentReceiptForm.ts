import { extractDocumentVaultErrorMessage } from '@/services/documentsApi';
import {
  GenerateRentReceiptRequest,
  ManualRentReceiptRequest,
  RentReceiptAmountAppliedTo,
  RentReceiptDocumentContent,
  RentReceiptPaymentMethod,
  TenancyLinkedRentReceiptRequest,
  VaultDocument,
} from '@/types/documents';
import { LandlordTenantItem } from '@/types/landlord';

export type RentReceiptGenerationMode = 'tenancy' | 'manual';

export interface PaymentMethodOption {
  label: string;
  value: RentReceiptPaymentMethod;
}

export const RENT_RECEIPT_PAYMENT_METHOD_OPTIONS: readonly PaymentMethodOption[] = [
  { label: 'Bank Transfer', value: 'bank_transfer' },
  { label: 'Card', value: 'card' },
  { label: 'Cash', value: 'cash' },
  { label: 'Cheque', value: 'check' },
  { label: 'Other', value: 'other' },
] as const;

export interface AmountAppliedToOption {
  label: string;
  value: RentReceiptAmountAppliedTo;
}

export const RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS: readonly AmountAppliedToOption[] = [
  { label: 'Annual Rent', value: 'annual_rent' },
  { label: 'Other', value: 'other' },
] as const;

export const ELIGIBLE_RENT_RECEIPT_ROLES = ['Landlord', 'Agent'] as const;

export function isEligibleForRentReceiptRole(accountType?: string | null): boolean {
  const normalized = (accountType || '').trim().toLowerCase();
  return normalized === 'landlord' || normalized === 'agent';
}

/**
 * Maps UI labels (e.g. "Bank Transfer", "Cheque") or API enum strings (e.g. "check")
 * to the exact backend enum required by `POST /documents/rent-receipt`.
 */
export function mapPaymentMethodToApi(rawMethod: string): RentReceiptPaymentMethod {
  const normalized = (rawMethod || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (normalized === 'bank_transfer' || normalized === 'transfer') return 'bank_transfer';
  if (normalized === 'card') return 'card';
  if (normalized === 'cash') return 'cash';
  if (normalized === 'check' || normalized === 'cheque') return 'check';
  if (normalized === 'other') return 'other';
  throw new Error(
    `Unsupported payment method "${rawMethod}". Expected Bank Transfer, Card, Cash, Cheque, or Other.`
  );
}

/**
 * Parses a strictly formatted `YYYY-MM-DD` string into UTC date components.
 * Rejects malformed strings and invalid calendar dates (e.g. 2026-02-30).
 */
export function parseStrictIsoDate(dateStr: string): Date | null {
  const trimmed = (dateStr || '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function isValidIsoDate(dateStr: string): boolean {
  return parseStrictIsoDate(dateStr) !== null;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Safely parses formatted currency text (e.g. "₦2,500,000" or "2500000.50") into a finite number.
 * Returns `null` when empty, or `NaN` when non-empty input is invalid.
 */
export function parseCurrencyAmount(rawValue: string | number | undefined | null): number | null {
  if (rawValue === undefined || rawValue === null) return null;
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? rawValue : Number.NaN;
  }
  const stripped = rawValue.replace(/[₦,\s]/g, '').trim();
  if (!stripped) return null;
  if (!/^-?\d+(\.\d+)?$/.test(stripped)) {
    return Number.NaN;
  }
  const parsed = Number(stripped);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export interface RentReceiptFormValues {
  mode: RentReceiptGenerationMode;
  // Mode A: Tenancy-linked
  tenancyId: string;
  // Mode B: Manual / Offline
  propertyId: string;
  recipientTenantId: string;
  tenantName: string;
  tenantEmail: string;
  tenantPhone: string;
  rentalPropertyAddress: string;
  landlordName: string;
  companyName: string;
  landlordAddress: string;
  landlordPhone: string;
  landlordEmail: string;
  periodStart: string;
  periodEnd: string;
  // Shared payment & receipt fields
  unitNumber: string;
  dueDate: string;
  amountPaid: string;
  paymentDate: string;
  paymentMethod: RentReceiptPaymentMethod;
  paymentMethodOther: string;
  paymentReference: string;
  amountAppliedTo: RentReceiptAmountAppliedTo;
  amountAppliedToOther: string;
  outstandingBalance: string;
  sendEmail: boolean;
}

export type RentReceiptFieldErrors = Partial<Record<keyof RentReceiptFormValues, string>>;

export interface RentReceiptValidationResult {
  valid: boolean;
  errors: RentReceiptFieldErrors;
  payload?: GenerateRentReceiptRequest;
}

/**
 * Formats a concise, meaningful label for an active backend tenancy record.
 */
export function formatTenancyOptionLabel(tenancy: LandlordTenantItem): string {
  const propertyLabel =
    tenancy.property_title || tenancy.property_address || 'Active Property';
  const tenantLabel = tenancy.tenant_name || 'Tenant';
  const periodLabel =
    tenancy.start_date && tenancy.end_date
      ? ` (${tenancy.start_date} → ${tenancy.end_date})`
      : '';
  return `${propertyLabel} — ${tenantLabel}${periodLabel}`;
}

/**
 * Validates and builds a strict `POST /documents/rent-receipt` payload for either
 * Mode A (`tenancy`) or Mode B (`manual`), ensuring modes never mix incompatible fields.
 */
export function buildAndValidateRentReceiptPayload(
  values: RentReceiptFormValues
): RentReceiptValidationResult {
  const errors: RentReceiptFieldErrors = {};

  let apiPaymentMethod: RentReceiptPaymentMethod = 'bank_transfer';
  try {
    apiPaymentMethod = mapPaymentMethodToApi(values.paymentMethod);
  } catch (err) {
    errors.paymentMethod =
      err instanceof Error ? err.message : 'Please choose a valid payment method.';
  }

  if (apiPaymentMethod === 'other' && !values.paymentMethodOther.trim()) {
    errors.paymentMethodOther = 'Please specify the payment method when "Other" is selected.';
  }

  if (values.amountAppliedTo === 'other' && !values.amountAppliedToOther.trim()) {
    errors.amountAppliedToOther = 'Please specify what this payment applies to.';
  }

  const trimmedPaymentDate = values.paymentDate.trim();
  if (!trimmedPaymentDate) {
    errors.paymentDate = 'Payment date is required (YYYY-MM-DD).';
  } else if (!isValidIsoDate(trimmedPaymentDate)) {
    errors.paymentDate = 'Enter a valid calendar date in YYYY-MM-DD format.';
  }

  const trimmedDueDate = values.dueDate.trim();
  if (trimmedDueDate && !isValidIsoDate(trimmedDueDate)) {
    errors.dueDate = 'Enter a valid due date in YYYY-MM-DD format.';
  }

  const parsedOutstanding = parseCurrencyAmount(values.outstandingBalance);
  if (parsedOutstanding !== null && (Number.isNaN(parsedOutstanding) || parsedOutstanding < 0)) {
    errors.outstandingBalance = 'Outstanding balance must be 0 or a valid positive amount.';
  }

  const parsedAmountPaid = parseCurrencyAmount(values.amountPaid);

  if (values.mode === 'tenancy') {
    const trimmedTenancyId = values.tenancyId.trim();
    if (!trimmedTenancyId) {
      errors.tenancyId = 'Please select an active tenancy record.';
    }

    if (
      parsedAmountPaid !== null &&
      (Number.isNaN(parsedAmountPaid) || parsedAmountPaid <= 0)
    ) {
      errors.amountPaid = 'Amount paid must be a positive number.';
    }

    if (Object.keys(errors).length > 0) {
      return { valid: false, errors };
    }

    const payload: TenancyLinkedRentReceiptRequest = {
      tenancy_id: trimmedTenancyId,
      payment_method: apiPaymentMethod,
      payment_date: trimmedPaymentDate,
      amount_applied_to: values.amountAppliedTo,
      send_email: values.sendEmail,
    };

    if (apiPaymentMethod === 'other') {
      payload.payment_method_other = values.paymentMethodOther.trim();
    }
    if (values.amountAppliedTo === 'other') {
      payload.amount_applied_to_other = values.amountAppliedToOther.trim();
    }
    if (values.paymentReference.trim()) {
      payload.payment_reference = values.paymentReference.trim();
    }
    if (values.unitNumber.trim()) {
      payload.unit_number = values.unitNumber.trim();
    }
    if (values.companyName.trim()) {
      payload.company_name = values.companyName.trim();
    }
    if (trimmedDueDate) {
      payload.due_date = trimmedDueDate;
    }
    if (parsedAmountPaid !== null && parsedAmountPaid > 0) {
      payload.amount_paid = parsedAmountPaid;
    }
    if (parsedOutstanding !== null) {
      payload.outstanding_balance = parsedOutstanding;
    }

    return { valid: true, errors: {}, payload };
  }

  // Mode B: Manual / Offline receipt
  if (!values.propertyId.trim()) {
    errors.propertyId = 'Property ID is required for offline/manual receipts.';
  }
  if (!values.recipientTenantId.trim()) {
    errors.recipientTenantId = 'Recipient tenant ID is required for offline/manual receipts.';
  }
  if (!values.tenantName.trim()) {
    errors.tenantName = 'Tenant full name is required.';
  }
  if (!values.rentalPropertyAddress.trim()) {
    errors.rentalPropertyAddress = 'Rental property address is required.';
  }
  if (!values.landlordName.trim()) {
    errors.landlordName = 'Landlord full name is required.';
  }

  const periodStartDate = parseStrictIsoDate(values.periodStart);
  if (!values.periodStart.trim()) {
    errors.periodStart = 'Rent period start date is required (YYYY-MM-DD).';
  } else if (!periodStartDate) {
    errors.periodStart = 'Enter a valid start date in YYYY-MM-DD format.';
  }

  const periodEndDate = parseStrictIsoDate(values.periodEnd);
  if (!values.periodEnd.trim()) {
    errors.periodEnd = 'Rent period end date is required (YYYY-MM-DD).';
  } else if (!periodEndDate) {
    errors.periodEnd = 'Enter a valid end date in YYYY-MM-DD format.';
  }

  if (periodStartDate && periodEndDate && periodStartDate.getTime() > periodEndDate.getTime()) {
    errors.periodEnd = 'Rent period end date cannot be earlier than start date.';
  }

  if (parsedAmountPaid === null || Number.isNaN(parsedAmountPaid) || parsedAmountPaid <= 0) {
    errors.amountPaid = 'Enter a valid payment amount greater than 0.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const manualPayload: ManualRentReceiptRequest = {
    property_id: values.propertyId.trim(),
    recipient_tenant_id: values.recipientTenantId.trim(),
    tenant_name: values.tenantName.trim(),
    rental_property_address: values.rentalPropertyAddress.trim(),
    landlord_name: values.landlordName.trim(),
    period_start: values.periodStart.trim(),
    period_end: values.periodEnd.trim(),
    payment_date: trimmedPaymentDate,
    payment_method: apiPaymentMethod,
    amount_paid: parsedAmountPaid as number,
    amount_applied_to: values.amountAppliedTo,
    send_email: values.sendEmail,
  };

  if (apiPaymentMethod === 'other') {
    manualPayload.payment_method_other = values.paymentMethodOther.trim();
  }
  if (values.amountAppliedTo === 'other') {
    manualPayload.amount_applied_to_other = values.amountAppliedToOther.trim();
  }
  if (values.paymentReference.trim()) {
    manualPayload.payment_reference = values.paymentReference.trim();
  }
  if (values.tenantEmail.trim()) {
    manualPayload.tenant_email = values.tenantEmail.trim();
  }
  if (values.tenantPhone.trim()) {
    manualPayload.tenant_phone = values.tenantPhone.trim();
  }
  if (values.unitNumber.trim()) {
    manualPayload.unit_number = values.unitNumber.trim();
  }
  if (values.companyName.trim()) {
    manualPayload.company_name = values.companyName.trim();
  }
  if (values.landlordAddress.trim()) {
    manualPayload.landlord_address = values.landlordAddress.trim();
  }
  if (values.landlordPhone.trim()) {
    manualPayload.landlord_phone = values.landlordPhone.trim();
  }
  if (values.landlordEmail.trim()) {
    manualPayload.landlord_email = values.landlordEmail.trim();
  }
  if (trimmedDueDate) {
    manualPayload.due_date = trimmedDueDate;
  }
  if (parsedOutstanding !== null) {
    manualPayload.outstanding_balance = parsedOutstanding;
  }

  return { valid: true, errors: {}, payload: manualPayload };
}

/**
 * Confirms that a backend response genuinely represents an issued rent receipt.
 * Never fabricates IDs or accepts non-issued responses as complete.
 */
export function isConfirmedIssuedReceiptResponse(
  response: unknown
): response is {
  success: true;
  message?: string;
  data: VaultDocument<RentReceiptDocumentContent>;
} {
  if (!response || typeof response !== 'object') return false;
  const env = response as Record<string, unknown>;
  if (env.success !== true) return false;
  if (!env.data || typeof env.data !== 'object') return false;

  const doc = env.data as Record<string, unknown>;
  const id = typeof doc.id === 'string' ? doc.id.trim() : '';
  const status = typeof doc.status === 'string' ? doc.status.trim().toLowerCase() : '';
  const docNum =
    typeof doc.document_number === 'string' && doc.document_number.trim()
      ? doc.document_number.trim()
      : typeof (doc.content as Record<string, unknown> | undefined)?.receipt_number === 'string'
        ? String((doc.content as Record<string, unknown>).receipt_number).trim()
        : '';

  return Boolean(id) && Boolean(docNum) && status === 'issued';
}

export function extractRentReceiptError(
  err: unknown,
  fallback = 'Failed to issue rent receipt. Please verify your inputs and try again.'
): string {
  return extractDocumentVaultErrorMessage(err, fallback);
}

