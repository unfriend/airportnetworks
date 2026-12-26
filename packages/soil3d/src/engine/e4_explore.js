// ================================================================ EXPLORE ==
// Explore mode: four views of the same one world, a tab each (src/SPEC.md, section 10).
//   field   the 24 plots from above or one of them from its lane: the day, which wheat, which feed, and what was measured (sets/samples.js holds it up; the leaves are the field's own)
//   down    the ladder of sizes as a lift, from the field to the enzyme: the story's own way (X.way, story seconds), so everything on it is what the story shows there
//   relay   a sketch: a hundred grains, and who runs or holds them up (sets/sketch.js)
//   crowd   the lights: how they hang and are coloured, one of them picked, the samples shuffled, whose links (sets/lights.js)
// down stands where the story stands. The other three have a place of their own (VIEW: where one looks, how wide, how steeply; TRIP.own carries it), which a drag turns, a pinch, the wheel or the stick widens
// (orbit, as in every story, but read as a turn over the ground: ownPose), and a story second whose hour, season and things they borrow. What they show otherwise is said in WANT.
// X holds outcomes alone (the room's state); PX is each device's own: where it has got to on the way there.
const SCENES = [['trip', T('scene.trip'), T('scene.trip.about')]];
const TABS = ['field', 'down', 'relay', 'crowd'].map(k => [k, T('tab.' + k)]);
const LIFT = [STOPS.field, STOPS.enzyme], WAY_FAST = 24, LIFT_GEAR = 3;   // (the lift's ends; how fast one travels, story seconds a second; how many tenfolds a tenfold by hand is: the whole way in some forty turns of the wheel)
const SHOW = ['green', 'no3', 'nh4', 'n2o', 'ph', 'water'], CT = SDATA.common, NT = SDATA.net, nodeOf = new Map(Array.from(NT.node, (c, i) => [c, i])), modOf = i => (nodeOf.has(i) ? NT.mod[nodeOf.get(i)] : 255);
const XDEF = {
  day: { first: 2, kind: 'int', ok: v => v >= 0 && v < TRIAL.DAYS.length }, show: { first: 'no3', kind: 'str', in: SHOW }, wheat: { first: 'both', kind: 'str', in: ['both', 'new', 'old'] }, feed: { first: 'all', kind: 'str', in: ['all', 'none', 'fed', 'brake'] }, plot: { first: -1, kind: 'int', ok: v => v >= -1 && v < 24 },
  way: { first: STOPS.field, kind: 'num', num: { label: T('x.size'), min: STOPS.field, max: Math.ceil(STOPS.cell), step: .01, log: true, text: v => wideText(v) }, set: v => { X.way = v; } },
  rain: { first: false, kind: 'bool' }, hold: { first: false, kind: 'bool' }, dcd: { first: false, kind: 'bool' }, spread: { first: true, kind: 'bool' },
  net: { first: false, kind: 'bool' }, tint: { first: 'kind', kind: 'str', in: ['kind', 'feed', 'two'] }, whose: { first: 'all', kind: 'str', in: ['all', 'new', 'old'] }, mix: { first: false, kind: 'bool' }, light: { first: -1, kind: 'int', ok: v => v >= -1 && v < CT.n },
};
const COLLAB_V = 2;
const wideText = v => T('x.wide', RULER.round(2 * Math.pow(10, TRIP.rawAt(v).lw)));

