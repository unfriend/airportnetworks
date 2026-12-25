// Shared parts of the built stories' engine file e4_explore.js: see tools/engine/parts.mjs. Edit a part here, then
// rebuild every story that uses it (node tools/engine/all.mjs); node tools/engine/parts.mjs lists who uses what.
//#part head

//#part ctlShown
// a control the panes offer now: a set may say when one applies (when(values)), so none sits there doing nothing; the
// shared state keeps every control (ctlsOf) all the same
const ctlShown = (k, c) => !c.when || c.when(Object.fromEntries((GL.sets[k].controls || []).map(x => [x.key, isAge(x) ? ageOpt(x) : ctlValue(k, x)])));
//#part AGE0
const AGE0 = FACTS.ages[0], AGE1 = FACTS.ages[1];
//#part XS
const XS = {};
//#part orbit
const orbit = { cur: [0, 12, 3.6, 0, 0, 0], from: null, to: null, t0: 0, dur: 1.6 };
//#part ctlValue
const ctlValue = (k, c) => (X.ctl[k] && X.ctl[k][c.key] !== undefined ? X.ctl[k][c.key] : c.options[0][0]);
//#part ctlOf
const ctlOf = (k, key) => ctlsOf(k).find(c => c.key === key);
//#part optKey
// a control's option whose key or name matches re (the sets name their own options)
const optKey = (k, key, re) => { const c = ctlOf(k, key), o = c && c.options.find(([v, n]) => re.test(v) || re.test(n)); return o ? o[0] : null; };
//#part ageOpt
// the age slider as a set's own Age option (the one nearest X.age)
const ageOpt = c => { let b = c.options[0][0], bd = Infinity; for (const [v, n] of c.options) { const a = parseFloat(n) || parseFloat(v), d = Math.abs(a - X.age); if (d < bd) { bd = d; b = v; } } return b; };
//#part viewCam
const viewCam = k => { const c = ctlOf(k, 'view'); return c ? camFor(k, ctlValue(k, c)) : null; };
//#part viewIs
// the view on show in a set, by its key or its name
const viewIs = (k, re) => { const c = ctlOf(k, 'view'); if (!c) return false; const v = ctlValue(k, c), o = c.options.find(x => x[0] === v); return re.test(v) || !!(o && re.test(o[1])); };
//#part afterUpdate
const afterUpdate = f => { NEXT.push(f); };
//#part exploreStep
function exploreStep(dt, now) {
  const tg = exploreTargets(now), k = 1 - Math.exp(-dt * 3.5);
  if (!DEFK.length) for (const n in DEF) DEFK.push(n);   // (DEF's names: the DEF part)
  // (LOG's params ease on their log scale, as in the story: logMix)
  for (let i = 0; i < DEFK.length; i++) { const n = DEFK[i]; XS[n] = STEP.has(n) ? tg[n] : LOG.has(n) ? logMix(XS[n], tg[n], k) : Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k; }   // (snapped at the end: a value still shrinking would change the picks' key every frame, pickMemo)
  // a gently swaying scene, unless you are steering it or a set asks for stillness
  if (X.turn === 'on' && !orbit.to && !orbit.held && !GL.still && !HOST.room.placing()) { X.sway = (X.sway || 0) + dt; orbit.cur[0] += dt * 6 * Math.cos(X.sway * 0.25); }
  return XS;
}
//#part pushState
// what the panes pick reaches the sets through their params (exploreTargets); here only the labels follow
function pushState() { updateExtraLabels(); }
//#part flyTo
// fly the explore camera to view v (over dur seconds, orbit.dur unless given); any flight but the PET story's hand-over
// (hand) takes the camera from that hand-over (X.hand)
function flyTo(v, dur, hand) {
  if (X.hand && !hand) X.hand.flew = true;   // (another flight takes the camera: the hand-over leaves it be)
  orbit.d = dur || 0;
  const c = orbit.cur;
  orbit.from = c.slice();
  orbit.to = v.slice();
  orbit.to[0] = v[0] + 360 * Math.round((c[0] - v[0]) / 360);
  orbit.t0 = performance.now(); orbit.fast = false;
}
//#part orbitStep
function orbitStep(now) {
  if (!orbit.to) return;
  const x = smooth((now - orbit.t0) / ((orbit.fast ? 0.25 : orbit.d || orbit.dur) * 1000)), f = orbit.from, t = orbit.to;   // fast: a view from the room
  orbit.cur = f.map((v, k) => (k === 2 ? Math.exp(Math.log(v) + (Math.log(t[k]) - Math.log(v)) * x) : v + (t[k] - v) * x));
  if (x >= 1) { orbit.to = null; orbit.fast = false; }
}
//#part flyNear
// fly to a point of the scene on show, keeping the direction you look from
function flyNear(p, d) { if (p) flyTo([orbit.cur[0], orbit.cur[1], d, p[0], p[1], p[2]]); }

//#part collabSetView
function collabSetView(v, now) {
  if (APP.mode !== 'explore' || !Array.isArray(v) || v.length !== 6 || !v.every(Number.isFinite)) return;
  const c = orbit.cur, to = v.slice();
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  if (now) { orbit.cur = to; orbit.to = null; return; }   // someone else turning it: there at once (shared.js smooths it)
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: true });   // a short glide there
}
//#part chip
// ------------------------------------------------------------------ panes --
// (a lit chip as the shell's primary button: its text in the panel's colour, readable in either theme)
const chip = (attrs, label, on, col) => `<button type="button" ${attrs} aria-pressed="${!!on}"${on ? ' style="background:var(--cyan);color:var(--panel-solid)"' : ''}>${col ? `<span class="sw" style="background:${swCol(col)}"></span>` : ''}${label}</button>`;
//#part link
const link = (act, v, text) => `<button type="button" data-act="${act}" data-v="${esc(v)}" style="border:0;background:none;padding:0;font:inherit;color:var(--cyan);text-decoration:underline;cursor:pointer">${text}</button>`;
//#part setTurn
function setTurn(v) {
  X.turn = v;
  document.querySelectorAll('[data-ctl="turn"] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
}
//#part showTab
function showTab(k) {
  X.tab = k;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
  // (five tabs overflow a phone's panel: the row scrolls so the chosen one shows)
  const tb = $('#explore .tabs'), on = tb && tb.querySelector(`[data-tab="${k}"]`);
  if (on) { const r = on.getBoundingClientRect(), q = tb.getBoundingClientRect(); if (r.width && (r.left < q.left || r.right > q.right)) tb.scrollLeft += r.left - q.left - 8; }
  document.querySelectorAll('#explore .pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + k));
  updateExtraLabels();
}
//#part _rc
// ----------------------------------------------------------- canvas input --
const _rc = new THREE.Raycaster(), _m2 = new THREE.Vector2();
//#part pickAt
// what is under the mouse, in explore mode
function pickAt(mx, my) {
  _m2.set(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1);
  _rc.setFromCamera(_m2, GL.camera);
  return pickWith(_rc);
}
//#part bindCanvas
function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map();
  let down = null, pinch = 0;
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: false };
    orbit.held = true;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    const explore = APP.mode === 'explore';
    if (pts.has(ev.pointerId) && explore) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch > 0) orbit.cur[2] = clamp(orbit.cur[2] * pinch / d, 0.05, 40);
        pinch = d; down.moved = true; return;
      }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
      if (down && down.moved) {
        orbit.to = null;
        orbit.cur[0] -= dx * 0.25; orbit.cur[1] = clamp(orbit.cur[1] + dy * 0.25, -80, 80);
      }
      tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    const p = pickAt(ev.clientX, ev.clientY);
    cv.style.cursor = p && !p.sdom ? 'pointer' : 'grab';
    if (p) {
      const [b, r] = pickText(p);
      tip.innerHTML = `<b>${esc(b)}</b>${esc(r)}`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
      tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') choosePick(pickAt(ev.clientX, ev.clientY));
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null;
    orbit.cur[2] = clamp(orbit.cur[2] * Math.exp(ev.deltaY * 0.0012), 0.05, 40);
  }, { passive: false });
}

//#part SCENE_SHORT
const SCENE_SHORT = {};
//#part ctlsOf
const ctlsOf = k => GL.sets[k].controls || [];
//#part ctlShown~2
// a control the panes offer now: a set may say when one applies (when(values)), so none sits there doing nothing; the
// shared state keeps every control (ctlsOf) all the same
const ctlShown = (k, c) => !c.when || c.when(Object.fromEntries(ctlsOf(k).map(x => [x.key, ctlValue(k, x)])));
//#part viewIs~2
// the view on show in a set
const viewIs = (k, v) => { const c = ctlOf(k, 'view'); return !!c && ctlValue(k, c) === v; };
//#part api
const api = k => API[k] || (API[k] = (GL.sets[k] && GL.sets[k].api ? GL.sets[k].api() : null) || {});
//#part NEXT
// work for the next frame, once the sets have drawn what was just picked (their anchors follow their params)
const NEXT = [];
//#part openScene
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k;
  X.scene = k; X.t0 = performance.now();
  if (fly && !same) { flyTo(view(k, viewCam(k) || 'default')); sfxAct('whoosh', k, null, { dur: 0.8 }); }   // (sound effects: another scene)
  renderAll();
}
//#part setCtl
function setCtl(k, key, v) {
  const c = ctlOf(k, key);
  if (!c || !c.options.some(o => o[0] === v)) return;
  if (ctlValue(k, c) !== v) ctlSound(k, key, v);
  (X.ctl[k] = X.ctl[k] || {})[key] = v;
  X.t0 = performance.now();
  // a view has its own best camera
  if (key === 'view' && k === X.scene) { const n = camFor(k, v); flyTo(view(k, n || 'default')); }
  renderAll();
}
//#part showView
// a view of a set, its scene brought up
function showView(k, v) { if (X.scene !== k) openScene(k); if (!viewIs(k, v)) setCtl(k, 'view', v); }
//#part cap
const cap = s => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : '');
//#part CAM_ALIAS
// a view option's camera: the cam view of the same name, or the one it stands for ({ set: { option: view } })
const CAM_ALIAS = {};
//#part camFor
function camFor(k, v) {
  const c = GL.sets[k].cam || {}, al = CAM_ALIAS[k] || {};
  for (const x of [al[v], v]) if (x && c[x]) return x;
  return null;
}
//#part statsHtml
const statsHtml = rows => `<dl class="stats">${rows.map(([k, v, more]) => `<dt>${esc(k)}</dt><dd>${esc(v)}${more ? `<small>${esc(more)}</small>` : ''}</dd>`).join('')}</dl>`;
//#part allCtl
const allCtl = k => (GL.sets[k].controls || []).filter(c => !(HIDE_CTL[k] || []).includes(c.key)).concat(OWN_CTL[k] || []);
//#part ctlsOf~2
const ctlsOf = k => allCtl(k).filter(c => !isNum(k, c));
//#part numOf
const numOf = key => X[key];
//#part viewKey
const viewKey = k => VIEW_KEY[k] || 'view';
//#part viewIs~3
// the view on show in a set
const viewIs = (k, v) => { const c = ctlOf(k, viewKey(k)); return !!c && ctlValue(k, c) === v; };
//#part showView~2
// a view of a set, its scene brought up
function showView(k, v) { if (X.scene !== k) openScene(k); if (!viewIs(k, v)) setCtl(k, viewKey(k), v); }
//#part sceneCtl
// a control of a scene picked from a tab: its scene brought up
function sceneCtl(k, key, v) {
  if (X.scene !== k) openScene(k);
  setCtl(k, key, v);
}

//#part renderScenes
function renderScenes() {
  const pane = $('#pane-scenes');
  if (!pane) return;
  const sc = SCENES.find(s => s[0] === X.scene);
  pane.innerHTML = `<div class="chips">${SCENES.map(([k, n]) => chip(`data-act="scene" data-v="${k}"`, esc(n), k === X.scene)).join('')}</div>
    <h3>${esc(sc[1])}</h3><p class="sub">${esc(sc[2])}</p>
    ${ctlsOf(X.scene).filter(c => ctlShown(X.scene, c)).map(c => `<p class="grp-h">${esc(c.label)}</p><div class="chips">${c.options.map(([v, n]) => chip(`data-act="ctl" data-ctl="${c.key}" data-v="${v}"`, esc(n), ctlValue(X.scene, c) === v)).join('')}</div>`).join('')}
    ${Object.keys(NUM).filter(key => numShown(X.scene, key)).map(slider).join('')}
    <p class="grp-h">About</p><p class="credits">${esc(ABOUT)}</p>`;
}
//#part setApi
const setApi = k => (GL.sets[k] && GL.sets[k].api ? GL.sets[k].api() : null);
//#part afterUpdate~2
const afterUpdate = f => { NEXT.push(f); };

//#part r2
const r2 = a => a.map(x => Math.round(x * 100) / 100);
//#part earlier
const earlier = (a, b) => a.since < b.since || (a.since === b.since && a.id < b.id);
//#part openScene~2
function openScene(k, fly = true) {
  if (!GL.sets[k]) return;
  X.scene = k; X.t0 = performance.now();
  if (fly) flyTo(view(k, 'default'));
  renderScenes();
}
//#part collabView~2
// shared rooms: life size in a headset, so no view places anything there (none to share)
function collabView() { return null; }
//#part collabView
// shared rooms: the scene's view in a headset at a station (explore mode), which turns and sizes it in the room:
// shared (HOST.collab), so everyone there sees it alike; null while it flies somewhere (a pick, a view arriving)
function collabView() {
  if (APP.mode !== 'explore' || orbit.to) return null;
  const c = orbit.cur, r = (x, k) => Math.round(x * k) / k;
  return [r((((c[0] + 180) % 360) + 360) % 360 - 180, 10), r(c[1], 10), r(c[2], 100), r(c[3], 100), r(c[4], 100), r(c[5], 100)];
}
//#part collabSetView~2
function collabSetView(v, now) { /* nothing to set */ }
//#part showTab~2
function showTab(k) { X.tab = k; }
//#part updateExtraLabels
// labels the panes add (none: the sets label their own picks)
function updateExtraLabels() {}

//#part ctlValue~2
const ctlValue = (k, c) => (X.ctl[k] && X.ctl[k][c.key] !== undefined ? X.ctl[k][c.key] : c.options[0][0]);

