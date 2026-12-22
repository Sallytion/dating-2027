import * as client from './client.js?v=dev';
import { inferProfile, ageOn, poolFor, POOLS, MIN_AGE, DISTANCE_PREFS, TOTAL_QUESTIONS } from '../shared/engine.js?v=dev';
import { PLACES } from '../shared/places.js?v=dev';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const heart = '<svg class="heart" aria-hidden="true"><use href="#heart"/></svg>';
const store = { get(k) { try { return JSON.parse(localStorage.getItem('d27:' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('d27:' + k, JSON.stringify(v)); } catch {} } };

const flowEl = $('flow'), stage = $('stage'), nextBtn = $('next'), backBtn = $('back'), meter = $('meter'), count = $('count');
const S = { answers: {}, order: [], q: null, picked: new Set(), screen: 'q', top: [], tryNext: [], form: null };

function open() { flowEl.classList.add('open'); document.body.style.overflow = 'hidden'; if (!S.q && S.screen === 'q') load(); }
function close() { flowEl.classList.remove('open'); document.body.style.overflow = ''; }
document.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', open));
$('close').addEventListener('click', close);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && flowEl.classList.contains('open') && !$('reportBox').open) close(); });

function drawMeter() {
  const n = TOTAL_QUESTIONS;
  meter.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < S.order.length ? 'on' : ''}"></i>`).join('');
}

async function load() {
  S.screen = 'q';
  drawMeter();
  try {
    const res = await client.flow(S.answers);
    if (res.done) { S.top = res.top; S.tryNext = res.tryNext || []; return showMap(); }
    S.q = res.question;
    S.picked = new Set(S.answers[S.q.id] || []);
    drawQuestion(true);
  } catch (e) { stage.innerHTML = `<h2>We could not load the next question.</h2><p class="error">${esc(e.message)}</p>`; }
}

function chipsHtml() {
  const preview = { ...S.answers };
  if (S.q && S.picked.size) preview[S.q.id] = [...S.picked];
  const before = new Set(inferProfile(S.answers).top.map((t) => t.label));
  return inferProfile(preview).top.slice(0, 10).map((t, i) => `<span class="chip ${before.has(t.label) ? '' : 'new'}" style="animation-delay:${i * 40}ms">${esc(t.label)}</span>`).join('');
}

