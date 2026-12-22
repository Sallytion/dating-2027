// The site's data layer. With an API address set in config.js it talks to
// your server; without one it runs the same engine in the browser against
// sample adults, so the public demo works with no backend.
import { API_BASE } from './config.js';
import { nextQuestion, validateAnswers, inferProfile, suggestionsFor, runMatching, ageOn, poolFor, POOLS, MIN_AGE, kmBetween, roughDistance } from '../shared/engine.js';

// ?demo on the address runs the in-browser preview even when a server is set.
const forceDemo = new URLSearchParams(location.search).has('demo');
const live = !!API_BASE && !forceDemo;
export const mode = live ? 'live' : 'demo';

async function api(path, body, token) {
  const r = await fetch(API_BASE + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'Something went wrong.'), { status: r.status, data });
  return data;
}

export async function flow(answers) {
  if (live) return api('/api/flow', { answers });
  const q = nextQuestion(answers);
  if (q) return { question: q };
  const p = inferProfile(answers);
  return { done: true, top: p.top.map((t) => t.label), tryNext: suggestionsFor(p) };
}

export async function join(form) {
  if (live) return api('/api/join', form);
  const age = ageOn(form.dob, new Date());
  if (!(age >= MIN_AGE)) throw new Error(`Dating 2027 is for people aged ${MIN_AGE} and over.`);
  if (poolFor(age) === POOLS.UNDER_18) throw new Error('The demo only has sample adults, so there is no one in the under-18 pool to match with here.');
  const problems = validateAnswers(form.answers);
  if (problems.length) throw new Error('Some answers are missing.');
  return { id: 'you', token: 'demo', top: inferProfile(form.answers).top.map((t) => t.label), form };
}

// Demo only: run match day right away against the sample adults.
export async function demoMatch(form) {
  const people = await (await fetch(new URL('../demo/people.json', import.meta.url))).json();
  const all = [...people, { ...form, id: 'you', blocked: [] }].map((p) => ({ ...p, profile: inferProfile(p.answers) }));
  const { pairs } = runMatching(all, new Date(), { minScore: 0, under18Enabled: false });
  const pair = pairs.find((p) => p.a === 'you' || p.b === 'you');
  if (!pair) return null;
  const other = all.find((p) => p.id === (pair.a === 'you' ? pair.b : pair.a));
  return { name: other.name, age: ageOn(other.dob, new Date()), distance: roughDistance(kmBetween(form.city, other.city)), score: pair.score, why: pair.why, seed: other.id };
}

export async function me(token) { return api('/api/me', null, token); }
export async function hello(token) { return api('/api/hello', {}, token); }
export async function block(token, targetId) { return api('/api/block', { targetId }, token); }
export async function report(token, targetId, reason) { return api('/api/report', { targetId, reason }, token); }
