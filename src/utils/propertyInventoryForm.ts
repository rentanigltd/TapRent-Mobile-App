import {
  AuthenticatedPdfFetchOptions,
  extractDocumentVaultErrorMessage,
  fetchBlankPropertyInventoryPdfBinary,
  hasValidPdfSignature,
} from '@/services/documentsApi';
import {
  BlankPropertyInventoryRequest,
  GeneratePropertyInventoryRequest,
  PrefilledPropertyInventoryRequest,
  PropertyInventoryDocumentContent,
  PropertyInventoryGenerationResponse,
  PropertyInventoryInspectionType,
  VaultDocument,
} from '@/types/documents';
import { getTodayIsoDate, isValidIsoDate, parseStrictIsoDate } from '@/utils/rentReceiptForm';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform, Share } from 'react-native';

export { getTodayIsoDate, isValidIsoDate, parseStrictIsoDate };

export type PropertyInventoryGenerationMode = 'tenancy' | 'blank';

export interface InspectionTypeOption {
  label: string;
  value: PropertyInventoryInspectionType;
  description: string;
}

export const PROPERTY_INVENTORY_INSPECTION_TYPE_OPTIONS: readonly InspectionTypeOption[] = [
  {
    label: 'Move-In',
    value: 'move_in',
    description: 'Record baseline condition at start of tenancy',
  },
  {
    label: 'Move-Out',
    value: 'move_out',
    description: 'Assess condition at end of tenancy',
  },
  {
    label: 'Routine',
    value: 'routine',
    description: 'Periodic mid-tenancy inspection check',
  },
] as const;

export const ELIGIBLE_PROPERTY_INVENTORY_ROLES = ['Landlord', 'Agent'] as const;

export function isEligibleForPropertyInventoryRole(accountType?: string | null): boolean {
  const normalized = (accountType || '').trim().toLowerCase();
  return normalized === 'landlord' || normalized === 'agent';
}

/**
 * Maps UI labels or enum strings to the exact backend `inspection_type` enum
 * required by `POST /documents/property-inventory` (`move_in` | `move_out` | `routine`).
 */
