// @ts-nocheck
/* Ported from the original app.js: the same page logic, now started from a React effect (see app/ReservationApp.tsx). */
/* Hotel Hera Lodge · Reservation PWA */
export function initReservation() {
'use strict';
if ((window as any).__hhlInit) return; (window as any).__hhlInit = true;

/* ============ CONFIG ============ */
// Your Google Apps Script web app address (the "/exec" link). Set it in .env.local and in Vercel: NEXT_PUBLIC_RESERVATION_ENDPOINT
const ENDPOINT = process.env.NEXT_PUBLIC_RESERVATION_ENDPOINT || '';
const DRAFT_KEY = 'hhl-draft-v1';
const MAX_PHOTO_MB = 5;
const STEPS = 4;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $('#form');
const steps = $$('.step');
let cur = 0;
let photo = null; // {fileName,mimeType,data,size,url}

/* ============ COUNTRIES ============ */
const COUNTRIES = 'Nepal|India|China|United States|United Kingdom|Australia|Canada|Germany|France|Italy|Spain|Netherlands|Switzerland|Austria|Belgium|Sweden|Norway|Denmark|Finland|Ireland|Poland|Czech Republic|Russia|Ukraine|Japan|South Korea|Thailand|Malaysia|Singapore|Indonesia|Philippines|Vietnam|Sri Lanka|Bangladesh|Bhutan|Pakistan|Afghanistan|Maldives|United Arab Emirates|Qatar|Saudi Arabia|Kuwait|Oman|Bahrain|Israel|Turkey|Iran|Iraq|Egypt|South Africa|Kenya|Nigeria|Ethiopia|Ghana|Brazil|Argentina|Chile|Colombia|Mexico|Peru|New Zealand|Portugal|Greece|Hungary|Romania|Bulgaria|Croatia|Serbia|Slovakia|Slovenia|Estonia|Latvia|Lithuania|Iceland|Luxembourg|Hong Kong|Taiwan|Mongolia|Myanmar|Cambodia|Laos|Kazakhstan|Uzbekistan|Tibet|Jordan|Lebanon|Morocco|Tunisia|Tanzania|Uganda|Zimbabwe|Cuba|Venezuela|Ecuador|Bolivia|Uruguay|Paraguay|Costa Rica|Panama|Jamaica'.split('|');

/* ============ HELPERS ============ */
const pad = n => String(n).padStart(2, '0');
const toLocalInput = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fmtDT = v => v ? new Date(v).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\b(am|pm)\b/i, m => m.toUpperCase()) : '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = n => (form.elements[n]?.value ?? '').trim();
const radio = n => (form.querySelector(`input[name="${n}"]:checked`)?.value ?? '');

function toast(msg, ms = 3200) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms);
}

/* ============ TRAIL (road + car: the car drives to each step as you complete it) ============ */
const car = $('#car'), roadFill = $('#roadFill');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let shown = 0, raf = 0, roadLen = 0;
/* curved road: an S-wave that passes through the centre of every step number */
function layoutRoad() {
  const trail = $('.trail'); if (!trail) return;
  const tr = trail.getBoundingClientRect();
  const roadY = $('#trailLabels').getBoundingClientRect().bottom - tr.top + 40; // the road runs under the numbers; the van rides on it
  const pts = $$('#trailLabels b').map(b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2 - tr.left, roadY]; });
  if (!tr.width || pts.length < 2) return;
  $('#roadStops').innerHTML = pts.map(p => `<circle class="road-stop" cx="${p[0]}" cy="${p[1]}" r="6"/>`).join('');
  const amp = innerWidth < 600 ? 9 : 11;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, s = i % 2 ? -1 : 1;
    d += ` C${x0 + dx * .33} ${y0 + s * amp * 2},${x0 + dx * .67} ${y1 - s * amp * 2},${x1} ${y1}`;
  }
  ['#roadBase', '#roadDash', '#roadFill'].forEach(s => $(s).setAttribute('d', d));
  roadLen = roadFill.getTotalLength();
  roadFill.style.strokeDasharray = roadLen;
  drawTrail(shown);
}
function drawTrail(f) { // f = 0..STEPS-1 (fractional while driving)
  if (!roadLen) return;
  const k = f / (STEPS - 1), p = roadFill.getPointAtLength(k * roadLen);
  roadFill.style.strokeDashoffset = roadLen * (1 - k);
  car.style.left = p.x + 'px'; car.style.top = (p.y - 30) + 'px';
  $$('#roadStops .road-stop').forEach((c, i) => c.classList.toggle('on', i <= f + .02));
}
function animateTrail(to) {
  cancelAnimationFrame(raf);
  const from = shown, t0 = performance.now(), dur = 300 + Math.abs(to - from) * 500;
  if (reduceMotion.matches || from === to) { shown = to; drawTrail(to); return; }
  car.classList.toggle('rev', to < from);
  car.classList.add('moving');
  (function f(t) {
    const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    shown = from + (to - from) * e; drawTrail(shown);
    if (k < 1) raf = requestAnimationFrame(f);
    else { car.classList.remove('moving'); car.classList.add('arrive'); setTimeout(() => car.classList.remove('arrive'), 500); }
  })(t0);
}
addEventListener('resize', layoutRoad);
document.fonts?.ready.then(layoutRoad);
/* ============ NAVIGATION ============ */
function show(i, back = false) {
  cur = i;
  steps.forEach((s, k) => {
    s.hidden = k !== i; s.classList.toggle('back', back);
  });
  $$('#trailLabels li').forEach((li, k) => { li.classList.toggle('active', k === i); li.classList.toggle('done', k < i); });
  animateTrail(i);
  $('#msTitle').textContent = `Step ${i + 1} of ${STEPS}`;
  $('#msName').textContent = ['Your stay', 'Your arrival', 'About you', 'Review & confirm'][i];
  $('#msFill').style.width = ((i + 1) / STEPS * 100) + '%';
  $('#bar').classList.toggle('first', i === 0);
  $('#nextTxt').textContent = i === STEPS - 1 ? 'Submit reservation' : 'Continue';
  if (i === STEPS - 1) buildSummary();
  scrollTo({ top: Math.max(0, innerWidth < 960 ? $('.trail').getBoundingClientRect().top + scrollY - 12 : 0), behavior: 'smooth' });
  history.replaceState(null, '', '#step' + (i + 1));
}
$('#startBtn').addEventListener('click', e => { e.preventDefault(); $('#panel').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
$('#nextBtn').addEventListener('click', () => {
  if (!validateStep(cur)) return;
  if (cur < STEPS - 1) show(cur + 1); else submit();
});
$('#backBtn').addEventListener('click', () => cur > 0 && show(cur - 1, true));
$('#trailLabels').addEventListener('click', e => {
  const b = e.target.closest('button[data-go]'); if (!b) return;
  const t = +b.dataset.go; if (t < cur) show(t, true);
});
form.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'checkbox') { e.preventDefault(); $('#nextBtn').click(); }
});

