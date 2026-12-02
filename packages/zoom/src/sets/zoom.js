// The zoom (src/SPEC.md): one continuous zoom along a route of stops. Each stop is a set built about unit-sized in its
// own frame; its real size is 10^L metres across (its radius-1 ball), L from FACTS. The story keys one param, zway: the
// way travelled along the route, in decades of zoom (a hand-over between two stops of one size counts as ZLAT), so its
// speed on the timeline is the zoom's speed in decades a second. The zoom itself (log10 of the size that fills the view,
// in metres) follows from it, and so do the stops drawn, their fades and where they are: zoomEval, a pure function of
// the way and the place on it, so seeking works. At most two stops are drawn at once (a hand-over's two, or one stop and
// the set it is drawn over: `with`). Every drawn set is scaled about the focus, the point the view looks at, so its
// numbers stay near 1: its group gets scale s and position o (a point p of the set appears at s p + o; never 16 orders of
// magnitude in one matrix). Helpers, not a set: pasted before the sets; the engine (engine/e2_scene.js) calls zoomEval
// once a frame and places the sets.

const ZOOM_MAX = 1.0;   // decades a second: the most the zoom may move, story (checked at load: zoomCheck) and explore
const ZLAT = 0.6;       // a hand-over between two stops of one size counts as this much way (a cross-fade)
const ZPAN = 0.3;       // a move within one stop at one size, from one of its anchors to another
const ZR = 8;           // the thread is drawn out to this radius (view units); nodes further out are pulled in to it
// colours (src/SPEC.md, "Links"): measured links solid and warm, illustrative ones fainter, cooler and dashed
const ZCOL = { measured: '#ffc46b', illustrative: '#7fb0d8', thread: '#ffe2a8', node: '#fff4d8', aIllus: 0.45 };
const ZF = k => { const f = FACTS[k]; return f && isFinite(f.n) && f.n > 0 ? f.n : 1; };
const ZL = k => Math.log10(ZF(k));

// The stops, a tree (parent and the parent's anchor it grows from: from; its own anchor that sits there: at, 'centre'
// by default). node: its thread node (the anchor lit and joined by the thread). size, count: the read-out (FACTS keys;
// count is a phrase with {key} for FACTS[key].text). with: a set drawn behind it in its own frame (same L, same centre),
// at that alpha, only while no other stop is drawn.
const LADDER = [
  { k: 'earth', name: 'The Earth', L: ZL('size_earth'), node: 'vienna', size: 'size_earth', count: '{n_people}' },
  { k: 'city', name: 'One city', L: ZL('size_city'), parent: 'earth', from: 'vienna', node: 'person', size: 'size_city', count: 'Vienna, {n_vienna}' },
  { k: 'person', name: 'One person', L: ZL('size_person'), parent: 'city', from: 'person', node: 'liver', size: 'size_person', count: 'one of {n_people}' },
  { k: 'liver', name: 'The liver', L: ZL('size_liver'), parent: 'person', from: 'liver', node: 'lobule', size: 'size_liver', count: '{liver_mass}' },
  { k: 'tissue', name: 'One lobule', L: ZL('size_lobule'), parent: 'liver', from: 'lobule', node: 'cell', size: 'size_lobule', count: 'one of {n_lobules}' },
  { k: 'cell', name: 'One liver cell', L: ZL('size_hepatocyte'), parent: 'tissue', from: 'cell', node: 'protein', size: 'size_hepatocyte', count: 'one of {n_hepatocytes}' },
  { k: 'mito', name: 'A mitochondrion', L: ZL('size_mito'), parent: 'cell', from: 'mito', node: 'atp', size: 'size_mito', count: 'one of {n_mito}' },
  { k: 'atp', name: 'ATP synthase', L: ZL('size_atp'), parent: 'mito', from: 'atp', node: 'alpha', size: 'size_atp', count: 'one of {n_atp_per_mito}' },
  { k: 'nucleus', name: 'The nucleus', L: ZL('size_nucleus'), parent: 'cell', from: 'nucleus', node: 'chr18', size: 'size_nucleus', count: '{n_chromosomes} chromosomes' },
  { k: 'chromatin', name: 'Chromatin', L: ZL('size_chromatin'), parent: 'nucleus', from: 'chr18', node: 'helix', size: 'size_chromatin', count: '{n_nucleosomes} nucleosomes' },
  { k: 'gene', name: 'One gene', L: ZL('size_gene'), parent: 'chromatin', from: 'helix', at: 'start', node: 'exon1', size: 'size_gene', count: 'one of {n_coding_genes}' },
  { k: 'trip', name: 'The way back', L: ZL('size_hepatocyte'), parent: 'cell', from: 'centre', node: 'ribosome', size: 'size_hepatocyte', count: 'one of {n_ribosomes} ribosomes', with: ['cell', 0.35] },
];
const ZB = Object.fromEntries(LADDER.map(s => [s.k, s]));

