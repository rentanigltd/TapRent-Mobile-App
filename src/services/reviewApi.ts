import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  CheckEligibilityParams,
  CreateReviewPayload,
  FlagReviewPayload,
  GetReviewsParams,
  RespondToReviewPayload,
  Review,
  ReviewEligibilityData,
  ReviewsListData,
  UpdateReviewPayload,
} from '@/types/review';

export const reviewApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // GET /reviews/{target_type}/{target_id}
    getReviews: builder.query<ApiResponse<ReviewsListData>, GetReviewsParams>({
      query: ({ targetType, targetId, page, limit }) => {
        const queryParams = new URLSearchParams();
        if (typeof page === 'number') queryParams.append('page', String(page));
        if (typeof limit === 'number') queryParams.append('limit', String(limit));
        const qs = queryParams.toString();
        return `/reviews/${targetType}/${targetId}${qs ? `?${qs}` : ''}`;
      },
      providesTags: (_result, _error, { targetType, targetId }) => [
        { type: 'Reviews', id: `${targetType}-${targetId}` },
        'Reviews',
      ],
    }),

    // GET /reviews/{review_id}
    getReviewById: builder.query<ApiResponse<Review>, string>({
      query: (reviewId) => `/reviews/${reviewId}`,
      providesTags: (_result, _error, reviewId) => [
        { type: 'Reviews', id: reviewId },
      ],
    }),

    // GET /reviews/eligibility?target_type=X&target_id=Y
    checkReviewEligibility: builder.query<ApiResponse<ReviewEligibilityData>, CheckEligibilityParams>({
      query: ({ targetType, targetId }) => ({
        url: '/reviews/eligibility',
        params: {
          target_type: targetType,
          target_id: targetId,
        },
      }),
      providesTags: (_result, _error, { targetType, targetId }) => [
        { type: 'Reviews', id: `eligibility-${targetType}-${targetId}` },
        'Reviews',
      ],
    }),

    // POST /reviews
    createReview: builder.mutation<ApiResponse<Review>, CreateReviewPayload>({
      query: (body) => ({
        url: '/reviews',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Reviews', 'Properties', 'Agent', 'Landlord', 'ServiceProvider', 'User'],
    }),

    // PATCH /reviews/{review_id}
    updateReview: builder.mutation<ApiResponse<Review>, UpdateReviewPayload>({
      query: ({ reviewId, ...body }) => ({
        url: `/reviews/${reviewId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Reviews', 'Properties', 'Agent', 'Landlord', 'ServiceProvider', 'User'],
    }),

    // DELETE /reviews/{review_id}
    deleteReview: builder.mutation<ApiResponse<void>, string>({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Reviews', 'Properties', 'Agent', 'Landlord', 'ServiceProvider', 'User'],
    }),

    // POST /reviews/{review_id}/flag
    flagReview: builder.mutation<ApiResponse<void>, FlagReviewPayload>({
      query: ({ reviewId, reason }) => ({
        url: `/reviews/${reviewId}/flag`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['Reviews'],
    }),

    // POST /reviews/{review_id}/response
    respondToReview: builder.mutation<ApiResponse<void>, RespondToReviewPayload>({
      query: ({ reviewId, response_text }) => ({
        url: `/reviews/${reviewId}/response`,
        method: 'POST',
        body: { response_text },
      }),
      invalidatesTags: ['Reviews', 'Properties', 'Agent', 'Landlord', 'ServiceProvider'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetReviewsQuery,
  useGetReviewByIdQuery,
  useCheckReviewEligibilityQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useFlagReviewMutation,
  useRespondToReviewMutation,
} = reviewApi;
