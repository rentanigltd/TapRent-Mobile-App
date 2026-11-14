import { EmergencyContact, GuarantorInfo } from '@/types/tenant';

export type CanonicalApplicationStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'
  | 'cancelled';

export type ReviewerCardStatus = 'Pending' | 'Verified' | 'Approved' | 'Declined' | 'Withdrawn';

export type RentComparisonStatus =
  | 'below_asking'
  | 'matches_asking'
  | 'above_asking'
  | 'asking_unavailable'
  | 'offer_not_provided';

export interface NormalizedRentComparison {
  listedRentAmount: number | null;
  offeredRentAmount: number | null;
  askingRentDisplay: string;
  offeredRentDisplay: string;
  hasAskingRent: boolean;
  hasOfferedRent: boolean;
  hasBothAmounts: boolean;
  differenceAmount: number | null;
  comparisonStatus: RentComparisonStatus;
  comparisonLabel: string;
}

export interface VerifiedPropertySummary {
  id?: string;
  title?: string;
  location?: string;
  address?: string | { street?: string; area?: string; city?: string; state?: string };
  price?: string | number;
  images?: string[];
  imageUrl?: string;
}

export interface NormalizedApplicantProfile {
  userId: string | null;
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  contactSummary: string;
  avatarUrl: string | null;
  employmentStatus: string | null;
  monthlyIncomeRange: string | null;
  creditScore: number | string | null;
  verificationStatus: string | null;
  isVerified: boolean;
  emergencyContact: EmergencyContact | null;
  guarantorInfo: GuarantorInfo | null;
}

export interface NormalizedTenantApplication {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyAddress: string | null;
  propertyImage: string | null;
  landlordId: string | null;
  tenantId: string | null;
  status: CanonicalApplicationStatus;
  statusLabel: string;
  isPending: boolean;
  isAccepted: boolean;
  isRejected: boolean;
  isWithdrawn: boolean;
  canWithdraw: boolean;
  listedRentAmount: number | null;
  offeredRentAmount: number | null;
  listedRentDisplay: string | null;
  offeredRentDisplay: string;
  rentComparison: NormalizedRentComparison;
  proposedMoveInDate: string | null;
  proposedMoveInDisplay: string;
  leaseDurationMonths: number | null;
  leaseDurationDisplay: string;
  notes: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
  reviewedAtDisplay: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  submittedDateDisplay: string;
}

export interface NormalizedLandlordApplication {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyAddress: string | null;
  propertyImage: string | null;
  tenantId: string | null;
  landlordId: string | null;
  status: CanonicalApplicationStatus;
  statusLabel: string;
  cardStatus: ReviewerCardStatus;
  isPending: boolean;
  isAccepted: boolean;
  isRejected: boolean;
  isWithdrawn: boolean;
  isActionable: boolean;
  listedRentAmount: number | null;
  offeredRentAmount: number | null;
  askingRentDisplay: string;
  offeredRentDisplay: string;
  rentComparison: NormalizedRentComparison;
  proposedMoveInDate: string | null;
  proposedMoveInDisplay: string;
  leaseDurationMonths: number | null;
  leaseDurationDisplay: string;
  notes: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
  reviewedAtDisplay: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  submittedDateDisplay: string;
  applicant: NormalizedApplicantProfile;
}