// The story's route: waypoints in order. k: the stop; z: the zoom there (the stop's L unless given); at: the anchor the
// view looks at (the stop's centre unless given); node: the thread's node there (the stop's unless given); joint: for
// two stops that are not parent and child, [anchor in the stop before, anchor in this one] that coincide.
const ROUTE = [
  { id: 'earth', k: 'earth' }, { id: 'city', k: 'city' }, { id: 'person', k: 'person' }, { id: 'liver', k: 'liver' },
  { id: 'tissue', k: 'tissue' }, { id: 'cell', k: 'cell' }, { id: 'mito', k: 'mito' }, { id: 'atp', k: 'atp' },
  { id: 'mito-out', k: 'mito' }, { id: 'cell-out', k: 'cell', node: 'nucleus' }, { id: 'nucleus', k: 'nucleus' },
  { id: 'chromatin', k: 'chromatin' }, { id: 'string', k: 'chromatin', z: Math.log10(60 * ZF('size_helix')), at: 'helix' }, { id: 'helix', k: 'chromatin', z: Math.log10(2 * ZF('size_helix')), at: 'helix' },
  { id: 'gene-helix', k: 'gene', z: Math.log10(2 * ZF('size_helix')), at: 'start' }, { id: 'gene', k: 'gene' },
  { id: 'trip', k: 'trip', joint: ['centre', 'gene'] }, { id: 'machine', k: 'atp', joint: ['machine', 'centre'] },
  { id: 'mito-back', k: 'mito' }, { id: 'cell-back', k: 'cell' }, { id: 'tissue-back', k: 'tissue' },
  { id: 'liver-back', k: 'liver' }, { id: 'person-back', k: 'person' }, { id: 'city-back', k: 'city' }, { id: 'earth-back', k: 'earth' },
];

// ------------------------------------------------------------------------------------------------- the way --
// a way from waypoints: W (each with z and at filled in, and j: the joint with the one before), D (the way travelled at
// each, decades), end, ix (an id's index)
function zoomWay(list) {
  const W = list.map(w => Object.assign({ at: 'centre' }, w, { z: w.z !== undefined ? w.z : ZB[w.k].L })), D = [0], ix = {};
  for (let i = 1; i < W.length; i++) {
    const a = W[i - 1], b = W[i];
    if (a.k !== b.k) b.j = b.joint || zJoint(a.k, b.k);
    D.push(D[i - 1] + Math.max(Math.abs(b.z - a.z), a.k !== b.k ? ZLAT : a.at !== b.at ? ZPAN : 0));
  }
  W.forEach((w, i) => { if (w.id) ix[w.id] = i; });
  return { W, D, end: D[D.length - 1], ix };
}
// the joint of two neighbouring stops in the tree: [anchor in a, anchor in b]
function zJoint(a, b) {
  const A = ZB[a], B = ZB[b];
  if (B.parent === a) return [B.from, B.at || 'centre'];
  if (A.parent === b) return [A.at || 'centre', A.from];
  throw new Error(`zoom: no joint between ${a} and ${b}: give the waypoint one (joint: [anchor in ${a}, anchor in ${b}])`);
}
const ROUTE_WAY = zoomWay(ROUTE);
// the stops from a to b through their nearest common ancestor (explore's way)
function zoomPath(a, b) {
  const up = k => { const o = [k]; while (ZB[o[o.length - 1]].parent) o.push(ZB[o[o.length - 1]].parent); return o; };
  const pa = up(a), pb = up(b), c = pa.find(k => pb.includes(k));
  return pa.slice(0, pa.indexOf(c) + 1).concat(pb.slice(0, pb.indexOf(c)).reverse());
}
// a way from a waypoint (where the view is) to stop k at rest, through the tree
function zoomTreeWay(from, k) {
  const list = [{ k: from.k, z: from.z, at: from.at, node: from.node }];
  if (Math.abs(from.z - ZB[from.k].L) > 1e-6 || from.at !== 'centre') list.push({ k: from.k });
  for (const s of zoomPath(from.k, k).slice(1)) list.push({ k: s });
  return zoomWay(list);
}

