import { Platform, Share } from 'react-native';
import {
  fetchDocumentPdfBinary,
  hasValidPdfSignature,
} from '@/services/documents/pdfClient';
import {
  DocumentVaultStatus,
  DocumentVaultType,
  VaultDocument,
} from '@/types/documents';

export interface DocumentTypeMeta {
  type: string;
  label: string;
  shortLabel: string;
  icon: string;
  category: 'receipt' | 'checklist' | 'legal' | 'general';
}

export interface DocumentStatusMeta {
  status: string;
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'neutral';
  isOfficial: boolean;
  isPendingReview: boolean;
  requiresChanges: boolean;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  icon: string;
  summary: string;
}

export interface DocumentVaultFilterOption {
  value: string;
  label: string;
  icon: string;
}

export interface DocumentContentSummaryRow {
  key: string;
  label: string;
  value: string;
}

export interface SavedVaultDocumentPdfResult {
  fileUri: string;
  fileName: string;
  byteLength: number;
  contentType: string;
}

const KNOWN_DOCUMENT_TYPES: Record<string, DocumentTypeMeta> = {
  rent_receipt: {
    type: 'rent_receipt',
    label: 'Rent Payment Receipt',
    shortLabel: 'Rent Receipt',
    icon: 'receipt-outline',
    category: 'receipt',
  },
  property_inventory: {
    type: 'property_inventory',
    label: 'Property Condition & Inventory Checklist',
    shortLabel: 'Property Inventory',
    icon: 'clipboard-outline',
    category: 'checklist',
  },
  residential_tenancy_agreement: {
    type: 'residential_tenancy_agreement',
    label: 'Residential Tenancy Agreement',
    shortLabel: 'Tenancy Agreement',
    icon: 'document-text-outline',
    category: 'legal',
  },
  tenancy_agreement: {
    type: 'tenancy_agreement',
    label: 'Residential Tenancy Agreement',
    shortLabel: 'Tenancy Agreement',
    icon: 'document-text-outline',
    category: 'legal',
  },
  notice_to_quit: {
    type: 'notice_to_quit',
    label: 'Statutory Notice to Quit',
    shortLabel: 'Notice to Quit',
    icon: 'warning-outline',
    category: 'legal',
  },
  notice_of_owners_intention: {
    type: 'notice_of_owners_intention',
    label: "Notice of Owner's Intention to Recover Possession",
    shortLabel: "Owner's Intention",
    icon: 'alert-circle-outline',
    category: 'legal',
  },
  final_notice_to_vacate: {
    type: 'final_notice_to_vacate',
    label: 'Final Notice to Vacate',
    shortLabel: 'Notice to Vacate',
    icon: 'exit-outline',
    category: 'legal',
  },
  guarantor_form: {
    type: 'guarantor_form',
    label: 'Tenant Guarantor Form',
    shortLabel: 'Guarantor Form',
    icon: 'shield-checkmark-outline',
    category: 'legal',
  },
};

export const DOCUMENT_VAULT_FILTER_OPTIONS: readonly DocumentVaultFilterOption[] = [
  { value: '', label: 'All Documents', icon: 'layers-outline' },
  { value: 'rent_receipt', label: 'Rent Receipts', icon: 'receipt-outline' },
  { value: 'property_inventory', label: 'Inventory', icon: 'clipboard-outline' },
  { value: 'residential_tenancy_agreement', label: 'Tenancy Agreements', icon: 'document-text-outline' },
  { value: 'notice_to_quit', label: 'Notice to Quit', icon: 'warning-outline' },
  { value: 'notice_of_owners_intention', label: "Owner's Intention", icon: 'alert-circle-outline' },
  { value: 'final_notice_to_vacate', label: 'Final Notice', icon: 'exit-outline' },
  { value: 'guarantor_form', label: 'Guarantor Form', icon: 'shield-checkmark-outline' },
] as const;

