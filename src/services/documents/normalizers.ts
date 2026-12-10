import {
  DocumentDetailResponse,
  DocumentListData,
  DocumentVaultContent,
  DocumentVaultErrorPayload,
  DocumentVaultPagination,
  ListDocumentsResponse,
  VaultDocument,
} from '@/types/documents';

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
  if (typeof item.state === 'string' && item.state.length > 0) {
    normalized.state = item.state;
  }
  if (typeof item.legal_fee === 'number' && Number.isFinite(item.legal_fee)) {
    normalized.legal_fee = item.legal_fee;
  }
  if (
    typeof item.platform_convenience_fee === 'number' &&
    Number.isFinite(item.platform_convenience_fee)
  ) {
    normalized.platform_convenience_fee = item.platform_convenience_fee;
  }
  if (typeof item.total_amount === 'number' && Number.isFinite(item.total_amount)) {
    normalized.total_amount = item.total_amount;
  }
  if (typeof item.currency === 'string' && item.currency.length > 0) {
    normalized.currency = item.currency;
  }
  if (typeof item.payment_method === 'string' && item.payment_method.length > 0) {
    normalized.payment_method = item.payment_method;
  }
  if (typeof item.payment_status === 'string' && item.payment_status.length > 0) {
    normalized.payment_status = item.payment_status;
  }
  if (typeof item.payment_reference === 'string' && item.payment_reference.length > 0) {
    normalized.payment_reference = item.payment_reference;
  }
  if (typeof item.authorization_url === 'string' && item.authorization_url.length > 0) {
    normalized.authorization_url = item.authorization_url;
  }
  if (typeof item.disclaimer_acknowledged === 'boolean') {
    normalized.disclaimer_acknowledged = item.disclaimer_acknowledged;
  }
  if (
    typeof item.disclaimer_acknowledged_at === 'string' &&
    item.disclaimer_acknowledged_at.length > 0
  ) {
    normalized.disclaimer_acknowledged_at = item.disclaimer_acknowledged_at;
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