// ---------------------------------------------------------------------------------------------- the anchors --
const ZO = [0, 0, 0], ZWARN = new Set();
// an anchor of stop k (its set's anchors[name], a point or a function giving one; 'centre' the origin) into out
function zAnc(k, name, out) {
  const s = typeof GL !== 'undefined' && GL.sets ? GL.sets[k] : null;
  let p = name === 'centre' || !s || !s.anchors ? null : s.anchors[name];
  if (typeof p === 'function') p = p();
  if (!p) { if (name !== 'centre' && s && !ZWARN.has(k + name)) { ZWARN.add(k + name); console.warn(`zoom: the ${k} set has no anchor ${name}`); } p = ZO; }
  out[0] = p[0]; out[1] = p[1]; out[2] = p[2];
  return out;
}
const zprog = (x, a, b) => { const v = (x - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); };
const zXR = () => typeof GL !== 'undefined' && !!GL.renderer && !!GL.renderer.xr && GL.renderer.xr.isPresenting;

// ---------------------------------------------------------------------------------------------- what it shows --
// ZOOM.now (zoomEval writes it, reused every frame): z (log10 of the size filling the view, m), d, j and u (the way's
// segment and how far along it), stop (the stop that leads: its read-out), by[k] for every stop ({ on, a (its fade), s,
// o (its group's scale and position), in, out (its hand-over's progress: arriving 0 to 1, leaving 0 to 1), node: its
// thread node in view units }), and the thread (tn: up to 8 nodes along the way, view units; ta: each one's weight,
// 0 for none; tk: the stop of each)
const ZOOM = {
  now: { z: 0, d: 0, j: 0, u: 0, stop: 'earth', by: {}, tn: new Float32Array(24), ta: new Float32Array(8), tk: new Array(8).fill(''), F: [0, 0, 0] },
  az: 0,   // the view's turn about up (degrees), for things that face you (the thread's ladder)
};
for (const s of LADDER) ZOOM.now.by[s.k] = { on: false, a: 0, s: 1, o: [0, 0, 0], in: 1, out: 0, node: [0, 0, 0] };
const _za = [0, 0, 0], _zb = [0, 0, 0], _zc = [0, 0, 0], _zd = [0, 0, 0], _zp = [0, 0, 0];
const _zs = new Float64Array(8), _zo = new Float64Array(24);
// a point p of stop k into the frame C of a hand-over (the joint jc in C, jo in the other stop, r the other's units in C's)
function zToC(p, k, C, r) {
  if (k !== C) for (let i = 0; i < 3; i++) p[i] = _zc[i] + r * (p[i] - _zd[i]);
  return p;
}
function zoomEval(way, d, Z = ZOOM.now) {
  const W = way.W, D = way.D, n = W.length, by = Z.by;
  d = Math.min(Math.max(+d || 0, 0), way.end);
  let j = 0;
  while (j < n - 2 && D[j + 1] <= d) j++;
  const len = n > 1 ? D[j + 1] - D[j] : 0, u = n < 2 ? 0 : len > 1e-9 ? Math.min(1, (d - D[j]) / len) : 1;
  const A = W[j], B = W[Math.min(j + 1, n - 1)];
  for (const k in by) { const e = by[k]; e.on = false; e.a = 0; e.in = 1; e.out = 0; }
  const z = A.z + (B.z - A.z) * u;
  // the frame both are measured in: the bigger stop's (C); the other (O) meets it at their joint
  let C = A.k, O = null, r = 1;
  if (A.k !== B.k) {
    const bigA = ZB[A.k].L >= ZB[B.k].L;
    C = bigA ? A.k : B.k; O = bigA ? B.k : A.k; r = Math.pow(10, ZB[O].L - ZB[C].L);
    zAnc(C, bigA ? B.j[0] : B.j[1], _zc); zAnc(O, bigA ? B.j[1] : B.j[0], _zd);
  }
  zToC(zAnc(A.k, A.at, _za), A.k, C, r); zToC(zAnc(B.k, B.at, _zb), B.k, C, r);
  // the focus: zooming in, the point ahead comes to the middle at an even pace on screen; zooming out, the point left
  // behind leaves it at an even pace (so neither ever overshoots); at one size, a straight move
  const LC = ZB[C].L, s = Math.pow(10, LC - z), sa = Math.pow(10, LC - A.z), sb = Math.pow(10, LC - B.z), F = Z.F;
  if (sb > sa * 1.0001) { const f = sa / s * (1 - u); for (let i = 0; i < 3; i++) F[i] = _zb[i] - (_zb[i] - _za[i]) * f; }
  else if (sb < sa / 1.0001) { const f = sb / s * u; for (let i = 0; i < 3; i++) F[i] = _za[i] - (_za[i] - _zb[i]) * f; }
  else for (let i = 0; i < 3; i++) F[i] = _za[i] + (_zb[i] - _za[i]) * u;
  const eC = by[C];
  eC.on = true; eC.s = s;
  for (let i = 0; i < 3; i++) eC.o[i] = -F[i] * s;
  if (!O) eC.a = 1;
  else {
    const eO = by[O], eA = by[A.k], eB = by[B.k];
    eO.on = true; eO.s = r * s;
    for (let i = 0; i < 3; i++) eO.o[i] = (_zc[i] - r * _zd[i] - F[i]) * s;
    const LA = ZB[A.k].L, LBb = ZB[B.k].L;
    if (Math.abs(LA - LBb) < 1e-9) { eA.a = 1 - zprog(u, 0.3, 0.7); eB.a = zprog(u, 0.3, 0.7); }
    else {
      // the smaller grows out of its joint; the bigger grows past the view and is gone before it reaches your head
      // (a headset: by 10^0.5 times its size at the hand-over's start; a page: 10^0.8) and before the hand-over ends
      const small = LBb < LA ? B : A, v = small === B ? u : 1 - u, g = (small === B ? A.z : B.z) - z, G = zXR() ? 0.5 : 0.8;
      by[small.k].a = zprog(v, 0.1, 0.35);
      by[small === B ? A.k : B.k].a = 1 - Math.max(zprog(g, 0.15, G), zprog(v, 0.5, 0.9));
    }
    eA.out = u; eB.in = u;
  }
  // a stop's `with`: drawn behind it in its frame, only while the hand-over's other stop is gone (v over 0.9)
  for (let q = 0; q < (O ? 2 : 1); q++) {
    const X = q ? B : A, wi = ZB[X.k].with;
    if (!wi || (by[wi[0]].on && by[wi[0]].a > 0.003)) continue;   // (a hand-over's partner already faded out may be drawn behind)
    const e = by[wi[0]], x = by[X.k], a = wi[1] * x.a * (O ? zprog(q ? u : 1 - u, 0.9, 1) : 1);
    if (a <= 0.003) continue;
    e.on = true; e.a = a; e.s = x.s * Math.pow(10, ZB[wi[0]].L - ZB[X.k].L);
    for (let i = 0; i < 3; i++) e.o[i] = x.o[i];
  }
  // each drawn stop's thread node, in view units
  for (const k in by) { const e = by[k]; if (!e.on) continue; zAnc(k, ZB[k].node, _zp); for (let i = 0; i < 3; i++) e.node[i] = e.s * _zp[i] + e.o[i]; }
  Z.z = z; Z.d = d; Z.j = j; Z.u = u; Z.C = C;
  Z.stop = O && u >= 0.5 ? B.k : A.k;
  zThread(way, j, Z);
  return Z;
}
// the thread along the way: the nodes of waypoints j-3 .. j+4, each stop's frame carried from the hand-over's along the
// joints (a hop from w to the next: a point p of the next is at a + rho (p - b) in w's frame), pulled in to ZR
function zThread(way, j, Z) {
  const W = way.W, n = W.length, i0 = j - 3, by = Z.by;
  const setT = (i, k) => { const e = by[k], m = i - i0; _zs[m] = e.s; for (let c = 0; c < 3; c++) _zo[3 * m + c] = e.o[c]; };
  setT(j, W[j].k);
  if (j + 1 < n) setT(j + 1, W[j + 1].k);
  for (let i = j - 1; i >= Math.max(0, i0); i--) {   // backwards: from W[i + 1] to W[i]
    const m = i - i0, w = W[i + 1];
    if (W[i].k === w.k) { _zs[m] = _zs[m + 1]; for (let c = 0; c < 3; c++) _zo[3 * m + c] = _zo[3 * m + 3 + c]; continue; }
    const rho = Math.pow(10, ZB[W[i].k].L - ZB[w.k].L);   // W[i]'s units in w's
    zAnc(W[i].k, w.j[0], _za); zAnc(w.k, w.j[1], _zb);
    _zs[m] = _zs[m + 1] * rho;
    for (let c = 0; c < 3; c++) _zo[3 * m + c] = _zo[3 * m + 3 + c] + _zs[m + 1] * (_zb[c] - rho * _za[c]);
  }
  for (let i = j + 2; i < Math.min(n, i0 + 8); i++) {   // forwards: from W[i - 1] to W[i]
    const m = i - i0, w = W[i];
    if (W[i - 1].k === w.k) { _zs[m] = _zs[m - 1]; for (let c = 0; c < 3; c++) _zo[3 * m + c] = _zo[3 * m - 3 + c]; continue; }
    const rho = Math.pow(10, ZB[w.k].L - ZB[W[i - 1].k].L);   // w's units in W[i - 1]'s
    zAnc(W[i - 1].k, w.j[0], _za); zAnc(w.k, w.j[1], _zb);
    _zs[m] = _zs[m - 1] * rho;
    for (let c = 0; c < 3; c++) _zo[3 * m + c] = _zo[3 * m - 3 + c] + _zs[m - 1] * (_za[c] - rho * _zb[c]);
  }
  for (let m = 0; m < 8; m++) {
    const i = i0 + m;
    Z.ta[m] = 0; Z.tk[m] = '';
    if (i < 0 || i >= n) continue;
    const w = W[i];
    zAnc(w.k, w.node || ZB[w.k].node, _zp);
    let x = _zs[m] * _zp[0] + _zo[3 * m], y = _zs[m] * _zp[1] + _zo[3 * m + 1], zz = _zs[m] * _zp[2] + _zo[3 * m + 2];
    const L = Math.hypot(x, y, zz);
    if (!isFinite(L)) continue;
    if (L > ZR) { const f = ZR / L; x *= f; y *= f; zz *= f; }
    Z.tn[3 * m] = x; Z.tn[3 * m + 1] = y; Z.tn[3 * m + 2] = zz;
    Z.ta[m] = L > ZR ? 0.25 : 1 - 0.75 * L / ZR; Z.tk[m] = w.k;
  }
}

