const https = require('https');
const assert = require('assert');

if (!process.env.RENTA_SMOKE_LANDLORD_PASSWORD) {
  console.error('ERROR: Set RENTA_SMOKE_LANDLORD_PASSWORD environment variable before running.');
  process.exit(1);
}

function apiCall(options, data) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(body); } catch(e) { parsed = body; }
        resolve({ status: res.statusCode, body: parsed });
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runTest() {
  console.log('====================================================');
  console.log('START: End-to-End Service Request / Ticket Verification');
  console.log('====================================================');

  // Step 1: Login Tenant
  console.log('\n[1] Authenticating Tenant (agwuezekieldevs@gmail.com)...');
  const tenantLogin = await apiCall({
    hostname: 'api.renta.com.ng',
    path: '/api/v1/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'agwuezekieldevs@gmail.com', password: 'Agwu@123' });

  assert.strictEqual(tenantLogin.status, 200, 'Tenant login failed');
  const tenantToken = tenantLogin.body.data.access_token;
  const tenantUser = tenantLogin.body.data.user;
  console.log('Tenant Authenticated:', tenantUser.full_name || tenantUser.name, 'ID:', tenantUser.id);

  // Step 2: Login Landlord
  console.log('\n[2] Authenticating Landlord (irechukwuezekiel@gmail.com)...');
  const landlordLogin = await apiCall({
    hostname: 'api.renta.com.ng',
    path: '/api/v1/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'irechukwuezekiel@gmail.com', password: process.env.RENTA_SMOKE_LANDLORD_PASSWORD });

  assert.strictEqual(landlordLogin.status, 200, 'Landlord login failed');
  const landlordToken = landlordLogin.body.data.access_token;
  const landlordUser = landlordLogin.body.data.user;
  console.log('Landlord Authenticated:', landlordUser.full_name || landlordUser.name, 'ID:', landlordUser.id);

  // Step 3: Tenant creates maintenance ticket via POST /conversations
  const ticketId = 'tkt_' + Date.now();
  const testPhoto = 'https://res.cloudinary.com/renta/image/upload/v1/maintenance_evidence_sample.jpg';
  const initialMessage = '[AC & Refrigeration] Bedroom inverter AC compressor making loud humming sound and not cooling.\nUrgency: URGENT\nAddress: Flat 4B, Lekki Phase 1\nContact Phone: +234 707 134 1267';

  console.log('\n[3] Tenant submitting service request to Landlord...');
  const createRes = await apiCall({
    hostname: 'api.renta.com.ng',
    path: '/api/v1/conversations',
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + tenantToken,
      'Content-Type': 'application/json'
    }
  }, {
    recipient_id: landlordUser.id,
    context_type: 'service_request',
    context_id: ticketId,
    initial_message: initialMessage,
    media_urls: [testPhoto]
  });

  assert.strictEqual(createRes.status, 200, 'Failed to create service request conversation');
  const conversation = createRes.body.data;
  const conversationId = conversation.id;
  console.log('Service Request Created Successfully!');
  console.log('Conversation ID:', conversationId);
  console.log('Context ID (Ticket ID):', conversation.context_id);
  console.log('Context Type:', conversation.context_type);

  // Step 4: Verify Tenant's conversation list includes this ticket
  console.log('\n[4] Verifying Tenant conversation list...');
  const tenantListRes = await apiCall({
    hostname: 'api.renta.com.ng',
    path: '/api/v1/conversations',
    method: 'GET',
    headers: { 'Authorization': 'Bearer ' + tenantToken }
  });
  assert.strictEqual(tenantListRes.status, 200);
  const tenantConvs = tenantListRes.body.data.conversations || [];
  const foundInTenant = tenantConvs.find(c => c.id === conversationId || c.context_id === ticketId);
  assert.ok(foundInTenant, 'Service request not found in tenant conversation list');
  console.log('Verified: Ticket exists in Tenant conversation list.');

  // Step 5: Verify Landlord retrieves this ticket across devices/sessions
  console.log('\n[5] Verifying Landlord can retrieve the ticket from their session...');
  const landlordListRes = await apiCall({
    hostname: 'api.renta.com.ng',
    path: '/api/v1/conversations',
    method: 'GET',
    headers: { 'Authorization': 'Bearer ' + landlordToken }
  });
  assert.strictEqual(landlordListRes.status, 200);
  const landlordConvs = landlordListRes.body.data.conversations || [];
  const foundInLandlord = landlordConvs.find(c => c.id === conversationId || c.context_id === ticketId);
  assert.ok(foundInLandlord, 'Service request not found in Landlord conversation list');
  console.log('Verified: Landlord retrieved ticket on their account!');
  console.log('Last message preview:', foundInLandlord.last_message_preview);
  console.log('Unread count on landlord:', foundInLandlord.my_unread);

  // Step 6: Verify photo attachments / evidence in message history
  console.log('\n[6] Verifying message history and attachments...');
  const messagesRes = await apiCall({
    hostname: 'api.renta.com.ng',
    path: `/api/v1/conversations/${conversationId}/messages`,
    method: 'GET',
    headers: { 'Authorization': 'Bearer ' + landlordToken }
  });
  assert.strictEqual(messagesRes.status, 200);
  const messages = messagesRes.body.data.messages || [];
  assert.ok(messages.length > 0, 'No messages found in thread');
  const firstMsg = messages[0];
  assert.ok(firstMsg.media_urls && firstMsg.media_urls.includes(testPhoto), 'Photo evidence missing from message');
  console.log('Verified: Photo evidence stored and retrieved successfully!');
  console.log('Attached Media URLs:', firstMsg.media_urls);

  // Step 7: Verify app restart simulation (hydrating PorterHub state from backend)
  console.log('\n[7] Simulating app restart / cold boot PorterHub query...');
  const coldBootRes = await apiCall({
    hostname: 'api.renta.com.ng',
    path: '/api/v1/conversations',
    method: 'GET',
    headers: { 'Authorization': 'Bearer ' + tenantToken }
  });
  const reloadedTickets = (coldBootRes.body.data.conversations || []).filter(c => c.context_type === 'service_request');
  console.log('Cold boot retrieved active service requests count:', reloadedTickets.length);
  assert.ok(reloadedTickets.length > 0, 'No service requests found on cold boot');

  console.log('\n====================================================');
  console.log('SUCCESS: All 7 End-to-End Steps Passed!');
  console.log('Maintenance tickets are now 100% backend-persisted, cross-device accessible, and verified.');
  console.log('====================================================');
}

runTest().catch(err => {
  console.error('\nTEST FAILED:', err);
  process.exit(1);
});
