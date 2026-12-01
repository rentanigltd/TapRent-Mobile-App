export interface EmergencyContact {
    name: string;
    relationship: string;
    phone_number: string;
    phone?: string;
    email: string;
}

export interface GuarantorInfo {
    name: string;
    relationship: string;
    phone_number: string;
    phone?: string;
    email: string;
    address: string;
    employer: string;
}

export interface TenantProfileData {
    id: string;
    user_id: string;
    full_name: string;
    email: string;
    phone_number: string;
    role: string;
    employment_status?: string;
    monthly_income_range?: string;
    credit_score?: number | string;
    emergency_contact?: EmergencyContact;
    guarantor_info?: GuarantorInfo;
    country?: string;
    state?: string;
    lga?: string;
    id_type?: string;
    id_number?: string;
    avatar_url?: string;
    verification_status?: string;
    created_at?: string;
    updated_at?: string;
}

export interface UpdateTenantProfilePayload {
    employment_status?: string;
    monthly_income_range?: string;
    credit_score?: number | string;
    emergency_contact?: EmergencyContact;
    guarantor_info?: GuarantorInfo;
}

export interface RentApplicationPayload {
    proposed_move_in_date?: string; // YYYY-MM-DD
    lease_duration_months?: number; // Integer e.g. 6, 12, 24
    offered_rent?: number;          // Optional negotiated amount
    notes?: string;                 // Optional tenant notes / terms
    // Backward compatibility aliases
    move_in_date?: string;
    lease_term_months?: number;
    additional_notes?: string;
}

export interface CancelTenantApplicationPayload {
    reason?: string;
}

export interface RentApplicationData {
    id: string;
    property_id: string;
    property_title?: string;
    property_address?: string;
    property_image?: string;
    listed_rent?: number | string;
    asking_rent?: number | string;
    property_price?: number | string;
    landlord_id?: string;
    tenant_id?: string;
    status: 'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'cancelled';
    proposed_move_in_date?: string;
    lease_duration_months?: number;
    offered_rent?: number | null;
    notes?: string;
    rejection_reason?: string | null;
    reviewed_at?: string | null;
    created_at: string;
    updated_at: string;
    // Backward compatibility aliases
    move_in_date?: string;
    lease_term_months?: number;
    additional_notes?: string;
    property?: {
        id: string;
        title: string;
        location: string;
        address?: string;
        price: string | number;
        images?: string[];
        image_url?: string;
    };
}

export interface ActiveTenancyData {
    tenancy_id?: string;
    id?: string;
    property_id: string;
    property_title?: string;
    property_address?: string;
    property_image?: string;
    tenant_id?: string;
    landlord_id: string;
    landlord_name?: string;
    landlord_email?: string;
    landlord_phone?: string;
    start_date: string;
    end_date: string;
    rent_amount: number | string;
    payment_frequency?: string;
    caution_fee?: number | string;
    service_charge?: number | string;
    days_remaining?: number;
    status: 'active' | 'terminated' | 'expired' | 'pending' | 'inactive' | string;
    payment_status?: string | null;
    created_at?: string;
    updated_at?: string;
    property?: {
        id: string;
        title: string;
        location: string;
        address?: string;
        price: string | number;
        images?: string[];
    };
    landlord?: {
        id: string;
        full_name: string;
        phone_number: string;
        email: string;
    };
}

export interface ActiveTenanciesEnvelope {
    tenancies?: ActiveTenancyData[];
    active_tenancy?: ActiveTenancyData | null;
    total?: number;
    page?: number;
    limit?: number;
}

export type ActiveTenanciesResponseData = ActiveTenanciesEnvelope | ActiveTenancyData;

export function extractPrimaryActiveTenancy(
    data?: ActiveTenanciesResponseData | null
): ActiveTenancyData | null {
    if (!data || typeof data !== 'object') return null;
    if ('active_tenancy' in data && data.active_tenancy) {
        return data.active_tenancy;
    }
    if ('tenancies' in data && Array.isArray(data.tenancies) && data.tenancies.length > 0) {
        return data.tenancies[0];
    }
    if ('tenancy_id' in data || 'property_id' in data || 'id' in data) {
        return data as ActiveTenancyData;
    }
    return null;
}