// ------------------------------------------------------------------------------------------------ explore --
// explore's walk: { way, d, v (speed, decades a second), ti (the waypoint it heads for), want (a stop asked for while it
// was between two waypoints) }; zoomWalk moves it on (at most ZOOM_MAX, easing in and out) and says when it is there
function zoomWalk(Wk, dt) {
  const tD = Wk.way.D[Wk.ti], rem = tD - Wk.d, dist = Math.abs(rem);
  if (dist < 1e-4) { Wk.d = tD; Wk.v = 0; return true; }
  const want = Math.min(ZOOM_MAX, 0.12 + 1.6 * dist);
  Wk.v += Math.max(-3 * dt, Math.min(1.5 * dt, want - Wk.v));
  Wk.d += Math.sign(rem) * Math.min(Math.max(Wk.v, 0) * dt, dist);
  return false;
}
// the waypoint the walk is at (or nearest to)
function zoomWalkAt(Wk) {
  const D = Wk.way.D;
  let best = 0;
  for (let i = 1; i < D.length; i++) if (Math.abs(D[i] - Wk.d) < Math.abs(D[best] - Wk.d)) best = i;
  return best;
}
// head for stop k: from where the walk is, if it is at a waypoint; else it stops at the next waypoint it comes to and
// heads on from there (want)
function zoomWalkTo(Wk, k) {
  const D = Wk.way.D, i = zoomWalkAt(Wk);
  if (Math.abs(D[i] - Wk.d) >= 1e-4) {
    Wk.want = k;
    if (D[Wk.ti] >= Wk.d) { let t = 0; while (D[t] < Wk.d) t++; Wk.ti = t; } else { let t = D.length - 1; while (D[t] > Wk.d) t--; Wk.ti = t; }
    return;
  }
  Wk.want = null;
  Wk.way = zoomTreeWay(Wk.way.W[i], k); Wk.d = 0; Wk.v = 0; Wk.ti = Wk.way.W.length - 1;
}

