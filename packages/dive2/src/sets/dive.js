// The dive (src/SPEC.md): one unbroken zoom from the whole Earth to the double helix. Helpers, not a set: pasted after
// facts.js and before every set (src/build.mjs), so each set file may use them; the engine (engine/e2_scene.js) calls
// diveApply once a frame, and so do src/harness.html and src/test-dive2.mjs.
//   One number: Z = log10 W, W the view's width in metres (2 view units: on a page the camera stands 3.5 units from the
//   focus with a 32 degree view; in a headset the view ball's diameter). Z is a pure function of story time (diveZ),
//   built from its rate (diveClock, section 1), and explore's walk is the same path with another Z.
//   One fixed point: the focus, one base pair of the albumin gene, is the origin of every level's frame as drawn: each set
//   stores x - F (F: the focus in its frame, diveFrames, float64) and its group sits at 0 with scale 10^(L - Z).
//   The levels (DIVE_CHAIN) hang inside one group, DIVE.root, turned about the focus by the view's tilt (diveTilt) and,
//   on a page, a slow turn about up (diveAz). The scale (sets/scale.js) hangs in GL.world beside it, in view units.

// ------------------------------------------------------------------------------------------------- the bands --
// The bands (section 2): Z from z0 to z1 over story seconds t0 to t1. The times are the narration's (WP9): each band as
// long as its spoken lines need at narrate.mjs's even pace (engine/e3_story.js, DIVE_SAY and DIVE_CUES), plus a little
// quiet (2.5 s more for the Earth, so the first ramp stays gentle; 2 s for the park; 0.5 s for the helix); the chromatin
// and helix bands meet at -7.6, not -7.7 (an anchor moved by 0.1, never the words), so the helix band's rate stays above
// 0.033 a second (0.03 on the recording's clock). diveCheck must still pass. key: the chapter's key; name: the chapter's name (the timeline,
// the scale's read-out); set: the level in detail.
const DIVE_BANDS = [
  { key: 'earth', name: 'The Earth', z0: 7.3, z1: 6.0, t0: 0, t1: 20, set: 'globe' },
  { key: 'river', name: 'A river in Europe', z0: 6.0, z1: 4.6, t0: 20, t1: 33.5, set: 'region' },
  { key: 'city', name: 'The city', z0: 4.6, z1: 3.0, t0: 33.5, t1: 51, set: 'city' },
  { key: 'park', name: 'A park, one person', z0: 3.0, z1: 0.3, t0: 51, t1: 73.5, set: 'park' },
  { key: 'skin', name: 'Through the skin', z0: 0.3, z1: -1.0, t0: 73.5, t1: 93, set: 'body' },
  { key: 'liver', name: 'The liver', z0: -1.0, z1: -2.0, t0: 93, t1: 109.5, set: 'liver' },
  { key: 'lobules', name: 'Lobules', z0: -2.0, z1: -3.4, t0: 109.5, t1: 128.5, set: 'lobule' },
  { key: 'cells', name: 'Among the cells', z0: -3.4, z1: -4.5, t0: 128.5, t1: 145.5, set: 'lobule' },
  { key: 'cell', name: 'Inside one cell', z0: -4.5, z1: -5.3, t0: 145.5, t1: 163.5, set: 'cell' },
  { key: 'nucleus', name: 'The nucleus', z0: -5.3, z1: -6.6, t0: 163.5, t1: 188, set: 'nucleus' },
  { key: 'chromatin', name: 'Chromatin', z0: -6.6, z1: -7.6, t0: 188, t1: 208, set: 'chromatin' },
  { key: 'helix', name: 'The double helix', z0: -7.6, z1: -8.4, t0: 208, t1: 232.5, set: 'helix' },
];
// the comfort band (section 1): decades a second, decades a second squared; the end ramps' length (s)
const DIVE_RATE = { min: 0.03, max: 0.15, acc: 0.02, accEnd: 0.04, end: 3, slope: 0.08 };
// the levels, outermost first: each the child of the one before (section 3, "The chain"); the frame whose +y is the
// content's up (Vienna's local vertical): the first level below the globe
const DIVE_CHAIN = ['globe', 'region', 'city', 'park', 'picnic', 'body', 'liver', 'lobule', 'cell', 'nucleus', 'chromatin', 'helix'];
const DIVE_REF = 'region';
// each level's size key in FACTS: L = log10 FACTS[key].n (the set declares L and Lkey; test D checks they agree)
const DIVE_LKEY = { globe: 'size_earth', region: 'size_region', city: 'size_city', park: 'size_park', picnic: 'size_picnic',
  body: 'size_person', liver: 'size_liver', lobule: 'size_lobule', cell: 'size_hepatocyte', nucleus: 'size_nucleus',
  chromatin: 'size_chromatin_view', helix: 'size_helix_view' };
// screen-fraction tiers (section 4), log10 f: nothing below FMIN (the immediate child keeps a speck), culled above FMAX
const DIVE_TIER = { min: -3, speck: [-3, -1.5], shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5], max: 2.5, blend: 0.3 };
// colours (ours: below the limit of light nothing has colour, section 9)
const DCOL = { globe: '#2f6db0', region: '#4f8f68', city: '#c9a86a', park: '#6aa84f', picnic: '#d9b38c', body: '#e8a090',
  liver: '#a8443a', lobule: '#c8665e', cell: '#dc937f', nucleus: '#8a78d8', chromatin: '#b39af0', helix: '#ffd27a',
  scale: '#e8f1ff', faint: '#8fa3bd', lit: '#ffd27a' };
// One palette for the thread and the stage (src/README.md, "Shared look chunks"; ours, as DCOL): read by the sets that opt
// in, nothing reads it by itself. dna: DNA from the grain to the helix (one cream thread); dnaWarm: chromosome 4's
// territory light (nucleus.js's DNUC.lit amber: the paler #ffcf8a read khaki under DIVE_BALL's cool rim); core: a nucleosome's protein; rim and rimWarm: DIVE_LIT's rim colours (cool on warm things, warm on
// the cool violet stage); mito/mitoIn: the mitochondria and their cristae (amber, as now), mitoSea/mitoSeaIn the owner's
// alternative (sea green, the pink cytoplasm's complement: show both before choosing); the stage: nucleoplasm and
// cytoplasm as they are drawn now, and tissue {}, the re-keyed inside of the body (the art review's top 1: dark cells,
// luminous blood, violet nuclei; DIVE.medKey turns the medium to match); let: calmer base letters (equal lightness).
// Colours as [r, g, b] 0..1 or '#rrggbb'; dpalV3(c) writes either as a GLSL vec3 literal.
const DPAL = {
  dna: '#f2dca8', dnaWarm: '#ffb25e', core: '#b7a8dc', rim: [0.62, 0.80, 1.0], rimWarm: [1.0, 0.86, 0.62],
  mito: [0.86, 0.50, 0.30], mitoIn: [1.0, 0.80, 0.58], mitoSea: [0.30, 0.62, 0.52], mitoSeaIn: [0.78, 0.93, 0.80],
  nucleoplasm: [0.20, 0.16, 0.30], cytoplasm: [0.40, 0.20, 0.22],
  tissue: { cyto: [0.48, 0.21, 0.25], membrane: [0.78, 0.50, 0.52], nucleus: [0.60, 0.48, 0.86], blood: [0.86, 0.16, 0.14] },
  let: { A: [0.30, 0.74, 0.60], T: [0.94, 0.42, 0.52], G: [0.98, 0.72, 0.30], C: [0.44, 0.56, 1.0], N: [0.62, 0.60, 0.66] },   // (more chroma at the same lightness: four letters that read as four)
};
const dpalRGB = c => (Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(String(c).slice(i, i + 2), 16) / 255));
const dpalV3 = c => 'vec3(' + dpalRGB(c).map(x => x.toFixed(4)).join(', ') + ')';
// the numbers: FACTS[key].n (1 if missing), its log10
const ZF = k => { const f = FACTS[k]; return f && isFinite(f.n) && f.n > 0 ? f.n : 1; };
const ZL = k => Math.log10(ZF(k));

// ------------------------------------------------------------------------------ the bench's look switches --
// (3 December 2026, the dive's frame time: the headset measured the look round at +0.7 ms a frame, all of it the GPU's,
// and the owner asked for one switch at a time on the headset.) Each DX_ constant of the look round, and three of its
// changes that had none (lights: the city's new pattern of lights; relief: the Alps' relief in the ground shader the
// globe, the region and the city share; stage: the picnic's dimming), is read through dxAb('<name>', <its value>) where
// it takes effect: every frame, or as a material's shader text (dxReg, applied each frame of a bench page by diveDx), so
// one bench `ab` job (tools/bench/SPEC.md section 23) compares it on and off in one session. Outside a bench job that set
// it HOST.bench.ab gives the default (bench mode needs developer mode), and with no HOST.bench (any other page, the
// harness, the tests) dxAb gives the default and diveDx never runs: the story is exactly as before. This device's only,
// in memory; never in state() or collab.state(). 'dive2.dx': a comma list of these names, each at its earlier way
// (DX_OLD), so one switch turns a band's whole look round off (the ceiling). README.md, "Switches for the bench".
const DX_OLD = { ramps: false, blocklight: false, lights: false, relief: false, cloud: false, shadows: false, stage: 0, veil: false, dome: false, fat: false, mito: 0, spool: false, mito22: false, warp0: false, octbrk: false, mitoin: 1 };
function dxAb(name, dflt) {
  if (typeof HOST === 'undefined' || !HOST.bench || !HOST.bench.ab) return dflt;
  const all = HOST.bench.ab('dive2.dx', '');
  return HOST.bench.ab('dive2.' + name, all && name in DX_OLD && (',' + all + ',').indexOf(',' + name + ',') >= 0 ? DX_OLD[name] : dflt);
}
// a material whose fragment shader holds switchable text: swaps() gives [[on, from, to], ...] at the moment; while on,
// each `from` of the text as built is replaced by its `to`. three keeps each material's compiled programs, so each
// variant compiles once (in the ab step's settle) and the built text comes back exactly. DIVE_DX.n counts the changes and
// DIVE_DX.on names the swaps in force (for the bench's proof that a switch took effect: HOST.cur.peek('DIVE_DX'))
const DX_MATS = [], DIVE_DX = { n: 0, on: '' }, DX_NONE = [];
function dxReg(m, swaps) { if (m && !DX_MATS.some(e => e.m === m)) DX_MATS.push({ m, swaps, k: -1, on: '' }); return m; }
// (the lobules' round, 4 December 2026: a text swap that holds in every material whose built text has it, wherever it was
// made (a chunk pasted by many sets, DIVE_OCTAVE, DLOB_GLSL, DLIVER_HEX): [name, to() (the text while on, '' while off),
// from]; such a material is found by its text (dxScan) whenever one of these changes, and after a build step while one is
// on (DX_NEW, set by diveBuild: a level built after the switch was set takes it too)
const DX_TXT = [], DX_TON = [];
let DX_NEW = false;
function dxTxt(name, from, to) { DX_TXT.push([name, to, from]); DX_TON.push(''); }
function dxScan() {
  const add = m => {
    if (!m || !m.isShaderMaterial || DX_MATS.some(e => e.m === m)) return;
    const f = m.userData.dxF0 || m.fragmentShader;
    if (DX_TXT.some(s => f.indexOf(s[2]) >= 0)) DX_MATS.push({ m, swaps: () => DX_NONE, k: -1, on: '' });
  };
  if (DIVE.root) DIVE.root.traverse(o => { if (Array.isArray(o.material)) o.material.forEach(add); else add(o.material); });
  for (const k in DIVE.sets || {}) for (const m of DIVE.sets[k].mats || []) add(m);
}
// (each material's text is made again only when its swaps change: a bench page's frame does no string work otherwise)
function diveDx() {
  let g = false, ch = false;
  for (let i = 0; i < DX_TXT.length; i++) { const s = DX_TXT[i][1]() || ''; if (s !== DX_TON[i]) { DX_TON[i] = s; g = true; } }
  if (g || (DX_NEW && DX_TON.some(Boolean))) dxScan();
  DX_NEW = false;
  for (const e of DX_MATS) {
    const sw = e.swaps();
    let k = 0;
    for (let i = 0; i < sw.length; i++) if (sw[i][0]) k |= 1 << i;
    if (k === e.k && !g) continue;
    const m = e.m, f0 = m.userData.dxF0 || (m.userData.dxF0 = m.fragmentShader);
    let f = f0, on = '';
    for (const s of sw) if (s[0] && f.indexOf(s[1]) >= 0) { f = f.split(s[1]).join(s[2]); on += (on ? ',' : '') + s[3]; }
    for (let i = 0; i < DX_TXT.length; i++) if (DX_TON[i] && f.indexOf(DX_TXT[i][2]) >= 0) { f = f.split(DX_TXT[i][2]).join(DX_TON[i]); on += (on ? ',' : '') + DX_TXT[i][0]; }
    // (dive2.noise's text reads the noise texture: its uniform given to the material, once; left there when off, unread)
    if (m.uniforms && !m.uniforms.uDNz && f.indexOf('uniform sampler2D uDNz;') >= 0) m.uniforms.uDNz = DNZ.u;
    e.k = k; e.on = on; ch = true;
    if (f !== m.fragmentShader) { m.fragmentShader = f; m.needsUpdate = true; DIVE_DX.n++; }
  }
  if (ch) DIVE_DX.on = DX_MATS.map(e => e.on).filter(Boolean).join(',');
}

