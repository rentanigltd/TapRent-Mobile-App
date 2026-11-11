import {
  LegalPractitionerProfileData,
  LegalProfileFieldErrors,
  LegalProfileFormValues,
  LegalProfileStatusSummary,
  UpdateLegalPractitionerProfilePayload,
} from '@/types/legalProfile';
import { isLegalPractitionerRole } from '@/utils/roles';

export const NIGERIA_JURISDICTION_STATES: readonly string[] = [
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'FCT - Abuja',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
];

export function createEmptyLegalProfileFormValues(defaults?: {
  full_name?: string | null;
  phone_number?: string | null;
}): LegalProfileFormValues {
  return {
    full_name: typeof defaults?.full_name === 'string' ? defaults.full_name.trim() : '',
    law_firm: '',
    bar_number: '',
    jurisdiction_state: '',
    office_address: '',
    phone_number:
      typeof defaults?.phone_number === 'string' ? defaults.phone_number.trim() : '',
    signature_url: '',
    stamp_seal_url: '',
  };
}

/**
 * Maps an existing backend `LegalPractitionerProfileData` object into form values.
 * Never invents default jurisdictions, bar numbers, or asset URLs.
 */
export function mapLegalProfileToFormValues(
  profile?: LegalPractitionerProfileData | null,
  fallbackAccountDefaults?: {
    full_name?: string | null;
    phone_number?: string | null;
  }
): LegalProfileFormValues {
  if (!profile) {
    return createEmptyLegalProfileFormValues(fallbackAccountDefaults);
  }

  return {
    full_name:
      typeof profile.full_name === 'string' && profile.full_name.trim().length > 0
        ? profile.full_name.trim()
        : typeof fallbackAccountDefaults?.full_name === 'string'
        ? fallbackAccountDefaults.full_name.trim()
        : '',
    law_firm: typeof profile.law_firm === 'string' ? profile.law_firm.trim() : '',
    bar_number: typeof profile.bar_number === 'string' ? profile.bar_number.trim() : '',
    jurisdiction_state:
      typeof profile.jurisdiction_state === 'string'
        ? profile.jurisdiction_state.trim()
        : '',
    office_address:
      typeof profile.office_address === 'string' ? profile.office_address.trim() : '',
    phone_number:
      typeof profile.phone_number === 'string' && profile.phone_number.trim().length > 0
        ? profile.phone_number.trim()
        : typeof fallbackAccountDefaults?.phone_number === 'string'
        ? fallbackAccountDefaults.phone_number.trim()
        : '',
    signature_url:
      typeof profile.signature_url === 'string' ? profile.signature_url.trim() : '',
    stamp_seal_url:
      typeof profile.stamp_seal_url === 'string' ? profile.stamp_seal_url.trim() : '',
  };
}

/**
 * Validates whether a string is a valid remote `https://` or `http://` URL.
 * Rejects local device paths (`file://`, `content://`, `ph://`, `assets-library://`),
 * `javascript:`/`data:` URIs, and malformed URLs.
 */
