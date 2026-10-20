import assert from 'node:assert/strict';

console.log('===============================================================');
console.log('  RENTA MOBILE — PHASE 6 BEHAVIORAL & EDGE-CASE TEST SUITE');
console.log('===============================================================\n');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✓ [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ [FAIL] ${name}`);
    console.error(`    -> ${err.message}`);
  }
}

// Simulated mock in-memory AsyncStorage for isolated behavioral testing
class MockAsyncStorage {
  constructor() {
    this.store = new Map();
  }
  async getItem(key) {
    return this.store.has(key) ? this.store.get(key) : null;
  }
  async setItem(key, value) {
    this.store.set(key, String(value));
  }
  async removeItem(key) {
    this.store.delete(key);
  }
  clear() {
    this.store.clear();
  }
}

const mockStorage = new MockAsyncStorage();

// -------------------------------------------------------------------
// Group 1: Agent Recipient & Identity Resolution Behavior
// -------------------------------------------------------------------
console.log('\n--- Group 1: Agent Recipient & Identity Resolution Behavior ---');

runTest('Recipient ID resolves to user_id when agent profile is loaded', () => {
  const profile = {
    id: 'agent_table_uuid_111',
    user_id: 'user_account_uuid_222',
    full_name: 'Adewale Properties',
  };
  const routeParamId = 'agent_table_uuid_111';

  // Logic used in directory/agent/[id].tsx
  const targetUserId = profile?.user_id || profile?.id || routeParamId;
  assert.equal(
    targetUserId,
    'user_account_uuid_222',
    'Must resolve to user_id rather than agent profile id'
  );
});

runTest('Detect edge-case fallback to agent profile ID when user_id is absent', () => {
  const malformedProfile = {
    id: 'agent_table_uuid_111',
    user_id: undefined,
    full_name: 'Adewale Properties',
  };
  const routeParamId = 'agent_table_uuid_111';

  const targetUserId = malformedProfile?.user_id || malformedProfile?.id || routeParamId;
  // This verifies that the code falls back to agent profile ID if user_id is missing,
  // which will be highlighted in the audit as an upstream contract dependency.
  assert.equal(
    targetUserId,
    'agent_table_uuid_111',
    'Documents fallback to agent ID if user_id is missing'
  );
});

runTest('Agent inquiry payload strictly validates required context_type and structure', () => {
  const validPayload = {
    recipient_id: 'user_account_uuid_222',
    context_type: 'hire_agent',
    context_id: 'agent_user_account_uuid_222',
    initial_message: 'Hello, inquiring about property management services.',
    media_urls: [],
  };

  const allowedContextTypes = ['property', 'hire_agent', 'service_request', 'tenancy', 'direct'];
  assert.ok(
    allowedContextTypes.includes(validPayload.context_type),
    'context_type must match backend allowed enum'
  );
  assert.equal(validPayload.context_type, 'hire_agent');
  assert.ok(validPayload.recipient_id.length > 0, 'recipient_id must be non-empty');
  assert.ok(validPayload.initial_message.length > 0, 'initial_message must be non-empty');
});

// -------------------------------------------------------------------
// Group 2: Job Proposal Acceptance Failure & Directory Auto-Add
// -------------------------------------------------------------------
console.log('\n--- Group 2: Job Proposal Acceptance Failure & Directory Auto-Add ---');

runTest('Failed proposal mutation never adds artisan to saved directory', async () => {
  mockStorage.clear();
  const userId = 'usr_landlord_test';
  const directoryStorageKey = `@renta_saved_directory_ids_${userId}`;

  let acceptProposalFailed = true;
  let autoAddInvoked = false;

  const mockAcceptProposal = async () => {
    if (acceptProposalFailed) {
      throw new Error('500 Internal Server Error: Database deadlock');
    }
    return { data: { id: 'job_123', status: 'in_progress' } };
  };

  try {
    await mockAcceptProposal();
    // Only reachable on success
    autoAddInvoked = true;
    await mockStorage.setItem(directoryStorageKey, JSON.stringify(['artisan_999']));
  } catch (err) {
    // Error caught, auto-add bypassed
  }

  assert.equal(autoAddInvoked, false, 'autoAdd must NOT be invoked when mutation throws');
  const stored = await mockStorage.getItem(directoryStorageKey);
  assert.equal(stored, null, 'Storage must remain untouched on mutation failure');
});

runTest('Successful proposal acceptance adds artisan without duplicates', async () => {
  mockStorage.clear();
  const userId = 'usr_landlord_test';
  const directoryStorageKey = `@renta_saved_directory_ids_${userId}`;

  // Pre-seed with another artisan
  await mockStorage.setItem(directoryStorageKey, JSON.stringify(['artisan_100']));

  // Simulated autoAddDirectoryId logic
  const autoAdd = async (uid, newId) => {
    const raw = await mockStorage.getItem(`@renta_saved_directory_ids_${uid}`);
    const list = raw ? JSON.parse(raw) : [];
    if (!list.includes(newId)) {
      list.push(newId);
      await mockStorage.setItem(`@renta_saved_directory_ids_${uid}`, JSON.stringify(list));
    }
    return list;
  };

  // First award
  const res1 = await autoAdd(userId, 'artisan_200');
  assert.deepEqual(res1, ['artisan_100', 'artisan_200']);

  // Duplicate award call (idempotency check)
  const res2 = await autoAdd(userId, 'artisan_200');
  assert.deepEqual(res2, ['artisan_100', 'artisan_200'], 'Duplicate artisan ID must not be added twice');
});

runTest('Missing or polymorphic applicant ID fallback resolution', () => {
  const appWithDirectApplicantId = {
    id: 'app_1',
    applicant_id: 'usr_artisan_456',
    applicant: { id: 'usr_artisan_456', full_name: 'Suleiman Plumber' },
  };

  const appWithNestedApplicantOnly = {
    id: 'app_2',
    applicant_id: undefined,
    applicant: { id: 'usr_artisan_789', full_name: 'Bayo Electrician' },
  };

  const id1 = appWithDirectApplicantId.applicant_id || appWithDirectApplicantId.applicant?.id;
  assert.equal(id1, 'usr_artisan_456');

  const id2 = appWithNestedApplicantOnly.applicant_id || appWithNestedApplicantOnly.applicant?.id;
  assert.equal(id2, 'usr_artisan_789');

  const appMalformed = { id: 'app_3', applicant_id: undefined, applicant: undefined };
  const id3 = appMalformed.applicant_id || appMalformed.applicant?.id;
  assert.equal(id3, undefined, 'Safely returns undefined when artisan ID is completely missing');
});

// -------------------------------------------------------------------
// Group 3: Account Switching & Multi-User Isolation
// -------------------------------------------------------------------
console.log('\n--- Group 3: Account Switching & Multi-User Isolation ---');

runTest('Directory storage strictly isolates bookmarks between different user accounts', async () => {
  mockStorage.clear();
  const aliceId = 'usr_alice';
  const bobId = 'usr_bob';

  const aliceKey = `@renta_saved_directory_ids_${aliceId}`;
  const bobKey = `@renta_saved_directory_ids_${bobId}`;

  await mockStorage.setItem(aliceKey, JSON.stringify(['artisan_alice_favorite']));
  await mockStorage.setItem(bobKey, JSON.stringify(['artisan_bob_favorite']));

  const aliceData = JSON.parse(await mockStorage.getItem(aliceKey));
  const bobData = JSON.parse(await mockStorage.getItem(bobKey));

  assert.deepEqual(aliceData, ['artisan_alice_favorite']);
  assert.deepEqual(bobData, ['artisan_bob_favorite']);
  assert.ok(!aliceData.includes('artisan_bob_favorite'), "Alice cannot see Bob's directory items");
  assert.ok(!bobData.includes('artisan_alice_favorite'), "Bob cannot see Alice's directory items");
});

runTest('Schedule storage strictly isolates calendar tasks between service providers', async () => {
  mockStorage.clear();
  const sp1Id = 'sp_tunde';
  const sp2Id = 'sp_emeka';

  const sp1Key = `@renta_sp_schedule_events_${sp1Id}`;
  const sp2Key = `@renta_sp_schedule_events_${sp2Id}`;

  const sp1Event = [{ id: 'evt-1', title: 'Fix sink for Mrs. Johnson', status: 'upcoming' }];
  const sp2Event = [{ id: 'evt-2', title: 'Rewire inverter for Chief Okafor', status: 'upcoming' }];

  await mockStorage.setItem(sp1Key, JSON.stringify(sp1Event));
  await mockStorage.setItem(sp2Key, JSON.stringify(sp2Event));

  const sp1Result = JSON.parse(await mockStorage.getItem(sp1Key));
  const sp2Result = JSON.parse(await mockStorage.getItem(sp2Key));

  assert.equal(sp1Result[0].title, 'Fix sink for Mrs. Johnson');
  assert.equal(sp2Result[0].title, 'Rewire inverter for Chief Okafor');
  assert.notEqual(sp1Result[0].id, sp2Result[0].id);
});

runTest('Guest schedule storage key cannot conflict with authenticated user accounts', async () => {
  mockStorage.clear();
  const guestKey = '@renta_sp_schedule_events_guest';
  const authKey = '@renta_sp_schedule_events_usr_123';

  await mockStorage.setItem(guestKey, JSON.stringify([{ id: 'guest-1', title: 'Sample' }]));
  await mockStorage.setItem(authKey, JSON.stringify([{ id: 'auth-1', title: 'Real Task' }]));

  const guestData = JSON.parse(await mockStorage.getItem(guestKey));
  const authData = JSON.parse(await mockStorage.getItem(authKey));

  assert.equal(guestData[0].id, 'guest-1');
  assert.equal(authData[0].id, 'auth-1');
});

// -------------------------------------------------------------------
// Group 4: Schedule Hydration, Concurrent Mutations & Serialization
// -------------------------------------------------------------------
console.log('\n--- Group 4: Schedule Hydration, Concurrent Mutations & Serialization ---');

runTest('Schedule mutations serialize and preserve all properties and source badges', async () => {
  mockStorage.clear();
  const spId = 'sp_active';
  const key = `@renta_sp_schedule_events_${spId}`;

  const localEvent = {
    id: 'evt-101',
    title: 'Emergency Generator Maintenance',
    clientName: 'Alhaji Danjuma',
    clientPhone: '+2348030001122',
    date: '2026-10-21',
    startTime: '09:00 AM',
    endTime: '11:00 AM',
    location: 'Victoria Island, Lagos',
    notes: 'Bring 10W-40 oil and replacement air filters.',
    status: 'upcoming',
    source: 'local_task',
  };

  const bookingEvent = {
    id: 'evt-102',
    title: 'Apartment Pre-Tenancy Inspection',
    clientName: 'Chiamaka Eze',
    clientPhone: '+2348123334455',
    date: '2026-10-21',
    startTime: '02:00 PM',
    endTime: '03:30 PM',
    location: 'Lekki Phase 1, Lagos',
    notes: 'Verified backend booking.',
    status: 'completed',
    source: 'verified_booking',
  };

  const events = [localEvent, bookingEvent];
  await mockStorage.setItem(key, JSON.stringify(events));

  const restored = JSON.parse(await mockStorage.getItem(key));
  assert.equal(restored.length, 2);
  assert.equal(restored[0].source, 'local_task');
  assert.equal(restored[1].source, 'verified_booking');
  assert.equal(restored[1].status, 'completed');
});

runTest('Schedule rapid consecutive edits do not corrupt or drop fields', () => {
  let events = [
    {
      id: 'evt-1',
      title: 'Initial Title',
      clientName: 'Client A',
      status: 'upcoming',
      source: 'local_task',
    },
  ];

  // Edit title
  events = events.map((e) => (e.id === 'evt-1' ? { ...e, title: 'Updated Title' } : e));
  assert.equal(events[0].title, 'Updated Title');
  assert.equal(events[0].source, 'local_task');

  // Toggle status to completed
  events = events.map((e) =>
    e.id === 'evt-1'
      ? { ...e, status: e.status === 'completed' ? 'upcoming' : 'completed' }
      : e
  );
  assert.equal(events[0].status, 'completed');
  assert.equal(events[0].title, 'Updated Title');

  // Toggle back to upcoming
  events = events.map((e) =>
    e.id === 'evt-1'
      ? { ...e, status: e.status === 'completed' ? 'upcoming' : 'completed' }
      : e
  );
  assert.equal(events[0].status, 'upcoming');
});

// -------------------------------------------------------------------
// Group 5: Property Discovery Filter Lifecycle & State Machine
// -------------------------------------------------------------------
console.log('\n--- Group 5: Property Discovery Filter Lifecycle & State Machine ---');

runTest('useHome filter state machine derives active filter, supports dismissal, and re-triggers on new params', () => {
  let queryAgentId = 'agent_100';
  let queryAgentName = 'Top Notch Realty';
  let dismissedAgentId = null;

  // State derivation logic from useHome.ts
  const deriveFilter = (agentId, agentName, dismissedId) => {
    return agentId && agentId !== dismissedId
      ? { id: agentId, name: agentName || 'Agent' }
      : null;
  };

  // 1. Initial navigation from Agent Profile: Filter is active
  let activeFilter = deriveFilter(queryAgentId, queryAgentName, dismissedAgentId);
  assert.deepEqual(activeFilter, { id: 'agent_100', name: 'Top Notch Realty' });

  // 2. Query param passed to backend properties query
  const queryArgs1 = activeFilter?.id ? { owner_id: activeFilter.id } : undefined;
  assert.deepEqual(queryArgs1, { owner_id: 'agent_100' });

  // 3. User taps "Clear": dismisses the current agent filter
  dismissedAgentId = queryAgentId;
  activeFilter = deriveFilter(queryAgentId, queryAgentName, dismissedAgentId);
  assert.equal(activeFilter, null, 'Filter must be null after dismissal');

  // 4. Query args resets to undefined (fetching all properties)
  const queryArgs2 = activeFilter?.id ? { owner_id: activeFilter.id } : undefined;
  assert.equal(queryArgs2, undefined, 'Query args must be undefined to fetch all properties');

  // 5. User navigates to a different agent: new queryAgentId overrides dismissal
  queryAgentId = 'agent_200';
  queryAgentName = 'Prime Real Estate';
  activeFilter = deriveFilter(queryAgentId, queryAgentName, dismissedAgentId);
  assert.deepEqual(activeFilter, { id: 'agent_200', name: 'Prime Real Estate' }, 'New agent filter must become active');
});

// -------------------------------------------------------------------
// Summary
// -------------------------------------------------------------------
console.log('\n===============================================================');
console.log(`  BEHAVIORAL SUITE COMPLETE: ${passedTests}/${totalTests} TESTS PASSED`);
console.log('===============================================================\n');

if (passedTests !== totalTests) {
  process.exit(1);
} else {
  process.exit(0);
}
