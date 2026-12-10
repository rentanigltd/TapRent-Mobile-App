import { ApiResponse } from '@/types/authApi';

/**
 * Document types supported by the TapRent Document Vault contract.
 */
export type DocumentVaultType =
  | 'rent_receipt'
  | 'property_inventory'
  | 'residential_tenancy_agreement'
  | 'tenancy_agreement'
  | 'notice_to_quit'
  | 'notice_of_owners_intention'
  | 'final_notice_to_vacate'
  | 'guarantor_form';

/**
 * Document lifecycle statuses documented in Postman.
 */
export type DocumentVaultStatus =
  | 'issued'
  | 'pending_payment'
  | 'pending_legal_review'
  | 'changes_requested'
  | 'approved'
  | 'disapproved'
  | 'draft';

export type LegalDocPaymentMethod = 'wallet' | 'paystack';

export interface LegalDocPricingQuote {
  document_type: string;
  state: string;
  legal_fee: number;
  platform_convenience_fee: number;
  total_amount: number;
  currency: string;
}

export interface LegalDocPayAsYouGoFields {
  disclaimer_acknowledged: boolean;
  payment_method?: LegalDocPaymentMethod;
  state?: string;
  callback_url?: string;
}

/**
 * Accepted `payment_method` values for `POST /documents/rent-receipt`.
 */
export type RentReceiptPaymentMethod =
  | 'bank_transfer'
  | 'card'
  | 'cash'
  | 'check'
  | 'other';

/**
 * Documented `amount_applied_to` values for `POST /documents/rent-receipt`.
 */
export type RentReceiptAmountAppliedTo = 'annual_rent' | 'other';

/**
 * Documented `inspection_type` values for `POST /documents/property-inventory`.
 */
export type PropertyInventoryInspectionType = 'move_in' | 'move_out' | 'routine';

/**
 * Structured `content` metadata returned on `rent_receipt` documents.
 * All properties are marked optional because tenancy-linked and manual receipts
 * may omit optional contact/company fields when not applicable.
 */
export interface RentReceiptDocumentContent {
  receipt_number?: string;
  renta_receipt_id?: string;
  date_issued?: string;
  generated_date?: string;
  currency?: string;
  amount_paid?: number;
  amount_in_words?: string;
  outstanding_balance?: number;
  payment_date?: string;
  due_date?: string;
  period_start?: string;
  period_end?: string;
  payment_method?: RentReceiptPaymentMethod | (string & {});
  payment_method_other?: string;
  payment_reference?: string;
  amount_applied_to?: RentReceiptAmountAppliedTo | (string & {});
  amount_applied_to_other?: string;
  tenant_name?: string;
  tenant_email?: string;
  tenant_phone?: string;
  rental_property_address?: string;
  unit_number?: string;
  landlord_name?: string;
  company_name?: string;
  landlord_address?: string;
  landlord_phone?: string;
  landlord_email?: string;
}

/**
 * Structured `content` metadata returned on `property_inventory` documents.
 */
export interface PropertyInventoryDocumentContent {
  document_number?: string;
  template_id?: string;
  inspection_date?: string;
  inspection_type?: PropertyInventoryInspectionType | (string & {});
  property_address?: string;
  unit_number?: string;
  tenant_name?: string;
  landlord_name?: string;
  is_blank_template?: boolean;
  generated_date?: string;
}

/**
 * Union of documented `content` objects across Document Vault record types.
 */
export type DocumentVaultContent =
  | RentReceiptDocumentContent
  | PropertyInventoryDocumentContent
  | GuarantorFormDocumentContent
  | TenancyAgreementDocumentContent
  | NoticeToQuitDocumentContent
  | NoticeOfOwnersIntentionDocumentContent
  | FinalNoticeToVacateDocumentContent
  | Record<string, unknown>;

/**
 * Canonical Document Vault record returned by `GET /documents`, `GET /documents/:id`,
 * `POST /documents/rent-receipt`, and `POST /documents/property-inventory`.
 */
export interface VaultDocument<TContent = DocumentVaultContent> {
  id: string;
  document_type: DocumentVaultType | (string & {});
  document_number: string;
  title: string;
  property_id?: string;
  tenancy_id?: string;
  issuer_id: string;
  recipient_id: string;
  content?: TContent;
  status: DocumentVaultStatus | (string & {});
  verification_hash?: string;
  download_url?: string;
  view_html_url?: string;
  created_at: string;
  updated_at?: string;
  // Pay-as-you-go split fee & checkout fields
  state?: string;
  legal_fee?: number;
  platform_convenience_fee?: number;
  total_amount?: number;
  currency?: string;
  payment_method?: string;
  payment_status?: string;
  payment_reference?: string;
  authorization_url?: string;
  disclaimer_acknowledged?: boolean;
  disclaimer_acknowledged_at?: string;
}

