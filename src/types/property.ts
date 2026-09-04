export interface Property {
  id: string;
  title: string;
  price: string;
  description: string;
  location: string;
  agentName: string;
  agentAvatar?: string;
  timePosted: string;
  imageCount: number;
  imageUrl: string;
  isFavorite?: boolean;
}
