import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function readProjectFile(relPath) {
  return fs.readFileSync(path.join(projectRoot, relPath), 'utf8');
}

function loadTsModule(relPath, mocks = {}) {
  const absPath = path.join(projectRoot, relPath);
  const source = fs.readFileSync(absPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      jsx: ts.JsxEmit.React,
    },
    fileName: absPath,
  }).outputText;

  const mod = { exports: {} };
  const dirname = path.dirname(absPath);

  const customRequire = (id) => {
    if (id in mocks) return mocks[id];
    if (id.startsWith('@/')) {
      const resolvedRel = path.join('src', id.slice(2));
      for (const ext of ['.ts', '.tsx', '/index.ts']) {
        if (fs.existsSync(path.join(projectRoot, resolvedRel + ext))) {
          return loadTsModule(resolvedRel + ext, mocks);
        }
      }
    }
    if (id.startsWith('.')) {
      const resolvedAbs = path.resolve(dirname, id);
      const resolvedRel = path.relative(projectRoot, resolvedAbs);
      for (const ext of ['', '.ts', '.tsx', '/index.ts']) {
        if (fs.existsSync(path.join(projectRoot, resolvedRel + ext))) {
          return loadTsModule(resolvedRel + ext, mocks);
        }
      }
    }
    throw new Error(`Unmocked dependency "${id}" required from ${relPath}`);
  };

  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', transpiled);
  fn(mod.exports, customRequire, mod, absPath, dirname);
  return mod.exports;
}

const slotsMod = loadTsModule('src/utils/listingSlots.ts');

/**
 * Generates synthetic inspection slots across a date range with `slotsPerDay` slots per active day.
 */
function generateSyntheticScheduleSlots({
  propertyId = 'prop-rem04-1',
  startDateIso,
  daysCount,
  slotsPerDay = 16,
  excludeWeekends = false,
}) {
  const slots = [];
  let seq = 1;
  for (let d = 0; d < daysCount; d++) {
    const slotDate = slotsMod.addDaysISO(startDateIso, d);
    const localDt = slotsMod.parseIsoDateToLocal(slotDate);
    const dow = localDt.getDay();
    if (excludeWeekends && (dow === 0 || dow === 6)) {
      continue;
    }
    for (let s = 0; s < slotsPerDay; s++) {
      const startMinutes = 9 * 60 + s * 30;
      const endMinutes = startMinutes + 30;
      const sh = String(Math.floor(startMinutes / 60)).padStart(2, '0');
      const sm = String(startMinutes % 60).padStart(2, '0');
      const eh = String(Math.floor(endMinutes / 60)).padStart(2, '0');
      const em = String(endMinutes % 60).padStart(2, '0');
      slots.push({
        id: `slot-${propertyId}-${slotDate}-${seq++}`,
        property_id: propertyId,
        slot_date: slotDate,
        start_time: `${sh}:${sm}`,
        end_time: `${eh}:${em}`,
        is_available: true,
        status: 'available',
      });
    }
  }
  return slots;
}

/**
 * Simulates the backend `GET /properties/:property_id/inspection-availability` endpoint:
 * - Filters by `property_id`, `date`, `start_date`, `end_date`, `status`
 * - Sorts ascending by `slot_date ASC, start_time ASC`
 * - Applies `limit` (default 100, max 500)
 */
function createMockAvailabilityBackend(allSlots) {
  const calls = [];
  const fetchPage = async (params) => {
    calls.push({ ...params });
    const limit = Math.min(Math.max(Number(params.limit || 100), 1), 500);
    const filtered = allSlots
      .filter((s) => s.property_id === params.property_id)
      .filter((s) => {
        if (params.status === 'available') {
          return s.is_available !== false && s.status !== 'booked' && s.status !== 'cancelled';
        }
        if (params.status === 'booked') {
          return s.is_available === false || s.status === 'booked';
        }
        return true;
      })
      .filter((s) => {
        if (params.date) return s.slot_date === params.date;
        if (params.start_date && s.slot_date < params.start_date) return false;
        if (params.end_date && s.slot_date > params.end_date) return false;
        return true;
      })
      .sort((a, b) => {
        const dCmp = a.slot_date.localeCompare(b.slot_date);
        if (dCmp !== 0) return dCmp;
        return a.start_time.localeCompare(b.start_time);
      });

    const pageSlots = filtered.slice(0, limit);
    return {
      success: true,
      data: {
        property_id: params.property_id,
        total_slots: filtered.length,
        available_slots: filtered.filter((s) => s.is_available !== false).length,
        slots: pageSlots,
      },
    };
  };

  return { calls, fetchPage };
}

