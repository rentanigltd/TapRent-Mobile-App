import { ApiResponse } from '@/types/authApi';
import {
  DocumentVaultPagination,
  VaultDocument,
} from '@/types/documents';

/**
 * Documented query parameters for `GET /legal/review-queue`.
 * Combined safely from both Postman collections:
 * - Main collection: `page`, `limit`, `status`, `jurisdiction`
 * - Legal Document API collection: `page`, `limit`, `document_type`
 */
export interface LegalReviewQueueParams {
  page?: number;
  limit?: number;
  document_type?: string;
  status?: string;
  jurisdiction?: string;
}

export type LegalReviewAction = 'approved' | 'disapproved' | (string & {});

/**
 * Audit history entry returned in `reviews[]` from `GET /legal/documents/:id/review`.
 */
export interface LegalReviewAuditEntry {
  id: string;
  document_id: string;
  practitioner_id?: string;
  action: LegalReviewAction;
  practitioner_name?: string;
  law_firm?: string;
  bar_number?: string;
  notes?: string;
  signature_snapshot?: string;
  stamp_seal_snapshot?: string;
  created_at?: string;
}

export interface LegalReviewQueueData {
  queue: VaultDocument[];
  pagination: DocumentVaultPagination;
}

export type LegalReviewQueueResponse = ApiResponse<LegalReviewQueueData>;

export interface LegalDocumentReviewDetailData {
  document: VaultDocument;
  reviews: LegalReviewAuditEntry[];
}

export type LegalDocumentReviewDetailResponse = ApiResponse<LegalDocumentReviewDetailData>;

/**
 * Request body for `POST /legal/documents/:id/approve` verified against live 200 OK
 * server captures in `TapRent - Legal Document API.postman_collection.json`.
 */
export interface ApproveLegalDocumentRequest {
  notes?: string;
}

/**
 * Request body for `POST /legal/documents/:id/disapprove`.
 * `notes` is documented as mandatory to explain legal deficiencies to the landlord.
 */
export interface DisapproveLegalDocumentRequest {
  notes: string;
}

export interface ApproveLegalDocumentArgs {
  id: string;
  notes?: string;
}

export interface DisapproveLegalDocumentArgs {
  id: string;
  notes: string;
}

export type ApproveLegalDocumentResponse = ApiResponse<VaultDocument>;
export type DisapproveLegalDocumentResponse = ApiResponse<unknown>;

