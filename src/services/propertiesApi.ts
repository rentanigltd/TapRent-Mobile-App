import { MOCK_PROPERTIES } from '@/mock/properties';
import { api } from '@/services/api';
import { Property } from '@/types/property';

export const propertiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getProperties: builder.query<Property[], void>({
      query: () => '/properties',
      providesTags: ['Properties'],
      // Fallback mock data when API server is not running yet
      transformResponse: (response: Property[]) => response || MOCK_PROPERTIES,
    }),

    getFavorites: builder.query<Property[], void>({
      query: () => '/properties/favorites',
      providesTags: ['Favorites'],
      transformResponse: (response: Property[]) =>
        response || MOCK_PROPERTIES.filter((p) => p.isFavorite),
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
  useToggleFavoriteMutation,
} = propertiesApi;