// ------------------------------------------------------------------------------------------------- the clock --
// Built from the rate (section 1): each band a constant rate r_i; at each boundary r changes along a symmetric cosine
// ramp of half-width h = max(2, |dr| pi / slope) seconds centred on it; the first band starts with a cosine ramp from 0
// over 3 s and the last ends with one to 0. The rates are solved (a tridiagonal system, h refined until it settles) so
// every band's integral is its decades: every anchor (t_i, Z_i) is hit. The result is a table of pieces, each a cosine
// ramp from r0 to r1 over w seconds (a constant piece has r0 = r1), with Z at its start: diveZ and diveRate are closed
// forms. Pure: no state, nothing integrated over frames.
function diveClock(B) {
  const n = B.length, D = B.map(b => b.t1 - b.t0), d = B.map(b => b.z0 - b.z1), c = 0.5 - 1 / Math.PI, E = DIVE_RATE.end;
  let h = new Array(Math.max(0, n - 1)).fill(2), r = d.map((x, i) => x / D[i]);
  for (let it = 0; it < 60; it++) {
    const a = [], b = [], cc = [];
    for (let i = 0; i < n; i++) {
      const hL = i > 0 ? h[i - 1] : 0, hR = i < n - 1 ? h[i] : 0;
      a[i] = c * hL; cc[i] = c * hR;
      b[i] = D[i] - c * hL - c * hR - (i === 0 ? E / 2 : 0) - (i === n - 1 ? E / 2 : 0);
    }
    // (Thomas: a r_{i-1} + b r_i + cc r_{i+1} = d)
    const cp = [], dp = [];
    for (let i = 0; i < n; i++) {
      const m = b[i] - (i ? a[i] * cp[i - 1] : 0);
      cp[i] = cc[i] / m; dp[i] = (d[i] - (i ? a[i] * dp[i - 1] : 0)) / m;
    }
    const nr = new Array(n);
    for (let i = n - 1; i >= 0; i--) nr[i] = dp[i] - (i < n - 1 ? cp[i] * nr[i + 1] : 0);
    const nh = h.map((_, i) => Math.max(2, Math.abs(nr[i + 1] - nr[i]) * Math.PI / DIVE_RATE.slope));
    const moved = nh.reduce((m, x, i) => Math.max(m, Math.abs(x - h[i])), 0);
    r = nr; h = nh;
    if (moved < 1e-13) break;
  }
  // the pieces, in time order
  const P = [], T = B[n - 1].t1;
  const piece = (t0, w, r0, r1) => { if (w > 0) P.push({ t0, w, r0, r1, z0: 0 }); };
  let t = B[0].t0;
  piece(t, E, 0, r[0]); t += E;
  for (let i = 0; i < n; i++) {
    const end = i < n - 1 ? B[i].t1 - h[i] : T - E;
    piece(t, end - t, r[i], r[i]); t = end;
    if (i < n - 1) { piece(t, 2 * h[i], r[i], r[i + 1]); t += 2 * h[i]; }
  }
  piece(t, E, r[n - 1], 0);
  let z = B[0].z0;
  for (const p of P) { p.z0 = z; z -= diveInt(p, p.w); }
  return { P, T, r, h, z0: B[0].z0, z1: z, bands: B };
}
// the integral of a piece's rate over its first s seconds, its rate there, and the rate's slope there
const diveInt = (p, s) => p.r0 * s + (p.r1 - p.r0) * (s / 2 - p.w / (2 * Math.PI) * Math.sin(Math.PI * s / p.w));
const diveR = (p, s) => p.r0 + (p.r1 - p.r0) * (1 - Math.cos(Math.PI * s / p.w)) / 2;
const diveA = (p, s) => (p.r1 - p.r0) * Math.PI / (2 * p.w) * Math.sin(Math.PI * s / p.w);
function divePiece(C, t) {
  const P = C.P;
  let lo = 0, hi = P.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P[m].t0 <= t) lo = m; else hi = m - 1; }
  return P[lo];
}
let DIVE_CLOCK = diveClock(DIVE_BANDS);
// Z at story time t (clamped to the story), its rate r = -dZ/dt, and dr/dt
function diveZ(t, C = DIVE_CLOCK) {
  if (!(t > 0)) return C.z0;
  if (t >= C.T) return C.z1;
  const p = divePiece(C, t);
  return p.z0 - diveInt(p, Math.min(t - p.t0, p.w));
}
function diveRate(t, C = DIVE_CLOCK) {
  if (!(t > 0) || t >= C.T) return 0;
  const p = divePiece(C, t);
  return diveR(p, Math.min(t - p.t0, p.w));
}
function diveAccel(t, C = DIVE_CLOCK) {
  if (!(t > 0) || t >= C.T) return 0;
  const p = divePiece(C, t);
  return diveA(p, Math.min(t - p.t0, p.w));
}
// the story time at which Z passes z (the inverse: bisection on the falling Z), for jumps and pictures
function diveTAt(z, C = DIVE_CLOCK) {
  let a = 0, b = C.T;
  if (z >= C.z0) return 0;
  if (z <= C.z1) return C.T;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (diveZ(m, C) > z) a = m; else b = m; }
  return (a + b) / 2;
}
// the band at Z (the last whose z1 is below it), and the band at story time t
const diveBandAtZ = z => DIVE_BANDS.find(b => z > b.z1) || DIVE_BANDS[DIVE_BANDS.length - 1];
const diveBandAtT = t => DIVE_BANDS.find(b => t < b.t1) || DIVE_BANDS[DIVE_BANDS.length - 1];
// The comfort band, asserted at load (a console warning, as zoom's zoomCheck) and by test A: sampled every dt seconds.
// Returns { ok, msgs, rMin, rMax, aMax, aEnd, anchors (worst miss) }.
function diveCheck(C = DIVE_CLOCK, dt = 0.01, warn = true) {
  const R = DIVE_RATE, E = R.end, msgs = [], T = C.T;
  let rMin = Infinity, rMax = 0, aMax = 0, aEnd = 0, pos = true;
  for (let t = dt; t < T; t += dt) {
    const r = diveRate(t, C), a = Math.abs(diveAccel(t, C));
    if (!(r > 0) && t < T - dt / 2) pos = false;   // (the sampling's own sum can land on T itself, where r is 0)
    if (t >= E && t <= T - E) { rMin = Math.min(rMin, r); rMax = Math.max(rMax, r); aMax = Math.max(aMax, a); } else aEnd = Math.max(aEnd, a);
  }
  let miss = 0;
  for (const b of C.bands) miss = Math.max(miss, Math.abs(diveZ(b.t0, C) - b.z0), Math.abs(diveZ(b.t1, C) - b.z1));
  if (!pos) msgs.push('the rate is not positive everywhere on (0, T)');
  if (rMin < R.min - 1e-9) msgs.push(`the rate falls to ${rMin.toFixed(4)} decades a second (at least ${R.min})`);
  if (rMax > R.max + 1e-9) msgs.push(`the rate reaches ${rMax.toFixed(4)} decades a second (at most ${R.max})`);
  if (aMax > R.acc + 1e-9) msgs.push(`the rate changes at ${aMax.toFixed(4)} decades/s² (at most ${R.acc})`);
  if (aEnd > R.accEnd + 1e-9) msgs.push(`the end ramps change the rate at ${aEnd.toFixed(4)} decades/s² (at most ${R.accEnd})`);
  if (miss > 1e-9) msgs.push(`an anchor is missed by ${miss.toExponential(2)} decades`);
  if (Math.abs(diveZ(0, C) - 7.3) > 1e-9 || Math.abs(diveZ(T, C) + 8.4) > 1e-9) msgs.push('Z does not run from 7.3 to -8.4');
  if (warn && msgs.length && typeof console !== 'undefined') console.warn('dive: ' + msgs.join('; '));
  return { ok: !msgs.length, msgs, rMin, rMax, aMax, aEnd, miss };
}

// --------------------------------------------------------------------------------------------- tilt and turn --
// E(Z), the view's elevation over the content's ground, degrees (section 3): 90 (straight down) for Z >= 6, easing
// (smootherstep in Z) to 55 at Z = 4, then 55 to the end
function diveTilt(Z) {
  if (Z >= 6) return 90;
  if (Z <= 4) return 55;
  const x = (6 - Z) / 2, s = x * x * x * (x * (6 * x - 15) + 10);
  return 90 - 35 * s;
}
// the page's slow turn about the content's up, degrees (at most 0.15 decades a second x 8 = 1.2 degrees a second; none
// in a headset): a function of Z, so explore turns the same way
const diveAz = Z => 8 * (7.3 - Z);

// ------------------------------------------------------------------------------------------------- frames --
// small quaternion helpers on [x, y, z, w] (float64)
const dqMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const dqInv = q => { const n = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]; return [-q[0] / n, -q[1] / n, -q[2] / n, q[3] / n]; };
function dqRot(q, v) {
  const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
}
// a quaternion from an orthonormal basis (the columns X, Y, Z: where the frame's axes point in its parent)
function dqBasis(X, Y, Z) {
  const m00 = X[0], m01 = Y[0], m02 = Z[0], m10 = X[1], m11 = Y[1], m12 = Z[1], m20 = X[2], m21 = Y[2], m22 = Z[2], tr = m00 + m11 + m22;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s]; }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}
// Compose the chain (section 3, "Contract for composing"), float64: each set gives L (log10 of its unit ball's width in
// metres) and child { at, q }: where its child's origin sits in its own units, and how the child's frame is turned (the
// leaf's child.at is the focus itself). F[k]: the focus in level k's own units; Q[k]: level k's turn in the content
// frame (DIVE_REF's frame: +y is up). Returns { F, Q }.
function diveFrames(S) {
  const C = DIVE_CHAIN, n = C.length, F = {}, Qg = {}, Q = {};
  let f = S[C[n - 1]].child.at.slice();
  F[C[n - 1]] = f;
  for (let i = n - 2; i >= 0; i--) {
    const p = S[C[i]], ch = p.child, k = Math.pow(10, S[C[i + 1]].L - p.L), v = dqRot(ch.q || [0, 0, 0, 1], f);
    f = [ch.at[0] + k * v[0], ch.at[1] + k * v[1], ch.at[2] + k * v[2]];
    F[C[i]] = f;
  }
  Qg[C[0]] = [0, 0, 0, 1];
  for (let i = 1; i < n; i++) Qg[C[i]] = dqMul(Qg[C[i - 1]], S[C[i - 1]].child.q || [0, 0, 0, 1]);
  const ri = dqInv(Qg[DIVE_REF] || Qg[C[0]]);
  for (const k of C) Q[k] = dqMul(ri, Qg[k]);
  return { F, Q };
}

