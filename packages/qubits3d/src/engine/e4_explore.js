// ================================================================ EXPLORE ==
// Explore mode, four tabs. Walk: a corner to start from and a walk to let go, as a wave, beside the ordinary one, or by the quick moves
// only. Bricks: the ten largest moves, taken out of the cube and put back, the walk changing with them. Pulses: the six gates of a round
// played by hand on the chip, the cube above it following. Scenes: every scene with its own controls. All of it is worked out here from the
// example network (QW, QMATH). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore
// mode"), less the parts this story writes itself, named on its line.
const SCENES = [
  ['cube', T('scene.cube'), T('scene.cube.about')],
  ['map', T('scene.map'), T('scene.map.about')],
  ['chip', T('scene.chip'), T('scene.chip.about')],
  ['fridge', T('scene.fridge'), T('scene.fridge.about')],
];
const TABS = ['walk', 'bricks', 'pulses', 'scenes'].map(k => [k, T('tab.' + k)]);
const GATES = QW.net(QW.DEFAULT).trotter.odd, GMAX = GATES.length * CUBE_ROUNDS;
// the shared state beyond the tab, the scene and the controls: the corner a walk starts from, whether it is running, its time, the
// bricks taken out (a bit each), the gates played
const XDEF = {
  start: { first: QW.START, kind: 'int', ok: i => i >= 0 && i < 8, set: (i, ui) => pickCorner(i, ui) },
  go: { first: 0, kind: 'int', ok: i => i === 0 || i === 1, set: (v, ui) => setGo(v, ui) },
  t: { first: 0, kind: 'num', num: { label: T('w.time'), min: 0, max: QW.TMAX, step: .05, text: v => v.toFixed(1) }, set: (v, ui) => setTime(v, ui) },
  out: { first: 0, kind: 'int', ok: i => i >= 0 && i < 1 << CUBE_NB, set: (v, ui) => setOut(v, ui) },
  gate: { first: 0, kind: 'int', ok: i => i >= 0 && i <= GMAX, set: (v, ui) => setGate(v, ui) },
};
// the shape of the shared state (the build records it in src/state-shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// this device's clocks: the walk's time while it runs (from X.t at t0), the gates' while they are played one after another
const RUN = { t0: 0, from: 0, t: 0, gate: 0, last: 0 }, PACE = 1.3;
const cubeNet = () => ctlValue('cube', ctlOf('cube', 'net')), cubeShow = () => ctlValue('cube', ctlOf('cube', 'show')), outs = () => { const o = []; for (let k = 0; k < CUBE_NB; k++) if (X.out >> k & 1) o.push(k); return o; };
const WM = QW.moment(), nowP = () => { const Z = api('cube').T(), S = cubeShow(); QW.at(S === 'keep' ? Z.kept : Z.wave, RUN.t, WM); return WM.p; };
const pct0 = v => Math.round(100 * v) + ' %', brickRow = () => { const A = QW.net(cubeNet()); return QMATH.order(A.c).slice(0, CUBE_NB).map(b => ({ b, name: QMATH.name(b, 3, { sub: true }), c: A.c.re[b], quick: A.kept.includes(b) })); };
const walkStats = () => { const p = nowP(); let m = 0; for (let c = 1; c < 8; c++) if (p[c] > p[m]) m = c; return [[T('w.here'), QW.bits(m), T('w.chance', Math.round(100 * p[m]))], [T('w.across'), QW.bits(7 - X.start), T('w.chance', Math.round(100 * p[7 - X.start]))]]; };
// how much of the cube is missing without the bricks taken out: the length of what is left out, over the cube's own
const missing = () => { const A = QW.net(cubeNet()), o = brickRow(); let a = 0, b = 0; for (let k = 0; k < A.c.re.length; k++) b += A.c.re[k] ** 2 + (A.c.im ? A.c.im[k] ** 2 : 0); for (const k of outs()) a += o[k].c ** 2; return Math.sqrt(a / b); };
const gateName = g => ({ RX: 'X', RZ: 'Z', RZZ: 'ZZ' })[g.type] + ' ' + g.qubits.map(q => 'q' + q).join(', '), degs = v => { const a = Math.abs(v * 180 / Math.PI); return a.toFixed(a < 9.95 ? 1 : 0); };
const pulseStats = () => { const n = X.gate, g = GATES[(n + GATES.length - 1) % GATES.length]; return [[T('p.one'), n ? gateName(g) : '–', n ? T('p.turn', degs(g.theta)) : ''], ['', String(n), n ? T('p.of', (n - 1) % GATES.length + 1, Math.ceil(n / GATES.length)) : '']]; };
const PANES = {
  walk: () => [{ sub: { page: T('w.sub'), xr: T('w.sub.xr') } }, { chips: () => [{ id: 'go:' + (X.go ? 0 : 1), label: X.go ? T('w.stop') : T('w.play'), on: !!X.go, act: () => setGo(X.go ? 0 : 1, true) }, { id: 'back', label: T('w.back'), act: () => { setGo(0); setTime(0, true); } }] }, { field: 't' }, { live: 'walk', stats: walkStats }, { ctl: ['cube', 'show'] }, { head: T('w.start'), chips: () => [...Array(8).keys()].map(c => ({ id: 'corner:' + c, label: QW.bits(c), on: X.start === c, act: () => pickCorner(c, true) })) }, { ctl: ['cube', 'net'] }, { note: T('w.note'), room: 40, lines: 4 }],
  bricks: () => { const o = brickRow(); return [{ sub: T('b.sub') }, { chips: () => o.map((q, k) => ({ id: 'brick:' + k, label: q.name + ' ' + (q.c < 0 ? '−' : '') + Math.abs(q.c).toFixed(2), on: !(X.out >> k & 1), act: () => setOut(X.out ^ 1 << k, true) })) }, { stats: () => [[T('b.left'), missing().toFixed(2), T('b.scale')]] }, { chips: () => [{ id: 'all', label: T('b.all'), act: () => setOut(0, true) }, { id: 'quick', label: T('b.quick'), act: () => setOut(o.reduce((s, q, k) => s | (q.quick ? 0 : 1 << k), 0), true) }, { id: 'go:' + (X.go ? 0 : 1), label: X.go ? T('w.stop') : T('w.play'), on: !!X.go, act: () => setGo(X.go ? 0 : 1, true) }] }, { note: T('b.note'), room: 40, lines: 4 }]; },
  pulses: () => [{ sub: T('p.sub') }, { chips: () => [{ id: 'g:1', label: T('p.one'), act: () => setGate(X.gate + 1, true) }, { id: 'g:6', label: T('p.round'), act: () => setGate(X.gate + GATES.length, true) }, { id: 'g:all', label: T('p.auto'), act: () => setGate(GMAX, true) }, { id: 'g:0', label: T('p.reset'), act: () => setGate(0, true) }] }, { stats: pulseStats }, { ctl: ['chip', 'view'] }, { note: T('p.note'), room: 40, lines: 3 }],
  scenes: () => [...sceneRows()],
};
//#use @explore-std -vOf -STEP -syncNums -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml
//#use vOf
const STEP = new Set(['cube_t', 'chip_t', 'cube_src', 'cube_pick', 'cube_sum', 'cube_looks', 'fridge_lit', 'fridge_pulse', 'map_walk', 'map_fan', 'map_mark']);
function ctlSound(k, key, v) { if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else sfxAct('step', k, null); }
function syncNums() {
  for (const k in NUM) { document.querySelectorAll(`[data-numv="${k}"]`).forEach(el => { el.textContent = NUM[k].text(numOf(k)); }); document.querySelectorAll(`input[data-num="${k}"]`).forEach(el => { if (document.activeElement !== el) el.value = sOf(NUM[k], numOf(k)); }); }
  document.querySelectorAll('[data-live="walk"]').forEach(el => { el.innerHTML = statsHtml(walkStats()); });
}
// what the panes add to a scene's targets: the clocks, the corner, the bricks taken out; the cube above the chip
function exploreMore(tg, c) {
  const n = performance.now(), dt = Math.min(.1, (n - RUN.last) / 1000); RUN.last = n;
  if (X.go) { RUN.t += dt * PACE; if (RUN.t >= QW.TMAX) { RUN.t = QW.TMAX; setGo(0); } if (n - RUN.t0 > 250) { RUN.t0 = n; X.t = Math.round(RUN.t * 20) / 20; syncNums(); } } else RUN.t += (X.t - RUN.t) * (1 - Math.exp(-dt * 8));
  const d = X.gate - RUN.gate; RUN.gate = d < 0 ? X.gate : Math.min(X.gate, RUN.gate + dt * (d > 7 ? 7 : .85));
  if (X.scene === 'cube') { const br = X.tab === 'bricks', two = !br && cubeShow() === 'both'; api('cube').choose(cubeNet(), X.start, outs()); tg.cube_t = RUN.t; tg.cube_parts = br ? 1 : 0; tg.cube_two = +two; if (RUN.two !== two) { if (RUN.two !== undefined && !br) flyTo(view('cube', two ? 'two' : 'default')); RUN.two = two; } }
  if (X.scene === 'chip') { api('cube').choose(QW.DEFAULT, QW.START, []); Object.assign(tg, { cube_a: 1, cube_two: 0, cube_keep: 0, cube_parts: 0, cube_small: 1, cube_src: 1, cube_wave: 1, cube_grow: 1, cube_t: RUN.gate, chip_t: RUN.gate, chip_on: 1, chip_play: d > 0 ? 1 : 0 }); }
  if (X.scene === 'fridge') tg.fridge_pulse = c.pulse === 'on' ? n / 1000 % 1000 + 2 : 0;
}
// --------------------------------------------------------------- actions --
function setGo(v, ui) { if (v === X.go) return; if (v) { if (X.t >= QW.TMAX) X.t = 0; RUN.t = X.t; } else X.t = Math.round(RUN.t * 20) / 20; X.go = v; if (ui) { sfxAct(v ? 'pick' : 'step', 'cube', 'middle'); if (X.scene !== 'cube') openScene('cube'); } renderAll(); }
function setTime(v, ui) { const t = clamp(Math.round(v * 20) / 20, 0, QW.TMAX); if (!Number.isFinite(t) || t === X.t) return; X.t = t; if (X.go) RUN.t = t; if (ui && X.scene !== 'cube') openScene('cube'); syncNums(); }
function pickCorner(i, ui) { if (i === X.start) return; X.start = i; X.t = 0; RUN.t = 0; if (ui) { sfxAct('pick', 'cube', 'c' + i); if (X.scene !== 'cube') openScene('cube'); } renderAll(); }
function setOut(v, ui) { if (v === X.out) return; const less = v > X.out; X.out = v; if (ui) { sfxAct(less ? 'drop' : 'snap', 'cube', 'middle'); if (X.scene !== 'cube') openScene('cube'); } renderAll(); }
function setGate(v, ui) { v = clamp(v, 0, GMAX); if (v === X.gate) return; if (ui && v > X.gate) sfxAct('pulse', 'chip', 'q0', { gain: .5 }); X.gate = v; if (ui && X.scene !== 'chip') openScene('chip'); renderAll(); }
// (a tab brings its scene with it)
function tabPicked(k) { const s = { walk: 'cube', bricks: 'cube', pulses: 'chip' }[k]; if (s && X.scene !== s) openScene(s); if (s === 'cube') flyTo(view('cube', k === 'bricks' ? 'parts' : cubeShow() === 'both' ? 'two' : 'default')); }
// ---------------------------------------------------------------- picking --
function pickWith(rc) { return APP.mode === 'explore' && GL.sets[X.scene] && X.scene === 'cube' ? api('cube').hit(rc) : null; }
function pickPos(h) { return h ? h.at : null; }
function pickText(h) { if (h.kind === 'brick') { const q = brickRow()[h.i]; return [q.name, (q.c < 0 ? '−' : '') + Math.abs(q.c).toFixed(2)]; } return [T('c.corner', QW.bits(h.i)), pct0(nowP()[h.i])]; }
function choosePick(h) { if (!h) return; if (h.kind === 'brick') setOut(X.out ^ 1 << h.i, true); else pickCorner(h.i, true); }
// the address at the corner a walk starts from, and at the one across
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
  const add = (set, at, b, rest, cls) => { const el = labelEl(`<b>${esc(b)}</b>${esc(rest)}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, rest, cls] }); };
  if (X.scene === 'cube') { const at = c => GL.sets.cube.anchors['c' + c]; add('cube', at(X.start), QW.bits(X.start), '', 'cyn'); add('cube', at(7 - X.start), QW.bits(7 - X.start), '', ''); if (X.tab === 'bricks') brickRow().forEach((q, k) => add('cube', GL.sets.cube.anchors['b' + k], q.name, '', '')); }
}
