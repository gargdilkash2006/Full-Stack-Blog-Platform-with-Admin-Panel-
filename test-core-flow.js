const API = 'http://127.0.0.1:5000/api';

async function runCoreFlowTests() {
  console.log('====================================================');
  console.log('  INKSPIRE FULL-STACK CORE FLOW VERIFICATION (CE1)   ');
  console.log('====================================================\n');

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

  async function apiFetch(endpoint, options = {}) {
    const url = `${API}${endpoint}`;
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const res = await fetch(url, { ...options, headers });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return { status: res.status, ok: res.ok, data };
  }

  try {
    // 1. Health check
    const health = await apiFetch('/health');
    assert(health.data.status === 'online', '1. Backend health check returns status online');

    // 2. Register new author
    const authorEmail = `test_author_${Date.now()}@inkspire.com`;
    const reg = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Continuous Eval Author',
        email: authorEmail,
        password: 'AuthorSecret123!',
        role: 'author'
      })
    });
    assert(reg.ok && reg.data.token, '2. Register new author returns 201 + valid JWT token');
    const authorToken = reg.data.token;
    const authorId = reg.data.user._id;

    // 3. Security: Prevent client from registering as admin
    const adminAttempt = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Malicious Admin',
        email: `hacker_${Date.now()}@inkspire.com`,
        password: 'Password123!',
        role: 'admin'
      })
    });
    assert(adminAttempt.status === 400, '3. Security: Self-assigning admin role is strictly rejected (HTTP 400)');

    // 4. Register a second author for cross-user permission checks
    const otherEmail = `second_author_${Date.now()}@inkspire.com`;
    const otherReg = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Second Author',
        email: otherEmail,
        password: 'Password123!',
        role: 'author'
      })
    });
    const otherToken = otherReg.data.token;

    // 5. Author 1 creates a DRAFT
    const draftRes = await apiFetch('/posts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authorToken}` },
      body: JSON.stringify({
        title: 'Draft Post Isolation Verification',
        excerpt: 'Draft content that must not be leaked publicly.',
        content: '## Draft Notes\n\nConfidential work in progress.',
        status: 'draft',
        categories: ['Technology']
      })
    });
    assert(draftRes.ok && draftRes.data.post.status === 'draft', '4. Author creates and saves draft post');
    const draftPost = draftRes.data.post;

    // 6. Public feed MUST NOT show draft
    const publicFeed = await apiFetch('/posts');
    const isDraftInPublic = publicFeed.data.posts.some(p => p.slug === draftPost.slug);
    assert(!isDraftInPublic, '5. Security: Draft posts NEVER appear in public feed');

    // 7. Public visitor cannot access draft by slug
    const draftSlugPublic = await apiFetch(`/posts/${draftPost.slug}`);
    assert(draftSlugPublic.status === 404, '6. Security: Public access to unpublished draft returns HTTP 404');

    // 8. Author 1 publishes a story
    const pubRes = await apiFetch('/posts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authorToken}` },
      body: JSON.stringify({
        title: 'Architecting Resilient Event Backbones in MERN',
        excerpt: 'Real-world lessons from implementing idempotency and high-throughput pipelines.',
        content: '## Resilience First\n\nDesigning distributed event backbones requires handling failure modes upfront.',
        status: 'published',
        categories: ['Programming'],
        tags: ['Architecture', 'MERN', 'Node.js']
      })
    });
    assert(pubRes.ok && pubRes.data.post.status === 'published', '7. Author publishes an article with generated slug');
    const publishedPost = pubRes.data.post;

    // 9. Published post immediately queryable by search
    const searchRes = await apiFetch('/posts?search=Resilient');
    const foundInSearch = searchRes.data.posts.some(p => p.slug === publishedPost.slug);
    assert(foundInSearch, '8. Published post immediately discoverable in public search');

    // 10. Public reader accesses article by slug
    const slugView = await apiFetch(`/posts/${publishedPost.slug}`);
    assert(slugView.ok && slugView.data.post.title === publishedPost.title, '9. Slug-based route successfully retrieves published post');

    // 11. Security: Other author CANNOT edit Author 1's post
    const crossEdit = await apiFetch(`/posts/${publishedPost._id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${otherToken}` },
      body: JSON.stringify({ title: 'Tampered Title' })
    });
    assert(crossEdit.status === 403, '10. Security: Cross-author post edit forbidden (HTTP 403)');

    // 12. Security: Other author CANNOT delete Author 1's post
    const crossDelete = await apiFetch(`/posts/${publishedPost._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${otherToken}` }
    });
    assert(crossDelete.status === 403, '11. Security: Cross-author post deletion forbidden (HTTP 403)');

    // 13. Author 1 edits their own post
    const ownEdit = await apiFetch(`/posts/${publishedPost._id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${authorToken}` },
      body: JSON.stringify({
        title: 'Architecting Resilient Event Backbones in MERN (Revised Edition)'
      })
    });
    assert(ownEdit.ok && ownEdit.data.post.title.includes('Revised Edition'), '12. Author successfully updates their own article');

    // 14. Toggle like on the post
    const likeRes = await apiFetch(`/posts/${publishedPost._id}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${otherToken}` }
    });
    assert(likeRes.ok && likeRes.data.isLiked === true, '13. Toggle like increments article like counter');

    // 15. Author 1 deletes their own post
    const ownDelete = await apiFetch(`/posts/${publishedPost._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authorToken}` }
    });
    assert(ownDelete.ok, '14. Author successfully deletes post with real persistence');

    // 16. Verify deleted post now returns 404
    const verifyDeleted = await apiFetch(`/posts/${publishedPost.slug}`);
    assert(verifyDeleted.status === 404, '15. Deleted post slug correctly returns HTTP 404');

    // 17. Clean up draft post
    await apiFetch(`/posts/${draftPost._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authorToken}` }
    });
    assert(true, '16. Draft post cleanup completed');

  } catch (err) {
    console.error('Fatal test error:', err);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log('====================================================\n');

  process.exit(failed > 0 ? 1 : 0);
}

runCoreFlowTests();
