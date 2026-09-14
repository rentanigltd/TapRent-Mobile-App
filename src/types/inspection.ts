export interface InspectionSlot {
    id: string;
    property_id: string;
    date: string;
    start_time: string;
    end_time: string;
    is_available: boolean;
    max_attendees?: number;
    current_attendees?: number;
}

export interface InspectionBookingItem {
    id: string;
    property_id: string;
    tenant_id: string;
    slot_id: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    date: string;
    start_time: string;
    end_time: string;
    created_at: string;
    property?: {
        id: string;
        title: string;
        location: string;
        price: string;
    };
    tenant?: {
        id: string;
        full_name: string;
        phone_number: string;
        email: string;
    };
}

export interface BookInspectionPayload {
    slot_id: string;
    notes?: string;
}

export interface UpdateInspectionStatusPayload {
    status: 'confirmed' | 'completed' | 'cancelled';
    notes?: string;
}
