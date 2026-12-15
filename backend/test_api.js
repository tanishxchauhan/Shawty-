require('dotenv').config();
const { EventEmitter } = require('events');
const app = require('./src/app');

function simulateRequest({ method = 'GET', url = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.originalUrl = url;
    req.headers = { ...headers };
    req.connection = { remoteAddress: '127.0.0.1' };
    req.ip = '127.0.0.1';
    req.get = (header) => req.headers[header.toLowerCase()];
    req.protocol = 'http';

    const res = new EventEmitter();
    res.statusCode = 200;
    res.headers = {};
    let responseBody = '';

    res.setHeader = (name, value) => {
      res.headers[name.toLowerCase()] = value;
    };
    res.getHeader = (name) => res.headers[name.toLowerCase()];

    res.status = (code) => {
      res.statusCode = code;
      return res;
    };

    res.json = (obj) => {
      res.setHeader('content-type', 'application/json');
      responseBody = obj;
      resolve({ statusCode: res.statusCode, headers: res.headers, body: obj });
    };

    res.send = (content) => {
      responseBody = content;
      resolve({ statusCode: res.statusCode, headers: res.headers, rawBody: content });
    };

    res.end = (content) => {
      if (content) responseBody = content;
      resolve({ statusCode: res.statusCode, headers: res.headers, rawBody: responseBody });
    };

    res.redirect = (statusOrUrl, targetUrl) => {
      const code = typeof statusOrUrl === 'number' ? statusOrUrl : 302;
      const target = typeof statusOrUrl === 'number' ? targetUrl : statusOrUrl;
      resolve({ statusCode: code, redirectUrl: target });
    };

    if (body) {
      req.body = body;
      req._body = true;
    }

    try {
      app(req, res, (err) => {
        if (err) reject(err);
      });
    } catch (e) {
      reject(e);
    }
  });
}

