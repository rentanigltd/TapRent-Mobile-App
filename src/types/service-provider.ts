export interface ServiceProviderProfileData {
    id: string;
    user_id: string;
    trade_category?: string;
    business_name?: string;
    hourly_rate?: string | number;
    rating?: number;
    verification_status?: string;
    completed_jobs_count?: number;
    created_at?: string;
    updated_at?: string;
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