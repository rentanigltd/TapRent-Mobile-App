export interface Property {
  id: string;
  title: string;
  price: string;
  description: string;
  location: string;
  agentName: string;
  agentAvatar?: string;
  agentPhone?: string;
  timePosted: string;
  imageCount: number;
  imageUrl: string;
  images?: string[];
  isFavorite?: boolean;
  bedrooms?: number;
  bathrooms?: number;
  powerSupply?: string;
  amenities?: string[];
}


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

export interface FavoriteStatusResponseData {
  property_id: string;
  is_favorited: boolean;
}
