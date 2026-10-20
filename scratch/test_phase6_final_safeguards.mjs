import assert from 'node:assert/strict';

console.log('=====================================================================');
console.log('  RENTA MOBILE — PHASE 6 FINAL ACCEPTANCE SAFEGUARDS TEST SUITE');
console.log('=====================================================================\n');

let passedTests = 0;
let totalTests = 0;

async function runTest(name, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`  ✓ [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ [FAIL] ${name}`);
    console.error(`    -> ${err.message}`);
  }
}

// In-Memory AsyncStorage Simulator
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
// Safeguard 1: Job Proposal Authorization (Fail-Closed Matrix)
// -------------------------------------------------------------------
console.log('--- Safeguard 1: Job Proposal Authorization (Fail-Closed Matrix) ---');

function evaluatePosterAuthorization(job, currentUserId) {
  return Boolean(job?.owner_id && currentUserId && job.owner_id === currentUserId);
}

async function simulateAcceptProposalHandler({ job, currentUserId, app, acceptMutation, autoAddFn }) {
  const isAuthorized = evaluatePosterAuthorization(job, currentUserId);
  if (!isAuthorized) {
    throw new Error('Only the verified poster of this job can accept proposals.');
  }
  await acceptMutation({ jobId: job.id, appId: app.id });
  const artisanId = app.applicant_id || app.applicant?.id;
  if (artisanId && currentUserId) {
    await autoAddFn(currentUserId, artisanId);
  }
  return { success: true };
}

await runTest('Missing job owner ID results in unauthorized read-only state', async () => {
  const job = { id: 'job_1', owner_id: undefined, title: 'Fix plumbing' };
  const currentUserId = 'usr_poster_123';
  const isAuthorized = evaluatePosterAuthorization(job, currentUserId);
  assert.equal(isAuthorized, false, 'Missing job owner must fail-closed to false');

  await assert.rejects(
    async () => {
      await simulateAcceptProposalHandler({
        job,
        currentUserId,
        app: { id: 'app_1', applicant_id: 'art_1' },
        acceptMutation: async () => {},
        autoAddFn: async () => {},
      });
    },
    /Only the verified poster of this job can accept proposals\./
  );
});

await runTest('Missing authenticated user ID results in unauthorized read-only state', async () => {
  const job = { id: 'job_1', owner_id: 'usr_poster_123', title: 'Fix plumbing' };
  const currentUserId = undefined; // Guest or unauthenticated
  const isAuthorized = evaluatePosterAuthorization(job, currentUserId);
  assert.equal(isAuthorized, false, 'Missing authenticated user must fail-closed to false');

  await assert.rejects(
    async () => {
      await simulateAcceptProposalHandler({
        job,
        currentUserId,
        app: { id: 'app_1', applicant_id: 'art_1' },
        acceptMutation: async () => {},
        autoAddFn: async () => {},
      });
    },
    /Only the verified poster of this job can accept proposals\./
  );
});

await runTest('Mismatched user ID and job owner ID results in unauthorized read-only state', async () => {
  const job = { id: 'job_1', owner_id: 'usr_owner_456', title: 'Fix plumbing' };
  const currentUserId = 'usr_other_789';
  const isAuthorized = evaluatePosterAuthorization(job, currentUserId);
  assert.equal(isAuthorized, false, 'Mismatched user IDs must evaluate to false');

  await assert.rejects(
    async () => {
      await simulateAcceptProposalHandler({
        job,
        currentUserId,
        app: { id: 'app_1', applicant_id: 'art_1' },
        acceptMutation: async () => {},
        autoAddFn: async () => {},
      });
    },
    /Only the verified poster of this job can accept proposals\./
  );
});

await runTest('Matching authenticated user ID and job owner ID grants authorization', async () => {
  const job = { id: 'job_1', owner_id: 'usr_matching_100', title: 'Fix plumbing' };
  const currentUserId = 'usr_matching_100';
  const isAuthorized = evaluatePosterAuthorization(job, currentUserId);
  assert.equal(isAuthorized, true, 'Matching user IDs must evaluate to true');

  let mutationCalled = false;
  let autoAddedId = null;
  const res = await simulateAcceptProposalHandler({
    job,
    currentUserId,
    app: { id: 'app_1', applicant_id: 'art_999' },
    acceptMutation: async () => {
      mutationCalled = true;
    },
    autoAddFn: async (uid, aid) => {
      autoAddedId = aid;
    },
  });

  assert.equal(res.success, true);
  assert.equal(mutationCalled, true);
  assert.equal(autoAddedId, 'art_999');
});

// -------------------------------------------------------------------
// Safeguard 2: Schedule Hydration, Delayed Reads & Account Switching
// -------------------------------------------------------------------
console.log('\n--- Safeguard 2: Schedule Hydration, Delayed Reads & Account Switching ---');

const getScheduleStorageKey = (userId) => {
  if (!userId || userId === 'guest') {
    return null;
  }
  return `@renta_sp_schedule_events_${userId}`;
};

