// ================================================================ EXPLORE ==
// Explore mode, two tabs, each described once (PANES: the page's pane and the headset's both come from it): Scenes, every
// set with its own controls, and Proteins, a protein searched or clicked in the interactome, its partners there, and a
// route between two. What is picked is drawn by the net set itself (its api().show). The rest is shared (@explore-std).
const SCENES = [
  ['net', T('scene.net'), T('scene.net.about', num(FACTS.proteins), num(FACTS.links), num(FACTS.linksDrawn))],
  ['mac', T('scene.mac'), T('scene.mac.about')],
  ['web', T('scene.web'), T('scene.web.about')],
  ['dna', T('scene.dna'), T('scene.dna.about', word(FACTS.folds), num(FACTS.genes))],
  ['atp', T('scene.atp'), T('scene.atp.about')],
  ['city', T('scene.city'), T('scene.city.about')],
  ['crowd', T('scene.crowd'), T('scene.crowd.about', word(FACTS.oneIn), num(FACTS.patients))],
  ['loom', T('scene.loom'), T('scene.loom.about', FACTS.ieiGenes, word(FACTS.categories), word(FACTS.clusters))],
  ['tower', T('scene.tower'), T('scene.tower.about')],
  ['body', T('scene.body'), T('scene.body.about')],
  ['tissue', T('scene.tissue'), T('scene.tissue.about')],
  ['team', T('scene.team'), T('scene.team.about')],
];
const TABS = [['scenes', T('tab.scenes')], ['proteins', T('tab.proteins')]];
const PN = FUTURE_DATA.net, isProt = i => Number.isInteger(i) && i >= 0 && i < PN.N, ixOf = s => (PN.ix.has(s) ? PN.ix.get(s) : -1), okSym = s => s === '' || PN.ix.has(s);
// the shared state beyond the tab, the scene and its controls: the protein picked and a route's two ends, by gene symbol
// ('' none), so that a room's words outlive a newer map
const XDEF = {
  sel: { first: '', kind: 'str', ok: okSym, set: s => pickProtein(ixOf(s), false) },
  'from to': { first: ['', ''], kind: 'str', ok: okSym, set: (a, b) => runRoute(ixOf(a), ixOf(b), false) },
};
const COLLAB_V = 2;
const QUICK = ['TP53', 'BRCA1', 'CTNNB1', 'EGFR', 'MTOR', 'PSMA1'], ROUTES = [['TP53', 'BRCA1'], ['EGFR', 'CASP3'], ['PSMA1', 'POLR2A']];
// each person's own: the route found (its proteins, by index), why there is none (a key of text.json), a query that matched nothing
const PX = { path: null, err: '', miss: '' };
const roleOf = i => { const c = PN.info.get(i); return (c && (c.role || c.name)) || ''; }, groupOf = i => (PN.modOf[i] >= 0 ? T('mod.' + PN.modOf[i]) : T('p.none'));
const topPartners = (i, n) => PN.partners(i).slice().sort((a, b) => PN.deg[b] - PN.deg[a] || a - b).slice(0, n);
const steps = n => (n === 1 ? T('p.step') : T('p.steps', n));
const PANES = {
  scenes: () => sceneRows(),
  proteins: () => {
    const i = ixOf(X.sel), c = isProt(i) ? PN.info.get(i) : null, p = PX.path, rows = [{ search: T('p.search', num(PN.N)), label: T('p.search', num(PN.N)) }];
    if (i < 0) rows.push({ sub: PX.miss ? T('p.miss', PX.miss) : T('p.empty'), lines: 3, gap: 14 }, { chips: QUICK.filter(s => PN.ix.has(s)).map(s => ({ id: 'quick:' + s, label: s, act: () => pickProtein(ixOf(s)) })), px: 23, h: 50 });
    else rows.push({ title: PN.sym[i], px: 34, lh: 42 }, { sub: c ? [c.name, c.role].filter(Boolean).join('. ') : T('p.unknown'), px: 24, lh: 33, lines: 2, gap: 12 },
      { stats: [[T('p.partners'), num(PN.deg[i]), T('p.inmap')], [T('p.group'), groupOf(i)]].concat(c && c.ess !== undefined && c.ess !== null ? [[T('p.essential'), c.ess ? T('p.yes') : T('p.no')]] : []) },
      { head: T('p.top') }, { chips: topPartners(i, 12).map(j => ({ id: 'nb:' + PN.sym[j], label: PN.sym[j], act: () => pickProtein(j) })), px: 22, h: 46 });
    rows.push({ head: T('p.route') },
      { ends: [['pf', T('p.from'), 'from'], ['pt', T('p.to'), 'to']].map(([id, label, k]) => ({ id, label, hint: T('p.pick'), value: () => (XR[id] >= 0 ? PN.sym[XR[id]] : ''), on: () => XR.pick === k, act: () => { XR.pick = k; },
        pick: (j, text) => { const v = j !== null && j !== undefined ? j : findProtein(text); if (v >= 0) { XR.pick = k; routeEnd(v); } } })) },
      { chips: ROUTES.map(([a, b]) => ({ id: `rt:${a}-${b}`, label: `${a} – ${b}`, act: () => runRoute(ixOf(a), ixOf(b)) })).concat(p || PX.err || i >= 0 ? [{ id: 'clear', label: T('p.clear'), act: clearAll }] : []), px: 22, h: 50 });
    if (PX.err) rows.push({ sub: T(PX.err), lines: 2 });
    else if (p) rows.push({ big: steps(p.length - 1), col: 'amber', h: 60 }, { sub: T('p.steps.more'), lines: 1 }, { list: p.map((j, k) => ({ id: 'hop:' + PN.sym[j], n: k + 1, name: PN.sym[j], line: roleOf(j), note: num(PN.deg[j]), act: () => pickProtein(j) })) });
    rows.push({ note: T('p.note'), room: 40, lines: 1 });
    return rows;
  },
};
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml~2 listHtml itemAttrs endsHtml searchBox attachSuggest
// params that pick something by number jump instead of easing through what lies between
const STEP = new Set(['loom_hi']);

