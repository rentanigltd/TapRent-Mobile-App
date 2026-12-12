import type { AccountRole, BackendRole, SwitchableBackendRole } from '@/utils/roles';

export type { AccountRole, BackendRole, SwitchableBackendRole };

export interface User {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
    accountType?: AccountRole | string;
    activeRole?: BackendRole | string;
    tradeCategory?: string;
    trialDaysLeft?: number;
    referralCode?: string;
    createdAt?: string;
    kycStatus?: string;
    country?: string;
    state?: string;
    lga?: string;
    is_prime_user?: boolean;
    isPrimeUser?: boolean;
    lastNameChangeDate?: string;
}

export interface AuthState {
    isAuthenticated: boolean;
    isInitialized?: boolean;
    token: string | null;
    refreshToken: string | null;
    user: User | null;
}



export interface UserKycInfo {
    id?: string;
    user_id?: string;
    country?: string;
    state?: string;
    lga?: string;
    id_type?: string;
    id_number?: string;
    id_image_url?: string;
    avatar_url?: string;
    verification_status?: string;
    rejection_reason?: string;
    notes?: string;
    verified_at?: string;
    verified_by?: string;
    created_at?: string;
    updated_at?: string;
}


export interface ActiveProfileInfo {
    id?: string;
    user_id?: string;
    employment_status?: string;
    monthly_income_range?: string;
    agency_name?: string;
    cac_number?: string;
    experience_years?: number;
    license_number?: string;
    office_address?: Record<string, any>;
    rating?: number;
    company_name?: string;
    is_corporate?: boolean;
    tax_id?: string;
    created_at?: string;
    updated_at?: string;
}

export interface PersonasInfo {
    has_tenant_profile: boolean;
    has_landlord_profile: boolean;
    has_agent_profile: boolean;
    has_service_provider_profile: boolean;
}

export interface GeneralUserProfileData {
    id: string;
    full_name: string;
    email: string;
    phone_number: string;
    active_role: BackendRole | string;
    referral_code?: string;
    is_email_verified?: boolean;
    is_phone_verified?: boolean;
    kyc?: UserKycInfo | null;
    active_profile?: ActiveProfileInfo;
    personas?: PersonasInfo;
    is_prime_user?: boolean;
    has_security_question?: boolean;
    security_question?: string;
    created_at?: string;
    updated_at?: string;
}

export interface UpdateSecurityQuestionPayload {
    question: string;
    answer: string;
    password: string;
}

export interface SendUserEmailOtpPayload {
    email?: string;
}

export interface VerifyUserEmailOtpPayload {
    otp: string;
    email?: string;
}

export interface SendUserPhoneOtpPayload {
    phone_number?: string;
}

export interface VerifyUserPhoneOtpPayload {
    otp: string;
    phone_number?: string;
}

export interface ChangePasswordPayload {
    current_password: string;
    new_password: string;
    confirm_password: string;
}

export interface ChangePasswordResponseData {
    access_token?: string;
    refresh_token?: string;
    token_type?: string;
    expires_at?: number;
    user?: {
        id?: string;
        full_name?: string;
        email?: string;
        phone_number?: string;
        role?: string;
        active_role?: string;
        status?: string;
        referral_code?: string;
        is_phone_verified?: boolean;
        is_email_verified?: boolean;
        must_change_password?: boolean;
        profile?: Record<string, unknown>;
    };
}

export interface UpdateGeneralKycPayload {
    country?: string;
    state?: string;
    lga?: string;
    id_type?: string; // bvn, nin, international_passport, driver_license
    id_number?: string;
    id_image_url?: string;
    avatar_url?: string;
    full_name?: string;
}

export interface EmergencyContact {
    name: string;
    relationship: string;
    phone_number: string;
    email: string;
}

export interface GuarantorInfo {
    name: string;
    relationship: string;
    phone_number: string;
    email: string;
    address: string;
    employer: string;
}

export interface UpdateTenantProfilePayload {
    employment_status: string;
    monthly_income_range: string;
    credit_score?: number;
    emergency_contact?: EmergencyContact;
    guarantor_info?: GuarantorInfo;
}

export interface TenantProfileResponseData {
    id: string;
    user_id: string;
    full_name: string;
    email: string;
    phone_number: string;
    employment_status?: string;
    monthly_income_range?: string;
    credit_score?: number;
    emergency_contact?: EmergencyContact;
    guarantor_info?: GuarantorInfo;
    created_at?: string;
    updated_at?: string;
}
