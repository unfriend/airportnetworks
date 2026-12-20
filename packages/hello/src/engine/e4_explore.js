// ================================================================ EXPLORE ==
// Explore mode, one tab: rewire the ring (the ring set's own control, as chips), pick two people (on the ring, or the pair
// across it) and see the shortest chain of handshakes between them, with the network's numbers, computed as you choose
// (HELLO_DATA). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore
// mode"; tools/packages/AUTHORING.md, section 5), less the parts this story writes itself, named on its line: STEP (two
// params that jump), ctlSound (its own sounds) and the four that pick (pickWith, pickPos, pickText, choosePick).
// the scenes: [set, name, words]; each a set of build.mjs's list
const SCENES = [
  ['ring', T('scene.ring'), T('scene.ring.about', num(HELLO_DATA.N), word(HELLO_DATA.K))],
];
const TABS = [['network', T('tab.network')]];
const isPerson = i => Number.isInteger(i) && i >= 0 && i < HELLO_DATA.N;
// the shared state beyond the tab, the scene and the ring's controls, each field once (XDEF: its first value, its kind and
// check, its setter): a and b, the two people picked (by number, 0 to 59; null none), set together
const XDEF = {
  'a b': { first: [A0, B0], kind: 'int|null', ok: isPerson, set: (a, b) => setPair(a, b, false) },
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// the network the chips ask for: its probability and numbers, and the chain from A to B
const rwP = () => Math.max(0, Math.min(1, +ctlValue('ring', ctlOf('ring', 'rw')) || 0));
const netNow = () => { const p = rwP(), s = HELLO_DATA.stats(p), path = isPerson(X.a) && isPerson(X.b) && X.a !== X.b ? HELLO_DATA.path(p, X.a, X.b) : null; return { p, s, path }; };
const who = i => (isPerson(i) ? T('x.person', i + 1) : T('x.none'));
// the network's numbers, as rows [name, value, more] for both panes
function statRows() {
  const { s, path } = netNow();
  return [[T('x.avg'), f1(s.avg), T('x.avg.more')], [T('x.most'), String(s.most), T('x.most.more')],
    [T('x.clust'), pct(s.clust), T('x.clust.more')], [T('x.short'), String(s.rewired), T('x.short.more', num(s.links))],
    [T('x.ab'), path ? String(path.length - 1) : isPerson(X.a) && isPerson(X.b) ? T('x.ab.none') : '–', path ? T('x.ab.more') : T('x.ab.pick')]]
    .concat(s.apart ? [[T('x.apart'), String(s.apart), T('x.apart.more')]] : []);
}
// the Network tab described once (PANES): the page's pane and the headset's both come from it, each row with its words for
// each side where they differ and the headset's sizes where they are not the defaults
const PANES = {
  network: () => [
    { sub: { page: T('x.sub.page'), xr: T('x.sub.xr') } },
    { head: T('x.rw'), ctl: ['ring', 'rw'], px: 24, h: 56 },
    { head: { page: T('x.two.page'), xr: T('x.two.xr') } },
    { chips: () => [[{ id: 'who:a', label: T('x.a', who(X.a)), col: CYAN }, { id: 'who:b', label: T('x.b', who(X.b)), col: AMBER }],
      [{ id: 'across', label: T('x.across'), on: X.a === A0 && X.b === B0, act: () => setPair(A0, B0) }, { id: 'clear', label: T('x.clear'), act: () => setPair(null, null) }]], gap: 16 },
    { stats: statRows },
    { head: T('x.view'), ctl: ['ring', 'view'] },
    { note: T('x.note', num(HELLO_DATA.N)), room: 40, lines: 2 },
  ],
};
//#use @explore-std -STEP -ctlSound -pickWith -pickPos -pickText -choosePick
// the page's rows of numbers (the stats row above draws with it; the build names such a part when a row needs one)
//#use statsHtml
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['path_from', 'path_to']);
// (sound effects: a control changed: the links move, or the view)
function ctlSound(k, key, v) {
  if (key === 'rw') sfxAct('snap', 'ring', 'centre', { pitch: 0.8 + 0.4 * Math.sqrt(+v || 0) }); else sfxAct('whoosh', k, null, { dur: 0.7, pitch: 1.1 });
}
// over the ring the chain from A to B, drawn hop by hop from the moment it was picked by hand (pickT; 0: shown at once), as
// what the scene's targets add (exploreMore: what XDEF's fields cannot say as one param each)
let pickT = 0;
function exploreMore(tg) {
  Object.assign(tg, { path_a: isPerson(X.a) ? 1 : 0, path_from: isPerson(X.a) ? X.a : -1, path_to: isPerson(X.b) ? X.b : -1, path_show: clamp((performance.now() - pickT) / 1500, 0, 1) });
}
// --------------------------------------------------------------- actions --
// the two people: a and b (null none). Picked by hand (ui true) the chain is drawn again from A; a shared room's pair
// arriving (ui false) shows at once.
function setPair(a, b, ui = true) {
  a = isPerson(a) ? a : null; b = isPerson(b) && b !== a ? b : null;
  if (a === X.a && b === X.b) return;
  X.a = a; X.b = b;
  pickT = ui ? performance.now() : 0;
  if (ui && a !== null) sfxAct('clink', 'ring', 'centre', { pitch: b === null ? 1 : 1.25 });   // (sound effects: a person picked)
  renderAll();
}
// a person picked on the ring: the first is A, the next B; a third starts again from A; picking A or B again lets go
function pickPerson(i) {
  if (!isPerson(i)) return;
  if (i === X.a) setPair(X.b, null);
  else if (i === X.b) setPair(X.a, null);
  else if (X.a === null || X.b !== null) setPair(i, null);
  else setPair(X.a, i);
}
// what a ray (a THREE.Raycaster in world coordinates) points at: { person } on the ring, or null
function pickWith(rc) {
  if (APP.mode !== 'explore' || X.scene !== 'ring') return null;
  const i = api('ring').pick ? api('ring').pick(rc) : -1;
  return isPerson(i) ? { person: i } : null;
}
// where a pick is, in its set's own frame (for the headset's ray and tip)
function pickPos(p) { return p && isPerson(p.person) ? HELLO_DATA.pos(p.person) : null; }
const pickText = p => {
  const i = p.person, d = HELLO_DATA.graph(rwP()).adj[i].length;
  return [T('x.person.big', i + 1), T('x.friends', d) + (i === X.a ? ' · A' : i === X.b ? ' · B' : '')];
};
function choosePick(p) { if (p) pickPerson(p.person); }
