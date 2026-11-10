import { api } from '@/services/api';
import {
  DocumentDetailResponse,
  DocumentListData,
  DocumentPdfBinaryResult,
  DocumentPdfMetadataResult,
  DocumentVaultContent,
  DocumentVaultErrorPayload,
  DocumentVaultPagination,
  GeneratePropertyInventoryRequest,
  GenerateRentReceiptRequest,
  ListDocumentsParams,
  ListDocumentsResponse,
  PropertyInventoryDocumentContent,
  PropertyInventoryGenerationResponse,
  PropertyInventoryInspectionType,
  RentReceiptDocumentContent,
  RentReceiptGenerationResponse,
  RentReceiptPaymentMethod,
  VaultDocument,
} from '@/types/documents';
import { getAuthSession } from '@/utils/authStorage';

const rawBaseUrl = process.env.EXPO_PUBLIC_BASE_URL;
const BASE_URL = rawBaseUrl ? rawBaseUrl.replace(/\/+$/, '') : '';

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
 * Builds the `GET /documents` path with optional `document_type`, `page`, and `limit` query parameters.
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
      throw new Error(`${label} is required when generating an offline rent receipt without tenancy_id.`);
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
}

/**
 * Normalizes a raw backend Document Vault item into a strictly typed `VaultDocument`.
 * Never fabricates missing fields or substitutes sample documents.
 */
export function normalizeVaultDocument<TContent = DocumentVaultContent>(
  raw: unknown
): VaultDocument<TContent> {
  const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const normalized: VaultDocument<TContent> = {
    id: typeof item.id === 'string' ? item.id : '',
    document_type: typeof item.document_type === 'string' ? item.document_type : '',
    document_number: typeof item.document_number === 'string' ? item.document_number : '',
    title: typeof item.title === 'string' ? item.title : '',
    issuer_id: typeof item.issuer_id === 'string' ? item.issuer_id : '',
    recipient_id: typeof item.recipient_id === 'string' ? item.recipient_id : '',
    status: typeof item.status === 'string' ? item.status : 'issued',
    created_at: typeof item.created_at === 'string' ? item.created_at : '',
  };

  if (typeof item.property_id === 'string' && item.property_id.length > 0) {
    normalized.property_id = item.property_id;
  }
  if (typeof item.tenancy_id === 'string' && item.tenancy_id.length > 0) {
    normalized.tenancy_id = item.tenancy_id;
  }
  if (item.content && typeof item.content === 'object') {
    normalized.content = item.content as TContent;
  }
  if (typeof item.verification_hash === 'string' && item.verification_hash.length > 0) {
    normalized.verification_hash = item.verification_hash;
  }
  if (typeof item.download_url === 'string' && item.download_url.length > 0) {
    normalized.download_url = item.download_url;
  }
  if (typeof item.view_html_url === 'string' && item.view_html_url.length > 0) {
    normalized.view_html_url = item.view_html_url;
  }
  if (typeof item.updated_at === 'string' && item.updated_at.length > 0) {
    normalized.updated_at = item.updated_at;
  }

  return normalized;
}

/**
 * Normalizes a `GET /documents` response envelope while preserving pagination metadata.
 */
export function normalizeDocumentListResponse(raw: unknown): ListDocumentsResponse {
  const envelope = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const dataNode = (
    envelope.data && typeof envelope.data === 'object' ? envelope.data : envelope
  ) as Record<string, unknown>;

  const rawDocs = Array.isArray(dataNode.documents) ? dataNode.documents : [];
  const documents = rawDocs
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry) => normalizeVaultDocument(entry))
    .filter((doc) => Boolean(doc.id));

  const rawPagination = (
    dataNode.pagination && typeof dataNode.pagination === 'object' ? dataNode.pagination : {}
  ) as Record<string, unknown>;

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
        : documents.length,
  };

  const data: DocumentListData = {
    documents,
    pagination,
  };

  return {
    success: typeof envelope.success === 'boolean' ? envelope.success : true,
    message: typeof envelope.message === 'string' ? envelope.message : undefined,
    data,
  };
}

