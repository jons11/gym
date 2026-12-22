'use strict';
/* Gym · app de entreno. Todo se guarda en el móvil (IndexedDB). */
const VERSION = '1.2.4';

/* ---------- utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = v => Math.round(v * 100) / 100;
const fmtKg = v => v == null ? '–' : r2(v).toLocaleString('es-ES', { maximumFractionDigits: 2 });
const fmtD = (v, sign) => { const s = r2(Math.abs(v)).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return sign ? (v > 0 ? '+' : v < 0 ? '−' : '') + s : s; };
const parseNum = s => { const v = parseFloat(String(s ?? '').replace(',', '.')); return isNaN(v) ? null : v; };
const fmtT = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => iso(new Date());
const pISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dBetween = (a, b) => Math.round((pISO(b) - pISO(a)) / 864e5);
const addDays = (s, n) => { const d = pISO(s); d.setDate(d.getDate() + n); return iso(d); };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const D3 = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const M3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const ML = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fDia = s => { const d = pISO(s); return D3[d.getDay()] + ' ' + d.getDate() + ' ' + M3[d.getMonth()]; };
const fDiaL = s => { const d = pISO(s); return DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + M3[d.getMonth()]; };
const uid = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clone = o => JSON.parse(JSON.stringify(o));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  pen: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  dl: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 19h16"/></svg>',
  up: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  tabE: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>',
  tabP: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 10a4 4 0 0 1 8 0M12 10l1.5-2"/></svg>',
  tabD: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M9 7c0-1.5 1-2.5 2-3M14 7c0-1.5 1-2.5 2-3"/></svg>',
  tabA: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l-1 6 4 4H6l4-4z"/><path d="M12 14v6"/></svg>',
  tabH: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 3.5v5h5"/><path d="M12 7.5V12l3 2"/></svg>',
};

/* ---------- almacenamiento ---------- */
const DB = {
  db: null,
  open() { return new Promise((ok, ko) => { const r = indexedDB.open('gym', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { this.db = r.result; ok(); }; r.onerror = () => ko(r.error); }); },
  get(k) { return new Promise((ok, ko) => { const q = this.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); }); },
  set(k, v) { return new Promise((ok, ko) => { const t = this.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(); t.onerror = () => ko(t.error); }); },
};
const emptyState = () => ({ app: 'gym', format: 1, settings: { theme: 'negro', sound: true, vibrate: true, backupEveryDays: 7, lastBackup: null, routineOrder: [] }, routines: [], exercises: {}, sessions: [], bodyweights: [], pending: { freeMeals: 0, drinks: 0, tags: [], note: '' }, phases: [], foods: {}, diets: [], active: null });
let S = null;
const U = { view: 'hoy', sheet: null, range: '1a', edit: null, pendingRestore: null, hf: null, hs: null, hScroll: 0, rScroll: 0 };
let saveT = null;
function save(now) {
  clearTimeout(saveT);
  const f = () => DB.set('state', S).catch(e => toast('No se pudo guardar: ' + e.message));
  if (now) return f();
  saveT = setTimeout(f, 250);
}

/* ---------- datos ---------- */
const R = id => S.routines.find(r => r.id === id);
const EX = id => S.exercises[id];
const VAR = (ex, vid) => ex.variants.find(v => v.id === vid) || ex.variants[0];
const orderedRoutines = () => (S.settings.routineOrder.length ? S.settings.routineOrder : S.routines.map(r => r.id)).map(R).filter(Boolean);
const lastSession = rid => { for (let i = S.sessions.length - 1; i >= 0; i--) if (S.sessions[i].routineId === rid) return S.sessions[i]; return null; };
function sortSessions() { S.sessions.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.startedAt || 0) - (b.startedAt || 0)); }

function lastFor(exId, vid) {
  for (let i = S.sessions.length - 1; i >= 0; i--) {
    const s = S.sessions[i];
    const en = s.entries.find(e => e.exerciseId === exId);
    if (!en) continue;
    const sets = en.sets.filter(x => (x.v || en.variantId) === vid);
    const work = sets.filter(x => x.type !== 'warm'), warm = sets.filter(x => x.type === 'warm');
    const byK = arr => { const o = []; arr.forEach((x, i) => { const k = x.k ?? i; if (o[k] === undefined) o[k] = x; }); return o; };
    if (work.some(x => x.reps != null || x.skipped)) return { date: s.date, work: byK(work), warm: byK(warm) };
  }
  return null;
}

function weekInfo() {
  const order = orderedRoutines().map(r => r.id);
  const t = today();
  const first = order[0];
  let start = null;
  for (let i = S.sessions.length - 1; i >= 0; i--) {
    const s = S.sessions[i];
    if (s.routineId === first) { if (dBetween(s.date, t) < 7) start = s.date; break; }
  }
  const done = {};
  if (start) S.sessions.forEach(s => { if (s.date >= start) done[s.routineId] = s.date; });
  const next = order.find(r => !done[r]) || first;
  return { start, done, next, order };
}

/* ---------- sesión en curso ---------- */
function planSets(v) {
  return [
    ...(v.warmup || []).map((w, k) => ({ type: 'warm', k, kg: w.kg, extra: w.extra || 0, reps: null, v: v.id, planReps: w.reps ?? null, fixed: w.note || null })),
    ...(v.sets || []).map((p, k) => ({ type: 'work', k, kg: p.kg, extra: p.extra || 0, target: p.target ?? null, reps: null, v: v.id, fixed: p.note || null })),
  ];
}
function ensureEntry(exId) {
  const a = S.active;
  if (!a.entries[exId]) { const v = EX(exId).variants[0]; a.entries[exId] = { variantId: v.id, sets: planSets(v) }; }
  return a.entries[exId];
}
const cardioTxt = c => [(c.name || 'Cardio') + (c.min != null ? ' ' + fmtKg(c.min) + ' min' : ''), c.speed != null ? 'vel ' + fmtKg(c.speed) : '', c.incline != null ? 'incl ' + fmtKg(c.incline) : ''].filter(Boolean).join(' · ');
function planSlot(s, en) { const ex = EX(S.active.cur), v = ex && VAR(ex, s.v || en.variantId), arr = v && (s.type === 'warm' ? v.warmup : v.sets); return (arr && arr[s.k]) || null; }
const isLogged = s => s.reps != null || s.skipped;
const curIdx = en => en.sets.findIndex(s => !isLogged(s));
// Cada máquina tiene sus propias series del día: en.sets = las de la máquina elegida, en.other[vid] = las de las demás.
const allSets = en => [en.sets, ...Object.values(en.other || {})];
const nWork = ss => ss.filter(s => s.type === 'work' && isLogged(s)).length;
const enDone = en => allSets(en).some(ss => ss.length && ss.every(isLogged));
function showVar(en, vid) { // pasa a la máquina vid sin tocar las series de la otra
  if (en.variantId === vid) return;
  en.other = en.other || {};
  en.other[en.variantId] = en.sets;
  en.sets = en.other[vid] || planSets(VAR(EX(S.active.cur), vid));
  delete en.other[vid];
  en.variantId = vid;
}
function showBest(en) { // al volver a un ejercicio: si en la máquina elegida no hay nada y en otra sí, enseña esa
  if (en.sets.some(isLogged)) return;
  const best = Object.entries(en.other || {}).filter(([, ss]) => ss.some(isLogged)).sort((x, y) => nWork(y[1]) - nWork(x[1]))[0];
  if (best) showVar(en, best[0]);
}
function startSession(rid) {
  const r = R(rid);
  S.active = { id: uid('s'), routineId: rid, date: today(), startedAt: Date.now(), restDelta: 0, order: [...r.exercises], cur: r.exercises[0], entries: {}, cardio: r.cardio ? { ...r.cardio, done: true } : null, timer: { state: 'idle' } };
  if (r.exercises[0]) ensureEntry(r.exercises[0]);
  U.sheet = null; save(); go('entreno'); keepAwake();
}
function restDur() {
  const a = S.active; if (!a) return 60;
  const ex = EX(a.cur), r = R(a.routineId);
  return Math.max(15, ((ex && ex.rest) || (r && r.rest) || 60) + (a.restDelta || 0));
}
function finishSession() {
  const a = S.active; if (!a) return;
  const entries = [];
  a.order.forEach(id => {
    const en = a.entries[id];
    if (!en) { const ex = EX(id); if (ex) entries.push({ exerciseId: id, variantId: ex.variants[0].id, sets: [], notDone: true }); return; }
    // las series de cada máquina, cada una con su máquina (en el orden de las máquinas del ejercicio)
    const ex = EX(id), ord = ex ? ex.variants.map(v => v.id) : [], pos = vid => { const i = ord.indexOf(vid); return i < 0 ? 99 : i; };
    const groups = { ...(en.other || {}), [en.variantId]: en.sets };
    const vids = Object.keys(groups).sort((x, y) => pos(x) - pos(y));
    const sets = vids.flatMap(vid => groups[vid].filter(s => isLogged(s) || s.note).map(s => { const o = { ...s, v: s.v || vid }; delete o.planReps; return o; }));
    const main = vids.slice().sort((x, y) => nWork(groups[y]) - nWork(groups[x]) || (y === en.variantId) - (x === en.variantId))[0];
    entries.push(sets.some(isLogged) ? { exerciseId: id, variantId: main, sets } : { exerciseId: id, variantId: main, sets, notDone: true });
  });
  const any = entries.some(e => e.sets.length); // solo se guarda si hay algo apuntado (series o notas)
  stopTimer(true);
  if (any) {
    S.sessions.push({ id: a.id, routineId: a.routineId, date: a.date, done: true, startedAt: a.startedAt, endedAt: Date.now(), entries, cardio: a.cardio ? { ...a.cardio } : undefined });
    sortSessions();
  }
  S.active = null; releaseWake(); save(true);
  if (any) { U.hf = null; U.hs = a.id; go('hdet'); toast('Entreno guardado'); } // resumen del entreno
  else { go('hoy'); toast('No había nada apuntado: no se ha guardado'); }
}

/* ---------- cronómetro ---------- */
let ctx = null, nodes = [], wake = null;
function audio() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => { }); }
function beep(t, f, len, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'square'; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.setValueAtTime(vol, t + len - .03); g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02); nodes.push(o);
}
function cancelBeeps() { nodes.forEach(o => { try { o.stop(); } catch (e) { } }); nodes = []; }
function schedule() {
  cancelBeeps();
  const t = S.active && S.active.timer;
  if (!S.settings.sound || !ctx || !t || t.state !== 'rest') return;
  const rem = (t.end - Date.now()) / 1000, t0 = ctx.currentTime + rem;
  if (rem > 10) beep(t0 - 10, 660, .3, .2);
  [3, 2, 1].forEach(s => { if (rem > s) beep(t0 - s, 880, .12, .18); });
}
function startRest() {
  const a = S.active; audio();
  const d = restDur();
  a.timer = { state: 'rest', start: Date.now(), end: Date.now() + d * 1000, dur: d };
  schedule(); keepAwake(); save();
}
function restAfterLog(en) { // tras apuntar una serie
  const r = R(S.active.routineId);
  if (curIdx(en) >= 0 || (r && r.restAfterLast)) startRest(); else { stopTimer(true); save(); }
}
function stopTimer(silent) { const a = S.active; if (!a) return; a.timer = { state: 'idle' }; cancelBeeps(); if (!silent) { save(); drawTimer(); } }
function finishRest(silent) {
  const t = S.active.timer; t.state = 'go'; t.goAt = Math.min(t.end, Date.now());
  if (silent) cancelBeeps();
  else if (S.settings.vibrate) { try { navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 600]); } catch (e) { } }
  save(); drawTimer();
}
function adjRest(d) {
  const a = S.active; a.restDelta = (a.restDelta || 0) + d;
  if (restDur() === 15 && d < 0) a.restDelta = 15 - (restDur() - a.restDelta);
  const t = a.timer;
  if (t.state === 'rest') { t.end += d * 1000; t.dur = Math.max(15, t.dur + d); if (t.end <= Date.now()) finishRest(true); else schedule(); }
  save(); drawTimer();
}
function drawTimer() {
  const el = $('#tm'); if (!el || !S.active) return;
  const t = S.active.timer || { state: 'idle' }, now = Date.now();
  el.className = t.state;
  let time, lbl = 'Descanso', sub, fill = 0;
  if (t.state === 'rest') { const rem = (t.end - now) / 1000; time = fmtT(rem); fill = 100 * Math.max(0, rem) / t.dur; sub = 'de ' + fmtT(t.dur); }
  else if (t.state === 'go') { time = 'START'; lbl = 'Siguiente serie'; sub = 'descanso terminado hace ' + fmtT((now - t.goAt) / 1000); }
  else { time = fmtT(restDur()); sub = 'parado · toca Empezar'; }
  $('#tmTime').textContent = time; $('#tmLbl').textContent = lbl; $('#tmSub').textContent = sub; $('#tmFill').style.width = fill + '%';
  const b = $('#tmBtn'), want = t.state === 'idle' ? 'restart' : 'skip';
  if (b && b.dataset.a !== want) { b.dataset.a = want; b.className = want === 'restart' ? 'start' : 'skip'; b.innerHTML = want === 'restart' ? ICON.play + 'Empezar' : t.state === 'go' ? 'Parar' : 'Saltar'; }
  else if (b && want === 'skip') b.textContent = t.state === 'go' ? 'Parar' : 'Saltar';
}
function tick() {
  const a = S && S.active; if (!a) return;
  if (a.timer && a.timer.state === 'rest' && Date.now() >= a.timer.end) finishRest(false);
  else if (a.timer && a.timer.state !== 'idle') drawTimer();
}
async function keepAwake() { try { if ('wakeLock' in navigator && !wake && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => wake = null); } } catch (e) { } }
function releaseWake() { if (wake) { wake.release().catch(() => { }); wake = null; } }

/* ---------- toast ---------- */
let toastT = null, toastFn = null;
function toast(msg, btn, fn) {
  $('#toastTx').textContent = msg;
  const b = $('#toastBtn'); b.textContent = btn || 'OK'; toastFn = fn || null;
  $('#toast').classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('show'), fn ? 6000 : 3000);
}
$('#toastBtn').addEventListener('click', () => { $('#toast').classList.remove('show'); const f = toastFn; toastFn = null; if (f) f(); });

