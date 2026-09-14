import { api } from '@/services/api';
import { ApiResponse } from '@/services/authApi';

export interface InspectionSlot {
  id: string;
  property_id: string;
  date: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
  max_attendees?: number;
  current_attendees?: number;
}

export interface InspectionBookingItem {
  id: string;
  property_id: string;
  tenant_id: string;
  slot_id: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  date: string;
  start_time: string;
  end_time: string;
  created_at: string;
  property?: {
    id: string;
    title: string;
    location: string;
    price: string;
  };
  tenant?: {
    id: string;
    full_name: string;
    phone_number: string;
    email: string;
  };
}

export interface BookInspectionPayload {
  slot_id: string;
  notes?: string;
}

export interface UpdateInspectionStatusPayload {
  status: 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
}

export const inspectionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getInspections: builder.query<ApiResponse<InspectionBookingItem[]>, void>({
      query: () => '/inspections',
      providesTags: ['Inspections'],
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
