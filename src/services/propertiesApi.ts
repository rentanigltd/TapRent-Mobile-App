import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { FavoritesResponseData, FavoriteStatusResponseData, Property } from '@/types/property';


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

  const ownerId = item.owner_id || item.ownerId || item.landlord_id || item.landlordId || item.user_id;

  const rawAgentName =
    item.agentName ||
    item.agent_contact?.name ||
    item.owner?.full_name ||
    item.owner?.name ||
    item.owner_name;

  const rawAgentAvatar =
    item.agentAvatar ||
    item.owner?.avatar_url ||
    item.owner?.avatar ||
    item.owner_avatar;

  const rawAgentPhone =
    item.agentPhone ||
    item.agent_contact?.phone ||
    item.owner?.phone ||
    item.owner?.phone_number;

  return {
    id: item.id || item.listing_id || Date.now().toString(),
    owner_id: ownerId,
    title: titleStr,
    price: priceStr,
    description: item.description || item.property_description || 'Property listing',
    location: locationStr,
    agentName: rawAgentName || 'Verified Property Landlord',
    agentAvatar: rawAgentAvatar || '',
    agentPhone: rawAgentPhone,
    timePosted: item.timePosted || (item.created_at ? 'Recently' : 'Just now'),
    imageCount: imagesList.length > 0 ? imagesList.length : 1,
    imageUrl,
    images: imagesList.length > 0 ? imagesList : [imageUrl],
    isFavorite: item.isFavorite || false,
    bedrooms: item.bedrooms || item.details?.bedrooms || 1,
    bathrooms: item.bathrooms || item.details?.bathrooms || 1,
    powerSupply: item.powerSupply || item.details?.power_backup || '24 Hours',
    amenities: item.amenities || ['Prepaid Meter', 'Water Supply'],
    caution_fee: item.details?.caution_fee ?? item.caution_fee,
    service_charge: item.details?.service_charge ?? item.service_charge,
    agency_fee_percent: item.details?.agency_fee_percent ?? item.agency_fee_percent,
    legal_fee_percent: item.details?.legal_fee_percent ?? item.legal_fee_percent,
    agency_fee: item.details?.agency_fee ?? item.agency_fee,
    legal_fee: item.details?.legal_fee ?? item.legal_fee,
    utility_cost: item.details?.utility_cost ?? item.utility_cost,
    is_sponsored: Boolean(item.is_sponsored || item.isSponsored),
    is_boosted: Boolean(item.is_boosted || item.isBoosted),
  };
};

export const propertiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getProperties: builder.query<Property[], void>({
      query: () => '/properties',
      providesTags: ['Properties'],
      transformResponse: (response: any) => {
        let rawList: any[] = [];
        if (Array.isArray(response)) {
          rawList = response;
        } else if (response?.data && Array.isArray(response.data.properties)) {
          rawList = response.data.properties;
        } else if (response?.data && Array.isArray(response.data)) {
          rawList = response.data;
        }
        return rawList.map(normalizeProperty);
      },
    }),

    getPropertyById: builder.query<Property, string>({
      query: (id) => `/properties/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Properties', id }],
      transformResponse: (response: any) => {
        const item = response?.data?.property || response?.data || response;
        return normalizeProperty(item);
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

    getMyProperties: builder.query<Property[], void>({
      query: () => '/properties/me',
      providesTags: ['Properties'],
      transformResponse: (response: any) => {
        let rawList: any[] = [];
        if (Array.isArray(response)) {
          rawList = response;
        } else if (response?.data && Array.isArray(response.data.properties)) {
          rawList = response.data.properties;
        } else if (response?.data && Array.isArray(response.data)) {
          rawList = response.data;
        }
        return rawList.map(normalizeProperty);
      },
    }),

    updateProperty: builder.mutation<ApiResponse<Property>, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/properties/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Properties'],
    }),

    deleteProperty: builder.mutation<ApiResponse<void>, string>({
      query: (id) => ({
        url: `/properties/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Properties'],
    }),

    togglePropertyPublish: builder.mutation<ApiResponse<Property>, { id: string; is_published: boolean }>({
      query: ({ id, is_published }) => ({
        url: `/properties/${id}/publish`,
        method: 'PATCH',
        body: { is_published },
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

    getSponsoredProperties: builder.query<Property[], void>({
      query: () => '/properties/sponsored',
      providesTags: ['Properties'],
      transformResponse: (response: any) => {
        let rawList: any[] = [];
        if (Array.isArray(response)) {
          rawList = response;
        } else if (response?.data && Array.isArray(response.data.properties)) {
          rawList = response.data.properties;
        } else if (response?.data && Array.isArray(response.data)) {
          rawList = response.data;
        }
        return rawList.map(normalizeProperty);
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetPropertiesQuery,
  useGetPropertyByIdQuery,
  useGetFavoritesQuery,
  useGetFavoriteStatusQuery,
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
  useToggleFavoriteMutation,
  useCreatePropertyMutation,
  useGetMyPropertiesQuery,
  useUpdatePropertyMutation,
  useDeletePropertyMutation,
  useTogglePropertyPublishMutation,
  useGetSponsoredPropertiesQuery,
} = propertiesApi;
