import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { PropertyBoostStatus } from '@/types/billing';
import {
  FavoritesResponseData,
  FavoriteStatusResponseData,
  GetPropertiesParams,
  PaginatedPropertiesResult,
  Property,
  PropertyPaginationMeta,
  RevalidatePropertyResponseData,
} from '@/types/property';


export function formatPropertyTimePosted(dateStr?: string | null): string {
  if (!dateStr || typeof dateStr !== 'string') return 'Recently';
  const parsed = Date.parse(dateStr.trim());
  if (!Number.isFinite(parsed)) return 'Recently';
  const diffMs = Date.now() - parsed;
  if (diffMs < 0) return 'Just now';
  const diffMins = Math.floor(diffMs / (60 * 1000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return new Date(parsed).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export const normalizeProperty = (item: any): Property => {
  if (!item) return {} as Property;

  let locationStr = 'Nigeria';
  let areaStr = 'Location';
  if (typeof item.location === 'string' && item.location) {
    locationStr = item.location;
    areaStr = item.location.split(',')[0] || 'Location';
  } else if (item.address && typeof item.address === 'object') {
    const parts = [item.address.area, item.address.city, item.address.state].filter(Boolean);
    locationStr = parts.length > 0 ? parts.join(', ') : 'Nigeria';
    areaStr = item.address.area || item.address.city || 'Location';
  }

  let imageUrl = '';
  let imagesList: string[] = [];

  if (typeof item.imageUrl === 'string' && item.imageUrl && !item.imageUrl.includes('unsplash.com/photo-1600585154340')) {
    imageUrl = item.imageUrl;
  } else if (item.images && typeof item.images === 'object') {
    if (typeof item.images.main === 'string' && item.images.main && !item.images.main.includes('unsplash.com/photo-1600585154340')) {
      imageUrl = item.images.main;
    }
    if (Array.isArray(item.images.gallery)) {
      imagesList = [item.images.main, ...item.images.gallery].filter(
        (img) => typeof img === 'string' && img.trim() && !img.includes('unsplash.com/photo-1600585154340')
      );
    }
  }

  if (Array.isArray(item.images)) {
    imagesList = item.images.filter(
      (img: any) => typeof img === 'string' && img.trim() && !img.includes('unsplash.com/photo-1600585154340')
    );
  }

  if (!imageUrl && imagesList.length > 0) {
    imageUrl = imagesList[0];
  }

  const rawPrice =
    typeof item.price === 'number'
      ? item.price
      : typeof item.price === 'string'
        ? parseInt(item.price.replace(/[^0-9]/g, ''), 10) || 0
        : 0;

  const rawInspectionFee =
    typeof item.inspection_fee === 'number' && !Number.isNaN(item.inspection_fee)
      ? item.inspection_fee
      : typeof item.details?.inspection_fee === 'number' &&
        !Number.isNaN(item.details.inspection_fee)
        ? item.details.inspection_fee
        : typeof item.inspection_fee === 'string' &&
          item.inspection_fee.trim() !== ''
          ? parseInt(item.inspection_fee.replace(/[^0-9]/g, ''), 10) || 0
          : typeof item.details?.inspection_fee === 'string' &&
            item.details.inspection_fee.trim() !== ''
            ? parseInt(item.details.inspection_fee.replace(/[^0-9]/g, ''), 10) || 0
            : 0;

  const priceStr =
    typeof item.price === 'number'
      ? `₦${item.price.toLocaleString()}`
      : typeof item.price === 'string' && item.price.includes('₦')
        ? item.price
        : typeof item.price === 'string' && item.price
          ? `₦${parseInt(item.price.replace(/[^0-9]/g, ''), 10).toLocaleString()}`
          : '₦0';

  const details =
    item.details ||
    item.specifications ||
    item.apartment_specifications ||
    item.house_specifications ||
    item.land_specifications ||
    item.commercial_specifications ||
    item.office_specifications ||
    item.warehouse_specifications ||
    item.other_specifications ||
    {};

  // Determine listing type
  let listingType = item.listing_type || item.type;
  if (listingType === 'other') {
    listingType = 'others';
  }
  if (!listingType) {
    if (details.land_size_sqm || details.plots_count || item.land_specifications) {
      listingType = 'land';
    } else if (details.warehouse_type || details.total_covered_area_sqm || item.warehouse_specifications) {
      listingType = 'warehouse';
    } else if (details.office_type || details.workstation_capacity || item.office_specifications) {
      listingType = 'office';
    } else if (details.commercial_type || item.commercial_specifications) {
      listingType = 'commercial';
    } else if (details.house_type || item.house_specifications) {
      listingType = 'house';
    } else if (details.custom_category || item.other_specifications) {
      listingType = 'others';
    } else {
      listingType = 'apartment';
    }
  }

  const subtype =
    details.apartment_type ||
    details.house_type ||
    details.commercial_type ||
    details.office_type ||
    details.warehouse_type ||
    details.custom_category ||
    details.zoning;

  const formattedSubtype = subtype ? subtype.replace(/_/g, ' ') : '';

  let titleStr = item.title;
  if (!titleStr) {
    if (listingType === 'land') {
      titleStr = details.plots_count
        ? `${details.plots_count} Plot(s) Land at ${areaStr}`
        : `Land Plot at ${areaStr}`;
    } else if (listingType === 'warehouse') {
      titleStr = details.total_covered_area_sqm
        ? `Warehouse (${details.total_covered_area_sqm} sqm) at ${areaStr}`
        : `Warehouse at ${areaStr}`;
    } else if (listingType === 'office') {
      titleStr = details.workstation_capacity
        ? `Office Space (${details.workstation_capacity} Desks) at ${areaStr}`
        : `Office Space at ${areaStr}`;
    } else if (listingType === 'commercial') {
      titleStr = formattedSubtype
        ? `${formattedSubtype.toUpperCase()} at ${areaStr}`
        : `Commercial Space at ${areaStr}`;
    } else if (listingType === 'house') {
      titleStr = formattedSubtype
        ? `${formattedSubtype.toUpperCase()} at ${areaStr}`
        : `House at ${areaStr}`;
    } else {
      titleStr = formattedSubtype
        ? `${formattedSubtype.toUpperCase()} at ${areaStr}`
        : item.listing_id || 'Property Listing';
    }
  }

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
    listing_id: item.listing_id || undefined,
    owner_id: ownerId,
    listing_type: listingType,
    status: item.status || 'for_rent',
    title: titleStr,
    price: priceStr,
    raw_price: rawPrice,
    inspection_fee: rawInspectionFee,
    currency: item.currency || 'NGN',
    description: item.description || item.property_description || 'Property listing',
    location: locationStr,
    landmark:
      (typeof item.location === 'object' ? item.location?.landmark : undefined) ||
      item.landmark ||
      (item.address as any)?.landmark ||
      (item.address as any)?.nearest_bus_stop ||
      details.landmark ||
      undefined,
    estate_name:
      (typeof item.location === 'object' ? item.location?.estate_name : undefined) ||
      item.estate_name ||
      undefined,
    nearby_places: item.nearby_places,
    address: item.address,
    agentName: rawAgentName || 'Verified Property Landlord',
    agentAvatar: rawAgentAvatar || '',
    agentPhone: rawAgentPhone,
    timePosted: item.timePosted && item.timePosted !== 'Recently'
      ? item.timePosted
      : (item.created_at || item.listing_date || item.updated_at)
        ? formatPropertyTimePosted(item.created_at || item.listing_date || item.updated_at)
        : 'Recently',
    created_at: item.created_at || item.listing_date || item.updated_at,
    imageCount: imagesList.length > 0 ? imagesList.length : imageUrl ? 1 : 0,
    imageUrl: imageUrl || '',
    images: imagesList.length > 0 ? imagesList : imageUrl ? [imageUrl] : [],
    isFavorite: Boolean(item.isFavorite || item.is_favorited || item.is_favorite || false),
    // Residential & Specifications
    bedrooms: item.bedrooms ?? details.bedrooms,
    bathrooms: item.bathrooms ?? details.bathrooms,
    toilets: item.toilets ?? details.toilets,
    total_units: item.total_units ?? details.total_units,
    available_units: item.available_units ?? details.available_units,
    powerSupply: item.powerSupply || details.power_backup || undefined,
    amenities: Array.isArray(item.amenities)
      ? item.amenities.filter((a: any) => typeof a === 'string' && a.trim().length > 0)
      : [],
    caution_fee:
      details.caution_fee ??
      item.caution_fee ??
      item.caution_deposit ??
      details.caution_deposit ??
      item.price_breakdown?.caution_deposit ??
      item.price_breakdown?.caution_fee,
    caution_deposit:
      item.caution_deposit ??
      details.caution_deposit ??
      item.caution_fee ??
      item.price_breakdown?.caution_deposit,
    service_charge:
      details.service_charge ??
      item.service_charge ??
      item.price_breakdown?.service_charge,
    agency_fee_percent:
      details.agency_fee_percent ??
      item.agency_fee_percent ??
      item.price_breakdown?.agency_fee_percent,
    legal_fee_percent:
      details.legal_fee_percent ??
      item.legal_fee_percent ??
      item.price_breakdown?.legal_fee_percent,
    agency_fee:
      details.agency_fee ??
      item.agency_fee ??
      item.price_breakdown?.agency_fee,
    legal_fee:
      details.legal_fee ??
      item.legal_fee ??
      item.price_breakdown?.legal_fee,
    utility_cost:
      details.utility_cost ??
      item.utility_cost ??
      item.utility_levy_cost ??
      details.utility_levy_cost ??
      item.price_breakdown?.utility_cost ??
      item.price_breakdown?.utility_levy_cost,
    utility_levy_cost:
      item.utility_levy_cost ??
      details.utility_levy_cost ??
      item.utility_cost ??
      item.price_breakdown?.utility_levy_cost,
    total_package_price:
      item.total_package_price ?? item.price_breakdown?.total_package_price,
    price_breakdown: item.price_breakdown,
    pricing_model: details.pricing_model || item.pricing_model,
    price_per_sqm: details.price_per_sqm || item.price_per_sqm,
    // Type-specific dimensions
    subtype,
    land_size_sqm: details.land_size_sqm || item.land_size_sqm,
    plots_count: details.plots_count || item.plots_count,
    acres_count: details.acres_count || item.acres_count,
    floor_area_sqm: details.floor_area_sqm || item.floor_area_sqm,
    total_covered_area_sqm: details.total_covered_area_sqm || item.total_covered_area_sqm,
    clear_ceiling_height_meters: details.clear_ceiling_height_meters || item.clear_ceiling_height_meters,
    workstation_capacity: details.workstation_capacity || item.workstation_capacity,
    loading_docks_count: details.loading_docks_count || item.loading_docks_count,
    has_three_phase_power: details.has_three_phase_power ?? item.has_three_phase_power,
    has_swimming_pool: details.has_swimming_pool ?? item.has_swimming_pool,
    has_elevator: details.has_elevator ?? item.has_elevator,
    has_main_road_frontage: details.has_main_road_frontage ?? item.has_main_road_frontage,
    title_type: details.title_type || item.legal_disclosures?.title_type || item.title_type,
    zoning: details.zoning || item.zoning,
    details: details,
    other_specifications: item.other_specifications,
    is_sponsored: Boolean(item.is_sponsored || item.isSponsored),
    boost_expires_at:
      item.boost_expires_at ||
      item.boostExpiresAt ||
      details.boost_expires_at ||
      details.boostExpiresAt ||
      undefined,
    is_boosted: (() => {
      const isRawBoosted = Boolean(
        item.is_boosted ||
        item.isBoosted ||
        details.is_boosted ||
        details.isBoosted
      );
      const expiresAt =
        item.boost_expires_at ||
        item.boostExpiresAt ||
        details.boost_expires_at ||
        details.boostExpiresAt;
      if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
        return false;
      }
      return isRawBoosted;
    })(),
    revalidation_status:
      item.revalidation_status ||
      item.revalidationStatus ||
      details.revalidation_status ||
      undefined,
    last_validated_at:
      item.last_validated_at ||
      item.lastValidatedAt ||
      details.last_validated_at ||
      undefined,
    revalidation_due_at:
      item.revalidation_due_at ||
      item.revalidationDueAt ||
      details.revalidation_due_at ||
      undefined,
    is_active:
      typeof item.is_active === 'boolean'
        ? item.is_active
        : typeof item.isActive === 'boolean'
          ? item.isActive
          : undefined,
  };
};

export function buildPropertiesQueryUrl(params?: GetPropertiesParams | void): string {
  const queryParams = new URLSearchParams();
  if (params?.search?.trim()) {
    queryParams.append('search', params.search.trim());
  }
  if (params?.owner_id) {
    queryParams.append('owner_id', params.owner_id);
  }
  if (params?.listing_type && params.listing_type !== 'all') {
    queryParams.append('listing_type', params.listing_type);
  }
  if (params?.state && params.state !== 'all') {
    queryParams.append('state', params.state);
  }
  if (params?.city && params.city !== 'all') {
    queryParams.append('city', params.city);
  }
  if (params?.lga && params.lga !== 'all') {
    queryParams.append('lga', params.lga);
  }
  if (params?.area) {
    queryParams.append('area', params.area);
  }
  if (params?.min_price !== undefined) {
    queryParams.append('min_price', String(params.min_price));
  }
  if (params?.max_price !== undefined) {
    queryParams.append('max_price', String(params.max_price));
  }
  if (params?.bedrooms !== undefined) {
    queryParams.append('bedrooms', String(params.bedrooms));
  }
  if (params?.bathrooms !== undefined) {
    queryParams.append('bathrooms', String(params.bathrooms));
  }
  if (params?.is_serviced !== undefined) {
    queryParams.append('is_serviced', String(params.is_serviced));
  }
  if (params?.has_bq !== undefined) {
    queryParams.append('has_bq', String(params.has_bq));
  }
  if (params?.has_swimming_pool !== undefined) {
    queryParams.append('has_swimming_pool', String(params.has_swimming_pool));
  }
  if (params?.title_type) {
    queryParams.append('title_type', params.title_type);
  }
  if (params?.sort_by) {
    queryParams.append('sort_by', params.sort_by);
  }
  if (params?.sort_order) {
    queryParams.append('sort_order', params.sort_order);
  }
  if (params?.seed) {
    queryParams.append('seed', params.seed);
  }
  if (params?.page !== undefined) {
    queryParams.append('page', String(params.page));
  }
  if (params?.limit !== undefined) {
    queryParams.append('limit', String(params.limit));
  }

  const queryString = queryParams.toString();
  return `/properties${queryString ? `?${queryString}` : ''}`;
}

export function extractPropertiesPagination(
  response: any,
  requestedPage: number = 1,
  requestedLimit: number = 20
): PaginatedPropertiesResult {
  let rawList: any[] = [];
  if (Array.isArray(response)) {
    rawList = response;
  } else if (response?.data && Array.isArray(response.data.properties)) {
    rawList = response.data.properties;
  } else if (response?.data && Array.isArray(response.data)) {
    rawList = response.data;
  }

  const properties = rawList.map(normalizeProperty);
  const rawPagination = response?.data?.pagination || response?.pagination;

  if (rawPagination && typeof rawPagination === 'object') {
    const currentPage = Number(rawPagination.current_page) || requestedPage;
    const perPage = Number(rawPagination.per_page) || requestedLimit;
    const totalRecords =
      typeof rawPagination.total_records === 'number'
        ? rawPagination.total_records
        : properties.length;
    const totalPages =
      Number(rawPagination.total_pages) ||
      Math.max(1, Math.ceil(totalRecords / Math.max(1, perPage)));
    const hasNext =
      typeof rawPagination.has_next === 'boolean'
        ? rawPagination.has_next
        : currentPage < totalPages;
    const hasPrev =
      typeof rawPagination.has_prev === 'boolean'
        ? rawPagination.has_prev
        : currentPage > 1;

    return {
      properties,
      pagination: {
        current_page: currentPage,
        per_page: perPage,
        total_records: totalRecords,
        total_pages: totalPages,
        has_next: hasNext,
        has_prev: hasPrev,
      },
    };
  }

  // Fallback if a legacy endpoint omits the pagination object
  const fallbackPagination: PropertyPaginationMeta = {
    current_page: requestedPage,
    per_page: requestedLimit,
    total_records: properties.length,
    total_pages: requestedPage,
    has_next: false,
    has_prev: requestedPage > 1,
  };
  return { properties, pagination: fallbackPagination };
}

/**
 * Merges an incoming page of properties into the existing accumulated list,
 * deduplicating by `property.id` while preserving authoritative backend order.
 */
export function mergePaginatedProperties(
  existing: Property[],
  incoming: Property[]
): Property[] {
  if (!incoming || incoming.length === 0) return existing || [];
  const merged: Property[] = [];
  const seenIds = new Set<string>();

  for (const item of existing || []) {
    if (!item || !item.id) continue;
    const key = String(item.id);
    if (!seenIds.has(key)) {
      seenIds.add(key);
      merged.push(item);
    }
  }

  for (const item of incoming) {
    if (!item || !item.id) continue;
    const key = String(item.id);
    if (!seenIds.has(key)) {
      seenIds.add(key);
      merged.push(item);
    }
  }

  return merged;
}

export const propertiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getProperties: builder.query<Property[], GetPropertiesParams | void>({
      query: (params) => buildPropertiesQueryUrl(params),
      providesTags: ['Properties'],
      transformResponse: (response: any) =>
        extractPropertiesPagination(response).properties,
    }),

    getPropertiesPaginated: builder.query<
      PaginatedPropertiesResult,
      GetPropertiesParams | void
    >({
      query: (params) => buildPropertiesQueryUrl(params),
      providesTags: ['Properties'],
      transformResponse: (response: any, _meta, arg) =>
        extractPropertiesPagination(
          response,
          arg && typeof arg === 'object' && arg.page ? arg.page : 1,
          arg && typeof arg === 'object' && arg.limit ? arg.limit : 20
        ),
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
        method: 'PATCH',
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
        const seen = new Set<string>();
        return rawList
          .map(normalizeProperty)
          .filter((item) => {
            if (!item.id || seen.has(item.id)) return false;
            seen.add(item.id);
            return true;
          });
      },
    }),

    // Property Boost Status (GET /properties/:property_id/boost)
    getPropertyBoostStatus: builder.query<PropertyBoostStatus, string>({
      query: (propertyId) => `/properties/${propertyId}/boost`,
      providesTags: (_result, _error, id) => [{ type: 'Properties', id }],
      transformResponse: (response: any) => {
        if (response && response.data) return response.data;
        return response;
      },
    }),

    // Re-validate Property (POST /properties/:property_id/revalidate - no body)
    revalidateProperty: builder.mutation<
      ApiResponse<RevalidatePropertyResponseData>,
      string
    >({
      query: (propertyId) => ({
        url: `/properties/${propertyId}/revalidate`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, propertyId) => [
        'Properties',
        { type: 'Properties', id: propertyId },
      ],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetPropertiesQuery,
  useGetPropertiesPaginatedQuery,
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
  useGetPropertyBoostStatusQuery,
  useRevalidatePropertyMutation,
} = propertiesApi;
