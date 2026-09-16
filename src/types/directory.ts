export interface PublicLandlordProfile {
  id: string;
  user_id: string;
  full_name: string;
  company_name?: string;
  is_corporate?: boolean;
  verification_status?: string;
  is_email_verified?: boolean;
  is_phone_verified?: boolean;
  active_listings_count?: number;
  member_since?: string;
  avatar_url?: string;
  phone_number?: string;
}

export interface LandlordSearchQuery {
  query?: string;
  page?: number;
  limit?: number;
}

export interface OfficeAddress {
  street?: string;
  city?: string;
  state?: string;
}

export interface PublicAgentProfile {
  id: string;
  user_id: string;
  full_name: string;
  agency_name?: string;
  office_address?: OfficeAddress;
  experience_years?: number;
  rating?: number;
  verification_status?: string;
  is_email_verified?: boolean;
  is_phone_verified?: boolean;
  active_listings_count?: number;
  member_since?: string;
  avatar_url?: string;
  phone_number?: string;
}

export interface AgentSearchQuery {
  query?: string;
  state?: string;
  specialty?: string;
  page?: number;
  limit?: number;
}

export interface DirectoryPaginatedResponse<T> {
  landlords?: T[];
  agents?: T[];
  total_records?: number;
  total_items?: number;
  page?: number;
  limit?: number;
  total_pages?: number;
}
