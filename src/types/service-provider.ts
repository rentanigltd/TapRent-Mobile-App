export interface ServiceProviderProfileData {
    id: string;
    user_id: string;
    trade_category?: string;
    business_name?: string;
    hourly_rate?: string | number;
    rating?: number;
    verification_status?: string;
    approval_status?: 'pending_approval' | 'approved' | 'rejected' | string;
    has_claimed_trial?: boolean;
    trial_start_date?: string;
    trial_end_date?: string;
    completed_jobs_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface ClaimTrialResponseData {
    trial_start_date: string;
    trial_end_date: string;
    trial_days_remaining: number;
    status: string;
}

export interface UpdateServiceProviderProfilePayload {
    trade_category?: string;
    business_name?: string;
    hourly_rate?: string | number;
}

export interface ServiceJobItem {
    id: string;
    title: string;
    description: string;
    property_location: string;
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    requested_by: string;
    created_at: string;
}