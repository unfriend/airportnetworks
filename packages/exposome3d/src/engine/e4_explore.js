// ================================================================ EXPLORE ==
// Explore mode, three tabs, each described once (PANES: the page's pane and the headset's both come from it): Scenes, every set with its own controls and
// views; Find, one search for substances, genes and illnesses, and the card of what was found, each name on it a way on; Groups, the twenty largest groups of
// the network. What is picked is drawn by the hall (its place in the net or on the shelf) and by the web (what it touches). The rest is shared (@explore-std).
//
// What this file asks of a set (all of it optional):
//   api().show(V)        what is picked, null for nothing. V = { sub, ts: the web's drops it touches, ds: an illness's drops, grp }. How much of each shows is still
//                        the params' (web_mine, web_ill, hall_mine, hall_grp): exploreMore, below, sets them
//   api().pick(rc)       what a ray points at: a number, or -1;  .pos(i) its place in the set's frame;  .name(i) -> [bold, plain], what the tip says;
//                        .show(i) lights it, -1 none (a set other than the hall and the web, whose parts can name themselves)
const aboutOf = k => T('scene.' + k + '.about', num({ hall: FACTS.N, web: FACTS.P, europe: FACTS.countries }[k] || 0));
const SCENES = [
  ['table', T('scene.table'), aboutOf('table')],
  ['hall', T('scene.hall'), aboutOf('hall')],
  ['entry', T('scene.entry'), aboutOf('entry')],
  ['genome', T('scene.genome'), aboutOf('genome')],
  ['pair', T('scene.pair'), aboutOf('pair')],
  ['clot', T('scene.clot'), aboutOf('clot')],
  ['web', T('scene.web'), aboutOf('web')],
  ['airway', T('scene.airway'), aboutOf('airway')],
  ['europe', T('scene.europe'), aboutOf('europe')],
];
const TABS = [['scenes', T('tab.scenes')], ['find', T('tab.find')], ['groups', T('tab.groups')]];
const SB = () => EXPO.subs(), GN = () => EXPO.genes(), WB = () => EXPO.web(), DI = () => EXPO.more.dis, isSub = i => Number.isInteger(i) && i >= 0 && i < FACTS.N;
// the shared state beyond the tab, the scene and its controls: the substance, the gene, the illness and the group picked, by their numbers in the deposit's order (-1: none). A
// substance and an illness may be picked together: how close they are
const XDEF = {
  sub: { first: -1, kind: 'int', ok: v => v >= -1 && v < FACTS.N, set: i => pickSub(i, false) },
  gene: { first: -1, kind: 'int', ok: v => v >= -1 && v < FACTS.G, set: k => pickGene(k, false) },
  ill: { first: -1, kind: 'int', ok: v => v >= -1 && v < FACTS.diseases, set: d => pickIll(d, false) },
  grp: { first: -1, kind: 'int', ok: v => v >= -1 && v < EXPO.groups.length, set: g => pickGroup(g, false) },
};
const COLLAB_V = 6;
// each person's own: a search that found nothing
const PX = { miss: '' };
const QUICK = { sub: ['caffeine', 'bap', 'ozone', 'pill', 'limonene', 'endrin'], gene: ['ESR2', 'TNF', 'CASP3', 'F2'], ill: ['Asthma', 'Osteoporosis', 'Breast Neoplasms', 'Parkinson Disease'] };
const subName = i => SB().label[i], subLine = i => EXPO.fams[SB().fam[i]].name, geneName = k => GN().sym[k], illName = d => (DI() ? DI().name[d] : '');
// the web's drops a substance touches (its genes that are proteins of the map); a gene's drop, or -1
const onWeb = i => { const g = GN(), o = []; for (const k of g.of(i)) { const p = g.g2p[k]; if (p < FACTS.P) o.push(p); } return o; }, dropOf = k => { const p = k >= 0 ? GN().g2p[k] : 65535; return p < FACTS.P ? p : -1; };
const geneOfDrop = p => { const k = GN().ix.get(WB().sym[p]); return k === undefined ? -1 : k; };
const subChips = (L, id) => L.map(i => ({ id: id + i, label: subName(i), on: i === X.sub, act: () => pickSub(i) })), geneChips = (L, id) => L.map(k => ({ id: id + k, label: geneName(k), on: k === X.gene, act: () => pickGene(k) }));
// (a substance's proteins, the best connected first: the web's drops are in that order)
const known = i => onWeb(i).sort((a, b) => a - b).slice(0, 12).map(geneOfDrop).filter(k => k >= 0);
const PATT = ['ctl.web.p0', 'ctl.web.p1', 'ctl.web.p2', 'ctl.web.p3'];
const where = i => ({ chips: [['web', T('x.f.web')], ['net', T('x.f.net')]].filter(([k]) => (k === 'web' ? SB().nppi[i] > 0 : i < FACTS.NN)).map(([k, l]) => ({ id: 'go:' + k, label: l, on: k === 'web' ? X.scene === 'web' : X.scene === 'hall', act: () => { if (k === 'web') openScene('web'); else { setCtl('hall', 'view', 'net'); if (X.scene !== 'hall') openScene('hall'); } } })), px: 23, h: 50 });
const illList = (L, act) => ({ list: L.map(q => ({ id: act + (act === 'i:' ? q.d : q.s), sw: act === 'i:' ? '#ff4a34' : EXPO.colours.thread, name: act === 'i:' ? illName(q.d) : subName(q.s), note: num(q.cit), on: act === 'i:' ? q.d === X.ill : q.s === X.sub, act: () => (act === 'i:' ? pickIll(q.d, true, true) : pickSub(q.s, true, true)) })), look: 'legend', h: 50 });
const many = (k, n) => T(n === 1 ? k + '.one' : k, num(n));
const PANES = {
  scenes: () => sceneRows(),
  find: () => {
    const i = X.sub, k = X.gene, d = X.ill, rows = [{ search: T('x.f.search'), label: T('x.f.label', num(FACTS.N), num(FACTS.G), num(FACTS.diseases)) }], end = L => L.concat({ chips: [{ id: 'fclear', label: T('x.clear'), act: clearAll }], px: 24, h: 52 }, { note: T('x.note'), room: 40, lines: 3 });
    if (i < 0 && k < 0 && d < 0) {
      rows.push({ sub: PX.miss ? T('x.s.miss', PX.miss) : T('x.f.empty', num(FACTS.N)), lines: 3, gap: 14 }, { head: T('x.f.subs') }, { chips: subChips(QUICK.sub.map(n => EXPO.ids[n]), 'q:'), px: 23, h: 50 }, { head: T('x.f.genes') }, { chips: geneChips(QUICK.gene.map(n => GN().ix.get(n)).filter(n => n !== undefined), 'qg:'), px: 23, h: 50 });
      if (DI()) rows.push({ head: T('x.f.ills') }, { chips: QUICK.ill.map(n => DI().name.indexOf(n)).filter(n => n >= 0).map(n => ({ id: 'qi:' + n, label: illName(n), act: () => pickIll(n) })), px: 23, h: 50 });
      return rows.concat({ note: T('x.note'), room: 40, lines: 3 });
    }
    if (i >= 0 && d >= 0 && DI()) { const q = DI().pair(i, d); rows.push({ title: `${subName(i)} · ${illName(d)}`, px: 30, lh: 38 }, { sub: q ? T('x.f.close') : T('x.f.notclose'), lines: 3 }); if (q) rows.push({ stats: [[T('x.f.z'), q.z.toFixed(1), T('x.f.z.more')], [T('x.f.cit'), num(q.cit)]] }); }
    if (i >= 0) {
      const S = SB(), g = S.comm[i], pat = S.pat[i];
      if (d < 0) rows.push({ title: subName(i), px: 32, lh: 40 }, { sub: subLine(i) + '.' + (pat < 4 ? ' ' + T('x.f.hits', T(PATT[pat])) + '.' : ''), lines: 3 }, { stats: [[T('x.s.genes'), num(S.ngenes[i])], [T('x.s.links'), num(S.deg[i])], [T('x.s.ill'), num(S.near[i])]] });
      rows.push(where(i));
      if (d < 0) {
        const near = i < FACTS.NN ? S.partners(i, 8).map(q => q[0]) : []; if (near.length) rows.push({ head: T('x.f.like') }, { chips: subChips(near, 's:'), px: 22, h: 46 });
        const gs = known(i); if (gs.length) rows.push({ head: T('x.f.touches') }, { chips: geneChips(gs, 'g:'), px: 22, h: 46 });
        if (g < EXPO.groups.length) rows.push({ head: T('x.s.group') }, { chips: [{ id: 'grp:' + g, label: cap(EXPO.groups[g].label), col: EXPO.groups[g].col, act: () => pickGroup(g) }], px: 22, h: 48 });
      }
      if (DI()) { const L = DI().ofSub(i, 6); if (L.length) rows.push({ head: T('x.f.illsNear') }, illList(L, 'i:')); }
      return end(rows);
    }
    if (d >= 0) {
      if (!DI()) return end(rows); const L = DI().ofDis(d, 8); rows.push({ title: illName(d), px: 32, lh: 40 }, { stats: [[T('x.f.prots'), num(DI().genes(d).length)], [T('x.f.nearSubs'), num(DI().near[d])]] });
      if (L.length) rows.push({ head: T('x.f.nearest') }, illList(L, 's:')); return end(rows);
    }
    const p = dropOf(k), L = Array.from(GN().touching(k)).sort((a, b) => SB().deg[b] - SB().deg[a] || a - b); rows.push({ title: geneName(k), px: 36, lh: 44 }, { stats: [[T('x.f.touched'), num(GN().nsub[k])], [T('x.f.partners'), p >= 0 ? num(WB().deg[p]) : '–', p >= 0 ? '' : T('x.f.offweb')]] });
    if (L.length) rows.push({ head: T('x.f.by') }, { chips: subChips(L.slice(0, 16), 'gs:'), px: 22, h: 46 }); return end(rows);
  },
  groups: () => {
    const g = X.grp, G = EXPO.groups[g], S = SB(), rows = [{ sub: T('x.g.sub', EXPO.groups.length, num(FACTS.bigShare)), lines: 3, gap: 14 }];
    if (G) { const L = []; for (let i = 0; i < FACTS.NN; i++) if (S.comm[i] === g) L.push(i); L.sort((a, b) => S.ngenes[b] - S.ngenes[a] || a - b); rows.push({ title: cap(G.label), px: 30, lh: 38 }, { sub: T('x.g.n', num(L.length)), lines: 1 }, { head: T('x.g.best') }, { chips: subChips(L.slice(0, 12), 'gm:'), px: 22, h: 46 }, { chips: [{ id: 'gclear', label: T('x.clear'), act: clearAll }], px: 24, h: 52 }, { head: T('x.g.all') }); }
    rows.push({ list: EXPO.groups.map((q, j) => ({ id: 'grp:' + j, sw: q.col, name: cap(q.label), note: num(q.n), on: j === g, act: () => pickGroup(j === g ? -1 : j) })), look: 'legend', h: 52, max: { page: 24, xr: 10 }, more: n => T('x.g.more', n) }, { note: T('x.g.note'), room: 40, lines: 3 }); return rows;
  },
};
// (a control of the web's changed by hand puts away what was picked, or the picked would hide what was asked for: the shared setCtl calls this)
function ctlSound(k, key, v) { if (k === 'web' && key === 'show' && shown) { clear_(); lightUp(); } if (key === 'view') sfxAct('whoosh', k, null, { dur: 0.7, pitch: 1.1 }); else sfxAct('step', k, null); }
//#use @explore-std -ctlSound -STEP -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml~2 listHtml itemAttrs searchBox attachSuggest
const STEP = new Set();
// ---------------------------------------------------------------- search --
// one search for all three: a substance's number, a gene's + 100,000, an illness's + 200,000. The name itself first, then the names that begin so, then those that hold it;
// among equals a substance before a gene before an illness
const GEN = 100000, ILL = 200000;
function matches(q, limit = 8) {
  q = String(q || '').trim().toLowerCase(); if (!q) return []; const o = [], rank = n => (n === q ? 0 : n.startsWith(q) ? 1 : 2), g = GN();
  SB().find(q, limit).forEach((i, j) => o.push([rank(subName(i).toLowerCase()), j, i]));
  { const L = []; for (let k = 0; k < FACTS.G; k++) { const s = g.sym[k].toLowerCase(); if (s.startsWith(q)) L.push(k); } L.sort((a, b) => g.sym[a].length - g.sym[b].length || g.nsub[b] - g.nsub[a]).slice(0, limit).forEach((k, j) => o.push([rank(g.sym[k].toLowerCase()), j + .3, GEN + k])); }
  if (DI() && q.length > 2) DI().find(q, limit).forEach((d, j) => o.push([rank(illName(d).toLowerCase()), j + .6, ILL + d]));
  return o.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, limit).map(e => e[2]);
}
const searchItem = v => (v >= ILL ? [illName(v - ILL), many('x.f.illLine', DI().genes(v - ILL).length), T('x.f.ill')] : v >= GEN ? [geneName(v - GEN), many('x.f.geneLine', GN().nsub[v - GEN]), T('x.f.gene')] : [subName(v), T('x.s.line', num(SB().ngenes[v]), subLine(v)), T('x.f.sub')]);
const SEARCH_KEY = '/';
function searchPick(v, text) { if (v === null || v === undefined) { const m = matches(text, 1); if (!m.length) { clearAll(); PX.miss = String(text); renderAll(); return; } v = m[0]; } if (v >= ILL) pickIll(v - ILL); else if (v >= GEN) pickGene(v - GEN); else pickSub(v); }
// --------------------------------------------------------------- actions --
// (ui false: a shared room's state arriving, no sound and no flight; keep: the illness, or the substance, picked before stays, and the two are shown together)
let shown = null;
const clear_ = () => { X.sub = X.gene = X.ill = X.grp = -1; PX.miss = ''; };
function lightUp() {
  const i = X.sub, d = X.ill, dis = DI(), V = i >= 0 || (d >= 0 && dis) || X.grp >= 0 ? { sub: i, ts: i >= 0 ? onWeb(i) : [], ds: d >= 0 && dis ? Array.from(dis.genes(d)) : [], grp: X.grp } : null; shown = V;
  for (const k of ['web', 'hall', 'genome']) if (apiOf(k).show) apiOf(k).show(V); const p = dropOf(X.gene); if (p !== lightUp.drop) { lightUp.drop = p; if (p >= 0) apiOf('web').touch(p, 0); else apiOf('web').rest(); }
}
lightUp.drop = -1;
function pickSub(i, ui = true, keep = false) { const d = X.ill; if (ui) clear_(); X.sub = isSub(i) ? i : -1; if (ui && keep) X.ill = d; if (ui && X.sub >= 0) { if (X.scene !== 'hall' && X.scene !== 'web' || (X.scene === 'web' && !SB().nppi[i])) openScene(SB().nppi[i] ? 'web' : 'hall'); if (X.scene === 'hall' && ctlNow('hall', 'view') === 'cloud') setCtl('hall', 'view', i < FACTS.NN ? 'net' : 'wall'); if (X.tab !== 'find') showTab('find'); sfxAct('pick', X.scene, null); } lightUp(); renderAll(); }
function pickGene(k, ui = true) { if (ui) clear_(); X.gene = Number.isInteger(k) && k >= 0 && k < FACTS.G ? k : -1; if (ui && X.gene >= 0) { if (dropOf(k) >= 0 && X.scene !== 'web') openScene('web'); if (X.tab !== 'find') showTab('find'); sfxAct('ping', X.scene, null); if (dropOf(k) === lightUp.drop) lightUp.drop = -1; } lightUp(); renderAll(); }
function pickIll(d, ui = true, keep = false) { const i = X.sub; if (ui) clear_(); X.ill = d; if (ui && keep) X.sub = i; if (ui && d >= 0) { if (X.scene !== 'web') openScene('web'); if (X.tab !== 'find') showTab('find'); sfxAct('pick', 'web', null); } lightUp(); renderAll(); }
function pickGroup(g, ui = true) { if (ui) clear_(); X.grp = g; if (ui && g >= 0) { if (ctlNow('hall', 'view') !== 'net') setCtl('hall', 'view', 'net'); if (X.scene !== 'hall') openScene('hall'); if (X.tab !== 'groups') showTab('groups'); sfxAct('pick', 'hall', null); } lightUp(); renderAll(); }
function clearAll() { clear_(); if (partLit) { api(partLit.of).show(-1); partLit = null; } lightUp(); renderAll(); }
const apiOf = k => (GL.sets[k] && GL.sets[k].api ? api(k) : {}), ctlNow = (k, key) => { const c = (GL.sets[k].controls || []).find(e => e.key === key); return c ? ctlValue(k, c) : ''; };
// (after exploreTargets' own: what is picked is shown whatever the scene's controls say)
function exploreMore(tg) {
  if (!shown) return;
  if (X.scene === 'web') { tg.web_p0 = tg.web_p1 = tg.web_p2 = tg.web_p3 = tg.web_harm = tg.web_asthma = tg.web_ozone = tg.web_steps = 0; tg.web_mine = shown.sub >= 0 ? 1 : 0; tg.web_ill = shown.ds.length ? 1 : 0; }
  if (X.scene === 'hall') { tg.hall_mine = shown.sub >= 0 && (shown.sub < FACTS.NN || ctlNow('hall', 'view') !== 'net') ? 1 : 0; tg.hall_grp = shown.grp >= 0 ? 1 : 0; if (tg.hall_grp) tg.hall_comm = 1; }
}
// the story shows none of what was picked: it is put away while the story runs and comes back with explore mode (e7_app.js, every frame); the illnesses and the full names are
// fetched when explore mode first opens
let lit = null, all = false;
function showPicked() {
  const on = APP.mode === 'explore'; if (on && !all && EXPO.more.ask()) { all = true; lightUp(); renderAll(); }
  if (on === lit) return; lit = on; if (on) lightUp(); else { lightUp.drop = -1; apiOf('web').rest(); for (const k of ['web', 'hall', 'genome']) if (apiOf(k).show) apiOf(k).show(null); if (partLit) { api(partLit.of).show(-1); partLit = null; } }
}
// ----------------------------------------------------------------- picks --
const OWN = { hall: 'sub', web: 'drop' }, partsOf = k => { const a = !OWN[k] && GL.sets[k] && GL.sets[k].api ? api(k) : null; return a && a.pick && a.name ? a : null; };
function pickWith(rc) {
  if (APP.mode !== 'explore') return null; const k = X.scene;
  if (OWN[k]) { const i = api(k).pick(rc); return i >= 0 ? { [OWN[k]]: i, at: k } : null; }
  const a = partsOf(k), i = a ? a.pick(rc) : -1; return i >= 0 ? { part: i, of: k } : null;
}
function pickPos(p) { return !p ? null : p.of ? api(p.of).pos(p.part) : p.at === 'web' ? api('web').pos(p.drop) : api('hall').pos(p.sub); }
const pickText = p => (p.of ? api(p.of).name(p.part) : p.at === 'web' ? [WB().sym[p.drop], many('x.f.dropLine', WB().deg[p.drop])] : [subName(p.sub), T('x.s.line', num(SB().ngenes[p.sub]), subLine(p.sub))]);
// (a part pressed is lit, pressed again put out: each person's own)
let partLit = null;
function choosePick(p) {
  if (!p) return; if (p.at === 'web') { const k = geneOfDrop(p.drop); if (k >= 0) pickGene(k); return; } if (p.at === 'hall') { pickSub(p.sub); return; }
  const same = partLit && partLit.of === p.of && partLit.part === p.part; if (partLit) api(partLit.of).show(-1); partLit = same ? null : p; if (partLit) { api(p.of).show(p.part); sfxAct('pick', p.of, null); }
}
// the names of what is picked, beside it (renderAll calls it)
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; const add = (set, text, cls, at) => LBL.extra.push({ kind: 'extra', el: labelEl(`<b>${esc(text)}</b>`, cls), set, at, o: -1, txt: [text, '', cls] });
  if (X.scene === 'web') { const w = api('web'), p = dropOf(X.gene); if (X.sub >= 0) add('web', subName(X.sub), 'amb', () => [w.HANG[0] + .17, w.HANG[1] + .03, w.HANG[2]]); if (p >= 0) add('web', geneName(X.gene), 'amb', () => { const q = w.pos(p); return [q[0], q[1] + .05, q[2]]; }); if (X.ill >= 0 && w.mid.length) add('web', illName(X.ill), '', () => [w.mid[0], w.mid[1] - .1, w.mid[2]]); }
  if (X.scene === 'hall') { const h = api('hall'); if (X.sub >= 0) add('hall', subName(X.sub), 'amb', () => [h.ownAt[0], h.ownAt[1] + .2, h.ownAt[2]]); if (X.grp >= 0) { const m = h.mid(X.grp); add('hall', cap(EXPO.groups[X.grp].label), 'amb', () => [m[0], m[1] + .16, m[2]]); } }
}
