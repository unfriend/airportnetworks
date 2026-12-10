// ================================================================ EXPLORE ==
// Explore mode: one tab, the scenes. Its first control picks the scene (SCENE_CTL, a control of every scene, so the
// bench's ctl step switches scenes as it sets a count); the rest are the scene's own: how many (its ladder) and how it is
// drawn. Under them, what the rung draws, computed from the scene's own geometry (its api's say), and what the scene
// notes (its models' credits, a reader's failure, the chip's limits).
const SCENES = [
  ['balls', 'Balls', 'Balls through the whole scene, drawn as spheres of triangles copied by the graphics card, or as one point each shaded as a sphere with its true depth (an impostor, as Back into the cell draws its crowd).'],
  ['molfar', 'Molecules, far', 'Proteins seen from far away: each a few balls drawn as impostors, one point a ball, all in one draw, as Back into the cell draws its crowd.'],
  ['molmid', 'Molecules, middle', 'Proteins at a middle distance: each the low-detail surface of its model, copied by the graphics card, one draw a kind.'],
  ['molnear', 'Molecules, near', 'Proteins close up: each the full surface of its model, copied by the graphics card, one draw a kind.'],
  ['labels', 'Labels', 'Labels as the stories paint them, drawn over everything: each a sprite with its own picture, or all of them in one draw from one shared picture.'],
  ['meshes', 'Meshes', 'Knots of triangles: each its own mesh and material, merged into one mesh, or one mesh copied by the graphics card.'],
  ['lines', 'Lines', 'A made-up network\'s links: lines one pixel wide, or ribbons turned to face you, added up as a glow or opaque.'],
  ['points', 'Points', 'A made-up network\'s nodes, one point each: a soft glow added up, or opaque discs written to depth.'],
  ['pics', 'Picture points', 'Each node a small picture from a page of thumbnails: opaque squares written to depth, the page in the chip\'s own compressed format or uncompressed.'],
  ['hidden', 'Hidden balls', 'A crowd of balls with the cuts that leave out the hidden ones, each switched live: judge whether a cut shows, see what it saves on this device, and send your choice.'],
];
//#use SCENE_SHORT
const TABS = [['scenes', 'Scenes']];
// the scene picked as a control of every scene: its value is the scene on show
const SCENE_CTL = { key: 'scene', label: 'Scene', options: SCENES.map(([k, n]) => [k, n]) };
// the bench's check that a scene draws what its controls ask (READY[k], last of its controls): one option, yes, while the
// scene's own ready(its controls' values) says so (its models in, the pictures asked for on the graphics card), none
// while not, so the plan's { "cmd": "ctl", "key": "ready", "value": "yes" } fails when a measure after it would be of a
// stand-in; never on a pane (when), never in the shared state (not a set's control), and setting it changes nothing
const READY = {};
const readyCtl = k => READY[k] || (READY[k] = { key: 'ready', label: 'Ready', def: 'yes', when: () => false, get options() {
  const s = GL.sets[k];
  return !s.ready || s.ready(Object.fromEntries((s.controls || []).map(c => [c.key, ctlValue(k, c)]))) ? [['yes', 'Ready']] : [];
} });
const ctlsOf = k => [SCENE_CTL].concat(GL.sets[k].controls || [], readyCtl(k));
//#use ctlShown~2
// (explore mode opens on the hidden balls, the scene the owner judges in, so its card leads straight there: 10 December
// 2026, the owner could not find it; every bench plan picks its scene by a ctl step after each open, so none relies on this)
const X = { tab: 'scenes', scene: 'hidden', ctl: {}, t0: 0, turn: 'off' };
//#use XS
// every param but the fades jumps to its new value: a count or a way is never eased through the ones between
const STEP = { has: n => !n.endsWith('_a') };
//#use orbit
// (a control's value: picked, or its default: def where it has one, its first option else; the count's first option is
// none, its default the ladder's first rung)
const ctlValue = (k, c) => (c.key === 'scene' ? X.scene : X.ctl[k] && X.ctl[k][c.key] !== undefined ? X.ctl[k][c.key] : c.def !== undefined ? c.def : c.options[0][0]);
//#use ctlOf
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
//#use exploreStep pushState openScene
// a control set: the scene control opens its scene; any other is the scene's own
function setCtl(k, key, v) {
  if (key === 'ready') return;   // (a check only: READY)
  if (key === 'scene') {
    if (!SCENES.some(s => s[0] === v)) return;
    (X.ctl[v] = X.ctl[v] || {}).scene = v;   // (what the bench's ctl step reads back)
    openScene(v);
    return;
  }
  const c = ctlOf(k, key);
  if (!c || !c.options.some(o => o[0] === v)) return;
  if (ctlValue(k, c) !== v) ctlSound(k, key, v);
  (X.ctl[k] = X.ctl[k] || {})[key] = v;
  X.t0 = performance.now();
  // a view has its own camera (the hidden balls' sizes: outside, at the edge, inside)
  if (key === 'view' && k === X.scene) flyTo(view(k, viewCam(k) || 'default'));
  renderAll();
}
// (sound effects: a control changed)
function ctlSound(k, key, v) { sfxAct('step', k, null); }
//#use showView flyTo orbitStep flyNear sceneCtl

// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the scene and every scene's controls (its rung and its ways).
// The camera is each person's own. v: the shape of this state (a package that changes its state's shape bumps v, and
// apply ignores a state of another v, from an older copy on another device). v2 (9 December 2026): the hidden balls
// scene's controls (its verdicts and the choice sent among them). v3 (the same evening): its cut a+b1 (cut, pick) and
// that cut's verdict (v_ab1).
const COLLAB_V = 3;
//#use collabView collabSetView
function collabState() {
  const ctl = {};
  for (const [k] of SCENES) ctl[k] = Object.fromEntries((GL.sets[k].controls || []).map(c => [c.key, ctlValue(k, c)]));
  return { v: COLLAB_V, tab: X.tab, scene: X.scene, ctl };
}
// show another person's state with the story's own setters (so both panels follow); every field is checked, and the
// camera stays where this person has it
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return;
  if (TABS.some(t => t[0] === v.tab) && v.tab !== X.tab) showTab(v.tab);
  if (SCENES.some(s => s[0] === v.scene) && v.scene !== X.scene) openScene(v.scene);
  for (const [k] of SCENES) for (const c of GL.sets[k].controls || []) {
    const x = v.ctl && v.ctl[k] && v.ctl[k][c.key];
    if (!c.options.some(o => o[0] === x) || ctlValue(k, c) === x) continue;
    if (k === X.scene) setCtl(k, c.key, x); else (X.ctl[k] = X.ctl[k] || {})[c.key] = x;
  }
  renderAll();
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
    if (b && b.dataset.act === 'ctl') sceneCtl(X.scene, b.dataset.ctl, b.dataset.v);
    else if (b && b.dataset.act === 'act') sceneAct(X.scene, b.dataset.id);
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
// a tab picked by hand
function pickTab(k) { showTab(k); }
function renderAll() { renderScenes(); updateExtraLabels(); }
// what the scene on show draws at its rung, and what it notes (both panes: computed from the scene's own geometry and
// the controls picked, never written in)
const sayLine = () => { const a = GL.sets[X.scene] ? api(X.scene) : null; return a && a.say ? a.say(exploreTargets()) : ''; };
const noteLine = () => { const a = GL.sets[X.scene] ? api(X.scene) : null; return a && a.note ? a.note(exploreTargets()) : ''; };
// the scene's controls as rows of chips (the scene control first)
const ctlRow = c => `<p class="grp-h">${esc(c.label)}</p><div class="chips">${c.options.map(([v, n]) => chip(`data-act="ctl" data-ctl="${c.key}" data-v="${v}"`, esc(n), ctlValue(X.scene, c) === v)).join('')}</div>`;
function renderScenes() {
  const pane = $('#pane-scenes');
  if (!pane) return;
  const sc = SCENES.find(s => s[0] === X.scene), cs = ctlsOf(X.scene).filter(c => ctlShown(X.scene, c)), lv = liveLine(), tb = tableOf();
  pane.innerHTML = ctlRow(cs[0]) + `<p class="sub">${esc(sc[2])}</p><p class="sub lab-say"><b>${esc(sayLine())}</b></p>` + (lv ? `<p class="sub lab-live"><b>${esc(lv)}</b></p>` : '') + `<p class="sub">${esc(noteLine())}</p>` + cs.slice(1).map(ctlRow).join('') +
    actsOf(X.scene).map(([id, n]) => chip(`data-act="act" data-id="${id}"`, esc(n), false)).join('').replace(/^(.+)$/, '<div class="chips" style="margin-top:10px">$1</div>') +
    (tb ? `<p class="grp-h">${esc(tb.title)}</p><table class="lab-tab" style="width:100%;border-collapse:collapse;font-size:12px">${tb.rows.map((r, i) => `<tr>${r.map(v => `<${i ? 'td' : 'th'} style="text-align:left;padding:2px 6px 2px 0">${esc(v)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table>` : '');
}
// a scene's buttons (the hidden balls': Measure every cut here, Send my choice), what one does, its live line (the last
// second's frames: changed four times a second, so never in the panes' signature; liveTick writes it on the page, the
// headset's panel patches it once a second, livePatch) and the table of its last measure
const actsOf = k => (GL.sets[k] && GL.sets[k].actions ? GL.sets[k].actions() : []);
function sceneAct(k, id) { const s = GL.sets[k]; if (s && s.act) { s.act(id); renderAll(); } }
const liveLine = () => { const a = GL.sets[X.scene] ? api(X.scene) : null; return a && a.live ? a.live() : ''; };
const tableOf = () => { const a = GL.sets[X.scene] ? api(X.scene) : null; return a && a.table ? a.table() : null; };
function liveTick() { const s = liveLine(); document.querySelectorAll('#explore .lab-live b').forEach(e => { if (e.textContent !== s) e.textContent = s; }); }
//#use updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene on show, or null: nothing to pick here
function pickWith(rc) { return null; }
//#use pickAt
// where a pick is, in its set's own frame (for the headset's ray and tip), or null
function pickPos(p) { return null; }
// a pick's tip: [bold, rest]
const pickText = p => ['', ''];
// a pick clicked or pressed
function choosePick(p) {}
//#use bindCanvas
