import { api } from '@/services/api';
import {
  ApproveLegalDocumentArgs,
  ApproveLegalDocumentResponse,
  DisapproveLegalDocumentArgs,
  DisapproveLegalDocumentResponse,
  LegalDocumentReviewDetailResponse,
  LegalReviewQueueParams,
  LegalReviewQueueResponse,
} from '@/types/legalReview';
import {
  buildLegalDocumentApproveUrl,
  buildLegalDocumentDisapproveUrl,
  buildLegalDocumentReviewDetailUrl,
  buildLegalReviewQueueUrl,
  normalizeLegalDocumentReviewDetailResponse,
  normalizeLegalReviewQueueResponse,
  validateAndBuildApprovePayload,
  validateAndBuildDisapprovePayload,
} from '@/utils/legalReview';

export const legalReviewApi = api.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * `GET /legal/review-queue`
     * Fetches paginated pending/filtered documents in the Legal Review Queue.
     */
    getLegalReviewQueue: builder.query<
      LegalReviewQueueResponse,
      LegalReviewQueueParams | void
    >({
      query: (params) => ({
        url: buildLegalReviewQueueUrl(params),
        method: 'GET',
      }),
      transformResponse: (response: unknown) =>
        normalizeLegalReviewQueueResponse(response),
      providesTags: (result) =>
        result?.data?.queue
          ? [
              ...result.data.queue.map(({ id }) => ({
                type: 'LegalReview' as const,
                id,
              })),
              { type: 'LegalReview' as const, id: 'QUEUE' },
              'LegalReview',
            ]
          : [{ type: 'LegalReview' as const, id: 'QUEUE' }, 'LegalReview'],
    }),

    /**
     * `GET /legal/documents/:id/review`
     * Fetches full document particulars and complete review/audit history.
     */
    getLegalDocumentReviewDetail: builder.query<
      LegalDocumentReviewDetailResponse,
      string
    >({
      query: (id) => ({
        url: buildLegalDocumentReviewDetailUrl(id),
        method: 'GET',
      }),
      transformResponse: (response: unknown) =>
        normalizeLegalDocumentReviewDetailResponse(response),
      providesTags: (_result, _error, id) => [
        { type: 'LegalReview', id },
        'LegalReview',
      ],
    }),

    /**
     * `POST /legal/documents/:id/approve`
     * Endorses the document, embeds lawyer credentials/stamp/signature, and sets status to `issued`.
     */
    approveLegalDocument: builder.mutation<
      ApproveLegalDocumentResponse,
      ApproveLegalDocumentArgs
    >({
      query: ({ id, notes }) => {
        const validation = validateAndBuildApprovePayload(notes);
        return {
          url: buildLegalDocumentApproveUrl(id),
          method: 'POST',
          body: validation.payload,
        };
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'LegalReview', id },
        { type: 'LegalReview', id: 'QUEUE' },
        'LegalReview',
        { type: 'Documents', id },
        { type: 'Documents', id: 'LIST' },
        'Documents',
      ],
    }),

    /**
     * `POST /legal/documents/:id/disapprove`
     * Rejects the document with mandatory `notes` and sets status to `changes_requested`.
     */
    disapproveLegalDocument: builder.mutation<
      DisapproveLegalDocumentResponse,
      DisapproveLegalDocumentArgs
    >({
      query: ({ id, notes }) => {
        const validation = validateAndBuildDisapprovePayload(notes);
        if (!validation.isValid) {
          throw new Error(validation.error || 'Review notes are required.');
        }
        return {
          url: buildLegalDocumentDisapproveUrl(id),
          method: 'POST',
          body: validation.payload,
        };
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'LegalReview', id },
        { type: 'LegalReview', id: 'QUEUE' },
        'LegalReview',
        { type: 'Documents', id },
        { type: 'Documents', id: 'LIST' },
        'Documents',
      ],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetLegalReviewQueueQuery,
  useLazyGetLegalReviewQueueQuery,
  useGetLegalDocumentReviewDetailQuery,
  useLazyGetLegalDocumentReviewDetailQuery,
  useApproveLegalDocumentMutation,
  useDisapproveLegalDocumentMutation,
} = legalReviewApi;

