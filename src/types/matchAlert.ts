export interface PropertyFeaturesCriteria {
  min_bedrooms?: number;
  max_bedrooms?: number;
  furnishing?: 'unfurnished' | 'semi_furnished' | 'fully_furnished' | string;
}

export interface MatchAlert {
  id: string;
  user_id: string;
  title: string;
  state: string;
  lga: string;
  listing_type: string;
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
  lga: string;
  listing_type: string;
  neighborhood?: string;
  min_price?: number;
  max_price?: number;
  amenities?: string[];
  property_features?: PropertyFeaturesCriteria;
}