/* ---------- navegación ---------- */
function hideToast() { clearTimeout(toastT); $('#toast').classList.remove('show'); toastFn = null; }
function go(view, push = true) {
  U.view = view; U.sheet = null; hideToast();
  if (push) history.pushState({ v: view }, '');
  render(true);
}
addEventListener('popstate', e => {
  if (U.sheet) { U.sheet = null; renderSheet(); history.pushState({ v: U.view }, ''); return; }
  U.view = (e.state && e.state.v) || 'hoy'; render(true);
});

function nav() {
  const v = U.view;
  const g = ['hoy', 'entreno', 'sesion'].includes(v) ? 'e' : ['historial', 'hdet'].includes(v) ? 'h' : v === 'peso' ? 'p' : v === 'dieta' ? 'd' : 'a';
  const b = (k, a, ic, t) => `<button type="button" data-a="tab" data-t="${a}" ${g === k ? 'aria-current="page"' : ''}>${ic}${t}</button>`;
  return `<nav class="tabs">${b('e', 'e', ICON.tabE, 'Entreno')}${b('h', 'historial', ICON.tabH, 'Historial')}${b('p', 'peso', ICON.tabP, 'Peso')}${b('d', 'dieta', ICON.tabD, 'Dieta')}${b('a', 'ajustes', ICON.tabA, 'Ajustes')}</nav>`;
}

function render(resetScroll) {
  document.documentElement.dataset.theme = S.settings.theme || 'negro';
  const mc = document.querySelector('meta[name=theme-color]');
  if (mc) mc.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#000';
  const prev = $('#main'), top = prev && !resetScroll ? prev.scrollTop : 0;
  let html;
  if (!S.routines.length && !['ajustes'].includes(U.view)) html = vWelcome();
  else {
    if (['entreno', 'sesion'].includes(U.view) && !S.active) U.view = 'hoy';
    if (U.view === 'editar' && !U.edit) U.view = 'rutinas';
    html = ({ hoy: vHoy, entreno: vEntreno, sesion: vSesion, historial: vHist, hdet: vHistDet, peso: vPeso, dieta: vDieta, ajustes: vAjustes, rutinas: vRutinas, editar: vEditar })[U.view]();
  }
  $('#app').innerHTML = `<main id="main">${html}</main>${S.routines.length ? nav() : ''}`;
  // al volver del historial o del editor, la lista sigue donde estaba
  const keep = resetScroll && ({ historial: U.hScroll, rutinas: U.rScroll })[U.view];
  $('#main').scrollTop = keep || top;
  drawTimer(); renderSheet();
}

/* ---------- vistas ---------- */
function vWelcome() {
  return `<div style="display:flex;flex-direction:column;gap:14px;padding-top:24px">
  <h1 class="h1" style="font-size:48px">Gym</h1>
  <p style="margin:0;color:var(--soft)">Tus rutinas, tus series y tu peso, guardados en este móvil y sin necesitar cobertura.</p>
  <div class="card col"><div class="lbl">Primera vez</div>
  <p style="margin:0;font-size:14px;color:var(--soft)">Restaura la copia inicial que te pasó Claude (gym-copia-inicial.json) con tus rutinas, tus entrenos desde septiembre de 2025, tus pesos y tu dieta.</p>
  <button class="btn acc big" data-a="restore">${ICON.dl}Restaurar una copia</button>
  <button class="btn line" data-a="blank">Empezar desde cero</button></div>
  <p class="sub">Versión ${VERSION}</p></div>`;
}

function spark(list) {
  if (list.length < 2) return '';
  const ks = list.map(x => x.kg), lo = Math.min(...ks), hi = Math.max(...ks), rg = hi - lo || 1;
  const pts = list.map((x, i) => `${(1 + i * 108 / (list.length - 1)).toFixed(1)},${(4 + (hi - x.kg) / rg * 32).toFixed(1)}`);
  const lastP = pts[pts.length - 1].split(',');
  return `<svg width="110" height="40" viewBox="0 0 110 40" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${lastP[0]}" cy="${lastP[1]}" r="3.5" fill="var(--acc)"/></svg>`;
}
const bwSorted = () => [...S.bodyweights].sort((a, b) => a.date < b.date ? -1 : 1);

function vHoy() {
  const d = new Date(), wi = weekInfo(), a = S.active;
  let top = `<div><div class="sub">${cap(DIAS[d.getDay()])} ${d.getDate()} de ${ML[d.getMonth()]}</div><h1 class="h1">Hoy</h1></div>`;
  let main;
  if (a) {
    const r = R(a.routineId), n = a.order.length;
    const hechos = a.order.filter(id => { const en = a.entries[id]; return en && enDone(en); }).length;
    main = `<div class="card col" style="gap:12px"><div class="lbl">Entreno en curso</div>
      <div class="row" style="gap:14px"><div class="num" style="width:56px;height:56px;flex:none;border-radius:16px;background:var(--acc);color:var(--onacc);font-size:36px;font-weight:700;display:flex;align-items:center;justify-content:center">${esc(r.num)}</div><div class="h2">${esc(r.name)}</div></div>
      <div class="sub">${hechos} de ${n} ejercicios terminados</div>
      <button class="btn acc big" data-a="goEntreno">${ICON.play}Continuar</button></div>`;
  } else {
    const r = R(wi.next) || orderedRoutines()[0];
    const ls = lastSession(r.id);
    const names = r.exercises.map(id => EX(id) && EX(id).name).filter(Boolean);
    main = `<div class="card col" style="gap:12px"><div class="lbl">Toca hoy</div>
      <div class="row" style="gap:14px"><div class="num" style="width:56px;height:56px;flex:none;border-radius:16px;background:var(--acc);color:var(--onacc);font-size:36px;font-weight:700;display:flex;align-items:center;justify-content:center">${esc(r.num)}</div><div class="h2">${esc(r.name)}</div></div>
      <div class="sub" style="line-height:1.5">${r.exercises.length} ejercicios${r.cardio ? ' + cardio' : ''} · descanso ${fmtT(r.rest || 60)}${ls ? '<br>Última vez: ' + fDiaL(ls.date) : ''}</div>
      <div style="font-size:13px;color:var(--soft)">${esc(names.slice(0, 3).join(' · '))}${names.length > 3 ? ` · <span style="color:var(--mute)">+${names.length - 3} más</span>` : ''}</div>
      <button class="btn acc big" data-a="start" data-r="${r.id}">${ICON.play}Empezar</button>
      <button class="btn" style="background:transparent;color:var(--soft)" data-a="pickRoutine">Elegir otra rutina</button></div>`;
  }
  const tiles = wi.order.map(id => {
    const r = R(id);
    if (a && a.routineId === id) return `<div class="hoy"><span class="n">${esc(r.num)}</span><span style="font-weight:700">en curso</span></div>`;
    if (wi.done[id]) return `<div><span class="row" style="gap:4px"><span class="n">${esc(r.num)}</span><span class="ok">${ICON.check}</span></span><span>${fDia(wi.done[id]).split(' ').slice(0, 2).join(' ')}</span></div>`;
    if (!a && id === wi.next) return `<div class="hoy"><span class="n">${esc(r.num)}</span><span style="font-weight:700">hoy</span></div>`;
    return `<div class="pend"><span class="n">${esc(r.num)}</span><span>pendiente</span></div>`;
  }).join('');
  const week = `<div class="col"><div class="lbl">Esta semana${wi.start ? ' · desde el ' + fDia(wi.start).split(' ').slice(0, 2).join(' ') : ''}</div><div class="wk">${tiles}</div></div>`;
  const bw = bwSorted(); let pesoCard = '';
  if (bw.length) {
    const l = bw[bw.length - 1], p = bw[bw.length - 2];
    pesoCard = `<button class="card row" style="text-align:left;width:100%" data-a="tab" data-t="peso"><div class="grow"><div class="lbl">Peso</div><div class="num" style="font-size:32px;font-weight:700;line-height:1.1">${fmtKg(l.kg)} <span style="font-size:16px;color:var(--mute)">kg</span></div><div style="font-size:12px;color:var(--mute)">${fDia(l.date)}${p ? ` · <span style="color:var(--acc);font-weight:600">${fmtD(l.kg - p.kg, true)} kg</span>` : ''}</div></div>${spark(bw.slice(-7))}</button>`;
  }
  return top + main + week + pesoCard + backupNag();
}
function backupNag() {
  const st = S.settings; if (!st.backupEveryDays) return '';
  if (st.lastBackup && dBetween(st.lastBackup, today()) < st.backupEveryDays) return '';
  return `<div class="tint"><span class="ok">${ICON.dl}</span><div class="grow" style="font-size:13px;line-height:1.35">${st.lastBackup ? 'Toca hacer la copia de seguridad (la última fue el ' + fDia(st.lastBackup) + ')' : 'Aún no has hecho ninguna copia de seguridad'}</div><button class="btn acc sm" data-a="backup">Hacer copia</button></div>`;
}

function chipRange(base) { const lo = Math.max(1, base - 6); return Array.from({ length: 9 }, (_, i) => lo + i); }

function vEntreno() {
  const a = S.active, r = R(a.routineId);
  if (!a.cur || !EX(a.cur)) return vSesion();
  const ex = EX(a.cur), en = ensureEntry(a.cur), v = VAR(ex, en.variantId), last = lastFor(ex.id, en.variantId);
  const pos = a.order.indexOf(a.cur) + 1, ci = curIdx(en);
  const head = `<div class="row" style="height:44px"><button class="iconbtn" data-a="sesion" aria-label="Ver la rutina">${ICON.back}</button><div class="grow"><div style="font-size:12px;color:var(--mute)">Rutina ${esc(r.num)}</div><div style="font-size:15px;font-weight:600">${esc(r.name)}</div></div><button class="pill" data-a="sesion" aria-label="Ejercicio ${pos} de ${a.order.length}">${pos}/${a.order.length}</button></div>`;
  const timer = `<div id="tm" class="idle"><button type="button" class="tmmain" data-a="tmTap" aria-label="Cronómetro de descanso"><span class="lbl" id="tmLbl">Descanso</span><span id="tmTime">${fmtT(restDur())}</span><span id="tmBar"><span id="tmFill"></span></span><span id="tmSub"></span></button><div class="tmbtns"><button type="button" data-a="rest" data-d="-15">−15</button><button type="button" data-a="rest" data-d="15">+15</button><button type="button" id="tmBtn" class="skip" data-a="skip">Saltar</button></div></div>`;
  const vids = ex.variants.length > 1 ? `<div class="seg" role="group" aria-label="Máquina de hoy">${ex.variants.map(x => `<button type="button" data-a="variant" data-v="${x.id}" aria-pressed="${x.id === en.variantId}">${esc(x.name)}</button>`).join('')}</div>` : '';
  const title = `<div class="col" style="gap:6px"><div class="row" style="gap:12px"><h1 class="h1 grow" style="font-size:30px;line-height:1.05">${esc(ex.name)}</h1>${ex.video ? `<a class="btn" href="${esc(ex.video)}" target="_blank" rel="noopener">${ICON.play}Vídeo</a>` : ''}</div>
    ${vids}<div class="row" style="justify-content:space-between"><span class="sub">${esc(ex.scheme || '')}${ex.scheme ? ' · ' : ''}descanso ${fmtT(restDur())}</span><button class="btn sm" style="background:transparent;color:var(--mute)" data-a="editEx" data-id="${ex.id}">${ICON.pen} Editar</button></div>
    ${ex.note ? `<button type="button" class="tint gn" data-a="gnote" aria-label="Nota general: ${esc(ex.note)}. Toca para cambiarla">${ICON.pin}<span>${esc(ex.note)}</span></button>` : `<button type="button" class="gn0" data-a="gnote">+ Nota general</button>`}</div>`;
  let wk = 0;
  const rows = en.sets.map((s, i) => {
    const isW = s.type === 'warm';
    const l = last ? (isW ? last.warm[s.k] : last.work[s.k]) : null;
    const lbl = isW ? 'C' + (s.k + 1) : String(s.k + 1);
    const cur = i === ci;
    let hoy = '<span class="n m">–</span>';
    if (s.skipped) hoy = '<span class="n m">✕</span>';
    else if (s.reps != null) {
      const same = !isW && l && l.reps != null && !l.skipped && l.kg != null && s.kg != null && Math.abs(l.kg - s.kg) < .001 && (l.extra || 0) === (s.extra || 0);
      const arrow = same && s.reps > l.reps ? '<span class="up" aria-label="más que la última vez">▲</span>' : same && s.reps < l.reps ? '<span class="down" aria-label="menos que la última vez">▼</span>' : '';
      hoy = `<span class="n" style="color:var(--acc);font-weight:700">${s.reps}${arrow}</span>`;
    }
    const lastTx = l ? (l.skipped ? '✕' : (l.reps ?? '–')) : '–';
    const lastKg = l && l.kg != null && s.kg != null && Math.abs(l.kg - s.kg) > .001 ? `<span style="display:block;font:500 11px Inter;color:var(--mute)">${fmtKg(l.kg)}</span>` : '';
    const sug = !isW && !isLogged(s) && suggestUp(ex, s, l);
    const kgBtn = `<button type="button" data-a="kg" data-i="${i}" aria-label="Cambiar peso de ${isW ? 'calentamiento' : 'serie'} ${s.k + 1}"><span class="n" style="color:${cur ? 'var(--tx)' : 'var(--soft)'}">${fmtKg(s.kg)}</span>${s.extra ? `<span class="xb">+${s.extra}</span>` : ''}${sug ? '<span class="up" title="Toca subir">↑</span>' : `<span style="color:var(--faint)">${ICON.pen}</span>`}</button>`;
    let nota = (s.fixed ? `<span class="nota star">${esc(s.fixed)} $</span>` : '') + (s.note ? `<span class="nota today">${esc(s.note)}</span>` : '');
    nota = nota ? `<span class="notas">${nota}</span>` : `<span class="nota" style="color:var(--faint)">+ nota</span>`;
    const obj = isW ? (s.planReps ?? '') : (s.target ?? '–');
    return `<div class="tr ${cur ? 'cur' : ''} ${isW ? 'warm' : ''}"><button type="button" data-a="row" data-i="${i}" aria-label="Opciones de ${isW ? 'calentamiento' : 'serie'} ${s.k + 1}"><span class="n ${cur ? '' : 'm'}" style="${cur ? 'color:var(--acc);font-weight:700' : ''}">${lbl}</span></button>${kgBtn}<button type="button" data-a="row" data-i="${i}" aria-label="Repeticiones de hoy">${hoy}</button><span class="n" style="${cur ? '' : 'color:var(--soft)'}">${lastTx}${lastKg}</span><span class="n" style="${cur ? '' : 'color:var(--soft)'}">${obj}</span><button type="button" data-a="nota" data-i="${i}">${nota}</button></div>`;
  }).join('');
  const table = `<div><div class="tbl"><div class="tr hd"><span>#</span><span>KG</span><span>HOY</span><span>ÚLT.</span><span>OBJ.</span><span>NOTA</span></div>${rows || '<div class="empty">Este ejercicio no tiene series. Toca Editar para añadirlas.</div>'}</div>
    <div style="font-size:12px;color:var(--mute);padding:6px 4px 0">Toca un peso o una nota para cambiarlo, o el número de la serie para corregirla.${last ? ' Última vez: ' + fDiaL(last.date) + '.' : ''}</div></div>`;
  let bottom;
  const nextId = a.order[a.order.indexOf(a.cur) + 1];
  if (ci >= 0) {
    const s = en.sets[ci], l = last ? (s.type === 'warm' ? last.warm[s.k] : last.work[s.k]) : null;
    const base = s.type === 'warm' ? (s.planReps || (l && l.reps) || 10) : (s.target ?? (l && l.reps) ?? 10);
    const chips = chipRange(base).map(n => {
      const isL = l && l.reps === n, isO = s.type !== 'warm' && s.target === n;
      return `<button type="button" class="chip ${isO ? 'obj' : isL ? 'last' : ''}" data-a="rep" data-n="${n}">${n}${isO ? '<small>obj.</small>' : isL ? '<small>últ.</small>' : ''}</button>`;
    }).join('') + `<button type="button" class="chip txt" data-a="otro">Otro</button>`;
    bottom = `<div class="col"><div style="font-size:14px;color:var(--mute)">${s.type === 'warm' ? 'Calentamiento ' + (s.k + 1) : 'Serie ' + (s.k + 1)} · <span style="color:var(--tx);font-weight:600">${fmtKg(s.kg)} kg${s.extra ? ' +' + s.extra : ''}</span> · toca las repes y se apunta sola</div><div class="chips">${chips}</div></div>`;
  } else {
    bottom = `<div class="card col" style="gap:10px"><div style="font-weight:600">Ejercicio terminado</div>${nextId ? `<button class="btn acc big" data-a="next">Siguiente: ${esc(EX(nextId).name)}</button>` : `<button class="btn acc big" data-a="sesion">Ver la rutina y terminar</button>`}<button class="btn line" data-a="addSet">Añadir otra serie</button></div>`;
  }
  const foot = `<div class="row" style="justify-content:space-between;font-size:13px;color:var(--mute)">${nextId ? `<button data-a="next" style="color:var(--mute);min-height:40px;text-align:left">Siguiente: ${esc(EX(nextId).name)} ›</button>` : '<span>Último ejercicio</span>'}<button data-a="sesion" style="color:var(--mute);text-decoration:underline;min-height:40px">Ver rutina</button></div>`;
  return head + timer + title + table + bottom + foot;
}
function suggestUp(ex, s, l) {
  return !!(l && s.target != null && l.reps != null && !l.skipped && l.reps >= s.target && l.kg != null && s.kg != null && Math.abs(l.kg - s.kg) < .001 && (l.extra || 0) === (s.extra || 0));
}

