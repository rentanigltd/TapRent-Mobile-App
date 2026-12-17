import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  ChatMessage,
  Conversation,
  ConversationsResponse,
  CreateConversationPayload,
  DeleteMessagePayload,
  EditMessagePayload,
  GetConversationsParams,
  GetMessagesParams,
  SendChatMessagePayload,
} from '@/types/message';

export const chatApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getConversations: builder.query<ApiResponse<ConversationsResponse>, GetConversationsParams | void>({
      query: (params) => {
        const page = params?.page ?? 1;
        const limit = params?.limit ?? 20;
        return `/conversations?page=${page}&limit=${limit}`;
      },
      serializeQueryArgs: ({ endpointName }) => {
        return endpointName;
      },
      merge: (currentCache, newItems, { arg }) => {
        if (!arg || arg.page === 1) {
          return newItems;
        }
        if (newItems?.data?.conversations && currentCache?.data?.conversations) {
          const map = new Map<string, Conversation>();
          currentCache.data.conversations.forEach((item) => map.set(item.id, item));
          newItems.data.conversations.forEach((item) => map.set(item.id, item));
          currentCache.data.conversations = Array.from(map.values()).sort((a, b) => {
            const tA = new Date(a.last_message_at || a.updated_at || a.created_at || 0).getTime();
            const tB = new Date(b.last_message_at || b.updated_at || b.created_at || 0).getTime();
            return tB - tA;
          });
          currentCache.data.page = newItems.data.page;
          currentCache.data.total_pages = newItems.data.total_pages;
          currentCache.data.total_items = newItems.data.total_items;
        }
      },
      forceRefetch({ currentArg, previousArg }) {
        return currentArg?.page !== previousArg?.page || currentArg?.limit !== previousArg?.limit;
      },
      providesTags: (result) => [{ type: 'Conversations' as any, id: 'LIST' }],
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

    sendMessage: builder.mutation<ApiResponse<ChatMessage>, SendChatMessagePayload>({
      query: ({ conversationId, content, message_type = 'text', media_urls = [], reply_to_id }) => ({
        url: `/conversations/${conversationId}/messages`,
        method: 'POST',
        body: {
          message_type,
          content,
          media_urls,
          ...(reply_to_id ? { reply_to_id } : {}),
        },
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: 'Conversations' as any, id: conversationId },
        { type: 'Conversations' as any, id: 'LIST' },
      ],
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

    deleteConversation: builder.mutation<ApiResponse<void>, string>({
      query: (conversationId) => ({
        url: `/conversations/${conversationId}`,
        method: 'DELETE',
      }),
      async onQueryStarted(conversationId, { dispatch, queryFulfilled }) {
        const patchListResult = dispatch(
          chatApi.util.updateQueryData('getConversations', undefined as any, (draft) => {
            if (draft?.data?.conversations) {
              draft.data.conversations = draft.data.conversations.filter(
                (c) => c.id !== conversationId
              );
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchListResult.undo();
        }
      },
      invalidatesTags: (_result, _error, conversationId) => [
        { type: 'Conversations' as any, id: conversationId },
        { type: 'Conversations' as any, id: 'LIST' },
      ],
    }),

    markConversationRead: builder.mutation<ApiResponse<void>, { conversationId: string; last_message_id: string }>({
      query: ({ conversationId, last_message_id }) => ({
        url: `/conversations/${conversationId}/read`,
        method: 'POST',
        body: { last_message_id },
      }),
      async onQueryStarted({ conversationId }, { dispatch, queryFulfilled }) {
        // Reversible optimistic update for conversation in list cache
        const patchListResult = dispatch(
          chatApi.util.updateQueryData('getConversations', undefined as any, (draft) => {
            if (draft?.data?.conversations) {
              const target = draft.data.conversations.find((c) => c.id === conversationId);
              if (target) {
                target.unread_count = 0;
                target.my_unread = 0;
              }
            }
          })
        );

        // Reversible optimistic update for conversation details cache
        const patchDetailsResult = dispatch(
          chatApi.util.updateQueryData('getConversationDetails', conversationId, (draft) => {
            if (draft?.data) {
              draft.data.unread_count = 0;
              draft.data.my_unread = 0;
            }
          })
        );

        try {
          await queryFulfilled;
        } catch {
          patchListResult.undo();
          patchDetailsResult.undo();
        }
      },
      invalidatesTags: (result, error, { conversationId }) => [
        { type: 'Conversations' as any, id: conversationId },
      ],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetConversationsQuery,
  useGetConversationDetailsQuery,
  useGetConversationMessagesQuery,
  useCreateConversationMutation,
  useSendMessageMutation,
  useEditMessageMutation,
  useDeleteMessageMutation,
  useDeleteConversationMutation,
  useMarkConversationReadMutation,
} = chatApi;
