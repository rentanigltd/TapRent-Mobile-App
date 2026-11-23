export interface BillingService {
  code: string;
  name: string;
  description: string;
  is_monetized: boolean;
  freemium_rules?: {
    free_alerts_limit?: number;
    advanced_filters_allowed?: boolean;
    trial_days?: number;
    free_templates?: string[];
    min_fee_ngn?: number;
    platform_percentage?: number;
    [key: string]: any;
  };
  created_at?: string;
  updated_at?: string;
}

export interface BillingPlan {
  id: string;
  service_code: string;
  code?: string;
  name: string;
  description?: string;
  billing_cycle?: 'weekly' | 'monthly' | 'annual' | 'one_time' | string;
  billing_type?: 'duration_pass' | 'recurring' | 'pay_per_use' | string;
  duration_days?: number;
  units_credited?: number;
  price?: number;
  price_ngn?: number;
  currency?: string;
  features?: string[] | Record<string, any>;
  is_active?: boolean;
  state?: string;
  state_applied?: string;
}

export interface CatalogItem {
  service: BillingService;
  plans: BillingPlan[] | null;
}

export interface UserEntitlement {
  service_code: string;
  service_name: string;
  is_monetized: boolean;
  has_access: boolean;
  status: 'active' | 'expired' | 'freemium' | 'inactive';
  days_remaining: number;
  units_balance: number;
  freemium_rules?: Record<string, any>;
  expires_at?: string;
}

export interface ServiceAccess {
  service_code: string;
  service_name: string;
  is_monetized: boolean;
  has_access: boolean;
  status: string;
  days_remaining: number;
  units_balance: number;
  freemium_rules?: Record<string, any>;
}

export interface CheckoutPayload {
  plan_id: string;
  state?: string;
  payment_method?: 'paystack' | 'wallet';
  redirect_url?: string;
}

export interface CheckoutResponse {
  checkout_url?: string;
  authorization_url?: string;
  reference?: string;
  access_code?: string;
  status?: string;
  message?: string;
  amount?: number;
  currency?: string;
  plan_name?: string;
  service_code?: string;
}

export interface PropertyBoostStatus {
  property_id: string;
  is_boosted: boolean;
  boost_expires_at?: string;
  plan_name?: string;
  days_remaining?: number;
}

export interface PropertyBoostCheckoutPayload {
  property_id: string;
  plan_id: string;
  payment_method?: 'paystack' | 'wallet';
  state?: string;
}

export interface UserSubscription {
  id: string;
  user_id?: string;
  service_code: string;
  service_name?: string;
  plan_id: string;
  plan_code?: string;
  plan_name?: string;
  status: 'active' | 'cancelled' | 'expired' | string;
  billing_type?: string;
  auto_renew?: boolean;
  is_cancelled?: boolean;
  cancelled_at?: string;
  valid_from?: string;
  valid_until?: string;
  days_remaining?: number;
  units_balance?: number;
  current_period_start?: string;
  current_period_end?: string;
  cancel_at_period_end?: boolean;
  created_at?: string;
  updated_at?: string;
  plan?: BillingPlan;
  service?: BillingService;
}

export interface CancelSubscriptionPayload {
  id: string;
  reason?: string;
}

