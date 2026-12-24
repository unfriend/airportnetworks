// ================================================================ EXPLORE ==
// Explore mode, four tabs, each described once (PANES: the page's pane and the headset's both come from it): Scenes, every set with its own
// controls and views; Diseases, the thirteen groups and their endotypes; Genes, a gene searched or pressed, its card and its partners; Layers, which
// layers count, and the walk run again with those. What is picked is drawn by the stack set (its api().show, below). The rest is shared (@explore-std).
//
// What this file asks of a set (all of it optional but stack's):
//   api().show(V)        stack: what is picked, in place of the story's own (null: the story's own again). V = { seeds: [gene, ...], mod: [gene, ...], heat: a
//                        Float32Array of a number 0 to 1 a gene, or null, col: '#rrggbb', gene: the one picked or -1, layer: the layer its lines are asked of, on: a Uint8Array of
//                        1 or 0 a layer }. How much of each shows is still the params' (stack_seeds, stack_mod, stack_worn): exploreMore, below, sets them
//   api().pick(rc)       what a ray points at: a number, or -1;  .pos(i) its place in the set's frame;  .name(i) -> [bold, plain], what the tip says;
//                        .show(i) lights it, -1 none. In stack the number is a gene, and its card opens; in any other scene a part that can name itself
const about = k => T('scene.' + k + '.about', num(MUSCLE_DATA.N), MUSCLE_DATA.LN);
const SCENES = [
  ['arm', T('scene.arm'), about('arm')],
  ['cord', T('scene.cord'), about('cord')],
  ['gap', T('scene.gap'), about('gap')],
  ['sarco', T('scene.sarco'), about('sarco')],
  ['head', T('scene.head'), about('head')],
  ['heart', T('scene.heart'), about('heart')],
  ['stack', T('scene.stack'), about('stack')],
  ['twin', T('scene.twin'), about('twin')],
];
const TABS = [['scenes', T('tab.scenes')], ['diseases', T('tab.diseases')], ['genes', T('tab.genes')], ['layers', T('tab.layers')]];
const MD = MUSCLE_DATA, isGene = i => Number.isInteger(i) && i >= 0 && i < MD.N, ixOf = s => (MD.ix.has(s) ? MD.ix.get(s) : -1), okSym = s => s === '' || MD.ix.has(s);
const strandOf = (g, c) => (g >= 0 ? MD.strands[g].find(e => e.c === c) : null) || null;
// the shared state beyond the tab, the scene and its controls: the group and its endotype picked (0: the whole group), the gene picked (by its symbol, '' none), the
// layers switched off, and where the walk set out from ('' none has, '#5' group 5's known genes, else a gene's symbol): a room shares what
// was chosen, and every device works the same walk out for itself
const XDEF = {
  'grp endo': { first: [-1, 0], kind: 'int', ok: (v, name) => (name === 'grp' ? v >= -1 && v < MD.GN : v >= 0 && v <= 30), set: (g, c) => pickGroup(g, c, false) },
  gene: { first: '', kind: 'str', ok: okSym, set: s => pickGene(ixOf(s), false) },
  off: { first: [], kind: 'int[]', ok: L => L.length <= MD.LN && L.every(l => l >= 0 && l < MD.LN), set: L => setOff(L, false) },
  walk: { first: '', kind: 'str', ok: s => (/^#\d+$/.test(s) ? +s.slice(1) < MD.GN : okSym(s)), set: s => walkFrom(s, false) },
};
const COLLAB_V = 1;
const QUICK = ['TTN', 'MYH7', 'DES', 'RYR1', 'DMD', 'SCN4A', 'CHRNE', 'SOD1'];
// the kinds of layers, by their key in the data, with the layers of each that have their links here
const KINDS = ['ppi', 'coex', 'pheno', 'path', 'drug', 'ess'], KIND_COL = { ppi: '#46d9ff', coex: '#3ee08f', pheno: '#ff5ad9', path: '#ffb43b', drug: '#ff8a7a', ess: '#b07bff' };
const ofKind = k => MD.layers.map((L, l) => l).filter(l => MD.layers[l].cat === k), fullOf = k => ofKind(k).filter(l => MD.full[l]);
// each person's own: a search that found nothing; the walk being worked out (job), what it found (heat, top) and how many have been
const PX = { miss: '', job: null, heat: null, top: [], runs: 0, key: '' };
const gene = i => MD.genes[i], groupsOf = i => MD.groups.map((G, g) => g).filter(g => gene(i).groups >> g & 1), isKnown = (i, g) => (gene(i).seed >> g & 1) === 1;
const lineOf = i => { const g = groupsOf(i); return g.length ? (g.length > 1 ? T('x.g.more', MD.groups[g[0]].short, g.length - 1) : MD.groups[g[0]].short) : T('x.g.none'); };
const partners = (i, l) => { const { off, nb } = MD.adj(l), o = []; for (let k = off[i]; k < off[i + 1]; k++) o.push(nb[k]); return o.sort((a, b) => MD.deg(b, l) - MD.deg(a, l) || a - b); };
const geneChips = (L, most) => L.slice(0, most).map(i => ({ id: 'g:' + gene(i).sym, label: gene(i).sym, on: gene(i).sym === X.gene, act: () => pickGene(i) }));
const termLine = L => L.slice(0, 5).join(', ') + (L.length > 5 ? ' ' + T('x.g.andmore', L.length - 5) : '');
const fromWords = s => (s[0] === '#' ? T('x.l.fromGroup', MD.groups[+s.slice(1)].short) : T('x.l.fromGene', s));
// the groups that share most genes with group g
const alike = g => MD.groups.map((G, k) => [k, k === g ? 0 : MD.members[g].filter(i => gene(i).groups >> k & 1).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 4);
const PANES = {
  scenes: () => sceneRows(),
  diseases: () => {
    const g = X.grp, G = MD.groups[g], e = strandOf(g, X.endo), rows = [{ sub: T('x.d.sub', num(FACTS.known), FACTS.groups), lines: 3, gap: 14 },
      { chips: MD.groups.map((G, k) => ({ id: 'grp:' + k, label: G.short, col: G.col, on: k === g, act: () => pickGroup(k === g ? -1 : k, 0) })), px: 22, h: 48 }];
    if (!G) return rows.concat({ note: T('x.note'), room: 40, lines: 2 });
    rows.push({ title: G.name, px: 30, lh: 38 }, { stats: [[T('x.d.known'), num(MD.known[g].length)], [T('x.d.added'), num(MD.members[g].length - MD.known[g].length), T('x.d.added.more')], [T('x.d.where'), T('x.site.' + G.site)]] });
    if (e) rows.push({ head: T('x.d.genes', e.name) }, { chips: geneChips(e.genes, 24), px: 22, h: 46 }, { sub: T('x.d.terms', e.terms.slice(0, 4).map(t => (Array.isArray(t) ? t[0] : t)).join(', ')), lines: 3 });
    rows.push({ head: T('x.d.endo', G.endo.length) }, { list: MD.strands[g].map(s => ({ id: 'endo:' + s.c, sw: G.col, name: s.name, note: T('x.d.n', s.genes.length), on: s.c === X.endo, act: () => pickGroup(g, s.c === X.endo ? 0 : s.c) })), look: 'legend', h: 52, max: { page: 24, xr: 8 }, more: n => T('x.g.andmore', n) });
    rows.push({ head: T('x.d.alike') }, { chips: alike(g).map(([k, n]) => ({ id: 'grp2:' + k, label: `${MD.groups[k].short} ${n}`, col: MD.groups[k].col, act: () => pickGroup(k, 0) })), px: 22, h: 48 },
      { chips: [{ id: 'dwalk', label: T('x.walk'), act: () => { showTab('layers'); walkFrom('#' + g); } }, { id: 'dclear', label: T('x.clear'), act: clearAll }], px: 24, h: 52 }, { note: T('x.note'), room: 40, lines: 2 });
    return rows;
  },
  genes: () => {
    const i = ixOf(X.gene), rows = [{ search: T('x.g.search', num(MD.N)), label: T('x.g.search', num(MD.N)) }];
    if (i < 0) return rows.concat({ sub: PX.miss ? T('x.g.miss', PX.miss) : T('x.g.empty'), lines: 3, gap: 14 }, { chips: QUICK.filter(s => MD.ix.has(s)).map(s => ({ id: 'quick:' + s, label: s, act: () => pickGene(ixOf(s)) })), px: 23, h: 50 }, { note: T('x.note'), room: 40, lines: 2 });
    const gs = groupsOf(i), t = MD.terms(i), full = MD.layers.map((L, l) => l).filter(l => MD.deg(i, l)), m = partners(i, MD.L_MUSCLE), h = partners(i, MD.L_HEART);
    rows.push({ title: gene(i).sym, px: 36, lh: 44 }, { head: T('x.g.groups') }, { chips: gs.map(g => ({ id: 'gg:' + g, label: `${MD.groups[g].short} · ${isKnown(i, g) ? T('x.g.known') : T('x.g.added')}`, col: MD.groups[g].col, act: () => { showTab('diseases'); pickGroup(g, gene(i).endo[g]); } })), px: 21, h: 46 },
      { stats: [[T('x.g.layers'), num(full.length), T('x.g.of', FACTS.layersFull)], [T('x.g.muscle'), num(m.length)], [T('x.g.heart'), num(h.length)]] });
    if (m.length || h.length) rows.push({ head: T(m.length ? 'x.g.inMuscle' : 'x.g.inHeart') }, { chips: geneChips(m.length ? m : h, 12), px: 22, h: 46 });
    for (const [k, l] of [['x.g.go', t.go], ['x.g.kegg', t.kegg], ['x.g.hpo', t.hpo]]) if (l.length) rows.push({ head: T(k) }, { sub: termLine(l), lines: 3 });
    rows.push({ chips: [{ id: 'gwalk', label: T('x.walk'), act: () => { showTab('layers'); walkFrom(X.gene); } }, { id: 'gclear', label: T('x.clear'), act: clearAll }], px: 24, h: 52 }, { note: T('x.note'), room: 40, lines: 2 });
    return rows;
  },
  layers: () => {
    const off = new Set(X.off), all = KINDS.flatMap(fullOf), on = all.filter(l => !off.has(l)).length, rows = [{ sub: T('x.l.sub', on, all.length), lines: 3, gap: 14 },
      { chips: [{ id: 'allon', label: T('x.l.all'), on: on === all.length, act: () => setOff([]) }, { id: 'ten', label: T('x.l.ten'), act: tenFewer }], px: 23, h: 50 }];
    for (const k of KINDS) { const L = fullOf(k), n = ofKind(k).length, live = L.filter(l => !off.has(l));
      rows.push({ head: T('x.l.head', T('x.kind.' + k), n) });
      if (!L.length) { rows.push({ sub: T('x.l.bare'), lines: 1 }); continue; }
      rows.push({ chips: [{ id: 'kind:' + k, label: T('x.l.kind', live.length, L.length), col: KIND_COL[k], on: live.length > 0, act: () => setOff(live.length ? X.off.concat(live) : X.off.filter(l => !L.includes(l))) }], px: 22, h: 48 },
        { chips: L.map(l => ({ id: 'layer:' + l, label: `${MD.layers[l].name} ${num(MD.count[l])}`, on: !off.has(l), act: () => setOff(off.has(l) ? X.off.filter(x => x !== l) : X.off.concat(l)) })), only: 'page' }); }
    const g = X.grp >= 0 ? X.grp : MD.MUSCLE, from = ['#' + g].concat(X.gene ? [X.gene] : []);
    rows.push({ head: T('x.l.walk') }, { chips: from.map(s => ({ id: 'from:' + s, label: fromWords(s), on: X.walk === s, act: () => walkFrom(s) })).concat(X.walk ? [{ id: 'lclear', label: T('x.clear'), act: clearAll }] : []), px: 23, h: 50 });
    if (PX.job) rows.push({ sub: T('x.l.busy'), lines: 1 });
    else if (X.walk && !PX.top.length) rows.push({ sub: T('x.l.nowhere'), lines: 2 });
    else if (X.walk) { const top = PX.top.slice(0, FACTS.added), wg = X.walk[0] === '#' ? +X.walk.slice(1) : -1, mod = wg >= 0 ? new Set(MD.members[wg]) : null;
      if (mod) rows.push({ sub: T('x.l.kept', top.filter(i => mod.has(i)).length, top.length, MD.groups[wg].short), lines: 3 });
      rows.push({ head: T('x.l.top') }, { list: top.slice(0, 12).map((i, k) => ({ id: 'top:' + gene(i).sym, n: k + 1, name: gene(i).sym, line: lineOf(i), act: () => pickGene(i, true, false) })) }); }
    rows.push({ note: T('x.note'), room: 40, lines: 2 });
    return rows;
  },
};
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml~2 listHtml itemAttrs searchBox attachSuggest
CAM_ALIAS.arm = { sites: 'five' };   // (the five places from further off than the story's own view of that name: the loupes stand round the arm)
// params that pick something by number jump instead of easing through what lies between, and so does the heart's rate (the beat runs on the time: a rate
// that eases would race through beats)
const STEP = new Set(['twin_pick', 'twin_ga', 'twin_gb', 'twin_strand', 'heart_rate']); let twinOf = [-1, 0];

// ---------------------------------------------------------------- search --
// matches(q, limit): genes whose symbol is, or starts with, q, those in the most groups first; then those one of whose processes holds it
function matches(q, limit = 8) {
  q = String(q || '').trim().toUpperCase(); if (!q) return [];
  const a = [], b = [], c = [], low = q.toLowerCase(), w = i => groupsOf(i).length, by = (x, y) => w(y) - w(x) || x - y;
  for (let i = 0; i < MD.N; i++) { const s = gene(i).sym.toUpperCase(); if (s === q) a.push(i); else if (s.startsWith(q)) b.push(i); }
  if (a.length + b.length < limit && low.length > 3) for (let i = 0; i < MD.N && c.length < 40; i++) if (!a.includes(i) && !b.includes(i) && MD.terms(i).go.some(t => t.toLowerCase().includes(low))) c.push(i);
  return a.concat(b.sort(by), c.sort(by)).slice(0, limit);
}
const searchItem = i => [gene(i).sym, lineOf(i), ''];
const SEARCH_KEY = '/';
function searchPick(i, text) {
  if (i === null || i === undefined) { const m = matches(text, 1); i = m.length ? m[0] : -1; if (i < 0) { pickGene(-1, false); PX.miss = String(text); renderAll(); return; } }
  pickGene(i);
}
// --------------------------------------------------------------- actions --
// (ui false: a shared room's state arriving, no sound and no flight)
// what the stack is to show for all that is picked: a walk's visits first, then an endotype or a group, then a gene with its partners in the muscle's layer; null: nothing picked
function picked() {
  const i = ixOf(X.gene), g = X.grp, e = strandOf(g, X.endo), on = new Uint8Array(MD.LN).fill(1); for (const l of X.off) on[l] = 0;
  const all = { seeds: [], mod: [], heat: null, col: g >= 0 ? MD.groups[g].col : MD.colours.muscle, gene: i, layer: MD.L_MUSCLE, on };
  if (X.walk) { const w = X.walk[0] === '#' ? +X.walk.slice(1) : -1; return Object.assign(all, { seeds: w >= 0 ? MD.known[w] : [ixOf(X.walk)], heat: PX.heat, col: w >= 0 ? MD.groups[w].col : MD.colours.walker }); }
  if (g >= 0) return Object.assign(all, { seeds: MD.known[g].filter(j => !e || gene(j).endo[g] === X.endo), mod: e ? e.genes : MD.members[g] });
  if (i >= 0) { const m = partners(i, MD.L_MUSCLE); if (!m.length) all.layer = MD.L_HEART; return Object.assign(all, { seeds: [i], mod: [i].concat(m.length ? m : partners(i, MD.L_HEART)) }); }
  return X.off.length ? all : null;
}
let shown = null;
const lightUp = () => { shown = picked(); const a = api('stack'); if (a.show) a.show(shown); };
// (after exploreTargets' own: with something picked the stack shows all of it, whatever its controls say of the module and the walk)
function exploreMore(tg) {
  // the ropes: the group picked on the diseases tab beside the one most like it, or one endotype alone
  if (X.scene === 'twin' && X.grp >= 0) {
    const g = X.grp; if (twinOf[0] !== g) { const l = alike(g).find(e => e[0] !== g); twinOf = [g, l ? l[0] : g === MD.HEART ? MD.MUSCLE : MD.HEART]; }
    tg.twin_ga = g; tg.twin_gb = twinOf[1];
    if (X.endo) { tg.twin_strand = X.endo; tg.twin_open = 1; tg.twin_heart = tg.twin_shared = tg.twin_links = tg.twin_match = tg.twin_gold = 0; }
    return;
  }
  if (X.scene !== 'stack' || !shown) return;
  tg.stack_all = 1; tg.stack_seeds = shown.seeds.length ? 1 : 0; tg.stack_mod = shown.mod.length ? 1 : 0; tg.stack_worn = shown.heat ? 1 : 0; tg.stack_walk = 0; tg.stack_field = tg.stack_out = tg.stack_rope = 0;
}
function needStack() { if (X.scene !== 'stack') openScene('stack'); }
function pickGroup(g, c = 0, ui = true) { X.grp = g; X.endo = strandOf(g, c) ? c : 0; if (ui) { X.gene = ''; X.walk = ''; PX.miss = ''; stopWalk(); if (g >= 0) { if (X.scene !== 'twin') needStack(); sfxAct('pick', X.scene === 'twin' ? 'twin' : 'stack', X.scene === 'twin' ? 'rope' : 'row'); } } lightUp(); renderAll(); }
// (keep: the walk that found it stays)
function pickGene(i, ui = true, drop = true) { X.gene = isGene(i) ? gene(i).sym : ''; PX.miss = ''; if (ui) { if (drop) { X.grp = -1; X.endo = 0; X.walk = ''; stopWalk(); } if (isGene(i)) { needStack(); if (drop && X.tab !== 'genes') showTab('genes'); sfxAct('pick', 'stack', 'row'); } } lightUp(); renderAll(); }
function setOff(L, ui = true) { X.off = [...new Set(L)].filter(l => l >= 0 && l < MD.LN).sort((a, b) => a - b); if (ui) { needStack(); sfxAct('step', 'stack', 'row'); } if (X.walk) startWalk(); lightUp(); renderAll(); }
// ten of the layers still on, by lot: the lot is drawn here, by the hand that asked, and what it left out is what a room shares
function tenFewer() { const on = KINDS.flatMap(fullOf).filter(l => !X.off.includes(l)), out_ = []; for (let k = 0; k < 10 && on.length > 1; k++) out_.push(on.splice(Math.floor(Math.random() * on.length), 1)[0]); setOff(X.off.concat(out_)); }
function walkFrom(s, ui = true) { X.walk = s; if (ui) { needStack(); sfxAct('pulse', 'stack', 'seeds'); } if (s) startWalk(); else stopWalk(); lightUp(); renderAll(); }
function clearAll() { if (partLit) { api(partLit.of).show(-1); partLit = null; } X.gene = ''; X.grp = -1; X.endo = 0; X.off = []; PX.miss = ''; stopWalk(); X.walk = ''; lightUp(); renderAll(); }
// the walk's visits worked out a little a frame (sets/data.js, scoring), and shown when they are there
function stopWalk() { PX.job = null; PX.heat = null; PX.top = []; }
function startWalk() { stopWalk(); const w = X.walk[0] === '#' ? +X.walk.slice(1) : -1, on = Array.from({ length: MD.LN }, (_, l) => !X.off.includes(l)); PX.job = MD.scoring(w >= 0 ? MD.known[w] : [ixOf(X.walk)], MD.weights(w, on)); }
function walkOn() {
  if (!PX.job) return; const end = performance.now() + (XR.on ? 1.5 : 6); let r; do r = PX.job.next(); while (!r.done && performance.now() < end);
  if (r.done) { PX.job = null; PX.heat = r.value.heat; PX.top = r.value.top; PX.runs++; if (APP.mode === 'explore') lightUp(); renderAll(); }
}
// the story shows none of it: what was picked is put away while the story runs and comes back with explore mode (e7_app.js)
let lit = null;
function showPicked() {
  const on = APP.mode === 'explore'; if (on === lit) return; lit = on;
  if (on) lightUp(); else { if (api('stack').show) api('stack').show(null); if (partLit) { api(partLit.of).show(-1); partLit = null; } }
}
// ----------------------------------------------------------------- picks --
const partsOf = k => { const a = k !== 'stack' && GL.sets[k] && GL.sets[k].api ? api(k) : null; return a && a.pick && a.name ? a : null; };
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  if (X.scene === 'stack') { const a = api('stack'), i = a.pick ? a.pick(rc) : -1; return i >= 0 ? { gene: i } : null; }
  const a = partsOf(X.scene), i = a ? a.pick(rc) : -1; return i >= 0 ? { part: i, of: X.scene } : null;
}
function pickPos(p) { return !p ? null : p.of ? api(p.of).pos(p.part) : isGene(p.gene) ? api('stack').pos(p.gene) : null; }
const pickText = p => (p.of ? api(p.of).name(p.part) : [gene(p.gene).sym, lineOf(p.gene)]);
// (a part pressed is lit, pressed again put out: each person's own)
let partLit = null;
function choosePick(p) {
  if (!p) return; if (!p.of) { pickGene(p.gene, true, !X.walk); return; }
  const same = partLit && partLit.of === p.of && partLit.part === p.part; if (partLit) api(partLit.of).show(-1);
  partLit = same ? null : p; if (partLit) { api(p.of).show(p.part); sfxAct('pick', p.of, null); }
}
// the gene picked, by name, beside its thread in the stack (renderAll calls it)
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
  const i = ixOf(X.gene); if (i < 0 || X.scene !== 'stack' || !api('stack').pos) return;
  LBL.extra.push({ kind: 'extra', el: labelEl(`<b>${esc(X.gene)}</b>`, 'amb'), set: 'stack', at: () => api('stack').pos(i), o: -1, txt: [X.gene, '', 'amb'] });
}
