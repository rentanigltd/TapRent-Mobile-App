import { EmergencyContact, GuarantorInfo, TenantProfileData, UpdateTenantProfilePayload } from '@/types/tenant';
import { isTenantRole } from '@/utils/roles';

export const GUARANTOR_ALLOWED_FIELDS = [
  'name',
  'relationship',
  'phone_number',
  'email',
  'address',
  'employer',
] as const;

export type GuarantorFormErrors = Partial<Record<keyof GuarantorInfo, string>>;

export interface GuarantorValidationResult {
  isValid: boolean;
  errors: GuarantorFormErrors;
  sanitized: GuarantorInfo;
}

/**
 * Only Tenant accounts manage Tenant profile `guarantor_info`.
 */
export const isEligibleForGuarantorProfileRole = (accountType?: string | null): boolean =>
  isTenantRole(accountType);

/**
 * Returns true if any documented guarantor field contains a non-empty value.
 */
export const hasGuarantorInfo = (guarantor?: Partial<GuarantorInfo> | null): boolean => {
  if (!guarantor || typeof guarantor !== 'object') return false;
  return GUARANTOR_ALLOWED_FIELDS.some((field) => {
    const val = guarantor[field];
    return typeof val === 'string' && val.trim().length > 0;
  });
};

/**
 * Creates editable form state from backend `guarantor_info` without inventing defaults.
 */
export const createGuarantorFormState = (
  guarantor?: Partial<GuarantorInfo> | null
): GuarantorInfo => ({
  name: typeof guarantor?.name === 'string' ? guarantor.name : '',
  relationship: typeof guarantor?.relationship === 'string' ? guarantor.relationship : '',
  phone_number:
    typeof guarantor?.phone_number === 'string'
      ? guarantor.phone_number
      : typeof guarantor?.phone === 'string'
      ? guarantor.phone
      : '',
  email: typeof guarantor?.email === 'string' ? guarantor.email : '',
  address: typeof guarantor?.address === 'string' ? guarantor.address : '',
  employer: typeof guarantor?.employer === 'string' ? guarantor.employer : '',
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_CHARS = /^[+\d\s().-]+$/;

/**
 * Validates and sanitizes the 6 documented `guarantor_info` fields.
 */
export const validateGuarantorForm = (form: Partial<GuarantorInfo>): GuarantorValidationResult => {
  const sanitized: GuarantorInfo = {
    name: (form.name || '').trim(),
    relationship: (form.relationship || '').trim(),
    phone_number: (form.phone_number || '').trim(),
    email: (form.email || '').trim(),
    address: (form.address || '').trim(),
    employer: (form.employer || '').trim(),
  };

  const errors: GuarantorFormErrors = {};

  if (!sanitized.name) {
    errors.name = 'Enter the guarantor’s full name.';
  }

  if (!sanitized.phone_number) {
    errors.phone_number = 'Enter the guarantor’s phone number.';
  } else {
    const digitCount = sanitized.phone_number.replace(/\D/g, '').length;
    if (!PHONE_ALLOWED_CHARS.test(sanitized.phone_number) || digitCount < 7) {
      errors.phone_number = 'Enter a valid phone number.';
    }
  }

  if (sanitized.email && !EMAIL_PATTERN.test(sanitized.email)) {
    errors.email = 'Enter a valid email address.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
};

const preserveEmergencyContact = (
  contact?: Partial<EmergencyContact> | null
): EmergencyContact | undefined => {
  if (!contact || typeof contact !== 'object') return undefined;
  const name = (contact.name || '').trim();
  const relationship = (contact.relationship || '').trim();
  const phone_number = (contact.phone_number || contact.phone || '').trim();
  const email = (contact.email || '').trim();
  if (!name && !relationship && !phone_number && !email) return undefined;
  return { name, relationship, phone_number, email };
};

/**
 * Builds a `PUT /tenant/profile` payload that preserves existing Tenant profile
 * fields (`employment_status`, `monthly_income_range`, `credit_score`,
 * `emergency_contact`) while updating `guarantor_info` with only the 6 documented fields.
 */
export const buildTenantProfileUpdateWithGuarantor = ({
  existingProfile,
  guarantor,
}: {
  existingProfile: TenantProfileData;
  guarantor: GuarantorInfo;
}): UpdateTenantProfilePayload => {
  const payload: UpdateTenantProfilePayload = {
    guarantor_info: {
      name: guarantor.name.trim(),
      relationship: guarantor.relationship.trim(),
      phone_number: guarantor.phone_number.trim(),
      email: guarantor.email.trim(),
      address: guarantor.address.trim(),
      employer: guarantor.employer.trim(),
    },
  };

  if (existingProfile.employment_status !== undefined) {
    payload.employment_status = existingProfile.employment_status;
  }
  if (existingProfile.monthly_income_range !== undefined) {
    payload.monthly_income_range = existingProfile.monthly_income_range;
  }
  if (
    existingProfile.credit_score !== undefined &&
    existingProfile.credit_score !== null &&
    existingProfile.credit_score !== ''
  ) {
    payload.credit_score = existingProfile.credit_score;
  }

  const preservedEmergency = preserveEmergencyContact(existingProfile.emergency_contact);
  if (preservedEmergency) {
    payload.emergency_contact = preservedEmergency;
  }

  return payload;
};

