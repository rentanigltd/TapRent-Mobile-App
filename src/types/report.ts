export type ReportTargetType = 'property' | 'user' | 'agent' | 'service_provider';

export interface ReportPayload {
  target_type: ReportTargetType;
  target_id: string;
  reason: string;
  details?: string;
  evidence_urls?: string[];
}

export interface UserReportItem {
  id: string;
  reporter_id: string;
  target_type: ReportTargetType;
  target_id: string;
  reason: string;
  details?: string;
  status: 'pending' | 'under_review' | 'resolved' | 'dismissed';
  created_at: string;
  updated_at: string;
  target_snapshot?: Record<string, any>;
  reporter_snapshot?: Record<string, any>;
}

export interface UserReportsResponse {
  reports: UserReportItem[];
  total?: number;
  page?: number;
}