const KNOWN_DOCUMENT_STATUSES: Record<string, DocumentStatusMeta> = {
  issued: {
    status: 'issued',
    label: 'Issued',
    tone: 'success',
    isOfficial: true,
    isPendingReview: false,
    requiresChanges: false,
    badgeBg: '#ECFDF5',
    badgeBorder: '#A7F3D0',
    badgeText: '#047857',
    icon: 'checkmark-circle',
    summary: 'Officially issued and recorded in the Document Vault.',
  },
  approved: {
    status: 'approved',
    label: 'Approved',
    tone: 'success',
    isOfficial: true,
    isPendingReview: false,
    requiresChanges: false,
    badgeBg: '#ECFDF5',
    badgeBorder: '#A7F3D0',
    badgeText: '#047857',
    icon: 'checkmark-done-circle',
    summary: 'Reviewed and approved by a verified legal practitioner.',
  },
  pending_legal_review: {
    status: 'pending_legal_review',
    label: 'Pending Legal Review',
    tone: 'warning',
    isOfficial: false,
    isPendingReview: true,
    requiresChanges: false,
    badgeBg: '#FFFBEB',
    badgeBorder: '#FDE68A',
    badgeText: '#B45309',
    icon: 'time-outline',
    summary: 'Awaiting legal practitioner vetting and official stamp. Not yet issued.',
  },
  changes_requested: {
    status: 'changes_requested',
    label: 'Changes Requested',
    tone: 'danger',
    isOfficial: false,
    isPendingReview: false,
    requiresChanges: true,
    badgeBg: '#FEF2F2',
    badgeBorder: '#FECACA',
    badgeText: '#B91C1C',
    icon: 'alert-circle-outline',
    summary: 'A legal practitioner requested revisions before this document can be approved.',
  },
  disapproved: {
    status: 'disapproved',
    label: 'Disapproved',
    tone: 'danger',
    isOfficial: false,
    isPendingReview: false,
    requiresChanges: true,
    badgeBg: '#FEF2F2',
    badgeBorder: '#FECACA',
    badgeText: '#B91C1C',
    icon: 'close-circle-outline',
    summary: 'This document was disapproved during legal review and is not issued.',
  },
  draft: {
    status: 'draft',
    label: 'Draft',
    tone: 'neutral',
    isOfficial: false,
    isPendingReview: false,
    requiresChanges: false,
    badgeBg: '#F3F4F6',
    badgeBorder: '#E5E7EB',
    badgeText: '#4B5563',
    icon: 'create-outline',
    summary: 'Saved as a draft and not yet issued.',
  },
};

