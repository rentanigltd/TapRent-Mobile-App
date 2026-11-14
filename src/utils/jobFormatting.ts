import type { JobListing } from '@/types/job';

export const JOB_DATE_UNAVAILABLE_LABEL = 'Date unavailable';

const CLOCK_SKEW_TOLERANCE_MS = 5 * 60 * 1000; // 5 minutes
const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const MAX_RELATIVE_DAYS = 30;

/**
 * Checks whether an ISO timestamp string is null, empty, unparseable, or a Go/SQL zero-value date
 * (such as `0001-01-01T00:00:00Z` or dates prior to 1971).
 */
export function isZeroOrInvalidTimestamp(isoString?: string | null): boolean {
    if (!isoString || typeof isoString !== 'string') {
        return true;
    }

    const trimmed = isoString.trim();
    if (!trimmed) {
        return true;
    }

    if (trimmed.startsWith('0001-01-01') || trimmed.startsWith('0000-')) {
        return true;
    }

    const parsedMs = Date.parse(trimmed);
    if (!Number.isFinite(parsedMs)) {
        return true;
    }

    const year = new Date(parsedMs).getUTCFullYear();
    return year <= 1970;
}

/**
 * Resolves the authoritative display timestamp for a job listing:
 * - For draft jobs (`status === 'draft'`), uses `created_at` (fallback `updated_at`).
 * - For published / non-draft jobs, prefers `published_at` if valid, falling back to `created_at`.
 */
export function resolveJobDisplayTimestamp(job?: Partial<JobListing> | null): string | null {
    if (!job) {
        return null;
    }

    if (job.status === 'draft') {
        if (!isZeroOrInvalidTimestamp(job.created_at)) {
            return job.created_at!.trim();
        }
        if (!isZeroOrInvalidTimestamp(job.updated_at)) {
            return job.updated_at!.trim();
        }
        return null;
    }

    if (!isZeroOrInvalidTimestamp(job.published_at)) {
        return job.published_at!.trim();
    }

    if (!isZeroOrInvalidTimestamp(job.created_at)) {
        return job.created_at!.trim();
    }

    if (!isZeroOrInvalidTimestamp(job.updated_at)) {
        return job.updated_at!.trim();
    }

    return null;
}

/**
 * Formats a calendar date in English (`Sep 25, 2026`).
 */
export function formatJobCalendarDate(dateOrMs: Date | number): string {
    const date = typeof dateOrMs === 'number' ? new Date(dateOrMs) : dateOrMs;
    if (!Number.isFinite(date.getTime())) {
        return JOB_DATE_UNAVAILABLE_LABEL;
    }
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export interface FormatJobTimestampOptions {
    nowMs?: number;
    fallback?: string;
}

/**
 * Safely formats an ISO timestamp into a relative or calendar date string.
 *
 * Rules (SP-003):
 * - Null, missing, invalid, or Go zero-date -> returns `fallback` (`'Date unavailable'`), never `'Just now'` or `'NaNd ago'`.
 * - Future timestamp within 5 minutes of `nowMs` (minor clock skew) -> `'Just now'`.
 * - Future timestamp > 5 minutes ahead -> formatted calendar date (`'Sep 25, 2026'`), never negative ages (`'-3d ago'`).
 * - `< 1 min` -> `'Just now'`
 * - `1..59 mins` -> `'${mins}m ago'`
 * - `1..23 hours` -> `'${hours}h ago'`
 * - `1..30 days` -> `'${days}d ago'`
 * - `> 30 days` -> formatted calendar date (`'Sep 25, 2026'`)
 */
export function formatJobTimestamp(
    isoString?: string | null,
    options: FormatJobTimestampOptions = {}
): string {
    const fallback = options.fallback ?? JOB_DATE_UNAVAILABLE_LABEL;

    if (isZeroOrInvalidTimestamp(isoString)) {
        return fallback;
    }

    const timestampMs = Date.parse(isoString!.trim());
    if (!Number.isFinite(timestampMs)) {
        return fallback;
    }

    const nowMs =
        typeof options.nowMs === 'number' && Number.isFinite(options.nowMs)
            ? options.nowMs
            : Date.now();

    const diffMs = nowMs - timestampMs;

    // Handle future timestamps safely (never produce negative ages)
    if (diffMs < 0) {
        if (Math.abs(diffMs) <= CLOCK_SKEW_TOLERANCE_MS) {
            return 'Just now';
        }
        return formatJobCalendarDate(timestampMs);
    }

    if (diffMs < MINUTE_MS) {
        return 'Just now';
    }

    const mins = Math.floor(diffMs / MINUTE_MS);
    if (mins < 60) {
        return `${mins}m ago`;
    }

    const hours = Math.floor(diffMs / HOUR_MS);
    if (hours < 24) {
        return `${hours}h ago`;
    }

    const days = Math.floor(diffMs / DAY_MS);
    if (days <= MAX_RELATIVE_DAYS) {
        return `${days}d ago`;
    }

    return formatJobCalendarDate(timestampMs);
}

/**
 * Formats the display timestamp for a `JobListing`, preferring `published_at ?? created_at`
 * for published jobs and `created_at` for draft jobs.
 */
export function formatJobDisplayTime(
    job?: Partial<JobListing> | null,
    options: FormatJobTimestampOptions = {}
): string {
    const resolvedIso = resolveJobDisplayTimestamp(job);
    return formatJobTimestamp(resolvedIso, options);
}

/**
 * Resolves the authoritative application count for a job listing.
 * Prefers backend `application_count`, then `applicant_count`.
 * Returns `null` when count is not provided so callers do not fabricate `0`.
 */
export function resolveJobApplicationCount(job?: Partial<JobListing> | null): number | null {
    if (!job) {
        return null;
    }

    const candidates = [job.application_count, job.applicant_count];
    for (const candidate of candidates) {
        if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate >= 0) {
            return Math.floor(candidate);
        }
    }

    return null;
}

/**
 * Formats a human-readable application count label for job cards/details.
 */
export function formatJobApplicationCountLabel(
    job?: Partial<JobListing> | null,
    fallback = 'Applicants'
): string {
    const count = resolveJobApplicationCount(job);
    if (count === null) {
        return fallback;
    }
    return count === 1 ? '1 Applicant' : `${count} Applicants`;
}

/**
 * Resolves the job owner/poster display name from flat `owner_name` or nested `owner.full_name`.
 */
export function resolveJobOwnerName(
    job?: Partial<JobListing> | null,
    fallback = 'Property Owner'
): string {
    if (!job) {
        return fallback;
    }

    if (typeof job.owner_name === 'string' && job.owner_name.trim().length > 0) {
        return job.owner_name.trim();
    }

    if (typeof job.owner?.full_name === 'string' && job.owner.full_name.trim().length > 0) {
        return job.owner.full_name.trim();
    }

    return fallback;
}

