import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';
import { Store } from '../store.js';
import { nextQuestion } from '../../shared/engine.js';

const ON = new Date(Date.UTC(2027, 1, 14));
const ADMIN = 'x'.repeat(32);
let srv, base, app;

const answers = (pick) => { const a = {}; for (let q = nextQuestion(a); q; q = nextQuestion(a)) a[q.id] = q.options.slice(0, q.kind === 'multi' ? q.min : 1).map((o) => o.id); return a; };
const call = async (method, path, body, token) => {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
};
const join = (name, dob, extra = {}) => call('POST', '/api/join', { name, dob, gender: 'woman', lookingFor: ['anyone'], gap: { younger: 50, older: 50 }, city: 'Jaipur', distance: 'anywhere', contact: '@insta', answers: answers(), ...extra });

before(async () => {
  app = createApp({ store: new Store(null), adminToken: ADMIN, under18Enabled: true, now: () => ON });
  srv = app.server();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${srv.address().port}`;
});
after(() => srv.close());

test('under 16 is refused', async () => {
  const r = await join('Kid', '2012-01-01');
  assert.equal(r.status, 403);
});

test('under-18 sign-ups never store contact details', async () => {
  const r = await join('Teen', '2010-03-01');
  assert.equal(r.status, 201);
  assert.equal(app.store.person(r.body.id).contact, undefined);
});

test('sign-up needs a city and a distance choice', async () => {
  assert.equal((await join('NoCity', '1995-01-01', { city: '' })).status, 400);
  assert.equal((await join('NoPref', '1995-01-01', { distance: 'moon' })).status, 400);
});

test('match day keeps pools apart and only adults can share contact', async () => {
  const t1 = await join('Teen A', '2010-01-01');
  const t2 = await join('Teen B', '2009-09-01');
  const a1 = await join('Adult A', '1999-01-01');
  const a2 = await join('Adult B', '1998-01-01');
  assert.equal((await call('POST', '/api/admin/run-match', {}, 'wrong-token-wrong-token-wrong')).status, 401);
  const run = await call('POST', '/api/admin/run-match', {}, ADMIN);
  assert.equal(run.status, 200);
  assert.equal((await call('POST', '/api/admin/run-match', {}, ADMIN)).status, 409);

  const ages = {};
  for (const p of app.store.people()) ages[p.id] = p.dob < '2009-02-14' ? 'adult' : 'under18';
  for (const pr of app.store.matchRun().pairs) assert.equal(ages[pr.a], ages[pr.b]);

  const teenMe = await call('GET', '/api/me', null, t1.body.token);
  assert.ok(app.store.matchRun().pairs.some((pr) => pr.pool === 'under18'), 'teens matched with each other');
  if (teenMe.body.match) {
    assert.equal(teenMe.body.match.contact, null);
    assert.equal(teenMe.body.match.city, undefined);
    assert.equal(teenMe.body.match.distance, undefined);
    assert.equal(teenMe.body.match.canShareContact, false);
  }
  assert.equal((await call('POST', '/api/hello', {}, t1.body.token)).status, 403);

  await call('POST', '/api/hello', {}, a1.body.token);
  await call('POST', '/api/hello', {}, a2.body.token);
  const adultMe = await call('GET', '/api/me', null, a1.body.token);
  assert.equal(adultMe.body.match.name, 'Adult B');
  assert.equal(adultMe.body.match.city, undefined, 'no city shown to a match');
  assert.equal(adultMe.body.match.distance, 'Same city');
  assert.ok(!JSON.stringify(adultMe.body.match).includes('Jaipur'));
  assert.equal(adultMe.body.match.contact, '@insta');
});

test('under-18 pool switched off refuses under-18 sign-ups', async () => {
  const off = createApp({ store: new Store(null), adminToken: ADMIN, under18Enabled: false, now: () => ON });
  const s = off.server(); await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const r = await fetch(`http://127.0.0.1:${s.address().port}/api/join`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'T', dob: '2010-01-01', gender: 'man', lookingFor: ['anyone'], gap: { younger: 1, older: 1 }, answers: answers() }) });
  assert.equal(r.status, 403);
  s.close();
});
