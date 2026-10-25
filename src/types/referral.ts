export type RewardStatus = 'disbursed' | 'pending' | string;
export type ReferralStatus = 'qualified' | 'pending' | string;

export interface Referral {
  id: string;
  referred_user_name: string;
  referred_user_avatar: string | null;
  referral_status: ReferralStatus;
  joined_at: string;
  qualified_at: string | null;
  reward_amount: number;
  reward_status: RewardStatus;
  currency: string;
  // Backward compatibility
  status?: string;
  created_at?: string;
}

export type ReferralItem = Referral;

export interface ReferralSummary {
  currency: string;
  pending_count: number;
  qualified_count: number;
  total_referrals: number;
  total_reward_disbursed: number;
}

export interface ReferralPagination {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface UserReferralsData {
  referral_code: string;
  referrals: Referral[];
  summary: ReferralSummary;
  pagination?: ReferralPagination;
}

export interface ReferralResponse {
  success: boolean;
  message: string;
  data: UserReferralsData;
}

