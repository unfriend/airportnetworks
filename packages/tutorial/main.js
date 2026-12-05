//#from e1_head
// The tutorial: a robot guide stands in your room and shows you how the app works in a headset (pointing, playing a
// story, explore mode, the menu, Recenter, shared rooms), then explore mode is practice: seven small tasks.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by packages/tutorial/src/build.mjs from the tour's kit and engine (adapted) and the script and set in packages/tutorial/src:
// edit those, not this file.
HOST.register('tutorial', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// ================================================================== SETS ==
// The guide's script (its timeline as data and its evaluator) and the one set: the guide, its props and the room,
// life size (1 unit is 1 m), the viewer standing at the origin. The story drives it through its clock.
const SETS = {};
// The guide's timeline (SCRIPT) and its evaluator (evalGuide): plain maths, no THREE, so a Node test can load it
// (packages/tutorial/src/test-script.mjs). Everything the guide and its props do is a pure function of a clock: the story's
// (story seconds) or the practice's (seconds of this device's own), so a seek, a late joiner or a pause gives the same
// pose. live (the viewer's head and ray, the panel's places) only turns the head and aims the end's pointing.
// The set's frame: floor y = 0, 1 unit = 1 m, the viewer's start at x = z = 0, ahead along -z, right +x.
// The guide's own frame (gestures): its head's floor point, x its left, y up, z its forward.
const GUIDE = (function () {
  const D = Math.PI / 180;
  const mk = b => [+(2.4 * Math.sin(b * D)).toFixed(3), +(-2.4 * Math.cos(b * D)).toFixed(3)];
  const PLACE = {
    home: [0.35, -2.0], m0: mk(-10), m1: mk(2), m2: mk(14), m3: mk(26), m4: mk(38),
    glide: [1.85, -2.0], copy: [1.25, -2.1], lost: [1.25, -2.0], end: [-0.15, -1.7],
  };
  const MARKS = [PLACE.m0, PLACE.m1, PLACE.m2, PLACE.m3, PLACE.m4];
  // the network: the badge (hub 0 and A, B, C: 1 to 3) and six more (a, b, c: 4 to 6 on A, B, C; d, e, f: 7 to 9 on
  // the hub); unit places round its centre, NET.R metres a unit once grown (the badge 0.7 m across)
  const NET = {
    C: [-0.05, 1.3, -1.25], R: 0.35,
    U: [[0, 0, 0], [0, 0.95, 0.12], [-0.83, -0.47, -0.08], [0.83, -0.47, 0.06],
      [0.32, 1.42, -0.22], [-1.36, -0.62, 0.24], [1.3, -0.78, -0.26], [-0.74, 0.56, -0.45], [0.8, 0.5, 0.42], [0.06, -0.92, -0.48]],
    L: [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1], [1, 4], [2, 5], [3, 6], [0, 7], [0, 8], [0, 9]],
    NAME: ['Hub', 'Node', 'Node', 'Node', 'Leaf', 'Leaf', 'Leaf', 'Leaf', 'Leaf', 'Leaf'],
  };
  const PT = [-0.6, 1.5, -1.8];          // the pointing target (chapter 2)
  const EYE = 1.61, SHOULDER = [0.18, 1.4, -0.03];
  // the chapters, in story seconds (the engine's CH is made from these)
  const CH = [
    { key: 'hello', name: 'Hello', a: 0, b: 25 },
    { key: 'point', name: 'Pointing', a: 25, b: 48 },
    { key: 'play', name: 'Playing a story', a: 48, b: 73 },
    { key: 'explore', name: 'Exploring', a: 73, b: 98 },
    { key: 'menu', name: 'The menu', a: 98, b: 124 },
    { key: 'recenter', name: 'Recenter', a: 124, b: 140 },
    { key: 'together', name: 'Together', a: 140, b: 166 },
    { key: 'end', name: 'Your turn', a: 166, b: 187 },
  ];
  // where the main panel's buttons hang on a page (no headset): its home beside a standing viewer, 1.6 m eyes
  const PANEL_PAGE = { stories: [-0.47, 1.98, -0.66], sound: [-0.36, 1.98, -0.58], recenter: [-0.42, 1.98, -0.62], foot: [-0.56, 1.22, -0.86],
    play: [-0.75, 1.22, -0.98], next: [-0.65, 1.22, -0.92], prev: [-0.69, 1.22, -0.95], top: [-0.56, 1.95, -0.86] };
  const ALL = [1, 2, 3, 4, 5, 6, 7, 8];
  return { D, PLACE, MARKS, NET, PT, EYE, SHOULDER, CH, PANEL_PAGE, ALL, T_END: 187, COL: [0.91, 0.93, 0.97], COPY_COL: [1, 0.7, 0.28] };
})();

// ------------------------------------------------------------------ the script, chapter by chapter (relative seconds)
// Each actor (the guide, the copy) has tracks: mv [t0, t1, place, kind: walk | glide | snap | shift], yaw [t, deg, dur]
// (deg from facing the viewer's start; { abs: deg } a heading in the set's frame: 0 along +z), face [t, w], look
// [t, target], eye [t, h], nod [t, n], sweep [t], tilt [t0, t1, deg], l and r [t0, t1, gesture, args, in, out],
// parts [t, 'dark' | 'light' | 'hide' | 'show', ids], [t, 'flash', part], [t, 'power', p, dur]. Props: ray [t0, t1],
// target [t0, t1], lit [t0, t1], marks t, line [t0, t1], net { leave, grow, links, sprout }, dim [t, a, dur], beads
// [t, 'fist'], signals [t, node], menu [t0, t1, kind, opts], trails [t0, t1], card [t0, t1], floor [t0, t1, a0, a1],
// quiet [t0, t1] (the labels hidden), ntag [t0, t1, node], tags [t0, t1, text], copyOn [t0, t1], name [t0, t1].
const SCRIPT = {
  hello: {
    g: {
      mv: [[0, 0, 'home', 'snap']], yaw: [[0, 0, 0]], face: [[0, 1]], look: [[0, 'you']],
      eye: [[12.8, 1.59], [13.3, 1.61]], sweep: [6.4, 12.4],
      l: [[8.2, 11.02, 'tpose', null, 0.15], [20.4, 21.4, 'palms']],
      r: [[8.2, 11.02, 'tpose', null, 0.15], [12.6, 15.6, 'wave', 3], [20.4, 21.4, 'palms']],
      parts: [[0, 'dark', GUIDE.ALL], [0, 'power', 0.12, 0], [0, 'show', [1, 2]],
        [3.0, 'light', [8]], [3.0, 'flash', 8], [3.6, 'light', [7]], [3.6, 'flash', 7], [4.2, 'light', [5]], [4.2, 'flash', 5],
        [4.7, 'light', [6]], [4.7, 'flash', 6], [5.1, 'light', [1, 2]], [5.1, 'flash', 1], [5.5, 'light', [4]], [5.5, 'flash', 4],
        [6.0, 'light', [3]], [6.0, 'flash', 3], [3.0, 'power', 1, 3.0],
        [8.6, 'flash', 7], [9.2, 'flash', 5], [9.8, 'flash', 6], [10.3, 'flash', 4]],
    },
    floor: [[0, 0.01, 0, 0], [6.0, 7.5, 0, 1]], marks: -1, net: { leave: -1 },
    tags: [[8.2, 10.8, 'Calibrating'], [10.8, 12.8, 'Calibration done']],
  },
  point: {
    g: {
      look: [[5.0, 'target'], [6.2, 'ray'], [11.8, 'target'], [17.2, 'ray'], [23, 'you']],
      tilt: [[13.2, 15.6, 6]],
      r: [[0.9, 17.2, 'point', [[0, [1.0, 2.35, -0.7]], [4.6, [1.0, 2.35, -0.7]], [5.4, GUIDE.PT], [6.0, GUIDE.PT], [8.8, 'panel:top'],
        [11.6, GUIDE.PT], [12.4, [GUIDE.PT[0] + 0.04, GUIDE.PT[1], GUIDE.PT[2]]], [15.6, [GUIDE.PT[0] + 0.04, GUIDE.PT[1], GUIDE.PT[2]]], [15.8, GUIDE.PT]], 0.3, 0.3]],
    },
    ray: [[1.2, 17.2]], target: [[5.0, 23]], lit: [[15.8, 17.2]],
    tags: [[13.2, 16.0, 'Correcting: 4 cm left']],
  },
  play: {
    g: {
      face: [[0.9, 0], [22.0, 1]], yaw: [[1.0, 180, 1.5], [5.2, 0, 1.5]], look: [[0.9, 'fwd'], [5.2, 'you'], [8.8, 'panel:foot'], [12.4, 'you']],
      mv: [[6.8, 8.6, 'm0', 'walk'], [13.2, 14.3, 'm1', 'walk'], [15.6, 16.7, 'm2', 'walk'], [18.0, 19.1, 'm3', 'walk'], [20.4, 21.5, 'm4', 'walk']],
      nod: [[22.6, 1]],
      r: [[8.8, 12.4, 'point', [[0, 'panel:foot'], [1.6, 'panel:play'], [2.8, 'panel:next']]]],
      parts: [[2.6, 'flash', 2], [3.0, 'hide', [2]], [8.6, 'flash', 7], [14.3, 'flash', 7], [16.7, 'flash', 7], [19.1, 'flash', 7], [21.5, 'flash', 7]],
    },
    ray: [[9.0, 12.3]], marks: 3.0, line: [4.9, 5.6],
  },
  explore: {
    g: {
      mv: [[1.0, 3.0, 'home', 'walk']], face: [[0, 1]],
      look: [[4.2, 'net'], [9.8, 'node:7'], [10.8, 'node:5'], [11.8, 'node:8'], [12.8, 'node:0'], [17.2, 'net'], [19.0, 'you'], [20.0, 'node:4'], [21.4, 'you']],
      r: [[3.2, 4.0, 'tapChest'], [13.2, 17.2, 'point', 'node:0', 0.9, 0.3]],
      parts: [[4.2, 'hide', [1]], [14.6, 'flash', 6]],
    },
    ray: [[13.6, 17.2]],
    net: { leave: 4.2, grow: [5.8, 8.8], links: [6.0, 6.5, 7.0, 7.5, 8.0, 8.5], sprout: [9.6, 12.6] },
    beads: [[14.6, 'fist']], signals: [[15.2, 0], [20.0, 4]], ntag: [[15.0, 18.0, 0]],
    tags: [[9.0, 11.6, 'Network deployed']],
  },
  menu: {
    g: {
      look: [[1.8, 'menu'], [12.4, 'you'], [12.8, 'arm'], [15.8, 'you'], [16.2, 'menu'], [18.4, 'fwd'], [24.0, 'you']],
      face: [[18.4, 0], [24.0, 1]],
      yaw: [[20.6, 30, 0.12], [21.4, 60, 0.12], [22.0, 0, 0.6]],
      mv: [[18.6, 19.5, 'glide', 'glide'], [22.4, 23.3, 'home', 'glide']],
      r: [[1.8, 3.0, 'stick'], [3.0, 12.2, 'present'], [12.8, 13.8, 'tapArm'], [14.8, 15.8, 'tapArm'], [16.2, 18.2, 'present']],
      l: [[12.8, 13.8, 'forearm'], [14.8, 15.8, 'forearm']],
      parts: [[13.1, 'flash', 6], [15.1, 'flash', 6], [18.6, 'flash', 8], [19.0, 'flash', 8], [22.4, 'flash', 8], [22.8, 'flash', 8]],
    },
    dim: [[0, 0.4, 2]],
    menu: [[3.0, 12.2, 'settings', { tab: 8.0, rows: [8.6, 9.2, 9.8, 10.6] }], [16.2, 18.2, 'sticks']],
    quiet: [[13.2, 14.8]], trails: [[18.5, 19.7], [22.3, 23.5]],
    tags: [[12.8, 13.6, 'Labels: hidden']],
  },
  recenter: {
    g: {
      face: [[0.9, 0], [9.8, 1]],
      yaw: [[1.0, { abs: 90 }, 0.8], [7.2, 60, 0.15], [7.45, 30, 0.15], [7.7, 0, 0.15]],
      mv: [[1.8, 3.6, 'lost', 'walk'], [7.8, 9.6, 'home', 'walk']],
      look: [[1.0, 'fwd'], [3.8, { yaw: -40, pitch: 5 }], [5.0, { yaw: 40, pitch: 0 }], [6.2, { yaw: -15, pitch: -5 }], [7.0, 'fwd'], [7.8, 'you']],
      eye: [[10.0, 1.6], [10.3, 1.61]],
      l: [[10.0, 10.5, 'hang', null, 0.12]], r: [[10.0, 10.5, 'hang', null, 0.12]],
    },
  },
  together: {
    g: {
      nod: [[19.4, 1], [20.4, 1]], look: [[10.2, 'copy'], [13.0, 'you'], [23.6, 'copyPlace'], [24.6, 'you']],
      parts: [[9.6, 'flash', 5], [9.85, 'flash', 3]],
    },
    c: {
      mv: [[0, 0, 'home', 'snap'], [10.4, 12.4, 'copy', 'walk']], face: [[0, 1]], yaw: [[0, 0, 0]], look: [[0, 'you']],
      nod: [[19.4, 1], [20.4, 1]],
      parts: [[0, 'dark', GUIDE.ALL], [0, 'power', 0, 0], [10.4, 'power', 1, 1.6],
        [10.4, 'light', [8]], [10.6, 'light', [7]], [10.85, 'light', [5]], [11.1, 'light', [6]], [11.35, 'light', [1, 2]], [11.6, 'light', [4]], [11.85, 'light', [3]],
        [21.8, 'dark', [3]], [22.0, 'dark', [4]], [22.2, 'dark', [1, 2]], [22.4, 'dark', [5]], [22.6, 'dark', [6]], [22.8, 'dark', [7]], [23.0, 'dark', [8]],
        [23.0, 'power', 0, 0.8]],
    },
    copyOn: [[10.0, 23.8]], name: [[11.0, 21.8]],
    tags: [[10.6, 13.0, 'Copy created'], [23.0, 25.5, 'Copy removed']],
  },
  end: {
    g: {
      mv: [[1.0, 2.6, 'end', 'walk'], [8.4, 10.0, 'home', 'walk']],
      face: [[2.6, 0], [8.4, 1]], yaw: [[2.6, { abs: -20 }, 0.4], [8.4, 0, 0.8]],
      look: [[2.8, 'panel:stories'], [4.9, 'card'], [6.0, 'panel:stories'], [8.0, 'you']],
      r: [[2.8, 8.0, 'point', 'panel:stories'], [10.2, 11.6, 'wave', 2], [12.8, 13.4, 'hang', null, 0.12]],
      l: [[4.8, 8.0, 'present', null, 0.3], [12.8, 13.4, 'hang', null, 0.12]],
      parts: [[14.4, 'dark', [6]], [15.0, 'dark', [5]], [15.6, 'dark', [1, 2]], [16.2, 'dark', [7]], [16.8, 'dark', [8]], [17.4, 'dark', [4]],
        [18.4, 'dark', [3]], [18.6, 'light', [3]], [18.8, 'dark', [3]], [19.0, 'light', [3]], [19.6, 'dark', [3]], [14.4, 'power', 0.12, 5.2]],
    },
    ray: [[3.0, 8.0]], card: [[4.8, 8.0]],
    tags: [[13.0, 16.8, 'Powering down']],
  },
};

// ------------------------------------------------------------------ compiling: chapter times made absolute
function compileScript(script, ch) {
  const G = { g: actorTracks(), c: actorTracks(), ray: [], target: [], lit: [], marks: -1e9, line: [-1e9, -1e9], net: { leave: -1e9, grow: [-1e9, -1e9], links: [], sprout: [-1e9, -1e9] },
    dim: [], beads: [], signals: [], menu: [], trails: [], card: [], floor: [], quiet: [], ntag: [], tags: [], copyOn: [], name: [], end: 0 };
  const sh = (a, x) => (typeof x === 'number' ? x + a : x);
  for (const c of ch) {
    const s = script[c.key];
    if (!s) continue;
    const a = c.a;
    for (const who of ['g', 'c']) {
      const T = s[who];
      if (!T) continue;
      for (const k in T) for (const e of T[k]) {
        if (k === 'sweep') { G[who].sweep.push(e + a); continue; }
        const n = e.slice();
        n[0] += a;
        if (['mv', 'l', 'r', 'tilt'].includes(k)) n[1] += a;
        if ((k === 'l' || k === 'r') && Array.isArray(n[3]) && Array.isArray(n[3][0])) n[3] = n[3].map(([t, tg]) => [t + n[0], tg]);
        G[who][k].push(n);
      }
    }
    for (const k of ['ray', 'target', 'lit', 'trails', 'card', 'quiet', 'ntag', 'tags', 'copyOn', 'name']) for (const e of s[k] || []) { const n = e.slice(); n[0] += a; n[1] += a; G[k].push(n); }
    for (const k of ['dim', 'beads', 'signals']) for (const e of s[k] || []) { const n = e.slice(); n[0] += a; G[k].push(n); }
    for (const e of s.menu || []) { const o = Object.assign({}, e[3] || {}); if (o.tab !== undefined) o.tab += a; if (o.rows) o.rows = o.rows.map(x => x + a); G.menu.push([e[0] + a, e[1] + a, e[2], o]); }
    for (const e of s.floor || []) G.floor.push([e[0] + a, e[1] + a, e[2], e[3]]);
    if (s.marks >= 0) G.marks = s.marks + a;
    if (s.line) G.line = [s.line[0] + a, s.line[1] + a];
    if (s.net && s.net.leave >= 0) G.net = { leave: s.net.leave + a, grow: s.net.grow.map(x => x + a), links: s.net.links.map(x => x + a), sprout: s.net.sprout.map(x => x + a) };
    G.end = Math.max(G.end, c.b);
  }
  sortG(G);
  return G;
}
function actorTracks() { return { mv: [], yaw: [], face: [], look: [], eye: [], nod: [], sweep: [], tilt: [], l: [], r: [], parts: [] }; }
function sortG(G) {
  for (const who of ['g', 'c']) for (const k in G[who]) G[who][k].sort((x, y) => (k === 'sweep' ? x - y : x[0] - y[0]));
  for (const k of ['ray', 'target', 'lit', 'dim', 'beads', 'signals', 'menu', 'trails', 'card', 'floor', 'quiet', 'ntag', 'tags', 'copyOn', 'name']) G[k].sort((x, y) => x[0] - y[0]);
}

