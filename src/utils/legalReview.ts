import {
  extractDocumentVaultErrorMessage,
  normalizeVaultDocument,
} from '@/services/documents/normalizers';
import { encodeDocumentId } from '@/services/documents/urlsAndValidation';
import {
  DocumentVaultPagination,
  VaultDocument,
} from '@/types/documents';
import {
  ApproveLegalDocumentRequest,
  DisapproveLegalDocumentRequest,
  LegalDocumentReviewDetailData,
  LegalDocumentReviewDetailResponse,
  LegalReviewAuditEntry,
  LegalReviewQueueData,
  LegalReviewQueueParams,
  LegalReviewQueueResponse,
} from '@/types/legalReview';
import { isLegalPractitionerRole } from '@/utils/roles';

export interface LegalReviewFilterOption {
  value: string;
  label: string;
}

export const LEGAL_REVIEW_DOCUMENT_TYPE_FILTERS: readonly LegalReviewFilterOption[] = [
  { value: '', label: 'All Types' },
  { value: 'residential_tenancy_agreement', label: 'Tenancy Agreement' },
  { value: 'notice_to_quit', label: 'Notice to Quit' },
  { value: 'notice_of_owners_intention', label: "Owner's Intention" },
  { value: 'final_notice_to_vacate', label: 'Final Notice' },
  { value: 'guarantor_form', label: 'Guarantor Form' },
] as const;

export const LEGAL_REVIEW_STATUS_FILTERS: readonly LegalReviewFilterOption[] = [
  { value: '', label: 'Default Queue' },
  { value: 'pending_legal_review', label: 'Pending Review' },
  { value: 'changes_requested', label: 'Changes Requested' },
  { value: 'issued', label: 'Issued / Stamped' },
] as const;

/**
 * Builds the `GET /legal/review-queue` relative path using only documented parameters.
 * Empty/blank parameters are omitted. Never attaches a request body.
 */
export function buildLegalReviewQueueUrl(
  params?: LegalReviewQueueParams | void
): string {
  if (!params) {
    return '/legal/review-queue';
  }

  const searchParams = new URLSearchParams();
  if (typeof params.page === 'number' && Number.isFinite(params.page) && params.page > 0) {
    searchParams.set('page', String(Math.floor(params.page)));
  }
  if (typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit > 0) {
    searchParams.set('limit', String(Math.floor(params.limit)));
  }
  if (typeof params.document_type === 'string' && params.document_type.trim() !== '') {
    searchParams.set('document_type', params.document_type.trim());
  }
  if (typeof params.status === 'string' && params.status.trim() !== '') {
    searchParams.set('status', params.status.trim());
  }
  if (typeof params.jurisdiction === 'string' && params.jurisdiction.trim() !== '') {
    searchParams.set('jurisdiction', params.jurisdiction.trim());
  }

  const queryString = searchParams.toString();
  return queryString ? `/legal/review-queue?${queryString}` : '/legal/review-queue';
}

/**
 * Builds the documented legal review detail path: `GET /legal/documents/:id/review`.
 */
export function buildLegalDocumentReviewDetailUrl(id: string): string {
  return `/legal/documents/${encodeDocumentId(id)}/review`;
}

/**
 * Builds the documented approve path: `POST /legal/documents/:id/approve`.
 */
export function buildLegalDocumentApproveUrl(id: string): string {
  return `/legal/documents/${encodeDocumentId(id)}/approve`;
}

/**
 * Builds the documented disapprove path: `POST /legal/documents/:id/disapprove`.
 */
export function buildLegalDocumentDisapproveUrl(id: string): string {
  return `/legal/documents/${encodeDocumentId(id)}/disapprove`;
}

/**
 * Normalizes a single audit history item from `reviews[]`.
 */