/* ============ VALIDATION ============ */
function fieldWrap(name) { return form.querySelector(`[data-f="${name}"]`); }
function setErr(name, msg) {
  const w = fieldWrap(name); if (!w) return;
  w.classList.toggle('invalid', !!msg);
  const e = w.querySelector('.err'); if (e) e.textContent = msg || '';
  const inp = w.querySelector('input:not([type=radio]):not([type=hidden]),select,textarea');
  if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
}
const phoneOk = v => /^[+()\d\s-]{7,20}$/.test(v) && v.replace(/\D/g, '').length >= 7;

const RULES = {
  0: () => {
    const r = {};
    const ci = val('checkIn'), co = val('checkOut');
    if (!val('checkInDate')) r.checkIn = 'Please pick the day you arrive.';
    else if (!val('checkInTime')) r.checkIn = 'Please pick the time you arrive.';
    if (!val('checkOutDate')) r.checkOut = 'Please pick the day you leave.';
    else if (!val('checkOutTime')) r.checkOut = 'Please pick the time you leave.';
    else if (ci && new Date(co) <= new Date(ci)) r.checkOut = 'Your leaving time must be after your arrival.';
    if (!radio('roomType')) r.roomType = 'Please pick a room type.';
    return r;
  },
  1: () => {
    const r = {};
    if (!radio('airportPickup')) r.airportPickup = 'Please choose whether you need airport pickup.';
    if (radio('airportPickup') === 'Yes') {
      if (!val('flightAirline')) r.flightAirline = 'Please pick your airline.';
      else if (val('flightAirline') === 'OTHER' && !/^[A-Za-z0-9]{2,3}$/.test(val('flightCode'))) r.flightAirline = 'Type the 2 letters of your airline, e.g. QR.';
      if (!/^[1-9]\d{0,3}$/.test(val('flightDigits'))) r.flightNo = 'Type the numbers on your ticket after the airline letters (1 to 4 digits, not starting with 0).';
      if (!val('flightTime')) r.flightTime = 'Pick your landing time.';
    }
    if (!radio('purposeOfStay')) r.purposeOfStay = 'Please select the purpose of your stay.';
    if (radio('purposeOfStay') === 'Visiting Family Members or Guest') {
      if (val('visitGuestName').length < 2) r.visitGuestName = 'Enter the name of the guest you are visiting.';
      if (!val('visitRoomNo')) r.visitRoomNo = 'Enter their room number.';
    }
    return r;
  },
  2: () => {
    const r = {};
    if (val('customerName').length < 2) r.customerName = 'Please enter your full name as on your ID.';
    const em = form.elements.customerEmail;
    if (!val('customerEmail')) r.customerEmail = 'Please enter your email address.';
    else if (!em.validity.valid) r.customerEmail = 'That email address doesn\'t look right.';
    if (!phoneOk(val('contactNumber'))) r.contactNumber = 'Enter a valid number, e.g. +977 98…';
    if (!phoneOk(val('emergencyContactNumber'))) r.emergencyContactNumber = 'Enter a valid emergency number.';
    else if (val('emergencyContactNumber').replace(/\D/g, '') === val('contactNumber').replace(/\D/g, '')) r.emergencyContactNumber = 'Use a different number from your primary one.';
    if (!val('idType')) r.idType = 'Select your ID type.';
    if (val('passportId').length < 4) r.passportId = 'Please enter your ID number.';
    if (!val('nationality')) r.nationality = 'Please enter your nationality.';
    if (!photo) r.passportPhoto = 'Please upload a clear photo of your ID.';
    return r;
  },
  3: () => {
    const r = {};
    if (!form.elements.termsAccepted.checked) r.termsAccepted = 'Please confirm to submit your reservation.';
    if (!form.elements.availabilityAck.checked) r.availabilityAck = 'Please tick this box to confirm you understand.';
    return r;
  }
};
const ALL_FIELDS = ['checkIn', 'checkOut', 'roomType', 'airportPickup', 'flightNo', 'flightTime', 'purposeOfStay', 'visitGuestName', 'visitRoomNo', 'customerName', 'customerEmail', 'contactNumber', 'emergencyContactNumber', 'idType', 'passportId', 'nationality', 'passportPhoto', 'termsAccepted', 'availabilityAck'];

function validateStep(i) {
  const errs = RULES[i]();
  const scope = steps[i];
  $$('[data-f]', scope).forEach(w => setErr(w.dataset.f, errs[w.dataset.f] || ''));
  const first = Object.keys(errs)[0];
  if (first) {
    const w = fieldWrap(first);
    w.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => (w.querySelector('input:not([type=hidden]),select,textarea'))?.focus({ preventScroll: true }), 300);
    if (navigator.vibrate) navigator.vibrate(60);
    return false;
  }
  return true;
}
/* Phones and tablets: once a field is filled correctly, glide to the next one that still needs an answer. */
const mobileMQ = matchMedia('(max-width:959px)');
let autoT;
function wrapVisible(w) {
const rv = w.closest('.reveal'); if (rv && !rv.classList.contains('open')) return false;
return !!(w.offsetWidth || w.offsetHeight || w.getClientRects().length);
}
function goToNextField(fromWrap) {
if (!mobileMQ.matches || !fromWrap) return;
const scope = steps[cur]; if (!scope || !scope.contains(fromWrap)) return;
const errs = RULES[cur]();
if (errs[fromWrap.dataset.f]) return; // this one is not finished or not right yet: stay here
const all = $$('[data-f]', scope).filter(wrapVisible);
const i = all.indexOf(fromWrap);
const next = all.slice(i + 1).find(w => errs[w.dataset.f]) || all.find(w => errs[w.dataset.f]);
let top;
if (next && next !== fromWrap) top = next;
else if (!next) top = $('#bar'); // everything is done: point at Continue
if (!top) return;
const bar = $('#bar'), ms = $('#mobileStep');
const r = top.getBoundingClientRect(), head = (ms ? ms.getBoundingClientRect().bottom : 0) + 12;
const barTop = bar ? bar.getBoundingClientRect().top : innerHeight;
if (top === bar) { if (r.top > innerHeight - 10) bar.scrollIntoView({ behavior: 'smooth', block: 'end' }); return; }
if (r.top >= head && r.bottom <= Math.min(innerHeight, barTop) - 8) { top.classList.remove('nudge'); void top.offsetWidth; top.classList.add('nudge'); return; } // already comfortably in view
scrollTo({ top: Math.max(0, scrollY + r.top - head - 8), behavior: 'smooth' });
top.classList.remove('nudge'); void top.offsetWidth; top.classList.add('nudge');
}
function queueNext(e) {
if (e.isTrusted === false && !e.target.closest('.tp, .tp-pop') && !e.target.classList?.contains('tp-native')) return;
const w = e.target.closest && e.target.closest('[data-f]'); if (!w) return;
if (e.target.type === 'file' || e.target.id === 'specialRequests') return;
clearTimeout(autoT); autoT = setTimeout(() => goToNextField(w), 380); // wait for sections to open
}
form.addEventListener('change', queueNext);