let passed = 0;
let failed = 0;

async function test(id, description, fn) {
  try {
    await fn();
    passed++;
    console.log(`✅ PASS [${id}] ${description}`);
  } catch (err) {
    failed++;
    console.error(`❌ FAIL [${id}] ${description}`);
    console.error(err);
    process.exitCode = 1;
  }
}

async function run() {
  console.log('=== RENTA MOBILE — REM-04 INSPECTION AVAILABILITY TEST SUITE ===\n');

  // ---------------------------------------------------------------------------
  // 1. RETRIEVAL TESTS (REM04-01 .. REM04-08)
  // ---------------------------------------------------------------------------
  await test(
    'REM04-01',
    '14-day schedule retrieval returns all 14 days of slots without truncation',
    async () => {
      const startIso = '2026-12-01';
      const endIso = slotsMod.addDaysISO(startIso, 13); // 14 calendar days
      const allSlots = generateSyntheticScheduleSlots({
        propertyId: 'prop-14d',
        startDateIso: startIso,
        daysCount: 14,
        slotsPerDay: 16,
      });
      assert.equal(allSlots.length, 14 * 16);

      const backend = createMockAvailabilityBackend(allSlots);
      const result = await slotsMod.fetchCompletePropertyAvailability({
        propertyId: 'prop-14d',
        startDate: startIso,
        endDate: endIso,
        status: 'available',
        fetchPage: backend.fetchPage,
      });

      const uniqueDates = new Set(result.slots.map((s) => s.slot_date));
      assert.equal(uniqueDates.size, 14);
      assert.equal(result.slots.length, 224);
      assert.equal(uniqueDates.has('2026-12-01'), true);
      assert.equal(uniqueDates.has('2026-12-14'), true);
    }
  );

  await test(
    'REM04-02',
    '30-day schedule with 16 slots/day (480 slots) is not truncated at 200 slots',
    async () => {
      const startIso = '2026-12-01';
      const endIso = slotsMod.addDaysISO(startIso, 29); // 30 calendar days: Dec 1 .. Dec 30
      const allSlots = generateSyntheticScheduleSlots({
        propertyId: 'prop-30d-16',
        startDateIso: startIso,
        daysCount: 30,
        slotsPerDay: 16,
      });
      assert.equal(allSlots.length, 480);

      const backend = createMockAvailabilityBackend(allSlots);
      const result = await slotsMod.fetchCompletePropertyAvailability({
        propertyId: 'prop-30d-16',
        startDate: startIso,
        endDate: endIso,
        status: 'available',
        fetchPage: backend.fetchPage,
      });

      const uniqueDates = new Set(result.slots.map((s) => s.slot_date));
      assert.equal(uniqueDates.size, 30, 'All 30 days must be returned (not truncated at 12.5 days)');
      assert.equal(result.slots.length, 480);
      assert.equal(backend.calls[0].limit, 500);
      assert.equal(backend.calls[0].start_date, '2026-12-01');
      assert.equal(backend.calls[0].end_date, '2026-12-30');
    }
  );

  await test(
    'REM04-03',
    '30-day schedule with 20 slots/day (600 slots > 500 max limit) retrieves all 30 dates via continuation window',
    async () => {
      const startIso = '2026-12-01';
      const endIso = slotsMod.addDaysISO(startIso, 29); // 30 calendar days: Dec 1 .. Dec 30
      const allSlots = generateSyntheticScheduleSlots({
        propertyId: 'prop-30d-20',
        startDateIso: startIso,
        daysCount: 30,
        slotsPerDay: 20,
      });
      assert.equal(allSlots.length, 600);

      const backend = createMockAvailabilityBackend(allSlots);
      const result = await slotsMod.fetchCompletePropertyAvailability({
        propertyId: 'prop-30d-20',
        startDate: startIso,
        endDate: endIso,
        status: 'available',
        fetchPage: backend.fetchPage,
      });

      const uniqueDates = new Set(result.slots.map((s) => s.slot_date));
      assert.equal(uniqueDates.size, 30, 'All 30 days must be retrieved across continuation windows');
      assert.equal(result.slots.length, 600);
      assert.equal(result.windowsFetched, 2);
      assert.equal(backend.calls[0].start_date, '2026-12-01');
      assert.equal(backend.calls[1].start_date, '2026-12-25');
    }
  );

  await test(
    'REM04-04',
    'Duplicate slot IDs across pagination/continuation date windows are deduplicated cleanly',
    () => {
      const resp1 = {
        data: {
          property_id: 'prop-dup',
          total_slots: 3,
          available_slots: 3,
          slots: [
            { id: 'slot-1', property_id: 'prop-dup', slot_date: '2026-12-10', start_time: '09:00', end_time: '09:30', is_available: true },
            { id: 'slot-2', property_id: 'prop-dup', slot_date: '2026-12-10', start_time: '09:30', end_time: '10:00', is_available: true },
          ],
        },
      };
      const resp2 = {
        data: {
          property_id: 'prop-dup',
          total_slots: 3,
          available_slots: 3,
          slots: [
            { id: 'slot-2', property_id: 'prop-dup', slot_date: '2026-12-10', start_time: '09:30', end_time: '10:00', is_available: true },
            { id: 'slot-3', property_id: 'prop-dup', slot_date: '2026-12-11', start_time: '09:00', end_time: '09:30', is_available: true },
          ],
        },
      };

      const merged = slotsMod.mergeAvailabilityResponses([resp1, resp2], {
        onlyBookable: true,
        expectedPropertyId: 'prop-dup',
      });
      assert.equal(merged.slots.length, 3);
      assert.deepEqual(
        merged.slots.map((s) => s.id),
        ['slot-1', 'slot-2', 'slot-3']
      );
    }
  );

  await test(
    'REM04-05',
    'Booked, cancelled, deleted, or foreign-property slots are filtered out from tenant bookable slots',
    () => {
      const mixedSlots = [
        { id: 's-avail', property_id: 'prop-1', slot_date: '2026-12-15', start_time: '09:00', end_time: '09:30', is_available: true, status: 'available' },
        { id: 's-booked-bool', property_id: 'prop-1', slot_date: '2026-12-15', start_time: '10:00', end_time: '10:30', is_available: false, status: 'available' },
        { id: 's-booked-status', property_id: 'prop-1', slot_date: '2026-12-15', start_time: '11:00', end_time: '11:30', is_available: true, status: 'booked' },
        { id: 's-cancelled', property_id: 'prop-1', slot_date: '2026-12-15', start_time: '12:00', end_time: '12:30', is_available: true, status: 'cancelled' },
        { id: 's-deleted', property_id: 'prop-1', slot_date: '2026-12-15', start_time: '13:00', end_time: '13:30', is_available: true, status: 'deleted' },
        { id: 's-other-prop', property_id: 'prop-2', slot_date: '2026-12-15', start_time: '14:00', end_time: '14:30', is_available: true, status: 'available' },
      ];

      const bookable = slotsMod.deduplicateAndSortSlots(mixedSlots, {
        onlyBookable: true,
        expectedPropertyId: 'prop-1',
      });
      assert.equal(bookable.length, 1);
      assert.equal(bookable[0].id, 's-avail');
    }
  );

  await test(
    'REM04-06',
    'Empty availability response returns clean empty state without throwing or fabricating slots',
    async () => {
      const backend = createMockAvailabilityBackend([]);
      const result = await slotsMod.fetchCompletePropertyAvailability({
        propertyId: 'prop-empty',
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        status: 'available',
        fetchPage: backend.fetchPage,
      });
      assert.equal(result.slots.length, 0);
      assert.equal(result.availableSlots, 0);
      assert.equal(result.windowsFetched, 1);

      const bookingSrc = readProjectFile('src/app/(app)/property/booking.tsx');
      assert.equal(bookingSrc.includes('No slots available for this date'), true);
    }
  );

  await test(
    'REM04-07',
    'Network/backend error exposes a retryable error state in usePropertyBooking.ts and booking.tsx rather than an empty calendar',
    () => {
      const hookSrc = readProjectFile('src/hooks/usePropertyBooking.ts');
      const screenSrc = readProjectFile('src/app/(app)/property/booking.tsx');

      assert.equal(hookSrc.includes('isAvailabilityError'), true);
      assert.equal(hookSrc.includes('availabilityErrorMessage'), true);
      assert.equal(hookSrc.includes('handleRetryAvailability'), true);

      assert.equal(screenSrc.includes('isAvailabilityError ?'), true);
      assert.equal(screenSrc.includes('handleRetryAvailability'), true);
      assert.equal(screenSrc.includes('Retry'), true);
    }
  );

  await test(
    'REM04-08',
    'Switching properties in usePropertyBooking.ts resets selectedSlotId, selectedTime, viewDate, and availability continuation state',
    () => {
      const hookSrc = readProjectFile('src/hooks/usePropertyBooking.ts');
      assert.equal(hookSrc.includes('lastPropertyIdRef.current !== targetPropertyId'), true);
      assert.equal(hookSrc.includes('setSelectedSlotId(null)'), true);
      assert.equal(hookSrc.includes("setSelectedTime('')"), true);
      assert.equal(hookSrc.includes('expectedPropertyId: targetPropertyId'), true);
    }
  );

  // ---------------------------------------------------------------------------
  // 2. DATE-RANGE TESTS (REM04-09 .. REM04-17)
  // ---------------------------------------------------------------------------
  await test(
    'REM04-09',
    '14-day preset generates an exact 14-calendar-day inclusive range',
    () => {
      const range = slotsMod.computePresetDateRange('2026-11-15', '14d');
      assert.equal(range.startDate, '2026-11-15');
      assert.equal(range.endDate, '2026-11-28');
      assert.equal(range.calendarDays, 14);
      assert.equal(slotsMod.computeCalendarDaySpan(range.startDate, range.endDate), 14);
    }
  );

  await test(
    'REM04-10',
    '30-day preset generates an exact 30-calendar-day inclusive range',
    () => {
      const range = slotsMod.computePresetDateRange('2026-11-15', '30d');
      assert.equal(range.startDate, '2026-11-15');
      assert.equal(range.endDate, '2026-12-14');
      assert.equal(range.calendarDays, 30);
      assert.equal(slotsMod.computeCalendarDaySpan(range.startDate, range.endDate), 30);
    }
  );

  await test(
    'REM04-11',
    'Weekend exclusion is reflected accurately in active-day counts while preserving the full 30-calendar-day span',
    () => {
      // 2026-11-16 (Mon) through 2026-12-15 (Tue) = 30 calendar days (22 weekdays, 8 weekend days)
      const range = slotsMod.computePresetDateRange('2026-11-16', '30d');
      assert.equal(range.calendarDays, 30);

      const withWeekendsExcluded = slotsMod.countActiveInspectionDays(
        range.startDate,
        range.endDate,
        true,
        ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
      );
      assert.equal(withWeekendsExcluded.calendarDays, 30);
      assert.equal(withWeekendsExcluded.activeDays, 22);

      const allDaysIncluded = slotsMod.countActiveInspectionDays(
        range.startDate,
        range.endDate,
        false,
        []
      );
      assert.equal(allDaysIncluded.calendarDays, 30);
      assert.equal(allDaysIncluded.activeDays, 30);
    }
  );

  await test(
    'REM04-12',
    'Selected weekdays filter only the requested weekdays across a 14-day range',
    () => {
      // 2026-11-16 (Mon) through 2026-11-29 (Sun) = 2 full weeks
      const counts = slotsMod.countActiveInspectionDays(
        '2026-11-16',
        '2026-11-29',
        true,
        ['monday', 'wednesday', 'friday']
      );
      assert.equal(counts.calendarDays, 14);
      assert.equal(counts.activeDays, 6); // 3 days/week * 2 weeks
    }
  );

  await test(
    'REM04-13',
    'Month boundary dates (Jan 31, Feb 28/29, Apr 30, Dec 31) are handled without overflow or invalid dates',
    () => {
      assert.equal(slotsMod.addDaysISO('2026-01-31', 1), '2026-02-01');
      assert.equal(slotsMod.addDaysISO('2026-02-28', 1), '2026-03-01');
      assert.equal(slotsMod.addDaysISO('2026-04-30', 1), '2026-05-01');
      assert.equal(slotsMod.addDaysISO('2026-12-31', 1), '2027-01-01');

      // Clamping when adding calendar months from Jan 31 -> Apr 30
      assert.equal(slotsMod.addCalendarMonthsISO('2026-01-31', 3), '2026-04-30');
    }
  );

  await test(
    'REM04-14',
    'Leap-year February dates (2024-02-29 vs non-leap 2026-02-28) are handled accurately',
    () => {
      // Leap year 2024: Feb has 29 days
      assert.equal(slotsMod.parseIsoDateToLocal('2024-02-29')?.getDate(), 29);
      assert.equal(slotsMod.addDaysISO('2024-02-28', 1), '2024-02-29');
      assert.equal(slotsMod.addDaysISO('2024-02-29', 1), '2024-03-01');
      assert.equal(slotsMod.addCalendarMonthsISO('2023-11-30', 3), '2024-02-29');

      // Non-leap year 2026: Feb 29 is rejected as non-existent calendar date
      assert.equal(slotsMod.parseIsoDateToLocal('2026-02-29'), null);
      assert.equal(slotsMod.addCalendarMonthsISO('2026-11-30', 3), '2027-02-28');
    }
  );

  await test(
    'REM04-15',
    'Local date parsing and YYYY-MM-DD formatting never shift dates backward or forward due to UTC conversion',
    () => {
      const sampleDates = ['2026-01-01', '2026-03-29', '2026-06-15', '2026-11-01', '2026-12-31'];
      for (const iso of sampleDates) {
        const parsed = slotsMod.parseIsoDateToLocal(iso);
        assert.ok(parsed, `Expected ${iso} to parse as valid local date`);
        assert.equal(slotsMod.formatLocalDateISO(parsed), iso);
      }

      // Verify BatchInspectionSlotModal no longer uses `new Date(startDate)` UTC parsing
      const batchModalSrc = readProjectFile('src/components/landlord/BatchInspectionSlotModal.tsx');
      assert.equal(batchModalSrc.includes('new Date(startDate)'), false);
      assert.equal(batchModalSrc.includes('new Date(endDate)'), false);
      assert.equal(batchModalSrc.includes('new Date(trimmedStartDt)'), false);
    }
  );

  await test(
    'REM04-16',
    'Start date after end date is rejected by validateDraftSlotConfig',
    () => {
      const err = slotsMod.validateDraftSlotConfig(
        {
          tempId: 'bad-order',
          mode: 'batch',
          startDate: '2026-12-10',
          endDate: '2026-12-05',
          startTime: '09:00',
          endTime: '17:00',
          excludeWeekends: true,
          daysOfWeek: ['monday'],
          slotDurationMinutes: 30,
          breakDurationMinutes: 0,
        },
        '2026-12-01'
      );
      assert.match(err, /End date must be on or after the start date/i);
    }
  );

  await test(
    'REM04-17',
    'End time before or equal to start time is rejected in both single and batch modes',
    () => {
      const singleErr = slotsMod.validateDraftSlotConfig(
        {
          tempId: 'bad-single-time',
          mode: 'single',
          date: '2026-12-05',
          startTime: '14:00',
          endTime: '14:00',
        },
        '2026-12-01'
      );
      assert.match(singleErr, /End time must be after start time/i);

      const batchErr = slotsMod.validateDraftSlotConfig(
        {
          tempId: 'bad-batch-time',
          mode: 'batch',
          startDate: '2026-12-05',
          endDate: '2026-12-10',
          startTime: '16:00',
          endTime: '09:00',
          slotDurationMinutes: 30,
          breakDurationMinutes: 0,
        },
        '2026-12-01'
      );
      assert.match(batchErr, /End time must be after start time/i);
    }
  );

  // ---------------------------------------------------------------------------
  // 3. THREE-MONTH TESTS (REM04-18 .. REM04-24)
  // ---------------------------------------------------------------------------
  await test(
    'REM04-18',
    'Three-month preset ("3 Months") along with "14 Days" and "30 Days" are exposed in ConfigureSlotsModal and BatchInspectionSlotModal',
    () => {
      const configureModalSrc = readProjectFile('src/components/listing/ConfigureSlotsModal.tsx');
      const batchModalSrc = readProjectFile('src/components/landlord/BatchInspectionSlotModal.tsx');

      for (const label of ['14 Days', '30 Days', '3 Months']) {
        assert.equal(
          configureModalSrc.includes(label),
          true,
          `ConfigureSlotsModal.tsx must expose preset label "${label}"`
        );
        assert.equal(
          batchModalSrc.includes(label),
          true,
          `BatchInspectionSlotModal.tsx must expose preset label "${label}"`
        );
      }
    }
  );

  await test(
    'REM04-19',
    'Three-month preset calculates exact 3-calendar-month ranges across month and year boundaries',
    () => {
      // Standard 3-month range: Nov 15, 2026 -> Feb 15, 2027 (93 calendar days inclusive)
      const r1 = slotsMod.computePresetDateRange('2026-11-15', '3m');
      assert.equal(r1.startDate, '2026-11-15');
      assert.equal(r1.endDate, '2027-02-15');
      assert.equal(r1.calendarDays, 93);

      // Month-end clamping in non-leap February: Nov 30, 2026 -> Feb 28, 2027 (91 calendar days)
      const r2 = slotsMod.computePresetDateRange('2026-11-30', '3m');
      assert.equal(r2.startDate, '2026-11-30');
      assert.equal(r2.endDate, '2027-02-28');
      assert.equal(r2.calendarDays, 91);

      // Month-end clamping in leap-year February: Nov 30, 2023 -> Feb 29, 2024 (92 calendar days)
      const r3 = slotsMod.computePresetDateRange('2023-11-30', '3m');
      assert.equal(r3.startDate, '2023-11-30');
      assert.equal(r3.endDate, '2024-02-29');
      assert.equal(r3.calendarDays, 92);
    }
  );

  await test(
    'REM04-20',
    'Single-batch schedules (14 days and 30 days, <= 60 days) produce a single batch payload matching the TapRent Postman contract',
    () => {
      const range30 = slotsMod.computePresetDateRange('2026-11-15', '30d');
      const config30 = {
        tempId: 'cfg-30d',
        mode: 'batch',
        startDate: range30.startDate,
        endDate: range30.endDate,
        startTime: '09:00',
        endTime: '17:00',
        excludeWeekends: true,
        daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        slotDurationMinutes: 30,
        breakDurationMinutes: 0,
        rangePreset: '30d',
      };

      assert.equal(slotsMod.validateDraftSlotConfig(config30, '2026-11-14'), null);
      const chunks = slotsMod.splitBatchSlotConfigIntoChunks(config30);
      assert.equal(chunks.length, 1);
      assert.deepEqual(chunks[0].payload, {
        start_date: '2026-11-15',
        end_date: '2026-12-14',
        exclude_weekends: true,
        start_time: '09:00',
        end_time: '17:00',
        slot_duration_minutes: 30,
        break_duration_minutes: 0,
      });
    }
  );

  await test(
    'REM04-21',
    'Three-month schedule splits into non-overlapping sequential batch chunks where each chunk is <= 60 days and the union equals the full 3-month range',
    () => {
      const range3m = slotsMod.computePresetDateRange('2026-11-15', '3m');
      const config3m = {
        tempId: 'cfg-3m',
        mode: 'batch',
        startDate: range3m.startDate,
        endDate: range3m.endDate,
        startTime: '09:00',
        endTime: '17:00',
        excludeWeekends: true,
        daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        slotDurationMinutes: 30,
        breakDurationMinutes: 0,
        allowChunkedBatch: true,
        rangePreset: '3m',
      };

      assert.equal(slotsMod.validateDraftSlotConfig(config3m, '2026-11-14'), null);
      const chunks = slotsMod.splitBatchSlotConfigIntoChunks(config3m);
      assert.equal(chunks.length, 2);

      // Chunk 1: 60 days (2026-11-15 .. 2027-01-13)
      assert.equal(chunks[0].startDate, '2026-11-15');
      assert.equal(chunks[0].endDate, '2027-01-13');
      assert.equal(chunks[0].spanDays, 60);
      assert.ok(chunks[0].spanDays <= 60);

      // Chunk 2: starts immediately the next day (2027-01-14 .. 2027-02-15 = 33 days)
      assert.equal(chunks[1].startDate, slotsMod.addDaysISO(chunks[0].endDate, 1));
      assert.equal(chunks[1].startDate, '2027-01-14');
      assert.equal(chunks[1].endDate, '2027-02-15');
      assert.equal(chunks[1].spanDays, 33);
      assert.ok(chunks[1].spanDays <= 60);

      // Union of chunk days equals the full 93-day 3-month range
      assert.equal(chunks[0].spanDays + chunks[1].spanDays, range3m.calendarDays);

      // Sum of active inspection days across chunks equals full range active days
      const fullCounts = slotsMod.countActiveInspectionDays(
        config3m.startDate,
        config3m.endDate,
        config3m.excludeWeekends,
        config3m.daysOfWeek
      );
      const chunk1Counts = slotsMod.countActiveInspectionDays(
        chunks[0].startDate,
        chunks[0].endDate,
        config3m.excludeWeekends,
        config3m.daysOfWeek
      );
      const chunk2Counts = slotsMod.countActiveInspectionDays(
        chunks[1].startDate,
        chunks[1].endDate,
        config3m.excludeWeekends,
        config3m.daysOfWeek
      );
      assert.equal(chunk1Counts.activeDays + chunk2Counts.activeDays, fullCounts.activeDays);
    }
  );

  await test(
    'REM04-22',
    'Chunk failure after partial success reports accurate partial progress and retries ONLY unsaved chunks without duplicating Chunk 1',
    async () => {
      const range3m = slotsMod.computePresetDateRange('2026-11-15', '3m');
      const config3m = {
        tempId: 'cfg-3m-retry',
        mode: 'batch',
        startDate: range3m.startDate,
        endDate: range3m.endDate,
        startTime: '09:00',
        endTime: '17:00',
        excludeWeekends: true,
        daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        slotDurationMinutes: 30,
        breakDurationMinutes: 0,
        allowChunkedBatch: true,
        rangePreset: '3m',
      };

      const completedChunkKeys = new Set();
      const submittedCalls = [];
      let failSecondChunk = true;

      const submitBatch = async ({ property_id, body }) => {
        submittedCalls.push({ property_id, start_date: body.start_date, end_date: body.end_date });
        if (body.start_date === '2027-01-14' && failSecondChunk) {
          throw { data: { error: 'Temporary gateway timeout on batch 2' } };
        }
        return {
          success: true,
          data: {
            count: 100,
            total_days: 20,
            slots: [],
          },
        };
      };

      // Attempt 1: Chunk 1 succeeds, Chunk 2 fails
      const attempt1 = await slotsMod.executeChunkedBatchSlotCreation({
        propertyId: 'prop-3m-1',
        config: config3m,
        completedChunkKeys,
        submitBatch,
      });

      assert.equal(attempt1.success, false);
      assert.equal(attempt1.partialSuccess, true);
      assert.equal(attempt1.completedChunkKeys.length, 1);
      assert.equal(attempt1.failedChunk?.startDate, '2027-01-14');
      assert.equal(attempt1.failedChunk?.endDate, '2027-02-15');
      assert.match(attempt1.errorMessage, /Temporary gateway timeout on batch 2/);
      assert.equal(submittedCalls.length, 2);

      // Attempt 2 (Retry): Only Chunk 2 should be sent; Chunk 1 is skipped
      failSecondChunk = false;
      const attempt2 = await slotsMod.executeChunkedBatchSlotCreation({
        propertyId: 'prop-3m-1',
        config: config3m,
        completedChunkKeys,
        submitBatch,
      });

      assert.equal(attempt2.success, true);
      assert.equal(attempt2.completedChunkKeys.length, 2);
      assert.equal(submittedCalls.length, 3, 'Retry must only submit the 1 unsaved chunk');
      assert.equal(submittedCalls[2].start_date, '2027-01-14');
      assert.equal(submittedCalls[2].end_date, '2027-02-15');
    }
  );

  await test(
    'REM04-23',
    'Navigating across all three months in the booking calendar queries the exact month window and loads slots for each month',
    async () => {
      const startIso = '2026-11-15';
      const range3m = slotsMod.computePresetDateRange(startIso, '3m'); // 2026-11-15 .. 2027-02-14
      const allSlots = generateSyntheticScheduleSlots({
        propertyId: 'prop-cal-3m',
        startDateIso: range3m.startDate,
        daysCount: range3m.calendarDays,
        slotsPerDay: 8,
      });

      const backend = createMockAvailabilityBackend(allSlots);

      // Month 1 (Nov 2026), Month 2 (Dec 2026), Month 3 (Jan 2027), Month 4 (Feb 2027)
      const monthsToVisit = [
        new Date(2026, 10, 1), // Nov 2026
        new Date(2026, 11, 1), // Dec 2026
        new Date(2027, 0, 1),  // Jan 2027
        new Date(2027, 1, 1),  // Feb 2027
      ];

      let totalLoadedAcrossMonths = 0;
      for (const monthDate of monthsToVisit) {
        const win = slotsMod.getMonthDateWindowISO(monthDate, '2026-11-15');
        const res = await slotsMod.fetchCompletePropertyAvailability({
          propertyId: 'prop-cal-3m',
          startDate: win.queryStartIso,
          endDate: win.queryEndIso,
          status: 'available',
          fetchPage: backend.fetchPage,
        });
        assert.ok(res.slots.length > 0, `Expected slots in month starting ${win.monthStartIso}`);
        totalLoadedAcrossMonths += res.slots.length;
      }

      assert.equal(totalLoadedAcrossMonths, allSlots.length);
    }
  );

  await test(
    'REM04-24',
    'Preserves T24 Configure Slots contract: 60-day single-batch guard when allowChunkedBatch is false, and 3-month chunked support in useCreateListing.ts',
    () => {
      // Single-batch call without allowChunkedBatch still enforces the 60-day backend per-batch rule
      const singleBatchOver60 = slotsMod.validateDraftSlotConfig(
        {
          tempId: 't24-compat',
          mode: 'batch',
          startDate: '2026-11-12',
          endDate: '2027-02-01',
          startTime: '09:00',
          endTime: '16:00',
          excludeWeekends: true,
          daysOfWeek: ['monday'],
          slotDurationMinutes: 30,
          breakDurationMinutes: 0,
        },
        '2026-11-11'
      );
      assert.match(singleBatchOver60, /exceed 60 days/i);

      // With allowChunkedBatch: true (or rangePreset: '3m'), >3 calendar months is rejected cleanly
      const over3Months = slotsMod.validateDraftSlotConfig(
        {
          tempId: 'over-3m',
          mode: 'batch',
          startDate: '2026-11-12',
          endDate: '2027-02-20',
          startTime: '09:00',
          endTime: '16:00',
          excludeWeekends: true,
          daysOfWeek: ['monday'],
          slotDurationMinutes: 30,
          breakDurationMinutes: 0,
          allowChunkedBatch: true,
          rangePreset: '3m',
        },
        '2026-11-11'
      );
      assert.match(over3Months, /cannot exceed 3 months/i);

      const useCreateListingSrc = readProjectFile('src/hooks/useCreateListing.ts');
      assert.equal(useCreateListingSrc.includes('splitBatchSlotConfigIntoChunks'), true);
      assert.equal(useCreateListingSrc.includes('persistedDraftChunkKeysRef'), true);
    }
  );

  console.log(`\nSummary: ${passed}/24 REM-04 tests passed (${failed} failed).`);
  if (failed > 0) {
    process.exit(1);
  }
}

run();