export function isValidRemoteAssetUrl(rawUrl?: string | null): boolean {
  if (typeof rawUrl !== 'string') {
    return false;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('file:') ||
    lower.startsWith('content:') ||
    lower.startsWith('ph:') ||
    lower.startsWith('assets-library:') ||
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('blob:')
  ) {
    return false;
  }

  if (/\s/.test(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Checks whether an input string looks like a local device file URI so we can show
 * a specific, helpful error message explaining that `PUT /legal/profile` expects a hosted URL.
 */
export function isLocalDeviceUri(rawUrl?: string | null): boolean {
  if (typeof rawUrl !== 'string') {
    return false;
  }
  const lower = rawUrl.trim().toLowerCase();
  return (
    lower.startsWith('file:') ||
    lower.startsWith('content:') ||
    lower.startsWith('ph:') ||
    lower.startsWith('assets-library:') ||
    lower.startsWith('/')
  );
}

/**
 * Validates Legal Practitioner profile form values according to the documented contract.
 * - Required fields: `bar_number`, `jurisdiction_state`, `office_address`.
 * - Preserves meaningful formatting in `bar_number` (e.g. `SCN/048192`) without imposing rigid undocumented regexes.
 * - Does not force independent practitioners to provide `law_firm`.
 * - Validates `signature_url` and `stamp_seal_url` when non-empty to ensure they are remote HTTP/HTTPS URLs.
 */
export function validateLegalProfileForm(values: LegalProfileFormValues): {
  isValid: boolean;
  errors: LegalProfileFieldErrors;
} {
  const errors: LegalProfileFieldErrors = {};

  const barNumber = (values.bar_number ?? '').trim();
  if (!barNumber) {
    errors.bar_number = 'NBA enrollment / Supreme Court bar number is required.';
  } else if (/[\r\n\t]/.test(barNumber)) {
    errors.bar_number = 'Bar number cannot contain line breaks or tabs.';
  }

  const jurisdictionState = (values.jurisdiction_state ?? '').trim();
  if (!jurisdictionState) {
    errors.jurisdiction_state = 'Primary practice jurisdiction state is required.';
  }

  const officeAddress = (values.office_address ?? '').trim();
  if (!officeAddress) {
    errors.office_address = 'Chambers or practice office address is required.';
  }

  const signatureUrl = (values.signature_url ?? '').trim();
  if (signatureUrl) {
    if (isLocalDeviceUri(signatureUrl)) {
      errors.signature_url =
        'Local device file paths are not supported. Please provide a hosted HTTPS image URL (e.g. Cloudinary).';
    } else if (!isValidRemoteAssetUrl(signatureUrl)) {
      errors.signature_url =
        'Please enter a valid hosted HTTP/HTTPS URL for your signature image.';
    }
  }

  const stampSealUrl = (values.stamp_seal_url ?? '').trim();
  if (stampSealUrl) {
    if (isLocalDeviceUri(stampSealUrl)) {
      errors.stamp_seal_url =
        'Local device file paths are not supported. Please provide a hosted HTTPS image URL (e.g. Cloudinary).';
    } else if (!isValidRemoteAssetUrl(stampSealUrl)) {
      errors.stamp_seal_url =
        'Please enter a valid hosted HTTP/HTTPS URL for your NBA stamp/seal image.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Builds the `PUT /legal/profile` request payload.
 * - Preserves exact documented wire keys (`full_name`, `law_firm`, `bar_number`, `jurisdiction_state`,
 *   `office_address`, `phone_number`, `signature_url`, `stamp_seal_url`).
 * - Preserves existing profile values for optional fields unless edited or explicitly cleared by the user.
 * - Never sends `undefined` properties or undocumented keys.
 */
export function buildUpdateLegalProfilePayload(
  values: LegalProfileFormValues,
  existingProfile?: LegalPractitionerProfileData | null
): UpdateLegalPractitionerProfilePayload {
  const barNumber = (values.bar_number ?? '').trim();
  const jurisdictionState = (values.jurisdiction_state ?? '').trim();
  const officeAddress = (values.office_address ?? '').trim();

  const payload: UpdateLegalPractitionerProfilePayload = {
    bar_number: barNumber,
    jurisdiction_state: jurisdictionState,
    office_address: officeAddress,
  };

  const fullName = (values.full_name ?? '').trim();
  if (fullName || (existingProfile && typeof existingProfile.full_name === 'string')) {
    payload.full_name = fullName;
  }

  const lawFirm = (values.law_firm ?? '').trim();
  if (lawFirm || (existingProfile && typeof existingProfile.law_firm === 'string')) {
    payload.law_firm = lawFirm;
  }

  const phoneNumber = (values.phone_number ?? '').trim();
  if (phoneNumber || (existingProfile && typeof existingProfile.phone_number === 'string')) {
    payload.phone_number = phoneNumber;
  }

  const signatureUrl = (values.signature_url ?? '').trim();
  if (signatureUrl || (existingProfile && typeof existingProfile.signature_url === 'string')) {
    payload.signature_url = signatureUrl;
  }

  const stampSealUrl = (values.stamp_seal_url ?? '').trim();
  if (stampSealUrl || (existingProfile && typeof existingProfile.stamp_seal_url === 'string')) {
    payload.stamp_seal_url = stampSealUrl;
  }

  return payload;
}

/**
 * Inspects an RTK Query error from `GET /legal/profile` to determine if it matches the
 * documented first-time onboarding 404 response (`"Legal practitioner profile not found"`).
 * Does NOT treat arbitrary 404 errors (such as wrong URL / route not found) as onboarding.
 */
export function isDocumentedUncreatedLegalProfileError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const errObj = error as {
    status?: number | string;
    data?: {
      success?: boolean;
      error?: string;
      message?: string;
    } | string;
  };

  if (errObj.status !== 404) {
    return false;
  }

  const rawMsg =
    typeof errObj.data === 'object' && errObj.data !== null
      ? errObj.data.error || errObj.data.message || ''
      : typeof errObj.data === 'string'
      ? errObj.data
      : '';

  const normalizedMsg = rawMsg.trim().toLowerCase();
  return (
    normalizedMsg.includes('legal practitioner profile not found') ||
    normalizedMsg.includes('legal profile not found') ||
    normalizedMsg === 'profile not found'
  );
}

/**
 * Checks if a backend error is the documented 403 account verification error:
 * `"Account verification required: please verify your email address or phone number to access this feature"`
 */
export function isAccountVerificationRequiredError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const errObj = error as {
    status?: number | string;
    data?: {
      error?: string;
      message?: string;
    } | string;
  };

  if (errObj.status !== 403) {
    return false;
  }

  const rawMsg =
    typeof errObj.data === 'object' && errObj.data !== null
      ? errObj.data.error || errObj.data.message || ''
      : typeof errObj.data === 'string'
      ? errObj.data
      : '';

  return rawMsg.toLowerCase().includes('account verification required');
}

/**
 * Extracts a clean, user-friendly error message from a `GET /legal/profile` or `PUT /legal/profile` error.
 */
export function extractLegalProfileErrorMessage(
  error: unknown,
  fallbackMessage = 'Unable to process legal practitioner profile request.'
): string {
  if (!error) {
    return fallbackMessage;
  }

  if (typeof error === 'object') {
    const errObj = error as {
      status?: number | string;
      error?: string;
      message?: string;
      data?: {
        error?: string;
        message?: string;
      } | string;
    };

    if (typeof errObj.data === 'object' && errObj.data !== null) {
      if (typeof errObj.data.error === 'string' && errObj.data.error.trim()) {
        return errObj.data.error.trim();
      }
      if (typeof errObj.data.message === 'string' && errObj.data.message.trim()) {
        return errObj.data.message.trim();
      }
    }

    if (typeof errObj.data === 'string' && errObj.data.trim()) {
      return errObj.data.trim();
    }

    if (errObj.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }

    if (errObj.status === 403) {
      return 'You do not have permission to access the Legal Practitioner profile.';
    }

    if (typeof errObj.error === 'string' && errObj.error.trim()) {
      return errObj.error.trim();
    }

    if (typeof errObj.message === 'string' && errObj.message.trim()) {
      return errObj.message.trim();
    }
  }

  return fallbackMessage;
}

/**
 * Evaluates a `LegalPractitionerProfileData` record and returns a truthful status summary
 * distinguishing:
 * 1. Profile data saved (`isProfileSaved`)
 * 2. Required profile information completed (`isRequiredInfoComplete`)
 * 3. Professional credentials verified (`isCredentialsVerified` — ONLY when `profile.is_verified === true`)
 * 4. Stamping assets configured (`hasStampingAssetsConfigured`)
 */
export function deriveLegalProfileStatusSummary(
  profile?: LegalPractitionerProfileData | null
): LegalProfileStatusSummary {
  if (!profile || !profile.id) {
    return {
      isProfileSaved: false,
      isRequiredInfoComplete: false,
      isCredentialsVerified: false,
      hasStampingAssetsConfigured: false,
      statusLabel: 'Onboarding Required',
      statusDescription:
        'Complete your professional details so your credentials can be saved to your Legal Practitioner account.',
      statusTone: 'neutral',
    };
  }

  const hasBarNumber =
    typeof profile.bar_number === 'string' && profile.bar_number.trim().length > 0;
  const hasJurisdiction =
    typeof profile.jurisdiction_state === 'string' &&
    profile.jurisdiction_state.trim().length > 0;
  const hasOfficeAddress =
    typeof profile.office_address === 'string' &&
    profile.office_address.trim().length > 0;

  const isRequiredInfoComplete = hasBarNumber && hasJurisdiction && hasOfficeAddress;
  const isCredentialsVerified = profile.is_verified === true;
  const hasStampingAssetsConfigured =
    isValidRemoteAssetUrl(profile.signature_url) &&
    isValidRemoteAssetUrl(profile.stamp_seal_url);

  if (isCredentialsVerified) {
    return {
      isProfileSaved: true,
      isRequiredInfoComplete,
      isCredentialsVerified: true,
      hasStampingAssetsConfigured,
      statusLabel: 'Credentials Verified',
      statusDescription:
        'Your legal practitioner profile is saved and marked verified by the platform.',
      statusTone: 'verified',
    };
  }

  return {
    isProfileSaved: true,
    isRequiredInfoComplete,
    isCredentialsVerified: false,
    hasStampingAssetsConfigured,
    statusLabel: 'Professional Profile Saved',
    statusDescription:
      'Your professional profile is saved. Credential verification status is managed by the backend.',
    statusTone: 'saved',
  };
}

/**
 * Role eligibility helper for the Legal Practitioner profile workflow.
 */
export function isEligibleForLegalProfileRole(rawRole?: string | null): boolean {
  return isLegalPractitionerRole(rawRole);
}
