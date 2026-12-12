export type SupportTicketCategory =
  | 'billing'
  | 'inspection'
  | 'property'
  | 'account'
  | 'dispute'
  | 'technical'
  | 'other';

export type SupportTicketPriority = 'low' | 'normal' | 'high' | 'urgent';

export type SupportTicketStatus =
  | 'open'
  | 'in_progress'
  | 'waiting_on_user'
  | 'resolved'
  | 'closed';

export interface SupportTicket {
  id: string;
  ticket_number?: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  assigned_to?: string | null;
  assigned_to_name?: string | null;
  category: SupportTicketCategory | string;
  priority: SupportTicketPriority | string;
  subject: string;
  status: SupportTicketStatus | string;
  related_entity_type?: string;
  related_entity_id?: string;
  assigned_at?: string | null;
  closed_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface SupportTicketMessage {
  id: string;
  ticket_id: string;
  sender_id: string;
  sender_name?: string;
  sender_role?: string;
  message: string;
  attachments?: string[];
  is_internal_note?: boolean;
  created_at: string;
}

export interface SupportTicketsListData {
  tickets: SupportTicket[];
  total_records: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface SupportTicketDetailData {
  ticket: SupportTicket;
  messages: SupportTicketMessage[];
}

export interface GetSupportTicketsParams {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  category?: string;
  search?: string;
}

export interface CreateSupportTicketPayload {
  subject: string;
  message: string;
  category?: SupportTicketCategory;
  priority?: SupportTicketPriority;
  attachments?: string[];
  related_entity_type?: string;
  related_entity_id?: string;
}

export interface ReplySupportTicketPayload {
  message: string;
  attachments?: string[];
  is_internal_note?: boolean;
}