// ------------------------------------------------------------ what is said --
const LINE_K = ['new', 'old'], FEED_K = ['none', 'fed', 'brake'], WHEAT_C = ['#46d6b2', '#b7b09c'], SHOW_C = { no3: '#5b93ff', nh4: '#ffb347', n2o: '#c09bff', green: '#8ed15a', ph: '#e8c33a', water: '#9db7c9' };
const reading = (k, v) => (v === null || v === undefined || !Number.isFinite(v) ? T('x.none') : T('u.' + k, v.toFixed({ no3: v < 10 ? 1 : 0, nh4: v < 10 ? 1 : 0, n2o: 2, ph: 1, green: 0 }[k] ?? 0)));
// a measure of a plot on a sampling day (null: not taken), and a group's mean of it. Leaf green on day 70 is the slides', a mean only; on day 53 the slides show none and the data's date is an open question
const lower = s => s[0].toLowerCase() + s.slice(1);
const key_ = k => (k === 'green' ? 'chl' : k), valueAt = (k, p, d) => { const q = SDATA.ofPlot(p); if (k === 'water') { const v = SDATA.value(k, SDATA.slot(q.line, q.fert, d, q.rep)); return v === null || v === undefined ? null : 100 * v; } if (k === 'green' && d > 2) return null; const v = SDATA.value(key_(k), SDATA.slot(q.line, q.fert, d, q.rep)); return v === undefined ? null : v; };
const meanAt = (k, l, f, d) => { if (k === 'green' && d > 2) return d === 4 ? SDATA.chl70(f, l).v : null; const v = SDATA.meta(key_(k), l, f, d); return v.n ? (k === 'water' ? 100 : 1) * v.mean : null; };
const chosen = p => { const q = SDATA.ofPlot(p); return (X.wheat === 'both' || X.wheat === LINE_K[q.line]) && (X.feed === 'all' || X.feed === FEED_K[q.fert]); };
const pick1 = (k, list, words = v => T(`x.${k}.${v}`), also = () => {}) => list.map(v => ({ id: `${k}:${v}`, label: words(v), on: X[k] === v, act: () => { xPick(k, v); also(v); } }));
function xPick(k, v) { if (X[k] === v) return; X[k] = v; sfxAct('step', 'trip', null); renderAll(); }
const fieldRows = () => FEED_K.flatMap((f, fi) => { if (X.feed !== 'all' && X.feed !== f) return []; const [a, b] = [0, 1].map(l => reading(X.show, meanAt(X.show, l, fi, X.day))), one = X.wheat === 'old' ? b : a; return [[T('x.feed.' + f), one, X.wheat === 'both' && one !== T('x.none') ? T('x.other', b) : '', WHEAT_C[X.wheat === 'old' ? 1 : 0]]]; });
const lightWords = i => ({ name: cap(CT.name(i)), phy: SOIL_DATA.phyla.names[SDATA.cloud.phy[CT.idx[i]]], ans: !!TRIAL.kinds.fert[i], line: TRIAL.kinds.line.includes(i), mod: modOf(i) });
const ANSWER = i => { const w = lightWords(i); return w.line ? T('x.light.two') : T(w.ans ? 'x.light.yes' : 'x.light.no'); };
const place = v => Math.abs(X.way - v) < .3, alone = () => { if (X.light >= 0) { X.light = -1; renderAll(); } };   // (a light is let go when one asks about all of them)
const PANES = {
  field: () => [
    { sub: { page: T('x.field.page'), xr: T('x.field.xr') }, lines: 3 },
    { head: T('x.day'), chips: () => TRIAL.DAYS.map((d, i) => ({ id: 'day:' + i, label: String(d), on: X.day === i, act: () => xPick('day', i) })), px: 24, h: 54 },
    { head: T('x.show'), chips: () => pick1('show', SHOW).map(c => Object.assign(c, { col: c.on ? SHOW_C[c.id.slice(5)] : undefined })), px: 22, h: 52 },
    { title: () => T('x.means', T('x.show.' + X.show), TRIAL.DAYS[X.day]), col: SHOW_C[X.show], when: () => X.plot < 0 }, { stats: fieldRows, when: () => X.plot < 0 },
    { title: () => { const q = SDATA.ofPlot(X.plot); return T('x.plot', X.plot + 1); }, col: SHOW_C[X.show], when: () => X.plot >= 0 },
    { stats: () => { const q = SDATA.ofPlot(X.plot); return [[T('x.wheat'), T(`x.line.${LINE_K[q.line]}`), T(`x.feed.${FEED_K[q.fert]}`), WHEAT_C[q.line]], [T('x.show.' + X.show), reading(X.show, valueAt(X.show, X.plot, X.day)), T('x.onday', TRIAL.DAYS[X.day]), SHOW_C[X.show]]]; }, when: () => X.plot >= 0 },
    { chips: () => [{ id: 'above', label: T('x.above'), act: () => xPick('plot', -1) }], when: () => X.plot >= 0, px: 24, h: 54 },
    { head: T('x.wheat'), chips: () => pick1('wheat', ['both', 'new', 'old'], undefined, v => { if (X.plot >= 0 && !chosen(X.plot)) { X.plot = -1; renderAll(); } }), px: 22, h: 52 },
    { head: T('x.feed'), chips: () => pick1('feed', ['all', 'none', 'fed', 'brake'], undefined, v => { if (X.plot >= 0 && !chosen(X.plot)) { X.plot = -1; renderAll(); } }), px: 22, h: 52 },
    { note: () => T('x.note.' + X.show, T(X.plot < 0 ? 'x.four' : 'x.its')), room: 40, lines: 4 },
  ],
  down: () => [
    { sub: { page: T('x.down.page'), xr: T('x.down.xr') }, lines: 3 },
    { field: 'way' },
    { head: T('x.stops'), chips: () => ['field', 'grain', 'ground', 'pore', 'root', 'crumb', 'archaeon', 'enzyme'].map(k => ({ id: 'stop:' + k, label: T('ctl.' + k), on: place(STOPS[k]), act: () => liftTo(STOPS[k]) })), px: 23, h: 54 },
    { head: T('x.aside'), chips: () => [{ id: 'stop:cell', label: T('ctl.cell'), on: place(STOPS.cell), act: () => liftTo(STOPS.cell) }], px: 23, h: 54 },
    { note: T('x.down.note'), room: 40, lines: 3 },
  ],
  relay: () => [
    { sub: T('x.relay.about'), lines: 4 },
    { head: T('x.who'), chips: () => ['spread', 'rain', 'hold', 'dcd'].map(n => ({ id: 'who:' + n, label: T('x.' + n), on: X[n], act: () => xToggle(n) })), px: 24, h: 56 },
    { title: T('x.ends'), when: () => X.spread }, { stats: () => { const e = SKETCH.ends(X.rain, X.hold, X.dcd); return [[T('lbl.end.0'), String(e[0]), '', '#8ed15a'], [T('lbl.end.1'), String(e[1]), '', '#ffb347'], [T('lbl.end.2'), String(e[2]), '', '#c09bff'], [T('lbl.end.3'), String(e[3]), '', '#5b93ff']]; }, when: () => X.spread },
    { chips: () => [{ id: 'again', label: T('x.again'), act: () => { PX.run = 0; sfxAct('step', 'trip', null); } }], when: () => X.spread, px: 24, h: 54 },
    { sub: T('x.nothing'), when: () => !X.spread, lines: 3 },
    { note: T('x.relay.note'), room: 40, lines: 4 },
  ],
  crowd: () => [
    { sub: { page: T('x.crowd.page'), xr: T('x.crowd.xr') }, lines: 3 },
    { head: T('x.hang'), chips: () => [false, true].map(v => ({ id: 'net:' + (v ? 1 : 0), label: T('x.hang.' + (v ? 1 : 0)), on: X.net === v, act: () => { if (X.net === v) return; X.net = v; if (v && X.tint === 'two') X.tint = 'kind'; if (v && X.light >= 0 && !nodeOf.has(X.light)) X.light = -1; X.mix = false; sfxAct('whoosh', 'trip', null, { dur: .8 }); renderAll(); } })), px: 22, h: 52 },
    { head: T('x.tint'), chips: () => pick1('tint', X.net ? ['kind', 'feed'] : ['kind', 'feed', 'two'], v => T('x.tint.' + v + (v === 'kind' && X.net ? '.net' : '')), alone), px: 22, h: 52 },
    { head: T('x.whose'), chips: () => pick1('whose', ['all', 'new', 'old'], undefined, alone), when: () => X.net && !X.mix, px: 22, h: 52 },
    { chips: () => [{ id: 'mix', label: T(X.mix ? 'x.unmix' : 'x.mix'), on: X.mix, act: () => { X.mix = !X.mix; X.light = -1; sfxAct('whoosh', 'trip', null, { dur: 1.2 }); renderAll(); } }], when: () => X.net, px: 22, h: 52 },
    { sub: () => crowdSays(), lines: 5, when: () => X.light < 0 },
    { title: () => lightWords(X.light).name, col: '#ffe9c4', when: () => X.light >= 0 }, { sub: () => { const w = lightWords(X.light); return `${w.phy}. ${ANSWER(X.light)} ${w.mod < 6 ? T('x.light.group', w.mod + 1, num(NT.members(w.mod).length)) : T('x.light.alone')}`; }, when: () => X.light >= 0, lines: 6 },
    { chips: () => [{ id: 'let', label: T('x.let'), act: () => { X.light = -1; sfxAct('step', 'trip', null); renderAll(); } }], when: () => X.light >= 0, px: 24, h: 54 },
    { note: () => T(X.net ? 'x.crowd.note.net' : 'x.crowd.note'), room: 40, lines: 4 },
  ],
};
function crowdSays() {
  const F = FACTS, s = SOIL_DATA.net.splits.line; if (X.mix) return T('x.say.mix');
  if (X.net) return X.whose === 'all' ? T('x.say.net', num(F.nodes), num(F.links), num(LIGHTS.drawn())) : T('x.say.' + X.whose, num(s[X.whose === 'new' ? 0 : 1].keeps), num(F.links));
  return X.tint === 'feed' ? T('x.say.feed', num(F.byFert), num(F.common)) : X.tint === 'two' ? T('x.say.two', num(F.common)) : T('x.say.kind', num(F.kindsRound), num(F.drawn));
}
//#use @explore-std -pickWith -pickPos -pickText -choosePick -sOf -vOf -xToggle -X
//#use statsHtml~2
// (nothing turns by itself unless it is asked to: one points at plots and lights here)
const X = { tab: TABS[0][0], scene: SCENES[0][0], ctl: {}, t0: 0, turn: 'off', ...xFirst() };
// the lift's slider runs evenly down the powers of ten, not along the seconds: LIFTS, the first second at which the view is so narrow
const LIFTS = (() => { const n = 400, out = new Float64Array(n + 1), [a, b] = LIFT, z = v => TRIP.pose(v).lw, z0 = z(a), z1 = z(b); let v = a; for (let i = 0; i <= n; i++) { const want = z0 + (z1 - z0) * i / n; while (v < b && z(v) > want) v += .02; out[i] = Math.min(b, v); } out[n] = b; TRIP.own.n++; return { n, out, z0, z1 }; })();
const liftAt = u => { const x = clamp(u, 0, 1) * LIFTS.n, i = Math.min(LIFTS.n - 1, Math.floor(x)); return LIFTS.out[i] + (LIFTS.out[i + 1] - LIFTS.out[i]) * (x - i); }, liftOf = v => { let i = 0, j = LIFTS.n; while (j - i > 1) { const m = (i + j) >> 1; if (LIFTS.out[m] <= v) i = m; else j = m; } const a = LIFTS.out[i], b = LIFTS.out[j]; return (i + (b > a ? clamp((v - a) / (b - a), 0, 1) : 0)) / LIFTS.n; };
const sOf = (o, v) => (o === NUM.way ? Math.round(1000 * liftOf(v)) : v), vOf = (o, s) => (o === NUM.way ? liftAt(s / 1000) : +s);
function xToggle(n) { X[n] = !X[n]; sfxAct('step', 'trip', null); renderAll(); }
const goTo = v => { X.way = clamp(v, LIFT[0], LIFT[1]); }, liftBy = d => goTo(liftAt(liftOf(X.way) + d * LIFT_GEAR / (LIFTS.z0 - LIFTS.z1)));   // (d: tenfolds by hand)
function liftTo(v) { X.way = v; sfxAct('whoosh', 'trip', null, { dur: .8 }); renderAll(); }