// live: clear an error once the field is fixed
form.addEventListener('input', e => {
  const w = e.target.closest('[data-f]'); if (!w || !w.classList.contains('invalid')) return;
  const errs = RULES[cur](); setErr(w.dataset.f, errs[w.dataset.f] || '');
});
form.addEventListener('change', e => {
  const w = e.target.closest('[data-f]'); if (!w || !w.classList.contains('invalid')) return;
  const errs = RULES[cur](); setErr(w.dataset.f, errs[w.dataset.f] || '');
});

/* ============ DATES ============ */
const ci = form.elements.checkIn, co = form.elements.checkOut;
const cd = form.elements.checkInDate, ct = form.elements.checkInTime, od = form.elements.checkOutDate, ot = form.elements.checkOutTime;
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (s, n) => { const d = new Date(s + 'T00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
const todayStr = () => ymd(new Date());
/* time lists: plain half-hour steps grouped by part of the day, in 12-hour AM/PM */
function timeOptions(stepMin) {
  const per = 60 / stepMin, groups = [['🌅 Morning', 5, 11], ['☀️ Afternoon', 12, 16], ['🌆 Evening', 17, 20], ['🌙 Night', 21, 28]];
  return '<option value="">Choose time</option>' + groups.map(([n, a, b]) => `<optgroup label="${n}">` +
    Array.from({ length: (b - a + 1) * per }, (_, i) => {
      const hh = (a + Math.floor(i / per)) % 24, m = (i % per) * stepMin;
      return `<option value="${pad(hh)}:${pad(m)}">${hh % 12 || 12}:${pad(m)} ${hh < 12 ? 'AM' : 'PM'}</option>`;
    }).join('') + '</optgroup>').join('');
}
(function initWhen() {
  ct.innerHTML = ot.innerHTML = timeOptions(30);
  form.elements.flightTime.innerHTML = timeOptions(15); // landing times are rarely on the half hour
  cd.min = od.min = todayStr();
})();

/* Friendly time picker. The real <select> stays in the page (hidden) so everything else keeps working; guests tap a part of the day,
   then the hour, then the minute. The panel always opens DOWNWARD and scrolls into view, so it never flips upward like a long native list. */
function makeTimePicker(sel, step, title) {
  const PARTS = [['🌅', 'Morning', [5, 6, 7, 8, 9, 10, 11]], ['☀️', 'Afternoon', [12, 13, 14, 15, 16]], ['🌆', 'Evening', [17, 18, 19, 20]], ['🌙', 'Night', [21, 22, 23, 0, 1, 2, 3, 4]]];
  const h12 = h => `${h % 12 || 12}`, ap = h => (h < 12 ? 'AM' : 'PM');
  const wrap = document.createElement('div'); wrap.className = 'tp';
  sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); sel.classList.add('tp-native'); sel.tabIndex = -1;
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tp-btn'; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  const pop = document.createElement('div'); pop.className = 'tp-pop hidden'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', title || 'Choose a time');
  wrap.append(btn);
  document.body.append(pop);
  let shade = $('.tp-shade'); if (!shade) { shade = document.createElement('div'); shade.className = 'tp-shade hidden'; document.body.append(shade); }
  let part = 0, hour = null;
  const chev = '<svg viewBox="0 0 14 9" width="14" height="9" aria-hidden="true"><path d="m1 1.500 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const paint = sel._tpPaint = () => { btn.innerHTML = `<span class="${sel.value ? '' : 'ph'}">${sel.value ? esc(sel.selectedOptions[0].text) : 'Choose time'}</span>${chev}`; };
  const partOf = h => Math.max(0, PARTS.findIndex(p => p[2].includes(h)));
  function render() {
    const tabs = PARTS.map((p, i) => `<button type="button" class="tp-tab${i === part ? ' on' : ''}" data-part="${i}"><span>${p[0]}</span>${p[1]}</button>`).join('');
    let body;
    if (hour === null) {
      body = '<p class="tp-q">What hour?</p><div class="tp-grid">' + PARTS[part][2].map(h => `<button type="button" class="tp-opt${sel.value && +sel.value.slice(0, 2) === h ? ' on' : ''}" data-h="${h}">${h12(h)} <small>${ap(h)}</small></button>`).join('') + '</div>';
    } else {
      const mins = Array.from({ length: 60 / step }, (_, i) => i * step);
      body = `<p class="tp-q"><button type="button" class="tp-back" data-back>‹ Back</button> ${h12(hour)} ${ap(hour)}: <b>what minute?</b></p><div class="tp-grid m">` +
        mins.map(m => `<button type="button" class="tp-opt${sel.value === pad(hour) + ':' + pad(m) ? ' on' : ''}" data-m="${m}">${h12(hour)}:${pad(m)} <small>${ap(hour)}</small></button>`).join('') + '</div>';
    }
    pop.innerHTML = `<div class="tp-head"><b>${esc(title || 'Choose a time')}</b><button type="button" class="tp-close" data-close>✕ Close</button></div><div class="tp-tabs">${tabs}</div>${body}`;
  }
  function close() { pop.classList.add('hidden'); shade.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); }
  function open() {
    $$('.tp-pop').forEach(p => p !== pop && p.classList.add('hidden'));
    hour = null; part = sel.value ? partOf(+sel.value.slice(0, 2)) : 0; render();
    pop.classList.remove('hidden'); shade.classList.remove('hidden'); btn.setAttribute('aria-expanded', 'true');
  }
  shade.addEventListener('click', () => $$('.tp-pop').forEach(p => p.classList.add('hidden')) || shade.classList.add('hidden'));
  btn.addEventListener('click', () => (pop.classList.contains('hidden') ? open() : close()));
  const lbl = $(`label[for="${sel.id}"]`); if (lbl) lbl.addEventListener('click', e => { e.preventDefault(); btn.click(); });
  pop.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.part !== undefined) { part = +t.dataset.part; hour = null; render(); }
    else if (t.dataset.h !== undefined) { hour = +t.dataset.h; render(); }
    else if (t.hasAttribute('data-back')) { hour = null; render(); }
    else if (t.hasAttribute('data-close')) close();
    else if (t.dataset.m !== undefined) {
      sel.value = `${pad(hour)}:${pad(+t.dataset.m)}`;
      sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
      paint(); close(); btn.focus();
    }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  sel.addEventListener('change', paint); paint();
}
/* Same idea for a plain list (the airline): big tappable choices in a centred card instead of the browser's list, which can open upward. */
function makeListPicker(sel, title, placeholder) {
  const wrap = document.createElement('div'); wrap.className = 'tp';
  sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); sel.classList.add('tp-native'); sel.tabIndex = -1;
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tp-btn'; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  const pop = document.createElement('div'); pop.className = 'tp-pop hidden'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', title);
  wrap.append(btn); document.body.append(pop);
  let shade = $('.tp-shade'); if (!shade) { shade = document.createElement('div'); shade.className = 'tp-shade hidden'; document.body.append(shade); }
  const chev = '<svg viewBox="0 0 14 9" width="14" height="9" aria-hidden="true"><path d="m1 1.500 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const paint = sel._tpPaint = () => { btn.innerHTML = `<span class="${sel.value ? '' : 'ph'}">${sel.value ? esc(sel.selectedOptions[0].text) : esc(placeholder)}</span>${chev}`; };
  const optBtn = o => `<button type="button" class="tp-opt wide${sel.value === o.value ? ' on' : ''}" data-v="${esc(o.value)}">${esc(o.text)}</button>`;
  function render() {
    let html = `<div class="tp-head"><b>${esc(title)}</b><button type="button" class="tp-close" data-close>✕ Close</button></div>`, loose = [];
    [...sel.children].forEach(c => {
      if (c.tagName === 'OPTGROUP') html += `<p class="tp-group">${esc(c.label)}</p><div class="tp-grid l">${[...c.children].map(optBtn).join('')}</div>`;
      else if (c.value) loose.push(c);
    });
    if (loose.length) html += `<div class="tp-grid l tp-loose">${loose.map(optBtn).join('')}</div>`;
    pop.innerHTML = html;
  }
  function close() { pop.classList.add('hidden'); shade.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); }
  function open() { $$('.tp-pop').forEach(p => p !== pop && p.classList.add('hidden')); render(); pop.classList.remove('hidden'); shade.classList.remove('hidden'); btn.setAttribute('aria-expanded', 'true'); pop.scrollTop = 0; }
  shade.addEventListener('click', () => $$('.tp-pop').forEach(p => p.classList.add('hidden')) || shade.classList.add('hidden'));
  btn.addEventListener('click', () => (pop.classList.contains('hidden') ? open() : close()));
  const lbl = $(`label[for="${sel.id}"]`); if (lbl) lbl.addEventListener('click', e => { e.preventDefault(); btn.click(); });
  pop.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-close')) return close();
    if (t.dataset.v === undefined) return;
    sel.value = t.dataset.v; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
    paint(); close(); btn.focus();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  sel.addEventListener('change', paint); paint();
}
/* Country: a searchable list in the same centred card (the browser's own suggestion list can float outside the screen on phones). */
function makeSearchPicker(inp, items, title, placeholder) {
  const wrap = document.createElement('div'); wrap.className = 'tp';
  inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp); inp.classList.add('tp-native'); inp.tabIndex = -1; inp.setAttribute('autocomplete', 'off');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tp-btn'; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  const pop = document.createElement('div'); pop.className = 'tp-pop sp hidden'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', title);
  wrap.append(btn); document.body.append(pop);
  let shade = $('.tp-shade'); if (!shade) { shade = document.createElement('div'); shade.className = 'tp-shade hidden'; document.body.append(shade); }
  const chev = '<svg viewBox="0 0 14 9" width="14" height="9" aria-hidden="true"><path d="m1 1.500 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const paint = inp._tpPaint = () => { btn.innerHTML = `<span class="${inp.value ? '' : 'ph'}">${esc(inp.value || placeholder)}</span>${chev}`; };
  pop.innerHTML = `<div class="tp-head"><b>${esc(title)}</b><button type="button" class="tp-close" data-close>✕ Close</button></div><input type="search" class="tp-search" placeholder="Type to search…" autocomplete="off" autocapitalize="words" aria-label="Search"><div class="tp-list"></div>`;
  const search = $('.tp-search', pop), listEl = $('.tp-list', pop);
  const opt = (v, cls = '') => `<button type="button" class="tp-opt wide${cls}${inp.value === v ? ' on' : ''}" data-v="${esc(v)}">${esc(v)}</button>`;
  function renderList() {
    const raw = search.value.trim(), q = raw.toLowerCase();
    const m = items.filter(c => c.toLowerCase().includes(q));
    let h = m.map(c => opt(c)).join('');
    if (raw && !items.some(c => c.toLowerCase() === q)) h += `<button type="button" class="tp-opt wide tp-use" data-v="${esc(raw)}">Use “${esc(raw)}” <small>(not in the list)</small></button>`;
    listEl.innerHTML = h; listEl.scrollTop = 0;
  }
  function close() { pop.classList.add('hidden'); shade.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); }
  function open() {
    $$('.tp-pop').forEach(p => p !== pop && p.classList.add('hidden'));
    search.value = ''; renderList(); pop.classList.remove('hidden'); shade.classList.remove('hidden'); btn.setAttribute('aria-expanded', 'true');
    setTimeout(() => search.focus({ preventScroll: true }), 60);
  }
  btn.addEventListener('click', () => (pop.classList.contains('hidden') ? open() : close()));
  const lbl = $(`label[for="${inp.id}"]`); if (lbl) lbl.addEventListener('click', e => { e.preventDefault(); btn.click(); });
  search.addEventListener('input', renderList);
  shade.addEventListener('click', () => $$('.tp-pop').forEach(p => p.classList.add('hidden')) || shade.classList.add('hidden'));
  pop.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-close')) return close();
    if (t.dataset.v === undefined) return;
    inp.value = t.dataset.v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
    paint(); close(); btn.focus();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  inp.addEventListener('change', paint); paint();
}
makeSearchPicker(form.elements.nationality, COUNTRIES, 'Which country are you from?', 'Choose your country');
makeListPicker(form.elements.idType, 'Which ID will you use?', 'Select your ID');
makeListPicker(form.elements.flightAirline, 'Which airline are you flying with?', 'Choose your airline');
makeTimePicker(ct, 30, 'What time do you arrive?'); makeTimePicker(ot, 30, 'What time do you leave?'); makeTimePicker(form.elements.flightTime, 15, 'What time does your flight land?');
function nights() {
  const el = $('#nights');
  if (cd.value && od.value && od.value > cd.value) {
    const n = dayDiff(cd.value, od.value);
    el.innerHTML = `<span>🌙 ${n} night${n > 1 ? 's' : ''}</span>`;
  } else el.innerHTML = '';
}
/* keep the hidden checkIn / checkOut (what the backend receives) in step with the four friendly pickers */
function syncWhen() {
  ci.value = cd.value && ct.value ? `${cd.value}T${ct.value}` : '';
  co.value = od.value && ot.value ? `${od.value}T${ot.value}` : '';
  od.min = cd.value && cd.value > todayStr() ? cd.value : todayStr();
  const echo = (d, t, el) => {
    el.textContent = d ? '✓ ' + new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + (t.value ? ' · ' + t.selectedOptions[0].text : '') : '';
  };
  [ct, ot, form.elements.flightTime].forEach(s => s._tpPaint && s._tpPaint());
  echo(cd.value, ct, $('#echoIn')); echo(od.value, ot, $('#echoOut'));
  if (cd.value && od.value > cd.value) { const n = dayDiff(cd.value, od.value); $('#echoOut').textContent += ` · ${n} night${n > 1 ? 's' : ''}`; }
  $$('#chipsIn .pill-btn').forEach(b => b.classList.toggle('on', cd.value === addDays(todayStr(), +b.dataset.day)));
  $$('#chipsOut .pill-btn').forEach(b => b.classList.toggle('on', !!cd.value && od.value === addDays(cd.value, +b.dataset.nights)));
  nights();
}
function whenChanged(e) {
  if (e && e.target === cd && cd.value && (!od.value || od.value <= cd.value)) od.value = addDays(cd.value, 1);
  syncWhen(); save();
}
[cd, ct, od, ot].forEach(el => { el.addEventListener('change', whenChanged); el.addEventListener('input', whenChanged); });
$('#chipsIn').addEventListener('click', e => {
  const b = e.target.closest('[data-day]'); if (!b) return;
  cd.value = addDays(todayStr(), +b.dataset.day); cd.dispatchEvent(new Event('change', { bubbles: true }));
});
$('#chipsOut').addEventListener('click', e => {
  const b = e.target.closest('[data-nights]'); if (!b) return;
  if (!cd.value) { setErr('checkIn', 'Please pick the day you arrive first.'); cd.focus(); return; }
  od.value = addDays(cd.value, +b.dataset.nights); od.dispatchEvent(new Event('change', { bubbles: true }));
});