/**
 * Normalizes a single-document response envelope (`GET /documents/:id`,
 * `POST /documents/rent-receipt`, `POST /documents/property-inventory`).
 */
export function normalizeDocumentDetailResponse<TContent = DocumentVaultContent>(
  raw: unknown
): DocumentDetailResponse<TContent> {
  const envelope = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawDoc =
    envelope.data && typeof envelope.data === 'object' ? envelope.data : envelope;

  return {
    success: typeof envelope.success === 'boolean' ? envelope.success : true,
    message: typeof envelope.message === 'string' ? envelope.message : undefined,
    data: normalizeVaultDocument<TContent>(rawDoc),
  };
}

/**
 * Extracts a user-friendly error message from Document Vault API or RTK Query errors.
 */
export function extractDocumentVaultErrorMessage(
  err: unknown,
  fallbackMessage = 'Unable to complete document request. Please try again.'
): string {
  if (!err) return fallbackMessage;
  if (typeof err === 'string' && err.trim()) return err.trim();

  const errObj = err as Record<string, unknown>;
  const data = (
    errObj.data && typeof errObj.data === 'object' ? errObj.data : errObj
  ) as Record<string, unknown>;

  if (typeof data.error === 'string' && data.error.trim()) {
    return data.error.trim();
  }
  if (typeof data.message === 'string' && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof errObj.error === 'string' && errObj.error.trim()) {
    return errObj.error.trim();
  }
  if (typeof errObj.message === 'string' && errObj.message.trim()) {
    return errObj.message.trim();
  }
  return fallbackMessage;
}

/**
 * Response handler for `GET /documents/:id/html`.
 * Preserves `text/html` as raw text on HTTP 2xx and parses JSON error bodies on 4xx/5xx.
 */
export async function handleDocumentHtmlResponse(
  response: Response
): Promise<string | DocumentVaultErrorPayload> {
  const contentType = (response.headers?.get?.('content-type') || '').toLowerCase();

  if (!response.ok) {
    if (contentType.includes('application/json')) {
      try {
        const jsonErr = (await response.json()) as Record<string, unknown>;
        return {
          success: false,
          error:
            typeof jsonErr.error === 'string'
              ? jsonErr.error
              : typeof jsonErr.message === 'string'
                ? jsonErr.message
                : `Request failed with status ${response.status}`,
          message: typeof jsonErr.message === 'string' ? jsonErr.message : undefined,
          status: response.status,
        };
      } catch {
        // Fall through to text error extraction
      }
    }
    const errText = await response.text().catch(() => '');
    return {
      success: false,
      error: errText.trim() || response.statusText || `Request failed with status ${response.status}`,
      status: response.status,
    };
  }

  return await response.text();
}

export interface AuthenticatedPdfFetchOptions {
  /**
   * Optional explicit Bearer token. If omitted, resolves from stored auth session.
   */
  token?: string | null;
  /**
   * Optional explicit API base URL override (defaults to `EXPO_PUBLIC_BASE_URL`).
   */
  baseUrl?: string;
  /**
   * Optional custom `fetch` implementation for deterministic unit testing.
   */
  fetchImpl?: typeof fetch;
  /**
   * Optional callback invoked with the binary PDF result before returning.
   */
  onBinaryReceived?: (result: DocumentPdfBinaryResult) => void;
}

/**
 * Structured error thrown when an authenticated binary PDF request fails.
 */
export class DocumentVaultPdfError extends Error {
  public readonly status: number;
  public readonly data: DocumentVaultErrorPayload;

  constructor(status: number, message: string, data?: Partial<DocumentVaultErrorPayload>) {
    super(message);
    this.name = 'DocumentVaultPdfError';
    this.status = status;
    this.data = {
      success: false,
      error: data?.error || message,
      message: data?.message,
      status,
    };
  }
}

/**
 * Extracts a safe filename from a `Content-Disposition` header or falls back to a default name.
 */