/**
 * Pagination metadata returned by `GET /documents`.
 */
export interface DocumentVaultPagination {
  current_page: number;
  has_next: boolean;
  has_prev: boolean;
  per_page: number;
  total_pages: number;
  total_records: number;
}

/**
 * Query parameters supported by `GET /documents`.
 */
export interface ListDocumentsParams {
  document_type?: DocumentVaultType | (string & {});
  tenancy_id?: string;
  page?: number;
  limit?: number;
}

/**
 * Normalized data payload inside `GET /documents` response.
 */
export interface DocumentListData {
  documents: VaultDocument[];
  pagination: DocumentVaultPagination;
}

/**
 * Full API envelope returned by `GET /documents`.
 */
export type ListDocumentsResponse = ApiResponse<DocumentListData>;

/**
 * Full API envelope returned by `GET /documents/:id`.
 */
export type DocumentDetailResponse<TContent = DocumentVaultContent> = ApiResponse<
  VaultDocument<TContent>
>;

/**
 * Common optional fields shared by both Tenancy-Linked (Mode 1) and
 * Offline/Manual (Mode 2) rent receipt generation requests.
 */
export interface RentReceiptCommonOptionalFields {
  tenant_email?: string;
  tenant_phone?: string;
  unit_number?: string;
  company_name?: string;
  landlord_address?: string;
  landlord_phone?: string;
  landlord_email?: string;
  due_date?: string;
  payment_method_other?: string;
  payment_reference?: string;
  amount_applied_to?: RentReceiptAmountAppliedTo | (string & {});
  amount_applied_to_other?: string;
  outstanding_balance?: number;
  send_email?: boolean;
}

/**
 * Mode 1 — Tenancy-linked rent receipt request (`POST /documents/rent-receipt`).
 * When `tenancy_id` is supplied, the backend resolves tenant, property, landlord,
 * and rent period details from the tenancy record unless explicitly overridden.
 */
export interface TenancyLinkedRentReceiptRequest extends RentReceiptCommonOptionalFields {
  tenancy_id: string;
  payment_method: RentReceiptPaymentMethod;
  property_id?: string;
  recipient_tenant_id?: string;
  tenant_name?: string;
  rental_property_address?: string;
  landlord_name?: string;
  period_start?: string;
  period_end?: string;
  amount_paid?: number;
  payment_date?: string;
}

/**
 * Mode 2 — Offline/manual rent receipt request (`POST /documents/rent-receipt`).
 * When `tenancy_id` is omitted, property, recipient, landlord, rent period,
 * payment date, payment method, and amount paid must be supplied explicitly.
 */
export interface ManualRentReceiptRequest extends RentReceiptCommonOptionalFields {
  tenancy_id?: undefined;
  property_id: string;
  recipient_tenant_id: string;
  tenant_name: string;
  rental_property_address: string;
  landlord_name: string;
  period_start: string;
  period_end: string;
  payment_date: string;
  payment_method: RentReceiptPaymentMethod;
  amount_paid: number;
}

/**
 * Discriminated union of the two documented `POST /documents/rent-receipt` modes.
 */
export type GenerateRentReceiptRequest =
  | TenancyLinkedRentReceiptRequest
  | ManualRentReceiptRequest;

/**
 * Full API envelope returned by `POST /documents/rent-receipt`.
 */
export type RentReceiptGenerationResponse = ApiResponse<
  VaultDocument<RentReceiptDocumentContent>
>;

/**
 * Optional metadata fields supported by `POST /documents/property-inventory`.
 */
export interface PropertyInventoryOptionalMetadata {
  tenancy_id?: string;
  property_id?: string;
  tenant_id?: string;
  property_address?: string;
  unit_number?: string;
  tenant_name?: string;
  landlord_name?: string;
  inspection_date?: string;
  inspection_type?: PropertyInventoryInspectionType;
}

/**
 * Blank property inventory checklist request (`is_blank: true`).
 */
export interface BlankPropertyInventoryRequest extends PropertyInventoryOptionalMetadata {
  is_blank: true;
}

/**
 * Tenancy-linked or prefilled property inventory checklist request (`is_blank: false`).
 */
export interface PrefilledPropertyInventoryRequest extends PropertyInventoryOptionalMetadata {
  is_blank: false;
}

/**
 * Request payload for `POST /documents/property-inventory`.
 */
