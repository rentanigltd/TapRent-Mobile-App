export interface ServiceProviderProfileData {
    id: string;
    user_id: string;
    business_name?: string;
    category?: string;
    sub_categories?: string[];
    years_of_experience?: number;
    certifications?: string[];
    service_radius_km?: number;
    approval_status?: 'pending_approval' | 'approved' | 'rejected' | string;
    rejection_reason?: string | null;
    has_claimed_trial?: boolean;
    trial_start_date?: string;
    trial_end_date?: string;
    trial_days_remaining?: number;
    is_subscribed?: boolean;
    rating?: number;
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
    business_name: string;
    category: string;
    sub_categories?: string[];
    years_of_experience?: number;
    certifications?: string[];
    service_radius_km?: number;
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