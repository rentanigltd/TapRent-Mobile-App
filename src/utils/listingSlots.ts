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
export const MAX_AVAILABILITY_LIMIT = 500;
export const DEFAULT_AVAILABILITY_LIMIT = 500;
export const MAX_AVAILABILITY_FETCH_WINDOWS = 6;
export const MAX_THREE_MONTH_SPAN_DAYS = 93;

export const INSPECTION_DURATION_PRESETS = ['14d', '30d', '3m'] as const;
export type InspectionDurationPreset = '7d' | '14d' | '30d' | '3m';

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
  allowChunkedBatch?: boolean;
  rangePreset?: InspectionDurationPreset | null;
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
export function formatLocalDateISO(date: Date = new Date()): string {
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
 * Parses YYYY-MM-DD into a local Date at midnight (00:00:00.000) without UTC timezone shifting.
 */
export function parseIsoDateToLocal(dateStr?: string | null): Date | null {
  if (!isValidIsoDate(dateStr)) return null;
  const [y, m, d] = dateStr.trim().split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/**
 * Returns the exact number of days in a calendar month (monthIndex0: 0 = Jan .. 11 = Dec),
 * accounting for leap years in February.
 */
export function getDaysInCalendarMonth(year: number, monthIndex0: number): number {
  return new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
}

/**
 * Adds a signed integer number of calendar days to a YYYY-MM-DD string without UTC off-by-one shifts.
 */
export function addDaysISO(dateStr: string, deltaDays: number): string {
  const utcDays = parseIsoDateToUtcDays(dateStr);
  if (utcDays === null || !Number.isFinite(deltaDays)) return dateStr.trim();
  const targetMs = (utcDays + Math.trunc(deltaDays)) * 86_400_000;
  const dt = new Date(targetMs);
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Adds a signed integer number of calendar months to a YYYY-MM-DD string,
 * clamping the day to the last valid day of the target month (e.g. Nov 30 + 3 months -> Feb 28/29).
 */
export function addCalendarMonthsISO(dateStr: string, deltaMonths: number): string {
  if (!isValidIsoDate(dateStr) || !Number.isFinite(deltaMonths)) return (dateStr || '').trim();
  const [year, month1, day] = dateStr.trim().split('-').map(Number);
  const totalMonths = year * 12 + (month1 - 1) + Math.trunc(deltaMonths);
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonthIndex0 = ((totalMonths % 12) + 12) % 12;
  const maxDayInTarget = getDaysInCalendarMonth(targetYear, targetMonthIndex0);
  const clampedDay = Math.min(day, maxDayInTarget);
  return `${targetYear}-${String(targetMonthIndex0 + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

/**
 * Computes the inclusive number of calendar days between startDate and endDate (1 for same day).
 * Uses integer UTC day indices so DST and timezone offsets never skew the count.
 */
export function computeCalendarDaySpan(startDate: string, endDate: string): number {
  const startUtc = parseIsoDateToUtcDays(startDate);
  const endUtc = parseIsoDateToUtcDays(endDate);
  if (startUtc === null || endUtc === null || endUtc < startUtc) return 0;
  return endUtc - startUtc + 1;
}

/**
 * Computes the exact startDate and endDate for a supported duration preset ('7d', '14d', '30d', '3m').
 * - '7d': 7 inclusive calendar days (startDate + 6 days)
 * - '14d': 14 inclusive calendar days (startDate + 13 days)
 * - '30d': 30 inclusive calendar days (startDate + 29 days)
 * - '3m': 3 calendar months via addCalendarMonthsISO(startDate, 3)
 */
export function computePresetDateRange(
  startDateIso: string,
  preset: InspectionDurationPreset
): {
  startDate: string;
  endDate: string;
  calendarDays: number;
  preset: InspectionDurationPreset;
  requiresChunking: boolean;
} {
  const cleanStart = isValidIsoDate(startDateIso)
    ? startDateIso.trim()
    : getRelativeDateISO(1);

  let endDate = cleanStart;
  if (preset === '7d') {
    endDate = addDaysISO(cleanStart, 6);
  } else if (preset === '14d') {
    endDate = addDaysISO(cleanStart, 13);
  } else if (preset === '30d') {
    endDate = addDaysISO(cleanStart, 29);
  } else if (preset === '3m') {
    endDate = addCalendarMonthsISO(cleanStart, 3);
  }

  const calendarDays = computeCalendarDaySpan(cleanStart, endDate);
  return {
    startDate: cleanStart,
    endDate,
    calendarDays,
    preset,
    requiresChunking: calendarDays > BATCH_MAX_DAYS,
  };
}

/**
 * Computes the first and last YYYY-MM-DD dates for a given calendar month (either `(year, monthIndex0, minDateIso)`
 * or `(monthDate: Date, minDateIso)`), plus queryStartIso clamped to minDateIso when minDateIso falls inside that month.
 */
export function getMonthDateWindowISO(
  yearOrDate: number | Date,
  monthIndex0OrMinDate?: number | string,
  minDateIsoArg?: string
): {
  monthStartIso: string;
  monthEndIso: string;
  queryStartIso: string;
  queryEndIso: string;
} {
  let safeYear: number;
  let safeMonth0: number;
  let minDateIso: string | undefined;

  if (yearOrDate instanceof Date) {
    safeYear = yearOrDate.getFullYear();
    safeMonth0 = yearOrDate.getMonth();
    minDateIso = typeof monthIndex0OrMinDate === 'string' ? monthIndex0OrMinDate : minDateIsoArg;
  } else {
    safeYear = Math.trunc(yearOrDate);
    safeMonth0 = Math.max(0, Math.min(11, Math.trunc(Number(monthIndex0OrMinDate ?? 0))));
    minDateIso = minDateIsoArg;
  }

  const lastDay = getDaysInCalendarMonth(safeYear, safeMonth0);
  const mm = String(safeMonth0 + 1).padStart(2, '0');
  const monthStartIso = `${safeYear}-${mm}-01`;
  const monthEndIso = `${safeYear}-${mm}-${String(lastDay).padStart(2, '0')}`;

  let queryStartIso = monthStartIso;
  if (minDateIso && isValidIsoDate(minDateIso)) {
    const cleanMin = minDateIso.trim();
    if (cleanMin > monthStartIso && cleanMin <= monthEndIso) {
      queryStartIso = cleanMin;
    }
  }

  return {
    monthStartIso,
    monthEndIso,
    queryStartIso,
    queryEndIso: monthEndIso,
  };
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
  daysOfWeek?: readonly WeekdayKey[],
  maxSpanDays = MAX_THREE_MONTH_SPAN_DAYS
): number {
  const startUtcDays = parseIsoDateToUtcDays(startDate);
  const endUtcDays = parseIsoDateToUtcDays(endDate);
  if (startUtcDays === null || endUtcDays === null || endUtcDays < startUtcDays) {
    return 0;
  }

  const spanDays = endUtcDays - startUtcDays;
  if (spanDays > maxSpanDays) return 0;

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
 * Computes both total calendar days and active inspection days (plus active ISO dates)
 * for a batch date range, so calendar days vs active inspection days are never conflated.
 * Accepts either an object `{ startDate, endDate, excludeWeekends, daysOfWeek }` or positional arguments.
 */
export function countActiveInspectionDays(
  startDateOrParams:
    | string
    | {
        startDate: string;
        endDate: string;
        excludeWeekends?: boolean;
        daysOfWeek?: readonly WeekdayKey[];
      },
  endDateArg?: string,
  excludeWeekendsArg = false,
  daysOfWeekArg?: readonly WeekdayKey[]
): {
  calendarDays: number;
  activeDays: number;
  activeDates: string[];
} {
  const params =
    typeof startDateOrParams === 'string'
      ? {
          startDate: startDateOrParams,
          endDate: endDateArg || startDateOrParams,
          excludeWeekends: excludeWeekendsArg,
          daysOfWeek: daysOfWeekArg,
        }
      : startDateOrParams;

  const startUtcDays = parseIsoDateToUtcDays(params.startDate);
  const endUtcDays = parseIsoDateToUtcDays(params.endDate);
  if (startUtcDays === null || endUtcDays === null || endUtcDays < startUtcDays) {
    return { calendarDays: 0, activeDays: 0, activeDates: [] };
  }

  const calendarDays = endUtcDays - startUtcDays + 1;
  if (calendarDays > 366) {
    return { calendarDays, activeDays: 0, activeDates: [] };
  }

  const normalizedDays = normalizeDaysOfWeek(params.daysOfWeek);
  const dayFilterSet = normalizedDays.length > 0 ? new Set<WeekdayKey>(normalizedDays) : null;
  const activeDates: string[] = [];

  for (let dayNum = startUtcDays; dayNum <= endUtcDays; dayNum += 1) {
    const dt = new Date(dayNum * 86_400_000);
    const weekdayKey = JS_DAY_TO_WEEKDAY[dt.getUTCDay()];
    const isWeekend = weekdayKey === 'saturday' || weekdayKey === 'sunday';

    if (params.excludeWeekends && isWeekend) continue;
    if (dayFilterSet && !dayFilterSet.has(weekdayKey)) continue;

    const yyyy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    activeDates.push(`${yyyy}-${mm}-${dd}`);
  }

  return {
    calendarDays,
    activeDays: activeDates.length,
    activeDates,
  };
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

  const maxSpan =
    config.allowChunkedBatch || config.rangePreset === '3m'
      ? MAX_THREE_MONTH_SPAN_DAYS
      : BATCH_MAX_DAYS;

  const activeDays = getMatchingBatchDaysCount(
    effectiveStart,
    effectiveEnd,
    Boolean(config.excludeWeekends),
    config.daysOfWeek,
    maxSpan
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
    return 'End time must be after start time (later than start time).';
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
    return 'End date must be on or after the start date (cannot be earlier than start date).';
  }

  const isThreeMonthChunkingEnabled = Boolean(
    config.allowChunkedBatch || config.rangePreset === '3m'
  );

  if (isThreeMonthChunkingEnabled) {
    const maxThreeMonthEndIso = addCalendarMonthsISO(startDate, 3);
    const maxThreeMonthUtcDays = parseIsoDateToUtcDays(maxThreeMonthEndIso);
    if (
      (maxThreeMonthUtcDays !== null && endUtcDays > maxThreeMonthUtcDays) ||
      endUtcDays - startUtcDays > MAX_THREE_MONTH_SPAN_DAYS
    ) {
      return `Batch date range cannot exceed 3 months (up to ${maxThreeMonthEndIso}; max ${BATCH_MAX_DAYS} days per batch).`;
    }
  } else if (endUtcDays - startUtcDays > BATCH_MAX_DAYS) {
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
    config.daysOfWeek,
    isThreeMonthChunkingEnabled ? MAX_THREE_MONTH_SPAN_DAYS : BATCH_MAX_DAYS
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
  }
  if (normalizedDays.length > 0 && normalizedDays.length < ALLOWED_WEEKDAYS.length) {
    payload.days_of_week = config.excludeWeekends
      ? normalizedDays.filter((d) => d !== 'saturday' && d !== 'sunday')
      : normalizedDays;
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

export interface BatchSlotChunkDescriptor {
  chunkKey: string;
  chunkIndex: number;
  totalChunks: number;
  startDate: string;
  endDate: string;
  spanDays: number;
  calendarDays: number;
  activeDays: number;
  estimatedSlots: number;
  config: DraftInspectionSlotConfig;
  payload: CreateBatchSlotsPayload;
}

/**
 * Splits a batch DraftInspectionSlotConfig into non-overlapping sequential batch chunk descriptors
 * where each chunk spans at most `maxInclusiveDaysPerChunk` (default 60) calendar days
 * and has at least 1 active inspection day.
 */
export function splitBatchSlotConfigIntoChunks(
  config: DraftInspectionSlotConfig,
  maxInclusiveDaysPerChunk = BATCH_MAX_DAYS
): BatchSlotChunkDescriptor[] {
  const startDate = (config.startDate || config.date || '').trim();
  const endDate = (config.endDate || startDate).trim();
  const startUtc = parseIsoDateToUtcDays(startDate);
  const endUtc = parseIsoDateToUtcDays(endDate);

  const safeMaxDays = Math.max(1, Math.min(BATCH_MAX_DAYS, Math.trunc(maxInclusiveDaysPerChunk)));
  const rawChunks: DraftInspectionSlotConfig[] = [];

  if (
    config.mode === 'single' ||
    startUtc === null ||
    endUtc === null ||
    endUtc < startUtc ||
    endUtc - startUtc + 1 <= safeMaxDays
  ) {
    rawChunks.push({
      ...config,
      startDate,
      endDate,
      allowChunkedBatch: false,
    });
  } else {
    let cursorUtc = startUtc;
    let idx = 0;

    while (cursorUtc <= endUtc) {
      const chunkEndUtc = Math.min(endUtc, cursorUtc + safeMaxDays - 1);
      const chunkStartIso = addDaysISO(startDate, cursorUtc - startUtc);
      const chunkEndIso = addDaysISO(startDate, chunkEndUtc - startUtc);

      const activeCount = getMatchingBatchDaysCount(
        chunkStartIso,
        chunkEndIso,
        Boolean(config.excludeWeekends),
        config.daysOfWeek,
        safeMaxDays
      );

      if (activeCount > 0) {
        rawChunks.push({
          ...config,
          tempId: `${config.tempId}::chunk:${idx}`,
          startDate: chunkStartIso,
          endDate: chunkEndIso,
          allowChunkedBatch: false,
        });
        idx += 1;
      }

      cursorUtc = chunkEndUtc + 1;
    }

    if (rawChunks.length === 0) {
      rawChunks.push({
        ...config,
        startDate,
        endDate,
        allowChunkedBatch: false,
      });
    }
  }

  const totalChunks = rawChunks.length;
  return rawChunks.map((chunkCfg, index) => {
    const cStart = (chunkCfg.startDate || chunkCfg.date || '').trim();
    const cEnd = (chunkCfg.endDate || cStart).trim();
    const dayCounts = countActiveInspectionDays({
      startDate: cStart,
      endDate: cEnd,
      excludeWeekends: chunkCfg.excludeWeekends,
      daysOfWeek: chunkCfg.daysOfWeek,
    });
    const perDay = estimateSlotsPerDay(
      chunkCfg.startTime,
      chunkCfg.endTime,
      chunkCfg.slotDurationMinutes ?? 30,
      chunkCfg.breakDurationMinutes ?? 0
    );

    return {
      chunkKey: totalChunks === 1 ? config.tempId : `${config.tempId}::chunk:${index}`,
      chunkIndex: index,
      totalChunks,
      startDate: cStart,
      endDate: cEnd,
      spanDays: dayCounts.calendarDays,
      calendarDays: dayCounts.calendarDays,
      activeDays: dayCounts.activeDays,
      estimatedSlots: perDay * dayCounts.activeDays,
      config: chunkCfg,
      payload: buildBatchSlotPayload(chunkCfg),
    };
  });
}

/**
 * Builds an ordered list of non-overlapping batch chunk descriptors and backend payloads
 * for `POST /properties/:property_id/inspection-slots/batch`.
 */
export function buildBatchSlotPayloads(
  config: DraftInspectionSlotConfig,
  maxInclusiveDaysPerChunk = BATCH_MAX_DAYS
): BatchSlotChunkDescriptor[] {
  return splitBatchSlotConfigIntoChunks(config, maxInclusiveDaysPerChunk);
}

export interface ChunkedBatchExecutionResult {
  success: boolean;
  isComplete: boolean;
  partialSuccess: boolean;
  isPartialSuccess: boolean;
  totalChunks: number;
  completedChunksCount: number;
  remainingChunksCount: number;
  completedChunkKeys: string[];
  newlySavedChunkKeys: string[];
  chunks: BatchSlotChunkDescriptor[];
  savedChunkRanges: { chunkKey: string; startDate: string; endDate: string }[];
  failedChunk: {
    chunkKey: string;
    chunkIndex: number;
    startDate: string;
    endDate: string;
    errorMessage: string;
    rawError: unknown;
  } | null;
  errorMessage: string | null;
  totalCreatedSlots: number;
  totalActiveDays: number;
}

/**
 * Executes a batch schedule (14d, 30d, or 3-month multi-chunk) sequentially against
 * `POST /properties/:property_id/inspection-slots/batch`.
 * - Tracks completed chunks in `completedChunkKeys` / `persistedChunkKeys`
 * - Never resubmits an already-saved chunk on retry
 * - Reports partial success transparently when a subsequent chunk fails
 */
export async function executeChunkedBatchSlotCreation(params: {
  propertyId: string;
  config: DraftInspectionSlotConfig;
  completedChunkKeys?: Set<string>;
  persistedChunkKeys?: Set<string>;
  submitBatch?: (args: {
    property_id: string;
    body: CreateBatchSlotsPayload;
  }) => Promise<any>;
  dispatchBatch?: (args: {
    property_id: string;
    body: CreateBatchSlotsPayload;
  }) => Promise<any>;
}): Promise<ChunkedBatchExecutionResult> {
  const { propertyId, config } = params;
  const persistedChunkKeys =
    params.completedChunkKeys ?? params.persistedChunkKeys ?? new Set<string>();
  const runner = params.submitBatch ?? params.dispatchBatch;
  if (!runner) {
    throw new Error('executeChunkedBatchSlotCreation requires submitBatch or dispatchBatch.');
  }

  const descriptors = splitBatchSlotConfigIntoChunks(config);
  const newlySavedChunkKeys: string[] = [];
  let totalCreatedSlots = 0;
  let totalActiveDays = 0;
  let failedChunk: ChunkedBatchExecutionResult['failedChunk'] = null;

  for (const desc of descriptors) {
    if (persistedChunkKeys.has(desc.chunkKey)) {
      totalCreatedSlots += desc.estimatedSlots;
      totalActiveDays += desc.activeDays;
      continue;
    }

    try {
      const res = await runner({
        property_id: propertyId,
        body: desc.payload,
      });

      if (res?.error || res?.success === false) {
        const errMsg =
          res?.data?.error ||
          res?.data?.message ||
          res?.error ||
          res?.message ||
          `Batch chunk ${desc.chunkIndex + 1} (${desc.startDate} to ${desc.endDate}) failed.`;
        failedChunk = {
          chunkKey: desc.chunkKey,
          chunkIndex: desc.chunkIndex,
          startDate: desc.startDate,
          endDate: desc.endDate,
          errorMessage: String(errMsg),
          rawError: res,
        };
        break;
      }

      persistedChunkKeys.add(desc.chunkKey);
      newlySavedChunkKeys.push(desc.chunkKey);

      const createdCount =
        typeof res?.data?.count === 'number'
          ? res.data.count
          : Array.isArray(res?.data?.slots)
          ? res.data.slots.length
          : desc.estimatedSlots;
      const createdDays =
        typeof res?.data?.total_days === 'number' ? res.data.total_days : desc.activeDays;

      totalCreatedSlots += createdCount;
      totalActiveDays += createdDays;
    } catch (err: any) {
      const errMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        `Batch chunk ${desc.chunkIndex + 1} (${desc.startDate} to ${desc.endDate}) failed.`;
      failedChunk = {
        chunkKey: desc.chunkKey,
        chunkIndex: desc.chunkIndex,
        startDate: desc.startDate,
        endDate: desc.endDate,
        errorMessage: String(errMsg),
        rawError: err,
      };
      break;
    }
  }

  const savedChunkRanges = descriptors
    .filter((d) => persistedChunkKeys.has(d.chunkKey))
    .map((d) => ({
      chunkKey: d.chunkKey,
      startDate: d.startDate,
      endDate: d.endDate,
    }));

  const completedChunkKeys = savedChunkRanges.map((r) => r.chunkKey);
  const completedChunksCount = savedChunkRanges.length;
  const remainingChunksCount = descriptors.length - completedChunksCount;
  const isComplete = remainingChunksCount === 0 && failedChunk === null;
  const isPartialSuccess = completedChunksCount > 0 && remainingChunksCount > 0;

  return {
    success: isComplete,
    isComplete,
    partialSuccess: isPartialSuccess,
    isPartialSuccess,
    totalChunks: descriptors.length,
    completedChunksCount,
    remainingChunksCount,
    completedChunkKeys,
    newlySavedChunkKeys,
    chunks: descriptors,
    savedChunkRanges,
    failedChunk,
    errorMessage: failedChunk?.errorMessage ?? null,
    totalCreatedSlots,
    totalActiveDays,
  };
}

/**
 * Checks whether a returned InspectionSlot is genuinely available/bookable for the target property.
 * Rejects booked, cancelled, deleted, or explicitly unavailable slots and slots from another property.
 */
export function isSlotBookable(
  slot: Partial<InspectionSlot> | null | undefined,
  expectedPropertyId?: string
): slot is InspectionSlot {
  if (!slot || typeof slot !== 'object') return false;
  const id = typeof slot.id === 'string' ? slot.id.trim() : '';
  if (!id) return false;

  if (
    expectedPropertyId &&
    typeof slot.property_id === 'string' &&
    slot.property_id.trim() !== '' &&
    slot.property_id.trim() !== expectedPropertyId.trim()
  ) {
    return false;
  }

  const slotDate = (slot.slot_date || slot.date || '').trim();
  if (!isValidIsoDate(slotDate)) return false;

  const startTime = typeof slot.start_time === 'string' ? slot.start_time.trim() : '';
  if (!startTime || parseTimeToMinutes(startTime) === null) return false;

  if (slot.is_available === false) return false;

  if (typeof slot.status === 'string' && slot.status.trim() !== '') {
    const normalizedStatus = slot.status.trim().toLowerCase();
    if (normalizedStatus !== 'available') {
      return false;
    }
  }

  return true;
}

/**
 * Deduplicates inspection slots by stable slot.id, filters by property/date/bookability,
 * and sorts deterministically by `slot_date ASC, start_time ASC, end_time ASC`.
 */
export function deduplicateAndSortSlots(
  slots: readonly (Partial<InspectionSlot> | null | undefined)[],
  options?: {
    onlyBookable?: boolean;
    expectedPropertyId?: string;
    startDateIso?: string;
    endDateIso?: string;
  }
): InspectionSlot[] {
  if (!Array.isArray(slots) || slots.length === 0) return [];

  const onlyBookable = Boolean(options?.onlyBookable);
  const expectedPropertyId = options?.expectedPropertyId?.trim() || undefined;
  const startDateIso =
    options?.startDateIso && isValidIsoDate(options.startDateIso)
      ? options.startDateIso.trim()
      : undefined;
  const endDateIso =
    options?.endDateIso && isValidIsoDate(options.endDateIso)
      ? options.endDateIso.trim()
      : undefined;

  const byId = new Map<string, InspectionSlot>();

  for (const raw of slots) {
    if (!raw || typeof raw !== 'object') continue;
    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    if (!id) continue;

    if (
      expectedPropertyId &&
      typeof raw.property_id === 'string' &&
      raw.property_id.trim() !== '' &&
      raw.property_id.trim() !== expectedPropertyId
    ) {
      continue;
    }

    if (onlyBookable && !isSlotBookable(raw, expectedPropertyId)) {
      continue;
    }

    const slotDate = (raw.slot_date || raw.date || '').trim();
    if (!isValidIsoDate(slotDate)) continue;

    if (startDateIso && slotDate < startDateIso) continue;
    if (endDateIso && slotDate > endDateIso) continue;

    const normalizedSlot: InspectionSlot = {
      ...(raw as InspectionSlot),
      id,
      slot_date: slotDate,
      date: raw.date || slotDate,
      start_time: (raw.start_time || '').trim(),
      end_time: (raw.end_time || '').trim(),
    };

    if (!byId.has(id)) {
      byId.set(id, normalizedSlot);
    }
  }

  const result = Array.from(byId.values());
  result.sort((a, b) => {
    const dateA = a.slot_date || a.date || '';
    const dateB = b.slot_date || b.date || '';
    if (dateA !== dateB) return dateA.localeCompare(dateB);

    const startA = a.start_time || '';
    const startB = b.start_time || '';
    if (startA !== startB) return startA.localeCompare(startB);

    const endA = a.end_time || '';
    const endB = b.end_time || '';
    if (endA !== endB) return endA.localeCompare(endB);

    return a.id.localeCompare(b.id);
  });

  return result;
}

/**
 * Merges one or more `GET /properties/:property_id/inspection-availability` response envelopes,
 * deduplicating slots by `slot.id` and computing accurate `availableDates` without truncation.
 */
export function mergeAvailabilityResponses(
  responses: readonly (
    | { data?: InspectionAvailabilityData }
    | InspectionAvailabilityData
    | null
    | undefined
  )[],
  options?: {
    onlyBookable?: boolean;
    expectedPropertyId?: string;
    startDateIso?: string;
    endDateIso?: string;
  }
): {
  slots: InspectionSlot[];
  availableDates: string[];
  totalSlots: number;
  availableSlots: number;
} {
  const combinedRawSlots: Partial<InspectionSlot>[] = [];
  const explicitAvailableDates = new Set<string>();
  const datesWithAnySlotRecord = new Set<string>();
  const datesWithBookableSlot = new Set<string>();
  const expectedPropertyId = options?.expectedPropertyId?.trim() || undefined;
  const startDateIso =
    options?.startDateIso && isValidIsoDate(options.startDateIso)
      ? options.startDateIso.trim()
      : undefined;
  const endDateIso =
    options?.endDateIso && isValidIsoDate(options.endDateIso)
      ? options.endDateIso.trim()
      : undefined;

  for (const rawRes of responses) {
    if (!rawRes) continue;
    const payload =
      'data' in rawRes && rawRes.data
        ? rawRes.data
        : (rawRes as InspectionAvailabilityData);
    if (!payload || typeof payload !== 'object') continue;

    if (
      expectedPropertyId &&
      typeof payload.property_id === 'string' &&
      payload.property_id.trim() !== '' &&
      payload.property_id.trim() !== expectedPropertyId
    ) {
      continue;
    }

    if (Array.isArray(payload.slots)) {
      for (const s of payload.slots) {
        if (!s || typeof s !== 'object') continue;
        if (
          expectedPropertyId &&
          typeof s.property_id === 'string' &&
          s.property_id.trim() !== '' &&
          s.property_id.trim() !== expectedPropertyId
        ) {
          continue;
        }
        const dStr = (s.slot_date || s.date || '').trim();
        if (isValidIsoDate(dStr)) {
          datesWithAnySlotRecord.add(dStr);
          if (isSlotBookable(s, expectedPropertyId)) {
            datesWithBookableSlot.add(dStr);
          }
        }
        combinedRawSlots.push(s);
      }
    }

    if (Array.isArray(payload.available_dates)) {
      for (const d of payload.available_dates) {
        if (typeof d === 'string' && isValidIsoDate(d)) {
          const cleanD = d.trim();
          if (startDateIso && cleanD < startDateIso) continue;
          if (endDateIso && cleanD > endDateIso) continue;
          explicitAvailableDates.add(cleanD);
        }
      }
    }
  }

  const allDeduplicatedSlots = deduplicateAndSortSlots(combinedRawSlots, {
    onlyBookable: false,
    expectedPropertyId,
    startDateIso,
    endDateIso,
  });

  const bookableDeduplicatedSlots = deduplicateAndSortSlots(combinedRawSlots, {
    onlyBookable: true,
    expectedPropertyId,
    startDateIso,
    endDateIso,
  });

  const finalDateSet = new Set<string>(datesWithBookableSlot);
  for (const d of explicitAvailableDates) {
    // Only trust an explicit `available_dates` entry if `slots` did not prove all slots on that date are non-bookable
    if (!datesWithAnySlotRecord.has(d) || datesWithBookableSlot.has(d)) {
      finalDateSet.add(d);
    }
  }

  const availableDates = Array.from(finalDateSet).sort((a, b) => a.localeCompare(b));
  const finalSlots = options?.onlyBookable ? bookableDeduplicatedSlots : allDeduplicatedSlots;

  return {
    slots: finalSlots,
    availableDates,
    totalSlots: allDeduplicatedSlots.length,
    availableSlots: bookableDeduplicatedSlots.length,
  };
}

/**
 * Fetches complete inspection availability across a date window `[startDateIso, endDateIso]`
 * using documented `start_date`, `end_date`, `status`, and `limit` query parameters.
 * When a window reaches `limit` (e.g., > 200 or > 500 slots across 30–90 days), advances
 * `start_date` to the last returned `slot_date` (or next day) and deduplicates by `slot.id`,
 * with strict termination guards to prevent infinite loops.
 */
export async function fetchCompletePropertyAvailability(params: {
  propertyId: string;
  startDateIso?: string;
  endDateIso?: string;
  startDate?: string;
  endDate?: string;
  status?: 'available' | 'booked' | 'all';
  limit?: number;
  maxWindows?: number;
  fetchWindow?: (query: {
    property_id: string;
    start_date: string;
    end_date: string;
    status: 'available' | 'booked' | 'all';
    limit: number;
  }) => Promise<any>;
  fetchPage?: (query: {
    property_id: string;
    start_date: string;
    end_date: string;
    status: 'available' | 'booked' | 'all';
    limit: number;
  }) => Promise<any>;
}): Promise<{
  slots: InspectionSlot[];
  availableDates: string[];
  totalSlots: number;
  availableSlots: number;
  requestCount: number;
  windowsFetched: number;
  isTruncated: boolean;
}> {
  const propertyId = (params.propertyId || '').trim();
  const startDateIso = (params.startDateIso || params.startDate || '').trim();
  const endDateIso = (params.endDateIso || params.endDate || '').trim();
  const status = params.status ?? 'available';
  const limit = Math.max(1, Math.min(MAX_AVAILABILITY_LIMIT, Math.trunc(params.limit ?? DEFAULT_AVAILABILITY_LIMIT)));
  const maxWindows = Math.max(1, Math.min(12, Math.trunc(params.maxWindows ?? MAX_AVAILABILITY_FETCH_WINDOWS)));
  const fetcher = params.fetchWindow ?? params.fetchPage;

  if (!fetcher || !propertyId || !isValidIsoDate(startDateIso) || !isValidIsoDate(endDateIso) || endDateIso < startDateIso) {
    return {
      slots: [],
      availableDates: [],
      totalSlots: 0,
      availableSlots: 0,
      requestCount: 0,
      windowsFetched: 0,
      isTruncated: false,
    };
  }

  const responses: any[] = [];
  const seenSlotIds = new Set<string>();
  let cursorStart = startDateIso;
  let requestCount = 0;
  let isTruncated = false;

  while (cursorStart <= endDateIso && requestCount < maxWindows) {
    requestCount += 1;
    const res = await fetcher({
      property_id: propertyId,
      start_date: cursorStart,
      end_date: endDateIso,
      status,
      limit,
    });
    responses.push(res);

    const payload = res && 'data' in res && res.data ? res.data : res;
    const windowSlots: Partial<InspectionSlot>[] = Array.isArray(payload?.slots)
      ? payload.slots
      : [];

    if (windowSlots.length === 0) {
      break;
    }

    let newUniqueIdsInWindow = 0;
    let maxDateInWindow = '';
    let minDateInWindow = '';

    for (const s of windowSlots) {
      if (!s || typeof s !== 'object') continue;
      const id = typeof s.id === 'string' ? s.id.trim() : '';
      if (id && !seenSlotIds.has(id)) {
        seenSlotIds.add(id);
        newUniqueIdsInWindow += 1;
      }
      const dStr = (s.slot_date || s.date || '').trim();
      if (isValidIsoDate(dStr)) {
        if (!minDateInWindow || dStr < minDateInWindow) minDateInWindow = dStr;
        if (!maxDateInWindow || dStr > maxDateInWindow) maxDateInWindow = dStr;
      }
    }

    // If fewer slots than `limit` were returned, the backend has returned the entire remaining window
    if (windowSlots.length < limit) {
      break;
    }

    // If no new unique slots were found or no valid date exists, stop immediately to prevent infinite loops
    if (newUniqueIdsInWindow === 0 || !maxDateInWindow) {
      break;
    }

    // Advance cursor: if the window spanned multiple dates, resume from `maxDateInWindow`
    // so any remaining slots on `maxDateInWindow` are fetched and deduplicated by `slot.id`.
    // If the entire window was on a single date (`minDateInWindow === maxDateInWindow`), advance to `maxDateInWindow + 1 day`.
    const nextCursor =
      maxDateInWindow > cursorStart
        ? maxDateInWindow
        : addDaysISO(maxDateInWindow, 1);

    if (nextCursor <= cursorStart || nextCursor > endDateIso) {
      break;
    }

    if (requestCount >= maxWindows) {
      isTruncated = true;
      break;
    }

    cursorStart = nextCursor;
  }

  const merged = mergeAvailabilityResponses(responses, {
    onlyBookable: status === 'available',
    expectedPropertyId: propertyId,
    startDateIso,
    endDateIso,
  });

  return {
    ...merged,
    requestCount,
    windowsFetched: requestCount,
    isTruncated,
  };
}