export function mapInspectionTypeToApi(rawType: string): PropertyInventoryInspectionType {
  const normalized = (rawType || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (normalized === 'move_in' || normalized === 'movein') return 'move_in';
  if (normalized === 'move_out' || normalized === 'moveout') return 'move_out';
  if (normalized === 'routine') return 'routine';
  throw new Error(
    `Unsupported inspection type "${rawType}". Expected move_in, move_out, or routine.`
  );
}

export function formatInspectionTypeLabel(type?: string | null): string {
  const normalized = (type || '').trim().toLowerCase();
  if (normalized === 'move_in') return 'Move-In Inspection';
  if (normalized === 'move_out') return 'Move-Out Inspection';
  if (normalized === 'routine') return 'Routine Inspection';
  return type ? String(type) : 'Standard Inspection';
}

export interface PropertyInventoryFormValues {
  mode: PropertyInventoryGenerationMode;
  // Mode A — Tenancy-linked
  tenancyId: string;
  // Shared / Mode-specific inspection metadata
  inspectionType: string;
  inspectionDate: string;
  unitNumber: string;
  // Mode B — Optional blank header fields documented in TapRent.postman_collection.json
  propertyId: string;
  tenantId: string;
  propertyAddress: string;
  tenantName: string;
  landlordName: string;
}

export type PropertyInventoryFieldErrors = Partial<
  Record<keyof PropertyInventoryFormValues, string>
>;

export interface PropertyInventoryValidationResult {
  valid: boolean;
  errors: PropertyInventoryFieldErrors;
  payload?: GeneratePropertyInventoryRequest;
}

/**
 * Validates form values and builds the exact `POST /documents/property-inventory` payload
 * for either Mode A (Tenancy-linked, `is_blank: false`) or Mode B (Blank template, `is_blank: true`).
 *
 * Strictly isolates mode fields so switching between Tenancy-linked and Blank mode never
 * leaks incompatible fields (`tenancy_id` never appears in Blank mode; manual property/tenant
 * header fields never appear in Tenancy-linked mode).
 */
export function buildAndValidatePropertyInventoryPayload(
  values: PropertyInventoryFormValues
): PropertyInventoryValidationResult {
  const errors: PropertyInventoryFieldErrors = {};

  const rawInspectionType = (values.inspectionType || '').trim();
  const rawInspectionDate = (values.inspectionDate || '').trim();
  const unitNumber = (values.unitNumber || '').trim();

  if (values.mode === 'tenancy') {
    const tenancyId = (values.tenancyId || '').trim();
    if (!tenancyId) {
      errors.tenancyId = 'Please select an active tenancy.';
    }

    let mappedInspectionType: PropertyInventoryInspectionType | null = null;
    if (!rawInspectionType) {
      errors.inspectionType = 'Inspection type is required.';
    } else {
      try {
        mappedInspectionType = mapInspectionTypeToApi(rawInspectionType);
      } catch {
        errors.inspectionType =
          'Select a valid inspection type (Move-In, Move-Out, or Routine).';
      }
    }

    if (!rawInspectionDate) {
      errors.inspectionDate = 'Inspection date is required.';
    } else if (!isValidIsoDate(rawInspectionDate)) {
      errors.inspectionDate =
        'Inspection date must be a valid calendar date in YYYY-MM-DD format.';
    }

    if (Object.keys(errors).length > 0 || !mappedInspectionType) {
      return { valid: false, errors };
    }

    const payload: PrefilledPropertyInventoryRequest = {
      tenancy_id: tenancyId,
      inspection_type: mappedInspectionType,
      inspection_date: rawInspectionDate,
      is_blank: false,
    };

    if (unitNumber) {
      payload.unit_number = unitNumber;
    }

    return { valid: true, errors: {}, payload };
  }

  // Mode B — Blank inventory (`is_blank: true`)
  let mappedBlankInspectionType: PropertyInventoryInspectionType | undefined;
  if (rawInspectionType) {
    try {
      mappedBlankInspectionType = mapInspectionTypeToApi(rawInspectionType);
    } catch {
      errors.inspectionType =
        'Select a valid inspection type (Move-In, Move-Out, or Routine).';
    }
  }

  if (rawInspectionDate && !isValidIsoDate(rawInspectionDate)) {
    errors.inspectionDate =
      'Inspection date must be a valid calendar date in YYYY-MM-DD format.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const payload: BlankPropertyInventoryRequest = {
    is_blank: true,
  };

  const propertyId = (values.propertyId || '').trim();
  const tenantId = (values.tenantId || '').trim();
  const propertyAddress = (values.propertyAddress || '').trim();
  const tenantName = (values.tenantName || '').trim();
  const landlordName = (values.landlordName || '').trim();

  if (mappedBlankInspectionType) payload.inspection_type = mappedBlankInspectionType;
  if (rawInspectionDate) payload.inspection_date = rawInspectionDate;
  if (propertyId) payload.property_id = propertyId;
  if (tenantId) payload.tenant_id = tenantId;
  if (propertyAddress) payload.property_address = propertyAddress;
  if (unitNumber) payload.unit_number = unitNumber;
  if (tenantName) payload.tenant_name = tenantName;
  if (landlordName) payload.landlord_name = landlordName;

  return { valid: true, errors: {}, payload };
}

/**
 * Confirms that a `POST /documents/property-inventory` response represents a real,
 * backend-issued Property Inventory document with `status: "issued"`.
 */
export function isConfirmedIssuedInventoryResponse(
  response: unknown
): response is PropertyInventoryGenerationResponse & {
  data: VaultDocument<PropertyInventoryDocumentContent>;
} {
  if (!response || typeof response !== 'object') return false;
  const env = response as Partial<PropertyInventoryGenerationResponse>;
  if (env.success !== true) return false;
  const doc = env.data;
  if (!doc || typeof doc !== 'object') return false;
  if (typeof doc.id !== 'string' || !doc.id.trim()) return false;
  if (typeof doc.document_number !== 'string' || !doc.document_number.trim()) return false;
  if (doc.document_type !== 'property_inventory') return false;
  if (String(doc.status).toLowerCase() !== 'issued') return false;
  return true;
}

/**
 * Extracts a clean user-facing error message from `POST /documents/property-inventory`
 * or `GET /documents/property-inventory/blank-pdf` errors.
 */
export function extractPropertyInventoryError(
  err: unknown,
  fallbackMessage = 'Failed to generate property inventory checklist. Please check your details and try again.'
): string {
  return extractDocumentVaultErrorMessage(err, fallbackMessage);
}

/**
 * Sanitizes a PDF filename so it contains only safe filename characters and ends with `.pdf`.
 */
export function sanitizePdfFileName(rawName?: string | null): string {
  const fallback = 'property-inventory-blank.pdf';
  if (!rawName || typeof rawName !== 'string') return fallback;
  const cleaned = rawName
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_');
  if (!cleaned) return fallback;
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

/**
 * Formats a byte length into a human-readable size label (e.g. "24.5 KB").
 */
export function formatByteSize(byteLength: number): string {
  if (!Number.isFinite(byteLength) || byteLength <= 0) return '0 B';
  if (byteLength < 1024) return `${byteLength} B`;
  const kb = byteLength / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export interface SavedBlankInventoryPdfResult {
  fileName: string;
  uri: string;
  byteLength: number;
  contentType: string;
  savedAt: string;
}

export interface BlankInventoryPdfFileWriter {
  writePdfBytes: (
    fileName: string,
    bytes: Uint8Array
  ) => Promise<{ uri: string; byteLength: number }>;
}

/**
 * Default Expo FileSystem v57 file writer that writes validated `Uint8Array` PDF bytes
 * into `Paths.document` without corrupting binary bytes or logging file paths.
 */
export const defaultExpoPdfFileWriter: BlankInventoryPdfFileWriter = {
  writePdfBytes: async (fileName: string, bytes: Uint8Array) => {
    const safeName = sanitizePdfFileName(fileName);
    const targetFile = new File(Paths.document, safeName);
    targetFile.create({ intermediates: true, overwrite: true });
    targetFile.write(bytes);

    if (!targetFile.exists) {
      throw new Error('Unable to save PDF file to device storage.');
    }

    const writtenSize =
      typeof targetFile.size === 'number' && targetFile.size > 0
        ? targetFile.size
        : bytes.byteLength;

    if (writtenSize <= 0) {
      throw new Error('Saved PDF file was empty on device storage.');
    }

    return {
      uri: targetFile.uri,
      byteLength: writtenSize,
    };
  },
};

export interface DownloadAndSaveBlankPdfOptions extends AuthenticatedPdfFetchOptions {
  fileWriter?: BlankInventoryPdfFileWriter;
}

/**
 * Downloads the blank printable 4-page A4 property inventory checklist PDF from
 * `GET /documents/property-inventory/blank-pdf`, validates the `%PDF-` signature,
 * and saves the binary bytes to persistent app storage (`Paths.document`).
 *
 * Never stores binary PDF bytes in Redux state and never fabricates success when
 * network retrieval, PDF validation, or file-system persistence fails.
 */
export async function downloadAndSaveBlankInventoryPdf(
  options: DownloadAndSaveBlankPdfOptions = {}
): Promise<{
  savedFile: SavedBlankInventoryPdfResult;
  bytes: Uint8Array;
}> {
  const { fileWriter = defaultExpoPdfFileWriter, ...fetchOptions } = options;

  const binaryResult = await fetchBlankPropertyInventoryPdfBinary(fetchOptions);

  if (!binaryResult || !(binaryResult.bytes instanceof Uint8Array) || binaryResult.byteLength <= 0) {
    throw new Error('Received empty PDF response from server.');
  }

  if (!hasValidPdfSignature(binaryResult.bytes)) {
    throw new Error('Invalid PDF document received from server (missing %PDF- signature).');
  }

  const fileName = sanitizePdfFileName(binaryResult.fileName || 'property-inventory-blank.pdf');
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

export interface ExportSavedPdfResult {
  completed: boolean;
  method: 'ios_share_sheet' | 'android_directory_picker';
  message: string;
}

/**
 * Provides device-appropriate user access to the saved Blank Inventory PDF using
 * only dependencies already installed in the project (`react-native` Share on iOS,
 * `expo-file-system` `Directory.pickDirectoryAsync` on Android).
 */
export async function exportSavedBlankPdfToUser(
  savedFile: SavedBlankInventoryPdfResult,
  bytes: Uint8Array
): Promise<ExportSavedPdfResult> {
  if (!savedFile?.uri || !hasValidPdfSignature(bytes)) {
    throw new Error('Valid saved PDF file is required before sharing or exporting.');
  }

  if (Platform.OS === 'ios') {
    const shareRes = await Share.share({
      url: savedFile.uri,
      title: savedFile.fileName,
    });
    if (shareRes.action === Share.dismissedAction) {
      return {
        completed: false,
        method: 'ios_share_sheet',
        message: 'Share sheet dismissed. Your PDF remains saved in app documents.',
      };
    }
    return {
      completed: true,
      method: 'ios_share_sheet',
      message: 'Opened iOS share sheet for the blank inventory PDF.',
    };
  }

  // Android: Use Expo FileSystem v57 Directory.pickDirectoryAsync (Storage Access Framework)
  // so the user can choose a public folder (e.g. Downloads or Documents) and save the PDF.
  const selectedDirectory = await Directory.pickDirectoryAsync();
  const exportedFile = selectedDirectory.createFile(savedFile.fileName, 'application/pdf');
  exportedFile.write(bytes);

  return {
    completed: true,
    method: 'android_directory_picker',
    message: `Saved ${savedFile.fileName} to your selected device folder.`,
  };
}

