import { api } from '@/services/api';
import {
  extractDocumentVaultErrorMessage,
  handleDocumentHtmlResponse,
  normalizeDocumentDetailResponse,
  normalizeDocumentListResponse,
  normalizeVaultDocument,
} from '@/services/documents/normalizers';
import {
  AuthenticatedPdfFetchOptions,
  DocumentVaultPdfError,
  fetchAuthenticatedPdfBinary,
  fetchBlankPropertyInventoryPdfBinary,
  fetchDocumentPdfBinary,
  hasValidPdfSignature,
} from '@/services/documents/pdfClient';
import {
  buildBlankPropertyInventoryPdfUrl,
  buildDocumentByIdUrl,
  buildDocumentHtmlUrl,
  buildDocumentPdfUrl,
  buildListDocumentsUrl,
  encodeDocumentId,
  isValidDocumentIsoDate,
  VALID_PROPERTY_INVENTORY_INSPECTION_TYPES,
  VALID_RENT_RECEIPT_PAYMENT_METHODS,
  validatePropertyInventoryPayload,
  validateRentReceiptPayload,
} from '@/services/documents/urlsAndValidation';
import {
  DocumentDetailResponse,
  DocumentPdfMetadataResult,
  GeneratePropertyInventoryRequest,
  GenerateRentReceiptRequest,
  ListDocumentsParams,
  ListDocumentsResponse,
  PropertyInventoryDocumentContent,
  PropertyInventoryGenerationResponse,
  RentReceiptDocumentContent,
  RentReceiptGenerationResponse,
} from '@/types/documents';

export {
  buildBlankPropertyInventoryPdfUrl,
  buildDocumentByIdUrl,
  buildDocumentHtmlUrl,
  buildDocumentPdfUrl,
  buildListDocumentsUrl,
  DocumentVaultPdfError,
  encodeDocumentId,
  extractDocumentVaultErrorMessage,
  fetchAuthenticatedPdfBinary,
  fetchBlankPropertyInventoryPdfBinary,
  fetchDocumentPdfBinary,
  handleDocumentHtmlResponse,
  hasValidPdfSignature,
  isValidDocumentIsoDate,
  normalizeDocumentDetailResponse,
  normalizeDocumentListResponse,
  normalizeVaultDocument,
  VALID_PROPERTY_INVENTORY_INSPECTION_TYPES,
  VALID_RENT_RECEIPT_PAYMENT_METHODS,
  validatePropertyInventoryPayload,
  validateRentReceiptPayload,
};
export type { AuthenticatedPdfFetchOptions };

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