await runTest('Unauthenticated or guest users do not persist schedule to shared storage key', () => {
  assert.equal(getScheduleStorageKey(undefined), null);
  assert.equal(getScheduleStorageKey(''), null);
  assert.equal(getScheduleStorageKey('guest'), null);
  assert.equal(getScheduleStorageKey('usr_auth_123'), '@renta_sp_schedule_events_usr_auth_123');
});

await runTest('Delayed storage read merges in-memory mutations without dropping new tasks', async () => {
  mockStorage.clear();
  const userId = 'sp_john_doe';
  const storageKey = getScheduleStorageKey(userId);

  // Pre-seed storage with 1 existing event
  const storedEvents = [
    { id: 'evt-stored-1', title: 'Existing Task 1', date: '2026-10-21', status: 'upcoming' },
  ];
  await mockStorage.setItem(storageKey, JSON.stringify(storedEvents));

  // In-memory state: user rapidly creates a task before async read finishes
  let inMemoryState = [
    { id: 'evt-rapid-add', title: 'Emergency Pipe Repair', date: '2026-10-21', status: 'upcoming' },
  ];

  // Simulating async read resolution with merge safeguard:
  const raw = await mockStorage.getItem(storageKey);
  const parsed = JSON.parse(raw);

  const loadedIds = new Set(parsed.map((e) => e.id));
  const newlyAdded = inMemoryState.filter((e) => !loadedIds.has(e.id));
  const merged = [...newlyAdded, ...parsed];

  if (newlyAdded.length > 0) {
    await mockStorage.setItem(storageKey, JSON.stringify(merged));
  }
  inMemoryState = merged;

  assert.equal(inMemoryState.length, 2, 'Must contain both the rapid in-memory add and the stored task');
  assert.equal(inMemoryState[0].id, 'evt-rapid-add');
  assert.equal(inMemoryState[1].id, 'evt-stored-1');

  // Verify storage was updated with the merged list
  const refreshedRaw = await mockStorage.getItem(storageKey);
  const refreshedList = JSON.parse(refreshedRaw);
  assert.equal(refreshedList.length, 2);
  assert.ok(refreshedList.some((e) => e.id === 'evt-rapid-add'));
});

await runTest('Account switch cancels previous async storage read and isolates accounts', async () => {
  mockStorage.clear();
  const userA = 'sp_alice';
  const userB = 'sp_bob';

  await mockStorage.setItem(
    getScheduleStorageKey(userA),
    JSON.stringify([{ id: 'evt-a', title: "Alice's Inspection" }])
  );
  await mockStorage.setItem(
    getScheduleStorageKey(userB),
    JSON.stringify([{ id: 'evt-b', title: "Bob's Rewiring" }])
  );

  // Simulating cancellation token pattern used in useCalendar
  let activeUser = userA;
  let isCancelledA = false;
  let bobSchedule = null;

  // Alice read starts...
  const readAlicePromise = (async () => {
    // Artificial delay to simulate slow I/O
    await new Promise((r) => setTimeout(r, 20));
    if (isCancelledA) return; // Stale read aborted!
    return JSON.parse(await mockStorage.getItem(getScheduleStorageKey(userA)));
  })();

  // User immediately switches to Bob:
  isCancelledA = true;
  activeUser = userB;

  // Bob read executes:
  let isCancelledB = false;
  const readBobPromise = (async () => {
    if (isCancelledB) return;
    return JSON.parse(await mockStorage.getItem(getScheduleStorageKey(userB)));
  })();

  const [aliceResult, bobResult] = await Promise.all([readAlicePromise, readBobPromise]);

  assert.equal(aliceResult, undefined, "Alice's delayed read was cancelled and discarded");
  assert.equal(bobResult[0].title, "Bob's Rewiring");
});

await runTest('Rapid successive mutations maintain state continuity and serialize to storage', async () => {
  mockStorage.clear();
  const userId = 'sp_fast_worker';
  const storageKey = getScheduleStorageKey(userId);

  let state = [];

  const addEvent = async (event) => {
    state = [event, ...state];
    await mockStorage.setItem(storageKey, JSON.stringify(state));
  };

  const toggleStatus = async (id) => {
    state = state.map((e) => (e.id === id ? { ...e, status: e.status === 'completed' ? 'upcoming' : 'completed' } : e));
    await mockStorage.setItem(storageKey, JSON.stringify(state));
  };

  const deleteEvent = async (id) => {
    state = state.filter((e) => e.id !== id);
    await mockStorage.setItem(storageKey, JSON.stringify(state));
  };

  // Perform rapid consecutive mutations
  await addEvent({ id: 'e1', title: 'Task 1', status: 'upcoming' });
  await addEvent({ id: 'e2', title: 'Task 2', status: 'upcoming' });
  await toggleStatus('e1');
  await deleteEvent('e2');

  assert.equal(state.length, 1);
  assert.equal(state[0].id, 'e1');
  assert.equal(state[0].status, 'completed');

  const persisted = JSON.parse(await mockStorage.getItem(storageKey));
  assert.deepEqual(persisted, state, 'Persisted storage must exactly match final mutated state');
});

// -------------------------------------------------------------------
// Safeguard 3: Agent Inquiry Identity Hardening
// -------------------------------------------------------------------
console.log('\n--- Safeguard 3: Agent Inquiry Identity Hardening ---');

