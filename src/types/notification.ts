export interface UserNotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  data?: any;
  created_at: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  isRead?: boolean;
  type?: string;
  data?: any;
}
