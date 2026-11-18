export type JobCategory =
  | 'plumbing'
  | 'electrical'
  | 'carpentry'
  | 'painting'
  | 'cleaning'
  | 'moving'
  | 'hvac'
  | 'roofing'
  | 'masonry'
  | 'appliance_repair';

export type JobStatus =
  | 'draft'
  | 'published'
  | 'applications_closed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type JobBudgetType = 'fixed' | 'negotiable' | 'hourly';

export interface JobListing {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  category: JobCategory;
  service_type?: string;
  budget_amount: number;
  budget_min?: number;
  budget_max?: number;
  currency?: string;
  budget_type?: JobBudgetType;
  status: JobStatus;
  state?: string;
  city?: string;
  lga?: string;
  address?: string;
  lat?: number;
  lng?: number;
  distance_km?: number;
  application_count?: number;
  applicant_count?: number;
  assigned_provider_id?: string;
  assigned_application_id?: string;
  scheduled_date?: string;
  attachments?: string[];
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  is_redacted?: boolean;
  redaction_reason?: string;
  my_application?: JobApplication;
  owner_name?: string;
  owner?: {
    id: string;
    full_name: string;
    email?: string;
    phone_number?: string;
    avatar_url?: string;
  };
}

export interface JobCreatePayload {
  title: string;
  description: string;
  category: JobCategory;
  service_type?: string;
  budget_amount: number;
  budget_type?: JobBudgetType;
  currency?: string;
  state?: string;
  city?: string;
  lga?: string;
  address?: string;
  lat?: number;
  lng?: number;
  scheduled_date?: string;
  attachments?: string[];
  publish_immediately?: boolean;
}

export interface JobUpdatePayload {
  title?: string;
  description?: string;
  category?: JobCategory;
  service_type?: string;
  budget_amount?: number;
  budget_type?: JobBudgetType;
  state?: string;
  city?: string;
  lga?: string;
  address?: string;
  scheduled_date?: string;
  attachments?: string[];
  status?: JobStatus;
}

export interface JobFeedFilterParams {
  category?: JobCategory;
  service_type?: string;
  status?: JobStatus;
  state?: string;
  city?: string;
  lga?: string;
  min_budget?: number;
  max_budget?: number;
  lat?: number;
  lng?: number;
  radius_km?: number;
  page?: number;
  limit?: number;
}

export interface JobApplication {
  id: string;
  job_id: string;
  applicant_id: string;
  proposed_amount: number;
  currency?: string;
  estimated_duration_days: number;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  job_title?: string;
  job_category?: string;
  job?: Partial<JobListing>;
  created_at: string;
  updated_at: string;
  applicant?: {
    id: string;
    full_name: string;
    phone_number?: string;
    email?: string;
    avatar_url?: string;
    rating?: number;
    completed_jobs_count?: number;
    trade_category?: string;
  };
}

export interface ProposalSubmitPayload {
  proposed_amount: number;
  currency?: string;
  estimated_duration_days: number;
  message: string;
}

export interface ProposalRejectPayload {
  reason?: string;
}

export interface JobCompletePayload {
  notes?: string;
  completion_photos?: string[];
}

export interface JobCancelPayload {
  reason: string;
}

export interface JobAuditEvent {
  id: string;
  job_id: string;
  actor_id: string;
  actor_name: string;
  event_type: string;
  from_status?: string;
  to_status?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface JobApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface JobsListResponse {
  jobs: JobListing[];
  total?: number;
  page?: number;
  limit?: number;
}