// ------------------------------------------------------------------ easing and small maths
const gClamp = (x, a, b) => Math.max(a, Math.min(b, x));
const gSmooth = x => { x = gClamp(x, 0, 1); return x * x * (3 - 2 * x); };
const gOut3 = x => { x = gClamp(x, 0, 1); return 1 - (1 - x) * (1 - x) * (1 - x); };
const gWrap = a => ((a + 180) % 360 + 360) % 360 - 180;   // degrees into -180 .. 180
const gLerp = (a, b, x) => a + (b - a) * x;
const gV = (a, b, x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x];
const gNorm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// distance along a move of length L over T s at time x s: constant speed with ramps of r s at each end
function gTrap(x, T, L, r) {
  if (T <= 0) return L;
  r = Math.min(r, T / 2);
  const v = L / (T - r);
  if (x <= 0) return 0;
  if (x >= T) return L;
  if (x < r) return v * x * x / (2 * r);
  if (x > T - r) return L - v * (T - x) * (T - x) / (2 * r);
  return v * (r / 2 + x - r);
}
const RAMP = { walk: 0.3, glide: 0.1, snap: 0.075, shift: 0.4 };
// a move's cruise speed (m/s, story time) and its length
function moveSpeed(from, m) {
  const p = GUIDE.PLACE[m[2]] || m[2], L = Math.hypot(p[0] - from[0], p[1] - from[1]), T = m[1] - m[0], r = Math.min(RAMP[m[3]] || 0.3, T / 2);
  return { L, T, v: T > 0 ? L / (T - r) : 0 };
}
// where an actor stands (the floor point under its head) at t, and how far it has walked (for the bob)
function gPos(A, t) {
  let p = GUIDE.PLACE.home, walked = 0;
  for (const m of A.mv) {
    const q = GUIDE.PLACE[m[2]] || m[2];
    if (t < m[0]) break;
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (m[3] === 'snap' && m[1] <= m[0]) { p = q; continue; }
    const T = Math.max(m[1] - m[0], m[3] === 'snap' ? 0.15 : 0), d = gTrap(t - m[0], T, L, RAMP[m[3]] || 0.3);
    if (m[3] === 'walk') walked += d;
    if (t < m[0] + T) { const k = L > 0 ? d / L : 1, x = t - m[0]; return { p: [gLerp(p[0], q[0], k), gLerp(p[1], q[1], k)], walked, moving: m[3], env: m[3] === 'walk' ? gSmooth(Math.min(x, T - x) / 0.35) : 0 }; }
    p = q;
  }
  return { p, walked, moving: '', env: 0 };
}
const gBearing = (p, to) => Math.atan2(to[0] - p[0], to[2] - p[1]) / GUIDE.D;   // the heading (deg) from p (x, z) towards to (x, y, z)
// the turn: eased in and out over most of its length (the owner, 21 November 2026: less robotic), then a small
// overshoot of 1.5 degrees settling in 0.3 s
function gTurn(t, k0, v0, v1, dur) {
  const x = t - k0, d = v1 - v0;
  if (x <= 0) return v0;
  if (x < dur) return v0 + d * (dur > 0 ? gTrap(x, dur, 1, dur * 0.4) : 1);
  const y = x - dur;
  return y < 0.3 && Math.abs(d) > 5 ? v1 + Math.sign(d) * 1.5 * Math.sin(Math.PI * y / 0.3) * (1 - y / 0.3) : v1;
}
// a target's place in the set's frame (live: the viewer's head and ray, the panel's buttons)
function gTarget(tg, t, live, G) {
  if (Array.isArray(tg)) return tg;
  if (typeof tg !== 'string') return null;
  if (tg === 'you') return live.head;
  if (tg === 'target') return GUIDE.PT;
  if (tg === 'net') return GUIDE.NET.C;
  if (tg === 'ray') return live.ray || GUIDE.PT;
  if (tg === 'copy') return G && G.copyHead ? G.copyHead : [GUIDE.PLACE.copy[0], 1.6, GUIDE.PLACE.copy[1]];
  if (tg === 'copyPlace') return [GUIDE.PLACE.copy[0], 1.3, GUIDE.PLACE.copy[1]];
  if (tg.startsWith('panel:')) { const k = tg.slice(6); return (live.panel && live.panel[k]) || GUIDE.PANEL_PAGE[k] || GUIDE.PANEL_PAGE.top; }
  if (tg.startsWith('node:')) return gNode(+tg.slice(5));
  if (tg.startsWith('mark:')) { const m = GUIDE.MARKS[+tg.slice(5)]; return [m[0], 0, m[1]]; }
  return null;
}
const gNode = i => { const u = GUIDE.NET.U[i] || [0, 0, 0], C = GUIDE.NET.C, R = GUIDE.NET.R; return [C[0] + u[0] * R, C[1] + u[1] * R, C[2] + u[2] * R]; };
// a point in the set's frame into the actor's own (origin its floor point, x its left, z its forward)
function gLocal(P, h, q) {
  const s = Math.sin(h * GUIDE.D), c = Math.cos(h * GUIDE.D), dx = q[0] - P[0], dz = q[2] - P[1];
  return [dx * c - dz * s, q[1], dx * s + dz * c];
}
// a gesture's wrist and aim (the actor's frame); side 0 left, 1 right
function gGesture(g, side, args, t, t0, P, h, live, G) {
  const sg = side ? -1 : 1, sh = [sg * GUIDE.SHOULDER[0], GUIDE.SHOULDER[1], GUIDE.SHOULDER[2]];
  switch (g) {
    case 'tpose': return { w: [sg * 0.725, 1.41, 0], a: [sg, 0, 0] };
    case 'wave': {
      const s = Math.tanh(3 * Math.sin(2 * Math.PI * 1.6 * (t - t0))) / Math.tanh(3);
      return { w: [sg * 0.36 + 0.08 * s, 1.62, 0.12], a: [sg * 0.25 + 0.1 * s, 1, 0.1] };
    }
    case 'palms': return { w: [sg * 0.27, 1.45, 0.3], a: [sg * 0.25, 0.85, 0.45] };
    case 'tapChest': return { w: [sg * 0.04, 1.33, 0.22], a: [0, 0, -1] };
    case 'forearm': return { w: [sg * 0.1, 1.15, 0.38], a: [-sg * 0.3, 0, 1] };
    case 'tapArm': return { w: [-sg * 0.02, 1.22, 0.3], a: [-sg * 0.6, -0.7, 0.25] };
    case 'stick': { const m = (t - t0) / 1.2, press = m > 0.4 && m < 0.65 ? 0.02 : 0; return { w: [sg * 0.15, 1.05 - press, 0.3], a: [0, -0.5, 1] }; }
    case 'present': return { w: [sg * 0.3, 1.25, 0.35], a: [0, Math.sin(20 * GUIDE.D), Math.cos(20 * GUIDE.D)] };
    case 'point': case 'aimOff': {
      let tg = args;
      if (Array.isArray(args) && Array.isArray(args[0])) {
        // keyframes [[t, target] ...]: eased from one to the next
        let i = 0;
        while (i + 1 < args.length && t >= args[i + 1][0]) i++;
        const a = gTarget(args[i][1], t, live, G), b = i + 1 < args.length ? gTarget(args[i + 1][1], t, live, G) : a;
        const span = i + 1 < args.length ? args[i + 1][0] - args[i][0] : 1, x = i + 1 < args.length ? gSmooth((t - args[i][0]) / span) : 0;
        tg = gV(a, b, x);
      } else tg = gTarget(args, t, live, G);
      const q = gLocal(P, h, tg || GUIDE.PT), d = gNorm([q[0] - sh[0], q[1] - sh[1], q[2] - sh[2]]);
      return { w: [sh[0] + 0.5 * d[0], sh[1] + 0.5 * d[1], sh[2] + 0.5 * d[2]], a: d, at: tg };
    }
    default: return { w: [sg * 0.21, 0.87, 0.02], a: [0, -1, 0] };   // hang (where bodies.js puts a hand given none)
  }
}
// the hanging hands carry this frame's life (gLifeHands, set by evalActor: the arms' swing on a walk and their drift)
let gLifeHands = [[0, 0, 0], [0, 0, 0]];
const HANG = side => { const o = gLifeHands[side]; return { w: [(side ? -1 : 1) * 0.21 + o[0], 0.87 + o[1], 0.02 + o[2]], a: [0, -1, 0] }; };
// life: never quite still (the owner, 21 November 2026: "not stand totally still"): breathing, a slow weight shift,
// small drifts of the head and the hands, a side-to-side sway and the arms swinging on a walk. Sums of slow sines, a
// pure function of t (a seek, a pause or a late joiner gives the same pose), damped while the robot is powered down.
const gWave = (t, f, ph) => Math.sin(2 * Math.PI * f * t + ph);
function gLife(t, ph, pos, power) {
  const k = gSmooth((power - 0.15) / 0.6), still = 1 - pos.env, step = Math.PI * pos.walked / 0.35;
  const breath = gWave(t, 0.22, ph);
  const shift = (0.7 * gWave(t, 0.11, ph + 1) + 0.3 * gWave(t, 0.27, ph + 2)) * still;   // -1 .. 1, the weight from foot to foot
  return {
    // the head's offset in its own frame (x its left, z its forward), its yaw, pitch and roll (degrees)
    dx: (0.012 * shift + 0.014 * Math.sin(step) * pos.env) * k, dz: 0.005 * gWave(t, 0.07, ph + 3) * still * k,
    dy: (0.004 * breath - 0.006 * shift * shift - 0.014 * Math.abs(Math.sin(step)) * pos.env) * k,
    yaw: (2.2 * gWave(t, 0.13, ph + 4) + 1.2 * gWave(t, 0.31, ph + 5)) * k,
    pitch: (1.4 * gWave(t, 0.17, ph + 6) + 0.6 * breath) * k,
    roll: (1.2 * gWave(t, 0.09, ph + 7) - 1.6 * shift + 1.5 * Math.sin(step) * pos.env) * k,
    breath: 0.003 * breath * k,
    hands: [0, 1].map(s => { const sw = (s ? -1 : 1) * Math.sin(step) * pos.env, sg = s ? -1 : 1;
      return [(sg * 0.012 + 0.008 * gWave(t, 0.12, ph + 8 + s * 2)) * k, 0.02 * Math.abs(sw) * k,
        (0.10 * sw + 0.012 * gWave(t, 0.15, ph + 9 + s * 3) * still) * k]; }),
  };
}
const gMix = (A, B, x) => ({ w: gV(A.w, B.w, x), a: gNorm(gV(A.a, B.a, x)), at: x > 0.5 ? B.at : A.at });
// a hand at t: the latest span begun, eased in from where the hand was as it began, and out to hanging after it
function gHand(spans, i, side, t, P, h, live, G) {
  while (i >= 0 && t < spans[i][0]) i--;
  if (i < 0) return HANG(side);
  const s = spans[i], din = s[4] || 0.18, dout = s[5] || 0.18;
  const from = gHand(spans, i - 1, side, s[0], P, h, live, G);
  if (t <= s[1]) return gMix(from, gGesture(s[2], side, s[3], t, s[0], P, h, live, G), gOut3((t - s[0]) / din));
  const at = gMix(from, gGesture(s[2], side, s[3], s[1], s[0], P, h, live, G), gOut3((s[1] - s[0]) / din));
  return gMix(at, HANG(side), gOut3((t - s[1]) / dout));
}
// the parts at t: hidden and dark masks, power, and the latest flash
function gParts(list, t) {
  let hide = 0, dark = 0, pw = 1, p0 = 1, pt = -1, pd = 0, pv = 1, flash = null;
  const bits = ids => ids.reduce((m, i) => m | (1 << i), 0);
  for (const e of list) {
    if (e[0] > t) break;
    if (e[1] === 'hide') hide |= bits(e[2]);
    else if (e[1] === 'show') hide &= ~bits(e[2]);
    else if (e[1] === 'dark') dark |= bits(e[2]);
    else if (e[1] === 'light') dark &= ~bits(e[2]);
    else if (e[1] === 'flash') { const a = 1 - (t - e[0]) / 0.35; flash = a > 0 ? [e[2], Math.min(0.99, a)] : flash && flash[1] > 0 ? flash : null; }
    else if (e[1] === 'power') { p0 = pt < 0 ? pv : gLerp(p0, pv, gClamp((e[0] - pt) / (pd || 1e-6), 0, 1)); pt = e[0]; pd = e[3]; pv = e[2]; }
  }
  if (pt >= 0) pw = pd > 0 ? gLerp(p0, pv, gClamp((t - pt) / pd, 0, 1)) : pv;
  return { hide, dark, power: pw, flash };
}
// a value track [t, v] eased (smooth) over d s from the value before
function gEase(list, t, d, v) {
  for (const e of list) {
    if (e[0] > t) break;
    v = gLerp(v, e[1], gSmooth((t - e[0]) / d));
  }
  return v;
}

// ------------------------------------------------------------------ one actor at t
function evalActor(A, t, live, G) {
  const pos = gPos(A, t), P = pos.p, base = gBearing(P, [0, 0, 0]), parts = gParts(A.parts, t);
  const life = gLife(t, G && A === G.c ? 2.3 : 0, pos, parts.power);
  // its heading: the scripted turns (from facing the viewer's start), then blended towards the viewer's live head
  const rel = gTurnValue(A.yaw, t);
  const face = gEase(A.face, t, 0.4, 1);
  const toYou = gBearing(P, live.head);
  let heading = base + rel;
  heading += gWrap(toYou - heading) * face;
  // eye height, with the life's breathing, weight shift and the bob of a walk
  const eye = gEase(A.eye, t, 0.3, GUIDE.EYE) + life.dy;
  // the look: towards its target (at most 80 degrees off the heading), eased between targets over 0.25 s
  const headP = [P[0], eye, P[1]];
  const lookOf = tg => {
    if (tg === 'fwd' || !tg) return [0, 0];
    if (typeof tg === 'object' && !Array.isArray(tg)) return [tg.yaw || 0, tg.pitch || 0];
    if (tg === 'menu' || tg === 'card' || tg === 'arm') return tg === 'arm' ? [-25, -40] : [-20, -22];
    const q = gTarget(tg, t, live, G);
    if (!q) return [0, 0];
    const dx = q[0] - headP[0], dy = q[1] - headP[1], dz = q[2] - headP[2];
    return [gClamp(gWrap(Math.atan2(dx, dz) / GUIDE.D - heading), -80, 80), gClamp(Math.atan2(dy, Math.hypot(dx, dz)) / GUIDE.D, -60, 50)];
  };
  let ly = 0, lp = 0;
  {
    let i = -1;
    for (let k = 0; k < A.look.length && A.look[k][0] <= t; k++) i = k;
    if (i >= 0) {
      const cur = lookOf(A.look[i][1]), prev = i > 0 ? lookOf(A.look[i - 1][1]) : [0, 0], x = gSmooth((t - A.look[i][0]) / 0.4);
      ly = gLerp(prev[0], cur[0], x); lp = gLerp(prev[1], cur[1], x);
    }
  }
  // nods, the visor's sweep, a puzzled tilt
  let nod = 0, sweep = 0, roll = 0;
  for (const e of A.nod) { const x = t - e[0]; if (x >= 0 && x < e[1] * 0.28) { const y = x % 0.28; nod = -14 * (y < 0.14 ? gSmooth(y / 0.14) : 1 - gSmooth((y - 0.14) / 0.14)); } }
  for (const s of A.sweep) { const x = t - s; if (x >= 0 && x < 0.6) sweep = x < 0.15 ? -15 * gSmooth(x / 0.15) : x < 0.45 ? -15 + 30 * gSmooth((x - 0.15) / 0.3) : 15 - 15 * gSmooth((x - 0.45) / 0.15); }
  for (const e of A.tilt) { const x = t - e[0]; if (x >= 0 && t <= e[1] + 0.3) roll = e[2] * Math.min(gSmooth(x / 0.3), gSmooth((e[1] + 0.3 - t) / 0.3)); }
  const hy = heading + ly + sweep + life.yaw, hp = lp + nod + life.pitch;
  roll += life.roll;
  // the head pose: [x, y, z, qx, qy, qz, qw], looking along its -z: a turn (hy + 180) about y, then pitch, then roll
  const q = qMul(qMul(qAxis(0, 1, 0, (hy + 180) * GUIDE.D), qAxis(1, 0, 0, hp * GUIDE.D)), qAxis(0, 0, 1, roll * GUIDE.D));
  gLifeHands = life.hands;
  const hands = [0, 1].map(s => gHand(s ? A.r : A.l, (s ? A.r : A.l).length - 1, s, t, P, heading, live, G));
  gLifeHands = [[0, 0, 0], [0, 0, 0]];
  for (const h of hands) h.w[1] += life.breath;
  // (the head's sway in the set's frame; the floor point P stays where the script puts it)
  const hs = Math.sin(heading * GUIDE.D), hc = Math.cos(heading * GUIDE.D);
  const hx = P[0] + life.dx * hc + life.dz * hs, hz = P[1] - life.dx * hs + life.dz * hc;
  return { p: P, heading, eye, head: [hx, eye, hz, q[0], q[1], q[2], q[3]], hands, hide: parts.hide, dark: parts.dark, power: parts.power, flash: parts.flash,
    moving: pos.moving, look: [hy, hp] };
}
// a yaw track's relative heading at t (each key turns from where the last left it)
function gTurnValue(list, t) {
  let v = 0, out = 0;
  for (const e of list) {
    if (e[0] > t) break;
    const want = typeof e[1] === 'object' ? e._rel : e[1];
    out = gTurn(t, e[0], v, want, e[2]);
    v = want;
  }
  return out;
}
const qAxis = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
// absolute headings in yaw tracks resolved once (relative to facing the viewer's start where the turn ends)
function resolveYaw(A) {
  for (const e of A.yaw) if (typeof e[1] === 'object') e._rel = gWrap(e[1].abs - gBearing(gPos(A, e[0] + e[2]).p, [0, 0, 0]));
}

