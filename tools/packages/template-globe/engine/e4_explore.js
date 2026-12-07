// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls (the set's controls, as buttons), in one tab. A story adds
// tabs of its own: an entry in TABS and its pane described once in PANES (below: the page's pane and the headset's both
// come from it), and what it picks as a field of XDEF (its first value, its kind and check, its setter), which X, the
// shared state (collabState, collabApply) and the panel's signature then take by themselves (tools/engine/SPEC.md,
// "Panes and state described once"; tools/packages/AUTHORING.md, section 5).
const SCENES = [
  ['earth', 'Earth', 'The Earth, the globe template\'s set. Drag to turn it; pick a view.'],
];
// SCENE_SHORT (the part): each scene's button on the headset's panel shows its name; a story with a shorter one
// writes const SCENE_SHORT = { <scene>: '<short name>' }; here in place of this line
//#use SCENE_SHORT
const TABS = [['scenes', 'Scene']];
//#use ctlsOf ctlShown~2
// the shared state beyond the tab, the scene and the sets' controls, each field once: { <name>: { first, kind, in, ok, set } }
// (kind 'int', 'num', 'str' or 'bool', with '|null' where null is allowed; in: the values allowed; ok(x): a test; set(x):
// its setter, called as a room's state arrives (unstated: the value put into X)). None yet: a pick would be, as hello's
// two people, pick: { first: null, kind: 'int|null', ok: i => i < 60, set: i => selectPick(i, false) }
const XDEF = {};
//#use XKEYS xFirst
const X = { tab: 'scenes', scene: SET_ORDER[0], ctl: {}, t0: 0, turn: 'on', ...xFirst() };
//#use XS
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set();
//#use orbit ctlValue ctlOf
// CAM_ALIAS (the part): a view option's camera is the cam view of the same name; a story whose option stands for
// another view writes const CAM_ALIAS = { <set>: { <option>: '<view>' } }; here and takes CAM_ALIAS off this line
//#use CAM_ALIAS camFor viewCam viewIs~2
// what the sets know (their api())
const API = {};
//#use api NEXT

// what the chosen scene and its controls ask for: that set fully in, every other set out
function exploreTargets(now = performance.now()) {
  const k = X.scene, s = GL.sets[k], tg = Object.assign({}, s.params);
  tg[k + '_a'] = 1;
  const c = { t: (now - X.t0) / 1000 };
  for (const ct of s.controls || []) c[ct.key] = ctlValue(k, ct);
  if (s.explore) Object.assign(tg, s.explore(c));
  const out = {};
  for (const n in DEF) out[n] = n in tg ? tg[n] : n.endsWith('_a') ? 0 : XS[n];
  return out;
}
//#use exploreStep pushState openScene setCtl
// (sound effects: a control changed)
function ctlSound(k, key, v) {
  if (key === 'view') sfxAct('whoosh', k, null, { dur: 0.7, pitch: 1.1 }); else sfxAct('step', k, null);
}
//#use showView flyTo orbitStep flyNear sceneCtl

// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the tab, the scene, every scene's controls and XDEF's fields,
// sent and taken by collabState and collabApply (every field checked; never published by the story). The camera is each
// person's own. v: the shape of this state (FORMAT is the app's: a package that changes its state's shape raises v, and
// apply ignores a state of another v, from an older copy on another device; the build records the shape in
// src/shape.json and refuses a changed shape under the same v).
const COLLAB_V = 1;
//#use collabView collabSetView xOk xApply collabState collabApply

//#use chip cap
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  // one click handler for the panes: each button a pane wrote does what its row says (paneClick)
  $('#explore').addEventListener('click', paneClick);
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
function renderAll() { renderPanes(); updateExtraLabels(); }
// each tab's pane described once: a list of rows (or a function giving one, so its words follow the state), from which
// the page's pane and the headset's are both drawn. Rows: sub (a sentence), head, title, chips (a list of { id, label, on,
// col, act }), ctl (a set's control as chips: [scene, key]), stats ([name, value, more] rows), num (a NUM slider), note,
// and a custom row { html: () => ..., draw: (ctx, P, x, y, W, bottom) => height } for anything else. Words may differ:
// { page, xr }; sizes in the headset: px, h, lh, lines, gap; shown only when(): a function; only: 'page' or 'xr'
// (tools/engine/SPEC.md, "Panes and state described once"). The Scene tab: the scenes (when there are several), the
// scene's words, and each of its controls.
const PANES = {
  scenes: () => {
    const sc = SCENES.find(s => s[0] === X.scene);
    return [
      { chips: SCENES.map(([k, n]) => ({ id: 'scene:' + k, label: { page: n, xr: SCENE_SHORT[k] || n }, on: k === X.scene, act: () => openScene(k) })), when: () => SCENES.length > 1, px: 22, h: 56, gap: 20 },
      { title: sc[1], only: 'page' },
      { sub: sc[2], px: 25, lh: 35, lines: 4, gap: 18 },
      ...ctlsOf(X.scene).filter(c => ctlShown(X.scene, c)).map(c => ({ head: c.label, ctl: [X.scene, c.key], px: 24, h: 56, gap: 24 })),
    ];
  },
};
//#use PANE_ACT paneWords paneRows paneItems paneCtl paneKey renderPane renderPanes paneClick
//#use updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene on show, or null: nothing to pick here
// (a set that has things to pick says so through its api(): see the example package, packages/hello)
function pickWith(rc) { return null; }
//#use pickAt
// where a pick is, in its set's own frame (for the headset's ray and tip), or null
function pickPos(p) { return null; }
// a pick's tip: [bold, rest]
const pickText = p => ['', ''];
// a pick clicked or pressed
function choosePick(p) {}
//#use bindCanvas