/* ============ STEPPERS ============ */
function paintStepper(s) {
  const inp = $('input', s), v = +inp.value, min = +s.dataset.min, max = +s.dataset.max;
  const out = $('.st-val', s);
  out.textContent = (s.dataset.name === 'adults' && v === max) ? v + '+' : v;
  $('.st-minus', s).disabled = v <= min; $('.st-plus', s).disabled = v >= max;
  groupHelper();
}
function groupHelper() {
  const a = +form.elements.adults.value, c = +form.elements.children.value, r = +form.elements.rooms.value;
  const h = $('#groupHelper'); const m = [];
  if (a >= 5) m.push('For groups of 5 or more, we\'ll confirm the arrangement by phone.');
  if (a + c > r * 3) m.push('That\'s a lot of guests for the number of rooms. Consider adding a room.');
  h.textContent = m.join(' ');
}
$$('.stepper').forEach(s => {
  paintStepper(s);
  s.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const inp = $('input', s), min = +s.dataset.min, max = +s.dataset.max;
    inp.value = Math.min(max, Math.max(min, +inp.value + (b.classList.contains('st-plus') ? 1 : -1)));
    paintStepper(s);
    const o = $('.st-val', s); o.classList.remove('bump'); void o.offsetWidth; o.classList.add('bump');
    save();
  });
});