// ------------------------------------------------------------------ the whole frame at t
const LIVE0 = { head: [0, 1.6, 0], ray: null, panel: null, room: false };
function evalGuide(G, t, live) {
  live = live || LIVE0;
  if (!G.resolved) { resolveYaw(G.g); resolveYaw(G.c); G.resolved = true; }
  const on = list => list.some(e => t >= e[0] && t <= e[1]);
  const fade = (list, din, dout) => list.reduce((a, e) => Math.max(a, Math.min(gSmooth((t - e[0]) / din), gSmooth((e[1] + dout - t) / dout))), 0);
  const copyA = fade(G.copyOn, 0.01, 0.01) > 0 ? evalActor(G.c, t, live, G) : null;
  G.copyHead = copyA ? copyA.head.slice(0, 3) : null;
  const F = { t, g: evalActor(G.g, t, live, G), c: copyA };
  F.ray = fade(G.ray, 0.3, 0.2);
  F.target = fade(G.target, 0.3, 0.3);
  F.lit = on(G.lit);
  F.marks = t - G.marks;   // seconds since the markers left the spine
  F.line = gSmooth((t - G.line[0]) / Math.max(0.01, G.line[1] - G.line[0]));
  const N = G.net;
  F.net = { fly: gClamp((t - N.leave) / 1.6, 0, 1), left: t >= N.leave, grow: gSmooth((t - N.grow[0]) / Math.max(0.01, N.grow[1] - N.grow[0])),
    links: N.links.map(x => gSmooth((t - x) / 0.3)), sprout: gSmooth((t - N.sprout[0]) / Math.max(0.01, N.sprout[1] - N.sprout[0])) };
  F.net.dim = gEaseD(G.dim, t, 1);
  F.beads = beadsAt(G, t, F.net.sprout > 0.5);
  F.menu = null;
  for (const m of G.menu) if (t >= m[0] - 0.01 && t <= m[1] + 0.3) {
    const a = Math.min(gSmooth((t - m[0]) / 0.3), gSmooth((m[1] + 0.3 - t) / 0.3));
    F.menu = { a, kind: m[2], tab: m[3].tab !== undefined && t >= m[3].tab, rows: (m[3].rows || []).map(x => (t >= x ? 1 : 0)), shown: m[3].tab === undefined || t >= m[3].tab };
  }
  F.trails = on(G.trails);
  F.card = fade(G.card, 0.3, 0.3);
  F.floor = 1;
  for (const e of G.floor) if (t >= e[0]) F.floor = gLerp(e[2], e[3], gSmooth((t - e[0]) / Math.max(0.01, e[1] - e[0])));
  F.quiet = on(G.quiet);
  F.ntag = -1;
  for (const e of G.ntag) if (t >= e[0] && t <= e[1]) F.ntag = e[2];
  F.tag = null; F.tagA = 0;
  for (const e of G.tags) if (t >= e[0] && t <= e[1] + 0.2) { F.tag = e[2]; F.tagA = Math.min(gSmooth((t - e[0]) / 0.2), gSmooth((e[1] + 0.2 - t) / 0.2)); }
  F.name = on(G.name);
  F.copyA = fade(G.copyOn, 0.01, 0.01);
  return F;
}
function gEaseD(list, t, v) {
  for (const e of list) { if (e[0] > t) break; v = gLerp(v, e[1], gSmooth((t - e[0]) / Math.max(0.01, e[2]))); }
  return v;
}
// the signals: from a node, hop by hop (breadth first) along the links there are, a bead a link in 0.35 s; and a bead
// from the fist to the hub (0.4 s). Beads [from, to, x (0 to 1)]; from 'fist' is the right fist
function beadsAt(G, t, grown) {
  const out = [], n = grown ? 10 : 4, links = GUIDE.NET.L.filter(l => l[0] < n && l[1] < n);
  for (const b of G.beads) { const x = (t - b[0]) / 0.4; if (x >= 0 && x <= 1) out.push(['fist', 0, x]); }
  for (const s of G.signals) {
    const x0 = t - s[0];
    if (x0 < 0 || x0 > 2.5) continue;
    const lv = gLevels(s[1], links, n);
    for (const [a, b] of links) {
      let u = a, v = b;
      if (lv[b] < lv[a]) { u = b; v = a; }
      if (lv[v] !== lv[u] + 1) continue;
      const x = (x0 - lv[u] * 0.35) / 0.35;
      if (x >= 0 && x <= 1) out.push([u, v, x]);
    }
  }
  return out;
}
function gLevels(src, links, n) {
  const lv = new Array(n).fill(99);
  if (!(src >= 0 && src < n)) return lv;
  lv[src] = 0;
  const q = [src];
  while (q.length) { const u = q.shift(); for (const [a, b] of links) { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && lv[v] > lv[u] + 1) { lv[v] = lv[u] + 1; q.push(v); } } }
  return lv;
}
// how long a signal from a node takes to reach the furthest node (s), for signalOn
const signalSpan = (src, grown) => { const n = grown ? 10 : 4, lv = gLevels(src, GUIDE.NET.L.filter(l => l[0] < n && l[1] < n), n); return Math.max(...lv.filter(x => x < 99)) * 0.35; };