function vSesion() {
  const a = S.active, r = R(a.routineId);
  const items = a.order.map((id, k) => {
    const ex = EX(id); if (!ex) return '';
    const en = a.entries[id];
    const best = en ? allSets(en).reduce((b, ss) => nWork(ss) > nWork(b) ? ss : b, en.sets) : [];
    const w = best.filter(s => s.type === 'work');
    const done = w.filter(isLogged).length, tot = en ? w.length : (ex.variants[0].sets || []).length;
    const st = en && tot && done === tot ? `<span class="ok">${ICON.check}</span>` : `<span style="color:var(--mute)">${done}/${tot}</span>`;
    return `<button class="li" data-a="openEx" data-id="${id}"><span class="row" style="gap:10px"><span class="num" style="font-size:18px;color:var(--mute);width:18px">${k + 1}</span><span>${esc(ex.name)}</span></span><span>${st}</span></button>`;
  }).join('');
  const cardio = a.cardio ? `<button class="li" data-a="cdOpen"><span class="row" style="gap:10px"><span class="num" style="font-size:18px;color:var(--mute);width:18px">+</span><span>Cardio · ${esc(cardioTxt(a.cardio))}</span></span><span>${a.cardio.done ? `<span class="ok">${ICON.check}</span>` : 'no hecho'}</span></button>` : '';
  return `<div class="row" style="height:44px">${a.cur ? `<button class="iconbtn" data-a="goEntreno" aria-label="Volver al ejercicio">${ICON.back}</button>` : ''}<div class="grow"><div style="font-size:12px;color:var(--mute)">Rutina ${esc(r.num)} · ${fDiaL(a.date)}</div><div style="font-size:15px;font-weight:600">${esc(r.name)}</div></div></div>
  <h1 class="h1">Rutina de hoy</h1><div class="sub">Haz los ejercicios en el orden que quieras: toca uno para abrirlo.</div>
  <div class="card list" style="padding:4px 14px">${items}${cardio}</div>
  <button class="btn acc big" data-a="finish">Terminar entreno</button>
  <button class="btn danger" data-a="discard">Descartar este entreno</button>`;
}

function trendOf(pts) { return pts.map((p, i) => { const w = pts.slice(Math.max(0, i - 3), i + 1); return { date: p.date, kg: w.reduce((s, x) => s + x.kg, 0) / w.length }; }); }
function chartSVG(range) {
  const all = bwSorted(); if (all.length < 2) return '<div class="empty">Aún no hay pesos suficientes para la gráfica.</div>';
  const end = all[all.length - 1].date;
  const days = { '3m': 91, '6m': 182, '1a': 365 }[range];
  const pts = days ? all.filter(p => dBetween(p.date, end) <= days) : all;
  if (pts.length < 2) return '<div class="empty">No hay pesos en este periodo.</div>';
  const start = days ? addDays(end, -days) : pts[0].date, span = Math.max(1, dBetween(start, end));
  const ks = pts.map(p => p.kg), lo = Math.floor(Math.min(...ks) - .5), hi = Math.ceil(Math.max(...ks) + .5);
  const X = d => 30 + dBetween(start, d) / span * 304, Y = k => 10 + (hi - k) / (hi - lo) * 128;
  const segs = arr => { const out = [[]]; arr.forEach((p, i) => { if (i && dBetween(arr[i - 1].date, p.date) > 120) out.push([]); out[out.length - 1].push(p); }); return out; };
  const line = (arr, attrs) => segs(arr).map(sg => `<polyline points="${sg.map(p => X(p.date).toFixed(1) + ',' + Y(p.kg).toFixed(1)).join(' ')}" ${attrs}/>`).join('');
  const trend = segs(pts).flatMap(trendOf);
  let g = '';
  (S.phases || []).forEach(ph => {
    const a = ph.start > start ? ph.start : start, b = ph.end && ph.end < end ? ph.end : end;
    if (a >= b) return;
    const w = X(b) - X(a), narrow = w < 60;
    g += `<rect x="${X(a).toFixed(1)}" y="2" width="${w.toFixed(1)}" height="140" rx="6" fill="var(--acc)" fill-opacity="0.08"/><text x="${(narrow ? X(a) - 4 : X(a) + 6).toFixed(1)}" y="15" ${narrow ? 'text-anchor="end"' : ''} font-family="Inter" font-size="10" font-weight="600" fill="var(--acc)">${esc(ph.name)}</text>`;
  });
  const mid = (lo + hi) / 2;
  [hi, mid, lo].forEach(k => { g += `<line x1="30" y1="${Y(k).toFixed(1)}" x2="334" y2="${Y(k).toFixed(1)}" stroke="var(--s3)"/><text x="0" y="${(Y(k) + 4).toFixed(1)}" font-family="Inter" font-size="10" fill="var(--mute)">${fmtKg(k)}</text>`; });
  // etiquetas de meses / años
  const sd = pISO(start), ed = pISO(end), labels = [];
  const yearly = span > 800;
  const d = new Date(sd.getFullYear(), yearly ? 0 : sd.getMonth() + 1, 1);
  while (d <= ed) { labels.push(new Date(d)); if (yearly) d.setFullYear(d.getFullYear() + 1); else d.setMonth(d.getMonth() + 1); }
  const stepL = Math.ceil(labels.length / 5);
  labels.forEach((l, i) => { if (i % stepL) return; const x = X(iso(l)); if (x < 40 || x > 326) return; g += `<text x="${x.toFixed(1)}" y="160" text-anchor="middle" font-family="Inter" font-size="10" fill="var(--mute)">${yearly ? l.getFullYear() : M3[l.getMonth()]}</text>`; });
  const lp = pts[pts.length - 1];
  return `<svg viewBox="0 0 340 168" role="img" aria-label="Gráfica de peso" style="display:block;width:100%;height:auto">${g}${line(pts, 'fill="none" stroke="var(--faint)" stroke-width="1.5" stroke-linejoin="round"')}${line(trend, 'fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"')}<circle cx="${X(lp.date).toFixed(1)}" cy="${Y(lp.kg).toFixed(1)}" r="4" fill="var(--tx)"/></svg>`;
}