async function runTests() {
  console.log('Running Shawty Backend Test Suite (Standalone In-Memory Mode)...\n');
  const results = [];
  let authToken = null;
  let createdShortCode = null;
  let createdUrlId = null;

  // 1: Health check
  const r1 = await simulateRequest({ method: 'GET', url: '/api/health' });
  results.push({ name: 'GET /api/health', pass: r1.statusCode === 200 && r1.body.success, status: r1.statusCode });

  // 2: Signup valid user
  const uniqueEmail = `test_${Date.now()}@example.com`;
  const r2 = await simulateRequest({
    method: 'POST',
    url: '/api/auth/signup',
    headers: { 'content-type': 'application/json' },
    body: { fullName: 'Test User', email: uniqueEmail, password: 'password123' },
  });
  authToken = r2.body?.data?.token;
  results.push({ name: 'POST /api/auth/signup (Valid user)', pass: r2.statusCode === 201 && !!authToken, status: r2.statusCode });

  // 3: Login user
  const r3 = await simulateRequest({
    method: 'POST',
    url: '/api/auth/login',
    headers: { 'content-type': 'application/json' },
    body: { email: uniqueEmail, password: 'password123' },
  });
  results.push({ name: 'POST /api/auth/login (Valid credentials)', pass: r3.statusCode === 200 && r3.body.data?.email === uniqueEmail, status: r3.statusCode });

  // 4: Shorten URL with auth token
  const r4 = await simulateRequest({
    method: 'POST',
    url: '/api/urls',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${authToken}`,
    },
    body: { originalUrl: 'https://github.com/tanishxchauhan/Shawty-' },
  });
  createdShortCode = r4.body?.data?.shortCode;
  createdUrlId = r4.body?.data?.id;
  results.push({ name: 'POST /api/urls (Shorten valid link)', pass: r4.statusCode === 201 && !!createdShortCode, status: r4.statusCode });

  // 5: GET /api/urls (My URLs for authenticated user)
  const r5 = await simulateRequest({
    method: 'GET',
    url: '/api/urls',
    headers: { authorization: `Bearer ${authToken}` },
  });
  results.push({ name: 'GET /api/urls (Fetch user URLs)', pass: r5.statusCode === 200 && Array.isArray(r5.body?.data), status: r5.statusCode });

  // 6: GET /api/analytics/:id
  const r6 = await simulateRequest({
    method: 'GET',
    url: `/api/analytics/${createdShortCode}`,
  });
  results.push({ name: 'GET /api/analytics/:id (Analytics data)', pass: r6.statusCode === 200 && r6.body.data?.shortCode === createdShortCode, status: r6.statusCode });

  // 6b: GET /api/analytics/overview (Aggregate Overview Analytics)
  const r6b = await simulateRequest({
    method: 'GET',
    url: '/api/analytics/overview',
    headers: { authorization: `Bearer ${authToken}` },
  });
  results.push({
    name: 'GET /api/analytics/overview (Aggregate overview analytics)',
    pass: r6b.statusCode === 200 && r6b.body.data && typeof r6b.body.data.totalUrls === 'number',
    status: r6b.statusCode,
  });

  // 7: GET /:shortCode (Redirection engine)
  const r7 = await simulateRequest({
    method: 'GET',
    url: `/${createdShortCode}`,
  });
  results.push({ name: `GET /${createdShortCode} (HTTP 302 Redirection)`, pass: r7.statusCode === 302 && r7.redirectUrl === 'https://github.com/tanishxchauhan/Shawty-', status: r7.statusCode });

  // 8: DELETE /api/urls/:id
  const r8 = await simulateRequest({
    method: 'DELETE',
    url: `/api/urls/${createdUrlId}`,
    headers: { authorization: `Bearer ${authToken}` },
  });
  results.push({ name: 'DELETE /api/urls/:id (Delete URL)', pass: r8.statusCode === 200 && r8.body.success, status: r8.statusCode });

  // --- Tier 1 Tests ---

  // Tier 1a: Create a URL with password & click limit
  const rTierCreate = await simulateRequest({
    method: 'POST',
    url: '/api/urls',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${authToken}`,
    },
    body: {
      originalUrl: 'https://example.com/protected-page',
      password: 'mypassword123',
      maxClicks: 2,
    },
  });
  const tShortCode = rTierCreate.body?.data?.shortCode;
  const tUrlId = rTierCreate.body?.data?.id;
  results.push({
    name: 'POST /api/urls (Create URL with password & click limit)',
    pass: rTierCreate.statusCode === 201 && rTierCreate.body?.data?.isPasswordProtected === true,
    status: rTierCreate.statusCode,
  });

  // Tier 1b: GET /:shortCode on password-protected link returns unlock page (HTTP 200)
  const rTierUnlockPage = await simulateRequest({
    method: 'GET',
    url: `/${tShortCode}`,
  });
  results.push({
    name: `GET /${tShortCode} (Password-protected link renders unlock page)`,
    pass: rTierUnlockPage.statusCode === 200 && (rTierUnlockPage.rawBody || '').includes('PASSWORD PROTECTED'),
    status: rTierUnlockPage.statusCode,
  });

  // Tier 1c: POST /:shortCode/unlock with incorrect password fails
  const rTierUnlockFail = await simulateRequest({
    method: 'POST',
    url: `/${tShortCode}/unlock`,
    headers: { 'content-type': 'application/json' },
    body: { password: 'wrongpassword' },
  });
  results.push({
    name: `POST /${tShortCode}/unlock (Incorrect password returns unlock error)`,
    pass: rTierUnlockFail.statusCode === 200 && (rTierUnlockFail.rawBody || '').includes('Incorrect passcode'),
    status: rTierUnlockFail.statusCode,
  });

  // Tier 1d: POST /:shortCode/unlock with valid password succeeds (HTTP 302 Redirect)
  const rTierUnlockSuccess = await simulateRequest({
    method: 'POST',
    url: `/${tShortCode}/unlock`,
    headers: { 'content-type': 'application/json' },
    body: { password: 'mypassword123' },
  });
  results.push({
    name: `POST /${tShortCode}/unlock (Valid password redirects to destination)`,
    pass: rTierUnlockSuccess.statusCode === 302 && rTierUnlockSuccess.redirectUrl === 'https://example.com/protected-page',
    status: rTierUnlockSuccess.statusCode,
  });

  // Tier 1e: PUT /api/urls/:id (Edit URL destination & click limit)
  const rTierEdit = await simulateRequest({
    method: 'PUT',
    url: `/api/urls/${tUrlId}`,
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${authToken}`,
    },
    body: {
      originalUrl: 'https://example.com/updated-page',
      maxClicks: 5,
    },
  });
  results.push({
    name: `PUT /api/urls/:id (Edit destination & settings)`,
    pass: rTierEdit.statusCode === 200 && rTierEdit.body?.data?.originalUrl === 'https://example.com/updated-page',
    status: rTierEdit.statusCode,
  });

  // Tier 1f: PATCH /api/urls/:id/toggle (Pause and Resume link)
  const rTierToggle = await simulateRequest({
    method: 'PATCH',
    url: `/api/urls/${tUrlId}/toggle`,
    headers: { authorization: `Bearer ${authToken}` },
  });
  const rTierPausedVisit = await simulateRequest({
    method: 'GET',
    url: `/${tShortCode}`,
  });
  results.push({
    name: `PATCH /api/urls/:id/toggle (Pause link & check HTTP 403 Link Paused)`,
    pass: rTierToggle.statusCode === 200 && rTierPausedVisit.statusCode === 403 && (rTierPausedVisit.rawBody || '').includes('LINK TEMPORARILY PAUSED'),
    status: rTierPausedVisit.statusCode,
  });

  // 9: Rejections: invalid signup
  const r9 = await simulateRequest({
    method: 'POST',
    url: '/api/auth/signup',
    headers: { 'content-type': 'application/json' },
    body: {},
  });
  results.push({ name: 'POST /api/auth/signup (Empty body 400 rejection)', pass: r9.statusCode === 400, status: r9.statusCode });

  // 10: Rejections: unauthorized
  const r10 = await simulateRequest({
    method: 'GET',
    url: '/api/urls',
  });
  results.push({ name: 'GET /api/urls (Unauthorized 401 rejection)', pass: r10.statusCode === 401, status: r10.statusCode });

  // 11: Rejections: 404
  const r11 = await simulateRequest({
    method: 'GET',
    url: '/api/non-existent-route',
  });
  results.push({ name: 'GET /api/non-existent-route (404 rejection)', pass: r11.statusCode === 404, status: r11.statusCode });

  console.log('RESULTS:');
  let allPass = true;
  for (const r of results) {
    console.log(`[${r.pass ? 'PASS' : 'FAIL'}] ${r.name} (HTTP ${r.status})`);
    if (!r.pass) allPass = false;
  }

  if (!allPass) {
    console.error('\nSome tests failed.');
    process.exit(1);
  }
  console.log('\nAll 11 backend test scenarios PASSED with 100% success rate in standalone in-memory mode!');
}

runTests().catch((err) => {
  console.error('Fatal error running tests:', err);
  process.exit(1);
});
