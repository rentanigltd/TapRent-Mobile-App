// Review target types supported by the backend
export type ReviewTargetType = 'listing' | 'agent' | 'service_provider' | 'landlord';

// Single review item (from GET /reviews/{target_type}/{target_id} response)
export interface Review {
  id: string;
  reviewer_id: string;
  reviewer_name: string;
  target_type: ReviewTargetType;
  target_id: string;
  interaction_type: string; // e.g. "completed_inspection"
  interaction_id: string;
  is_verified_interaction: boolean;
  rating: number;
  headline: string;
  review: string;
  response_text?: string;
  responded_at?: string;
  is_flagged: boolean;
  created_at: string;
  updated_at: string;
}

// GET /reviews/{target_type}/{target_id} response data
export interface ReviewsListData {
  target_type: string;
  target_id: string;
  average_rating: number;
  total_reviews: number;
  star_distribution: Record<string, number>; // {"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}
  sub_rating_averages: Record<string, number>;
  reviews: Review[] | null;
  page: number;
  page_size: number;
  total_pages: number;
}

// GET /reviews/eligibility response data
export interface ReviewEligibilityData {
  can_review: boolean;
  interaction_type?: string;
  interaction_id?: string;
  has_reviewed: boolean;
  existing_review_id?: string;
  message: string;
}

// POST /reviews request body
export interface CreateReviewPayload {
  target_type: ReviewTargetType;
  target_id: string;
  rating: number;
  headline: string;
  review: string;
  sub_ratings?: Record<string, number>;
}

// PATCH /reviews/{id} request body
export interface UpdateReviewPayload {
  reviewId: string;
  rating?: number;
  headline?: string;
  review?: string;
  sub_ratings?: Record<string, number>;
}

// POST /reviews/{id}/flag request body
export interface FlagReviewPayload {
  reviewId: string;
  reason: string;
}

// POST /reviews/{id}/response request body
export interface RespondToReviewPayload {
  reviewId: string;
  response_text: string;
}

// Query params for fetching reviews (supports backend pagination)
export interface GetReviewsParams {
  targetType: ReviewTargetType;
  targetId: string;
  page?: number;
  limit?: number;
}

// Query params for eligibility check
export interface CheckEligibilityParams {
  targetType: ReviewTargetType;
  targetId: string;
}