const TAGS = ['Dormí mal', 'Enfermo', 'Viaje', 'Estrés'];
function vPeso() {
  const bw = bwSorted(), l = bw[bw.length - 1], p = S.pending;
  const head = `<div class="row" style="align-items:flex-end;justify-content:space-between"><div><h1 class="h1">Peso</h1><div class="sub">Apunta el peso cuando te peses</div></div>${l ? `<div style="text-align:right"><div class="num" style="font-size:34px;font-weight:700;line-height:1">${fmtKg(l.kg)} <span style="font-size:16px;color:var(--mute)">kg</span></div><div style="font-size:12px;color:var(--mute)">${fDia(l.date)}</div></div>` : ''}</div>`;
  const counter = (k, t, one, many) => `<div class="row"><div class="grow" style="font-size:14px;color:var(--soft)">${t}</div><button class="btn" style="width:44px;padding:0;background:var(--s3);font-size:22px" data-a="cnt" data-k="${k}" data-d="-1" aria-label="${one} menos">−</button><span class="num" style="width:30px;text-align:center;font-size:26px;font-weight:700" aria-live="polite">${p[k] || 0}</span><button class="btn" style="width:44px;padding:0;background:var(--s3);font-size:22px" data-a="cnt" data-k="${k}" data-d="1" aria-label="${one} más">+</button></div>`;
  const form = `<div class="card col" style="gap:10px">
    <div class="row"><label for="pesoIn" style="font-size:14px;font-weight:600" class="grow">Apuntar peso de hoy</label><input id="pesoIn" class="inp num" inputmode="decimal" placeholder="kg" style="width:110px;font-size:26px;font-weight:700;text-align:center" autocomplete="off"><button class="btn acc" style="height:48px" data-a="saveBw">Guardar</button></div>
    <div class="lbl" style="margin-top:4px">Esta semana (se guarda con el peso)</div>
    ${counter('freeMeals', 'Comidas libres', 'Una comida libre', 'comidas')}
    ${counter('drinks', 'Copas', 'Una copa', 'copas')}
    <div class="tags">${TAGS.map(t => `<button class="tag" data-a="tag" data-t="${esc(t)}" aria-pressed="${p.tags.includes(t)}">${esc(t)}</button>`).join('')}<button class="tag" style="border-style:dashed;color:var(--mute)" data-a="pnote">${p.note ? 'Comentario ✓' : '+ Comentario'}</button></div></div>`;
  let stats = '';
  if (l) {
    const ref = [...bw].reverse().find(x => dBetween(x.date, l.date) >= 28);
    const ph = (S.phases || []).filter(x => !x.end).slice(-1)[0];
    const f = ph && bw.find(x => x.date >= ph.start);
    stats = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${ref ? `<div class="stat"><span>Últimas 4 semanas</span><b>${fmtD(l.kg - ref.kg, true)} kg</b></div>` : ''}${f ? `<div class="stat"><span>Desde ${esc(ph.name.toLowerCase())} (${fDia(ph.start).split(' ').slice(1).join(' ')})</span><b>${fmtD(l.kg - f.kg, true)} kg</b></div>` : ''}</div>`;
  }
  const rg = [['3m', '3 m'], ['6m', '6 m'], ['1a', '1 año'], ['todo', 'Todo']];
  const chart = `<div class="card col" style="padding:12px 12px 8px"><div class="seg">${rg.map(([k, t]) => `<button data-a="range" data-r="${k}" aria-pressed="${U.range === k}">${t}</button>`).join('')}</div>${chartSVG(U.range)}<div class="row" style="gap:14px;font-size:11px;color:var(--mute);padding:0 4px"><span class="row" style="gap:5px"><span style="width:14px;height:3px;border-radius:2px;background:var(--acc)"></span>Tendencia</span><span class="row" style="gap:5px"><span style="width:14px;height:2px;background:var(--faint)"></span>Cada pesaje</span></div></div>`;
  const rev = [...bw].reverse().slice(0, 8);
  const list = rev.map((x, i) => {
    const prev = rev[i + 1]; const df = prev ? x.kg - prev.kg : null;
    const extra = [x.freeMeals ? x.freeMeals + (x.freeMeals === 1 ? ' comida libre' : ' comidas libres') : '', x.drinks ? x.drinks + (x.drinks === 1 ? ' copa' : ' copas') : '', ...(x.tags || []), x.note ? '“' + x.note + '”' : ''].filter(Boolean).join(' · ');
    return `<button class="wl" style="width:100%;text-align:left" data-a="bw" data-d="${x.date}"><span class="d">${fDia(x.date)}${extra ? `<span class="ex" style="display:block">${esc(extra)}</span>` : ''}</span><span class="k">${fmtKg(x.kg)}</span><span class="df ${df < 0 ? 'dn' : ''}">${df == null ? '' : fmtD(df, true)}</span></button>`;
  }).join('');
  return head + form + stats + chart + (list ? `<div class="col" style="gap:0">${list}</div>` : '');
}
function saveBw() {
  const kg = parseNum($('#pesoIn').value);
  if (kg == null || kg < 30 || kg > 250) { toast('Escribe tu peso en kg, por ejemplo 75,8'); return; }
  const p = S.pending, d = today();
  S.bodyweights = S.bodyweights.filter(x => x.date !== d);
  S.bodyweights.push({ date: d, kg: r2(kg), freeMeals: p.freeMeals || 0, drinks: p.drinks || 0, tags: [...p.tags], note: p.note || '', source: 'app' });
  S.pending = { freeMeals: 0, drinks: 0, tags: [], note: '' };
  save(); render(); toast('Peso guardado: ' + fmtKg(kg) + ' kg');
}

function foodVals(id, qty) { const f = S.foods[id]; if (!f) return { kcal: 0, p: 0, c: 0, f: 0 }; const m = f.unit === 'ud' ? qty : qty / 100; return { kcal: f.kcal * m, p: f.p * m, c: f.c * m, f: f.f * m }; }
function itemTxt(id, qty) { const f = S.foods[id]; if (!f) return esc(id); const n = f.name.replace(/\s*\(.*\)$/, ''); return f.unit === 'ud' ? `${qty === 1 ? '' : qty + ' × '}${esc(n.toLowerCase())}` : `${fmtKg(qty)} ${f.unit} ${esc(n.toLowerCase())}`; }
function vDieta() {
  const dts = [...(S.diets || [])].sort((a, b) => a.start < b.start ? -1 : 1), d = dts[dts.length - 1];
  if (!d) return `<h1 class="h1">Dieta</h1><div class="empty">Aún no hay ninguna dieta guardada.</div>`;
  const meals = d.meals.map(m => { const t = m.items.reduce((s, [id, q]) => { const v = foodVals(id, q); return { kcal: s.kcal + v.kcal, p: s.p + v.p }; }, { kcal: 0, p: 0 }); return { ...m, t }; });
  const T = d.meals.flatMap(m => m.items).reduce((s, [id, q]) => { const v = foodVals(id, q); return { kcal: s.kcal + v.kcal, p: s.p + v.p, c: s.c + v.c, f: s.f + v.f }; }, { kcal: 0, p: 0, c: 0, f: 0 });
  const k10 = v => (Math.round(v / 10) * 10).toLocaleString('es-ES');
  const r5 = v => Math.round(v / 5) * 5;
  return `<div><h1 class="h1">Dieta</h1><div class="sub">Desde el ${fDia(d.start)}${d.name ? ' · ' + esc(d.name.toLowerCase()) : ''}</div></div>
  <div class="card col" style="gap:10px"><div class="num" style="font-size:40px;font-weight:700;line-height:1;color:var(--acc)">≈ ${(Math.round(T.kcal / 50) * 50).toLocaleString('es-ES')} <span style="font-size:18px;color:var(--mute)">kcal / día</span></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${[['Proteína', T.p], ['Hidratos', T.c], ['Grasa', T.f]].map(([n, v]) => `<div style="background:var(--bg);border-radius:12px;padding:8px 10px"><div style="font-size:11px;color:var(--mute)">${n}</div><div class="num" style="font-size:22px;font-weight:700">${Math.round(v)} g</div></div>`).join('')}</div></div>
  <div class="col">${meals.map(m => `<div class="meal"><div class="row" style="justify-content:space-between;align-items:baseline"><span class="num" style="font-size:20px;font-weight:700;text-transform:uppercase">${esc(m.name)}</span><span style="font-size:13px;color:var(--mute)"><span class="num" style="font-size:17px;font-weight:700;color:var(--tx)">${r5(m.t.kcal)}</span> kcal · ${Math.round(m.t.p)} g prot.</span></div><div style="font-size:13px;line-height:1.4;color:var(--soft);margin-top:2px">${m.items.map(([id, q]) => itemTxt(id, q)).join(' · ')}</div></div>`).join('')}</div>
  <div class="sub" style="font-size:12px">Calorías aproximadas, calculadas con valores típicos de cada alimento. Pronto podrás editar la dieta desde aquí.</div>`;
}

function vAjustes() {
  const st = S.settings;
  const li = (a, t, v, extra = '') => `<button class="li" data-a="${a}" ${extra}><span>${t}</span><span>${v} ›</span></button>`;
  const temas = { negro: 'Negro total', grafito: 'Grafito', azul: 'Azul noche' };
  return `<div><h1 class="h1">Ajustes</h1><div class="sub">Todo se guarda en este móvil, también sin cobertura</div></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
    <button type="button" class="stat" style="text-align:left" data-a="tab" data-t="historial"><b style="color:var(--tx)">${S.sessions.length}</b><span>entrenos ›</span></button>
    <div class="stat"><b style="color:var(--tx)">${S.bodyweights.length}</b><span>pesajes</span></div>
    <div class="stat"><b style="color:var(--tx)">${orderedRoutines().length}</b><span>rutinas</span></div></div>
  <div class="card col" style="gap:10px"><div class="lbl">Copia de seguridad</div>
    <button class="btn acc big" style="height:52px;font-size:16px" data-a="backup">${ICON.dl}Hacer copia ahora</button>
    <div style="font-size:12px;line-height:1.4;color:var(--mute)">Crea un archivo con todo. En el menú de compartir elige Google Drive para guardarlo allí.${st.lastBackup ? ' Última copia: ' + fDia(st.lastBackup) + '.' : ' Aún no has hecho ninguna.'}</div>
    <div class="list">${li('backupEvery', 'Recordármelo', { 0: 'Nunca', 7: 'Cada semana', 14: 'Cada 2 semanas' }[st.backupEveryDays] || 'Cada semana')}</div></div>
  <div class="col" style="gap:0"><div class="lbl" style="padding:0 4px 4px">Exportar e importar</div><div class="list">
    ${li('csvE', 'Exportar entrenos a hoja de cálculo', 'CSV')}${li('csvP', 'Exportar pesos a hoja de cálculo', 'CSV')}${li('restore', 'Restaurar una copia', '')}</div></div>
  <div class="col" style="gap:0"><div class="lbl" style="padding:0 4px 4px">Preferencias</div><div class="list">
    ${li('theme', 'Tema', temas[st.theme] || 'Negro total')}${li('rutinas', 'Rutinas y ejercicios', orderedRoutines().length + ' rutinas')}${li('sound', 'Sonido del descanso', st.sound ? 'Activado' : 'Desactivado')}${li('vib', 'Vibración al acabar', st.vibrate ? 'Activada' : 'Desactivada')}</div></div>
  <div class="col" style="gap:0"><div class="lbl" style="padding:0 4px 4px">App</div><div class="list">
    ${li('checkUpd', U.newSW ? 'Hay una versión nueva lista' : 'Buscar actualización', U.newSW ? 'Recargar' : '')}</div></div>
  <div class="sub" style="text-align:center;font-size:12px">Gym · versión ${VERSION}</div>`;
}

function vRutinas() {
  const rs = orderedRoutines().map(r => `<div class="card col" style="gap:6px">
    <div class="row"><div class="h2 grow" style="font-size:24px">${esc(r.num)} · ${esc(r.name)}</div></div>
    <div class="list"><button class="li" data-a="restR" data-r="${r.id}"><span>Descanso entre series</span><span>${fmtT(r.rest || 60)} ›</span></button><button class="li" data-a="restLast" data-r="${r.id}"><span>Descanso tras la última serie</span><span>${r.restAfterLast ? 'Sí' : 'No'} ›</span></button>${r.cardio ? `<button class="li" data-a="cdOpen" data-r="${r.id}"><span>Cardio</span><span>${esc(cardioTxt(r.cardio))} ›</span></button>` : ''}</div>
    <div class="list">${r.exercises.map((id, k) => { const ex = EX(id); if (!ex) return ''; return `<div class="row" style="border-bottom:1px solid var(--s2);min-height:48px"><button class="grow" style="text-align:left;min-height:46px" data-a="editEx" data-id="${id}"><span style="display:block;font-size:14px">${esc(ex.name)}</span><span style="font-size:12px;color:var(--mute)">${esc(ex.scheme || '')}${ex.variants.length > 1 ? ' · ' + ex.variants.length + ' máquinas' : ''}</span></button><button class="iconbtn" style="width:36px;height:36px;background:transparent" data-a="mv" data-r="${r.id}" data-k="${k}" data-d="-1" aria-label="Subir">${ICON.up}</button><button class="iconbtn" style="width:36px;height:36px;background:transparent" data-a="mv" data-r="${r.id}" data-k="${k}" data-d="1" aria-label="Bajar">${ICON.down}</button></div>`; }).join('')}</div>
    <button class="btn dashed" data-a="newEx" data-r="${r.id}">+ Añadir ejercicio</button></div>`).join('');
  return `<div class="row" style="height:44px"><button class="iconbtn" data-a="tab" data-t="ajustes" aria-label="Volver">${ICON.back}</button><h1 class="h1" style="font-size:28px">Rutinas</h1></div>${rs}`;
}

/* editor de ejercicio: trabaja sobre un borrador en U.edit */
function vEditar() {
  const E = U.edit; if (!E) return vRutinas();
  const ex = E.ex, v = VAR(ex, E.vid), r = R(ex.routineId);
  const pos = r ? r.exercises.indexOf(ex.id) + 1 : 0;
  const warm = (v.warmup || []).map((w, k) => `<div class="er"><span class="num" style="font-size:17px;color:var(--mute)">C${k + 1}</span><input aria-label="Peso del calentamiento ${k + 1}" inputmode="decimal" data-f="w.${k}.kg" value="${w.kg == null ? '' : fmtKg(w.kg)}"><span style="font-size:11px;color:var(--mute);text-align:center">repes</span><input class="t" aria-label="Repeticiones del calentamiento ${k + 1}" inputmode="numeric" data-f="w.${k}.reps" value="${w.reps ?? ''}"><button class="iconbtn" style="width:36px;height:38px;background:transparent;color:var(--mute)" data-a="edDel" data-t="w" data-k="${k}" aria-label="Quitar calentamiento ${k + 1}">✕</button></div>`).join('');
  const sets = (v.sets || []).map((s, k) => `<div class="er"><span class="num" style="font-size:19px;color:var(--mute)">${k + 1}</span><input aria-label="Peso de la serie ${k + 1}" inputmode="decimal" data-f="s.${k}.kg" value="${s.kg == null ? '' : fmtKg(s.kg)}"><button class="xbtn" data-a="edExtra" data-k="${k}" aria-label="Pesa extra de la serie ${k + 1}">${s.extra ? '+' + s.extra : '–'}</button><input class="t" aria-label="Repeticiones objetivo de la serie ${k + 1}" inputmode="numeric" data-f="s.${k}.target" value="${s.target ?? ''}" placeholder="fallo"><button class="iconbtn" style="width:36px;height:38px;background:transparent;color:var(--mute)" data-a="edDel" data-t="s" data-k="${k}" aria-label="Quitar serie ${k + 1}">✕</button></div>`).join('');
  const restTx = ex.rest ? fmtT(ex.rest) : `El de la rutina (${fmtT((r && r.rest) || 60)})`;
  return `<div class="row"><button class="iconbtn" data-a="edCancel" aria-label="Volver sin guardar">${ICON.back}</button><div><h1 class="h1" style="font-size:26px">${E.isNew ? 'Nuevo ejercicio' : 'Editar ejercicio'}</h1><div style="font-size:12px;color:var(--mute)">${r ? 'Rutina ' + esc(r.num) + ' · ' + esc(r.name) + (pos ? ' · ' + pos + '.º' : '') : ''}</div></div></div>
  <div class="col" style="gap:4px"><label for="edName" style="font-size:12px;color:var(--mute)">Nombre</label><input id="edName" class="inp" data-f="name" value="${esc(ex.name)}"></div>
  <div class="col" style="gap:4px"><label for="edVid" style="font-size:12px;color:var(--mute)">Vídeo (enlace)</label><input id="edVid" class="inp" style="font-size:14px" data-f="video" value="${esc(ex.video || '')}" placeholder="https://youtube.com/…" inputmode="url"></div>
  <div class="col" style="gap:6px"><div style="font-size:12px;color:var(--mute)">Máquinas · cada una guarda sus propios pesos. Toca la elegida para cambiarle el nombre.</div>
    <div class="tags">${ex.variants.map(x => `<button class="tag" style="height:40px;border-radius:12px;font-size:14px" data-a="edVar" data-v="${x.id}" aria-pressed="${x.id === v.id}">${esc(x.name)}</button>`).join('')}<button class="tag" style="height:40px;border-radius:12px;border-style:dashed;color:var(--mute)" data-a="edVarNew">+ Añadir</button></div></div>
  <div class="card etbl" style="padding:6px 12px 12px">
    <div class="er" style="min-height:30px;font-size:10px;letter-spacing:.08em;color:var(--mute);font-weight:600"><span>#</span><span>KG</span><span>PESA</span><span>OBJETIVO</span><span></span></div>
    ${warm}${sets}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px"><button class="btn dashed" data-a="edAdd" data-t="s">+ Serie</button><button class="btn dashed" data-a="edAdd" data-t="w">+ Calentamiento</button></div></div>
  <div class="list"><button class="li" data-a="edStep"><span>Subir peso de</span><span>${fmtKg(ex.step || 1.25)} kg ›</span></button><button class="li" data-a="edRest"><span>Descanso</span><span>${restTx} ›</span></button></div>
  <div class="col" style="gap:4px"><label for="edNote" style="font-size:12px;color:var(--mute)">Nota general (posición de la máquina, straps, tipo de máquina…)</label><input id="edNote" class="inp" data-f="note" value="${esc(ex.note || '')}"></div>
  <button class="btn acc big" data-a="edSave">Guardar</button>
  ${E.isNew ? '' : '<button class="btn danger" data-a="edArchive">Quitar este ejercicio de la rutina</button>'}`;
}

/* ---------- historial ---------- */
const fFecha = s => { const d = pISO(s); return d.getDate() + ' ' + M3[d.getMonth()] + ' ' + d.getFullYear(); };
const pl = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
// Orden real del entreno: por la hora de la primera serie apuntada. Los que no tienen hora (no hechos, o
// entrenos del Excel) van justo después del que les precede en la rutina (los entrenos se guardan en orden de rutina).
function realOrder(s) {
  const t = en => en.sets.reduce((m, x) => x.at && (m == null || x.at < m) ? x.at : m, null);
  const out = s.entries.filter(en => t(en) != null).sort((p, q) => t(p) - t(q));
  if (!out.length) return s.entries;
  s.entries.forEach((en, i) => { if (t(en) == null) out.splice(i ? out.indexOf(s.entries[i - 1]) + 1 : 0, 0, en); });
  return out;
}
const nNotDone = s => s.entries.filter(en => en.notDone).length;
const workDone = s => s.entries.reduce((n, en) => n + en.sets.filter(x => x.type !== 'warm' && x.reps != null).length, 0);
const exName = id => (EX(id) && EX(id).name) || id;
const histList = () => S.sessions.filter(s => !U.hf || s.routineId === U.hf); // de la más antigua a la más reciente
const fMin = m => m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m + ' min';
// Pesas: de "Empezar" a la última serie apuntada. Cardio: los minutos apuntados. Total: la suma (sin tiempos muertos).
function sessTimes(s) {
  let last = 0; s.entries.forEach(en => en.sets.forEach(x => { if (x.at > last) last = x.at; }));
  if (!s.startedAt || !last) return null;
  const pesas = Math.max(0, Math.round((last - s.startedAt) / 60000));
  const cardio = s.cardio && s.cardio.done ? Math.round(s.cardio.min || 0) : 0;
  return { pesas, cardio, total: pesas + cardio };
}
// Semanas de entreno, como las pestañas del Excel: empiezan el día de la rutina 1 (o a los 7 días si no la hiciste)
function histWeeks() {
  const first = (orderedRoutines()[0] || {}).id, weeks = [];
  S.sessions.forEach(s => {
    const w = weeks[weeks.length - 1];
    if (!w || s.routineId === first || dBetween(w.start, s.date) >= 7) weeks.push({ start: s.date, sessions: [s] });
    else w.sessions.push(s);
  });
  const perMonth = {};
  weeks.forEach((w, i) => {
    const k = w.start.slice(0, 7); w.n = perMonth[k] = (perMonth[k] || 0) + 1;
    const next = weeks[i + 1], end = addDays(w.start, 6);
    w.end = next && next.start <= end ? addDays(next.start, -1) : end;
    const lastDay = w.sessions[w.sessions.length - 1].date; if (lastDay > w.end) w.end = lastDay;
  });
  return weeks;
}
function fRango(a, b) {
  const x = pISO(a), y = pISO(b);
  return x.getMonth() === y.getMonth() ? `${x.getDate()} – ${y.getDate()} ${M3[y.getMonth()]}` : `${x.getDate()} ${M3[x.getMonth()]} – ${y.getDate()} ${M3[y.getMonth()]}`;
}
function vHist() {
  const all = S.sessions;
  const head = `<div><h1 class="h1">Historial</h1><div class="sub">${all.length ? `${pl(all.length, 'entreno', 'entrenos')} desde el ${fFecha(all[0].date)}` : 'Aquí verás tus entrenos terminados'}</div></div>`;
  if (!all.length) return head + '<div class="empty">Aún no hay entrenos guardados. Cuando termines uno, aparecerá aquí.</div>';
  const f = U.hf;
  const filt = `<div class="seg" role="group" aria-label="Filtrar por rutina"><button type="button" data-a="hFilter" data-r="" aria-pressed="${!f}">Todas</button>${orderedRoutines().map(r => `<button type="button" data-a="hFilter" data-r="${r.id}" aria-pressed="${f === r.id}" aria-label="Rutina ${esc(r.num)}: ${esc(r.name)}">${esc(r.num)}</button>`).join('')}</div>`;
  const row = s => {
    const d = pISO(s.date), r = R(s.routineId), t = sessTimes(s);
    const notas = s.entries.some(en => en.sets.some(x => x.note));
    return `<button type="button" class="hl" data-a="hOpen" data-id="${esc(s.id)}"><span class="dn"><b>${d.getDate()}</b><small>${D3[d.getDay()]}</small></span><span class="tx"><b>${r ? esc(r.num) + ' · ' + esc(r.name) : 'Rutina'}</b><small>${pl(workDone(s), 'serie', 'series')}${t ? ' · ' + fMin(t.total) : ''}${nNotDone(s) ? ' · ' + pl(nNotDone(s), 'no hecho', 'no hechos') : ''}${notas ? ' · <span class="ok">notas</span>' : ''}</small></span><span class="ch" aria-hidden="true">›</span></button>`;
  };
  let html = '', mk = '';
  histWeeks().reverse().forEach(w => {
    const ss = w.sessions.filter(s => !f || s.routineId === f); if (!ss.length) return;
    const k = w.start.slice(0, 7);
    if (k !== mk) { mk = k; const d = pISO(w.start); html += `<h2 class="mh">${ML[d.getMonth()]} ${d.getFullYear()}</h2>`; }
    html += `<div class="card" style="padding:2px 12px"><div class="wkh"><b>Semana ${w.n}</b><span>${fRango(w.start, w.end)}</span></div>${ss.map(row).join('')}</div>`;
  });
  return head + filt + (html || '<div class="empty">No hay entrenos de esta rutina.</div>');
}
function vHistDet() {
  const l = histList(), i = l.findIndex(x => x.id === U.hs), s = l[i];
  if (!s) { U.view = 'historial'; return vHist(); }
  const r = R(s.routineId), prev = l[i - 1], next = l[i + 1], t = sessTimes(s);
  const nd = nNotDone(s);
  const info = [pl(s.entries.length - nd, 'ejercicio', 'ejercicios'), nd ? pl(nd, 'no hecho', 'no hechos') : '', pl(workDone(s), 'serie', 'series'), s.source === 'excel' ? 'del Excel' : ''].filter(Boolean).join(' · ');
  const tiles = t ? `<div style="display:grid;grid-template-columns:repeat(${s.cardio ? 3 : 1},1fr);gap:8px">${s.cardio ? `<div class="stat"><b>${fMin(t.pesas)}</b><span>pesas</span></div><div class="stat"><b>${s.cardio.done ? fMin(t.cardio) : '–'}</b><span>cardio</span></div>` : ''}<div class="stat"><b style="color:var(--tx)">${fMin(t.total)}</b><span>${s.cardio ? 'total' : 'duración'}</span></div></div>` : '';
  const exs = realOrder(s).map(en => {
    if (en.notDone) { // ejercicio de la rutina que no se hizo: en su sitio, en gris
      const notes = en.sets.map(x => x.note).filter(Boolean);
      return `<div class="htbl" style="padding-bottom:12px"><div class="row" style="gap:8px"><div class="grow" style="font:700 20px/1.1 'Barlow Condensed',sans-serif;text-transform:uppercase;color:var(--mute)">${esc(exName(en.exerciseId))}</div><span style="flex:none;border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600;color:var(--mute)">No hecho</span></div>${notes.length ? `<div style="font-size:13px;color:var(--soft);padding-top:6px">${notes.map(esc).join(' · ')}</div>` : ''}</div>`;
    }
    const ex = EX(en.exerciseId);
    const vids = [...new Set(en.sets.map(x => x.v || en.variantId))];
    const vn = id => ex ? VAR(ex, id).name : '';
    const showV = ex && (ex.variants.length > 1 || vids.length > 1 || vn(vids[0]) !== 'Normal');
    const mixed = vids.length > 1;
    const cnt = { warm: 0, work: 0 };
    const rows = en.sets.map(x => {
      const w = x.type === 'warm', n = ++cnt[w ? 'warm' : 'work'];
      const reps = x.skipped ? '<span class="n m">✕</span>' : x.reps != null ? `<span class="n" style="color:var(--acc);font-weight:700">${x.reps}</span>` : '<span class="n m">–</span>';
      const kg = `<span><span class="n">${fmtKg(x.kg)}</span>${x.extra ? `<span class="xb">+${x.extra}</span>` : ''}${mixed ? `<small class="vn">${esc(vn(x.v || en.variantId))}</small>` : ''}</span>`;
      let nota = (x.fixed ? `<span class="nota star">${esc(x.fixed)} $</span>` : '') + (x.note ? `<span class="nota ${x.star ? 'star' : ''}" style="${x.star ? '' : 'color:var(--soft)'}">${esc(x.note)}${x.star ? ' $' : ''}</span>` : '') + (x.skipped ? '<span class="nota">no hecha</span>' : '');
      return `<div class="htr ${w ? 'warm' : ''}"><span class="n m">${w ? 'C' + n : n}</span>${kg}${reps}<span class="notas">${nota}</span></div>`;
    }).join('');
    return `<div class="htbl"><div class="row" style="gap:8px;padding-bottom:6px"><div class="grow" style="font:700 20px/1.1 'Barlow Condensed',sans-serif;text-transform:uppercase">${esc(exName(en.exerciseId))}</div>${showV ? `<span class="sub" style="font-size:12px;text-align:right">${vids.map(id => esc(vn(id))).join(' → ')}</span>` : ''}</div>
      <div class="htr hd"><span>#</span><span>KG</span><span>REPES</span><span>NOTA</span></div>${rows}</div>`;
  }).join('');
  const cardio = s.cardio ? `<button type="button" class="card row" style="width:100%;text-align:left" data-a="cdOpen" data-s="${esc(s.id)}"><span class="grow"><span class="lbl" style="display:block">Cardio</span><span style="font-size:14px">${esc(cardioTxt(s.cardio))}</span></span><span style="color:var(--mute);font-size:13px">${s.cardio.done ? `<span class="ok">${ICON.check}</span>` : 'no hecho'} ›</span></button>` : '';
  const stepB = (x, dd, tx) => x ? `<button type="button" class="btn line" style="height:56px;flex-direction:column;gap:2px" data-a="hStep" data-d="${dd}"><span>${tx}</span><span style="font-size:12px;font-weight:500;color:var(--mute)">${fDia(x.date)}${U.hf ? '' : ' · rutina ' + esc((R(x.routineId) || {}).num || '')}</span></button>` : `<button type="button" class="btn line" style="height:56px" disabled>${tx}</button>`;
  return `<div class="row" style="height:44px"><button class="iconbtn" data-a="hBack" aria-label="Volver">${ICON.back}</button><div class="grow"><div style="font-size:12px;color:var(--mute)">${r ? 'Rutina ' + esc(r.num) : 'Rutina'}</div><div style="font-size:15px;font-weight:600">${r ? esc(r.name) : ''}</div></div></div>
  <div><h1 class="h1" style="font-size:30px">${cap(DIAS[pISO(s.date).getDay()])} ${fFecha(s.date)}</h1><div class="sub">${info}</div></div>
  ${tiles}
  ${exs || '<div class="empty">Este entreno no tiene series apuntadas.</div>'}
  ${cardio}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${stepB(prev, -1, '‹ Anterior')}${stepB(next, 1, 'Siguiente ›')}</div>
  <button class="btn danger" data-a="hDel">Borrar este entreno</button>`;
}

