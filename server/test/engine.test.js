import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, kmBetween, roughDistance, ageOn, poolFor, POOLS, nextQuestion, validateAnswers, inferProfile, canMatch, runMatching, suggestionsFor } from '../../shared/engine.js';
import { rng, randomPerson } from '../tools/random-people.js';

const ON = new Date(Date.UTC(2027, 1, 14));

test('ageOn counts whole years and handles birthdays', () => {
  assert.equal(ageOn('2010-02-14', ON), 17);
  assert.equal(ageOn('2009-02-14', ON), 18); // 18th birthday is match day
  assert.equal(ageOn('2009-02-15', ON), 17); // one day short of 18
  assert.equal(ageOn('2011-02-15', ON), 15);
  assert.ok(Number.isNaN(ageOn('2009-02-30', ON)));
  assert.ok(Number.isNaN(ageOn('nonsense', ON)));
});

test('pools: under 16 is nobody, 16-17 under-18, 18+ adult', () => {
  assert.equal(poolFor(15), null);
  assert.equal(poolFor(16), POOLS.UNDER_18);
  assert.equal(poolFor(17), POOLS.UNDER_18);
  assert.equal(poolFor(18), POOLS.ADULT);
  assert.equal(poolFor(90), POOLS.ADULT);
});

const base = (id, dob, extra = {}) => ({ id, dob, city: 'Jaipur', distance: 'anywhere', gender: 'woman', lookingFor: ['anyone'], gap: { younger: 60, older: 60 }, blocked: [], ...extra });

test('a 17-year-old and an 18-year-old can never match, whatever their settings', () => {
  const a = base('a', '2009-06-01'); // 17
  const b = base('b', '2009-01-01'); // 18
  assert.equal(canMatch(a, b, ON), false);
  assert.equal(canMatch(b, a, ON), false);
});

test('two under-18s can match; an under-18 and any adult cannot', () => {
  const t1 = base('t1', '2010-05-01'), t2 = base('t2', '2009-08-01');
  assert.equal(canMatch(t1, t2, ON), true);
  for (const dob of ['2008-01-01', '1990-01-01', '1950-01-01']) assert.equal(canMatch(t1, base('x', dob), ON), false);
});

test('under-18 pool switched off means no under-18 matches at all', () => {
  const t1 = base('t1', '2010-05-01'), t2 = base('t2', '2009-08-01');
  assert.equal(canMatch(t1, t2, ON, { under18Enabled: false }), false);
});

test('turning 18 before match day moves someone to the adult pool', () => {
  const nowSeventeen = base('a', '2009-02-10'); // 18 by Feb 14 2027
  const teen = base('b', '2010-01-01');
  assert.equal(canMatch(nowSeventeen, teen, new Date(Date.UTC(2027, 1, 1))), true); // both 17 on Feb 1
  assert.equal(canMatch(nowSeventeen, teen, ON), false); // not on match day
});

test('each side\'s age-gap setting is respected both ways', () => {
  const a = base('a', '2000-01-01', { gap: { younger: 2, older: 2 } }); // 27
  const b = base('b', '1996-01-01'); // 31, fine with anything
  assert.equal(canMatch(a, b, ON), false);
  assert.equal(canMatch(a, base('c', '1998-06-01'), ON), true); // 28
});

test('block stops a match', () => {
  const a = base('a', '1995-01-01', { blocked: ['b'] }), b = base('b', '1996-01-01');
  assert.equal(canMatch(a, b, ON), false);
});

test('Avengers branches to the superhero follow-up; cooking branches to a signature dish', () => {
  const ans = { worlds: ['movies', 'food'] };
  assert.equal(nextQuestion(ans).id, 'movies');
  ans.movies = ['avengers'];
  assert.equal(nextQuestion(ans).id, 'shows');
  ans.shows = ['friends'];
  assert.equal(nextQuestion(ans).id, 'food_mode');
  ans.food_mode = ['cook'];
  assert.equal(nextQuestion(ans).id, 'superhero_followup');
  ans.superhero_followup = ['superman'];
  assert.equal(nextQuestion(ans).id, 'signature_dish');
  ans.signature_dish = ['biryani'];
  // 6 answered so far; shared questions fill up to 9, then rhythm makes 10
  for (const id of ['first_date', 'sunday', 'laugh']) { assert.equal(nextQuestion(ans).id, id); ans[id] = [QUESTIONS[id].options[0].id]; }
  assert.equal(nextQuestion(ans).id, 'rhythm');
  ans.rhythm = ['night'];
  assert.equal(Object.keys(ans).length, 10);
  assert.equal(nextQuestion(ans), null);
  assert.deepEqual(validateAnswers(ans), []);
  const p = inferProfile(ans);
  for (const t of ['superheroes', 'action', 'comics', 'cooking', 'north_indian', 'night_owl']) assert.ok(p.weights[t] > 0, t);
  assert.ok(suggestionsFor(p).length > 0);
});

