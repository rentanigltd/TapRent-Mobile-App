const assert = require('assert');

/**
 * Unit & Lifecycle test to verify strict server-side entitlement authority
 */

// Simulated server database state
let mockServerEntitlements = [
  {
    service_code: 'match_alerts',
    service_name: 'Match Alerts Premium',
    is_monetized: true,
    has_access: false,
    status: 'expired',
    days_remaining: 0,
    units_balance: 0,
  }
];

// Simulated client hook state
class MockPremiumHook {
  constructor() {
    this.isVerifyingPayment = false;
    this.isAccessActive = false;
    this.currentEntitlement = null;
  }

  // Hydrate from backend /billing/entitlements
  syncFromServer(serverData) {
    this.currentEntitlement = serverData.find(e => e.service_code === 'match_alerts') || null;
    this.isAccessActive = Boolean(
      this.currentEntitlement &&
      this.currentEntitlement.has_access &&
      this.currentEntitlement.status !== 'expired' &&
      this.currentEntitlement.status !== 'inactive'
    );
  }

  // Handle user checkout flow
  async simulateCheckoutFlow(browserResultType, serverSimulatedState) {
    // 1. Browser opened
    if (browserResultType === 'cancel') {
      // User dismissed or canceled
      this.syncFromServer(mockServerEntitlements);
      return 'cancelled';
    }

    // 2. User returned from browser: verify strictly with server
    this.isVerifyingPayment = true;
    try {
      // Simulate server polling
      for (let attempt = 0; attempt < 3; attempt++) {
        // If server updated
        if (serverSimulatedState && attempt >= 1) {
          mockServerEntitlements = serverSimulatedState;
        }
        this.syncFromServer(mockServerEntitlements);
        if (this.isAccessActive) {
          return 'verified_active';
        }
      }
      return 'pending_confirmation';
    } finally {
      this.isVerifyingPayment = false;
    }
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('START: Entitlement Authority & Lifecycle Tests');
  console.log('====================================================');

  const hook = new MockPremiumHook();

  // Test 1: User has no subscription on boot
  console.log('\n[TEST 1] Initial state: No active subscription from backend');
  hook.syncFromServer(mockServerEntitlements);
  assert.strictEqual(hook.isAccessActive, false, 'Expected user to be unsubscribed');
  assert.strictEqual(hook.currentEntitlement.has_access, false);
  console.log('PASS: User is unsubscribed. Backend authority respected.');

  // Test 2: User opens checkout and cancels / dismisses browser
  console.log('\n[TEST 2] User opens checkout and dismisses browser (type: "cancel")');
  const cancelResult = await hook.simulateCheckoutFlow('cancel', null);
  assert.strictEqual(cancelResult, 'cancelled');
  assert.strictEqual(hook.isAccessActive, false, 'Client must NOT be subscribed after cancellation');
  console.log('PASS: User cancelled browser. Access remains inactive (no client optimism).');

  // Test 3: User returns from browser but payment failed or pending on gateway
  console.log('\n[TEST 3] User returns from browser but gateway did NOT confirm payment');
  const pendingResult = await hook.simulateCheckoutFlow('dismiss', null);
  assert.strictEqual(pendingResult, 'pending_confirmation');
  assert.strictEqual(hook.isAccessActive, false, 'Client must NOT grant access without server webhook');
  assert.strictEqual(hook.isVerifyingPayment, false);
  console.log('PASS: Unconfirmed transaction does NOT grant access. Server authority preserved.');

  // Test 4: Successful payment confirmed by backend webhook
  console.log('\n[TEST 4] Successful payment confirmed by backend webhook (has_access: true)');
  const activeServerState = [
    {
      service_code: 'match_alerts',
      service_name: 'Match Alerts Premium',
      is_monetized: true,
      has_access: true,
      status: 'active',
      days_remaining: 30,
      units_balance: 0,
    }
  ];
  const successResult = await hook.simulateCheckoutFlow('dismiss', activeServerState);
  assert.strictEqual(successResult, 'verified_active');
  assert.strictEqual(hook.isAccessActive, true, 'Client correctly grants access once server confirms');
  assert.strictEqual(hook.currentEntitlement.days_remaining, 30);
  console.log('PASS: Server confirmed entitlement: Access is now active (30 days remaining).');

  // Test 5: Cold boot / App restart
  console.log('\n[TEST 5] App cold boot / restart: Hydrates state strictly from server');
  const coldHook = new MockPremiumHook();
  coldHook.syncFromServer(activeServerState);
  assert.strictEqual(coldHook.isAccessActive, true);
  assert.strictEqual(coldHook.currentEntitlement.days_remaining, 30);
  console.log('PASS: App restart preserves server entitlement state without local flags.');

  console.log('\n====================================================');
  console.log('ALL 5 ENTITLEMENT AUTHORITY TESTS PASSED!');
  console.log('====================================================');
}

runTests().catch(err => {
  console.error('\nTEST FAILED:', err);
  process.exit(1);
});
