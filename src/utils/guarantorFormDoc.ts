import {
  extractDocumentVaultErrorMessage,
  fetchBlankGuarantorFormPdfBinary,
  hasValidPdfSignature,
  sanitizeGuarantorFormPayload,
} from '@/services/documentsApi';
import {
  GenerateGuarantorFormRequest,
  GuarantorFormDocumentContent,
  GuarantorFormGenerationResponse,
} from '@/types/documents';
import {
  defaultExpoPdfFileWriter,
  DownloadAndSaveBlankPdfOptions,
  exportSavedBlankPdfToUser,
  SavedBlankInventoryPdfResult,
} from '@/utils/propertyInventoryForm';
import { isLandlordOrAgentRole, isTenantRole } from '@/utils/roles';

export type GuarantorFormVaultMode = 'blank' | 'prefilled';

export interface GuarantorFormDocValues {
  mode: GuarantorFormVaultMode;
  tenancyId: string;
  applicationId: string;
  propertyAddress: string;
  unitNumber: string;
  tenantName: string;
  tenantPhone: string;
  tenantEmail: string;
  landlordName: string;
}

export const INITIAL_GUARANTOR_FORM_DOC_VALUES: GuarantorFormDocValues = {
  mode: 'blank',
  tenancyId: '',
  applicationId: '',
  propertyAddress: '',
  unitNumber: '',
  tenantName: '',
  tenantPhone: '',
  tenantEmail: '',
  landlordName: '',
};

/**
 * Supported mobile roles for Tenant Guarantor Form (`POST /documents/guarantor-form`):
 * Tenant, Landlord, and Agent. Service Provider, Admin, and Legal Practitioner are excluded.
 */
export function isEligibleForGuarantorFormRole(accountType?: string | null): boolean {
  return isTenantRole(accountType) || isLandlordOrAgentRole(accountType);
}

/**
 * Builds the `POST /documents/guarantor-form` request payload from form values.
 * All fields are optional; blank mode sends `is_blank: true` (plus optional references if supplied).
 */
export function buildGuarantorFormPayload(
  values: GuarantorFormDocValues
): GenerateGuarantorFormRequest {
  if (values.mode === 'blank') {
    return sanitizeGuarantorFormPayload({
      tenancy_id: values.tenancyId,
      application_id: values.applicationId,
      is_blank: true,
    });
  }

  return sanitizeGuarantorFormPayload({
    tenancy_id: values.tenancyId,
    application_id: values.applicationId,
    property_address: values.propertyAddress,
    unit_number: values.unitNumber,
    tenant_name: values.tenantName,
    tenant_phone: values.tenantPhone,
    tenant_email: values.tenantEmail,
    landlord_name: values.landlordName,
    is_blank: false,
  });
}

/**
 * Verifies that the backend returned a confirmed `issued` `guarantor_form` Vault record.
 */
export function isConfirmedIssuedGuarantorFormResponse(
  response: unknown
): response is GuarantorFormGenerationResponse {
  if (!response || typeof response !== 'object') {
    return false;
  }
  const envelope = response as {
    success?: unknown;
    data?: {
      id?: unknown;
      document_type?: unknown;
      status?: unknown;
    };
  };

  if (envelope.success !== true || !envelope.data || typeof envelope.data !== 'object') {
    return false;
  }

  const { id, document_type, status } = envelope.data;
  return (
    typeof id === 'string' &&
    id.trim().length > 0 &&
    document_type === 'guarantor_form' &&
    status === 'issued'
  );
}

/**
 * Extracts a safe, user-friendly error message from Guarantor Form API or PDF errors.
 */
export function extractGuarantorFormError(
  err: unknown,
  fallback = 'Unable to process Tenant Guarantor Form request.'
): string {
  return extractDocumentVaultErrorMessage(err, fallback);
}

function sanitizeGuarantorPdfFileName(fileName: string): string {
  const cleaned = fileName
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, '-');
  if (!cleaned) {
    return 'guarantor-form-blank.pdf';
  }
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

/**
 * Downloads the free blank printable 2-page A4 Tenant Guarantor Form PDF from
 * `GET /documents/guarantor-form/blank-pdf`, validates the `%PDF-` signature,
 * and saves it to persistent device storage without creating a Vault entry.
 */
export async function downloadAndSaveBlankGuarantorPdf(
  options: DownloadAndSaveBlankPdfOptions = {}
): Promise<{
  savedFile: SavedBlankInventoryPdfResult;
  bytes: Uint8Array;
}> {
  const { fileWriter = defaultExpoPdfFileWriter, ...fetchOptions } = options;
  const binaryResult = await fetchBlankGuarantorFormPdfBinary(fetchOptions);

  if (!binaryResult || !(binaryResult.bytes instanceof Uint8Array) || binaryResult.byteLength <= 0) {
    throw new Error('Received empty PDF response from server.');
  }

  if (!hasValidPdfSignature(binaryResult.bytes)) {
    throw new Error('Invalid PDF document received from server (missing %PDF- signature).');
  }

  const fileName = sanitizeGuarantorPdfFileName(
    binaryResult.fileName || 'guarantor-form-blank.pdf'
  );
  const writeOutcome = await fileWriter.writePdfBytes(fileName, binaryResult.bytes);

  if (!writeOutcome || !writeOutcome.uri || writeOutcome.byteLength <= 0) {
    throw new Error('Failed to write PDF file to device storage.');
  }

  return {
    savedFile: {
      fileName,
      uri: writeOutcome.uri,
      byteLength: writeOutcome.byteLength,
      contentType: binaryResult.contentType || 'application/pdf',
      savedAt: new Date().toISOString(),
    },
    bytes: binaryResult.bytes,
  };
}

export { exportSavedBlankPdfToUser };
export type { GuarantorFormDocumentContent, SavedBlankInventoryPdfResult };