// The guide: a robot (the people's street-armour figure, bodies.js, posed by ik.js) driven by the script (sets/script.js:
// SCRIPT, evalGuide) instead of a person, and the props it makes from its own body: the ray from its fist, a target,
// five markers from its spine, the network from its chest badge, a mini menu, a copy of itself, boot trails, a card,
// status tags. Life size: 1 unit is 1 m, the floor y = 0, the viewer's start at the origin looking along -z.
// Everything is a pure function of a clock (the story's, or practice's own), so seeking works; the solver's state is
// warmed again after a jump. Where bodies cannot be drawn (no float textures in a vertex shader, or an older shell) a
// plain figure of boxes and cylinders stands in, in the same head and hand frames.
SETS.guide = function (K) {
  const { THREE, clamp, lerp } = K;
  const set = K.newSet('guide');
  const V3 = () => new THREE.Vector3(), D = Math.PI / 180, NET = GUIDE.NET;
  const params = { guide_clock: 0, guide_mode: 0, guide_net: 1 };
  let G = compileScript(SCRIPT, GUIDE.CH);
  // ------------------------------------------------------------------ the figures: bodies.js, else the plain figure
  const FIG = { kind: 'wait', S: null, B: [null, null], asked: performance.now(), dead: false, last: [null, null], plain: null, fail: '' };
  const forcePlain = typeof location !== 'undefined' && /[?&#]nofvt\b/.test(location.search + location.hash);
  function usePlain(why) {
    if (FIG.kind === 'plain' || FIG.dead) return;
    FIG.kind = 'plain'; FIG.fail = why || '';
    if (FIG.S) { FIG.S.dispose(); FIG.S = null; }
    FIG.plain = [plainFigure(GUIDE.COL), plainFigure(GUIDE.COPY_COL)];
    for (const p of FIG.plain) set.group.add(p.g);
  }
  // ------------------------------------------------------------------ materials
  const mat = (o, base) => K.fade(set, new THREE.MeshBasicMaterial(Object.assign({ transparent: true }, o)), base === undefined ? 1 : base);
  const lam = (o, base) => K.fade(set, new THREE.MeshLambertMaterial(Object.assign({ transparent: true }, o)), base === undefined ? 1 : base);
  const op = (m, x) => { m.opacity = m.userData.base * set.uA.value * clamp(x, 0, 1); };
  const add = (g, m, ro) => { const o = new THREE.Mesh(g, m); if (ro) o.renderOrder = ro; set.group.add(o); return o; };
  const CYAN = 0x46d9ff, PEARL = 0xe8eef8, AMBER = 0xffb347;
  // additive light that leaves the layer's alpha alone (as bodies.js's halo and the ships' ADD): AdditiveBlending also adds
  // alpha, so in AR a fading glow's whole shape went opaque over the passthrough, a black patch (the owner, 24 November 2026)
  const ADD = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
    blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  // ------------------------------------------------------------------ the room: a dark floor with a grid fading out from 3 m (VR and the page)
  const floorMat = K.fade(set, new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uG: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uA, uG; varying vec2 vP;
void main() {
  float r = length(vP), e = 1.0 - smoothstep(3.4, 4.0, r);
  vec2 g = abs(fract(vP / 0.5 + 0.5) - 0.5) * 0.5 / fwidth(vP);
  float line = (1.0 - smoothstep(0.0, 1.0, min(g.x, g.y))) * uG * (1.0 - smoothstep(1.5, 3.0, r));
  gl_FragColor = vec4(mix(vec3(0.016, 0.03, 0.05), vec3(0.32, 0.4, 0.5), line * 0.55), (0.96 * e) * uA);
}`, extensions: { derivatives: true },
  }));
  const floor = add(new THREE.CircleGeometry(4, 64), floorMat, -2);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002;
  // soft contact shadows under each figure
  const shTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const shadows = [0, 1].map(() => { const m = add(new THREE.PlaneGeometry(0.75, 0.75), mat({ map: shTex, depthWrite: false }), -1); m.rotation.x = -Math.PI / 2; m.position.y = 0.003; return m; });
  // ------------------------------------------------------------------ the ray, its dot, the target
  const rayGeo = new THREE.CylinderGeometry(0.003, 0.003, 1, 8, 1, true); rayGeo.translate(0, 0.5, 0);
  const rayMat = K.fade(set, new THREE.ShaderMaterial({ uniforms: { uA: set.uA, uK: { value: 1 } }, transparent: true, depthWrite: false, ...ADD,
    vertexShader: 'varying float vY; void main() { vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uA, uK; varying float vY; void main() { gl_FragColor = vec4(0.27, 0.85, 1.0, (1.0 - smoothstep(0.7, 1.0, vY)) * 0.9 * uA * uK); }' }));
  const ray = add(rayGeo, rayMat, 5), dot = add(new THREE.SphereGeometry(0.006, 12, 8), mat({ color: CYAN }), 5);
  const ringMat = mat({ color: 0x8fb4d8 }), ring = add(new THREE.TorusGeometry(0.07, 0.006, 8, 40), ringMat);
  const ringCore = add(new THREE.CircleGeometry(0.06, 32), mat({ color: CYAN, side: THREE.DoubleSide, depthWrite: false }, 0.0));
  // ------------------------------------------------------------------ the markers (from the spine), their numbers and the line joining them
  const hexG = new THREE.CylinderGeometry(0.09, 0.09, 0.01, 6), gemG = new THREE.OctahedronGeometry(0.022);
  const hexMat = lam({ color: 0x2a3442, emissive: 0x000000 }), gemMat = mat({ color: PEARL });
  const hexes = new THREE.InstancedMesh(hexG, hexMat, 5), gems = new THREE.InstancedMesh(gemG, gemMat, 5);
  hexes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(15).fill(1), 3);
  gems.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(15).fill(1), 3);
  set.group.add(hexes, gems);
  const numTex = n => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#e8eef8'; x.font = '700 40px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 32, 34); return new THREE.CanvasTexture(c); };
  const nums = [0, 1, 2, 3, 4].map(i => { const m = add(new THREE.PlaneGeometry(0.05, 0.05), mat({ map: numTex(i + 1), depthWrite: false }), 2); m.rotation.x = -Math.PI / 2; return m; });
  const lineGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(8 * 3), 3));
  const lineMat = K.fade(set, new THREE.LineBasicMaterial({ color: 0x6f8fb0, transparent: true }), 0.55), line = new THREE.LineSegments(lineGeo, lineMat);
  set.group.add(line);
  // ------------------------------------------------------------------ the network (from the badge): nodes, white cores, links, beads
  const nodeMat = lam({ color: PEARL, emissive: 0x2a3a52 }), coreMat = mat({ color: 0xffffff }), linkMat = mat({ color: 0xbfd2ea }, 0.85), beadMat = mat(Object.assign({ color: 0xffffff, depthWrite: false }, ADD));
  const nodes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), nodeMat, 10), cores = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), coreMat, 10);
  nodes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(30).fill(1), 3);
  const linkG = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); linkG.translate(0, 0.5, 0);
  const links = new THREE.InstancedMesh(linkG, linkMat, 12), beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 10, 8), beadMat, 24);
  links.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(36).fill(1), 3);
  for (const m of [nodes, cores, links, beads]) { m.frustumCulled = false; set.group.add(m); }
  // ------------------------------------------------------------------ boot trails: six fading discs a boot
  const trails = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 16), mat(Object.assign({ color: PEARL, depthWrite: false }, ADD)), 12);
  trails.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(36), 3); trails.frustumCulled = false; set.group.add(trails);
  // ------------------------------------------------------------------ holograms: the mini menu, the card, the narration hold's sign
  function holo(w, h, px) {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
    const tex = new THREE.CanvasTexture(c), m = add(new THREE.PlaneGeometry(w, h), mat({ map: tex, side: THREE.DoubleSide, depthWrite: false }), 6);
    return { c, x: c.getContext('2d'), tex, m, sig: '' };
  }
  const menu = holo(0.32, 0.2, 512), card = holo(0.3, 0.18, 480), sign = holo(0.56, 0.2, 700);
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  function drawMenu(F) {
    const M = F.menu, sig = M.kind + M.tab + M.rows.join('') + M.shown;
    if (sig === menu.sig) return;
    menu.sig = sig;
    const x = menu.x, W = menu.c.width, H = menu.c.height;
    x.clearRect(0, 0, W, H); rr(x, 4, 4, W - 8, H - 8, 22); x.fillStyle = 'rgba(10,18,30,0.86)'; x.fill(); x.strokeStyle = 'rgba(70,217,255,0.7)'; x.lineWidth = 3; x.stroke();
    x.font = '700 30px system-ui, sans-serif'; x.fillStyle = '#e7eef8'; x.textBaseline = 'middle'; x.fillText('Menu', 26, 36);
    const tabs = ['Story', 'Settings', 'Circles', 'Debug'];
    x.font = '24px system-ui, sans-serif';
    tabs.forEach((t, i) => { const on = (M.kind === 'sticks' || M.tab) && i === 1; rr(x, 22 + i * 120, 62, 112, 40, 10); x.fillStyle = on ? '#46d9ff' : 'rgba(160,178,202,0.18)'; x.fill(); x.fillStyle = on ? '#04131c' : '#cfd9e6'; x.fillText(t, 34 + i * 120, 83); });
    if (!M.shown && M.kind !== 'sticks') return;
    const rows = M.kind === 'sticks' ? [['Moving with the sticks: on', 1]] : ['Narration', 'Subtitles', 'Sound', 'Labels', 'Moving with the sticks'].map((n, i) => [n, M.rows[i] || 0]);
    rows.forEach(([n, on], i) => { x.fillStyle = on ? '#e7eef8' : 'rgba(207,217,230,0.55)'; x.font = (on ? '700 ' : '') + '23px system-ui, sans-serif'; x.fillText((on ? '▸ ' : '   ') + n, 26, 132 + i * 37); });
    menu.tex.needsUpdate = true;
  }
  function drawCard(room) {
    const sig = 'c' + room;
    if (card.sig === sig) return;
    card.sig = sig;
    const x = card.x, W = card.c.width, H = card.c.height;
    x.clearRect(0, 0, W, H); rr(x, 4, 4, W - 8, H - 8, 20); x.fillStyle = 'rgba(8,26,38,0.88)'; x.fill(); x.strokeStyle = '#46d9ff'; x.lineWidth = 4; x.stroke();
    x.textBaseline = 'middle'; x.fillStyle = '#46d9ff'; x.font = '24px system-ui, sans-serif'; x.fillText(room ? 'Next' : 'Network theory', 28, 60);
    x.fillStyle = '#e7eef8'; x.font = '700 40px system-ui, sans-serif'; x.fillText(room ? 'Your circle’s stories' : 'Next: Airports', 28, 130);
    card.tex.needsUpdate = true;
  }
  function drawSign() {
    if (sign.sig) return;
    sign.sig = 's';
    const x = sign.x, W = sign.c.width, H = sign.c.height;
    x.clearRect(0, 0, W, H); rr(x, 4, 4, W - 8, H - 8, 20); x.fillStyle = 'rgba(10,18,30,0.9)'; x.fill(); x.strokeStyle = 'rgba(232,238,248,0.8)'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#e7eef8'; x.textBaseline = 'middle';
    const L = ['My voice is off. Point at Narration off, on the panel,', 'and pull the trigger (or pinch).', 'Or press Play to go on without it.'];
    L.forEach((s, i) => { x.font = (i ? '' : '700 ') + '27px system-ui, sans-serif'; x.fillText(s, 24, 50 + i * 76 * (H - 40) / 230); });
    sign.tex.needsUpdate = true;
  }
  // ------------------------------------------------------------------ the plain figure (where bodies cannot be drawn)
  function plainFigure(col) {
    const g = new THREE.Group(), c = new THREE.Color(...col), plate = c.clone().multiplyScalar(0.28);
    const pm = lam({ color: plate }), lm = mat({ color: c.clone() });
    const box = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || pm); g.add(o); return o; };
    const cyl = m => { const geo = new THREE.CylinderGeometry(0.045, 0.04, 1, 10); geo.translate(0, 0.5, 0); const o = new THREE.Mesh(geo, m || pm); g.add(o); return o; };
    const P = { g, pm, lm, col: c, helmet: box(0.22, 0.26, 0.24), visor: box(0.17, 0.04, 0.02, lm), torso: box(0.36, 0.5, 0.22), pelvis: box(0.3, 0.14, 0.2),
      arms: [cyl(), cyl()], legs: [cyl(), cyl()], boots: [box(0.11, 0.08, 0.26), box(0.11, 0.08, 0.26)], fists: [box(0.08, 0.08, 0.08), box(0.08, 0.08, 0.08)],
      emblem: new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 6), lm, 4), spine: new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), lm, 5),
      pts: {} };
    g.add(P.emblem, P.spine);
    return P;
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _a = V3(), _b = V3(), _c = V3(), _d = V3(), _s = new THREE.Vector3(1, 1, 1), _Y = new THREE.Vector3(0, 1, 0), _col = new THREE.Color();
  // a point of the actor's own frame (x its left, z its forward, from its floor point) in the set's frame
  const toSet = (A, p, out) => { const s = Math.sin(A.heading * D), c = Math.cos(A.heading * D); return out.set(A.p[0] + p[0] * c + p[2] * s, p[1], A.p[1] - p[0] * s + p[2] * c); };
  const EMB = [[0, 1.33, 0.12], [0, 1.37, 0.12], [-0.034, 1.31, 0.12], [0.034, 1.31, 0.12]], SPN = [0, 1, 2, 3, 4].map(i => [0, 1.47 - i * 0.1, -0.14]);
  function posePlain(P, A, I) {
    const look = A.look, show = !(I.hide & 1) && I.power > 0.001 && !I.gone;
    P.g.visible = show;
    if (!show) return;
    const off = [0, 0, -0.08];   // (the body about 8 cm behind its eyes)
    toSet(A, [0, A.eye + 0.02, 0.02], P.helmet.position); P.helmet.rotation.set(-look[1] * D, look[0] * D, 0, 'YXZ');
    P.visor.position.copy(toSet(A, [0, A.eye, 0.13], _a)); P.visor.rotation.copy(P.helmet.rotation);
    toSet(A, [0, 1.28, off[2]], P.torso.position); P.torso.rotation.set(0, A.heading * D, 0);
    toSet(A, [0, 0.98, off[2]], P.pelvis.position); P.pelvis.rotation.copy(P.torso.rotation);
    for (let i = 0; i < 2; i++) {
      const sg = i ? -1 : 1, sh = toSet(A, [sg * 0.235, 1.46, off[2]], _a), w = toSet(A, A.hands[i].w, _b);
      const arm = P.arms[i]; arm.position.copy(sh); _c.copy(w).sub(sh); arm.scale.set(1, _c.length(), 1); arm.quaternion.setFromUnitVectors(_Y, _c.normalize());
      P.fists[i].position.copy(w); P.pts[i ? 'rfist' : 'lfist'] = w.toArray();
      const hip = toSet(A, [sg * 0.1, 0.92, off[2]], _a), foot = toSet(A, [sg * 0.1, 0.07, off[2] + 0.03], _d);
      const leg = P.legs[i]; leg.position.copy(foot); _c.copy(hip).sub(foot); leg.scale.set(1, _c.length(), 1); leg.quaternion.setFromUnitVectors(_Y, _c.normalize());
      P.boots[i].position.copy(foot).setY(0.04); P.boots[i].rotation.copy(P.torso.rotation);
      P.pts[i ? 'rboot' : 'lboot'] = [foot.x, 0, foot.z];
    }
    for (let i = 0; i < 4; i++) { toSet(A, EMB[i], _a); _m.compose(_a, _q.setFromEuler(_e.set(Math.PI / 2, A.heading * D, 0, 'YXZ')), _s); P.emblem.setMatrixAt(i, _m); P.pts['emblem' + i] = _a.toArray(); }
    for (let i = 0; i < 5; i++) { toSet(A, SPN[i], _a); _m.compose(_a, _q.identity(), _s); P.spine.setMatrixAt(i, _m); P.pts['spine' + i] = _a.toArray(); }
    P.emblem.instanceMatrix.needsUpdate = P.spine.instanceMatrix.needsUpdate = true;
    P.emblem.visible = !(I.hide & 2); P.spine.visible = !(I.hide & 4);
    P.pts.visor = P.visor.position.toArray(); P.pts.chest = toSet(A, [0, 1.33, off[2]], _a).toArray();
    // the lights: power as brightness, a dark part off, a flash towards white
    const fl = I.flash ? I.flash[1] : 0, on = (I.dark & 8 ? 0.15 : 1) * I.power;
    P.lm.color.copy(P.col).multiplyScalar(0.2 + 0.8 * on).lerp(_col.setRGB(1, 1, 1), fl * 0.6);
    P.pm.emissive.copy(P.col).multiplyScalar(0.05 * I.power);
  }
  // ------------------------------------------------------------------ live input (the engine's see(): the viewer's head and ray, the panel, the room)
  const LIVE = { head: [0, 1.6, 0], ray: null, panel: null, room: false, ar: false, hover: -1, paused: false, hold: false, labels: true };
  // ------------------------------------------------------------------ practice (explore mode): its own clock and script
  const PR = { on: false, t: 0, run: true, G: null, idleTo: 0, mk: -1, want: -1 };
  // the live clock (real seconds, always running): signals sent in explore mode and from the room
  const LC = { t: 0, sig: [], last: -1e9 };
  function practiceScript() {
    const P = { g: actorTracks(), c: actorTracks(), ray: [], target: [], lit: [], marks: -1e9, line: [-1e9, -1e9],
      net: { leave: -1e9, grow: [-1e9, -1e9], links: [], sprout: [-1e9, -1e9] }, dim: [], beads: [], signals: [], menu: [], trails: [], card: [], floor: [], quiet: [], ntag: [], tags: [], copyOn: [], name: [] };
    const g = P.g;
    g.mv.push([0, 0, 'home', 'snap']); g.face.push([0, 1]); g.look.push([0, 'you']); g.yaw.push([0, 0, 0]);
    g.parts.push([0, 'dark', GUIDE.ALL], [0, 'power', 0.12, 0], [0, 'power', 1, 1.2]);
    [8, 7, 5, 6, 1, 4, 3].forEach((p, i) => g.parts.push([0.15 * i, 'light', p === 1 ? [1, 2] : [p]], [0.15 * i, 'flash', p]));
    g.parts.push([0, 'hide', [1, 2]]);
    P.tags.push([0.3, 3.3, 'Practice mode']);
    return P;
  }
  const pushT = (list, e) => { list.push(e); list.sort((x, y) => x[0] - y[0]); };
  // the idle loop, 30 s at a time ahead of the clock: a weight shift every 4 s, a visor sweep every 9 s, a glance every 6 s
  function idleAhead() {
    const P = PR.G;
    while (PR.idleTo < PR.t + 40) {
      const t0 = Math.max(3, PR.idleTo), t1 = t0 + 30;
      for (let t = Math.ceil(t0 / 9) * 9; t < t1; t += 9) P.g.sweep.push(t + 0.5);
      for (let t = Math.ceil(t0 / 6) * 6; t < t1; t += 6) { pushT(P.g.look, [t + 0.2, 'net']); pushT(P.g.look, [t + 1.6, 'you']); }
      for (let t = Math.ceil(t0 / 4) * 4, k = 0; t < t1; t += 4, k++) pushT(P.g.eye, [t, k % 2 ? 1.6 : 1.61]);
      P.g.sweep.sort((x, y) => x - y);
      PR.idleTo = t1;
    }
  }
  // what the guide does in practice, started now on its clock
  function react(kind, a, b) {
    if (!PR.G) return;
    const t = PR.t, g = PR.G.g;
    if (kind === 'done') {
      pushT(g.face, [t, 1]); pushT(g.look, [t, 'you']); pushT(g.nod, [t + 0.3, 2]);
      pushT(PR.G.tags, [t, t + 2.5, `Task ${a} of ${b}: done`]);
    } else if (kind === 'all') {
      pushT(PR.G.tags, [t, t + 4, 'Practice complete']);
      pushT(g.face, [t, 0]);
      [90, 180, 270, 360].forEach((y, i) => pushT(g.yaw, [t + 0.2 + i * 0.75, y, 0.3]));
      pushT(g.yaw, [t + 3.3, 0, 0]); pushT(g.face, [t + 3.25, 1]);
      pushT(g.r, [t + 3.4, t + 4.6, 'wave', 2]);
    } else if (kind === 'signal') {
      pushT(g.look, [t, 'node:' + a]); pushT(g.r, [t, t + 1.4, 'point', 'node:' + a]); pushT(g.look, [t + 1.6, 'you']);
    } else if (kind === 'nudge') {
      if (a === 0) { pushT(g.look, [t, 'node:0']); pushT(g.r, [t, t + 1.6, 'point', 'node:0']); }
      else if (a === 2 || a === 3) { pushT(g.look, [t, 'panel:foot']); pushT(g.r, [t, t + 1.6, 'point', a === 2 ? 'panel:play' : 'panel:next']); }
      else if (a === 4) pushT(g.r, [t, t + 1.2, 'stick']);
      else if (a === 5) { pushT(g.look, [t, 'panel:recenter']); pushT(g.r, [t, t + 1.6, 'point', 'panel:recenter']); }
      else pushT(g.look, [t, 'node:1']);
      pushT(g.look, [t + 1.9, 'you']);
    }
  }
  // practice: walk to marker i at 0.6 m/s (from where it stands now)
  function walkTo(i) {
    if (!PR.G) { PR.want = i; return; }
    if (i === PR.mk) return PR.t;
    const g = PR.G.g, from = evalActor(g, PR.t, LIVE, PR.G).p, to = GUIDE.MARKS[clamp(i, 0, 4)], L = Math.hypot(to[0] - from[0], to[1] - from[1]);
    // (a move under way ends where it is now: the new one starts from here)
    g.mv = g.mv.filter(m => m[0] <= PR.t);
    const last = g.mv[g.mv.length - 1];
    if (last && last[1] > PR.t) { last[1] = PR.t; last[2] = from; last[3] = 'snap'; last[0] = PR.t; }
    const end = PR.t + Math.max(0.6, L / 0.6 + 0.3);
    g.mv.push([PR.t, end, 'm' + clamp(i, 0, 4), 'walk']);
    PR.mk = i;
    return end;
  }
  // ------------------------------------------------------------------ one frame
  let last = null, F = null, figT = [null, null], copyWas = false;
  const H = [[0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1]], I0 = { head: null, g: H, floor: 0, toWorld: null, rgb: GUIDE.COL, dt: 0, ease: 0 };
  // the grips (bodies.js) for an actor's two hands: worked out in its own frame (facing +z), turned with its heading
  function grips(A, out, k) {
    _q2.setFromAxisAngle(_Y, A.heading * D);
    for (let i = 0; i < 2; i++) {
      const h = A.hands[i], g = HOST.bodies.grip(i ? 'r' : 'l', h.w, h.a, out[i], k);
      _a.set(g[0], g[1], g[2]).applyQuaternion(_q2); _q.set(g[3], g[4], g[5], g[6]).premultiply(_q2);
      g[0] = _a.x + A.p[0]; g[1] = _a.y; g[2] = _a.z + A.p[1]; g[3] = _q.x; g[4] = _q.y; g[5] = _q.z; g[6] = _q.w;
    }
    return out;
  }
  // its look this frame, with the live guard: the viewer's head within 0.6 m of its head dims it, within 0.35 m hides it
  function look(A, rgb) {
    const d = Math.hypot(A.head[0] - LIVE.head[0], A.head[1] - LIVE.head[1], A.head[2] - LIVE.head[2]);
    return { hide: d < 0.35 ? 511 : A.hide, dark: A.dark, power: d < 0.6 ? Math.min(0.3, A.power) : A.power, flash: d < 0.6 ? null : A.flash, rgb };
  }
  // an actor drawn by bodies.js at clock t; re-warmed after a jump (a seek, a late join, a gap over 0.5 s): 30 steps of
  // 1/30 s over the second before t, solve only
  function drawBody(i, A, t, mode, evalAt) {
    const B = FIG.B[i], S = FIG.S, L = HOST.bodies, tw = set.group.matrixWorld, rgb = i ? GUIDE.COPY_COL : GUIDE.COL;
    const prev = figT[i];
    const jump = !prev || prev.mode !== mode || t < prev.t - 1e-6 || t - prev.t > 0.5;
    if (jump) {
      for (let k = 0; k < 30; k++) {
        const tk = t - 1 + k / 30, Ak = evalAt(tk);
        if (!Ak) continue;
        S.add(B, Object.assign({}, I0, { head: Ak.head, g: grips(Ak, H, B.k), toWorld: tw, rgb, dt: k ? 1 / 30 : 0, jump: k === 0, warm: true }));
      }
    }
    const lk = look(A, rgb);
    const ok = S.add(B, Object.assign({}, I0, { head: A.head, g: grips(A, H, B.k), toWorld: tw, rgb, dt: jump ? 1 / 30 : Math.max(0, t - prev.t), hide: lk.hide, dark: lk.dark, power: lk.power, flash: lk.flash }));
    figT[i] = { t, mode };
    return ok;
  }
  // a named point of an actor in the set's frame (bodies.point is in the world: back through the set's frame)
  const _inv = new THREE.Matrix4();
  function pointOf(i, name, out) {
    if (FIG.kind === 'bodies' && FIG.B[i] && FIG.B[i].drawn !== undefined) {
      const w = HOST.bodies.point(FIG.B[i], name, { toWorld: set.group.matrixWorld }, out);
      return w ? out.applyMatrix4(_inv) : null;
    }
    if (FIG.kind === 'plain') { const p = FIG.plain[i].pts[name]; return p ? out.fromArray(p) : null; }
    // (not yet known: worked out from the script's own frame)
    const A = i ? F && F.c : F && F.g;
    if (!A) return null;
    if (name === 'rfist' || name === 'lfist') return toSet(A, A.hands[name === 'rfist' ? 1 : 0].w, out);
    if (name.startsWith('emblem')) return toSet(A, EMB[+name.slice(6)], out);
    if (name.startsWith('spine')) return toSet(A, SPN[+name.slice(5)], out);
    return toSet(A, [0, 1.33, 0], out);
  }
  function update(S, t, dt) {
    if (FIG.dead) return;
    set.group.updateWorldMatrix(true, false);
    _inv.copy(set.group.matrixWorld).invert();
    const mode = S.guide_mode > 0.5 ? 1 : 0;
    LC.t += Math.max(0, dt || 0);
    if (mode && !PR.on) {
      PR.on = true; PR.t = 0; PR.G = practiceScript(); PR.idleTo = 0; PR.mk = -1;
      if (PR.want >= 0) { PR.G.g.mv.push([0, 0, 'm' + PR.want, 'snap']); PR.mk = PR.want; }
    }
    if (!mode) { PR.on = false; PR.G = null; }
    if (mode && PR.run && !LIVE.paused) PR.t += Math.max(0, Math.min(0.1, dt || 0));
    if (mode) idleAhead();
    const Gc = mode ? PR.G : G, clock = mode ? PR.t : S.guide_clock;
    F = evalGuide(Gc, clock, LIVE);
    if (mode) { F.marks = 99; F.line = 1; F.floor = 1; F.net = { fly: 1, left: true, grow: 1, links: [1, 1, 1, 1, 1, 1], sprout: S.guide_net > 0.5 ? 1 : 0, dim: 1 }; F.beads = []; F.target = 0; F.ray = rayOfPractice(); }
    F.beads = F.beads.concat(liveBeads(F.net.sprout > 0.5));
    // the narration hold: it points at the panel's Sound button (Narration off) and looks at it
    if (LIVE.hold && !mode) { F.g.hands[1] = gGesture('point', 1, 'panel:sound', clock, clock, F.g.p, F.g.heading, LIVE, Gc); F.ray = 1; }
    // the figures
    const stand = Math.min(1, set.uA.value);
    if (FIG.kind === 'bodies') {
      const Sx = FIG.S;
      Sx.attach(rootOf(set.group));
      Sx.begin(clock * 1000);
      if (stand > 0.003) {
        drawBody(0, F.g, clock, mode, tk => evalGuide(Gc, tk, LIVE).g);
        if (F.c) drawBody(1, F.c, clock, mode, tk => evalGuide(Gc, tk, LIVE).c);
        else figT[1] = null;
      }
      Sx.end();
    } else if (FIG.kind === 'plain') {
      posePlain(FIG.plain[0], F.g, look(F.g));
      if (F.c) posePlain(FIG.plain[1], F.c, look(F.c)); else FIG.plain[1].g.visible = false;
    }
    copyWas = !!F.c;
    // shadows
    shadows[0].position.set(F.g.p[0], 0.003, F.g.p[1] - 0.05); op(shadows[0].material, F.g.hide & 1 ? 0 : 0.9);
    shadows[1].visible = !!F.c; if (F.c) { shadows[1].position.set(F.c.p[0], 0.003, F.c.p[1] - 0.05); op(shadows[1].material, 0.9 * F.copyA); }
    // the room: a floor and its grid in VR and on a page, nothing in AR (the real floor)
    floor.visible = !LIVE.ar; floorMat.uniforms.uG.value = F.floor;
    drawRay(F);
    drawTarget(F);
    drawMarks(F, mode);
    drawNet(F, mode);
    drawTrails(F, Gc, clock);
    drawHolos(F);
    TAG.text = LIVE.paused && (mode || clock > GUIDE.CH[2].a) ? 'Paused' : F.tag || '';
    TAG.a = LIVE.paused && (mode || clock > GUIDE.CH[2].a) ? 1 : F.tagA;
  }
  const rootOf = o => { while (o.parent) o = o.parent; return o; };
  // practice: the ray is on while the guide points (its right hand's span)
  function rayOfPractice() {
    const r = PR.G.g.r; let a = 0;
    for (const s of r) if (s[2] === 'point' && PR.t >= s[0] + 0.25 && PR.t <= s[1]) a = Math.min(1, (PR.t - s[0] - 0.25) / 0.3, (s[1] - PR.t) / 0.2);
    return a;
  }
  // the ray from the right fist along the aim (to its target where it has one), its dot where it meets it
  function drawRay(F) {
    const on = F.ray > 0.01 && !(F.g.hide & 1);
    ray.visible = dot.visible = on;
    if (!on) return;
    const h = F.g.hands[1], fist = pointOf(0, 'rfist', _a);
    if (!fist) { ray.visible = dot.visible = false; return; }
    let dir;
    if (h.at) dir = _b.fromArray(h.at).sub(fist);
    else { _q2.setFromAxisAngle(_Y, F.g.heading * D); dir = _b.set(h.a[0], h.a[1], h.a[2]).applyQuaternion(_q2); }
    const len0 = h.at ? dir.length() : 3;
    dir.normalize();
    const from = _c.copy(fist).addScaledVector(dir, 0.07), len = Math.max(0.05, (len0 - 0.07) * F.ray);
    ray.position.copy(from); ray.quaternion.setFromUnitVectors(_Y, dir); ray.scale.set(1, len, 1);
    rayMat.uniforms.uK.value = F.ray;
    dot.position.copy(from).addScaledVector(dir, len); op(dot.material, F.ray);
    dot.visible = !!h.at && F.ray > 0.95;
  }
  function drawTarget(F) {
    const a = F.target, on = a > 0.01;
    ring.visible = ringCore.visible = on;
    if (!on) return;
    ring.position.fromArray(GUIDE.PT); ringCore.position.copy(ring.position);
    _a.fromArray(LIVE.head); ring.lookAt(_a); ringCore.lookAt(_a);
    ring.scale.setScalar(0.3 + 0.7 * a);
    const lit = F.lit || LIVE.hover === 'target';
    ringMat.color.setHex(lit ? CYAN : 0x8fb4d8); op(ringMat, a); op(ringCore.material, lit ? 0.35 * a : 0);
  }
  // the markers: from the spine's nodes (0.3 s apart, 0.8 s each, along an arc, turning flat) to the floor
  function drawMarks(F, mode) {
    const T = F.marks, here = nearMark(F.g.p);
    let shown = 0;
    for (let i = 0; i < 5; i++) {
      const x = clamp((T - 0.3 * i) / 0.8, 0, 1), m = GUIDE.MARKS[i];
      if (T < 0.3 * i) { _m.makeScale(0, 0, 0); hexes.setMatrixAt(i, _m); gems.setMatrixAt(i, _m); nums[i].visible = false; continue; }
      shown++;
      const from = pointOf(0, 'spine' + i, _a) || _a.set(m[0], 1.3, m[1]), e = gSmooth(x);
      _b.set(lerp(from.x, m[0], e), lerp(from.y, 0.006, e) + Math.sin(Math.PI * x) * 0.45, lerp(from.z, m[1], e));
      _q.setFromEuler(_e.set((1 - e) * Math.PI / 2, F.g.heading * D * (1 - e), 0, 'YXZ'));
      const s = 0.25 + 0.75 * e;
      _m.compose(_b, _q, _c.set(s, s, s)); hexes.setMatrixAt(i, _m);
      _d.set(0, 0.035, 0).applyQuaternion(_q).multiplyScalar(s).add(_b);
      _m.compose(_d, _q2.setFromAxisAngle(_Y, LC.t * 0.8 + i), _c.set(s, s, s)); gems.setMatrixAt(i, _m);
      const lit = i === here && x >= 1;
      hexes.setColorAt(i, _col.setRGB(lit ? 1.6 : 1, lit ? 1.7 : 1, lit ? 1.9 : 1));
      gems.setColorAt(i, lit ? _col.setRGB(1, 1, 1) : _col.setRGB(0.55, 0.6, 0.7));
      nums[i].visible = x >= 1; nums[i].position.set(m[0] + 0.045, 0.013, m[1] + 0.035); op(nums[i].material, 0.8);
    }
    hexes.instanceMatrix.needsUpdate = gems.instanceMatrix.needsUpdate = true;
    hexes.instanceColor.needsUpdate = gems.instanceColor.needsUpdate = true;
    hexes.visible = gems.visible = shown > 0;
    hexMat.emissive.setHex(here >= 0 ? 0x101820 : 0);
    // the line on the floor joining them in order, drawn as it grows
    const k = clamp(F.line, 0, 1) * 4, pos = lineGeo.attributes.position.array;
    let n = 0;
    for (let j = 0; j < 4 && j < k; j++) {
      const a = GUIDE.MARKS[j], b = GUIDE.MARKS[j + 1], f = Math.min(1, k - j);
      pos.set([a[0], 0.004, a[1], lerp(a[0], b[0], f), 0.004, lerp(a[1], b[1], f)], n * 6); n++;
    }
    lineGeo.setDrawRange(0, n * 2); lineGeo.attributes.position.needsUpdate = true;
    line.visible = n > 0;
  }
  const nearMark = p => GUIDE.MARKS.findIndex(m => Math.hypot(m[0] - p[0], m[1] - p[1]) < 0.2);
  // the network: the badge leaves the chest (1.6 s), grows to its place (0.7 m across), six more nodes sprout; signals
  // run as beads along the links; dimmed while the story moves on; a node the viewer points at lights
  const NP = NET.U.map(() => V3());
  function nodePlace(i, F, out) {
    const N = F.net, fin = _d.fromArray(gNode(i));
    if (i < 4) {
      const g = N.grow, s = lerp(0.03 / 0.35, 1, g), C = _c.fromArray(NET.C);
      fin.sub(C).multiplyScalar(s).add(C);
      if (N.fly < 1) {
        const from = pointOf(0, 'emblem' + i, out) || out.copy(C);
        const C2 = _c.fromArray(NET.C), e = gSmooth(N.fly);
        const sm = _b.fromArray(gNode(i)).sub(C2).multiplyScalar(0.03 / 0.35).add(C2);
        return out.lerpVectors(from, sm, e).setY(lerp(from.y, sm.y, e) + Math.sin(Math.PI * N.fly) * 0.15);
      }
      return out.copy(fin);
    }
    const a = NET.L.find(l => l[1] === i)[0], A = _b.fromArray(gNode(a));
    return out.lerpVectors(A, fin, N.sprout);
  }
  function drawNet(F, mode) {
    const N = F.net, on = N.left;
    nodes.visible = cores.visible = links.visible = on;
    if (!on) { beads.count = 0; return; }
    const n = N.sprout > 0.001 ? 10 : 4, dim = N.dim;
    for (let i = 0; i < 10; i++) {
      if (i >= n) { _m.makeScale(0, 0, 0); nodes.setMatrixAt(i, _m); cores.setMatrixAt(i, _m); continue; }
      nodePlace(i, F, NP[i]);
      const grow = i < 4 ? lerp(0.25, 1, N.grow) : N.sprout, r = (i ? 0.0175 : 0.025) * grow, hv = LIVE.hover === i;
      _m.compose(NP[i], _q.setFromEuler(_e.set(0.4 * i, LC.t * 0.3 + i, 0)), _c.set(r, r, r)); nodes.setMatrixAt(i, _m);
      _m.compose(NP[i], _q.identity(), _c.set(r * 0.45, r * 0.45, r * 0.45)); cores.setMatrixAt(i, _m);
      const glow = (hv ? 1 : 0) + nodeFlash(i, F);
      nodes.setColorAt(i, _col.setRGB(1, 1, 1).multiplyScalar(dim * (1 + glow * 0.8)));
    }
    let li = 0;
    for (let j = 0; j < 12; j++) {
      const [a, b] = NET.L[j];
      if (a >= n || b >= n) { _m.makeScale(0, 0, 0); links.setMatrixAt(j, _m); continue; }
      const lit = j < 6 ? N.links[j] : N.sprout;
      _c.copy(NP[b]).sub(NP[a]);
      const len = _c.length();
      _m.compose(NP[a], _q.setFromUnitVectors(_Y, _c.normalize()), _d.set(0.002 * (j < 6 ? lerp(0.5, 1, N.grow) : 1), len, 0.002 * (j < 6 ? lerp(0.5, 1, N.grow) : 1)));
      links.setMatrixAt(j, _m); links.setColorAt(j, _col.setRGB(1, 1, 1).multiplyScalar(dim * (0.25 + 0.75 * lit))); li++;
    }
    nodes.instanceMatrix.needsUpdate = cores.instanceMatrix.needsUpdate = links.instanceMatrix.needsUpdate = true;
    nodes.instanceColor.needsUpdate = links.instanceColor.needsUpdate = true;
    op(nodeMat, 1); op(coreMat, dim); op(linkMat, 1);
    // beads
    let k = 0;
    for (const [u, v, x] of F.beads) {
      if (k >= 24) break;
      const A = u === 'fist' ? pointOf(0, 'rfist', _a) : NP[u], B = NP[v];
      if (!A || (u !== 'fist' && u >= n) || v >= n) continue;
      _b.lerpVectors(A, B, gSmooth(x));
      _m.compose(_b, _q.identity(), _c.set(1, 1, 1)); beads.setMatrixAt(k++, _m);
    }
    beads.count = k; beads.instanceMatrix.needsUpdate = true;
    beads.visible = k > 0;
  }
  // a node lights as a bead reaches it (0.3 s)
  function nodeFlash(i, F) {
    let f = 0;
    for (const [, v, x] of F.beads) if (v === i && x > 0.8) f = 1;
    return f;
  }
  // the signals sent live (explore mode, a room's effect): on the live clock
  function liveBeads(grown) {
    const out = [];
    LC.sig = LC.sig.filter(s => LC.t - s[0] < 3);
    for (const b of beadsAt({ beads: [], signals: LC.sig }, LC.t, grown)) out.push(b);
    return out;
  }
  // boot trails: six fading discs a boot, 0.08 s apart, from the script (where the feet were then)
  function drawTrails(F, Gc, t) {
    let k = 0;
    if (F.trails) for (let j = 1; j <= 6; j++) {
      const A = evalActor(Gc.g, t - j * 0.08, LIVE, Gc);
      for (let s = 0; s < 2; s++) {
        toSet(A, [s ? -0.1 : 0.1, 0.004, -0.06], _a);
        _m.compose(_a, _q.setFromEuler(_e.set(-Math.PI / 2, 0, 0)), _c.set(1, 1, 1)); trails.setMatrixAt(k, _m);
        trails.setColorAt(k++, _col.setRGB(0.9, 0.93, 0.97).multiplyScalar(0.5 * (1 - j / 7)));
      }
    }
    trails.count = k; trails.visible = k > 0;
    trails.instanceMatrix.needsUpdate = true; if (trails.instanceColor) trails.instanceColor.needsUpdate = true;
  }
  // the holograms: the mini menu over its right hand, the card in its left, the narration hold's sign before it
  function drawHolos(F) {
    _a.fromArray(LIVE.head);
    menu.m.visible = !!F.menu && F.menu.a > 0.01;
    if (menu.m.visible) {
      drawMenu(F);
      const f = pointOf(0, 'rfist', _b);
      if (f) { menu.m.position.copy(f).add(_c.set(0, 0.17, 0)); menu.m.lookAt(_a); }
      op(menu.m.material, F.menu.a); menu.m.scale.setScalar(0.6 + 0.4 * F.menu.a);
    }
    card.m.visible = F.card > 0.01;
    if (card.m.visible) {
      drawCard(LIVE.room);
      const f = pointOf(0, 'lfist', _b);
      if (f) { card.m.position.copy(f).add(_c.set(0, 0.13, 0)); card.m.lookAt(_a); }
      op(card.m.material, F.card); card.m.scale.setScalar(0.6 + 0.4 * F.card);
    }
    sign.m.visible = !!LIVE.hold;
    if (sign.m.visible) {
      drawSign();
      toSet(F.g, [0, 0.95, 0.4], sign.m.position); sign.m.lookAt(_a); op(sign.m.material, 1);
    }
  }
  // ------------------------------------------------------------------ anchors, labels, views, controls
  const TAG = { text: '', a: 0 };
  const headOf = (A, up) => (A ? [A.head[0], A.head[1] + up, A.head[2]] : [0, -50, 0]);
  const anchors = {
    head: () => headOf(F && F.g, 0), tag: () => headOf(F && F.g, 0.36), copy: () => headOf(F && F.c, 0), copyTag: () => headOf(F && F.c, 0.36),
    fist: () => { const p = pointOf(0, 'rfist', V3()); return p ? p.toArray() : headOf(F && F.g, -0.5); },
    chest: () => { const p = pointOf(0, 'emblem0', V3()); return p ? p.toArray() : headOf(F && F.g, -0.28); },
    boots: () => (F ? [F.g.p[0], 0.05, F.g.p[1]] : [0, 0, 0]),
    net: () => NET.C.slice(), target: () => GUIDE.PT.slice(), menu: () => (menu.m.visible ? menu.m.position.toArray() : headOf(F && F.g, -0.2)),
    card: () => card.m.position.toArray(),
    nodeTag: () => { const i = nodeTagI(); return i >= 0 ? [NP[i].x, NP[i].y + 0.05, NP[i].z] : [0, -50, 0]; },
  };
  for (let i = 0; i < 5; i++) anchors['marker' + i] = () => [GUIDE.MARKS[i][0], 0.03, GUIDE.MARKS[i][1]];
  for (let i = 0; i < 10; i++) anchors['node' + i] = () => NP[i].toArray();
  const nodeTagI = () => (LIVE.hover >= 0 && typeof LIVE.hover === 'number' ? LIVE.hover : F ? F.ntag : -1);
  const degree = i => NET.L.filter(l => (l[0] === i || l[1] === i) && l[0] < (F && F.net.sprout > 0.5 ? 10 : 4) && l[1] < (F && F.net.sprout > 0.5 ? 10 : 4)).length;
  const quiet = () => (F && F.quiet ? 0 : 1);
  const labels = [
    { text: () => [TAG.text, ''], at: 'tag', alpha: () => (TAG.text === 'Labels: hidden' ? 1 : quiet()) * TAG.a },
    { text: ['Guest', ''], at: 'copyTag', cls: 'amb', alpha: () => (F && F.c && F.name ? quiet() : 0) },
    { text: () => { const i = nodeTagI(), d = i >= 0 ? degree(i) : 0; return i < 0 ? ['', ''] : [`${i ? (d > 1 ? 'Node' : 'Leaf') : 'Hub'}: ${d} link${d === 1 ? '' : 's'}`, '']; },
      at: 'nodeTag', cls: 'cyn', alpha: () => (nodeTagI() >= 0 && F && F.net.left ? quiet() : 0) },
  ];
  // views [az, el, dist, tx, ty, tz]: where you stand (the guide at home ahead); from the right at the markers; at the
  // network; wide enough for both robots
  const cam = {
    default: [-8, 12, 2.48, 0.35, 1.1, -2.0],
    side: [44, 22, 2.87, 0.45, 0.6, -2.2],
    net: [16, 13, 1.12, -0.05, 1.3, -1.25],
    wide: [-15, 14, 2.83, 0.8, 1.0, -2.05],
  };
  const controls = [{ key: 'net', label: 'Network', options: [['grown', 'Grown'], ['badge', 'Badge']] }];
  const explore = c => ({ guide_mode: 1, guide_net: c.net === 'badge' ? 0 : 1 });
  // ------------------------------------------------------------------ what the engine calls
  function see(o) { Object.assign(LIVE, o); }
  // the hit of a ray (in the set's frame: origin o, unit direction d): a node, the target, or null
  function hit(o, d) {
    let best = null, bd = 6;
    const test = (p, r, kind, id) => {
      const px = p[0] - o[0], py = p[1] - o[1], pz = p[2] - o[2], s = px * d[0] + py * d[1] + pz * d[2];
      if (s <= 0) return;
      const q = Math.hypot(px - s * d[0], py - s * d[1], pz - s * d[2]);
      if (q < r && s < bd) { bd = s; best = { kind, id, dist: s, point: [o[0] + d[0] * s, o[1] + d[1] * s, o[2] + d[2] * s] }; }
    };
    if (F && F.net.left) for (let i = 0; i < (F.net.sprout > 0.5 ? 10 : 4); i++) test(NP[i].toArray(), i ? 0.045 : 0.055, 'node', i);
    if (F && F.target > 0.5) test(GUIDE.PT, 0.085, 'target', 0);
    return best;
  }
  function signal(i) {
    if (!(i >= 0 && i < 10)) return false;
    LC.sig.push([LC.t, i]); LC.last = LC.t;
    return true;
  }
  const signalOn = () => LC.t - LC.last < Math.max(1.5, signalSpan(0, true) + 0.4);
  function chapters(ch) { G = compileScript(SCRIPT, ch.map(c => ({ key: c.key, a: c.a, b: c.b }))); }
  function dispose() {
    FIG.dead = true;
    if (FIG.S) { FIG.S.dispose(); FIG.S = null; }
  }
  // the figure: bodies.js where the shell has it (a draw set of its own), else the plain figure
  if (forcePlain || !HOST.needBodies) usePlain(forcePlain ? 'nofvt' : 'no HOST.needBodies');
  else HOST.needBodies().then(ok => {
    if (FIG.dead || FIG.kind !== 'wait') return;
    const L = ok && HOST.bodies;
    const S = L && L.set ? L.set(2) : null, a = S && L.person('tutorial-guide'), b = S && L.person('tutorial-copy');
    if (!S || !a || !b) { if (S) S.dispose(); usePlain('no bodies'); return; }
    L.size(a, 1.62); L.size(b, 1.62);
    FIG.S = S; FIG.B = [a, b]; FIG.kind = 'bodies';
  }, () => usePlain('load failed'));
  return Object.assign(set, { params, update, anchors, labels, cam, controls, explore, see, hit, signal, signalOn, chapters, dispose, react, walkTo,
    figure: () => FIG.kind, usePlain, bodyStats: () => (FIG.S ? FIG.S.stats() : null),
    practice: () => ({ on: PR.on, t: PR.t, mk: PR.mk }), setRun: on => { PR.run = !!on; }, practiceReset: () => { PR.want = -1; PR.run = true; },
    frame: () => F, nodeAt: i => NP[i].toArray(), degree,
    state: () => ({ figure: FIG.kind, n: FIG.S ? FIG.S.stats().n : FIG.kind === 'plain' ? (F && F.c ? 2 : 1) : 0, hide: F ? F.g.hide : 0, copy: !!(F && F.c),
      nodes: F && F.net.left ? (F.net.sprout > 0.001 ? 10 : 4) : 0, beads: F ? F.beads.length : 0, tag: TAG.text, pos: F ? F.g.p : null, fail: FIG.fail }) });
};

//#from e2_scene
//#use head GL
// the sets, in the order they appear in the story
const SET_ORDER = ['guide'];
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 400);   // standing where the viewer stands: a wide view of the room
  Object.assign(GL, { renderer, scene, camera, canvas });
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  // the guide's plates are lit by one sky light and a light from over your shoulder
  scene.add(new THREE.HemisphereLight(0xdde8ff, 0x1a2233, 0.85));
  GL.sun = new THREE.DirectionalLight(0xffffff, 0.85);
  scene.add(GL.sun); scene.add(GL.sun.target);
  // stars: only in VR, faint (xrStars)
  const sr = K.rng(9), sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) {
    const z = sr() * 2 - 1, t = sr() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(sr(), 3);
    sp.set([150 * r * Math.cos(t), 150 * z, 150 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.1 }));
  scene.add(GL.stars); GL.stars.visible = false;
  // the sets themselves: each built on its own, a step of the load (buildSet, LOAD)
  GL.sets = {};
}
//#use FRAME frameOf buildSet updateSets _vd viewDir
// once the set is built: the guide's body waits for bodies.js (HOST.needBodies, loaded by the shell), at most 8 s;
// without it the plain figure stands in
function sceneJoin() {
  const s = GL.sets.guide;
  if (s.figure() !== 'wait') return false;
  if (!LOAD.bw) LOAD.bw = performance.now();
  if (performance.now() - LOAD.bw > 8000) { s.usePlain('bodies.js took too long'); return false; }
  return true;
}
function applyCamera(v) {
  viewDir(v, _vd); _vt.set(v[3], v[4], v[5]);
  GL.camera.position.copy(_vt).addScaledVector(_vd, v[2] * Math.min(GL.fit || 1, 1.25));   // (life size: never far behind where you stand)
  GL.camera.position.y = Math.max(GL.camera.position.y, 0.3);   // never under the floor
  GL.camera.up.set(0, 1, 0); GL.camera.lookAt(_vt);
}
// a small screen held sideways keeps the framing this story had before the strip above the panel was fitted (resize)
const STRIP_FIT = 0;
//#use resize LV updateLight
// ----------------------------------------------------------- the viewer --
// What the guide sees of you, in its set's frame, every frame (the set's see): your head and where your ray points
// (a page: standing at the origin, the mouse's ray), the main panel's buttons it points at (a page: where the panel
// would hang), a shared room, AR, the narration hold, whether the story is paused, and what you point at
const _sv = new THREE.Vector3(), _sm = new THREE.Matrix4(), _sd = new THREE.Vector3();
const PANEL_IDS = { stories: ['main', 'stories'], sound: ['main', 'sound'], recenter: ['main', 'recenter'], top: ['main', 'mode'], foot: ['foot', 'track'], play: ['foot', 'play'], next: ['foot', 'next'], prev: ['foot', 'prev'] };
function panelPoint(id, out) {
  const [pn, rid] = PANEL_IDS[id], P = XR[pn], r = P && P.regions.find(q => q.id === rid);
  const x = r ? r.x + r.w / 2 : P ? P.w / 2 : 0, y = r ? r.y + r.h / 2 : P ? P.h / 2 : 0, mw = P ? P.mesh.geometry.parameters.width : 0.62, mh = P ? P.mesh.geometry.parameters.height : 0.7;
  if (!P) return null;
  P.mesh.updateWorldMatrix(true, false);
  return out.set((x / P.w - 0.5) * mw, (0.5 - y / P.h) * mh, 0).applyMatrix4(P.mesh.matrixWorld).applyMatrix4(_sm).toArray();
}
const LIVE = { head: [0, 1.6, 0], ray: null, panel: null, room: false, ar: false, hover: -1, paused: false, hold: false };
function tellGuide(xr) {
  const s = GL.sets.guide;
  GL.world.updateMatrixWorld(true);
  _sm.copy(s.group.matrixWorld).invert();
  LIVE.head = xr ? _sv.copy(XR.head).applyMatrix4(_sm).toArray() : [0, 1.6, 0];
  LIVE.ray = null; LIVE.hover = -1;
  if (xr) {
    for (const c of XR.ctrls) if (c.src && c.g.visible && c.hover && (c.hover.kind === 'node' || c.hover.kind === 'target' || c.hover.kind === 'floor')) {
      LIVE.ray = _sv.copy(c.hover.point).applyMatrix4(_sm).toArray();
      if (c.hover.kind === 'node') LIVE.hover = c.hover.id; else if (c.hover.kind === 'target') LIVE.hover = 'target';
    }
    LIVE.panel = {};
    for (const k in PANEL_IDS) LIVE.panel[k] = panelPoint(k, _sd);
  } else {
    LIVE.panel = null;
    if (PH.hit) { LIVE.ray = PH.hit.point; LIVE.hover = PH.hit.kind === 'node' ? PH.hit.id : PH.hit.kind === 'target' ? 'target' : -1; }
  }
  LIVE.room = !!(HOST.room && HOST.room.inRoom && HOST.room.inRoom());
  LIVE.ar = !!(xr && !XR.clear);
  LIVE.paused = APP.mode === 'story' ? !APP.playing && !HOST.picking : !PR.run;
  LIVE.hold = THOLD.on;
  s.see(LIVE);
}
//#from e3_story
//#use head
// ================================================================== STORY ==
// Narration timing: [time in the recording, original story cue]. The story's animation is stretched or squeezed between
// these points so each cue lands on the matching sentence. Written with NARRATION_ENDS by node tools/voice/narrate.mjs
// tutorial from the guide's synthetic voice it records (Kokoro's af_heart); run it again after the words change.
const NARRATION_SYNC = [
  [0, 0],                                             // Hello
  [27.5, 25], [28.82, 26.2], [30.25, 26.4], [43.45, 38.4], [46.72, 41.2], [48.14, 42.2],  // Pointing
  [54.52, 48], [55.84, 49.2], [57.57, 49.4],          // Playing a story
  [83.53, 73], [84.85, 74.2], [86.43, 74.4],          // Exploring
  [112.39, 98], [113.71, 99.2], [115.16, 99.4],       // The menu
  [142.22, 124], [143.54, 125.2], [145.14, 125.4],    // Recenter
  [161.2, 140], [162.52, 141.2], [163.93, 141.4], [187.91, 163.2], [190.48, 165.3],  // Together
  [191.25, 166], [192.57, 167.2], [194.09, 167.4], [215.65, 187],  // Your turn
];
// where each chapter's words end in the recording (seconds by chapter key): the slideshow lets the voice finish there
const NARRATION_ENDS = { hello: 26, point: 52.05, play: 76.75, explore: 109.95, menu: 139.3, recenter: 159.85, together: 190.25, end: 208.25 };
//#use storyT narrT T_END
// the chapters (story seconds), from the guide's script (sets/script.js), which keys its moves in them
const CH = GUIDE.CH.map(c => Object.assign({}, c));
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the sets' (DEF): none here; the guide's clock runs at an even pace (evalTrack)
const DEF_MORE = {}, LIN = new Set(['guide_clock']), LOG = new Set();
// no view moved or set back for the side panel (view, FIT)
const FIT = {};
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view anchorOf
function buildStory() {
  const F = GL.sets.guide;
  F.chapters(CH);
  // ------------------------------------------------------------ panel copy (the words the guide says; .credits and
  // data-say=" " are shown, not spoken; data-xr is a line's wording in a headset)
  const html = {
    hello: `<h1 data-at="1.2">Meet your guide</h1>
      <p class="lede" data-at="2.2">a robot that shows you round</p>
      <p data-at="8">Calibrating.</p>
      <p data-at="11">Done.</p>
      <p data-at="12.4">Hello. I am your guide, and I am a robot. In a few minutes, I will show you how this app works in a headset.</p>
      <p data-at="20.4">Give me a little room: I keep about two metres in front of you.</p>
      <p class="note" data-at="20.4" data-say=" " data-xr="Look at me, or at this panel: both show the way.">On a screen you watch through a window. This tutorial is made for a headset: put one on, and the guide stands in your room.</p>`,
    point: `<h2 data-at="0.6">Pointing</h2>
      <p data-at="1.4">Each hand sends out a ray, like this one.</p>
      <p data-at="5.6">Point it at a button and pull the trigger, under your index finger. With bare hands, pinch your thumb and finger instead.</p>
      <p data-at="13.4">Missed by four centimetres. Correcting.</p>
      <p data-at="16.2">There.</p>
      <p data-at="17.2">Now point at the target yourself. My visor follows your ray.</p>`,
    play: `<h2 data-at="0.6">Playing a story</h2>
      <p data-at="1.4">A story plays like a film, in chapters. Here are five of them, from my back.</p>
      <p data-at="7">Under the panel is a bar. The round button plays and pauses. The arrows jump a chapter.</p>
      <p data-at="13.4">Try it now: press Pause. I stop mid-step, and my scan stops too. Press Play, and I go on.</p>`,
    explore: `<h2 data-at="0.6">Exploring</h2>
      <p data-at="1.4">After each story comes explore mode, where you try things for yourself.</p>
      <p data-at="7">This is the badge from my chest: a hub, three nodes and six links. A small network.</p>
      <p data-at="13">Point at the hub, in the middle. It has the most links.</p>
      <p data-at="17.2">Pull the trigger on any node, and a signal spreads from it, one link at a time. You can try it soon.</p>`,
    menu: `<h2 data-at="0.6">The menu</h2>
      <p data-at="1.4">To open the menu, click a thumbstick: press it in. With bare hands, pinch twice with your left hand.</p>
      <p data-at="8.2">Its Settings tab has Narration, Subtitles, Sound and Labels.</p>
      <p data-at="12.6">Watch: I hide my own labels. And back again.</p>
      <p data-at="16.4">In VR, Moving with the sticks, also in Settings, moves you through a scene: the left stick moves you, the right one turns you.</p>`,
    recenter: `<h2 data-at="0.6">Recenter</h2>
      <p data-at="1.4">If you turn away and lose the panel, press Recenter. Everything comes back in front of you.</p>
      <p data-at="10.2">Facing you. Squared up. Recenter is on the panel, and in the menu's settings too.</p>`,
    together: `<h2 data-at="0.6">Together</h2>
      <p data-at="1.4">People can share one room, each in their own headset. Start one, or join with a three-letter code, in the menu's Circles tab.</p>
      <p data-at="10.8">Copy created. In a room, other people appear as bodies like this one, with their name above.</p>
      <p data-at="17.2">Each story stands in its own circle, and everyone in it sees the same moment.</p>
      <p data-at="23.2">Copy removed. It did not mind.</p>`,
    end: `<h2 data-at="0.6">Your turn</h2>
      <p data-at="1.4">That is all. To pick a story, press Stories on the panel. The airports are a good first one.</p>
      <p data-at="8.6">Or stay, and practise: I have a few small tasks for you.</p>
      <p data-at="13">Powering down.</p>
      <p class="credits" data-at="15">Your guide's moves and words were written by Claude, an AI model made by Anthropic. Its body is the app's armour figure, posed by code. Narration: a synthetic voice (Kokoro).</p>`,
  };
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });
  // ------------------------------------------------------------ keyframes and camera
  const wp = [];
  const cam = (t, k, name, ease) => wp.push([t, ...view(k, name), ease, k]);
  ramp('guide_a', 0, 0.3, 0, 1);
  ramp('guide_clock', 0, T_END_STORY, 0, T_END_STORY);   // (the guide's whole script runs on this clock: LIN)
  key('guide_mode', 0, 0);
  // sound effects (sfxCue: story time, a sound, where it comes from, its options), from the guide's anchors; seq marks a
  // run of steps or places that belongs together
  const q = (ch, t, name, at, o) => sfxCue(C[ch].a + t, name, 'guide', at, o);
  q('hello', 2.9, 'ratchet', 'boots', { n: 7, rise: true, dur: 1.5 });
  q('hello', 5.8, 'rise', 'head', { gain: 0.4 });
  q('hello', 8.0, 'step', 'head', { pitch: 0.8 });
  q('hello', 9.0, 'ratchet', 'head', { n: 4, gain: 0.3 });
  q('hello', 10.7, 'ping', 'head');
  q('hello', 12.5, 'pick', 'fist');
  q('point', 1.0, 'whoosh', 'fist', { dur: 0.5, pitch: 1.3 });
  q('point', 5.1, 'pick', 'target', { gain: 0.35 });
  q('point', 13.2, 'step', 'head', { pitch: 2.0 });
  q('point', 16.0, 'ping', 'target');
  q('play', 0.8, 'ratchet', 'head', { n: 4 });
  [3.6, 3.9, 4.2, 4.5, 4.8].forEach((t, i) => q('play', t, 'place', 'marker' + i, { gain: 0.4, seq: true }));
  [14.1, 16.5, 18.9, 21.3].forEach((t, i) => q('play', t, 'step', 'marker' + (i + 1), { pitch: [1.0, 1.12, 1.26, 1.41][i], seq: true }));
  q('explore', 3.6, 'click', 'chest');
  q('explore', 4.0, 'whoosh', 'chest', { pitch: 1.2 });
  q('explore', 5.6, 'grow', 'net', { dur: 3, gain: 0.4 });
  [6.0, 7.0, 8.0].forEach(t => q('explore', t, 'link', 'net', { gain: 0.35, seq: true }));
  q('explore', 8.8, 'ping', 'net');
  q('explore', 9.4, 'grow', 'net', { dur: 2.5, gain: 0.3 });
  q('explore', 15.0, 'pulse', 'node0');
  q('explore', 19.8, 'pulse', 'node4', { gain: 0.35 });
  q('menu', 2.6, 'click', 'fist');
  q('menu', 2.8, 'open', 'menu', { gain: 0.4 });
  q('menu', 12.0, 'close', 'menu', { gain: 0.35 });
  q('menu', 12.8, 'toggleOff', 'fist');
  q('menu', 14.8, 'toggleOn', 'fist');
  q('menu', 18.4, 'whoosh', 'boots', { dur: 0.8 });
  q('menu', 20.5, 'ratchet', 'head', { n: 2, gain: 0.35 });
  q('menu', 21.3, 'ratchet', 'head', { n: 2, gain: 0.35 });
  q('menu', 22.2, 'whoosh', 'boots', { pitch: 0.8 });
  q('recenter', 7.0, 'ratchet', 'head', { n: 3 });
  q('recenter', 9.7, 'ping', 'head');
  q('together', 10.2, 'join', 'copy');
  q('together', 19.3, 'pick', 'head', { gain: 0.35 });
  q('together', 21.6, 'leave', 'copy');
  q('end', 2.6, 'notice', 'fist', { gain: 0.35 });
  q('end', 14.4, 'close', 'head', { gain: 0.4 });
  q('end', 18.2, 'toggleOff', 'head');
  // a page's camera: where you stand; from the right at the markers; at the network; wide for both robots; back
  cam(0, 'guide', 'default');
  cam(C.play.a + 2, 'guide', 'default');
  cam(C.play.a + 6, 'guide', 'side');
  cam(C.play.b - 1, 'guide', 'side');
  cam(C.explore.a + 4, 'guide', 'net');
  cam(C.explore.b - 1, 'guide', 'net');
  cam(C.menu.a + 3, 'guide', 'default');
  cam(C.together.a + 8, 'guide', 'default');
  cam(C.together.a + 11, 'guide', 'wide');
  cam(C.together.b - 1, 'guide', 'wide');
  cam(C.end.a + 2, 'guide', 'default');
  cam(C.end.b, 'guide', 'default');
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
}
// the story's own length in story seconds (T_END is the recording's)
const T_END_STORY = GUIDE.T_END;
//#use buildCamera~3 setYaw smoothSeg spinEase storyCam~2 LBL labelEl label sfxSpan buildSetLabels setLabelAlpha~2 labelText _v labelPos
//#use _placed placeLabels~2 curCh updateStoryDOM~2 trackHTML buildTimeline ICON_PLAY ICON_PAUSE lastTick updateTimeline
// ------------------------------------------------------------- the narration hold --
// In a headset narration is off until turned on: once a session, at 7.8 s, the story waits for the voice (the guide
// points at the panel's Sound button, Narration off, and a sign says so) when there is a recording, narration is off
// and this device's sound is on, in a real session, outside a shared room, the switch tutorialHold is not 'off' (every
// test page sets it), and the story played into 7.8 s (never after a seek past it). Turning narration on, or Play,
// goes on.
const THOLD = { done: false, on: false, at: 7.8 };
function holdCan() {
  let sw = '';
  try { sw = localStorage.getItem('tutorialHold') || ''; } catch (e) { /* storage blocked */ }
  return !!(AUD && AUD.state !== 'none' && HOST.xr && HOST.xr.voice && !HOST.xr.voice() && !(HOST.audio && HOST.audio.muted)
    && HOST.session && !(HOST.room && HOST.room.inRoom && HOST.room.inRoom()) && sw !== 'off');
}
// every frame of the story: the clock crossed 7.8 s while playing (t0 before the frame, t after)
function holdStep(t0, t) {
  if (APP.mode !== 'story') { THOLD.on = false; return; }
  if (THOLD.on && (APP.playing || (HOST.xr && HOST.xr.voice && HOST.xr.voice()))) { THOLD.on = false; THOLD.done = true; if (!APP.playing) APP.playing = true; return; }
  const at = narrT(THOLD.at);
  if (!THOLD.done && APP.playing && t0 < at && t >= at && t - t0 < 0.5 && holdCan()) { THOLD.on = true; THOLD.done = true; APP.t = at; APP.playing = false; }
}
//#from e4_explore
//#use head
// ================================================================ EXPLORE ==
// Explore mode is practice: seven small tasks the guide reacts to (point at the hub, send a signal, pause and play,
// another marker, open the menu, Recenter, move with the sticks or walk round it), and the network from its chest to
// point at. The ticks are this device's own (each person practises for themselves): kept in sessionStorage, never in
// the room's state. The room shares the network's look, the marker it stands at and whether practice runs.
const SCENES = [
  ['guide', 'Practice', 'Seven small tasks. I nod when you get one.'],
];
const TABS = [['scenes', 'Practice']];
const X = { tab: 'scenes', scene: 'guide', ctl: {}, t0: 0, turn: 'off' };
//#use XS
const orbit = { cur: [-8, 12, 2.48, 0.35, 1.1, -2.0], from: null, to: null, t0: 0, dur: 1.6 };
//#use ctlValue

