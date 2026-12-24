// ================================================================ EXPLORE ==
// Explore mode, two tabs. Protein: search one (or point at a bead), see where it lives and whom it can meet; its partners as
// buttons, its links by what this story says of them. Scene: the cell with the whole map at home (its rooms, its links), and the three
// close-ups. The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"),
// less the parts this story writes itself, named on its line: STEP, ctlSound and the four that pick.
// the scenes: [set, name, words]; each a set of build.mjs's list
const SCENES = ['cell', 'crowd', 'wall', 'pore'].map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['protein', T('tab.protein')], ['scenes', T('tab.scenes')]];
const PN = NETF.P, isProt = p => Number.isInteger(p) && p >= 0 && p < PN.N;
// the shared state beyond the tab, the scene and the controls: the protein picked (its number, -1 none), which of its links
const XDEF = {
  prot: { first: -1, kind: 'int', ok: p => p === -1 || isProt(p), set: (p, ui) => setProt(p, ui) },
  kind: { first: 'all', kind: 'str', in: ['all', '0', '1', '2'], set: (v, ui) => setKind(v, ui) },
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 2;
const SOME = ['GRB2', 'EGFR', 'TP53', 'RELA', 'BRCA1', 'HTT', 'APP', 'LMNA'];
// what is known of the picked one here: its homes, its links by verdict (0 share a room, 1 need a door, 2 hit a wall, 3 not judged), its partners
const INFO = { p: -2, v: null };
function protInfo() {
  if (INFO.p === X.prot) return INFO.v; INFO.p = X.prot; if (!isProt(X.prot)) return (INFO.v = null);
  const p = X.prot, F = FACTS, t = [[], [], [], []]; for (let e = 0; e < PN.E; e++) if (PN.la[e] === p || PN.lb[e] === p) { const q = PN.la[e] === p ? PN.lb[e] : PN.la[e]; if (q !== p) t[F.verdict[e] < 0 ? 3 : F.verdict[e]].push(q); }
  for (const l of t) l.sort((a, b) => F.deg[b] - F.deg[a] || a - b);
  return (INFO.v = { sym: PN.sym[p], homes: PN.places.map((n, k) => [n, k]).filter(([, k]) => PN.pl[p] >> k & 1), t, n: t.reduce((a, l) => a + l.length, 0) });
}
const partners = () => { const v = protInfo(); return !v ? [] : X.kind === 'all' ? [...v.t[2].slice(0, 3), ...v.t[1].slice(0, 4), ...v.t[0]].slice(0, 14) : v.t[+X.kind].slice(0, 14); };
const kindCol = p => { const v = protInfo(); return v.t[2].includes(p) ? KIND_CSS[2] : v.t[1].includes(p) ? KIND_CSS[1] : KIND_CSS[0]; };
const PANES = {
  protein: () => {
    const v = protInfo(), rows = [{ search: { page: T('p.search'), xr: T('p.search.xr') }, label: T('p.search') }];
    if (!v) return [...rows, { sub: { page: T('p.sub'), xr: T('p.sub.xr') } }, { head: T('p.some'), chips: () => SOME.map(s => FACTS.at(s)).filter(isProt).map(p => ({ id: 'prot:' + p, label: PN.sym[p], act: () => setProt(p, true) })) }, { note: T('p.note', num(FACTS.placed), num(FACTS.grey)), room: 40, lines: 3 }];
    rows.push({ title: v.sym });
    rows.push({ stats: () => [[T('p.home'), v.homes.length ? String(v.homes.length) : '–', v.homes.length ? v.homes.map(h => h[0].toLowerCase().replace('golgi', 'Golgi')).join(', ') : T('p.none')], [T('p.links'), num(v.n), v.t[3].length ? T('p.unjudged', num(v.t[3].length)) : '']] });
    if (v.n - v.t[3].length) rows.push({ head: T('p.can'), chips: () => [['all', T('k.all'), v.n - v.t[3].length], ['0', T('k.0'), v.t[0].length, KIND_CSS[0]], ['1', T('k.1'), v.t[1].length, KIND_CSS[1]], ['2', T('k.2'), v.t[2].length, KIND_CSS[2]]].filter(o => o[2]).map(([k, n, c, col]) => ({ id: 'kind:' + k, label: `${n} · ${num(c)}`, on: X.kind === k, col, act: () => setKind(k, true) })) },
      { head: T('p.partners'), chips: () => partners().map(p => ({ id: 'prot:' + p, label: PN.sym[p], col: kindCol(p), act: () => setProt(p, true) })) });
    rows.push({ chips: () => [{ id: 'let', label: T('p.clear'), act: () => setProt(-1, true) }], gap: 12 }, { note: T('p.judge'), room: 40, lines: 3 });
    return rows;
  },
  scenes: () => [...sceneRows()],
};
//#use @explore-std -STEP -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use searchBox attachSuggest statsHtml
// ---------------------------------------------------------------- search --
// proteins by their symbols: those that start with what is typed, the best connected first, then those that hold it
const nPart = p => T(FACTS.deg[p] === 1 ? 'p.n1' : 'p.n', num(FACTS.deg[p]));
const searchItem = (i, side) => [PN.sym[i], PN.pl[i] ? PN.places.filter((_, k) => PN.pl[i] >> k & 1).slice(0, 2).join(', ') : T('p.none.short'), nPart(i)];
function matches(q, limit) {
  q = String(q || '').trim().toUpperCase(); const a = [], b = []; if (!q) return a;
  for (let p = 0; p < PN.N; p++) { const j = PN.sym[p].toUpperCase().indexOf(q); if (j === 0) a.push(p); else if (j > 0) b.push(p); }
  const by = (x, y) => (PN.sym[y].toUpperCase() === q) - (PN.sym[x].toUpperCase() === q) || FACTS.deg[y] - FACTS.deg[x]; return a.sort(by).concat(b.sort(by)).slice(0, limit);
}
function searchPick(i, text) { const p = i === null || i === undefined ? matches(text, 1)[0] : i; if (isProt(p)) setProt(p, true); }
const SEARCH_KEY = '/';
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['net_pick', 'cell_at', 'net_fly', 'net_k', 'net_x', 'net_y', 'net_z', 'net_grow', 'net_lines', 'cell_zoom', 'crowd_zoom', 'wall_zoom', 'pore_zoom', 'wall_solo', 'net_pk']);
// (sound effects: a control changed)
function ctlSound(k, key, v) { if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else sfxAct('step', k, null); }
// over the cell the map at home, as what the scene's targets add (exploreMore): the links its control asks for, or the picked one's own,
// which grow from the moment it was picked by hand (pickT; 0: shown at once)
let pickT = 0;
function exploreMore(tg, c) {
  if (X.scene !== 'cell') return; const on = isProt(X.prot), l = on ? 'none' : ctlValue('cell', ctlOf('cell', 'links')), all = l === 'all';
  Object.assign(tg, { net_a: 1, net_fly: 1, net_grow: 1, net_lines: 0, net_pick: X.prot, net_pk: on ? clamp((performance.now() - pickT) / 1800, .004, 1) : 0, net_kind: X.kind === 'all' ? -1 : +X.kind, net_dim: on ? .86 : 0, net_ok: all || l === 'ok' ? 1 : 0, net_gate: all || l === 'door' ? 1 : 0, net_red: all || l === 'wall' ? 1 : 0, net_grey: on && !PN.pl[X.prot] ? 1 : .5 });
  tg.cell_dim = on ? .60 : l === 'none' ? 0 : .42; tg.cell_fine = ctlValue('cell', ctlOf('cell', 'view')) === 'wall' ? 1 : 0;   // (round fingers in a headset only where they are near)
}
// --------------------------------------------------------------- actions --
function setProt(p, ui) {
  p = isProt(p) ? p : -1; if (p === X.prot) return; X.prot = p; pickT = ui ? performance.now() : 0; if (ui) X.kind = 'all';
  if (ui) { if (p >= 0) sfxAct('clink', 'net', 'pick'); if (X.tab !== 'protein') showTab('protein'); if (X.scene !== 'cell') openScene('cell'); const q = $('#q'); if (q && p >= 0) q.value = PN.sym[p]; else if (q) q.value = ''; }
  renderAll();
}
function setKind(k, ui) { if (k === X.kind) return; X.kind = k; if (ui) sfxAct('step', 'cell', null); renderAll(); }
// (the Protein tab is about the cell: it comes with it; the keyboard is put away with a change of tab)
function tabPicked(k) { XR.kbd.open = false; if (k === 'protein' && X.scene !== 'cell') openScene('cell'); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at: { p, l }, a protein and which of its beads, or null
function pickWith(rc) {
  if (APP.mode !== 'explore' || X.scene !== 'cell' || !GL.sets.net || GL.sets.net.uA.value < .5) return null;
  const h = api('net').hit(rc); return h ? h : null;
}
function pickPos(h) { return h ? h.at : null; }
const pickText = h => [PN.sym[h.p], h.l < 0 ? T('p.none.short') : `${PN.places[PN.lPlace[h.l]]} · ${nPart(h.p)}`];
function choosePick(h) { if (h) setProt(h.p === X.prot ? -1 : h.p, true); }
const XR_PICK_SET = 'net';
// the picked one's name at each of its homes, its best known partners' at theirs
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; if (!isProt(X.prot) || X.scene !== 'cell') return;
  const N = api('net'), add = (l, p, html, cls) => { const el = labelEl(html, cls), b = el.querySelector('b').textContent; LBL.extra.push({ kind: 'extra', el, set: 'net', at: () => N.bead(l, p), o: -1, txt: [b, el.textContent.slice(b.length).trim(), cls] }); };
  const ls = N.locs(X.prot); if (!ls.length) add(-1, X.prot, `<b>${esc(PN.sym[X.prot])}</b>${T('p.none.short')}`, 'amb'); ls.slice(0, 4).forEach(l => add(l, X.prot, `<b>${esc(PN.sym[X.prot])}</b>${PN.places[PN.lPlace[l]].toLowerCase()}`, 'amb'));
  for (const [q, l] of N.meets(X.prot, X.kind === 'all' ? -1 : +X.kind, 5)) add(l, q, `<b>${esc(PN.sym[q])}</b>`, 'cyn');
}
