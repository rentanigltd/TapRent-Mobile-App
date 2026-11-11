import type { BackendRole } from '@/utils/roles';

export interface LoginPayload {
    email: string;
    password: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
    error?: string;
}

export interface UserProfileInfo {
    id?: string;
    user_id?: string;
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

export interface LoginUser {
    id: string;
    user_id?: string;
    full_name: string;
    name?: string;
    email: string;
    phone_number: string;
    phone?: string;
    role: string;
    avatar?: string;
    avatar_url?: string;
    referral_code?: string;
    profile?: UserProfileInfo;
    created_at?: string;
    updated_at?: string;
}

export interface LoginResponseData {
    access_token: string;
    refresh_token?: string;
    token_type?: string;
    expires_at?: number;
    user: LoginUser;
}

export interface RestoreAccountPayload {
    email: string;
    password: string;
}

export type RestoreAccountResponseData = LoginResponseData;

export interface RegisterPayload {
    password: string;
    confirm_password: string;
    full_name: string;
    phone_number: string;
    email: string;
    role: BackendRole;
    referral_code?: string;
}

export interface RegisteredUser {
    id: string;
    full_name: string;
    email: string;
    phone_number: string;
    role: string;
    referral_code?: string;
    created_at?: string;
    updated_at?: string;
}

export interface RegisterResponseData {
    token?: string;
    access_token?: string;
    refresh_token?: string;
    token_type?: string;
    expires_at?: number;
    user: RegisteredUser;
}

export interface VerifyPhoneOtpPayload {
    phone_number: string;
    otp: string;
}

export interface VerifyPhoneOtpResponseData {
    is_phone_verified: boolean;
}

export interface SendPhoneOtpPayload {
    phone_number: string;
}

export interface SendPhoneOtpResponseData {
    phone_number?: string;
    expires_in_seconds?: number;
    debug_otp?: string;
}

export interface TenantProfileData {
    id: string;
    user_id: string;
    full_name: string;
    email: string;
    phone_number: string;
    role: string;
    country?: string;
    state?: string;
    lga?: string;
    id_type?: string;
    id_number?: string;
    national_id?: string;
    avatar_url?: string;
    profile_image_url?: string;
    id_image_url?: string;
    id_scan_url?: string;
    verification_status?: string;
    verified_at?: string;
    created_at?: string;
    updated_at?: string;
}


export interface LogoutPayload {
    refresh_token?: string;
}

export interface ForgotPasswordPayload {
    email: string;
}

export interface ForgotPasswordResponseData {
    email: string;
    expires_in_seconds?: number;
    debug_otp?: string;
}

export interface VerifyForgotPasswordOtpPayload {
    email: string;
    otp: string;
}

export interface VerifyForgotPasswordOtpResponseData {
    reset_token: string;
    expires_in_seconds?: number;
}

export interface ResetPasswordPayload {
    reset_token: string;
    password: string;
}