// what the controls ask for
function exploreTargets(now = performance.now()) {
  const s = GL.sets[X.scene], tg = Object.assign({}, s.params);
  tg[X.scene + '_a'] = 1;
  const c = { t: (now - X.t0) / 1000 };
  for (const ct of s.controls || []) c[ct.key] = ctlValue(X.scene, ct);
  if (s.explore) Object.assign(tg, s.explore(c));
  const out = {};
  for (const n in DEF) out[n] = n in tg ? tg[n] : n.endsWith('_a') ? 0 : XS[n];
  return out;
}
const STEP = new Set(['guide_clock', 'guide_mode', 'guide_net']);   // (they jump, they do not ease)
function exploreStep(dt, now) {
  const tg = exploreTargets(now), k = 1 - Math.exp(-dt * 3.5);
  for (const n in DEF) XS[n] = STEP.has(n) ? tg[n] : Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;   // (snapped at the end: pickMemo's key)
  return XS;
}
//#use openScene~2
function setCtl(k, key, v) {
  const s = GL.sets[k], c = (s.controls || []).find(x => x.key === key);
  if (!c || !c.options.some(o => o[0] === v)) return;
  if (ctlValue(k, c) !== v) sfxAct(v === 'grown' ? 'grow' : 'snap', 'guide', 'net', { dur: 0.8, gain: 0.4 });   // (sound effects: the network grows or shrinks back)
  (X.ctl[k] = X.ctl[k] || {})[key] = v;
  X.t0 = performance.now();
  renderScenes();
}

