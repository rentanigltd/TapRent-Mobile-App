import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  BookInspectionPayload,
  CreateSingleInspectionSlotPayload,
  GetInspectionAvailabilityParams,
  InspectionAvailabilityData,
  InspectionBooking,
  InspectionBookingItem,
  InspectionInventoryLogData,
  InspectionInventoryLogPayload,
  RequestInspectionRefundPayload,
  RescheduleInspectionPayload,
  SingleInspectionSlotResponseData,
  UpdateInspectionStatusPayload,
  VerifyInspectionPaymentData,
  VerifyInspectionPaymentPayload,
} from '@/types/inspection';

export const inspectionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getInspections: builder.query<InspectionBookingItem[], void>({
      query: () => '/inspections?limit=100',
      providesTags: ['Inspections'],
      transformResponse: (response: any): InspectionBookingItem[] => {
        if (Array.isArray(response)) return response;
        if (response?.data?.inspections && Array.isArray(response.data.inspections)) {
          return response.data.inspections;
        }
        if (response?.data?.items && Array.isArray(response.data.items)) {
          return response.data.items;
        }
        if (response?.data && Array.isArray(response.data)) {
          return response.data;
        }
        return [];
      },
    }),

    getInspectionDetails: builder.query<ApiResponse<InspectionBookingItem>, string>({
      query: (inspection_id) => `/inspections/${inspection_id}`,
      providesTags: ['Inspections'],
    }),

    updateInspectionStatus: builder.mutation<ApiResponse<void>, { inspection_id: string; body: UpdateInspectionStatusPayload }>({
      query: ({ inspection_id, body }) => ({
        url: `/inspections/${inspection_id}/status`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Inspections'],
    }),

    cancelInspection: builder.mutation<ApiResponse<void>, { inspection_id: string; reason?: string }>({
      query: ({ inspection_id, reason }) => ({
        url: `/inspections/${inspection_id}/cancel`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['Inspections'],
    }),

    createInspectionSlot: builder.mutation<ApiResponse<SingleInspectionSlotResponseData>, { property_id: string; body: CreateSingleInspectionSlotPayload }>({
      query: ({ property_id, body }) => ({
        url: `/properties/${property_id}/inspection-slots`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inspections'],
    }),

    deleteInspectionSlot: builder.mutation<ApiResponse<void>, string>({
      query: (slot_id) => ({
        url: `/inspection-slots/${slot_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Inspections'],
    }),

    getInspectionAvailability: builder.query<ApiResponse<InspectionAvailabilityData>, GetInspectionAvailabilityParams>({
      query: ({ property_id, ...params }) => {
        const queryParams = new URLSearchParams();
        if (params.date) queryParams.append('date', params.date);
        if (params.start_date) queryParams.append('start_date', params.start_date);
        if (params.end_date) queryParams.append('end_date', params.end_date);
        if (params.status) queryParams.append('status', params.status);
        if (params.limit !== undefined) queryParams.append('limit', String(params.limit));

        const queryStr = queryParams.toString() ? `?${queryParams.toString()}` : '';
        return `/properties/${property_id}/inspection-availability${queryStr}`;
      },
      providesTags: ['Inspections'],
    }),

    bookInspection: builder.mutation<ApiResponse<InspectionBookingItem>, { property_id: string; body: BookInspectionPayload }>({
      query: ({ property_id, body }) => ({
        url: `/properties/${property_id}/inspections`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inspections'],
    }),

    rescheduleInspection: builder.mutation<ApiResponse<InspectionBookingItem>, { inspection_id: string; body: RescheduleInspectionPayload }>({
      query: ({ inspection_id, body }) => ({
        url: `/inspections/${inspection_id}/reschedule`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inspections'],
    }),

    confirmTenantInspection: builder.mutation<ApiResponse<{ booking: InspectionBooking }>, string>({
      query: (inspection_id) => ({
        url: `/inspections/${inspection_id}/confirm-tenant`,
        method: 'POST',
      }),
      invalidatesTags: ['Inspections'],
    }),

    confirmHostInspection: builder.mutation<ApiResponse<{ booking: InspectionBooking }>, string>({
      query: (inspection_id) => ({
        url: `/inspections/${inspection_id}/confirm-host`,
        method: 'POST',
      }),
      invalidatesTags: ['Inspections'],
    }),

    getInspectionInventoryLog: builder.query<ApiResponse<InspectionInventoryLogData>, string>({
      query: (inspection_id) => `/inspections/${inspection_id}/inventory-log`,
      providesTags: ['Inspections'],
    }),

    createInspectionInventoryLog: builder.mutation<ApiResponse<InspectionInventoryLogData>, { inspection_id: string; body: InspectionInventoryLogPayload }>({
      query: ({ inspection_id, body }) => ({
        url: `/inspections/${inspection_id}/inventory-log`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inspections', 'Properties', 'Reviews'],
      async onQueryStarted({ inspection_id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            inspectionApi.util.upsertQueryData(
              'getInspectionInventoryLog',
              inspection_id,
              data
            )
          );
        } catch {
          // Handled by caller
        }
      },
    }),

    verifyInspectionPayment: builder.mutation<ApiResponse<VerifyInspectionPaymentData>, { inspection_id: string; body?: VerifyInspectionPaymentPayload; reference?: string }>({
      query: ({ inspection_id, body, reference }) => {
        const refToUse = body?.reference || reference;
        const queryStr = refToUse ? `?reference=${encodeURIComponent(refToUse)}` : '';
        return {
          url: `/inspections/${inspection_id}/verify-payment${queryStr}`,
          method: 'POST',
          body: body || (refToUse ? { reference: refToUse } : {}),
        };
      },
      invalidatesTags: ['Inspections'],
    }),

    requestInspectionRefund: builder.mutation<
      ApiResponse<Record<string, unknown>>,
      { inspection_id: string; body: RequestInspectionRefundPayload }
    >({
      query: ({ inspection_id, body }) => ({
        url: `/inspections/${inspection_id}/refund-request`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inspections'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetInspectionsQuery,
  useGetInspectionDetailsQuery,
  useUpdateInspectionStatusMutation,
  useCancelInspectionMutation,
  useCreateInspectionSlotMutation,
  useDeleteInspectionSlotMutation,
  useGetInspectionAvailabilityQuery,
  useBookInspectionMutation,
  useVerifyInspectionPaymentMutation,
  useRescheduleInspectionMutation,
  useConfirmTenantInspectionMutation,
  useConfirmHostInspectionMutation,
  useGetInspectionInventoryLogQuery,
  useCreateInspectionInventoryLogMutation,
  useRequestInspectionRefundMutation,
} = inspectionApi;
