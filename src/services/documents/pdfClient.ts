import {
  buildBlankGuarantorFormPdfUrl,
  buildBlankPropertyInventoryPdfUrl,
  buildDocumentPdfUrl,
} from '@/services/documents/urlsAndValidation';
import { DocumentPdfBinaryResult, DocumentVaultErrorPayload } from '@/types/documents';
import { getAuthSession } from '@/utils/authStorage';

const rawBaseUrl = process.env.EXPO_PUBLIC_BASE_URL;
const BASE_URL = rawBaseUrl ? rawBaseUrl.replace(/\/+$/, '') : '';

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
  /**
   * Whether an Authorization Bearer token is required before issuing the request.
   * Defaults to `true`; public blank PDFs such as `/documents/guarantor-form/blank-pdf`
   * set this to `false`.
   */
  requireAuth?: boolean;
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
 * Verifies that a binary payload begins with the standard PDF magic header (`%PDF-`).
 * Prevents HTML, JSON, or plain-text error bodies from being treated as valid PDF files.
 */
export function hasValidPdfSignature(bytes: Uint8Array | null | undefined): boolean {
  if (!bytes || !(bytes instanceof Uint8Array) || bytes.byteLength < 5) {
    return false;
  }
  return (
    bytes[0] === 0x25 && // '%'
    bytes[1] === 0x50 && // 'P'
    bytes[2] === 0x44 && // 'D'
    bytes[3] === 0x46 && // 'F'
    bytes[4] === 0x2d // '-'
  );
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

  const requireAuth = options.requireAuth !== false;

  let authToken = options.token ?? null;
  if (!authToken) {
    const session = await getAuthSession();
    authToken = session?.token ?? null;
  }

  if (requireAuth && (!authToken || !authToken.trim())) {
    throw new DocumentVaultPdfError(401, 'Invalid or expired access token', {
      error: 'Invalid or expired access token',
    });
  }

  const headers = new Headers();
  if (authToken && authToken.trim()) {
    headers.set('Authorization', `Bearer ${authToken.trim()}`);
  }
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

  if (!hasValidPdfSignature(bytes)) {
    throw new DocumentVaultPdfError(
      502,
      'Invalid PDF document received from server (missing %PDF- header).',
      {
        error: 'Invalid PDF document received from server (missing %PDF- header).',
      }
    );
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

/**
 * Retrieves the blank printable Tenant Guarantor Form PDF
 * (`GET /documents/guarantor-form/blank-pdf`).
 * Public/direct access (no login barrier required).
 */
export async function fetchBlankGuarantorFormPdfBinary(
  options: AuthenticatedPdfFetchOptions = {}
): Promise<DocumentPdfBinaryResult> {
  const path = buildBlankGuarantorFormPdfUrl();
  return fetchAuthenticatedPdfBinary(path, 'guarantor-form-blank.pdf', {
    ...options,
    requireAuth: false,
  });
}