// ---------------------------------------------------------------- practice --
const TASKS = [
  { id: 'hub', name: 'Point at the hub', hint: 'The middle node. Hold your ray on it.', page: 'The middle node. Hold the mouse over it.' },
  { id: 'signal', name: 'Send a signal', hint: 'Pull the trigger (or pinch) on any node.', page: 'Click any node.' },
  { id: 'pause', name: 'Pause me, then play', hint: 'The round button on the bar below.' },
  { id: 'marker', name: 'Send me to another marker', hint: 'The arrows on the bar.' },
  { id: 'menu', name: 'Open the menu', hint: 'Click a thumbstick, or pinch twice with your left hand.', xr: true },
  { id: 'recenter', name: 'Recenter', hint: 'On the panel, or in the menu’s settings.', xr: true },
  { id: 'move', name: 'Move with the sticks', ar: 'Walk round me', hint: 'Turn it on in the menu’s settings, then push the left stick.', arHint: 'Take a few steps.', xr: true },
];
// PR: run (practice playing: the room's), mk (the marker it stands at: -1 at home; the room's), the ticks (this
// device's), and what the tasks are measuring
const PR = { run: true, mk: -1, done: TASKS.map(() => false), hub: 0, sawPause: false, rc: 0, needRc: false, stick: 0, rig0: null, head0: null, last: 0, nudge: 0, t: 0, all: false, arrive: null };
const TICKS = 'tutorialTicks';
function ticksLoad() {
  try { const v = JSON.parse(sessionStorage.getItem(TICKS) || 'null'); if (Array.isArray(v) && v.length === TASKS.length) PR.done = v.map(Boolean); } catch (e) { /* storage blocked */ }
}
function ticksSave() { try { sessionStorage.setItem(TICKS, JSON.stringify(PR.done)); } catch (e) { /* storage blocked */ } }
const inXR = () => !!(XR.on && GL.renderer && GL.renderer.xr.isPresenting);
const isAR = () => inXR() && !XR.clear;
const WALK_WORDS = { room: 'In a shared room you walk for real', none: 'This headset cannot move you with the sticks', own: 'Not in this scene', session: 'In a headset' };
// why a task cannot be done here ('' it can): a page does tasks 1 to 4; a headset all but Recenter while anchored and
// the sticks where the shell refuses them (in VR)
function taskWhy(i) {
  const T = TASKS[i];
  if (T.xr && !inXR()) return 'in a headset';
  if (T.id === 'recenter' && HOST.anchor && HOST.anchor.on) return 'anchored: nothing moves';
  if (T.id === 'move' && !isAR()) { const w = HOST.xr && HOST.xr.walkWhy ? HOST.xr.walkWhy() : ''; if (w && w !== 'ar') return WALK_WORDS[w] || w; }
  return '';
}
const taskName = i => (TASKS[i].id === 'move' && isAR() ? TASKS[i].ar : TASKS[i].name);
const taskHint = i => (TASKS[i].id === 'move' && isAR() ? TASKS[i].arHint : !inXR() && TASKS[i].page ? TASKS[i].page : TASKS[i].hint);
const taskCount = () => { let n = 0, d = 0; TASKS.forEach((T, i) => { if (!taskWhy(i)) { n++; if (PR.done[i]) d++; } }); return [d, n]; };
// a task done: a tick, the guide's nod and its tag (Task 3 of 7: done), a ping; all of them: its full turn and a wave
function tick(id) {
  const i = TASKS.findIndex(T => T.id === id);
  if (i < 0 || PR.done[i] || taskWhy(i) || APP.mode !== 'explore') return false;
  PR.done[i] = true; ticksSave(); PR.last = PR.t;
  const [d, n] = taskCount(), g = GL.sets.guide;
  if (d >= n && !PR.all) { PR.all = true; g.react('all'); sfxAct('rise', 'guide', 'head', { gain: 0.5 }); sfxAct('ratchet', 'guide', 'head', { n: 4, gain: 0.35, delay: 0.2 }); }
  else { g.react('done', d, n); sfxAct('ping', 'guide', 'head'); }
  renderScenes();
  return true;
}
function practiceReset() {
  PR.done = TASKS.map(() => false); PR.all = false; PR.hub = 0; PR.sawPause = false; PR.stick = 0; PR.last = PR.t; PR.nudge = PR.t;
  PR.rig0 = PR.head0 = null; ticksSave(); renderScenes();
}
// the practice bar: Play and Pause, the arrows (the marker the guide walks to)
function practiceToggle(on) {
  const run = on === undefined ? !PR.run : !!on;
  if (run === PR.run) return;
  PR.run = run;
  GL.sets.guide.setRun(run);
  if (!run) PR.sawPause = true;
  else if (PR.sawPause) tick('pause');
  sfxAct(run ? 'toggleOn' : 'toggleOff', 'guide', 'head', { gain: 0.35 });
  renderScenes();
}
function practiceMark(i, quiet) {
  i = clamp(i, 0, 4);
  if (i === PR.mk) return;
  PR.mk = i;
  PR.arrive = { i, at: GL.sets.guide.walkTo(i) };
  if (!quiet) tick('marker');
  renderScenes();
}
const practiceStepBy = d => practiceMark(PR.mk < 0 ? (d > 0 ? 0 : 4) : (PR.mk + d + 5) % 5);
// every frame in explore mode: what the tasks measure (the hub held under a ray, the menu, Recenter, the sticks or a
// walk), a nudge after 15 s with nothing done, the step on arriving at a marker
function practiceStep(dt) {
  if (APP.mode !== 'explore') return;
  const g = GL.sets.guide, P = g.practice();
  PR.t = P.t;
  if (LIVE.hover === 0) { PR.hub += dt; if (PR.hub >= 0.4) tick('hub'); }
  if (inXR()) {
    if (HOST.collab && HOST.collab.menu) tick('menu');
    const need = !!XR.needRecenter;
    if ((need && !PR.needRc) || PR.rc) { PR.rc = 0; tick('recenter'); }
    PR.needRc = need;
    if (isAR()) {
      if (!PR.head0) PR.head0 = LIVE.head.slice();
      if (Math.hypot(LIVE.head[0] - PR.head0[0], LIVE.head[2] - PR.head0[2]) >= 1) tick('move');
    } else {
      const src = HOST.session && Array.from(HOST.session.inputSources || []).find(s => s.handedness === 'left' && s.gamepad);
      const ax = src ? src.gamepad.axes : null, push = ax && ax.length >= 4 ? Math.hypot(ax[2], ax[3]) : 0;
      if (xrWalking() && push > 0.3) PR.stick += dt;
      if (!PR.rig0) PR.rig0 = GL.rig.position.clone();
      if (xrWalking() && (PR.stick >= 1 || Math.hypot(GL.rig.position.x - PR.rig0.x, GL.rig.position.z - PR.rig0.z) >= 0.3)) tick('move');
    }
  }
  if (PR.arrive && P.t >= PR.arrive.at) { sfxAct('step', 'guide', 'marker' + PR.arrive.i, { pitch: [1.0, 1.12, 1.26, 1.41, 1.59][PR.arrive.i] }); PR.arrive = null; }
  // a nudge: the next task mimed, at most every 20 s, never while paused
  if (PR.run && !PR.all && P.t - PR.last > 15 && P.t - PR.nudge > 20) {
    const i = TASKS.findIndex((T, k) => !PR.done[k] && !taskWhy(k));
    if (i >= 0) { PR.nudge = P.t; g.react('nudge', i); }
  }
}
// send a signal from node i: the beads run out hop by hop; in a shared room the others at this station see it too
// (an effect, sig); remote: it came from the room
function sendSignal(i, remote) {
  const s = GL.sets.guide;
  if (!s.signal(i)) return false;
  sfxAct('pulse', 'guide', 'node' + i, { gain: 0.45 });
  if (!remote) {
    if (HOST.collab && HOST.collab.effect) HOST.collab.effect('sig', { n: i });
    if (APP.mode === 'explore') { s.react('signal', i); tick('signal'); }
  }
  return true;
}
function guideEffect(type, d) {
  if (type === 'sig' && d && typeof d === 'object' && Number.isInteger(d.n) && d.n >= 0 && d.n < 10) sendSignal(d.n, true);
}
// shared rooms: the network's look, the marker, practice running (outcomes only; never the ticks, the guide's
// reactions or its clock: each device's own)
function collabState() {
  return { net: ctlValue('guide', GL.sets.guide.controls[0]), mk: PR.mk, run: PR.run ? 1 : 0 };
}
function collabApply(v) {
  if (!v || typeof v !== 'object') return;
  if (v.net === 'badge' || v.net === 'grown') { if (ctlValue('guide', GL.sets.guide.controls[0]) !== v.net) setCtl('guide', 'net', v.net); }
  if (Number.isInteger(v.mk) && v.mk >= -1 && v.mk <= 4 && v.mk !== PR.mk) { if (v.mk < 0) PR.mk = -1; else practiceMark(v.mk, true); }
  if ((v.run === 0 || v.run === 1) && !!v.run !== PR.run) { PR.run = !!v.run; GL.sets.guide.setRun(PR.run); renderScenes(); }
}
//#use collabView~2 collabSetView~2
//#use flyTo orbitStep
function buildExplore() {
  $('#explore').innerHTML = `<div class="pane on" id="pane-scenes" role="region" aria-label="Practice"></div>`;
  $('#pane-scenes').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.ctl) setCtl(X.scene, b.dataset.ctl, b.dataset.v);
    else if (b.dataset.act === 'signal') sendSignal(0);
    else if (b.dataset.act === 'again') practiceReset();
    else if (b.dataset.act === 'airports') HOST.go('airports');
    else if (b.dataset.act === 'play') practiceToggle();
    else if (b.dataset.act === 'prev') practiceStepBy(-1);
    else if (b.dataset.act === 'next') practiceStepBy(1);
  });
  ticksLoad();
  renderScenes();
  $('#viewctl').innerHTML = '';
}
//#use setTurn showTab~2
const markWords = () => (PR.mk < 0 ? 'At home' : `Marker ${PR.mk + 1} of 5`);
function renderScenes() {
  const pane = $('#pane-scenes');
  if (!pane || !GL.sets.guide) return;
  const sc = SCENES[0], s = GL.sets.guide, [d, n] = taskCount();
  const rows = TASKS.map((T, i) => {
    const why = taskWhy(i), done = PR.done[i] && !why;
    return `<li style="display:flex;gap:10px;align-items:flex-start;margin:0 0 8px;${why ? 'opacity:0.45' : ''}"><span aria-hidden="true" style="flex:none;width:20px;height:20px;border-radius:5px;border:2px solid ${done ? 'var(--cyan)' : 'var(--muted)'};${done ? 'background:var(--cyan);color:#04131c;' : ''}text-align:center;line-height:18px;font-weight:700">${done ? '✓' : ''}</span>
      <span aria-label="${done ? 'Done: ' : ''}${esc(taskName(i))}"><b>${i + 1}. ${esc(taskName(i))}</b><br><small style="color:var(--muted)">${esc(why ? why[0].toUpperCase() + why.slice(1) : taskHint(i))}</small></span></li>`;
  }).join('');
  const room = !!(HOST.room && HOST.room.inRoom && HOST.room.inRoom());
  pane.innerHTML = `<h3>${esc(sc[1])}</h3><p class="sub">${esc(sc[2])} ${d} of ${n} done.</p>
    <ol style="list-style:none;padding:0;margin:0 0 14px">${rows}</ol>
    <div class="actions" style="display:flex;gap:8px;align-items:center;margin-bottom:14px" role="group" aria-label="Practice bar">
      <button class="btn" type="button" data-act="play" aria-label="${PR.run ? 'Pause' : 'Play'}">${PR.run ? 'Pause' : 'Play'}</button>
      <button class="btn" type="button" data-act="prev" aria-label="Previous marker">◀</button>
      <button class="btn" type="button" data-act="next" aria-label="Next marker">▶</button>
      <span style="color:var(--muted)">${markWords()}</span></div>
    ${(s.controls || []).map(c => `<p class="grp-h">${esc(c.label)}</p><div class="chips">${c.options.map(([v, nm]) => `<button type="button" data-ctl="${c.key}" data-v="${v}" aria-pressed="${ctlValue(X.scene, c) === v}"${ctlValue(X.scene, c) === v ? ' style="background:var(--cyan);color:#04131c"' : ''}>${esc(nm)}</button>`).join('')}</div>`).join('')}
    <div class="actions"><button class="btn primary" type="button" data-act="signal">Send a signal from the hub</button>
      <button class="btn" type="button" data-act="again">Start again</button>${room ? '' : '<button class="btn" type="button" data-act="airports">Start the airports story</button>'}</div>`;
}
//#use updateExtraLabels
// ----------------------------------------------------------- canvas input --
// on a page: drag to look round the guide, the wheel to come nearer; the mouse over a node lights it (and its tag),
// a click on a node sends a signal from it
const _rc = new THREE.Raycaster(), _m2 = new THREE.Vector2(), _inv = new THREE.Matrix4(), _ro = new THREE.Vector3(), _rd = new THREE.Vector3();
const PH = { hit: null, x: -1, y: -1 };
function pageHit(mx, my) {
  _m2.set(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1);
  _rc.setFromCamera(_m2, GL.camera);
  _inv.copy(GL.sets.guide.group.matrixWorld).invert();
  _ro.copy(_rc.ray.origin).applyMatrix4(_inv); _rd.copy(_rc.ray.direction).transformDirection(_inv);
  return GL.sets.guide.hit(_ro.toArray(), _rd.toArray());
}
function bindCanvas() {
  const cv = GL.canvas, pts = new Map();
  let down = null, pinch = 0;
  cv.style.cursor = 'grab';
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: false };
    orbit.held = true;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    if (APP.mode === 'explore' && ev.pointerType === 'mouse' && !pts.size) { PH.hit = pageHit(ev.clientX, ev.clientY); cv.style.cursor = PH.hit && PH.hit.kind === 'node' ? 'pointer' : 'grab'; }
    if (!pts.has(ev.pointerId) || APP.mode !== 'explore') return;
    const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0) orbit.cur[2] = clamp(orbit.cur[2] * pinch / d, 0.6, 8);
      pinch = d; down.moved = true; return;
    }
    if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
    if (down && down.moved) {
      orbit.to = null;
      orbit.cur[0] -= dx * 0.25; orbit.cur[1] = clamp(orbit.cur[1] + dy * 0.2, -10, 70);
    }
  });
  cv.addEventListener('pointerleave', () => { PH.hit = null; });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') {
      const h = pageHit(ev.clientX, ev.clientY);
      if (h && h.kind === 'node') sendSignal(h.id);
    }
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null;
    orbit.cur[2] = clamp(orbit.cur[2] * Math.exp(ev.deltaY * 0.0012), 0.6, 8);
  }, { passive: false });
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
// The guide stands on your floor, life size: the set's frame hangs under the rig (set from your head when the place was
// set, level), its floor the floor plane's height where the session reports planes (the plane labelled floor, the
// largest; else the lowest large plane facing up over a metre below your head; read once a second until found, kept,
// moved only if it moves more than 5 cm), else a standing eye height (1.6 m) below where your head was. The same in VR
// and AR; views do not move it, and this never moves GL.rig itself (xrPlace's life size: true, the floating placing
// skipped).
const XRF = { y: null, t: 0 };
function xrPlaceLife(v) {
  XR.R = 1; XR.hitR = 1; XR.target.set(0, 0, 0);
  const y = XRF.y === null ? -1.6 : XRF.y - GL.rig.position.y;
  GL.world.quaternion.identity();
  GL.world.scale.setScalar(1);
  GL.world.position.set(0, y, 0);
  XR.globeBase.set(0, y, 0);
  return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode xrFreeOn xrSig xrWalking xrPanels
//#use xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf xrQ xrSceneRot xrPanelPose
//#use xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw labelSprite labelSign
//#use dropSprite hideLabelXR placeLabelXR xrLabelH~2 xrTip~2 xrController xrLetGo buzz xrPress xrPressScene
// the trigger on a node sends a signal from it (the target only lights while your ray is on it) (S3: the shared
// xrPressScene asks this first; every press is the guide's, so it says true to all: no globe to turn here)
function xrPressOwn(c, h) {
  if (h.kind !== 'node' || XR.stories) return true;
  c.press = { kind: 'node' };
  if (sendSignal(h.id)) buzz(c, 0.5, 40);
  return true;
}
//#use xrRelease xrReleaseScene~2 xrGrab xrGrabScene~2 _gq carry xrCarryScene xrResize
const _xo = new THREE.Vector3(), _xdd = new THREE.Vector3(), _xgm = new THREE.Matrix4();
function xrPoint(c, dt) {
  const g = c.g;
  if (!c.src || !g.visible) { c.hover = null; c.dot.visible = false; xrLetGo(c); return; }   // (a controller gone lets go)
  c.o.setFromMatrixPosition(g.matrix);
  c.d.set(0, 0, -1).transformDirection(g.matrix);
  let hit = null, dist = 2.5;
  // panels first: they are drawn on top of everything
  XR.raycaster.set(c.o, c.d);
  // (the panels on show gathered into one kept array and their hits into another, each frame: no new arrays or closures)
  const pv = XR.pvis || (XR.pvis = []), hs = XR.phits || (XR.phits = []);
  pv.length = 0; hs.length = 0;
  for (const m of XR.panelMeshes) if (m.visible) pv.push(m);
  XR.raycaster.intersectObjects(pv, false, hs);
  // then the shared room's own things (its panel, the other stations, a calibration), if nearer than a panel
  const sh = HOST.collab.ray(c.i, c.o, c.d, hs.length ? hs[0].distance : Infinity);
  if (sh && sh.panel && XR[sh.panel]) { const P = XR[sh.panel]; hit = { kind: 'panel', P, x: sh.u * P.w, y: (1 - sh.v) * P.h, point: sh.point, menu: true }; dist = sh.dist; }   // (this panel in the shell's menu, its Story tab)
  else if (sh) { hit = sh; dist = sh.dist; }
  else if (xrAway()) hit = null;   // away from its station in a shared room: nothing of the story to point at
  else if (hs.length) {
    const h = hs[0];
    let P = null;
    for (const q of XR.panels) if (q.mesh === h.object) { P = q; break; }
    hit = { kind: 'panel', P, x: h.uv.x * P.w, y: (1 - h.uv.y) * P.h, point: h.point };
    dist = h.distance;
  } else if (!XR.stories && GL.sets.guide) {
    // the guide's network and target, in the set's frame; else where the ray meets the floor (the guide's visor follows it)
    const s = GL.sets.guide;
    _xgm.copy(s.group.matrixWorld).invert();
    _xo.copy(c.o).applyMatrix4(_xgm); _xdd.copy(c.d).transformDirection(_xgm);
    const sh2 = s.hit(_xo.toArray(), _xdd.toArray());
    if (sh2) { hit = { kind: sh2.kind, id: sh2.id, point: _xp.fromArray(sh2.point).applyMatrix4(s.group.matrixWorld).clone() }; dist = c.o.distanceTo(hit.point); }
    else if (_xdd.y < -0.05) {
      const k = -_xo.y / _xdd.y;
      if (k > 0 && k < 8) { hit = { kind: 'floor', point: _xp.copy(_xdd).multiplyScalar(k).add(_xo).applyMatrix4(s.group.matrixWorld).clone() }; dist = k; }
    }
  }
  c.hover = hit;
  // a soft tick as the ray comes onto a button of the story's panels (as on the shell's menu), or onto a node
  const hr = hit && hit.kind === 'panel' && hit.P.at(hit.x, hit.y), hk = hr && hr.fn ? XR.panels.indexOf(hit.P) + '.' + hr.id : hit && hit.kind === 'node' ? 'n' + hit.id : '';
  if (hk && hk !== c.hk) sfxPlay('hover', 'world', hit.point);
  c.hk = hk;
  if (c.wantPress && !trigOnly(c)) { c.wantPress = false; xrPress(c); }   // (a controller carrying the panel: its trigger only swaps the sticks, trigOnly)
  if (c.grab) carry(c, dt);
  if (c.press && c.press.kind === 'panel' && c.press.r.drag && hit && hit.kind === 'panel' && hit.P === c.press.P) c.press.r.drag(hit.x, hit.y);
  c.ray.scale.z = dist;
  if (hit) {
    c.dot.visible = true;
    c.dot.position.copy(hit.point);
    c.dot.lookAt(XR.head);
    c.dot.scale.setScalar(0.005 * Math.max(0.3, c.dot.position.distanceTo(XR.head)));
  } else c.dot.visible = false;
}

//#use _xUp xrBegin
// once the head's pose is read: the floor from the session's planes (once a second until found)
function xrPosed(frame, ref, pose) {
  if (!pose || !frame || !ref) return;
  const now = performance.now();
  if (XRF.y !== null && now - XRF.t < 1000) return;
  XRF.t = now;
  let planes = null;
  try { planes = frame.detectedPlanes; } catch (e) { planes = null; }   // (Chromium throws where the feature is off)
  if (!planes || typeof planes.forEach !== 'function') return;
  const headY = XR.head.y;
  let best = null;
  planes.forEach(pl => {
    let pose2 = null, poly = null, lab = '';
    try { pose2 = frame.getPose(pl.planeSpace, ref); poly = pl.polygon; lab = String(pl.semanticLabel || '').toLowerCase(); } catch (e) { return; }
    if (!pose2 || !poly || poly.length < 3 || pl.orientation === 'vertical') return;
    const y = pose2.transform.position.y;
    let a = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p.x * q.z - q.x * p.z; }
    a = Math.abs(a) / 2;
    const score = lab === 'floor' ? 1e6 + a : y < headY - 1 && a > 1 ? -y : -Infinity;
    if (score > -Infinity && (!best || score > best.s)) best = { s: score, y };
  });
  if (best && (XRF.y === null || Math.abs(best.y - XRF.y) > 0.05)) XRF.y = best.y;
}
//#use xrPointed xrUpdate xrExtraAlpha xrMsg xrStart xrOnReset xrEnterScene xrOn
// a session begins: its floor is found afresh
xrOn('enter', () => { XRF.y = null; XRF.t = 0; });
//#use xrOnEnter
// the stars in the headset: only in VR, faint (a tenth); never on the page
//#use xrStars~3
//#use XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded
// it is over: found afresh next time
xrOn('end', () => { XRF.y = null; });
//#use xrOnEnd
//#use xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
const sigMainS = () => (THOLD.on ? 'hold' : '');
// explore mode in the main panel's signature (sigMain)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), JSON.stringify(X.ctl.guide || {}), PR.done.map(Number).join(''), TASKS.map((T, i) => taskWhy(i)).join(','), PR.run, PR.mk,
    HOST.room && HOST.room.inRoom && HOST.room.inRoom() ? 'r' : ''].join('|');
}
const XR_HERE = 'tutorial';
const XR_TITLE = 'Tutorial';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 3, XR_STEP_COL = 'var(--amber)';
//#use xrLandingClose drawStoriesPane
//#use drawMain
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons, or point at a node of the guide’s network. Grip: carry ' + (XR.free ? 'and turn ' : '') + 'this panel; the sticks push and spin it.');   // (carry, v270)

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
// explore: practice's pane, mirroring the HTML one (renderScenes)
function drawExplorePane(ctx, P, x, y, W) {
  const sc = SCENES[0], s = GL.sets.guide, [d, n] = taskCount();
  ctx.font = vfont(30, 700); ctx.fillStyle = VC.ink; ctx.fillText(sc[1], x, y);
  y += 46;
  y += textBlock(ctx, `${sc[2]} ${d} of ${n} done.`, x, y, W, 24, 32, VC.muted, 400, 2) + 14;
  for (let i = 0; i < TASKS.length; i++) {
    const why = taskWhy(i), done = PR.done[i] && !why;
    ctx.globalAlpha = why ? 0.45 : 1;
    rr(ctx, x, y + 2, 30, 30, 7);
    if (done) { ctx.fillStyle = VC.cyan; ctx.fill(); ctx.fillStyle = '#04131c'; ctx.font = vfont(24, 700); ctx.fillText('✓', x + 6, y + 4); }
    else { ctx.lineWidth = 3; ctx.strokeStyle = VC.muted; ctx.stroke(); }
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, `${i + 1}. ${taskName(i)}`, W - 50), x + 46, y);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, why ? why[0].toUpperCase() + why.slice(1) : taskHint(i), W - 50), x + 46, y + 33);
    ctx.globalAlpha = 1;
    y += 76;
  }
  y += 6;
  for (const c of s.controls || []) {
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(c.label, x, y + 16);
    let bx = x + 150;
    for (const [v, nm] of c.options) {
      vButton(ctx, P, 'ctl:' + c.key + ':' + v, bx, y, 150, 54, nm, () => setCtl(X.scene, c.key, v), { on: ctlValue(X.scene, c) === v, px: 24 });
      bx += 160;
    }
    y += 70;
  }
  vButton(ctx, P, 'signal', x, y, 380, 58, 'Send a signal from the hub', () => sendSignal(0), { primary: true, px: 24 });
  vButton(ctx, P, 'again', x + 392, y, 210, 58, 'Start again', practiceReset, { px: 24 });
  if (!(HOST.room && HOST.room.inRoom && HOST.room.inRoom())) vButton(ctx, P, 'airports', x, y + 70, 380, 58, 'Start the airports story', () => HOST.go('airports'), { px: 24 });
}
// ----------------------------------------------------------- footer panel --
// (explore mode: practice's own bar, so what it shows is in the signature)
function sigFoot() {
  return APP.mode === 'story' ? 's' + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t) : 'x' + PR.run + PR.mk;
}
//#use drawFoot
// explore mode's footer: practice's bar, as a story's: the round Play and Pause, the arrows (the marker the guide
// walks to), where it stands
function drawFootX(ctx, P) {
  const bx = 28, by = 40;
  vButton(ctx, P, 'play', bx, by, 96, 96, '', practiceToggle, { r: 48 });
  ctx.fillStyle = VC.ink;
  if (PR.run) { ctx.fillRect(bx + 34, by + 30, 10, 36); ctx.fillRect(bx + 52, by + 30, 10, 36); }
  else { ctx.beginPath(); ctx.moveTo(bx + 38, by + 26); ctx.lineTo(bx + 38, by + 70); ctx.lineTo(bx + 72, by + 48); ctx.closePath(); ctx.fill(); }
  const tri = (cx, cy, dir) => { ctx.beginPath(); ctx.moveTo(cx - 9 * dir, cy - 13); ctx.lineTo(cx - 9 * dir, cy + 13); ctx.lineTo(cx + 9 * dir, cy); ctx.closePath(); ctx.fill(); };
  vButton(ctx, P, 'prev', 140, 52, 78, 72, '', () => practiceStepBy(-1));
  ctx.fillStyle = VC.ink; tri(171, 88, -1); ctx.fillRect(184, 75, 5, 26);
  vButton(ctx, P, 'next', 228, 52, 78, 72, '', () => practiceStepBy(1));
  ctx.fillStyle = VC.ink; tri(262, 88, 1); ctx.fillRect(271, 75, 5, 26);
  ctx.font = vfont(27, 700); ctx.fillStyle = VC.ink; ctx.fillText(markWords(), 344, 58);
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(PR.run ? 'Practice runs. Pause it, or send the guide along the markers.' : 'Paused.', 344, 100);
}


