// Dating 2027 API. Plain Node (22+), no dependencies.
// All profile building and matching happens here, on your server.

import { createServer } from 'node:http';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import {
  nextQuestion, validateAnswers, inferProfile, suggestionsFor, compatibility,
  canMatch, runMatching, ageOn, poolFor, POOLS, MIN_AGE, kmBetween, roughDistance, DISTANCE_PREFS,
} from '../shared/engine.js';
import { Store } from './store.js';

const GENDERS = ['woman', 'man', 'nonbinary'];
const LOOKING = ['woman', 'man', 'nonbinary', 'anyone'];
const MAX_BODY = 32 * 1024;

const hash = (t) => createHash('sha256').update(t).digest('hex');
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

export function createApp(config) {
  const cfg = {
    under18Enabled: false,
    allowedOrigins: [],
    adminToken: '',
    now: () => new Date(),
    ...config,
  };
  const store = config.store || new Store(cfg.dataFile);
  const hits = new Map();

  const send = (res, code, body, origin) => {
    const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
    if (origin && cfg.allowedOrigins.includes(origin)) {
      headers['access-control-allow-origin'] = origin;
      headers['vary'] = 'Origin';
      headers['access-control-allow-headers'] = 'content-type, authorization';
      headers['access-control-allow-methods'] = 'GET, POST, OPTIONS';
    }
    res.writeHead(code, headers);
    res.end(code === 204 ? '' : JSON.stringify(body));
  };

  const readJson = (req) => new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks)) : {}); } catch { reject(Object.assign(new Error('bad json'), { code: 400 })); } });
    req.on('error', reject);
  });

  const limited = (req, key, max) => {
    const ip = req.socket.remoteAddress + ':' + key;
    const now = Date.now(); const w = hits.get(ip) || [];
    const recent = w.filter((t) => now - t < 60_000); recent.push(now); hits.set(ip, recent);
    return recent.length > max;
  };

  const me = (req) => {
    const m = /^Bearer ([A-Za-z0-9_-]{20,})$/.exec(req.headers.authorization || '');
    return m ? store.byTokenHash(hash(m[1])) : null;
  };

  const isAdmin = (req) => {
    const t = (req.headers.authorization || '').replace(/^Bearer /, '');
    if (!cfg.adminToken || t.length !== cfg.adminToken.length) return false;
    return timingSafeEqual(Buffer.from(t), Buffer.from(cfg.adminToken));
  };

  // What one person may see of another. Nobody's city is ever shown.
  // Adults see a rounded distance; under-18s see no location at all.
  const publicView = (p, on, viewer) => {
    const age = ageOn(p.dob, on);
    const adults = viewer && poolFor(age) === POOLS.ADULT && poolFor(ageOn(viewer.dob, on)) === POOLS.ADULT;
    return {
      id: p.id, name: p.name, age, avatarSeed: p.avatarSeed,
      distance: adults ? roughDistance(kmBetween(p.city, viewer.city)) : undefined,
      top: p.profile.top.slice(0, 6).map((t) => t.label),
    };
  };

  const routes = {
    'GET /api/health': async () => [200, { ok: true, under18Pool: cfg.under18Enabled }],

    'POST /api/flow': async (req) => {
      if (limited(req, 'flow', 240)) return [429, { error: 'Slow down a little.' }];
      const { answers = {} } = await readJson(req);
      const q = nextQuestion(answers);
      if (q) return [200, { question: { id: q.id, kind: q.kind, prompt: q.prompt, hint: q.hint, min: q.min, max: q.max, style: q.style, options: q.options.map((o) => ({ id: o.id, label: o.label })) } }];
      const problems = validateAnswers(answers);
      if (problems.length) return [400, { error: 'answers', problems }];
      const profile = inferProfile(answers);
      return [200, { done: true, top: profile.top.map((t) => t.label), tryNext: suggestionsFor(profile) }];
    },

    'POST /api/join': async (req) => {
      if (limited(req, 'join', 10)) return [429, { error: 'Too many sign-ups from here. Try again in a minute.' }];
      const b = await readJson(req);
      const on = cfg.now();
      const age = ageOn(b.dob, on);
      if (!Number.isFinite(age)) return [400, { error: 'Enter your date of birth as YYYY-MM-DD.' }];
      if (age < MIN_AGE) return [403, { error: `Dating 2027 is for people aged ${MIN_AGE} and over.` }];
      const pool = poolFor(age);
      if (pool === POOLS.UNDER_18 && !cfg.under18Enabled) return [403, { error: 'Sign-ups for under-18s are not open yet.' }];
      const name = clean(b.name, 40);
      if (!name) return [400, { error: 'Add a first name.' }];
      if (!GENDERS.includes(b.gender)) return [400, { error: 'Pick a gender.' }];
      const lookingFor = Array.isArray(b.lookingFor) ? b.lookingFor.filter((g) => LOOKING.includes(g)) : [];
      if (!lookingFor.length) return [400, { error: 'Pick who you would like to meet.' }];
      const younger = Math.max(0, Math.min(60, Math.floor(+b.gap?.younger)));
      const older = Math.max(0, Math.min(60, Math.floor(+b.gap?.older)));
      if (!Number.isFinite(younger) || !Number.isFinite(older)) return [400, { error: 'Set the age gap you are fine with.' }];
      const city = clean(b.city, 60);
      if (!city) return [400, { error: 'Add your city or area.' }];
      if (!Object.hasOwn(DISTANCE_PREFS, b.distance)) return [400, { error: 'Pick nearby or long distance.' }];
      const problems = validateAnswers(b.answers);
      if (problems.length) return [400, { error: 'answers', problems }];
      const token = randomBytes(24).toString('base64url');
      const person = {
        id: randomBytes(8).toString('hex'),
        tokenHash: hash(token),
        name, dob: b.dob, gender: b.gender, lookingFor,
        gap: { younger, older },
        // city or area only (no address, no GPS), used for distance and never shown
        city, distance: b.distance,
        // never store contact details for under-18s
        contact: pool === POOLS.ADULT ? clean(b.contact, 120) : undefined,
        answers: b.answers,
        profile: inferProfile(b.answers),
        avatarSeed: randomBytes(6).toString('hex'),
        blocked: [], hello: false,
        joinedAt: on.toISOString(),
      };
      store.addPerson(person);
      return [201, { id: person.id, token, top: person.profile.top.map((t) => t.label) }];
    },

    'GET /api/me': async (req) => {
      const p = me(req); if (!p) return [401, { error: 'Sign in again.' }];
      const on = cfg.now();
      const out = { you: { ...publicView(p, on), city: p.city, distancePref: p.distance }, matchDay: store.matchRun()?.at || null, match: null };
      const pair = store.pairFor(p.id);
      if (pair) {
        const other = store.person(pair.a === p.id ? pair.b : pair.a);
        // re-check every rule at read time, not only when matching ran
        if (other && canMatch(p, other, on, cfg)) {
          const pool = poolFor(ageOn(p.dob, on));
          const both = p.hello && other.hello && pool === POOLS.ADULT;
          out.match = { ...publicView(other, on, p), score: pair.score, why: pair.why, youSaidHello: !!p.hello, contact: both ? other.contact || null : null, canShareContact: pool === POOLS.ADULT };
        }
      }
      return [200, out];
    },

    'POST /api/hello': async (req) => {
      const p = me(req); if (!p) return [401, { error: 'Sign in again.' }];
      if (poolFor(ageOn(p.dob, cfg.now())) !== POOLS.ADULT) return [403, { error: 'Contact sharing is only for adults.' }];
      store.update(p.id, { hello: true });
      return [200, { ok: true }];
    },

    'POST /api/block': async (req) => {
      const p = me(req); if (!p) return [401, { error: 'Sign in again.' }];
      const { targetId } = await readJson(req);
      if (!store.person(targetId)) return [404, { error: 'Not found.' }];
      store.update(p.id, { blocked: [...new Set([...(p.blocked || []), targetId])] });
      return [200, { ok: true }];
    },

    'POST /api/report': async (req) => {
      const p = me(req); if (!p) return [401, { error: 'Sign in again.' }];
      const { targetId, reason } = await readJson(req);
      if (!store.person(targetId)) return [404, { error: 'Not found.' }];
      store.addReport({ from: p.id, about: targetId, reason: clean(reason, 500), at: cfg.now().toISOString() });
      store.update(p.id, { blocked: [...new Set([...(p.blocked || []), targetId])] });
      return [200, { ok: true }];
    },

    'POST /api/admin/run-match': async (req) => {
      if (!isAdmin(req)) return [401, { error: 'Admin only.' }];
      const { force } = await readJson(req);
      if (store.matchRun() && !force) return [409, { error: 'Match day already ran. Send {"force":true} to run it again.' }];
      const on = cfg.now();
      const result = runMatching(store.people(), on, cfg);
      store.saveMatchRun({ at: on.toISOString(), pairs: result.pairs });
      const byPool = result.pairs.reduce((m, p) => ((m[p.pool] = (m[p.pool] || 0) + 1), m), {});
      return [200, { pairs: result.pairs.length, byPool, unmatched: result.unmatched.length }];
    },

    'GET /api/admin/reports': async (req) => {
      if (!isAdmin(req)) return [401, { error: 'Admin only.' }];
      return [200, { reports: store.reports() }];
    },
  };

  const handler = async (req, res) => {
    const origin = req.headers.origin;
    if (req.method === 'OPTIONS') return send(res, 204, null, origin);
    const path = new URL(req.url, 'http://x').pathname;
    const route = routes[`${req.method} ${path}`];
    if (!route) return send(res, 404, { error: 'Not found.' }, origin);
    try {
      const [code, body] = await route(req);
      send(res, code, body, origin);
    } catch (e) {
      send(res, e.code === 413 ? 413 : e.code === 400 ? 400 : 500, { error: e.code ? e.message : 'Something went wrong.' }, origin);
      if (!e.code) console.error(e);
    }
  };

  return { handler, store, server: () => createServer(handler), cfg };
}

// (compatibility is re-exported for tests and tools)
export { compatibility };
