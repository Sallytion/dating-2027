// Dating 2027 engine: question flow, interest inference and one-time matching.
// Pure JavaScript with no dependencies, so the server and the browser demo
// run exactly the same logic.

import { TAGS, QUESTIONS, FIRST_QUESTION, LAST_QUESTION, CORE_QUESTIONS, TOTAL_QUESTIONS } from './graph.js?v=dev';
import { kmBetween, distanceOk, roughDistance, DISTANCE_PREFS, knownPlace } from './places.js?v=dev';

export { kmBetween, roughDistance, DISTANCE_PREFS, knownPlace };

export { TAGS, QUESTIONS, TOTAL_QUESTIONS };

export const MIN_AGE = 16;
export const ADULT_AGE = 18;
export const POOLS = Object.freeze({ UNDER_18: 'under18', ADULT: 'adult' });

// ---------- age ----------

/** Whole years between a YYYY-MM-DD birth date and `on` (a Date). */
export function ageOn(dob, on = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dob || ''));
  if (!m) return NaN;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  const born = new Date(Date.UTC(y, mo - 1, d));
  if (born.getUTCFullYear() !== y || born.getUTCMonth() !== mo - 1 || born.getUTCDate() !== d) return NaN;
  let age = on.getUTCFullYear() - y;
  const beforeBirthday = on.getUTCMonth() < mo - 1 || (on.getUTCMonth() === mo - 1 && on.getUTCDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

/** The pool a person belongs to on a given day, or null if too young. */
export function poolFor(age) {
  if (!Number.isFinite(age) || age < MIN_AGE) return null;
  return age < ADULT_AGE ? POOLS.UNDER_18 : POOLS.ADULT;
}

// ---------- question flow ----------

/**
 * Work out the next question from the answers so far.
 * answers: { [questionId]: string[] } (option ids)
 * Order: the "worlds" question, then the follow-ups each answer unlocks,
 * then shared questions until everyone has answered TOTAL_QUESTIONS - 1,
 * then the rhythm question last. Everyone answers exactly TOTAL_QUESTIONS.
 * Returns { id, ...question } or null when done.
 */
export function nextQuestion(answers = {}) {
  const queue = [FIRST_QUESTION];
  const seen = new Set();
  let asked = 0;
  while (queue.length) {
    const id = queue.shift();
    if (seen.has(id) || !QUESTIONS[id]) continue;
    seen.add(id);
    const picked = answers[id];
    if (!picked || !picked.length) return { id, ...QUESTIONS[id] };
    asked++;
    for (const optId of picked) {
      const opt = QUESTIONS[id].options.find((o) => o.id === optId);
      if (opt?.follow) queue.push(...opt.follow);
    }
  }
  for (const id of CORE_QUESTIONS) {
    if (asked >= TOTAL_QUESTIONS - 1) break;
    if (!answers[id]?.length) return { id, ...QUESTIONS[id] };
    asked++;
  }
  if (!answers[LAST_QUESTION]?.length) return { id: LAST_QUESTION, ...QUESTIONS[LAST_QUESTION] };
  return null;
}

/** Check answers against the graph. Returns a list of problems (empty = fine). */
export function validateAnswers(answers) {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return ['answers missing'];
  const problems = [];
  // replay the flow with these answers: every answer must be one the flow asked
  const asked = {};
  for (let i = 0; i < 40; i++) {
    const q = nextQuestion(asked);
    if (!q) break;
    const picked = answers[q.id];
    if (!Array.isArray(picked) || !picked.length) { problems.push('flow not finished'); return problems; }
    const max = q.kind === 'multi' ? q.max : 1;
    const min = q.kind === 'multi' ? q.min : 1;
    if (picked.length < min || picked.length > max) problems.push(`${q.id} needs ${min}-${max} picks`);
    if (new Set(picked).size !== picked.length) problems.push(`${q.id} repeats a pick`);
    for (const p of picked) if (!q.options.some((o) => o.id === p)) problems.push(`${q.id} has unknown option ${p}`);
    asked[q.id] = picked;
  }
  for (const qid of Object.keys(answers)) if (!(qid in asked)) problems.push(`${qid} was not asked`);
  return problems;
}

// ---------- inference ----------

const PARENT_DECAY = 0.55; // how much a tag's weight flows up to its parents

/**
 * Turn answers into a weighted interest profile.
 * Direct tags come from options; parents inherit a decayed share, so
 * "Superman" also lifts "superheroes", "action", "comics" and "books".
 * Returns { weights: {tag: w}, items: [optionIds], top: [{tag,label,w}] }.
 */
export function inferProfile(answers) {
  const weights = {};
  const items = [];
  const add = (tag, w, depth = 0) => {
    if (!TAGS[tag] || w < 0.02 || depth > 6) return;
    weights[tag] = (weights[tag] || 0) + w;
    for (const p of TAGS[tag].parents) add(p, w * PARENT_DECAY, depth + 1);
  };
  for (const [qid, picked] of Object.entries(answers || {})) {
    const q = QUESTIONS[qid];
    if (!q) continue;
    // a single pick says more than one of three picks
    const share = q.kind === 'multi' ? 1 / Math.sqrt(picked.length || 1) : 1;
    for (const p of picked) {
      const opt = q.options.find((o) => o.id === p);
      if (!opt) continue;
      items.push(`${qid}:${p}`);
      for (const [tag, w] of Object.entries(opt.tags)) add(tag, w * share);
    }
  }
  // normalise to a max of 1
  const max = Math.max(0, ...Object.values(weights));
  if (max > 0) for (const k of Object.keys(weights)) weights[k] = +(weights[k] / max).toFixed(4);
  const top = Object.entries(weights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([tag, w]) => ({ tag, label: TAGS[tag].label, w }));
  return { weights, items, top };
}

// Only questions about specific things (films, shows, artists, dishes) make good suggestions.
const SUGGEST_FROM = ['movies', 'shows', 'superhero_followup', 'scifi_followup', 'anime_followup', 'music', 'signature_dish', 'dish_out'];

/** Things to suggest from a profile, e.g. liked Avengers -> try Superman. */
export function suggestionsFor(profile, limit = 4) {
  const picked = new Set(profile.items);
  const out = [];
  for (const qid of SUGGEST_FROM) {
    const q = QUESTIONS[qid];
    for (const opt of q.options) {
      if (picked.has(`${qid}:${opt.id}`)) continue;
      let score = 0;
      for (const [tag, w] of Object.entries(opt.tags)) score += (profile.weights[tag] || 0) * w;
      if (score > 0) out.push({ label: opt.label, score });
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.label);
}

// ---------- compatibility ----------

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const [k, v] of Object.entries(a)) { na += v * v; if (b[k]) dot += v * b[k]; }
  for (const v of Object.values(b)) nb += v * v;
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

/** 0..100 score plus the shared things that explain it. */
export function compatibility(pa, pb) {
  // square root spreads the scores out so 0.36 cosine reads as 60% in sync
  const base = Math.sqrt(cosine(pa.weights, pb.weights));
  const sharedItems = pa.items.filter((i) => pb.items.includes(i) && !i.startsWith('worlds:'));
  const bonus = Math.min(0.15, sharedItems.length * 0.04);
  const score = Math.round(Math.min(1, base + bonus) * 100);
  const why = Object.keys(pa.weights)
    .filter((t) => pb.weights[t] && !['screen', 'food', 'music', 'sports', 'gaming'].includes(t))
    .map((t) => [t, Math.min(pa.weights[t], pb.weights[t])])
    .sort((x, y) => y[1] - x[1])
    .slice(0, 5)
    .map(([t]) => TAGS[t].label);
  return { score, why };
}

// ---------- eligibility (the safety-critical part) ----------

/**
 * Can these two people be matched with each other on `on`?
 * Rules, all checked here so no caller can skip them:
 *  - both at least 16 on the match day
 *  - same pool: under-18s only with under-18s, adults only with adults
 *  - each one's age-gap setting allows the other (and never across the pool line)
 *  - each one's "looking for" allows the other's gender
 *  - the distance between their cities suits both people's distance choice
 *  - neither has blocked or reported the other
 */
export function canMatch(a, b, on = new Date(), opts = {}) {
  if (!a || !b || a.id === b.id) return false;
  const ageA = ageOn(a.dob, on), ageB = ageOn(b.dob, on);
  const poolA = poolFor(ageA), poolB = poolFor(ageB);
  if (!poolA || !poolB) return false;
  if (poolA !== poolB) return false;
  if (poolA === POOLS.UNDER_18 && opts.under18Enabled === false) return false;
  if (!gapOk(a, ageA, ageB) || !gapOk(b, ageB, ageA)) return false;
  if (!seeks(a, b) || !seeks(b, a)) return false;
  const km = kmBetween(a.city, b.city);
  if (!distanceOk(a.distance, km) || !distanceOk(b.distance, km)) return false;
  if (a.blocked?.includes(b.id) || b.blocked?.includes(a.id)) return false;
  return true;
}

function gapOk(p, own, other) {
  const younger = Number.isFinite(p.gap?.younger) ? p.gap.younger : 3;
  const older = Number.isFinite(p.gap?.older) ? p.gap.older : 3;
  return other >= own - younger && other <= own + older;
}

function seeks(p, other) {
  const want = p.lookingFor;
  if (!want || !want.length || want.includes('anyone')) return true;
  return want.includes(other.gender);
}

// ---------- one-time matching ----------

/**
 * Pair people once. Builds every allowed pair (inside each pool only),
 * scores it, then picks the best pairs greedily so each person gets at
 * most one match. Deterministic for the same input.
 * Returns { pairs: [{a, b, score, why, pool}], unmatched: [ids] }.
 */
export function runMatching(people, on = new Date(), opts = {}) {
  const minScore = opts.minScore ?? 50;
  const byPool = { [POOLS.UNDER_18]: [], [POOLS.ADULT]: [] };
  for (const p of people) {
    const pool = poolFor(ageOn(p.dob, on));
    if (pool) byPool[pool].push(p);
  }
  const pairs = [];
  const matched = new Set();
  for (const [pool, list] of Object.entries(byPool)) {
    if (pool === POOLS.UNDER_18 && opts.under18Enabled === false) continue;
    const edges = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (!canMatch(a, b, on, opts)) continue;
        const c = compatibility(a.profile, b.profile);
        if (c.score >= minScore) edges.push({ a: a.id, b: b.id, ...c, pool });
      }
    }
    edges.sort((x, y) => y.score - x.score || (x.a + x.b < y.a + y.b ? -1 : 1));
    for (const e of edges) {
      if (matched.has(e.a) || matched.has(e.b)) continue;
      matched.add(e.a); matched.add(e.b);
      pairs.push(e);
    }
  }
  const unmatched = people.map((p) => p.id).filter((id) => !matched.has(id));
  return { pairs, unmatched };
}
