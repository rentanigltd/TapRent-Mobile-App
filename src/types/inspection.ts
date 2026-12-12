export interface InspectionSlot {
    id: string;
    property_id: string;
    date?: string;
    slot_date?: string;
    start_time: string;
    end_time: string;
    is_available?: boolean;
    status?: string;
    max_attendees?: number;
    current_attendees?: number;
}

export interface CreateSingleInspectionSlotPayload {
    date: string;       // YYYY-MM-DD
    start_time: string; // HH:mm
    end_time: string;   // HH:mm
}

export interface SingleInspectionSlotResponseData {
    id?: string;
    property_id?: string;
    slot_date?: string;
    start_time?: string;
    end_time?: string;
    status?: string;
    created_at?: string;
    updated_at?: string;
}

export interface GetInspectionAvailabilityParams {
    property_id: string;
    date?: string;          // Optional: filter by single date YYYY-MM-DD
    start_date?: string;    // Optional: filter by range start YYYY-MM-DD
    end_date?: string;      // Optional: filter by range end YYYY-MM-DD
    status?: 'available' | 'booked' | 'all'; // Optional: default 'available'
    limit?: number;         // Optional: default 100
}

export interface InspectionAvailabilityData {
    property_id: string;
    date?: string;
    start_date?: string;
    end_date?: string;
    total_slots?: number;
    available_slots?: number;
    available_dates?: string[];
    slots: InspectionSlot[];
}

export interface InspectionBooking {
    id: string;
    slot_id: string;
    property_id: string;
    tenant_id: string;
    host_id?: string;
    agent_id?: string;
    my_role?: 'tenant' | 'host' | string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
    inspection_fee?: number;
    payment_status?: 'free' | 'pending_payment' | 'paid' | 'failed' | string;
    payment_reference?: string;
    authorization_url?: string;
    refund_status?: 'pending' | 'approved' | 'rejected' | string;
    tenant_confirmed?: boolean;
    host_confirmed?: boolean;
    rescheduled_count?: number;
    reschedule_reason?: string;
    notes?: string;
    created_at: string;
    updated_at?: string;
}

export interface ApiInspectionItem {
    booking?: InspectionBooking;
    slot?: InspectionSlot;
    // Flat fallbacks for simplified views
    id?: string;
    property_id?: string;
    tenant_id?: string;
    host_id?: string;
    agent_id?: string;
    my_role?: 'tenant' | 'host' | string;
    slot_id?: string;
    status?: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show' | 'Upcoming' | 'Incomplete';
    inspection_fee?: number;
    payment_status?: 'free' | 'pending_payment' | 'paid' | 'failed' | string;
    payment_reference?: string;
    authorization_url?: string;
    refund_status?: 'pending' | 'approved' | 'rejected' | string;
    tenant_confirmed?: boolean;
    host_confirmed?: boolean;
    rescheduled_count?: number;
    reschedule_reason?: string;
    date?: string;
    start_time?: string;
    end_time?: string;
    created_at?: string;
    title?: string;
    isExpanded?: boolean;
    property?: {
        id: string;
        title?: string;
        listing_id?: string;
        listing_type?: string;
        property_description?: string;
        location?: string;
        price?: string | number;
        address?: {
            street?: string;
            area?: string;
            lga?: string;
            city?: string;
            state?: string;
            country?: string;
        };
        images?: {
            main?: string;
            gallery?: string[];
        };
    };
    tenant?: {
        id: string;
        full_name: string;
        phone_number?: string;
        email?: string;
    };
    host?: {
        id: string;
        full_name: string;
        phone_number?: string;
        email?: string;
    };
}

export type InspectionBookingItem = ApiInspectionItem;

export interface BookInspectionPayload {
    slot_id: string;
    notes?: string;
    payment_method?: 'wallet' | 'paystack';
}

export interface RequestInspectionRefundPayload {
    reason: string;
}

export interface UpdateInspectionStatusPayload {
    status: 'confirmed' | 'completed' | 'cancelled' | 'no_show';
    notes?: string;
    reason?: string;
}

export interface VerifyInspectionPaymentPayload {
    reference?: string;
}

export interface VerifyInspectionPaymentData {
    booking?: InspectionBooking;
    payment_status?: string;
    inspection_fee?: number;
}

export interface RescheduleInspectionPayload {
    new_slot_id: string;
    reason?: string;
}

export interface InspectionInventoryChecklist {
    // Universal 5-point post-inspection checklist keys (backend checklist is a dynamic map/object)
    accurate_as_advertised?: boolean;
    motorable_access_road?: boolean;
    connected_to_grid?: boolean;
    located_in_swamp_area?: boolean;
    recommend_to_users?: boolean;
    // Optional legacy read-compatibility keys for historical logs
    running_water?: boolean;
    dedicated_prepaid_meter?: boolean;
    tiled_floors?: boolean;
    security_guard?: boolean;
    dedicated_parking?: boolean;
    [key: string]: boolean | undefined;
}

export interface InspectionInventoryLogPayload {
    accuracy_score: number; // 1 to 10
    checklist: InspectionInventoryChecklist;
    review?: string;
}

export interface InspectionInventoryLogData {
    id: string;
    booking_id: string;
    property_id: string;
    tenant_id: string;
    accuracy_score: number;
    checklist: InspectionInventoryChecklist;
    review?: string;
    created_at: string;
}

