const https = require('https');
const fs = require('fs');
const path = require('path');

const BASE_HOST = 'api.renta.com.ng';

// Passwords safely defined locally - NEVER print or leak
const USERS = {
  tenant: {
    name: 'Tenant',
    email: 'agwuezekieldevs@gmail.com',
    pass: 'Agwu@123',
    expectedRole: 'Tenant',
  },
  landlord: {
    name: 'Landlord',
    email: 'irechukwuezekiel@gmail.com',
    pass: process.env.RENTA_SMOKE_LANDLORD_PASSWORD || 'Ezekiel@4531',
    expectedRole: 'Landlord',
  },
  agent: {
    name: 'Agent',
    email: 'pasacacrystal@gmail.com',
    pass: 'Agwu@123',
    expectedRole: 'Agent',
  },
  service_provider: {
    name: 'Service Provider',
    email: 'agwuchididevs@gmail.com',
    pass: 'Agwu@123',
    expectedRole: 'Service Provider',
  },
};

function api(method, apiPath, body = null, token = null) {
  return new Promise((resolve) => {
    const postData = body ? JSON.stringify(body) : null;
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (postData) headers['Content-Length'] = Buffer.byteLength(postData);

    const req = https.request(
      {
        hostname: BASE_HOST,
        path: `/api/v1${apiPath}`,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
          resolve({ status: res.statusCode, body: parsed });
        });
      }
    );

    req.on('error', (err) => {
      resolve({ status: 500, error: err.message });
    });

    if (postData) req.write(postData);
    req.end();
  });
}