test('answers to questions that were never asked are rejected', () => {
  const bad = { worlds: ['music', 'games'], music: ['divine'], games: ['cozy'], first_date: ['coffee'], sunday: ['brunch'], laugh: ['memes'], pets: ['dogs'], trip_style: ['plans'], party_role: ['dance'], give_time: ['rest'], signature_dish: ['cake'], rhythm: ['night'] };
  assert.ok(validateAnswers(bad).some((p) => p.includes('signature_dish was not asked')));
});

test('fuzz: 40 random crowds never produce a pair across the 18 line', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const r = rng(seed);
    const people = Array.from({ length: 120 }, (_, i) => randomPerson(i, r, ON, [14, 70]));
    const { pairs } = runMatching(people, ON, { under18Enabled: true, minScore: 0 });
    const byId = Object.fromEntries(people.map((p) => [p.id, p]));
    const seen = new Set();
    for (const pr of pairs) {
      const a = byId[pr.a], b = byId[pr.b];
      const ageA = ageOn(a.dob, ON), ageB = ageOn(b.dob, ON);
      assert.ok(ageA >= 16 && ageB >= 16, 'both 16+');
      assert.equal(ageA < 18, ageB < 18, `seed ${seed}: ${ageA} with ${ageB}`);
      assert.ok(!seen.has(a.id) && !seen.has(b.id), 'one match each');
      seen.add(a.id); seen.add(b.id);
      assert.ok(canMatch(a, b, ON));
    }
    assert.ok(pairs.length > 0, 'crowd produced matches');
  }
});

test('distance: both people\'s choices must fit, unknown places only match "anywhere" or the same name', () => {
  assert.ok(kmBetween('Jaipur', 'Kota') > 150 && kmBetween('Jaipur', 'Kota') < 250);
  assert.equal(kmBetween('bangalore', 'Bengaluru'), 0);
  assert.equal(kmBetween('Tinytown', 'Tinytown'), 0);
  assert.equal(kmBetween('Tinytown', 'Jaipur'), null);
  const near = base('a', '1995-01-01', { distance: 'nearby' });
  assert.equal(canMatch(near, base('b', '1996-01-01', { city: 'Jaipur' }), ON), true);
  assert.equal(canMatch(near, base('c', '1996-01-01', { city: 'Kota' }), ON), false);
  assert.equal(canMatch(base('d', '1995-01-01', { distance: 'region' }), base('e', '1996-01-01', { city: 'Kota' }), ON), true);
  assert.equal(canMatch(base('f', '1995-01-01', { distance: 'region' }), base('g', '1996-01-01', { city: 'Chennai' }), ON), false);
  assert.equal(canMatch(near, base('h', '1996-01-01', { city: 'Tinytown' }), ON), false);
  assert.equal(canMatch(base('i', '1995-01-01'), base('j', '1996-01-01', { city: 'Tinytown' }), ON), true);
});

test('rough distance never names a place', () => {
  for (const km of [0, 12, 80, 240, 950, 2100]) assert.match(roughDistance(km), /^(Same city|Under 100 km away|About \d+ km away|Long distance)$/);
  assert.equal(roughDistance(null), null);
});

test('everyone answers exactly 10 questions, whatever they pick', async () => {
  const { rng, randomAnswers } = await import('../tools/random-people.js');
  for (let seed = 1; seed <= 300; seed++) {
    const a = randomAnswers(rng(seed));
    assert.equal(Object.keys(a).length, 10, JSON.stringify(a));
    assert.deepEqual(validateAnswers(a), []);
  }
});

test('an extra answer beyond the flow is rejected', () => {
  const ans = { worlds: ['music', 'games'], music: ['divine'], games: ['cozy'], first_date: ['coffee'], sunday: ['brunch'], laugh: ['memes'], pets: ['dogs'], trip_style: ['plans'], party_role: ['dance'], rhythm: ['night'] };
  assert.deepEqual(validateAnswers(ans), []);
  assert.ok(validateAnswers({ ...ans, give_time: ['rest'] }).some((p) => p.includes('give_time was not asked')));
});
