export interface ChatUserParticipant {
  user_id: string;
  full_name: string;
  email?: string;
  phone_number?: string;
  role?: string;
  avatar_url?: string;
  name?: string;
  avatar?: string;
  is_online?: boolean;
  last_seen_at?: string | null;
}

export interface ConversationParticipantItem {
  conversation_id?: string;
  user_id?: string;
  last_read_at?: string;
  unread_count?: number;
  is_muted?: boolean;
  is_blocked?: boolean;
  joined_at?: string;
  profile?: {
    user_id?: string;
    full_name?: string;
    name?: string;
    email?: string;
    phone_number?: string;
    role?: string;
    avatar_url?: string;
    avatar?: string;
    is_online?: boolean;
    last_seen_at?: string | null;
  };
  is_online?: boolean;
  last_seen_at?: string | null;
  full_name?: string;
  name?: string;
  avatar_url?: string;
  avatar?: string;
}

export interface GetConversationsParams {
  page?: number;
  limit?: number;
}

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

export interface SendChatMessagePayload {
  conversationId: string;
  content: string;
  message_type?: 'text' | 'image' | 'document' | string;
  media_urls?: string[];
  reply_to_id?: string;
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

export interface ConversationsResponse {
  conversations: Conversation[];
  items?: Conversation[];
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface Conversation {
  id: string;
  context_type?: 'direct' | 'property' | 'service_request' | 'hire_agent' | 'tenancy' | string;
  context_id?: string;
  participant?: ChatUserParticipant;
  recipient?: ChatUserParticipant;
  participants?: ConversationParticipantItem[];
  last_message_preview?: string;
  last_message_at?: string;
  my_unread?: number;
  last_message?: {
    id?: string;
    content?: string;
    message_type?: 'text' | 'image' | 'document' | string;
    created_at?: string;
    sender_id?: string;
  } | null;
  unread_count?: number;
  created_at?: string;
  updated_at?: string;
  // UI helper fields (retained for backward compatibility)
  userName?: string;
  userAvatar?: string;
  lastMessage?: string;
  timestamp?: string;
  unread?: boolean;
}

export interface ConversationListItem {
  id: string;
  userName: string;
  userAvatar?: string;
  lastMessage: string;
  timestamp: string;
  rawTimestamp: number;
  unread: boolean;
  unreadCount: number;
  contextType: 'property' | 'service_request' | 'direct' | 'hire_agent' | 'tenancy' | string;
  contextId: string;
  counterpartId?: string;
  counterpartRole?: string;
  isContextFallback?: boolean;
}

export interface ChatMessageReply {
  id: string;
  sender_id?: string;
  sender_name?: string;
  content?: string;
  message_type?: 'text' | 'image' | 'document' | string;
  media_url?: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  message_type: 'text' | 'image' | 'document' | string;
  content: string;
  media_urls?: string[];
  reply_to_id?: string | null;
  reply_to?: ChatMessageReply | null;
  is_edited?: boolean;
  edited_at?: string | null;
  is_deleted?: boolean;
  deleted_at?: string | null;
  created_at: string;
  sender?: ChatUserParticipant;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed' | 'unknown' | string;
  client_id?: string;
  // UI helper fields
  isSender?: boolean;
  isSystem?: boolean;
  systemIcon?: string;
  isTyping?: boolean;
  timestamp?: string;
  text?: string;
}

export type WSActionType =
  | 'subscribe'
  | 'unsubscribe'
  | 'send_message'
  | 'typing_start'
  | 'typing_stop'
  | 'mark_read';

export type WSEventType =
  | 'message:new'
  | 'message:edited'
  | 'message:deleted'
  | 'user:typing'
  | 'user:read'
  | 'user:presence'
  | 'error';

export interface WSInboundPayload {
  action?: WSActionType;
  type?: WSActionType;
  conversation_id?: string;
  message_type?: 'text' | 'image' | 'document' | string;
  content?: string;
  media_urls?: string[];
  last_message_id?: string;
  payload?: Record<string, any>;
}

export interface UserTypingData {
  conversation_id: string;
  user_id: string;
  is_typing: boolean;
}

export interface UserReadData {
  conversation_id: string;
  user_id: string;
  last_message_id: string;
  read_at: string;
}

export interface UserPresenceData {
  user_id: string;
  status?: 'online' | 'offline' | string;
  is_online?: boolean;
  last_seen_at?: string | null;
}

export interface WSErrorData {
  code?: string;
  message: string;
}

export interface WSOutboundFrame {
  event?: WSEventType;
  type?: WSEventType;
  conversation_id?: string;
  data?: any;
  payload?: any;
}

