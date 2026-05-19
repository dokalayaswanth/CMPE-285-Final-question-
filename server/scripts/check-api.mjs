/**
 * AniVote API smoke test. Requires the server running on port 3001.
 * Usage: npm run check:api
 */
const BASE = process.env.API_BASE ?? 'http://localhost:3001';
const SESSION = `check-${Date.now()}`;

let passed = 0;
let failed = 0;

function ok(label) {
  passed += 1;
  console.log(`  ✓ ${label}`);
}

function fail(label, detail) {
  failed += 1;
  console.error(`  ✗ ${label}${detail ? `: ${detail}` : ''}`);
}

async function request(path, init) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  let body = null;
  const text = await res.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return { res, body };
}

async function main() {
  console.log(`AniVote API check → ${BASE}\n`);

  try {
    const health = await request('/api/health');
    if (health.res.ok && health.body?.ok) {
      ok(`GET /api/health (${health.body.items} items in DB)`);
    } else {
      fail('GET /api/health', health.res.status);
    }
  } catch (e) {
    fail('GET /api/health', e.message);
    console.error('\nStart the server first: npm run dev (or cd server && npm run dev)\n');
    process.exit(1);
  }

  const { res: itemsRes, body: items } = await request('/api/items');
  if (!itemsRes.ok || !Array.isArray(items)) {
    fail('GET /api/items', itemsRes.status);
  } else if (items.length < 100) {
    fail('GET /api/items', `expected ≥100 items, got ${items.length}`);
  } else {
    ok(`GET /api/items returns ${items.length} items`);
  }

  const first10 = (items ?? []).slice(0, 10);
  let titlesOk = true;
  let postersOk = true;
  for (const item of first10) {
    if (!item?.name || item.name.length < 2) titlesOk = false;
    if (!item?.image_url?.startsWith('https://')) postersOk = false;
  }
  if (titlesOk) ok('First 10 items have real anime titles');
  else fail('First 10 items have real anime titles');

  if (postersOk) ok('First 10 items have HTTPS poster URLs');
  else fail('First 10 items have HTTPS poster URLs');

  const testItemId = items?.[0]?.id ?? 'anime-5114';

  const badVote = await request('/api/vote', {
    method: 'POST',
    body: JSON.stringify({ itemId: 'not-real', choice: 'yes', sessionId: SESSION }),
  });
  if (badVote.res.status === 400) ok('POST /api/vote rejects invalid itemId (400)');
  else fail('POST /api/vote rejects invalid itemId', badVote.res.status);

  const voteYes = await request('/api/vote', {
    method: 'POST',
    body: JSON.stringify({ itemId: testItemId, choice: 'yes', sessionId: SESSION }),
  });
  if (voteYes.res.ok) ok('POST /api/vote (yes)');
  else fail('POST /api/vote (yes)', voteYes.res.status);

  const voteNo = await request('/api/vote', {
    method: 'POST',
    body: JSON.stringify({ itemId: testItemId, choice: 'no', sessionId: SESSION }),
  });
  if (voteNo.res.ok) ok('POST /api/vote upsert (no)');
  else fail('POST /api/vote upsert (no)', voteNo.res.status);

  const resultsFetch = await request('/api/results');
  if (!resultsFetch.res.ok || !Array.isArray(resultsFetch.body)) {
    fail('GET /api/results', resultsFetch.res.status);
  } else {
    ok(`GET /api/results (${resultsFetch.body.length} rows)`);
  }
  const resultsList = resultsFetch.body;
  const myVotes = await request(`/api/my-votes/${encodeURIComponent(SESSION)}`);
  const voteList = myVotes.body?.votes;
  const myRow = Array.isArray(voteList) ? voteList.find((v) => v.itemId === testItemId) : null;

  if (
    myVotes.res.ok &&
    myVotes.body?.sessionId === SESSION &&
    Array.isArray(voteList) &&
    voteList.length === 1 &&
    myRow?.choice === 'no' &&
    myRow?.name
  ) {
    ok('Duplicate vote upserts (1 session vote, choice updated to no)');
    ok(`GET /api/my-votes/:sessionId (${voteList.length} vote with item details)`);
  } else {
    fail(
      'Duplicate vote upserts / my-votes',
      myRow ? `votes=${voteList?.length} choice=${myRow?.choice}` : myVotes.res.status
    );
  }

  const del = await request('/api/vote', {
    method: 'DELETE',
    body: JSON.stringify({ itemId: testItemId, sessionId: SESSION }),
  });
  if (del.res.ok) ok('DELETE /api/vote (undo)');
  else fail('DELETE /api/vote', del.res.status);

  const analytics = await request('/api/analytics');
  if (analytics.res.ok && typeof analytics.body?.total_votes === 'number') {
    ok('GET /api/analytics');
  } else {
    fail('GET /api/analytics', analytics.res.status);
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
  console.log('\nAll API checks passed.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