function drawQuestion(fresh) {
  const q = S.q;
  const max = q.kind === 'multi' ? q.max : 1, min = q.kind === 'multi' ? q.min : 1;
  if (fresh) {
    stage.innerHTML = `<h2>${esc(q.prompt)}</h2><p class="hint">${esc(q.hint || (q.kind === 'multi' ? `Pick up to ${max}.` : 'Pick one.'))}</p>
      <div class="grid ${q.style === 'versus' ? 'versus' : ''}" id="opts">${q.options.map((o, i) => `<button class="opt" type="button" data-id="${esc(o.id)}" aria-pressed="false" style="animation-delay:${i * 35}ms">${esc(o.label)}</button>`).join('')}</div>
      <div class="chips" id="chips" aria-label="What we have learned so far"></div>`;
    $('opts').addEventListener('click', (e) => {
      const b = e.target.closest('.opt'); if (!b) return;
      const id = b.dataset.id;
      if (max === 1) S.picked = new Set([id]);
      else if (S.picked.has(id)) S.picked.delete(id);
      else if (S.picked.size < max) S.picked.add(id);
      drawQuestion(false);
      window.orbit?.pulse(S.order.length + S.picked.size);
    });
  }
  stage.querySelectorAll('.opt').forEach((b) => { const on = S.picked.has(b.dataset.id); b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
  $('chips').innerHTML = chipsHtml();
  nextBtn.disabled = S.picked.size < min;
  nextBtn.textContent = 'Next';
  backBtn.disabled = !S.order.length;
  count.textContent = `Question ${S.order.length + 1} of ${TOTAL_QUESTIONS}`;
}

nextBtn.addEventListener('click', () => {
  if (S.screen === 'q') { S.answers[S.q.id] = [...S.picked]; if (!S.order.includes(S.q.id)) S.order.push(S.q.id); S.q = null; load(); }
  else if (S.screen === 'map') showForm();
  else if (S.screen === 'form') submit();
  else if (S.screen === 'done') close();
});
backBtn.addEventListener('click', () => {
  if (S.screen === 'form') return showMap();
  if (S.screen === 'map' || S.screen === 'q') {
    const last = S.order.pop(); if (!last) return;
    const prev = S.answers[last]; delete S.answers[last];
    // drop answers that only made sense after the one being changed
    S.order.forEach((id) => { if (!S.answers[id]) S.order = S.order.filter((x) => x !== id); });
    S.q = null;
    client.flow(S.answers).then((res) => { S.screen = 'q'; drawMeter(); S.q = res.question; S.picked = new Set(prev || []); drawQuestion(true); });
  }
});

function showMap() {
  S.screen = 'map'; drawMeter();
  const prof = inferProfile(S.answers);
  const bars = prof.top.slice(0, 8).map((t, i) => `<div><span class="lab">${esc(t.label)}</span><span class="wbar" style="width:${Math.max(4, Math.round(t.w * 100))}%;animation-delay:${i * 70}ms"></span></div>`).join('');
  stage.innerHTML = `<h2>Here is your map.</h2><p class="hint">${S.order.length} answers turned into ${Object.keys(prof.weights).length} interests.</p>
    <div class="map"><div class="panel"><h3>What you love most</h3><div class="weights">${bars}</div></div>
    <div class="panel"><h3>You might also like</h3><div class="chips" style="margin-top:0">${S.tryNext.map((t) => `<span class="chip">${esc(t)}</span>`).join('') || '<span class="mute">Nothing yet</span>'}</div></div></div>`;
  window.orbit?.pulse(12);
  nextBtn.disabled = false; nextBtn.textContent = 'Continue'; backBtn.disabled = false; count.textContent = 'Almost there';
}

function showForm() {
  S.screen = 'form';
  const f = S.form || store.get('form') || { name: '', dob: '', gender: '', lookingFor: [], younger: 3, older: 3, city: '', distance: '', contact: '' };
  S.form = f;
  stage.innerHTML = `<h2>A little about you.</h2><p class="hint">Only your first name and age are shown to your match.</p>
  <form class="form" id="f" novalidate>
    <div class="field"><label for="name">First name</label><input type="text" id="name" maxlength="40" autocomplete="given-name" value="${esc(f.name)}"></div>
    <div class="field"><label for="dob">Date of birth</label><input type="date" id="dob" value="${esc(f.dob)}"></div>
    <div class="field full"><span class="label" id="gl">I am</span><div class="seg" id="gender" role="group" aria-labelledby="gl">${['woman', 'man', 'nonbinary'].map((g) => `<button type="button" data-v="${g}" aria-pressed="${f.gender === g}">${g === 'nonbinary' ? 'Non-binary' : g[0].toUpperCase() + g.slice(1)}</button>`).join('')}</div></div>
    <div class="field full"><span class="label" id="ll">I'd like to meet</span><div class="seg" id="looking" role="group" aria-labelledby="ll">${[['woman', 'Women'], ['man', 'Men'], ['nonbinary', 'Non-binary people'], ['anyone', 'Anyone']].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${f.lookingFor.includes(v)}">${l}</button>`).join('')}</div></div>
    <div class="field full gap"><span class="label">Age gap you're fine with</span><div class="read" id="gapRead"></div>
      <label for="younger">Up to <b id="yv"></b> years younger</label><input type="range" id="younger" min="0" max="20" value="${f.younger}">
      <label for="older">Up to <b id="ov"></b> years older</label><input type="range" id="older" min="0" max="25" value="${f.older}"></div>
    <div class="field full loc"><label for="city">Your city or area</label><input type="text" id="city" maxlength="60" list="places" autocomplete="off" placeholder="For example, Jaipur" value="${esc(f.city)}"><datalist id="places">${Object.keys(PLACES).map((c) => `<option value="${esc(c)}"></option>`).join('')}</datalist>
      <p class="safe"><svg class="lock" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6a3 3 0 0 1 6 0v3"/></svg><span id="safeText"></span></p></div>
    <div class="field full"><span class="label" id="dl">How far is fine?</span><div class="seg" id="distance" role="group" aria-labelledby="dl">${Object.entries(DISTANCE_PREFS).map(([v, d]) => `<button type="button" data-v="${v}" aria-pressed="${f.distance === v}">${esc(d.label)}</button>`).join('')}</div></div>
    <div class="field adult-only"><label for="contact">Instagram or email (optional)</label><input type="text" id="contact" maxlength="120" value="${esc(f.contact)}"><span class="note">Shared only if you and your match both say hello.</span></div>
    <p class="note full" id="teenNote" hidden>You'll only ever be matched with other 16 and 17 year olds. Your match won't see any location, distance or contact details.</p>
    <p class="error full" id="err" role="alert"></p>
  </form>`;
  const seg = (id, multi) => $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (!multi) $(id).querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    else if (b.dataset.v === 'anyone') $(id).querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    else { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); $(id).querySelector('[data-v=anyone]').setAttribute('aria-pressed', 'false'); }
    sync();
  });
  seg('gender', false); seg('looking', true); seg('distance', false);
  $('f').addEventListener('input', sync);
  sync();
  nextBtn.disabled = false; nextBtn.textContent = 'Find my match'; backBtn.disabled = false; count.textContent = '';
}

function readForm() {
  const pressed = (id) => [...$(id).querySelectorAll('[aria-pressed=true]')].map((b) => b.dataset.v);
  return { name: $('name').value.trim(), dob: $('dob').value, gender: pressed('gender')[0] || '', lookingFor: pressed('looking'), younger: +$('younger').value, older: +$('older').value, city: $('city').value.trim(), distance: pressed('distance')[0] || '', contact: $('contact').value.trim() };
}

function sync() {
  const f = readForm(); S.form = f; store.set('form', { ...f, contact: '' });
  $('yv').textContent = f.younger; $('ov').textContent = f.older;
  const age = ageOn(f.dob, new Date());
  const pool = poolFor(age);
  const teen = pool === POOLS.UNDER_18;
  document.querySelectorAll('.adult-only').forEach((el) => { el.hidden = teen; });
  $('teenNote').hidden = !teen;
  $('safeText').textContent = teen
    ? 'Only your city or area, never your address or GPS. Nobody sees it. We use it only to find people at the distance you pick, and your match sees no location or distance at all.'
    : 'Only your city or area, never your address or GPS. Nobody sees it. Your match sees only a rough distance, like "Same city" or "About 300 km away".';
  if (Number.isFinite(age) && age >= MIN_AGE) {
    let lo = age - f.younger, hi = age + f.older;
    if (teen) { lo = Math.max(16, lo); hi = Math.min(17, hi); } else lo = Math.max(18, lo);
    $('gapRead').textContent = `You're ${age}: open to ${lo}${hi > lo ? ` to ${hi}` : ''}.`;
  } else $('gapRead').textContent = Number.isFinite(age) ? `Dating 2027 is for people aged ${MIN_AGE} and over.` : 'Add your date of birth to see the range.';
}