function humanizeSnakeCase(raw: string, fallback: string): string {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  if (!trimmed) {
    return fallback;
  }
  return trimmed
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Central mapping for backend `document_type` strings.
 * Handles all documented types across both Postman collections and falls back safely for unknown strings.
 */
export function getDocumentTypeMeta(documentType?: DocumentVaultType | string | null): DocumentTypeMeta {
  const normalized = typeof documentType === 'string' ? documentType.trim().toLowerCase() : '';
  if (normalized && KNOWN_DOCUMENT_TYPES[normalized]) {
    return KNOWN_DOCUMENT_TYPES[normalized];
  }

  const fallbackLabel = humanizeSnakeCase(normalized, 'Vault Document');
  return {
    type: normalized || 'unknown',
    label: fallbackLabel,
    shortLabel: fallbackLabel,
    icon: 'document-text-outline',
    category: 'general',
  };
}

/**
 * Returns the human-readable label for a backend `document_type`.
 */
export function getDocumentTypeLabel(documentType?: DocumentVaultType | string | null): string {
  return getDocumentTypeMeta(documentType).label;
}

/**
 * Central mapping for backend `status` strings.
 * Never labels `pending_legal_review` as Issued/Approved and never implies `changes_requested` is resolved.
 */
export function getDocumentStatusMeta(status?: DocumentVaultStatus | string | null): DocumentStatusMeta {
  const normalized = typeof status === 'string' ? status.trim().toLowerCase() : '';
  if (normalized && KNOWN_DOCUMENT_STATUSES[normalized]) {
    return KNOWN_DOCUMENT_STATUSES[normalized];
  }

  const fallbackLabel = humanizeSnakeCase(normalized, 'Unverified Status');
  return {
    status: normalized || 'unknown',
    label: fallbackLabel,
    tone: 'neutral',
    isOfficial: false,
    isPendingReview: false,
    requiresChanges: false,
    badgeBg: '#F3F4F6',
    badgeBorder: '#E5E7EB',
    badgeText: '#4B5563',
    icon: 'help-circle-outline',
    summary: `Current backend document status: ${fallbackLabel}.`,
  };
}

/**
 * Returns the human-readable label for a backend document `status`.
 */
export function getDocumentStatusLabel(status?: DocumentVaultStatus | string | null): string {
  return getDocumentStatusMeta(status).label;
}

/**
 * Formats an ISO timestamp or date string from the backend for display without inventing values.
 */
export function formatDocumentVaultDate(value?: string | null, includeTime = false): string {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return '—';
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
  }

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = months[parsed.getMonth()];
  const year = parsed.getFullYear();

  if (!includeTime) {
    return `${day} ${month} ${year}`;
  }

  const hours24 = parsed.getHours();
  const minutes = String(parsed.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${day} ${month} ${year}, ${hours12}:${minutes} ${period}`;
}

/**
 * Deduplicates and merges paginated `VaultDocument` pages by `id`.
 * When `page <= 1`, replaces the list cleanly with the first page.
 */
export function mergeVaultDocumentPages(
  existingDocuments: readonly VaultDocument[],
  incomingDocuments: readonly VaultDocument[],
  page: number
): VaultDocument[] {
  const validIncoming = Array.isArray(incomingDocuments)
    ? incomingDocuments.filter((doc): doc is VaultDocument => Boolean(doc && typeof doc.id === 'string' && doc.id.trim()))
    : [];

  if (!Number.isFinite(page) || page <= 1) {
    const seen = new Set<string>();
    const firstPage: VaultDocument[] = [];
    for (const doc of validIncoming) {
      const id = doc.id.trim();
      if (!seen.has(id)) {
        seen.add(id);
        firstPage.push(doc);
      }
    }
    return firstPage;
  }

  const byId = new Map<string, VaultDocument>();
  for (const doc of existingDocuments) {
    if (doc && typeof doc.id === 'string' && doc.id.trim()) {
      byId.set(doc.id.trim(), doc);
    }
  }
  for (const doc of validIncoming) {
    byId.set(doc.id.trim(), doc);
  }

  return Array.from(byId.values());
}

/**
 * Resolves recipient display details safely when `recipient_id` is empty (`""`) for manual/offline documents.
 */
export function resolveRecipientDisplay(doc?: VaultDocument | null): {
  hasPlatformRecipientId: boolean;
  recipientIdText: string;
  recipientNameText: string | null;
  modeDescription: string;
} {
  const recipientId = typeof doc?.recipient_id === 'string' ? doc.recipient_id.trim() : '';
  const content =
    doc?.content && typeof doc.content === 'object' && !Array.isArray(doc.content)
      ? (doc.content as Record<string, unknown>)
      : {};

  const contentTenantName =
    typeof content.tenant_name === 'string' && content.tenant_name.trim()
      ? content.tenant_name.trim()
      : typeof content.recipient_name === 'string' && content.recipient_name.trim()
        ? content.recipient_name.trim()
        : null;

  if (recipientId.length > 0) {
    return {
      hasPlatformRecipientId: true,
      recipientIdText: recipientId,
      recipientNameText: contentTenantName,
      modeDescription: 'Linked to platform recipient account',
    };
  }

  return {
    hasPlatformRecipientId: false,
    recipientIdText: 'Not linked (Offline / Manual)',
    recipientNameText: contentTenantName,
    modeDescription: 'Issued in manual/offline mode or as a blank template without a linked platform recipient ID.',
  };
}

/**
 * Extracts real, non-empty structured `content` fields returned by `GET /documents/:id` for display.
 * Never fabricates values that are absent from the backend response.
 */
export function extractDocumentContentSummaryRows(doc?: VaultDocument | null): DocumentContentSummaryRow[] {
  if (!doc?.content || typeof doc.content !== 'object' || Array.isArray(doc.content)) {
    return [];
  }

  const content = doc.content as Record<string, unknown>;
  const rows: DocumentContentSummaryRow[] = [];

  const pushString = (key: string, label: string, rawValue: unknown) => {
    if (typeof rawValue === 'string' && rawValue.trim().length > 0) {
      rows.push({ key, label, value: rawValue.trim() });
    }
  };

  const pushCurrency = (key: string, label: string, rawValue: unknown) => {
    if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
      const currency =
        typeof content.currency === 'string' && content.currency.trim()
          ? content.currency.trim()
          : 'NGN';
      const symbol = currency.toUpperCase() === 'NGN' ? '₦' : `${currency} `;
      rows.push({
        key,
        label,
        value: `${symbol}${rawValue.toLocaleString('en-NG', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
      });
    }
  };

  pushString('receipt_number', 'Receipt Number', content.receipt_number);
  pushString('notice_number', 'Notice Reference', content.notice_number);
  pushString('template_id', 'Template ID', content.template_id);
  pushString('tenant_name', 'Tenant Name', content.tenant_name);
  pushString('tenant_email', 'Tenant Email', content.tenant_email);
  pushString('tenant_phone', 'Tenant Phone', content.tenant_phone);
  pushString('landlord_name', 'Landlord Name', content.landlord_name);
  pushString('company_name', 'Company / Agency', content.company_name);
  pushString(
    'property_address',
    'Property Address',
    content.property_address || content.rental_property_address
  );
  pushString('unit_number', 'Unit / Flat', content.unit_number);

  if (typeof content.inspection_type === 'string' && content.inspection_type.trim()) {
    rows.push({
      key: 'inspection_type',
      label: 'Inspection Type',
      value: humanizeSnakeCase(content.inspection_type, content.inspection_type),
    });
  }
  pushString('inspection_date', 'Inspection Date', content.inspection_date);

  if (typeof content.is_blank_template === 'boolean') {
    rows.push({
      key: 'is_blank_template',
      label: 'Template Mode',
      value: content.is_blank_template ? 'Blank Printable Checklist' : 'Tenancy-Linked Checklist',
    });
  }

  pushCurrency('amount_paid', 'Amount Paid', content.amount_paid);
  pushString('amount_in_words', 'Amount in Words', content.amount_in_words);
  pushCurrency('outstanding_balance', 'Outstanding Balance', content.outstanding_balance);
  pushCurrency('amount_due', 'Amount Due', content.amount_due);
  pushCurrency('rent_arrears', 'Rent Arrears', content.rent_arrears);

  if (typeof content.payment_method === 'string' && content.payment_method.trim()) {
    rows.push({
      key: 'payment_method',
      label: 'Payment Method',
      value: humanizeSnakeCase(content.payment_method, content.payment_method),
    });
  }
  pushString('payment_reference', 'Payment Reference', content.payment_reference);
  pushString('payment_date', 'Payment Date', content.payment_date);
  pushString('period_start', 'Period Start', content.period_start);
  pushString('period_end', 'Period End', content.period_end);
  pushString('due_date', 'Due Date', content.due_date);

  pushString('tenancy_type', 'Tenancy Type', content.tenancy_type);
  pushString('notice_period', 'Notice Period', content.notice_period);
  pushString('date_issued', 'Date Issued', content.date_issued);
  pushString('expiry_date', 'Expiry / Termination Date', content.expiry_date);
  pushString('vacate_date', 'Vacate Date', content.vacate_date);
  pushString('service_method', 'Service Method', content.service_method);
  pushString('statutory_ref', 'Statutory Reference', content.statutory_ref);
  pushString('reason_description', 'Reason / Grounds', content.reason_description);
  pushString('generated_date', 'Generated Date', content.generated_date);

  if (typeof content.is_legally_stamped === 'boolean') {
    rows.push({
      key: 'is_legally_stamped',
      label: 'Legal Practitioner Stamp',
      value: content.is_legally_stamped ? 'Stamped & Endorsed' : 'Not Yet Stamped',
    });
  }

  return rows;
}