// ------------------------------------------------------------- narration --
//#from e7_app
//#use AUD audioInit
const narrationFile = () => HOST.pkgUrl('tutorial', 'audio/narration.mp3');
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // practice: the guide boots again at home, the network grown, practice running from the first marker's side
    const S = storyState(storyT(this.t));
    for (const n in DEF) XS[n] = S[n];
    X.scene = 'guide'; X.t0 = performance.now();
    X.ctl.guide = { net: 'grown' };
    orbit.cur = view('guide', 'default'); orbit.to = null;
    PR.run = true; PR.mk = -1; PR.last = PR.nudge = 0; PR.hub = 0; PR.sawPause = false; PR.all = PR.done.every(Boolean); PR.rig0 = PR.head0 = null;
    GL.sets.guide.practiceReset();
    sfxAct('rise', 'guide', 'head', { gain: 0.4 });
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    renderScenes();
    updateExtraLabels();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    this.t = t || 0; this.playing = true; curCh = null;
    THOLD.on = false;
  },
};

//#use lastNow
function frame(now, xrFrame) {
  const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
  lastNow = now;
  const xr = XR.on && GL.renderer.xr.isPresenting;
  if (xr) xrBegin(xrFrame, dt);
  if (xrIdle(xr, dt)) return;   // (away from every station a second: only the rays, the quiet narration and the render)
  let S, tSet;
  const t0 = APP.t;
  const was = APP.mode === 'story' && APP.playing;   // (sound effects: the story was playing as the frame began)
  if (APP.mode === 'story' && APP.playing) {
    APP.t += dt;
    audioFollow();
    arrSkip();   // (an arrangement's skipped chapters: playing jumps over them)
  }
  holdStep(t0, APP.t);   // the narration hold (a headset, narration off): the story waits at 7.8 s
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  // (no pageIdle: the guide lives on while the story is paused, its gems, nodes and signals on the clock, as the flock's)
  if (!xr) labelRead();   // (the panel's and the timeline's places, before the frame writes anything: placeLabels)
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts); tSet = ts;
    if (xr) xrPlace(storyCam(ts)); else applyCamera(storyCam(ts));
    updateStoryDOM(ts);
    updateTimeline(APP.t, APP.playing);
  } else {
    const pn = performance.now();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    orbitStep(xr ? pn : now);
    if (xr) xrPlace(orbit.cur); else applyCamera(orbit.cur);
    practiceStep(dt);
  }
  K.U.uTime.value = (performance.now() / 1000) % 3600;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  tellGuide(xr);   // (what the guide sees of you: your head, your ray, the panel's buttons)
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  if (xr) xrUpdate(S);
  GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}
