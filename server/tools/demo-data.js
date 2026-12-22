// Sample adults for the public demo. No under-18 sample profiles are ever made.
import { writeFileSync, mkdirSync } from 'node:fs';
import { rng, randomPerson } from './random-people.js';

const NAMES = ['Aanya', 'Kabir', 'Meher', 'Arjun', 'Ishita', 'Rohan', 'Zoya', 'Vihaan', 'Tara', 'Dev', 'Naina', 'Kian', 'Riya', 'Aarav', 'Sana', 'Neel', 'Myra', 'Ayaan', 'Diya', 'Reyansh', 'Anika', 'Veer', 'Kiara', 'Ishaan'];
const CITIES = ['Jaipur', 'Mumbai', 'Bengaluru', 'Delhi', 'Pune', 'Kota', 'Hyderabad', 'Chennai'];
const on = new Date();
const r = rng(2027);
const people = NAMES.map((name, i) => {
  const p = randomPerson(i, r, on, [19, 38]);
  return { id: 'demo' + i, name, dob: p.dob, gender: p.gender, lookingFor: ['anyone'], gap: { younger: 10, older: 10 }, city: CITIES[i % CITIES.length], distance: 'anywhere', answers: p.answers, blocked: [] };
});
const out = new URL('../../frontend/demo/people.json', import.meta.url).pathname;
mkdirSync(new URL('../../frontend/demo/', import.meta.url).pathname, { recursive: true });
writeFileSync(out, JSON.stringify(people, null, 1));
console.log(`wrote ${people.length} sample adults to frontend/demo/people.json`);