/**
 * Determines whether a navigation URL requested inside the HTML Preview WebView is safe to allow.
 * Strictly blocks all external HTTP/HTTPS navigation, relative API routes, file://, javascript:, and custom schemes.
 */
export function isAllowedPreviewNavigationUrl(url?: string | null): boolean {
  const trimmed = typeof url === 'string' ? url.trim().toLowerCase() : '';
  if (!trimmed) {
    return false;
  }
  return (
    trimmed === 'about:blank' ||
    trimmed.startsWith('about:srcdoc') ||
    trimmed.startsWith('data:text/html')
  );
}

export const DOCUMENT_VAULT_LIST_ROUTE = '/(app)/profile/legal-doc/vault' as const;
export const DOCUMENT_VAULT_DETAIL_ROUTE = '/(app)/profile/legal-doc/vault/[id]' as const;

/**
 * Resolves the safe Expo Router navigation target for viewing a newly issued document
 * in the Document Vault. Navigates to the real document detail screen when a valid ID
 * is present, or safely falls back to the Vault list without fabricating an ID.
 */
export function resolveDocumentVaultRoute(documentId?: string | null): {
  pathname: typeof DOCUMENT_VAULT_DETAIL_ROUTE | typeof DOCUMENT_VAULT_LIST_ROUTE;
  params?: { id: string };
} {
  const trimmedId = typeof documentId === 'string' ? documentId.trim() : '';
  if (trimmedId) {
    return {
      pathname: DOCUMENT_VAULT_DETAIL_ROUTE,
      params: { id: trimmedId },
    };
  }
  return {
    pathname: DOCUMENT_VAULT_LIST_ROUTE,
  };
}

