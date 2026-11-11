/**
 * TypeScript contracts for the Legal Practitioner Professional Profile API:
 * - GET /legal/profile
 * - PUT /legal/profile
 *
 * Grounded in:
 * 1. TapRent.postman_collection.json (Section: LEGAL PRACTITIONER)
 * 2. TapRent - Legal Document API.postman_collection.json (Section: 4. Legal Practitioner Review Suite)
 */

export interface LegalPractitionerProfileData {
  id: string;
  user_id: string;
  full_name?: string | null;
  law_firm?: string | null;
  bar_number: string;
  jurisdiction_state: string;
  office_address: string;
  phone_number?: string | null;
  signature_url?: string | null;
  stamp_seal_url?: string | null;
  is_verified?: boolean | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * Documented payload for PUT /legal/profile.
 * Preserves exact wire field names from both Postman collections.
 */
export interface UpdateLegalPractitionerProfilePayload {
  full_name?: string;
  law_firm?: string;
  bar_number: string;
  jurisdiction_state: string;
  office_address: string;
  phone_number?: string;
  signature_url?: string;
  stamp_seal_url?: string;
}

export interface LegalProfileFormValues {
  full_name: string;
  law_firm: string;
  bar_number: string;
  jurisdiction_state: string;
  office_address: string;
  phone_number: string;
  signature_url: string;
  stamp_seal_url: string;
}

export type LegalProfileFieldKey = keyof LegalProfileFormValues;

export type LegalProfileFieldErrors = Partial<Record<LegalProfileFieldKey, string>>;

/**
 * Distinguishes the 4 distinct profile lifecycle concepts:
 * 1. Profile data saved (`isProfileSaved`)
 * 2. Required profile information completed (`isRequiredInfoComplete`)
 * 3. Professional credentials verified by backend (`isCredentialsVerified`)
 * 4. Practitioner stamping assets configured (`hasStampingAssetsConfigured`)
 */
export interface LegalProfileStatusSummary {
  isProfileSaved: boolean;
  isRequiredInfoComplete: boolean;
  isCredentialsVerified: boolean;
  hasStampingAssetsConfigured: boolean;
  statusLabel: string;
  statusDescription: string;
  statusTone: 'neutral' | 'saved' | 'verified';
}