export interface ClassifiedApplicationError {
  status: number | string | null;
  kind: 'invalid_id' | 'forbidden' | 'not_found' | 'conflict' | 'network' | 'server' | 'unknown';
  title: string;
  message: string;
  canRetry: boolean;
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function toCleanString(val: unknown): string | null {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (typeof val === 'number' && !Number.isNaN(val)) {
    return String(val);
  }
  return null;
}

/**
 * Parses a positive Naira amount from a number or currency string.
 * Never invents a number from null, undefined, empty string, or zero.
 */
export function parseNairaAmount(val: unknown): number | null {
  if (val === null || val === undefined || val === '') {
    return null;
  }
  if (typeof val === 'number') {
    return Number.isFinite(val) && val > 0 ? val : null;
  }
  if (typeof val === 'string') {
    const withoutPeriodSuffix = val.replace(/\s*\/\s*(yr|year|annum|month|mo).*$/i, '').trim();
    const cleaned = withoutPeriodSuffix.replace(/[^0-9.]/g, '');
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export function formatNairaAmount(
  amount: number | null | undefined,
  fallback: string = 'Not specified'
): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return fallback;
  }
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function formatApplicationDate(dateInput: unknown, fallback: string = 'Recently'): string {
  const str = toCleanString(dateInput);
  if (!str || str.startsWith('0001-01-01')) return fallback;
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Builds an unmistakable comparison between Property asking rent and Applicant's offered rent.
 * Never substitutes asking rent when offered_rent is absent.
 */
export function buildRentComparisonSummary(
  askingRentInput: unknown,
  offeredRentInput: unknown
): NormalizedRentComparison {
  const listedRentAmount = parseNairaAmount(askingRentInput);
  const offeredRentAmount = parseNairaAmount(offeredRentInput);

  const hasAskingRent = listedRentAmount !== null;
  const hasOfferedRent = offeredRentAmount !== null;
  const hasBothAmounts = hasAskingRent && hasOfferedRent;

  const askingRentDisplay = hasAskingRent
    ? formatNairaAmount(listedRentAmount)
    : 'Asking rent unavailable';

  const offeredRentDisplay = hasOfferedRent
    ? formatNairaAmount(offeredRentAmount)
    : 'No offer amount provided';

  if (!hasOfferedRent) {
    return {
      listedRentAmount,
      offeredRentAmount: null,
      askingRentDisplay,
      offeredRentDisplay,
      hasAskingRent,
      hasOfferedRent: false,
      hasBothAmounts: false,
      differenceAmount: null,
      comparisonStatus: 'offer_not_provided',
      comparisonLabel: 'No custom offer amount provided',
    };
  }

  if (!hasAskingRent) {
    return {
      listedRentAmount: null,
      offeredRentAmount,
      askingRentDisplay,
      offeredRentDisplay,
      hasAskingRent: false,
      hasOfferedRent: true,
      hasBothAmounts: false,
      differenceAmount: null,
      comparisonStatus: 'asking_unavailable',
      comparisonLabel: 'Asking rent unavailable for comparison',
    };
  }

  const differenceAmount = offeredRentAmount - listedRentAmount;

  if (differenceAmount < 0) {
    const savings = Math.abs(differenceAmount);
    return {
      listedRentAmount,
      offeredRentAmount,
      askingRentDisplay,
      offeredRentDisplay,
      hasAskingRent: true,
      hasOfferedRent: true,
      hasBothAmounts: true,
      differenceAmount,
      comparisonStatus: 'below_asking',
      comparisonLabel: `${formatNairaAmount(savings)} below asking rent`,
    };
  }

  if (differenceAmount > 0) {
    return {
      listedRentAmount,
      offeredRentAmount,
      askingRentDisplay,
      offeredRentDisplay,
      hasAskingRent: true,
      hasOfferedRent: true,
      hasBothAmounts: true,
      differenceAmount,
      comparisonStatus: 'above_asking',
      comparisonLabel: `${formatNairaAmount(differenceAmount)} above asking rent`,
    };
  }

  return {
    listedRentAmount,
    offeredRentAmount,
    askingRentDisplay,
    offeredRentDisplay,
    hasAskingRent: true,
    hasOfferedRent: true,
    hasBothAmounts: true,
    differenceAmount: 0,
    comparisonStatus: 'matches_asking',
    comparisonLabel: 'Matches property asking rent',
  };
}

export function normalizeApplicationStatus(rawStatus: unknown): {
  status: CanonicalApplicationStatus;
  statusLabel: string;
  cardStatus: ReviewerCardStatus;
  isPending: boolean;
  isAccepted: boolean;
  isRejected: boolean;
  isWithdrawn: boolean;
  isActionable: boolean;
} {
  const lower = (toCleanString(rawStatus) || 'pending').toLowerCase();

  if (lower === 'accepted' || lower === 'approved') {
    return {
      status: 'accepted',
      statusLabel: 'Application Accepted',
      cardStatus: 'Approved',
      isPending: false,
      isAccepted: true,
      isRejected: false,
      isWithdrawn: false,
      isActionable: false,
    };
  }

  if (lower === 'rejected' || lower === 'declined') {
    return {
      status: 'rejected',
      statusLabel: 'Application Declined',
      cardStatus: 'Declined',
      isPending: false,
      isAccepted: false,
      isRejected: true,
      isWithdrawn: false,
      isActionable: false,
    };
  }

  if (lower === 'withdrawn') {
    return {
      status: 'withdrawn',
      statusLabel: 'Withdrawn',
      cardStatus: 'Withdrawn',
      isPending: false,
      isAccepted: false,
      isRejected: false,
      isWithdrawn: true,
      isActionable: false,
    };
  }

  if (lower === 'cancelled' || lower === 'canceled') {
    return {
      status: 'cancelled',
      statusLabel: 'Cancelled',
      cardStatus: 'Withdrawn',
      isPending: false,
      isAccepted: false,
      isRejected: false,
      isWithdrawn: true,
      isActionable: false,
    };
  }

  return {
    status: 'pending',
    statusLabel: 'Pending Review',
    cardStatus: 'Pending',
    isPending: true,
    isAccepted: false,
    isRejected: false,
    isWithdrawn: false,
    isActionable: true,
  };
}

function resolveVerifiedPropertyAddress(prop?: VerifiedPropertySummary | null): string | null {
  if (!prop) return null;
  const directLoc = toCleanString(prop.location);
  if (directLoc) return directLoc;
  if (typeof prop.address === 'string') {
    return toCleanString(prop.address);
  }
  if (isRecord(prop.address)) {
    const parts = [
      toCleanString(prop.address.street),
      toCleanString(prop.address.area),
      toCleanString(prop.address.city),
      toCleanString(prop.address.state),
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(', ');
  }
  return null;
}

function normalizeEmergencyContact(raw: unknown): EmergencyContact | null {
  if (!isRecord(raw)) return null;
  const name = toCleanString(raw.name) || '';
  const relationship = toCleanString(raw.relationship) || '';
  const phoneNumber = toCleanString(raw.phone_number) || toCleanString(raw.phone) || '';
  const email = toCleanString(raw.email) || '';

  if (!name && !relationship && !phoneNumber && !email) {
    return null;
  }

  return {
    name,
    relationship,
    phone_number: phoneNumber,
    email,
  };
}

function normalizeGuarantorInfo(raw: unknown): GuarantorInfo | null {
  if (!isRecord(raw)) return null;
  const name = toCleanString(raw.name) || '';
  const relationship = toCleanString(raw.relationship) || '';
  const phoneNumber = toCleanString(raw.phone_number) || toCleanString(raw.phone) || '';
  const email = toCleanString(raw.email) || '';
  const address = toCleanString(raw.address) || '';
  const employer = toCleanString(raw.employer) || '';

  if (!name && !relationship && !phoneNumber && !email && !address && !employer) {
    return null;
  }

  return {
    name,
    relationship,
    phone_number: phoneNumber,
    email,
    address,
    employer,
  };
}

/**
 * Normalizes a Tenant Application record (`GET /tenant/applications` or `GET /tenant/applications/:id`).
 * Never fabricates an application when raw data is missing or lacks a valid ID.
 */
export function normalizeTenantApplication(
  raw: unknown,
  verifiedProperty?: VerifiedPropertySummary | null
): NormalizedTenantApplication | null {
  if (!isRecord(raw)) return null;

  const id =
    toCleanString(raw.id) ||
    toCleanString(raw.application_id) ||
    toCleanString(raw.tenancy_application_id) ||
    toCleanString(raw._id);

  if (!id) return null;

  const nestedProp = isRecord(raw.property) ? raw.property : null;
  const propertyId =
    toCleanString(raw.property_id) ||
    (nestedProp ? toCleanString(nestedProp.id) : null) ||
    '';

  const matchedProperty =
    verifiedProperty &&
    (!verifiedProperty.id || !propertyId || verifiedProperty.id === propertyId)
      ? verifiedProperty
      : null;

  const propertyTitle =
    toCleanString(raw.property_title) ||
    (nestedProp ? toCleanString(nestedProp.title) : null) ||
    toCleanString(matchedProperty?.title) ||
    'Rental Listing';

  const propertyAddress =
    toCleanString(raw.property_address) ||
    (nestedProp ? toCleanString(nestedProp.location) || toCleanString(nestedProp.address) : null) ||
    resolveVerifiedPropertyAddress(matchedProperty);

  const nestedImages = nestedProp && Array.isArray(nestedProp.images) ? nestedProp.images : [];
  const verifiedImages = matchedProperty && Array.isArray(matchedProperty.images) ? matchedProperty.images : [];

  const propertyImage =
    toCleanString(raw.property_image) ||
    toCleanString(nestedImages[0]) ||
    (nestedProp ? toCleanString(nestedProp.image_url) : null) ||
    toCleanString(verifiedImages[0]) ||
    toCleanString(matchedProperty?.imageUrl) ||
    null;

  const rawAskingRent =
    raw.listed_rent ??
    raw.asking_rent ??
    raw.property_price ??
    (nestedProp ? nestedProp.price : undefined) ??
    matchedProperty?.price;

  const rentComparison = buildRentComparisonSummary(rawAskingRent, raw.offered_rent);

  const proposedMoveInDate =
    toCleanString(raw.proposed_move_in_date) ||
    toCleanString(raw.move_in_date) ||
    null;

  const rawDuration = raw.lease_duration_months ?? raw.lease_term_months;
  const parsedDuration =
    typeof rawDuration === 'number' && Number.isFinite(rawDuration) && rawDuration > 0
      ? Math.round(rawDuration)
      : typeof rawDuration === 'string' && Number(rawDuration) > 0
        ? Math.round(Number(rawDuration))
        : null;

  const notes = toCleanString(raw.notes) || toCleanString(raw.additional_notes) || null;
  const rejectionReason = toCleanString(raw.rejection_reason) || null;
  const reviewedAt = toCleanString(raw.reviewed_at) || null;
  const createdAt = toCleanString(raw.created_at) || null;
  const updatedAt = toCleanString(raw.updated_at) || null;

  const statusMeta = normalizeApplicationStatus(raw.status);

  return {
    id,
    propertyId,
    propertyTitle,
    propertyAddress,
    propertyImage,
    landlordId: toCleanString(raw.landlord_id),
    tenantId: toCleanString(raw.tenant_id),
    status: statusMeta.status,
    statusLabel: statusMeta.statusLabel,
    isPending: statusMeta.isPending,
    isAccepted: statusMeta.isAccepted,
    isRejected: statusMeta.isRejected,
    isWithdrawn: statusMeta.isWithdrawn,
    canWithdraw: statusMeta.isPending,
    listedRentAmount: rentComparison.listedRentAmount,
    offeredRentAmount: rentComparison.offeredRentAmount,
    listedRentDisplay: rentComparison.hasAskingRent ? rentComparison.askingRentDisplay : null,
    offeredRentDisplay: rentComparison.offeredRentDisplay,
    rentComparison,
    proposedMoveInDate,
    proposedMoveInDisplay: proposedMoveInDate
      ? formatApplicationDate(proposedMoveInDate, proposedMoveInDate)
      : 'Not specified',
    leaseDurationMonths: parsedDuration,
    leaseDurationDisplay: parsedDuration
      ? `${parsedDuration} Month${parsedDuration === 1 ? '' : 's'}`
      : 'Not specified',
    notes,
    rejectionReason,
    reviewedAt,
    reviewedAtDisplay: reviewedAt ? formatApplicationDate(reviewedAt) : null,
    createdAt,
    updatedAt,
    submittedDateDisplay: formatApplicationDate(createdAt, 'Recently'),
  };
}

/**
 * Normalizes a Landlord/Agent Application record (`GET /landlord/applications` or `GET /landlord/applications/:application_id`).
 * Supports both documented (`proposed_move_in_date`, `lease_duration_months`, `offered_rent`, `notes`, `applicant`)
 * and legacy (`move_in_date`, `lease_term_months`, `additional_notes`, `tenant`) response fields without inventing values.
 */
export function normalizeLandlordApplication(
  raw: unknown,
  verifiedProperty?: VerifiedPropertySummary | null
): NormalizedLandlordApplication | null {
  if (!isRecord(raw)) return null;

  const id =
    toCleanString(raw.id) ||
    toCleanString(raw.application_id) ||
    toCleanString(raw._id);

  if (!id) return null;

  const nestedProp = isRecord(raw.property) ? raw.property : null;
  const propertyId =
    toCleanString(raw.property_id) ||
    (nestedProp ? toCleanString(nestedProp.id) : null) ||
    '';

  const matchedProperty =
    verifiedProperty &&
    (!verifiedProperty.id || !propertyId || verifiedProperty.id === propertyId)
      ? verifiedProperty
      : null;

  const propertyTitle =
    toCleanString(raw.property_title) ||
    (nestedProp ? toCleanString(nestedProp.title) : null) ||
    toCleanString(matchedProperty?.title) ||
    'Property Listing';

  const propertyAddress =
    toCleanString(raw.property_address) ||
    (nestedProp ? toCleanString(nestedProp.location) || toCleanString(nestedProp.address) : null) ||
    resolveVerifiedPropertyAddress(matchedProperty);

  const nestedImages = nestedProp && Array.isArray(nestedProp.images) ? nestedProp.images : [];
  const verifiedImages = matchedProperty && Array.isArray(matchedProperty.images) ? matchedProperty.images : [];

  const propertyImage =
    toCleanString(nestedImages[0]) ||
    toCleanString(verifiedImages[0]) ||
    toCleanString(matchedProperty?.imageUrl) ||
    null;

  const rawAskingRent =
    raw.listed_rent ??
    raw.asking_rent ??
    raw.property_price ??
    (nestedProp ? nestedProp.price : undefined) ??
    matchedProperty?.price;

  const rentComparison = buildRentComparisonSummary(rawAskingRent, raw.offered_rent);

  const proposedMoveInDate =
    toCleanString(raw.proposed_move_in_date) ||
    toCleanString(raw.move_in_date) ||
    null;

  const rawDuration = raw.lease_duration_months ?? raw.lease_term_months;
  const parsedDuration =
    typeof rawDuration === 'number' && Number.isFinite(rawDuration) && rawDuration > 0
      ? Math.round(rawDuration)
      : typeof rawDuration === 'string' && Number(rawDuration) > 0
        ? Math.round(Number(rawDuration))
        : null;

  const notes = toCleanString(raw.notes) || toCleanString(raw.additional_notes) || null;
  const rejectionReason = toCleanString(raw.rejection_reason) || null;
  const reviewedAt = toCleanString(raw.reviewed_at) || null;
  const createdAt = toCleanString(raw.created_at) || null;
  const updatedAt = toCleanString(raw.updated_at) || null;

  const applicantRaw = isRecord(raw.applicant)
    ? raw.applicant
    : isRecord(raw.tenant)
      ? raw.tenant
      : null;

  const fullName =
    (applicantRaw ? toCleanString(applicantRaw.full_name) : null) ||
    toCleanString(raw.applicant_name) ||
    'Prospective Tenant';

  const email = applicantRaw ? toCleanString(applicantRaw.email) : null;
  const phoneNumber =
    (applicantRaw ? toCleanString(applicantRaw.phone_number) || toCleanString(applicantRaw.phone) : null) ||
    toCleanString(raw.applicant_phone) ||
    null;

  const contactSummary = phoneNumber || email || 'Contact not provided';

  const verificationStatus = applicantRaw ? toCleanString(applicantRaw.verification_status) : null;
  const isVerified = verificationStatus?.toLowerCase() === 'verified';

  const creditScoreRaw = applicantRaw ? applicantRaw.credit_score : null;
  const creditScore =
    typeof creditScoreRaw === 'number' && Number.isFinite(creditScoreRaw)
      ? creditScoreRaw
      : typeof creditScoreRaw === 'string' && creditScoreRaw.trim().length > 0
        ? creditScoreRaw.trim()
        : null;

  const applicant: NormalizedApplicantProfile = {
    userId:
      (applicantRaw ? toCleanString(applicantRaw.user_id) || toCleanString(applicantRaw.id) : null) ||
      toCleanString(raw.tenant_id),
    fullName,
    email,
    phoneNumber,
    contactSummary,
    avatarUrl: applicantRaw ? toCleanString(applicantRaw.avatar_url) : null,
    employmentStatus: applicantRaw ? toCleanString(applicantRaw.employment_status) : null,
    monthlyIncomeRange: applicantRaw ? toCleanString(applicantRaw.monthly_income_range) : null,
    creditScore,
    verificationStatus,
    isVerified,
    emergencyContact: applicantRaw ? normalizeEmergencyContact(applicantRaw.emergency_contact) : null,
    guarantorInfo: applicantRaw ? normalizeGuarantorInfo(applicantRaw.guarantor_info) : null,
  };

  const statusMeta = normalizeApplicationStatus(raw.status);

  return {
    id,
    propertyId,
    propertyTitle,
    propertyAddress,
    propertyImage,
    tenantId: toCleanString(raw.tenant_id) || applicant.userId,
    landlordId: toCleanString(raw.landlord_id),
    status: statusMeta.status,
    statusLabel: statusMeta.statusLabel,
    cardStatus: statusMeta.cardStatus,
    isPending: statusMeta.isPending,
    isAccepted: statusMeta.isAccepted,
    isRejected: statusMeta.isRejected,
    isWithdrawn: statusMeta.isWithdrawn,
    isActionable: statusMeta.isActionable,
    listedRentAmount: rentComparison.listedRentAmount,
    offeredRentAmount: rentComparison.offeredRentAmount,
    askingRentDisplay: rentComparison.askingRentDisplay,
    offeredRentDisplay: rentComparison.offeredRentDisplay,
    rentComparison,
    proposedMoveInDate,
    proposedMoveInDisplay: proposedMoveInDate
      ? formatApplicationDate(proposedMoveInDate, proposedMoveInDate)
      : 'Not specified',
    leaseDurationMonths: parsedDuration,
    leaseDurationDisplay: parsedDuration
      ? `${parsedDuration} Month${parsedDuration === 1 ? '' : 's'}`
      : 'Not specified',
    notes,
    rejectionReason,
    reviewedAt,
    reviewedAtDisplay: reviewedAt ? formatApplicationDate(reviewedAt) : null,
    createdAt,
    updatedAt,
    submittedDateDisplay: formatApplicationDate(createdAt, 'Recently'),
    applicant,
  };
}

/**
 * Classifies RTK Query / HTTP errors for safe, explicit UI presentation.
 */
export function classifyApplicationError(error: unknown): ClassifiedApplicationError {
  if (!error) {
    return {
      status: null,
      kind: 'unknown',
      title: 'Unable to Load Application',
      message: 'An unexpected error occurred while loading application details.',
      canRetry: true,
    };
  }

  const errObj = isRecord(error) ? error : {};
  const rawStatus = errObj.status ?? (isRecord(errObj.data) ? errObj.data.status : null);
  const dataObj = isRecord(errObj.data) ? errObj.data : {};

  const serverMessage =
    toCleanString(dataObj.error) ||
    toCleanString(dataObj.message) ||
    toCleanString(errObj.error) ||
    toCleanString(errObj.message);

  if (rawStatus === 401 || rawStatus === 403) {
    return {
      status: Number(rawStatus),
      kind: 'forbidden',
      title: 'Access Denied',
      message:
        serverMessage ||
        'You do not have permission to view or manage this tenancy application.',
      canRetry: false,
    };
  }

  if (rawStatus === 404) {
    return {
      status: 404,
      kind: 'not_found',
      title: 'Application Not Found',
      message:
        serverMessage ||
        'This tenancy application could not be found or is no longer available.',
      canRetry: false,
    };
  }

  if (rawStatus === 409) {
    return {
      status: 409,
      kind: 'conflict',
      title: 'Application Already Processed',
      message:
        serverMessage ||
        'This application has already been decided or withdrawn.',
      canRetry: false,
    };
  }

  if (
    rawStatus === 'FETCH_ERROR' ||
    rawStatus === 'TIMEOUT_ERROR' ||
    (serverMessage && /network|fetch|timeout|offline/i.test(serverMessage))
  ) {
    return {
      status: String(rawStatus || 'FETCH_ERROR'),
      kind: 'network',
      title: 'Network Connection Error',
      message:
        'Unable to reach the server. Please check your internet connection and try again.',
      canRetry: true,
    };
  }

  if (typeof rawStatus === 'number' && rawStatus >= 500) {
    return {
      status: rawStatus,
      kind: 'server',
      title: 'Server Error',
      message:
        serverMessage ||
        'The server encountered an error while processing this application. Please try again.',
      canRetry: true,
    };
  }

  return {
    status: (rawStatus as number | string) ?? null,
    kind: 'unknown',
    title: 'Unable to Load Application',
    message:
      serverMessage ||
      'Could not load the application record. Please try again.',
    canRetry: true,
  };
}

function isUnsupportedLegalRole(roleVal: unknown): boolean {
  const clean = (toCleanString(roleVal) || '').toLowerCase().replace(/[\s-]+/g, '_');
  return (
    clean === 'legal_practitioner' ||
    clean === 'legal' ||
    clean === 'lawyer' ||
    clean === 'attorney'
  );
}

/**
 * Role guard: Only Landlord and Agent accounts (and never Legal Practitioner, Tenant, or Service Provider)
 * may access owner application review controls.
 */
export function canRoleReviewOwnerApplications(
  accountType: string | null | undefined,
  backendRole?: string | null
): boolean {
  if (isUnsupportedLegalRole(accountType) || isUnsupportedLegalRole(backendRole)) {
    return false;
  }
  const normalizedAccount = (toCleanString(accountType) || '').toLowerCase();
  return normalizedAccount === 'landlord' || normalizedAccount === 'agent';
}

/**
 * Role guard: Only Tenant/Renter accounts (and never Legal Practitioner) may access tenant application views.
 */
export function canRoleViewTenantApplications(
  accountType: string | null | undefined,
  backendRole?: string | null
): boolean {
  if (isUnsupportedLegalRole(accountType) || isUnsupportedLegalRole(backendRole)) {
    return false;
  }
  const normalizedAccount = (toCleanString(accountType) || '').toLowerCase();
  return normalizedAccount === 'tenant' || normalizedAccount === 'renter';
}

