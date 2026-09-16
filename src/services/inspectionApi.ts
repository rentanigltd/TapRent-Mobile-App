import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { BookInspectionPayload, InspectionBookingItem, InspectionSlot, UpdateInspectionStatusPayload } from '@/types/inspection';


export const inspectionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getInspections: builder.query<InspectionBookingItem[], void>({
      query: () => '/inspections',
      providesTags: ['Inspections'],
      transformResponse: (response: any): InspectionBookingItem[] => {
        if (Array.isArray(response)) return response;
        if (response?.data?.inspections && Array.isArray(response.data.inspections)) {
          return response.data.inspections;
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

    deleteInspectionSlot: builder.mutation<ApiResponse<void>, string>({
      query: (slot_id) => ({
        url: `/inspection-slots/${slot_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Inspections'],
    }),

    getInspectionAvailability: builder.query<ApiResponse<{ date: string; slots: InspectionSlot[] }>, { property_id: string; date?: string }>({
      query: ({ property_id, date }) => {
        const queryStr = date ? `?date=${date}` : '';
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
  }),
  overrideExisting: true,
});

export const {
  useGetInspectionsQuery,
  useGetInspectionDetailsQuery,
  useUpdateInspectionStatusMutation,
  useCancelInspectionMutation,
  useDeleteInspectionSlotMutation,
  useGetInspectionAvailabilityQuery,
  useBookInspectionMutation,
} = inspectionApi;