/* ============ CONDITIONAL REVEALS ============ */
function reveal(id, open) { $(id).classList.toggle('open', open); }
function syncConditionals() {
  const pick = radio('airportPickup') === 'Yes';
  ['idType', 'nationality'].forEach(n => form.elements[n]._tpPaint && form.elements[n]._tpPaint());
  reveal('#flightWrap', pick);
  if (!pick) { ['flightAirline', 'flightCode', 'flightDigits', 'flightTime'].forEach(n => form.elements[n].value = ''); ['flightAirline', 'flightNo', 'flightTime'].forEach(n => setErr(n, '')); }
  syncFlight();
  const vis = radio('purposeOfStay') === 'Visiting Family Members or Guest';
  reveal('#visitWrap', vis); form.elements.visitGuestName.required = form.elements.visitRoomNo.required = vis;
  if (!vis) form.elements.visitGuestName.value = form.elements.visitRoomNo.value = '', setErr('visitGuestName', ''), setErr('visitRoomNo', '');
  syncVisit();
  const nat = val('nationality').toLowerCase();
  reveal('#visaWrap', nat.length > 2 && !/^nepal/.test(nat));
}
/* flight number + landing time -> one readable value for the backend, e.g. "RA401 · 08:30 AM" */
function syncFlight() {
  const air = val('flightAirline'), other = air === 'OTHER';
  $('#flightCode').classList.toggle('hidden', !other);
  const dg = form.elements.flightDigits.value, clean = dg.replace(/\D/g, ''); if (clean !== dg) form.elements.flightDigits.value = clean; // numbers only
  const code = other ? val('flightCode').toUpperCase().replace(/[^A-Z0-9]/g, '') : air;
  const no = (code && code !== 'OTHER' ? code : '') + clean;
  form.elements.flightNo.value = no;
  $('#fnPrefix').textContent = code && code !== 'OTHER' ? code : '– –'; // shows the airline's letters in front, like on a real ticket
  [ct, ot, form.elements.flightTime, form.elements.flightAirline].forEach(s => s._tpPaint && s._tpPaint());
  const t = val('flightTime');
  let tt = ''; if (t) { const [h, m] = t.split(':').map(Number); tt = `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`; }
  form.elements.flightDetails.value = [no, tt].filter(Boolean).join(' · ');
}
/* visiting guest name + room no. -> "Ram Shah · Room 203" */
function syncVisit() {
  const n = val('visitGuestName'), r = val('visitRoomNo');
  form.elements.guestNameRoomNo.value = [n, r && 'Room ' + r].filter(Boolean).join(' · ');
}
form.elements.visitGuestName.addEventListener('input', syncVisit);
form.elements.visitRoomNo.addEventListener('input', syncVisit);
['flightAirline', 'flightCode', 'flightDigits', 'flightTime'].forEach(n => ['input', 'change'].forEach(t => form.elements[n].addEventListener(t, syncFlight)));
form.addEventListener('change', e => { if (['airportPickup', 'purposeOfStay'].includes(e.target.name) || e.target.name === 'nationality') syncConditionals(); });
form.elements.nationality.addEventListener('input', syncConditionals);

/* quick special-request chips */
$('#quickReq').addEventListener('click', e => {
  const b = e.target.closest('.pill-btn'); if (!b) return;
  const t = form.elements.specialRequests, add = b.dataset.add;
  const parts = t.value.split(/,\s*/).filter(Boolean);
  const i = parts.indexOf(add);
  if (i > -1) parts.splice(i, 1); else parts.push(add);
  t.value = parts.join(', '); b.classList.toggle('on', i === -1); save();
});
function syncQuick() {
  const parts = form.elements.specialRequests.value.split(/,\s*/);
  $$('#quickReq .pill-btn').forEach(b => b.classList.toggle('on', parts.includes(b.dataset.add)));
}