export function normalizeLegalReviewAuditEntry(
  raw: unknown
): LegalReviewAuditEntry | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const item = raw as Record<string, unknown>;
  const id = typeof item.id === 'string' ? item.id.trim() : '';
  const documentId = typeof item.document_id === 'string' ? item.document_id.trim() : '';

  if (!id && !documentId && typeof item.action !== 'string') {
    return null;
  }

  const entry: LegalReviewAuditEntry = {
    id,
    document_id: documentId,
    action: typeof item.action === 'string' ? item.action : '',
  };

  if (typeof item.practitioner_id === 'string' && item.practitioner_id.trim()) {
    entry.practitioner_id = item.practitioner_id;
  }
  if (typeof item.practitioner_name === 'string' && item.practitioner_name.trim()) {
    entry.practitioner_name = item.practitioner_name;
  }
  if (typeof item.law_firm === 'string' && item.law_firm.trim()) {
    entry.law_firm = item.law_firm;
  }
  if (typeof item.bar_number === 'string' && item.bar_number.trim()) {
    entry.bar_number = item.bar_number;
  }
  if (typeof item.notes === 'string' && item.notes.trim()) {
    entry.notes = item.notes;
  }
  if (typeof item.signature_snapshot === 'string' && item.signature_snapshot.trim()) {
    entry.signature_snapshot = item.signature_snapshot;
  }
  if (typeof item.stamp_seal_snapshot === 'string' && item.stamp_seal_snapshot.trim()) {
    entry.stamp_seal_snapshot = item.stamp_seal_snapshot;
  }
  if (typeof item.created_at === 'string' && item.created_at.trim()) {
    entry.created_at = item.created_at;
  }

  return entry;
}

/**
 * Normalizes a `GET /legal/review-queue` response envelope while preserving pagination metadata.
 * Also handles an unpaginated `data: [...]` array fallback safely if returned.
 */
export function normalizeLegalReviewQueueResponse(
  raw: unknown
): LegalReviewQueueResponse {
  const envelope = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const dataNode = envelope.data;

  let rawQueue: unknown[] = [];
  let rawPagination: Record<string, unknown> = {};

  if (Array.isArray(dataNode)) {
    rawQueue = dataNode;
  } else if (dataNode && typeof dataNode === 'object') {
    const dataObj = dataNode as Record<string, unknown>;
    rawQueue = Array.isArray(dataObj.queue) ? dataObj.queue : [];
    if (dataObj.pagination && typeof dataObj.pagination === 'object') {
      rawPagination = dataObj.pagination as Record<string, unknown>;
    }
  } else if (Array.isArray(envelope.queue)) {
    rawQueue = envelope.queue;
  }

  const queue = rawQueue
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry) => normalizeVaultDocument(entry))
    .filter((doc) => Boolean(doc.id));

  const pagination: DocumentVaultPagination = {
    current_page:
      typeof rawPagination.current_page === 'number' && Number.isFinite(rawPagination.current_page)
        ? rawPagination.current_page
        : 1,
    has_next: Boolean(rawPagination.has_next),
    has_prev: Boolean(rawPagination.has_prev),
    per_page:
      typeof rawPagination.per_page === 'number' && Number.isFinite(rawPagination.per_page)
        ? rawPagination.per_page
        : 20,
    total_pages:
      typeof rawPagination.total_pages === 'number' && Number.isFinite(rawPagination.total_pages)
        ? rawPagination.total_pages
        : 1,
    total_records:
      typeof rawPagination.total_records === 'number' && Number.isFinite(rawPagination.total_records)
        ? rawPagination.total_records
        : queue.length,
  };

  const data: LegalReviewQueueData = {
    queue,
    pagination,
  };

  return {
    success: typeof envelope.success === 'boolean' ? envelope.success : true,
    message:
      typeof envelope.message === 'string'
        ? envelope.message
        : 'Legal review queue retrieved successfully',
    data,
    error: typeof envelope.error === 'string' ? envelope.error : undefined,
  };
}

/**
 * Normalizes a `GET /legal/documents/:id/review` response envelope into `{ document, reviews }`.
 */
export function normalizeLegalDocumentReviewDetailResponse(
  raw: unknown
): LegalDocumentReviewDetailResponse {
  const envelope = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const dataObj = (
    envelope.data && typeof envelope.data === 'object' ? envelope.data : {}
  ) as Record<string, unknown>;

  const rawDoc = dataObj.document ?? envelope.document ?? dataObj;
  const document = normalizeVaultDocument(rawDoc);

  const rawReviews = Array.isArray(dataObj.reviews) ? dataObj.reviews : [];
  const reviews = rawReviews
    .map((entry) => normalizeLegalReviewAuditEntry(entry))
    .filter((entry): entry is LegalReviewAuditEntry => entry !== null);

  const detailData: LegalDocumentReviewDetailData = {
    document,
    reviews,
  };

  return {
    success: typeof envelope.success === 'boolean' ? envelope.success : Boolean(document.id),
    message:
      typeof envelope.message === 'string'
        ? envelope.message
        : 'Document review details retrieved successfully',
    data: detailData,
    error: typeof envelope.error === 'string' ? envelope.error : undefined,
  };
}

