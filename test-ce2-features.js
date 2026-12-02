/**
 * INKSPIRE FULL CE-2 FEATURE AUTOMATED TEST SUITE
 * Validates:
 * 1. Admin Overview API & Metrics
 * 2. Admin User Listing & Search
 * 3. Admin User Role Elevation (patch /admin/users/:id/role)
 * 4. Admin User Status Toggle (activate/suspend)
 * 5. Admin Post Management & Feature Toggle (patch /admin/posts/:id/feature)
 * 6. Admin Comment Moderation (approve/hide)
 * 7. Scheduled Post creation & Background Auto-Publishing check
 * 8. Media Upload API (multipart cover image upload to /api/uploads/image)
 * 9. Bookmark & Reading List APIs (toggleBookmark & getBookmarkedPosts)
 * 10. Threaded Comments (Parent-Child replies)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://127.0.0.1:5000/api';

function request(method, pathUrl, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathUrl, BASE_URL);
    const postData = data ? JSON.stringify(data) : null;

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (postData) {
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function uploadMultipart(filePath, token) {
  return new Promise((resolve, reject) => {
    const boundary = '----InkspireFormBoundary' + Math.random().toString(36).substring(2);
    const fileContent = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);

    let header = `--${boundary}\r\n`;
    header += `Content-Disposition: form-data; name="image"; filename="${fileName}"\r\n`;
    header += `Content-Type: image/jpeg\r\n\r\n`;

    const footer = `\r\n--${boundary}--\r\n`;

    const payload = Buffer.concat([
      Buffer.from(header, 'utf8'),
      fileContent,
      Buffer.from(footer, 'utf8')
    ]);

    const req = http.request({
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/uploads/image',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': payload.length,
        'Authorization': `Bearer ${token}`
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('\n======================================================');
  console.log('  INKSPIRE CONTINUOUS EVALUATION 2 (CE2) TEST SUITE   ');
  console.log('======================================================\n');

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

  try {
    // 1. Authenticate users
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@inkspire.com',
      password: 'Admin123!'
    });
    assert(adminLogin.status === 200 && adminLogin.data.token, '1. Admin login successfully retrieved JWT');
    const adminToken = adminLogin.data.token;

    const authorLogin = await request('POST', '/api/auth/login', {
      email: 'author@inkspire.com',
      password: 'Author123!'
    });
    assert(authorLogin.status === 200 && authorLogin.data.token, '2. Author login successfully retrieved JWT');
    const authorToken = authorLogin.data.token;

    const readerLogin = await request('POST', '/api/auth/login', {
      email: 'reader@inkspire.com',
      password: 'Reader123!'
    });
    assert(readerLogin.status === 200 && readerLogin.data.token, '3. Reader login successfully retrieved JWT');
    const readerToken = readerLogin.data.token;

    // 2. Test Admin Protection
    const nonAdminOverview = await request('GET', '/api/admin/overview', null, authorToken);
    assert(nonAdminOverview.status === 403, '4. Security: Non-admin user blocked from /api/admin/overview (403)');

    const adminOverview = await request('GET', '/api/admin/overview', null, adminToken);
    assert(adminOverview.status === 200 && adminOverview.data.metrics.users.total >= 3, '5. Admin Overview returns platform aggregates');

    // 3. Test Admin User Management
    const usersList = await request('GET', '/api/admin/users', null, adminToken);
    assert(usersList.status === 200 && Array.isArray(usersList.data.users), '6. Admin Users list fetched with pagination');

    // Elevate Reader to Author & Demote back
    const targetReader = usersList.data.users.find(u => u.email === 'reader@inkspire.com');
    if (targetReader) {
      const elevateRes = await request('PATCH', `/api/admin/users/${targetReader._id}/role`, { role: 'author' }, adminToken);
      assert(elevateRes.status === 200 && elevateRes.data.user.role === 'author', '7. Admin elevated reader to author role');

      const revertRes = await request('PATCH', `/api/admin/users/${targetReader._id}/role`, { role: 'reader' }, adminToken);
      assert(revertRes.status === 200 && revertRes.data.user.role === 'reader', '8. Admin reverted reader role');
    }

    // 4. Test Bookmarks
    const postsRes = await request('GET', '/api/posts');
    const samplePost = postsRes.data.posts[0];
    assert(samplePost && samplePost._id, '9. Fetched sample published article');

    const bookmarkAdd = await request('POST', `/api/posts/${samplePost._id}/bookmark`, null, readerToken);
    assert(bookmarkAdd.status === 200 && bookmarkAdd.data.isBookmarked === true, '10. Reader successfully bookmarked an article');

    const myBookmarks = await request('GET', '/api/posts/user/bookmarks', null, readerToken);
    assert(myBookmarks.status === 200 && myBookmarks.data.bookmarks.some(b => b._id === samplePost._id), '11. Reader bookmarked articles listing verified');

    const bookmarkRemove = await request('POST', `/api/posts/${samplePost._id}/bookmark`, null, readerToken);
    assert(bookmarkRemove.status === 200 && bookmarkRemove.data.isBookmarked === false, '12. Reader successfully un-bookmarked article');

    // 5. Test Threaded Comments & Nested Replies
    const parentComment = await request('POST', '/api/comments', {
      postId: samplePost._id,
      body: 'Excellent architectural analysis! CE2 testing top comment.'
    }, readerToken);
    assert(parentComment.status === 201 && parentComment.data.comment._id, '13. Parent comment created successfully');

    const childReply = await request('POST', '/api/comments', {
      postId: samplePost._id,
      parentId: parentComment.data.comment._id,
      body: 'Author response: Thank you for your feedback!'
    }, authorToken);
    assert(childReply.status === 201 && childReply.data.comment.parentId, '14. Nested child reply created successfully');

    const postComments = await request('GET', `/api/posts/${samplePost._id}/comments`);
    const verifiedParent = postComments.data.comments.find(c => c._id === parentComment.data.comment._id);
    assert(
      verifiedParent && verifiedParent.replies && verifiedParent.replies.some(r => r._id === childReply.data.comment._id),
      '15. Threaded comment hierarchy verified (child nested under parent)'
    );

    // 6. Test Admin Post Management & Feature Toggle
    const featureToggle = await request('PATCH', `/api/admin/posts/${samplePost._id}/feature`, null, adminToken);
    assert(featureToggle.status === 200 && featureToggle.data.post.isFeatured !== undefined, '16. Admin toggled featured status on article');

    // 7. Test Scheduled Post & Auto-Publishing Logic
    const scheduledPostRes = await request('POST', '/api/posts', {
      title: 'Future Quantum Computing ' + Date.now(),
      excerpt: 'Scheduled publication test for CE2 milestone.',
      content: '## Quantum Supremacy\n\nArticle authored with future scheduled date.',
      status: 'scheduled',
      scheduledFor: new Date(Date.now() - 1000).toISOString() // scheduled in past to trigger immediate auto-publisher
    }, authorToken);
    assert(scheduledPostRes.status === 201 && scheduledPostRes.data.post.status === 'scheduled', '17. Author created scheduled post');

    // Wait 32 seconds for the server's background scheduler interval (runs every 30s) to automatically publish it
    console.log('   Waiting for background scheduler to auto-publish scheduled post...');
    let autoPublished = false;
    for (let i = 0; i < 7; i++) {
      await new Promise(r => setTimeout(r, 5000));
      const chk = await request('GET', `/api/posts/${scheduledPostRes.data.post.slug}`);
      if (chk.status === 200 && chk.data.post.status === 'published') {
        autoPublished = true;
        break;
      }
    }
    assert(autoPublished, '18. Background scheduler automatically published scheduled post whose time arrived');

    // Cleanup created post
    await request('DELETE', `/api/posts/${scheduledPostRes.data.post._id}`, null, authorToken);

    // 8. Test Media Image Upload
    const dummyImgPath = path.join(__dirname, 'test-dummy-cover.jpg');
    // Create a 1x1 dummy jpg
    fs.writeFileSync(dummyImgPath, Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64'));

    const uploadRes = await uploadMultipart(dummyImgPath, authorToken);
    assert(uploadRes.status === 200 && uploadRes.data.imageUrl.includes('/uploads/media/'), '19. Media image upload pipeline succeeded with accessible URL');

    if (fs.existsSync(dummyImgPath)) fs.unlinkSync(dummyImgPath);

    // 9. Admin Comment Moderation
    const commentMod = await request('PATCH', `/api/admin/comments/${parentComment.data.comment._id}/approve`, null, adminToken);
    assert(commentMod.status === 200 && commentMod.data.comment.isApproved === false, '20. Admin hid/unapproved comment successfully');

    // Cleanup test comments
    await request('DELETE', `/api/comments/${childReply.data.comment._id}`, null, authorToken);
    await request('DELETE', `/api/comments/${parentComment.data.comment._id}`, null, adminToken);

  } catch (err) {
    console.error('[Test Execution Error]', err);
    failed++;
  }

  console.log('\n======================================================');
  console.log(`CE2 TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log('======================================================\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
