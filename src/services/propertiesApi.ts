import { api } from '@/services/api';
import { ApiResponse } from '@/services/authApi';
import { Property } from '@/types/property';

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

export const normalizeProperty = (item: any): Property => {
  if (!item) return {} as Property;

  let locationStr = 'Nigeria';
  if (typeof item.location === 'string' && item.location) {
    locationStr = item.location;
  } else if (item.address && typeof item.address === 'object') {
    const parts = [item.address.area, item.address.city, item.address.state].filter(Boolean);
    locationStr = parts.length > 0 ? parts.join(', ') : 'Nigeria';
  }

  let imageUrl = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80';
  let imagesList: string[] = [];

  if (typeof item.imageUrl === 'string' && item.imageUrl) {
    imageUrl = item.imageUrl;
  } else if (item.images && typeof item.images === 'object') {
    if (item.images.main) imageUrl = item.images.main;
    if (Array.isArray(item.images.gallery)) imagesList = [item.images.main, ...item.images.gallery].filter(Boolean);
  }

  if (Array.isArray(item.images)) {
    imagesList = item.images;
  }

  const priceStr =
    typeof item.price === 'number'
      ? `₦${item.price.toLocaleString()}`
      : typeof item.price === 'string'
      ? item.price
      : '₦0';

  const titleStr =
    item.title ||
    (item.details?.apartment_type
      ? `${item.details.apartment_type} at ${item.address?.area || 'Location'}`
      : item.listing_id || 'Property Listing');

  return {
    id: item.id || item.listing_id || Date.now().toString(),
    title: titleStr,
    price: priceStr,
    description: item.description || item.property_description || 'Property listing',
    location: locationStr,
    agentName: item.agentName || item.agent_contact?.name || 'Verified Agent',
    agentAvatar:
      item.agentAvatar ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    agentPhone: item.agentPhone || item.agent_contact?.phone,
    timePosted: item.timePosted || (item.created_at ? 'Recently' : 'Just now'),
    imageCount: imagesList.length > 0 ? imagesList.length : 1,
    imageUrl,
    images: imagesList.length > 0 ? imagesList : [imageUrl],
    isFavorite: item.isFavorite || false,
    bedrooms: item.bedrooms || item.details?.bedrooms || 1,
    bathrooms: item.bathrooms || item.details?.bathrooms || 1,
    powerSupply: item.powerSupply || item.details?.power_backup || '24 Hours',
    amenities: item.amenities || ['Prepaid Meter', 'Water Supply'],
  };
};

export const propertiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getProperties: builder.query<Property[], void>({
      query: () => '/properties',
      providesTags: ['Properties'],
      transformResponse: (response: Property[] | ApiResponse<Property[]>) => {
        let rawList: any[] = [];
        if (Array.isArray(response)) rawList = response;
        else if (response && 'data' in response && Array.isArray(response.data)) rawList = response.data;
        return rawList.map(normalizeProperty);
      },
    }),

    getFavorites: builder.query<ApiResponse<FavoritesResponseData>, void>({
      query: () => '/user/favorites',
      providesTags: ['Favorites'],
      transformResponse: (response: any) => {
        if (response && response.data && Array.isArray(response.data.properties)) {
          return {
            ...response,
            data: {
              ...response.data,
              properties: response.data.properties.map(normalizeProperty),
            },
          };
        }
        return response;
      },
    }),

    getFavoriteStatus: builder.query<ApiResponse<FavoriteStatusResponseData>, string>({
      query: (propertyId) => `/properties/${propertyId}/favorite`,
      providesTags: (_result, _error, propertyId) => [{ type: 'Favorites', id: propertyId }],
    }),

    addFavorite: builder.mutation<ApiResponse<FavoriteStatusResponseData>, string>({
      query: (propertyId) => ({
        url: `/properties/${propertyId}/favorite`,
        method: 'POST',
      }),
      invalidatesTags: ['Favorites'],
    }),

    removeFavorite: builder.mutation<ApiResponse<FavoriteStatusResponseData>, string>({
      query: (propertyId) => ({
        url: `/properties/${propertyId}/favorite`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Favorites'],
    }),

    createProperty: builder.mutation<ApiResponse<Property>, any>({
      query: (body) => ({
        url: '/properties',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Properties'],
    }),

    toggleFavorite: builder.mutation<{ success: boolean; propertyId: string }, string>({
      query: (propertyId) => ({
        url: `/properties/${propertyId}/favorite`,
        method: 'POST',
      }),
      invalidatesTags: ['Properties', 'Favorites'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetPropertiesQuery,
  useGetFavoritesQuery,
  useGetFavoriteStatusQuery,
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
  useToggleFavoriteMutation,
  useCreatePropertyMutation,
} = propertiesApi;
