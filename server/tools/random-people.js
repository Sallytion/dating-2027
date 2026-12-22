// Make random people who walk the real question flow. Used by tests and demo data.
import { nextQuestion, inferProfile } from '../../shared/engine.js';

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

export function randomAnswers(r) {
  const answers = {};
  for (let q = nextQuestion(answers); q; q = nextQuestion(answers)) {
    const n = q.kind === 'multi' ? q.min + Math.floor(r() * (q.max - q.min + 1)) : 1;
    const opts = [...q.options].sort(() => r() - 0.5).slice(0, n);
    answers[q.id] = opts.map((o) => o.id);
  }
  return answers;
}

export function dobForAge(age, on, r) {
  // a birthday somewhere in the year that gives `age` on `on`
  const d = new Date(on.getTime() - (age * 365.25 + 1 + Math.floor(r() * 360)) * 864e5);
  return d.toISOString().slice(0, 10);
}

const GENDERS = ['woman', 'man', 'nonbinary'];
const CITIES = ['Jaipur', 'Kota', 'Mumbai', 'Delhi', 'Bengaluru', 'Pune', 'Somewhere small'];
const DIST = ['nearby', 'region', 'anywhere', 'anywhere'];
export function randomPerson(i, r, on, ageRange = [16, 70]) {
  const age = ageRange[0] + Math.floor(r() * (ageRange[1] - ageRange[0] + 1));
  const answers = randomAnswers(r);
  const gender = GENDERS[Math.floor(r() * 3)];
  const lf = r() < 0.3 ? ['anyone'] : [GENDERS[Math.floor(r() * 3)]];
  return {
    id: 'p' + i, name: 'Person ' + i, dob: dobForAge(age, on, r), gender, lookingFor: lf,
    city: CITIES[Math.floor(r() * CITIES.length)], distance: DIST[Math.floor(r() * DIST.length)],
    gap: { younger: Math.floor(r() * 30), older: Math.floor(r() * 30) },
    answers, profile: inferProfile(answers), blocked: [],
  };
}