export type GeneratePropertyInventoryRequest =
  | BlankPropertyInventoryRequest
  | PrefilledPropertyInventoryRequest;

/**
 * Full API envelope returned by `POST /documents/property-inventory`.
 */
export type PropertyInventoryGenerationResponse = ApiResponse<
  VaultDocument<PropertyInventoryDocumentContent>
>;

/**
 * Structured `content` metadata returned on `guarantor_form` documents.
 */
export interface GuarantorFormDocumentContent {
  form_title?: string;
  form_subtitle?: string;
  form_number?: string;
  application_id?: string;
  fee_amount?: number;
  currency?: string;
  is_blank_template?: boolean;
  tenancy_id?: string;
  property_id?: string;
  property_address?: string;
  unit_number?: string;
  tenant_name?: string;
  tenant_phone?: string;
  tenant_email?: string;
  tenant_id?: string;
  landlord_name?: string;
  landlord_phone?: string;
  landlord_email?: string;
  generated_date?: string;
  verification_hash?: string;
}

/**
 * Request payload for `POST /documents/guarantor-form`.
 * All fields are optional; `{}` or `{ is_blank: true }` is valid.
 */
export interface GenerateGuarantorFormRequest {
  tenancy_id?: string;
  application_id?: string;
  property_address?: string;
  unit_number?: string;
  tenant_name?: string;
  tenant_phone?: string;
  tenant_email?: string;
  landlord_name?: string;
  is_blank?: boolean;
}

/**
 * Full API envelope returned by `POST /documents/guarantor-form`.
 */
export type GuarantorFormGenerationResponse = ApiResponse<
  VaultDocument<GuarantorFormDocumentContent>
>;

/**
 * Standardized API error shape returned by Document Vault endpoints on 4xx/5xx responses.
 */
export interface DocumentVaultErrorPayload {
  success: false;
  error?: string;
  message?: string;
  status?: number;
}

/**
 * Binary PDF result returned by authenticated PDF retrieval helpers (`GET /documents/:id/pdf`
 * and `GET /documents/property-inventory/blank-pdf`).
 * Binary bytes are returned directly to the caller and never stored in Redux state.
 */
export interface DocumentPdfBinaryResult {
  bytes: Uint8Array;
  byteLength: number;
  contentType: string;
  fileName: string;
  status: number;
}

/**
 * Lightweight metadata summary for PDF retrieval when invoked via RTK Query
 * without storing binary PDF bytes in the Redux store.
 */
export interface DocumentPdfMetadataResult {
  byteLength: number;
  contentType: string;
  fileName: string;
  status: number;
}

/**
 * Accepted `pet_policy` values for `POST /documents/tenancy-agreement`.
 */
export type TenancyAgreementPetPolicy =
  | 'no_pets'
  | 'with_written_consent'
  | 'allowed'
  | (string & {});

/**
 * Witness information structure for dual signatures on Tenancy Agreement.
 */
export interface LegalDocWitness {
  name: string;
  address: string;
  occupation: string;
}

/**
 * Request payload for `POST /documents/tenancy-agreement`.
 * Supports Mode A (linked to `tenancy_id`) with required top-level `property_address`
 * and `tenant_name` to prevent 400 error, as well as Mode B (custom offline entry).
 */
export interface GenerateTenancyAgreementRequest extends LegalDocPayAsYouGoFields {
  tenancy_id?: string;
  property_address: string;
  estate_name?: string;
  property_type?: string;
  floor_level?: string;
  bedrooms_count?: number;
  other_details?: string;
  tenant_name: string;
  tenant_phone?: string;
  tenant_email?: string;
  tenant_address?: string;
  recipient_tenant_id?: string;
  landlord_name?: string;
  company_name?: string;
  landlord_phone?: string;
  landlord_email?: string;
  landlord_address?: string;
  has_agent?: boolean;
  agent_name?: string;
  agency_name?: string;
  agent_address?: string;
  agent_phone?: string;
  agent_email?: string;
  lasrera_number?: string;
  commencement_date: string;
  expiration_date: string;
  duration_display?: string;
  governing_state?: string;
  agreed_rent: number;
  caution_deposit?: number;
  service_charge?: number;
  agency_fee?: number;
  legal_fee?: number;
  other_charges?: number;
  caution_refund_days?: number;
  bank_name?: string;
  account_name?: string;
  account_number?: string;
  approved_occupants?: string;
  pet_policy?: TenancyAgreementPetPolicy;
  landlord_signature_url?: string;
  tenant_signature_url?: string;
  landlord_witness?: LegalDocWitness;
  tenant_witness?: LegalDocWitness;
}

