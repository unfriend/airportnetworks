// ================================================================ EXPLORE ==
// Explore mode, four tabs. Water: the land under a height of your own, with its lakes and islands counted, or the threads and the
// gold up to that height. Slides: one of the 123 tops, its diagnosis and what the computer said. Cells: any cell of the new slide,
// its score and label. Scenes: every scene with its own controls. Every number is looked up (TDATA) or counted from what is stored.
// The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"), less the
// parts this story writes itself, named on its line.
const SCENES = [
  ['block', T('scene.block'), T('scene.block.about')],
  ['slice', T('scene.slice'), T('scene.slice.about')],
  ['land', T('scene.land'), T('scene.land.about')],
  ['tops', T('scene.tops'), T('scene.tops.about')],
  ['scar', T('scene.scar'), T('scene.scar.about')],
];
const TABS = ['water', 'slides', 'cells', 'scenes'].map(k => [k, T('tab.' + k)]);
const NS = TDATA.D.labels.length, NC = TDATA.slide.n, PT = TDATA.D.patch;
// the shared state beyond the tab, the scene and the controls: the water's height (um), the slide and the cell picked (-1 none)
const XDEF = {
  r: { first: 13.49, kind: 'num', num: { label: T('w.level'), min: 1.5, max: 60, step: .01, log: true, text: v => v.toFixed(v < 10 ? 2 : 1) + ' µm' }, set: (v, ui) => setWater(v, ui) },
  slide: { first: -1, kind: 'int', ok: i => i >= -1 && i < NS, set: (i, ui) => pickSlide(i, ui) },
  cell: { first: -1, kind: 'int', ok: i => i >= -1 && i < NC, set: (i, ui) => pickCell(i, ui) },
};
// the shape of the shared state (the build records it in src/state-shape.json and refuses a changed shape under the same v)
const COLLAB_V = 2;
// one of the study's four heights picked is its stored height (its first, 4.081 um, is the very height at which two lakes join)
const waterR = r => { const s = PT.snaps.find(s => Math.abs(s - r) < .006); return s === undefined ? r : s; };
const lakes = r => TDATA.deaths(PT.h0, r) + 1, isles = r => TDATA.betti(PT.h1, r);
const waterStats = () => { const r = waterR(X.r); return [[T('w.lakes'), num(lakes(r)), T('w.cells', num(TDATA.patch.n))], [T('w.isles'), num(isles(r)), T('w.known')]]; };
const dx = v => (v ? T('s.ill') : T('s.well')), DX_COL = ['#5aa2ff', '#ff6a5e'], wrongs = () => TDATA.D.labels.map((v, i) => i).filter(i => TDATA.D.h1.held[i] !== TDATA.D.labels[i]);
const cellScore = i => (ctlValue('scar', ctlOf('scar', 'delta')) === '100' ? TDATA.slide.lo100 : TDATA.slide.lo50)[i], signed = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2);
const PANES = {
  water: () => [{ sub: T('w.sub') }, { field: 'r' }, { live: 'water', stats: waterStats }, { head: T('w.stops'), chips: () => PT.snaps.map((s, k) => ({ id: 'stop:' + k, label: s.toFixed(2) + ' µm', on: Math.abs(X.r - s) < .006, act: () => setWater(Math.round(s * 100) / 100, true) })) }, { ctl: ['land', 'look'] }, { note: T('w.note'), room: 40, lines: 5 }],
  slides: () => {
    const i = X.slide, rows = i < 0 ? [{ sub: { page: T('s.sub'), xr: T('s.sub.xr') } }] : [{ title: T('s.slide', i + 1), col: DX_COL[TDATA.D.labels[i]] }, { stats: () => [[T('s.is'), dx(TDATA.D.labels[i]), ''], [T('s.said'), dx(TDATA.D.h1.held[i]), T(TDATA.D.h1.held[i] === TDATA.D.labels[i] ? 's.right' : 's.wrong')]] }];
    rows.push({ chips: () => [{ id: 'go:-1', label: T('s.prev'), act: () => pickSlide((X.slide < 0 ? NS : X.slide + NS) - 1 - (X.slide > 0 ? NS : 0), true) }, { id: 'go:1', label: T('s.next'), act: () => pickSlide((X.slide + 1) % NS, true) }, ...(i < 0 ? [] : [{ id: 'let', label: T('s.clear'), act: () => pickSlide(-1, true) }])] });
    rows.push({ ctl: ['tops', 'sort'] }, { ctl: ['tops', 'mark'] }, { head: T('s.wrongs', num(wrongs().length)), chips: () => wrongs().map(k => ({ id: 'slide:' + k, label: String(k + 1), on: k === X.slide, col: DX_COL[TDATA.D.labels[k]], act: () => pickSlide(k === X.slide ? -1 : k, true) })) }, { note: T('s.note'), room: 40, lines: 4 }); return rows;
  },
  cells: () => {
    const i = X.cell, rows = [{ sub: { page: T('c.sub'), xr: T('c.sub.xr') } }];
    if (i >= 0) { const v = cellScore(i), R = ctlValue('scar', ctlOf('scar', 'delta')); rows.push({ title: T('c.cell', num(i + 1)), col: v !== v ? undefined : DX_COL[v > 0 ? 1 : 0] }, { stats: () => [v !== v ? [T('c.score'), T('c.none'), T('c.none.why')] : [T('c.score'), signed(v), T(v > 0 ? 'c.like.ill' : 'c.like.well')], [T('c.type'), TDATA.slide.types[TDATA.slide.type[i]], ''], [T('c.near', R), num(nearCells(i, +R)), '']] }); }
    rows.push({ chips: () => [{ id: 'cell:' + TDATA.D.slide.e.cell, label: T('c.story'), on: i === TDATA.D.slide.e.cell, act: () => pickCell(TDATA.D.slide.e.cell, true) }, ...(i < 0 ? [] : [{ id: 'let', label: T('s.clear'), act: () => pickCell(-1, true) }])] }, { ctl: ['scar', 'show'] }, { ctl: ['scar', 'delta'] }, { note: T('c.note'), room: 40, lines: 4 }); return rows;
  },
  scenes: () => [...sceneRows()],
};
//#use @explore-std -sOf -vOf -STEP -syncNums -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml
// the water's ruler: 1.5 to 60 um, each doubling as long as the next (as the study's own; a slider's 0 to 1000 along it)
const sOf = (o, v) => (o.log ? 1000 * TDATA.height(v) : v), vOf = (o, s) => (o.log ? TDATA.rOf(s / 1000) : s);
// params that pick something by number, or switch, jump to their new value instead of easing through the ones in between
const STEP = new Set(['tops_pick', 'scar_pick', 'land_tree', 'land_dry']);
// (sound effects: a control changed)
function ctlSound(k, key, v) { if (key === 'view' || key === 'look') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else sfxAct('step', k, null); }
// the page's readouts of a slider written again in place while it is dragged, and the counts under it
function syncNums() {
  for (const k in NUM) { document.querySelectorAll(`[data-numv="${k}"]`).forEach(el => { el.textContent = NUM[k].text(numOf(k)); }); document.querySelectorAll(`input[data-num="${k}"]`).forEach(el => { if (document.activeElement !== el) el.value = sOf(NUM[k], numOf(k)); }); }
  document.querySelectorAll('[data-live="water"]').forEach(el => { el.innerHTML = statsHtml(waterStats()); });
}
// how many cells stand within r um of cell i, itself left out (kept for the one asked last)
const NEARC = [-1, 0, 0]; function nearCells(i, r) { if (NEARC[0] !== i || NEARC[1] !== r) { const S = TDATA.slide; let c = -1; for (let j = 0; j < NC; j++) if (Math.hypot(S.x[j] - S.x[i], S.y[j] - S.y[i]) <= r) c++; NEARC[0] = i; NEARC[1] = r; NEARC[2] = c; } return NEARC[2]; }
// what the panes add to a scene's targets: the water's height, the slide or the cell picked
function exploreMore(tg, c) {
  if (X.scene === 'land' && X.viewOf !== c.look) { if (X.viewOf) flyTo(view('land', c.look === 'lives' ? 'tower' : camFor('land', c.view) || 'default')); X.viewOf = c.look; }
  if (X.scene === 'land') { const r = waterR(X.r), lives = c.look === 'lives', h = TDATA.height(r); Object.assign(tg, lives ? { land_r: 0, land_dry: 1, land_thin: 1, land_rule: 1, land_tree: 1, land_top: h, land_gold: h, land_line: 0 } : { land_r: r, land_dry: 0, land_thin: 0, land_rule: 0, land_tree: 0, land_top: 0, land_gold: 0, land_line: 1 }); }
  if (X.scene === 'tops') { tg.tops_pick = X.slide; tg.tops_dim = X.slide < 0 ? 0 : .8; }
  if (X.scene === 'scar') tg.scar_pick = X.cell;
}
// --------------------------------------------------------------- actions --
// the water's height: a step as it passes one of the study's four
function setWater(v, ui) {
  const r = clamp(Math.round(v * 100) / 100, 1.5, 60); if (!Number.isFinite(r) || r === X.r) return;
  if (ui) { PT.snaps.forEach((s, k) => { if (Math.min(X.r, r) <= s && s <= Math.max(X.r, r)) sfxAct('step', 'land', 'left', { pitch: Math.pow(2, k / 6) }); }); if (X.scene !== 'land') openScene('land'); }
  X.r = r; syncNums(); if (ui) document.querySelectorAll('[data-act="stop"]').forEach(b => { const on = Math.abs(X.r - PT.snaps[+b.dataset.v]) < .006; b.setAttribute('aria-pressed', String(on)); b.setAttribute('style', on ? 'background:var(--cyan);color:var(--panel-solid)' : ''); });
}
function pickSlide(i, ui) { if (i === X.slide) return; X.slide = i; if (ui) { if (i >= 0) sfxAct('clink', 'tops', 'middle'); if (X.scene !== 'tops') openScene('tops'); if (X.tab !== 'slides') showTab('slides'); } renderAll(); }
function pickCell(i, ui) { if (i === X.cell) return; X.cell = i; if (ui) { if (i >= 0) sfxAct('pick', 'scar', 'middle'); if (X.scene !== 'scar') openScene('scar'); if (X.tab !== 'cells') showTab('cells'); } renderAll(); }
// (a tab brings its scene with it)
function tabPicked(k) { const s = { water: 'land', slides: 'tops', cells: 'scar' }[k]; if (s && X.scene !== s) openScene(s); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at: the scene's own answer, or null
function pickWith(rc) {
  if (APP.mode !== 'explore' || !GL.sets[X.scene]) return null;
  if (X.scene === 'land') return ctlValue('land', ctlOf('land', 'look')) === 'land' ? api('land').hit(rc, waterR(X.r)) : null;
  return X.scene === 'tops' || X.scene === 'scar' ? api(X.scene).hit(rc) : null;
}
function pickPos(h) { return h ? h.at : null; }
function pickText(h) {
  if (X.scene === 'land') return h.wet ? [T('w.lake'), h.size === 1 ? T('w.of1') : T('w.of', num(h.size))] : [T('w.dry'), T('w.away', h.d.toFixed(1))];
  if (X.scene === 'tops') return [T('s.slide', h.i + 1), dx(TDATA.D.labels[h.i])];
  const v = cellScore(h.i); return [TDATA.slide.types[TDATA.slide.type[h.i]], v !== v ? T('c.none') : signed(v)];
}
function choosePick(h) { if (!h) return; if (X.scene === 'tops') pickSlide(h.i === X.slide ? -1 : h.i, true); else if (X.scene === 'scar') pickCell(h.i === X.cell ? -1 : h.i, true); }
// the picked one's name where it stands
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
  const add = (set, at, b, rest, cls) => { const el = labelEl(`<b>${esc(b)}</b>${esc(rest)}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, rest, cls] }); };
  if (X.scene === 'tops' && X.slide >= 0) { const i = X.slide; add('tops', () => api('tops').top(i), T('s.slide', i + 1), dx(TDATA.D.labels[i]), TDATA.D.labels[i] ? 'mag' : 'cyn'); }
  if (X.scene === 'scar' && X.cell >= 0) { const i = X.cell, v = cellScore(i); add('scar', () => api('scar').spot(i), v !== v ? T('c.none') : signed(v), TDATA.slide.types[TDATA.slide.type[i]], v > 0 ? 'mag' : 'cyn'); }
}