// ----------------------------------------------------- where one stands --
// each view's own place: [what is looked at (metres), metres a view unit, how steeply down, which way], how far one may turn it and widen it; at: the moment of the story it borrows
const upright = () => !XR.on && !GL.wide && window.innerHeight > window.innerWidth;   // (a phone held upright: a narrow picture over the panel)
const VIEW = {
  field: { at: MARK.seeField, pose: () => (X.plot < 0 ? [[-.2, .6, -9.0], XR.on ? 9.6 : upright() ? 15.5 : GL.wide ? 11.6 : 8.6, 41, -6] : [[(WORLD.PLOTS[ixOf(X.plot)].x0 + WORLD.PLOTS[ixOf(X.plot)].x1) / 2, 1.25, (WORLD.PLOTS[ixOf(X.plot)].z0 + WORLD.PLOTS[ixOf(X.plot)].z1) / 2], 1.6, 18, -8]), low: () => (X.plot < 0 ? 22 : 17), high: 78, wide: () => (X.plot < 0 ? [.5, 1.5] : [.9, 2.2]) },
  relay: { at: MARK.seeRelay, pose: () => (upright() ? [[0, .10, 0], 1.6, 18, 12] : [[.05, .26, 0], 1.24, 18, 10]), low: () => 18, high: 34, turn: 24, wide: () => [.7, 1.05] },
  crowd: { at: MARK.seeCrowd, pose: () => (X.net ? (X.light >= 0 ? [[-.6, 3.4, -10.4], 5.4, 12, 67] : [[-.6, 4.8, -10.4], 4.3, -2.5, 67]) : X.light >= 0 && modOf(X.light) < 6 ? [[-1.2, 3.1, -10.2], 5.0, 11, 62] : [[-1.2, 4.0, -10.2], 3.6, -2, 62]), low: () => -14, high: 30, turn: 40, wide: () => [.85, 1.5] },
};
const ixOf = i => WORLD.PLOTS.findIndex(p => p.i === i), stands = k => !!VIEW[k], REST = [0, 0, 3.6, 0, 0, 0];
// PX: at, where this device is on the way; tab, the view it shows; dark: 0 to 1, the blink between two places that no flight joins; p, v: its own place (x, y, z, log10 of the width, down, round) and how fast it moves;
// over: what a view shows otherwise than the story, name -> [value, how much of it holds]; run: seconds since the hundred grains were thrown; day: since a light was picked
const PX = { at: -1, S: {}, sent: 0, tab: '', dark: 0, out: false, p: new Float64Array(6), v: new Float64Array(6), over: {}, run: 0, key: '', day: 0, light: -1, want: {}, veil: null, turned: '' };
const GOAL = new Float64Array(6);
function ownGoal(k, o) {
  const V = VIEW[k], [f, w, down, round] = V.pose(), c = orbit.cur, [a, b] = V.wide(), el = clamp(down + c[1], V.low(), V.high) - down; let az = c[0]; if (V.turn) { az = ((az + 180) % 360 + 360) % 360 - 180; az = clamp(az, -V.turn, V.turn); }
  const d = clamp(c[2] / 3.6, a, b); if (!orbit.to) { c[0] = az; c[1] = el; c[2] = 3.6 * d; c[3] = c[4] = c[5] = 0; } o[0] = f[0]; o[1] = f[1]; o[2] = f[2]; o[3] = Math.log10(w * d); o[4] = down + el; o[5] = round - az; return o;   // (the near side follows the hand)
}
function ownPut() { const O = TRIP.own, p = PX.p, a = p[4] * D2R / 2, b = p[5] * D2R / 2, x = Math.sin(a), c = Math.cos(a), y = Math.sin(b), d = Math.cos(b); O.u = 1; O.n++; O.f[0] = p[0]; O.f[1] = p[1]; O.f[2] = p[2]; O.lw = p[3]; O.q[0] = x * d; O.q[1] = c * y; O.q[2] = x * y; O.q[3] = c * d; }
// the camera of a view that stands by itself stays at rest: the world turns under it (engine/e7_app.js, frame)
const exploreView = () => (stands(PX.tab) ? REST : orbit.cur);
// a smooth way there with no start and no stop to feel; hand: at once, while one turns it
function glide(i, to, dt, T0) { const p = PX.p, v = PX.v, w = 2 / T0, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), c = p[i] - to, q = (v[i] + w * c) * dt; v[i] = (v[i] - w * q) * e; p[i] = to + (c + q) * e; }