//#part _rc~2
// ----------------------------------------------------------- canvas input --
const _rc = new THREE.Raycaster(), _m2 = new THREE.Vector2(), _ro = new THREE.Vector3(), _rd = new THREE.Vector3(), _inv = new THREE.Matrix4();
//#part chip~2
const chip = (attrs, label, on, col) => `<button type="button" ${attrs} aria-pressed="${!!on}"${on ? ' style="background:var(--cyan);color:var(--panel-solid)"' : ''}>${col ? `<span class="sw" style="background:${col}"></span>` : ''}${label}</button>`;

//#part XKEYS
// ------------------------------------------- the state and the panes described once --
// (slice P1-7, step 13) XDEF: the story's shared fields of X, each once, as { name: { first, kind, in, ok, set } } (an
// entry 'a b' names two fields set together, its first an array); collabState, collabApply, sigMainX and the build's state
// check read it (tools/engine/SPEC.md, "Panes and state described once"). XKEYS: its fields, in its order
const XKEYS = Object.keys(XDEF).flatMap(k => k.split(' '));
//#part xFirst
// XDEF's first values, in its order, for X's literal: const X = { tab: ..., ...xFirst(), ... }
const xFirst = () => { const o = {}; for (const k in XDEF) { const ns = k.split(' '), f = XDEF[k].first; ns.forEach((n, i) => { o[n] = ns.length > 1 ? f[i] : f; }); } return o; };
//#part xOk
// a value arriving for field n of an XDEF entry e (its i-th): its kind first ('int', 'num', 'str' or 'bool', with '|null'
// where null is allowed; an entry of several fields may give one a field; since 7 December 2026 also 'int[]', a list of
// whole numbers: airports' airports closed by hand and its path's two ends), then the values allowed (in) and the test
// (ok(x, n)) where the entry gives them; null, where the kind allows it, needs neither
const xOk = (e, x, n, i) => {
  const kd = String(Array.isArray(e.kind) ? e.kind[i] : e.kind || ''), base = kd.replace(/\|null$/, '');
  if (x === null) return kd.endsWith('|null');
  if (!(base === 'int' ? Number.isInteger(x) : base === 'num' ? Number.isFinite(x) : base === 'str' ? typeof x === 'string' : base === 'bool' ? typeof x === 'boolean'
    : base === 'int[]' ? Array.isArray(x) && x.every(Number.isInteger) : false)) return false;
  return (!e.in || e.in.includes(x)) && (!e.ok || !!e.ok(x, n));
};
//#part xApply
// XDEF's fields of a state arriving (collabApply): an entry is taken when each of its values passes (xOk) and one differs
// from X, through the entry's setter (set(...values), in the entry's order; unstated: each value put into X); a field
// missing or bad leaves its entry as it is, and a field XDEF does not name is never read (a list, 'int[]', is compared
// by its values)
function xApply(v) {
  const same = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]));
  for (const k in XDEF) {
    const e = XDEF[k], ns = k.split(' '), xs = ns.map(n => v[n]);
    if (!xs.every((x, i) => xOk(e, x, ns[i], i)) || xs.every((x, i) => same(x, X[ns[i]]))) continue;
    if (e.set) e.set(...xs); else ns.forEach((n, i) => { X[n] = xs[i]; });
  }
}
//#part collabState
// shared rooms: what everyone at a station sees alike in explore mode, from the state described once: v (the story's
// COLLAB_V, where it states one: an older copy on another device ignores a state of another v), the tab, the scene, every
// scene's controls, then each field of XDEF in its order; the camera is each person's own
function collabState() {
  const s = typeof COLLAB_V === 'number' ? { v: COLLAB_V } : {}, ctl = {};
  for (const [k] of SCENES) ctl[k] = Object.fromEntries(ctlsOf(k).map(c => [c.key, ctlValue(k, c)]));
  s.tab = X.tab; s.scene = X.scene; s.ctl = ctl;
  for (const k of XKEYS) s[k] = X[k];
  return s;
}
//#part collabApply
// show another person's state with the story's own setters (so both panels follow): a state of another v ignored (where
// the story states COLLAB_V); the tab, the scene and each control checked against the story's own, then XDEF's fields
// (xApply); the camera stays where this person has it; never publishes
function collabApply(v) {
  if (!v || typeof v !== 'object' || (typeof COLLAB_V === 'number' && v.v !== COLLAB_V)) return;
  if (TABS.some(t => t[0] === v.tab) && v.tab !== X.tab) showTab(v.tab);
  if (SCENES.some(s => s[0] === v.scene) && v.scene !== X.scene) openScene(v.scene);
  for (const [k] of SCENES) for (const c of ctlsOf(k)) {
    const x = v.ctl && v.ctl[k] && v.ctl[k][c.key];
    if (!c.options.some(o => o[0] === x) || ctlValue(k, c) === x) continue;
    if (k === X.scene) setCtl(k, c.key, x); else (X.ctl[k] = X.ctl[k] || {})[c.key] = x;
  }
  xApply(v);
  renderAll();
}
//#part PANE_ACT
// PANES: each tab's pane as a list of rows (or a function giving one), from which the page's pane (renderPane) and the
// headset's (drawPane) are both drawn. PANE_ACT: what each button a pane wrote on the page does, by tab and by its
// attributes (data-act, data-v, data-scene, data-ctl), for paneClick; the headset's buttons carry theirs (drawPane)
const PANE_ACT = {};
//#part paneWords
// a row's words on one side ('page' or 'xr'): a string, a function giving one, or { page, xr } of those (the page's words
// and the headset's may differ: hello's 'click them on the ring' and 'press on them')
const paneWords = (w, side) => { const v = w && typeof w === 'object' ? w[side] : w; return typeof v === 'function' ? v() : v; };
//#part paneRows
// a tab's rows now (PANES[tab], a list or a function giving one; none: [])
const paneRows = tab => { const r = PANES[tab]; return (typeof r === 'function' ? r() : r) || []; };
//#part paneItems
// a chips row's items now, as lines: its chips, a list of { id, label, on, col, act } (or a function giving one), or lines
// of them ([[...], [...]]: the page writes each line as a row of chips of its own, the headset flows them on); a ctl row's
// are its control's options (paneCtl). An item's label may be words for each side ({ page, xr }: a scene's name and its
// SCENE_SHORT)
const paneItems = r => { if (r.ctl) return [paneCtl(r)]; const it = typeof r.chips === 'function' ? r.chips() : r.chips; return Array.isArray(it[0]) ? it : [it]; };
//#part paneCtl
// a ctl row's chips: the set's control r.ctl = [scene, key], an item an option (or each of the row's own opts, [[value,
// label]], where it offers some of them or in another order: soil's colours); the row may give, as functions of the
// option's value, id (unstated 'ctl:<key>:<value>'), on (the value on show), sw (a swatch's colour), act (sceneCtl) and
// attrs (the page's data-act="ctl" data-scene data-ctl data-v, each value escaped: paneKey reads them back decoded)
const paneCtl = r => {
  const [k, key] = r.ctl, c = ctlOf(k, key);
  return !c ? [] : (r.opts || c.options).map(([v, n]) => ({ id: r.id ? r.id(v) : 'ctl:' + key + ':' + v, label: n, on: r.on ? r.on(v) : ctlValue(k, c) === v, col: r.sw ? r.sw(v) : undefined,
    act: () => (r.act ? r.act(v) : sceneCtl(k, key, v)), attrs: r.attrs ? r.attrs(v) : `data-act="ctl" data-scene="${esc(k)}" data-ctl="${esc(key)}" data-v="${esc(v)}"` }));
};
//#part paneKey
// a button's key in PANE_ACT: its data-act, data-v, data-scene and data-ctl, from its attributes as written (a: each
// value in double quotes, escaped as esc writes it, and read back decoded, as the page's dataset gives it) or from the
// element clicked (its dataset, d), so an id or a value with & < > " in it finds its act too
const paneKey = (a, d) => {
  if (!d) { d = {}; String(a).replace(/data-(act|v|scene|ctl)="([^"]*)"/g, (_, k, v) => { d[k] = v.replace(/&(amp|lt|gt|quot|#39);/g, (m, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]); }); }
  return [d.act, d.v, d.scene, d.ctl].join('|');
};
//#part renderPane
// a tab's pane described once, on the page: #pane-<tab> written from its rows (a row hidden by when(), or only: 'xr', left
// out), one after another as the stories' own templates wrote them. A row's kind is the first it gives of search, ends,
// chips or ctl, list, seg, stats, big, plot, num, sub, title, note and a custom row (html); its head, where it gives one,
// comes straight before whatever the row is (p.grp-h; a head alone is a heading). Each kind's HTML: sub (p.sub), title
// (h3; col: its colour through inkCol), chips and ctl (div.chips of chip()s: an item's attrs, else with an act data-act and
// data-v from its id, escaped, 'mod:3' data-act="mod" data-v="3" and 'clear' data-act="clear", else disabled; its html,
// else its label escaped), stats (statsHtml), num (a NUM slider: its heading with the value, then the range; paneInput),
// note (p.note), and a custom row's html() (its buttons' acts in acts: { '<their attributes>': act }). Any row with live:
// its HTML inside <div data-live="<live>">, for the story's syncNums to write again in place. What each button does goes
// into PANE_ACT[tab] (paneClick). (Step 15) A search row (search: its words, the box's placeholder; label: its aria-label,
// else the same; its head before it): the search box (searchBox, #q and #qs, one a story) written the first time with its
// suggestions (attachSuggest; a pick sets #q to the item's name and calls the story's searchPick(i, text), i null for a
// query as typed), then kept: the rows before and after it are written again round it, so a redraw never cuts typing short;
// a list of suggestions open then is written again from the story's matches now (an input event: the mark goes).
// (7 December 2026, airports on the template) the rows list (listHtml), seg (segHtml), big (div.result in a colour of the
// shell's: green, amber, red, violet ...), plot (plotHtml) and ends (endsHtml: two fields with suggestions, kept as the
// search box is, their values written again from the row's value() unless typed in); a NUM slider being dragged (the page's
// focus in it) is kept too, so a redraw while it moves never cuts the drag short; PANES.bar is the bar under the panel
// (#viewctl, which has no .pane: its rows are seg rows)
function renderPane(tab) {
  const pane = $('#pane-' + tab) || (tab === 'bar' ? $('#viewctl') : null), acts = PANE_ACT[tab] = new Map(), out = [];
  if (!pane) return;
  for (const r of paneRows(tab)) {
    if (r.only === 'xr' || (r.when && !r.when())) continue;
    const w = v => esc(paneWords(v, 'page'));
    let h = '';
    if (r.search !== undefined || r.ends) {
      if (r.head !== undefined) out.push(`<p class="grp-h">${w(r.head)}</p>`);
      out.push(r.ends ? { keep: ':scope > [data-keep="ends"]', html: endsHtml(r), ends: r }
        : { keep: ':scope > .search', html: searchBox(paneWords(r.search, 'page'), paneWords(r.label !== undefined ? r.label : r.search, 'page')), search: true });
      continue;
    }
    if (r.ctl || r.chips) {
      h = paneItems(r).map(line => `<div class="chips">${line.map(it => {
        const i = String(it.id).indexOf(':'), at = it.attrs || (!it.act ? 'disabled' : i < 0 ? `data-act="${esc(it.id)}"` : `data-act="${esc(it.id.slice(0, i))}" data-v="${esc(it.id.slice(i + 1))}"`);
        if (it.act) acts.set(paneKey(at), it.act);
        return chip(at, it.html !== undefined ? it.html : esc(paneWords(it.label, 'page')), it.on, it.col);
      }).join('')}</div>`).join('\n    ');
    } else if (r.list) h = listHtml(r, acts);
    else if (r.seg !== undefined) {
      if (r.num) { out.push({ keep: `:scope > [data-keep="num:${r.num}"]`, html: segHtml(r, acts), active: true }); continue; }
      h = segHtml(r, acts);
    } else if (r.stats) h = statsHtml(typeof r.stats === 'function' ? r.stats() : r.stats);
    else if (r.big !== undefined) { const c = typeof r.col === 'function' ? r.col() : r.col; h = `<div class="result${c ? ' ' + esc(c) : ''}">${w(r.big)}</div>`; }
    else if (r.plot) h = plotHtml(r);
    else if (r.num) {
      const o = NUM[r.num], v = numOf(r.num);
      h = `<p class="grp-h">${o.label} <b data-numv="${r.num}" style="margin-left:auto;color:var(--ink)">${esc(o.text(v))}</b></p>`;
      const sl = `<input type="range" data-num="${r.num}" min="${o.log ? 0 : o.min}" max="${o.log ? 1000 : o.max}" step="${o.log ? 1 : o.step}" value="${sOf(o, v)}" aria-label="${o.label}" style="accent-color:${o.col}">`;
      if (!r.live) { if (r.head !== undefined) h = `<p class="grp-h">${w(r.head)}</p>` + h; out.push(h, { keep: `:scope > input[data-num="${r.num}"]`, html: sl, active: true }); continue; }
      h += '\n    ' + sl;
    } else if (r.sub !== undefined) h = `<p class="sub">${w(r.sub)}</p>`;
    else if (r.title !== undefined) h = `<h3${r.col ? ` style="color:${inkCol(typeof r.col === 'function' ? r.col() : r.col)}"` : ''}>${w(r.title)}</h3>`;
    else if (r.note !== undefined) h = `<p class="note">${w(r.note)}</p>`;
    else if (r.html) { h = r.html(); if (r.acts) for (const a in r.acts) acts.set(paneKey(a), r.acts[a]); }
    if (r.head !== undefined) h = `<p class="grp-h">${w(r.head)}</p>` + h;
    if (h) out.push(r.live ? `<div data-live="${r.live}">${h}</div>` : h);
  }
  // what is kept from the last writing: the search box and the ends' fields (once written), a slider while it is dragged
  const ae = typeof document === 'object' ? document.activeElement : null, kept = out.map(s => { if (typeof s === 'string' || (s.active && !(ae && ae.dataset && ae.dataset.num))) return null; const el = pane.querySelector(s.keep); return el && (!s.active || el.contains(ae)) ? el : null; });
  const html = s => (typeof s === 'string' ? s : s.html);
  if (!kept.some(Boolean)) pane.innerHTML = out.map(html).join('\n    ');
  else {
    for (const n of [...pane.childNodes]) if (!kept.includes(n)) pane.removeChild(n);
    let run = [];
    out.forEach((s, k) => { if (kept[k]) { if (run.length) kept[k].insertAdjacentHTML('beforebegin', run.join('\n    ')); run = []; } else run.push(html(s)); });
    if (run.length) kept.filter(Boolean).pop().insertAdjacentHTML('afterend', run.join('\n    '));
  }
  out.forEach((s, k) => {
    if (typeof s === 'string') return;
    if (s.search) {
      const q = pane.querySelector('#q'), l = pane.querySelector('#qs');
      if (!q || !l) return;
      if (!kept[k]) attachSuggest(q, l, (i, text) => { if (i !== null && i !== undefined) q.value = searchItem(i, 'page')[0]; searchPick(i, text); });
      else if (l.classList.contains('on')) q.dispatchEvent(new Event('input'));
    }
    if (s.ends) for (const e of s.ends.ends) {
      const q = pane.querySelector('#' + e.id), l = pane.querySelector('#' + e.id + 's');
      if (!q || !l) continue;
      if (!kept[k]) attachSuggest(q, l, (i, text) => { if (i !== null && i !== undefined) q.value = searchItem(i, 'page')[0]; e.pick(i, text); });
      else if (q !== ae) q.value = e.value();
    }
  });
}
//#part renderPanes
// every tab PANES describes, on the page
function renderPanes() { for (const k in PANES) renderPane(k); }
//#part paneClick
// a click in the page's panes (buildExplore: $('#explore').addEventListener('click', paneClick)): a button a pane described
// in PANES wrote does its act; else a scene's (data-act scene) or a control's (ctl) as the shared Scenes pane writes them.
// True when it took the click (a story with buttons of its own: if (!paneClick(ev)) ...). The bar under the panel
// (#viewctl, PANES.bar) listens with it too: $('#viewctl').addEventListener('click', paneClick)
function paneClick(ev) {
  const b = ev.target.closest('[data-act]');
  if (!b) return false;
  const p = b.closest('.pane, #viewctl'), acts = p && PANE_ACT[p.id === 'viewctl' ? 'bar' : p.id.slice(5)], f = acts && acts.get(paneKey(null, b.dataset)), d = b.dataset;
  if (f) f();
  else if (d.act === 'ctl') sceneCtl(d.scene || X.scene, d.ctl, d.v);
  else if (d.act === 'scene') openScene(d.v);
  else return false;
  return true;
}
//#part paneInput
// a NUM slider of the page's panes moved (buildExplore: $('#explore').addEventListener('input', paneInput)): its value set
// in place (setNum), so a drag is not cut short by a redraw
function paneInput(ev) { const k = ev.target.dataset.num; if (k && NUM[k]) setNum(k, vOf(NUM[k], +ev.target.value), true); }
//#part paneEnter
// (7 December 2026) Enter or the space bar on a list's row that acts as a button (a legend's li, role="button"): its click,
// as a button has it (buildExplore: $('#explore').addEventListener('keydown', paneEnter))
function paneEnter(ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('[role="button"][data-act]')) { ev.preventDefault(); ev.target.click(); } }
//#part statsHtml~2
// rows of a name and its value (and a note, and a swatch before the value: [name, value, note, colour]), as dl.stats
const statsHtml = rows => `<dl class="stats">${rows.map(([k, v, more, sw]) => `<dt>${esc(k)}</dt><dd>${sw ? `<span class="sw" style="display:inline-block;vertical-align:-1px;margin-right:6px;background:${swCol(sw)}"></span>` : ''}${esc(v)}${more ? `<small>${esc(more)}</small>` : ''}</dd>`).join('')}</dl>`;
//#part itemAttrs
// a row item's page attributes as a chip's are written (renderPane): its attrs, else with an act data-act and data-v from
// its id ('hub:12': data-act="hub" data-v="12"), escaped, else none
const itemAttrs = it => { if (it.attrs) return it.attrs; if (!it.act) return ''; const i = String(it.id).indexOf(':'); return i < 0 ? `data-act="${esc(it.id)}"` : `data-act="${esc(String(it.id).slice(0, i))}" data-v="${esc(String(it.id).slice(i + 1))}"`; };
//#part listHtml
// (7 December 2026) a list row on the page: { list: items or a function of the side ('page', 'xr') giving them, look, max,
// more(n), col }, each item { id, n, name, line, note, sw, small, on, act } (words a string or { page, xr }). look 'rank'
// (ol.rank: its number, the name in bold, a line, the note at the right; airports' hubs), 'legend' (ul.legend.comm: a
// swatch, the name, the note, a small line under; a row that acts is a button, aria-pressed its on; airports' communities)
// or 'hops' (ol.hops in the colour col: numbered by the list itself, the name in bold, a line under it, the note at the
// right; airports' flights). max: as many shown at most ({ page, xr } where they differ), more(n): the line under the list
// when n more are left out. A row's act goes into PANE_ACT by its attributes (itemAttrs), as a chip's
function listHtml(r, acts) {
  const all = (typeof r.list === 'function' ? r.list('page') : r.list) || [], max = paneWords(r.max, 'page'), its = max ? all.slice(0, max) : all;
  const w = v => esc(paneWords(v, 'page') === undefined ? '' : paneWords(v, 'page')), look = r.look || 'rank';
  const li = it => { const at = itemAttrs(it); if (it.act) acts.set(paneKey(at), it.act); return at ? ' ' + at : ''; };
  let h = look === 'legend' ? `<ul class="legend comm">${its.map(it => `<li${li(it)}${it.act ? ` tabindex="0" role="button" aria-pressed="${!!it.on}"` : ''}>${it.sw ? `<span class="sw" style="background:${swCol(it.sw)}"></span>` : ''}${w(it.name)}<em>${w(it.note)}</em>${it.small !== undefined ? `<small>${w(it.small)}</small>` : ''}</li>`).join('')}</ul>`
    : look === 'hops' ? `<ol class="hops${r.col ? ' ' + esc(r.col) : ''}">${its.map(it => `<li${li(it)}><div><b>${w(it.name)}</b>${it.line !== undefined ? `<br><span>${w(it.line)}</span>` : ''}</div><span>${w(it.note)}</span></li>`).join('')}</ol>`
    : `<ol class="rank">${its.map(it => `<li${li(it)}${it.on ? ' aria-pressed="true"' : ''}><i>${w(it.n)}</i><b>${w(it.name)}</b><span>${w(it.line)}</span><em>${w(it.note)}</em></li>`).join('')}</ol>`;
  if (all.length > its.length && r.more) h += `<p class="caption">${esc(r.more(all.length - its.length))}</p>`;
  return h;
}
//#part segHtml
// (7 December 2026) a seg row on the page, the bar's look (#viewctl .grp): { seg: its label, items (or a function giving
// them): { id, label, on, act } }, a div.grp with the label and a div.seg of buttons (aria-pressed its on); with num: a NUM
// slider in its place (its range, paneInput; kept while dragged); cls: more classes of the div.grp ('opt': hidden on a phone)
function segHtml(r, acts) {
  const w = esc(paneWords(r.seg, 'page')), cls = r.cls ? ' ' + r.cls : '';
  if (r.num) { const o = NUM[r.num], v = numOf(r.num); return `<div class="grp${cls}" data-keep="num:${r.num}"><span>${w}</span><input type="range" data-num="${r.num}" min="${o.log ? 0 : o.min}" max="${o.log ? 1000 : o.max}" step="${o.log ? 1 : o.step}" value="${sOf(o, v)}" aria-label="${esc(o.label)}"></div>`; }
  const its = (typeof r.items === 'function' ? r.items() : r.items) || [];
  return `<div class="grp${cls}"><span>${w}</span><div class="seg" role="group" aria-label="${w}">${its.map(it => { const at = itemAttrs(it); if (it.act) acts.set(paneKey(at), it.act); return `<button type="button"${at ? ' ' + at : ''} aria-pressed="${!!it.on}">${esc(paneWords(it.label, 'page'))}</button>`; }).join('')}</div></div>`;
}
//#part plotHtml
// (7 December 2026) a plot row on the page: { plot: a function giving { xs, max, lines: [[ys, colour]], mark, base } or
// null (none drawn), label (its aria-label), keys: [[words, colour]], tail }, an svg.curve 300 x 150, the values 0 to 1 up the
// side and xs from 0 to max across (airports' closures: the share of pairs still connected), a level line at base, a dashed
// line at mark; then a caption naming each line in its colour, and tail. A colour is one of the shell's (red, amber, green
// ...: var(--red)) or a CSS colour. A quick graph in passing, never a chapter (the owner's rule)
function plotHtml(r) {
  const p = typeof r.plot === 'function' ? r.plot() : r.plot;
  if (!p) return '';
  const cc = c => (/^[a-z]+$/.test(c) ? `var(--${c})` : c), y = v => (150 - v * 140).toFixed(1), x = k => (k / p.max * 300).toFixed(1);
  const line = (ys, col) => `<polyline fill="none" stroke="${cc(col)}" stroke-width="2" vector-effect="non-scaling-stroke" points="${p.xs.map((k, j) => x(k) + ',' + y(ys[j])).join(' ')}"/>`;
  let h = `<svg class="curve" viewBox="0 0 300 150" preserveAspectRatio="none" role="img" aria-label="${esc(paneWords(r.label, 'page') || '')}">`;
  if (p.base !== undefined) h += `<line x1="0" x2="300" y1="${y(p.base)}" y2="${y(p.base)}" stroke="var(--line)" vector-effect="non-scaling-stroke"/>`;
  h += p.lines.map(([ys, col]) => line(ys, col)).join('');
  if (p.mark !== undefined) { const m = x(Math.min(p.max, p.mark)); h += `<line x1="${m}" x2="${m}" y1="0" y2="150" stroke="var(--ink)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`; }
  h += '</svg>';
  if (r.keys) h += `<p class="caption">${r.keys.map(([t, c]) => `<span style="color:${cc(c)}">${esc(paneWords(t, 'page'))}</span>`).join(', ')}${r.tail ? esc(paneWords(r.tail, 'page')) : ''}</p>`;
  return h;
}
//#part endsHtml
// (7 December 2026) an ends row on the page: { ends: [{ id, label, value(), pick(i, text), on(), act, show(), hint }, ...] },
// two (or more) fields side by side (div.row of div.field: a label, an input #<id> with its suggestions #<id>s): each
// typed in with the story's suggestions (attachSuggest; a pick sets the field to the item's name, then the end's
// pick(i, text), i null for the text as typed); the row is kept as the search box is, and each field written again from its
// value() unless typed in (renderPane). In the headset (drawEnds) the same ends are buttons: label (with hint while on),
// show() (else value()), pressed: act. airports' Paths tab, From and To
const endsHtml = r => `<div class="row" data-keep="ends">${r.ends.map(e => `<div class="field"><label for="${e.id}">${esc(paneWords(e.label, 'page'))}</label><input id="${e.id}" autocomplete="off" spellcheck="false" value="${esc(e.value())}"><ul class="sugg" id="${e.id}s"></ul></div>`).join('\n    ')}</div>`;
//#part searchBox
// ------------------------------------------------------------------ search --
// (slice P1-8, step 15: search with suggestions and the keyboard, as endo, lbi and nmd wrote it; airports, proteins and
// spatial keep their own) the page's search box: the input #q and its list of suggestions #qs (attachSuggest), its
// placeholder ph and its aria-label label (both escaped). One a story: buildExplore writes it, or a PANES search row
function searchBox(ph, label) {
  return `<div class="search"><input id="q" type="search" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false" aria-label="${esc(label)}" role="combobox" aria-expanded="false" aria-controls="qs"><ul class="sugg" id="qs" role="listbox"></ul></div>`;
}
//#part attachSuggest
// a search box's suggestions on the page (an input and its ul): the story's matches(q, limit) (its items' indices, best
// first; eight shown) each written as searchItem(i, 'page') gives it, [its name, a line, a note] (li: b, span, em, escaped);
// the arrows move through them, Enter picks the one marked (or none: onPick(null, text), the story runs the query as
// typed), a click picks one, Escape and a blur close them. A story may state searchSkip, a pattern: a query it matches
// shows no suggestions (lbi's routes, "TP53 to BRCA1"). Its listeners are on the input and the list, made once
function attachSuggest(input, list, onPick) {
  let items = [], hi = -1;
  const close = () => { list.classList.remove('on'); input.setAttribute('aria-expanded', 'false'); hi = -1; };
  const render = () => {
    const q = input.value;
    items = typeof searchSkip === 'object' && searchSkip && searchSkip.test(q) ? [] : matches(q, 8);
    if (!items.length) { close(); return; }
    list.innerHTML = items.map((i, k) => { const [b, s, e] = searchItem(i, 'page'); return `<li role="option" data-i="${i}" aria-selected="${k === hi}"><b>${esc(b)}</b><span>${esc(s)}</span><em>${esc(e)}</em></li>`; }).join('');
    list.classList.add('on'); input.setAttribute('aria-expanded', 'true');
  };
  input.addEventListener('input', () => { hi = -1; render(); });
  input.addEventListener('focus', render);
  input.addEventListener('blur', () => setTimeout(close, 150));
  input.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (!items.length) return;
      hi = (hi + (ev.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; render(); ev.preventDefault();
    } else if (ev.key === 'Enter') {
      const pick = hi >= 0 ? items[hi] : null;
      close(); onPick(pick, input.value); ev.preventDefault();
    } else if (ev.key === 'Escape') close();
  });
  list.addEventListener('mousedown', ev => {
    const li = ev.target.closest('li');
    if (li) { ev.preventDefault(); close(); onPick(+li.dataset.i, input.value); }
  });
}
//#part orbit~2
// ======================================================== a globe's explore camera ==
// (@globe-orbit: a globe story's explore mode, its views as the engine's [az, el, distance from the middle, 0, 0, 0] with the
// globe view's tilt and heading in cur[6] and cur[7] (applyCamera~2); GLOBE its options; tools/engine/SPEC.md, "The globe
// parts") first GLOBE.explore, [lat, lon, height, tilt, heading]
const orbit = { cur: globeToView(GLOBE.explore).concat([GLOBE.explore[3] || 0, GLOBE.explore[4] || 0]), from: null, to: null, t0: 0, dur: 1.4 };
//#part flyTo~2
// fly the explore camera to look at [lat, lon] from height h above the globe's surface (tilt and heading 0; the latitude a
// little towards the equator, GLOBE.flyLat: 0.85 of it within -70 and 75 unsaid, so the place stands a little above the
// view's middle)
function flyTo(lat, lon, h) {
  const fl = GLOBE.flyLat || [0.85, -70, 75];
  const c = orbit.cur, to = globeToView([clamp(lat * fl[0], fl[1], fl[2]), lon, h]).concat([0, 0]);
  orbit.from = c.slice();
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  orbit.to = to;
  orbit.t0 = performance.now(); orbit.fast = false;
}
//#part orbitStep~2
// (the height above the surface eases on a log scale, the rest evenly; written into orbit.cur, no new array a frame:
// flyTo and collabSetView keep a copy of where it starts, orbit.from)
function orbitStep(now) {
  if (!orbit.to) return;
  const x = smooth((now - orbit.t0) / ((orbit.fast ? 0.25 : orbit.dur) * 1000)), f = orbit.from, t = orbit.to, r = GLOBE.r, c = orbit.cur;   // fast: a view from the room
  for (let k = 0; k < f.length; k++) {
    const v = f[k];
    c[k] = k === 2 ? r * (1 + Math.exp(Math.log(Math.max(v / r - 1, 1e-3)) + (Math.log(Math.max(t[k] / r - 1, 1e-3)) - Math.log(Math.max(v / r - 1, 1e-3))) * x)) : v + ((t[k] || 0) - v) * x;
  }
  if (x >= 1) { orbit.to = null; orbit.fast = false; }
}
//#part orbitZoom
// the explore camera's height above the surface times f, within GLOBE.zoom (a page's wheel and pinch)
const orbitZoom = f => { orbit.cur[2] = GLOBE.r * (1 + clamp((orbit.cur[2] / GLOBE.r - 1) * f, GLOBE.zoom[0], GLOBE.zoom[1])); };
//#part orbitDrag
// a page's drag by dx, dy pixels turns the globe under the pointer, slower close to the surface (GLOBE.dragSpeed, the
// latitude within +-GLOBE.maxLat; north stays up: the view's heading is not read)
function orbitDrag(dx, dy) {
  const s = GLOBE.dragSpeed || [0.2, 0.35, 3.4], m = GLOBE.maxLat || 80, k = s[0] * (orbit.cur[2] / GLOBE.r - 1 + s[1]) / s[2];
  orbit.to = null;
  orbit.cur[0] -= dx * k; orbit.cur[1] = clamp(orbit.cur[1] + dy * k, -m, m);
}
//#part globeOrbitFrom
// explore mode opens where the story's camera is at story time ts (its tilt and heading too). In a headset a tilted moment's
// globe was turned by the camera's own direction (storyCam~3) and xrPlace reads no tilt: that turn is kept, untilted, or
// the globe would turn at the press (a page keeps lat, lon and the tilt, its picture)
function globeOrbitFrom(ts) {
  const c = globeCamAt(ts);
  orbit.cur = globeToView(c).concat([c[3], c[4]]); orbit.to = null;
  if (XR.on && GL.renderer.xr.isPresenting && (c[3] || c[4])) { const v = storyCam(ts); orbit.cur[0] = v[0]; orbit.cur[1] = v[1]; orbit.cur[6] = orbit.cur[7] = 0; }
}
//#part collabView~3
// shared rooms: a globe story's explore view in a headset at a station (it turns and sizes the globe in the room), as the
// globe view [lat, lon, height, tilt, heading], rounded; null while it flies somewhere (a pick, a view arriving)
function collabView() {
  if (APP.mode !== 'explore' || orbit.to) return null;
  const c = globeFromView(orbit.cur), r = (x, k) => Math.round(x * k) / k;
  return [r(c[0], 10), r((((c[1] + 180) % 360) + 360) % 360 - 180, 10), r(c[2], 100), r(c[3], 10), r(c[4], 10)];
}
//#part collabSetView~3
// (a globe view from the room: its height within GLOBE.zoom; someone else turning it is there at once, a view arriving
// glides there)
function collabSetView(v, now) {
  if (APP.mode !== 'explore' || !Array.isArray(v) || v.length !== 5 || !v.every(Number.isFinite)) return;
  if (v[2] < GLOBE.zoom[0] || v[2] > GLOBE.zoom[1]) v = [v[0], v[1], clamp(v[2], GLOBE.zoom[0], GLOBE.zoom[1]), v[3], v[4]];
  const c = orbit.cur, to = globeToView(v).concat([v[3], v[4]]);
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  if (now) { orbit.cur = to; orbit.to = null; return; }   // someone else turning it: there at once (shared.js smooths it)
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: true });   // a short glide there
}
//#part X
// ========================================== the standard explore mode (F3) ==
// (F3, 8 December 2026; tools/engine/SPEC.md, "The standard story and explore mode") the plumbing every story's explore
// mode shares, as parts the group @explore-std takes after the story's SCENES, TABS, XDEF, COLLAB_V and PANES, so that a
// story's engine/e4_explore.js holds its content alone. X: explore mode's state, the first tab and the first set, every
// set's controls at rest, the scene turning, XDEF's fields at their first values (a story with fields of X outside XDEF
// drops this part, -X, and writes its own)
const X = { tab: TABS[0][0], scene: SET_ORDER[0], ctl: {}, t0: 0, turn: 'on', ...xFirst() };
//#part STEP
// params that pick something by number jump to their new value instead of easing through the ones in between: none (a
// story with some drops this part, -STEP, and writes const STEP = new Set(['<param>', ...]))
const STEP = new Set();
//#part exploreTargets
// what the chosen scene and its controls ask for: that set fully in, every other set out, its params as its explore(c)
// gives them for its controls' values (c, and c.t: the seconds since the scene opened); then the story's own, where it
// states a function exploreMore(tg, c), which changes tg in place (a field of XDEF carried into a set's param:
// tg.<set>_<param> = X.<field>)
function exploreTargets(now = performance.now()) {
  const k = X.scene, s = GL.sets[k], tg = Object.assign({}, s.params);
  tg[k + '_a'] = 1;
  const c = { t: (now - X.t0) / 1000 };
  const cs = s.controls;
  if (cs) for (let i = 0; i < cs.length; i++) c[cs[i].key] = ctlValue(k, cs[i]);
  if (s.explore) Object.assign(tg, s.explore(c));
  if (typeof exploreMore === 'function') exploreMore(tg, c);
  // (one object kept for the answer, every caller reads it at once; DEF's names from DEFK: no garbage a frame, M5)
  const out = exploreTargets.out || (exploreTargets.out = {});
  if (!DEFK.length) for (const n in DEF) DEFK.push(n);   // (DEF's names: the DEF part)
  for (let i = 0; i < DEFK.length; i++) { const n = DEFK[i]; out[n] = n in tg ? tg[n] : n.endsWith('_a') ? 0 : XS[n]; }
  return out;
}
//#part ctlSound
// (sound effects: a control changed, setCtl) a view flown to whooshes, any other control steps
function ctlSound(k, key, v) {
  if (key === 'view') sfxAct('whoosh', k, null, { dur: 0.7, pitch: 1.1 }); else sfxAct('step', k, null);
}
//#part buildExplore
// explore mode's panel on the page: the tabs (a tab picked by hand: pickTab) and a pane each, which PANES draws; one click
// handler for the panes, so each button a pane wrote does what its row says (paneClick), one input handler for its
// sliders (paneInput) and Enter on a row that acts as a button (paneEnter), where the story takes them. The bar under the
// panel (#viewctl) is PANES.bar where the story describes one (the same handlers), else the scene's Turn On and Off
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  const bar = !!PANES.bar;
  if (!bar) {
    turnBar();
    $('#viewctl').addEventListener('click', ev => {
      const b = ev.target.closest('[data-v]'), seg = b && b.closest('[data-ctl]');
      if (seg && seg.dataset.ctl === 'turn') setTurn(b.dataset.v);
    });
  }
  for (const el of bar ? [$('#explore'), $('#viewctl')] : [$('#explore')]) {
    el.addEventListener('click', paneClick);
    if (typeof paneInput === 'function') el.addEventListener('input', paneInput);
  }
  if (typeof paneEnter === 'function') $('#explore').addEventListener('keydown', paneEnter);
  renderAll();
  showTab(X.tab);
}
// the Turn bar in the language on show: bar.turn, bar.on and bar.off where the story's words have them (T gives a key it
// lacks back), else in English; written again as the language changes (setLang)
function turnBar() {
  if (PANES.bar) return;
  const w = (k, en) => { const s = typeof T === 'function' ? T(k) : k; return s === k ? en : s; }, t = w('bar.turn', 'Turn');
  $('#viewctl').innerHTML = `<div class="grp"><span>${t}</span><div class="seg" data-ctl="turn" role="group" aria-label="${t}">${[['on', w('bar.on', 'On')], ['off', w('bar.off', 'Off')]].map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X.turn === v}">${n}</button>`).join('')}</div></div>`;
}
//#part pickTab
// a tab picked by hand: shown, then the story's own, where it states a function tabPicked(k) (airports: the look the tab
// talks about). A shared room's tab arriving does not come here (collabApply shows it, its look comes with it)
function pickTab(k) { showTab(k); if (typeof tabPicked === 'function') tabPicked(k); }
//#part renderAll
// every pane drawn again, and the labels the panes add (updateExtraLabels)
function renderAll() { renderPanes(); updateExtraLabels(); }
//#part renderAll~2
// every pane drawn again (a story whose setters bring their own labels up to date: airports)
function renderAll() { renderPanes(); }
//#part sceneRows
// the Scene tab's rows, for PANES: { scenes: sceneRows }: the scenes as chips (when there are several), the scene's name
// (on the page) and its words, and each of its controls the panes offer now (ctlShown) as chips
function sceneRows() {
  const sc = SCENES.find(s => s[0] === X.scene);
  if (!sc) return [];
  return [
    { chips: SCENES.map(([k, n]) => ({ id: 'scene:' + k, label: { page: n, xr: SCENE_SHORT[k] || n }, on: k === X.scene, act: () => openScene(k) })), when: () => SCENES.length > 1, px: 22, h: 56, gap: 20 },
    { title: sc[1], only: 'page' },
    { sub: sc[2], px: 25, lh: 35, lines: 4, gap: 18 },
    ...ctlsOf(X.scene).filter(c => ctlShown(X.scene, c)).map(c => ({ head: c.label, ctl: [X.scene, c.key], px: 24, h: 56, gap: 24 })),
  ];
}
//#part pickWith
// nothing to pick (the four stubs; a story with things to pick drops them from @explore-std, -pickWith -pickPos -pickText
// -choosePick, and writes its own: packages/hello). What a ray (a THREE.Raycaster in world coordinates) points at in the
// scene on show, or null
function pickWith(rc) { return null; }
//#part pickPos
// where a pick is, in its set's own frame (for the headset's ray and tip), or null
function pickPos(p) { return null; }
//#part pickText
// a pick's tip: [bold, rest]
const pickText = p => ['', ''];
//#part choosePick
// a pick clicked or pressed
function choosePick(p) {}
//#part xOf
// ===================================== each control described once (F4) ==
// (F4, 8 December 2026; tools/engine/SPEC.md, "Each control described once") a field of XDEF may carry its control and
// its param: num: { label, min, max, step, col, text } (a slider), toggle: '<label>' (a switch, a field of the kind 'bool')
// and param: '<set>_<param>' or a function of the value giving { <param>: value } (the field carried into the sets' params
// in explore mode); an entry of several fields gives each as a list, one a field (null where none), as kind may be. From
// them come NUM, TOGGLE, the setters by hand (setNum, xToggle), the readouts (syncNums), the rows ({ field: '<name>' },
// paneRows~2), the targets (xParams, exploreTargets~2) and a room's value checked against min and max (xOk~2). xOf: a
// field's entry, [its key in XDEF, the entry, the field's place in it], or null
function xOf(n) { for (const k in XDEF) { const i = k.split(' ').indexOf(n); if (i >= 0) return [k, XDEF[k], i]; } return null; }
//#part xCtl
// (F4) one key of XDEF's entries by field, { <field>: its value } for each field whose entry gives it (an entry of several
// fields: a list, one a field, null where none; a value that is no list stands for each of them alike): what NUM, TOGGLE and
// xParams read of num, toggle and param
function xCtl(key) {
  const o = {};
  for (const k in XDEF) {
    const ns = k.split(' '), c = XDEF[k][key];
    if (c !== undefined && c !== null) ns.forEach((n, i) => { const d = ns.length > 1 && Array.isArray(c) ? c[i] : c; if (d !== undefined && d !== null) o[n] = d; });
  }
  return o;
}
//#part NUM
// (F4) the sliders, from XDEF's num, by field (renderPane's num row, numRow, paneInput, setNum, syncNums read it), with
// what a num leaves out: label the field's name, col cyan, step 1 for a whole number ('int') and a hundredth of the range
// else, text the value with as many decimals as the step. A slider on a log ruler (log: true, the story's own sOf and vOf)
// that gives no step gets none, 0, no grid (a hundredth of the range is coarse at the ruler's low end; a whole number
// still 1), and its text three figures. (T1) A label given as a function (() => T('<key>'): the story's words in the
// language on show) is read each time the slider is drawn
const NUM = (() => {
  const o = xCtl('num');
  for (const n in o) {
    const f = xOf(n), kd = String(Array.isArray(f[1].kind) ? f[1].kind[f[2]] : f[1].kind), d = o[n] = Object.assign({ label: n, col: '#46d9ff' }, o[n]);
    if (typeof d.label === 'function') Object.defineProperty(d, 'label', { get: d.label, enumerable: true });
    if (d.step === undefined) d.step = /^int\b/.test(kd) ? 1 : d.log ? 0 : (d.max - d.min) / 100;
    if (!d.text) { const k = (String(d.step).split('.')[1] || '').length; d.text = d.step ? v => (+v).toFixed(k) : v => String(+(+v).toPrecision(3)); }
  }
  return o;
})();
//#part TOGGLE
// (F4) the switches, from XDEF's toggle, by field: its label (words, or { page, xr } where the page's and the headset's
// differ), for the toggle rows (paneRows~2)
const TOGGLE = xCtl('toggle');
//#part sOf
// (F4) a slider's place from its value (o: its NUM): on a straight ruler the value itself (a story with a log ruler,
// log: true in its num, as topo's radius, drops sOf and vOf, -sOf -vOf, and writes its own)
const sOf = (o, v) => v;
//#part vOf
// (F4) a slider's value from its place (sOf's inverse)
const vOf = (o, s) => s;
//#part xSet
// (F4) a field of XDEF set by hand (a slider, a switch, a button of the story's own): through its entry's setter,
// set(...the entry's values, ui) with its other fields as they are (ui true: by hand, so it may sound; a room's value comes
// through xApply without it), or, where the entry has none, put into X
function xSet(n, v, ui = true) {
  const f = xOf(n);
  if (!f) return;
  if (f[1].set) f[1].set(...f[0].split(' ').map(m => (m === n ? v : X[m])), ui); else X[n] = v;
}
//#part setNum
// (F4) a slider moved by hand (paneInput on the page, numRow in the headset; v not rounded): its value on its step's grid
// (from min; a step that is a whole fraction, 0.05, as Math.round(v * 20) / 20; a step of 0, a log ruler's unless it gives
// one, no grid) and within min and max (NUM); where that differs from X, set by hand (xSet), then the readouts and the
// page's other sliders written again in place (syncNums: a whole redraw would cut a drag short). A drag that stays on one
// value of the grid sets nothing
function setNum(k, v, ui = true) {
  const o = NUM[k], s = o.step;
  let x = +v;
  if (s) { const d = (String(s).split('.')[1] || '').length, q = Math.round(1 / s); x = +((Math.abs(q * s - 1) < 1e-9 ? Math.round((x - o.min) * q) / q : Math.round((x - o.min) / s) * s) + o.min).toFixed(d); }
  x = clamp(x, o.min, o.max);
  if (!Number.isFinite(x) || x === X[k]) return;
  xSet(k, x, ui);
  syncNums();
}
//#part syncNums
// (F4) every slider's readout ([data-numv]) and the page's sliders not being dragged (input[data-num]) written again in
// place from X, after a slider moved by hand
function syncNums() {
  for (const k in NUM) {
    document.querySelectorAll(`[data-numv="${k}"]`).forEach(el => { el.textContent = NUM[k].text(numOf(k)); });
    document.querySelectorAll(`input[data-num="${k}"]`).forEach(el => { if (document.activeElement !== el) el.value = sOf(NUM[k], numOf(k)); });
  }
}
//#part xToggle
// (F4) a toggle row pressed: its field turned over by hand (xSet), then every pane drawn again
function xToggle(n) { xSet(n, !X[n], true); renderAll(); }
//#part xParams
// (F4) the fields of XDEF that give param, carried into the sets' params (exploreTargets~2, each frame, before the story's
// exploreMore): '<set>_<param>' the field's value as that param (true and false as 1 and 0, so a switch's param eases as
// any other), a function of the value its { <param>: value, ... }; read once from XDEF as the program starts
const xParams = (() => {
  const P = Object.entries(xCtl('param'));
  return tg => {
    for (const [n, q] of P) { const v = X[n]; if (typeof q === 'string') tg[q] = typeof v === 'boolean' ? +v : v; else if (typeof q === 'function') Object.assign(tg, q(v)); }
  };
})();
//#part xOk~2
// (F4) a value arriving for field n of an XDEF entry e (its i-th), as xOk: its kind, then the values allowed (in) and the
// test (ok(x, n)); and, where the field has a slider (num), within its min and max, so a slider's ends are stated once.
// null, where the kind allows it, needs none of them
const xOk = (e, x, n, i) => {
  const kd = String(Array.isArray(e.kind) ? e.kind[i] : e.kind || ''), base = kd.replace(/\|null$/, ''), o = Array.isArray(e.num) ? e.num[i] : e.num;
  if (x === null) return kd.endsWith('|null');
  if (!(base === 'int' ? Number.isInteger(x) : base === 'num' ? Number.isFinite(x) : base === 'str' ? typeof x === 'string' : base === 'bool' ? typeof x === 'boolean'
    : base === 'int[]' ? Array.isArray(x) && x.every(Number.isInteger) : false)) return false;
  if (o && !(x >= o.min && x <= o.max)) return false;
  return (!e.in || e.in.includes(x)) && (!e.ok || !!e.ok(x, n));
};
//#part ctlRow
// (F4) a row of XDEF's controls as the row the panes draw (paneRows~2): a field row { field: '<name>' } the control XDEF
// gives that field (num: a num row; toggle: a toggle row; neither: left out), a toggle row { toggle: '<name>' } a chips
// row of one button, '<its label>: on' or 'off' (as the headset's own switches read), lit while on, which turns the field
// over by hand (xToggle); the row's other keys (head, when, only, gap, px, h) kept; any other row as it is. A toggle row
// has no drawing of its own: renderPane and drawPane never see one, only the chips row it is made here, so the page writes
// what the chips path writes for the button's id 'toggle:<name>' (data-act="toggle" data-v="<name>", aria-pressed its on)
// and the headset flows it as any chip (its region 'toggle:<name>'); a switch drawn otherwise would need a toggle branch
// in both
function ctlRow(r) {
  if (r.field !== undefined) {
    const o = Object.assign({}, r), n = r.field;
    delete o.field;
    if (NUM[n]) o.num = n; else if (TOGGLE[n] !== undefined) o.toggle = n; else return null;
    return ctlRow(o);
  }
  if (r.toggle === undefined) return r;
  const n = r.toggle, on = !!X[n], w = side => paneWords(TOGGLE[n], side) + (on ? ': on' : ': off');
  return Object.assign({}, r, { chips: [{ id: 'toggle:' + n, label: { page: w('page'), xr: w('xr') }, on, act: () => xToggle(n) }] });
}
//#part paneRows~2
// (F4) a tab's rows now, as paneRows (PANES[tab], a list or a function giving one; none: []), with the rows of XDEF's
// controls, field and toggle rows, made the rows the panes draw (ctlRow); a tab with none is its rows as they are
const paneRows = tab => { const r = PANES[tab], rows = (typeof r === 'function' ? r() : r) || []; return rows.some(x => x.field !== undefined || x.toggle !== undefined) ? rows.map(ctlRow).filter(Boolean) : rows; };
//#part exploreTargets~2
// (F4) what the chosen scene and its controls ask for, as exploreTargets: that set fully in, every other set out, its
// params as its explore(c) gives them; then XDEF's fields that give param (xParams), then the story's own exploreMore(tg, c)
function exploreTargets(now = performance.now()) {
  const k = X.scene, s = GL.sets[k], tg = Object.assign({}, s.params);
  tg[k + '_a'] = 1;
  const c = { t: (now - X.t0) / 1000 };
  const cs = s.controls;
  if (cs) for (let i = 0; i < cs.length; i++) c[cs[i].key] = ctlValue(k, cs[i]);
  if (s.explore) Object.assign(tg, s.explore(c));
  xParams(tg);
  if (typeof exploreMore === 'function') exploreMore(tg, c);
  // (one object kept for the answer, every caller reads it at once; DEF's names from DEFK: no garbage a frame, M5)
  const out = exploreTargets.out || (exploreTargets.out = {});
  if (!DEFK.length) for (const n in DEF) DEFK.push(n);   // (DEF's names: the DEF part)
  for (let i = 0; i < DEFK.length; i++) { const n = DEFK[i]; out[n] = n in tg ? tg[n] : n.endsWith('_a') ? 0 : XS[n]; }
  return out;
}
//#part NETP
// ===================================================== THE NETWORK TAB (V3) ==
// (V3, 9 December 2026; tools/engine/SPEC.md, "Network stories (V3)") a network story's Network tab, the group
// @netview-pane: the viewer's controls as data (NETVS.controls, the studio's list) made the panes' rows, page and headset
// alike, each control a field of XDEF where it is a slider or a switch (NETNUM: the look's steps as sliders, which drive
// the set's params <k>_node ... <k>_names in explore mode), the others chips that set their fields through NETVS.press; the
// network set's selection and the node card's switch kept in XDEF too (a shared room's state: outcomes only), and the
// network picked, pointed at and pressed (the four pick parts in place of @explore-std's stubs). One network a story's tab:
// the first set of SET_ORDER that is a network set (netSet). The story writes its XDEF's fields out (the build reads the
// shared state's shape off the text: no spread), with NETNUM's sliders and netOk's tests, so the group goes before its XDEF;
// it drops @explore-std's STEP and four pick stubs (-STEP -pickWith -pickPos -pickText -choosePick), writing its STEP. The
// fields (each optional: the tab shows a control only where its field is there): netLook (str, in NETVS.LOOKS), netLay
// (int: a layout by number), netLinks (int: -1 the budget's), netSize, netColor, netLabel (str: a column, '' its own),
// netNodeK, netNodeB, netLinkW, netLinkB, netNameK (num: NETNUM's sliders, each driving its param of the set), netSel
// (int[]: the nodes selected), netMarks (bool: the map's own labels, a switch), netCard (bool: the node card, a switch,
// where NET.card asks for the card)
// NETP: the view's fields and the XDEF fields that keep them in explore mode
const NETP = { look: 'netLook', lay: 'netLay', links: 'netLinks', size: 'netSize', color: 'netColor', label: 'netLabel', marks: 'netMarks',
  nodeK: 'netNodeK', nodeB: 'netNodeB', linkW: 'netLinkW', linkB: 'netLinkB', nameK: 'netNameK' };
//#part NETPD
// (V3) this device's switches near the eye (names, sharp pictures): per device, never in the state (NETV's dev)
const NETPD = { pics: true, names: true };
//#part NETNUM
// (V3) the sliders of the Network tab's look, for XDEF's num (netNodeK: { first: 1, kind: 'num', num: NETNUM.nodeK, param:
// '<set>_node' } ...): each along NETVS.LK's range (the studio's steps' ends), the field's param the network set's
// (<set>_node, _bright, _linkw, _links, _names)
const NETNUM = (() => {
  const L = NETVS.LK, x = v => '×' + v, n = (f, label, step, text) => ({ label, min: L[f].lo, max: L[f].hi, step, text });
  return { nodeK: n('nodeK', 'Node size', 0.25, x), nodeB: n('nodeB', 'Node brightness', 0.25, x), linkW: n('linkW', 'Link thickness', 1, v => v + ' px'),
    linkB: n('linkB', 'Link brightness', 0.25, x), nameK: n('nameK', 'Name size', 0.25, x) };
})();
//#part netOk
// (V3) the tests of the Network tab's other fields, for XDEF's ok: a layout by number, the links drawn (-1: the budget's),
// a column's name ('' its own), a selection (at most NETVS.SEL nodes)
const netOk = { lay: i => i >= 0 && i < 32, links: i => i >= -1 && i <= 60000, col: s => s.length <= 64, sel: a => a.length <= NETVS.SEL && a.every(i => i >= 0 && i < 1e7) };
//#part netOf
// (V3) the network set the Network tab drives: the first of SET_ORDER that is a network set -> its netv (netSet), or null
const netOf = () => { for (const k of SET_ORDER) { const s = GL.sets && GL.sets[k]; if (s && s.netv) return s.netv; } return null; };
//#part netViewX
// (V3) explore mode's view from the Network tab's fields (a network set reads it: netSet), one object while they stay the
// same: its look, layout (by name: the first unsaid), links, the columns its sizes, colours and names follow, the map's labels.
// A column's field that is in XDEF decides, '' (its own) too, over the story's NET (F8: with NET.size 'degree' the tab's Its
// own chip set '' and the view kept NET's, so the chip did nothing); a field not in XDEF leaves NET's
const NETVX = { k: [], r: null };
function netViewX() {
  const n = netOf(), v = n && n.v(), P = v && v.P, c = NETVX.k;
  if (NETVX.r && c[0] === P && c[1] === X.netLook && c[2] === X.netLay && c[3] === X.netLinks && c[4] === X.netSize && c[5] === X.netColor && c[6] === X.netLabel && c[7] === X.netMarks) return NETVX.r;
  c[0] = P; c[1] = X.netLook; c[2] = X.netLay; c[3] = X.netLinks; c[4] = X.netSize; c[5] = X.netColor; c[6] = X.netLabel; c[7] = X.netMarks;
  const r = { look: X.netLook || 'discs' };
  if (P && X.netLay > 0 && X.netLay < P.layouts.length) r.lay = P.layouts[X.netLay];
  if (X.netLinks >= 0) r.links = X.netLinks;
  if (typeof X.netSize === 'string') r.size = X.netSize;
  if (typeof X.netColor === 'string') r.color = X.netColor;
  if (typeof X.netLabel === 'string') r.label = X.netLabel;
  if (X.netMarks === false) r.marks = false;
  return (NETVX.r = r);
}
//#part netSelX
// (V3) explore mode's selection: X's (a new list each change, so the viewer compares it by reference)
const netSelX = () => X.netSel;
//#part netSelSetX
// (V3) a node pressed in explore mode (NETV's press: alone, or none when it was alone): X's selection, by hand
function netSelSetX(k, n) { xSet('netSel', n.slice(0, NETVS.SEL), true); renderAll(); }
//#part netCardX
// (V3) the node card in explore mode: the Network tab's switch where the story has one (netCard in XDEF), else on
const netCardX = () => (XDEF.netCard ? !!X.netCard : true);
//#part netPress
// (V3) a chip of the Network tab pressed: this device's switches (names, sharp pictures) turned over here alone, any other
// the view's change NETVS.press gives, each field it names set by hand (xSet: a layout's name as its number, a field that goes
// as its first's kind: the budget's links -1, a column '', a step 1, the map's labels on)
function netPress(o) {
  const n = netOf(), v = n && n.v();
  if (!v || !v.P) return;
  if (o.key === 'pics' || o.key === 'names') { NETPD[o.key] = !NETPD[o.key]; v.dev(o.key, NETPD[o.key]); renderAll(); return; }
  const d = NETVS.press(o.key, o.v, { r: n.N.view(), P: v.P, H: v.H, S: v.show });
  if (!d) return;
  for (const f in d) {
    const x = NETP[f];
    if (!x || !xOf(x)) continue;
    let val = d[f];
    if (f === 'lay') val = val === undefined ? 0 : Math.max(0, v.P.layouts.indexOf(val));
    else if (f === 'links') val = val === undefined ? -1 : val;
    else if (f === 'marks') val = val !== false;
    else if (val === undefined) val = NETVS.LK[f] ? 1 : '';
    xSet(x, val, true);
  }
  if (typeof sfxAct === 'function') sfxAct('step', n.N.key, null);
  renderAll();
}
//#part netRows
// (V3) the Network tab's rows, for PANES: { net: netRows }: NETVS.controls in their order, a slider or a switch where the
// control has its field in XDEF (a field row), a note as words, the others chips (each option, its press netPress, one that
// would change nothing shown off; no Pictures without pictures, no choice of one); the link kinds, hubs and layers left out (a made network has none: V3), and the rows
// the story's NET.rowsOff names (control ids; unsaid: links and label, the links drawn and what the names follow, so that
// the tab fits a headset's panel, 1,200 pixels); then the node selected and the card's switch (netCard: only where the
// story's NET.card asks for the card, which is otherwise never drawn, so the switch would turn nothing)
function netRows() {
  const n = netOf(), v = n && n.v(), off = n && Array.isArray(n.N.rowsOff) ? n.N.rowsOff : ['links', 'label'];
  if (!v || !v.P) return [{ sub: v && v.state === 'failed' ? 'The network could not be made: ' + v.why : 'The network is being made...', px: 24, lh: 34, lines: 2 }];
  const st = n.stats(), out = [];
  for (const ct of NETVS.controls({ r: n.N.view(), P: v.P, H: v.H, S: v.show, kc: v.kc, big: v.big, marks: v.marksN > 0, st, dev: NETPD, balls: v.balls })) {
    if (ct.kind === 'note') { out.push({ sub: ct.text, px: 22, lh: 30, lines: 3, gap: 12 }); continue; }
    const f = NETP[ct.id];
    if (ct.id === 'kinds' || ct.id === 'hubs' || ct.id === 'layers' || off.includes(ct.id)) continue;
    if (f && xOf(f) && (NUM[f] || TOGGLE[f] !== undefined)) { out.push({ field: f }); continue; }
    if (f && !xOf(f)) continue;
    // (no Pictures for a network without them; a choice of one, nothing to choose, left out)
    const os = ct.opts.filter(o => !(ct.id === 'look' && o.v === 'pictures' && !v.P.head.pics));
    if (ct.kind === 'seg' && os.length < 2) continue;
    out.push({ head: ct.text ? `${ct.label}: ${ct.text}` : ct.label, chips: os.map(o => ({ id: 'net:' + o.id, label: o.label, on: !!o.on, col: o.sw, act: o.dis ? null : () => netPress(o) })), px: 22, h: 46, gap: 12 });
  }
  const s = X.netSel || [], i = s.length ? s[s.length - 1] : -1;
  if (i >= 0 && i < v.P.n) out.push({ sub: `Selected: ${v.name(i)}, ${n.N.deg ? n.N.deg[i] : 0} links${s.length > 1 ? ` (and ${s.length - 1} more)` : ''}.`, px: 22, lh: 30, lines: 2, gap: 12 });
  if (XDEF.netCard && n.N.card) out.push({ field: 'netCard' });
  return out;
}
//#part netSig
// (V3) what the headset's panel signature adds for the Network tab (sigMainXS: const sigMainXS = () => netSig();): the
// network's loading state, how its nodes are drawn and this device's switches (X's fields are sigMainX's already); one
// array, filled each time (sigMainX copies it out at once)
const NETSIG = ['', '', 0, 0];
const netSig = () => {
  const n = netOf(), v = n && n.v(), a = NETSIG;
  a[0] = v ? v.state : ''; a[1] = v && v.net ? v.net.mode() : ''; a[2] = NETPD.pics ? 1 : 0; a[3] = NETPD.names ? 1 : 0;
  return a;
};
//#part pickWith~2
// (V3) what a ray (a THREE.Raycaster in world coordinates) points at in the network on show: its node, or its card's words
// (NETV's hit: { net, h }), or null; the node pointed at is the viewer's hover (its mark)
function pickWith(rc) {
  const n = netOf();
  if (!n || APP.mode !== 'explore' || X.scene !== n.N.key) { if (n) n.hover(-1); return null; }
  const h = n.hit(rc);
  n.hover(h && h.part === 'node' ? h.i : -1);
  return h ? { net: n.N.key, h } : null;
}
//#part pickPos~2
// (V3) where a pick is, in its set's own frame (the headset's ray and tip)
const _npV = new THREE.Vector3();
function pickPos(p) { if (!p || !p.net) return null; _npV.copy(p.h.point); GL.sets[p.net].group.updateWorldMatrix(true, false); GL.sets[p.net].group.worldToLocal(_npV); return [_npV.x, _npV.y, _npV.z]; }
//#part pickText~2
// (V3) a pick's tip: a node's name, its links and its first values; a card's part
const pickText = p => {
  if (!p || !p.net) return ['', ''];
  const n = GL.sets[p.net].netv, v = n.v(), h = p.h;
  if (h.part !== 'node') return [h.part === 'link' ? 'Its link' : h.part === 'close' ? 'Close the card' : 'The node card', ''];
  const d = n.N.deg ? n.N.deg[h.i] : 0;
  return [v.name(h.i), [`${d} link${d === 1 ? '' : 's'}`].concat(v.values(h.i).map(([a, b]) => `${a} ${b}`)).join(' · ')];
};
//#part choosePick~2
// (V3) a pick clicked or pressed: NETV's press (a node selects it alone, or none when it was alone; the card's cross clears,
// its link opens)
function choosePick(p) { if (p && p.net) GL.sets[p.net].netv.press(p.h); }
//#part cellOk
// ======================================================== THE CELL TAB (S1) ==
// (S1, 9 December 2026; tools/engine/SPEC.md, "The cell (S1)") a cell story's Cell tab, the group @cell-pane: one place
// shown alone (chips: All and each place that holds a protein), the story's own switches as field rows (the skins, a move),
// the protein selected and how to select one, and the proteins picked, pointed at and pressed (four pick parts in place of
// @explore-std's stubs, which the story drops: -STEP -pickWith -pickPos -pickText -choosePick, writing its STEP). Its fields,
// each optional (the tab shows a control only where its field is in XDEF): cellIso (str: a place's key, '' all; param v =>
// ({ <set>_iso: CELLK.ix(v) })), cellSel (int: a protein's number, -1 none; param '<set>_sel'), cellShell (bool, a switch;
// param '<set>_shell') and cellMove (bool, a switch; param '<set>_move'), all outcomes, so a shared room sees one view and
// one selection. One cell a story's tab: the first set of SET_ORDER that is a cell set (cellSet). The rows' words are the
// engine's, in English (as the Network tab's)
// cellOk: the tests of the Cell tab's fields, for XDEF's ok: a place's key ('' none), a protein's number (-1 none)
const cellOk = { place: s => s === '' || CELLK.ix(s) >= 0, prot: i => i >= -1 && i < 65536 };
//#part cellOf
// (S1) the cell set the Cell tab drives: the first of SET_ORDER that is a cell set -> its cellv (cellSet), or null
const cellOf = () => { for (const k of SET_ORDER) { const s = GL.sets && GL.sets[k]; if (s && s.cellv) return s.cellv; } return null; };
//#part cellPress
// (S1) a place's chip pressed: that place shown alone, or all again when it was ('' for All), set by hand
function cellPress(q) {
  const c = cellOf();
  xSet('cellIso', X.cellIso === q ? '' : q, true);
  if (c && typeof sfxAct === 'function') sfxAct('step', c.key, null);
  renderAll();
}
//#part cellRows
// (S1) the Cell tab's rows, for PANES: { parts: cellRows } (or () => [...cellRows(), ...rows of the story's own]): the places as
// chips where XDEF has cellIso (All, then each place that holds a protein, in its colour), the switches cellShell and
// cellMove as field rows where XDEF has them, then the protein selected (its name and what it does; then its places in this
// map, a place a move of it ends in said apart) or how to select one
function cellRows() {
  const c = cellOf();
  if (!c) return [{ sub: 'The cell is being made...', px: 24, lh: 34, lines: 2 }];
  const out = [];
  if (xOf('cellIso')) out.push({ head: 'Show one place', chips: [{ id: 'cell:all', label: 'All', on: !X.cellIso, act: () => cellPress('') }]
    .concat(c.used.map(q => ({ id: 'cell:' + q, label: CELLK.PLACES[CELLK.ix(q)][2], on: X.cellIso === q, col: CELLK.hex(q), act: () => cellPress(q) }))), px: 22, h: 46, gap: 12 });
  for (const f of ['cellShell', 'cellMove']) if (xOf(f) && TOGGLE[f] !== undefined) out.push({ field: f });
  const i = xOf('cellSel') ? X.cellSel : -1, p = i >= 0 ? c.P[i] : null;
  if (!p) { out.push({ sub: xOf('cellSel') ? 'Point at a protein for its name; press it to select it.' : 'Point at a protein for its name.', px: 22, lh: 30, lines: 2, gap: 12 }); return out; }
  // (its name and what it does, cut at three lines on the headset's panel; its places on a row of their own, never cut: a
  // place a move of it ends in said apart, since its balls there show only once the move has brought them)
  const nm = q => CELLK.PLACES[CELLK.ix(q)][1].toLowerCase(), to = (c.M || []).filter(m => m.prot === i).map(m => m.to);
  const here = p.at.map(a => a.place).filter(q => !to.includes(q)), there = p.at.map(a => a.place).filter(q => to.includes(q));
  out.push({ sub: `Selected: ${p.sym}, ${p.name}: ${p.what}`, px: 22, lh: 30, lines: 3, gap: 4 });
  out.push({ sub: `In this map: ${here.map(nm).join(', ')}.` + (there.length ? ` Once it has moved: ${there.map(nm).join(', ')}.` : ''), px: 22, lh: 30, lines: 2, gap: 12 });
  return out;
}
//#part pickWith~3
// (S1) what a ray (a THREE.Raycaster in world coordinates) points at in the cell on show in explore mode: a protein's ball
// (BALLD's pick: { cell, i, p }), or null. The ray's distance stays out: the headset's tip keys on the pick's JSON, and a
// distance that shakes with the hand would redraw and upload the tip's canvas every 100 ms while one ball is pointed at
function pickWith(rc) {
  const c = cellOf();
  if (!c || APP.mode !== 'explore' || X.scene !== c.key) return null;
  const h = c.hit(rc);
  return h ? { cell: c.key, i: h.i, p: h.p } : null;
}
//#part pickPos~3
// (S1) where a pick is, in its set's own frame (the headset's ray and tip): its ball's middle
function pickPos(p) { return p && p.cell ? GL.sets[p.cell].cellv.pos(p.i) : null; }
//#part pickText~3
// (S1) a pick's tip: the protein's symbol, then its name, what it does and its places
const pickText = p => {
  if (!p || !p.cell) return ['', ''];
  const q = GL.sets[p.cell].cellv.P[p.p];
  return q ? [q.sym, `${q.name}: ${q.what} · ${q.at.map(a => CELLK.PLACES[CELLK.ix(a.place)][2]).join(', ')}`] : ['', ''];
};
//#part choosePick~3
// (S1) a pick clicked or pressed: its protein selected (cellSel, by hand), or none when it was
function choosePick(p) {
  if (!p || !p.cell || !xOf('cellSel')) return;
  xSet('cellSel', X.cellSel === p.p ? -1 : p.p, true);
  if (typeof sfxAct === 'function') sfxAct('pick', p.cell, null);
  renderAll();
}
//#part protOk
// ===================================================== THE PROTEIN TAB (S2) ==
// (S2, 9 December 2026; tools/engine/SPEC.md, "Proteins (S2)") a protein story's Protein tab, the group @prot-pane: one
// protein lit (chips: All and each of the story's proteins, in its colour), the story's switches and sliders as field rows
// (one protein alone, its distance), the molecule selected and how to select one, and the molecules picked, pointed at and
// pressed (four pick parts in place of @explore-std's stubs, which the story drops: -STEP -pickWith -pickPos -pickText
// -choosePick, writing its STEP). Its fields, each optional (the tab shows a control only where its field is in XDEF):
// protKind (str: a protein's key, '' none; param v => protKindP('<set>', v): <set>_kind and <set>_hero), protSel (int: a
// molecule of the crowd, -1 none; param '<set>_sel'), protOne (bool, a switch: one protein alone, the crowd hidden; param v
// => ({ <set>_one: v ? 1 : 0, <set>_open: v ? 0 : 1 })) and protLook (num, a slider: the protein's distance, 0 far to 2 near;
// param '<set>_look'), all outcomes, so a shared room sees one view and one selection. One protein set a story's tab: the
// first set of SET_ORDER that is one (protSet). The rows' words are the engine's, in English (as the Cell tab's)
// protOk: the tests of the Protein tab's fields, for XDEF's ok: a protein's key ('' none: its form, since the set that knows
// the keys is made after the state's first test), a molecule's number (-1 none)
const protOk = { kind: s => s === '' || /^[a-z][a-z0-9_-]{0,31}$/.test(s), mol: i => i >= -1 && i < 1048576 };
//#part protOf
// (S2) the protein set the Protein tab drives: the first of SET_ORDER that is a protein set -> its protv (protSet), or null
const protOf = () => { for (const k of SET_ORDER) { const s = GL.sets && GL.sets[k]; if (s && s.protv) return s.protv; } return null; };
//#part protKindP
// (S2) the params of protKind's value v (a protein's key, '' none) for the set named k: that protein lit in the crowd
// (<k>_kind, its number, -1 none) and shown alone (<k>_hero, the first protein for none)
const protKindP = (k, v) => { const p = protOf(), i = p && v ? p.P.findIndex(q => q.key === v) : -1; return { [k + '_kind']: i, [k + '_hero']: Math.max(0, i) }; };
//#part protPress
// (S2) a protein's chip pressed: that protein lit (and shown alone, with protOne), or all again when it was ('' for All),
// set by hand
function protPress(q) {
  const v = protOf();
  xSet('protKind', X.protKind === q ? '' : q, true);
  if (v && typeof sfxAct === 'function') sfxAct('step', v.key, null);
  renderAll();
}
//#part protRows
// (S2) the Protein tab's rows, for PANES: { protein: protRows } (or () => [...protRows(), ...rows of the story's own]): the
// proteins as chips where XDEF has protKind (All, then each in its colour), the fields protOne and protLook as field rows
// where XDEF has them, then the protein shown alone (its name, what it does, its residues and chains, its credit) or the
// molecule selected (its protein's name and what it does, its credit), else how to select one
function protRows() {
  const v = protOf();
  if (!v) return [{ sub: 'The proteins are being made...', px: 24, lh: 34, lines: 2 }];
  const out = [], one = xOf('protOne') && X.protOne;
  if (xOf('protKind')) out.push({ head: one ? 'Show one protein' : 'Light one protein', chips: [{ id: 'prot:all', label: 'All', on: !X.protKind, act: () => protPress('') }]
    .concat(v.P.map((p, i) => ({ id: 'prot:' + p.key, label: p.name, on: X.protKind === p.key, col: v.hex(i), act: () => protPress(p.key) }))), px: 22, h: 46, gap: 12 });
  for (const f of ['protOne', 'protLook']) if (xOf(f) && (NUM[f] || TOGGLE[f] !== undefined)) out.push({ field: f });
  const say = (head, i) => {
    const p = v.P[i], q = v.info(i);
    out.push({ sub: `${head}: ${p.name} - ${p.what}`, px: 22, lh: 30, lines: 3, gap: 4 });
    // (its longest side: a structure's size is in its own axes, not sorted)
    out.push({ sub: (q ? `${q.residues.toLocaleString('en-GB')} residues, ${q.chains.length} chain${q.chains.length > 1 ? 's' : ''}, about ${Math.round(Math.max(...q.size) / 10)} nm across. ` : '') + `${p.credit}.`, px: 22, lh: 30, lines: 2, gap: 12 });
  };
  if (one) { const i = Math.max(0, v.P.findIndex(p => p.key === X.protKind)); if (v.P[i]) say('Alone', i); return out; }
  const m = xOf('protSel') ? X.protSel : -1;
  if (m >= 0 && m < v.n) say('Selected', v.kind[m]);
  else out.push({ sub: xOf('protSel') ? 'Point at a molecule for its name; press it to select it.' : 'Point at a molecule for its name.', px: 22, lh: 30, lines: 2, gap: 12 });
  return out;
}
//#part protSig
// (S2) the story's pickSig (pickMemo, e5_xr.js): what a pick reads beyond the ray and the sets' matrices (the scene on show,
// the protein set's own frames: the hero alone or the crowd, their sizes and turn), so a still ray over a still crowd is not
// tested again each frame; no protein set yet: test the ray. A story with a pickSig of its own drops it (-protSig) and
// calls protOf().sig(out) in its own
function pickSig(out) { const v = protOf(); if (!v) return false; out.push(X.scene); v.sig(out); }
//#part pickWith~4
// (S2) what a ray (a THREE.Raycaster in world coordinates) points at among the proteins on show in explore mode: a molecule
// of the crowd, or the protein shown alone ({ prot, m (-1 the one alone), k (its protein) }), or null; no ray distance (the
// headset's tip keys on the pick's JSON: S1's reason)
function pickWith(rc) {
  const v = protOf();
  if (!v || APP.mode !== 'explore' || X.scene !== v.key) return null;
  const h = v.hit(rc);
  return h ? { prot: v.key, m: h.m, k: h.k } : null;
}
//#part pickPos~4
// (S2) where a pick is, in its set's own frame (the headset's ray and tip): its molecule's middle, or the protein alone's
function pickPos(p) { return p && p.prot ? GL.sets[p.prot].protv.pos(p.m) : null; }
//#part pickText~4
// (S2) a pick's tip: the protein's name, then what it does and its credit
const pickText = p => {
  if (!p || !p.prot) return ['', ''];
  const q = GL.sets[p.prot].protv.P[p.k];
  return q ? [q.name, `${q.what} · ${q.credit}`] : ['', ''];
};
//#part choosePick~4
// (S2) a pick clicked or pressed: its molecule selected (protSel, by hand), or none when it was; the protein alone is not
// selected (its chips choose it)
function choosePick(p) {
  if (!p || !p.prot || p.m < 0 || !xOf('protSel')) return;
  xSet('protSel', X.protSel === p.m ? -1 : p.m, true);
  if (typeof sfxAct === 'function') sfxAct('pick', p.prot, null);
  renderAll();
}
//#part bodyOk
// ======================================================== THE BODY TAB (S3) ==
// (S3, 9 December 2026; tools/engine/SPEC.md, "The body (S3)") a body story's Body tab, the group @body-pane: one body
// system shown alone (chips: All and each system the story's organs belong to, in its colour), the story's switches as field
// rows (the scan, an organ brought out), the organ selected and how to select one, and the organs picked, pointed at and
// pressed (four pick parts in place of @explore-std's stubs, which the story drops: -STEP -pickWith -pickPos -pickText
// -choosePick, writing its STEP). Its fields, each optional (the tab shows a control only where its field is in XDEF):
// bodySys (str: a system's key, '' none; param v => ({ <set>_sys: BODYK.sysIx(v) })), bodySel (int: an organ, its number in
// the story's list, -1 none; param '<set>_sel'), bodyScan (bool, a switch: the scan shown; param '<set>_scan') and bodyFocus
// (bool, a switch: the selected organ brought out; param '<set>_focus'), all outcomes, so a shared room sees one view and one
// selection. One body set a story's tab: the first set of SET_ORDER that is one (bodySet). The rows' words are the engine's,
// in English (as the Cell and Protein tabs'), the systems' names BODYK's
// bodyOk: the tests of the Body tab's fields, for XDEF's ok: a system's key ('' none), an organ's number (-1 none). They
// cannot know the story's list (XDEF is read before the set is made): a system none of its organs belongs to, or a number
// past its last organ, passes here and counts as none in the set and in bodyRows; a story's own ok may narrow them (ok: v =>
// bodyOk.organ(v) && v < YOURKEY_DATA.facts.organs)
const bodyOk = { sys: s => s === '' || BODYK.sysIx(s) >= 0, organ: i => i >= -1 && i < 256 };
//#part bodyOf
// (S3) the body set the Body tab drives: the first of SET_ORDER that is a body set -> its bodyv (bodySet), or null
const bodyOf = () => { for (const k of SET_ORDER) { const s = GL.sets && GL.sets[k]; if (s && s.bodyv) return s.bodyv; } return null; };
//#part bodyPress
// (S3) a system's chip pressed: that system shown alone, or all again when it was ('' for All), set by hand
function bodyPress(q) {
  const v = bodyOf();
  xSet('bodySys', X.bodySys === q ? '' : q, true);
  if (v && typeof sfxAct === 'function') sfxAct('step', v.key, null);
  renderAll();
}
//#part bodyRows
// (S3) the Body tab's rows, for PANES: { organs: bodyRows } (or () => [...bodyRows(), ...rows of the story's own]): the
// systems as chips where XDEF has bodySys (All, then each the story's organs belong to, in its colour), the fields bodyScan
// and bodyFocus as field rows where XDEF has them, then the organ selected (its name and what it does, its system, a pair
// said), else how to select one. Read as the set reads them: a system none of the story's organs belongs to is none (All
// lit), an organ's number outside the list none
function bodyRows() {
  const v = bodyOf();
  if (!v) return [{ sub: 'The body is being made...', px: 24, lh: 34, lines: 2 }];
  const out = [], sys = v.systems(), on = sys.some(s => s.key === X.bodySys) ? X.bodySys : '';
  if (xOf('bodySys')) out.push({ head: 'Show one system', chips: [{ id: 'body:all', label: 'All', on: !on, act: () => bodyPress('') }]
    .concat(sys.map(s => ({ id: 'body:' + s.key, label: s.name, on: on === s.key, col: s.hex, act: () => bodyPress(s.key) }))), px: 22, h: 46, gap: 12 });
  for (const f of ['bodyScan', 'bodyFocus']) if (xOf(f) && TOGGLE[f] !== undefined) out.push({ field: f });
  const i = xOf('bodySel') ? X.bodySel : -1, o = i >= 0 && i < v.n ? v.L[i] : null;
  if (o) {
    out.push({ sub: `Selected: ${o.name} - ${o.what}`, px: 22, lh: 30, lines: 3, gap: 4 });
    out.push({ sub: `${v.sysName(i)}${o.pair ? '. Two of them, left and right' : ''}.`, px: 22, lh: 30, lines: 1, gap: 12 });
  } else out.push({ sub: xOf('bodySel') ? 'Point at an organ for its name; press it to select it.' : 'Point at an organ for its name.', px: 22, lh: 30, lines: 2, gap: 12 });
  return out;
}
//#part bodySig
// (S3) the story's pickSig (pickMemo, e5_xr.js): what a pick reads beyond the ray and the sets' matrices (the scene on show,
// the body set's own: the organs shown, the system, the selected organ and how far it is brought out), so a still ray over a
// still body is not tested again each frame; no body set yet: test the ray. A story with a pickSig of its own drops it
// (-bodySig) and calls bodyOf().sig(out) in its own
function pickSig(out) { const v = bodyOf(); if (!v) return false; out.push(X.scene); v.sig(out); }
//#part pickWith~5
// (S3) what a ray (a THREE.Raycaster in world coordinates) points at among the organs on show in explore mode ({ body, i (an
// organ, its number in the story's list), c (its copy: 1 a pair's second) }), or null; no ray distance (the headset's tip
// keys on the pick's JSON: S1's reason)
function pickWith(rc) {
  const v = bodyOf();
  if (!v || APP.mode !== 'explore' || X.scene !== v.key) return null;
  const h = v.hit(rc);
  return h ? { body: v.key, i: h.i, c: h.c } : null;
}
//#part pickPos~5
// (S3) where a pick is, in its set's own frame (the headset's ray and tip): its organ's middle (its first copy's)
function pickPos(p) { return p && p.body ? GL.sets[p.body].bodyv.pos(p.i) : null; }
//#part pickText~5
// (S3) a pick's tip: the organ's name, then what it does and its system
const pickText = p => {
  if (!p || !p.body) return ['', ''];
  const v = GL.sets[p.body].bodyv, o = v.L[p.i];
  return o ? [o.name, `${o.what} · ${v.sysName(p.i)}`] : ['', ''];
};
//#part choosePick~5
// (S3) a pick clicked or pressed: its organ selected (bodySel, by hand), or none when it was
function choosePick(p) {
  if (!p || !p.body || !xOf('bodySel')) return;
  xSet('bodySel', X.bodySel === p.i ? -1 : p.i, true);
  if (typeof sfxAct === 'function') sfxAct('pick', p.body, null);
  renderAll();
}
//#part zoomOk
// ======================================================== THE ZOOM TAB (S4) ==
// (S4, 9 December 2026; tools/engine/SPEC.md, "The zoom across scales (S4)") a zoom story's Zoom tab, the group @zoom-pane:
// the levels as chips (each takes the view there, gliding at a scale's pace), the view's size as a slider (its words the
// scale bar's, km to nm), what is across the view now, the thing selected on the level on show and how to select one, and
// the things picked, pointed at and pressed on the largest level on show (four pick parts in place of @explore-std's stubs,
// which the story drops: -STEP -pickWith -pickPos -pickText -choosePick, writing its STEP). Its fields, each optional (the
// tab shows a control only where its field is in XDEF): zoomZ (num: the view's size, log10 of metres; param '<set>_z') and
// zoomSel (int[]: [level, thing], [-1, -1] none; param zoomSelP: the level's own selection param, <level>_sel, the others'
// -1), outcomes both, so a shared room sees one view and one selection. One zoom set a story's tab: the first of SET_ORDER
// that is one (zoomSet). The rows' words are the engine's, in English (as the Cell, Protein and Body tabs'), the levels'
// names their data's
// zoomOk: the tests of the Zoom tab's fields, for XDEF's ok: a view's size within any zoom's (1e-12 m to 1e9 m), a
// selection [level, thing] of whole numbers (-1 none). They cannot know the story's levels (XDEF is read before the set is
// made): a level past the last, or a thing past its level's, counts as none in the set and in zoomRows
const zoomOk = {
  z: v => typeof v === 'number' && isFinite(v) && v >= -12 && v <= 9,
  sel: v => Array.isArray(v) && v.length === 2 && v.every(x => Number.isInteger(x)) && v[0] >= -1 && v[0] < 32 && v[1] >= -1 && v[1] < 1e6,
};
//#part zoomOf
// (S4) the zoom set the Zoom tab drives: the first of SET_ORDER that is a zoom set -> its zoomv (zoomSet), or null (an
// indexed loop: asked each frame of explore mode, zoomSelP and zoomTick)
const zoomOf = () => { for (let i = 0; i < SET_ORDER.length; i++) { const s = GL.sets && GL.sets[SET_ORDER[i]]; if (s && s.zoomv) return s.zoomv; } return null; };
//#part zoomSelP
// (S4) zoomSel's param (XDEF's param: v => zoomSelP(v)): the level's own selection param set to the thing, every other
// level's to -1 (one object kept: no object a frame)
const zoomSelP = v => {
  const z = zoomOf(), o = zoomSelP.o || (zoomSelP.o = {});
  if (!z) return o;
  for (let i = 0; i < z.n; i++) { const q = z.sel(i); if (q) o[q] = v && v[0] === i ? v[1] : -1; }
  return o;
};
//#part zoomPress
// (S4) a level's chip pressed: the view taken there (its home, gliding at a scale's pace), set by hand
function zoomPress(i) {
  const v = zoomOf();
  if (!v || !xOf('zoomZ')) return;
  xSet('zoomZ', +v.home(i).toFixed(2), true);
  if (typeof sfxAct === 'function') sfxAct('step', v.key, null);
  renderAll();
}
//#part zoomRows
// (S4) the Zoom tab's rows, for PANES: { zoom: zoomRows } (or () => [...zoomRows(), ...rows of the story's own]): the levels
// as chips where XDEF has zoomZ (the largest on show lit), the slider zoomZ as a field row, what is across the view now,
// then the thing selected (its name and words) where XDEF has zoomSel, else how to select one
function zoomRows() {
  const v = zoomOf();
  if (!v) return [{ sub: 'The zoom is being made...', px: 24, lh: 34, lines: 2 }];
  const out = [], top = v.top();
  if (xOf('zoomZ')) {
    out.push({ head: 'Go to', chips: v.levels.map((o, i) => ({ id: 'zoom:' + o.key, label: o.name, on: i === top, act: () => zoomPress(i) })), px: 22, h: 46, gap: 12 });
    if (NUM.zoomZ) out.push({ field: 'zoomZ' });
  }
  out.push({ sub: `Across the view: ${v.words()}`, px: 22, lh: 30, lines: 1, gap: 4 });
  const s = xOf('zoomSel') ? X.zoomSel : null, ok = s && s[0] >= 0 && s[0] < v.n && v.canSel(s[0], s[1]);
  const w = ok ? v.text(s[0], s[1], -1) : null;
  if (w && w[0]) out.push({ sub: `Selected: ${w[0]} - ${w[1]}`, px: 22, lh: 30, lines: 3, gap: 12 });
  else out.push({ sub: xOf('zoomSel') ? 'Point at something for its name; press it to select it.' : 'Point at something for its name.', px: 22, lh: 30, lines: 2, gap: 12 });
  return out;
}
//#part zoomTick
// (S4) the Zoom tab kept up to date while the view moves by itself (explore mode's glide after a chip or the slider, or a
// shared room's view arriving: the words across the view and the chip lit change, the tab's fields do not), from the
// story's exploreMore (function exploreMore() { zoomTick(); }, or a line in its own), each frame of explore mode. What the
// tab shows of the view is kept (ZOOMW: the view to a two-hundredth of a decade, the level on show, when it was taken),
// taken again at once when the level on show changes or the glide has come to rest, else at most four times a second;
// each time it changes the page's panes are written again (renderAll; not in a headset) and the headset's panel signature
// changes (zoomPanelSig, the story's sigMainXS), so its panel is drawn again at most as often, never a frame. Numbers
// only: no string or object a frame
const ZOOMW = [NaN, -2, 0];
function zoomTick() {
  const v = zoomOf();
  if (!v) return;
  const q = Math.round(v.now() * 200), top = v.top(), t = performance.now();
  if (q === ZOOMW[0] && top === ZOOMW[1]) return;
  if (top === ZOOMW[1] && v.moving() && t - ZOOMW[2] < 250) return;
  ZOOMW[0] = q; ZOOMW[1] = top; ZOOMW[2] = t;
  if (!(typeof XR !== 'undefined' && XR.on)) renderAll();
}
//#part zoomPanelSig
// (S4) the headset's panel signature's part for the Zoom tab (sigMainXS: const sigMainXS = () => zoomPanelSig();): what
// zoomTick keeps of the view, one array (sigMainX copies it out at once)
const zoomPanelSig = () => ZOOMW;
//#part zoomSig
// (S4) the story's pickSig (pickMemo, e5_xr.js): what a pick reads beyond the ray and the sets' matrices (the scene on show,
// the view's size, the largest level on show and that level's own), so a still ray over a still zoom is not tested again
// each frame; no zoom set yet, or a level with no memo key of its own (a cell): test the ray. A story with a pickSig of its
// own drops it (-zoomSig) and calls zoomOf().sig(out) in its own
function pickSig(out) { const v = zoomOf(); if (!v) return false; out.push(X.scene); return v.sig(out); }
//#part pickWith~6
// (S4) what a ray (a THREE.Raycaster in world coordinates) points at on the largest level on show in explore mode ({ zoom,
// lv (the level), it (the thing: an organ, a protein, a molecule; -1 a protein shown alone), c (its copy, ball or kind) }),
// or null; no ray distance (the headset's tip keys on the pick's JSON: S1's reason)
function pickWith(rc) {
  const v = zoomOf();
  if (!v || APP.mode !== 'explore' || X.scene !== v.key) return null;
  const h = v.hit(rc);
  return h ? { zoom: v.key, lv: h.lv, it: h.it, c: h.c } : null;
}
//#part pickPos~6
// (S4) where a pick is, in the zoom set's frame (the headset's ray and tip): its thing's middle, where its level stands now
function pickPos(p) { return p && p.zoom ? GL.sets[p.zoom].zoomv.pos(p.lv, p.it, p.c) : null; }
//#part pickText~6
// (S4) a pick's tip: the thing's name, then its words (its level's set says them)
const pickText = p => (p && p.zoom ? GL.sets[p.zoom].zoomv.text(p.lv, p.it, p.c) : ['', '']);
//#part choosePick~6
// (S4) a pick clicked or pressed: its thing selected (zoomSel, by hand), or none when it was; a thing its level does not
// select (a protein shown alone) is not
function choosePick(p) {
  const v = p && p.zoom ? GL.sets[p.zoom].zoomv : null;
  if (!v || !xOf('zoomSel') || !v.canSel(p.lv, p.it)) return;
  const s = X.zoomSel, same = s && s[0] === p.lv && s[1] === p.it;
  xSet('zoomSel', same ? [-1, -1] : [p.lv, p.it], true);
  if (typeof sfxAct === 'function') sfxAct('pick', p.zoom, null);
  renderAll();
}
//#part dataLook
// ===================================================== THE SOURCES TAB (S5) ==
// (S5, 9 December 2026; tools/engine/SPEC.md, "Data and sources (S5)") a data story's Sources tab, the group @data-pane:
// the number picked (its value with its unit, what it is, its source and how that number was got), or the field picked
// (how many numbers, from which sources), the fields as chips, the sources as a list (each its label, who, how its numbers
// were got in a word and a colour), the source picked (what, where, how, what it is shown under, its note), and the pack's
// about line; the numbers picked, pointed at and pressed in the scene (four pick parts in place of @explore-std's stubs,
// which the story drops: -STEP -pickWith -pickPos -pickText -choosePick, writing its STEP). Its fields, each optional (the
// tab shows a control only where its field is in XDEF): dataField (str: a field's key, '' none), dataIx (int: an item,
// -1 none; its param the set's selection, '<set>_sel'), dataCol (int: a column, -1 none) and dataSrc (str: a source's id,
// '' none), all outcomes, so a shared room sees one number and one source. The lookup is the story's LOOK (DATAK.open of
// its data, in engine/e3_story.js); the numbers a set shows are its datav (dataSpots). The rows' words are the engine's,
// in English (as the Cell and Body tabs'), the sources' and the fields' the data's.
// dataLook: the story's lookup, LOOK, or null (a story without one)
const dataLook = () => (typeof LOOK !== 'undefined' && LOOK ? LOOK : null);
//#part dataOk
// (S5) the tests of the Sources tab's fields, for XDEF's ok: a field the lookup has ('' none), an item and a column (-1
// none: one past the field's last counts as none in the rows), a source it lists ('' none)
const dataOk = {
  field: v => v === '' || (!!dataLook() && dataLook().has(v)), item: i => i >= -1 && i < 1048576, col: j => j >= -1 && j < 4096,
  source: v => v === '' || (!!dataLook() && !!dataLook().source(v)),
};
//#part dataOf
// (S5) the set whose numbers a pick reads: the scene on show's datav (dataSpots), else the first of SET_ORDER's that has
// one, or null
const dataOf = () => {
  const s = GL.sets && GL.sets[X.scene];
  if (s && s.datav) return s.datav;
  for (const k of SET_ORDER) { const t = GL.sets && GL.sets[k]; if (t && t.datav) return t.datav; }
  return null;
};
//#part dataPress
// (S5) a field's chip pressed: that field picked (no number in it), or none when it was; a source's row pressed: that
// source picked, or none when it was; each by hand
function dataPress(k) {
  const was = X.dataField === k && !(xOf('dataIx') && X.dataIx >= 0);
  xSet('dataField', was ? '' : k, true);
  if (xOf('dataIx')) xSet('dataIx', -1, true);
  if (xOf('dataCol')) xSet('dataCol', -1, true);
  if (typeof sfxAct === 'function') sfxAct('step', X.scene, null);
  renderAll();
}
function dataSrcPress(id) {
  xSet('dataSrc', X.dataSrc === id ? '' : id, true);
  if (typeof sfxAct === 'function') sfxAct('step', X.scene, null);
  renderAll();
}
//#part dataRows
// (S5) the Sources tab's rows, for PANES: { sources: dataRows } (or () => [...dataRows(), ...rows of the story's own]): the
// number picked (big, in the shell's colour of how it was got, on the page and in the headset alike) and what it is and
// where it comes from, else the field picked, else how to pick one; the fields with a name as chips (where XDEF has
// dataField); the sources as a list, every one on the page, four in the headset (the source picked and the picked
// number's lifted to the top there when they would be past the fourth); the source picked; the pack's about line. Read as
// the lookup reads them: a field it lacks, an item or a column past its last, a source it does not list, are none. While a
// deflated field is read it says so and draws again once it is (not for a story that has gone); a field that could not be
// read is said above the rest
function dataRows() {
  const L = dataLook();
  if (!L || !L.D) return [{ sub: 'This story has no sources to show.', px: 22, lh: 30, lines: 1 }];
  if (!L.done) {
    if (!L.repaint) L.repaint = L.ready.then(() => { if (typeof LOAD === 'undefined' || !LOAD.gone) renderAll(); });
    return [{ sub: 'The data is being read...', px: 24, lh: 34, lines: 2 }];
  }
  const out = [], f = xOf('dataField') && L.has(X.dataField) ? X.dataField : '', i = f && xOf('dataIx') ? X.dataIx : -1, j = f && xOf('dataCol') ? X.dataCol : -1;
  if (L.failed) out.push({ sub: 'Some of the data could not be read here, so some numbers are missing.', px: 22, lh: 30, lines: 2, gap: 12 });
  // (no column picked in a field of several: its first, named as such in the number, its words and its source alike)
  const jj = j >= 0 ? j : 0, v = f && i >= 0 ? L.get(f, i, jj) : null;
  if (v !== null) {
    const s = L.sourceOf(f, i, jj), d = L.field(f).d, c = DATAK.key(s);
    out.push(Object.assign({ big: L.text(f, i, jj), px: 46, h: 58, gap: 4 }, c ? { col: c } : {}));
    out.push({ sub: `${L.label(f, i, d > 1 ? jj : j)}. ${s ? `From ${s.label}: ${DATAK.howWords(s)}.` : 'No source given.'}`, px: 22, lh: 30, lines: 3, gap: 14 });
  } else if (f) {
    const m = L.field(f), ss = L.sourcesOf(f);
    out.push({ title: m.name || f, px: 26, gap: 4 });
    out.push({ sub: `${DATAK.fmt(m.n * m.d)} number${m.n * m.d === 1 ? '' : 's'}${m.unit ? ' in ' + m.unit : ''}, from ${ss.map(s => s.label).join(' and ') || 'no source given'}.`, px: 22, lh: 30, lines: 2, gap: 14 });
  } else out.push({ sub: dataOf() ? 'Point at a number for its value; press it for where it comes from.' : 'Pick a set of numbers to see where they come from.', px: 22, lh: 30, lines: 2, gap: 14 });
  if (xOf('dataField') && L.shown().length) out.push({ head: 'Numbers', chips: L.shown().map(k => ({ id: 'dfield:' + k, label: L.field(k).name, on: k === f, act: () => dataPress(k) })), px: 22, h: 46, gap: 12 });
  const S = L.sources(), on = xOf('dataSrc') ? X.dataSrc : '', ps = v !== null ? L.sourceOf(f, i, jj) : null, XRN = 4;
  // (in the headset only four: the source picked and the picked number's go first when they would be past the fourth)
  const lift = side => { if (side !== 'xr') return S; const up = S.filter((s, k) => k >= XRN && (s.id === on || (ps && s.id === ps.id))); return up.length ? [...up, ...S.filter(s => !up.includes(s))] : S; };
  out.push({ head: 'Sources', look: 'legend', max: { xr: XRN }, more: m => `${m} more on the page.`,
    list: side => lift(side).map(s => ({ id: 'dsrc:' + s.id, name: s.label, note: DATAK.short(s), small: s.by + (s.example && !/made.up/i.test(s.by) ? ' (made up)' : ''), sw: DATAK.colour(s), on: on === s.id,
      act: xOf('dataSrc') ? () => dataSrcPress(s.id) : undefined })) });
  const s = on ? L.source(on) : null;
  if (s) {
    out.push({ sub: `${s.what}${s.where ? '. ' + s.where : ''}. ${DATAK.cap(DATAK.howWords(s))}.`, px: 22, lh: 30, lines: 4, gap: 4 });
    out.push({ sub: `Shown under: ${s.permission}${s.note ? '. ' + s.note : ''}`, px: 22, lh: 30, lines: 4, gap: 12 });
  }
  if (L.about) out.push({ note: L.about });
  return out;
}
//#part dataSig
// (S5) the story's pickSig (pickMemo, e5_xr.js): what a pick reads beyond the ray and the sets' matrices (the scene on show
// and its numbers' spots), so a still ray over still numbers is not tested again each frame; no set with numbers: test the
// ray. A story with a pickSig of its own drops it (-dataSig) and calls dataOf().sig(out) in its own
function pickSig(out) { const v = dataOf(); if (!v) return false; out.push(X.scene); v.sig(out); }
//#part pickWith~7
// (S5) what a ray (a THREE.Raycaster in world coordinates) points at among the numbers the scene on show draws in explore
// mode ({ data (the set), f, i, j }), or null; no ray distance (the headset's tip keys on the pick's JSON: S1's reason)
function pickWith(rc) {
  const v = dataOf();
  if (!v || APP.mode !== 'explore' || X.scene !== v.key) return null;
  const h = v.hit(rc);
  return h ? { data: v.key, f: h.f, i: h.i, j: h.j } : null;
}
//#part pickPos~7
// (S5) where a pick is, in its set's own frame (the headset's ray and tip): its number's spot
function pickPos(p) { return p && p.data && GL.sets[p.data] && GL.sets[p.data].datav ? GL.sets[p.data].datav.pos(p.f, p.i, p.j) : null; }
//#part pickText~7
// (S5) a pick's tip: the number with its unit, then what it is and its source's label (no column in a field of several:
// its first, named as such, as the tab does)
const pickText = p => {
  const L = dataLook();
  if (!p || !p.data || !L || !L.has(p.f)) return ['', ''];
  const j = p.j >= 0 ? p.j : 0, s = L.sourceOf(p.f, p.i, j);
  return [L.text(p.f, p.i, j), `${L.label(p.f, p.i, L.field(p.f).d > 1 ? j : p.j)}${s ? ' · ' + s.label : ''}`];
};
//#part choosePick~7
// (S5) a pick clicked or pressed: its number picked (dataField, dataIx, dataCol, by hand), or none when it was
function choosePick(p) {
  if (!p || !p.data || !xOf('dataField')) return;
  const was = X.dataField === p.f && xOf('dataIx') && X.dataIx === p.i && (!xOf('dataCol') || X.dataCol === p.j);
  xSet('dataField', was ? '' : p.f, true);
  if (xOf('dataIx')) xSet('dataIx', was ? -1 : p.i, true);
  if (xOf('dataCol')) xSet('dataCol', was ? -1 : p.j, true);
  if (typeof sfxAct === 'function') sfxAct('pick', p.data, null);
  renderAll();
}
