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
