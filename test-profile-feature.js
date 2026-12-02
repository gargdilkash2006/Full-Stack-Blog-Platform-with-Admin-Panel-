const fs = require('fs');
const path = require('path');

const API = 'http://127.0.0.1:5000/api';

async function testProfileFeature() {
  console.log('--- Testing Profile Picture & Settings Feature ---');
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  // 1. Author login
  const loginRes = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'author@inkspire.com', password: 'Author123!' })
  });
  const loginData = await loginRes.json();
  assert(loginData.success && loginData.token, '1. Author login successful');
  const token = loginData.token;

  // 2. Reader login for ownership testing
  const readerLogin = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'reader@inkspire.com', password: 'Reader123!' })
  });
  const readerData = await readerLogin.json();
  assert(readerData.success && readerData.token, '2. Reader login successful');
  const readerToken = readerData.token;

  // 3. Unauthenticated attempt to update profile
  const unauthRes = await fetch(`${API}/auth/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bio: 'Unauthorized change attempt' })
  });
  assert(unauthRes.status === 401, '3. Unauthenticated profile update rejected (401)');

  // 4. Update profile with sample avatar
  const sampleAvatarUrl = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80';
  const updateRes = await fetch(`${API}/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      name: 'Sarah Jenkins',
      bio: 'Staff Systems Architect & Tech Essayist specializing in resilient cloud platforms.',
      avatarUrl: sampleAvatarUrl
    })
  });
  const updateData = await updateRes.json();
  assert(
    updateData.success && updateData.user.avatarUrl === sampleAvatarUrl,
    '4. Author profile updated with sample avatar URL'
  );

  // 5. Verify persistence via /auth/me
  const meRes = await fetch(`${API}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const meData = await meRes.json();
  assert(
    meData.success && meData.user.avatarUrl === sampleAvatarUrl,
    '5. Updated avatar persists and returns accurately via GET /auth/me'
  );

  // 6. Verify one user change did NOT alter another user's avatar
  const readerMe = await fetch(`${API}/auth/me`, {
    headers: { Authorization: `Bearer ${readerToken}` }
  });
  const readerMeData = await readerMe.json();
  assert(
    readerMeData.user.avatarUrl !== sampleAvatarUrl,
    '6. Reader profile avatar remains unchanged and isolated'
  );

  // 7. Test file upload via multipart/form-data
  // Create a minimal 1x1 test png buffer
  const samplePngBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );

  const boundary = '----WebKitFormBoundaryTest123456';
  const header = `--${boundary}\r\nContent-Disposition: form-data; name="avatar"; filename="test-avatar.png"\r\nContent-Type: image/png\r\n\r\n`;
  const footer = `\r\n--${boundary}--\r\n`;

  const payload = Buffer.concat([
    Buffer.from(header, 'utf-8'),
    samplePngBuffer,
    Buffer.from(footer, 'utf-8')
  ]);

  const uploadRes = await fetch(`${API}/auth/avatar`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/form-data; boundary=${boundary}`
    },
    body: payload
  });
  const uploadData = await uploadRes.json();
  assert(
    uploadData.success && uploadData.avatarUrl.includes('/uploads/avatars/'),
    '7. Upload avatar file from device successfully stores file and returns persistent static URL'
  );

  // 8. Verify uploaded file actually exists and is served statically
  const fileFetchRes = await fetch(uploadData.avatarUrl);
  assert(fileFetchRes.status === 200, '8. Uploaded image file is statically accessible via HTTP');

  // 9. Verify /auth/me now reflects uploaded avatar
  const meAfterUpload = await fetch(`${API}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const meAfterUploadData = await meAfterUpload.json();
  assert(
    meAfterUploadData.user.avatarUrl === uploadData.avatarUrl,
    '9. Uploaded avatar persists on user account'
  );

  console.log(`\nPROFILE FEATURE SUMMARY: ${passed} PASSED | ${failed} FAILED\n`);
  process.exitCode = failed > 0 ? 1 : 0;
}

testProfileFeature();
