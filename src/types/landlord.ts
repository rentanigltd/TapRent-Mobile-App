import { EmergencyContact, GuarantorInfo } from "@/types/tenant";

export interface LandlordProfileData {
    id: string;
    user_id: string;
    company_name?: string;
    tax_id?: string;
    is_corporate?: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface UpdateLandlordProfilePayload {
    company_name?: string;
    tax_id?: string;
    is_corporate?: boolean;
}

export interface LandlordDashboardData {
    total_properties: number;
    active_tenancies: number;
    total_revenue: number;
    pending_applications: number;
    recent_activities?: {
        id: string;
        description: string;
        created_at: string;
    }[];
}

export interface LandlordApplicationApplicant {
    id?: string;
    user_id?: string;
    full_name?: string;
    email?: string;
    phone_number?: string;
    avatar_url?: string;
    employment_status?: string;
    monthly_income_range?: string;
    credit_score?: number | string;
    verification_status?: string;
    emergency_contact?: EmergencyContact;
    guarantor_info?: GuarantorInfo;
}

export interface LandlordApplicationItem {
    id: string;
    property_id: string;
    property_title?: string;
    property_address?: string;
    listed_rent?: number | string;
    asking_rent?: number | string;
    property_price?: number | string;
    tenant_id: string;
    landlord_id?: string;
    status: 'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'cancelled';
    // Documented contract fields (GET /landlord/applications & GET /landlord/applications/:application_id)
    proposed_move_in_date?: string;
    lease_duration_months?: number;
    offered_rent?: number | null;
    notes?: string;
    rejection_reason?: string | null;
    reviewed_at?: string | null;
    applicant?: LandlordApplicationApplicant;
    // Legacy backward-compatibility aliases
    move_in_date?: string;
    lease_term_months?: number;
    additional_notes?: string;
    created_at: string;
    updated_at: string;
    tenant?: LandlordApplicationApplicant;
    property?: {
        id: string;
        title: string;
        location: string;
        address?: string;
        price: string | number;
        images?: string[];
    };
}

export interface LandlordTenantItem {
    tenancy_id: string;
    id: string;
    property_id: string;
    property_title: string;
    property_address?: string;
    unit_number?: string;
    tenant_id?: string;
    tenant_name: string;
    tenant_email?: string;
    tenant_phone?: string;
    email?: string;
    phone_number?: string;
    landlord_id?: string;
    application_id?: string;
    rent_amount: string | number;
    payment_frequency?: string;
    caution_fee?: number | string;
    service_charge?: number | string;
    start_date: string;
    end_date: string;
    days_remaining?: number;
    status: 'active' | 'terminated' | 'expired' | string;
    payment_status?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface AssignOfflineTenantPayload {
    tenant_identifier?: string;
    tenant_name?: string;
    phone_number?: string;
    email?: string;
    start_date: string;
    end_date: string;
    rent_amount: string | number;
    payment_frequency?: string;
    caution_fee?: number;
    service_charge?: number;
}

export interface CreateBatchSlotsPayload {
    start_date?: string;
    end_date?: string;
    date?: string;
    exclude_weekends?: boolean;
    days_of_week?: string[];
    start_time: string;
    end_time: string;
    slot_duration_minutes?: number;
    break_duration_minutes?: number;
}

export interface BatchSlotItem {
    id: string;
    property_id: string;
    slot_date: string;
    start_time: string;
    end_time: string;
    status: string;
    created_at?: string;
    updated_at?: string;
}

export interface BatchSlotsResponseData {
    property_id: string;
    start_date: string;
    end_date: string;
    total_days: number;
    count: number;
    slots: BatchSlotItem[];
}

export interface CreateSingleSlotPayload {
    date: string;
    start_time: string;
    end_time: string;
}

export interface SingleSlotResponseData {
    id?: string;
    property_id?: string;
    slot_date?: string;
    start_time?: string;
    end_time?: string;
    status?: string;
    created_at?: string;
    updated_at?: string;
}