/* ============ PHOTO UPLOAD ============ */
const fileIn = $('#passportPhoto');
fileIn.addEventListener('change', async () => {
  const f = fileIn.files[0]; if (!f) return;
  if (!f.type.startsWith('image/') && !/\.(heic|heif)$/i.test(f.name)) { setErr('passportPhoto', 'Please choose an image file.'); fileIn.value = ''; return; }
  try {
    setErr('passportPhoto', '');
    const out = await compress(f);
    if (out.size > MAX_PHOTO_MB * 1048576) { setErr('passportPhoto', `That photo is still over ${MAX_PHOTO_MB} MB. Please choose a smaller one.`); fileIn.value = ''; return; }
    if (photo?.url) URL.revokeObjectURL(photo.url);
    photo = out;
    $('#photoPrev').src = out.url; $('#photoName').textContent = f.name;
    $('#photoSize').textContent = (out.size / 1024 < 1024 ? Math.round(out.size / 1024) + ' KB' : (out.size / 1048576).toFixed(1) + ' MB') + ' · ready';
    $('#dropEmpty').classList.add('hidden'); $('#dropFilled').classList.remove('hidden');
  } catch (err) {
    setErr('passportPhoto', 'We couldn\'t read that photo. Try a JPG or PNG.'); fileIn.value = '';
  }
});
$('#photoRemove').addEventListener('click', () => {
  photo = null; fileIn.value = ''; $('#dropFilled').classList.add('hidden'); $('#dropEmpty').classList.remove('hidden');
  fileIn.click();
});
['dragenter', 'dragover'].forEach(ev => $('#drop').addEventListener(ev, e => { e.preventDefault(); $('#drop').classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => $('#drop').addEventListener(ev, () => $('#drop').classList.remove('over')));

function compress(file) {
  return new Promise((res, rej) => {
    const img = new Image(), src = URL.createObjectURL(file);
    img.onload = () => {
      const MAX = 1600, k = Math.min(1, MAX / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(src);
      c.toBlob(b => {
        if (!b) return rej(new Error('blob'));
        const fr = new FileReader();
        fr.onload = () => res({
          fileName: file.name.replace(/\.[^.]+$/, '') + '.jpg', mimeType: 'image/jpeg',
          data: String(fr.result).split(',')[1], size: b.size, url: URL.createObjectURL(b)
        });
        fr.onerror = rej; fr.readAsDataURL(b);
      }, 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(src); rej(new Error('img')); };
    img.src = src;
  });
}

/* ============ SUMMARY ============ */
/* one id per reservation: if a send is repeated (slow network, offline queue), the backend recognises it and does not book twice */
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2));
let clientId = newId();
function collect() {
  const d = {
    customerName: val('customerName'), customerEmail: val('customerEmail'),
    contactNumber: val('contactNumber'), whatsapp: form.elements.whatsapp.checked ? 'Yes' : 'No',
    emergencyContactNumber: val('emergencyContactNumber'),
    idType: val('idType'), passportId: val('passportId'), nationality: val('nationality'),
    visaExpiry: val('visaExpiry'),
    checkIn: val('checkIn'), checkOut: val('checkOut'),
    numberOfGuests: (+val('adults') >= 5 ? '5+ Guests' : `${val('adults')} Guest${+val('adults') > 1 ? 's' : ''}`),
    adults: val('adults'), children: val('children'), numberOfRooms: val('rooms'),
    roomType: radio('roomType'), airportPickup: radio('airportPickup'), flightDetails: val('flightDetails'),
    purposeOfStay: radio('purposeOfStay'), guestNameRoomNo: val('guestNameRoomNo'),
    arrivingFrom: val('arrivingFrom'), specialRequests: val('specialRequests'),
    termsAccepted: form.elements.termsAccepted.checked ? 'Yes' : '',
    availabilityAck: form.elements.availabilityAck.checked ? 'Yes' : '',
    submittedFrom: 'PWA', clientId
  };
  return d;
}
function buildSummary() {
  const d = collect();
  const row = (k, v) => v ? `<div class="sum-row"><span>${k}</span><strong>${esc(v)}</strong></div>` : '';
  const card = (title, step, rows) => `<div class="sum-card"><div class="sum-head"><b>${title}</b><button type="button" data-go="${step}">Edit</button></div>${rows}</div>`;
  const guests = `${d.adults}${+d.adults >= 5 ? '+' : ''} adult${+d.adults > 1 ? 's' : ''}` + (+d.children ? `, ${d.children} child${+d.children > 1 ? 'ren' : ''}` : '');
  $('#summary').innerHTML =
    card('Stay', 0, row('Check-in', fmtDT(d.checkIn)) + row('Check-out', fmtDT(d.checkOut)) + row('Guests', guests) + row('Rooms', d.numberOfRooms) + row('Room type', d.roomType)) +
    card('Arrival', 1, row('Airport pickup', d.airportPickup) + row('Flight', d.flightDetails) + row('Purpose', d.purposeOfStay) + row('Visiting', d.guestNameRoomNo) + row('Arriving from', d.arrivingFrom) + row('Requests', d.specialRequests)) +
    card('Guest', 2, row('Name', d.customerName) + row('Email', d.customerEmail) + row('Phone', d.contactNumber + (d.whatsapp === 'Yes' ? ' (WhatsApp)' : '')) + row('Emergency', d.emergencyContactNumber) + row(d.idType || 'ID', d.passportId) + row('Nationality', d.nationality) + row('ID photo', photo ? 'Attached ✓' : ''));
}
$('#summary').addEventListener('click', e => { const b = e.target.closest('button[data-go]'); if (b) show(+b.dataset.go, true); });

/* ============ SUBMIT + OFFLINE QUEUE ============ */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('hhl', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('queue', { keyPath: 'id', autoIncrement: true });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
const tx = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('queue', mode), s = t.objectStore('queue'); const q = fn(s); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); }); };
const qAdd = p => tx('readwrite', s => s.add({ payload: p, at: Date.now() }));
const qAll = () => tx('readonly', s => s.getAll());
const qDel = id => tx('readwrite', s => s.delete(id));

async function send(payload, action = 'submitReservation') {
  if (!ENDPOINT) { const e = new Error('NO_ENDPOINT'); e.code = 'BACKEND'; throw e; }
  const res = await fetch(ENDPOINT, {
    method: 'POST', redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // simple request: no CORS preflight
    body: JSON.stringify({ action, data: payload })
  });
  const text = await res.text();
  let j; try { j = JSON.parse(text); } catch { const e = new Error('BACKEND_NOT_READY'); e.code = 'BACKEND'; throw e; }
  return j;
}