/**
 * Structured content returned inside `content` of a vaulted `residential_tenancy_agreement`.
 */
export interface TenancyAgreementDocumentContent {
  agreement_number?: string;
  agreement_title?: string;
  agreement_date?: string;
  governing_state?: string;
  landlord_name?: string;
  company_name?: string;
  landlord_address?: string;
  landlord_phone?: string;
  landlord_email?: string;
  landlord_signature_url?: string;
  landlord_signed_date?: string;
  landlord_witness?: LegalDocWitness;
  has_agent?: boolean;
  agent_name?: string;
  agency_name?: string;
  tenant_name?: string;
  tenant_address?: string;
  tenant_phone?: string;
  tenant_email?: string;
  tenant_id?: string;
  tenant_signature_url?: string;
  tenant_signed_date?: string;
  tenant_witness?: LegalDocWitness;
  property_address?: string;
  commencement_date?: string;
  expiration_date?: string;
  duration_display?: string;
  agreed_rent?: number;
  rent_in_words?: string;
  payment_frequency?: string;
  bank_name?: string;
  account_name?: string;
  account_number?: string;
  rent_amount?: number;
  caution_deposit?: number;
  service_charge?: number;
  agency_fee?: number;
  legal_fee?: number;
  other_charges?: number;
  total_initial_amount?: number;
  caution_refund_days?: number;
  approved_occupants?: string;
  pet_policy?: string;
  is_legally_stamped?: boolean;
  agreement_id?: string;
  verification_hash?: string;
  generated_date?: string;
}

/**
 * Full API envelope returned by `POST /documents/tenancy-agreement`.
 */
export type TenancyAgreementGenerationResponse = ApiResponse<
  VaultDocument<TenancyAgreementDocumentContent>
>;

// ---------------------------------------------------------------------------
// Notice to Quit (Portal ID: '3')
// POST /documents/notice-to-quit
// ---------------------------------------------------------------------------

export type NoticeToQuitServiceMethod =
  | 'personal'
  | 'registered_mail'
  | 'substituted'
  | (string & {});

export interface GenerateNoticeToQuitRequest extends LegalDocPayAsYouGoFields {
  // Mode A (Tenancy-linked)
  tenancy_id?: string;
  // Mode B (Manual / Offline entry)
  recipient_tenant_id?: string;
  tenant_name?: string;
  tenant_phone?: string;
  tenant_email?: string;
  property_address?: string;
  landlord_name?: string;
  landlord_phone?: string;
  landlord_email?: string;
  tenancy_type?: 'annual' | 'monthly' | 'weekly' | (string & {});
  // Notice particulars
  rent_arrears?: number;
  arrears_period?: string;
  service_method?: NoticeToQuitServiceMethod;
  landlord_signature_url?: string;
}

/**
 * Structured content returned inside `content` of a vaulted `notice_to_quit` document.
 * Most fields are populated dynamically by the backend from the tenancy record and
 * applicable Nigerian landlord/tenant law — including `notice_period`.
 */
export interface NoticeToQuitDocumentContent {
  notice_number?: string;
  notice_title?: string;
  date_issued?: string;
  statutory_ref?: string;
  tenancy_type?: string;
  /** Statutory notice period as determined by backend & applicable law (e.g. "6 Months Notice in Advance"). */
  notice_period?: string;
  notice_months?: number;
  expiry_date?: string;
  tenant_name?: string;
  tenant_id?: string;
  tenant_phone?: string;
  tenant_email?: string;
  property_address?: string;
  rent_arrears?: number;
  arrears_period?: string;
  service_method?: string;
  landlord_name?: string;
  landlord_phone?: string;
  landlord_email?: string;
  landlord_signature_url?: string;
  landlord_signed_date?: string;
  is_legally_stamped?: boolean;
  notice_id?: string;
  verification_hash?: string;
  generated_date?: string;
}

/** Full API envelope returned by `POST /documents/notice-to-quit`. */
export type NoticeToQuitGenerationResponse = ApiResponse<
  VaultDocument<NoticeToQuitDocumentContent>
>;

// ---------------------------------------------------------------------------
// Notice of Owner's Intention to Recover Possession (Portal ID: '4')
// POST /documents/notice-of-owners-intention
// ---------------------------------------------------------------------------

export type NoticeOfOwnersIntentionReason =
  | 'expiration_of_tenancy'
  | 'non_payment_of_rent'
  | 'personal_use'
  | 'family_use'
  | 'renovation'
  | 'intend_to_sell'
  | 'breach_of_agreement'
  | 'other';

