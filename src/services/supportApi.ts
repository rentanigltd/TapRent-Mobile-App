import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  CreateSupportTicketPayload,
  GetSupportTicketsParams,
  ReplySupportTicketPayload,
  SupportTicketDetailData,
  SupportTicketMessage,
  SupportTicketsListData,
} from '@/types/support';

export const supportApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getSupportTickets: builder.query<
      ApiResponse<SupportTicketsListData>,
      GetSupportTicketsParams | void
    >({
      query: (params) => {
        const query = new URLSearchParams();
        if (params?.page) query.append('page', String(params.page));
        if (params?.limit) query.append('limit', String(params.limit));
        if (params?.status) query.append('status', params.status);
        if (params?.priority) query.append('priority', params.priority);
        if (params?.category) query.append('category', params.category);
        if (params?.search) query.append('search', params.search);
        const qs = query.toString();
        return `/support/tickets${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['SupportTickets'],
    }),

    getSupportTicketById: builder.query<ApiResponse<SupportTicketDetailData>, string>({
      query: (ticketId) => `/support/tickets/${encodeURIComponent(ticketId)}`,
      providesTags: (_result, _error, ticketId) => [
        { type: 'SupportTickets', id: ticketId },
        'SupportTickets',
      ],
    }),

    createSupportTicket: builder.mutation<
      ApiResponse<SupportTicketDetailData>,
      CreateSupportTicketPayload
    >({
      query: (body) => ({
        url: '/support/tickets',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SupportTickets'],
    }),

    replySupportTicket: builder.mutation<
      ApiResponse<SupportTicketMessage>,
      { ticketId: string; body: ReplySupportTicketPayload }
    >({
      query: ({ ticketId, body }) => ({
        url: `/support/tickets/${encodeURIComponent(ticketId)}/messages`,
        method: 'POST',
        body: {
          ...body,
          is_internal_note: false,
        },
      }),
      invalidatesTags: (_result, _error, { ticketId }) => [
        { type: 'SupportTickets', id: ticketId },
        'SupportTickets',
      ],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetSupportTicketsQuery,
  useGetSupportTicketByIdQuery,
  useCreateSupportTicketMutation,
  useReplySupportTicketMutation,
} = supportApi;