/* ============ ANTI-SPAM: trap field, speed check, Turnstile, emailed code ============ */
const T0 = Date.now();                                   // when the guest opened the form
const TS_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';
// a field real people never see or fill: robots that fill every box give themselves away
const hp = document.createElement('input');
hp.type = 'text'; hp.name = 'hhl_extra'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
hp.style.cssText = 'position:absolute;left:-9999px;top:auto;width:1px;height:1px;opacity:0;pointer-events:none';
form.append(hp);

let tsWid = null, tsDone = null, tsFail = null;
function loadTurnstile() {
  return new Promise((res, rej) => {
    if (window.turnstile) return res();
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
    s.onload = () => res(); s.onerror = () => rej(Object.assign(new Error('The security check could not load. Please check your internet and try again.'), { code: 'REJECT' }));
    document.head.append(s);
  });
}
async function getToken() {                              // a fresh single-use Turnstile token ('' if Turnstile is not set up)
  if (!TS_KEY) return '';
  await loadTurnstile();
  let box = $('#tsBox');
  if (!box) { box = document.createElement('div'); box.id = 'tsBox'; box.className = 'ts-box'; $('#msg').before(box); }
  return new Promise((resolve, reject) => {
    const to = setTimeout(() => reject(Object.assign(new Error('The security check took too long. Please try again.'), { code: 'REJECT' })), 30000);
    tsDone = t => { clearTimeout(to); resolve(t); };
    tsFail = () => { clearTimeout(to); reject(Object.assign(new Error('The security check did not pass. Please refresh the page and try again.'), { code: 'REJECT' })); };
    if (tsWid === null) {
      tsWid = window.turnstile.render(box, { sitekey: TS_KEY, appearance: 'interaction-only', execution: 'execute', callback: t => tsDone && tsDone(t), 'error-callback': () => tsFail && tsFail() });
    } else window.turnstile.reset(tsWid);
    window.turnstile.execute(tsWid);
  });
}
const spamFields = () => ({ hpField: hp.value, elapsedMs: Date.now() - T0 });
async function emailCode(email) {                        // asks the backend to email a 6-digit code
  const r = await send({ customerEmail: email, turnstileToken: await getToken(), ...spamFields() }, 'sendCode');
  if (!r.success) throw Object.assign(new Error(r.message || 'We could not send the code.'), { code: 'REJECT' });
}
/* a small card asking for the code; resolves with the code, or null if the guest closes it */
function askCode(email, note) {
  return new Promise(resolve => {
    $$('.tp-pop').forEach(p => p.classList.add('hidden'));
    let shade = $('.tp-shade'); if (!shade) { shade = document.createElement('div'); shade.className = 'tp-shade hidden'; document.body.append(shade); }
    const c = document.createElement('div'); c.className = 'tp-pop cf'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Enter your email code');
    c.innerHTML = '<div class="tp-head"><b>Check your email</b></div><p class="cf-text">We sent a 6-digit code to <b></b>. Type it here to finish your reservation. Check your spam folder if you can\'t see it.</p>' +
      '<input class="otp-in" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="------" aria-label="6-digit code">' +
      '<p class="otp-note" role="status"></p>' +
      '<div class="cf-actions"><button type="button" class="btn primary" data-ok>Verify and submit</button><button type="button" class="btn ghost" data-resend>Send a new code</button><button type="button" class="btn ghost" data-no>Cancel</button></div>';
    c.querySelector('b').textContent = email;
    const inp = c.querySelector('.otp-in'), nt = c.querySelector('.otp-note'), ok = c.querySelector('[data-ok]'), rs = c.querySelector('[data-resend]');
    nt.textContent = note || '';
    document.body.append(c); shade.classList.remove('hidden'); setTimeout(() => inp.focus({ preventScroll: true }), 150);
    const close = v => { c.remove(); shade.classList.add('hidden'); resolve(v); };
    const go = () => { const v = inp.value.replace(/\D/g, ''); if (v.length !== 6) { nt.textContent = 'Please type the 6 digits from the email.'; inp.focus(); return; } close(v); };
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); if (inp.value.length === 6) go(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    ok.addEventListener('click', go);
    c.querySelector('[data-no]').addEventListener('click', () => close(null));
    rs.addEventListener('click', async () => {
      rs.disabled = true; nt.textContent = 'Sending a new code…';
      try { await emailCode(email); nt.textContent = 'A new code is on its way.'; }
      catch (err) { nt.textContent = err.message || 'We could not send a new code.'; }
      setTimeout(() => { rs.disabled = false; }, 20000);
    });
  });
}