/**
 * Returns true ONLY when the document exists and is in the reviewable pending status
 * (`pending_legal_review`). Already-reviewed (`issued`, `approved`, `disapproved`,
 * `changes_requested`) or draft/unknown documents return false so stale UIs cannot
 * re-submit decisions.
 */
export function isDocumentEligibleForLegalDecision(
  doc?: Pick<VaultDocument, 'id' | 'status'> | null
): boolean {
  if (!doc || typeof doc.id !== 'string' || !doc.id.trim()) {
    return false;
  }
  const normalizedStatus =
    typeof doc.status === 'string' ? doc.status.trim().toLowerCase() : '';
  return normalizedStatus === 'pending_legal_review';
}

/**
 * Validates and builds the exact `POST /legal/documents/:id/approve` request body.
 * Never fabricates boilerplate notes and never attaches an undocumented/conflicting `action` key.
 */
export function validateAndBuildApprovePayload(
  rawNotes?: string | null
): {
  isValid: boolean;
  payload: ApproveLegalDocumentRequest;
  error?: string;
} {
  const trimmed = typeof rawNotes === 'string' ? rawNotes.trim() : '';
  return {
    isValid: true,
    payload: trimmed ? { notes: trimmed } : {},
  };
}

/**
 * Validates and builds the exact `POST /legal/documents/:id/disapprove` request body.
 * Requires non-empty `notes` per documented backend requirement without imposing any
 * undocumented minimum character length.
 */
export function validateAndBuildDisapprovePayload(
  rawNotes?: string | null
): {
  isValid: boolean;
  payload: DisapproveLegalDocumentRequest;
  error?: string;
} {
  const trimmed = typeof rawNotes === 'string' ? rawNotes.trim() : '';
  if (!trimmed) {
    return {
      isValid: false,
      payload: { notes: '' },
      error: 'Review notes explaining the legal deficiencies are required to disapprove a document.',
    };
  }
  return {
    isValid: true,
    payload: { notes: trimmed },
  };
}

export interface LegalReviewPartyContext {
  tenantName?: string;
  landlordName?: string;
  propertyAddress?: string;
  governingState?: string;
}

/**
 * Extracts only actually returned party/property context from `doc.content` for queue card display.
 */
export function extractLegalReviewPartyContext(
  doc?: VaultDocument | null
): LegalReviewPartyContext {
  const content =
    doc?.content && typeof doc.content === 'object'
      ? (doc.content as Record<string, unknown>)
      : {};

  const pickString = (val: unknown): string | undefined => {
    if (typeof val !== 'string') return undefined;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  };

  return {
    tenantName: pickString(content.tenant_name),
    landlordName: pickString(content.landlord_name),
    propertyAddress: pickString(content.property_address) || pickString(content.rental_property_address),
    governingState: pickString(content.governing_state),
  };
}

/**
 * Formats an audit entry `action` value safely without inventing statuses.
 */
export function formatLegalReviewAuditActionLabel(action?: string | null): string {
  const normalized = typeof action === 'string' ? action.trim().toLowerCase() : '';
  if (normalized === 'approved') {
    return 'Approved & Stamped';
  }
  if (normalized === 'disapproved') {
    return 'Disapproved (Changes Requested)';
  }
  if (!normalized) {
    return 'Review Event';
  }
  return normalized
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Extracts HTTP status code from an RTK Query error if present.
 */
export function getLegalReviewErrorStatus(error: unknown): number | null {
  if (!error || typeof error !== 'object') {
    return null;
  }
  const status = (error as Record<string, unknown>).status;
  return typeof status === 'number' ? status : null;
}

/**
 * Extracts a clean, user-friendly error message from legal review API errors,
 * handling `401`, `403`, `404`, `409`, `422`, and network failures.
 */
export function extractLegalReviewErrorMessage(
  error: unknown,
  fallbackMessage = 'Unable to process legal review request.'
): string {
  const status = getLegalReviewErrorStatus(error);
  const extracted = extractDocumentVaultErrorMessage(error, fallbackMessage);

  if (status === 409 && extracted === fallbackMessage) {
    return 'This document has already been reviewed or claimed by another legal practitioner.';
  }
  return extracted;
}

/**
 * Role guard helper for Legal Review Queue and Review Detail routes.
 */
export function isEligibleForLegalReviewRole(rawRole?: string | null): boolean {
  return isLegalPractitionerRole(rawRole);
}
