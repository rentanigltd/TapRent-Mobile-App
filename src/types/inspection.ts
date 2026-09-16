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

export interface InspectionBooking {
    id: string;
    slot_id: string;
    property_id: string;
    tenant_id: string;
    host_id?: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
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
    slot_id?: string;
    status?: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'Upcoming' | 'Incomplete';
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
}

export interface UpdateInspectionStatusPayload {
    status: 'confirmed' | 'completed' | 'cancelled';
    notes?: string;
}

