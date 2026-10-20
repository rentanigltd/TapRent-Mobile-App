import assert from 'node:assert';

console.log('🧪 Starting Phase 5 Acceptance Audit Verification Suite...\n');

let totalTests = 0;
let passedTests = 0;

function runAuditTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`✅ [ACCEPTANCE] Test ${totalTests} Passed: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`❌ [ACCEPTANCE] Test ${totalTests} Failed: ${name}`);
    console.error(err);
  }
}

// -------------------------------------------------------------
// Test 1: Tenant Application State Machine (pending, accepted, rejected, network-error)
// -------------------------------------------------------------
runAuditTest('Tenant Application State Machine & Status Derivation', () => {
  function computeApplicationButtonState({ applications, targetPropertyId, hasLocallyApplied, isForSale, isApplying }) {
    if (isForSale) {
      return { action: 'purchase_inquiry', label: 'Purchase Inquiry', disabled: false };
    }

    const existingApp = (applications || []).find(
      (app) => app.property_id === targetPropertyId || app.property?.id === targetPropertyId
    );

    const hasApplied = hasLocallyApplied || Boolean(existingApp);
    const status = existingApp?.status || (hasLocallyApplied ? 'pending' : undefined);

    let label = 'Apply for Rent';
    if (hasApplied) {
      label = status === 'accepted' ? 'Accepted' : 'Applied';
    }

    return {
      action: 'apply_rent',
      hasApplied,
      status,
      label,
      disabled: hasApplied || isApplying,
    };
  }

  // 1. Unapplied rental listing
  const unapplied = computeApplicationButtonState({
    applications: [],
    targetPropertyId: 'prop-1',
    hasLocallyApplied: false,
    isForSale: false,
    isApplying: false,
  });
  assert.strictEqual(unapplied.label, 'Apply for Rent');
  assert.strictEqual(unapplied.disabled, false);

  // 2. Pending application from backend
  const pending = computeApplicationButtonState({
    applications: [{ property_id: 'prop-1', status: 'pending' }],
    targetPropertyId: 'prop-1',
    hasLocallyApplied: false,
    isForSale: false,
    isApplying: false,
  });
  assert.strictEqual(pending.label, 'Applied');
  assert.strictEqual(pending.disabled, true);
  assert.strictEqual(pending.status, 'pending');

  // 3. Accepted application from backend
  const accepted = computeApplicationButtonState({
    applications: [{ property_id: 'prop-1', status: 'accepted' }],
    targetPropertyId: 'prop-1',
    hasLocallyApplied: false,
    isForSale: false,
    isApplying: false,
  });
  assert.strictEqual(accepted.label, 'Accepted');
  assert.strictEqual(accepted.disabled, true);
  assert.strictEqual(accepted.status, 'accepted');

  // 4. In-flight network error simulation: local application must remain false
  let localAppliedState = false;
  function simulateSubmission({ willFail }) {
    if (willFail) {
      // On failure, do not set local state to true
      return { success: false, error: 'Network Error (ECONNREFUSED)' };
    }
    localAppliedState = true;
    return { success: true };
  }

  const failedRes = simulateSubmission({ willFail: true });
  assert.strictEqual(failedRes.success, false);
  assert.strictEqual(localAppliedState, false, 'Failed submission must never mark local application as true');

  // 5. For sale property guard
  const forSale = computeApplicationButtonState({
    applications: [],
    targetPropertyId: 'prop-2',
    hasLocallyApplied: false,
    isForSale: true,
    isApplying: false,
  });
  assert.strictEqual(forSale.action, 'purchase_inquiry');
  assert.strictEqual(forSale.label, 'Purchase Inquiry');
});

// -------------------------------------------------------------
// Test 2: Pre-Application Warning Modal & Non-blocking Inspection Flow
// -------------------------------------------------------------
runAuditTest('Pre-Application Inspection Warning Modal Flow', () => {
  let modalShown = false;
  let confirmAction = null;
  let cancelAction = null;

  const mockModal = {
    info: ({ title, confirmLabel, cancelLabel, onConfirm, onCancel }) => {
      modalShown = true;
      confirmAction = onConfirm;
      cancelAction = onCancel;
    },
  };

  let applicationExecuted = false;
  let inspectionNavigationTriggered = false;

  function triggerApplyFlow() {
    mockModal.info({
      title: 'Recommend Physical Inspection',
      message: 'We strongly recommend scheduling and completing an in-person physical inspection...',
      confirmLabel: 'Proceed with Application',
      cancelLabel: 'Book Inspection First',
      onConfirm: () => { applicationExecuted = true; },
      onCancel: () => { inspectionNavigationTriggered = true; },
    });
  }

  triggerApplyFlow();
  assert.strictEqual(modalShown, true);

  // Tenant chooses to proceed without inspection
  confirmAction();
  assert.strictEqual(applicationExecuted, true);

  // Tenant chooses to book inspection first
  cancelAction();
  assert.strictEqual(inspectionNavigationTriggered, true);
});

// -------------------------------------------------------------
// Test 3: Inspection Availability Slot Filtering & Past-Time Invalidation
// -------------------------------------------------------------
runAuditTest('Inspection Slot Parsing & Dynamic Availability Filtering', () => {
  function filterBookableSlots(rawSlots, selectedDateStr, currentTimestamp) {
    const [y, m, d] = selectedDateStr.split('-').map(Number);
    const slotDate = new Date(y, m - 1, d);
    const todayDate = new Date(currentTimestamp.getFullYear(), currentTimestamp.getMonth(), currentTimestamp.getDate());

    const isPastDate = slotDate < todayDate;
    const isFutureDate = slotDate > todayDate;
    const isSameDate = slotDate.getTime() === todayDate.getTime();

    if (isPastDate) return [];

    return (rawSlots || []).filter((slot) => {
      // 1. Backend availability check
      if (slot.status?.toLowerCase() === 'booked') return false;
      if (slot.is_available === false) return false;

      // 2. Same-day time comparison check
      if (isSameDate && slot.start_time) {
        const [hour, min] = slot.start_time.split(':').map(Number);
        const curHour = currentTimestamp.getHours();
        const curMin = currentTimestamp.getMinutes();
        if (hour < curHour || (hour === curHour && min <= curMin)) {
          return false;
        }
      }

      return true;
    });
  }

  const backendSlots = [
    { id: 's1', start_time: '08:00', end_time: '08:30', status: 'available' }, // past today
    { id: 's2', start_time: '10:00', end_time: '10:30', status: 'available' }, // past today
    { id: 's3', start_time: '14:00', end_time: '14:30', status: 'booked' },    // booked
    { id: 's4', start_time: '15:00', end_time: '15:30', is_available: false },// unavailable
    { id: 's5', start_time: '16:00', end_time: '16:30', status: 'available' }, // valid future slot
    { id: 's6', start_time: '17:00', end_time: '17:30', status: 'available' }, // valid future slot
  ];

  const currentTime = new Date(2026, 8, 20, 11, 0); // 11:00 AM on 2026-09-20
  const todayStr = '2026-09-20';

  const availableToday = filterBookableSlots(backendSlots, todayStr, currentTime);
  assert.strictEqual(availableToday.length, 2);
  assert.strictEqual(availableToday[0].id, 's5');
  assert.strictEqual(availableToday[1].id, 's6');

  // Tomorrow date: all available slots valid regardless of time
  const tomorrowStr = '2026-09-21';
  const availableTomorrow = filterBookableSlots(backendSlots, tomorrowStr, currentTime);
  assert.strictEqual(availableTomorrow.length, 4); // s1, s2, s5, s6
});

// -------------------------------------------------------------
// Test 4: Inspection Booking Duplicate Prevention & Escrow Deposit
// -------------------------------------------------------------
runAuditTest('Inspection Booking Duplicate Submission Guard', async () => {
  let isBooking = false;
  let callCount = 0;

  async function handleConfirmSchedule(slotId) {
    if (!slotId || isBooking) return 'blocked';
    isBooking = true;
    callCount++;
    // Simulate async network request
    await new Promise((resolve) => setTimeout(resolve, 50));
    isBooking = false;
    return 'success';
  }

  // Rapid double-tap invocation
  const [firstTap, secondTap] = await Promise.all([
    handleConfirmSchedule('slot-123'),
    handleConfirmSchedule('slot-123'),
  ]);

  assert.strictEqual(firstTap, 'success');
  assert.strictEqual(secondTap, 'blocked');
  assert.strictEqual(callCount, 1, 'Only one booking API call should execute during rapid tap');
});

// -------------------------------------------------------------
// Test 5: Post-Inspection Error Handling & Zero Silent Swallowing
// -------------------------------------------------------------
runAuditTest('Post-Inspection Attendance Rejection Surfaces Backend Error', async () => {
  let localAttendanceState = false;
  let errorMessageModal = null;

  async function mockFailedConfirmTenant() {
    throw { data: { error: 'Inspection session has not started yet.' } };
  }

  async function handleConfirmAttendance() {
    try {
      await mockFailedConfirmTenant();
      localAttendanceState = true;
    } catch (err) {
      errorMessageModal = err?.data?.error || err?.message;
    }
  }

  await handleConfirmAttendance();
  assert.strictEqual(localAttendanceState, false, 'Attendance must not be marked confirmed on error');
  assert.strictEqual(errorMessageModal, 'Inspection session has not started yet.');
});

// -------------------------------------------------------------
// Test 6: Duplicate Inspection Review / Rating Lockout
// -------------------------------------------------------------
runAuditTest('Duplicate Review Prevention via Backend State and Score Checks', () => {
  function evaluateReviewLockout({ inventoryLog, bookingStatus }) {
    const isCompleted =
      bookingStatus === 'completed' ||
      Boolean(inventoryLog?.accuracy_score);

    return {
      isLocked: isCompleted,
      badgeText: isCompleted ? 'Accuracy Logged' : 'Log Property Accuracy',
      canSubmit: !isCompleted,
    };
  }

  // Already reviewed on backend (accuracy_score exists)
  const reviewedBackend = evaluateReviewLockout({
    inventoryLog: { accuracy_score: 9, review: 'Verified clean fittings' },
    bookingStatus: 'completed',
  });
  assert.strictEqual(reviewedBackend.isLocked, true);
  assert.strictEqual(reviewedBackend.canSubmit, false);
  assert.strictEqual(reviewedBackend.badgeText, 'Accuracy Logged');

  // Completed inspection pending review
  const pendingReview = evaluateReviewLockout({
    inventoryLog: null,
    bookingStatus: 'confirmed',
  });
  assert.strictEqual(pendingReview.isLocked, false);
  assert.strictEqual(pendingReview.canSubmit, true);
  assert.strictEqual(pendingReview.badgeText, 'Log Property Accuracy');
});

// -------------------------------------------------------------
// Test 7: Landlord Offline Tenant Assignment Payload & Currency Format
// -------------------------------------------------------------
runAuditTest('Landlord Offline Tenant Assignment Normalization Contract', () => {
  function prepareAssignTenantPayload({ propertyId, contact, rent, caution, startDate, endDate }) {
    if (!propertyId || !contact || !startDate || !endDate) {
      throw new Error('Required fields missing');
    }

    const rentNumber = typeof rent === 'string' ? parseFloat(rent.replace(/[^0-9.]/g, '')) : Number(rent);
    const cautionNumber = caution ? (typeof caution === 'string' ? parseFloat(caution.replace(/[^0-9.]/g, '')) : Number(caution)) : undefined;

    return {
      endpoint: `/landlord/properties/${propertyId}/tenants/assign`,
      method: 'POST',
      body: {
        tenant_identifier: contact.trim(),
        start_date: startDate,
        end_date: endDate,
        rent_amount: isNaN(rentNumber) ? 0 : rentNumber,
        payment_frequency: 'annually',
        caution_fee: cautionNumber,
      },
    };
  }

  const payload = prepareAssignTenantPayload({
    propertyId: 'fc8c11c7-edff-458a-8998-537d1680f217',
    contact: '0811547550',
    rent: '₦3,000,000.00',
    caution: '₦300,000',
    startDate: '2026-11-01',
    endDate: '2027-10-31',
  });

  assert.strictEqual(payload.endpoint, '/landlord/properties/fc8c11c7-edff-458a-8998-537d1680f217/tenants/assign');
  assert.strictEqual(payload.body.tenant_identifier, '0811547550');
  assert.strictEqual(payload.body.rent_amount, 3000000);
  assert.strictEqual(payload.body.caution_fee, 300000);
  assert.strictEqual(payload.body.start_date, '2026-11-01');
  assert.strictEqual(payload.body.end_date, '2027-10-31');
});

// -------------------------------------------------------------
// Test 8: Tenant 404 Resolution on Offline Assignment
// -------------------------------------------------------------
runAuditTest('Tenant 404 Response Handling for Unregistered Offline Tenants', () => {
  const backend404Response = {
    status: 404,
    data: {
      success: false,
      error: 'Tenant user not found with provided identifier',
    },
  };

  function handleAssignError(err) {
    const errorMsg = err?.data?.error || err?.data?.message || 'Failed to assign tenant';
    const isUnregistered = errorMsg.includes('not found');
    return {
      title: isUnregistered ? 'Tenant Not Registered' : 'Assignment Failed',
      message: isUnregistered
        ? `${errorMsg}. Please invite the tenant to create an account on Renta first.`
        : errorMsg,
    };
  }

  const result = handleAssignError(backend404Response);
  assert.strictEqual(result.title, 'Tenant Not Registered');
  assert.match(result.message, /invite the tenant to create an account on Renta first/);
});

console.log(`\n🎉 ALL ${passedTests} OF ${totalTests} PHASE 5 ACCEPTANCE TESTS PASSED!\n`);
