import {
  CatalogItem,
  CheckoutPayload,
  CheckoutResponse,
  ServiceAccess,
  UserEntitlement,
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
      invalidatesTags: ['Billing'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useGetServiceAccessQuery,
  useInitiateCheckoutMutation,
} = billingApi;
