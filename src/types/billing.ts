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
  name: string;
  description: string;
  billing_cycle: 'weekly' | 'monthly' | 'annual' | 'one_time';
  price_ngn: number;
  features?: string[];
  is_active?: boolean;
  state?: string;
}

export interface CatalogItem {
  service: BillingService;
  plans: BillingPlan[];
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
  redirect_url?: string;
}

export interface CheckoutResponse {
  checkout_url?: string;
  authorization_url?: string;
  reference?: string;
  access_code?: string;
  status?: string;
  message?: string;
}