// ---------------------------------------------------------------------------------------- drawing by size --
// a tier's weight (section 4) at screen fraction f, for a tier from log10 f = lo to hi (null: open), each end a blend over
// DIVE_TIER.blend decades (in from lo, out to hi): 0..1
function diveTier(f, lo, hi) {
  const lf = Math.log10(f), b = DIVE_TIER.blend, s = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  return (lo === null || lo === undefined ? 1 : s((lf - lo) / b)) * (hi === null || hi === undefined ? 1 : s((hi - lf) / b));
}
// Focus rings (section 4): elements sorted by distance from the focus F (natural units) into rings r0, 3 r0, 9 r0 ...
// points: a flat [x, y, z, ...] array of element centres. Returns { order: element indices nearest first, rings:
// [{ r: inner radius, start, n }] }: draw the first diveRingCount(R, s, lim) elements.
function diveRings(points, F, r0 = 0.01) {
  const n = points.length / 3, d = new Float64Array(n), order = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) d[i] = Math.hypot(points[3 * i] - F[0], points[3 * i + 1] - F[1], points[3 * i + 2] - F[2]);
  order.sort((a, b) => d[a] - d[b]);
  const rings = [];
  let j = 0, r = 0, next = r0;
  while (j < n) {
    const start = j;
    while (j < n && d[order[j]] < next) j++;
    if (j > start) rings.push({ r, start, n: j - start });
    r = next; next *= 3;
  }
  return { order: Uint32Array.from(order), rings };
}
// how many of the sorted elements draw at scale s (view units a unit): rings whose inner radius is inside lim view units
// (DIVE.lim: the view on a page, the core in a headset)
function diveRingCount(R, s, lim = DIVE.lim) {
  let n = 0;
  for (const g of R.rings) { if (g.r * s >= lim) break; n = g.start + g.n; }
  return n;
}
// a set's point sizes follow its scale: its materials' uPx (the kit's shared one) becomes the set's own, uPx times s
// (as zoom's zPx); s.dpx is that uniform, for a set's own materials too
function divePx(set, s) {
  if (!set.dpx) { set.dpx = { value: K_PX().value }; set.dpxN = -1; }
  if (set.dpxN !== set.mats.length) { for (const m of set.mats) if (m.uniforms && m.uniforms.uPx === K_PX()) m.uniforms.uPx = set.dpx; set.dpxN = set.mats.length; }
  set.dpx.value = K_PX().value * s;
}
// (the kit's shared point-size uniform: the one K made, wherever K lives)
let DIVE_K = null;
const K_PX = () => DIVE_K.U.uPx;

