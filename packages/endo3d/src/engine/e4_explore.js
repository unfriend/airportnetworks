// ================================================================ EXPLORE ==
// Explore mode, four tabs. Boughs: one of the twelve endotypes, on the tree or at home in the junction, with its genes. Roots: how far
// the seeds' roots reach, and in how many groups the seeds then stand; one seed alone. Message: a round across the gap, in health or with
// one thing missing. Scenes: every scene with its own controls. Every number is the study's (ED) or counted from it; the gap is a drawing and
// says so. The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"), less the parts
// this story writes itself, named on its line.
const SCENES = [
  ['garden', T('scene.garden'), T('scene.garden.about')],
  ['junction', T('scene.junction'), T('scene.junction.about')],
  ['gap', T('scene.gap'), T('scene.gap.about')],
];
const TABS = ['boughs', 'roots', 'message', 'scenes'].map(k => [k, T('tab.' + k)]);
const NE_ = ED.endo.length, NS_ = ED.seeds.length, CASES = ['well', 'mess', 'rec', 'enz'];
// the shared state beyond the tab, the scene and the controls: the endotype and the seed looked at (-1 none), how far the roots reach, what
// is missing in the gap, and how many messages have been sent (a new one plays on every device)
const XDEF = {
  e: { first: -1, kind: 'int', ok: i => i >= -1 && i < NE_, set: (i, ui) => pickBough(i, ui) },
  seed: { first: -1, kind: 'int', ok: i => i >= -1 && i < NS_, set: (i, ui) => pickSeed(i, ui) },
  k: { first: 20, kind: 'num', num: { label: T('r.reach'), min: 0, max: ED.F.hood, step: 1, text: v => T(v === 1 ? 'r.one' : 'r.many', num(v)) }, set: (v, ui) => setReach(v, ui) },
  miss: { first: 0, kind: 'int', ok: i => i >= 0 && i < CASES.length, set: (i, ui) => setCase(i, ui) },
  sent: { first: 0, kind: 'int', ok: i => i >= 0 && i < 1e6, set: (v, ui) => send(v, ui) },
};
// the shape of the shared state (the build records it in src/state-shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// this device's clocks: the message on its way (gap_go; 0 none), a walker's
const RUN = { last: 0, go: 0, walk: 0, tab: '' };
const bough = i => ED.endo[i], known = i => ED.seeds.filter(s => s.e === i).map(s => s.s), found = i => { const o = []; for (let g = 0; g < ED.mod; g++) if (ED.gene[g] === i && !ED.seedOf[g]) o.push(ED.names[g]); return o; };
const list = (a, n) => (a.length > n ? a.slice(0, n).join(', ') + ' ' + T('b.more', num(a.length - n)) : a.join(', '));
const rootStats = () => { const g = ED.meet(X.k); return [[T('r.groups'), num(g), T(g === 1 ? 'r.all' : 'r.of', num(NS_))]]; };
const gapStats = () => { const n = api('gap') ? api('gap').open(RUN.go) : 0; return [[T('m.open'), num(n), T('m.of', num(api('gap') ? api('gap').receptors : 0))]]; };
const PANES = {
  boughs: () => {
    const i = X.e, rows = [{ sub: { page: T('b.sub'), xr: T('b.sub.xr') } }, { chips: () => [{ id: 'at:garden', label: T('b.tree'), on: X.scene === 'garden', act: () => openScene('garden') }, { id: 'at:junction', label: T('b.home'), on: X.scene === 'junction', act: () => openScene('junction') }] }, { chips: () => ED.endo.map(e => ({ id: 'bough:' + e.id, label: String(e.id) + ' ' + e.name, on: e.id === X.e, col: e.col, act: () => pickBough(e.id === X.e ? -1 : e.id, true) })) }];
    if (i >= 0) { const s = known(i); rows.push({ title: bough(i).name, col: bough(i).col }, { stats: () => [[T('b.genes'), num(bough(i).n), ''], [T('b.known'), num(s.length), '']] }); if (s.length) rows.push({ note: T('b.seeds', list(s, 12)), lines: 3 }); rows.push({ note: T('b.found', list(found(i), 10)), lines: 4 }, { note: T('b.e' + i), lines: 4 }); }
    rows.push({ note: T('b.note'), room: 40, lines: 4 }); return rows;
  },
  roots: () => [{ sub: { page: T('r.sub'), xr: T('r.sub.xr') } }, { field: 'k' }, { live: 'roots', stats: rootStats }, { head: T('r.seeds'), chips: () => ED.seeds.map((s, i) => ({ id: 'seed:' + i, label: s.s, on: i === X.seed, act: () => pickSeed(i === X.seed ? -1 : i, true) })) }, { note: X.seed < 0 ? T('r.note') : ED.seeds[X.seed].name + '. ' + T('r.near', list([...ED.hood(ED.seeds[X.seed].gene)].slice(1, 7).map(g => ED.names[g]).filter(Boolean), 6)), room: 40, lines: 4 }],
  message: () => [{ sub: T('m.sub') }, { chips: () => CASES.map((c, i) => ({ id: 'case:' + i, label: T('m.' + c), on: i === X.miss, act: () => setCase(i, true) })) }, { chips: () => [{ id: 'send', label: T('m.send'), act: () => send(X.sent + 1, true) }] }, { live: 'gap', stats: gapStats }, { note: T('m.' + CASES[X.miss] + '.note'), lines: 4 }, { ctl: ['gap', 'view'] }, { note: T('m.note'), room: 40, lines: 3 }],
  scenes: () => [...sceneRows()],
};
//#use @explore-std -vOf -STEP -syncNums -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml
//#use vOf
// params that pick something by number, or are clocks, jump to their new value instead of easing through the ones in between
const STEP = new Set(['garden_one', 'garden_pick', 'garden_walk', 'junction_pick', 'gap_go', 'gap_ach', 'gap_pick', 'gap_hero', 'garden_step', 'garden_saw', 'garden_go']);
// (sound effects: a control changed)
function ctlSound(k, key, v) { if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else sfxAct('step', k, null); }
// the page's readouts of a slider written again in place while it is dragged, and the counts under it
function syncNums() {
  for (const k in NUM) { document.querySelectorAll(`[data-numv="${k}"]`).forEach(el => { el.textContent = NUM[k].text(numOf(k)); }); document.querySelectorAll(`input[data-num="${k}"]`).forEach(el => { if (document.activeElement !== el) el.value = sOf(NUM[k], numOf(k)); }); }
  for (const [k, f] of [['roots', rootStats], ['gap', gapStats]]) document.querySelectorAll(`[data-live="${k}"]`).forEach(el => { el.innerHTML = statsHtml(f()); });
}
// what the panes add to a scene's targets: the bough, the seed and its walker, the message on its way
function exploreMore(tg) {
  const n = performance.now(), dt = Math.min(.1, (n - RUN.last) / 1000), was = RUN.go; RUN.last = n;
  if (X.scene === 'garden') { const r = X.tab === 'roots'; RUN.walk = X.seed < 0 || !r ? 0 : (RUN.walk + dt) % 34; Object.assign(tg, { garden_seeds: 1, garden_see: r ? 1 : 0, garden_net: r ? .5 : 0, garden_tree: r ? 0 : 1, garden_join: r ? 0 : 1, garden_k: r ? X.k : 0, garden_cut: 13, garden_pick: X.e, garden_one: r ? X.seed : -1, garden_rest: 0, garden_step: 0, garden_no: 0, garden_saw: 0, garden_go: 0, garden_walk: RUN.walk }); if (RUN.tab !== (r ? 'r' : 't')) { if (RUN.tab) flyTo(view('garden', r ? 'roots' : 'default')); RUN.tab = r ? 'r' : 't'; } }
  if (X.scene === 'junction') Object.assign(tg, { junction_calm: X.tab === 'boughs' ? 1 : 0, junction_from: X.tab === 'boughs' ? 1 : 0, junction_home: 12, junction_pick: X.e });
  if (X.scene === 'gap') {
    if (RUN.go > 0) { RUN.go += dt * .82; if (RUN.go >= 10) RUN.go = 0; if (Math.floor(was * 6) !== Math.floor(RUN.go * 6)) syncNums(); }
    Object.assign(tg, { gap_hero: 0, gap_drug: 0, gap_go: RUN.go, gap_ach: X.miss === 1 ? .09 : 1, gap_rec: X.miss === 2 ? .14 : 1, gap_enz: X.miss === 3 ? 0 : 1 });
  }
}
// --------------------------------------------------------------- actions --
function pickBough(i, ui) { if (i === X.e) return; X.e = i; if (ui) { if (i >= 0) sfxAct('pick', X.scene, 'middle'); if (X.scene === 'gap') openScene('garden'); if (X.tab !== 'boughs') showTab('boughs'); } renderAll(); }
function pickSeed(i, ui) { if (i === X.seed) return; X.seed = i; RUN.walk = 0; if (ui) { if (i >= 0) sfxAct('pick', 'garden', 's' + i); if (X.scene !== 'garden') openScene('garden'); if (X.tab !== 'roots') showTab('roots'); flyTo(i < 0 ? view('garden', 'roots') : [orbit.cur[0], 8, 1.9, ...anchorOf('garden', 's' + i)]); } renderAll(); }
function setReach(v, ui) { const k = clamp(Math.round(v), 0, ED.F.hood); if (!Number.isFinite(k) || k === X.k) return; if (ui && ED.meet(k) !== ED.meet(X.k)) sfxAct('step', 'garden', 'soil', { pitch: 1.6 - .02 * Math.min(ED.meet(k), 35) }); X.k = k; if (ui && X.scene !== 'garden') openScene('garden'); syncNums(); }
function setCase(i, ui) { if (i === X.miss) return; X.miss = i; RUN.go = 0; if (ui) { sfxAct('step', 'gap', 'middle'); if (X.scene !== 'gap') openScene('gap'); } renderAll(); }
function send(v, ui) { if (v === X.sent) return; X.sent = v % 1e6; RUN.go = .01; if (ui) { sfxAct('pick', 'gap', 'bubble'); if (X.scene !== 'gap') openScene('gap'); } renderAll(); }
// (a tab brings its scene with it)
function tabPicked(k) { const s = { boughs: X.scene === 'junction' ? 'junction' : 'garden', roots: 'garden', message: 'gap' }[k]; if (s && X.scene !== s) openScene(s); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at: the scene's own answer, or null
function pickWith(rc) { return APP.mode === 'explore' && GL.sets[X.scene] ? api(X.scene).hit(rc, X.tab === 'roots') : null; }
function pickPos(h) { return h ? h.at : null; }
function pickText(h) { if (h.kind === 'mol') return [T('mol.' + h.mol), T('mol.' + h.mol + '.is')]; if (h.kind === 'seed') return [ED.seeds[h.i].s, ED.seeds[h.i].name]; return [ED.names[h.i], bough(ED.gene[h.i]).name + (ED.seedOf[h.i] ? ' · ' + T('b.isknown') : '')]; }
function choosePick(h) { if (!h || h.kind === 'mol') return; if (h.kind === 'seed') pickSeed(h.i === X.seed ? -1 : h.i, true); else { const e = ED.gene[h.i]; pickBough(e === X.e ? -1 : e, true); } }
// the name of the endotype looked at, on its bough or at its place; the seed's
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
  const add = (set, at, b, rest, cls) => { const el = labelEl(`<b>${esc(b)}</b>${esc(rest)}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, rest, cls] }); };
  if (X.scene === 'garden' && X.tab === 'roots' && X.seed >= 0) add('garden', GL.sets.garden.anchors['s' + X.seed], ED.seeds[X.seed].s, '', '');
  if (X.tab === 'boughs' && X.e >= 0 && (X.scene === 'garden' || X.scene === 'junction')) { const A = GL.sets[X.scene].anchors; add(X.scene, A['e' + X.e], bough(X.e).name, '', ''); }
}