async function submit() {
  const f = readForm(), err = $('err');
  err.textContent = '';
  if (!f.name) return (err.textContent = 'Add your first name.');
  if (!f.dob) return (err.textContent = 'Add your date of birth.');
  if (!f.gender) return (err.textContent = 'Pick how you describe yourself.');
  if (!f.lookingFor.length) return (err.textContent = 'Pick who you would like to meet.');
  if (!f.city) return (err.textContent = 'Add your city or area.');
  if (!f.distance) return (err.textContent = 'Pick how far is fine.');
  const teen = poolFor(ageOn(f.dob, new Date())) === POOLS.UNDER_18;
  const body = { name: f.name, dob: f.dob, gender: f.gender, lookingFor: f.lookingFor, gap: { younger: f.younger, older: f.older }, city: f.city, distance: f.distance, answers: S.answers, ...(teen ? {} : { contact: f.contact }) };
  nextBtn.disabled = true;
  try {
    const res = await client.join(body);
    if (client.mode === 'demo') { const m = await client.demoMatch(body); return showMatch(m, f, true); }
    store.set('token', res.token);
    showWaiting(f);
  } catch (e) { err.textContent = e.message; nextBtn.disabled = false; }
}

function showWaiting(f) {
  S.screen = 'done';
  stage.innerHTML = `<h2>You're in, ${esc(f.name)}.</h2><p class="hint">Match day runs once for everyone. Come back here after it, on this device, to meet your match.</p>`;
  nextBtn.disabled = true; nextBtn.textContent = 'Waiting for match day'; backBtn.disabled = true;
}

