import {
  CancelSubscriptionPayload,
  CatalogItem,
  CheckoutPayload,
  CheckoutResponse,
  PropertyBoostCheckoutPayload,
  PropertyBoostStatus,
  ServiceAccess,
  UserEntitlement,
  UserSubscription,
} from '@/types/billing';
import { api } from './api';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const billingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCatalog: builder.query<CatalogItem[], string | void>({
      query: (state) => ({
        url: '/billing/catalog',
        params: state ? { state } : undefined,
      }),
      transformResponse: (response: ApiResponse<CatalogItem[]>) => response.data || [],
      providesTags: ['Billing'],
    }),

    getEntitlements: builder.query<UserEntitlement[], void>({
      query: () => '/billing/entitlements',
      transformResponse: (response: ApiResponse<UserEntitlement[]>) => response.data || [],
      providesTags: ['Billing'],
    }),

    getServiceAccess: builder.query<ServiceAccess, string>({
      query: (serviceCode) => `/billing/services/${serviceCode}/access`,
      transformResponse: (response: ApiResponse<ServiceAccess>) => response.data,
      providesTags: (_result, _error, serviceCode) => [{ type: 'Billing', id: serviceCode }],
    }),

    initiateCheckout: builder.mutation<CheckoutResponse, CheckoutPayload>({
      query: (body) => ({
        url: '/billing/checkout',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<CheckoutResponse>) => response.data,
      invalidatesTags: ['Billing', 'Wallet', 'Ledger'],
    }),

    // Property Boost Status (GET /properties/:property_id/boost)
    getPropertyBoostStatus: builder.query<PropertyBoostStatus, string>({
      query: (propertyId) => `/properties/${propertyId}/boost`,
      transformResponse: (response: ApiResponse<PropertyBoostStatus>) => response.data,
      providesTags: (_res, _err, propertyId) => [{ type: 'Billing', id: propertyId }],
    }),

    // Initiate Property Boost Checkout (POST /properties/:property_id/boost/checkout)
    initiatePropertyBoostCheckout: builder.mutation<
      CheckoutResponse,
      PropertyBoostCheckoutPayload
    >({
      query: ({ property_id, ...body }) => ({
        url: `/properties/${property_id}/boost/checkout`,
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<CheckoutResponse>) => response.data,
      invalidatesTags: ['Billing', 'Properties', 'Wallet', 'Ledger'],
    }),

    // Apply Prime Listing Boost (POST /properties/:property_id/boost/prime)
    boostPrimeListing: builder.mutation<ApiResponse<any>, string>({
      query: (propertyId) => ({
        url: `/properties/${propertyId}/boost/prime`,
        method: 'POST',
      }),
      invalidatesTags: ['Billing', 'Properties'],
    }),

    // Get All Users Subscriptions (GET /billing/subscriptions)
    getSubscriptions: builder.query<UserSubscription[], void>({
      query: () => '/billing/subscriptions',
      transformResponse: (response: ApiResponse<UserSubscription[]>) =>
        response.data || [],
      providesTags: ['Billing'],
    }),

    // Cancel User Subscription By ID (POST /billing/subscriptions/:id/cancel)
    cancelSubscription: builder.mutation<
      ApiResponse<any>,
      CancelSubscriptionPayload
    >({
      query: ({ id, reason }) => ({
        url: `/billing/subscriptions/${id}/cancel`,
        method: 'POST',
        body: { reason: reason || 'User requested cancellation' },
      }),
      invalidatesTags: ['Billing'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useGetServiceAccessQuery,
  useInitiateCheckoutMutation,
  useGetPropertyBoostStatusQuery,
  useInitiatePropertyBoostCheckoutMutation,
  useBoostPrimeListingMutation,
  useGetSubscriptionsQuery,
  useCancelSubscriptionMutation,
} = billingApi;