// ---------------------------------------------------------------------------------------------- the read-out --
// what the scale read-out says for stop k: [its name, its size, its count] (from FACTS)
const ZRO = {};
function zoomReadout(k) {
  if (ZRO[k]) return ZRO[k];
  const s = ZB[k] || LADDER[0], f = key => (FACTS[key] ? FACTS[key].text : '?');
  return (ZRO[k] = [s.name, f(s.size), s.count.replace(/\{(\w+)\}/g, (m, key) => f(key))]);
}
// a size in metres as words of the read-out (the view's width, live): 12,700 km ... 2 nm
function zoomSize(m) {
  const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']].find(([v]) => m >= v * 0.999) || [1e-9, 'nm'];
  const x = m / u[0];
  return (x >= 100 ? Math.round(x).toLocaleString('en-GB') : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10) + ' ' + u[1];
}

// ------------------------------------------------------------------------------------------- for the sets --
// a line material for links (src/SPEC.md, "Links"): kind 'measured' (solid, warm: give it ZCOL.measured) or
// 'illustrative' (give it ZCOL.illustrative at ZCOL.aIllus; dashed unless opts.dash is false: each vertex's aL is its
// distance along its segment in local units, zDashL writes it; opts.dashLen the dash's length, local units). Otherwise
// the kit's lines (opts as K.lines: additive, uniforms, head, vertex).
function zLinkMat(K, set, kind, opts = {}) {
  const dash = kind !== 'measured' && opts.dash !== false;
  const m = K.lines(set, Object.assign({}, opts, {
    uniforms: Object.assign(dash ? { uDash: { value: opts.dashLen || 0.03 } } : {}, opts.uniforms || {}),
    head: (opts.head || '') + (dash ? '\nattribute float aL; varying float vL;' : ''),
    vertex: (opts.vertex || '') + (dash ? '\nvL = aL;' : ''),
  }));
  if (dash) m.fragmentShader = 'uniform float uDash; varying float vL;\n' + m.fragmentShader.replace('if (vA < 0.004) discard;', 'if (vA < 0.004 || fract(vL / uDash) > 0.55) discard;');
  return m;
}
// a kit lines geometry's aL for a dashed material (each segment's two vertices: 0 and its length), once its positions are
// written (n: the segments to do, all by default)
function zDashL(g, n) {
  const P = g.attributes.position.array, m = n === undefined ? P.length / 6 : n;
  let a = g.attributes.aL;
  if (!a) g.setAttribute('aL', a = new THREE.BufferAttribute(new Float32Array(P.length / 3), 1));
  for (let i = 0; i < m; i++) a.array[2 * i + 1] = Math.hypot(P[6 * i + 3] - P[6 * i], P[6 * i + 4] - P[6 * i + 1], P[6 * i + 5] - P[6 * i + 2]);
  a.needsUpdate = true;
  return g;
}
// a stub stop (src/SPEC.md, "Stubs"): a labelled ring and a few points, one at each anchor, the node lit; its params
// <key>_a, _in, _out. Replaced by each stop's real set.
function zStub(K, key, anchors, col) {
  const { THREE } = K, set = K.newSet(key), names = Object.keys(anchors), n = 96;
  const lg = K.linesGeo(n), P = lg.attributes.position.array, C = lg.attributes.aCol.array, c = K.rgb(col || ZCOL.illustrative);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
    P.set([Math.cos(a), 0, Math.sin(a), Math.cos(b), 0, Math.sin(b)], 6 * i);
    C.set(c, 6 * i); C.set(c, 6 * i + 3);
  }
  set.group.add(new THREE.LineSegments(lg, K.lines(set)));
  const pg = K.pointsGeo(names.length + 24), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, r = K.rng(key.length * 7 + 1);
  names.forEach((nm, i) => { PP.set(anchors[nm], 3 * i); PC.set(K.rgb(nm === ZB[key].node ? ZCOL.node : ZCOL.measured), 3 * i); PS[i] = nm === ZB[key].node ? 0.09 : 0.05; });
  for (let i = names.length; i < names.length + 24; i++) { const u = K.unit(r); PP.set([u[0] * 0.8, u[1] * 0.25, u[2] * 0.8], 3 * i); PC.set(c, 3 * i); PS[i] = 0.025; }
  set.group.add(new THREE.Points(pg, K.points(set)));
  const params = {};
  params[key + '_a'] = 1; params[key + '_in'] = 1; params[key + '_out'] = 0;
  return Object.assign(set, {
    params, update() {}, anchors: Object.assign({}, anchors),
    labels: [{ text: [ZB[key].name, ' (a stub)'], at: ZB[key].node, cls: 'amb' }],
    cam: { default: [20, 14, 3.6, 0, 0, 0] },
  });
}
