export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  isRead?: boolean;
  type?: string;
  data?: any;
}
