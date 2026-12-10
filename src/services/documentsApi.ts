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
  fetchBlankGuarantorFormPdfBinary,
  fetchBlankPropertyInventoryPdfBinary,
  fetchDocumentPdfBinary,
  hasValidPdfSignature,
} from '@/services/documents/pdfClient';
import {
  buildBlankGuarantorFormPdfUrl,
  buildBlankPropertyInventoryPdfUrl,
  buildDocumentByIdUrl,
  buildDocumentHtmlUrl,
  buildDocumentPdfUrl,
  buildListDocumentsUrl,
  encodeDocumentId,
  isValidDocumentIsoDate,
  sanitizeGuarantorFormPayload,
  VALID_PROPERTY_INVENTORY_INSPECTION_TYPES,
  VALID_RENT_RECEIPT_PAYMENT_METHODS,
  validatePropertyInventoryPayload,
  validateRentReceiptPayload,
  validateTenancyAgreementPayload,
  validateNoticeToQuitPayload,
  validateNoticeOfOwnersIntentionPayload,
  validateFinalNoticeToVacatePayload,
} from '@/services/documents/urlsAndValidation';
import { ApiResponse } from '@/types/authApi';
import {
  DocumentDetailResponse,
  DocumentPdfMetadataResult,
  FinalNoticeToVacateDocumentContent,
  FinalNoticeToVacateGenerationResponse,
  GenerateFinalNoticeToVacateRequest,
  GenerateGuarantorFormRequest,
  GenerateNoticeOfOwnersIntentionRequest,
  GenerateNoticeToQuitRequest,
  GeneratePropertyInventoryRequest,
  GenerateRentReceiptRequest,
  GenerateTenancyAgreementRequest,
  GuarantorFormDocumentContent,
  GuarantorFormGenerationResponse,
  LegalDocPricingQuote,
  ListDocumentsParams,
  ListDocumentsResponse,
  NoticeOfOwnersIntentionDocumentContent,
  NoticeOfOwnersIntentionGenerationResponse,
  NoticeToQuitDocumentContent,
  NoticeToQuitGenerationResponse,
  PropertyInventoryDocumentContent,
  PropertyInventoryGenerationResponse,
  RentReceiptDocumentContent,
  RentReceiptGenerationResponse,
  TenancyAgreementDocumentContent,
  TenancyAgreementGenerationResponse,
} from '@/types/documents';

