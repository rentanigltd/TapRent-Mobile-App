import { PorterLeaseSummary, VerifiedPaymentStatusCode } from '@/types/porter';
import { normalizeBackendRole, resolveUserRoleInfo } from '@/utils/roles';

export type ActiveLeaseNormalizationState =
  | 'active'
  | 'empty'
  | 'inactive'
  | 'invalid_id'
  | 'unauthorized_role'
  | 'error';

export interface VerifiedPaymentStatusInfo {
  isVerified: boolean;
  code: VerifiedPaymentStatusCode;
  label: string;
  shortLabel: string;
}

export interface NormalizedActiveTenancyResult extends PorterLeaseSummary {
  state: ActiveLeaseNormalizationState;
  rawStatus?: string | null;
}

export interface NormalizedOwnerTenantRecord {
  id: string;
  tenancyId: string;
  propertyId: string | null;
  property: string;
  propertyTitle: string;
  propertyAddress: string | null;
  unitNumber: string;
  tenantId: string | null;
  name: string;
  tenantName: string;
  phone: string;
  tenantPhone: string | null;
  email: string;
  tenantEmail: string | null;
  rentaId: string;
  rentAmountNumber: number | null;
  rentAmount: string;
  paymentFrequency: string;
  startDate: string | null;
  endDate: string | null;
  startDateDisplay: string;
  endDateDisplay: string;
  leasePeriod: string;
  daysRemaining: number | null;
  tenancyCountdownLabel: string;
  tenancyStatus: 'active' | 'terminated' | 'expired' | 'inactive';
  tenancyStatusLabel: string;
  isActive: boolean;
  isPaymentVerified: boolean;
  paymentStatusCode: VerifiedPaymentStatusCode;
  paymentStatus: string;
  paymentStatusShort: string;
  rawItem: Record<string, unknown>;
}

export interface ClassifiedTenancyError {
  isErrorState: boolean;
  status: number | string | null;
  kind: 'none' | 'empty' | 'forbidden' | 'not_found' | 'network' | 'server' | 'unknown';
  title: string;
  message: string;
  canRetry: boolean;
}

const DEFAULT_PROPERTY_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80';

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function toCleanString(val: unknown): string | null {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    return String(val);
  }
  return null;
}

/**
 * Role guard: Only Tenant accounts may view the Tenant Active Lease (`GET /tenant/tenancies/active`).
 * Blocks Landlord, Agent, Service Provider, and unsupported Legal Practitioner accounts.
 */
export function canRoleViewTenantActiveLease(
  accountType?: string | null,
  backendRole?: string | null
): boolean {
  const explicitBackend = normalizeBackendRole(backendRole);
  if (
    explicitBackend === 'landlord' ||
    explicitBackend === 'agent' ||
    explicitBackend === 'service_provider' ||
    explicitBackend === 'legal_practitioner'
  ) {
    return false;
  }

  const resolved = resolveUserRoleInfo({
    activeRole: backendRole,
    accountType,
  });

  if (!resolved.isSupportedMobileRole) {
    return false;
  }

  return resolved.isTenant;
}

/**
 * Role guard: Authorized Landlords and Agents may request active tenant records (`GET /landlord/tenants`).
 * Blocks Tenant, Service Provider, and unsupported Legal Practitioner accounts.
 */
export function canRoleAccessOwnerTenants(
  accountType?: string | null,
  backendRole?: string | null
): boolean {
  const explicitBackend = normalizeBackendRole(backendRole);
  if (
    explicitBackend === 'tenant' ||
    explicitBackend === 'service_provider' ||
    explicitBackend === 'legal_practitioner'
  ) {
    return false;
  }

  const resolved = resolveUserRoleInfo({
    activeRole: backendRole,
    accountType,
  });

  if (!resolved.isSupportedMobileRole) {
    return false;
  }

  return resolved.isLandlord || resolved.isAgent;
}

/**
 * Validates and extracts the authoritative tenancy identifier.
 * Prefers documented `tenancy_id` (from `GET /tenant/tenancies/active` & `GET /landlord/tenants`),
 * while supporting legitimate backend `id` (from `POST /landlord/applications/:id/accept`,
 * `POST /landlord/properties/:id/tenants/assign`, and `GET /landlord/properties/:id/tenants/history`).
 * Rejects empty, placeholder, or random synthetic IDs (e.g. `ten_0.12345`).
 */
