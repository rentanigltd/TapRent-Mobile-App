export interface ReferralSummary {
  total_referrals: number;
  pending_count: number;
  qualified_count: number;
  total_reward_disbursed: number;
  currency: string;
}

export interface ReferralItem {
  id: string;
  referred_user_name?: string;
  status: string;
  reward_amount?: number;
  created_at?: string;
}

export interface ReferralPagination {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface UserReferralsData {
  referral_code: string;
  summary: ReferralSummary;
  referrals: ReferralItem[];
  pagination?: ReferralPagination;
}