/* ---------- hojas ---------- */
function renderSheet() {
  const el = $('#sheet'), pn = $('#sheetPn'), sh = U.sheet;
  if (!sh) { el.classList.remove('open'); pn.innerHTML = ''; return; }
  if (!el.classList.contains('open')) hideToast();
  el.classList.add('open');
  const grab = '<div class="grab"></div>';
  let h = '';
  if (sh.t === 'kg') {
    const en = S.active.entries[S.active.cur], s = en.sets[sh.i], ex = EX(S.active.cur), l = lastFor(ex.id, en.variantId), ls = l ? (s.type === 'warm' ? l.warm[s.k] : l.work[s.k]) : null;
    const plan = VAR(ex, en.variantId)[s.type === 'warm' ? 'warmup' : 'sets'][s.k];
    const step = ex.step || 1.25;
    const sug = s.type === 'work' && suggestUp(ex, s, ls);
    h = `${grab}<div><h2 class="h2">${s.type === 'warm' ? 'Calentamiento ' + (s.k + 1) : 'Serie ' + (s.k + 1)} · peso de hoy</h2><div class="sub">Plan: ${plan ? fmtKg(plan.kg) + ' kg' + (plan.extra ? ' +' + plan.extra : '') : '–'}${ls ? ` · última vez: ${fmtKg(ls.kg)} kg${ls.extra ? ' +' + ls.extra : ''} × ${ls.reps ?? '–'}` : ''}</div></div>
    ${sug ? `<button class="btn line" style="border-color:var(--acc);color:var(--acc)" data-a="kgSet" data-v="${r2((s.kg || 0) + step)}">La última vez llegaste al objetivo: subir a ${fmtKg((s.kg || 0) + step)} kg</button>` : ''}
    <div class="stp"><button data-a="kgAdd" data-v="${-step}" aria-label="Bajar ${fmtKg(step)} kg">−</button><label class="val" for="kgIn"><input id="kgIn" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="Peso en kg: tócalo para escribirlo" value="${fmtKg(sh.kg)}"><small>kg</small></label><button data-a="kgAdd" data-v="${step}" aria-label="Subir ${fmtKg(step)} kg">+</button></div>
    <div style="font-size:12px;color:var(--mute);text-align:center;margin-top:-4px">Toca el número para escribir cualquier peso</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${[-2.5, -1.25, 1.25, 2.5].map(x => `<button class="btn line num" style="font-size:18px" data-a="kgAdd" data-v="${x}">${x > 0 ? '+' : '−'}${fmtKg(Math.abs(x))}</button>`).join('')}</div>
    <div class="row"><div class="grow" style="font-size:14px;color:var(--soft)">Pesa extra de la máquina</div><div class="seg" style="width:168px">${[0, 1, 2].map(x => `<button data-a="kgExtra" data-v="${x}" aria-pressed="${sh.extra === x}">${x ? '+' + x : 'Sin'}</button>`).join('')}</div></div>
    <div class="col"><div class="seg" style="padding:4px">${[['hoy', 'Solo hoy'], ['plan', 'Desde ahora']].map(([k, t]) => `<button style="height:44px;font-size:15px" data-a="kgScope" data-v="${k}" aria-pressed="${sh.scope === k}">${t}</button>`).join('')}</div>
    <div style="font-size:13px;line-height:1.4;color:var(--mute)">${sh.scope === 'hoy' ? `El plan no cambia. La próxima vez verás en esta serie el peso que usaste hoy.` : `Este pasa a ser tu peso para esta serie en las próximas veces.`}</div></div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:10px"><button class="btn line" style="height:52px" data-a="closeSheet">Cancelar</button><button id="kgSaveBtn" class="btn acc" style="height:52px;font-size:16px" data-a="kgSave">Guardar ${fmtKg(sh.kg)} kg</button></div>`;
  } else if (sh.t === 'nota') {
    const en = S.active.entries[S.active.cur], s = en.sets[sh.i], canFix = !!planSlot(s, en);
    h = `${grab}<h2 class="h2">Nota · ${s.type === 'warm' ? 'calentamiento ' + (s.k + 1) : 'serie ' + (s.k + 1)}</h2>
    ${s.fixed ? `<div class="tint"><span class="badge">$</span><div class="grow" style="line-height:1.3"><span style="display:block;font-size:12px;color:var(--mute)">Nota fija · sale cada vez</span><span style="font-size:14px;color:var(--acc);font-weight:600">${esc(s.fixed)}</span></div><button class="btn sm line" data-a="notaUnfix">Quitar</button></div>` : ''}
    <label class="vh" for="notaTx">Nota</label><textarea id="notaTx" class="inp" placeholder="${s.fixed ? 'Nota de hoy (opcional)' : 'Posición, agarre, cómo ha ido…'}">${esc(s.note || '')}</textarea>
    ${canFix ? `<div class="seg" style="padding:4px">${[['0', 'Solo hoy'], ['1', 'Fija $']].map(([k, t]) => `<button style="height:44px;font-size:15px" data-a="notaFix" data-v="${k}" aria-pressed="${(k === '1') === !!sh.fix}">${t}</button>`).join('')}</div>
    <div style="font-size:13px;line-height:1.4;color:var(--mute)">${sh.fix ? (s.fixed ? 'Sustituye a la nota fija actual. ' : '') + 'Saldrá en esta serie cada vez, hasta que la quites.' : 'Se guarda en el historial de hoy. La próxima vez ya no sale.'}</div>` : ''}
    <div style="display:grid;grid-template-columns:${s.note ? '1fr 2fr' : '1fr'};gap:10px">${s.note ? '<button class="btn line" style="height:52px" data-a="notaDel">Borrar</button>' : ''}<button class="btn acc" style="height:52px" data-a="notaSave">Guardar</button></div>`;
  } else if (sh.t === 'cardio') {
    const c = sh.c, plan = sh.ctx === 'plan';
    const st = (k, lbl, v, step) => `<div class="cstp"><span class="l">${lbl}</span><button data-a="cdAdd" data-k="${k}" data-v="${-step}" aria-label="Bajar ${lbl.toLowerCase()}">−</button><span class="v">${v == null ? '–' : fmtKg(v)}</span><button data-a="cdAdd" data-k="${k}" data-v="${step}" aria-label="Subir ${lbl.toLowerCase()}">+</button></div>`;
    h = `${grab}<div><h2 class="h2">${plan ? 'Cardio de la rutina' : 'Cardio'}</h2><div class="sub">${esc(c.name || 'Cardio')}</div></div>
    ${plan ? '' : `<div class="seg" style="padding:4px">${[['1', 'Hecho'], ['0', sh.ctx === 'ses' ? 'No lo hice' : 'Hoy no lo he hecho']].map(([k, t]) => `<button style="height:44px;font-size:15px" data-a="cdDone" data-v="${k}" aria-pressed="${(k === '1') === !!c.done}">${t}</button>`).join('')}</div>`}
    ${plan || c.done ? st('min', 'Minutos', c.min, 5) + st('speed', 'Velocidad', c.speed, 0.5) + st('incline', 'Inclinación', c.incline, 1) : ''}
    ${sh.ctx === 'active' && c.done ? `<div class="col"><div class="seg" style="padding:4px">${[['hoy', 'Solo hoy'], ['plan', 'Desde ahora']].map(([k, t]) => `<button style="height:44px;font-size:15px" data-a="cdScope" data-v="${k}" aria-pressed="${sh.scope === k}">${t}</button>`).join('')}</div><div style="font-size:13px;line-height:1.4;color:var(--mute)">${sh.scope === 'hoy' ? 'La rutina no cambia: la próxima vez vuelve a salir lo de siempre.' : 'Pasa a ser el cardio de esta rutina las próximas veces.'}</div></div>` : ''}
    <button class="btn acc big" data-a="cdSave">Guardar</button>`;
  } else if (sh.t === 'gnote') {
    const ex = EX(S.active.cur);
    h = `${grab}<h2 class="h2">Nota general</h2><div class="sub">${esc(ex.name)} · sale siempre destacada encima de la tabla</div>
    <label class="vh" for="gnTx">Nota general</label><textarea id="gnTx" class="inp" placeholder="Posición de la máquina, straps, tipo de máquina…">${esc(ex.note || '')}</textarea>
    <div style="display:grid;grid-template-columns:${ex.note ? '1fr 2fr' : '1fr'};gap:10px">${ex.note ? '<button class="btn line" style="height:52px" data-a="gnoteDel">Borrar</button>' : ''}<button class="btn acc" style="height:52px" data-a="gnoteSave">Guardar</button></div>`;
  } else if (sh.t === 'row') {
    const en = S.active.entries[S.active.cur], s = en.sets[sh.i];
    const base = s.reps ?? s.target ?? s.planReps ?? 10;
    h = `${grab}<h2 class="h2">${s.type === 'warm' ? 'Calentamiento ' + (s.k + 1) : 'Serie ' + (s.k + 1)}</h2><div class="sub">${s.reps != null ? 'Apuntado: ' + s.reps + ' repes. Toca otro número para corregirlo.' : s.skipped ? 'Marcada como no hecha.' : 'Aún sin apuntar.'}</div>
    <div class="chips">${chipRange(base).map(n => `<button class="chip ${s.reps === n ? 'obj' : ''}" data-a="rowSet" data-n="${n}">${n}</button>`).join('')}<button class="chip txt" data-a="otro" data-i="${sh.i}">Otro</button></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn line" data-a="rowSkip">${s.skipped ? 'Sí la hice' : 'No la hice'}</button><button class="btn line" data-a="rowClear">Borrar lo apuntado</button></div>
    ${s.type === 'work' && en.sets.filter(x => x.type === 'work').length > 1 && !isLogged(s) ? '<button class="btn danger" data-a="rowDel">Quitar esta serie de hoy</button>' : ''}`;
  } else if (sh.t === 'otro') {
    h = `${grab}<h2 class="h2">¿Cuántas repes?</h2><div class="stp"><button data-a="otroAdd" data-v="-1" aria-label="Una menos">−</button><div class="val">${sh.n}<small>repes</small></div><button data-a="otroAdd" data-v="1" aria-label="Una más">+</button></div><button class="btn acc big" data-a="otroOk">Apuntar ${sh.n} repes</button>`;
  } else if (sh.t === 'pick') {
    h = `${grab}<h2 class="h2">Elegir rutina</h2><div class="list">${orderedRoutines().map(r => { const ls = lastSession(r.id); return `<button class="li" data-a="start" data-r="${r.id}"><span><b class="num" style="font-size:20px;margin-right:8px">${esc(r.num)}</b>${esc(r.name)}</span><span>${ls ? fDia(ls.date) : ''} ›</span></button>`; }).join('')}</div>`;
  } else if (sh.t === 'confirm') {
    h = `${grab}<h2 class="h2">${esc(sh.title)}</h2><p style="margin:0;color:var(--soft);font-size:14px;line-height:1.45">${esc(sh.msg)}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn line" style="height:52px" data-a="closeSheet">Cancelar</button><button class="btn acc" style="height:52px" data-a="${sh.ok}">${esc(sh.okLabel)}</button></div>`;
  } else if (sh.t === 'restR') {
    h = `${grab}<h2 class="h2">Descanso · rutina ${esc(R(sh.r).num)}</h2><div class="stp"><button data-a="restRAdd" data-v="-15" aria-label="15 segundos menos">−</button><div class="val">${fmtT(sh.v)}</div><button data-a="restRAdd" data-v="15" aria-label="15 segundos más">+</button></div><button class="btn acc big" data-a="restROk">Guardar</button>`;
  } else if (sh.t === 'theme') {
    h = `${grab}<h2 class="h2">Tema</h2><div class="list">${[['negro', 'Negro total y lima', 'gasta menos batería'], ['grafito', 'Grafito y lima', ''], ['azul', 'Azul noche y turquesa', '']].map(([k, t, s]) => `<button class="li" data-a="themeSet" data-v="${k}"><span>${t}${s ? ` <small style="color:var(--mute)">· ${s}</small>` : ''}</span><span>${S.settings.theme === k ? '<span class="ok">' + ICON.check + '</span>' : ''}</span></button>`).join('')}</div>`;
  } else if (sh.t === 'bw') {
    const x = S.bodyweights.find(b => b.date === sh.d);
    h = `${grab}<h2 class="h2">Pesaje del ${fDia(sh.d)}</h2><div class="row"><label for="bwEd" class="grow" style="font-size:14px">Peso (kg)</label><input id="bwEd" class="inp num" style="width:130px;font-size:26px;font-weight:700;text-align:center" inputmode="decimal" value="${x ? fmtKg(x.kg) : ''}"></div><div style="display:grid;grid-template-columns:1fr 2fr;gap:10px"><button class="btn danger" style="height:52px" data-a="bwDel">Borrar</button><button class="btn acc" style="height:52px" data-a="bwSave">Guardar</button></div>`;
  } else if (sh.t === 'pnote') {
    h = `${grab}<h2 class="h2">Comentario de la semana</h2><label class="vh" for="pnTx">Comentario</label><textarea id="pnTx" class="inp" placeholder="Cómo ha ido la semana…">${esc(S.pending.note || '')}</textarea><button class="btn acc big" data-a="pnoteSave">Guardar</button>`;
  } else if (sh.t === 'varName') {
    const x = sh.v && U.edit.ex.variants.find(z => z.id === sh.v);
    h = `${grab}<h2 class="h2">${x ? 'Cambiar nombre de la máquina' : 'Nueva máquina'}</h2><label class="vh" for="varTx">Nombre</label><input id="varTx" class="inp" value="${esc(x ? x.name : '')}" placeholder="Por ejemplo: polea doble">${x ? '' : '<div class="sub" style="font-size:12px">Empieza con los mismos pesos que la máquina actual; luego los cambias.</div>'}<div style="display:grid;grid-template-columns:1fr 2fr;gap:10px">${x && U.edit.ex.variants.length > 1 ? '<button class="btn danger" style="height:52px" data-a="varDel">Quitar</button>' : '<button class="btn line" style="height:52px" data-a="closeSheet">Cancelar</button>'}<button class="btn acc" style="height:52px" data-a="varOk">Guardar</button></div>`;
  }
  pn.innerHTML = h;
  pn.setAttribute('aria-label', 'Opciones');
}