export interface GenerateNoticeOfOwnersIntentionRequest extends LegalDocPayAsYouGoFields {
  // Mode A (Tenancy-linked)
  tenancy_id?: string;
  // Mode B (Manual / Offline entry)
  recipient_tenant_id?: string;
  tenant_name?: string;
  tenant_phone?: string;
  tenant_email?: string;
  property_address?: string;
  landlord_name?: string;
  landlord_phone?: string;
  landlord_email?: string;
  // Notice particulars
  tenancy_type?: 'annual' | 'monthly' | 'weekly' | (string & {});
  vacate_date?: string;
  reasons?: NoticeOfOwnersIntentionReason[];
  rent_outstanding?: number;
  other_charges?: number;
  other_charges_description?: string;
  landlord_signature_url?: string;
}

/**
 * Structured content returned inside `content` of a vaulted `notice_of_owners_intention` document.
 * `notice_days` and `notice_expiry_date` are computed server-side.
 */
export interface NoticeOfOwnersIntentionDocumentContent {
  notice_number?: string;
  notice_title?: string;
  notice_date?: string;
  tenancy_type?: string;
  tenancy_commencement_date?: string;
  current_rent?: number;
  tenant_name?: string;
  tenant_phone?: string;
  tenant_email?: string;
  tenant_id?: string;
  property_address?: string;
  vacate_date?: string;
  /** Computed by backend from tenancy type and applicable law. */
  notice_days?: number;
  reason_expiration?: boolean;
  reason_personal_use?: boolean;
  reason_family_use?: boolean;
  reason_renovation?: boolean;
  reason_intend_to_sell?: boolean;
  reason_breach_of_agreement?: boolean;
  reason_non_payment_of_rent?: boolean;
  reason_other?: boolean;
  rent_outstanding?: number;
  other_charges?: number;
  other_charges_description?: string;
  total_outstanding?: number;
  landlord_name?: string;
  landlord_phone?: string;
  landlord_email?: string;
  landlord_signature_url?: string;
  landlord_signed_date?: string;
  is_legally_stamped?: boolean;
  notice_id?: string;
  notice_generated_date?: string;
  notice_expiry_date?: string;
  verification_hash?: string;
}

/** Full API envelope returned by `POST /documents/notice-of-owners-intention`. */
export type NoticeOfOwnersIntentionGenerationResponse = ApiResponse<
  VaultDocument<NoticeOfOwnersIntentionDocumentContent>
>;

// ---------------------------------------------------------------------------
// Final Notice to Vacate Premises (Portal ID: '8')
// POST /documents/final-notice-to-vacate
// ---------------------------------------------------------------------------

export interface GenerateFinalNoticeToVacateRequest extends LegalDocPayAsYouGoFields {
  // Mode A (Tenancy-linked)
  tenancy_id?: string;

  // Mode B (Custom / Offline mode)
  recipient_tenant_id?: string;
  tenant_name?: string;
  tenant_phone?: string;
  tenant_email?: string;
  property_address?: string;
  unit_number?: string;
  landlord_name?: string;
  company_name?: string;
  landlord_phone?: string;
  landlord_email?: string;
  landlord_address?: string;

  // Notice particulars (Both modes)
  vacate_date?: string;
  reason?: string;
  prior_notice_to_quit_date?: string;
  outstanding_description?: string;
  amount_due?: number;
  landlord_signature_url?: string;
}

/**
 * Structured content returned inside `content` of a vaulted `final_notice_to_vacate` document.
 */
export interface FinalNoticeToVacateDocumentContent {
  notice_number?: string;
  notice_title?: string;
  date_issued?: string;
  statutory_ref?: string;
  tenant_name?: string;
  tenant_id?: string;
  tenant_phone?: string;
  tenant_email?: string;
  property_address?: string;
  unit_number?: string;
  commencement_date?: string;
  current_rent?: number;
  vacate_date?: string;
  notice_days?: number;
  reason?: string;
  prior_notice_to_quit_date?: string;
  outstanding_description?: string;
  amount_due?: number;
  landlord_name?: string;
  company_name?: string;
  landlord_phone?: string;
  landlord_email?: string;
  landlord_address?: string;
  landlord_signature_url?: string;
  landlord_signed_date?: string;
  is_legally_stamped?: boolean;
  notice_id?: string;
  verification_hash?: string;
  generated_date?: string;
}

/** Full API envelope returned by `POST /documents/final-notice-to-vacate`. */
export type FinalNoticeToVacateGenerationResponse = ApiResponse<
  VaultDocument<FinalNoticeToVacateDocumentContent>
>;

