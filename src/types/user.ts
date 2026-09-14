export type AccountRole = 'Tenant' | 'Landlord' | 'Agent' | 'Service Provider';

export interface User {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
    accountType?: AccountRole | string;
    activeRole?: string;
    tradeCategory?: string;
    trialDaysLeft?: number;
    referralCode?: string;
    createdAt?: string;
    kycStatus?: string;
    country?: string;
    state?: string;
    lga?: string;
}

export interface AuthState {
    isAuthenticated: boolean;
    token: string | null;
    refreshToken: string | null;
    user: User | null;
}
