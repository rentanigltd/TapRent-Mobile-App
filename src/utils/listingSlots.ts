import {
  CreateBatchSlotsPayload,
  CreateSingleSlotPayload,
} from '@/types/landlord';
import {
  InspectionAvailabilityData,
  InspectionSlot,
} from '@/types/inspection';
import { isLandlordOrAgentRole, resolveUserRoleInfo } from '@/utils/roles';

export type SlotConfigMode = 'single' | 'batch';

export const SLOT_DURATION_MIN = 15;
export const SLOT_DURATION_MAX = 180;
export const SLOT_BREAK_MAX = 120;
export const BATCH_MAX_DAYS = 60;

export const ALLOWED_WEEKDAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

export type WeekdayKey = (typeof ALLOWED_WEEKDAYS)[number];

export interface DraftInspectionSlotConfig {
  tempId: string;
  mode: SlotConfigMode;
  date?: string; // YYYY-MM-DD (used in single mode or single-day batch)
  startDate?: string; // YYYY-MM-DD (used in batch mode)
  endDate?: string; // YYYY-MM-DD (optional in batch mode)
  startTime: string; // HH:MM (24h)
  endTime: string; // HH:MM (24h)
  excludeWeekends?: boolean;
  daysOfWeek?: WeekdayKey[];
  slotDurationMinutes?: number;
  breakDurationMinutes?: number;
}

export interface RoleCheckUserLike {
  id?: string | null;
  role?: string | null;
  active_role?: string | null;
  activeRole?: string | null;
  accountType?: string | null;
}

export interface NormalizedAvailabilityResult {
  totalSlots: number;
  availableSlots: number;
  slots: InspectionSlot[];
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_24H_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const STRICT_NON_NEG_INT_RE = /^\d+$/;

const JS_DAY_TO_WEEKDAY: readonly WeekdayKey[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

/**
 * Formats a Date object as local YYYY-MM-DD.
 */
export function formatLocalDateISO(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Returns today's date in local YYYY-MM-DD, or N days from now.
 */
export function getRelativeDateISO(offsetDays = 0, baseDate = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + offsetDays);
  return formatLocalDateISO(d);
}

/**
 * Checks if a string is a strictly valid calendar date in YYYY-MM-DD format.
 */
export function isValidIsoDate(value?: string | null): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!ISO_DATE_RE.test(trimmed)) return false;

