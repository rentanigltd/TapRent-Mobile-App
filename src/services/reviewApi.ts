import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  CheckEligibilityParams,
  CreateReviewPayload,
  GetReviewsParams,
  Review,
  ReviewEligibilityData,
  ReviewsListData,
  UpdateReviewPayload,
} from '@/types/review';

export const reviewApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // GET /reviews/{target_type}/{target_id}
    getReviews: builder.query<ApiResponse<ReviewsListData>, GetReviewsParams>({
      query: ({ targetType, targetId }) => `/reviews/${targetType}/${targetId}`,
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
    }),

    // POST /reviews
    createReview: builder.mutation<ApiResponse<Review>, CreateReviewPayload>({
      query: (body) => ({
        url: '/reviews',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Reviews'],
    }),

    // PATCH /reviews/{review_id}
    updateReview: builder.mutation<ApiResponse<Review>, UpdateReviewPayload>({
      query: ({ reviewId, ...body }) => ({
        url: `/reviews/${reviewId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Reviews'],
    }),

    // DELETE /reviews/{review_id}
    deleteReview: builder.mutation<ApiResponse<void>, string>({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Reviews'],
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
} = reviewApi;
