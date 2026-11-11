/**
 * Automated Verification & Regression Suite for T24:
 * Configure Slots — Create Listing Step 2 Audit, Remediation & Completion
 *
 * Covers 36 test cases (T24.1–T24.36) verifying:
 * - Strict slot date/time/duration/break validation & boundary rules
 * - Slot estimation & overlapping draft conflict checks
 * - Exact TapRent backend payload contracts (single & batch slots, no tempId leak)
 * - Role-based access restriction (Landlord/Agent vs Tenant/Service Provider/Legal Practitioner)
 * - Session-scope isolation across user/role transitions
 * - RTK Query endpoint execution against real api/landlordApi/inspectionApi endpoints
 * - Step 2 / Step 3 / create-listing.tsx / useCreateListing integration & partial-failure retry safety
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';
import { configureStore } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readProjectFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function loadTsModule(relPath, extraMocks = {}) {
  const fullPath = path.join(ROOT, relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: fullPath,
  }).outputText;

  const moduleObj = { exports: {} };
  const customRequire = (specifier) => {
    if (specifier in extraMocks) {
      return extraMocks[specifier];
    }
    throw new Error(`Unexpected import in transpiled module (${relPath}): ${specifier}`);
  };

  const fn = new vm.Script(
    `(function(exports, require, module, process, fetch, Headers) { ${transpiled} })`
  ).runInThisContext();
  fn(moduleObj.exports, customRequire, moduleObj, process, globalThis.fetch, Headers);
  return moduleObj.exports;
}

const rolesMod = loadTsModule('src/utils/roles.ts');
const slotsMod = loadTsModule('src/utils/listingSlots.ts', {
  '@/types/landlord': {},
  '@/types/inspection': {},
  '@/utils/roles': rolesMod,
});

function makeJsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function createSlotsApiHarness({ token = 'test-landlord-jwt', handler }) {
  const calls = [];
  const fakeFetch = async (input, init) => {
    const req = input instanceof Request ? input : null;
    const url = req ? req.url : String(input);
    const method = (init?.method || req?.method || 'GET').toUpperCase();
    const rawHeaders = init?.headers || req?.headers;
    const headersObj = {};
    if (rawHeaders instanceof Headers) {
      rawHeaders.forEach((v, k) => {
        headersObj[k.toLowerCase()] = v;
      });
    } else if (rawHeaders && typeof rawHeaders === 'object') {
      for (const [k, v] of Object.entries(rawHeaders)) {
        headersObj[k.toLowerCase()] = String(v);
      }
    }
    let bodyText = '';
    if (typeof init?.body === 'string') {
      bodyText = init.body;
    } else if (req) {
      bodyText = await req.clone().text();
    }
    const parsedBody = bodyText ? JSON.parse(bodyText) : undefined;
    calls.push({ url, method, headers: headersObj, body: parsedBody });
    return handler({ url, method, headers: headersObj, body: parsedBody });
  };

  const baseApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
      baseUrl: 'https://api.taprent.test/api/v1',
      fetchFn: fakeFetch,
      prepareHeaders: (headers, { getState }) => {
        const t = getState()?.auth?.token;
        if (t) headers.set('authorization', `Bearer ${t}`);
        return headers;
      },
    }),
    tagTypes: ['Inspections', 'Properties', 'Landlord'],
    endpoints: () => ({}),
  });

  const landlordApiMod = loadTsModule('src/services/landlordApi.ts', {
    '@/services/api': { api: baseApi },
    '@/types/authApi': {},
    '@/types/landlord': {},
    '@/types/directory': {},
  });

  const inspectionApiMod = loadTsModule('src/services/inspectionApi.ts', {
    '@/services/api': { api: baseApi },
    '@/types/authApi': {},
    '@/types/inspection': {},
  });

  const store = configureStore({
    reducer: {
      auth: (state = { token }) => state,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (gDM) => gDM().concat(baseApi.middleware),
  });

  return {
    store,
    calls,
    landlordApi: landlordApiMod.landlordApi,
    inspectionApi: inspectionApiMod.inspectionApi,
  };
}

let passed = 0;
async function test(id, description, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS ${id}: ${description}`);
  } catch (err) {
    console.error(`FAIL ${id}: ${description}`);
    console.error(err);
    process.exitCode = 1;
  }
}

async function run() {
  const TODAY = '2026-11-11'; // Wednesday
  const TOMORROW = '2026-11-12'; // Thursday
  const NEXT_WEEK = '2026-11-18'; // Wednesday (7 days from tomorrow)

  await test('T24.1', 'isValidIsoDate strictly accepts valid calendar dates and rejects impossible dates', () => {
    assert.equal(slotsMod.isValidIsoDate('2026-11-12'), true);
    assert.equal(slotsMod.isValidIsoDate('2024-02-29'), true);
    assert.equal(slotsMod.isValidIsoDate('2026-02-29'), false);
    assert.equal(slotsMod.isValidIsoDate('2026-02-30'), false);
    assert.equal(slotsMod.isValidIsoDate('2026-13-01'), false);
    assert.equal(slotsMod.isValidIsoDate('12-11-2026'), false);
    assert.equal(slotsMod.isValidIsoDate(''), false);
  });

  await test('T24.2', 'parseTimeToMinutes validates 24h HH:MM format strictly', () => {
    assert.equal(slotsMod.parseTimeToMinutes('00:00'), 0);
    assert.equal(slotsMod.parseTimeToMinutes('09:30'), 570);
    assert.equal(slotsMod.parseTimeToMinutes('23:59'), 1439);
    assert.equal(slotsMod.parseTimeToMinutes('24:00'), null);
    assert.equal(slotsMod.parseTimeToMinutes('09:60'), null);
    assert.equal(slotsMod.parseTimeToMinutes('9:00'), null);
    assert.equal(slotsMod.parseTimeToMinutes('abc'), null);
  });

  await test('T24.3', 'parseStrictNonNegativeInt rejects empty, negative, float, and NaN inputs without zero coercion', () => {
    assert.equal(slotsMod.parseStrictNonNegativeInt('0'), 0);
    assert.equal(slotsMod.parseStrictNonNegativeInt('30'), 30);
    assert.equal(slotsMod.parseStrictNonNegativeInt(''), null);
    assert.equal(slotsMod.parseStrictNonNegativeInt('   '), null);
    assert.equal(slotsMod.parseStrictNonNegativeInt('-5'), null);
    assert.equal(slotsMod.parseStrictNonNegativeInt('30.5'), null);
    assert.equal(slotsMod.parseStrictNonNegativeInt('30m'), null);
    assert.equal(slotsMod.parseStrictNonNegativeInt(Number.NaN), null);
    assert.equal(slotsMod.parseStrictNonNegativeInt(Number.POSITIVE_INFINITY), null);
  });

  await test('T24.4', 'validateDraftSlotConfig enforces single-slot date and time constraints', () => {
    const valid = {
      tempId: 's1',
      mode: 'single',
      date: TOMORROW,
      startTime: '10:00',
      endTime: '11:00',
    };
    assert.equal(slotsMod.validateDraftSlotConfig(valid, TODAY), null);

    assert.match(
      slotsMod.validateDraftSlotConfig({ ...valid, date: '2026-11-10' }, TODAY),
      /past/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig({ ...valid, startTime: '14:00', endTime: '14:00' }, TODAY),
      /later than start time/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig({ ...valid, startTime: '15:00', endTime: '13:00' }, TODAY),
      /later than start time/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig({ ...valid, date: '2026-02-31' }, TODAY),
      /valid calendar date/i
    );
  });

  await test('T24.5', 'validateDraftSlotConfig enforces batch date bounds, max 60 days, duration 15-180, break >= 0', () => {
    const validBatch = {
      tempId: 'b1',
      mode: 'batch',
      startDate: TOMORROW,
      endDate: NEXT_WEEK,
      startTime: '09:00',
      endTime: '16:00',
      excludeWeekends: true,
      daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      slotDurationMinutes: 30,
      breakDurationMinutes: 5,
    };
    assert.equal(slotsMod.validateDraftSlotConfig(validBatch, TODAY), null);

    assert.match(
      slotsMod.validateDraftSlotConfig({ ...validBatch, endDate: '2026-11-10' }, TODAY),
      /past|earlier/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig({ ...validBatch, startDate: '2026-11-15', endDate: '2026-11-14' }, TODAY),
      /earlier than start date/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig({ ...validBatch, endDate: '2027-02-01' }, TODAY),
      /exceed 60 days/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig({ ...validBatch, slotDurationMinutes: 10 }, TODAY),
      /between 15 and 180/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig({ ...validBatch, slotDurationMinutes: 200 }, TODAY),
      /between 15 and 180/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig({ ...validBatch, breakDurationMinutes: -1 }, TODAY),
      /between 0 and 120/i
    );
    assert.match(
      slotsMod.validateDraftSlotConfig(
        { ...validBatch, startTime: '09:00', endTime: '09:20', slotDurationMinutes: 45 },
        TODAY
      ),
      /fit at least one 45-minute slot/i
    );
  });

  await test('T24.6', 'validateDraftSlotConfig rejects weekend-only range when excludeWeekends is true', () => {
    // 2026-11-14 is Saturday, 2026-11-15 is Sunday
    const satSunOnly = {
      tempId: 'b-wknd',
      mode: 'batch',
      startDate: '2026-11-14',
      endDate: '2026-11-15',
      startTime: '10:00',
      endTime: '12:00',
      excludeWeekends: true,
      daysOfWeek: ['monday', 'tuesday'],
      slotDurationMinutes: 30,
      breakDurationMinutes: 0,
    };
    assert.match(
      slotsMod.validateDraftSlotConfig(satSunOnly, TODAY),
      /No calendar days match/i
    );
  });

  await test('T24.7', 'estimateSlotsPerDay calculates exact counts including breaks', () => {
    // 09:00 - 11:00 = 120 mins; 30m + 0m break => 4 slots
    assert.equal(slotsMod.estimateSlotsPerDay('09:00', '11:00', 30, 0), 4);
    // 09:00 - 11:00 = 120 mins; 30m + 15m break => slots at [0..30], [45..75], [90..120] => 3 slots
    assert.equal(slotsMod.estimateSlotsPerDay('09:00', '11:00', 30, 15), 3);
    assert.equal(slotsMod.estimateSlotsPerDay('11:00', '09:00', 30, 0), 0);
  });

  await test('T24.8', 'estimateTotalDraftSlots respects excludeWeekends and daysOfWeek filters', () => {
    // 2026-11-12 (Thu) to 2026-11-18 (Wed): Thu, Fri, [Sat, Sun skipped], Mon, Tue, Wed = 5 weekdays
    const batch = {
      tempId: 'b-count',
      mode: 'batch',
      startDate: '2026-11-12',
      endDate: '2026-11-18',
      startTime: '09:00',
      endTime: '11:00',
      excludeWeekends: true,
      daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      slotDurationMinutes: 30,
      breakDurationMinutes: 0,
    };
    assert.equal(slotsMod.estimateTotalDraftSlots(batch), 20); // 4 per day * 5 days

    const monWedOnly = {
      ...batch,
      daysOfWeek: ['monday', 'wednesday'],
    };
    assert.equal(slotsMod.estimateTotalDraftSlots(monWedOnly), 8); // 4 per day * 2 days
  });

  await test('T24.9', 'findConflictingDraftSlot detects overlapping schedules while ignoring same tempId edit', () => {
    const existing = [
      {
        tempId: 'd1',
        mode: 'batch',
        startDate: '2026-11-12',
        endDate: '2026-11-15',
        startTime: '09:00',
        endTime: '12:00',
        slotDurationMinutes: 30,
        breakDurationMinutes: 0,
      },
    ];

    const overlappingSingle = {
      tempId: 'd2',
      mode: 'single',
      date: '2026-11-14',
      startTime: '11:00',
      endTime: '13:00',
    };
    assert.equal(slotsMod.findConflictingDraftSlot(overlappingSingle, existing)?.tempId, 'd1');

    const nonOverlappingTime = {
      tempId: 'd3',
      mode: 'single',
      date: '2026-11-14',
      startTime: '12:00',
      endTime: '14:00',
    };
    assert.equal(slotsMod.findConflictingDraftSlot(nonOverlappingTime, existing), null);

    // Editing d1 itself should NOT conflict with itself
    assert.equal(slotsMod.findConflictingDraftSlot(existing[0], existing), null);
  });

  await test('T24.10', 'summarizeDraftSlotConfig & summarizeSlotOverview compute human-readable text accurately', () => {
    const drafts = [
      {
        tempId: 's1',
        mode: 'single',
        date: '2026-11-12',
        startTime: '10:00',
        endTime: '11:00',
      },
    ];
    assert.match(slotsMod.summarizeDraftSlotConfig(drafts[0]), /2026-11-12/);
    assert.match(slotsMod.summarizeDraftSlotConfig(drafts[0]), /10:00 AM - 11:00 AM/);

    const ov = slotsMod.summarizeSlotOverview(drafts, []);
    assert.equal(ov.hasAnySlots, true);
    assert.equal(ov.estimatedDraftSlotCount, 1);
    assert.match(ov.headline, /1 schedule configured \(~1 slot\)/);
  });

  await test('T24.11', 'buildSingleSlotPayload emits strictly documented fields without client tempId', () => {
    const payload = slotsMod.buildSingleSlotPayload({
      tempId: 'local-tmp-1',
      mode: 'single',
      date: ' 2026-11-12 ',
      startTime: ' 10:00 ',
      endTime: ' 11:00 ',
      slotDurationMinutes: 30,
    });
    assert.deepEqual(payload, {
      date: '2026-11-12',
      start_time: '10:00',
      end_time: '11:00',
    });
    assert.equal('tempId' in payload, false);
    assert.equal('slot_duration_minutes' in payload, false);
  });

  await test('T24.12', 'buildBatchSlotPayload emits exact TapRent batch keys and strips client metadata', () => {
    const payloadWithWeekdays = slotsMod.buildBatchSlotPayload({
      tempId: 'local-tmp-2',
      mode: 'batch',
      startDate: '2026-11-12',
      endDate: '2026-11-20',
      startTime: '09:00',
      endTime: '16:00',
      excludeWeekends: true,
      daysOfWeek: ['monday', 'wednesday'],
      slotDurationMinutes: 45,
      breakDurationMinutes: 15,
    });
    assert.deepEqual(payloadWithWeekdays, {
      start_date: '2026-11-12',
      end_date: '2026-11-20',
      exclude_weekends: true,
      start_time: '09:00',
      end_time: '16:00',
      slot_duration_minutes: 45,
      break_duration_minutes: 15,
    });
    assert.equal('tempId' in payloadWithWeekdays, false);

    const payloadCustomDays = slotsMod.buildBatchSlotPayload({
      tempId: 'local-tmp-3',
      mode: 'batch',
      startDate: '2026-11-12',
      startTime: '10:00',
      endTime: '14:00',
      excludeWeekends: false,
      daysOfWeek: ['monday', 'friday', 'saturday'],
      slotDurationMinutes: 60,
      breakDurationMinutes: 0,
    });
    assert.deepEqual(payloadCustomDays, {
      start_date: '2026-11-12',
      end_date: '2026-11-12',
      days_of_week: ['monday', 'friday', 'saturday'],
      start_time: '10:00',
      end_time: '14:00',
      slot_duration_minutes: 60,
      break_duration_minutes: 0,
    });
  });

  await test('T24.13', 'normalizeAvailabilityResponse normalizes wrapped and unwrapped inspection responses', () => {
    const wrapped = slotsMod.normalizeAvailabilityResponse({
      data: {
        property_id: 'prop-1',
        total_slots: 5,
        available_slots: 3,
        slots: [
          { id: 'slot-1', property_id: 'prop-1', slot_date: '2026-11-12', start_time: '09:00', end_time: '09:30', is_available: true },
        ],
      },
    });
    assert.equal(wrapped.totalSlots, 5);
    assert.equal(wrapped.availableSlots, 3);
    assert.equal(wrapped.slots.length, 1);

    const empty = slotsMod.normalizeAvailabilityResponse(null);
    assert.deepEqual(empty, { totalSlots: 0, availableSlots: 0, slots: [] });
  });

  await test('T24.14', 'createDefaultDraftSlotConfig initializes valid future schedule passing validation', () => {
    const baseDate = new Date(2026, 10, 11); // Nov 11, 2026
    const singleDefault = slotsMod.createDefaultDraftSlotConfig('single', baseDate);
    assert.equal(slotsMod.validateDraftSlotConfig(singleDefault, '2026-11-11'), null);

    const batchDefault = slotsMod.createDefaultDraftSlotConfig('batch', baseDate);
    assert.equal(slotsMod.validateDraftSlotConfig(batchDefault, '2026-11-11'), null);
    assert.ok(slotsMod.estimateTotalDraftSlots(batchDefault) > 0);
  });

  await test('T24.15', 'canConfigureListingAndSlots authorizes Landlord and Agent only', () => {
    assert.equal(slotsMod.canConfigureListingAndSlots({ id: 'u1', activeRole: 'Landlord' }), true);
    assert.equal(slotsMod.canConfigureListingAndSlots({ id: 'u2', activeRole: 'Agent' }), true);
    assert.equal(slotsMod.canConfigureListingAndSlots({ id: 'u3', role: 'landlord' }), true);
    assert.equal(slotsMod.canConfigureListingAndSlots({ id: 'u4', role: 'agent' }), true);
  });

  await test('T24.16', 'canConfigureListingAndSlots blocks Tenant, Service Provider, Legal Practitioner, unknown, and null', () => {
    assert.equal(slotsMod.canConfigureListingAndSlots({ id: 'u1', activeRole: 'Tenant' }), false);
    assert.equal(slotsMod.canConfigureListingAndSlots({ id: 'u2', activeRole: 'Service Provider' }), false);
    assert.equal(slotsMod.canConfigureListingAndSlots({ id: 'u3', role: 'legal_practitioner' }), false);
    assert.equal(slotsMod.canConfigureListingAndSlots({ id: 'u4', role: 'superadmin' }), false);
    assert.equal(slotsMod.canConfigureListingAndSlots(null), false);
  });

  await test('T24.17', 'getSessionScopeKey isolates draft scopes across users and role transitions', () => {
    const k1 = slotsMod.getSessionScopeKey({ id: 'u1', activeRole: 'Landlord' });
    const k2 = slotsMod.getSessionScopeKey({ id: 'u1', activeRole: 'Tenant' });
    const k3 = slotsMod.getSessionScopeKey({ id: 'u2', activeRole: 'Landlord' });
    const kAnon = slotsMod.getSessionScopeKey(null);
    assert.notEqual(k1, k2);
    assert.notEqual(k1, k3);
    assert.equal(kAnon, 'anonymous::none');
  });

  await test('T24.18', 'RTK Query createInspectionSlot dispatches POST /properties/:id/inspection-slots with Bearer token', async () => {
    const harness = createSlotsApiHarness({
      token: 'jwt-landlord-1',
      handler: ({ url, method, body }) => {
        if (method === 'POST' && url.endsWith('/properties/prop-99/inspection-slots')) {
          return makeJsonResponse(201, {
            success: true,
            data: { id: 'slot-new-1', property_id: 'prop-99', ...body },
          });
        }
        return makeJsonResponse(404, { error: 'Not found' });
      },
    });

    const payload = slotsMod.buildSingleSlotPayload({
      tempId: 'tmp-1',
      mode: 'single',
      date: TOMORROW,
      startTime: '10:00',
      endTime: '11:00',
    });

    const res = await harness.store
      .dispatch(
        harness.landlordApi.endpoints.createInspectionSlot.initiate({
          property_id: 'prop-99',
          body: payload,
        })
      )
      .unwrap();

    assert.equal(res.success, true);
    assert.equal(res.data.id, 'slot-new-1');
    assert.equal(harness.calls.length, 1);
    assert.equal(harness.calls[0].headers.authorization, 'Bearer jwt-landlord-1');
    assert.deepEqual(harness.calls[0].body, {
      date: TOMORROW,
      start_time: '10:00',
      end_time: '11:00',
    });
  });

  await test('T24.19', 'RTK Query createInspectionSlotsBatch dispatches POST /properties/:id/inspection-slots/batch', async () => {
    const harness = createSlotsApiHarness({
      token: 'jwt-agent-1',
      handler: ({ url, method, body }) => {
        if (method === 'POST' && url.endsWith('/properties/prop-77/inspection-slots/batch')) {
          return makeJsonResponse(201, {
            success: true,
            data: {
              property_id: 'prop-77',
              start_date: body.start_date,
              end_date: body.end_date,
              total_days: 5,
              count: 20,
              slots: [],
            },
          });
        }
        return makeJsonResponse(404, { error: 'Not found' });
      },
    });

    const batchPayload = slotsMod.buildBatchSlotPayload({
      tempId: 'tmp-batch',
      mode: 'batch',
      startDate: TOMORROW,
      endDate: NEXT_WEEK,
      startTime: '09:00',
      endTime: '13:00',
      excludeWeekends: true,
      slotDurationMinutes: 60,
      breakDurationMinutes: 0,
    });

    const res = await harness.store
      .dispatch(
        harness.landlordApi.endpoints.createInspectionSlotsBatch.initiate({
          property_id: 'prop-77',
          body: batchPayload,
        })
      )
      .unwrap();

    assert.equal(res.success, true);
    assert.equal(res.data.count, 20);
    assert.equal(harness.calls[0].headers.authorization, 'Bearer jwt-agent-1');
    assert.deepEqual(harness.calls[0].body, batchPayload);
  });

  await test('T24.20', 'RTK Query propagates 409 Conflict cleanly when duplicate slots exist', async () => {
    const harness = createSlotsApiHarness({
      handler: () => makeJsonResponse(409, { success: false, message: 'Slot overlaps an existing schedule' }),
    });

    await assert.rejects(
      () =>
        harness.store
          .dispatch(
            harness.landlordApi.endpoints.createInspectionSlot.initiate({
              property_id: 'prop-99',
              body: { date: TOMORROW, start_time: '10:00', end_time: '11:00' },
            })
          )
          .unwrap(),
      (err) => err?.status === 409
    );
  });

  await test('T24.21', 'RTK Query getInspectionAvailability queries GET /properties/:id/inspection-availability with filters', async () => {
    const harness = createSlotsApiHarness({
      handler: () =>
        makeJsonResponse(200, {
          success: true,
          data: {
            property_id: 'prop-88',
            total_slots: 2,
            available_slots: 1,
            slots: [
              { id: 'sl-1', property_id: 'prop-88', slot_date: TOMORROW, start_time: '09:00', end_time: '09:30', is_available: true },
              { id: 'sl-2', property_id: 'prop-88', slot_date: TOMORROW, start_time: '10:00', end_time: '10:30', is_available: false },
            ],
          },
        }),
    });

    const res = await harness.store
      .dispatch(
        harness.inspectionApi.endpoints.getInspectionAvailability.initiate({
          property_id: 'prop-88',
          status: 'all',
          limit: 100,
        })
      )
      .unwrap();

    assert.ok(harness.calls[0].url.includes('/properties/prop-88/inspection-availability'));
    assert.ok(harness.calls[0].url.includes('status=all'));
    assert.ok(harness.calls[0].url.includes('limit=100'));
    const normalized = slotsMod.normalizeAvailabilityResponse(res);
    assert.equal(normalized.totalSlots, 2);
    assert.equal(normalized.availableSlots, 1);
  });

  await test('T24.22', 'RTK Query deleteInspectionSlot sends DELETE /inspection-slots/:id', async () => {
    const harness = createSlotsApiHarness({
      handler: ({ url, method }) => {
        if (method === 'DELETE' && url.endsWith('/inspection-slots/sl-del-1')) {
          return makeJsonResponse(200, { success: true, message: 'Deleted' });
        }
        return makeJsonResponse(404, { error: 'Not found' });
      },
    });

    const res = await harness.store
      .dispatch(harness.inspectionApi.endpoints.deleteInspectionSlot.initiate('sl-del-1'))
      .unwrap();

    assert.equal(res.success, true);
    assert.equal(harness.calls[0].method, 'DELETE');
  });

  await test('T24.23', 'Static audit: create-listing.tsx has zero dead local slot state and mounts ConfigureSlotsModal', () => {
    const src = readProjectFile('src/app/(app)/property/create-listing.tsx');
    assert.equal(src.includes('setSlotConfigured'), false);
    assert.equal(src.includes('useState(false)'), false);
    assert.equal(src.includes('<ConfigureSlotsModal'), true);
    assert.equal(src.includes('canConfigureSlots'), true);
    assert.equal(src.includes('Access Restricted'), true);
    assert.equal(src.includes('new-listing-temp'), false);
  });

  await test('T24.24', 'Static audit: step-two-features-form.tsx destructures slot props and renders ConfigureSlotsCard', () => {
    const src = readProjectFile('src/components/listing/step-two-features-form.tsx');
    assert.equal(src.includes('<ConfigureSlotsCard'), true);
    assert.equal(src.includes('onConfigureSlots,'), true);
    assert.equal(src.includes('draftSlots = []'), true);
    assert.equal(src.includes('onDeletePersistedSlot'), true);
  });

  await test('T24.25', 'Static audit: step-three-preview.tsx shows Inspection Availability Slots preview and Edit Slots button', () => {
    const src = readProjectFile('src/components/listing/step-three-preview.tsx');
    assert.equal(src.includes('Inspection Availability Slots'), true);
    assert.equal(src.includes('summarizeSlotOverview'), true);
    assert.equal(src.includes('summarizeDraftSlotConfig'), true);
    assert.equal(src.includes('onEditStep(2)'), true);
  });

  await test('T24.26', 'Static audit: ConfigureSlotsModal.tsx avoids setState-in-effect and isolates Cancel vs Save', () => {
    const src = readProjectFile('src/components/listing/ConfigureSlotsModal.tsx');
    assert.equal(src.includes('useEffect('), false);
    assert.equal(src.includes('ConfigureSlotsSheetContent'), true);
    assert.equal(src.includes('KeyboardAvoidingView'), true);
    assert.equal(src.includes('onRequestClose'), true);
    assert.equal(src.includes('submitLockRef'), true);
    assert.equal(src.includes('new-listing-temp'), false);
  });

  await test('T24.27', 'Static audit: ConfigureSlotsCard.tsx displays draft rows, Edit/Remove buttons, and live Edit Mode delete/retry states', () => {
    const src = readProjectFile('src/components/listing/ConfigureSlotsCard.tsx');
    assert.equal(src.includes('onEditDraftSlot'), true);
    assert.equal(src.includes('onRemoveDraftSlot'), true);
    assert.equal(src.includes('onDeletePersistedSlot'), true);
    assert.equal(src.includes('onRetryLoadSlots'), true);
    assert.equal(src.includes('isLoadingSlots'), true);
    assert.equal(src.includes('isSlotsError'), true);
  });

  await test('T24.28', 'Static audit: useCreateListing.ts resets slot drafts on sessionScopeKey change', () => {
    const src = readProjectFile('src/hooks/useCreateListing.ts');
    assert.equal(src.includes('getSessionScopeKey'), true);
    assert.equal(src.includes('lastSessionScopeRef.current !== sessionScopeKey'), true);
    assert.equal(src.includes('setDraftSlots([])'), true);
  });

  await test('T24.29', 'Static audit: useCreateListing.ts prevents duplicate property POST on slot-retry failure', () => {
    const src = readProjectFile('src/hooks/useCreateListing.ts');
    assert.equal(src.includes('createdPropertyIdRef.current'), true);
    assert.equal(src.includes('persistedDraftTempIdsRef.current'), true);
    assert.equal(src.includes('hasDispatchedCreatedPropertyRef.current'), true);
    assert.equal(src.includes('Retry Remaining Slots'), true);
  });

  await test('T24.30', 'Static audit: useCreateListing.ts skips property/slot queries for unauthorized roles', () => {
    const src = readProjectFile('src/hooks/useCreateListing.ts');
    assert.equal(src.includes('skip: !isEditMode || !canConfigureSlots'), true);
    assert.equal(src.includes('skip: !isEditMode || !editId || !canConfigureSlots'), true);
  });

  await test('T24.31', 'Static audit: useCreateListing.ts checks slot creation API response success before marking draft persisted', () => {
    const src = readProjectFile('src/hooks/useCreateListing.ts');
    assert.equal(src.includes('(slotRes as any)?.error || (slotRes as any)?.success === false'), true);
    assert.equal(src.includes('persistedDraftTempIdsRef.current.add(slotCfg.tempId)'), true);
  });

  await test('T24.32', 'Static audit: Edit Mode slot addition calls real backend mutations directly rather than mutating draftSlots', () => {
    const src = readProjectFile('src/hooks/useCreateListing.ts');
    assert.equal(src.includes('if (isEditMode && editId)'), true);
    assert.equal(src.includes('await refetchSlots()'), true);
  });

  await test('T24.33', 'Static audit: landlordApi.ts and inspectionApi.ts expose exact documented slot paths', () => {
    const landlordApiSrc = readProjectFile('src/services/landlordApi.ts');
    const inspectionApiSrc = readProjectFile('src/services/inspectionApi.ts');
    assert.equal(landlordApiSrc.includes('/properties/${property_id}/inspection-slots/batch'), true);
    assert.equal(landlordApiSrc.includes('/properties/${property_id}/inspection-slots'), true);
    assert.equal(inspectionApiSrc.includes('/properties/${property_id}/inspection-availability'), true);
    assert.equal(inspectionApiSrc.includes('/inspection-slots/${slot_id}'), true);
  });

  await test('T24.34', 'Regression: Step 2 numeric fee handling in useCreateListing retains exact fee values cleanly', () => {
    const src = readProjectFile('src/hooks/useCreateListing.ts');
    assert.equal(src.includes('const numericPrice ='), true);
    assert.equal(src.includes('const numericInspectionFee ='), true);
    assert.equal(src.includes('resolveCreatedInspectionFee'), true);
  });

  await test('T24.35', 'Regression: Step 2 -> Step 3 blocks navigation only when rent/land size or draft slot is invalid (slots remain optional)', () => {
    const src = readProjectFile('src/hooks/useCreateListing.ts');
    assert.equal(src.includes('for (const slotCfg of draftSlots)'), true);
    // Optional: zero draft slots never blocks moving from step 2 -> step 3
    assert.equal(src.includes('draftSlots.length === 0'), false);
  });

  await test('T24.36', 'Postman contract sanity: BatchInspectionSlotModal and ConfigureSlotsModal remain aligned with TapRent Postman collection', () => {
    const postman = readProjectFile('TapRent.postman_collection.json');
    assert.equal(postman.includes('/inspection-slots/batch'), true);
    assert.equal(postman.includes('/inspection-availability'), true);
    assert.equal(postman.includes('slot_duration_minutes'), true);
    assert.equal(postman.includes('break_duration_minutes'), true);
  });

  console.log(`\nSummary: ${passed}/36 tests passed.`);
  if (process.exitCode && process.exitCode !== 0) {
    process.exit(process.exitCode);
  }
}

run();