/* ---------- acciones ---------- */
const A = {
  tab(d) { if (d.t === 'historial') U.hScroll = 0; if (d.t === 'e') go(S.active ? 'entreno' : 'hoy'); else go(d.t); },
  hFilter(d) { U.hf = d.r || null; U.hScroll = 0; render(true); },
  hOpen(d) { U.hScroll = $('#main').scrollTop; U.hs = d.id; go('hdet'); },
  hBack() { history.back(); },
  hStep(d) { const l = histList(), n = l[l.findIndex(x => x.id === U.hs) + +d.d]; if (n) { U.hs = n.id; render(true); } },
  hDel() { const s = S.sessions.find(x => x.id === U.hs); if (!s) return; U.sheet = { t: 'confirm', title: 'Borrar entreno', msg: `Se borra del historial el entreno del ${fDiaL(s.date)} (${pl(workDone(s), 'serie', 'series')}). No se puede deshacer.`, ok: 'hDelOk', okLabel: 'Borrar' }; renderSheet(); },
  hDelOk() { S.sessions = S.sessions.filter(x => x.id !== U.hs); U.hs = null; U.sheet = null; renderSheet(); save(true); history.back(); toast('Entreno borrado'); },
  goEntreno() { go('entreno'); },
  sesion() { go('sesion'); },
  pickRoutine() { U.sheet = { t: 'pick' }; renderSheet(); },
  start(d) {
    if (S.active) { U.sheet = { t: 'confirm', title: 'Ya hay un entreno en curso', msg: 'Termina o descarta el entreno en curso antes de empezar otro.', ok: 'sesion', okLabel: 'Ver entreno' }; renderSheet(); return; }
    startSession(d.r);
  },
  openEx(d) { S.active.cur = d.id; showBest(ensureEntry(d.id)); save(); go('entreno'); },
  next() { const a = S.active, n = a.order[a.order.indexOf(a.cur) + 1]; if (n) { a.cur = n; showBest(ensureEntry(n)); save(); go('entreno'); } else go('sesion'); },
  rep(d) {
    const a = S.active, en = a.entries[a.cur], i = curIdx(en); if (i < 0) return;
    const s = en.sets[i]; s.reps = +d.n; s.at = Date.now(); delete s.skipped;
    restAfterLog(en); render();
    toast(`${s.type === 'warm' ? 'Calentamiento ' + (s.k + 1) : 'Serie ' + (s.k + 1)}: ${s.reps} repes`, 'Deshacer', () => { s.reps = null; delete s.at; stopTimer(); render(); });
  },
  otro(d) { const en = S.active.entries[S.active.cur]; const i = d.i != null ? +d.i : curIdx(en); const s = en.sets[i]; U.sheet = { t: 'otro', i, n: s.reps ?? s.target ?? s.planReps ?? 10 }; renderSheet(); },
  otroAdd(d) { U.sheet.n = Math.max(0, Math.min(100, U.sheet.n + +d.v)); renderSheet(); },
  otroOk() {
    const en = S.active.entries[S.active.cur], s = en.sets[U.sheet.i], wasCur = !isLogged(s);
    s.reps = U.sheet.n; s.at = Date.now(); delete s.skipped; U.sheet = null;
    if (wasCur) restAfterLog(en); else save();
    render();
  },
  tmTap() { const t = S.active.timer; if (t.state === 'go') stopTimer(); else if (t.state === 'idle') { startRest(); drawTimer(); } else audio(); },
  restart() { startRest(); drawTimer(); },
  skip() { stopTimer(); },
  rest(d) { adjRest(+d.d); render(); },
  variant(d) {
    const a = S.active, en = a.entries[a.cur], v = VAR(EX(a.cur), d.v);
    if (en.variantId === v.id) return;
    showVar(en, v.id); save(); render();
  },
  kg(d) { const s = S.active.entries[S.active.cur].sets[+d.i]; U.sheet = { t: 'kg', i: +d.i, kg: s.kg ?? 0, extra: s.extra || 0, scope: 'hoy' }; renderSheet(); },
  kgAdd(d) { U.sheet.kg = Math.max(0, r2(U.sheet.kg + +d.v)); U.sheet.kgBad = false; renderSheet(); },
  kgSet(d) { U.sheet.kg = +d.v; U.sheet.kgBad = false; renderSheet(); },
  kgExtra(d) { U.sheet.extra = +d.v; renderSheet(); },
  kgScope(d) { U.sheet.scope = d.v; renderSheet(); },
  kgSave() {
    const sh = U.sheet, a = S.active, en = a.entries[a.cur], s = en.sets[sh.i];
    if (sh.kgBad) { const i = $('#kgIn'); if (i) i.focus(); return; }
    s.kg = sh.kg; s.extra = sh.extra; s.today = true;
    if (sh.scope === 'plan') {
      const ex = EX(a.cur), v = VAR(ex, en.variantId), arr = s.type === 'warm' ? v.warmup : v.sets;
      if (arr[s.k]) { arr[s.k].kg = sh.kg; arr[s.k].extra = sh.extra; }
    }
    U.sheet = null; save(); render(); toast(sh.scope === 'plan' ? 'Peso cambiado para las próximas veces' : 'Peso cambiado solo para hoy');
  },
  nota(d) { const s = S.active.entries[S.active.cur].sets[+d.i]; U.sheet = { t: 'nota', i: +d.i, fix: false }; renderSheet(); if (!s.fixed) setTimeout(() => { const t = $('#notaTx'); if (t) t.focus(); }, 50); },
  notaFix(d) { const tx = $('#notaTx').value; U.sheet.fix = d.v === '1'; renderSheet(); $('#notaTx').value = tx; },
  notaSave() {
    const en = S.active.entries[S.active.cur], s = en.sets[U.sheet.i], tx = $('#notaTx').value.trim(), slot = planSlot(s, en);
    if (U.sheet.fix && tx && slot) { slot.note = tx; s.fixed = tx; delete s.note; delete s.star; toast('Nota fija: saldrá cada vez hasta que la quites'); }
    else { if (tx) s.note = tx; else delete s.note; delete s.star; }
    U.sheet = null; save(); render();
  },
  notaDel() { const s = S.active.entries[S.active.cur].sets[U.sheet.i]; delete s.note; delete s.star; U.sheet = null; save(); render(); },
  notaUnfix() { const en = S.active.entries[S.active.cur], s = en.sets[U.sheet.i], slot = planSlot(s, en); if (slot) delete slot.note; s.fixed = null; U.sheet = null; save(); render(); toast('Nota fija quitada'); },
  gnote() { U.sheet = { t: 'gnote' }; renderSheet(); setTimeout(() => { const t = $('#gnTx'); if (t) t.focus(); }, 50); },
  gnoteSave() { EX(S.active.cur).note = $('#gnTx').value.trim() || null; U.sheet = null; save(); render(); },
  gnoteDel() { EX(S.active.cur).note = null; U.sheet = null; save(); render(); },
  row(d) { U.sheet = { t: 'row', i: +d.i }; renderSheet(); },
  rowSet(d) { const en = S.active.entries[S.active.cur], s = en.sets[U.sheet.i], wasCur = curIdx(en) === U.sheet.i; s.reps = +d.n; s.at = s.at || Date.now(); delete s.skipped; U.sheet = null; if (wasCur) restAfterLog(en); else save(); render(); },
  rowSkip() { const s = S.active.entries[S.active.cur].sets[U.sheet.i]; if (s.skipped) delete s.skipped; else { s.skipped = true; s.reps = null; } U.sheet = null; save(); render(); },
  rowClear() { const s = S.active.entries[S.active.cur].sets[U.sheet.i]; s.reps = null; delete s.skipped; delete s.at; U.sheet = null; save(); render(); },
  rowDel() { const en = S.active.entries[S.active.cur]; en.sets.splice(U.sheet.i, 1); let k = 0; en.sets.forEach(s => { if (s.type === 'work') s.k = k++; }); U.sheet = null; save(); render(); },
  addSet() { const en = S.active.entries[S.active.cur], w = en.sets.filter(s => s.type === 'work'), l = w[w.length - 1]; en.sets.push({ type: 'work', k: w.length, kg: l ? l.kg : null, extra: l ? l.extra : 0, target: l ? l.target : null, reps: null, v: en.variantId, added: true }); save(); render(); },
  cdOpen(d) {
    const ctx = d.r ? 'plan' : d.s ? 'ses' : 'active';
    const c = ctx === 'plan' ? R(d.r).cardio : ctx === 'ses' ? (S.sessions.find(x => x.id === d.s) || {}).cardio : S.active.cardio;
    if (!c) return;
    U.sheet = { t: 'cardio', ctx, id: d.r || d.s || null, c: { ...c }, scope: 'hoy' }; renderSheet();
  },
  cdAdd(d) { const c = U.sheet.c; c[d.k] = Math.max(0, r2((c[d.k] || 0) + +d.v)); renderSheet(); },
  cdDone(d) { U.sheet.c.done = d.v === '1'; renderSheet(); },
  cdScope(d) { U.sheet.scope = d.v; renderSheet(); },
  cdSave() {
    const sh = U.sheet, c = sh.c, plan = { name: c.name, min: c.min, speed: c.speed, incline: c.incline };
    if (sh.ctx === 'plan') R(sh.id).cardio = plan;
    else if (sh.ctx === 'ses') { const x = S.sessions.find(z => z.id === sh.id); if (x) x.cardio = { ...c }; }
    else { S.active.cardio = { ...c }; if (sh.scope === 'plan' && c.done) R(S.active.routineId).cardio = plan; }
    U.sheet = null; save(); render();
    toast(sh.ctx === 'active' && sh.scope === 'plan' && c.done ? 'Cardio cambiado para las próximas veces' : 'Cardio guardado');
  },
  finish() {
    const a = S.active, pend = a.order.filter(id => { const en = a.entries[id]; return !en || !enDone(en); }).length;
    if (pend) { U.sheet = { t: 'confirm', title: 'Terminar entreno', msg: `${pend > 1 ? 'Quedan' : 'Queda'} ${pend} ejercicio${pend > 1 ? 's' : ''} sin terminar. Se guardará lo que hayas apuntado, y los que no hayas empezado saldrán en el Historial como "No hecho".`, ok: 'finishOk', okLabel: 'Terminar' }; renderSheet(); }
    else finishSession();
  },
  finishOk() { U.sheet = null; finishSession(); },
  discard() { U.sheet = { t: 'confirm', title: 'Descartar entreno', msg: 'Se borrará todo lo apuntado en este entreno. No se puede deshacer.', ok: 'discardOk', okLabel: 'Descartar' }; renderSheet(); },
  discardOk() { stopTimer(true); S.active = null; releaseWake(); U.sheet = null; save(true); go('hoy'); toast('Entreno descartado'); },
  closeSheet() { U.sheet = null; renderSheet(); },
  /* peso */
  saveBw,
  cnt(d) { const p = S.pending; p[d.k] = Math.max(0, (p[d.k] || 0) + +d.d); save(); const v = $('#pesoIn') && $('#pesoIn').value; render(); if (v) $('#pesoIn').value = v; },
  tag(d) { const p = S.pending, i = p.tags.indexOf(d.t); if (i >= 0) p.tags.splice(i, 1); else p.tags.push(d.t); save(); const v = $('#pesoIn') && $('#pesoIn').value; render(); if (v) $('#pesoIn').value = v; },
  pnote() { U.sheet = { t: 'pnote' }; renderSheet(); },
  pnoteSave() { S.pending.note = $('#pnTx').value.trim(); U.sheet = null; save(); render(); },
  range(d) { U.range = d.r; render(); },
  bw(d) { U.sheet = { t: 'bw', d: d.d }; renderSheet(); },
  bwSave() { const kg = parseNum($('#bwEd').value); const x = S.bodyweights.find(b => b.date === U.sheet.d); if (x && kg) x.kg = r2(kg); U.sheet = null; save(); render(); },
  bwDel() { S.bodyweights = S.bodyweights.filter(b => b.date !== U.sheet.d); U.sheet = null; save(); render(); toast('Pesaje borrado'); },
  /* ajustes */
  backup: doBackup,
  checkUpd,
  backupEvery() { const o = [7, 14, 0], st = S.settings; st.backupEveryDays = o[(o.indexOf(st.backupEveryDays) + 1) % o.length]; save(); render(); },
  csvE: exportCsvE, csvP: exportCsvP,
  restore() { $('#fileIn').value = ''; $('#fileIn').click(); },
  restoreOk() { const d = U.pendingRestore; U.pendingRestore = null; U.sheet = null; applyRestore(d); },
  blank() { S = emptyState(); S.routines = [{ id: 'r1', num: '1', name: 'Rutina 1', rest: 60, exercises: [] }]; S.settings.routineOrder = ['r1']; save(true); go('rutinas'); },
  theme() { U.sheet = { t: 'theme' }; renderSheet(); },
  themeSet(d) { S.settings.theme = d.v; U.sheet = null; save(); render(); },
  sound() { S.settings.sound = !S.settings.sound; save(); render(); },
  vib() { S.settings.vibrate = !S.settings.vibrate; save(); render(); },
  rutinas() { U.rScroll = 0; go('rutinas'); },
  restLast(d) { const r = R(d.r); r.restAfterLast = !r.restAfterLast; save(); render(); toast(r.restAfterLast ? 'El descanso arrancará también tras la última serie' : 'Tras la última serie de cada ejercicio no arrancará el descanso'); },
  restR(d) { U.sheet = { t: 'restR', r: d.r, v: R(d.r).rest || 60 }; renderSheet(); },
  restRAdd(d) { U.sheet.v = Math.max(15, Math.min(600, U.sheet.v + +d.v)); renderSheet(); },
  restROk() { R(U.sheet.r).rest = U.sheet.v; U.sheet = null; save(); render(); },
  mv(d) { const r = R(d.r), k = +d.k, j = k + +d.d; if (j < 0 || j >= r.exercises.length) return; [r.exercises[k], r.exercises[j]] = [r.exercises[j], r.exercises[k]]; save(); render(); },
  newEx(d) { U.rScroll = $('#main').scrollTop; const id = uid('ex'); U.edit = { isNew: true, vid: 'v1', ex: { id, routineId: d.r, name: 'Nuevo ejercicio', scheme: '3×10', video: '', note: '', step: 1.25, rest: null, variants: [{ id: 'v1', name: 'Normal', warmup: [], sets: [0, 1, 2].map(() => ({ kg: null, extra: 0, target: 10 })) }] } }; go('editar'); },
  editEx(d) { if (U.view === 'rutinas') U.rScroll = $('#main').scrollTop; const ex = EX(d.id); const en = S.active && S.active.entries[d.id]; U.edit = { isNew: false, vid: en ? en.variantId : ex.variants[0].id, ex: clone(ex), from: U.view }; go('editar'); },
  edCancel() { const f = U.edit && U.edit.from; U.edit = null; go(f === 'entreno' && S.active ? 'entreno' : 'rutinas'); },
  edVar(d) { if (U.edit.vid === d.v) { U.sheet = { t: 'varName', v: d.v }; renderSheet(); setTimeout(() => $('#varTx') && $('#varTx').focus(), 50); } else { U.edit.vid = d.v; render(); } },
  edVarNew() { U.sheet = { t: 'varName' }; renderSheet(); setTimeout(() => $('#varTx') && $('#varTx').focus(), 50); },
  varOk() {
    const name = $('#varTx').value.trim(); if (!name) return;
    const ex = U.edit.ex;
    if (U.sheet.v) ex.variants.find(z => z.id === U.sheet.v).name = name;
    else { const base = VAR(ex, U.edit.vid); const nv = { ...clone(base), id: uid('v'), name }; ex.variants.push(nv); U.edit.vid = nv.id; }
    U.sheet = null; render();
  },
  varDel() { const ex = U.edit.ex; ex.variants = ex.variants.filter(z => z.id !== U.sheet.v); U.edit.vid = ex.variants[0].id; U.sheet = null; render(); },
  edExtra(d) { const s = VAR(U.edit.ex, U.edit.vid).sets[+d.k]; s.extra = ((s.extra || 0) + 1) % 3; render(); },
  edDel(d) { const v = VAR(U.edit.ex, U.edit.vid); (d.t === 'w' ? v.warmup : v.sets).splice(+d.k, 1); render(); },
  edAdd(d) {
    const v = VAR(U.edit.ex, U.edit.vid);
    if (d.t === 'w') { v.warmup = v.warmup || []; v.warmup.push({ kg: null, extra: 0, reps: 10 }); }
    else { const l = v.sets[v.sets.length - 1]; v.sets.push(l ? { ...l } : { kg: null, extra: 0, target: 10 }); }
    render();
  },
  edStep() { const o = [1.25, 2.5, 5], ex = U.edit.ex; ex.step = o[(o.indexOf(ex.step || 1.25) + 1) % o.length]; render(); },
  edRest() { const o = [null, 45, 60, 90, 120, 150, 180], ex = U.edit.ex; ex.rest = o[(o.indexOf(ex.rest ?? null) + 1) % o.length]; render(); },
  edSave() {
    const E = U.edit, ex = E.ex;
    ex.name = (ex.name || '').trim() || 'Ejercicio sin nombre';
    const n = VAR(ex, E.vid).sets.length;
    if (ex.scheme && /^\d+/.test(ex.scheme)) ex.scheme = ex.scheme.replace(/^\d+/, String(ex.variants[0].sets.length || n));
    S.exercises[ex.id] = ex;
    const r = R(ex.routineId);
    if (E.isNew && r && !r.exercises.includes(ex.id)) r.exercises.push(ex.id);
    if (S.active && S.active.entries[ex.id]) { // refresca las series sin apuntar del entreno en curso
      const en = S.active.entries[ex.id];
      const fresh = (ss, v) => planSets(v).map(p => { const old = ss.find(o => o.type === p.type && o.k === p.k); return old && (isLogged(old) || old.today) ? old : (old && old.note ? { ...p, note: old.note, star: old.star } : p); });
      en.sets = fresh(en.sets, VAR(ex, en.variantId));
      Object.keys(en.other || {}).forEach(vid => { // las otras máquinas: igual; si se ha borrado la máquina y no había nada apuntado, fuera
        const v = ex.variants.find(x => x.id === vid);
        if (v) en.other[vid] = fresh(en.other[vid], v); else if (!en.other[vid].some(isLogged)) delete en.other[vid];
      });
    }
    if (S.active && E.isNew && S.active.routineId === ex.routineId && !S.active.order.includes(ex.id)) S.active.order.push(ex.id);
    const f = E.from; U.edit = null; save(); go(f === 'entreno' && S.active ? 'entreno' : 'rutinas'); toast('Ejercicio guardado');
  },
  edArchive() { U.sheet = { t: 'confirm', title: 'Quitar ejercicio', msg: 'Se quita de la rutina. Su historial se conserva.', ok: 'edArchiveOk', okLabel: 'Quitar' }; renderSheet(); },
  edArchiveOk() { const ex = U.edit.ex, r = R(ex.routineId); if (r) r.exercises = r.exercises.filter(x => x !== ex.id); if (S.exercises[ex.id]) S.exercises[ex.id].archived = true; if (S.active) S.active.order = S.active.order.filter(x => x !== ex.id); U.edit = null; U.sheet = null; save(); go('rutinas'); },
};