function showMatch(m, f, demo) {
  S.screen = 'done';
  nextBtn.disabled = false; nextBtn.textContent = 'Done'; backBtn.disabled = true; count.textContent = '';
  if (!m) { stage.innerHTML = `<h2>No match this round.</h2><p class="hint">Nobody fit both your settings and theirs this time. A wider age gap or "Anyone" gives you more chances next round.</p>`; return; }
  const adult = Number.isFinite(f.age) ? f.age >= 18 : poolFor(ageOn(f.dob, new Date())) === POOLS.ADULT;
  stage.innerHTML = `${demo ? '<span class="demo-tag">Preview: match day ran now against 24 sample people</span>' : ''}
  <div class="match"><div><h2>It's ${esc(m.name)}.</h2><p class="hint" style="font-size:18px">${esc(m.name)}, ${esc(m.age)}${m.distance ? ', ' + esc(m.distance.toLowerCase()) : ''}. Here is what you share.</p></div>
  <div class="mcard">
    <div class="pair"><winkfold-avatar name="${esc(f.name)}" variant="blocks" shape="circle" size="84" colors="#26282b,#4d6bff,#f2f1ed" interactive title="You"></winkfold-avatar><div class="link">${heart}</div><winkfold-avatar name="${esc(m.seed || m.name)}" variant="blocks" shape="circle" size="84" colors="#4d6bff,#ff4d5e,#f2f1ed" interactive title="${esc(m.name)}"></winkfold-avatar></div>
    <div class="note">You and ${esc(m.name)}</div><div class="score">${esc(m.score)}% in sync</div>
    <div class="why">${(m.why || []).map((w) => `<span>${esc(w)}</span>`).join('')}</div>
    <div class="actions">${adult ? '<button class="btn small" type="button" id="hello">Say hello</button>' : ''}<button class="btn ghost small" type="button" id="blockBtn">Block</button><button class="btn ghost small" type="button" id="reportBtn">Report</button></div>
    <p class="note" id="actNote" role="status"></p>
  </div></div>`;
  window.orbit?.pulse(20);
  const note = $('actNote');
  const token = store.get('token');
  const act = async (fn, done) => { try { if (!demo) await fn(); note.textContent = done; return true; } catch (e) { note.textContent = e.message; return false; } };
  const lock = () => stage.querySelectorAll('.actions button').forEach((b) => (b.disabled = true));
  if (m.contact) note.textContent = `You both said hello. ${m.name}: ${m.contact}`;
  $('hello')?.addEventListener('click', async (e) => { e.target.disabled = true; await act(() => client.hello(token), demo ? `In the real thing, ${m.name} sees your hello. Contacts are swapped only if they say hello too.` : 'Sent. Contacts are swapped only if they say hello too.'); });
  $('blockBtn').addEventListener('click', async () => { if (await act(() => client.block(token, m.id), demo ? 'Blocked (preview only).' : 'Blocked.')) lock(); });
  $('reportBtn').addEventListener('click', () => { $('reason').value = ''; $('reportBox').showModal(); });
  $('cancelReport').onclick = () => $('reportBox').close();
  $('sendReport').onclick = async () => { $('reportBox').close(); if (await act(() => client.report(token, m.id, $('reason').value), demo ? 'Report sent and blocked (preview only).' : 'Thanks. Report sent and they are blocked.')) lock(); };
}

// Live mode: someone who already joined on this device sees their status or match.
if (client.mode === 'live' && store.get('token')) {
  client.me(store.get('token')).then((r) => {
    if (!r.match && !r.matchDay) return;
    S.screen = 'done'; open();
    const f = { name: r.you.name, age: r.you.age };
    if (r.match) showMatch(r.match, f, false);
    else stage.innerHTML = '<h2>Match day has run.</h2><p class="hint">No match this round. Nobody fit both your settings and theirs.</p>';
  }).catch(() => {});
}
if (client.mode === 'live') document.getElementById('foot').textContent = 'Dating 2027. One match day, for everyone at once.';