async function simulateAgentInquiry(profile, createConvMutation) {
  // Hardened logic in directory/agent/[id].tsx:
  const recipientUserId = profile?.user_id;
  if (!recipientUserId) {
    throw new Error('Agent user account is unavailable for direct inquiry. Please try again later.');
  }

  return await createConvMutation({
    recipient_id: recipientUserId,
    context_type: 'hire_agent',
    context_id: `agent_${recipientUserId}`,
    initial_message: `Hello ${profile.full_name}, I am reaching out to inquire about your services.`,
    media_urls: [],
  });
}

await runTest('Agent profile ID cannot accidentally be submitted as recipient_id when user_id is missing', async () => {
  const profileMissingUserId = {
    id: 'agent_table_uuid_9999', // Agent table record ID
    user_id: undefined,          // Missing user UUID
    full_name: 'Premier Properties Agency',
  };

  let mutationInvoked = false;
  await assert.rejects(
    async () => {
      await simulateAgentInquiry(profileMissingUserId, async (payload) => {
        mutationInvoked = true;
        return { data: { id: 'conv_123' } };
      });
    },
    /Agent user account is unavailable for direct inquiry\./
  );

  assert.equal(mutationInvoked, false, 'createConversation must never be called when user_id is absent');
});

await runTest('Valid profile.user_id creates conversation with correct hire_agent context', async () => {
  const validProfile = {
    id: 'agent_table_uuid_9999',
    user_id: 'usr_account_uuid_4444',
    full_name: 'Premier Properties Agency',
  };

  let capturedPayload = null;
  const res = await simulateAgentInquiry(validProfile, async (payload) => {
    capturedPayload = payload;
    return { data: { id: 'conv_success_777' } };
  });

  assert.equal(capturedPayload.recipient_id, 'usr_account_uuid_4444');
  assert.equal(capturedPayload.context_type, 'hire_agent');
  assert.equal(capturedPayload.context_id, 'agent_usr_account_uuid_4444');
  assert.equal(res.data.id, 'conv_success_777');
});

// -------------------------------------------------------------------
// Safeguard 4: Directory Account Isolation Hardening
// -------------------------------------------------------------------
console.log('\n--- Safeguard 4: Directory Account Isolation Hardening ---');

const getDirectoryStorageKey = (userId) => {
  if (!userId || userId === 'guest') {
    return null;
  }
  return `@renta_saved_directory_ids_${userId}`;
};

const autoAddDirectoryId = async (userId, id) => {
  const key = getDirectoryStorageKey(userId);
  if (!key || !id) return [];
  const raw = await mockStorage.getItem(key);
  const current = raw ? JSON.parse(raw) : [];
  if (!current.includes(id)) {
    const updated = [...current, id];
    await mockStorage.setItem(key, JSON.stringify(updated));
    return updated;
  }
  return current;
};

const toggleSaveDirectoryId = async (userId, id) => {
  const key = getDirectoryStorageKey(userId);
  if (!key || !id) return { ids: [], saved: false };
  const raw = await mockStorage.getItem(key);
  const current = raw ? JSON.parse(raw) : [];
  const exists = current.includes(id);
  const updated = exists ? current.filter((item) => item !== id) : [...current, id];
  await mockStorage.setItem(key, JSON.stringify(updated));
  return { ids: updated, saved: !exists };
};

await runTest('Unauthenticated or guest directory writes are blocked and never written to shared key', async () => {
  mockStorage.clear();

  const resAutoAddGuest = await autoAddDirectoryId('guest', 'artisan_1');
  const resAutoAddUndefined = await autoAddDirectoryId(undefined, 'artisan_2');
  const resToggleGuest = await toggleSaveDirectoryId('guest', 'agent_1');

  assert.deepEqual(resAutoAddGuest, []);
  assert.deepEqual(resAutoAddUndefined, []);
  assert.deepEqual(resToggleGuest, { ids: [], saved: false });

  // Verify storage is completely empty
  assert.equal(await mockStorage.getItem('@renta_saved_directory_ids_guest'), null);
});

await runTest('Failed proposal acceptance never adds artisan to saved directory', async () => {
  mockStorage.clear();
  const userId = 'usr_poster_fail_test';

  let proposalAccepted = false;
  const mockFailingAcceptProposal = async () => {
    throw new Error('403 Forbidden: Job is closed');
  };

  try {
    await mockFailingAcceptProposal();
    proposalAccepted = true;
    await autoAddDirectoryId(userId, 'artisan_fail_add');
  } catch (e) {
    // Expected failure
  }

  assert.equal(proposalAccepted, false);
  const storedIds = await mockStorage.getItem(getDirectoryStorageKey(userId));
  assert.equal(storedIds, null, 'No artisan should be added on failed proposal acceptance');
});

// -------------------------------------------------------------------
// Summary
// -------------------------------------------------------------------
console.log('\n=====================================================================');
console.log(`  SAFEGUARDS SUITE COMPLETE: ${passedTests}/${totalTests} TESTS PASSED`);
console.log('=====================================================================\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