// ----------------------------------------------------------------------------------- the section plane, the core --
// The shared uniforms (section 4): uPlane, the section plane's height over the focus in view units (content frame);
// uCoreR and uCoreB, the core's radius and floor (a headset's; a page's are infinite); uCI, the content frame from the
// scene's (DIVE.root's inverse world matrix, written each frame), uRootW the other way (for a cut face drawn in the
// content frame); uZ, the zoom.
// Around you (a headset's default, src/SPEC.md, "Surround"): uDSur 1; the core's radius uCoreR is then the chamber's (a
// clear room over the plane holding your head: a half ellipsoid about the focus's vertical, uCoreR across, its top at
// uDCeil; inside it nothing draws; it stays where the room placed it, never following your head), uDSeat where
// the room seats your eyes (content frame, view units; w 1 in a headset, 0 on a page: diveSeatPx) and uDSeatR the seat's
// own clearance about them around you (sur.seat, view units; 0 otherwise), uDFar the far sphere about the focus (surfaces are pulled in onto a dome just
// inside it, elements fade to uDFog, the backdrop's colour, over its last fifth), uDEye your eyes for detail by
// distance, uDFaceK how far the cut faces' quads reach (their 12 units times uDFaceK).
const DIVE = {
  u: { uPlane: { value: 0.4 }, uCoreR: { value: 1e9 }, uCoreB: { value: -1e9 }, uCI: { value: new THREE.Matrix4() }, uRootW: { value: new THREE.Matrix4() }, uZ: { value: 7.3 },
    uDSur: { value: 0 }, uDCeil: { value: 1e9 }, uDFar: { value: 1e9 }, uDEye: { value: new THREE.Vector3(0, 0, 3.5) }, uDFaceK: { value: 1 },
    uDSeat: { value: new THREE.Vector4(0, 0, 3.5, 0) }, uDSeatR: { value: 0 }, uDFog: { value: new THREE.Color(0, 0, 0) }, uDFade: { value: new THREE.Vector2(0, 0) }, uDOctHi: { value: 0 }, uDLod: { value: new THREE.Vector2(0, 0) },
    // (the shared look chunks' own: uDMed, the medium's colour diveMed(Z) on every device, a page too (uDFog is only around
    // you); uDHz, the eye in the content frame (xyz, view units) for DIVE_HAZE)
    uDMed: { value: new THREE.Color(0, 0, 0) }, uDHz: { value: new THREE.Vector3(0, 0, 3.5) },
    // (uDAR: 1 in a headset's AR around you (v329): what fades at the far sphere fades to nothing, the room, not to uDFog)
    uDAR: { value: 0 } },
  core: { r: 1.5, b: -1.5 }, lim: 3, cut: 3, z: 7.3, medKey: false, root: null, sets: null, F: null, Q: null, E: 90, az: 0, eye: [0, 0, 1], xr: false, ar: false, arOpen: true,
  // the surround's room (metres, src/SPEC.md "Surround"): the focus 1.2 m ahead and 0.7 m under your eyes; the chamber a
  // half ellipsoid over the plane, 2.4 m about the focus's vertical and 1.8 m high, its crown a cone (cone: its radius at
  // most 1.6 x 2.4 m x the share of the height left): its wall about 1.1 m behind your eyes at their height, 0.68 m over
  // your head, at least 0.61 m from the eyes everywhere (the floor 0.56 m under them); no clear ball about the head
  // since 14 December 2026 (the owner: nothing vanishes as your head comes close, the clear ball included): a cloud
  // keeps 0.42 m in depth from where the room seats your eyes instead (seat, fixed like the room, nucleus.js); the far sphere 12 m (8 m until v329: the owner, in
  // the park, "make the cutoff dome larger in general"), surfaces pulled in onto a dome at about 0.86 of it (dome),
  // elements faded over its last fade; m: metres a view unit (XR.baseR). arOpen (v329): in AR the solid levels' rooms
  // (diveRoom) are left out, so over the cut's floor the real room shows, not the tissue's dome
  sur: { on: false, ahead: 1.2, below: 0.7, chamber: 2.4, high: 1.8, cone: 1.6, seat: 0.42, far: 12, dome: 0.86, fade: 0.2, m: 0.36, tmax: 0.3, octHi: 40, lod: 0.12 },
};
// Around you, the clear room (content frame, view units; needs uPlane, uCoreR, uDCeil declared): diveCh(c), whether c
// is in it (the half ellipsoid over the plane); diveChD(c), about how far c lies outside it
// (negative inside). The room's top is a dome, not a flat ceiling, so a level face that rises through it (a cell's top,
// a layer of mitochondria) is opened as a shrinking disc, never revealed whole in one frame; and its crown is a cone
// (radius at most sur.cone times uCoreR times the height left), so that disc shrinks at a steady rate to its last
// point, not at the square-root rate of a round top (the skin, the envelope passing over you).
const DIVE_CH = `
bool diveCh(vec3 c) {
  if (c.y <= uPlane) return false;
  float y = (c.y - uPlane) / (uDCeil - uPlane), r = length(c.xz) / uCoreR;
  return r * r + y * y < 1.0 && r < ${DIVE.sur.cone.toFixed(2)} * (1.0 - y);
}
float diveChD(vec3 c) {
  float a = uCoreR, b = uDCeil - uPlane, y = max(c.y - uPlane, 0.0), q = length(c.xz), k = ${DIVE.sur.cone.toFixed(2)} * a / b;
  float e = max(max((sqrt(q * q / (a * a) + y * y / (b * b)) - 1.0) * min(a, b), (q - k * (b - y)) / sqrt(1.0 + k * k)), uPlane - c.y);
  return e;
}`;
// whether a point (content frame, view units) is cut away: above the plane in the core (ball, page) or in the clear room
// (around you), outside the core, under its floor, or beyond the far sphere
const DIVE_OUT = `${DIVE_CH}
bool diveOut(vec3 c) {
  if (uDSur > 0.5) return diveCh(c) || dot(c, c) > uDFar * uDFar;
  return c.y > uPlane || c.y < uCoreB || dot(c.xz, c.xz) > uCoreR * uCoreR;
}`;
// (diveClip's { plane: false }: the same cut without the section plane and, around you, without the clear room: only the
// far sphere there; the core's radius and floor in a ball. For the leaf, the helix,
// which nothing lies under for the plane to reveal; it replaces diveOut's body in that material's shaders)
const DIVE_OUT_NP = `bool diveOut(vec3 c) {
  if (uDSur > 0.5) return dot(c, c) > uDFar * uDFar;
  return c.y < uCoreB || dot(c.xz, c.xz) > uCoreR * uCoreR;
}`;
// (diveClip's { room: false } (v329, the Giant Ferris Wheel): around you no clear room, only the far sphere, so a tall landmark beyond the focus stands whole over the floor (the owner: the wheel was cut
// off at the plane's height from Z 2.5 to 1.65, a stub of its foot); in a ball and on a page the cut as diveOut's)
const DIVE_OUT_NR = `bool diveOut(vec3 c) {
  if (uDSur > 0.5) return dot(c, c) > uDFar * uDFar;
  return c.y > uPlane || c.y < uCoreB || dot(c.xz, c.xz) > uCoreR * uCoreR;
}`;
const DIVE_OUT_RE = /bool diveOut\(vec3 c\) \{[^}]*\}/g;
// around you a surface's far part is pulled in onto a dome just inside the far sphere (each level a little nearer than the
// one it lies in, by its scale: no two fight), so the ground runs to the horizon and a membrane or the envelope closes
// round you whole, never cut off at the far sphere; an element fades to the backdrop's colour over the sphere's last fifth
const DIVE_FAR = `
float diveDomeR() { return uDFar * clamp(${DIVE.sur.dome.toFixed(3)} + 0.004 * log2(max(length(modelMatrix[0].xyz), 1e-30)), 0.7, 0.95); }`;
const DIVE_CLIP_V = `
uniform float uPlane, uCoreR, uCoreB, uDSur, uDCeil, uDFar;
uniform mat4 uCI, uRootW;
varying vec3 vDiveP;
vec3 diveCP(vec3 p) { return (uCI * (modelMatrix * vec4(p, 1.0))).xyz; }
// a point's depth and size as they would be from where the room seats your eyes (uDSeat), looking the way you look, not
// from your head: diveSeatZ(z), z the point's view depth (-mv.z); diveSeatPx(px, z), px its size drawn at that depth. A
// fade by a point's depth or size is then the zoom's and the room's, never your head's: leaning in, a point grows but
// stays (the owner, 14 December 2026); with your head at the seat both are the drawn ones. On a page (uDSeat.w 0) z, px
uniform vec4 uDSeat;
uniform float uDSeatR;
float diveSeatZ(float z) { return uDSeat.w > 0.5 ? z + (viewMatrix * (uRootW * vec4(uDSeat.xyz, 1.0))).z : z; }
float diveSeatPx(float px, float z) { return px * z / max(diveSeatZ(z), 1e-6); }
${DIVE_OUT}
${DIVE_FAR}
`;
const DIVE_CLIP_F = `
uniform float uPlane, uCoreR, uCoreB, uDSur, uDCeil, uDFar;
varying vec3 vDiveP;
${DIVE_OUT}
`;
// Around you, a fade towards the far sphere (v329, the owner in AR: "let the real world through where it makes sense"):
// diveFogA(c, a, k), c the colour, a its alpha, k how far faded (0..1). In VR around you towards the backdrop's colour
// uDFog (in a ball and on a page k is 0, nothing fades); in AR (uDAR 1) to nothing, so the room shows through. How
// depends on the material's blending, uDBl (the fix round of v329): drawn opaque (uDBl 0, no blending, its alpha reaches
// the passthrough as written) colour and alpha together, premultiplied; while it blends (uDBl 1: transparent, or an
// additive one) the alpha alone, since the blend multiplies the colour by it again (both together drew a dark rim).
// diveClip gives each material it clips its own uDBl (diveBlU) and diveSee keeps it in step when a material turns
// see-through; a material without one reads 0 (opaque). Needs uDFog declared first; uDAR and uDBl are declared once
// whatever pastes them (the guard).
const DIVE_FOGA = `
#ifndef DIVE_AR
#define DIVE_AR
uniform float uDAR, uDBl;
#endif
vec4 diveFogA(vec3 c, float a, float k) { return uDAR > 0.5 ? (uDBl > 0.5 ? vec4(c, a * (1.0 - k)) : vec4(c, a) * (1.0 - k)) : vec4(mix(c, uDFog, k), a); }`;
// a material's uDBl for diveFogA: 1 while it blends (transparent, or not NormalBlending: three.js blends those even when
// opaque), else 0
const diveBl = m => (m.transparent || m.blending !== THREE.NormalBlending ? 1 : 0);
// see-through or solid (a level fading in): transparent, depthWrite and its uDBl together
function diveSee(m, see) { m.transparent = see; m.depthWrite = !see; const b = m.userData.diveBl; if (b) b.value = diveBl(m); }
// a material's own uDBl (one per uniforms object: materials that share their uniforms share it, and turn see-through together)
function diveBlU(m, u) { const b = (u && u.uDBl) || m.userData.diveBl || { value: diveBl(m) }; m.userData.diveBl = b; if (u) u.uDBl = b; return b; }
// (the fade's own names, uDFade: from, to (0 to 0: none), so no set's own uniforms collide with it)
const DIVE_FADE_F = `
uniform vec3 uDFog;
uniform vec2 uDFade;
float diveFade() { return uDFade.y > 0.0 ? smoothstep(uDFade.x, uDFade.y, length(vDiveP)) : 0.0; }
${DIVE_FOGA}
`;
const DIVE_CLIP_DISCARD = 'if (diveOut(vDiveP)) discard;';
// (around you every element drawn of triangles or lines is cut by the fragment, never by the vertex: an element larger
// than the room's margin (a pore ring, a nucleosome, a linker's cylinder, the helix's tube, a line) had its vertices in
// the room thrown out of clip space one by one, and the triangle left drew a sliver to the corner of the view, the
// owner's "edges stretching into infinity" (the glitch hunt of e24186a); in a ball and on a page the vertex cut stays)
const DIVE_CLIP_BIG = 'if (uDSur > 0.5 && diveOut(vDiveP)) discard;';
// a cut face's quad (12 view units square at the plane) reaching out to the far sphere around you, and its fragments
// cut to the chamber's floor ... the far sphere (uDSur) or the core (a ball): DIVE_FACE_V in its vertex shader
// (vP = diveFaceP(position)), DIVE_FACE_F's diveFaceCut(vP) first in its fragment shader
const DIVE_FACE_V = `uniform float uDFaceK;
vec3 diveFaceP(vec3 p) { return vec3(p.x * uDFaceK, uPlane, p.z * uDFaceK); }`;
const DIVE_FACE_F = `uniform float uDSur, uDFar, uCoreR;
uniform vec3 uDEye, uDFog;
// (a ball: each face's own cut, unchanged; around you also the far sphere)
bool diveFaceCut(vec3 p) { return uDSur > 0.5 && dot(p.xz, p.xz) > uDFar * uDFar; }
// around you a face's colour fades to the backdrop's over the far sphere's last fifth (no rim at the far sphere)
vec3 diveFaceFog(vec3 c, vec3 p) { return uDSur > 0.5 ? mix(c, uDFog, smoothstep(uDFar * ${(1 - DIVE.sur.fade).toFixed(3)}, uDFar, length(p))) : c; }
${DIVE_FOGA}
// (the same as the fragment's whole colour, alpha a: in AR to nothing, the room, v329)
vec4 diveFaceFogA(vec3 c, vec3 p, float a) { return diveFogA(c, a, uDSur > 0.5 ? smoothstep(uDFar * ${(1 - DIVE.sur.fade).toFixed(3)}, uDFar, length(p)) : 0.0); }
uniform vec2 uDLod;
float diveLodAt(vec3 p) { return uDSur > 0.5 ? smoothstep(uDLod.x, uDLod.y, length(p.xz)) : 0.0; }
// (the floor away from the focus, around you: a flat colour, the level's own mean, from uDLod.y to 1.35 times it (about
// 1 m to 1.4 m from the focus): the bench's A/B among the cells had the floor at 6 to 7 ms with its lattice; a room's
// dome keeps its lattice, without grain)
#ifdef DIVE_ROOM
// (a room keeps its lattice, without grain: the tissue round and over you; but a face's lattice is painted in the plane,
// so on the dome's steep foot, wall steeper than about 60 degrees, it ran up the wall in streaks (the glitch hunt of
// e24186a): there the room takes the level's flat mean, the floor's colour at its rim, so wall and floor meet unseen)
varying float vDRoomNy;
float diveFlatAt(vec3 p) { return 1.0 - smoothstep(0.08, 0.3, vDRoomNy); }
#else
float diveFlatAt(vec3 p) { return uDSur > 0.5 ? smoothstep(uDLod.y, 1.35 * uDLod.y, length(p.xz)) : 0.0; }
#endif
float diveFaceFade(vec3 p) { return uDSur > 0.5 ? smoothstep(uDFar * ${(1 - DIVE.sur.fade).toFixed(3)}, uDFar, length(p)) : 0.0; }
// detail by distance around you: the octaves' pixels shrink with the eye's distance (1 at the focus's)
float diveFarK(vec3 p) { return uDSur > 0.5 ? clamp(length(uDEye) / max(length(uDEye - p), 1e-3), 0.05, 4.0) : 1.0; }`;
// Clip a material by the section plane and the core (one chunk for all, section 4): points (and, in a ball and on a page,
// lines and triangles) are moved outside clip space in the vertex shader (no discard, no fill); around you lines and
// triangles discard in the fragment shader (DIVE_CLIP_BIG); a shell ({ shell: true }: skin, capsule, membranes, envelope)
// discards in the fragment shader. A ShaderMaterial's shaders are edited (the vertex code goes at the end of main, its
// position from opts.pos, default 'position'; for an InstancedMesh pass '(instanceMatrix * vec4(position, 1.0)).xyz');
// a built-in material gets an onBeforeCompile. Returns mat.
// Around you a shell's vertices beyond the dome are pulled in onto it (a whole surface, no rim: DIVE_FAR), and every other
// material fades to the backdrop's colour over the far sphere's last fifth (an additive one to nothing, a blended one by
// alpha): what crosses the far sphere is gone by then, never cut off. (An instanced shell, opts.pos given, is a crowd of
// elements, not one surface: it fades.)
function diveClip(mat, opts = {}) {
  // (points: one vertex is the whole element, so the vertex cut is exact and stays everywhere; opts.points overrides the
  // guess from the material)
  const pts = opts.points !== undefined ? !!opts.points : !!(mat.isPointsMaterial || (mat.isShaderMaterial && /gl_PointSize/.test(mat.vertexShader)));
  const shell = !!opts.shell, pos = opts.pos || 'position', big = !shell && !pts, fd = shell ? DIVE_CLIP_DISCARD : DIVE_CLIP_BIG;
  const dome = shell && !opts.pos;
  // (around you an instance whose centre is past the far sphere is dropped whole by the vertex: it is faded out by then)
  const inst = /instanceMatrix/.test(pos) ? 'instanceMatrix[3].xyz' : null;
  const vcut = shell ? '' : pts ? ' if (diveOut(vDiveP)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);'
    : ' if (uDSur < 0.5 && diveOut(vDiveP)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);'
      + (inst ? ` if (uDSur > 0.5) { vec3 dc0 = diveCP(${inst}); if (dot(dc0, dc0) > uDFar * uDFar) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }` : '');
  // (a pulled-in surface fades to the medium as its true distance goes from 1.2 to 2 far spheres: a level is dropped
  // only once its child's ball is past 2 (diveTMax), so nothing of it is left to vanish then; the ground hazes to the sky)
  const tail = `vDiveP = diveCP(${pos});${vcut}`
    + (dome ? ' vDiveK = 0.0; if (uDSur > 0.5) { float dl = length(vDiveP), dr = diveDomeR(); vDiveK = smoothstep(1.2 * uDFar, 2.0 * uDFar, dl); if (dl > dr) { vDiveP *= dr / dl; gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vDiveP, 1.0); } }' : '');
  // (opts.plane === false: no section plane, no clear room, DIVE_OUT_NP; mat.userData.diveAdd: an additive material drawn
  // with CustomBlending (alpha only as much as it glows, the AR lesson, S5) fades as an additive one)
  const np = opts.plane === false, nr = !np && opts.room === false, npf = s => (np ? s.replace(DIVE_OUT_RE, DIVE_OUT_NP) : nr ? s.replace(DIVE_OUT_RE, DIVE_OUT_NR) : s);
  // (v329: in AR an opaque one, and a shell pulled onto the dome, fade to nothing, the room: diveFogA, by the material's
  // own uDBl, solid or blending, so a shell that turns see-through while it fades in fades right in both)
  const fade = dome ? 'gl_FragColor = diveFogA(gl_FragColor.rgb, gl_FragColor.a, vDiveK);' : mat.blending === THREE.AdditiveBlending || mat.userData.diveAdd ? 'gl_FragColor.rgb *= 1.0 - diveFade();'
    : mat.transparent ? 'gl_FragColor.a *= 1.0 - diveFade();' : 'gl_FragColor = diveFogA(gl_FragColor.rgb, gl_FragColor.a, diveFade());';
  const pre = shell || big ? m => m + '\n  ' + fd : m => m;
  if (mat.isShaderMaterial) {
    mat.uniforms = Object.assign(mat.uniforms || {}, DIVE.u);
    diveBlU(mat, mat.uniforms);
    const i = mat.vertexShader.lastIndexOf('}');
    mat.vertexShader = DIVE_CLIP_V + (dome ? 'varying float vDiveK;\n' : '') + mat.vertexShader.slice(0, i) + '  ' + tail + '\n' + mat.vertexShader.slice(i);
    // (the fade at the end of main: every set's fragment shader ends with its main)
    let f = mat.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, pre);
    if (fade) { const j = f.lastIndexOf('}'); f = f.slice(0, j) + '  ' + fade + '\n' + f.slice(j); }
    mat.fragmentShader = (shell || big ? DIVE_CLIP_F : 'varying vec3 vDiveP;\n') + (dome ? 'varying float vDiveK;\n' : '') + (fade ? DIVE_FADE_F : '') + f;
    if (np || nr) { mat.vertexShader = npf(mat.vertexShader); mat.fragmentShader = npf(mat.fragmentShader); }
  } else {
    const prev = mat.onBeforeCompile;
    diveBlU(mat, null);
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, DIVE.u); sh.uniforms.uDBl = mat.userData.diveBl;
      const p = '(\n#ifdef USE_INSTANCING\ninstanceMatrix * vec4(transformed, 1.0)\n#else\nvec4(transformed, 1.0)\n#endif\n).xyz';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DIVE_CLIP_V + (dome ? 'varying float vDiveK;\n' : ''))
        .replace('#include <project_vertex>', `#include <project_vertex>\n${tail.replace(`diveCP(${pos})`, `diveCP(${p})`)}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (shell || big ? DIVE_CLIP_F : 'varying vec3 vDiveP;\n') + (dome ? 'varying float vDiveK;\n' : '') + (fade ? DIVE_FADE_F : ''))
        .replace(/void\s+main\s*\(\s*\)\s*\{/, pre).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + fade);
      if (np || nr) { sh.vertexShader = npf(sh.vertexShader); sh.fragmentShader = npf(sh.fragmentShader); }
    };
    mat.customProgramCacheKey = () => 'diveClip' + (shell ? 's' : big ? 'b' : 'p') + (dome ? 'd' : '') + (np ? 'n' : nr ? 'r' : '') + fade.length + (prev ? String(prev) : '');
  }
  mat.userData.diveClip = shell ? 'shell' : 'clip';
  return mat;
}
// Solid textures (section 4): value noise in octaves, each weighted by its wavelength on screen (from 4 px in, out by
// about 1,000 px), so nothing shimmers and nothing pops. Its input is x' / lambda per octave (x': the position less the
// focus, never absolute coordinates). In GLSL: diveOctave(xp, lam0, pxu): xp the position (focus at 0, set units), lam0
// the coarsest wavelength (set units), pxu the pixels a set unit spans at the focus (divePxu below, as a uniform).
// (diveNoise's own text, DIVE_NOISE_HASH: value noise on a lattice, diveHash at the eight corners, eased; its own constant so
// the bench's dive2.noise can swap it for DIVE_NOISE_TEX below, DIVE_OCTAVE's text the same as before byte for byte)
const DIVE_NOISE_HASH = `float diveNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(diveHash(i), diveHash(i + vec3(1, 0, 0)), f.x), mix(diveHash(i + vec3(0, 1, 0)), diveHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(diveHash(i + vec3(0, 0, 1)), diveHash(i + vec3(1, 0, 1)), f.x), mix(diveHash(i + vec3(0, 1, 1)), diveHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;
const DIVE_OCTAVE = `
float diveHash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
${DIVE_NOISE_HASH}
float diveOctK = 1.0;   // (around you: a cut face's diveFarK, set first in its main)
// (uDOctHi: the longest wavelength on screen an octave keeps, px; 0, unset: 1,000. Around you the tissue fills the whole
// view, not the ball's 40 degrees: the headset's first whole run around you had the liver to the cell at 23 to 26 ms,
// GPU 99 %, with eight octaves a call; around you only those up to about 40 px are computed, three or four)
uniform float uDOctHi;
// (diveLodW, 0..1, set first in a main: around you the far detail, away from the focus: a room's dome and the floor past
// most of the clear room's radius keep only the octaves under 12 px and none of the painted mitochondria; the second
// whole run had the lobules to the cell at 21 to 27 ms with every pixel of the view shaded in full)
float diveLodW = 0.0;
float diveOctave(vec3 xp, float lam0, float pxu) {
  // (wholly far detail, diveLodW 1: no grain at all, the level's mean; the bench: the lobule's room cost 10.7 ms and its
  // floor 6 ms among the cells with every octave computed)
  if (diveLodW >= 1.0) return 0.5;
  float s = 0.0, w = 0.0, lam = lam0, hi = uDOctHi > 0.0 ? mix(uDOctHi, 12.0, diveLodW) : 1000.0;
  pxu *= diveOctK;
  // (around you the loop starts at the first octave under the cap, i0 halvings in: near your eyes a texture's coarsest
  // octave can be tens of thousands of pixels, and ten halvings from it never reached the cap: a plain floor)
  float i0 = uDOctHi > 0.0 ? max(0.0, floor(log2(max(lam0 * pxu, 1e-6) / hi))) : 0.0;
  lam = lam0 * exp2(-i0);
  for (int i = 0; i < 10; i++) {
    // (the loop ends at the first octave under 4 px: lam only halves, so every later one is of weight 0. The lobules'
    // round, 4 December 2026: on the Quest -1.5 ms at s 139 on top of the mitochondria's and the warp's savings, -1.25 ms
    // in the nucleus, -1.1 ms in the chromatin, -0.5 ms in the cell, nothing at s 150 (jobs 20261204-044719-sitk,
    // 20261204-050044-1id3). A return before the loop when its first octave is already under 4 px cost 1.7 ms at s 150)
    float px = lam * pxu; if (px < 4.0) break; float a = smoothstep(4.0, 8.0, px) * (1.0 - smoothstep(0.5 * hi, hi, px));
    // (pxu is a uniform: the same octaves are off for every pixel, so skipping them is no divergent branch; the headset's
    // fill, WP9's whole run: two to four of the ten were computed for nothing)
    if (a > 0.0) { s += a * diveNoise(xp / lam + (float(i) + i0) * 7.31); w += a; }
    lam *= 0.5;
  }
  return w > 0.0 ? s / w : 0.5;
}
`;
// (the bench's dive2.octbrk, dxAb: false runs all ten steps again, as before)
dxTxt('octbrk', 'float px = lam * pxu; if (px < 4.0) break; float a = smoothstep(4.0, 8.0, px)', () => (dxAb('octbrk', true) === false ? 'float px = lam * pxu, a = smoothstep(4.0, 8.0, px)' : ''));
// The bench's dive2.noise (the Cloud Forest test scene, plan row CF, stage 2a; README.md, "Switches for the bench"; default
// 0): 1 swaps diveNoise's eight hashes for one lookup in a tiling noise texture (DNZ), eased the same way, so the same kind
// of noise in another pattern (the Cloud Forest study's experiment 2a: "diveOctave's hashes replaced by the tiling noise
// texture"). The texture, 256 x 256 RGBA bytes: red the lattice's values at one layer, green the next layer's, the layers
// offset by (37, 17) texels, so the eight corners are one bilinear fetch of two channels (repeating, linear, no mipmaps, as
// the hashes had none: diveOctave keeps no octave under 4 px, and a lattice under a pixel aliases alike). Every material whose text holds DIVE_NOISE_HASH takes it
// (dxTxt, found by its text): the grounds of the globe, the region and the city, every cut face and room, the backdrop's
// grain and the rest that paste DIVE_OCTAVE; diveDx gives each the uniform uDNz. Read every frame (diveDx); the texture
// made the first frame the switch is 1 (only ever in a bench job: no HOST.bench, no texture), the swapped text compiled
// once per material in the ab step's settle; 0, the default: nothing made, the text as built.
const DNZ = { n: 256, u: { value: null } };
const DIVE_NOISE_TEX = `uniform sampler2D uDNz;
float diveNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  vec2 v = texture2D(uDNz, (i.xy + vec2(37.0, 17.0) * i.z + f.xy + 0.5) * ${(1 / 256).toFixed(8)}).rg;
  return mix(v.x, v.y, f.z);
}`;
// the lattice's values: an integer hash of the texel's index (no Math.random, the same texture on every device)
function dnzTex() {
  if (DNZ.u.value) return DNZ.u.value;
  const N = DNZ.n, T = new Uint8Array(N * N), d = new Uint8Array(N * N * 4);
  for (let k = 0; k < N * N; k++) { let h = Math.imul(k ^ 0x5bd1e995, 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca77); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae3d); T[k] = (h ^ (h >>> 16)) & 255; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = 4 * (y * N + x); d[k] = T[y * N + x]; d[k + 1] = T[((y + 17) % N) * N + (x + 37) % N]; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return (DNZ.u.value = t);
}
const dnzOn = () => { const v = dxAb('noise', 0); return v === true || +v === 1; };
dxTxt('noise', DIVE_NOISE_HASH, () => (dnzOn() ? (dnzTex(), DIVE_NOISE_TEX) : ''));
// The bench's dive2.fill (the Cloud Forest test scene, plan row CF, stage 2a; README.md, "Switches for the bench"; default
// 0): a probe of the plan's cover model (its section 5: an opaque layer over a whole eye about 1.5 ms, then about 0.0027 ms
// an operation a pixel). 1, 2 and 3 draw one opaque layer over the whole of each eye at 0, 500 and 2,000 operations a
// pixel: a quad in clip space (each eye's whole viewport), drawn last (the end of the see-through list: renderOrder 1e9,
// no blending, so nothing the scene draws is skipped behind it), testing and writing depth as the scene's opaque things
// do, in front of all of them (clip z -0.9999). An operation: one fused multiply-add or one fract, in highp. They cannot be
// folded away: the count is a uniform (uN steps of ten: no unrolling to a constant), each step's input is the step
// before's (fract(x a + b), a and b uniforms: no closed form, no constant), the first is the pixel's place, and the last
// goes into the colour (times the uniform uQ). The mesh is made the first frame the switch is above 0 (only ever in a
// bench job); 0: nothing made, nothing drawn. Read every frame (diveFill, engine/e2_scene.js).
const DFILL = { mesh: null, ops: [0, 0, 500, 2000], step: 20, u: null };
function diveFill(mode, parent) {
  const m = Math.max(0, Math.min(3, Math.round(+mode || 0)));
  if (!DFILL.mesh) {
    if (!m || !parent) return;
    DFILL.u = { uN: { value: 0 }, uP: { value: new THREE.Vector4(1.6180339, 0.3183099, 0.0137, 0.0071) }, uQ: { value: 1 / 255 } };
    const mat = new THREE.ShaderMaterial({
      uniforms: DFILL.u, transparent: true, blending: THREE.NoBlending, depthTest: true, depthWrite: true,
      vertexShader: 'void main() { gl_Position = vec4(position.xy, -0.9999, 1.0); }',
      fragmentShader: `uniform int uN; uniform vec4 uP; uniform float uQ;
void main() {
  float x = fract(dot(gl_FragCoord.xy, uP.zw) + uP.y), a = uP.x, b = uP.y;
  for (int i = 0; i < 200; i++) {
    if (i >= uN) break;
    ${Array(10).fill('x = fract(x * a + b);').join(' ')}
  }
  gl_FragColor = vec4(vec3(0.16) + uQ * x, 1.0);
}`,
    });
    DFILL.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    DFILL.mesh.frustumCulled = false; DFILL.mesh.renderOrder = 1e9; DFILL.mesh.name = 'dive2.fill';
  }
  if (parent && DFILL.mesh.parent !== parent) parent.add(DFILL.mesh);
  DFILL.mesh.visible = m > 0;
  DFILL.u.uN.value = DFILL.ops[m] / DFILL.step;
}
// the pixels one set unit spans at the focus, at scale s (view units a unit): the view's 2 units fill the screen's height
const divePxu = s => s * K_PX().value;

// ------------------------------------------------------------------------------------- the shared look chunks --
// (src/README.md, "Shared look chunks": the synapse's lit(), sprites as lit balls, depth haze; a set opts in by pasting
// the chunk into its fragment shader before main; nothing uses them by itself. The material must go through diveClip,
// which gives it DIVE.u's uniforms (uDMed, uDHz) and vDiveP.)
// S1 diveLit: nothing black (the ambient leans to the medium, a hemisphere, a wrap), a coloured rim, a self term, a
// highlight. n, v unit vectors in the light's frame (view space, as dnucLit: the one light (-0.45, 0.6, 0.65)).
const DIVE_LIT = `
uniform vec3 uDMed;
vec3 diveLitG(vec3 base, vec3 n, vec3 v, vec3 rimC, float rimK, float self, float gloss, float shine) {
  vec3 l = normalize(vec3(-0.45, 0.6, 0.65));
  float nl = dot(n, l), df = max(nl, 0.0), wrap = 0.5 + 0.5 * nl, hemi = 0.5 + 0.5 * n.y;
  float fr = pow(1.0 - max(dot(n, v), 0.0), 2.5), sp = pow(max(dot(reflect(-l, n), v), 0.0), shine);
  vec3 amb = mix(vec3(0.30), 2.0 * uDMed, 0.35) * (0.7 + 0.6 * hemi);
  return base * (amb + 0.60 * df + 0.14 * wrap * wrap + self) + rimC * (rimK * fr) + vec3(gloss * sp);
}
vec3 diveLit(vec3 base, vec3 n, vec3 v, vec3 rimC, float rimK, float self) { return diveLitG(base, n, v, rimC, rimK, self, 0.16, 28.0); }
`;
// S3 diveHaze(p): aerial perspective, 0 at the focus's distance from the eye, rising from 1.05 to 2.2 times it (p: the
// content frame, vDiveP). The caller mixes towards its medium by its own strength.
const DIVE_HAZE = `
uniform vec3 uDHz;
float diveHaze(vec3 p) { float e = length(uDHz); return e > 0.0 ? smoothstep(1.05, 2.2, length(p - uDHz) / e) : 0.0; }
`;
// S2 diveBall(c, r2, base, px, med, haze, p): a point sprite as a lit ball. c = (gl_PointCoord - 0.5) * 2.0, r2 = dot(c, c)
// (discard r2 > 1 first), px the sprite's size in pixels (pass it as a varying), med the medium's colour, haze the
// strength of diveHaze(p) (0: none, the park's crowns). The limb is softened by COLOUR towards med over its last 2.5 px,
// not by alpha: these sprites write depth. Needs DIVE_HAZE pasted before it.
const DIVE_BALL = `
vec3 diveBall(vec2 c, float r2, vec3 base, float px, vec3 med, float haze, vec3 p) {
  float z = sqrt(max(1.0 - r2, 0.0)), r = sqrt(r2);
  vec3 n = vec3(c.x, -c.y, z), l = normalize(vec3(-0.45, 0.6, 0.65));
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - z, 2.5), sp = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0);
  vec3 col = base * (0.30 + 0.74 * df) * (0.78 + 0.22 * smoothstep(-0.8, 0.4, n.y)) + vec3(0.62, 0.80, 1.0) * 0.26 * fr + vec3(0.12 * sp);
  if (haze > 0.0) col = mix(col, med, haze * diveHaze(p));
  return mix(col, med, 0.6 * smoothstep(1.0 - 2.5 / max(px, 3.0), 1.0, r));
}
`;

// ------------------------------------------------------------------------------------------- the backdrop --
// a headset's backdrop in VR (section 7), a smooth function of Z only: space black, a dusk blue-rose over the city, a light
// evening sky over the park (the lawn in the sun, the zoom review: no longer floodlit at night), held until the eyes near
// the skin, then the body's dark warm red (from Z -0.5 to -1.1; the eyes pass the skin near -1.65), deep teal in tissue and cell,
// violet-grey in the nucleus; [r, g, b] 0..1. Around you the ground hazes to it at the far sphere (uDFog).
const DIVE_SKY = [[7.3, [0.01, 0.015, 0.03]], [5.0, [0.03, 0.04, 0.08]], [3.5, [0.30, 0.27, 0.38]], [1.0, [0.42, 0.44, 0.55]],
  [-0.5, [0.42, 0.44, 0.55]], [-1.1, [0.16, 0.04, 0.04]], [-2.5, [0.05, 0.12, 0.13]], [-4.5, [0.04, 0.10, 0.12]], [-5.5, [0.10, 0.09, 0.14]], [-8.4, [0.08, 0.08, 0.11]]];
// around you, a sky over your head from Z 5 to -1.2 (the zoom review: something overhead before the body): the backdrop's
// ball shaded as a gradient of DIVE_SKY's colour, a warm glow at the horizon to a darker zenith (the engine's stars are
// there above Z 4.6). Off: it adds a shaded layer over the half of the view the ground leaves (bench A/B first). The switch
// is the added gradient only: DIVE_SKY's lighter evening table above is the new look either way (the backdrop's colour).
const DX_SKY = false;
const diveSkyK = Z => (DX_SKY ? Math.max(0, Math.min(1, (Z + 1.2) / 0.4)) * Math.max(0, Math.min(1, (5.0 - Z) / 0.5)) : 0);
// (out: an array to write into, kept by the caller, so a headset's frame allocates nothing)
function diveSky(Z, out = [0, 0, 0]) {
  const S = DIVE_SKY;
  let a = S[S.length - 1][1], b = a, s = 0;
  if (Z >= S[0][0]) a = b = S[0][1];
  else for (let i = 1; i < S.length; i++) {
    if (Z < S[i][0]) continue;
    const x = (S[i - 1][0] - Z) / (S[i - 1][0] - S[i][0]);
    a = S[i - 1][1]; b = S[i][1]; s = x * x * (3 - 2 * x); break;
  }
  for (let j = 0; j < 3; j++) out[j] = a[j] + (b[j] - a[j]) * s;
  return out;
}

// Around you, inside the body the backdrop is the medium we are in, not a sky (src/SPEC.md, "Surround"): tissue, then the
// cytoplasm, then the nucleoplasm, dimmer than what floats in it; above Z -1.5 (your eyes still outside the skin, which
// they pass near -1.65) the sky itself.
// diveMed(Z) is its colour (the clear colour and what elements fade to); DIVE.bg, a ball just inside the far sphere with
// a soft grain of that colour (two noise samples, fixed in the room: a still backdrop), so no view inside the body is one
// flat colour. It draws last of the opaque things, depth tested, writing none: shaded only where nothing nearer stands
// (no full-view pass under everything), and before the see-through things, which blend over it.
const DIVE_MED = [[-1.5, null], [-1.9, [0.17, 0.06, 0.05]], [-2.6, [0.20, 0.08, 0.07]], [-4.3, [0.22, 0.11, 0.10]], [-4.8, [0.28, 0.16, 0.16]],
  [-6.45, [0.27, 0.16, 0.17]], [-6.85, [0.15, 0.12, 0.22]], [-8.4, [0.13, 0.11, 0.20]]];   // (the eyes pass the envelope near -6.7)
// the inside of the body re-keyed (the art review's top 1: dark cells, luminous blood): the tissue and the cytoplasm a
// deep wine, darker than the re-keyed cells (DPAL.tissue) that float in it; the body's and the nucleus's rows as above.
// Used while DIVE.medKey is true: the sets that re-key their colours (lobule, liver, cell) set it at their build, one
// switch for all, so no hand-over shows a medium of the other key.
const DIVE_MED_KEY = [[-1.5, null], [-1.9, [0.17, 0.06, 0.05]], [-2.6, [0.15, 0.05, 0.07]], [-4.3, [0.16, 0.06, 0.09]], [-4.8, [0.19, 0.08, 0.11]],
  [-6.45, [0.19, 0.09, 0.13]], [-6.85, [0.15, 0.12, 0.22]], [-8.4, [0.13, 0.11, 0.20]]];
function diveMed(Z, out = [0, 0, 0]) {
  const M = DIVE.medKey ? DIVE_MED_KEY : DIVE_MED;
  if (Z >= M[0][0]) return diveSky(Z, out);
  let a, b, x = 0;
  if (Z <= M[M.length - 1][0]) { a = b = M[M.length - 1][1]; }
  else for (let i = 1; i < M.length; i++) {
    if (Z < M[i][0]) continue;
    x = (M[i - 1][0] - Z) / (M[i - 1][0] - M[i][0]); x = x * x * (3 - 2 * x);
    a = M[i - 1][1] || diveSky(M[0][0], [0, 0, 0]); b = M[i][1]; break;
  }
  for (let j = 0; j < 3; j++) out[j] = a[j] + (b[j] - a[j]) * x;
  return out;
}
// the grain's strength: none above Z -1.5, whole from -1.9; twice that inside the nucleus (from Z -6.7 to -7.2: the
// nucleoplasm crowded with chromatin we do not draw, blotches of it round and over the chain)
const diveMedK = Z => (Z >= -1.5 ? 0 : Z <= -1.9 ? 1 + Math.min(1, Math.max(0, (-6.7 - Z) / 0.5)) : (-1.5 - Z) / 0.4);
function diveBackdrop(K, root) {
  const { THREE } = K;
  const m = new THREE.ShaderMaterial({
    uniforms: { uDFog: DIVE.u.uDFog, uK: { value: 0 }, uSky: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uDFog; uniform float uK, uSky; varying vec3 vD;
${DIVE_OCTAVE}
void main() { vec3 d = normalize(vD);
  if (uSky > 0.0) { float up = smoothstep(-0.05, 0.75, d.y); gl_FragColor = vec4(mix(uDFog * (1.0 + 0.25 * uSky) + vec3(0.05, 0.025, 0.0) * uSky, uDFog * (1.0 - 0.4 * uSky), up), 1.0); return; } float n = 0.65 * diveNoise(d * 7.0) + 0.35 * diveNoise(d * 23.0 + 5.1); gl_FragColor = vec4(uDFog * (1.0 + uK * (0.5 * n - 0.25)), 1.0); }`,
    side: THREE.BackSide, depthWrite: false,
  });
  const g = new THREE.SphereGeometry(1, 32, 16);
  DIVE.bg = new THREE.Mesh(g, m);
  DIVE.bg.renderOrder = 1000; DIVE.bg.frustumCulled = false; DIVE.bg.visible = false;
  root.add(DIVE.bg);
}

// --------------------------------------------------------------------------------------------- the atlas --
// The ruler's labels (section 6): 10^n metres, n from 7 to -10
const DIVE_RULER = ['10,000 km', '1,000 km', '100 km', '10 km', '1 km', '100 m', '10 m', '1 m', '10 cm', '1 cm', '1 mm', '100 µm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm', '0.1 nm'];
// (The label atlas of section 5 is scale.js's own: it draws the only labels the scene has; review of the code.)

// ------------------------------------------------------------------------------------------------ the frame --
// Set up (once, at load, before any set builds): sets is { key: set } for every level of DIVE_CHAIN (made by SETS[k](K),
// cheap); root the group they hang in. Composes the frames and gives each set DIVE.F[k] (diveBuild builds them after).
function diveSetup(K, sets, root) {
  DIVE_K = K;
  DIVE.sets = sets; DIVE.root = root;
  if (!DIVE.bg && root) diveBackdrop(K, root);
  const fr = diveFrames(sets);
  DIVE.F = fr.F; DIVE.Q = fr.Q;
  for (const k of DIVE_CHAIN) { const s = sets[k]; s.F = fr.F[k]; s.group.position.set(0, 0, 0); s.group.quaternion.set(...fr.Q[k]); }
  return fr;
}
// one level's geometry (a load step: each under 100 ms; a set may build in parts: build returns true while it has more)
function diveBuild(K, k) { const s = DIVE.sets[k]; DX_NEW = true; return s.build ? s.build(K, DIVE.F[k]) === true : false; }
const _dvh = new THREE.Vector3(), _dvc = [0, 0, 0], _dvd = [0, 0, 0], _dvm = new THREE.Matrix4(), _dvx = new THREE.Vector3(), _dvy = new THREE.Vector3(), _dvz = new THREE.Vector3(), _dvq = new THREE.Quaternion(), _dve = new THREE.Vector3(), _dva = new THREE.Vector3(0, 1, 0);
// Each frame: the zoom Z (and story time t, for idle motion), S the params (S.dz is written here); o: { xr (a headset:
// the core on, no page turn), sur (around you), ar (a headset's AR, v329: around you no backdrop, fades to the room), head (around you: your head in the scene's world frame, a Vector3; default
// your eyes where the room places them), eye ([x, y, z]: towards the eye from the focus, in the root's parent's frame;
// default [0, 0, 1]), az (degrees more about the content's up), dE (degrees more tilt) }. Turns the root about the focus, writes
// the shared uniforms, and for each level its scale 10^(L - Z), its turn, whether it draws (f from 10^-3 to 10^2.5, or
// the set's own drawn(Z)) and, when it draws, its update. Pure in Z (and t for idle motion): seeking gives the same.
const DIVE_AKEY = DIVE_CHAIN.map(k => k + '_a');
function diveApply(Z, t, S, o = {}) {
  const sets = DIVE.sets, root = DIVE.root, sur = !!(o.xr && o.sur), U = DIVE.u, R = DIVE.sur, ar = !!(o.xr && o.ar);
  DIVE.z = Z; U.uZ.value = Z; S.dz = Z; DIVE.xr = !!o.xr; DIVE.ar = ar; R.on = sur; U.uDAR.value = sur && ar ? 1 : 0;
  if (sur) {
    // around you: the content stands level in the room (its up the room's up, its south towards you), whatever Z: the
    // only motion is the growth about the focus; the eye's elevation over the focus is the tilt's value
    const hy = R.below / R.m, hz = R.ahead / R.m;
    DIVE.E = Math.atan2(hy, hz) * 180 / Math.PI; DIVE.az = 0;
    root.quaternion.identity();
  } else {
    const E = Math.max(5, Math.min(90, diveTilt(Z) + (o.dE || 0))) * Math.PI / 180, az = ((o.xr ? 0 : diveAz(Z)) + (o.az || 0)) * Math.PI / 180;
    DIVE.E = E * 180 / Math.PI; DIVE.az = az * 180 / Math.PI;
    // the content's frame: up leans from the screen's up towards the eye by E; north is screen-up at E = 90
    const d = o.eye || DIVE.eye;
    _dvz.set(d[0], d[1], d[2]).normalize();
    _dvy.set(0, 1, 0).addScaledVector(_dvz, -_dvz.y);
    if (_dvy.lengthSq() < 1e-8) _dvy.set(0, 0, -1);
    _dvy.normalize();
    const up = _dvx.copy(_dvz).multiplyScalar(Math.sin(E)).addScaledVector(_dvy, Math.cos(E));
    const south = _dvy.multiplyScalar(-Math.sin(E)).addScaledVector(_dvz, Math.cos(E));   // (-(north): north = up_s sinE - d cosE)
    const east = _dve.crossVectors(up, south);
    _dvm.makeBasis(east, up, south);
    root.quaternion.setFromRotationMatrix(_dvm).multiply(_dvq.setFromAxisAngle(_dva, az));
    U.uDEye.value.set(0, 0, 3.5);
  }
  root.position.set(0, 0, 0);
  // (in AR no backdrop, v329: the room is the sky over the city and park and the surround inside the body)
  if (DIVE.bg) { const k = sur && !ar ? diveMedK(Z) : 0, sk = sur && !ar ? diveSkyK(Z) : 0; DIVE.bg.visible = k > 0 || sk > 0; DIVE.bg.material.uniforms.uK.value = k; DIVE.bg.material.uniforms.uSky.value = sk; DIVE.bg.scale.setScalar(0.97 * R.far / R.m); }
  root.updateMatrixWorld(true);
  U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert();
  // the core (a ball in a headset), the chamber and the far sphere (around you), nothing on a page; DIVE.lim: how far
  // the rings of elements reach (view units), DIVE.cut: the radius the cut faces cover
  U.uDSur.value = sur ? 1 : 0;
  if (sur) {
    const fr = R.far / R.m;
    U.uCoreR.value = R.chamber / R.m; U.uCoreB.value = -fr; U.uDCeil.value = U.uPlane.value + R.high / R.m; U.uDFar.value = fr;
    U.uDFaceK.value = fr / 6; DIVE.lim = fr; DIVE.cut = R.chamber / R.m;
    U.uDFade.value.set(fr * (1 - R.fade), fr); U.uDOctHi.value = R.octHi; U.uDLod.value.set(R.lod * U.uCoreR.value, (R.lod + 0.3) * U.uCoreR.value);
    // your head (detail by distance from it): where the headset says, else where the room places your eyes (uDSeat,
    // which sizes the fades by a point's size: diveSeatPx)
    U.uDSeat.value.set(0, R.below / R.m, R.ahead / R.m, 1); U.uDSeatR.value = R.seat / R.m;
    if (o.head) _dvh.copy(o.head).applyMatrix4(U.uCI.value); else _dvh.set(0, R.below / R.m, R.ahead / R.m);
    U.uDEye.value.copy(_dvh);
    const c = diveMed(Z, _dvc); U.uDFog.value.setRGB(c[0], c[1], c[2]);
  } else {
    U.uCoreR.value = o.xr ? DIVE.core.r : 1e9; U.uCoreB.value = o.xr ? DIVE.core.b : -1e9; U.uDCeil.value = 1e9; U.uDFar.value = 1e9; U.uDFaceK.value = 1;
    U.uDFade.value.set(0, 0); U.uDOctHi.value = 0; U.uDSeatR.value = 0;
    // (a ball in a headset: your eyes where the scene was placed, the rig's origin, in the content frame; a page: none)
    if (o.seat) { _dvh.copy(o.seat).applyMatrix4(U.uCI.value); U.uDSeat.value.set(_dvh.x, _dvh.y, _dvh.z, 1); } else U.uDSeat.value.w = 0;
    DIVE.lim = DIVE.cut = o.xr ? DIVE.core.r : 3;
    // (the eye for DIVE_HAZE: 3.5 view units towards the eye from the focus, as a page's camera, in the content frame)
    const d = o.eye || DIVE.eye, dl = Math.hypot(d[0], d[1], d[2]) || 1;
    U.uDHz.value.set(3.5 * d[0] / dl, 3.5 * d[1] / dl, 3.5 * d[2] / dl).applyMatrix4(U.uCI.value);
  }
  if (sur) U.uDHz.value.copy(U.uDEye.value);
  { const c = diveMed(Z, _dvd); U.uDMed.value.setRGB(c[0], c[1], c[2]); }
  let rooms = false;
  for (let i = 0; i < DIVE_CHAIN.length; i++) {
    const k = DIVE_CHAIN[i], s = sets[k], sc = Math.pow(10, s.L - Z), lf = s.L - Z;
    const on = s.drawn ? !!s.drawn(Z) : lf >= DIVE_TIER.min && (lf <= diveTMax(i) || (sur && !!s.surKeep && s.surKeep(Z)));
    s.group.visible = on;
    s.group.scale.setScalar(sc);
    S[DIVE_AKEY[i]] = on ? 1 : 0;   // (keys made once: no string a frame)
    s.f = sc;
    if (s.mats) divePx(s, sc);
    if (on) s.update(S, t);
    if (s.rooms) for (const r of s.rooms) {
      r.room.visible = sur && on && r.face.visible && !(ar && DIVE.arOpen);
      if (r.room.visible) {
        rooms = true;
        const u = r.room.material.uniforms, b = r.cut && r.cut.s ? r.cut.s(Z) : null;
        u.uDRoomB.value.set(U.uPlane.value, r.cut ? r.cut.r(Z) : 0, r.cut ? r.cut.side : 0);
        if (b) u.uDRoomS.value.set(b[0], b[1], b[2], b[3]); else u.uDRoomS.value.w = 0;
      }
    }
  }
  // (where a room stands, the floor past its rim is behind its dome: the cut faces reach only a little past the rim then,
  // so their discarding shaders are not run over the whole far floor for nothing)
  if (sur && rooms) U.uDFaceK.value = 1.1 * R.chamber / R.m / 6;
}
// the levels drawn at Z, outermost first
const diveDrawn = Z => DIVE_CHAIN.filter((k, i) => { const s = DIVE.sets[k], lf = s.L - Z; return s.drawn ? s.drawn(Z) : lf >= DIVE_TIER.min && (lf <= diveTMax(i) || (DIVE.sur.on && !!s.surKeep && s.surKeep(Z))); });
// the largest log10 f a level draws at: 2.5 (a ball, a page); around you, while its child's ball has not yet passed the
// far sphere (its own content beyond the child's still shows there), plus sur.tmax. (A level whose child's boundary
// lies just over the focus, though the child's ball is far larger than the far sphere, keeps drawing by its own
// surKeep(Z) while that boundary is under one and a half times the clear room's top: the body's wall over the liver's
// capsule, the cytoplasm over the nuclear envelope; past that the child's room or surface closes over you, so the level
// goes unseen.)
function diveTMax(i) {
  const R = DIVE.sur;
  if (!R.on || i >= DIVE_CHAIN.length - 1 || !DIVE.sets) return DIVE_TIER.max;
  const a = DIVE.sets[DIVE_CHAIN[i]], b = DIVE.sets[DIVE_CHAIN[i + 1]];
  return Math.max(DIVE_TIER.max, Math.log10(R.far / R.m) + a.L - b.L + R.tmax);
}
// the view's width in words, on a 1-2-5 ladder ("about 3 km"), for the read-outs
function diveSize(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  let u = U[U.length - 1];
  for (const x of U) if (m >= x[0] * 0.95) { u = x; break; }
  const v = m / u[0], e = Math.floor(Math.log10(v)), f = v / Math.pow(10, e), g = f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10;
  const n = g * Math.pow(10, e);
  return `about ${n >= 1 ? Math.round(n).toLocaleString('en-GB') : String(+n.toPrecision(1))} ${u[1]}`;
}

// ------------------------------------------------------------------------------------------- the room --
// Around you, a solid level's cut is a room (src/SPEC.md, "Surround"): the clear room's dome (a half ellipsoid over the
// plane), drawn with the level's own cut face's material (a clone sharing its uniforms, so its update drives both), the
// solid texture taken at each point's own place. Standing in the body's wall, the liver or the lobules, the tissue rises
// round you and closes over you; where the face leaves its level out (outside the liver, in the body's cavity) the wall
// is open. A room draws first (renderOrder 1 + its level / 100, before every level's own things at 10 and on) and, as its
// face, writes depth where the face does: the nearest surface first, so what lies beyond it in the solid is rejected by
// depth before it is shaded (the saving around you); the rooms of one place never overlap (cut), so none is shaded twice.
// cut: { side, r(Z), s(Z) }, where this room leaves the dome to another level's: a ball of radius r(Z) about the focus
// on the plane, the room kept outside it (side -1: the liver's) or inside it (side 1: the lobule's), so the hand-over
// is a sphere growing about the focus, as on the floor, never a swap; s(Z), [x, y, z, r] (view units from the focus) or
// null, a ball the room is kept inside (the lobule's: the liver's dome). (No clear ball about your head since 14 December 2026.)
// diveApply shows a room only around you and while its face shows, and writes its balls (uDRoomB, uDRoomS). Returns
// the room.
// (the hand-over ball: the lobule's face's radius about the focus)
const diveLobR = Z => (DIVE.sets && DIVE.sets.lobule && DIVE.sets.lobule.faceR ? DIVE.sets.lobule.faceR(Z) : 0);
// (the lobule's room also stays inside the liver's dome, liver.js's domeV: over the capsule the body's wall is the room)
const diveLivS = Z => (DIVE.sets && DIVE.sets.liver && DIVE.sets.liver.domeV ? DIVE.sets.liver.domeV(Z) : null);
const DIVE_ROOM_UNDER = { side: -1, r: diveLobR }, DIVE_ROOM_OVER = { side: 1, r: diveLobR, s: diveLivS };
function diveRoom(K, set, face, cut = null) {
  const { THREE } = K;
  if (!DIVE.roomG) {
    const n = 96, rows = 16, P = [], I = [];
    for (let j = 0; j <= rows; j++) {
      // (the clear room's shape, diveCh: the half ellipsoid, its crown a cone)
      const y = Math.sin(j / rows * Math.PI / 2), r = Math.min(Math.sqrt(Math.max(0, 1 - y * y)), DIVE.sur.cone * (1 - y));
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; P.push(Math.cos(a) * r, y, Math.sin(a) * r); }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    DIVE.roomG = new THREE.BufferGeometry();
    DIVE.roomG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
    DIVE.roomG.setIndex(I);
  }
  const m = face.material.clone();
  m.uniforms = Object.assign({}, face.material.uniforms, { uDRoomB: { value: new THREE.Vector3(0, 0, 0) }, uDRoomS: { value: new THREE.Vector4(0, 0, 0, 0) } });   // (the face's own uniform objects)
  // (vDRoomNy: how level the dome is there, the up part of the half ellipsoid's normal: 0 at its foot, 1 at its top)
  m.vertexShader = `uniform mat4 uRootW; uniform float uPlane, uCoreR, uDCeil; varying vec3 vP; varying float vDRoomNy;
void main() { vP = vec3(position.x * uCoreR, mix(uPlane, uDCeil, position.y), position.z * uCoreR);
  vec2 g = vec2(length(position.xz) / uCoreR, position.y / max(uDCeil - uPlane, 1e-9)); vDRoomNy = g.y / max(length(g), 1e-9);
  gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`;
  // (uDRoomB: the plane's height, the ball's radius, its side: its own name, so no face's uniforms collide)
  // (and a room is far detail throughout, diveLodW 1, the face's own diveLodAt left out: its rim meets the floor's, 1 there.
  // That takes out the grain and the painted mitochondria only: the room still paints the lattice, the cells, their nuclei,
  // the red cells and the triads, so the lobule's room cost about 3.4 ms of GPU at s 139 on the Quest, not 1.4 (the
  // lobules' diagnosis, 3 December 2026); after the round of 4 December its warp's noise is gone where it is of weight 0)
  m.fragmentShader = '#define DIVE_ROOM\nuniform vec3 uDRoomB; uniform vec4 uDRoomS;\n' + m.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, x => x + `
  { vec3 ds = vP - uDRoomS.xyz; float rb = dot(vP.xz, vP.xz) + pow(max(vP.y - uDRoomB.x, 0.0), 2.0) - uDRoomB.y * uDRoomB.y;
    if (rb * uDRoomB.z > 0.0 || (uDRoomS.w > 0.0 && dot(ds, ds) > uDRoomS.w * uDRoomS.w)) discard; }
  diveLodW = 1.0;`).replace(/diveLodW = diveLodAt\(vP\);/, '');
  m.side = THREE.DoubleSide; m.polygonOffset = false;
  const r = new THREE.Mesh(DIVE.roomG, m);
  r.frustumCulled = false; r.visible = false; r.renderOrder = 1 + DIVE_CHAIN.indexOf(set.key || '') / 100;
  set.group.add(r);
  (set.rooms = set.rooms || []).push({ room: r, face, cut });
  return r;
}

// ------------------------------------------------------------------------------------------------- the stub --
// A placeholder level (WP0, until each set's builder replaces it): a ball of the level's true size (its unit ball, radius
// 1 in its own units) at its true place, cut by the section plane, and its speck while it is small. Every set file
// starts as `SETS.<key> = function (K) { return diveStub(K, '<key>'); };`. The focus sits 0.8 of the way up each ball
// (its child's ball inside it, below the plane until it fills the view; test D); the globe's child sits under Vienna.
function diveStub(K, key, opts = {}) {
  const { THREE } = K, set = K.newSet(key), i = DIVE_CHAIN.indexOf(key), ck = DIVE_CHAIN[i + 1] || null;
  const Lkey = DIVE_LKEY[key], L = ZL(Lkey), R = opts.r || 1, Fy = 0.8, col = K.rgb(DCOL[key] || '#ffffff');
  const rc = ck ? Math.pow(10, ZL(DIVE_LKEY[ck]) - L) : 0;
  let child = ck ? { at: [0, Fy * (1 - rc), 0], q: [0, 0, 0, 1] } : { at: [0, Fy, 0], q: [0, 0, 0, 1] };
  if (key === 'globe') {
    // Vienna (48.21 N, 16.37 E) on the unit sphere (+y the north pole, +z longitude 0): its region's +y the local up,
    // its -z north
    const la = 48.2082 * Math.PI / 180, lo = 16.3738 * Math.PI / 180, V = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
    const P = [0, 1, 0], dp = V[1], N = [P[0] - V[0] * dp, P[1] - V[1] * dp, P[2] - V[2] * dp], nl = Math.hypot(...N), Nn = N.map(x => x / nl);
    const Zs = Nn.map(x => -x), X = [V[1] * Zs[2] - V[2] * Zs[1], V[2] * Zs[0] - V[0] * Zs[2], V[0] * Zs[1] - V[1] * Zs[0]];
    child = { at: V.map(x => x * (1 - Fy * rc)), q: dqBasis(X, V, Zs) };
  }
  // the shape: a ball, shaded by its normal, its inside darker (seen once the plane has cut it open)
  const geo = new THREE.SphereGeometry(R, 48, 32);
  const sh = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
void main() { vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uW; varying vec3 vN; varying vec3 vV;
void main() { vec3 n = normalize(vN); float l = gl_FrontFacing ? 0.45 + 0.55 * max(0.0, dot(n, normalize(vec3(-0.4, 0.6, 0.7)))) : 0.32 + 0.18 * abs(n.z);
  float rim = pow(1.0 - abs(dot(n, normalize(vV))), 3.0); gl_FragColor = vec4(uCol * l + rim * 0.15, uW); }`,
    side: THREE.DoubleSide,
  });
  diveClip(sh, { shell: true });
  const F0 = () => set.F || [0, 0, 0];
  const mesh = new THREE.Mesh(geo, sh);
  // the cut face (section 4): a quad at the section plane in the content frame (12 view units square about the focus),
  // drawn only inside the ball (its centre uC and radius uR in view units, written each frame) with a solid texture
  // (diveOctave); it writes no depth and draws before the deeper levels, so a child below it still shows
  const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
  const fm = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col[0] * 0.8, col[1] * 0.8, col[2] * 0.8) }, uC: { value: new THREE.Vector3() }, uR: { value: 1 }, uS: { value: 1 }, uPxu: { value: 1 } },
    vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
    fragmentShader: `uniform vec3 uCol, uC; uniform float uR, uS, uPxu; varying vec3 vP;
${DIVE_OCTAVE}
${DIVE_FACE_F}
void main() { vec3 d = vP - uC; if (dot(d, d) > uR * uR || diveFaceCut(vP)) discard; diveOctK = diveFarK(vP); float n = diveOctave(vP / uS, ${(R * 0.5).toFixed(3)}, uPxu);
  float rim = smoothstep(0.92, 1.0, length(d) / uR); gl_FragColor = diveFaceFogA(uCol * (0.75 + 0.5 * n) * (1.0 - 0.35 * rim), vP, 1.0); }`,
    side: THREE.DoubleSide, depthWrite: false,
  });
  Object.assign(fm.uniforms, DIVE.u);
  const face = new THREE.Mesh(fg, fm);
  face.frustumCulled = false;
  // the speck: one point at the ball's centre, its area following f^2, under a pixel its alpha the area it covers
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
  const pm = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: 2 * R }, uPx: K.U.uPx },
    vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
    transparent: true, depthWrite: false,
  });
  diveClip(pm);
  set.mats.push(sh, pm, fm);
  const speck = new THREE.Points(pg, pm);
  mesh.visible = speck.visible = face.visible = false;
  // (outer levels first: a deeper level draws over its parent's cut face)
  mesh.renderOrder = 10 + 3 * i; face.renderOrder = 11 + 3 * i; speck.renderOrder = 12 + 3 * i;
  set.group.add(mesh, face, speck);
  const triN = geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
  return Object.assign(set, {
    L, Lkey, child, childKey: ck, stub: true, params: {}, labels: [], anchors: { focus: [0, 0, 0] },
    tiers: { speck: DIVE_TIER.speck, shape: [DIVE_TIER.shape[0], DIVE_TIER.max] },
    // the geometry, made once the frames are known: every position less the focus (float32 near the focus)
    build(K2, F) {
      set.F = F;
      geo.translate(-F[0], -F[1], -F[2]);
      const pp = pg.attributes.position.array; pp[0] = -F[0]; pp[1] = -F[1]; pp[2] = -F[2];
      geo.computeBoundingSphere(); pg.computeBoundingSphere();
      set.prime = [geo, pg, fg];
      return false;
    },
    prime: [geo, pg, fg],
    update(S) {
      const f = Math.pow(10, L - S.dz), wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, DIVE_TIER.shape[0], null);
      speck.visible = wS > 0.003; pm.uniforms.uW.value = wS;
      mesh.visible = wB > 0.003; sh.uniforms.uW.value = wB;
      const see = wB < 0.999;
      diveSee(sh, see);
      // the cut face, where the plane crosses the ball: its centre (from the focus, content frame) and radius in view units
      const sc = f, c = dqRot(DIVE.Q[key], F0().map(x => -x)), u = fm.uniforms;
      u.uC.value.set(c[0] * sc, c[1] * sc, c[2] * sc); u.uR.value = R * sc; u.uS.value = sc; u.uPxu.value = divePxu(sc);
      const pl = DIVE.u.uPlane.value - c[1] * sc;
      face.visible = mesh.visible && Math.abs(pl) < R * sc;
    },
    // the fraction of the view's disc (radius 1 view unit) the ball covers, seen along the eye's line: its centre is F
    // from the focus (radius-1 disc, ball radius 10^(L - Z) R)
    cover(Z, view = 1) {
      const s = Math.pow(10, L - Z), rho = R * s, F = F0(), c = Math.hypot(F[0], F[2]) * s;
      return diveDiscCover(c, rho, view);
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - R * (key === 'globe' ? 1.025 : 1),   // (the globe's: with its air)
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const f = Math.pow(10, L - Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > DIVE_TIER.max) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, DIVE_TIER.shape[0], null);
      return { draws: (wS > 0.003 ? 1 : 0) + (wB > 0.003 ? 2 : 0), tris: wB > 0.003 ? triN + 2 : 0, points: wS > 0.003 ? 1 : 0, segs: 0 };
    },
  });
}
// the area of a disc of radius rho whose centre is c from the centre of a disc of radius v, inside it, as a fraction of
// the second disc's area
function diveDiscCover(c, rho, v = 1) {
  if (rho <= 0) return 0;
  if (c + v <= rho) return 1;
  if (c + rho <= v) return (rho * rho) / (v * v);
  if (c >= rho + v) return 0;
  const a = rho * rho * Math.acos(clampD((c * c + rho * rho - v * v) / (2 * c * rho))) + v * v * Math.acos(clampD((c * c + v * v - rho * rho) / (2 * c * v)))
    - 0.5 * Math.sqrt(Math.max(0, (-c + rho + v) * (c + rho - v) * (c - rho + v) * (c + rho + v)));
  return a / (Math.PI * v * v);
}
const clampD = x => (x < -1 ? -1 : x > 1 ? 1 : x);