/**
 * Sanitizes raw backend HTML from `GET /documents/:id/html` for safe in-app rendering:
 * - Strips `<script>`, `<iframe>`, `<object>`, `<embed>`, `<applet>`, `<form>`, and `<meta http-equiv="refresh">`
 * - Strips inline `on*` event attributes (`onclick`, `onload`, `onerror`, etc.)
 * - Neutralizes `javascript:`, `vbscript:`, and `<a href="...">` navigation links
 * - Injects mobile viewport scaling, responsive table horizontal scrolling, and hides `.screen-toolbar`
 */
export function sanitizeDocumentHtmlForPreview(rawHtml: string): string {
  const trimmed = typeof rawHtml === 'string' ? rawHtml.trim() : '';
  if (!trimmed) {
    return '';
  }

  let sanitized = trimmed
    // Remove script tags and their contents
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<script\b[^>]*\/?>/gi, '')
    // Remove potentially dangerous embedded contexts or forms
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<iframe\b[^>]*\/?>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/<embed\b[^>]*\/?>/gi, '')
    .replace(/<applet\b[^<]*(?:(?!<\/applet>)<[^<]*)*<\/applet>/gi, '')
    .replace(/<form\b[^<]*(?:(?!<\/form>)<[^<]*)*<\/form>/gi, '')
    .replace(/<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/gi, '')
    // Strip inline event handlers like onclick="window.print()" or onerror="..."
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Neutralize javascript: and vbscript: URLs in href/src
    .replace(/(href|src|action)\s*=\s*["']?\s*(?:javascript|vbscript|file):[^"'\s>]*/gi, '$1="#"')
    // Neutralize anchor hrefs so tapping inside preview does not navigate to unauthenticated API URLs
    .replace(/<a\b([^>]*?)\bhref\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)([^>]*)>/gi, '<a$1href="about:blank"$2>')
    // Wrap tables in a scrollable container so wide A4 checklists never clip horizontally on narrow phones
    .replace(/<table\b/gi, '<div class="taprent-table-scroll"><table')
    .replace(/<\/table>/gi, '</table></div>');

  const previewSafetyStyles = `
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=4.0, user-scalable=yes">
<style id="taprent-mobile-preview-override">
  .screen-toolbar { display: none !important; }
  html, body {
    box-sizing: border-box;
    max-width: 100%;
  }
  *, *::before, *::after {
    box-sizing: border-box;
  }
  body {
    padding: 12px !important;
    margin: 0 !important;
    -webkit-text-size-adjust: 100%;
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch;
  }
  .notice-container, .page, .container, .sheet, .document-wrapper {
    margin: 0 auto !important;
    max-width: 100% !important;
  }
  .taprent-table-scroll {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    margin-bottom: 12px;
  }
  table {
    border-collapse: collapse;
    min-width: 100%;
  }
  th, td {
    word-break: break-word;
    overflow-wrap: break-word;
  }
  img {
    max-width: 100% !important;
    height: auto !important;
  }
  a {
    pointer-events: none !important;
    cursor: default !important;
  }
</style>`;

  if (/<\/head>/i.test(sanitized)) {
    sanitized = sanitized.replace(/<\/head>/i, `${previewSafetyStyles}</head>`);
  } else if (/<body\b[^>]*>/i.test(sanitized)) {
    sanitized = sanitized.replace(/<body\b[^>]*>/i, (match) => `${previewSafetyStyles}${match}`);
  } else {
    sanitized = `<!DOCTYPE html><html><head><meta charset="UTF-8">${previewSafetyStyles}</head><body>${sanitized}</body></html>`;
  }

  return sanitized;
}

/**
 * Validates raw HTML returned by `GET /documents/:id/html` and prepares it for safe rendering.
 * Never fabricates HTML from document metadata.
 */
