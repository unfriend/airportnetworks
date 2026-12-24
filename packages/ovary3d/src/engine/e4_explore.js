// ================================================================ EXPLORE ==
// Explore mode, three tabs over the story's own scenes. Fifty years: the ovary at any age from 20 to 70, its store at three moments, one kind lit. One month: a
// follicle's life on a dial, from inside or outside. The page: the slice as the readers see it, a kind's numbers, the forest's vote again. Each tab is
// described once (PANES: the page's pane and the headset's both come from it). The rest is shared (@explore-std, last).
const SCENES = [
  ['organ', T('scene.organ'), T('scene.organ.about')],
  ['egg', T('scene.egg'), T('scene.egg.about')],
  ['room', T('scene.room'), T('scene.room.about')],
  ['mark', T('scene.mark'), T('scene.mark.about')],
  ['page', T('scene.page'), T('scene.page.about')],
  ['grove', T('scene.grove'), T('scene.grove.about')],
];
const TABS = [['years', T('tab.years')], ['month', T('tab.month')], ['page', T('tab.page')]];
const KINDS5 = [...D3.KEYS, 'cyst'], STORES = ['birth', 'puberty', 'menopause'];
// the shared state beyond the tab, the scene and the scenes' controls: outcomes only
const XDEF = {
  age: { first: 20, kind: 'int', num: { label: T('y.age'), min: D3.facts.age0, max: D3.facts.age1, step: 1, col: '#f0b44c' }, set: (v, ui) => { X.age = v; if (ui) { X.store = ''; if (X.scene !== 'organ') openScene('organ'); } renderAll(); } },   // (how old the ovary is)
  store: { first: '', kind: 'str', ok: s => s === '' || STORES.includes(s), set: s => { X.store = s; renderAll(); } },   // (the store at one of three moments of a life; '': by age)
  kind: { first: '', kind: 'str', ok: s => s === '' || KINDS5.includes(s), set: s => { X.kind = s; renderAll(); } },   // (the kind lit, in the ovary and on the page)
  stage: { first: 0, kind: 'num', num: { label: T('m.dial'), min: 0, max: 5, step: .05, col: '#f0b44c', text: v => T('m.' + Math.round(v)) }, set: (v, ui) => { X.stage = v; if (ui) { X.look = ''; monthScene(true); } renderAll(); } },   // (0 resting, 1 growing, 2 ripe, 3 opening, 4 yellow, 5 white)
  look: { first: '', kind: 'str', ok: s => ['', 'in', 'egg', 'whole'].includes(s), set: s => { X.look = s; renderAll(); } },   // (One month: where you look from; '': where the dial is best seen)
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const kindChips = ks => ks.map(k => ({ id: 'kind:' + k, label: T('kn.' + k), on: X.kind === k, col: D3.col[k], act: () => pickKind(X.kind === k ? '' : k) }));
const PANES = {
  years: () => [
    { sub: T('y.sub') }, { field: 'age' },
    { head: T('y.store'), chips: () => STORES.map(s => ({ id: 'store:' + s, label: T('y.' + s), on: X.store === s, act: () => pickStore(X.store === s ? '' : s) })) },
    ...(X.store ? [{ sub: `${T('y.store.' + X.store)} ${T('y.store.note')}`, lines: 3 }] : []),
    { ctl: ['organ', 'view'], head: T('y.view') },
    { head: T('y.light'), chips: () => kindChips(D3.KEYS) },
    ...(X.store ? [] : [{ head: T('y.counts', X.age), stats: () => D3.KEYS.map(k => [T('kn.' + k), T('y.count', D3.count(k, 'rf', X.age), D3.count(k, 'seg', X.age)), '']) }]),
    { note: T('y.note'), room: 40, lines: 3 },
  ],
  month: () => [
    { sub: T('m.sub') }, { field: 'stage' },
    { chips: () => [0, 1, 2, 3, 4, 5].map(i => ({ id: 'stage:' + i, label: T('m.' + i), on: Math.round(X.stage) === i, act: () => { xSet('stage', i, true); sfxAct('step', X.scene, null); } })) },
    { sub: T(`m.${Math.round(X.stage)}.about`), lines: 3 },
    { head: T('m.where'), chips: () => [['in', 'm.in'], ['egg', 'm.egg'], ['whole', 'm.whole']].map(([k, w]) => ({ id: 'look:' + k, label: T(w), on: X.look === k, act: () => lookFrom(X.look === k ? '' : k) })) },
  ],
  page: () => {
    if (X.scene === 'grove') return [{ sub: T('p.forest.sub'), lines: 4 }, { chips: () => [{ id: 'again', label: T('p.again'), act: () => { voteT = performance.now(); voteWas = voteK; voteK = (voteK + 1) % 4; sfxAct('ping', 'grove', 'square'); } }, { id: 'back', label: T('p.back'), act: () => openScene('page') }] }];
    const k = X.kind && KD[X.kind], rows = [{ sub: T('p.sub'), lines: 3 }, { ctl: ['page', 'view'], head: T('p.view') }, ...(ctlShown('page', ctlOf('page', 'age')) ? [{ ctl: ['page', 'age'], head: T('p.age') }] : []), { head: T('p.kind'), chips: () => kindChips(KINDS5) }];
    if (k) rows.push({ title: T('kn.' + k.key), col: D3.col[k.key] }, { sub: T('k.' + k.key), lines: 3 }, { stats: () => kindStats(k) });
    const f = k && OD.checks.f1[k.key]; if (f && f.printed !== f.computed) rows.push({ note: T('p.f1.note', sc2(f.printed), sc2(f.computed)), room: 30, lines: 2 });
    rows.push({ chips: () => [{ id: 'forest', label: T('p.forest'), act: () => { voteT = performance.now(); voteWas = voteK; openScene('grove'); } }] }, { note: T('p.note'), room: 40, lines: 3 }); return rows;
  },
};
// a kind's numbers, all the study's: marked by hand, the two readers' scores, each one's trend with age, how far the two agree
function kindStats(k) {
  const o = []; if (k.annotated) o.push([T('p.marked'), num(k.annotated), T('p.labels')]);
  if (k.rf) o.push([T('p.rf'), T('p.f1', sc2(k.rf.f1)), T('p.pr', sc2(k.rf.precision), sc2(k.rf.recall))]);
  o.push([T('p.seg'), T('p.iou', sc2(k.iou)), T('p.iou.more')]);
  if (k.trend) o.push([T('p.trend'), T('p.r', rT(k.trend.rf.r), rT(k.trend.seg.r)), T('p.p', pT(k.trend.rf.p), pT(k.trend.seg.p))]);
  if (k.compare) o.push([T('p.agree'), T('p.agree.r', rT(k.compare.r)), T('p.agree.p', pT(k.compare.p))]);
  return o;
}
//#use @explore-std -openScene -STEP -exploreStep
//#use statsHtml
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['page_kind', 'grove_kind']);
// (the forest's vote, played again: this device's own clock, never shared)
let voteT = 0, voteK = 3, voteWas = 3;   // (the forest's vote: since when, and of which kind the square is: the next one each time it is played again)
// what the tab's fields ask of the scene on show, beyond its own controls
function exploreMore(tg) {
  swapStep(tg); const k = X.scene, st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, g = X.stage;
  if (k === 'organ' && X.tab === 'years') {
    const s = X.store; tg.organ_age = X.age; tg.organ_store = s ? D3.store[s] : D3.store.puberty; tg.organ_tags = s || ctlValue('organ', ctlOf('organ', 'view')) !== 'open' ? 0 : 1; if (s) tg.organ_open = 1;
    if (X.kind && X.kind !== 'cyst') tg['organ_kind_' + X.kind] = 1;
  } else if (k === 'organ') { tg.organ_age = 25; tg.organ_open = X.look === 'whole' ? 0 : 1; tg.organ_tube = X.look === 'whole' ? 1 : 0; tg.organ_ripe = g <= 2 ? g / 2 : Math.max(0, 1 - (g - 2)); }
  else if (k === 'room') { tg.room_thin = st(2.2, 2.7, g); tg.room_tear = st(2.6, 3, g); tg.room_out = .8 * st(2.6, 3.3, g); const v = viewNow('room'); if (v !== roomV) { roomV = v; if (!SWAP.on) flyTo(view('room', v)); } }
  else if (k === 'mark') { tg.mark_gold = st(3.5, 4, g); tg.mark_white = st(4.1, 5, g); tg.mark_diary = st(4.6, 5, g); }
  else if (k === 'page' && X.kind) { tg.page_kind = KINDS5.indexOf(X.kind); if (!tg.page_paint && !tg.page_net && !tg.page_solid) tg.page_rings = 1; }
  else if (k === 'grove') { const t = (performance.now() - voteT) / 1000; const u = t - .9; tg.grove_kind = u < 0 ? voteWas : voteK; tg.grove_in = clamp(u / 2.4, 0, 1); tg.grove_beads = clamp((u - 1.6) / 2.9, 0, 1); tg.grove_path = 4 * clamp((u - 4.4) / 4.8, 0, 1); tg.grove_climb = clamp((u - 9.2) / 1.9, 0, 1); tg.grove_vote = clamp((u - 10.7) / 2.8, 0, 1); }
}
// Another scene: the one on show goes first, the camera moves in the dark and the new one comes with a short push in (from The living neuron,
// packages/cdk5live: two at once would cut into each other). SWAP.on: the camera is still to come
const SWAP = { on: false, a: SET_ORDER.map(k => [k, k + '_a']) };
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k; X.scene = k; X.t0 = performance.now(); if (fly && !same) { SWAP.on = true; sfxAct('whoosh', k, null, { dur: .8 }); } renderAll();
}
let roomV = '';   // (the hall's view as it is: up to the opening as it opens)
const viewNow = k => (k === 'room' ? (X.stage > 2.6 ? 'tear' : 'default') : k === 'grove' ? 'square' : k === 'egg' ? 'all' : k === 'organ' && X.tab === 'month' && X.look === 'whole' ? 'whole' : k === 'organ' && X.tab === 'month' ? 'default' : k === 'mark' ? 'all' : viewCam(k) || 'default');
function swapStep(tg) {
  let busy = false; for (let i = 0; i < SWAP.a.length; i++) { const [k, a] = SWAP.a[i]; if (k === X.scene || !(XS[a] > 0)) continue; if (XS[a] < .06) XS[a] = 0; else busy = true; }
  if (busy) { tg[X.scene + '_a'] = 0; return; } if (!SWAP.on) return;
  const vn = viewNow(X.scene), v = view(X.scene, vn), f = fitShift(X.scene, vn); SWAP.on = false; const near = X.scene === 'grove' ? .3 : 1;   // (a shorter push in among the trees: a trunk stands further out)
  orbit.cur = [v[0] - 7 * near, v[1], v[2] * (1 + .13 * near), v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
// (a control's view, by name: closed and open share the ovary's own; the tube needs more room)
const CAM_VIEW = { organ: { open: 'default', closed: 'closed', whole: 'whole' } };
// --------------------------------------------------------------- actions --
function pickKind(k) { X.kind = k; sfxAct(k ? 'pick' : 'step', X.scene, null); renderAll(); }
function pickStore(s) { X.store = s; if (s) X.age = s === 'menopause' ? 51 : D3.facts.age0; if (X.scene !== 'organ') openScene('organ'); sfxAct('step', 'organ', null); renderAll(); }
// where One month is seen from: the ovary while the follicle sleeps and grows, the hall round it when ripe and as it opens, then what stays
function monthScene(fly) { const g = X.stage, k = X.look === 'egg' ? 'egg' : X.look === 'in' ? 'room' : X.look === 'whole' ? 'organ' : g < 2.15 ? 'organ' : g < 3.45 ? 'room' : 'mark'; if (X.scene !== k) openScene(k, fly); }
function lookFrom(k) { X.look = k; if (k === 'in' && (X.stage < 2 || X.stage > 3)) X.stage = 2; if (k === 'whole' && X.stage > 2) X.stage = 2; const was = X.scene; monthScene(true); if (was === X.scene) { flyTo(view(X.scene, viewNow(X.scene))); sfxAct('step', X.scene, null); } renderAll(); }
// (a tab brings its own scene)
function tabPicked(k) { if (k === 'years') openScene('organ'); else if (k === 'month') monthScene(true); else openScene('page'); }
// Explore mode opened from the story (engine/e7_app.js, init): the tab that goes with what is on show, its fields as the story has them, so that nothing in the pane
// stands beside a scene it cannot reach. The bench and the ring of people have no tab: the page and the ovary, which the story tells them for, come instead.
function exploreFrom() {
  const a = k => XS[k + '_a'] || 0, on = SET_ORDER.reduce((b, k) => (a(k) > a(b) ? k : b), X.scene), has = SCENES.some(s => s[0] === on);
  X.store = ''; X.kind = ''; X.look = ''; let tab = 'years', fly = !has;
  if (on === 'organ') { X.age = clamp(GL.sets.organ.api().age(), D3.facts.age0, D3.facts.age1); if (XS.organ_ripe > .05) { tab = 'month'; X.stage = Math.round(40 * XS.organ_ripe) / 20; if (XS.organ_open < .5) X.look = 'whole'; } }
  else if (on === 'egg') { tab = 'month'; X.stage = 2; X.look = 'egg'; }
  else if (on === 'room') { tab = 'month'; X.stage = XS.room_tear > .3 ? 3 : 2; }
  else if (on === 'mark') { tab = 'month'; X.stage = XS.mark_white > .4 || XS.mark_diary > .4 || XS.mark_last > .1 ? 5 : 4; flyTo(view('mark', 'all'), 2.6); }
  else if (on === 'page' || on === 'grove' || on === 'bench') tab = 'page';
  roomV = viewNow('room'); showTab(tab); if (fly) { X.scene = on; tabPicked(tab); } renderAll();
}
// how far a scene sways by itself (1: the engine's, some 24 degrees either way): less among the trees, where a trunk would come before the square, and before a flat page
const SWAY = { grove: .35, page: .5, room: .5 };
// a frame of explore mode's params, eased (the engine's part exploreStep; the sway by SWAY is this story's own)
function exploreStep(dt, now) {
  const tg = exploreTargets(now), k = 1 - Math.exp(-dt * 3.5);
  if (!DEFK.length) for (const n in DEF) DEFK.push(n);
  for (let i = 0; i < DEFK.length; i++) { const n = DEFK[i]; XS[n] = STEP.has(n) ? tg[n] : LOG.has(n) ? logMix(XS[n], tg[n], k) : Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k; }
  if (X.turn === 'on' && !orbit.to && !orbit.held && !GL.still && !HOST.room.placing()) { X.sway = (X.sway || 0) + dt; orbit.cur[0] += dt * 6 * (SWAY[X.scene] || 1) * Math.cos(X.sway * 0.25); }
  return XS;
}