//#use applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  LBL.storyAll = ST.labels.concat(LBL.sets);
  LBL.exploreAll = () => LBL.sets.concat(LBL.extra);
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  (GL.mo = new MutationObserver(applyTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('#btnMode').addEventListener('click', () => (APP.mode === 'story' ? APP.enterExplore() : APP.enterStory(0)));
  document.addEventListener('click', ev => { if (ev.target.id === 'btnGoExplore') APP.enterExplore(); });
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
  });
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
  if (hp.has('explore')) {
    APP.enterExplore();
    // #tutorial&explore&net=badge (any control by its key); &view=side a view; &signal sends a signal from the hub
    const s = GL.sets[X.scene];
    if (hp.get('view') && s.cam[hp.get('view')]) orbit.cur = view(X.scene, hp.get('view'));
    for (const c of s.controls || []) if (hp.get(c.key)) setCtl(X.scene, c.key, hp.get(c.key));
    if (hp.has('signal')) sendSignal(0);
    if (hp.has('now')) Object.assign(XS, exploreTargets());
  }
  GL.renderer.setAnimationLoop(frame); // also drives the headset's frame loop
  if (HOST.session && GL.renderer.xr.isPresenting) xrAdopt();
  LOAD.t = setTimeout(() => $('#loading').classList.add('gone'), 120);   // (dispose clears it: a story picked meanwhile keeps its loading screen)
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  // (Recenter from the shell's menu comes through here: practice's task 6 counts it; the panel's own button sets
  // XR.needRecenter, which practiceStep watches)
  recenter: () => { PR.rc = performance.now(); return xrRecenterAsk(); },
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state practice's (the network, the marker, running); a
  // signal is an effect
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    effect: guideEffect,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('NET.N')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    // the guide's figures first: bodies.js's geometries are shared with every other set and must not be disposed below
    if (GL.sets && GL.sets.guide) GL.sets.guide.dispose();
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