function resolvePdfFileName(response: Response, fallbackFileName: string): string {
  const disposition = response.headers?.get?.('content-disposition') || '';
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^\s";]+)/i);
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1].replace(/["']/g, ''));
    } catch {
      return match[1].replace(/["']/g, '');
    }
  }
  return fallbackFileName;
}

/**
 * Reusable authenticated binary PDF fetcher for Document Vault PDF endpoints
 * (`GET /documents/:id/pdf` and `GET /documents/property-inventory/blank-pdf`).
 *
 * Security & Architecture Guarantees:
 * - Injects `Authorization: Bearer <token>` via request headers only (never in query string or logs).
 * - Reads binary payload via `response.arrayBuffer()` into `Uint8Array` (never corrupting bytes via UTF-8 text decoding).
 * - Parses JSON error envelopes on 401/403/404/500 responses.
 * - Never persists binary PDF bytes inside Redux state.
 */
export async function fetchAuthenticatedPdfBinary(
  relativePath: string,
  defaultFileName: string,
  options: AuthenticatedPdfFetchOptions = {}
): Promise<DocumentPdfBinaryResult> {
  const fetchFn = options.fetchImpl ?? fetch;
  const resolvedBaseUrl = (options.baseUrl ?? BASE_URL ?? '').replace(/\/+$/, '');
  const normalizedPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  const fullUrl = `${resolvedBaseUrl}${normalizedPath}`;

  let authToken = options.token ?? null;
  if (!authToken) {
    const session = await getAuthSession();
    authToken = session?.token ?? null;
  }

  if (!authToken || !authToken.trim()) {
    throw new DocumentVaultPdfError(401, 'Invalid or expired access token', {
      error: 'Invalid or expired access token',
    });
  }

  const headers = new Headers();
  headers.set('Authorization', `Bearer ${authToken.trim()}`);
  headers.set('Accept', 'application/pdf, application/json');

  const response = await fetchFn(fullUrl, {
    method: 'GET',
    headers,
  });

  const contentType = (response.headers?.get?.('content-type') || '').toLowerCase();

  if (!response.ok) {
    let errorMessage = `Failed to download PDF (HTTP ${response.status})`;
    if (contentType.includes('application/json')) {
      try {
        const jsonErr = (await response.json()) as Record<string, unknown>;
        errorMessage =
          typeof jsonErr.error === 'string' && jsonErr.error.trim()
            ? jsonErr.error.trim()
            : typeof jsonErr.message === 'string' && jsonErr.message.trim()
              ? jsonErr.message.trim()
              : errorMessage;
      } catch {
        // Keep fallback status message
      }
    } else {
      const textErr = await response.text().catch(() => '');
      if (textErr && textErr.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(textErr) as Record<string, unknown>;
          if (typeof parsed.error === 'string' && parsed.error.trim()) {
            errorMessage = parsed.error.trim();
          } else if (typeof parsed.message === 'string' && parsed.message.trim()) {
            errorMessage = parsed.message.trim();
          }
        } catch {
          // Ignore non-JSON text
        }
      }
    }
    throw new DocumentVaultPdfError(response.status, errorMessage, {
      error: errorMessage,
    });
  }

  if (contentType.includes('application/json')) {
    const jsonBody = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    const message =
      typeof jsonBody.error === 'string'
        ? jsonBody.error
        : typeof jsonBody.message === 'string'
          ? jsonBody.message
          : 'Expected binary PDF response but received JSON payload.';
    throw new DocumentVaultPdfError(502, message, { error: message });
  }

  const arrayBuffer = await response.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  if (bytes.byteLength === 0) {
    throw new DocumentVaultPdfError(502, 'Received empty PDF document from server.', {
      error: 'Received empty PDF document from server.',
    });
  }

  const result: DocumentPdfBinaryResult = {
    bytes,
    byteLength: bytes.byteLength,
    contentType: contentType || 'application/pdf',
    fileName: resolvePdfFileName(response, defaultFileName),
    status: response.status,
  };

  if (typeof options.onBinaryReceived === 'function') {
    options.onBinaryReceived(result);
  }

  return result;
}

/**
 * Retrieves the binary PDF for a vaulted document (`GET /documents/:id/pdf`).
 */
