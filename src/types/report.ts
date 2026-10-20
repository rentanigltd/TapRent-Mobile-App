export type ReportTargetType =
  | 'property'
  | 'user'
  | 'agent'
  | 'service_provider'
  | 'inspection'
  | 'service_request';

export interface ReportPayload {
  target_type: ReportTargetType;
  target_id: string;
  reason_category: string;
  title: string;
  description: string;
  attachments?: string[];
  // Backward compatibility fields
  reason?: string;
  details?: string;
  evidence_urls?: string[];
}

export interface UserReportItem {
  id: string;
  reporter_id: string;
  target_type: ReportTargetType;
  target_id: string;
  reason_category?: string;
  title?: string;
  description?: string;
  reason?: string;
  details?: string;
  attachments?: string[];
  priority?: string;
  status: 'pending' | 'under_review' | 'resolved' | 'dismissed';
  created_at: string;
  updated_at: string;
  has_verified_interaction?: boolean;
  target_snapshot?: Record<string, any>;
  reporter_snapshot?: Record<string, any>;
}

export interface UserReportsResponse {
  reports: UserReportItem[];
  total?: number;
  page?: number;
}