// --------------------------------------------- what a view shows otherwise --
const WANT = {
  field(o) { o.field_day = TRIAL.DAYS[X.day]; o.field_marks = 1; o.trial_tape = 2; o.trial_feed = X.day ? 3 : 2; o.trial_open = 0; o.samples_up = X.show === 'green' ? 0 : 1; o.samples_names = X.plot < 0 ? 1 : 0; o.samples_tape = 1; },
  relay(o) { o.field_day = 24; o.field_marks = 0; o.trial_open = 0; o.trial_tape = 0; o.sky_rain = X.rain ? 1 : 0; if (X.rain) o.sky_hour = 1.1; o.sketch_on = X.spread ? 1 : 0; o.sketch_glow = X.hold ? 1 : 0; },
  crowd(o) { const l = X.light >= 0 && modOf(X.light) < 6; o.crowd_rise = 1; o.crowd_feed = X.tint === 'feed' ? 1 : 0; o.crowd_two = !X.net && X.tint === 'two' ? 2 : 0; o.crowd_net = X.net ? 1 : 0; o.crowd_mix = X.net && X.mix ? 1 : 0; o.crowd_days = 0; o.crowd_new = X.whose === 'new' ? 1 : 0; o.crowd_old = X.whose === 'old' ? 1 : 0; o.crowd_hold = X.light >= 0 ? 1 : 0; o.samples_fire = l ? 1 : 0; o.trial_tape = l ? 2 : 0; o.field_marks = 0; },
};
const SLOW = { field_day: 2.2, crowd_net: 1.1, crowd_mix: 1.0, crowd_feed: 1.1, crowd_two: 1.3, sky_rain: 1.6, sky_hour: 1.6 };
const ease = (a, b, k) => (Math.abs(b - a) < 1e-4 ? b : a + (b - a) * k);
const _seat = [0, 0, 0], _out = [0, 0, 0], JARS = Array.from({ length: 24 }, (e, i) => { const p = WORLD.PLOTS[ixOf(i)]; return [(p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2]; });
// what the jars, the fireflies and the names hold just now
function samplesStep(dt, now) {
  const A = SAMPLES, k = now ? 1 : 1 - Math.exp(-dt * 4), f = PX.tab === 'field', H = TRIAL.height(PX.over.field_day ? PX.over.field_day[0] : TRIAL.DAYS[X.day]); A.at = f ? X.plot : -1; A.size = ease(A.size, X.plot < 0 ? 1.9 : 1, k);
  A.keys.forEach((m, i) => { A.kind[i] = ease(A.kind[i], X.show === m ? 1 : 0, k); });
  // (no jar stands closer to the seat than half a metre of yours: measured from a headset's seat, on every device alike: 2.79 view units back from what is looked at; never from the head)
  const w = Math.pow(10, PX.p[3]), seat = stands(PX.tab) ? _seat : null, room = 1.1 * w + .75 * A.size; if (seat) { _out[2] = 2.79 * w; TRIP.back(TRIP.own.q, _out, seat); for (let c = 0; c < 3; c++) seat[c] += PX.p[c]; }
  for (let p = 0; p < 24; p++) { const v = valueAt(X.show, p, X.day), at = JARS[p], free = !f || !seat || Math.hypot(seat[0] - at[0], seat[1] - A.v[4 * p + 2] - .65 * A.size, seat[2] - at[1]) > room; if (X.show !== 'green') A.v[4 * p] = ease(A.v[4 * p], A.share(X.show, X.show === 'water' && v !== null ? v / 100 : v), k); A.v[4 * p + 1] = ease(A.v[4 * p + 1], free && chosen(p) && v !== null && X.show !== 'green' ? 1 : 0, k); A.v[4 * p + 2] = ease(A.v[4 * p + 2], H + .14, k); }
  for (let g = 0; g < 6; g++) { const l = g < 3 ? 0 : 1, fi = g % 3, m = meanAt(X.show, l, fi, X.day); if (f && A.key !== PX.key) A.words[g] = m === null ? ['', ''] : [reading(X.show, m), T('x.mean')]; A.show[g] = ease(A.show[g], f && X.plot < 0 && m !== null && (GL.wide || XR.on) && chosen(SDATA.plot(l, fi, 3)) ? 1 : 0, k); }
  if (f && X.plot >= 0) A.words[6] = [T('x.plot', X.plot + 1), reading(X.show, valueAt(X.show, X.plot, X.day))]; A.show[6] = ease(A.show[6], f && X.plot >= 0 ? 1 : 0, k);
  for (let i = 0; i < 3; i++) A.show[7 + i] = ease(A.show[7 + i], f && X.plot < 0 && (X.feed === 'all' || X.feed === FEED_K[i]) ? 1 : 0, k);
  // (a light picked: how its group does in every plot, one sampling day after the other, 1.8 s each)
  for (let p = 0; p < 24; p++) A.tape[p] = ease(A.tape[p], !f || chosen(p) ? 1 : 0, k);
  const m = X.light >= 0 ? modOf(X.light) : 255; if (X.light !== PX.light) { PX.light = X.light; PX.day = 0; } PX.day += dt; const d = Math.floor(PX.day / 1.8) % 5; if (m < 6) { const c = LIGHTS.tint[m]; for (let i = 0; i < 3; i++) A.tint[i] = c[i] * c[i] / 65025; }
  for (let p = 0; p < 24; p++) { const q = SDATA.ofPlot(p), s = m < 6 ? NT.score(m, SDATA.slot(q.line, q.fert, d, q.rep)) : null; A.fire[p] = ease(A.fire[p], s === null || s === undefined ? 0 : clamp(.5 + .45 * s, 0, 1), k); }
  if (m < 6) A.words[7] = [T('lbl.day', TRIAL.DAYS[d]), '']; A.show[10] = ease(A.show[10], m < 6 && PX.tab === 'crowd' ? 1 : 0, k); if (X.light >= 0) { const w = lightWords(X.light); A.words[8] = [w.name, '']; if (PX.tab === 'crowd') api('lights').at(X.light, A.spot[0]); } A.show[11] = ease(A.show[11], X.light >= 0 && PX.tab === 'crowd' ? 1 : 0, k);
  const two = PX.tab === 'crowd' && !X.net && X.tint === 'two'; TRIAL.kinds.line.forEach((c, i) => { if (two) { if (!A.words[9 + i][0]) A.words[9 + i] = [cap(CT.name(c)), '']; api('lights').at(c, A.spot[1 + i]); } A.show[12 + i] = ease(A.show[12 + i], two && PX.over.crowd_two[0] > (i ? 1.8 : 1.3) ? 1 : 0, k); });
}

// each frame of explore mode, after the hand has moved the view and before the camera is set: where one stands
function wayMove(dt) {
  if (!PX.veil) { PX.veil = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x05070b, side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false })); PX.veil.renderOrder = 2000; PX.veil.frustumCulled = false; PX.veil.visible = false; GL.scene.add(PX.veil); }
  if (PX.tab === '') { PX.tab = X.tab; if (stands(X.tab)) ownGoal(X.tab, PX.p); }
  const goal = stands(X.tab) ? VIEW[X.tab].at : X.way, apart = stands(PX.tab) !== stands(X.tab) || (!stands(X.tab) && (goal > LIFT[1] + 1) !== (PX.at > LIFT[1] + 1));
  PX.out = apart; if (apart && PX.dark >= 1) { PX.tab = X.tab; PX.at = goal; PX.jump = true; if (stands(X.tab)) { orbit.cur = REST.slice(); orbit.to = null; ownGoal(X.tab, PX.p); PX.v.fill(0); } else { orbit.cur = REST.slice(); orbit.to = null; TRIP.own.u = 0; TRIP.own.n++; } PX.out = false; }
  else if (!apart && PX.tab !== X.tab) { PX.tab = X.tab; flyTo(REST, .9); }
  PX.dark = clamp(PX.dark + (PX.out ? dt / .22 : -dt / .5), 0, 1); const ar = LOOK.o.ar; if (ar && PX.out) PX.dark = 1;
  PX.veil.visible = PX.dark > .002 && !ar; PX.veil.material.opacity = PX.dark * PX.dark * (3 - 2 * PX.dark); if (PX.veil.visible) { PX.veil.position.setFromMatrixPosition(GL.camera.matrixWorld); PX.veil.scale.setScalar(Math.max(1, 3 * GL.camera.near)); }
  if (stands(PX.tab)) {
    const spot = PX.tab === 'field' ? 'field' + X.plot : PX.tab + X.net + (X.light >= 0); if (PX.turned !== spot) { if (PX.turned && !PX.jump) flyTo(REST, .9); PX.turned = spot; }
    ownGoal(PX.tab, GOAL); const T0 = orbit.held || orbit.to ? .16 : .62, far = Math.abs(PX.p[3] - GOAL[3]) + Math.hypot(PX.p[0] - GOAL[0], PX.p[1] - GOAL[1], PX.p[2] - GOAL[2]) * Math.pow(10, -PX.p[3]) > .1; PX.p[5] += 360 * Math.round((GOAL[5] - PX.p[5]) / 360);
    for (let i = 0; i < 6; i++) glide(i, GOAL[i], dt, far ? .62 : i > 2 ? T0 * .6 : T0); ownPut();
  } else {
    if (!orbit.to && Math.abs(orbit.cur[2] - 3.6) > 1e-4) { if (PX.at < LIFT[1] + 1) liftBy((XR.on ? .4 : 1) * Math.log10(3.6 / orbit.cur[2])); orbit.cur[2] = 3.6; }   // (a stick held in a headset pulls slower)
    const n = performance.now(); if (PX.told !== X.way && n - PX.sent > 120) { PX.sent = n; PX.told = X.way; syncNums(); placesOn(); }
  }
}
// ... and before the world is laid (engine/e7_app.js): every param as the story has it there, but what the view shows otherwise
function wayStep(S, dt) {
  const goal = stands(PX.tab) ? VIEW[PX.tab].at : X.way, d = goal - PX.at, now = PX.jump; if (!PX.out) PX.at = Math.abs(d) < .002 ? goal : PX.at + Math.sign(d) * Math.min(Math.abs(d) * 2.6, WAY_FAST) * dt;
  const P = storyState(PX.at, PX.S); for (const n of DEFK) S[n] = P[n];
  const W = PX.want, O = PX.over; for (const n in W) W[n] = undefined; if (WANT[PX.tab]) WANT[PX.tab](W);
  for (const n in W) { const w = W[n], o = O[n] || (O[n] = [P[n] || 0, 0]), k = now ? 1 : 1 - Math.exp(-dt * (SLOW[n] || 3)); if (w !== undefined) { if (o[1] === 0) o[0] = P[n] || 0; o[0] = ease(o[0], w, k); o[1] = 1; } else o[1] = o[1] < .004 || now ? 0 : o[1] * (1 - k); if (o[1] > 0) S[n] = (P[n] || 0) + (o[0] - (P[n] || 0)) * o[1]; }
  // (what picks by number jumps)
  const run = [X.spread, X.rain, X.hold, X.dcd].join(); if (PX.tab === 'relay') { if (PX.last !== run || now) { PX.last = run; PX.run = 0; } PX.run += dt; } S.sketch_run = PX.run; S.sketch_rain = +X.rain; S.sketch_hold = +X.hold; S.sketch_dcd = +X.dcd; if (X.light >= 0) PX.shown = X.light; S.crowd_pick = PX.shown === undefined ? -1 : PX.shown;
  TRIP.wide = stands(PX.tab) ? -1 : 3; const key = [X.show, X.day].join(); PX.key = key; samplesStep(dt, now); if (PX.tab === 'field') SAMPLES.key = key; PX.jump = false;
}
// the story takes over again
function wayLeave() { if (!TRIP.own.u && !TRIP.wide && PX.tab === '') return; TRIP.own.u = 0; TRIP.own.n++; TRIP.wide = 0; SAMPLES.show.fill(0); SAMPLES.fire.fill(0); PX.tab = ''; PX.dark = 0; PX.turned = ''; if (PX.veil) PX.veil.visible = false; }
function wayEnter() { const f = APP.enterExplore; APP.enterExplore = function () { if (APP.mode !== 'explore') exploreFrom(storyT(APP.t)); return f.call(APP); }; }
// explore mode opens on what the story shows: its view, and from there on by itself
function exploreFrom(ts) {
  const k = ts >= MARK.night && ts < MARK.light + 4 ? 'crowd' : ts >= MARK.dig && ts < MARK.jars ? 'relay' : ts >= MARK.trial && ts < MARK.night ? 'field' : ts < STOPS.enzyme + 4 && ts > LIFT[0] + 6 ? 'down' : 'field'; X.tab = k; X.way = k === 'down' ? clamp(ts, ...LIFT) : STOPS.field; if (k === 'crowd') { X.net = ts > MARK.hang; X.light = -1; X.mix = false; }
  PX.at = ts; PX.over = {}; PX.jump = false; PX.turned = ''; PX.dark = 0; PX.run = 0; PX.last = undefined; PX.v.fill(0);
  const P = TRIP.pose(ts), q = P.q, near = k !== 'down' && ts >= MARK.trial && ts < MARK.light + 4; if (near) { PX.tab = k; PX.p[0] = P.h[0]; PX.p[1] = P.h[1]; PX.p[2] = P.h[2]; PX.p[3] = P.lw; PX.p[4] = 2 * Math.atan2(q[0], q[3]) / D2R; PX.p[5] = 2 * Math.atan2(q[1], q[3]) / D2R; } else PX.tab = 'down';
  if (typeof showTab === 'function' && $('#pane-' + k)) showTab(k);
}
// (the places' chips follow the lift between two renders, in place)
function placesOn() { document.querySelectorAll('#pane-down [data-act="stop"]').forEach(b => { const on = place(STOPS[b.dataset.v]); b.setAttribute('aria-pressed', String(on)); b.style.background = on ? 'var(--cyan)' : ''; b.style.color = on ? 'var(--panel-solid)' : ''; }); }
function tabPicked() { orbit.held = false; renderAll(); }

