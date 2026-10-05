/**
 * Raw Property Address object from Backend API
 */
export interface PropertyAddress {
  street?: string;
  area?: string;
  lga?: string;
  city?: string;
  state?: string;
  country?: string;
}

/**
 * Property Agent Contact details from Backend API
 */
export interface PropertyAgentContact {
  name?: string;
  phone?: string;
  email?: string;
  company?: string;
  license_number?: string;
}

/**
 * Property Images object from Backend API
 */
export interface PropertyImages {
  main?: string;
  gallery?: string[];
}

/**
 * Apartment Specifications & Details from Backend API
 */
export interface PropertyDetailsSpec {
  property_id?: string;
  apartment_type?: string;
  bedrooms?: number;
  bathrooms?: number;
  toilets?: number;
  ensuite_bedrooms?: number;
  is_serviced?: boolean;
  service_charge?: number;
  caution_fee?: number;
  power_backup?: string;
  water_source?: string;
  parking_spaces?: number;
  has_balcony?: boolean;
  has_bq?: boolean;
  square_meters?: number;
  floor_number?: number;
  total_floors?: number;
  unit_number?: string;
}

/**
 * Raw Backend Property API Item (as returned by GET /properties)
 */
export interface BackendPropertyApiItem {
  id: string;
  owner_id?: string;
  listing_id?: string;
  listing_type?: 'apartment' | 'house' | 'land' | string;
  status?: 'for_rent' | 'for_sale' | string;
  price?: number | string;
  currency?: string;
  address?: PropertyAddress;
  location?: Record<string, any> | string;
  agent_contact?: PropertyAgentContact;
  property_description?: string;
  images?: PropertyImages | string[];
  amenities?: Record<string, any> | string[];
  nearby_places?: Record<string, any>;
  legal_disclosures?: Record<string, any>;
  details?: PropertyDetailsSpec;
  listing_date?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Normalized Property UI Model consumed across React Native components & screens
 */
export interface Property {
  id: string;
  owner_id?: string;
  title: string;
  price: string;
  description: string;
  location: string;
  agentName: string;
  agentAvatar?: string;
  agentPhone?: string;
  agentRole?: string;
  timePosted: string;
  imageCount: number;
  imageUrl: string;
  images?: string[];
  isFavorite?: boolean;
  bedrooms?: number;
  bathrooms?: number;
  powerSupply?: string;
  amenities?: string[];
  caution_fee?: number | string;
  service_charge?: number | string;
  agency_fee_percent?: number;
  legal_fee_percent?: number;
  agency_fee?: number | string;
  legal_fee?: number | string;
  utility_cost?: number | string;
  is_sponsored?: boolean;
  is_boosted?: boolean;
}

/**
 * Favorites API Response Interface
 */
export interface FavoritesResponseData {
  properties: Property[];
  pagination?: {
    current_page: number;
    per_page: number;
    total_records: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

/**
 * Favorite Status API Response Interface
 */
export interface FavoriteStatusResponseData {
  property_id: string;
  is_favorited: boolean;
}