/* peso escrito a mano en la hoja de peso del entreno (coma o punto) */
document.addEventListener('input', e => {
  if (e.target.id !== 'kgIn' || !U.sheet || U.sheet.t !== 'kg') return;
  const v = parseNum(e.target.value), ok = v != null && v >= 0 && v < 1000, b = $('#kgSaveBtn');
  U.sheet.kgBad = !ok;
  if (ok) U.sheet.kg = r2(v);
  if (b) { b.textContent = ok ? 'Guardar ' + fmtKg(U.sheet.kg) + ' kg' : 'Escribe un peso'; b.style.opacity = ok ? '' : '.5'; }
});
document.addEventListener('focusin', e => { if (e.target.id === 'kgIn') setTimeout(() => e.target.select(), 0); });
document.addEventListener('keydown', e => { if (e.target.id === 'kgIn' && e.key === 'Enter') e.target.blur(); });

/* entradas de texto del editor: se guardan en el borrador */
document.addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.f; if (!f || !U.edit) return;
  const ex = U.edit.ex, v = VAR(ex, U.edit.vid), val = e.target.value;
  if (['name', 'video', 'note'].includes(f)) { ex[f] = val; return; }
  const [t, k, key] = f.split('.');
  const arr = t === 'w' ? v.warmup : v.sets, o = arr[+k]; if (!o) return;
  if (key === 'kg') o.kg = parseNum(val);
  else { const n = parseInt(val, 10); o[key] = isNaN(n) ? null : n; }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const f = A[b.dataset.a]; if (!f) return;
  e.preventDefault(); f(b.dataset, b, e);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pesoIn') saveBw(); });