  const [yStr, mStr, dStr] = trimmed.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/**
 * Parses YYYY-MM-DD into UTC day index (days since epoch) for exact date math.
 */
export function parseIsoDateToUtcDays(dateStr: string): number | null {
  if (!isValidIsoDate(dateStr)) return null;
  const [y, m, d] = dateStr.trim().split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/**
 * Validates HH:MM (00:00 through 23:59) and converts to minutes since midnight.
 */
export function parseTimeToMinutes(value?: string | null): number | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  const match = TIME_24H_RE.exec(trimmed);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

/**
 * Parses a strictly non-negative integer string without partial numeric coercion.
 * Rejects empty strings, whitespace, decimals, signs, NaN, and Infinity.
 */
export function parseStrictNonNegativeInt(raw: string | number | null | undefined): number | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || !Number.isInteger(raw) || raw < 0) {
      return null;
    }
    return raw;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!STRICT_NON_NEG_INT_RE.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/**
 * Formats 24h HH:MM into a readable 12h string (e.g. "09:00 AM").
 */
export function formatTimeDisplay12h(timeHHMM: string): string {
  const mins = parseTimeToMinutes(timeHHMM);
  if (mins === null) return timeHHMM;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Creates a default DraftInspectionSlotConfig with valid future dates and times.
 */
export function createDefaultDraftSlotConfig(
  mode: SlotConfigMode = 'batch',
  baseDate = new Date()
): DraftInspectionSlotConfig {
  const tomorrow = getRelativeDateISO(1, baseDate);
  const oneWeekOut = getRelativeDateISO(7, baseDate);
  const tempId = `draft-slot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  if (mode === 'single') {
    return {
      tempId,
      mode: 'single',
      date: tomorrow,
      startTime: '10:00',
      endTime: '11:00',
    };
  }

  return {
    tempId,
    mode: 'batch',
    startDate: tomorrow,
    endDate: oneWeekOut,
    startTime: '09:00',
    endTime: '16:00',
    excludeWeekends: true,
    daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    slotDurationMinutes: 30,
    breakDurationMinutes: 0,
  };
}

/**
 * Normalizes a weekday list to canonical unique lowercase WeekdayKey items.
 */
export function normalizeDaysOfWeek(days?: readonly string[] | null): WeekdayKey[] {
  if (!Array.isArray(days)) return [];
  const allowedSet = new Set<string>(ALLOWED_WEEKDAYS);
  const seen = new Set<WeekdayKey>();
  const result: WeekdayKey[] = [];

  for (const raw of days) {
    if (typeof raw !== 'string') continue;
    const normalized = raw.trim().toLowerCase() as WeekdayKey;
    if (allowedSet.has(normalized) && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
}

/**
 * Counts how many individual slots fit in one daily window.
 */
export function estimateSlotsPerDay(
  startTime: string,
  endTime: string,
  slotDurationMinutes = 30,
  breakDurationMinutes = 0
): number {
  const startMins = parseTimeToMinutes(startTime);
  const endMins = parseTimeToMinutes(endTime);
  if (startMins === null || endMins === null || endMins <= startMins) {
    return 0;
  }
  if (
    !Number.isInteger(slotDurationMinutes) ||
    slotDurationMinutes < SLOT_DURATION_MIN ||
    !Number.isInteger(breakDurationMinutes) ||
    breakDurationMinutes < 0
  ) {
    return 0;
  }

  const windowMins = endMins - startMins;
  if (windowMins < slotDurationMinutes) return 0;

  let count = 0;
  let cursor = startMins;
  while (cursor + slotDurationMinutes <= endMins) {
    count += 1;
    cursor += slotDurationMinutes + breakDurationMinutes;
  }
  return count;
}

/**
 * Returns the list of matching calendar days in [startDate..endDate] given day filters.
 */
export function getMatchingBatchDaysCount(
  startDate: string,
  endDate: string,
  excludeWeekends = false,
  daysOfWeek?: readonly WeekdayKey[]
): number {
  const startUtcDays = parseIsoDateToUtcDays(startDate);
  const endUtcDays = parseIsoDateToUtcDays(endDate);
  if (startUtcDays === null || endUtcDays === null || endUtcDays < startUtcDays) {
    return 0;
  }

  const spanDays = endUtcDays - startUtcDays;
  if (spanDays > BATCH_MAX_DAYS) return 0;

  const normalizedDays = normalizeDaysOfWeek(daysOfWeek);
  const dayFilterSet = normalizedDays.length > 0 ? new Set<WeekdayKey>(normalizedDays) : null;

  let count = 0;
  for (let dayNum = startUtcDays; dayNum <= endUtcDays; dayNum += 1) {
    const dt = new Date(dayNum * 86_400_000);
    const weekdayKey = JS_DAY_TO_WEEKDAY[dt.getUTCDay()];
    const isWeekend = weekdayKey === 'saturday' || weekdayKey === 'sunday';

    if (excludeWeekends && isWeekend) continue;
    if (dayFilterSet && !dayFilterSet.has(weekdayKey)) continue;
    count += 1;
  }
  return count;
}

/**
 * Estimates total number of backend slots a DraftInspectionSlotConfig will generate.
 */
export function estimateTotalDraftSlots(config: DraftInspectionSlotConfig): number {
  if (config.mode === 'single') {
    const startMins = parseTimeToMinutes(config.startTime);
    const endMins = parseTimeToMinutes(config.endTime);
    return startMins !== null && endMins !== null && endMins > startMins && isValidIsoDate(config.date)
      ? 1
      : 0;
  }

  const effectiveStart = (config.startDate || config.date || '').trim();
  const effectiveEnd = (config.endDate || effectiveStart).trim();
  const duration = config.slotDurationMinutes ?? 30;
  const breakMins = config.breakDurationMinutes ?? 0;

  const perDay = estimateSlotsPerDay(config.startTime, config.endTime, duration, breakMins);
  if (perDay === 0) return 0;

  const activeDays = getMatchingBatchDaysCount(
    effectiveStart,
    effectiveEnd,
    Boolean(config.excludeWeekends),
    config.daysOfWeek
  );
  return perDay * activeDays;
}

/**
 * Validates a DraftInspectionSlotConfig against strict backend and calendar rules.
 * Returns `null` when valid, or an actionable human-readable error message.
 */
export function validateDraftSlotConfig(
  config: DraftInspectionSlotConfig,
  todayISO: string = formatLocalDateISO(new Date())
): string | null {
  const startMins = parseTimeToMinutes(config.startTime);
  const endMins = parseTimeToMinutes(config.endTime);

  if (startMins === null) {
    return 'Start time must use valid 24-hour HH:MM format.';
  }
  if (endMins === null) {
    return 'End time must use valid 24-hour HH:MM format.';
  }
  if (endMins <= startMins) {
    return 'End time must be later than start time.';
  }

  const todayDays = parseIsoDateToUtcDays(todayISO);

  if (config.mode === 'single') {
    const dateVal = (config.date || '').trim();
    if (!isValidIsoDate(dateVal)) {
      return 'Inspection date must be a valid calendar date in YYYY-MM-DD format.';
    }
    const targetDays = parseIsoDateToUtcDays(dateVal);
    if (todayDays !== null && targetDays !== null && targetDays < todayDays) {
      return 'Inspection date cannot be in the past.';
    }
    return null;
  }

  const startDate = (config.startDate || config.date || '').trim();
  if (!isValidIsoDate(startDate)) {
    return 'Start date must be a valid calendar date in YYYY-MM-DD format.';
  }

  const endDate = (config.endDate || startDate).trim();
  if (!isValidIsoDate(endDate)) {
    return 'End date must be a valid calendar date in YYYY-MM-DD format.';
  }

  const startUtcDays = parseIsoDateToUtcDays(startDate);
  const endUtcDays = parseIsoDateToUtcDays(endDate);
  if (startUtcDays === null || endUtcDays === null) {
    return 'Selected date range is invalid.';
  }

  if (todayDays !== null && startUtcDays < todayDays) {
    return 'Batch start date cannot be in the past.';
  }
  if (endUtcDays < startUtcDays) {
    return 'End date cannot be earlier than start date.';
  }
  if (endUtcDays - startUtcDays > BATCH_MAX_DAYS) {
    return `Batch date range cannot exceed ${BATCH_MAX_DAYS} days.`;
  }

  const duration = config.slotDurationMinutes;
  if (
    duration === undefined ||
    !Number.isFinite(duration) ||
    !Number.isInteger(duration) ||
    duration < SLOT_DURATION_MIN ||
    duration > SLOT_DURATION_MAX
  ) {
    return `Slot duration must be a whole number between ${SLOT_DURATION_MIN} and ${SLOT_DURATION_MAX} minutes.`;
  }

  const breakMins = config.breakDurationMinutes ?? 0;
  if (
    !Number.isFinite(breakMins) ||
    !Number.isInteger(breakMins) ||
    breakMins < 0 ||
    breakMins > SLOT_BREAK_MAX
  ) {
    return `Break duration must be a whole number between 0 and ${SLOT_BREAK_MAX} minutes.`;
  }

  if (endMins - startMins < duration) {
    return `Daily time window must fit at least one ${duration}-minute slot.`;
  }

  const matchingDays = getMatchingBatchDaysCount(
    startDate,
    endDate,
    Boolean(config.excludeWeekends),
    config.daysOfWeek
  );
  if (matchingDays === 0) {
    return 'No calendar days match your selected date range and weekday filters.';
  }

  return null;
}

/**
 * Detects duplicate or overlapping date/time draft schedules to avoid redundant 409 conflicts.
 */
export function findConflictingDraftSlot(
  candidate: DraftInspectionSlotConfig,
  existing: readonly DraftInspectionSlotConfig[]
): DraftInspectionSlotConfig | null {
  const cStartMins = parseTimeToMinutes(candidate.startTime);
  const cEndMins = parseTimeToMinutes(candidate.endTime);
  if (cStartMins === null || cEndMins === null) return null;

  const cDateStart = parseIsoDateToUtcDays(
    candidate.mode === 'single' ? candidate.date || '' : candidate.startDate || candidate.date || ''
  );
  const cDateEnd = parseIsoDateToUtcDays(
    candidate.mode === 'single'
      ? candidate.date || ''
      : candidate.endDate || candidate.startDate || candidate.date || ''
  );
  if (cDateStart === null || cDateEnd === null) return null;

  for (const item of existing) {
    if (item.tempId === candidate.tempId) continue;

    const iStartMins = parseTimeToMinutes(item.startTime);
    const iEndMins = parseTimeToMinutes(item.endTime);
    if (iStartMins === null || iEndMins === null) continue;

    const timesOverlap = cStartMins < iEndMins && iStartMins < cEndMins;
    if (!timesOverlap) continue;

    const iDateStart = parseIsoDateToUtcDays(
      item.mode === 'single' ? item.date || '' : item.startDate || item.date || ''
    );
    const iDateEnd = parseIsoDateToUtcDays(
      item.mode === 'single'
        ? item.date || ''
        : item.endDate || item.startDate || item.date || ''
    );
    if (iDateStart === null || iDateEnd === null) continue;

    const datesOverlap = cDateStart <= iDateEnd && iDateStart <= cDateEnd;
    if (datesOverlap) {
      return item;
    }
  }

  return null;
}

/**
 * Builds the exact backend payload for `POST /properties/:property_id/inspection-slots`.
 * Strips all local UI metadata such as `tempId` and batch-only options.
 */
export function buildSingleSlotPayload(
  config: DraftInspectionSlotConfig
): CreateSingleSlotPayload {
  const date = (config.date || config.startDate || '').trim();
  return {
    date,
    start_time: config.startTime.trim(),
    end_time: config.endTime.trim(),
  };
}

/**
 * Builds the exact backend payload for `POST /properties/:property_id/inspection-slots/batch`.
 * Uses strictly documented TapRent fields and omits empty or client-only keys.
 */
export function buildBatchSlotPayload(
  config: DraftInspectionSlotConfig
): CreateBatchSlotsPayload {
  const startDate = (config.startDate || config.date || '').trim();
  const endDate = (config.endDate || '').trim();
  const normalizedDays = normalizeDaysOfWeek(config.daysOfWeek);
  const slotDuration = config.slotDurationMinutes ?? 30;
  const breakDuration = config.breakDurationMinutes ?? 0;

  const payload: CreateBatchSlotsPayload = {
    start_time: config.startTime.trim(),
    end_time: config.endTime.trim(),
    slot_duration_minutes: slotDuration,
    break_duration_minutes: breakDuration,
  };

  if (endDate && endDate !== startDate) {
    payload.start_date = startDate;
    payload.end_date = endDate;
  } else {
    payload.start_date = startDate;
    payload.end_date = startDate;
  }

  if (config.excludeWeekends) {
    payload.exclude_weekends = true;
  } else if (normalizedDays.length > 0 && normalizedDays.length < ALLOWED_WEEKDAYS.length) {
    payload.days_of_week = normalizedDays;
  }

  return payload;
}

/**
 * Produces a concise one-line description for a configured draft slot schedule.
 */
export function summarizeDraftSlotConfig(config: DraftInspectionSlotConfig): string {
  const timeRange = `${formatTimeDisplay12h(config.startTime)} - ${formatTimeDisplay12h(config.endTime)}`;
  if (config.mode === 'single') {
    return `${config.date || 'Unscheduled'} • ${timeRange}`;
  }

  const start = (config.startDate || config.date || '').trim();
  const end = (config.endDate || start).trim();
  const dateLabel = start === end ? start : `${start} to ${end}`;
  const estimated = estimateTotalDraftSlots(config);
  const duration = config.slotDurationMinutes ?? 30;
  return `${dateLabel} • ${timeRange} (${duration}m slots, ~${estimated} slot${estimated === 1 ? '' : 's'})`;
}

/**
 * Produces aggregate slot counts and human-readable summary across draft or persisted schedules.
 */
export function summarizeSlotOverview(
  draftSlots: readonly DraftInspectionSlotConfig[],
  persistedSlots: readonly InspectionSlot[] = []
): {
  draftScheduleCount: number;
  estimatedDraftSlotCount: number;
  persistedSlotCount: number;
  hasAnySlots: boolean;
  headline: string;
} {
  const estimatedDraftSlotCount = draftSlots.reduce(
    (sum, item) => sum + estimateTotalDraftSlots(item),
    0
  );
  const persistedSlotCount = persistedSlots.length;
  const hasAnySlots = draftSlots.length > 0 || persistedSlotCount > 0;

  if (persistedSlotCount > 0 && draftSlots.length > 0) {
    return {
      draftScheduleCount: draftSlots.length,
      estimatedDraftSlotCount,
      persistedSlotCount,
      hasAnySlots,
      headline: `${persistedSlotCount} live slot${persistedSlotCount === 1 ? '' : 's'} + ${draftSlots.length} new schedule${draftSlots.length === 1 ? '' : 's'}`,
    };
  }

  if (persistedSlotCount > 0) {
    return {
      draftScheduleCount: 0,
      estimatedDraftSlotCount: 0,
      persistedSlotCount,
      hasAnySlots,
      headline: `${persistedSlotCount} inspection slot${persistedSlotCount === 1 ? '' : 's'} active`,
    };
  }

  if (draftSlots.length > 0) {
    return {
      draftScheduleCount: draftSlots.length,
      estimatedDraftSlotCount,
      persistedSlotCount: 0,
      hasAnySlots,
      headline: `${draftSlots.length} schedule${draftSlots.length === 1 ? '' : 's'} configured (~${estimatedDraftSlotCount} slot${estimatedDraftSlotCount === 1 ? '' : 's'})`,
    };
  }

  return {
    draftScheduleCount: 0,
    estimatedDraftSlotCount: 0,
    persistedSlotCount: 0,
    hasAnySlots: false,
    headline: 'No inspection slots configured yet',
  };
}

/**
 * Safely normalizes the backend response of `GET /properties/:property_id/inspection-availability`.
 */
export function normalizeAvailabilityResponse(
  rawResponse?: { data?: InspectionAvailabilityData } | InspectionAvailabilityData | null
): NormalizedAvailabilityResult {
  const payload =
    rawResponse && 'data' in rawResponse && rawResponse.data
      ? rawResponse.data
      : (rawResponse as InspectionAvailabilityData | null | undefined);

  const slots = Array.isArray(payload?.slots) ? payload.slots : [];
  const totalSlots =
    typeof payload?.total_slots === 'number' && Number.isFinite(payload.total_slots)
      ? payload.total_slots
      : slots.length;
  const availableSlots =
    typeof payload?.available_slots === 'number' && Number.isFinite(payload.available_slots)
      ? payload.available_slots
      : slots.filter((s) => s.is_available !== false && s.status !== 'booked').length;

  return {
    totalSlots,
    availableSlots,
    slots,
  };
}

/**
 * Returns true only when the signed-in user's canonical role is Landlord or Agent.
 * Explicitly blocks Tenant, Service Provider, Legal Practitioner, and anonymous users.
 */
export function canConfigureListingAndSlots(
  user?: RoleCheckUserLike | null,
  accountType?: string | null
): boolean {
  if (!user) return false;
  const roleInfo = resolveUserRoleInfo({
    active_role: user.active_role,
    activeRole: user.activeRole,
    role: user.role,
    accountType: user.accountType ?? accountType ?? undefined,
  });
  return roleInfo.backendRole !== null && isLandlordOrAgentRole(roleInfo.backendRole);
}

/**
 * Builds a stable session-and-role key used to isolate listing & slot draft state
 * across logout, account switch, or role change.
 */
export function getSessionScopeKey(
  user?: RoleCheckUserLike | null,
  accountType?: string | null
): string {
  if (!user) return 'anonymous::none';
  const roleInfo = resolveUserRoleInfo({
    active_role: user.active_role,
    activeRole: user.activeRole,
    role: user.role,
    accountType: user.accountType ?? accountType ?? undefined,
  });
  const userId = typeof user.id === 'string' && user.id.trim() ? user.id.trim() : 'unknown-user';
  return `${userId}::${roleInfo.backendRole ?? 'unknown-role'}`;
}

