export interface AgentOfficeAddress {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postal_code?: string;
}

export interface AgentProfileData {
    id: string;
    user_id: string;
    full_name?: string;
    email?: string;
    phone_number?: string;
    agency_name?: string;
    license_number?: string;
    cac_number?: string;
    office_address?: AgentOfficeAddress;
    experience_years?: number;
    specialties?: string[];
    rating?: number;
    total_reviews?: number;
    active_listings_count?: number;
    assigned_landlords_count?: number;
    managed_properties_count?: number;
    verification_status?: string;
    is_email_verified?: boolean;
    is_phone_verified?: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface UpdateAgentProfilePayload {
    agency_name?: string;
    license_number?: string;
    cac_number?: string;
    office_address?: AgentOfficeAddress;
    experience_years?: number;
    specialties?: string[];
}