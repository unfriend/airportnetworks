// ================================================================ EXPLORE ==
// Explore mode: the same ladder under your own control. Each stop is a scene (its set's controls as buttons, its views
// turnable); picking one walks the zoom there along the tree of stops (up to the nearest stop both share, then down:
// zoomTreeWay), at most ZOOM_MAX decades a second, easing in and out (zoomWalk), the thread lit all the way. The walk is
// each person's own (as the camera is); the stop picked and its controls are shared in a room.
const SCENES = LADDER.map(s => [s.k, s.name, `${s.name}: ${zoomReadout(s.k).slice(1).join(' · ')}.`]);
const SCENE_SHORT = { earth: 'Earth', city: 'City', person: 'Person', liver: 'Liver', tissue: 'Lobule', cell: 'Cell', mito: 'Mito', atp: 'Machine', nucleus: 'Nucleus', chromatin: 'Chromatin', gene: 'Gene', trip: 'Way back' };
const TABS = [['scenes', 'Stops']];
//#use ctlsOf ctlShown~2
// zw: the walk (src/sets/zoom.js: way, d, v, ti, want); zt: when it last moved
const X = { tab: 'scenes', scene: 'earth', ctl: {}, t0: 0, turn: 'on', zw: { way: ROUTE_WAY, d: 0, v: 0, ti: 0, want: null }, zt: 0 };
//#use XS
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set();
//#use orbit ctlValue ctlOf
// a view option's camera: the cam view of the same name, or the one it stands for ({ set: { option: view } })
const CAM_ALIAS = {};
//#use camFor viewCam viewIs~2
// what the sets know (their api())
const API = {};
//#use api NEXT

// what the chosen stop and its controls ask for (the zoom fades and places the sets itself: updateSets); the walk moves
// on here, once a frame
function exploreTargets(now = performance.now()) {
  const dt = X.zt ? Math.min(0.1, Math.max(0, (now - X.zt) / 1000)) : 0;
  X.zt = now;
  if (zoomWalk(X.zw, dt) && X.zw.want) zoomWalkTo(X.zw, X.zw.want);
  const k = X.scene, s = GL.sets[k], tg = Object.assign({}, s.params);
  const c = { t: (now - X.t0) / 1000 };
  for (const ct of s.controls || []) c[ct.key] = ctlValue(k, ct);
  if (s.explore) Object.assign(tg, s.explore(c));
  tg.thread_a = 1; tg.thread_ladder = 1;
  const out = {};
  for (const n in DEF) out[n] = n in tg ? tg[n] : XS[n];
  return out;
}
//#use exploreStep pushState
// a stop picked: the walk heads there; the camera turns to the thread's view about the focus (a stop's own views hold
// only at its rest)
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k;
  X.scene = k; X.t0 = performance.now();
  if (!same) {
    zoomWalkTo(X.zw, k);
    if (fly) { const v = view('thread', 'default'); v[0] = orbit.cur[0]; flyTo(v); sfxAct('whoosh', 'thread', 'focus', { dur: 0.8 }); }
  }
  renderAll();
}
// the stop above this one, and the one below it on the thread (the first of its children in the ladder)
const zoomUp = k => ZB[k].parent || null;
const zoomDown = k => (LADDER.find(s => s.parent === k && s.k !== 'trip') || {}).k || null;
//#use setCtl
// (sound effects: a control changed)
function ctlSound(k, key, v) {
  if (key === 'view') sfxAct('whoosh', k, null, { dur: 0.7, pitch: 1.1 }); else sfxAct('step', k, null);
}
//#use showView flyTo orbitStep flyNear sceneCtl

// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the tab, the stop and every stop's controls. The camera and the
// walk are each person's own. v: the shape of this state (FORMAT is the app's: a package that changes its state's shape
// bumps v, and apply ignores a state of another v, from an older copy on another device).
const COLLAB_V = 1;
//#use collabView collabSetView
function collabState() {
  const ctl = {};
  for (const [k] of SCENES) ctl[k] = Object.fromEntries(ctlsOf(k).map(c => [c.key, ctlValue(k, c)]));
  return { v: COLLAB_V, tab: X.tab, scene: X.scene, ctl };
}
// show another person's state with the story's own setters (so both panels follow); every field is checked, and the
// camera stays where this person has it
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return;
  let changed = false;   // (nothing differs: the panes are not drawn again)
  if (TABS.some(t => t[0] === v.tab) && v.tab !== X.tab) { showTab(v.tab); changed = true; }
  if (SCENES.some(s => s[0] === v.scene) && v.scene !== X.scene) { openScene(v.scene); changed = true; }
  for (const [k] of SCENES) for (const c of ctlsOf(k)) {
    const x = v.ctl && v.ctl[k] && v.ctl[k][c.key];
    if (!c.options.some(o => o[0] === x) || ctlValue(k, c) === x) continue;
    if (k === X.scene) setCtl(k, c.key, x); else (X.ctl[k] = X.ctl[k] || {})[c.key] = x;
    changed = true;
  }
  if (changed) renderAll();
}

//#use chip cap
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  // one click handler for the panes: buttons carry what they do in data attributes
  $('#explore').addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    const v = b.dataset.v;
    ({
      scene: () => openScene(v),
      ctl: () => sceneCtl(b.dataset.scene || X.scene, b.dataset.ctl, v),
    }[b.dataset.act] || (() => {}))();
  });
  renderAll();
  $('#viewctl').innerHTML = `<div class="grp"><span>Turn</span><div class="seg" data-ctl="turn" role="group" aria-label="Turn">${[['on', 'On'], ['off', 'Off']].map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X.turn === v}">${n}</button>`).join('')}</div></div>`;
  $('#viewctl').addEventListener('click', ev => {
    const b = ev.target.closest('[data-v]'), seg = b && b.closest('[data-ctl]');
    if (seg && seg.dataset.ctl === 'turn') setTurn(b.dataset.v);
  });
  showTab(X.tab);
}
//#use setTurn showTab
// a tab picked by hand (a shared room's tab arriving does not come here: its scene comes with it)
function pickTab(k) { showTab(k); }
function renderAll() { renderScenes(); updateExtraLabels(); }
// the stops (out and in along the thread, then all of them), the stop's read-out, its own controls
function renderScenes() {
  const pane = $('#pane-scenes');
  if (!pane) return;
  const sc = SCENES.find(s => s[0] === X.scene), up = zoomUp(X.scene), down = zoomDown(X.scene);
  pane.innerHTML = `<div class="chips">${up ? chip(`data-act="scene" data-v="${up}"`, '↑ Out: ' + esc(SCENE_SHORT[up]), false) : ''}${down ? chip(`data-act="scene" data-v="${down}"`, '↓ In: ' + esc(SCENE_SHORT[down]), false) : ''}</div>
    <div class="chips">${SCENES.map(([k]) => chip(`data-act="scene" data-v="${k}"`, esc(SCENE_SHORT[k]), k === X.scene)).join('')}</div>
    <h3>${esc(sc[1])}</h3><p class="sub">${esc(sc[2])}</p>
    ${ctlsOf(X.scene).filter(c => ctlShown(X.scene, c)).map(c => `<p class="grp-h">${esc(c.label)}</p><div class="chips">${c.options.map(([v, n]) => chip(`data-act="ctl" data-ctl="${c.key}" data-v="${v}"`, esc(n), ctlValue(X.scene, c) === v)).join('')}</div>`).join('')}`;
}
//#use updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene on show, or null: nothing to pick here yet
// (a stop that has things to pick says so through its api(): see the example package, packages/hello)
function pickWith(rc) { return null; }
//#use pickAt
// where a pick is, in its set's own frame (for the headset's ray and tip), or null
function pickPos(p) { return null; }
// a pick's tip: [bold, rest]
const pickText = p => ['', ''];
// a pick clicked or pressed
function choosePick(p) {}
//#use bindCanvas
