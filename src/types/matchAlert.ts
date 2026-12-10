export interface PropertyFeaturesCriteria {
  min_bedrooms?: number;
  max_bedrooms?: number;
  furnishing?: 'unfurnished' | 'semi_furnished' | 'furnished' | 'fully_furnished' | string;
  min_bathrooms?: number;
  min_toilets?: number;
  is_serviced?: boolean;
  has_bq?: boolean;
  has_swimming_pool?: boolean;
  power_backup?: string;
  water_source?: string;
  [key: string]: any;
}

export interface MatchAlertFilterFeatureOption {
  value: string;
  label: string;
}

export interface MatchAlertFilterFeature {
  key: string;
  label: string;
  type: 'boolean' | 'select' | 'number';
  description?: string;
  options?: MatchAlertFilterFeatureOption[];
  min?: number;
  max?: number;
}

export interface MatchAlertFilterOptions {
  listing_type: string;
  supported_listing_types: string[];
  amenities: string[];
  features: MatchAlertFilterFeature[];
}

export type MatchAlertListingPurpose =
  | 'for_rent'
  | 'for_sale'
  | 'short_let'
  | 'lease'
  | 'others';

export interface MatchAlert {
  id: string;
  user_id: string;
  title: string;
  state: string;
  lga?: string;
  city?: string;
  listing_type: string;
  listing_purpose?: MatchAlertListingPurpose | string;
  status?: string;
  neighborhood?: string;
  min_price?: number;
  max_price?: number;
  amenities?: string[];
  property_features?: PropertyFeaturesCriteria;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  is_subscribed_tier?: boolean;
}

export interface CreateMatchAlertPayload {
  title: string;
  state: string;
  lga?: string;
  city?: string;
  listing_type: string;
  listing_purpose?: MatchAlertListingPurpose | string;
  neighborhood?: string;
  min_price?: number;
  max_price?: number;
  amenities?: string[];
  property_features?: PropertyFeaturesCriteria;
}