export function resolveValidTenancyId(record: unknown): string | null {
  if (!isRecord(record)) {
    return null;
  }

  const rawCandidate = toCleanString(record.tenancy_id) ?? toCleanString(record.id);
  if (!rawCandidate) {
    return null;
  }

  const lower = rawCandidate.toLowerCase();
  if (
    lower === 'undefined' ||
    lower === 'null' ||
    lower === 'nan' ||
    lower === 'none' ||
    lower.startsWith('placeholder') ||
    lower.startsWith('mock_') ||
    lower.startsWith('fake_') ||
    /^ten_0\.\d+/.test(lower)
  ) {
    return null;
  }

  return rawCandidate;
}

/**
 * Parses a positive Naira amount from a numeric or string value.
 */
export function parseTenancyMoneyAmount(val: unknown): number | null {
  if (val === null || val === undefined || val === '') {
    return null;
  }
  if (typeof val === 'number') {
    return Number.isFinite(val) && val > 0 ? val : null;
  }
  if (typeof val === 'string') {
    const withoutSuffix = val.replace(/\s*\/\s*(yr|year|annum|month|mo).*$/i, '').trim();
    const cleaned = withoutSuffix.replace(/[^0-9.]/g, '');
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export function formatTenancyCurrency(
  val: unknown,
  options?: { suffix?: string; fallback?: string }
): string {
  const fallback = options?.fallback ?? 'Not specified';
  const suffix = options?.suffix ?? '';
  const num = parseTenancyMoneyAmount(val);
  if (num === null) {
    return fallback;
  }
  return `₦${num.toLocaleString('en-NG')}${suffix}`;
}

export function formatTenancyDate(dateInput: unknown, fallback: string = 'Not specified'): string {
  const str = toCleanString(dateInput);
  if (!str || str.startsWith('0001-01-01')) {
    return fallback;
  }
  // Handle ISO YYYY-MM-DD deterministically without timezone off-by-one shift
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const d = new Date(Date.UTC(year, month, day));
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });
    }
  }

  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) {
    return str;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatPaymentFrequency(freqInput: unknown): string {
  const raw = toCleanString(freqInput);
  if (!raw) {
    return 'Annually';
  }
  const lower = raw.toLowerCase();
  if (lower === 'annually' || lower === 'annual' || lower === 'yearly') {
    return 'Annually';
  }
  if (lower === 'monthly' || lower === 'month') {
    return 'Monthly';
  }
  if (lower === 'quarterly' || lower === 'quarter') {
    return 'Quarterly';
  }
  if (lower === 'bi-annually' || lower === 'biannually' || lower === 'semi-annually') {
    return 'Bi-Annually';
  }
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

/**
 * Resolves the remaining days on a tenancy.
 * Prefers the backend's explicit `days_remaining` field when provided as a finite number.
 * Falls back to calculating from `end_date` only when `days_remaining` is absent.
 */
export function computeDaysRemaining(
  daysRemainingInput: unknown,
  endDateInput: unknown,
  nowMs: number = Date.now()
): number | null {
  if (typeof daysRemainingInput === 'number' && Number.isFinite(daysRemainingInput)) {
    return Math.trunc(daysRemainingInput);
  }
  if (typeof daysRemainingInput === 'string' && daysRemainingInput.trim() !== '') {
    const parsedDays = Number(daysRemainingInput.trim());
    if (Number.isFinite(parsedDays)) {
      return Math.trunc(parsedDays);
    }
  }

  const endStr = toCleanString(endDateInput);
  if (!endStr || endStr.startsWith('0001-01-01')) {
    return null;
  }

  const endDate = new Date(endStr);
  if (Number.isNaN(endDate.getTime())) {
    return null;
  }

  return Math.ceil((endDate.getTime() - nowMs) / (1000 * 60 * 60 * 24));
}

/**
 * Builds a purely tenancy-date countdown statement (NEVER a financial/payment statement).
 * Example: "Tenancy ends in 25 days" (not "Rent payment due in 25 days").
 */
export function buildTenancyCountdownLabel(
  daysRemaining: number | null | undefined,
  endDate?: string | null
): string {
  if (typeof daysRemaining === 'number' && Number.isFinite(daysRemaining)) {
    if (daysRemaining < 0) {
      return 'Tenancy period ended';
    }
    if (daysRemaining === 0) {
      return 'Tenancy ends today';
    }
    if (daysRemaining === 1) {
      return 'Tenancy ends in 1 day';
    }
    return `Tenancy ends in ${daysRemaining} days`;
  }

  if (endDate && !endDate.startsWith('0001-01-01')) {
    return `Tenancy ends ${formatTenancyDate(endDate)}`;
  }

  return 'Active tenancy period';
}

/**
 * Resolves payment status strictly from explicit backend payment evidence.
 *
 * CORE PRINCIPLE (REM-02 Defect C):
 * Tenancy status, application approval, and payment status are three separate concepts.
 * NEVER infer "Paid", "Due Soon", "Overdue", or "Payment Due" from:
 * - `days_remaining`
 * - `start_date` / `end_date` / tenancy age
 * - `status === 'active'`
 * - Accepted application status
 * - Tenant assignment success
 *
 * Because `GET /tenant/tenancies/active` and `GET /landlord/tenants` do not supply
 * a verified payment status field, this returns neutral wording ("Payment status unavailable")
 * unless an explicit documented `payment_status` enum is provided by the backend.
 */
export function resolveVerifiedPaymentStatus(record?: unknown): VerifiedPaymentStatusInfo {
  const unavailableResult: VerifiedPaymentStatusInfo = {
    isVerified: false,
    code: 'unavailable',
    label: 'Payment status unavailable',
    shortLabel: 'Unavailable',
  };

  if (!isRecord(record)) {
    return unavailableResult;
  }

  const rawPaymentStatus = toCleanString(record.payment_status);
  if (!rawPaymentStatus) {
    return unavailableResult;
  }

  const normalized = rawPaymentStatus
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_');

  switch (normalized) {
    case 'paid':
    case 'verified_paid':
      return {
        isVerified: true,
        code: 'paid',
        label: 'Paid',
        shortLabel: 'Paid',
      };
    case 'unpaid':
      return {
        isVerified: true,
        code: 'unpaid',
        label: 'Unpaid',
        shortLabel: 'Unpaid',
      };
    case 'overdue':
      return {
        isVerified: true,
        code: 'overdue',
        label: 'Overdue',
        shortLabel: 'Overdue',
      };
    case 'partially_paid':
    case 'partial':
      return {
        isVerified: true,
        code: 'partially_paid',
        label: 'Partially Paid',
        shortLabel: 'Partial',
      };
    case 'pending_payment':
    case 'pending':
      return {
        isVerified: true,
        code: 'pending_payment',
        label: 'Pending Payment',
        shortLabel: 'Pending',
      };
    default:
      // Reject any unverified or date-derived strings (e.g. "Due in 20 days", "Due Soon")
      return unavailableResult;
  }
}

/**
 * Normalizes the response from `GET /tenant/tenancies/active` into `NormalizedActiveTenancyResult`.
 *
 * Handles:
 * - `tenancy_id` as the authoritative tenancy identifier (with `id` compatibility fallback).
 * - Flat property and landlord fields (`property_title`, `property_address`, `landlord_name`,
 *   `landlord_phone`, `landlord_email`) with secondary fallback to nested `property`/`landlord`.
 * - Strict active-status check (`status === 'active'`).
 * - Role and error isolation so stale data never leaks across roles or failed requests.
 * - Neutral payment status (`"Payment status unavailable"`) unless verified by backend.
 */
export function normalizeActiveTenancy(
  rawInput: unknown,
  options?: {
    accountType?: string | null;
    backendRole?: string | null;
    hasError?: boolean;
  }
): NormalizedActiveTenancyResult {
  if (options?.hasError) {
    return {
      hasActiveLease: false,
      state: 'error',
    };
  }

  if (
    options &&
    (options.accountType !== undefined || options.backendRole !== undefined) &&
    !canRoleViewTenantActiveLease(options.accountType, options.backendRole)
  ) {
    return {
      hasActiveLease: false,
      state: 'unauthorized_role',
    };
  }

  if (!isRecord(rawInput)) {
    return {
      hasActiveLease: false,
      state: 'empty',
    };
  }

  // Unwrap ApiResponse envelope `{ success, message, data }` if present
  const hasEnvelopeKeys = 'success' in rawInput || 'data' in rawInput || 'message' in rawInput;
  let candidate: Record<string, unknown> | null = isRecord(rawInput.data)
    ? rawInput.data
    : hasEnvelopeKeys && !('tenancy_id' in rawInput) && !('id' in rawInput)
      ? null
      : rawInput;

  // Support B-07 multi-lease envelope `{ tenancies: [...], active_tenancy: {...} }`
  if (candidate && ('tenancies' in candidate || 'active_tenancy' in candidate)) {
    if (isRecord(candidate.active_tenancy)) {
      candidate = candidate.active_tenancy;
    } else if (Array.isArray(candidate.tenancies) && isRecord(candidate.tenancies[0])) {
      candidate = candidate.tenancies[0];
    } else {
      candidate = null;
    }
  }

  if (!isRecord(candidate) || Object.keys(candidate).length === 0) {
    return {
      hasActiveLease: false,
      state: 'empty',
    };
  }

  // Do not treat an application record (e.g. from /tenant/applications) as a tenancy
  if ('proposed_move_in_date' in candidate || 'offered_rent' in candidate) {
    return {
      hasActiveLease: false,
      state: 'invalid_id',
    };
  }

  const tenancyId = resolveValidTenancyId(candidate);
  if (!tenancyId) {
    return {
      hasActiveLease: false,
      state: 'invalid_id',
    };
  }

  const rawStatus = toCleanString(candidate.status)?.toLowerCase() ?? null;
  if (rawStatus !== 'active') {
    return {
      hasActiveLease: false,
      state: 'inactive',
      rawStatus,
    };
  }

  const nestedProperty = isRecord(candidate.property) ? candidate.property : null;
  const nestedLandlord = isRecord(candidate.landlord) ? candidate.landlord : null;

  const propertyId =
    toCleanString(candidate.property_id) ??
    toCleanString(nestedProperty?.id) ??
    undefined;

  const propertyTitle =
    toCleanString(candidate.property_title) ??
    toCleanString(nestedProperty?.title) ??
    'Active Residential Lease';

  const propertyAddress =
    toCleanString(candidate.property_address) ??
    toCleanString(nestedProperty?.location) ??
    toCleanString(nestedProperty?.address) ??
    'Address not specified';

  const nestedImages = Array.isArray(nestedProperty?.images) ? nestedProperty.images : [];
  const firstNestedImage =
    nestedImages.length > 0 ? toCleanString(nestedImages[0]) : null;
  const propertyImage =
    toCleanString(candidate.property_image) ??
    firstNestedImage ??
    DEFAULT_PROPERTY_IMAGE;

  const landlordId =
    toCleanString(candidate.landlord_id) ??
    toCleanString(nestedLandlord?.id) ??
    undefined;

  const landlordName =
    toCleanString(candidate.landlord_name) ??
    toCleanString(nestedLandlord?.full_name) ??
    toCleanString(nestedLandlord?.name) ??
    'Assigned Landlord';

  // Never fabricate placeholder phone numbers or emails
  const landlordPhone =
    toCleanString(candidate.landlord_phone) ??
    toCleanString(nestedLandlord?.phone_number) ??
    toCleanString(nestedLandlord?.phone) ??
    null;

  const landlordEmail =
    toCleanString(candidate.landlord_email) ??
    toCleanString(nestedLandlord?.email) ??
    null;

  const startDate = toCleanString(candidate.start_date) ?? undefined;
  const endDate = toCleanString(candidate.end_date) ?? undefined;
  const startDateDisplay = formatTenancyDate(startDate, 'Not specified');
  const endDateDisplay = formatTenancyDate(endDate, 'Not specified');

  const rentAmountNumber =
    parseTenancyMoneyAmount(candidate.rent_amount) ??
    parseTenancyMoneyAmount(nestedProperty?.price);
  const rentAmount = formatTenancyCurrency(rentAmountNumber, {
    fallback: 'Not specified',
  });

  const cautionFee = parseTenancyMoneyAmount(candidate.caution_fee);
  const serviceCharge = parseTenancyMoneyAmount(candidate.service_charge);
  const paymentFrequency = formatPaymentFrequency(candidate.payment_frequency);

  const daysRemaining = computeDaysRemaining(candidate.days_remaining, endDate);
  const leaseCountdownLabel = buildTenancyCountdownLabel(daysRemaining, endDate);
  const verifiedPayment = resolveVerifiedPaymentStatus(candidate);

  return {
    hasActiveLease: true,
    state: 'active',
    rawStatus: 'active',
    tenancyId,
    propertyId,
    propertyTitle,
    propertyAddress,
    propertyImage,
    startDate,
    endDate,
    startDateDisplay,
    endDateDisplay,
    daysRemaining,
    leaseCountdownLabel,
    rentAmount,
    rentAmountNumber,
    cautionFee,
    serviceCharge,
    paymentFrequency,
    tenancyStatus: 'active',
    tenancyStatusLabel: 'Active Lease',
    isPaymentVerified: verifiedPayment.isVerified,
    paymentStatusCode: verifiedPayment.code,
    paymentStatus: verifiedPayment.label,
    paymentStatusShort: verifiedPayment.shortLabel,
    landlordId,
    landlordName,
    landlordPhone,
    landlordEmail,
  };
}

/**
 * Normalizes multi-lease responses from `GET /tenant/tenancies/active` (`data.tenancies[]`
 * with fallback to `data.active_tenancy` or legacy single-object payloads).
 * Returns only verified active leases deduplicated by `tenancyId`.
 */
export function normalizeActiveTenancies(
  rawInput: unknown,
  options?: {
    accountType?: string | null;
    backendRole?: string | null;
    hasError?: boolean;
  }
): NormalizedActiveTenancyResult[] {
  if (options?.hasError) {
    return [];
  }

  if (
    options &&
    (options.accountType !== undefined || options.backendRole !== undefined) &&
    !canRoleViewTenantActiveLease(options.accountType, options.backendRole)
  ) {
    return [];
  }

  if (!isRecord(rawInput)) {
    return [];
  }

  const envelopeData = isRecord(rawInput.data) ? rawInput.data : rawInput;
  const rawItems: unknown[] = [];

  if (Array.isArray(envelopeData.tenancies)) {
    rawItems.push(...envelopeData.tenancies);
  } else if (Array.isArray(rawInput.data)) {
    rawItems.push(...rawInput.data);
  } else if (isRecord(envelopeData.active_tenancy)) {
    rawItems.push(envelopeData.active_tenancy);
  } else {
    rawItems.push(rawInput);
  }

  const seenIds = new Set<string>();
  const results: NormalizedActiveTenancyResult[] = [];

  for (const item of rawItems) {
    const normalized = normalizeActiveTenancy(item, options);
    if (normalized.hasActiveLease && normalized.tenancyId && !seenIds.has(normalized.tenancyId)) {
      seenIds.add(normalized.tenancyId);
      results.push(normalized);
    }
  }

  return results;
}

/**
 * Normalizes a single tenant record from `GET /landlord/tenants`.
 * Returns `null` if the item is malformed or lacks a valid `tenancy_id` / `id`.
 * Never fabricates random tenancy IDs (`ten_${Math.random()}`) or `"Paid"` status from `days_remaining`.
 */
export function normalizeLandlordTenantItem(
  rawItem: unknown
): NormalizedOwnerTenantRecord | null {
  if (!isRecord(rawItem)) {
    return null;
  }

  const tenancyId = resolveValidTenancyId(rawItem);
  if (!tenancyId) {
    return null;
  }

  const propertyId = toCleanString(rawItem.property_id);
  const propertyTitle =
    toCleanString(rawItem.property_title) ??
    toCleanString(rawItem.property_address) ??
    'Property';
  const propertyAddress = toCleanString(rawItem.property_address);
  const unitNumber = toCleanString(rawItem.unit_number) ?? 'Assigned Unit';

  const tenantId = toCleanString(rawItem.tenant_id);
  const tenantName =
    toCleanString(rawItem.tenant_name) ??
    toCleanString(rawItem.full_name) ??
    'Tenant';
  const tenantPhone =
    toCleanString(rawItem.tenant_phone) ??
    toCleanString(rawItem.phone_number) ??
    null;
  const tenantEmail =
    toCleanString(rawItem.tenant_email) ??
    toCleanString(rawItem.email) ??
    null;

  const rentaId = tenantId ? `RENTA-${tenantId.slice(0, 6)}` : '';

  const rentAmountNumber = parseTenancyMoneyAmount(rawItem.rent_amount);
  const rentAmount = formatTenancyCurrency(rentAmountNumber, {
    suffix: ' / yr',
    fallback: 'Rent not specified',
  });
  const paymentFrequency = formatPaymentFrequency(rawItem.payment_frequency);

  const startDate = toCleanString(rawItem.start_date);
  const endDate = toCleanString(rawItem.end_date);
  const startDateDisplay = formatTenancyDate(startDate, 'N/A');
  const endDateDisplay = formatTenancyDate(endDate, 'N/A');
  const leasePeriod =
    startDate && endDate ? `${startDate} – ${endDate}` : 'Dates not specified';

  const daysRemaining = computeDaysRemaining(rawItem.days_remaining, endDate);
  const tenancyCountdownLabel = buildTenancyCountdownLabel(daysRemaining, endDate);

  const rawStatus = toCleanString(rawItem.status)?.toLowerCase() ?? 'active';
  const tenancyStatus: NormalizedOwnerTenantRecord['tenancyStatus'] =
    rawStatus === 'active'
      ? 'active'
      : rawStatus === 'terminated'
        ? 'terminated'
        : rawStatus === 'expired'
          ? 'expired'
          : 'inactive';

  const tenancyStatusLabel =
    tenancyStatus === 'active'
      ? 'Active Tenancy'
      : tenancyStatus === 'terminated'
        ? 'Terminated'
        : tenancyStatus === 'expired'
          ? 'Expired'
          : 'Inactive';

  const verifiedPayment = resolveVerifiedPaymentStatus(rawItem);

  return {
    id: tenancyId,
    tenancyId,
    propertyId,
    property: propertyTitle,
    propertyTitle,
    propertyAddress,
    unitNumber,
    tenantId,
    name: tenantName,
    tenantName,
    phone: tenantPhone ?? '',
    tenantPhone,
    email: tenantEmail ?? '',
    tenantEmail,
    rentaId,
    rentAmountNumber,
    rentAmount,
    paymentFrequency,
    startDate,
    endDate,
    startDateDisplay,
    endDateDisplay,
    leasePeriod,
    daysRemaining,
    tenancyCountdownLabel,
    tenancyStatus,
    tenancyStatusLabel,
    isActive: tenancyStatus === 'active',
    isPaymentVerified: verifiedPayment.isVerified,
    paymentStatusCode: verifiedPayment.code,
    paymentStatus: verifiedPayment.label,
    paymentStatusShort: verifiedPayment.shortLabel,
    rawItem,
  };
}

/**
 * Normalizes a list of active tenant records from `GET /landlord/tenants`.
 * Enforces owner/agent role guard and error isolation.
 */
export function normalizeLandlordTenantsList(
  rawInput: unknown,
  options?: {
    accountType?: string | null;
    backendRole?: string | null;
    hasError?: boolean;
  }
): NormalizedOwnerTenantRecord[] {
  if (options?.hasError) {
    return [];
  }

  if (
    options &&
    (options.accountType !== undefined || options.backendRole !== undefined) &&
    !canRoleAccessOwnerTenants(options.accountType, options.backendRole)
  ) {
    return [];
  }

  let list: unknown[] = [];
  if (Array.isArray(rawInput)) {
    list = rawInput;
  } else if (isRecord(rawInput)) {
    if (Array.isArray(rawInput.data)) {
      list = rawInput.data;
    } else if (isRecord(rawInput.data) && Array.isArray(rawInput.data.tenants)) {
      list = rawInput.data.tenants;
    } else if (Array.isArray(rawInput.tenants)) {
      list = rawInput.tenants;
    }
  }

  const normalized: NormalizedOwnerTenantRecord[] = [];
  const seenIds = new Set<string>();

  for (const item of list) {
    const record = normalizeLandlordTenantItem(item);
    if (record && !seenIds.has(record.tenancyId)) {
      seenIds.add(record.tenancyId);
      normalized.push(record);
    }
  }

  return normalized;
}

/**
 * Classifies RTK Query errors for Tenant Active Lease and Landlord/Agent Active Tenants.
 */
export function classifyTenancyError(
  err: unknown,
  context: 'active_lease' | 'owner_tenants' = 'active_lease'
): ClassifiedTenancyError {
  if (!err) {
    return {
      isErrorState: false,
      status: null,
      kind: 'none',
      title: '',
      message: '',
      canRetry: false,
    };
  }

  const errObj = isRecord(err) ? err : {};
  const rawStatus = errObj.status ?? errObj.originalStatus ?? null;
  const numericStatus =
    typeof rawStatus === 'number'
      ? rawStatus
      : typeof rawStatus === 'string' && /^\d+$/.test(rawStatus)
        ? Number(rawStatus)
        : null;

  const dataObj = isRecord(errObj.data) ? errObj.data : {};
  const backendMessage =
    toCleanString(dataObj.error) ??
    toCleanString(dataObj.message) ??
    toCleanString(errObj.error) ??
    toCleanString(errObj.message) ??
    '';

  const lowerMsg = backendMessage.toLowerCase();

  // For active_lease, a 404 with "no active tenancy" is a documented empty state, not a failure
  if (
    context === 'active_lease' &&
    numericStatus === 404 &&
    (lowerMsg.includes('no active tenancy') || lowerMsg.includes('tenancy not found') || !backendMessage)
  ) {
    return {
      isErrorState: false,
      status: 404,
      kind: 'empty',
      title: 'No Active Lease',
      message: 'You do not have an active tenancy registered on TapRent right now.',
      canRetry: false,
    };
  }

  if (numericStatus === 401 || numericStatus === 403) {
    return {
      isErrorState: true,
      status: numericStatus,
      kind: 'forbidden',
      title: 'Access Restricted',
      message:
        backendMessage ||
        (context === 'owner_tenants'
          ? 'Your current role does not have permission to view active tenant records for these properties.'
          : 'You do not have permission to view this tenancy record.'),
      canRetry: false,
    };
  }

  if (numericStatus === 404) {
    return {
      isErrorState: true,
      status: 404,
      kind: 'not_found',
      title: context === 'owner_tenants' ? 'Tenant Roster Unavailable' : 'Tenancy Endpoint Not Found',
      message:
        backendMessage ||
        (context === 'owner_tenants'
          ? 'The requested tenant roster could not be found on the server.'
          : 'The active tenancy record could not be found.'),
      canRetry: true,
    };
  }

  if (numericStatus && numericStatus >= 500) {
    return {
      isErrorState: true,
      status: numericStatus,
      kind: 'server',
      title: 'Service Temporarily Unavailable',
      message:
        backendMessage ||
        (context === 'owner_tenants'
          ? 'The server encountered an error while loading active tenants. Please try again.'
          : 'The server encountered an error while loading your active lease. Please try again.'),
      canRetry: true,
    };
  }

  if (
    rawStatus === 'FETCH_ERROR' ||
    rawStatus === 'TIMEOUT_ERROR' ||
    lowerMsg.includes('network') ||
    lowerMsg.includes('failed to fetch') ||
    lowerMsg.includes('timeout')
  ) {
    return {
      isErrorState: true,
      status:
        typeof rawStatus === 'string' || typeof rawStatus === 'number'
          ? rawStatus
          : 'FETCH_ERROR',
      kind: 'network',
      title: 'Connection Error',
      message:
        context === 'owner_tenants'
          ? 'Unable to load active tenants due to a network error. Please check your connection and try again.'
          : 'Unable to load your active lease due to a network error. Please check your connection and try again.',
      canRetry: true,
    };
  }

  return {
    isErrorState: true,
    status: numericStatus ?? (typeof rawStatus === 'string' ? rawStatus : null),
    kind: 'unknown',
    title: context === 'owner_tenants' ? 'Unable to Load Active Tenants' : 'Unable to Load Active Lease',
    message:
      backendMessage ||
      (context === 'owner_tenants'
        ? 'An unexpected error occurred while synchronizing active tenants.'
        : 'An unexpected error occurred while synchronizing your active lease.'),
    canRetry: true,
  };
}