// ------------------------------------------------- pointed at and pressed --
const _pm = new THREE.Matrix4(), _po = new THREE.Vector3(), _pd = new THREE.Vector3(), inLevel = (g, rc) => { g.updateWorldMatrix(true, false); _pm.copy(g.matrixWorld).invert(); _po.copy(rc.ray.origin).applyMatrix4(_pm); _pd.copy(rc.ray.direction).transformDirection(_pm); };
function pickWith(rc) {
  if (PX.dark > .2) return null;
  if (PX.tab === 'down') { const z = ladderHit(rc); return z ? { ladder: z } : null; }
  if (PX.tab === 'field') { const g = GL.sets.trial.level; if (!g.on) return null; inLevel(g.g, rc); const h = SAMPLES.v[2] * (X.show === 'green' || X.plot >= 0 ? .7 : 1.4); if (Math.abs(_pd.y) < 1e-4) return null; const t = (h - _po.y) / _pd.y; if (t < 0) return null; const x = _po.x + t * _pd.x, z = _po.z + t * _pd.z, p = WORLD.PLOTS.find(q => x > q.x0 - .1 && x < q.x1 + .1 && z > q.z0 - .1 && z < q.z1 + .1); return p && chosen(p.i) && p.i !== X.plot ? { plot: p.i } : null; }
  if (PX.tab === 'crowd') { if (X.mix) return null; const L = GL.sets.lights.level; if (!L.on) return null; inLevel(L.g, rc);
    if (!X.net && X.tint === 'two') { let best = -1, least = .06; for (const c of TRIAL.kinds.line) { api('lights').at(c, _pa); const x = _pa[0] - _po.x, y = _pa[1] - _po.y, z = _pa[2] - _po.z, a = x * _pd.x + y * _pd.y + z * _pd.z, e = Math.sqrt(Math.max(0, x * x + y * y + z * z - a * a)) / Math.max(a, .01); if (a > .5 && e < least) { least = e; best = c; } } return best >= 0 ? { light: best } : null; }
    const i = api('lights').hit([_po.x, _po.y, _po.z], [_pd.x, _pd.y, _pd.z], XR.on ? .02 : .012); return i >= 0 && i !== X.light ? { light: i } : null; }
  return null;
}
const _pp = new THREE.Vector3(), _pa = [0, 0, 0];
function pickPos(p) {
  if (p.ladder) return p.ladder.at; const g = p.plot !== undefined ? GL.sets.trial.level.g : GL.sets.lights.level.g; if (p.plot !== undefined) { const q = WORLD.PLOTS[ixOf(p.plot)]; _pp.set((q.x0 + q.x1) / 2, SAMPLES.v[2], (q.z0 + q.z1) / 2); } else { api('lights').at(p.light, _pa); _pp.set(..._pa); }
  _pp.multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position); return [_pp.x, _pp.y, _pp.z];
}
const pickText = p => { if (p.ladder) return p.ladder.mark >= 0 ? [RULER.marks[p.ladder.mark].name, ' ' + RULER.marks[p.ladder.mark].size] : [T('x.wide', RULER.round(Math.pow(10, p.ladder.z))), '']; if (p.plot !== undefined) { const q = SDATA.ofPlot(p.plot); return [T('x.plot', p.plot + 1), ` ${T('x.line.' + LINE_K[q.line])}, ${lower(T('x.feed.' + FEED_K[q.fert]))}`]; } const w = lightWords(p.light); return [w.name, ' ' + w.phy]; };
function choosePick(p) {
  if (!p) return; $('#tip').style.opacity = 0; if (p.ladder) { const L = p.ladder; liftTo(liftZ(L.mark >= 0 ? RULER.marks[L.mark].L : L.z)); return; }
  if (p.plot !== undefined) { X.plot = p.plot; sfxAct('pick', 'trip', null); renderAll(); return; } X.light = p.light; if (X.tint === 'two') X.tint = 'kind'; sfxAct('pick', 'trip', null); renderAll();
}
// the ladder of sizes as something to press: a name takes one there, the line itself to its height
const liftZ = Z => liftAt(((Z - .30103) - LIFTS.z0) / (LIFTS.z1 - LIFTS.z0));
function ladderHit(rc) {
  const g = GL.sets.trip.group, G = RULER.lay; inLevel(g, rc); if (Math.abs(_pd.z) < 1e-6) return null; const t = -_po.z / _pd.z; if (!(t > 0)) return null; const x = _po.x + t * _pd.x - G.lx, y = _po.y + t * _pd.y, c = G.cell;
  if (x < -3 * c || x > 8 * c || y < RULER.ladY(RULER.nBot) - c || y > G.top + 2 * c) return null; let mark = -1, best = .95 * c; if (x > .5 * c) for (let i = 0; i < RULER.marks.length; i++) { const n = RULER.names[i], e = Math.abs(y - n[0] + .4 * c); if (n[1] > .2 && e < best) { best = e; mark = i; } } if (mark < 0 && x > 1.5 * c) return null;
  const z = RULER.nTop - (G.top - y) / G.per, v = new THREE.Vector3(G.lx + x, y, 0).applyQuaternion(g.quaternion).add(g.position); return { z, mark, at: [v.x, v.y, v.z] };
}