let lastResult = null;
async function submit() {
  const btn = $('#nextBtn'), msg = $('#msg');
  msg.className = 'msg'; msg.textContent = '';
  // revalidate everything
  for (let i = 0; i < STEPS; i++) if (Object.keys(RULES[i]()).length) { show(i); validateStep(i); return; }
  const payload = collect(); payload.passportPhoto = { fileName: photo.fileName, mimeType: photo.mimeType, data: photo.data };
  btn.classList.add('loading'); btn.disabled = true; $('#nextTxt').textContent = 'Submitting…';
  try {
    if (!navigator.onLine) throw Object.assign(new Error('You are offline. Please reconnect to the internet: we email you a code to confirm your address before sending your reservation.'), { code: 'REJECT' });
    Object.assign(payload, spamFields());
    await emailCode(payload.customerEmail);              // layers 1 to 3 are checked here; the guest gets a 6-digit code
    let note = '';
    for (;;) {
      const code = await askCode(payload.customerEmail, note);
      if (code === null) throw Object.assign(new Error('cancelled'), { code: 'CANCEL' });
      payload.emailCode = code; payload.elapsedMs = Date.now() - T0; payload.hpField = hp.value;
      $('#nextTxt').textContent = 'Submitting…';
      const r = await send(payload);
      if (r.success) { finish(payload, r); break; }
      if (/code/i.test(r.message || '')) { note = r.message; continue; } // wrong or expired code: ask again
      throw Object.assign(new Error(r.message || 'Submission failed.'), { code: 'REJECT' });
    }
  } catch (err) {
    if (err && err.code === 'CANCEL') {
      /* the guest closed the code box: nothing to show */
    } else {
      msg.className = 'msg error';
      msg.innerHTML = (err.code === 'BACKEND' || err instanceof TypeError)
        ? 'We couldn\'t reach the booking service right now. Your details are saved on this device. Please try again in a moment, or call <a href="tel:+9779851090217">+977 985-1090217</a>.'
        : esc(err.message || 'Something went wrong. Please try again.');
      msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  } finally {
    btn.classList.remove('loading'); btn.disabled = false; $('#nextTxt').textContent = 'Submit reservation';
  }
}

function finish(payload, r) {
  lastResult = { payload, r };
  clientId = newId(); // the next reservation gets its own id
  localStorage.removeItem(DRAFT_KEY);
  const s = $('#success');
  if (r) {
    $('#okTitle').textContent = 'Reservation received!';
    $('#okText').textContent = r.emailSent === false
      ? 'We have your reservation. We could not send the confirmation email just now, so the hotel will contact you shortly. You can also call us.'
      : 'A confirmation PDF is on its way to ' + payload.customerEmail + '. Check your spam folder if you don\'t see it.';
    $('#okRefs').innerHTML = `<div class="ref"><small>Booking confirmation no.</small><b>${esc(r.bookingConfirmationNo)}</b></div><div class="ref"><small>Reservation reference no.</small><b>${esc(r.reservationReferenceNo)}</b></div>`;
  } else {
    $('#okTitle').textContent = 'Saved. Sending soon';
    $('#okText').textContent = 'You\'re offline, so we\'ve stored your reservation safely on this device. It will be sent automatically as soon as you\'re back online. Keep this app installed.';
    $('#okRefs').innerHTML = '';
    if ('serviceWorker' in navigator && 'SyncManager' in window) navigator.serviceWorker.ready.then(r => r.sync.register('hhl-send')).catch(() => { });
  }
  s.classList.remove('hidden'); document.body.style.overflow = 'hidden'; s.scrollTop = 0;
}
/* start over: clears every answer, the saved draft, the photo and all messages, then returns to step 1 */
function resetForm() {
  try { localStorage.removeItem(DRAFT_KEY); } catch { }
  clientId = newId();
  $('#success').classList.add('hidden'); document.body.style.overflow = '';
  form.reset(); if (photo?.url) URL.revokeObjectURL(photo.url); photo = null;
  $('#dropFilled').classList.add('hidden'); $('#dropEmpty').classList.remove('hidden');
  $$('.err').forEach(e => { e.textContent = ''; });
  $$('.invalid').forEach(w => w.classList.remove('invalid'));
  const m = $('#msg'); m.className = 'msg'; m.textContent = '';
  $$('.stepper').forEach(paintStepper); syncConditionals(); syncQuick(); syncWhen(); show(0);
}
$('#againBtn').addEventListener('click', resetForm);
/* a gentle "are you sure?" card before anything is cleared */
(function initRestart() {
  const cf = document.createElement('div'); cf.className = 'tp-pop cf hidden'; cf.setAttribute('role', 'alertdialog'); cf.setAttribute('aria-label', 'Start over?');
  cf.innerHTML = '<div class="tp-head"><b>Start over?</b></div><p class="cf-text">This clears everything you have typed so far, and you begin again from step 1.</p><div class="cf-actions"><button type="button" class="btn primary" data-yes>Yes, clear the form</button><button type="button" class="btn ghost" data-no>No, keep my answers</button></div>';
  document.body.append(cf);
  let shade = $('.tp-shade'); if (!shade) { shade = document.createElement('div'); shade.className = 'tp-shade hidden'; document.body.append(shade); }
  const ask = () => { $$('.tp-pop').forEach(p => p.classList.add('hidden')); cf.classList.remove('hidden'); shade.classList.remove('hidden'); };
  cf.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    cf.classList.add('hidden'); shade.classList.add('hidden');
    if (b.hasAttribute('data-yes')) { resetForm(); toast('Cleared. You can start again.'); }
  });
  ['#restartBtn', '#restartBtn2'].forEach(s => $(s).addEventListener('click', ask));
})();

async function flushQueue() {
  if (!navigator.onLine) return;
  let items = []; try { items = await qAll(); } catch { return; }
  for (const it of items) {
    try {
      const r = await send(it.payload);
      if (r.success) { await qDel(it.id); toast(`Offline reservation sent ✓ Ref ${r.reservationReferenceNo || ''}`, 6000); }
    } catch { break; }
  }
}
addEventListener('online', () => { setOffline(); flushQueue(); });
addEventListener('offline', setOffline);
function setOffline() { $('#offlineBar').classList.toggle('hidden', navigator.onLine); }
navigator.serviceWorker?.addEventListener('message', e => { if (e.data === 'flush') flushQueue(); });

/* calendar (.ics) */
$('#icsBtn').addEventListener('click', () => {
  if (!lastResult) return;
  const p = lastResult.payload, f = v => v.replace(/[-:]/g, '').slice(0, 13) + '00';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hotel Hera Lodge//EN', 'BEGIN:VEVENT',
    `UID:${Date.now()}@heralodge`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${f(p.checkIn)}`, `DTEND:${f(p.checkOut)}`, 'SUMMARY:Stay at Hotel Hera Lodge',
    'LOCATION:Road No. 5\\, Tilganga\\, Kathmandu 44600\\, Nepal',
    `DESCRIPTION:${p.roomType}${lastResult.r ? '\\nRef: ' + lastResult.r.reservationReferenceNo : ''}\\nCall: +977 985-1090217`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'hera-lodge-stay.ics'; a.click();
});

/* ============ DRAFT AUTOSAVE ============ */
function save() {
  try {
    const d = {};
    $$('input[name],select,textarea', form).forEach(el => {
      if (el.type === 'file') return;
      if (el.type === 'radio') { if (el.checked) d[el.name] = el.value; }
      else if (el.type === 'checkbox') d[el.name] = el.checked;
      else d[el.name] = el.value;
    });
    d.__step = cur; localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  } catch { }
}
form.addEventListener('input', save); form.addEventListener('change', save);
function restore() {
  let d; try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { }
  if (!d) return;
  Object.entries(d).forEach(([k, v]) => {
    if (k === '__step' || k === 'termsAccepted') return;
    const els = form.querySelectorAll(`[name="${k}"]`); if (!els.length) return;
    els.forEach(el => { if (el.type === 'radio') el.checked = el.value === v; else if (el.type === 'checkbox') el.checked = !!v; else el.value = v; });
  });
  // drop past check-in dates
  if (cd.value && cd.value < cd.min) cd.value = ct.value = od.value = ot.value = '';
  $$('.stepper').forEach(paintStepper); syncConditionals(); syncQuick(); syncWhen();
  if (val('customerName') || ci.value) toast('Welcome back. We restored your draft 👋');
}

/* ============ INSTALL ============ */
let deferred;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#installBtn').classList.remove('hidden'); });
$('#installBtn').addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('#installBtn').classList.add('hidden'); });
addEventListener('appinstalled', () => $('#installBtn').classList.add('hidden'));
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !navigator.standalone) $('#iosHint').classList.remove('hidden');

/* hero mouse-parallax: cover drifts slowly (far), leaves move more (near) */
const far = $('.hero .cover-img'), near = $('.hero-leaves');
addEventListener('pointermove', e => {
  if (!far || !near || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
  far.style.transform = `translate(${x * -10}px,${y * -4}px)`; near.style.transform = `translate(${x * -22}px,${y * -8}px)`;
}, { passive: true });
/* ============ SERVICE WORKER ============ */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  if (process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => { });
  else navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => { });
}

/* ============ INIT ============ */
restore(); setOffline(); show(0); layoutRoad(); flushQueue();
}
