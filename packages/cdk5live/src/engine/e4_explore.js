// ================================================================ EXPLORE ==
// Explore mode, three tabs. Scenes: each scene (a set) with its own controls. Proteins: search any of the map's proteins, or point at one: its links grow, its partners and diseases as buttons.
// Diseases: a disease lights its proteins on the map, with what the data's authors counted for CDK5's partners (looked up, never worked out here).
// The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story
// and explore mode"), less the parts this story writes itself, named on its line.
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')], ['protein', T('tab.protein')], ['disease', T('tab.disease')]];
const isProt = p => Number.isInteger(p) && p >= 0 && p < CDATA.n, isTerm = j => Number.isInteger(j) && j >= 0 && j < CDATA.terms.length;
// the shared state beyond the tab, the scene and the controls: the protein picked and the disease lit (their numbers, -1 none)
const XDEF = {
  prot: { first: -1, kind: 'int', ok: p => p === -1 || isProt(p), set: (p, ui) => setProt(p, ui) },
  term: { first: -1, kind: 'int', ok: j => j === -1 || isTerm(j), set: (j, ui) => setTerm(j, ui) },
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const SOME = ['CDK5', 'CDK5R1', 'MAPT', 'NTRK2', 'NPAS4', 'APP', 'DPYSL2', 'CAPN1'], TPAGE = 10;
const byDeg = l => l.sort((a, b) => CDATA.deg(b) - CDATA.deg(a) || a - b);
const INFO = { p: -2, v: null };
function protInfo() {
  if (INFO.p === X.prot) return INFO.v; INFO.p = X.prot; if (!isProt(X.prot)) return (INFO.v = null); const p = X.prot, nb = byDeg(Array.from(CDATA.nb(p)).filter(q => q !== p)), tm = CDATA.termsOf(p).slice().sort((a, b) => CDATA.terms[a].n - CDATA.terms[b].n);
  return (INFO.v = { p, sym: CDATA.sym[p], nb, tm, own: p === CDATA.cdk5, linked: CDATA.linked(p, CDATA.cdk5) });
}
// the diseases: the brain's own first, then those more of CDK5's partners are tied to than chance would give; a page of them at a time (TP: this device's own)
const FIRST = [/^alzheimer/i, /^parkinson/i, /^amyotrophic/i, /^huntington/i, /^schizophrenia/i, /^bipolar/i, /^autism/i, /^epilepsy/i, /^lissencephaly/i, /^microcephaly/i], first = t => { const i = FIRST.findIndex(x => x.test(t.name)); return i < 0 ? 99 : i; };
const TERMS = CDATA.terms.map((t, j) => j).sort((i, j) => { const a = CDATA.terms[i], b = CDATA.terms[j]; return first(a) - first(b) || b.partners / Math.max(1, b.expP) - a.partners / Math.max(1, a.expP) || i - j; });
let TP = 0;
const orderRow = () => ({ head: T('m.order'), chips: () => [['0', T('m.job')], ['1', T('m.dis')]].map(([v, n]) => ({ id: 'order:' + v, label: n, on: ctlValue('map', ctlOf('map', 'order')) === v, act: () => setCtl('map', 'order', v) })) });
const PANES = {
  protein: () => {
    const v = protInfo(), rows = [{ search: { page: T('p.search'), xr: T('p.search.xr') }, label: T('p.search') }];
    if (!v) return [...rows, { sub: { page: T('p.sub', num(CDATA.n)), xr: T('p.sub.xr', num(CDATA.n)) } }, { head: T('p.some'), chips: () => SOME.map(s => CDATA.find(s)).filter(isProt).map(p => ({ id: 'prot:' + p, label: CDATA.sym[p], act: () => setProt(p, true) })) }, orderRow()];
    rows.push({ title: v.sym }, { stats: () => [[T('p.links'), num(v.nb.length), v.own ? '' : v.linked ? T('p.with') : T('p.without')], [T('p.dis'), num(v.tm.length), T(CDATA.dis(v.p) ? 'p.dis.in' : 'p.dis.none')]] });
    if (v.nb.length) rows.push({ head: T('p.partners'), chips: () => v.nb.slice(0, 10).map(p => ({ id: 'prot:' + p, label: CDATA.sym[p], on: false, col: p === CDATA.cdk5 ? '#3ee08f' : '#46d9ff', act: () => setProt(p, true) })) });
    if (v.tm.length) rows.push({ head: T('p.dis'), chips: () => v.tm.slice(0, 4).map(j => ({ id: 'term:' + j, label: cap(CDATA.terms[j].name), on: X.term === j, col: '#ffb43b', act: () => setTerm(X.term === j ? -1 : j, true) })) });
    rows.push(orderRow(), { chips: () => [...(v.own ? [] : [{ id: 'back', label: T('p.back'), act: () => setProt(CDATA.cdk5, true) }]), { id: 'let', label: T('p.clear'), act: () => setProt(-1, true) }], gap: 12 });
    if (v.nb.length > 400) rows.push({ note: T('p.most', 400), room: 24, lines: 2 });
    return rows;
  },
  disease: () => {
    const t = isTerm(X.term) ? CDATA.terms[X.term] : null, rows = [];
    if (!t) rows.push({ sub: { page: T('d.sub', num(CDATA.terms.length)), xr: T('d.sub', num(CDATA.terms.length)) } });
    else rows.push({ title: cap(t.name) }, { stats: () => [[T('d.n'), num(t.n), T('d.map')], [T('d.partners'), num(t.partners), T('d.chance', t.expP >= 10 ? num(Math.round(t.expP)) : t.expP.toFixed(1))]] });
    rows.push({ head: T(t ? 'd.other' : 'd.pick'), chips: () => [...TERMS.slice(TP * TPAGE, (TP + 1) * TPAGE).map(j => ({ id: 'term:' + j, label: cap(CDATA.terms[j].name), on: X.term === j, col: '#ffb43b', act: () => setTerm(X.term === j ? -1 : j, true) })), { id: 'more', label: T('d.more'), act: () => { TP = (TP + 1) % Math.ceil(TERMS.length / TPAGE); renderAll(); } }] }, orderRow());
    rows.push({ note: T('d.note'), room: 40, lines: 3 }); return rows;
  },
  scenes: () => [...sceneRows(), ...langRows()],
};
//#use @explore-std -openScene -STEP -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use searchBox attachSuggest statsHtml
// ---------------------------------------------------------------- search --
const nPart = p => { const k = CDATA.deg(p); return T(k === 1 ? 'p.n1' : 'p.n', num(k)); };
const searchItem = (i, side) => [CDATA.sym[i], i === CDATA.cdk5 ? '' : CDATA.linked(i, CDATA.cdk5) ? T('p.with') : '', nPart(i)];
const matches = (q, limit) => CDATA.search(q, limit);
function searchPick(i, text) { const p = i === null || i === undefined ? matches(text, 1)[0] : i; if (isProt(p)) setProt(p, true); }
const SEARCH_KEY = '/';
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['map_pick', 'map_term', 'map_links', 'map_grow']);
// (sound effects: a control changed)
function ctlSound(k, key, v) { if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else sfxAct('step', k, null); }
// what the picks add to the map's own controls: the picked one's links, which grow from the moment it was picked by hand (pickT; 0: shown at once), and
// the disease's proteins
let pickT = 0;
function exploreMore(tg, c) {
  swapStep(tg);
  if (X.scene !== 'map') return; const on = isProt(X.prot), te = isTerm(X.term);
  if (on) { tg.map_pick = X.prot; tg.map_links = clamp((performance.now() - pickT) / 2200, .004, 1); tg.map_dim = .8; } if (te) { tg.map_term = X.term; tg.map_park = 1; tg.map_dim = .8; if (!on) tg.map_links = 0; }
}
// Another scene: the one on show goes first, the camera moves in the dark and the new one comes with a short push in, as in the story (two at
// once would cut into each other). SWAP.on: the camera is still to come; SWAP.v: where to, if not the scene's own view
const SWAP = { on: false, v: null, a: SET_ORDER.map(k => [k, k + '_a']) };
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k; X.scene = k; X.t0 = performance.now(); if (fly && !same) { SWAP.on = true; SWAP.v = null; sfxAct('whoosh', k, null, { dur: .8 }); } renderAll();
}
function swapStep(tg) {
  let busy = false; for (let i = 0; i < SWAP.a.length; i++) { const [k, a] = SWAP.a[i]; if (k === X.scene || !(XS[a] > 0)) continue; if (XS[a] < .06) XS[a] = 0; else busy = true; }
  if (busy) { tg[X.scene + '_a'] = 0; return; } if (!SWAP.on) return;
  const vn = viewCam(X.scene) || 'default', v = SWAP.v || view(X.scene, vn), f = fitShift(X.scene, vn); SWAP.on = false; SWAP.v = null; orbit.cur = [v[0] - 7, v[1], v[2] * 1.13, v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
// (a flight that waits for the dark, if a scene is on its way)
const go = v => { if (SWAP.on) SWAP.v = v; else flyTo(v); };
// --------------------------------------------------------------- actions --
// (a pick from the panel turns the map so that the picked one comes to the front)
function face(p) { const M = api('map'); if (ctlValue('map', ctlOf('map', 'order')) === '1') { const q = M.land(p), far = Math.hypot(...q) > 1.1; go(far ? [Math.atan2(q[0], q[2]) * 57.3 + 24, 12, 3.6, 0, 0, 0] : [30, 14, 2.9, q[0] * .6, q[1] * .6, q[2] * .6]); } else go([M.az(p) + 34, clamp(8 + M.el(p) * .7, -55, 60), 3.7, 0, 0, 0]); }
function toMap() { if (X.scene !== 'map') openScene('map'); }
function setProt(p, ui, still) {
  p = isProt(p) ? p : -1; if (p === X.prot) return; X.prot = p; pickT = ui ? performance.now() : 0;
  if (ui) { if (p >= 0) sfxAct('clink', 'map', 'pick'); if (X.tab !== 'protein') showTab('protein'); toMap(); if (p >= 0 && !still) face(p); const q = $('#q'); if (q) q.value = p >= 0 ? CDATA.sym[p] : ''; }
  renderAll();
}
function setTerm(j, ui) { j = isTerm(j) ? j : -1; if (j === X.term) return; X.term = j; if (ui) { sfxAct('step', 'map', null); toMap(); } renderAll(); }
// (the two map tabs come with the map; the keyboard is put away with a change of tab)
function tabPicked(k) { XR.kbd.open = false; if (k !== 'scenes') toMap(); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at: a protein of the map, or null
function pickWith(rc) { if (APP.mode !== 'explore' || X.scene !== 'map' || !GL.sets.map || GL.sets.map.uA.value < .5) return null; const p = api('map').hit(rc); return p < 0 ? null : { p }; }
function pickPos(h) { return h ? api('map').at(h.p) : null; }
const pickText = h => [CDATA.sym[h.p], nPart(h.p)];
function choosePick(h) { if (h) setProt(h.p === X.prot ? -1 : h.p, true, true); }
const XR_PICK_SET = 'map';
// the picked one's name and its best linked partners'; a disease's best known proteins'
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; if (X.scene !== 'map') return;
  const M = api('map'), add = (p, sub, cls) => { const el = labelEl(`<b>${esc(CDATA.sym[p])}</b>${sub}`, cls); LBL.extra.push({ kind: 'extra', el, set: 'map', at: () => M.at(p), o: -1, txt: [CDATA.sym[p], sub, cls] }); }, v = protInfo();
  if (v) { add(v.p, '', v.own ? 'grn' : 'cyn'); v.nb.slice(0, 6).forEach(p => add(p, '', '')); if (v.linked && !v.nb.slice(0, 6).includes(CDATA.cdk5)) add(CDATA.cdk5, '', 'grn'); }
  if (isTerm(X.term)) byDeg(Array.from(CDATA.terms[X.term].genes)).slice(0, v ? 3 : 7).forEach(p => { if (!v || p !== v.p) add(p, '', 'amb'); });
}