/* ---------- copia, exportar, restaurar ---------- */
function download(text, name, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
async function doBackup() {
  const data = JSON.stringify({ ...S, exportedAt: new Date().toISOString() });
  const name = `gym-copia-${today()}.json`;
  const done = () => { S.settings.lastBackup = today(); save(); render(); toast('Copia de seguridad hecha'); };
  try {
    const file = new File([data], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Copia de Gym' }); done(); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  download(data, name, 'application/json'); done();
}
const csvCell = v => { const s = v == null ? '' : String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csvNum = v => v == null ? '' : String(r2(v)).replace('.', ',');
function exportCsvE() {
  const rows = [['fecha', 'rutina', 'ejercicio', 'máquina', 'tipo', 'serie', 'kg', 'pesa_extra', 'repes', 'no_hecha', 'nota', 'destacada', 'min_pesas', 'min_cardio', 'min_total']];
  S.sessions.forEach(s => { const r = R(s.routineId), tm = sessTimes(s) || {}; realOrder(s).forEach(en => { const ex = EX(en.exerciseId) || { name: en.exerciseId, variants: [] }; const cnt = { warm: 0, work: 0 }; if (en.notDone) { rows.push([s.date, r ? r.num + ' · ' + r.name : s.routineId, ex.name, '', 'ejercicio no hecho', '', '', '', '', 'sí', en.sets.map(x => x.note).filter(Boolean).join(' · '), '', tm.pesas ?? '', tm.cardio ?? '', tm.total ?? '']); return; } en.sets.forEach(x => { const v = ex.variants.find(z => z.id === (x.v || en.variantId)); const t = x.type === 'warm' ? 'warm' : 'work'; cnt[t]++; rows.push([s.date, r ? r.num + ' · ' + r.name : s.routineId, ex.name, v ? v.name : '', t === 'warm' ? 'calentamiento' : 'serie', cnt[t], csvNum(x.kg), x.extra || '', x.reps ?? '', x.skipped ? 'sí' : '', [x.fixed, x.note].filter(Boolean).join(' · '), x.star || x.fixed ? 'sí' : '', tm.pesas ?? '', tm.cardio ?? '', tm.total ?? '']); }); }); });
  download('﻿' + rows.map(r => r.map(csvCell).join(';')).join('\n'), `gym-entrenos-${today()}.csv`, 'text/csv');
}
function exportCsvP() {
  const rows = [['fecha', 'kg', 'comidas_libres', 'copas', 'etiquetas', 'comentario']];
  bwSorted().forEach(x => rows.push([x.date, csvNum(x.kg), x.freeMeals || '', x.drinks || '', (x.tags || []).join(', '), x.note || '']));
  download('﻿' + rows.map(r => r.map(csvCell).join(';')).join('\n'), `gym-pesos-${today()}.csv`, 'text/csv');
}
$('#fileIn').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  let d;
  try { d = JSON.parse(await f.text()); } catch (err) { toast('Ese archivo no es una copia de Gym'); return; }
  if (!d || d.app !== 'gym' || !Array.isArray(d.routines)) { toast('Ese archivo no es una copia de Gym'); return; }
  if (!S.routines.length) { applyRestore(d); return; }
  U.pendingRestore = d;
  U.sheet = { t: 'confirm', title: 'Restaurar copia', msg: `Se sustituye todo lo que hay ahora en la app por la copia: ${d.sessions.length} entrenos y ${d.bodyweights.length} pesajes.`, ok: 'restoreOk', okLabel: 'Restaurar' };
  renderSheet();
});
function applyRestore(d) {
  const base = emptyState();
  S = { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) }, pending: d.pending || base.pending };
  delete S.exportedAt;
  if (S.active && !S.active.timer) S.active.timer = { state: 'idle' };
  sortSessions(); migrate(); save(true); go('hoy'); toast(`Copia restaurada: ${S.sessions.length} entrenos y ${S.bodyweights.length} pesajes`);
}

/* ---------- datos de versiones anteriores ---------- */
function parseCardio(c) {
  if (!c || typeof c === 'object') return c || null;
  const t = String(c), n = re => { const m = t.match(re); return m ? parseFloat(m[1].replace(',', '.')) : null; };
  return { name: (t.split(/\d|·/)[0] || 'Cardio').trim() || 'Cardio', min: n(/(\d+(?:[.,]\d+)?)\s*min/i) ?? 25, speed: n(/vel\S*\s*(\d+(?:[.,]\d+)?)/i), incline: n(/incl\S*\s*(\d+(?:[.,]\d+)?)/i) };
}
function migrate() {
  S.routines.forEach(r => {
    r.cardio = parseCardio(r.cardio);
    if (r.restAfterLast == null) r.restAfterLast = r.id === 'r2' || /pierna/i.test(r.name || '');
  });
  if ((S.mig || 0) < 2) {
    // 1.2: la rutina de espalda pasa de 5 a 3
    const r5 = S.routines.find(r => r.num === '5');
    if (r5 && !S.routines.some(r => r.num === '3')) r5.num = '3';
    // 1.2: las notas $ de la última vez de cada ejercicio pasan a ser notas fijas de su serie
    Object.values(S.exercises).forEach(ex => {
      if (ex.archived) return;
      ex.variants.forEach(v => {
        const l = lastFor(ex.id, v.id); if (!l) return;
        const fix = (arr, list) => list.forEach((x, k) => { const p = arr && arr[x.k ?? k]; if (p && x.star && x.note && !p.note) p.note = x.note; });
        fix(v.sets, l.work); fix(v.warmup, l.warm);
      });
    });
    // 1.2: el cardio de los entrenos hechos con la 1.1 (sí/no) pasa a llevar los minutos de la rutina
    S.sessions.forEach(s => { if (typeof s.cardio === 'boolean') { const c = (R(s.routineId) || {}).cardio; s.cardio = c ? { ...c, done: s.cardio } : null; } });
    S.mig = 2;
  }
  const a = S.active;
  if (a) {
    if (a.cardio && a.cardio.min == null) { const c = (R(a.routineId) || {}).cardio; a.cardio = c ? { ...c, done: true } : null; }
    // entreno a medias de la 1.1: las series pendientes reciben sus notas fijas
    Object.entries(a.entries || {}).forEach(([id, en]) => { const ex = EX(id); if (!ex) return; en.sets.forEach(x => {
      if (x.fixed !== undefined || isLogged(x)) return;
      const v = VAR(ex, x.v || en.variantId), p = ((x.type === 'warm' ? v.warmup : v.sets) || [])[x.k]; x.fixed = (p && p.note) || null;
    }); });
  }
}

/* ---------- arranque ---------- */
(async function init() {
  try { await DB.open(); S = await DB.get('state'); } catch (e) { console.error(e); }
  if (!S) S = emptyState();
  S = { ...emptyState(), ...S, settings: { ...emptyState().settings, ...S.settings } };
  migrate(); save();
  if (S.active) U.view = 'entreno';
  history.replaceState({ v: U.view }, '');
  render(true);
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
  if (S.active) keepAwake();
  setInterval(tick, 250);
})();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { if (S) save(true); }
  else { checkSW(); if (S && S.active) { keepAwake(); if (ctx) { ctx.resume().catch(() => { }); schedule(); } tick(); } }
});
addEventListener('pagehide', () => { if (S) save(true); });

/* ---------- actualizaciones ---------- */
// Ajustes → Buscar actualización: mira la versión publicada (sin cachés por medio) y, si es otra, la instala y recarga.
// El entreno en curso se guarda antes de recargar.
async function checkUpd() {
  if (U.updBusy) return;
  if (U.newSW) { U.updBusy = true; await save(true); location.reload(); return; }
  if (!navigator.onLine) { toast('Sin conexión. Conéctate para buscar actualizaciones.'); return; }
  U.updBusy = true; toast('Buscando actualización…');
  try {
    const r = await fetch('app.js?t=' + Date.now(), { cache: 'no-store' });
    const m = r.ok && (await r.text()).match(/VERSION\s*=\s*'([^']+)'/);
    if (!m) throw new Error('sin versión');
    if (m[1] === VERSION) { toast('Ya tienes la última versión (' + VERSION + ')'); U.updBusy = false; return; }
    toast('Actualizando a la versión ' + m[1] + '…');
    await updateNow();
  } catch (e) { toast('No se pudo comprobar. Prueba otra vez con buena conexión.'); U.updBusy = false; }
}
async function updateNow() {
  U.updating = true;
  await save(true);
  // 1) Archivos recién bajados en la caché (las fuentes no cambian).
  try {
    for (const k of await caches.keys()) {
      const c = await caches.open(k);
      for (const req of await c.keys()) {
        if (req.url.includes('/fonts/')) continue;
        const r = await fetch(req.url.split('?')[0] + '?t=' + Date.now(), { cache: 'no-store' });
        if (r.ok) await c.put(req, r);
      }
    }
  } catch (e) { }
  // 2) El service worker nuevo, si lo hay: esperar a que se active (máx. 10 s).
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) {
      await reg.update();
      const w = reg.installing || reg.waiting;
      if (w) await new Promise(ok => { const t = setTimeout(ok, 10000); w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') { clearTimeout(t); ok(); } }); });
    }
  } catch (e) { }
  location.reload();
}
// Al volver a la app (estaba en segundo plano) también busca versión nueva, como mucho cada 10 min.
let lastSWCheck = 0;
function checkSW() {
  if (!('serviceWorker' in navigator) || !navigator.onLine || Date.now() - lastSWCheck < 10 * 60e3) return;
  lastSWCheck = Date.now();
  navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { });
}
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || U.updating) return;
    U.newSW = true; // el aviso dura poco; en Ajustes queda "Hay una versión nueva lista"
    toast('Hay una versión nueva de la app', 'Recargar', () => { save(true); location.reload(); });
    if (U.view === 'ajustes' && !U.sheet) render();
  });
}
