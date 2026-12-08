import type { GeneralUserProfileData } from '@/types/user';
import type { ServiceProviderProfileData } from '@/types/service-provider';

export type ServiceProviderProfileState =
    | 'loading'
    | 'exists'
    | 'missing'
    | 'unauthorized'
    | 'error';

export type ServiceProviderVerificationState =
    | 'loading'
    | 'not_started'
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'error';

export interface ResolveServiceProviderProfileStateInput {
    generalData?: GeneralUserProfileData | null;
    isLoadingUserProfile?: boolean;
    userProfileError?: unknown;
    serviceProviderData?: ServiceProviderProfileData | null;
    isLoadingSpProfile?: boolean;
    spProfileError?: unknown;
}

export interface ResolveServiceProviderVerificationStateInput extends ResolveServiceProviderProfileStateInput {
    profileState?: ServiceProviderProfileState;
}

/**
 * Extracts HTTP status code from RTK Query / FetchBaseQueryError or standard Error objects.
 */
export function extractErrorStatus(error: unknown): number | string | null {
    if (!error || typeof error !== 'object') {
        return null;
    }

    const err = error as Record<string, unknown>;
    if (typeof err.status === 'number' || typeof err.status === 'string') {
        return err.status;
    }
    if (typeof err.originalStatus === 'number') {
        return err.originalStatus;
    }
    if (err.data && typeof err.data === 'object') {
        const data = err.data as Record<string, unknown>;
        if (typeof data.status === 'number' || typeof data.status === 'string') {
            return data.status;
        }
        if (typeof data.statusCode === 'number') {
            return data.statusCode;
        }
    }
    return null;
}

/**
 * Extracts a human-readable message from an RTK Query / API error.
 */
export function extractErrorMessage(error: unknown): string {
    if (!error) return '';
    if (typeof error === 'string') return error;
    if (typeof error === 'object') {
        const err = error as Record<string, unknown>;
        if (err.data && typeof err.data === 'object') {
            const data = err.data as Record<string, unknown>;
            if (typeof data.error === 'string') return data.error;
            if (typeof data.message === 'string') return data.message;
        }
        if (typeof err.error === 'string') return err.error;
        if (typeof err.message === 'string') return err.message;
    }
    return '';
}

export function isNotFoundError(error: unknown): boolean {
    if (!error) return false;
    const status = extractErrorStatus(error);
    if (status === 404 || status === '404') {
        return true;
    }
    const message = extractErrorMessage(error).toLowerCase();
    return (
        message.includes('service provider profile not found') ||
        message.includes('profile not found') ||
        message.includes('404')
    );
}

export function isUnauthorizedError(error: unknown): boolean {
    if (!error) return false;
    const status = extractErrorStatus(error);
    return status === 401 || status === 403 || status === '401' || status === '403';
}

/**
 * Authoritatively determines whether a Service Provider profile exists on the backend.
 *
 * Rules (SP-002):
 * 1. Never infer profile absence from missing local `user.tradeCategory`.
 * 2. Distinguish 404/not-found ('missing') from network/server errors ('error') and 401/403 ('unauthorized').
 * 3. Use `GET /service-provider/profile` record fields (`id`, `user_id`, `category`) and
 *    `GET /user/profile` (`personas.has_service_provider_profile`) as authoritative sources.
 */
export function resolveServiceProviderProfileState(
    input: ResolveServiceProviderProfileStateInput
): ServiceProviderProfileState {
    const {
        generalData,
        isLoadingUserProfile = false,
        userProfileError,
        serviceProviderData,
        isLoadingSpProfile = false,
        spProfileError,
    } = input;

    if (isUnauthorizedError(userProfileError) || isUnauthorizedError(spProfileError)) {
        return 'unauthorized';
    }

    const hasSpRecord = Boolean(
        serviceProviderData &&
            (serviceProviderData.id ||
                serviceProviderData.user_id ||
                serviceProviderData.category ||
                serviceProviderData.business_name)
    );

    const hasPersonaFlag = generalData?.personas?.has_service_provider_profile === true;

    if (hasSpRecord || hasPersonaFlag) {
        return 'exists';
    }

    if (isLoadingUserProfile || isLoadingSpProfile) {
        return 'loading';
    }

    const spNotFound = isNotFoundError(spProfileError);

    // If spProfileError is a non-404 error (e.g., FETCH_ERROR, 500, timeout), report 'error'
    if (spProfileError && !spNotFound) {
        return 'error';
    }

    // If userProfileError is present and we don't have a definitive 404 from spProfile, report 'error'
    if (userProfileError && !spNotFound) {
        return 'error';
    }

    if (
        spNotFound ||
        (generalData?.personas && generalData.personas.has_service_provider_profile === false)
    ) {
        return 'missing';
    }

    // If neither query has loaded data nor thrown an error yet, treat as loading
    return 'loading';
}

/**
 * Authoritatively resolves the Service Provider's verification and review status.
 *
 * Rules (SP-002):
 * - Never infer verification approval from local flags alone.
 * - Combines `serviceProviderData.approval_status` and `generalData.kyc.verification_status`.
 */
export function resolveServiceProviderVerificationState(
    input: ResolveServiceProviderVerificationStateInput
): ServiceProviderVerificationState {
    const profileState =
        input.profileState ?? resolveServiceProviderProfileState(input);

    if (profileState === 'loading') {
        return 'loading';
    }

    if (profileState === 'error' || profileState === 'unauthorized') {
        return 'error';
    }

    const approvalStatus = (input.serviceProviderData?.approval_status ?? '')
        .toString()
        .trim()
        .toLowerCase();
    const kycStatus = (input.generalData?.kyc?.verification_status ?? '')
        .toString()
        .trim()
        .toLowerCase();

    if (approvalStatus === 'approved') {
        return 'approved';
    }

    if (
        approvalStatus === 'rejected' ||
        approvalStatus === 'declined' ||
        kycStatus === 'rejected' ||
        kycStatus === 'declined'
    ) {
        return 'rejected';
    }

    if (approvalStatus === 'pending_approval' || approvalStatus === 'pending') {
        return 'pending';
    }

    if (!approvalStatus && (kycStatus === 'verified' || kycStatus === 'approved')) {
        return 'approved';
    }

    if (
        approvalStatus === 'pending_approval' ||
        approvalStatus === 'pending' ||
        kycStatus === 'pending' ||
        kycStatus === 'in_review'
    ) {
        return 'pending';
    }

    if (profileState === 'missing') {
        return 'not_started';
    }

    // Profile exists (e.g. Step 1 completed) and awaiting review or KYC completion
    if (profileState === 'exists' && input.serviceProviderData?.category) {
        return 'pending';
    }

    return 'not_started';
}
