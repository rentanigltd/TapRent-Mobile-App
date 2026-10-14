export interface SupportedBank {
  id: number;
  name: string;
  slug: string;
  code: string;
  currency: string;
  active: boolean;
  supports_transfer: boolean;
}

export interface UserBankAccount {
  id: string;
  user_id: string;
  bank_name: string;
  bank_code: string;
  account_number: string;
  masked_account_number: string;
  account_name: string;
  paystack_recipient_code?: string;
  currency: string;
  is_default: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface AddBankAccountPayload {
  account_number: string;
  bank_code: string;
  is_default?: boolean;
}

export interface ResolveAccountPayload {
  account_number: string;
  bank_code: string;
}

export interface ResolvedAccountData {
  account_number: string;
  account_name: string;
  bank_code: string;
}
