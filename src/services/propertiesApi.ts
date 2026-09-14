import { MOCK_PROPERTIES } from '@/mock/properties';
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

export const propertiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getProperties: builder.query<Property[], void>({
      query: () => '/properties',
      providesTags: ['Properties'],
      transformResponse: (response: Property[] | ApiResponse<Property[]>) => {
        if (Array.isArray(response)) return response;
        if (response && 'data' in response && Array.isArray(response.data)) return response.data;
        return MOCK_PROPERTIES;
      },
    }),

    getFavorites: builder.query<ApiResponse<FavoritesResponseData>, void>({
      query: () => '/user/favorites',
      providesTags: ['Favorites'],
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
} = propertiesApi;