export function validateHtmlPreviewResponse(rawHtml?: string | null): {
  valid: boolean;
  sanitizedHtml: string;
  errorMessage: string | null;
} {
  const trimmed = typeof rawHtml === 'string' ? rawHtml.trim() : '';
  if (!trimmed) {
    return {
      valid: false,
      sanitizedHtml: '',
      errorMessage: 'The server returned an empty HTML preview for this document.',
    };
  }

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      const apiError =
        typeof parsed.error === 'string'
          ? parsed.error
          : typeof parsed.message === 'string'
            ? parsed.message
            : 'Unable to load document HTML preview.';
      return {
        valid: false,
        sanitizedHtml: '',
        errorMessage: apiError,
      };
    } catch {
      // Not valid JSON; proceed with HTML sanitization
    }
  }

  const sanitizedHtml = sanitizeDocumentHtmlForPreview(trimmed);
  if (!sanitizedHtml.trim()) {
    return {
      valid: false,
      sanitizedHtml: '',
      errorMessage: 'The document HTML preview could not be rendered safely.',
    };
  }

  return {
    valid: true,
    sanitizedHtml,
    errorMessage: null,
  };
}

/**
 * Builds a clean, deterministic `.pdf` filename for a vaulted document.
 */
export function buildVaultDocumentPdfFilename(
  documentId: string,
  documentNumber?: string | null
): string {
  const rawIdentifier =
    typeof documentNumber === 'string' && documentNumber.trim().length > 0
      ? documentNumber.trim()
      : typeof documentId === 'string' && documentId.trim().length > 0
        ? documentId.trim()
        : 'Document';

  const safeSlug = rawIdentifier
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);

  return `TapRent-${safeSlug || 'Document'}.pdf`;
}

/**
 * Downloads the authenticated binary PDF for `GET /documents/:id/pdf` via the T17 helper,
 * validates the `%PDF-` header, and saves it to the local app document directory outside Redux state.
 */
export async function downloadAndSaveVaultDocumentPdf(
  documentId: string,
  options?: {
    documentNumber?: string | null;
    token?: string | null;
  }
): Promise<SavedVaultDocumentPdfResult> {
  const trimmedId = typeof documentId === 'string' ? documentId.trim() : '';
  if (!trimmedId) {
    throw new Error('Document ID is required before downloading a PDF.');
  }

  const binaryResult = await fetchDocumentPdfBinary(
    trimmedId,
    options?.token ? { token: options.token } : undefined
  );

  if (!(binaryResult.bytes instanceof Uint8Array) || binaryResult.bytes.byteLength === 0) {
    throw new Error('Received an empty PDF response from the server.');
  }

  if (!hasValidPdfSignature(binaryResult.bytes)) {
    throw new Error('The downloaded file does not have a valid PDF header.');
  }

  const fileName = buildVaultDocumentPdfFilename(trimmedId, options?.documentNumber);
  const { File, Paths } = await import('expo-file-system');
  const targetFile = new File(Paths.document, fileName);

  if (targetFile.exists) {
    targetFile.delete();
  }
  targetFile.create({ intermediates: true, overwrite: true });
  targetFile.write(binaryResult.bytes);

  return {
    fileUri: targetFile.uri,
    fileName,
    byteLength: binaryResult.byteLength,
    contentType: binaryResult.contentType,
  };
}

/**
 * Exports or shares a previously saved local Document Vault PDF file on iOS or Android.
 */
export async function exportSavedVaultDocumentPdf(
  fileUri: string,
  fileName?: string
): Promise<'shared' | 'saved' | 'dismissed'> {
  const trimmedUri = typeof fileUri === 'string' ? fileUri.trim() : '';
  if (!trimmedUri) {
    throw new Error('No saved PDF file is available to export.');
  }

  if (Platform.OS === 'ios') {
    const shareResult = await Share.share({
      url: trimmedUri,
      title: fileName || 'TapRent Official Document PDF',
    });
    return shareResult.action === Share.dismissedAction ? 'dismissed' : 'shared';
  }

  const { Directory, File } = await import('expo-file-system');
  const sourceFile = new File(trimmedUri);
  if (!sourceFile.exists) {
    throw new Error('The local PDF file could not be found. Please download it again.');
  }

  const pickedDirectory = await Directory.pickDirectoryAsync();
  const exportFileName =
    typeof fileName === 'string' && fileName.trim().endsWith('.pdf')
      ? fileName.trim()
      : `TapRent-Document-${Date.now()}.pdf`;
  const destinationFile = pickedDirectory.createFile(exportFileName, 'application/pdf');
  const bytes = await sourceFile.bytes();
  destinationFile.write(bytes);
  return 'saved';
}