export {
  buildBlankGuarantorFormPdfUrl,
  buildBlankPropertyInventoryPdfUrl,
  buildDocumentByIdUrl,
  buildDocumentHtmlUrl,
  buildDocumentPdfUrl,
  buildListDocumentsUrl,
  DocumentVaultPdfError,
  encodeDocumentId,
  extractDocumentVaultErrorMessage,
  fetchAuthenticatedPdfBinary,
  fetchBlankGuarantorFormPdfBinary,
  fetchBlankPropertyInventoryPdfBinary,
  fetchDocumentPdfBinary,
  handleDocumentHtmlResponse,
  hasValidPdfSignature,
  isValidDocumentIsoDate,
  normalizeDocumentDetailResponse,
  normalizeDocumentListResponse,
  normalizeVaultDocument,
  sanitizeGuarantorFormPayload,
  VALID_PROPERTY_INVENTORY_INSPECTION_TYPES,
  VALID_RENT_RECEIPT_PAYMENT_METHODS,
  validatePropertyInventoryPayload,
  validateRentReceiptPayload,
  validateTenancyAgreementPayload,
  validateNoticeToQuitPayload,
  validateNoticeOfOwnersIntentionPayload,
  validateFinalNoticeToVacatePayload,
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

    /**
     * H. `GET /documents/guarantor-form/blank-pdf` — Public/direct blank guarantor form PDF retrieval (₦0.00).
     * Delivers binary bytes via `onBinaryReceived` or `fetchBlankGuarantorFormPdfBinary` and
     * stores only lightweight metadata (`DocumentPdfMetadataResult`) with `keepUnusedDataFor: 0`.
     */
    getBlankGuarantorFormPdf: builder.query<
      DocumentPdfMetadataResult,
      AuthenticatedPdfFetchOptions | void
    >({
      queryFn: async (arg, queryApi) => {
        const opts: AuthenticatedPdfFetchOptions = arg || {};
        const state = queryApi.getState() as { auth?: { token?: string | null } };
        const stateToken = opts.token ?? state.auth?.token ?? null;

        try {
          const binaryResult = await fetchBlankGuarantorFormPdfBinary({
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
            'Failed to download blank guarantor form PDF.'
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
     * I. `POST /documents/guarantor-form` — Generate a free (`₦0.00`) vaulted Tenant Guarantor Form.
     * Immediately receives status `issued` without billing credits or legal review.
     */
    generateGuarantorForm: builder.mutation<
      GuarantorFormGenerationResponse,
      GenerateGuarantorFormRequest | void
    >({
      query: (payload) => ({
        url: '/documents/guarantor-form',
        method: 'POST',
        body: sanitizeGuarantorFormPayload(payload || undefined),
      }),
      transformResponse: (response: unknown) =>
        normalizeDocumentDetailResponse<GuarantorFormDocumentContent>(response),
      invalidatesTags: (result) =>
        result ? [{ type: 'Documents', id: 'LIST' }, 'Documents'] : [],
    }),

    /**
     * `GET /documents/pricing` — Live pay-as-you-go split fee quote by document type & state.
     */
    getDocumentPricing: builder.query<
      ApiResponse<LegalDocPricingQuote>,
      { document_type: string; state?: string }
    >({
      query: ({ document_type, state }) => ({
        url: '/documents/pricing',
        method: 'GET',
        params: {
          document_type,
          ...(state ? { state } : {}),
        },
      }),
    }),

    /**
     * J. `POST /documents/tenancy-agreement` — Issue a tenancy-linked (Mode A) or offline (Mode B) residential tenancy agreement.
     * Pay-as-you-go: charges split legal_fee + platform_convenience_fee via wallet or Paystack.
     */
    generateTenancyAgreement: builder.mutation<
      TenancyAgreementGenerationResponse,
      GenerateTenancyAgreementRequest
    >({
      query: (payload) => {
        validateTenancyAgreementPayload(payload);
        return {
          url: '/documents/tenancy-agreement',
          method: 'POST',
          body: payload,
        };
      },
      transformResponse: (response: unknown) =>
        normalizeDocumentDetailResponse<TenancyAgreementDocumentContent>(response),
      invalidatesTags: (result) =>
        result ? [{ type: 'Documents', id: 'LIST' }, 'Documents', 'Billing', 'Wallet'] : [],
    }),

    /**
     * K. `POST /documents/notice-to-quit` — Issue a Notice to Quit (Mode A tenancy-linked or Mode B manual).
     * Pay-as-you-go: charges split legal_fee + platform_convenience_fee via wallet or Paystack.
     * Portal ID: '3'.
     */
    generateNoticeToQuit: builder.mutation<
      NoticeToQuitGenerationResponse,
      GenerateNoticeToQuitRequest
    >({
      query: (payload) => {
        validateNoticeToQuitPayload(payload);
        return {
          url: '/documents/notice-to-quit',
          method: 'POST',
          body: payload,
        };
      },
      transformResponse: (response: unknown) =>
        normalizeDocumentDetailResponse<NoticeToQuitDocumentContent>(response),
      invalidatesTags: (result) =>
        result ? [{ type: 'Documents', id: 'LIST' }, 'Documents', 'Billing', 'Wallet'] : [],
    }),

    /**
     * L. `POST /documents/notice-of-owners-intention` — Issue a Notice of Owner's Intention (Mode A or Mode B).
     * Pay-as-you-go: charges split legal_fee + platform_convenience_fee via wallet or Paystack.
     * Portal ID: '4'.
     */
    generateNoticeOfOwnersIntention: builder.mutation<
      NoticeOfOwnersIntentionGenerationResponse,
      GenerateNoticeOfOwnersIntentionRequest
    >({
      query: (payload) => {
        validateNoticeOfOwnersIntentionPayload(payload);
        return {
          url: '/documents/notice-of-owners-intention',
          method: 'POST',
          body: payload,
        };
      },
      transformResponse: (response: unknown) =>
        normalizeDocumentDetailResponse<NoticeOfOwnersIntentionDocumentContent>(response),
      invalidatesTags: (result) =>
        result ? [{ type: 'Documents', id: 'LIST' }, 'Documents', 'Billing', 'Wallet'] : [],
    }),

    /**
     * M. `POST /documents/final-notice-to-vacate` — Issue a Final Notice to Vacate Premises (Portal ID: '8').
     * Supports Mode A (tenancy-linked) and Mode B (manual offline).
     * Pay-as-you-go: charges split legal_fee + platform_convenience_fee via wallet or Paystack.
     */
    generateFinalNoticeToVacate: builder.mutation<
      FinalNoticeToVacateGenerationResponse,
      GenerateFinalNoticeToVacateRequest
    >({
      query: (payload) => {
        validateFinalNoticeToVacatePayload(payload);
        return {
          url: '/documents/final-notice-to-vacate',
          method: 'POST',
          body: payload,
        };
      },
      transformResponse: (response: unknown) =>
        normalizeDocumentDetailResponse<FinalNoticeToVacateDocumentContent>(response),
      invalidatesTags: (result) =>
        result ? [{ type: 'Documents', id: 'LIST' }, 'Documents', 'Billing', 'Wallet'] : [],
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
  useGetBlankGuarantorFormPdfQuery,
  useLazyGetBlankGuarantorFormPdfQuery,
  useGenerateGuarantorFormMutation,
  useGetDocumentPricingQuery,
  useLazyGetDocumentPricingQuery,
  useGenerateTenancyAgreementMutation,
  useGenerateNoticeToQuitMutation,
  useGenerateNoticeOfOwnersIntentionMutation,
  useGenerateFinalNoticeToVacateMutation,
} = documentsApi;

// Alias for callers expecting `useIssueRentReceiptMutation`
export const useIssueRentReceiptMutation = useGenerateRentReceiptMutation;
