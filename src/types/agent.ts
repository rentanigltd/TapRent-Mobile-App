export interface AgentProfileData {
    id: string;
    user_id: string;
    agency_name?: string;
    license_number?: string;
    verification_status?: string;
    assigned_landlords_count?: number;
    managed_properties_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface UpdateAgentProfilePayload {
    agency_name?: string;
    license_number?: string;
}