// ---------------------------------------------------------------- search --
// matches(q, limit): proteins whose symbol is, or starts with, q, the busiest first; then those of the named ones whose
// name or role holds it. Two with TO between them are a route (searchSkip: no suggestions for those)
function matches(q, limit = 8) {
  q = String(q || '').trim().toUpperCase(); if (!q) return [];
  const a = [], b = [], c = [], low = q.toLowerCase(), by = (x, y) => PN.deg[y] - PN.deg[x] || x - y;
  for (let i = 0; i < PN.N; i++) { const s = PN.sym[i].toUpperCase(); if (s === q) a.push(i); else if (s.startsWith(q)) b.push(i); }
  if (a.length + b.length < limit && low.length > 2) for (const [i, p] of PN.info) if (!a.includes(i) && !b.includes(i) && `${p.name || ''} ${p.role || ''}`.toLowerCase().includes(low)) c.push(i);
  return a.concat(b.sort(by), c.sort(by)).slice(0, limit);
}
const findProtein = s => { const m = matches(s, 1); return m.length ? m[0] : -1; };
const searchItem = i => [PN.sym[i], roleOf(i), T('p.role', num(PN.deg[i]))];
const searchSkip = /\s(to|-|–|>)\s/i;
const SEARCH_KEY = '/';
function searchPick(i, text) {
  if (i === null || i === undefined) runQuery(text);
  else pickProtein(i);
}
function runQuery(q) {
  const parts = String(q).split(/\s+(?:to|->|-|–|—|>)\s+/i);
  if (parts.length === 2) { runRoute(findProtein(parts[0]), findProtein(parts[1])); return; }
  const i = findProtein(q); if (i >= 0) pickProtein(i); else { pickProtein(-1, false); PX.miss = String(q); renderAll(); }
}
// --------------------------------------------------------------- actions --
// (ui false: a shared room's state arriving: no sound, no flight)
const lightUp = () => api('net').show(ixOf(X.sel), PX.path);
function needNet() { if (X.scene !== 'net') openScene('net'); if (X.tab !== 'proteins') showTab('proteins'); }
function pickProtein(i, ui = true) {
  X.sel = isProt(i) ? PN.sym[i] : ''; PX.miss = '';
  if (isProt(i) && ui) { needNet(); const p = api('net').pos(i), c = orbit.cur; flyTo([c[0], 10, 1.7, 0.6 * p[0], 0.6 * p[1], 0.6 * p[2]]); sfxAct('pick', 'net', 'pick'); }
  if (PX.path && ui) { PX.path = null; X.from = X.to = ''; }
  lightUp(); renderAll(); updateExtraLabels();
}
function runRoute(a, b, ui = true) {
  PX.path = null; PX.err = ''; X.from = isProt(a) ? PN.sym[a] : ''; X.to = isProt(b) ? PN.sym[b] : ''; XR.pf = a; XR.pt = b;
  if (isProt(a) && isProt(b)) {
    if (a === b) PX.err = 'p.same'; else { PX.path = PN.route(a, b); if (!PX.path) PX.err = 'p.noroute'; }
    if (ui) { needNet(); X.sel = ''; flyTo(view('net', 'default')); if (PX.path) sfxAct('ping', 'net', 'core'); }
  } else if (ui && (a >= 0 || b >= 0)) PX.err = 'p.noroute';
  lightUp(); renderAll(); updateExtraLabels();
}
// one end filled (XR.pick says which); the next one's turn, and with both the route
function routeEnd(i) { if (XR.pick === 'from') { XR.pf = i; XR.pick = 'to'; } else { XR.pt = i; XR.pick = 'from'; } if (XR.pf >= 0 && XR.pt >= 0) runRoute(XR.pf, XR.pt); else renderAll(); }
function clearAll() { PX.path = null; PX.err = ''; X.from = X.to = ''; XR.pf = XR.pt = -1; XR.pick = 'from'; pickProtein(-1, false); }
// the route's proteins by name, over the interactome
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
  if (PX.path && X.scene === 'net') PX.path.forEach(i => { const p = api('net').pos(i); LBL.extra.push({ kind: 'extra', el: labelEl(`<b>${esc(PN.sym[i])}</b>`, 'amb'), set: 'net', at: () => p, o: -1, txt: [PN.sym[i], '', 'amb'] }); });
}
// the story shows none of it: what was picked is put away while the story runs and comes back with explore mode (e7_app.js)
let lit = '';
function showPicked() {
  const k = APP.mode === 'explore' ? `${X.sel}|${X.from}|${X.to}` : ''; if (k === lit) return; lit = k;
  if (k) lightUp(); else { api('net').show(-1, null); if (partLit) { api(partLit.of).show(-1); partLit = null; } }
}
// ----------------------------------------------------------------- picks --
// what a ray points at: a protein of the interactome ({ protein }), or a part of another scene that can name its own ({ part, of }: its api
// has pick(rc) -> index or -1, pos(i), name(i) -> [bold, plain], show(i), -1 none), or null
const partsOf = k => { const a = k !== 'net' && GL.sets[k] && GL.sets[k].api ? api(k) : null; return a && a.pick && a.name ? a : null; };
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  if (X.scene === 'net') { const i = api('net').pick(rc); return i >= 0 ? { protein: i } : null; }
  const a = partsOf(X.scene), i = a ? a.pick(rc) : -1; return i >= 0 ? { part: i, of: X.scene } : null;
}
function pickPos(p) { return !p ? null : p.of ? api(p.of).pos(p.part) : isProt(p.protein) ? api('net').pos(p.protein) : null; }
const pickText = p => (p.of ? api(p.of).name(p.part) : [PN.sym[p.protein], T('p.role', num(PN.deg[p.protein]))]);
// (a part pressed is lit, pressed again put out: each person's own, as a route's words are)
let partLit = null;
function choosePick(p) {
  if (!p) return; if (!p.of) { pickProtein(p.protein); return; }
  const same = partLit && partLit.of === p.of && partLit.part === p.part; if (partLit) api(partLit.of).show(-1);
  partLit = same ? null : p; if (partLit) { api(p.of).show(p.part); sfxAct('pick', p.of, 'pick'); }
}
