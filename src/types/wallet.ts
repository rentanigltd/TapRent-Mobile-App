export interface WalletData {
  id: string;
  user_id: string;
  currency: string;
  available_balance: number;
  pending_balance: number;
  escrow_balance: number;
  total_earned: number;
  total_withdrawn: number;
  total_topped_up: number;
  is_frozen: boolean;
  created_at: string;
  updated_at: string;
}

export interface EarningsByCategory {
  inspection_payout: number;
  referral_cashout: number;
  rent_payout: number;
  service_job_payout: number;
}

export interface UserWalletData {
  wallet: WalletData;
  earnings_by_category: EarningsByCategory;
}

export interface TopUpPayload {
  amount: number;
}

export interface TopUpResponse {
  reference: string;
  authorization_url: string;
  amount: number;
  currency: string;
}

export interface VerifyTopUpPayload {
  reference: string;
}

export interface WithdrawalPreviewPayload {
  amount: number;
}

export interface WithdrawalPreviewResponse {
  requested_amount: number;
  fee_percentage: number;
  fee_cap: number;
  fee_amount: number;
  net_payout: number;
  currency: string;
}

export interface WithdrawalPayload {
  amount: number;
  bank_account_id?: string;
  password: string;
}

export interface LedgerTransaction {
  id: string;
  transaction_reference: string;
  user_id: string;
  entry_type: 'credit' | 'debit';
  transaction_category: string;
  amount: number;
  fee_amount: number;
  net_amount: number;
  currency: string;
  payment_method?: string;
  source_entity_type?: string;
  source_entity_id?: string;
  status: 'pending' | 'completed' | 'failed' | string;
  narration: string;
  created_at: string;
}

export interface LedgerQueryParams {
  page?: number;
  limit?: number;
}

export interface LedgerResponse {
  transactions: LedgerTransaction[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface LedgerSummary {
  user_id: string;
  currency: string;
  total_credits: number;
  total_debits: number;
  net_balance: number;
  pending_debits: number;
  pending_credits?: number;
}
