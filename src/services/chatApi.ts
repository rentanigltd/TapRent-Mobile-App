import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import { ChatMessage, Conversation } from '@/types/message';

export interface CreateConversationPayload {
  recipient_id: string;
  context_type?: 'direct' | 'property' | 'service_request' | 'tenancy' | 'hire_agent' | string;
  context_id?: string;
  initial_message?: string;
  media_urls?: string[];
}

export interface GetMessagesParams {
  conversationId: string;
  page?: number;
  limit?: number;
  after_id?: string;
  before_id?: string;
}

export interface EditMessagePayload {
  conversationId: string;
  messageId: string;
  content: string;
}

export interface DeleteMessagePayload {
  conversationId: string;
  messageId: string;
}

export const chatApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getConversations: builder.query<ApiResponse<any>, void>({
      query: () => '/conversations',
      providesTags: ['Conversations' as any],
    }),

    getConversationMessages: builder.query<ApiResponse<ChatMessage[]>, GetMessagesParams>({
      query: ({ conversationId, page, limit, after_id, before_id }) => {
        const params = new URLSearchParams();
        if (page) params.append('page', String(page));
        if (limit) params.append('limit', String(limit));
        if (after_id) params.append('after_id', after_id);
        if (before_id) params.append('before_id', before_id);

        const queryString = params.toString();
        return `/conversations/${conversationId}/messages${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: (result, error, { conversationId }) => [
        { type: 'Conversations' as any, id: conversationId },
      ],
    }),

    getConversationDetails: builder.query<ApiResponse<Conversation>, string>({
      query: (conversationId) => `/conversations/${conversationId}`,
      providesTags: (result, error, conversationId) => [
        { type: 'Conversations' as any, id: conversationId },
      ],
    }),

    createConversation: builder.mutation<ApiResponse<Conversation>, CreateConversationPayload>({
      query: (body) => ({
        url: '/conversations',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Conversations' as any],
    }),

    editMessage: builder.mutation<ApiResponse<ChatMessage>, EditMessagePayload>({
      query: ({ conversationId, messageId, content }) => ({
        url: `/conversations/${conversationId}/messages/${messageId}`,
        method: 'PATCH',
        body: { content },
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: 'Conversations' as any, id: conversationId },
      ],
    }),

    deleteMessage: builder.mutation<ApiResponse<void>, DeleteMessagePayload>({
      query: ({ conversationId, messageId }) => ({
        url: `/conversations/${conversationId}/messages/${messageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: 'Conversations' as any, id: conversationId },
      ],
    }),

    markConversationRead: builder.mutation<ApiResponse<void>, { conversationId: string; last_message_id: string }>({
      query: ({ conversationId, last_message_id }) => ({
        url: `/conversations/${conversationId}/read`,
        method: 'POST',
        body: { last_message_id },
      }),
      invalidatesTags: ['Conversations' as any],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetConversationsQuery,
  useGetConversationDetailsQuery,
  useGetConversationMessagesQuery,
  useCreateConversationMutation,
  useEditMessageMutation,
  useDeleteMessageMutation,
  useMarkConversationReadMutation,
} = chatApi;