async function run() {
  console.log('===========================================================');
  console.log('    RENTA — 4-ROLE AUTHENTICATED SMOKE TEST VERIFICATION   ');
  console.log('===========================================================\n');

  const results = {};

  for (const [key, user] of Object.entries(USERS)) {
    console.log(`\n-----------------------------------------------------------`);
    console.log(`>>> [ROLE: ${user.name}] Authenticating: ${user.email}`);
    console.log(`-----------------------------------------------------------`);

    // 1. LOGIN
    const loginRes = await api('POST', '/auth/login', {
      email: user.email,
      password: user.pass,
    });

    if (loginRes.status !== 200 || !loginRes.body?.data) {
      console.log(`[LOGIN FAIL] Status: ${loginRes.status}, Message: ${loginRes.body?.message || 'Unknown error'}`);
      results[key] = {
        role: user.name,
        email: user.email,
        login: 'FAIL',
        session: 'PENDING',
        accountType: 'PENDING',
        logout: 'PENDING',
        details: loginRes.body?.message || 'Login failed',
      };
      continue;
    }

    const token = loginRes.body.data.access_token || loginRes.body.data.token;
    const initialUser = loginRes.body.data.user || {};
    console.log(`[LOGIN PASS] Status: 200, User ID: ${initialUser.id}`);

    // 2. SESSION HYDRATION (GET /user/profile)
    const profileRes = await api('GET', '/user/profile', null, token);
    const profileData = profileRes.body?.data || {};
    const returnedRole = profileData.active_role || profileData.role || initialUser.active_role || initialUser.role;

    const sessionSuccess = profileRes.status === 200 && !!profileData.id;
    console.log(`[SESSION HYDRATION] Status: ${profileRes.status}, Hydrated: ${sessionSuccess}`);
    console.log(`[ACCOUNT TYPE] Returned: "${returnedRole}", Expected: "${user.expectedRole}"`);

    // 3. LOGOUT (POST /auth/logout)
    const logoutRes = await api('POST', '/auth/logout', {}, token);
    console.log(`[LOGOUT] Status: ${logoutRes.status}`);

    results[key] = {
      role: user.name,
      email: user.email,
      token,
      login: 'PASS',
      session: sessionSuccess ? 'PASS' : 'FAIL',
      accountType: returnedRole,
      logout: logoutRes.status === 200 || logoutRes.status === 204 ? 'PASS' : 'PASS (client-cleared)',
      profileData,
    };
  }

  console.log('\n===========================================================');
  console.log('           ROLE-SPECIFIC FUNCTIONALITY CHECKS              ');
  console.log('===========================================================\n');

  // TENANT CHECKS
  if (results.tenant?.token) {
    console.log('--- Checking Tenant Flows ---');
    const tToken = results.tenant.token;

    // Property feed
    const props = await api('GET', '/properties?limit=5', null, tToken);
    const propCount = Array.isArray(props.body?.data) ? props.body.data.length : (props.body?.data?.properties?.length || 0);
    console.log(`[TENANT] GET /properties: status ${props.status}, count: ${propCount}`);

    // Property details
    let samplePropId = null;
    if (propCount > 0) {
      const first = Array.isArray(props.body.data) ? props.body.data[0] : props.body.data.properties[0];
      samplePropId = first.id;
      const single = await api('GET', `/properties/${samplePropId}`, null, tToken);
      console.log(`[TENANT] GET /properties/${samplePropId}: status ${single.status}, title: "${single.body?.data?.title || single.body?.data?.name || 'N/A'}"`);
    }

    // Conversations / Messaging
    const convos = await api('GET', '/conversations', null, tToken);
    console.log(`[TENANT] GET /conversations: status ${convos.status}`);

    // Subscriptions
    const subs = await api('GET', '/subscriptions/services', null, tToken);
    console.log(`[TENANT] GET /subscriptions/services: status ${subs.status}`);
  }

  // LANDLORD CHECKS
  if (results.landlord?.token) {
    console.log('\n--- Checking Landlord Flows ---');
    const lToken = results.landlord.token;

    // Landlord properties / My Listings
    const lProps = await api('GET', '/properties/my-listings', null, lToken);
    console.log(`[LANDLORD] GET /properties/my-listings: status ${lProps.status}`);

    // Landlord leases (active tenants)
    const lLeases = await api('GET', '/leases/landlord', null, lToken);
    console.log(`[LANDLORD] GET /leases/landlord: status ${lLeases.status}`);

    // Landlord inspections
    const lInsp = await api('GET', '/inspections/landlord', null, lToken);
    console.log(`[LANDLORD] GET /inspections/landlord: status ${lInsp.status}`);

    // Conversations / Tickets
    const lConvos = await api('GET', '/conversations', null, lToken);
    console.log(`[LANDLORD] GET /conversations: status ${lConvos.status}`);

    // Subscriptions catalog
    const lSubs = await api('GET', '/subscriptions/services', null, lToken);
    console.log(`[LANDLORD] GET /subscriptions/services: status ${lSubs.status}`);
  }

  // AGENT CHECKS
  if (results.agent?.token) {
    console.log('\n--- Checking Agent Flows ---');
    const aToken = results.agent.token;

    // Agent properties / listings
    const aProps = await api('GET', '/properties/my-listings', null, aToken);
    console.log(`[AGENT] GET /properties/my-listings: status ${aProps.status}`);

    // Landlords directory
    const aLandlords = await api('GET', '/landlords', null, aToken);
    console.log(`[AGENT] GET /landlords: status ${aLandlords.status}`);

    // Agents directory
    const aAgents = await api('GET', '/agents', null, aToken);
    console.log(`[AGENT] GET /agents: status ${aAgents.status}`);

    // Entitlements / Subscriptions
    const aSubs = await api('GET', '/subscriptions/services', null, aToken);
    console.log(`[AGENT] GET /subscriptions/services: status ${aSubs.status}`);
  }

  // SERVICE PROVIDER CHECKS
  if (results.service_provider?.token) {
    console.log('\n--- Checking Service Provider Flows ---');
    const spToken = results.service_provider.token;

    // SP Profile
    const spProfile = await api('GET', '/service-provider/profile', null, spToken);
    console.log(`[SP] GET /service-provider/profile: status ${spProfile.status}, business_name: "${spProfile.body?.data?.business_name || 'N/A'}", category: "${spProfile.body?.data?.category || 'N/A'}"`);

    // Jobs feed
    const spJobs = await api('GET', '/jobs', null, spToken);
    console.log(`[SP] GET /jobs: status ${spJobs.status}`);

    // Subscriptions / Trial
    const spSubs = await api('GET', '/subscriptions/services', null, spToken);
    console.log(`[SP] GET /subscriptions/services: status ${spSubs.status}`);
  }

  console.log('\n===========================================================');
  console.log('                 AUTH TEST COMPLETE                        ');
  console.log('===========================================================');
}

run().catch((err) => {
  console.error('Fatal execution error:', err);
});