export async function fetchDocumentPdfBinary(
  documentId: string,
  options: AuthenticatedPdfFetchOptions = {}
): Promise<DocumentPdfBinaryResult> {
  const path = buildDocumentPdfUrl(documentId);
  const safeId = documentId.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return fetchAuthenticatedPdfBinary(path, `document-${safeId}.pdf`, options);
}

/**
 * Retrieves the blank printable property inventory checklist PDF
 * (`GET /documents/property-inventory/blank-pdf`).
 */
export async function fetchBlankPropertyInventoryPdfBinary(
  options: AuthenticatedPdfFetchOptions = {}
): Promise<DocumentPdfBinaryResult> {
  const path = buildBlankPropertyInventoryPdfUrl();
  return fetchAuthenticatedPdfBinary(path, 'property-inventory-blank.pdf', options);
}

export interface GetDocumentPdfQueryArgs extends AuthenticatedPdfFetchOptions {
  id: string;
}

/**
 * RTK Query endpoints for the Document Vault subsystem, injected into the shared `api` slice.
 */
export const documentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * A. `GET /documents` — Paginated, filterable list of vaulted documents.
     */
    listDocuments: builder.query<ListDocumentsResponse, ListDocumentsParams | void>({
      query: (params) => ({
        url: buildListDocumentsUrl(params),
        method: 'GET',
      }),
      transformResponse: (response: unknown) => normalizeDocumentListResponse(response),
      providesTags: (result) =>
        result?.data?.documents
          ? [
              ...result.data.documents.map(({ id }) => ({ type: 'Documents' as const, id })),
              { type: 'Documents' as const, id: 'LIST' },
              'Documents',
            ]
          : [{ type: 'Documents' as const, id: 'LIST' }, 'Documents'],
    }),

    /**
     * B. `GET /documents/:id` — Retrieve full metadata and structured content for a vaulted document.
     */
    getDocumentById: builder.query<DocumentDetailResponse, string>({
      query: (id) => ({
        url: buildDocumentByIdUrl(id),
        method: 'GET',
      }),
      transformResponse: (response: unknown) => normalizeDocumentDetailResponse(response),
      providesTags: (_result, _error, id) => [{ type: 'Documents', id }, 'Documents'],
    }),

    /**
     * C. `GET /documents/:id/html` — Retrieve standalone printable HTML representation (`text/html`).
     * Uses `keepUnusedDataFor: 0` so large HTML strings are not retained in Redux memory.
     */
    getDocumentHtml: builder.query<string, string>({
      query: (id) => ({
        url: buildDocumentHtmlUrl(id),
        method: 'GET',
        headers: {
          Accept: 'text/html, application/json',
        },
        responseHandler: handleDocumentHtmlResponse,
      }),
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, id) => [{ type: 'Documents', id: `HTML_${id}` }],
    }),

    /**
     * D. `GET /documents/:id/pdf` — Authenticated PDF retrieval.
     * Delivers binary bytes via `onBinaryReceived` or `fetchDocumentPdfBinary` and stores only
     * lightweight metadata (`DocumentPdfMetadataResult`) with `keepUnusedDataFor: 0` so binary
     * PDF payloads are never stored in Redux state.
     */
    getDocumentPdf: builder.query<DocumentPdfMetadataResult, string | GetDocumentPdfQueryArgs>({
      queryFn: async (arg, queryApi) => {
        const id = typeof arg === 'string' ? arg : arg.id;
        const opts: AuthenticatedPdfFetchOptions = typeof arg === 'string' ? {} : arg;
        const state = queryApi.getState() as { auth?: { token?: string | null } };
        const stateToken = opts.token ?? state.auth?.token ?? null;

        try {
          const binaryResult = await fetchDocumentPdfBinary(id, {
            ...opts,
            token: stateToken,
          });
          return {
            data: {
              byteLength: binaryResult.byteLength,
              contentType: binaryResult.contentType,
              fileName: binaryResult.fileName,
              status: binaryResult.status,
            },
          };
        } catch (err) {
          const status = err instanceof DocumentVaultPdfError ? err.status : 500;
          const message = extractDocumentVaultErrorMessage(err, 'Failed to download document PDF.');
          return {
            error: {
              status,
              data: {
                success: false,
                error: message,
              },
            },
          };
        }
      },
      keepUnusedDataFor: 0,
    }),

    /**
     * E. `GET /documents/property-inventory/blank-pdf` — Authenticated blank inventory PDF retrieval.
     * Delivers binary bytes via `onBinaryReceived` or `fetchBlankPropertyInventoryPdfBinary` and
     * stores only lightweight metadata (`DocumentPdfMetadataResult`) with `keepUnusedDataFor: 0`.
     */
    getBlankPropertyInventoryPdf: builder.query<
      DocumentPdfMetadataResult,
      AuthenticatedPdfFetchOptions | void
    >({
      queryFn: async (arg, queryApi) => {
        const opts: AuthenticatedPdfFetchOptions = arg || {};
        const state = queryApi.getState() as { auth?: { token?: string | null } };
        const stateToken = opts.token ?? state.auth?.token ?? null;

        try {
          const binaryResult = await fetchBlankPropertyInventoryPdfBinary({
            ...opts,
            token: stateToken,
          });
          return {
            data: {
              byteLength: binaryResult.byteLength,
              contentType: binaryResult.contentType,
              fileName: binaryResult.fileName,
              status: binaryResult.status,
            },
          };
        } catch (err) {
          const status = err instanceof DocumentVaultPdfError ? err.status : 500;
          const message = extractDocumentVaultErrorMessage(
            err,
            'Failed to download blank property inventory PDF.'
          );
          return {
            error: {
              status,
              data: {
                success: false,
                error: message,
              },
            },
          };
        }
      },
      keepUnusedDataFor: 0,
    }),

    /**
     * F. `POST /documents/rent-receipt` — Issue a tenancy-linked (Mode 1) or offline/manual (Mode 2) rent receipt.
     */
    generateRentReceipt: builder.mutation<
      RentReceiptGenerationResponse,
      GenerateRentReceiptRequest
    >({
      query: (payload) => {
        validateRentReceiptPayload(payload);
        return {
          url: '/documents/rent-receipt',
          method: 'POST',
          body: payload,
        };
      },
      transformResponse: (response: unknown) =>
        normalizeDocumentDetailResponse<RentReceiptDocumentContent>(response),
      invalidatesTags: (result) =>
        result ? [{ type: 'Documents', id: 'LIST' }, 'Documents'] : [],
    }),

    /**
     * G. `POST /documents/property-inventory` — Generate a blank or prefilled property inventory checklist.
     */
    generatePropertyInventory: builder.mutation<
      PropertyInventoryGenerationResponse,
      GeneratePropertyInventoryRequest
    >({
      query: (payload) => {
        validatePropertyInventoryPayload(payload);
        return {
          url: '/documents/property-inventory',
          method: 'POST',
          body: payload,
        };
      },
      transformResponse: (response: unknown) =>
        normalizeDocumentDetailResponse<PropertyInventoryDocumentContent>(response),
      invalidatesTags: (result) =>
        result ? [{ type: 'Documents', id: 'LIST' }, 'Documents'] : [],
    }),
  }),
  overrideExisting: true,
});

export const {
  useListDocumentsQuery,
  useLazyListDocumentsQuery,
  useGetDocumentByIdQuery,
  useLazyGetDocumentByIdQuery,
  useGetDocumentHtmlQuery,
  useLazyGetDocumentHtmlQuery,
  useGetDocumentPdfQuery,
  useLazyGetDocumentPdfQuery,
  useGetBlankPropertyInventoryPdfQuery,
  useLazyGetBlankPropertyInventoryPdfQuery,
  useGenerateRentReceiptMutation,
  useGeneratePropertyInventoryMutation,
} = documentsApi;

// Alias for callers expecting `useIssueRentReceiptMutation`
export const useIssueRentReceiptMutation = useGenerateRentReceiptMutation;

