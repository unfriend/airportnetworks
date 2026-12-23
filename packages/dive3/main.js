//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
// (The function stands in brackets for a reason: the browser then compiles all of it with the script, off the main thread, where the
// default head's bare function is only looked over there and compiled when the shell calls it: 40 ms in one go on a Quest 3 for this
// long a program, in front of the loading card. The rest of this file is the default's, tools/engine/defaults/e1_head.js)
HOST.register('dive3', (function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'dive3';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// ================================================================= REUSE ==
// Other stories' files, each pasted unchanged by src/build.mjs inside a function of its own, run once when first asked
// for: never edit them here.
const dOnce = f => { let v; return () => v || (v = f()); };
// Generated at build time from packages/lbi/src/sets/web.js, unchanged: never edit it here.
const DUSE_LBI_WEB = dOnce(function () {
const SETS = {};
// ---- packages/lbi/src/sets/web.js
// web: networks are everywhere (slides 6-7). Two looks in one set:
// 1. the internet: a glowing, tree-like network grown from a few giant hubs (after the Opte Project maps),
// 2. a dark globe of city lights joined by friendship ties (after Paul Butler's Facebook map, December 2010);
//    the bright lights sit at the 3,214 airports of the airports story; the faint lights and the ties are illustrative.
SETS.web = function (K) {
  const { THREE } = K, V = K.v3, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const set = K.newSet('web');
  const live = { spin: 0, scale: 1 };   // the globe's turn and size as last drawn, for the anchors and labels
  // GLSL: 0 where a sphere of radius r (model units) round the model's origin hides p from the camera, else 1.
  // The globe hides its far side with this rather than with depth alone, so it stays hidden at any fade.
  // Soft at the horizon; nothing is hidden while the camera is inside the sphere.
  const HORIZON = `
float horizon(vec3 p, float r) {
  vec3 w = (modelMatrix * vec4(p, 1.0)).xyz, c = modelMatrix[3].xyz, d = w - cameraPosition;
  float R = r * length(modelMatrix[0].xyz), s = clamp(dot(c - cameraPosition, d) / max(dot(d, d), 1e-8), 0.0, 1.0);
  return max(smoothstep(R * 0.985, R, length(cameraPosition + d * s - c)), step(length(cameraPosition - c), R));
}`;

  // ================================================================ the internet
  // A seeded branching process in which every branch carries a share of the nodes still to place (its mass).
  // Hubs split their mass over many spokes, heavy-tailed: most spokes end in a few leaves close by (the starburst),
  // a few carry hundreds of nodes far out. Each branch hops out (further the more it carries; big ones sometimes as
  // a long, gently curving filament bent by a smooth flow field, so neighbours curve together) and splits again into
  // forks, stars, dandelion tufts and brushes of leaves. Colour follows how much of the tree hangs below a node.
  const NET = (() => {
    // (SETS.web.netMax: a story that shows only the globe, soil, grows a small tree instead of the 17,000 nodes it never
    // draws: v225; the globe has random streams of its own, so it is the same either way)
    const r = K.rng(1969), MAX = SETS.web.netMax || 17000;
    const P = new Float32Array(MAX * 3), par = new Int32Array(MAX).fill(-1);
    const hue = new Float32Array(MAX), boost = new Float32Array(MAX);
    const E = [];   // node pairs; tree edges [parent, child], then backbone ends and cross links
    let n = 0, cross0 = 0;
    const at = i => [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
    function add3(x, y, z, from, h) {
      if (n >= MAX) return -1;
      P[3 * n] = x; P[3 * n + 1] = y; P[3 * n + 2] = z;
      par[n] = from; hue[n] = h;
      if (from >= 0) E.push(from, n);
      return n++;
    }
    const add = (p, from, h) => add3(p[0], p[1], p[2], from, h);
    const norm = (x, y, z) => { const l = Math.sqrt(x * x + y * y + z * z) || 1; return [x / l, y / l, z / l]; };
    // an irregular, lobed envelope keeps it inside radius ~1.1 without a hard spherical crust
    const lobes = new Float32Array(36);   // 9 x [direction, strength]
    for (let i = 0; i < 9; i++) { lobes.set(K.unit(r), 4 * i); lobes[4 * i + 3] = 0.08 + 0.24 * r(); }
    function inside(x, y, z) {
      const l = Math.sqrt(x * x + y * y + z * z) || 1e-6;
      let R = 0.74;
      for (let i = 0; i < 36; i += 4) {
        const c = (x * lobes[i] + y * lobes[i + 1] + z * lobes[i + 2]) / l;
        if (c > 0) R += lobes[i + 3] * c * c * c;
      }
      return Math.sqrt(x * x + y * y / 0.6724 + z * z / 0.81) < Math.min(R, 1.06);
    }
    const flow = p => [Math.sin(3.1 * p[1] + 2.3 * p[2] + 1.3), Math.sin(2.7 * p[2] + 1.7 * p[0] + 2.1),
      Math.sin(2.9 * p[0] + 2.2 * p[1] + 0.7)];
    const steer = (d, p, k, j) => {
      const f = flow(p);
      return norm(d[0] + k * f[0] + j * K.gauss(r), d[1] + k * f[1] + j * K.gauss(r), d[2] + k * f[2] + j * K.gauss(r));
    };
    // a direction at angle a from the unit vector d (random azimuth)
    function turn(d, a) {
      // u, w: two unit vectors at right angles to d
      const up = Math.abs(d[1]) < 0.9, ux0 = up ? -d[2] : 0, uy0 = up ? 0 : d[2], uz0 = up ? d[0] : -d[1];
      const ul = Math.sqrt(ux0 * ux0 + uy0 * uy0 + uz0 * uz0) || 1, ux = ux0 / ul, uy = uy0 / ul, uz = uz0 / ul;
      const wx = d[1] * uz - d[2] * uy, wy = d[2] * ux - d[0] * uz, wz = d[0] * uy - d[1] * ux;
      const f = r() * TAU, c = Math.cos(a), s = Math.sin(a), cf = Math.cos(f) * s, sf = Math.sin(f) * s;
      return norm(d[0] * c + ux * cf + wx * sf, d[1] * c + uy * cf + wy * sf, d[2] * c + uz * cf + wz * sf);
    }
    // a point len along d from p, shortened at the edge of the envelope (null if even a short hop leaves it)
    function reach(p, d, len) {
      for (let s = len; s > 0.12 * len; s *= 0.72) {
        const x = p[0] + d[0] * s, y = p[1] + d[1] * s, z = p[2] + d[2] * s;
        if (inside(x, y, z)) return [x, y, z];
      }
      return null;
    }
    // split m over k children, heavy-tailed (a few take most)
    function share(m, k, ex) {
      const w = [];
      let sum = 0;
      for (let i = 0; i < k; i++) { const x = Math.pow(r(), ex) + 0.002; w.push(x); sum += x; }
      const out = w.map(x => Math.floor(m * x / sum));
      let left = m - out.reduce((a, b) => a + b, 0);
      for (let i = 0; left > 0; i = (i + 1) % k, left--) out[i]++;
      return out.filter(x => x > 0);
    }
    // the hop length for a branch carrying m nodes
    const hop = m => (0.012 + 0.034 * Math.pow(m, 0.42)) * (0.6 + 0.8 * r());
    const Q = [];
    const grow = (from, d, m, h) => Q.push([from, d, m, h]);
    // m leaves round node 'from', within 'spread' radians of d, l0..l1 long
    function fan(from, d, h, m, spread, l0, l1) {
      const p = at(from);
      for (let k = 0; k < m; k++) {
        const u = turn(d, spread * Math.sqrt(r())), l = l0 + (l1 - l0) * r();
        const x = p[0] + u[0] * l, y = p[1] + u[1] * l, z = p[2] + u[2] * l;
        if (inside(x, y, z)) add3(x, y, z, from, h);
      }
    }
    // the hubs: two giants, four big ones and four smaller ones [x, y, z, mass, spokes]
    const HUBS = [
      [0.36, -0.02, 0.1, 5000, 270], [-0.46, 0.16, -0.08, 3600, 200], [-0.1, -0.44, 0.4, 1400, 74],
      [0.12, 0.46, -0.4, 1300, 66], [-0.34, -0.3, -0.48, 1000, 52], [0.66, 0.32, -0.26, 900, 46],
      [0.04, 0.3, 0.6, 800, 42], [0.5, -0.4, -0.42, 750, 38], [-0.8, -0.06, 0.3, 700, 36], [-0.14, 0.58, 0.12, 650, 32]];
    const hub = HUBS.map(([x, y, z]) => add3(x, y, z, -1, 0));
    hub.forEach(i => { boost[i] = 1; });
    // backbone between hubs: bundles of gently bowed strands [hub, hub, strands]
    const BACK = [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 3, 1], [1, 4, 1], [0, 5, 1], [6, 0, 1], [7, 0, 1], [8, 1, 1], [9, 1, 1]];
    for (const [a, b, m] of BACK) {
      const A = at(hub[a]), B = at(hub[b]), dir = V.norm(V.sub(B, A)), L = V.dist(A, B), steps = Math.max(3, Math.round(L / 0.09));
      for (let s = 0; s < m; s++) {
        const bow = V.mul(turn(dir, Math.PI / 2), (0.03 + 0.12 * r()) * L), h = (r() - 0.5) * 0.2;
        let last = hub[a];
        for (let k = 1; k < steps; k++) {
          const f = k / steps, q = V.add(V.lerp(A, B, f), V.mul(bow, Math.sin(Math.PI * f)));
          last = add3(q[0] + 0.008 * K.gauss(r), q[1] + 0.008 * K.gauss(r), q[2] + 0.008 * K.gauss(r), last, h);
          boost[last] = 0.5;
          if (r() < 0.3) grow(last, turn(dir, 1.1 + 0.5 * r()), 4 + Math.floor(Math.pow(r(), 3) * 60), h);
        }
        E.push(last, hub[b]);
      }
    }
    // spokes from every hub, mostly outwards; each hub's region has its own tint (the first giant burns yellow-white)
    const TINT = [0.12, 0.03, -0.05, -0.08, -0.1, -0.03, -0.1, -0.06, -0.12, -0.07];
    HUBS.forEach(([x, y, z, mass, k], hi) => {
      const out = V.norm([x, y, z]), o = 0.25 + 0.1 * hi;
      for (const m of share(mass, k, 3.2)) {
        const u = K.unit(r);
        grow(hub[hi], norm(u[0] + out[0] * o, u[1] + out[1] * o, u[2] + out[2] * o), m, TINT[hi] + (r() - 0.5) * 0.26);
      }
    });
    let tuftAt = -1, tuftN = 0;
    for (let qi = 0; qi < Q.length && n < MAX; qi++) {
      const [from, d0, m0, h] = Q[qi];
      let p = at(from), d = d0, last = from, m = m0;
      // the hop: one straight link, or for big branches now and then a long curving filament of several nodes
      const fil = m > 14 && r() < 0.4 ? 2 + Math.floor(r() * 5) : 1, sl = hop(m) * (fil > 1 ? 1.8 : 1) / fil;
      for (let s = 0; s < fil && m > 0; s++) {
        if (fil > 1) d = steer(d, p, 0.3, 0.08);
        let q = reach(p, d, sl);
        if (!q) {   // bend back in at the edge
          const o = norm(p[0], p[1], p[2]);
          d = norm(d[0] - 1.3 * o[0], d[1] - 1.3 * o[1], d[2] - 1.3 * o[2]);
          q = reach(p, d, sl);
        }
        if (!q) break;
        const j = add(q, last, h);
        if (j < 0) break;
        last = j; p = q; m--;
        // side branches along a filament (feathers)
        if (s < fil - 1 && m > 8 && r() < 0.6) {
          const k = Math.min(m - 4, 1 + Math.floor(r() * r() * m * 0.3));
          grow(last, turn(d, 0.9 + 0.5 * r()), k, h + (r() - 0.5) * 0.05);
          m -= k;
        }
      }
      if (last === from || m <= 0) continue;
      if (m <= 8) fan(last, d, h, m, 1.25, 0.008, 0.026);   // a brush of leaves
      else if (m < 110 && r() < 0.15) {
        // a dandelion: a tight ball of short spokes
        const c = at(last);
        for (let k = 0; k < m; k++) {
          const u = K.unit(r), v = norm(u[0] + 0.3 * d[0], u[1] + 0.3 * d[1], u[2] + 0.3 * d[2]), l = 0.012 + 0.03 * Math.sqrt(r());
          const x = c[0] + v[0] * l, y = c[1] + v[1] * l, z = c[2] + v[2] * l;
          if (inside(x, y, z)) add3(x, y, z, last, h + 0.04);
        }
        if (m > tuftN) { tuftN = m; tuftAt = last; }
      } else {
        // a fork or, now and then, a star
        const k = Math.min(m, 2 + Math.floor(Math.pow(r(), 3) * 18)), spread = 0.22 + 0.035 * k;
        for (const mi of share(m, k, 2.2)) grow(last, turn(d, spread * Math.sqrt(r())), mi, h + (r() - 0.5) * 0.05);
        if (k > 9) boost[last] = 0.6;
      }
    }
    // a few long cross links between routers in different branches (the internet is not quite a tree)
    cross0 = E.length / 2;
    for (let k = 0, tries = 0; k < 420 && tries < 20000; tries++) {
      const a = Math.floor(r() * n), b = Math.floor(r() * n);
      if (a === b || par[a] < 0 || par[b] < 0) continue;
      const L = V.dist(at(a), at(b));
      if (L < 0.18 || L > 0.95) continue;
      E.push(a, b); k++;
    }
    // how much hangs below each node (children are always created after their parent)
    const w = new Float32Array(n).fill(1);
    for (let i = n - 1; i >= 0; i--) if (par[i] >= 0) w[par[i]] += w[i];
    // growth time: distance from the node's hub along the tree (parents always come first; the giant starts first)
    const tau = new Float32Array(n);
    let tmax = 0;
    hub.forEach((i, k) => { tau[i] = k * 0.05; });
    for (let i = 0; i < n; i++) {
      const j = par[i];
      if (j >= 0) {
        const dx = P[3 * i] - P[3 * j], dy = P[3 * i + 1] - P[3 * j + 1], dz = P[3 * i + 2] - P[3 * j + 2];
        tau[i] = tau[j] + Math.sqrt(dx * dx + dy * dy + dz * dz);
      }
      if (tau[i] > tmax) tmax = tau[i];
    }
    return { n, P, E, cross0, par, hue, boost, w, tau, tmax, hub, tuftAt, at };
  })();

  // --------------------------------------------------------- internet: drawing
  const HOT = [[0, K.rgb('#6e0d06')], [0.14, K.rgb('#b8170a')], [0.32, K.rgb('#ff3812')], [0.52, K.rgb('#ff7a18')],
    [0.72, K.rgb('#ffbf35')], [0.88, K.rgb('#fff09a')], [1, [1, 1, 0.94]]];
  const LUT = new Float32Array(256 * 3);   // the colour ramp, tabulated
  for (let k = 0; k < 256; k++) LUT.set(K.ramp(HOT, k / 255), 3 * k);
  const hot = (out, o, x) => {
    const k = 3 * Math.round(K.clamp(x, 0, 1) * 255);
    out[o] = LUT[k]; out[o + 1] = LUT[k + 1]; out[o + 2] = LUT[k + 2];
  };
  const N = NET.n, NP = NET.P, netX = new Float32Array(N), netW = new Float32Array(N);   // 0 leaf .. 1 hub
  for (let i = 0; i < N; i++) {
    netW[i] = K.clamp(Math.log(NET.w[i]) / Math.log(1800), 0, 1);
    netX[i] = Math.max(NET.boost[i], K.clamp(netW[i] + NET.hue[i], 0, 1));
  }
  // growth time 0..1: part distance, part rank (so the amount on show grows evenly with web_net); rank by counting sort
  const netT = new Float32Array(N), bins = new Int32Array(4097), tq = 4095 / NET.tmax;
  for (let i = 0; i < N; i++) bins[1 + Math.floor(NET.tau[i] * tq)]++;
  for (let k = 1; k <= 4096; k++) bins[k] += bins[k - 1];
  for (let i = 0; i < N; i++) netT[i] = 0.4 * NET.tau[i] / NET.tmax + 0.6 * bins[Math.floor(NET.tau[i] * tq)] / N;
  // growth front; fade as the globe comes in; the globe's radius and how much of the network it hides
  const netU = { uF: { value: 1.06 }, uN: { value: 1 }, uR: { value: 0.1 }, uH: { value: 0 } };
  const ng = K.pointsGeo(N);
  {
    const rr = K.rng(5), col = ng.attributes.aCol.array, sz = ng.attributes.aSize.array, al = ng.attributes.aA.array;
    ng.attributes.position.array.set(NP.subarray(0, 3 * N));
    for (let i = 0; i < N; i++) {
      hot(col, 3 * i, netX[i] + (rr() - 0.5) * 0.06);
      sz[i] = 0.011 + 0.02 * Math.pow(netW[i], 2.6);
      al[i] = 0.6 + 0.35 * netX[i];
    }
    const HS = [0.13, 0.11, 0.05, 0.045, 0.04, 0.04, 0.035, 0.035, 0.03, 0.03];
    NET.hub.forEach((i, k) => { sz[i] = HS[k]; if (k < 2) col.set([1, 0.98, 0.9], 3 * i); else hot(col, 3 * i, 0.84); });
    ng.setAttribute('aT', new THREE.BufferAttribute(netT, 1));
  }
  const netPts = new THREE.Points(ng, K.points(set, {
    uniforms: netU, head: 'attribute float aT; uniform float uF, uN, uR, uH;' + HORIZON,
    vertex: `float on = step(aT, uF), fl = (1.0 - smoothstep(0.0, 0.06, uF - aT)) * on;
  vA *= on * uN; gl_PointSize *= 1.0 + 1.6 * fl; vC = mix(vC, vec3(1.0, 0.96, 0.85), fl * 0.8);
  if (uH > 0.001) vA *= 1.0 - uH * (1.0 - horizon(pos, uR));`,
  }));
  // links grow out from the end that is reached first; trunks carry slow pulses of traffic.
  // A cross link has the same time at both ends: it fades in whole once both of its routers are there.
  const NE = NET.E.length / 2, lg = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(NE * 6), oth = new Float32Array(NE * 6), col = new Float32Array(NE * 6);
    const al = new Float32Array(NE * 2), tt = new Float32Array(NE * 2), to = new Float32Array(NE * 2);
    const dd = new Float32Array(NE * 2), pu = new Float32Array(NE * 2);
    for (let k = 0; k < NE; k++) {
      const a = NET.E[2 * k], b = NET.E[2 * k + 1], cross = k >= NET.cross0, x = cross ? 0.4 * (netX[a] + netX[b]) : netX[b];
      for (let j = 0; j < 3; j++) { pos[6 * k + j] = oth[6 * k + 3 + j] = NP[3 * a + j]; pos[6 * k + 3 + j] = oth[6 * k + j] = NP[3 * b + j]; }
      hot(col, 6 * k, x); hot(col, 6 * k + 3, x);
      al[2 * k] = al[2 * k + 1] = cross ? 0.14 : 0.45 + 0.45 * x;
      if (cross) tt[2 * k] = tt[2 * k + 1] = to[2 * k] = to[2 * k + 1] = Math.max(netT[a], netT[b]);
      else { tt[2 * k] = netT[a]; tt[2 * k + 1] = netT[b]; to[2 * k] = netT[b]; to[2 * k + 1] = netT[a]; }
      dd[2 * k] = NET.tau[a]; dd[2 * k + 1] = NET.tau[b];
      pu[2 * k] = pu[2 * k + 1] = cross ? 0 : K.clamp((x - 0.42) / 0.4, 0, 1);
    }
    lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lg.setAttribute('aO', new THREE.BufferAttribute(oth, 3));
    lg.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); lg.setAttribute('aA', new THREE.BufferAttribute(al, 1));
    lg.setAttribute('aT', new THREE.BufferAttribute(tt, 1)); lg.setAttribute('aTO', new THREE.BufferAttribute(to, 1));
    lg.setAttribute('aD', new THREE.BufferAttribute(dd, 1)); lg.setAttribute('aP', new THREE.BufferAttribute(pu, 1));
  }
  const netLineMat = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uA: set.uA, uTime: K.U.uTime }, netU),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
attribute vec3 aCol, aO; attribute float aA, aT, aTO, aD, aP;
uniform float uA, uF, uN, uR, uH;
varying vec3 vC; varying float vA, vD, vP;
${HORIZON}
void main() {
  float t0 = min(aT, aTO), t1 = max(aT, aTO), far = step(aTO, aT - 1e-6), whole = 1.0 - step(1e-6, t1 - t0);
  float f = clamp((uF - t0) / max(t1 - t0, 1e-4), 0.0, 1.0), tip = far * (1.0 - smoothstep(0.0, 0.05, uF - t1));
  vec3 pos = mix(position, mix(aO, position, f), far);
  vC = mix(aCol, vec3(1.0, 0.95, 0.8), tip * 0.7);
  vA = aA * uA * uN * step(t0, uF) * (1.0 + tip) * mix(1.0, smoothstep(t0, t0 + 0.03, uF), whole);
  if (uH > 0.001) vA *= 1.0 - uH * (1.0 - horizon(pos, uR));
  vD = aD; vP = aP;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`,
    fragmentShader: `
uniform float uTime;
varying vec3 vC; varying float vA, vD, vP;
void main() {
  if (vA < 0.004) discard;
  float pu = smoothstep(0.93, 1.0, fract(vD * 3.0 - uTime * 0.22)) * vP;
  gl_FragColor = vec4(vC + vec3(0.9, 0.75, 0.45) * pu, vA * (1.0 + 1.5 * pu));
}`,
  });
  set.mats.push(netLineMat);
  const netLines = new THREE.LineSegments(lg, netLineMat);
  const netGroup = new THREE.Group();
  netGroup.add(netLines, netPts);
  set.group.add(netGroup);

  // ================================================================ the globe
  const L0 = -12;   // the longitude that faces +z (the default camera) at spin 0
  const AIR = (s => {
    const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', v = k => AL.indexOf(s[k]) * 64 + AL.indexOf(s[k + 1]);
    const n = s.length / 4, lat = new Float32Array(n), lon = new Float32Array(n);
    for (let i = 0; i < n; i++) { lat[i] = (v(4 * i) - 900) / 10; lon[i] = (v(4 * i + 2) - 1800) / 10; }
    return { n, lat, lon };
  })(airports());
  const ll = (lat, lon) => {
    const a = lat * D2R, b = (lon - L0) * D2R;
    return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
  };
  const NC = AIR.n, U3 = new Float32Array(NC * 3);
  for (let i = 0; i < NC; i++) U3.set(ll(AIR.lat[i], AIR.lon[i]), 3 * i);
  // airports are sorted by number of routes: rank -> routes, by interpolating a few quantiles of the data
  const QR = [[0, 248], [3, 233], [10, 185], [20, 153], [40, 127], [70, 94], [100, 79], [150, 58], [200, 47], [300, 33], [450, 20],
    [600, 13], [800, 9], [1000, 6], [1300, 4], [1600, 3], [2000, 2], [2800, 1], [3213, 1]];
  const size = new Float32Array(NC);
  for (let i = 0, q = 1; i < NC; i++) {
    while (QR[q][0] < i) q++;
    const [r0, d0] = QR[q - 1], [r1, d1] = QR[q];
    size[i] = d0 + (d1 - d0) * (i - r0) / (r1 - r0);
  }
  // ties: everyone knows their nearest neighbours; bigger cities have more and longer ties; a few big pairs far apart
  // (kept in flat arrays: ends ta, tb, kind tk 0 local / 1 regional / 2 long, angle th in radians)
  const TIES = (() => {
    const r = K.rng(2010), CAP = 16000, ta = new Int32Array(CAP), tb = new Int32Array(CAP), tk = new Uint8Array(CAP), th = new Float32Array(CAP);
    let n = 0;
    const dot = (a, b) => U3[3 * a] * U3[3 * b] + U3[3 * a + 1] * U3[3 * b + 1] + U3[3 * a + 2] * U3[3 * b + 2];
    // the pairs already tied, in an open-addressing hash (key a * 4096 + b + 1 with a < b; 0 is empty)
    const HS = 1 << 15, hk = new Int32Array(HS);
    const tie = (a, b, kind) => {
      if (a === b || n >= CAP) return false;
      const key = (a < b ? a * 4096 + b : b * 4096 + a) + 1;
      let h = Math.imul(key, 0x9E3779B1) >>> 17;
      while (hk[h] !== 0) { if (hk[h] === key) return false; h = (h + 1) & (HS - 1); }
      hk[h] = key; ta[n] = a; tb[n] = b; tk[n] = kind; th[n] = Math.acos(K.clamp(dot(a, b), -1, 1)); n++;
      return true;
    };
    // nearest neighbours, found through a grid of cells over the unit sphere's bounding cube
    const G = 0.07, GN = 30, cx = v => Math.min(GN - 1, Math.floor((v + 1.05) / G));
    const head = new Int32Array(GN * GN * GN).fill(-1), next = new Int32Array(NC);
    for (let i = 0; i < NC; i++) {
      const c = (cx(U3[3 * i]) * GN + cx(U3[3 * i + 1])) * GN + cx(U3[3 * i + 2]);
      next[i] = head[c]; head[c] = i;
    }
    // the k best so far (largest dot products first)
    const bd = new Float32Array(8), bi = new Int32Array(8);
    const offer = (j, d, k) => {
      if (d <= bd[k - 1]) return;
      let m = k - 1;
      while (m > 0 && bd[m - 1] < d) { bd[m] = bd[m - 1]; bi[m] = bi[m - 1]; m--; }
      bd[m] = d; bi[m] = j;
    };
    const cos = x => Math.cos(x * D2R), c12 = cos(12), c25 = cos(25);
    for (let i = 0; i < NC; i++) {
      const k = i < 300 ? 7 : i < 1200 ? 5 : 4, x = U3[3 * i], y = U3[3 * i + 1], z = U3[3 * i + 2];
      const X = cx(x), Y = cx(y), Z = cx(z);
      // widen the search box until it holds the k nearest (a box of R cells holds everything within R * G)
      for (let R = 1; R <= 3; R++) {
        bd.fill(-2); bi.fill(-1);
        const a1 = Math.min(GN - 1, X + R), b1 = Math.min(GN - 1, Y + R), c1 = Math.min(GN - 1, Z + R);
        for (let a = Math.max(0, X - R); a <= a1; a++) {
          for (let b = Math.max(0, Y - R); b <= b1; b++) {
            for (let c = Math.max(0, Z - R); c <= c1; c++) {
              for (let j = head[(a * GN + b) * GN + c]; j >= 0; j = next[j]) {
                const d = x * U3[3 * j] + y * U3[3 * j + 1] + z * U3[3 * j + 2];
                if (d > bd[k - 1] && j !== i) offer(j, d, k);
              }
            }
          }
        }
        if (bd[k - 1] >= 1 - (R * G) * (R * G) / 2) break;
      }
      // a lonely city still gets a tie to its nearest neighbour, up to 25 degrees away
      if (bi[0] < 0) for (let j = 0; j < NC; j++) if (j !== i) offer(j, x * U3[3 * j] + y * U3[3 * j + 1] + z * U3[3 * j + 2], 1);
      for (let m = 0; m < k; m++) if (bi[m] >= 0 && bd[m] > (m === 0 ? c25 : c12)) tie(i, bi[m], 0);
    }
    // regional ties: bigger cities to others a few hundred to a few thousand kilometres away
    const c4 = cos(4), c26 = cos(26);
    for (let i = 0; i < 1400; i++) {
      const m = i < 150 ? 4 : i < 500 ? 2 : 1;
      for (let c = 0, tries = 0; c < m && tries < 40; tries++) {
        const j = Math.floor(Math.pow(r(), 1.6) * 2200), d = dot(i, j);
        if (d < c4 && d > c26 && tie(i, j, 1)) c++;
      }
    }
    // long ties between big cities, across oceans
    for (let c = 0, tries = 0; c < 650 && tries < 30000; tries++) {
      const a = Math.floor(Math.pow(r(), 2.2) * 700), b = Math.floor(Math.pow(r(), 2.2) * 700);
      if (dot(a, b) < c26 && tie(a, b, 2)) c++;
    }
    return { n, ta, tb, tk, th };
  })();
  // vertices of every tie: arcs above the surface, higher the longer they are; one shared vertex between segments
  const GT = (() => {
    const r = K.rng(77), NT = TIES.n, { ta, tb, tk, th } = TIES, plan = new Uint8Array(NT);
    let segs = 0;
    for (let k = 0; k < NT; k++) { plan[k] = K.clamp(Math.ceil(th[k] / (3.5 * D2R)), 1, 20); segs += plan[k]; }
    const nv = segs + NT, pos = new Float32Array(nv * 3), tt = new Float32Array(nv), ff = new Float32Array(nv), kk = new Float32Array(nv);
    const idx = new Uint32Array(segs * 2);
    let v = 0, o = 0, tmax = 0;
    for (let k = 0; k < NT; k++) {
      const m = plan[k], a = 3 * ta[k], b = 3 * tb[k], T = th[k], sn = Math.sin(T) || 1e-6, h = 0.004 + 0.2 * Math.pow(T / Math.PI, 1.1);
      // when it starts (regional ties after all the local ones, long ties last), how long it takes to draw out,
      // the glint's phase, which end it starts from
      const s0 = 0.72 * Math.pow(T / Math.PI, 0.55) + 0.1 * r() + (tk[k] === 1 ? 0.18 : 0);
      const dur = 0.05 + 0.3 * T / Math.PI, ph = r() * 10, rev = r() < 0.5;
      for (let s = 0; s <= m; s++, v++) {
        // along the great circle (slerp), lifted into an arc
        const f = s / m, R = 1.003 + h * Math.sin(Math.PI * f), g = rev ? 1 - f : f;
        const u = T < 1e-4 ? 1 - f : Math.sin((1 - f) * T) / sn * R, w = T < 1e-4 ? f : Math.sin(f * T) / sn * R;
        pos[3 * v] = U3[a] * u + U3[b] * w; pos[3 * v + 1] = U3[a + 1] * u + U3[b + 1] * w; pos[3 * v + 2] = U3[a + 2] * u + U3[b + 2] * w;
        tt[v] = s0 + dur * g; ff[v] = g * T * 2 + ph; kk[v] = tk[k];
        if (tt[v] > tmax) tmax = tt[v];
        if (s < m) { idx[o++] = v; idx[o++] = v + 1; }
      }
    }
    for (let i = 0; i < nv; i++) tt[i] /= tmax;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.BufferAttribute(tt, 1));
    g.setAttribute('aF', new THREE.BufferAttribute(ff, 1)); g.setAttribute('aK', new THREE.BufferAttribute(kk, 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return { g, segs };
  })();
  // city lights: the airports (bright, real positions), and faint illustrative lights round them:
  // suburbs round the big cities and towns along the shortest ties
  const LIGHTS = (() => {
    const r = K.rng(31), MAXL = 26000, g = K.pointsGeo(MAXL), T = new Float32Array(MAXL), H = new Float32Array(MAXL);
    const P = g.attributes.position.array, C = g.attributes.aCol.array, Sz = g.attributes.aSize.array, A = g.attributes.aA.array;
    let n = 0;
    // a light at (x, y, z) pushed out to radius R: colour c0..c2, size s, alpha a, switch-on time t, h 1 for the glow
    const put = (x, y, z, R, c0, c1, c2, s, a, t, h) => {
      if (n >= MAXL) return;
      const l = R / Math.sqrt(x * x + y * y + z * z);
      P[3 * n] = x * l; P[3 * n + 1] = y * l; P[3 * n + 2] = z * l;
      C[3 * n] = c0; C[3 * n + 1] = c1; C[3 * n + 2] = c2;
      Sz[n] = s; A[n] = a; T[n] = t; H[n] = h; n++;
    };
    for (let i = 0; i < NC; i++) {
      const s = size[i], x = Math.min(1, Math.log(1 + s) / Math.log(250)), ux = U3[3 * i], uy = U3[3 * i + 1], uz = U3[3 * i + 2];
      // the city: bigger, brighter and earlier the more routes it has
      const t0 = 0.25 + 0.45 * (1 - x) * r() + 0.15 * (1 - x);
      put(ux, uy, uz, 1.004, 0.55 + 0.45 * x, 0.7 + 0.3 * x, 1, 0.007 + 0.015 * x * x, 0.55 + 0.45 * x, t0, 0);
      // a faint blue glow that comes up with the ties: where friendships are dense, the map glows
      put(ux, uy, uz, 1.006, 0.14, 0.3, 1, 0.04 + 0.045 * x, 0.11 + 0.15 * x, 0.3 * r(), 1);
      // suburbs, within some tens of kilometres
      const m = Math.round(Math.pow(s, 0.75) * 0.65);
      for (let k = 0; k < m; k++) {
        const sd = (0.0022 + 0.00045 * Math.sqrt(s)) * (0.4 + r());
        const px = ux + sd * K.gauss(r), py = uy + sd * K.gauss(r), pz = uz + sd * K.gauss(r);
        put(px, py, pz, 1.004, 0.62, 0.75, 1, 0.005 + 0.004 * r(), 0.35 + 0.3 * r(), 0.35 + 0.55 * r(), 0);
      }
    }
    // towns along the shortest ties (up to 3 degrees), close to the line between the two cities
    for (let t = 0; t < TIES.n; t++) {
      const a = 3 * TIES.ta[t], b = 3 * TIES.tb[t], th = TIES.th[t];
      if (TIES.tk[t] !== 0 || th > 3 * D2R) continue;
      const m = Math.floor(th / (0.5 * D2R) * r()), sd = th * 0.04;
      for (let k = 0; k < m; k++) {
        const f = r(), e = 1 - f;
        const px = U3[a] * e + U3[b] * f + sd * K.gauss(r), py = U3[a + 1] * e + U3[b + 1] * f + sd * K.gauss(r);
        const pz = U3[a + 2] * e + U3[b + 2] * f + sd * K.gauss(r);
        put(px, py, pz, 1.004, 0.5, 0.65, 1, 0.0045 + 0.003 * r(), 0.3 + 0.3 * r(), 0.45 + 0.5 * r(), 0);
      }
    }
    g.setAttribute('aT', new THREE.BufferAttribute(T, 1)); g.setAttribute('aH', new THREE.BufferAttribute(H, 1));
    g.setDrawRange(0, n);
    return g;
  })();
  const globeU = { uG: { value: 1 }, uL: { value: 1 }, uF: { value: 1 } };
  const globe = new THREE.Group();
  set.group.add(globe);
  // the dark sea: drawn first; it writes depth only when nearly opaque, to hide other sets behind the globe
  // (its own far side and the network inside are hidden by horizon() in their shaders)
  const seaMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uG: globeU.uG },
    transparent: true, depthWrite: true,
    vertexShader: `varying vec3 vN, vW;
void main() {
  vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `uniform float uA, uG; varying vec3 vN, vW;
void main() {
  float f = 1.0 - max(dot(normalize(vN), normalize(cameraPosition - vW)), 0.0);
  gl_FragColor = vec4(mix(vec3(0.008, 0.016, 0.04), vec3(0.035, 0.075, 0.22), pow(f, 3.0)), uA * uG);
}`,
  });
  set.mats.push(seaMat);
  const sea = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), seaMat);
  sea.renderOrder = -2;
  // the atmosphere: front faces only, so nothing changes when the sea starts or stops writing depth
  const haloMat = K.rim(set, { color: '#3d6dff', a0: 0, a1: 0.34 });
  haloMat.side = THREE.FrontSide;
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.03, 72, 48), haloMat);
  halo.renderOrder = -1;
  // the lights skip the depth test: horizon() hides the far side, and glow sprites are not cut by the curved sea
  const lightMat = K.points(set, {
    uniforms: globeU, head: 'attribute float aT, aH; uniform float uL, uF;' + HORIZON,
    vertex: `float on = mix(smoothstep(aT, aT + 0.08, uL), smoothstep(aT, aT + 0.3, uF) * smoothstep(0.25, 0.4, uL), aH);
  vA *= on * (0.85 + 0.15 * sin(uTime * 1.7 + aT * 517.0) * (1.0 - aH)) * horizon(pos, 1.0); gl_PointSize *= 0.5 + 0.5 * on;`,
  });
  lightMat.depthTest = false;
  const lights = new THREE.Points(LIGHTS, lightMat);
  const tieMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uTime: K.U.uTime, uF: globeU.uF, uG: globeU.uG },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
attribute float aT, aF, aK;
uniform float uA, uF, uG;
varying vec3 vC; varying float vA, vF, vP;
${HORIZON}
void main() {
  // kinds: 0 local, 1 regional, 2 long (these carry travelling glints)
  vC = aK < 0.5 ? vec3(0.3, 0.5, 1.0) : aK < 1.5 ? vec3(0.26, 0.45, 1.0) : vec3(0.24, 0.42, 1.0);
  vF = aF; vP = step(1.5, aK);
  vA = (aK < 0.5 ? 0.42 : aK < 1.5 ? 0.26 : 0.17) * uA * uG * smoothstep(aT - 0.03, aT, uF) * horizon(position, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `
uniform float uTime;
varying vec3 vC; varying float vA, vF, vP;
void main() {
  if (vA < 0.004) discard;
  float pu = smoothstep(0.96, 1.0, fract(vF - uTime * 0.12)) * vP;
  gl_FragColor = vec4(vC + vec3(0.6, 0.7, 0.8) * pu, vA * (1.0 + 2.0 * pu));
}`,
  });
  set.mats.push(tieMat);
  const ties = new THREE.LineSegments(GT.g, tieMat);
  globe.add(sea, halo, ties, lights);
  // where the camera is, in the set's own coordinates (for labels on the far side of the globe)
  const camL = new THREE.Vector3(0, 0, 10);
  sea.onBeforeRender = (rd, sc, cam) => { camL.setFromMatrixPosition(cam.matrixWorld); set.group.worldToLocal(camL); };

  // ================================================================ anchors, views, controls
  // a point on the full-size globe, turned with it (the anchors ignore the brief growth, so camera targets stay put)
  const spun = p => { const a = live.spin * TAU, c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  const onGlobe = (lat, lon, h = 0.01) => () => spun(V.mul(ll(lat, lon), 1 + h));
  // 0 behind the globe's horizon as seen from the camera, 1 well in front of it
  const facing = p => {
    const l = camL.length() || 1, pl = Math.hypot(p[0], p[1], p[2]) || 1;
    return K.prog((p[0] * camL.x + p[1] * camL.y + p[2] * camL.z) / (l * pl) - live.scale / l, 0.02, 0.2);
  };
  const PLACES = { europe: [50, 10], americas: [39, -90], asia: [33, 108] };
  const anchors = {
    hub: NET.at(NET.hub[0]), hub2: NET.at(NET.hub[1]), tuft: NET.at(Math.max(0, NET.tuftAt)),   // the giants and the biggest dandelion
    globe: [0, 0, 0], europe: onGlobe(...PLACES.europe), americas: onGlobe(...PLACES.americas), asia: onGlobe(...PLACES.asia),
    // the top of a tie across the North Atlantic (London to New York)
    atlantic: () => spun(V.mul(V.norm(V.add(ll(51.5, -0.1), ll(40.7, -74))), 1.06)),
  };
  const place = (k, cls) => ({ text: [k[0].toUpperCase() + k.slice(1), ''], at: k, cls,
    alpha: S => K.prog(S.web_globe, 0.6, 1) * K.prog(S.web_ties, 0.1, 0.22) * facing(anchors[k]()) });
  let local = 0;
  for (let t = 0; t < TIES.n; t++) if (TIES.th[t] < 1000 / 6371) local++;
  // explore: c.t restarts whenever a control changes. A change of Ties alone keeps the view up and only moves the
  // ties (Local only: back to the local ones; All: on from there); a change of View, or reopening, replays the growth.
  let xView = '', xTies = '', xT = 0, xKeep = false;

  return Object.assign(set, {
    params: { web_a: 1, web_net: 1, web_globe: 0, web_ties: 0, web_spin: 0 },
    update(S, t) {
      // the dark globe grows out of the internet's core and swallows what is left of it, turns opaque early,
      // lights up city by city, then the ties spread from the local ones to the long arcs
      const g = S.web_globe, ga = K.prog(g, 0, 0.2), gs = 0.1 + 0.9 * K.prog(g, 0, 0.6);
      netU.uF.value = S.web_net * 1.08 - 0.02;
      netU.uN.value = 1 - K.smooth(Math.min(1, g * 1.4));
      netU.uR.value = gs; netU.uH.value = g > 0.002 ? ga : 0;
      netGroup.visible = S.web_net > 0.001 && netU.uN.value > 0.003;
      globe.visible = g > 0.002;
      globeU.uG.value = ga; globeU.uL.value = g * 1.1 - 0.02; globeU.uF.value = S.web_ties * 1.06 - 0.03;
      seaMat.depthWrite = ga * set.uA.value > 0.97;
      haloMat.uniforms.uK.value = ga;
      live.spin = S.web_spin; live.scale = gs;
      globe.rotation.y = S.web_spin * TAU;
      globe.scale.setScalar(live.scale);
    },
    anchors,
    labels: [place('europe', 'cyn'), place('americas', 'cyn'), place('asia', 'cyn')],
    cam: {
      default: [-18, 12, 3.4, 0, 0, 0], net: [-18, 12, 3.4, 0, 0, 0],
      hub: [-30, 14, 1.5, ...NET.at(NET.hub[0]).map(x => Math.round(x * 1000) / 1000)],
      globe: [0, 24, 4.1, 0, 0, 0],
      europe: [(10 - L0) + 4, 38, 1.9, ...V.mul(ll(46, 10), 0.7)],
    },
    controls: [
      { key: 'view', label: 'View', options: [['net', 'Internet'], ['globe', 'Friendships']] },
      { key: 'ties', label: 'Ties', options: [['all', 'All'], ['local', 'Local only']] },
    ],
    explore(c) {
      if (c.view !== xView) xKeep = false;
      else if (c.t < xT) xKeep = c.ties !== xTies;
      xView = c.view; xTies = c.ties; xT = c.t;
      if (c.view !== 'globe') return { web_net: xKeep ? 1 : K.prog(c.t, 0, 6), web_globe: 0, web_ties: 0, web_spin: 0 };
      // local ties are drawn first: stopping at 0.24 shows them alone (and that most ties are local)
      const ties = c.ties === 'local' ? (xKeep ? 0.24 : Math.min(0.24, K.prog(c.t, 1, 7)))
        : xKeep ? 0.24 + 0.76 * K.prog(c.t, 0, 4) : K.prog(c.t, 1, 7);
      return { web_net: 0, web_globe: xKeep ? 1 : K.prog(c.t, 0, 1.5), web_ties: ties, web_spin: 0 };
    },
    // numbers for the story text
    netNodes: NET.n, netLinks: NET.E.length / 2, cities: NC, tieCount: TIES.n, localShare: local / TIES.n,
  });

  // lat/lon of the 3,214 airports, 4 characters each (see airports_decoder.js), in the airports story's order
  function airports() {
    return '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';
  }
};
return SETS;
});
// Generated at build time from packages/zoom/src/sets/nucleus.js, unchanged: never edit it here.
const DUSE_ZOOM_NUCLEUS = dOnce(function () {
const SETS = {};
// ---- packages/zoom/src/sets/nucleus.js
// The nucleus (chapter 9; src/SPEC.md; notes in sets/nucleus.md). DRAWN, not data: the double envelope (two skins, the
// cell's nuclear colour) pierced by FACTS n_pores pores (instanced eight-sided rings, the pore complex's eightfold
// symmetry, its size from ZN_DIM), a nucleolus or two (ppicell's place for the big one, so the cell's hand-over meets),
// and 46 chromosome TERRITORIES, not X shapes: each chromosome a soft cloud of points along a seeded, confined random
// walk (one long molecule), its volume in proportion to its length (ZN_MB: GRCh38, Ensembl 116), two copies of 1 to 22,
// X and Y (a man's cell), each chromosome its own colour (both copies alike, as a spectral karyotype paints them).
// Where each sits is a TENDENCY, drawn: gene-poor ones (18 among them) nearer the edge, gene-rich ones (19 among them)
// nearer the middle (Croft et al. 1999, J Cell Biol 145:1119; Boyle et al. 2001 for the others by gene density), and
// the five that carry the ribosomal genes (13, 14, 15, 21, 22) round the nucleolus. One copy of chromosome 18 lit (the
// thread's node, anchor `chr18`; its walk drawn as one thread): near the edge, on the side the story's camera looks
// from in chapter 9 (thread view, az about 212). The network: territories that touch (illustrative, dashed: who sits
// next to whom, drawn). An inset, off to one side, for a moment (nucleus_x): the condensed X form of chromosome 18 that
// appears only in division (drawn).
// Params besides the zoom's: nucleus_web (0 the clouds, the network faint; 1 the network, the clouds dimmed),
// nucleus_x (0..1: the X-form inset, for the story to key while the narration says "Those only appear when a cell
// divides"). Draws: at most 8 (two skins, the pores, the clouds with nucleoli and nodes, chromosome 18's thread, the
// links, the inset).

// GRCh38 chromosome lengths, million letters (Ensembl 116 via the facts checker): 1 to 22, X, Y. Derived numbers: the
// territories' sizes and point counts follow them (no number shown is typed here: FACTS gives those)
const ZN_MB = [249.0, 242.2, 198.3, 190.2, 181.5, 170.8, 159.3, 145.1, 138.4, 133.8, 135.1, 133.3, 114.4, 107.0, 102.0, 90.3,
  83.3, 80.4, 58.6, 64.4, 46.7, 50.8, 156.0, 57.2];
const ZN_NAME = i => (i < 22 ? String(i + 1) : i === 22 ? 'X' : 'Y');
// where each tends to sit (a drawn tendency, not measured places): -1 nearer the edge (gene-poor), 1 nearer the middle
// (gene-rich), 0 between; the ribosomal-gene carriers (acrocentric) sit at the nucleolus
const ZN_RADIAL = { 1: 1, 16: 1, 17: 1, 19: 1, 22: 1, 20: 0.5, 4: -1, 5: -0.5, 13: -1, 18: -1, X: -0.5, Y: -0.5 };
const ZN_NOR = new Set(['13', '14', '15', '21', '22']);
// drawing dimensions (metres; drawn after textbook figures, from memory, not FACTS numbers shown): a pore complex about
// 120 nm across with a central channel about 40 nm; the two membranes about 40 nm apart
const ZN_DIM = { pore: 1.2e-7, channel: 4.0e-8, gap: 4.0e-8 };
// chromosome 18's colour (the chromatin stop paints its loops in it too) and the others' (hues kept off its orange)
const ZN_COL18 = '#ffab52';
function znCol(K, i) {
  if (i === 17) return K.rgb(ZN_COL18);
  const h = (0.16 + ((i * 0.6180339) % 1) * 0.86) % 1, s = 0.5, l = i % 2 ? 0.66 : 0.58;
  const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
// a lit, solid surface for this stop and chromatin's (instanced or not; colour: instanceColor, a vertex aCol with
// opts.acol, or opts.color); its fade is uA times uK (K.solid: it draws see-through only below 1)
function znLit(K, set, opts = {}) {
  const { THREE } = K;
  const m = new THREE.ShaderMaterial({
    side: opts.side || THREE.FrontSide,
    uniforms: { uA: set.uA, uK: { value: 1 }, uC: { value: new THREE.Color(...K.rgb(opts.color || '#ffffff')) }, uE: { value: opts.emit || 0 } },
    vertexShader: (opts.acol ? '#define ACOL\nattribute vec3 aCol;\n' : '') + `uniform vec3 uC; varying vec3 vC, vN, vV;
void main() {
  vec4 p = vec4(position, 1.0); vec3 n = normal; vC = uC;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
#ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
#endif
#ifdef ACOL
  vC = aCol;
#endif
  vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform float uA, uK, uE; varying vec3 vC, vN, vV;
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  vec3 col = vC * (0.34 + 0.72 * df + uE) + mix(vC, vec3(1.0), 0.5) * fr * 0.35;
  gl_FragColor = vec4(col, uA * uK);
}`,
  });
  K.solid(m, 'uK');
  set.mats.push(m);
  return m;
}
// a set's solid materials write depth only at full fade (nothing written to depth while fading)
const znDepth = (ms, a) => { for (const m of ms) m.depthWrite = a * m.uniforms.uK.value >= 0.999; };

SETS.nucleus = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('nucleus');
  const L = ZB.nucleus.L, UM = 2 / Math.pow(10, L);   // one metre in this set's units (its radius-1 ball is 10^L m across)
  const R = K.rng(1809);
  const NCH = ZN_MB.length;
  if (2 * (NCH - 2) + 2 !== ZF('n_chromosomes')) console.warn('zoom nucleus: the chromosome table does not give FACTS n_chromosomes');

  // ------------------------------------------------------------------ the nucleoli (ppicell's place for the big one) --
  // ppicell's cell: nucleus at [-0.12, 0, -0.05] r 0.34, nucleolus at [-0.035, 0.075, 0.025] r 0.095: here in the
  // nucleus's own units, so the cell's nucleolus and this one meet at the hand-over
  const NUCL = [{ c: [0.25, 0.22, 0.22], r: 0.28 }, { c: [0.1, -0.42, -0.3], r: 0.12 }];

  // ------------------------------------------------------------------ the territories --
  // the copies: 1 to 22 twice, X, Y; radius by volume in proportion to length (they fill about half the nucleus)
  const CH = [];
  for (let i = 0; i < NCH; i++) for (let c = 0; c < (i < 22 ? 2 : 1); c++) CH.push({ i, name: ZN_NAME(i), mb: ZN_MB[i], copy: c });
  const MBT = CH.reduce((s, c) => s + c.mb, 0), FILL = 0.5;
  for (const c of CH) {
    c.r = Math.cbrt(FILL * c.mb / MBT) * 0.97;
    const t = ZN_RADIAL[c.name] || 0;
    c.tr = clamp(0.47 - 0.24 * t, 0.15, 0.95 - c.r);   // the radius it tends to sit at
    c.nor = ZN_NOR.has(c.name);
    c.p = v3.mul(K.unit(R), 0.3 + 0.4 * R());
  }
  // chromosome 18's lit copy: fixed near the edge, at the upper left as the story's camera sees it in chapter 9 (az 212,
  // el 12: the thread's view then), a little towards it
  const lit = CH.find(c => c.name === '18' && c.copy === 0), D18 = v3.norm([0.4, 0.82, -0.42]);
  lit.p = v3.mul(D18, 0.96 - lit.r * 0.95); lit.fixed = true;
  // relax: push apart where they overlap, out of the nucleoli, towards their own radius (or the nucleolus's skin)
  for (let it = 0; it < 260; it++) {
    for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) {
      const A = CH[a], B = CH[b], d = v3.sub(B.p, A.p), l = v3.len(d) || 1e-6, m = 0.92 * (A.r + B.r);
      if (l >= m) continue;
      const push = (m - l) * 0.5, wa = A.fixed ? 0 : B.fixed ? 1 : 0.5, wb = 1 - wa;
      A.p = v3.sub(A.p, v3.mul(d, push * 2 * wa / l)); B.p = v3.add(B.p, v3.mul(d, push * 2 * wb / l));
    }
    for (const c of CH) {
      if (c.fixed) continue;
      for (const n of NUCL) {
        const d = v3.sub(c.p, n.c), l = v3.len(d) || 1e-6, m = n.r + 0.55 * c.r;
        if (l < m) c.p = v3.add(n.c, v3.mul(d, m / l));
        else if (c.nor && n === NUCL[0]) c.p = v3.add(c.p, v3.mul(d, -0.06 * (l - m) / l));   // drawn to the nucleolus
      }
      const l = v3.len(c.p) || 1e-6;
      if (!c.nor) c.p = v3.mul(c.p, 1 + 0.05 * (c.tr - l) / l);
      const lm = 0.97 - 0.8 * c.r;
      if (v3.len(c.p) > lm) c.p = v3.mul(c.p, lm / v3.len(c.p));
    }
  }

  // ------------------------------------------------------------------ the clouds: a confined walk each --
  // about four points a million letters (ten filled the headset's view about five times over, chapter 9 at 71 % GPU busy,
  // v258: now fewer, a little bigger, about two thirds of the fill); a walk with some persistence, steered back into its
  // own tilted ellipsoid (an irregular cloud) and into the nucleus
  const PPM = 4, SZ = 0.028;
  const NP = Math.round(CH.reduce((s, c) => s + c.mb * PPM, 0)), NN = [2200, 500], NNODE = CH.length;
  const NTOT = NP + NN[0] + NN[1] + NNODE;
  const pg = K.pointsGeo(NTOT), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  const KIND = new Float32Array(NTOT);   // 0 a cloud's point, 1 a nucleolus's, 2 a network node, 3 chromosome 18's lit copy
  const litWalk = [];
  let o = 0;
  for (const c of CH) {
    const n = Math.round(c.mb * PPM), col = znCol(K, c.i), isLit = c === lit;
    const e1 = K.unit(R), e2 = v3.norm(v3.cross(e1, K.unit(R))), e3 = v3.cross(e1, e2);
    const sa = 0.75 + 0.55 * R(), sb = 0.75 + 0.55 * R(), sc = 1 / (sa * sb);
    const ax = [[e1, sa * c.r], [e2, sb * c.r], [e3, Math.max(0.7, Math.min(1.4, sc)) * c.r]];
    const step = c.r * 0.085 * Math.sqrt(10 / PPM) * 0.85;   // (the walk as long as with ten a million letters, or nearly)
    let p = v3.add(c.p, v3.mul(K.unit(R), 0.3 * c.r)), d = K.unit(R);
    for (let k = 0; k < n; k++, o++) {
      const u = K.unit(R), q = v3.sub(p, c.p);
      let e = 0;
      for (const [ev, s] of ax) { const x = v3.dot(q, ev) / s; e += x * x; }
      e = Math.sqrt(e);
      d = v3.norm(v3.add(v3.mul(d, 0.8), v3.mul(u, 0.6)));
      if (e > 0.8) d = v3.norm(v3.sub(d, v3.mul(v3.norm(q), 2.5 * (e - 0.8))));
      const lp = v3.len(p);
      if (lp > 0.94) d = v3.norm(v3.sub(d, v3.mul(p, 3 * (lp - 0.94) / lp)));
      p = v3.add(p, v3.mul(d, step));
      PP[3 * o] = p[0]; PP[3 * o + 1] = p[1]; PP[3 * o + 2] = p[2];
      const b = 0.82 + 0.3 * R();
      PC[3 * o] = col[0] * b; PC[3 * o + 1] = col[1] * b; PC[3 * o + 2] = col[2] * b;
      PS[o] = SZ * (0.8 + 0.4 * R()) * (isLit ? 1.25 : 1);
      PA[o] = isLit ? 1 : 0.5;
      KIND[o] = isLit ? 3 : 0;
      if (isLit) litWalk.push(p);
    }
  }
  // the nucleoli: granular, dense (pale)
  NUCL.forEach((nu, j) => {
    for (let k = 0; k < NN[j]; k++, o++) {
      const p = v3.add(nu.c, v3.mul(K.unit(R), nu.r * Math.cbrt(R())));
      PP.set(p, 3 * o); PC.set(v3.mul([0.86, 0.72, 0.98], 0.8 + 0.3 * R()), 3 * o);
      PS[o] = 0.016 + 0.01 * R(); PA[o] = 0.4; KIND[o] = 1;
    }
  });
  // the network's nodes: each territory's middle (chromosome 18's lit copy: the thread's node)
  const cIl = K.rgb(ZCOL.illustrative), cNode = K.rgb(ZCOL.node);
  const o0 = o;
  for (const c of CH) { PP.set(c.p, 3 * o); PC.set(c === lit ? cNode : cIl, 3 * o); PS[o] = c === lit ? 0.07 : 0.04; PA[o] = c === lit ? 1 : 0.8; KIND[o] = 2; o++; }
  pg.setAttribute('aKind', new THREE.BufferAttribute(KIND, 1));
  // the cloud's points: dimmed for the network (uCloud), its nodes shown with it (uNode); going in, the others thin away
  // round chromosome 18's lit copy (uKr: the radius they keep to)
  const ptMat = K.points(set, {
    additive: false,
    uniforms: { uCloud: { value: 1 }, uNode: { value: 0.3 }, uLit: { value: 1 }, uKr: { value: 9 }, uFoc: { value: new THREE.Vector3(...lit.p) } },
    head: 'attribute float aKind; uniform float uCloud, uNode, uLit, uKr; uniform vec3 uFoc;',
    vertex: 'vA *= aKind < 1.5 ? uCloud : aKind < 2.5 ? uNode : uLit; vA *= 1.0 - smoothstep(uKr, uKr + 0.25, distance(position, uFoc));',
  });
  const clouds = new THREE.Points(pg, ptMat);
  set.group.add(clouds);
  // chromosome 18's lit copy: one long molecule, its walk drawn as a thread
  const NW = litWalk.length - 1, wg = K.linesGeo(NW), WP = wg.attributes.position.array, WC = wg.attributes.aCol.array, WA = wg.attributes.aA.array;
  const c18 = K.rgb(ZN_COL18), cTh = K.rgb(ZCOL.thread);
  for (let k = 0; k < NW; k++) {
    WP.set(litWalk[k], 6 * k); WP.set(litWalk[k + 1], 6 * k + 3);
    const cc = v3.lerp(c18, cTh, 0.5); WC.set(cc, 6 * k); WC.set(cc, 6 * k + 3); WA[2 * k] = WA[2 * k + 1] = 0.55;
  }
  const walkMat = K.lines(set, { uniforms: { uW: { value: 1 } }, head: 'uniform float uW;', vertex: 'vA *= uW;' });
  const walk = new THREE.LineSegments(wg, walkMat);
  set.group.add(walk);

  // ------------------------------------------------------------------ the network: who sits next to whom (drawn) --
  const LK = [];
  for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) if (v3.dist(CH[a].p, CH[b].p) < 1.12 * (CH[a].r + CH[b].r)) LK.push([a, b]);
  const lg = K.linesGeo(LK.length), LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array;
  let litLinks = 0;
  LK.forEach(([a, b], k) => {
    LP.set(CH[a].p, 6 * k); LP.set(CH[b].p, 6 * k + 3);
    const own = CH[a] === lit || CH[b] === lit;
    if (own) litLinks++;
    LC.set(own ? cNode : cIl, 6 * k); LC.set(own ? cNode : cIl, 6 * k + 3);
    LA[2 * k] = LA[2 * k + 1] = own ? 0.9 : ZCOL.aIllus;
  });
  zDashL(lg);
  const netMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.035, uniforms: { uW: { value: 1 } }, head: 'uniform float uW;', vertex: 'vA *= uW;' });
  const net = new THREE.LineSegments(lg, netMat);
  set.group.add(net);

  // ------------------------------------------------------------------ the envelope: two skins --
  const envO = K.rim(set, { color: [0.66, 0.54, 1.0], a0: 0.025, a1: 0.42 }), envI = K.rim(set, { color: [0.6, 0.5, 0.95], a0: 0.0, a1: 0.18 });
  const GAP = ZN_DIM.gap * UM;
  const skinO = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), envO), skinI = new THREE.Mesh(new THREE.SphereGeometry(1 - GAP, 48, 30), envI);
  set.group.add(skinO, skinI);

  // ------------------------------------------------------------------ the pores: instanced eight-sided rings --
  const NPORE = Math.round(ZF('n_pores')), RO = ZN_DIM.pore * UM / 2, RI = ZN_DIM.channel * UM / 2;
  const ring = new THREE.RingGeometry(RI, RO, 8, 1);
  ring.deleteAttribute('uv');
  const poreMat = znLit(K, set, { side: THREE.DoubleSide, color: '#7a70a8' });
  const pores = new THREE.InstancedMesh(ring, poreMat, NPORE);
  const PDIR = new Float32Array(3 * NPORE), mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), vz = new THREE.Vector3(0, 0, 1), vd = new THREE.Vector3(), vs = new THREE.Vector3(1, 1, 1), vp = new THREE.Vector3();
  const cPore = new THREE.Color(...K.rgb('#7a70a8')), cPoreLit = new THREE.Color(...K.rgb(ZCOL.node));
  const GA = Math.PI * (3 - Math.sqrt(5)), RP = 1 - GAP / 2;
  // (the instances in a shuffled order, so drawing only the first n of them thins the pores evenly: while the cell is
  // still drawn in a hand-over, only a few are, so the two stops together keep near the budget)
  const SLOT = Array.from({ length: NPORE }, (_, i) => i), RS = K.rng(4207);
  for (let i = NPORE - 1; i > 0; i--) { const j = Math.floor(RS() * (i + 1)), t = SLOT[i]; SLOT[i] = SLOT[j]; SLOT[j] = t; }
  for (let f = 0; f < NPORE; f++) {   // spread evenly (a jittered Fibonacci sphere)
    const y = 1 - 2 * (f + 0.5) / NPORE, s = Math.sqrt(1 - y * y), th = f * GA + 0.35 * (R() - 0.5), k = SLOT[f];
    vd.set(s * Math.cos(th), y, s * Math.sin(th)).normalize();
    PDIR[3 * k] = vd.x; PDIR[3 * k + 1] = vd.y; PDIR[3 * k + 2] = vd.z;
    pores.setMatrixAt(k, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs));
    pores.setColorAt(k, cPore);
  }
  set.group.add(pores);
  // the lit pore (anchor `pore`): the one facing the cell's (where the message leaves: the cell set's pore, seen from its
  // nucleus), found once the cell set is there; until then the one facing the cell's mitochondrion as its stub had it
  let litPore = -1, poreFromCell = false;
  const poreP = [0, 0, 0];
  function lightPore(dir) {
    let best = 0, bd = -2;
    for (let k = 0; k < NPORE; k++) { const d = PDIR[3 * k] * dir[0] + PDIR[3 * k + 1] * dir[1] + PDIR[3 * k + 2] * dir[2]; if (d > bd) { bd = d; best = k; } }
    if (litPore >= 0) { vd.fromArray(PDIR, 3 * litPore); pores.setMatrixAt(litPore, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1, 1, 1))); pores.setColorAt(litPore, cPore); }
    if (best !== 0) {   // (the lit pore first, so it is drawn however few are)
      for (let c = 0; c < 3; c++) { const t = PDIR[c]; PDIR[c] = PDIR[3 * best + c]; PDIR[3 * best + c] = t; }
      vd.fromArray(PDIR, 3 * best); pores.setMatrixAt(best, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1, 1, 1))); pores.setColorAt(best, cPore);
      best = 0;
    }
    litPore = best; vd.fromArray(PDIR, 3 * best);
    pores.setMatrixAt(best, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1.7, 1.7, 1.7)));
    pores.setColorAt(best, cPoreLit);
    vs.set(1, 1, 1);
    pores.instanceMatrix.needsUpdate = true; pores.instanceColor.needsUpdate = true;
    poreP[0] = vd.x; poreP[1] = vd.y; poreP[2] = vd.z;
  }
  lightPore(v3.norm([0.67, -0.2, 0.35]));
  const ancOf = a => (typeof a === 'function' ? a() : a);
  function poreCell() {
    if (poreFromCell) return;
    const c = typeof GL !== 'undefined' && GL.sets ? GL.sets.cell : null;
    if (!c || !c.anchors || !c.anchors.pore || !c.anchors.nucleus) return;
    poreFromCell = true;
    lightPore(v3.norm(v3.sub(ancOf(c.anchors.pore), ancOf(c.anchors.nucleus))));
  }
  poreCell();

  // ------------------------------------------------------------------ the inset: the X form, only in division (drawn) --
  // chromosome 18 condensed for division: two sister chromatids joined at the centromere (about a quarter of the way
  // along: its short arm, GRCh38's centromere at about 15 to 21 of its 80 million letters, from memory), about 2.5 µm long
  // (drawn); off to the view's left in chapter 9's camera, a little towards it
  const xg = new THREE.Group();
  {
    const LEN = 2.5e-6 * UM, RW = 0.12 * LEN, CEN = 0.23, parts = [];
    for (const j of [-1, 1]) {
      const cen = [j * RW * 0.9, 0, 0];
      const arm = (len, sgn) => { const tip = [j * (RW * 1.1 + 0.3 * len), sgn * len, 0], mid = [j * (RW * 1.0 + 0.12 * len), sgn * len * 0.5, 0]; return [cen, mid, tip]; };
      for (const [len, sgn] of [[LEN * CEN, 1], [LEN * (1 - CEN), -1]]) {
        const pts = arm(len, sgn);
        parts.push(K.tube(pts, RW, 14, 10, false));
        const cap = new THREE.SphereGeometry(RW, 10, 8); cap.translate(...pts[2]); parts.push(cap);
      }
      const cc = new THREE.SphereGeometry(RW * 0.92, 10, 8); cc.translate(...cen); parts.push(cc);
    }
    for (const g of parts) g.deleteAttribute('uv');
    const xgeo = K.merge(parts);
    for (const g of parts) g.dispose();
    const xm = new THREE.Mesh(xgeo, znLit(K, set, { color: ZN_COL18 }));
    xm.position.y = -LEN * 0.27;
    xg.add(xm);
  }
  const XAT = [0.64, 0.41, -0.96];
  xg.position.set(...XAT);
  set.group.add(xg);
  const xMat = xg.children[0].material;

  // ------------------------------------------------------------------ update --
  const solids = [poreMat, xMat];
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  function update(S, t) {
    poreCell();
    const x = L - zOf(S), web = clamp(S.nucleus_web === undefined ? 0 : S.nucleus_web, 0, 1), uA = set.uA.value;
    // going in to chromosome 18: the skins and pores leave first (they would pass the eye), the others thin away round it
    const deep = K.prog(x, 0.02, 0.4), skin = 1 - K.prog(x, 0.08, 0.4);
    envO.uniforms.uK.value = skin; envI.uniforms.uK.value = skin;
    // (the inner skin, 40 nm inside, is one with the outer from any distance the story keeps: drawn only going in, when
    // the edge comes near; at rest it was two more see-through layers over the whole nucleus)
    skinO.visible = skin > 0.003; skinI.visible = skinO.visible && deep > 0.003;
    poreMat.uniforms.uK.value = skin; pores.visible = skin > 0.003;
    const cb = ZOOM.now.by.cell, pk = 1 - K.prog(cb && cb.on ? cb.a : 0, 0.1, 0.9);
    pores.count = Math.max(1, Math.round(NPORE * pk * pk));
    const U = ptMat.uniforms;
    U.uCloud.value = (1 - 0.7 * web) * (1 - 0.5 * deep); U.uNode.value = (0.25 + 0.75 * web) * (1 - deep); U.uKr.value = 0.22 + 4 * (1 - deep);
    walkMat.uniforms.uW.value = 0.35 + 0.65 * web;
    netMat.uniforms.uW.value = (0.35 + 0.65 * web) * (1 - deep);
    net.visible = netMat.uniforms.uW.value > 0.003;
    // the inset: in, a slow turn, out (and never while going in)
    const xa = clamp(S.nucleus_x === undefined ? 0 : S.nucleus_x, 0, 1) * (1 - K.prog(x, 0.02, 0.15)) * (1 - K.prog(-x, 0.05, 0.3));
    xMat.uniforms.uK.value = xa; xg.visible = xa > 0.003;
    xg.rotation.y = 0.35 * t;
    xg.scale.setScalar(0.6 + 0.4 * K.smooth(xa));
    znDepth(solids, uA);
  }

  // ------------------------------------------------------------------ anchors, labels, views --
  const nucTop = v3.add(NUCL[0].c, [0, NUCL[0].r * 1.05, 0]);
  const c19 = CH.find(c => c.name === '19');
  const anchors = {
    chr18: lit.p.slice(),
    pore: () => poreP,
    chr18Top: v3.add(lit.p, [0, lit.r * 1.15, 0]),
    nucleolus: nucTop,
    chr19: v3.add(c19.p, [0, -c19.r * 0.5, 0]),
    envelope: v3.norm([0.43, -0.49, -0.76]),
    xform: [XAT[0], XAT[1] - 0.5, XAT[2]],
    net: v3.mul(v3.norm([0.62, -0.35, -0.7]), 0.7),
  };
  const shown = (S, k) => { const dz = zOf(S) - L; return k * (1 - K.prog(-dz, 0.04, 0.2)) * (1 - K.prog(dz, 0.05, 0.2)); };
  const webOf = S => clamp(S.nucleus_web === undefined ? 0 : S.nucleus_web, 0, 1);
  const xOf = S => clamp(S.nucleus_x === undefined ? 0 : S.nucleus_x, 0, 1);
  set.counts = { territories: CH.length, points: NP, links: LK.length, litLinks, pores: NPORE };   // (computed, for the panel or a check)
  const deg = r => r * 180 / Math.PI, d18 = v3.norm(lit.p);
  return Object.assign(set, {
    params: { nucleus_a: 1, nucleus_in: 1, nucleus_out: 0, nucleus_web: 0, nucleus_x: 0 },
    update,
    anchors,
    labels: [
      { text: ['Chromosome 18', ' · ours, near the edge'], at: 'chr18Top', cls: 'amb', alpha: S => shown(S, 1) },
      { text: ['Nuclear pores', ` · ${FACTS.n_pores ? FACTS.n_pores.text : ''}`], at: 'pore', cls: '', alpha: S => shown(S, 0.9) },
      { text: ['Nucleolus', ''], at: 'nucleolus', cls: 'mag', alpha: S => shown(S, 0.8 * (1 - webOf(S))), minor: true },
      { text: ['Chromosome 19', ' · gene-rich, inner'], at: 'chr19', cls: '', alpha: S => shown(S, 0.75 * (1 - webOf(S))), minor: true },
      { text: ['Double envelope', ' · 46 territories, placed by a tendency (drawn)'], at: 'envelope', cls: 'cyn', alpha: S => shown(S, 0.8), minor: true },
      { text: ['Neighbours', ' · drawn, not data'], at: 'net', cls: '', alpha: S => shown(S, webOf(S)) },
      { text: ['Only in division', ' · condensed, X-shaped (drawn)'], at: 'xform', cls: 'amb', alpha: S => shown(S, xOf(S)) },
    ],
    // at rest: the whole nucleus from the side chromosome 18 faces; close to chromosome 18
    cam: { default: [212, 12, 3.6, 0, 0, 0], edge: [deg(Math.atan2(d18[0], d18[2])) + 18, 16, 1.25, ...lit.p] },
    controls: [
      { key: 'show', label: 'Show', options: [['all', 'Territories'], ['web', 'Neighbours']] },
      { key: 'x', label: 'In division', options: [['0', 'Hidden'], ['1', 'X form']] },
      { key: 'view', label: 'View', options: [['default', 'Whole'], ['edge', 'Chromosome 18']] },
    ],
    explore(c) { return { nucleus_web: c.show === 'web' ? 1 : 0, nucleus_x: c.x === '1' ? 1 : 0 }; },
  });
};
return { ZN_MB, ZN_RADIAL, ZN_NOR, ZN_DIM, ZN_NAME };
});

// ---- packages/dive/src/sets/facts.js, unchanged
// Every number the dive speaks or shows (src/SPEC.md, section 9): FACTS[key] = { n, text, say, src, illustrative,
// unchecked }. n is the number itself (sizes in metres across, counts as counts); text is how the panel and the read-outs
// show it (a short phrase the panel puts inside its sentences); say is how the voice says it, where that differs (the
// main conversation's script, 2 December 2026); src is where it comes from; illustrative is true for a rough guide, a
// convention or a drawing size, not a measurement; unchecked is true where the facts builder (WP2, 2 December 2026) gave
// it from a textbook or memory without fetching the source. No set types a number of its own: it reads ZF(key) or
// FACTS[key].text. Computed entries (dna_length, n_bp_diploid, n_nucleosomes, thread_ball, vie_bts, decades) follow
// from the tables below at load.
// Started from a copy of zoom's facts.js (packages/zoom/src/sets/facts.js, 2 December 2026); its ATP synthase entries
// and the ATP5F1A table are left out (the dive does not show them).
// Fetched live on 2 December 2026 (Ensembl REST, release 116, GRCh38): ALB_EXONS (lookup ENST00000295897 with its exons
// and translation; sequence 4:73404247..73404406:1, letter for letter as below) and CHROM_BP (info/assembly).
// ALB, the albumin gene: plus strand of chromosome 4 (q13.3); exons [start, end] in 1-based genomic coordinates; tss
// the transcript's start; atg the coding start; cds [atg, the stop's last letter]; aa the preproalbumin's length.
// seq: 4:73404247..73404406, letter 40 the transcript's start (the dive's focus), "TATATTA" at 10 to 16, the ATG at 81
// to 83. Reference genome only: no variant or patient sequence.
const ALB_EXONS = {
  gene: 'ALB', gene_id: 'ENSG00000163631', assembly: 'GRCh38', release: 116, chrom: '4', band: 'q13.3', strand: 1,
  start: 73404287, end: 73421482, transcript: 'ENST00000295897.9', tss: 73404287, atg: 73404328, cds: [73404328, 73420298], aa: 609,
  exons: [[73404287, 73404406], [73405116, 73405173], [73406629, 73406761], [73408594, 73408805], [73409355, 73409487],
    [73410312, 73410409], [73411996, 73412125], [73413420, 73413634], [73415035, 73415167], [73416256, 73416353],
    [73417531, 73417669], [73418088, 73418311], [73419507, 73419639], [73420254, 73420321], [73421092, 73421482]],
  seq: { from: -40, focus: 40, tata: [10, 16], atg: [81, 83], s: 'GTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCAC' },
  src: 'Ensembl REST release 116 (GRCh38): lookup ENST00000295897 (expand) and sequence 4:73404247..73404406:1, fetched 2 December 2026',
};
// GRCh38 chromosome lengths in letters (Ensembl 116, info/assembly, fetched 2 December 2026), 1 to 22, X, Y
const CHROM_BP = [248956422, 242193529, 198295559, 190214555, 181538259, 170805979, 159345973, 145138636, 138394717, 133797422,
  135086622, 133275309, 114364328, 107043718, 101991189, 90338345, 83257441, 80373285, 58617616, 64444167, 46709983, 50818468,
  156040895, 57227415];
// two city points for the distance between them (Natural Earth's populated places, public domain: the same values
// src/data/gen_geo.mjs writes into GEO.places; it warns when they differ), [lat, lon] in degrees
const DIVE_PLACES = { Vienna: [48.202, 16.3647], Bratislava: [48.15, 17.117] };
const FACTS = (() => {
  const U = true;   // (unchecked: from a textbook or memory, the source not fetched)
  const fmt = n => Math.round(n).toLocaleString('en-GB');
  // computed from the tables above
  const auto = CHROM_BP.slice(0, 22).reduce((s, n) => s + n, 0), X = CHROM_BP[22], Y = CHROM_BP[23];
  const bp2 = 2 * auto + X + Y;   // a man's diploid nucleus as the reference genome counts it (a woman's: 2 X, about 1.6 % more)
  const RISE = 3.4e-10, NUC_REPEAT = 200, EARTH = 1.2742e7, HELIX = 2.0e-9, NUCLEUS = 8.0e-6, BALL = 0.067;
  const dnaLen = bp2 * RISE, nNuc = bp2 / NUC_REPEAT, thread = dnaLen * BALL / NUCLEUS;
  const hav = (a, b) => { const d = Math.PI / 180, s1 = Math.sin((b[0] - a[0]) * d / 2), s2 = Math.sin((b[1] - a[1]) * d / 2); return EARTH * Math.asin(Math.sqrt(s1 * s1 + Math.cos(a[0] * d) * Math.cos(b[0] * d) * s2 * s2)); };
  const vieBts = hav(DIVE_PLACES.Vienna, DIVE_PLACES.Bratislava);
  const exonic = ALB_EXONS.exons.reduce((s, e) => s + e[1] - e[0] + 1, 0);
  return {
    // ---- sizes (metres across: a level's L is log10 of its size key, DIVE_LKEY in src/sets/dive.js)
    size_earth: { n: EARTH, text: '12,742 km', say: 'twelve thousand seven hundred kilometres', src: 'mean diameter of the Earth (IUGG mean radius 6,371.0 km; NASA Earth fact sheet)', unchecked: U },
    size_city: { n: 3.0e4, text: 'about 30 km', say: 'thirty kilometres', src: 'Vienna, 415 km² (Statistik Austria): about 30 km at its widest, east to west', unchecked: U },
    size_person: { n: 1.7, text: '1.7 m', src: 'an adult\'s height, rounded', unchecked: U },
    size_liver: { n: 0.2, text: 'about 20 cm', src: 'an adult liver, about 15 to 20 cm across (anatomy texts)', unchecked: U },
    size_lobule: { n: 1.0e-3, text: 'about 1 mm', say: 'about a millimetre', src: 'a classic liver lobule, about 1 to 1.5 mm across (Britannica; Sci Rep 2021, doi 10.1038/s41598-021-88699-2: median 1.3 mm, mean area 0.89 mm²)' },
    size_hepatocyte: { n: 2.5e-5, text: '25 µm', say: 'twenty-five thousandths of a millimetre', src: 'a hepatocyte, 20 to 30 µm across (histology texts)', unchecked: U },
    size_mito: { n: 1.0e-6, text: '1 µm', src: 'a mitochondrion, about 0.5 by 1 to 2 µm (cell biology texts)', unchecked: U },
    size_nucleus: { n: NUCLEUS, text: 'about 8 µm', say: 'less than a hundredth of a millimetre', src: 'a hepatocyte nucleus, about 7 to 10 µm (histology texts)', unchecked: U },
    size_helix: { n: HELIX, text: '2 nm', say: 'two millionths of a millimetre', src: 'B-DNA, about 2 nm wide (Watson and Crick 1953; Drew and Dickerson 1981, PDB 1BNA)' },
    // ---- the dive's frame sizes (src/SPEC.md, sections 3 and 5): each level's unit ball; drawing sizes, never shown
    size_region: { n: 1.26e6, text: 'about 1,300 km', src: 'the region about Vienna drawn as one level (the Alps\' arc is about 1,200 km)', illustrative: true },
    size_park: { n: 1.0e3, text: 'about 1 km', src: 'the stretch of park about the meadow drawn as one level', illustrative: true },
    size_picnic: { n: 10, text: 'about 10 m', src: 'the blanket and the people about it drawn as one level', illustrative: true },
    size_chromatin_view: { n: 2.5e-7, text: 'about 250 nm', src: 'the stretch of chromatin drawn as one level (a sketch)', illustrative: true },
    size_helix_view: { n: 1.26e-8, text: 'about 13 nm', src: 'the stretch of DNA drawn as one level: a nucleosome and the bare promoter', illustrative: true },
    decades: { n: Math.log10(EARTH / HELIX), text: `about ${Math.round(Math.log10(EARTH / HELIX))} powers of ten`, say: 'sixteen powers of ten', src: 'computed: log10 of the Earth\'s width over the double helix\'s (size_earth / size_helix)' },
    // ---- 1 the Earth
    n_people: { n: 8.3e9, text: 'over 8 billion people', say: 'more than eight billion', src: 'UN World Population Prospects 2024: about 8.2 to 8.3 billion at the end of 2026', unchecked: U },
    // ---- 2 a river in Europe
    danube_len: { n: 2.85e6, text: 'about 2,850 km', src: 'the Danube, 2,857 km (ICPDR, the International Commission for the Protection of the Danube River)', unchecked: U },
    danube_countries: { n: 10, text: '10 countries', say: 'ten countries', src: 'Germany, Austria, Slovakia, Hungary, Croatia, Serbia, Romania, Bulgaria, Moldova, Ukraine (ICPDR: more than any other river)', unchecked: U },
    alps_arc: { n: 1.2e6, text: 'about 1,200 km', src: 'the Alps\' arc from Nice to Vienna, about 1,200 km (Britannica)', unchecked: U },
    vie_bts: { n: vieBts, text: `about ${Math.round(vieBts / 5e3) * 5} km`, src: 'computed: the great circle between Vienna\'s and Bratislava\'s centres (Natural Earth\'s populated places)' },
    // ---- 3 the city
    n_vienna: { n: 2.0e6, text: 'about 2 million people', say: 'two million', src: 'Statistik Austria: about 2.0 million (2,028,399 on 1 January 2025)', unchecked: U },
    size_city_area: { n: 4.15e8, text: 'about 415 km²', src: 'Vienna\'s area, 414.9 km² (Statistik Austria)', unchecked: U },
    ring_len: { n: 5.3e3, text: 'about 5 km', src: 'the Ringstrasse round the old town, about 5.3 km (wien.gv.at)', unchecked: U },
    // ---- 4 a park, one person
    wheel_h: { n: 65, text: 'about 65 m', say: 'sixty-five metres', src: 'the Giant Ferris Wheel in the Prater (1897), 64.75 m (wien.gv.at; Wiener Riesenrad)', unchecked: U },
    park_area: { n: 6.0e6, text: 'about 6 km²', src: 'the Prater, about 6 km² (to be checked: wien.gv.at gives the green Prater as about 6 km²)', unchecked: U },
    n_cells_body: { n: 3.0e13, text: 'about 30 trillion cells', say: 'about thirty trillion', src: 'Sender, Fuchs and Milo, PLoS Biol 2016, 14:e1002533 (PMID 27541692): 3.0 × 10¹³ for a 70 kg man; Hatton and colleagues, PNAS 2023: about 36 trillion (man), 28 (woman)' },
    share_rbc: { n: 0.84, text: 'about 84 %', src: 'red blood cells among the body\'s cells by number (Sender et al. 2016: about 2.5 × 10¹³)', unchecked: U },
    n_organs: { n: 80, text: 'about 80', src: 'a common count of named organs (78 in some lists): a convention that depends on who counts; never spoken', illustrative: true, unchecked: U },
    // ---- 5 through the skin
    skin_area: { n: 1.8, text: 'about 1.8 m²', say: 'nearly two square metres', src: 'an adult\'s skin, 1.5 to 2 m² (physiology texts)', unchecked: U },
    skin_mass: { n: 4, text: 'about 4 kg', src: 'an adult\'s skin without the fat under it, 3.5 to 5 kg (textbooks vary)', illustrative: true, unchecked: U },
    epidermis: { n: 1.0e-4, text: 'about 0.1 mm', src: 'the epidermis, 0.05 to 1.5 mm, about 0.1 mm over the belly (histology texts)', unchecked: U },
    dermis: { n: 2.0e-3, text: 'about 2 mm', src: 'the dermis, 1 to 4 mm (histology texts)', unchecked: U },
    wall_depth: { n: 0.06, text: 'about 6 cm', src: 'skin to liver under the right ribs in a lean adult (drawn; it varies widely)', illustrative: true, unchecked: U },
    // ---- 6 the liver
    liver_mass: { n: 1.5, text: 'about 1.5 kg', say: 'a kilo and a half', src: 'adult liver mass (anatomy texts)', unchecked: U },
    liver_lpm: { n: 1.5, text: 'about 1.5 litres a minute', say: 'a litre and a half', src: 'hepatic blood flow, about 1.5 l a minute (Guyton and Hall, Textbook of Medical Physiology)', unchecked: U },
    liver_flow: { n: 0.25, text: 'about a quarter of the blood the heart pumps', say: 'a quarter of the blood your heart pumps', src: 'hepatic blood flow, 25 to 30 % of cardiac output (physiology texts)', unchecked: U },
    // ---- 7 lobules (no count is said: Guyton and Hall give 50,000 to 100,000, counts by volume near a million)
    n_lobules: { n: 1.0e5, text: 'tens of thousands or more (no agreed count)', src: 'lobules in a human liver: 50,000 to 100,000 (Guyton and Hall), near a million by volume; in people the lobule\'s edges are a convention: never spoken', illustrative: true, unchecked: U },
    // ---- 8 among the cells
    n_hepatocytes: { n: 2.4e11, text: 'about 240 billion', say: 'around a quarter of a trillion', src: 'hepatocytes in an adult liver (Sender, Fuchs and Milo 2016, the table of cell counts)', unchecked: U },
    hair: { n: 7.0e-5, text: 'about 0.07 mm', src: 'a human hair, 0.02 to 0.18 mm, about 0.07 mm typical', unchecked: U },
    eye_limit: { n: 1.0e-4, text: 'about 0.1 mm', say: 'a tenth of a millimetre', src: 'the smallest thing the naked eye can make out at reading distance (about one minute of arc at 25 cm: 0.07 to 0.1 mm)', unchecked: U },
    rbc: { n: 8.0e-6, text: 'about 8 µm (2 µm thick)', src: 'a red blood cell, a disc 7 to 8 µm across and about 2 µm thick (haematology texts)', unchecked: U },
    sinusoid: { n: 1.0e-5, text: 'about 10 µm', src: 'a liver sinusoid, 7 to 15 µm wide (histology texts)', unchecked: U },
    // ---- 9 inside one cell
    n_mito: { n: 1700, text: 'about 1,000 to 2,000', say: 'well over a thousand', src: 'mitochondria in a hepatocyte: about 1,700 (Alberts, Molecular Biology of the Cell, the liver cell\'s table)', unchecked: U },
    mito_share: { n: 0.22, text: 'about a fifth of the cell', src: 'mitochondria\'s share of a liver cell\'s volume, 22 % (Alberts, the liver cell\'s table)', unchecked: U },
    nucleus_share: { n: 0.06, text: 'about 6 % of the cell', src: 'the nucleus\'s share of a liver cell\'s volume, 6 % (Alberts, the liver cell\'s table)', unchecked: U },
    n_protein_molecules: { n: 1.0e10, text: 'about ten billion', say: 'billions', src: 'protein molecules in a liver cell: about 2 to 4 million per cubic micrometre (Milo 2013, BioEssays 35:1050) times a liver cell\'s volume (illustrative)', illustrative: true, unchecked: U },
    // ---- 10 the nucleus
    n_pores: { n: 3000, text: 'a few thousand', say: 'a few thousand', src: 'nuclear pores in a human nucleus, about 2,000 to 5,000 (BioNumbers: 3,934 in one cervical cell line)', unchecked: U },
    pore_w: { n: 1.2e-7, text: 'about 120 nm', src: 'a nuclear pore complex, about 120 nm across (Alberts; Mosalaganti et al. 2022, Science 376:eabm9506)', unchecked: U },
    pore_kinds: { n: 30, text: 'about 30 kinds of protein', src: 'nucleoporins, about 30 kinds (Alberts; Mosalaganti et al. 2022)', unchecked: U },
    envelope_gap: { n: 4.0e-8, text: 'about 40 nm', src: 'the space between the envelope\'s two membranes, 20 to 40 nm (cell biology texts)', unchecked: U },
    light_limit: { n: 2.0e-7, text: 'about 200 nm', src: 'the limit of a light microscope, d = λ / 2NA (Abbe 1873): about 200 nm for visible light', unchecked: U },
    n_chromosomes: { n: 46, text: '46', say: 'forty-six', src: 'the human karyotype' },
    chr4_edge: { n: 1, text: 'usually near the edge (a tendency)', src: 'gene-poor chromosomes tend to the nuclear edge (Croft et al. 1999, J Cell Biol 145:1119; Cremer and Cremer 2001, Nat Rev Genet 2:292); gene-poor chromosomes in general toward the periphery in lymphoblasts and fibroblasts (Boyle et al. 2001, Hum Mol Genet 10:211); chromosome 4, gene-poor, by inference', illustrative: true, unchecked: U },
    chr4_bp: { n: CHROM_BP[3], text: `${fmt(CHROM_BP[3] / 1e6)} million letters`, src: `chromosome 4: ${fmt(CHROM_BP[3])} letters (GRCh38, Ensembl 116)` },
    n_bp_diploid: { n: bp2, text: `about ${(bp2 / 1e9).toFixed(1)} billion letters`, say: 'six billion', src: 'computed: the reference genome\'s chromosomes 1 to 22 twice, X and Y once (GRCh38, Ensembl 116)' },
    dna_length: { n: dnaLen, text: `about ${Math.round(dnaLen)} m`, say: 'two metres', src: 'computed: n_bp_diploid letters at 0.34 nm each (dna_rise)' },
    tennis_ball: { n: BALL, text: 'about 6.7 cm', src: 'a tennis ball, 6.54 to 6.86 cm (ITF Rules of Tennis, appendix I)', unchecked: U },
    thread_ball: { n: thread, text: `about ${Math.round(thread / 1e3)} km of thread in a tennis ball`, say: 'well over ten kilometres of fine thread', src: 'computed: dna_length scaled by a tennis ball over the nucleus (tennis_ball / size_nucleus); Alberts\' image, with its own sizes, says about 40 km', illustrative: true },
    // ---- 11 chromatin
    loops_n: { n: 1.0e4, text: 'about 10,000 loops', say: 'about ten thousand', src: 'loops anchored by CTCF in a human cell, about 10,000 (Rao et al. 2014, Cell 159:1665)', unchecked: U },
    loop_bp: { n: 1.85e5, text: 'about 185,000 letters', src: 'a loop\'s median length, 185 kb (Rao et al. 2014)', unchecked: U },
    tad_bp: { n: 1.0e6, text: '100,000 to a million letters', src: 'a topologically associating domain, 100 kb to 1 Mb (Dixon et al. 2012, Nature 485:376)', unchecked: U },
    n_nucleosomes: { n: nNuc, text: `about ${Math.round(nNuc / 1e6)} million`, say: 'about thirty million', src: 'computed: n_bp_diploid letters at one nucleosome per about 200 (a repeat of 147 wrapped and about 50 of linker)', illustrative: true },
    nuc_bp: { n: 147, text: '147 letters', src: 'DNA wrapped round one nucleosome (Luger et al. 1997, Nature 389:251, PDB 1AOI)' },
    nuc_turns: { n: 1.65, text: '1.65 turns', say: 'not quite twice', src: 'DNA round one nucleosome: about 1.65 left-handed turns (Luger et al. 1997)' },
    nuc_w: { n: 1.1e-8, text: 'about 11 nm', src: 'a nucleosome, about 11 nm across (Luger et al. 1997)' },
    nuc_h: { n: 5.7e-9, text: 'about 6 nm', src: 'a nucleosome, about 5.7 nm high (Luger et al. 1997)' },
    // ---- 12 the double helix
    dna_rise: { n: RISE, text: '0.34 nm a letter', src: 'B-DNA\'s rise per base pair (Watson and Crick 1953; fibre and crystal structures)', unchecked: U },
    dna_bp_turn: { n: 10.5, text: '10.5 letters a turn', src: 'B-DNA in solution, about 10.5 base pairs a turn (Wang 1979, PNAS 76:200)' },
    groove_major: { n: 2.2e-9, text: 'about 2.2 nm', src: 'B-DNA\'s major groove, about 2.2 nm wide (structure texts)', unchecked: U },
    groove_minor: { n: 1.2e-9, text: 'about 1.2 nm', src: 'B-DNA\'s minor groove, about 1.2 nm wide (structure texts)', unchecked: U },
    alb_plasma: { n: 0.5, text: 'about half the protein in blood plasma', src: 'albumin, about 35 to 50 g/l, about half of plasma protein (Levitt and Levitt 2016, Int J Gen Med 9:229)', unchecked: U },
    alb_daily: { n: 12.5, text: '10 to 15 g a day', src: 'albumin made by the liver each day (Levitt and Levitt 2016)', unchecked: U },
    alb_exons: { n: ALB_EXONS.exons.length, text: `${ALB_EXONS.exons.length} exons`, src: `ALB's canonical transcript ${ALB_EXONS.transcript} (Ensembl ${ALB_EXONS.release}, ${ALB_EXONS.assembly})` },
    alb_mrna: { n: exonic, text: `${fmt(exonic)} letters`, src: `the exons of ${ALB_EXONS.transcript} joined (Ensembl ${ALB_EXONS.release})` },
    alb_aa: { n: ALB_EXONS.aa, text: `${ALB_EXONS.aa} amino acids`, src: `preproalbumin, ${ALB_EXONS.transcript}'s protein (Ensembl ${ALB_EXONS.release}); the mature albumin is 585` },
    alb_gene_len: { n: ALB_EXONS.end - ALB_EXONS.start + 1, text: `${fmt(ALB_EXONS.end - ALB_EXONS.start + 1)} letters`, src: `ALB from its start to its end (${ALB_EXONS.transcript}, Ensembl ${ALB_EXONS.release})` },
  };
})();

// ---- packages/dive/src/sets/geodata.js, unchanged
// GENERATED by src/data/gen_geo.mjs from Natural Earth (public domain, naturalearthdata.com): do not edit by hand.
// Derived numbers only (src/SPEC.md, section 9, "Map data"); what each field is: the generator's header.
// Frames: geoUnit(lat, lon) is the globe's (+y the north pole, +z longitude 0, +x 90 E), radius 1; geoLocal(lat, lon) is
// the azimuthal equidistant plane about GEO.ref, [east, north] in km (the region's frame: +x east, -z north, +y up);
// geoMask(m) decodes a mask (land, patch) to a Uint8Array of m.w x m.h, row 0 at the north.
const GEO = {
  credit: 'Natural Earth (public domain)',
  ref: [48.202,16.3647],
  places: {"Ljubljana":[46.0553,14.515],"Bratislava":[48.15,17.117],"Zagreb":[45.8,16],"Budapest":[47.502,19.0814],"Munich":[48.1319,11.573],"Prague":[50.0853,14.464],"Vienna":[48.202,16.3647]},
  land: { w: 1024, h: 512, proj: 'equirect', rle: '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' },
  patch: { w: 512, h: 512, km: 3, proj: 'aeqd', rle: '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' },
  danube: [48.0935,8.1792,47.9342,8.4553,47.9491,8.5309,47.9171,8.6143,47.9382,8.7644,48.0406,8.8948,48.0126,8.9146,48.0233,8.9568,48.0909,9.0501,48.0731,9.3771,48.2454,9.5527,48.2396,9.6967,48.3279,9.9158,48.4378,10.0462,48.4982,10.3701,48.5704,10.4296,48.6009,10.5708,48.7158,10.8056,48.7474,11.3803,48.7742,11.4406,48.782,11.6482,48.8347,11.7494,48.8966,11.7935,48.9344,12.0213,48.9598,11.9982,48.994,12.0396,49.0275,12.033,49.0064,12.1906,49.0218,12.2651,49.0002,12.3489,48.9722,12.3285,48.9654,12.465,48.9449,12.527,48.9197,12.5134,48.9177,12.5537,48.904,12.5408,48.8902,12.5754,48.9091,12.6543,48.8799,12.7482,48.8357,12.7702,48.8282,12.8213,48.8494,12.8622,48.8357,12.955,48.7674,13.0274,48.7249,13.0107,48.7192,13.0833,48.6743,13.1155,48.6092,13.2595,48.5656,13.6238,48.5091,13.7461,48.4679,13.8012,48.4588,13.8716,48.4274,13.9413,48.4217,13.9999,48.3385,14.0375,48.3248,14.0624,48.3229,14.1167,48.3354,14.1682,48.3115,14.278,48.3279,14.3078,48.2938,14.3427,48.2663,14.3959,48.2454,14.4592,48.2401,14.582,48.197,14.6374,48.1823,14.6753,48.2055,14.8185,48.2369,14.8618,48.2438,14.9294,48.2369,14.9526,48.2091,14.9878,48.2,15.0512,48.1831,15.0877,48.1868,15.1043,48.212,15.1337,48.2181,15.155,48.2255,15.2407,48.244,15.3237,48.2585,15.3565,48.2808,15.384,48.3067,15.3979,48.3662,15.4121,48.388,15.4292,48.4234,15.4894,48.4244,15.5087,48.414,15.5247,48.4272,15.6084,48.4178,15.7101,48.4029,15.7631,48.409,15.8112,48.4044,15.8564,48.3724,15.9118,48.3634,15.9457,48.3593,16.0942,48.3698,16.2089,48.3837,16.2549,48.386,16.283,48.385,16.2974,48.3817,16.3107,48.3749,16.3211,48.3296,16.3521,48.2808,16.3716,48.2508,16.3933,48.2273,16.4187,48.1846,16.4871,48.1551,16.5496,48.1433,16.5864,48.129,16.7497,48.1369,16.8647,48.1553,16.9141,48.1567,16.947,48.1772,16.9607,48.1774,16.9876,48.1526,17.032,48.1436,17.0563,48.1448,17.1327,48.1362,17.1519,48.108,17.1462,48.0857,17.1579,48.0699,17.1802,48.0413,17.2429,48.0281,17.2565,48.0093,17.2617,47.999,17.3374,47.9815,17.3691,47.8829,17.4815,47.8724,17.5261,47.8298,17.572,47.8345,17.6038,47.8295,17.6186,47.7894,17.676,47.7657,17.7415,47.7503,17.8252,47.7627,18.1122,47.7542,18.2354,47.777,18.3473,47.7932,18.552,47.7782,18.6924,47.8266,18.7898,47.8238,18.8981,47.8028,18.9279,47.829,19.0138,47.8265,19.0632,47.8028,19.1069,47.7364,19.1283,47.6541,19.112,47.5404,19.0545,47.4685,19.0623,47.4125,19.0364,47.3795,18.9744,47.3285,18.935,47.169,18.8789,47.0903,18.8969,47.0332,18.968,47.0053,18.9544,46.9173,18.9666,46.8772,18.9309,46.8353,18.926,46.7757,18.9848,46.7085,19.0017,46.6562,18.9529,46.6149,18.8582,46.4988,18.9202,46.3784,18.8923,46.1953,18.915,46.173,18.9036,46.1835,18.8723,46.0185,18.6917,45.8955,18.8315,45.8098,18.8482,45.7652,18.8997,45.7069,18.9168,45.6833,18.9621,45.5733,18.9031,45.5393,18.9413,45.5676,19.0176,45.5119,19.1057,45.4919,19.0766,45.4989,19.009,45.4556,19.0025,45.4226,19.0368,45.3952,18.9754,45.3795,18.9883,45.3503,19.0913,45.2984,19.1243,45.2485,19.3627,45.2669,19.5296,45.2279,19.5986,45.2467,19.6985,45.2279,19.8108,45.2823,19.8809,45.1898,19.9856,45.1755,20.2224,45.0731,20.3459,45.0345,20.3569,44.9775,20.2907,44.9344,20.3189,44.8403,20.4551,44.8494,20.6364,44.7652,20.6333,44.6684,20.7637,44.6727,20.8832,44.8267,21.3601,44.7851,21.4116,44.7779,21.5776,44.6879,21.6557,44.6988,21.855,44.6588,21.9938,44.522,22.0864,44.5012,22.1477,44.6776,22.3045,44.7304,22.4684,44.5831,22.7648,44.5421,22.6995,44.5657,22.5798,44.512,22.5479,44.5,22.4836,44.3753,22.5222,44.3055,22.6811,44.2292,22.6901,44.0933,23.0305,44.0318,23.0225,43.9947,22.8854,43.8972,22.85,43.8398,22.8882,43.8808,23.4841,43.7532,24.1589,43.8027,24.4657,43.744,24.7051,43.7121,25.2107,43.6503,25.4026,43.7322,25.7805,43.9991,26.1157,44.0528,26.31,44.1773,27.0269,44.1209,27.2262,44.134,27.4448,44.2804,27.9673,44.4577,28.1088,44.5318,28.0069,44.6369,28.0305,44.8128,27.8147,45.402,28.0344,45.4523,28.2371,45.3127,28.3526,45.2307,28.747],
  neusiedl: [47.8403,16.8001,47.8045,16.7688,47.7808,16.7525,47.7698,16.7461,47.7388,16.7372,47.7114,16.7412,47.712,16.7619,47.7181,16.7819,47.7042,16.8008,47.6884,16.8062,47.6784,16.8004,47.6737,16.7937,47.682,16.7807,47.6841,16.7676,47.6904,16.7444,47.7154,16.7295,47.7382,16.7178,47.7418,16.705,47.7248,16.7068,47.713,16.7011,47.7251,16.6904,47.7434,16.695,47.7501,16.7074,47.7571,16.7111,47.7643,16.7031,47.7886,16.7022,47.8175,16.7135,47.8367,16.7241,47.8665,16.7286,47.8838,16.7335,47.9023,16.747,47.9221,16.7725,47.9318,16.8071,47.9367,16.8372,47.9293,16.8511,47.9078,16.8496,47.8804,16.8394,47.861,16.8237,47.8525,16.815,47.8403,16.8001],
  alps: [46.4316,15.3148,46.3059,14.9011,46.4153,14.0529,46.4072,13.7157,46.3416,13.3997,45.864,11.6028,45.5621,11.2129,45.9152,9.3219,45.93,8.7683,45.8074,8.3152,45.4186,7.6541,45.1949,7.4683,44.9049,7.4118,44.3089,7.5374,44.0794,7.5103,43.9058,7.2966,43.7248,6.778,43.6658,6.4005,43.6701,6.0553,43.7643,5.7241,43.975,5.3884,44.3085,5.1727,44.6982,5.157,45.3156,5.3884,45.7943,5.7903,46.4177,6.5155,47.0089,7.4346,47.2675,8.0111,47.5837,9.0776,47.968,11.1181,48.0898,15.1152,48.1549,15.8263,48.0038,16.146,47.8495,16.1618,47.5595,16.0123,47.1279,15.3264,46.6469,15.3733,46.4316,15.3148],
};
// a mask's values, row by row from the north (decoded once per call: keep the result)
function geoMask(m) {
  const b = atob(m.rle), out = new Uint8Array(m.w * m.h);
  let o = 0, v = 0, sh = 1;
  for (let i = 0; i < b.length; i++) {
    const c = b.charCodeAt(i);
    v += (c & 127) * sh;
    if (c & 128) { sh *= 128; continue; }
    const n = Math.floor(v / 4), x = v % 4;
    if (x) out.fill(x, o, o + n);
    o += n; v = 0; sh = 1;
  }
  return out;
}
// a point on the unit sphere in the globe's frame
function geoUnit(lat, lon) {
  const p = lat * Math.PI / 180, l = lon * Math.PI / 180;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
}
// [east, north] km on the plane about GEO.ref (azimuthal equidistant, the Earth's radius from FACTS size_earth)
function geoLocal(lat, lon) {
  const Rk = ZF('size_earth') / 2000, d = Math.PI / 180, p0 = GEO.ref[0] * d, p = lat * d, dl = (lon - GEO.ref[1]) * d;
  const c = Math.acos(Math.max(-1, Math.min(1, Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(dl))));
  const k = c < 1e-12 ? 1 : c / Math.sin(c);
  return [Rk * k * Math.cos(p) * Math.sin(dl), Rk * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(dl))];
}
// the inverse: lat, lon of a point [east, north] km on that plane
function geoLatLon(e, n) {
  const Rk = ZF('size_earth') / 2000, d = Math.PI / 180, p0 = GEO.ref[0] * d, c = Math.hypot(e, n) / Rk;
  if (c < 1e-12) return [GEO.ref[0], GEO.ref[1]];
  const p = Math.asin(Math.cos(c) * Math.sin(p0) + n * Math.sin(c) * Math.cos(p0) / (c * Rk));
  const l = Math.atan2(e * Math.sin(c), c * Rk * Math.cos(p0) * Math.cos(c) - n * Math.sin(p0) * Math.sin(c));
  return [p / d, GEO.ref[1] + l / d];
}

// All the way in 3 (src/SPEC.md): one unbroken zoom from the whole Earth to the double helix. Helpers, not a set: pasted
// after facts.js and geodata.js and before every set (src/build.mjs), so each set file may use them; the engine
// (engine/e2_scene.js) calls diveApply once a frame, and so do src/harness.html and src/test-dive3.mjs.
//   One number: Z = log10 W, W the view's width in metres (2 view units: on a page the camera stands 3.5 units from the
//   focus with a 32 degree view; in a headset a unit is 0.36 m). Z is a pure function of story time (diveZ), built from its
//   rate (diveClock), and explore's walk is the same path with another Z.
//   One fixed point: the focus, one base pair of the albumin gene, is the origin of every level's frame as drawn: each set
//   stores x - F (F: the focus in its frame, diveFrames, float64) and its group sits at 0 with scale 10^(L - Z).
//   The levels (DIVE_CHAIN) hang inside one group, DIVE.root, turned about the focus by the view's tilt (diveTilt) and,
//   on a page, a slow turn about up (diveAz). The scale (scale.js) hangs in GL.world beside it.
// The bands, the clock, the tilt, the turn and the frames are dive's, line for line (packages/dive/src/sets/dive.js): test A
// compares the two at 50 times, and dive never changes. What this file does not hold is everything drawn: the light, the
// medium, the haze, the cut and the output are look.js's (D3), the places places.js's (PL).

// ------------------------------------------------------------------------------------------------- the bands --
// The bands (this comment and the next are dive's; its sections: packages/dive/src/SPEC.md): Z from z0 to z1 over story seconds t0 to t1. The times are the narration's (WP9): each band as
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
// colours the scale and the page's own timeline take (dive's; what the sets draw is look.js's)
const DCOL = { globe: '#2f6db0', region: '#4f8f68', city: '#c9a86a', park: '#6aa84f', picnic: '#d9b38c', body: '#e8a090',
  liver: '#a8443a', lobule: '#c8665e', cell: '#dc937f', nucleus: '#8a78d8', chromatin: '#b39af0', helix: '#ffd27a',
  scale: '#e8f1ff', faint: '#8fa3bd', lit: '#ffd27a' };
// the numbers: FACTS[key].n (1 if missing), its log10
const ZF = k => { const f = FACTS[k]; return f && isFinite(f.n) && f.n > 0 ? f.n : 1; };
const ZL = k => Math.log10(ZF(k));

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

// ------------------------------------------------------------------------------------------------ the chain --
// The person's own frame P (metres): x to the person's left, y to the crown, z up (a person lies on the back, the head to
// the north-west). Rows of DIVE_R: content x (east), y (up), z (south) from P. The body's level has its origin half a unit
// under the blanket's top (PL.geo.bodyGy), its unit half the person's height.
const DIVE_R = [[Math.SQRT1_2, -Math.SQRT1_2, 0], [0, 0, 1], [-Math.SQRT1_2, -Math.SQRT1_2, 0]];
const diveRotP = v => DIVE_R.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const diveUnrotP = v => [0, 1, 2].map(i => DIVE_R[0][i] * v[0] + DIVE_R[1][i] * v[1] + DIVE_R[2][i] * v[2]);
const diveBodyO = () => PL.body.blanketTop - PL.geo.bodyGy * ZF('size_person') / 2;   // (the origin's z in P)
const diveToBody = p => diveRotP([p[0], p[1], p[2] - diveBodyO()]).map(v => v / (ZF('size_person') / 2));
const diveFromBody = q => { const p = diveUnrotP(q.map(v => v * ZF('size_person') / 2)); return [p[0], p[1], p[2] + diveBodyO()]; };
// Where each level's child stands in it: { at, q, r }, every set's `child` (SETS.x: child: diveChild('x')). One place for
// the whole chain, so replacing a set file never moves the focus. The numbers are PL's and FACTS'; the inner ones dive's.
// r: the child's drawn extent in the child's units, for test D, where its unit ball would say too much.
const DIVE_AXES = () => (typeof PL.geo.axes === 'function' ? PL.geo.axes() : PL.geo.axes);
const DIVE_CHILD = {
  // the region under Vienna, its +y the local up, -z north, its ground gy of its units over its origin
  globe(k) { const { V, E, N } = DIVE_AXES(), g = PL.geo.gy; return { at: V.map(x => x * (1 - g * k)), q: dqBasis(E, V, N.map(x => -x)) }; },
  region: k => ({ at: [0, PL.geo.gy - PL.geo.gy * k, 0] }),
  city(k) { const s = PL.geo.city(PL.geo.spot[0], PL.geo.spot[1]); return { at: [s[0], PL.geo.gy - PL.geo.gy * k, s[2]] }; },
  park: k => ({ at: [0, PL.geo.gy - PL.geo.gy * k, 0] }),
  picnic(k) { const b = PL.geo.blanket, bt = Array.isArray(b) ? b[2] : (b && b.thick) || 0.012; return { at: [0, PL.geo.gy + bt / (ZF('size_picnic') / 2) - PL.geo.bodyGy * k, 0] }; },
  // (the liver's middle; what is drawn of it over the focus is the dome, so its ball ends inside the wall)
  body: () => ({ at: diveToBody(PL.body.C), r: PL.body.Rd / (ZF('size_liver') / 2) }),
  liver: () => ({ at: diveRotP([0, 1, 2].map(i => PL.body.lobule0[i] - PL.body.C[i])).map(v => v / (ZF('size_liver') / 2)) }),
  lobule: () => ({ at: [0.68, 0.64, 0] }),   // (our cell: 0.34 of a lobule from its vein, 0.32 up)
  cell: () => ({ at: [0, 0.42, 0] }),        // (the nucleus, high in our cell)
  nucleus(k) { const F = PL.nuc.DNUC.Fn; return { at: [F[0], F[1] - PL.nuc.DNUC.fy * k, F[2]] }; },
  chromatin: k => ({ at: [0, PL.nuc.DNUC.fy - PL.nuc.DNUC.fy * k, 0] }),
  helix: () => ({ at: [0, PL.nuc.DNUC.fy, 0] }),   // (the leaf's: the focus itself)
};
function diveChild(key) {
  const i = DIVE_CHAIN.indexOf(key), next = DIVE_CHAIN[i + 1], k = next ? Math.pow(10, ZL(DIVE_LKEY[next]) - ZL(DIVE_LKEY[key])) : 1;
  return Object.assign({ q: [0, 0, 0, 1] }, DIVE_CHILD[key](k));
}

// ------------------------------------------------------------------------------------------------ the frame --
// The kit joined to the story's one uniform object: K.U is D3.u (the kit's own two, uPx and uTime, move into it, the same
// objects), so a set reads and shares every number through K.U.
function diveKit(K) { D3.u.uPx = K.U.uPx; D3.u.uTime = K.U.uTime; K.U = D3.u; return K; }
// DIVE.seat (metres): around you, the headset's one way: the focus 1.2 m ahead and 0.7 m under your eyes, a unit 0.36 m
// (XR.baseR); on a page the camera stands 3.5 units from the focus. DIVE.far: the far sphere, units; DIVE.air: how
// far off you see a ground outdoors, units (as D3.AIR: past it the haze has taken it).
const DIVE = {
  get u() { return D3.u; },   // (the scale's: DIVE.u.uZ)
  z: 7.3, root: null, sets: null, F: null, Q: null, E: 90, az: 0, xr: false, ar: false, sur: { on: false }, far: 12 / 0.36, air: 400,
  seat: { ahead: 1.2, below: 0.7, m: 0.36, page: 3.5 }, eye: [0, 0, 1], bg: null, light: { az: 0, xr: false, ar: false, linear: false, eye: null, near: .05, far: 50 },
};
// (the seat in the content's frame, view units: an array that also answers to x, y, z)
DIVE.light.eye = Object.assign([0, 0, 3.5], { x: 0, y: 0, z: 3.5 });
// Set up (once, at load, before any set builds): sets is { key: set } for every level of DIVE_CHAIN (made by SETS[k](K),
// cheap); root the group they hang in. Composes the frames and gives each set DIVE.F[k] (diveBuild builds them after).
function diveSetup(K, sets, root) {
  DIVE.sets = sets; DIVE.root = root;
  const fr = diveFrames(sets);
  DIVE.F = fr.F; DIVE.Q = fr.Q;
  for (const k of DIVE_CHAIN) { const s = sets[k]; s.F = fr.F[k]; s.group.position.set(0, 0, 0); s.group.quaternion.set(...fr.Q[k]); }
  return fr;
}
// every data file the sets name, once each: what FORMS.load fetches in the first load step
const diveFiles = sets => [...new Set(DIVE_CHAIN.flatMap(k => sets[k].files || []))];
// the files are in: the land's heights to PL, before any set builds, and the backdrop, the medium's colour behind everything
// (inside of a ball at the far sphere, drawn after all that is whole, so it only pays where nothing is; none in AR)
function diveGround() {
  PL.setGround(FORMS.anchor('ground'));
  if (DIVE.bg) return;
  const g = new THREE.SphereGeometry(DIVE.far, 24, 16); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 };
  const m = DIVE.bg = new THREE.Mesh(g, D3.mat('haze', { geo: g }));
  m.name = 'd3:back'; m.frustumCulled = false; m.renderOrder = 1000; DIVE.root.add(m);
}
// The load's turns (e7_app.js, loadStep): in a headset about 4 ms after each displayed frame, 40 ms a task on a page. Whatever
// builds at the load stops as soon as diveLate() says the turn is over and goes on in the next one (src/SPEC.md, "How a scene builds").
// Outside the load (the tests, the harness) a turn never ends.
const DIVE_TURN = { end: Infinity }, diveLate = () => performance.now() >= DIVE_TURN.end;
// a generator's work for this turn: its last result once it is done, null while there is more
function diveGo(run) { let r; do { r = run.next(); if (r.done) return r; } while (!diveLate()); return null; }
// inside a generator: const x = yield* diveOf(f(..)), whether f is a generator or gives its value at once
function* diveOf(v) { return v && typeof v.next === 'function' ? yield* v : v; }
// a model's materials, a step each: FORMS.figure(name, yield* diveMats(name, l => D3.mat(..)))
function* diveMats(name, make) { const M = []; for (let l = 0; l < FORMS.levels(name); l++) { M.push(make(l)); yield; } return l => M[l]; }
// one level's geometry, this turn's part of it: true while it has more. build() is best a generator, `*build(K, F) { .. yield; .. }`,
// with a yield after every 1 ms of work or less; one that returns true while it has more still does, a call a turn
function diveBuild(K, k) {
  const s = DIVE.sets[k]; if (!s.build) return false;
  if (!s.run) { const b = s.build(K, DIVE.F[k]); if (!b || typeof b.next !== 'function') return b === true; s.run = b; }
  if (!diveGo(s.run)) return true;
  s.run = null; return false;
}
// a set's point sizes follow its scale: a material that shares the kit's uPx gets the set's own, uPx times s
function divePx(set, s) {
  const px = D3.u.uPx;
  if (!px) return;
  if (!set.dpx) { set.dpx = { value: px.value }; set.dpxN = -1; }
  if (set.dpxN !== set.mats.length) { for (const m of set.mats) if (m.uniforms && m.uniforms.uPx === px) m.uniforms.uPx = set.dpx; set.dpxN = set.mats.length; }
  set.dpx.value = px.value * s;
}
// Whether a level draws at Z (outermost first; i its place in the chain): by its own drawn(Z), if it has one, else from
// where it is 8 px across until its child's ball has passed the far sphere, with a third of a decade to spare (half a one
// outdoors, down to the park: what the child does not hold, its parent's ground, must be DIVE.air off, where the air has
// taken it, D3's AIR). A set's own
// counts(Z) must agree (draws 0 where it does not draw: test C).
const DIVE_PX = 370;   // one view unit at the focus, pixels a headset's eye (25 a degree)
function diveOn(i, Z) {
  const s = DIVE.sets[DIVE_CHAIN[i]], lf = s.L - Z;
  if (s.drawn) return !!s.drawn(Z);
  const n = DIVE.sets[DIVE_CHAIN[i + 1]];
  return lf >= Math.log10(8 / (2 * DIVE_PX)) && (!n || lf <= Math.log10(DIVE.far) + s.L - n.L + (i < 4 ? 0.5 : 0.3));
}
const _dvm = new THREE.Matrix4(), _dvx = new THREE.Vector3(), _dvy = new THREE.Vector3(), _dvz = new THREE.Vector3(), _dvq = new THREE.Quaternion(), _dve = new THREE.Vector3(), _dva = new THREE.Vector3(0, 1, 0), _dvs = new THREE.Vector3();
// Each frame: the zoom Z (and story time t, for idle motion), S the params (S.dz is written here); o: { xr (a headset: the
// content stands level round you, no page turn), ar (its AR: no medium, what is far fades to your room), eye ([x, y, z]:
// towards the eye from the focus, in the root's parent's frame; default [0, 0, 1]; a page's only), az (degrees more about
// the content's up), dE (degrees more tilt), linear (the lens finishes the picture), near, far (the depth of the camera that draws: a
// cut writes its own depth, uFarD) }. Turns the root about the focus,
// calls D3.apply (light, haze, slab, output) and gives each level its scale 10^(L - Z), whether it draws and, when it
// draws, its update. Pure in Z (and t for idle motion): seeking gives the same. No allocation.
const DIVE_AKEY = DIVE_CHAIN.map(k => k + '_a');
function diveApply(Z, t, S, o = {}) {
  const sets = DIVE.sets, root = DIVE.root, U = D3.u, P = DIVE.seat, G = DIVE.light, e = G.eye, xr = !!o.xr;
  DIVE.z = Z; S.dz = Z; DIVE.xr = DIVE.sur.on = xr; DIVE.ar = !!(xr && o.ar);
  if (xr) {
    // around you the content stands level in the room (its up the room's up, its south towards you), whatever Z: the only
    // motion is the growth about the focus; the eye's elevation over the focus is the tilt's value
    DIVE.E = Math.atan2(P.below, P.ahead) * 180 / Math.PI; DIVE.az = 0;
    root.quaternion.identity();
    _dvs.set(0, P.below / P.m, P.ahead / P.m);
  } else {
    const E = Math.max(5, Math.min(90, diveTilt(Z) + (o.dE || 0))) * Math.PI / 180, az = (diveAz(Z) + (o.az || 0)) * Math.PI / 180;
    DIVE.E = E * 180 / Math.PI; DIVE.az = az * 180 / Math.PI;
    // the content's frame: up leans from the screen's up towards the eye by E; north is screen-up at E = 90
    const d = o.eye || DIVE.eye;
    _dvz.set(d[0], d[1], d[2]).normalize();
    _dvs.copy(_dvz).multiplyScalar(P.page);
    _dvy.set(0, 1, 0).addScaledVector(_dvz, -_dvz.y);
    if (_dvy.lengthSq() < 1e-8) _dvy.set(0, 0, -1);
    _dvy.normalize();
    const up = _dvx.copy(_dvz).multiplyScalar(Math.sin(E)).addScaledVector(_dvy, Math.cos(E));
    const south = _dvy.multiplyScalar(-Math.sin(E)).addScaledVector(_dvz, Math.cos(E));   // (-(north): north = up_s sinE - d cosE)
    const east = _dve.crossVectors(up, south);
    _dvm.makeBasis(east, up, south);
    root.quaternion.setFromRotationMatrix(_dvm).multiply(_dvq.setFromAxisAngle(_dva, az));
    _dvs.applyQuaternion(_dvq.copy(root.quaternion).invert());
  }
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  // (the two matrices are written here, the rest of D3.u by D3.apply: it is not given the root)
  U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert();
  e[0] = e.x = _dvs.x; e[1] = e.y = _dvs.y; e[2] = e.z = _dvs.z;
  G.az = DIVE.az; G.xr = xr; G.ar = DIVE.ar; G.linear = !!o.linear;
  G.near = o.near || .05; G.far = o.far || 50;
  D3.apply(Z, t, G);
  if (DIVE.bg) DIVE.bg.visible = !DIVE.ar;
  for (let i = 0; i < DIVE_CHAIN.length; i++) {
    const s = sets[DIVE_CHAIN[i]], sc = Math.pow(10, s.L - Z), on = diveOn(i, Z);
    s.group.visible = on;
    s.group.scale.setScalar(sc);
    S[DIVE_AKEY[i]] = on ? 1 : 0;   // (keys made once: no string a frame)
    s.f = sc;
    if (s.mats) divePx(s, sc);
    if (on) s.update(S, t);
  }
}
// the levels drawn at Z, outermost first
const diveDrawn = Z => DIVE_CHAIN.filter((k, i) => diveOn(i, Z));

// --------------------------------------------------------------------------------------- the bench's switches --
// Read through HOST.bench.ab, only in a bench job (a page without the bench gives the default): dive3.off (a comma list of
// levels and of the parts blanket, inner, cells and back, the backdrop, not to draw), dive3.asvr (an AR session drawn as VR), dive3.fill
// (a probe: one opaque layer over each eye at so many operations a pixel); what one part of the light costs is measured by dive3.probe
// (probe.js). This device's only, in memory; never in state().
function dive3Ab(name, dflt) { return typeof HOST === 'undefined' || !HOST.bench || !HOST.bench.ab ? dflt : HOST.bench.ab('dive3.' + name, dflt); }
const DIVE_PARTS = ['blanket', 'inner', 'cells', 'back'];
// what not to draw, after diveApply: a level by its key, a part by its group's name ('d3:blanket' and so on)
// (the levels and the backdrop are set again every frame by diveApply; the other parts are shown again here once they are let go)
const DIVE_WAS = { off: '', parts: null };
function diveOff(off) {
  off = off || ''; if (!off && !DIVE_WAS.off) return;
  const l = ',' + off + ',';
  if (off !== DIVE_WAS.off) {
    if (!DIVE_WAS.parts) { DIVE_WAS.parts = []; DIVE.root.traverse(o => { if (o.name !== 'd3:back' && DIVE_PARTS.includes(o.name.slice(3)) && o.name.startsWith('d3:')) DIVE_WAS.parts.push(o); }); }
    for (const o of DIVE_WAS.parts) o.visible = l.indexOf(',' + o.name.slice(3) + ',') < 0;
    DIVE_WAS.off = off;
  }
  for (const k of DIVE_CHAIN) if (l.indexOf(',' + k + ',') >= 0) DIVE.sets[k].group.visible = false;
  if (DIVE.bg && l.indexOf(',back,') >= 0) DIVE.bg.visible = false;
}
// the probe: a triangle over the whole view, drawn last, opaque, that spends n operations a pixel (multiply and add, four
// channels a turn, so 8 a turn) and writes no depth; made the first time it is asked for
const DIVE_FILL = { m: null };
function diveFill(n, scene) {
  n = Math.max(0, Math.min(4000, +n || 0));
  if (!DIVE_FILL.m) {
    if (!n) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const m = new THREE.ShaderMaterial({ uniforms: { uN: { value: 0 } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform float uN; varying vec2 vQ; void main() { vec4 a = vec4(vQ, 0.3, 0.7); for (int i = 0; i < 500; i++) { if (float(i) >= uN) break; a = a * 0.99 + a.wxyz * 0.01; } gl_FragColor = vec4(0.05 + 0.1 * clamp(a.rgb, 0.0, 1.0), 1.0); }' });
    DIVE_FILL.m = new THREE.Mesh(g, m); DIVE_FILL.m.frustumCulled = false; DIVE_FILL.m.renderOrder = 2000; scene.add(DIVE_FILL.m);
  }
  DIVE_FILL.m.visible = n > 0; DIVE_FILL.m.material.uniforms.uN.value = n / 8;
}

// ------------------------------------------------------------------------------------------------ read-outs --
// The ruler's labels (section 6): 10^n metres, n from 7 to -10
const DIVE_RULER = ['10,000 km', '1,000 km', '100 km', '10 km', '1 km', '100 m', '10 m', '1 m', '10 cm', '1 cm', '1 mm', '100 µm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm', '0.1 nm'];
// the view's width in words, on a 1-2-5 ladder ("about 3 km"), for the read-outs
function diveSize(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  let u = U[U.length - 1];
  for (const x of U) if (m >= x[0] * 0.95) { u = x; break; }
  const v = m / u[0], e = Math.floor(Math.log10(v)), f = v / Math.pow(10, e), g = f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10;
  const n = g * Math.pow(10, e);
  return `about ${n >= 1 ? Math.round(n).toLocaleString('en-GB') : String(+n.toPrecision(1))} ${u[1]}`;
}

// the one line both panels say of it (never the band's name before it: "The nucleus: about 1 µm across" read as the nucleus's own size)
const diveView = m => `This view: ${diveSize(m)} across`;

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

// ---- src/sets/places.js, in a scope of its own
const PL = (function () {
// Written by src/models/layout.mjs: never edited by hand. rim: the window's rims by bearing, a hundredth of a mm. lob: lobules, in
// tenths of a micrometre from the focus's axis [x, z] (lines, links, cells: hundredths). world: metres [east, north] of the
// spot, after Vienna (Natural Earth, public domain; the rest from memory, unchecked). thread: thousandths of a nm, second differences; from PDB 1KX5.
const PL_DATA = {
rim: {"step":5,"skin":[6000,6066,6127,6182,6232,6277,6316,6350,6378,6400,6417,6431,6446,6463,6487,6519,6564,6623,6700,6796,6901,7006,7098,7168,7204,7195,7131,7000,6798,6547,6272,6003,5765,5587,5486,5440,5416,5389,5357,5323,5292,5266,5247,
5236,5231,5232,5237,5246,5262,5288,5336,5420,5547,5689,5812,5887,5917,5910,5875,5821,5758,5694,5638,5600,5586,5594,5622,5666,5722,5787,5857,5930],"fat":[5200,5258,5307,5348,5384,5414,5439,5462,5482,5500,5518,5537,5558,5583,5612,5647,
5689,5740,5800,5870,5944,6018,6084,6137,6172,6181,6159,6100,6001,5874,5731,5586,5454,5348,5278,5233,5202,5172,5142,5114,5089,5068,5053,5044,5042,5043,5048,5057,5071,5094,5137,5218,5341,5476,5581,5625,5611,5552,5458,5342,5217,5093,4984,
4900,4852,4836,4848,4882,4933,4995,5064,5134],"muscle":[4300,4336,4372,4408,4444,4479,4512,4544,4573,4600,4623,4644,4664,4683,4702,4723,4745,4771,4800,4834,4869,4903,4932,4953,4964,4961,4940,4900,4838,4758,4667,4569,4472,4381,4301,4239,
4200,4187,4191,4200,4203,4202,4200,4199,4199,4200,4200,4200,4200,4200,4199,4200,4202,4202,4200,4193,4181,4167,4152,4136,4122,4110,4102,4100,4104,4114,4129,4149,4174,4202,4232,4265],"lining":[3500,3538,3578,3618,3658,3695,3729,3759,3783,
3800,3809,3811,3807,3797,3783,3765,3745,3723,3700,3678,3656,3637,3620,3606,3597,3592,3593,3600,3614,3634,3657,3684,3711,3738,3763,3784,3800,3810,3815,3815,3813,3809,3804,3800,3798,3800,3806,3814,3823,3831,3837,3839,3834,3822,3800,3767,
3726,3678,3626,3574,3522,3474,3433,3400,3378,3367,3365,3371,3386,3407,3433,
3465]},
lob: {
  seed: 1,
  seeds: [-3428.8,0,-13195,-355,-8212,-8635,1518,-8637,-8282,8740,1793,8534,6613,232,-2564,13191,5020,14983,10216,10602,826,-18210,-18434,11349,11644,-12019,-20104,-9998,5903,-17787,-11876,18365,-22680,6544,-14867,-17702,18194,-1374,15065,12424,
-25453,4713,-8302,-23639,-22085,-16003,4220,23510,-9286,24813,19482,-11791,21900,6681,-24887,15835,970,-26421,13108,22182,-28535,12237,25731,-1117,-19120,26313,-32724,-9351,-1728,-31177,24523,-13980,-17484,-28631,4379,-31682,-33624,
12971,-36401,-1373,-32700,-15732,24617,18360,12244,-30051,-4791,34259,20755,-25746,4143,34551,-38110,-7943,21503,25599,32894,3173,-20132,-32685,-29844,25695,29994,-16876,-12374,36432,-28752,-27825,-21310,33507,-8306,-39820,35408,-11828,
-24910,-34723,31141,22241,-44416,-5588,-43101,14077,24830,31349,33280,-21052,29495,-26992,-31770,32231,38927,-7120,16977,38062,20644,-36060,-47110,3734,36935,17601,-16873,-42046,-43705,-18237,-46256,-12058,2415,44238,-6852,44723,14579,
41156,41686,-1722,6609,-44351,-40404,-26754,-41110,26019,42399,9260,-33659,-35968,-21720,43532,12834,-44527,-26819,-41580,24453,-39079,41696,16464,42157,-15587,21119,41867,29247,-36496,-1898,-49553,-47275,23211,-30571,41821,-33813,39742,
46555,2295,40525,24121,-51414,-18030,30168,38831,7802,50256,35230,34254,-53529,15263,-55789,-1621,-55101,8859,36791,-34093,-42735,-35291,43817,-23901,9263,-51462,-532,52983,-49478,-27785,-16707,-52353,-37204,-42217,-25734,-49428,29078,
-43724,-15997,53857,-57884,-10609,51970,-6609,-44157,39683,53111,8562,7521,-56855,19581,53831,19386,-54373,-61208,14095,-28777,53809,-8313,59299,39474,41232,-34381,-51070,-63055,3329,-56435,27879,53908,17963,48937,29525,-34114,52077,
33886,-47651,-54152,33283,-9352,-60393,57526,2092,4240,-60667,48319,-32696,-40962,48455,-61292,-20455,28507,52421,-46311,43928,42897,-40427,-53459,-36715,-27030,-58350,33785,-50922,-48239,-44497,-18437,61709,-66263,-9738,-59969,-29161,
1888,63523,-21327,-61315,54522,-26878,-44140,-50118,58751,-17747,-23243,62030,11569,63607,49453,38447,61611,-7999,-2560,65781,62681,7312,57770,-26375,-11008,-66347,-59213,37304,-24853,-63631,28548,59043,-66090,-24412,27244,-59926,-70437,
6831,56475,31382,39982,51855,20217,63580,7543,-67587,-66377,27159,-72071,1980,50044,-43601,16257,-66202,-52526,48900,-13440,68624,63930,-18492,43929,51382,54918,-38811,-5772,-70256,-51255,-51815,-72617,-14693,-24947,68152,-74412,-9464,
-1072,71965,68712,3520,-65660,-36919,64254,25743,34110,-62333,67742,16228,60671,-35332,-45445,60545,-36924,-65985,50023,-51192,-63258,-44478,-65478,41727,70679,-10759,-73038,28167,64081,32970,18531,72326,26006,-69714,-9304,-75457,56084,
47492,-38502,67673,-49189,-61027,-77716,17903,-31316,71245,41230,-62318,25459,71046,924,-76601,-62378,-49552,44823,60854,-81227,-1710,-80819,9491,-14234,77296,-35932,-70962,-67650,44692,1290,78210,73518,15076,-20912,-76777,-30475,74186,
61962,44433,71466,25518,-42366,-68964,12256,77686,10352,-78360,-81165,-19848,-62821,54475,-71773,-43091,-76060,-35552,58023,52570,16283,78438,66027,-41753,37713,69820,72718,-27819,77477,6104,77906,395,53506,-58453,55382,-56578,18904,
-78673,-58485,60484,-42195,72426,-77587,35642,-8315,82267,-83953,18138,-50238,68040,36953,-72133,48696,64506,-82254,-27306,-70150,-50425,-26190,-80702,79782,10353,63945,-50327,29173,-77649,-87597,-8208,-2695,84572,80958,-8083,-6068,
-84935,31094,77813,80376,-14955,-18125,-83869,65177,50889,47848,-68414,18417,82782,-80589,37191,-58953,-65536,1964,-85729,-12300,85563,27027,80554,-75289,47860,-39540,78641,-78708,43189,6810,86475,-42294,-78016,-79092,-43709,-89158,
17322,-52378,-72526,44919,73094,56308,64291,15651,-85891,-90674,12024,81964,22333,41756,-75914,-83998,-36290,-20523,-87710,72371,-48275,82710,-25878,-88958,27829,75123,44176,-44866,-80615,85808,-16760,-94346,-73,65915,59423,-71210,
-61288,79750,-38289,-21361,89830,82322,32627,87871,9401,-62172,70621,66878,-59246,-65639,-67915,82086,34324,87480,16118,902,-92248,-80491,-50920,-31781,-88234,-92532,-26846,89979,-2191,-35541,87891,-49080,81760,34334,85777,-42405,85521,
59335,-70155,-81335,52985,21573,-90930,-74982,61551,40465,83621,-96271,-17314,27037,-90001,73670,55872,-98329,7937,91579,-6855,85659,-33774,-97379,16091,-97970,-12760,25269,-91151,-629,95620,9767,-94807,-9626,95557,-53098,-82001,47302,
81349,9824,94975,66265,-66122,-72576,66838,-57419,79589,-19975,-94741,-89797,-42542,50306,80159,-58819,-79032,71370,60995,91400,-18367,71919,-60526,67217,65984,48441,-81698,78835,-50990,81738,-46050,24158,92878,34866,-89169,-43168,
-88833,-75975,65601,82179,48117,-90989,44664,-101726,-2907,-98058,-27265,-96401,-32831,54608,-79733,-100644,-17237,-33577,-94142,-11115,-98767,4888,98846,-82120,-60419,95856,-831,-66982,76469,-99309,28264,-18730,99059,92140,-30595,96105,
14504,93859,27214,-51519,88860,-6375,-101056,86289,47198,78329,-60324,-97397,38664,-25692,99297,72135,-68642,-87544,57994,63824,-77319,85892,-50348,-36572,97071,-68091,-79983,-1792,-103204,-75200,-74352,-103440,-26515,13670,-102082,
52329,-87250,32862,97195,-91237,-55366,-36730,-98376,-97176,-45110,64564,78892,93373,38775,-107538,9040,-101313,36896,-98889,43725,71187,-74164,-266,105246,101734,-7862,-102561,-36055,101450,12365,-81685,-70971,77276,68413,28009,101038,
41376,-96006,-96226,51197,-15462,105472,-91008,-60156,-109234,-9811,-74678,-78836,-29218,103107,60770,84722,45568,94417,90561,-50065,-105929,28997,-50069,-95927,102261,-14556,-32571,-102710,2754,-106613,-59099,-91160,96695,37346,25446,
-102989,-23423,105268,11687,106093,-68581,85690,-46584,98639,72591,76322,-82367,73472,-109557,20140,-64275,-89290,84229,63210,57508,89665,-88372,67437,-51055,97756,101785,-28048,40301,99900,98062,-41278,-20602,-108227,52419,-94779,
-68387,89028,-112713,-14917,59280,-91122,-5807,110839,67020,-85604,-113859,10003,-40564,-104491,106872,-12242,105546,22189,-64746,92792,102770,33545,-79270,81918,54006,95729,-20534,110360,-82098,-79816,93922,55912,11624,-111375,107974,
15642,-115984,2269,-37501,-107437,-56613,-99398,-43230,105490,-54394,100719,25308,-109195,21791,110087,-443,-112902,100518,44379,-108733,-41212,109815,2504,-99379,-60433,87869,-67295,-29257,-110459,93043,-59933,45330,102678,38081,
-105865,29458,109133,-117216,-8393,89905,65653,-58623,99940,-20526,-112911,12479,113288,-78858,-86015,-110821,40030,49439,-101843,99954,-50107,2889,114847,-34366,110797,-107883,48345,-107718,-49441,-94216,-72517,112205,11506,-116526,
-27047,82429,-78599,-115603,-31100,84159,76715,-13192,-116200,113139,-6505,-100580,65012,112147,19943,62799,97067,-35123,113162,74730,-87957,45251,-107159,-71128,-96337,-111226,47614,-84048,-85958,-48834,-108797,92413,68810,6545,-117625,
-90564,-79985,104409,-48601,99293,-58782,-119014,25725,110189,-33805,-117254,33244,-121247,-14618,-91029,80187,75804,88521,-15777,-118338,30882,-114117,19493,-116946,4821,119297,113861,-25046,-13215,119579,115434,-16352,-79218,-93347,
53167,106208,104552,-53308,72717,-93492,-63621,-104622,-124237,1227,-4482,-121312,-109426,59126,-50156,112194,-87906,87680,-108713,-61458,-122590,-25958,-103478,69824,97060,-69263,-119354,38213,56872,-106157,-1084,122078,-24015,120512,
-114967,-50537,72976,95729,29348,118075,-32533,-119123,119289,-1980,-124511,20118,-60829,108502,-78754,96943,56339,107777,101769,64427,-98596,-78751,-23918,-121849,93759,-76618,-127067,-6437,116302,31530,-106003,-69417,-59550,-110542,
-32988,120414,45703,113954,-71453,103991,-8289,124202,120495,9795,-121389,-39664,116904,-32536,-89854,89844,50871,-112239,-110827,-63495,112927,45472,97014,74557,39250,-117636,120758,16827,119589,23921,-113381,60526,-128838,5905,36523,
119119,-73640,-104723,92046,82402,86020,88998,102749,68271,21588,123858,82424,-92749,111630,52308,115321,-43530,70272,-102815,-99055,83218,-122329,-44328,71034,102840,100092,-73712,110207,57252,-88796,-94645,-127624,28706,32271,-122729,
88828,-88623,118158,40053,-51076,118930,50112,-116632,-466,-128317,-125845,38599,14312,-127201,45133,118970,94653,83102,9840,128125,104068,-71339,-125763,41731,82457,96799,-132064,-14745,-43223,123582,-89484,
97375],
  corners: [-3303,5787,-8425,2943,-8209,-2994,-3346,-5688,1660,-2821,1529,2831,-14360,6148,-16371,5248,-20273,-116,-21059,-2017,-14452,-6751,-6579,-16147,-3348,-13097,-13916,-11424,-7489,-16142,7893,-6401,2994,-13555,5981,-12124,-3254,8178,-8032,
14317,-12709,12570,1560,12682,6894,5945,5755,10583,13012,3819,11818,-4789,108,18823,-2860,20775,-5194,19425,10759,16518,10791,16642,8176,19580,14851,5044,14956,5355,3720,-22267,-2872,-22382,-23241,11318,-18565,18045,15420,-7005,14143,
-20248,15775,-19165,-26116,-3856,-26493,-11220,-17823,-14080,7782,-24587,13364,-21701,-14565,23189,-18813,19318,-23881,11166,-26170,8812,-14257,-23626,-19760,-22308,22131,-6175,21858,1820,21350,12965,18147,18118,-31969,6437,-33006,5411,
-28557,-2594,-4155,-26658,-9890,-31660,-27307,-12521,-27517,-20731,-22773,-23406,-2235,27250,9593,29068,-148,29000,-13541,29902,-9862,30880,24352,-7476,19420,-18832,27251,4470,29368,11100,-30342,17718,-24269,22321,-30778,19049,1457,
-29841,7312,-26046,18825,20158,14739,30196,12053,30851,28979,-7910,31738,-5417,32357,-4056,-15642,31302,-24629,28566,-34557,-5359,-36439,-12555,711,-38858,-9908,-31776,-6,-39312,24581,-20485,29593,-11019,-23092,-27860,-13095,-34389,9643,
-37286,-39169,6604,-35631,20491,-37687,19311,-39170,6606,-42281,79,-40191,-3894,-38832,-14217,-37362,-20677,-34175,-22905,26102,23288,30386,11655,30633,15670,18004,-30874,9921,-37396,13442,-37253,-465,38727,-2445,40156,-7488,39163,25785,
-21739,24473,-30944,10727,35695,7868,40213,-42348,-9673,-40514,-13303,27113,26190,18088,31412,35728,-2081,39091,3961,34989,10366,-13930,-35773,-24186,-29801,-20642,-38110,-26228,30312,-35426,27602,34730,-16529,27974,-21847,-18050,38661,
-14249,43665,-34802,-29729,-29641,-32839,-25312,38364,-26983,36503,-10986,-47106,-9891,-47840,-773,-41836,36928,-17036,39973,-11571,-21728,-39303,-29010,-37276,31104,28956,35996,22366,34937,27652,-49550,-2021,-51329,-7119,-48571,10249,
-42113,20050,-48010,17355,-48766,10698,22338,36383,29861,33404,24578,37174,36388,-27208,37338,-26952,39076,-20525,25181,-31635,31910,-31810,-39398,33573,-29663,36838,-38954,34310,45549,-9444,45456,-7053,17879,41237,18848,-42239,25039,
-34427,-52928,3454,38231,12490,40055,20131,-21991,-44911,-20041,-47251,-47507,-16191,-47673,-22357,-45339,-23768,-51573,-7342,-52173,-12161,-2055,47601,8810,43933,2862,49258,-14457,46255,-7791,51990,-8833,51886,17204,47444,14799,48394,
41202,3823,47181,-3423,9641,-47270,3868,-49425,-44609,-30193,-37927,-32017,-46305,32032,-47001,30782,48050,13447,47675,7686,-32067,-41002,-38332,-37446,-27063,47424,-22375,50643,20774,-46347,15135,-50099,-31799,-45370,-30839,-46135,
28088,-40085,21544,-46602,48233,13710,47308,21241,50242,-18295,50666,-15036,27332,45381,23270,48224,34594,-40237,3338,-52525,-8978,-52667,-2488,-57131,1456,-54953,-53734,21858,-50352,28494,-35377,45748,-29787,47832,-35252,45944,-39003,
42773,51990,-498,52057,3102,41871,31275,47729,22156,-57048,-16411,-55220,-23855,35050,39143,33254,46104,5448,57159,12444,56153,6779,57752,42932,34349,42932,34349,-57074,12738,-58300,20806,-57449,3750,-62541,-3725,-61537,-5020,-60732,
8472,42179,-30289,35404,-40886,35959,-41005,42691,-34516,-48414,-33612,-47761,-38534,-43148,-41292,48741,-26930,50780,-19599,13494,-55807,-2176,58909,-55310,-23999,-54399,-30944,-22380,-54470,-21858,-55369,-15510,-58642,-42466,-44593,
-38974,-47658,-29451,-53443,26139,-50783,28672,-49127,-22393,55485,-13768,58855,-21195,56547,-62525,-14515,56158,-11693,57284,-3878,-41519,43690,-50766,38999,58536,12836,57774,7002,14232,-59338,9896,-62216,11156,-62214,24459,55757,22858,
58512,15879,58968,20582,-61018,26563,-52553,-64805,9170,-60988,21737,-68857,18624,-69625,15293,-33914,60549,-31955,61922,-12804,62902,-2660,60075,-8506,65265,33982,46818,45770,44521,41338,46466,-39963,-57793,-34655,-58698,-66764,-2688,
-67643,3189,-59137,32204,-61691,31452,54078,24886,60493,14449,61088,19185,57258,24277,51874,33831,-40340,55562,-37331,59587,42116,-48685,41929,-49536,-52641,40381,-2617,-63529,-15255,-61959,-5649,-64630,63643,-1303,63277,1568,446,-66726,
48112,-38317,49436,-38108,54301,-32858,-46701,49812,-46568,53252,-66286,-16260,-67238,-18132,-61610,-24957,34420,55695,-53268,41602,44087,-47380,-59583,-35410,-59521,-39129,-55748,-43892,-24464,-60381,-31209,-63162,32238,-56676,37658,
-56522,41859,-53778,-55750,-45682,-48217,-48786,-19157,67492,-20559,66076,-70162,-4372,-70385,-11004,-66043,-30671,6673,69941,1413,68097,-18679,-68980,-18813,-68984,55389,-21734,55228,-32827,56916,-31600,-46591,-55607,-40923,-58230,
62018,-13412,60733,-22342,-31350,63071,-31617,62836,15905,67284,11679,70658,7289,70872,56940,38865,56168,40478,48855,45839,65127,-12725,67819,-3878,-7224,70174,68513,9896,65064,-28961,65354,-25953,-15585,-71918,-10359,-70940,-65927,
34443,-58673,44718,-30407,-67275,-27544,-71602,26320,64868,36747,59397,36506,61561,31154,66112,-73738,-22497,-74389,-24646,-73884,-27468,-70147,-30812,22452,-64292,29266,-65154,-74646,11992,-76166,6061,60883,29277,59069,37970,42516,
56294,21376,68339,12710,-71992,1053,-69759,6352,-73650,-68657,34612,-70728,20916,-78120,3785,-75252,-3331,57372,-46183,56776,-47415,14829,-73022,19678,-71992,-51947,56523,-56255,54306,-60076,47252,-19361,72454,-8118,73484,72534,-19189,
50943,52364,50677,55523,59312,-44662,60248,-41129,-4097,-75193,-55823,-45801,-58100,-56995,-56581,-57847,-78906,-13929,-22409,76026,-27183,71653,-80958,-8345,-81339,-12347,6521,72662,-4890,76978,-7424,75197,69497,9971,71498,-3371,73645,
2945,71864,8986,-71052,-37693,-67152,-41554,67735,21622,67979,29447,32074,-68236,37679,-66610,71519,20106,68408,-34323,-44413,66485,-51971,61652,-42530,-62204,-38836,-68953,46423,-57385,51757,-54826,56918,-49691,-67889,-46078,-66525,
-47658,-69808,35254,-60832,47410,-71858,39332,72801,-19157,76268,-11147,74801,-5511,-80557,25396,-81008,28439,-80952,25826,73023,34447,72962,35262,68453,39705,22858,76358,22123,77117,14939,74474,23745,-75216,31188,-72245,-4536,-79120,
-14839,-78484,-11850,-81618,60463,48729,-36636,72934,-44400,66901,-52703,-66244,-48565,-67392,-80974,14327,-36094,74202,-36554,73691,41757,-68387,47816,-61809,31700,71578,26726,75720,-1675,-81520,5027,-80757,-65548,-56358,-63239,-58095,
51808,57326,42977,66692,-87162,4114,-87871,-1568,-85225,12786,-87377,4417,-23258,80458,-12510,81252,-19135,82802,-27994,-72764,-40239,-73474,-34173,-78945,-69272,51576,-72996,42595,-72674,40228,6892,80444,2485,83387,-3862,79412,75812,
20949,74824,10293,79565,16581,-21728,-81191,-27652,83018,-32673,81162,60950,48965,68559,45176,77839,27629,74695,32431,-46384,-73522,13435,82533,12361,83833,14535,-81046,8816,-85070,-88319,-16204,-88946,-19940,-87200,-22775,-66437,61652,
-67079,61145,-70882,54610,-75692,-40331,-75072,-47668,-80362,-32334,-79759,-38819,52313,57720,62467,55422,59552,58779,21873,78387,71870,-35985,67513,-46654,73173,-41149,43237,67230,38908,76756,38139,76910,78610,-31458,76667,-21459,83953,
3720,83332,5677,83635,-2331,84744,2845,59629,-62705,54177,-65421,59637,-62703,60155,-62112,61561,-56052,24542,-83209,22012,-84415,23231,-84150,-56740,66858,-65531,63661,-48718,74820,-45227,77396,-77491,39513,-82261,30263,-7232,87633,
-87310,22542,-85896,13522,-51793,75080,-55453,72804,35721,-78640,42372,-70191,52701,71393,-87565,-30936,-75440,-48158,-75093,-55426,-22705,-83679,-34422,-80433,-26220,-86521,84141,12553,81371,16252,69191,-53544,30382,-84218,36100,-81393,
-94340,-6936,-91676,-13006,-7039,89510,1251,89551,-5094,90738,84427,-11838,86631,-10606,86113,-6124,-2352,-88371,-12591,-89994,-12509,-90421,-6720,-92533,31228,82399,35920,80491,81580,-20409,71597,49676,68533,54897,48351,-75047,49699,
-74986,53029,-72998,13921,88738,23928,86329,16497,90554,-85092,41897,-89075,36355,-64289,-61125,-60313,-72298,-59126,-72287,8785,-87759,6411,-89799,-14976,91634,27779,87225,-80371,47993,-74690,54696,-37828,83391,-44124,80768,-84493,
46888,4401,92113,-47452,-75484,-39136,-83715,-37722,-83829,-84302,-41822,-84795,-46344,-93101,15585,-94162,22672,-54212,-77151,-49623,-77500,53359,72244,47271,76886,42483,78269,62000,63610,60792,71390,56907,73586,15433,-92146,-95437,
11732,-92335,5922,86869,27316,88729,22781,40763,-83817,-89736,-32897,-90597,-35985,-25980,-91673,-12767,-90641,76148,-43347,70804,-54351,73578,-54453,76905,-46533,87234,-22329,79344,-31633,87191,-28703,89226,-24635,-89208,36339,-93940,
32653,-94354,22810,81400,41225,76350,50267,-48259,-85600,90034,-12588,-99512,2354,-96142,-6421,69539,57095,68006,62418,-76320,-56524,-77035,-65494,-75546,-67106,-72506,-68034,86305,-40744,-28895,92107,-15751,93220,-22351,95101,89451,
32819,88591,34364,91355,12974,91621,4095,95151,6850,-61550,76035,-68077,70665,68641,-62869,-68787,-73558,-63964,-74538,86346,40056,82794,41216,92757,20466,-5906,-94034,-1857,-97379,3819,-98775,-87455,-49298,-85087,-55021,-37411,-89750,
-26712,-93002,-95635,-22564,-95116,-29419,93406,-3622,-40784,91950,-30102,93150,-47270,86351,-54115,83999,39503,90679,38406,92106,30471,91083,-42377,92754,-45260,91836,64861,-71680,58472,-75684,-81191,59517,-88050,51014,23676,-86768,
16635,-95807,19899,-98120,23059,-97105,-73490,64063,-81895,62003,45642,87778,-98427,-15524,-98541,-22042,30328,-96996,31757,-97171,78007,60897,81481,55897,-102448,12549,-103518,3608,95501,-12673,96229,-11664,96789,-6024,89075,-41629,
89446,-41518,91673,-37837,-102328,21546,-104389,15346,-103014,-9041,-103861,-12277,-5162,100611,4470,93230,275,100406,4440,-99628,6847,-101058,-7884,103240,-7905,103245,-13062,100210,-58342,-85110,-52242,-89107,-50395,-88706,51250,86925,
50075,88366,17785,99356,10263,100617,70382,-64628,65859,-71898,67761,-70733,-74571,74437,-76325,71848,-63442,81832,-59200,87235,-61049,86209,-26919,-97703,-24656,-101281,-17748,-101602,-95140,-39075,-91750,-48815,57329,78333,54733,84286,
-63060,-83356,-59827,-85076,72498,66157,77832,61910,95623,-24248,98485,-21177,74968,-55461,75252,-64498,71491,70328,66995,72665,43022,-87920,44454,-88627,52296,-83136,82274,-49688,82838,-55888,87867,-44283,28008,96050,18858,100368,32661,
-97787,-39303,-93169,-43144,-95760,-82076,67177,-82668,63179,85924,55218,85869,55302,-89343,51349,-95228,46631,-94703,42209,-108268,1297,-109472,-2017,-100131,-22452,-101340,-31132,-101168,-31220,-97123,-38950,58181,-84920,60126,-84122,
60484,-83366,-106545,-15381,-107478,-20238,-32356,-98342,-12233,-107132,5770,104831,-86483,-57539,-86730,-65894,96136,6834,103196,-669,101996,4350,-72665,80233,-74774,75478,-97321,33274,-102231,32134,-103271,22736,-22137,101363,-19393,
103436,98248,-34191,98303,21446,100770,18414,100700,27022,97383,31691,92840,32962,-47818,93127,-56361,93573,-57541,92816,-11977,-107641,-8161,-109359,-7260,-108908,93452,46032,93890,48241,85630,-58004,80008,-68039,85690,-60264,-100573,
40478,-31066,97861,-25784,102748,78321,-72547,80225,-70578,-95378,59058,-93680,62214,69314,-79961,88567,-55813,-36139,104042,-36363,104078,-41203,100251,-70811,-76113,-72357,-84994,-71367,-86761,-1965,-108171,-79915,-75485,-78691,-77031,
-108400,-31782,-110162,-22383,-109946,-27681,8854,-105893,18090,-107928,19295,-105957,46419,-91085,54802,-90986,34364,104078,38601,92995,34551,104131,-98521,-52737,-95271,-57959,-43614,-98319,-36791,-102597,-102641,-42231,-103488,-44742,
-100309,-52480,70436,83413,68538,85628,96688,41905,-109966,14332,-111363,5158,-104897,42013,-107196,35036,-101865,48996,-105106,42688,72592,-81154,75188,-80487,5498,108671,-434,110621,103412,-11098,107352,-6475,107015,-3646,-109329,
-34227,106529,8195,106680,10085,102954,17504,-88486,-67407,-87679,-73947,-86425,-75182,78445,74448,83858,69961,19268,101693,25141,105728,33065,-98708,42504,-101863,43541,-101503,47040,-96671,-101679,57072,-103215,54514,-19469,106390,
-12940,112303,-13660,112418,-95014,-65713,-112242,-3566,-113499,-10643,-78079,-81662,-28239,109330,67572,89450,67050,90029,64157,90505,50618,89729,49230,98656,44347,98516,95274,-46493,95208,-54142,95240,-54110,-112233,26408,-110707,
33480,-112683,28209,-55054,-94433,-50781,-102489,-47049,-102131,106559,-21462,107880,-20002,-26164,-104554,-36604,-103438,-32810,-107396,5336,-111883,5706,-111755,-63942,-96469,-63696,-97041,101975,39031,31354,-106226,-27439,110913,
16289,109228,7062,110244,-62540,87014,-75321,87756,-49698,102648,-49283,104207,78210,81365,-88910,73976,-84874,79182,-117030,17330,-117032,18283,-71825,-88803,89131,59635,84685,69965,58707,94400,-95290,72647,-95495,71352,-55691,95895,
102861,-35489,108133,-27794,38811,108538,38429,108685,100813,-45306,106091,-40731,-24596,-110634,-15031,-110480,58956,-98781,55370,-100184,-71507,95689,-76355,89339,-116918,-13003,-117169,-20180,65991,-92349,62282,-99313,65256,-96518,
-3049,116291,-6303,117659,-6710,117583,70076,-89398,-120871,7771,-122374,11702,-121503,8518,-42939,-110025,108604,-19606,112309,-11889,109017,29055,108310,19490,110848,26947,-65716,99819,-71268,96494,107147,40106,110247,37312,110145,
37552,-80464,89480,-85319,82204,50910,100754,57661,101271,57574,101288,-18913,116588,-27351,113695,-86292,-81865,-81425,-83410,102353,53081,102091,56257,95552,62283,18436,-110096,13041,-117715,112192,15725,-119547,-2721,-34958,-113255,
-42346,-114966,-40533,-115625,-63724,-97172,-57868,-105026,-54818,-105830,-49864,105566,-40073,110274,-42660,113007,-54420,107249,-57339,104836,31704,-107569,25074,-115077,26116,113564,22500,116985,18938,116932,-6680,-115081,760,-118654,
106470,47788,103089,52527,-114752,-37912,-115411,-43295,-115357,-43530,-111978,-45789,115359,5851,113905,-1104,116445,4260,-104616,-55747,-103690,-64188,-99198,-67501,93070,-65451,87475,-74066,91812,-71326,-26079,-115916,-26902,-116302,
96980,-63768,47534,108250,36720,-111944,40758,-111543,37830,110701,33654,113657,-121492,-4141,-122530,-9370,86519,70917,95691,63631,-64733,102930,-20782,-117927,-16813,-114453,7888,115321,13977,121208,12268,120904,-81492,-89560,-73369,
-89959,-108673,43948,-116032,43555,-114690,37256,50507,-106993,51498,-106856,100311,-54497,102740,-51007,792,118402,-27821,114196,-110747,53436,-110546,-55257,-100568,-72710,-94240,-77155,115498,15747,116927,13449,-118514,-20691,-120188,
-30012,81492,-85674,82396,-85674,88791,-81592,-122265,-32835,90490,75064,90651,76023,85802,82748,81160,83452,-10670,-121880,120444,-9993,-106694,64610,116982,19848,113741,25910,68128,98225,63517,104804,-28444,115136,-39246,118315,-42823,
115534,77492,-92095,44355,-113603,44686,-113432,-76788,-99211,-68661,-101645,-113513,53868,-116198,53420,-118198,45428,-91488,-87533,-84355,-91431,-53216,-115661,-47011,-116630,97529,67555,97623,69354,13171,-120189,1968,-122268,6745,
-125401,-95544,-85643,-94422,-87887,107673,-41350,110936,-50758,111156,-48844,106349,-60298,102171,-64874,106208,-63338,-122204,30437,-124034,25149,112909,-29796,114420,-37789,-122874,33797,-123344,33043,-126684,-12325,-126597,-19735,
-92732,85294,-93644,85405,-97472,75268,80793,91324,78023,93551,-11481,-124957,-18132,-124070,-13757,-125259,26124,-119302,34171,-118005,19983,-123630,24799,-122230,4145,125522,118701,-21432,120243,-26816,-16628,128152,-17968,127543,
123993,-12630,124139,-11591,123723,-10873,-83397,-98502,-79657,-100618,52002,112554,111440,-52859,74370,-98908,77783,-95904,-68587,-108988,-67023,-111321,-130858,-683,-7940,-127948,-109215,66011,-56747,113975,-44288,116426,-56020,114824,
-84096,93068,-114528,-57537,-107026,-65324,-130490,-23024,-130562,-25777,-123220,-32919,-106378,78209,-109378,66185,96034,-73220,100626,-70090,-119853,44900,-122500,40078,56943,-112228,63823,-105492,3641,126432,-3381,127567,-28529,
123008,-20694,128090,-121212,-50473,-121119,-52003,-118734,-56329,-114591,-57557,77473,98421,75059,100119,32495,121623,28656,125244,-29292,-123857,-36072,-125945,122036,3688,126220,-3388,-129925,23014,-128096,13444,-67114,108537,-62816,
114654,-79250,104762,-83985,100488,-84272,93344,53134,114504,64544,107861,64271,108732,109174,64586,-105108,-76312,-104480,-80318,-24015,-127530,92335,-83048,98750,-79140,-132394,-903,-132830,-1787,-131195,-9611,121591,29300,121270,
34912,-113154,-70316,-109220,-74641,-66641,-115472,-55720,-117283,-36508,127156,40775,115934,52954,115977,51079,117105,-74831,110144,-78810,108074,-4444,128759,-9757,129753,-16136,128660,124746,13157,127226,10009,-126101,-37185,-124469,
-41470,116488,-38087,122170,-36529,121987,-28102,-95532,88027,-94567,93850,-95918,91184,55913,-115372,56900,-115018,-114988,-69801,118564,45680,114911,49389,94503,78462,104880,75975,104909,76869,104139,77657,96909,79127,37736,-122889,
42052,-125189,45109,-121760,125061,21179,127489,24262,-112862,66336,-119237,64311,-121251,61888,-119330,56569,-130652,12404,-131792,11116,-134069,2248,40889,122584,-79649,-106915,-78051,-107840,91863,88285,92799,89655,85666,93551,109996,
65143,110385,66554,28540,126733,17456,128374,16305,127618,84942,-98343,89426,-96584,115613,56132,115806,55893,118137,-46242,67670,-108398,75530,-105712,-105278,83486,-106631,78526,-126453,-46654,74336,107556,102569,-79622,104073,-75865,
114911,59692,-95795,-90217,-92051,-101187,-129427,34137,-135869,30696,-132453,24539,28412,-127070,89571,-96602,94257,-92257,94826,-89369,124913,38784,120999,45528,-49570,125342,-54511,124732,48673,-121840,6977,-128471,-7253,-130172,411,
-136567,-129379,40259,14775,-133640,17205,-134152,43934,127289,96358,91056,7422,135396,108086,-64830,108390,-72563,-129429,47527,-131295,46111,-131464,45123,86522,99249,86182,99999,82954,101639,-138945,-14686,-139942,-17359,-37129,
129093,-46062,129658,-91029,102522,-95710,
99908],
  plans: [[0,1,2,3,4,5],[2,1,6,7,8,9,10],[11,12,3,2,10,13,14],[15,4,3,12,16,17],[6,1,0,18,19,20],[21,18,0,5,22,23],[24,22,5,4,15,25],[19,18,21,26,27,28],[26,21,23,29,30,31],[29,23,22,24,32,33],[34,16,12,11,35],[36,7,6,20,37],[38,25,15,17,39,40],
[13,10,9,41,42,43],[39,17,16,34,44,45],[37,20,19,28,46,47],[8,7,36,48,49],[50,14,13,43,51],[32,24,25,38,52,53],[30,29,33,54,55],[9,8,49,56,57,58,41],[59,35,11,14,50,60],[51,43,42,61,62,63],[64,27,26,31,65,66],[67,46,28,27,64,68],[69,52,
38,40,70],[54,33,32,53,71,72],[73,48,36,37,47,74,75],[44,34,35,59,76,77],[65,31,30,55,78,79,80],[56,49,48,73],[71,53,52,69,81,82,83],[74,47,46,67,84,85],[61,42,41,58,86,87],[88,76,59,60,89,90],[81,69,70,91,92],[89,60,50,51,63,93,94],[95,
77,76,88],[96,57,56,73,75,97,98,99],[58,57,96,100,101,86],[62,61,87,102,103,104],[105,78,55,54,72,106,107],[108,45,44,77,95,109,110],[68,64,66,111,112,113],[114,91,70,40,39,45,108,115],[111,66,65,80,116,117],[87,86,101,118,119,102],[79,
78,105,120,121],[106,72,71,83,122,123,124],[125,94,93,126,127],[97,75,74,85,128,129],[130,92,91,114,131],[132,84,67,68,113,133],[126,93,63,62,104,134,135],[128,85,84,132,136,137],[90,89,94,125,138,139,140],[82,81,92,130,141,142],[143,
127,126,135,144],[145,120,105,107,146,147],[118,101,100,148,149],[150,99,98,151,152,153],[154,121,120,145,155,156],[141,130,131,157,158,159],[157,131,114,115,160,161],[162,129,128,137,163,164],[122,83,82,142,165,166],[116,80,79,121,154,
167],[160,115,108,110,168,169],[100,96,99,150,170,148],[146,107,106,124,171,172],[138,125,127,143,173,174],[103,102,119,175,176,177],[119,118,149,178,179,175],[180,112,111,117,181,182],[183,133,113,112,180,184,185],[181,117,116,167,186,
187],[188,123,122,166,189],[190,109,95,88,90,140,191],[134,104,103,177,192,193],[151,98,97,129,162,194,195],[196,171,124,123,188,197],[198,144,135,134,193,199],[200,136,132,133,183,201],[202,168,110,109,190,203],[173,143,144,198,204,
205],[206,169,168,202,207],[172,171,196,208,209],[165,142,141,159,210,211],[186,167,154,156,212,213],[161,160,169,206,214],[215,191,140,139,216,217,218],[219,152,151,195,220],[221,163,137,136,200,222,223],[164,163,221,224],[197,188,189,
225,226],[227,147,146,172,209,228],[176,175,179,229,230],[212,156,155,231,232],[233,182,181,187,234,235],[231,155,145,147,227,236,237],[238,153,152,219,239],[149,148,170,240,241,242,178],[240,170,150,153,238,243],[244,158,157,161,214,
245,246,247],[199,193,192,248,249,250],[210,159,158,244,251,252],[203,190,191,215,253],[184,180,182,233,254],[192,177,176,230,255,256,248],[216,139,138,174,257,258,259],[204,198,199,250,260,261],[257,174,173,205,262],[245,214,206,207,
263,264],[265,201,183,185,266,267],[179,178,242,268,229],[225,189,166,165,211,269,270],[194,162,164,224,271,272],[273,208,196,197,226,274],[275,253,215,218,276,277],[234,187,186,213,278,279,280],[263,207,202,203,253,275,281,282],[283,
243,238,239,284,285,286],[287,222,200,201,265,288],[289,266,185,184,254,290,291],[292,232,231,237,293,294],[262,205,204,261,295,296],[297,241,240,243,283,298],[284,239,219,220,299,300],[301,228,209,208,273,302,303,304],[236,227,228,301,
305],[306,223,222,287,307],[308,246,245,264,309],[299,220,195,194,272,310],[311,217,216,259,312,313],[274,226,225,270,314,315],[276,218,217,311,316],[251,244,247,317,318,319],[320,271,224,221,223,306,321],[255,230,229,268,322,323,324],
[278,213,212,232,292,325],[310,272,271,320,326],[317,247,246,308,327],[249,248,256,328,329,330],[331,258,257,262,296,332],[309,264,263,282,333,334,335],[260,250,249,330,336,337],[267,266,289,338,339],[268,242,241,297,340,341,322],[256,
255,324,342,328],[290,254,233,235,343,344],[345,312,259,258,331,346],[347,252,251,319,348,349],[295,261,260,337,350,351],[352,269,211,210,252,347,353],[288,265,267,339,354,355],[343,235,234,280,356,357,358],[293,237,236,305,359,360,361],
[314,270,269,352,362,363],[291,290,344,364],[302,273,274,315,365],[353,347,349,366,367],[313,312,345,368,369],[370,300,299,310,326,371],[346,331,332,372,373],[374,279,278,325,375,376,377],[342,324,323,378,379,380,381],[333,282,281,382,
383],[298,283,286,384,385],[359,305,301,304,386,387],[375,325,292,294,388],[356,280,279,374,389],[390,277,276,316,391,392],[285,284,300,370,393,394],[297,298,385,395,396,340],[397,318,317,327,398],[382,281,275,277,390,399,400],[371,326,
320,321,401,402,403],[404,338,289,291,364,405],[362,352,353,367,406],[388,294,293,361,407,408],[348,319,318,397,409,410],[391,316,311,313,369,411],[350,337,336,412,413,414],[323,322,341,415,378],[354,339,338,404,416,417],[341,340,396,
418,419,415],[405,364,344,343,358,420,421,422],[423,365,315,314,363,424,425,426],[329,328,342,381,427,428],[386,304,303,429,430],[334,333,383,431,432],[429,303,302,365,423,433],[366,349,348,410,434],[401,321,306,307,435,436],[372,332,
296,295,351,437,438],[398,327,308,309,335,439,440,441],[412,336,330,329,428,442,443],[444,393,370,371,403,445,446],[424,363,362,406,447,448,449],[450,394,393,444,451,452],[387,386,430,453,454,455],[357,356,389,456,457,458],[431,383,382,
400,459,460],[461,411,369,368,462,463],[407,361,360,464],[435,307,287,288,355,465,466],[437,351,350,414,467,468],[286,285,394,450,469,384],[465,355,354,417,470,471],[439,335,334,432,472,473],[456,389,374,377,474,475],[392,391,411,461,
476,477],[413,412,443,478,479],[376,375,388,408,480,481],[396,395,482,483,418],[482,395,385,384,469,484,485],[486,416,404,405,422,487,488],[489,373,372,438,490,491],[446,445,492,493,494],[421,420,495,496,497],[498,433,423,426,499,500],
[462,368,345,346,373,489,501],[470,417,416,486,502,503],[504,464,360,359,387,455,505],[453,430,429,433,498,506,507],[490,438,437,468,508],[495,420,358,357,458,509,510],[511,399,390,392,477,512],[379,378,415,419,513,514,515],[492,445,403,
402,516,517,518],[442,428,427,519,520],[427,381,380,521,522,519],[523,480,408,407,464,504,524,525],[509,458,457,526],[527,434,410,409,528,529],[474,377,376,481,530,531,532],[447,406,367,366,434,527,533,534],[499,426,425,535,536],[535,
425,424,449,537,538],[539,440,439,473,540],[441,440,539,541,542,543],[544,459,400,399,511,545,546],[516,402,401,436,547,548],[549,466,465,471,550],[451,444,446,494,551,552],[487,422,421,497,553],[484,469,450,452,554,555],[547,436,435,
466,549,556,557],[472,432,431,460,558,559],[530,481,480,523,560],[380,379,515,561,521],[478,443,442,520,562,563],[564,501,489,491,565,566],[500,499,536,567,568],[528,409,397,398,441,543,569],[558,460,459,544,570,571],[419,418,483,572,
573,513],[574,553,497,496,575,576],[537,449,448,577,578,579],[580,476,461,463,581,582,583],[584,475,474,532,585],[577,448,447,534,586],[581,463,462,501,564],[524,504,505,587,588],[540,473,472,559,589,590,591],[592,510,509,526,593,594],
[552,551,595,596],[467,414,413,479,597,598,599],[600,512,477,476,580,601],[488,487,553,574,602],[593,526,457,456,475,584,603],[604,493,492,518,605],[550,471,470,503,606,607],[595,551,494,493,604,608],[575,496,495,510,592,609],[565,491,
490,508,610,611,612],[562,520,519,522,613,614],[615,555,554,616],[610,508,468,467,599,617,618],[531,530,560,619,620,621],[619,560,523,525,622,623,624],[545,511,512,600,625],[485,484,555,615,626,627],[628,506,498,500,568,629],[589,559,
558,571,630],[522,521,561,631,632,613],[582,581,564,566,633,634],[635,529,528,569,636,637,638],[639,586,534,533,640,641,642],[452,451,552,596,643,644,645,616,554],[587,505,455,454,646,647],[611,610,618,648],[578,577,586,639,649],[483,
482,485,627,650,651,572],[622,525,524,588,652,653],[597,479,478,563,654,655,656,657],[640,533,527,529,635,658],[659,502,486,488,602,660,661],[507,506,628,662,663],[664,567,536,535,538,665,666],[548,547,557,667,668],[636,569,543,542,669],
[598,597,657,670,671],[646,454,453,507,663,672,673],[629,568,567,664,674],[601,580,583,675,676,677],[563,562,614,678,679,654],[633,566,565,612,680,681],[561,515,514,682,683,631],[665,538,537,579,684],[685,606,503,502,659,686],[556,549,
550,607,687,688],[603,584,585,689,690,691],[687,607,606,685,692,693],[694,541,539,540,591,695],[608,604,605,696,697],[698,546,545,625,699,700,701],[696,605,518,517,702,703],[689,585,532,531,621,704],[514,513,573,705,706,682],[570,544,
546,698,707,708],[709,652,588,587,647,710],[627,626,711,712,650],[684,579,578,649,713,714,715],[641,640,658,716,717,718],[615,616,645,719,720,711,626],[573,572,651,721,722,705],[707,698,701],[723,576,575,609,724,725],[699,625,600,601,
677,726,727],[660,602,574,576,723,728,729,730],[648,618,617,731,732,733],[704,621,620,734,735],[724,609,592,594,736,737],[738,669,542,541,694,739,740],[702,517,516,548,668,741,742],[743,667,557,556,688,744,745],[634,633,681,746,747,748],
[678,614,613,632,749,750],[734,620,619,624,751,752],[731,617,599,598,671,753,754],[755,653,652,709,756],[713,649,639,642,757,758],[759,637,636,669,738,760],[623,622,653,755,761,762],[590,589,630,763,764,765],[766,638,637,759,767],[716,
658,635,638,766,768],[736,594,593,603,691,769,770],[763,630,571,570,708,771],[772,680,612,611,648,733,773],[703,702,742,774,775],[710,647,646,673,776,777],[643,596,595,608,697,778,779,780],[721,651,650,712,781,782],[683,682,706,783,784,
785],[632,631,683,785,786,749],[695,591,590,765,787,788,789],[783,706,705,722,790,791],[746,681,680,772,792],[675,583,582,634,748,793],[725,724,737,794],[655,654,679,795,796],[797,666,665,684,715,798,799],[741,668,667,743,800,801],[719,
645,644,802,803,804],[805,661,660,730,806],[757,642,641,718,807],[808,674,664,666,797,809],[662,628,629,674,808,810,811,812],[744,688,687,693,813,814,815],[676,675,793,816,817,818],[776,673,672,819,820],[821,767,759,760,822,823],[802,
644,643,780,824],[825,686,659,661,805,826],[822,760,738,740,827,828],[829,778,697,696,703,775,830],[739,694,695,789,831],[768,766,767,821,832],[692,685,686,825,833,834,835],[753,671,670,836,837,838],[726,677,676,818,839],[836,670,657,
656,840,841],[842,784,783,791,843,844],[700,699,727,845,846,847],[787,765,764,848,849],[850,769,691,690,851,852],[795,679,678,750,853,854],[792,772,773,855,856],[750,749,786,857,858,859,853],[751,624,623,762,860,861],[819,672,663,662,
812,862],[712,711,720,863,864,781],[803,802,824,865,866],[865,824,780,779,867,868],[827,740,739,831,869,870],[728,723,725,794,871,872],[798,715,714,873,874,875],[786,785,784,842,876,857],[809,797,799,877,878,879],[840,656,655,796,880,
881,882],[883,761,755,756,884],[885,770,769,850,886],[848,764,763,771,887,888,889,890],[867,779,778,829,891,892],[893,806,730,729,894,895],[796,795,854,896,880],[722,721,782,897,898,790],[837,836,841,899],[833,825,826,900],[752,751,861,
901,902,903],[851,690,689,704,735,904,905,906],[907,717,716,768,832,908,909],[910,804,803,866,911,912],[855,773,733,732,913,914,915],[873,714,713,758,916,917],[918,747,746,792,856,919,920],[845,727,726,839,921,922],[913,732,731,754,923,
924],[862,812,811,925],[887,771,708,707,701,700,847,926],[900,826,805,806,893,927],[871,794,737,736,770,885,928,929],[800,743,745,930,931],[932,813,693,692,835,933],[860,762,761,883,934],[935,774,742,741,801,936],[937,863,720,719,804,
910,938],[923,754,753,838,939],[884,756,709,710,777,940,941],[904,735,734,752,903,942],[830,775,774,935,943,944],[814,813,932,945],[916,758,757,807,946,947],[852,851,906,948,949],[946,807,718,717,907,950,951],[816,793,748,747,918,952,
953],[954,849,848,890,955],[931,930,956,957],[843,791,790,898,958,959],[960,788,787,849,954,961,962],[894,729,728,872,963,964,965],[869,831,789,788,960,966],[967,864,863,937,968,969],[919,856,855,915,970],[874,873,917,971,972],[973,810,
808,809,879,974,975],[956,930,745,744,815,976,977],[978,925,811,810,973,979,980],[936,801,800,931,957,981,982],[983,905,904,942,984,985],[927,893,895,986,987],[899,841,840,882,988,989],[940,777,776,820,990,991,992],[993,846,845,922,994],
[974,879,878,995],[782,781,864,967,996,897],[997,920,919,970,998,999],[914,913,924,1000,1001,1002],[1003,933,835,834,1004,1005],[945,932,933,1003,1006,1007],[1008,926,847,846,993,1009],[928,885,886,1010,1011,1012],[921,839,818,817,1013,
1014],[990,820,819,862,925,978,1015,1016],[858,857,876,1017,1018,1019,1020],[1021,877,799,798,875,1022,1023],[896,854,853,859,1024,1025,1026],[1027,823,822,828,1028,1029],[1030,952,918,920,997,1031],[908,832,821,823,1027,1032],[948,906,
905,983,1033],[888,887,926,1008,1034,1035],[1010,886,850,852,949,1036,1037],[958,898,897,996,1038,1039],[1040,941,940,992,1041],[976,815,814,945,1007,1042],[953,952,1030,1043,1044],[1045,929,928,1012,1046,1047],[939,838,837,899,989,1048,
1049],[911,866,865,868,1050,1051,1052],[955,890,889,1053,1054],[950,907,909,1055,1056],[963,872,871,929,1045,1057],[1004,834,833,900,927,987,1058],[1050,868,867,892,1059],[859,858,1020,1060,1024],[881,880,896,1026,1061,1062],[1063,995,
878,877,1021,1064],[844,843,959,1065,1066],[1028,828,827,870,1067,1068,1069],[876,842,844,1066,1070,1017],[934,883,884,941,1040,1071,1072,1073,1074],[1013,817,816,953,1044,1075],[1022,875,874,972,1076],[891,829,830,944,1077],[975,974,
995,1063,1078,1079],[984,942,903,902,1080,1081],[1005,1004,1058,1082,1083,1084],[1067,870,869,966,1085],[1053,889,888,1035,1086,1087],[1000,924,923,939,1049,1088,1089],[1051,1050,1059,1090,1091,1092],[1048,989,988,1093,1094],[998,970,
915,914,1002,1095,1096],[1071,1040,1041,1097,1098],[1099,994,922,921,1014,1100,1101],[1093,988,882,881,1062,1102,1103],[1104,951,950,1056,1105,1106],[1107,1055,909,908,1032,1108,1109],[938,910,912,1110,1111],[1112,947,946,951,1104,1113],
[1110,912,911,1052,1114,1115],[959,958,1039,1116,1117,1065],[943,935,936,982,1118,1119,1120],[901,861,860,934,1074,1121,1122],[1123,1075,1044,1043,1124,1125],[1034,1008,1009,1126,1127],[1126,1009,993,994,1099,1128,1129],[1130,1057,1045,
1047],[1131,971,917,916,947,1112,1132],[986,895,894,965,1133,1134],[1076,972,971,1131,1135,1136,1137],[1088,1049,1048,1094,1138,1139],[1033,983,985,1140],[1105,1056,1055,1107,1141],[1085,966,960,962,1142,1143],[1001,1000,1089,1144,1145],
[1038,996,967,969,1146],[1100,1014,1013,1075,1123,1147],[1090,1059,892,891,1077,1148],[1149,1006,1003,1005,1084,1150,1151],[1118,982,981,1152],[1025,1024,1060,1153,1154],[1066,1065,1117,1155,1156,1157,1070],[1148,1077,944,943,1120,1158,
1159],[1108,1032,1027,1029,1160,1161],[1114,1052,1051,1092,1162,1163],[961,954,955,1054,1164,1165],[964,963,1057,1130,1166,1167],[1168,1082,1058,987,986,1134,1169],[1060,1020,1019,1170,1171,1172,1173,1153],[1080,902,901,1122,1174,1175],
[1011,1010,1037,1176,1177],[1178,1031,997,999,1179],[1180,1023,1022,1076,1137,1181],[937,938,1111,1182,1183,968],[1184,1042,1007,1006,1149,1185],[1152,981,957,956,977,1186,1187,1188],[1189,1140,985,984,1081,1190,1191],[1097,1041,992,991,
1192],[1102,1062,1061,1193,1194],[1124,1043,1030,1031,1178,1195],[1160,1029,1028,1069,1196,1197],[1039,1038,1146,1198,1199,1200,1116],[979,973,975,1079,1201,1202],[1061,1026,1025,1154,1203,1204,1193],[1095,1002,1001,1145,1205,1206],
[1083,1082,1168,1207],[1208,1036,949,948,1033,1140,1189,1209,1210],[1186,977,976,1042,1184,1211,1212],[1133,965,964,1167,1213,1214,1215],[1216,1064,1021,1023,1180,1217],[1018,1017,1070,1157,1218,1219],[1132,1112,1113,1220,1221,1222],
[1223,1119,1118,1152,1188,1224,1225],[1164,1054,1053,1087,1226,1227],[1154,1153,1173,1228,1203],[1015,978,980,1229,1230],[1231,1072,1071,1098,1232,1233,1234,1235],[1086,1035,1034,1127,1236,1237,1238],[1239,1078,1063,1064,1216],[1201,
1079,1078,1239,1240],[1091,1090,1148,1159,1241,1242,1243,1244],[969,968,1183,1245,1246,1247,1198,1146],[1176,1037,1036,1208,1248],[1144,1089,1088,1139,1249,1250],[1251,1073,1072,1231],[1121,1074,1073,1251,1252,1253],[1232,1098,1097,1192,
1254,1255],[1046,1012,1011,1177,1256,1257,1258],[1068,1067,1085,1143,1259,1260],[1261,1016,1015,1230,1262],[1220,1113,1104,1106,1263],[1142,962,961,1165,1264,1265],[1158,1120,1119,1223,1266,1267],[1019,1018,1219,1268,1170],[1190,1081,
1080,1175,1269],[1161,1160,1197,1270,1271],[1254,1192,991,990,1016,1261,1272],[1138,1094,1093,1103,1273,1274],[1182,1111,1110,1115,1275,1276,1277],[1236,1127,1126,1129,1278],[1196,1069,1068,1260,1279,1280,1281],[1229,980,979,1202,1282,
1283],[1151,1150,1284,1285],[1226,1087,1086,1238,1286],[1287,1101,1100,1147,1288,1289],[1275,1115,1114,1163,1290],[1128,1099,1101,1287,1291,1292],[1293,1248,1208,1210],[1252,1251,1231,1235,1294],[1166,1130,1047,1046,1258,1295],[1296,
1109,1108,1161,1271,1297],[1290,1163,1162,1298,1299,1300],[1174,1122,1121,1253,1301,1302,1303],[1117,1116,1200,1304,1305,1155],[1284,1150,1084,1083,1207,1306,1307],[1224,1188,1187,1308,
1309]],
  vessels: [1,73,0,466,0,1,83,0,231,0,1,91,2,598,0,1,99,0,50,1,1,100,0,595,1,1,104,0,99,1,0,0,0,336,0,1,71,0,576,0,0,0,0,534,0,1,91,0,82,0,1,88,0,423,0,0,0,0,544,0,2,130,2,315,0,2,127,2,521,0,1,70,1,24,0,1,89,0,472,0,1,86,0,8,0,1,111,0,221,0,0,0,0,
484,0,1,74,0,365,0,1,115,1,6,0,1,71,0,384,0,1,90,0,100,0,1,73,0,175,0,1,75,2,378,0,1,91,0,597,0,1,70,0,356,0,1,96,0,138,0,1,71,2,53,0,0,0,0,408,0,1,70,0,242,0,0,0,0,463,0,0,0,0,220,0,1,70,0,210,0,1,104,0,427,0,1,97,0,605,0,0,0,0,502,0,0,
0,0,467,0,1,102,0,625,0,0,0,0,624,0,1,87,0,333,0,1,109,0,210,0,0,0,0,306,0,1,105,0,27,0,0,0,0,135,0,1,75,0,77,0,1,115,0,331,0,0,0,0,237,0,1,70,2,458,0,2,130,1,282,0,2,129,1,141,0,1,108,0,527,0,1,108,0,565,0,2,129,2,603,0,2,128,2,561,0,0,
0,0,278,0,0,0,0,211,0,1,86,2,388,0,1,102,0,253,0,0,0,0,71,0,0,0,0,587,0,1,71,0,279,0,0,0,0,445,0,2,130,1,333,0,1,98,0,522,0,1,97,0,99,0,1,89,0,61,0,1,108,2,471,0,1,111,0,604,0,1,91,0,184,0,2,134,2,440,0,1,72,0,463,0,0,0,0,352,0,0,0,0,97,
0,1,86,0,5,0,1,82,0,443,0,0,0,0,165,0,1,87,1,248,0,1,97,0,80,0,1,87,0,462,0,1,90,0,59,0,2,141,1,456,0,0,0,0,119,0,1,81,1,552,0,1,90,0,498,0,1,85,2,529,0,1,89,0,523,0,1,76,0,524,0,0,0,0,127,0,1,70,0,27,0,1,70,0,286,0,0,0,0,454,0,1,96,0,
194,0,0,0,0,400,0,0,0,0,303,0,0,0,0,132,0,0,0,0,12,0,1,115,0,585,0,1,78,0,374,0,1,70,0,438,0,2,142,1,303,0,1,83,0,144,0,0,0,0,256,0,1,96,1,287,0,1,85,0,151,0,1,113,0,127,0,1,70,2,551,0,1,76,0,370,0,1,100,0,135,0,1,70,0,610,0,1,78,0,355,
0,1,79,0,313,0,1,77,1,617,0,1,83,0,380,0,1,78,2,387,0,0,0,0,280,0,2,131,1,514,0,1,113,0,171,0,2,127,2,410,0,1,75,1,596,0,1,112,0,473,0,1,82,0,397,0,0,0,0,27,0,0,0,0,369,0,1,79,0,569,0,1,70,0,315,0,1,71,0,608,0,0,0,0,472,0,0,0,0,39,0,1,
103,0,104,0,0,0,0,226,0,0,0,0,482,0,1,113,1,549,0,1,104,0,501,0,1,94,1,67,0,2,136,1,467,0,1,81,0,432,0,1,114,1,27,0,0,0,0,627,0,1,78,0,566,0,1,78,0,248,0,1,96,1,291,0,1,112,0,32,0,1,95,0,279,0,1,104,0,44,0,1,101,0,405,0,2,136,2,343,0,0,
0,0,311,0,1,77,0,231,0,0,0,0,282,0,0,0,0,514,0,1,90,0,100,0,1,82,0,77,0,1,70,2,322,0,1,71,2,214,0,1,114,0,379,0,1,90,0,415,0,0,0,0,79,0,1,70,0,530,0,1,74,0,460,0,0,0,0,115,0,2,144,2,179,0,0,0,0,214,0,1,85,0,160,0,1,70,0,374,0,1,113,0,
408,0,0,0,0,478,0,1,95,0,163,0,1,86,0,330,0,1,102,1,101,0,0,0,0,68,0,1,84,0,3,0,1,98,0,254,0,1,93,0,240,0,1,73,0,302,0,1,83,1,139,0,1,91,0,373,0,1,104,0,211,0,1,70,0,27,0,1,104,0,574,0,1,97,0,133,0,2,125,1,78,0,1,98,0,227,0,1,81,1,428,0,
0,0,0,6,0,0,0,0,613,0,1,100,2,252,0,1,107,0,154,0,1,106,0,301,0,2,131,2,488,0,1,84,0,186,0,1,94,0,206,0,2,147,2,292,0,1,97,0,396,0,0,0,0,364,0,1,84,0,475,0,0,0,0,509,0,2,143,2,162,0,1,99,0,573,0,2,134,2,315,0,1,109,0,467,0,2,126,2,243,0,
0,0,0,5,0,1,93,0,162,0,0,0,0,419,0,1,72,0,30,0,1,108,0,47,0,1,70,0,214,0,0,0,0,262,0,0,0,0,616,0,0,0,0,39,0,1,102,0,259,0,1,75,0,136,0,1,96,0,170,0,1,70,0,391,0,2,127,1,129,0,1,80,0,330,0,1,111,0,467,0,2,144,2,42,0,2,129,1,253,0,1,113,0,
512,0,0,0,0,284,0,0,0,0,567,0,1,70,0,333,0,1,86,1,186,0,0,0,0,99,0,2,137,2,215,0,2,143,2,122,0,1,70,1,91,0,2,129,2,88,0,0,0,0,25,0,1,111,1,451,0,0,0,0,463,0,0,0,0,531,0,1,88,0,567,0,1,86,0,445,0,0,0,0,161,0,1,70,2,121,0,2,131,1,286,0,1,
111,0,142,0,1,97,0,556,0,0,0,0,206,0,1,96,0,504,0,1,76,0,92,0,1,113,0,547,0,0,0,0,524,0,1,70,1,285,0,1,79,0,44,0,1,113,0,44,0,1,88,1,439,0,1,74,0,196,0,0,0,0,13,0,1,83,1,55,0,1,97,0,225,0,0,0,0,387,0,1,70,0,177,0,1,74,0,484,0,0,0,0,151,
0,1,70,0,445,0,1,94,1,364,0,1,76,0,439,0,1,103,0,461,0,1,85,0,376,0,0,0,0,538,0,1,99,0,212,0,0,0,0,228,0,2,141,1,332,0,1,94,0,397,0,2,125,2,432,0,1,109,0,608,0,1,86,0,134,0,1,99,1,108,0,1,71,2,270,0,1,75,1,64,0,2,128,1,69,0,1,92,0,119,0,
0,0,0,592,0,1,74,0,503,0,1,95,0,505,0,1,112,0,10,0,0,0,0,40,0,1,107,1,216,0,1,76,1,490,0,0,0,0,100,0,1,91,0,143,0,1,73,0,150,0,2,140,1,420,0,1,92,2,241,0,1,70,1,23,0,1,112,0,285,0,1,74,0,557,0,1,113,0,187,0,1,70,0,605,0,1,76,0,445,0,1,
108,0,328,0,0,0,0,357,0,1,102,0,543,0,1,93,0,20,0,1,83,0,14,0,1,94,0,175,0,1,107,0,349,0,0,0,0,382,0,1,80,2,343,0,1,102,0,118,0,1,74,0,432,0,1,114,0,84,0,1,81,1,386,0,1,91,0,400,0,0,0,0,183,0,1,70,0,299,0,0,0,0,495,0,1,89,0,414,0,1,110,
1,393,0,1,88,0,304,0,1,97,0,555,0,1,74,1,80,0,0,0,0,260,0,0,0,0,619,0,1,79,1,552,0,0,0,0,349,0,2,139,1,581,0,2,126,2,623,0,0,0,0,49,0,1,109,1,457,0,1,83,0,93,0,1,106,0,279,0,1,81,1,89,0,1,112,0,41,0,1,99,0,210,0,1,90,0,94,0,1,105,0,357,
0,2,144,2,190,0,1,82,0,76,0,1,109,0,210,0,1,89,1,463,0,2,128,1,480,0,0,0,0,353,0,1,89,0,168,0,0,0,0,81,0,1,78,0,171,0,0,0,0,175,0,1,103,0,192,0,1,102,1,44,0,0,0,0,453,0,1,87,0,280,0,0,0,0,544,0,1,70,0,218,0,1,89,0,333,0,1,70,0,596,0,0,0,
0,134,0,1,108,1,110,0,1,70,2,195,0,2,146,2,383,0,1,109,0,577,0,0,0,0,301,0,1,70,1,15,0,2,127,1,277,0,1,96,0,336,0,1,70,0,489,0,0,0,0,76,0,1,103,0,398,0,2,142,2,367,0,2,129,2,312,0,2,133,2,624,0,2,147,1,628,0,0,0,0,614,0,1,109,0,379,0,1,
91,0,475,0,1,86,0,81,0,0,0,0,452,0,1,101,0,301,0,1,111,2,284,0,1,94,0,18,0,0,0,0,364,0,0,0,0,325,0,0,0,0,18,0,1,100,0,301,0,1,113,0,125,0,0,0,0,237,0,1,76,0,266,0,1,115,1,31,0,1,86,0,498,0,0,0,0,508,0,2,126,2,136,0,1,93,0,359,0,1,114,0,
58,0,1,113,1,92,0,1,88,0,541,0,1,115,0,519,0,1,115,0,302,0,1,96,0,405,0,1,74,0,374,0,2,130,2,205,0,0,0,0,606,0,1,107,0,350,0,1,81,1,507,0,1,85,0,75,0,0,0,0,70,0,1,75,0,300,0,1,91,2,524,0,0,0,0,63,0,2,132,1,564,0,1,86,1,135,0,0,0,0,392,0,
1,93,1,625,0,0,0,0,372,0,0,0,0,195,0,1,103,0,105,0,1,113,2,348,0,1,112,0,293,0,2,148,2,208,0,0,0,0,319,0,1,70,2,433,0,0,0,0,130,0,1,73,1,146,0,1,109,0,581,0,1,100,1,246,0,1,101,1,517,0,2,130,1,358,0,1,80,1,299,0,0,0,0,35,0,1,89,0,444,0,
1,93,0,122,0,1,70,0,561,0,1,105,1,566,0,1,98,0,566,0,0,0,0,165,0,1,80,0,78,0,1,94,0,202,0,2,145,2,62,0,2,147,2,240,0,0,0,0,329,0,2,147,2,168,0,1,109,1,454,0,1,108,0,458,0,0,0,0,105,0,2,135,1,340,0,1,105,0,16,0,1,108,1,530,0,2,133,2,152,
0,1,71,0,5,0,0,0,0,571,0,0,0,0,461,0,1,70,2,34,0,1,78,0,448,0,1,70,0,252,0,0,0,0,257,0,1,70,0,94,0,1,114,0,365,0,1,82,0,571,0,0,0,0,211,0,0,0,0,309,0,1,70,0,464,0,0,0,0,35,0,1,70,2,377,0,2,148,2,155,0,0,0,0,282,0,1,70,0,576,0,1,93,0,525,
0,1,87,0,242,0,2,144,2,14,0,1,107,0,439,0,0,0,0,109,0,1,90,0,159,0,0,0,0,552,0,1,70,2,142,0,1,70,0,111,0,1,93,0,95,0,1,82,0,508,0,1,95,0,487,0,0,0,0,268,0,1,70,0,231,0,0,0,0,347,0,1,81,0,530,0,2,150,2,490,0,1,99,0,516,0,1,106,0,302,0,1,
87,0,568,0,1,95,0,196,0,1,110,0,65,0,0,0,0,261,0,0,0,0,466,0,0,0,0,103,0,2,129,2,570,0,0,0,0,590,0,1,70,0,158,0,1,73,0,130,0,1,73,0,504,0,2,128,1,305,0,1,73,0,485,0,1,86,0,154,0,0,0,0,586,0,2,125,1,605,0,1,91,0,618,0,1,71,0,37,0,1,71,0,
511,0,1,95,0,572,0,1,100,1,386,0,1,88,0,369,0,1,82,0,483,0,0,0,0,462,0,1,96,0,343,0,1,82,0,522,0,1,101,0,573,0,0,0,0,392,0,1,103,0,129,0,2,137,1,264,0,1,111,0,84,0,0,0,0,553,0,0,0,0,44,0,1,99,0,545,0,1,102,1,378,0,1,90,0,553,0,1,96,0,
486,0,1,96,0,460,0,1,104,0,155,0,0,0,0,523,0,1,70,0,450,0,1,81,0,398,0,1,98,0,196,0,0,0,0,426,0,1,89,0,288,0,2,126,2,535,0,1,70,1,499,0,1,81,0,365,0,0,0,0,147,0,1,76,0,186,0,1,85,0,308,0,1,84,0,239,0,1,89,0,555,0,1,70,1,277,0,0,0,0,469,
0,1,70,2,557,0,0,0,0,140,0,1,99,0,30,0,0,0,0,4,0,1,88,1,388,0,1,100,0,273,0,1,70,0,464,0,0,0,0,583,0,0,0,0,563,0,1,70,0,73,0,1,70,1,322,0,0,0,0,78,0,0,0,0,55,0,0,0,0,468,0,1,73,0,386,0,1,79,0,590,0,1,111,0,356,0,1,112,0,92,0,2,134,1,531,
0,2,129,2,38,0,1,76,0,626,0,0,0,0,597,0,1,82,0,135,0,0,0,0,119,0,1,94,0,79,0,1,86,0,455,0,1,104,0,246,0,1,94,1,299,0,0,0,0,87,0,1,75,0,509,0,1,70,1,253,0,0,0,0,57,0,1,112,0,42,0,1,89,0,183,0,1,74,0,204,0,2,146,2,85,0,1,71,0,294,0,0,0,0,
206,0,2,131,2,68,0,1,89,0,122,0,0,0,0,347,0,1,72,0,186,0,0,0,0,71,0,2,147,1,408,0,1,95,0,334,0,0,0,0,480,0,1,96,2,224,0,1,71,0,414,0,1,103,0,246,0,1,70,0,531,0,0,0,0,140,0,0,0,0,425,0,2,138,2,86,0,2,150,2,247,0,1,87,0,227,0,1,84,1,154,0,
1,81,0,12,0,0,0,0,99,0,1,79,0,115,0,1,73,0,292,0,2,127,1,271,0,1,77,0,508,0,1,77,1,404,0,1,71,0,18,0,0,0,0,348,0,2,137,2,120,0,0,0,0,94,0,1,70,1,341,0,1,76,0,129,0,1,103,0,444,0,0,0,0,404,0,1,85,0,332,0,2,137,1,472,0,1,74,0,480,0,2,139,
2,607,0,1,79,0,109,0,2,126,2,283,0,0,0,0,509,0,1,114,0,263,0,0,0,0,309,0,1,81,0,152,0,2,147,2,16,0,1,106,0,164,0,1,84,0,401,0,0,0,0,492,0,1,73,1,47,0,1,80,0,473,0,1,70,0,152,0,1,112,0,357,0,1,105,0,73,0,1,111,0,298,0,2,138,1,517,0,1,89,
0,124,0,1,112,0,276,0,1,104,0,270,0,1,96,0,230,0,2,126,2,99,0,1,112,0,239,0,1,107,0,469,0,0,0,0,524,0,1,89,0,566,0,0,0,0,359,0,1,70,0,246,0,2,129,1,155,0,1,92,2,189,0,0,0,0,134,0,1,104,0,39,0,1,97,0,402,0,1,70,0,21,0,1,97,0,503,0,2,137,
2,548,0,1,70,2,596,0,2,146,2,159,0,1,70,0,48,0,0,0,0,148,0,1,94,0,255,0,1,100,0,464,0,1,89,0,281,0,1,104,0,474,0,1,101,1,467,0,1,89,0,561,0,0,0,0,173,0,1,91,0,224,0,0,0,0,38,0,1,80,2,620,0,2,145,2,418,0,1,75,1,41,0,0,0,0,386,0,1,104,0,
521,0,1,82,0,17,0,0,0,0,261,0,1,75,2,561,0,2,130,2,84,0,1,112,0,21,0,0,0,0,582,0,1,75,1,108,0,1,104,1,434,0,1,115,0,532,0,1,107,0,449,0,0,0,0,368,0,2,138,2,113,0,1,70,2,293,0,0,0,0,520,0,1,97,0,299,0,2,137,2,45,0,0,0,0,220,0,2,140,2,222,
0,1,89,0,173,0,1,97,1,115,0,1,89,0,289,0,1,112,0,573,0,2,145,2,359,0,1,114,0,42,0,0,0,0,314,0,1,81,0,362,0,2,127,2,485,0,1,91,0,146,0,1,96,2,101,0,0,0,0,57,0,2,135,2,62,0,1,105,0,90,0,1,93,2,455,0,0,0,0,627,0,1,97,0,65,0,1,77,0,146,0,0,
0,0,137,0,1,113,1,483,0,1,115,0,583,0,1,110,0,619,0,1,81,0,399,0,1,103,0,76,0,0,0,0,474,0,1,79,0,6,0,1,100,0,393,0,0,0,0,486,0,0,0,0,425,0,1,70,0,361,0,0,0,0,260,0,1,72,0,498,0,1,106,1,47,0,1,87,0,520,0,0,0,0,286,0,1,73,2,44,0,0,0,0,464,
0,0,0,0,8,0,1,70,0,27,0,1,87,0,602,0,0,0,0,127,0,1,80,0,399,0,1,74,0,270,0,1,92,0,500,0,2,149,1,192,0,1,70,1,80,0,2,132,2,195,0,1,70,0,627,0,1,85,0,15,0,0,0,0,509,0,1,70,0,105,0,1,91,0,175,0,0,0,0,17,0,0,0,0,564,0,0,0,0,311,0,1,87,0,12,
0,0,0,0,114,0,1,87,2,53,0,1,85,0,325,0,1,101,0,274,0,1,70,1,471,0,0,0,0,264,0,0,0,0,590,0,1,76,0,453,0,1,113,0,297,0,1,75,2,602,0,0,0,0,426,0,1,88,0,405,0,1,105,0,565,0,2,132,2,276,0,0,0,0,87,0,1,80,0,354,0,2,134,2,277,0,0,0,0,43,0,2,
137,2,28,0,1,75,0,19,0,1,115,0,341,0,0,0,0,320,0,2,132,2,34,0,1,95,0,586,0,1,101,1,259,0,1,89,1,364,0,1,92,1,464,0,1,81,0,501,0,0,0,0,310,0,1,82,2,499,0,1,115,0,473,0,2,127,2,464,0,2,137,2,294,0,1,88,0,153,0,1,106,0,12,0,0,0,0,393,0,0,0,
0,480,0,1,100,0,53,0,1,101,2,56,0,1,110,0,361,0,1,81,0,400,0,0,0,0,464,0,1,70,0,329,0,1,79,0,42,0,2,136,1,464,0,1,107,0,550,0,2,136,1,460,0,1,109,0,122,0,1,97,0,164,0,0,0,0,479,0,1,70,2,409,0,1,102,0,202,0,1,114,2,147,0,0,0,0,150,0,1,70,
0,594,0,1,95,0,554,0,1,92,0,317,0,1,87,0,178,0,0,0,0,61,0,2,147,2,432,0,1,70,0,305,0,0,0,0,609,0,1,70,0,468,0,1,90,1,396,0,0,0,0,270,0,2,148,2,18,0,1,70,0,429,0,1,83,0,528,0,1,105,0,279,0,1,89,0,252,0,0,0,0,167,0,1,72,2,450,0,2,143,2,
509,0,2,137,1,176,0,1,102,0,474,0,1,79,1,472,0,1,99,0,602,0,1,100,1,530,0,1,73,0,501,0,0,0,0,623,0,1,74,1,538,0,1,70,0,77,0,0,0,0,224,0,0,0,0,526,0,0,0,0,39,0,1,100,0,38,0,0,0,0,341,0,1,74,2,535,0,1,99,2,432,0,2,128,2,268,0,1,81,0,92,0,
1,75,0,25,0,1,107,0,452,0,1,108,2,37,0,1,94,0,348,0,1,109,0,123,0,1,89,0,534,0,2,137,2,131,0,0,0,0,14,0,1,70,0,561,0,1,107,0,196,0,1,98,0,152,0,0,0,0,392,0,1,79,0,624,0,1,97,0,346,0,0,0,0,54,0,1,71,0,504,0,1,85,0,337,0,2,148,1,486,0,2,
129,1,143,0,1,75,0,30,0,0,0,0,155,0,1,88,0,384,0,1,102,0,473,0,0,0,0,344,0,0,0,0,420,0,1,70,0,491,0,1,70,1,588,0,0,0,0,182,0,1,80,0,497,0,1,77,2,104,0,0,0,0,174,0,1,92,0,385,0,1,84,2,566,0,1,91,2,619,0,1,114,0,116,0,1,82,2,577,0,2,140,1,
32,0,1,112,0,288,0,1,94,0,203,0,0,0,0,142,0,1,114,1,466,0,1,100,0,380,0,1,70,0,430,0,1,71,0,424,0,1,109,0,28,0,0,0,0,286,0,0,0,0,411,0,1,83,0,29,0,1,103,2,406,0,1,103,0,416,0,1,78,0,17,0,0,0,0,316,0,1,92,2,344,0,1,100,0,316,0,1,92,0,198,
0,0,0,0,65,0,1,74,0,335,0,1,91,0,157,0,0,0,0,201,0,1,82,0,575,0,1,76,0,380,0,1,70,2,186,0,0,0,0,514,0,1,70,0,167,0,0,0,0,297,0,1,85,0,76,0,1,109,0,556,0,1,86,0,119,0,0,0,0,200,0,1,70,0,417,0,1,100,0,313,0,1,76,0,617,0,1,85,0,254,0,1,77,
1,481,0,0,0,0,608,0,0,0,0,274,0,1,70,1,614,0,1,88,0,551,0,1,86,2,191,0,0,0,0,536,0,0,0,0,419,0,1,92,0,351,0,0,0,0,460,0,1,70,0,351,0,0,0,0,405,0,2,135,1,121,0,1,109,2,604,0,1,81,0,348,0,1,71,0,46,0,1,101,0,483,0,1,96,0,292,0,0,0,0,625,0,
1,91,0,551,0,1,70,0,151,0,1,77,0,368,0,0,0,0,139,0,1,70,0,81,0,1,70,0,137,0,0,0,0,249,0,2,132,2,131,0,0,0,0,137,0,1,104,0,270,0,1,71,0,330,0,1,75,0,206,0,1,79,1,331,0,0,0,0,397,0,1,90,0,371,0,0,0,0,102,0,2,147,1,277,0,1,70,1,336,0,1,92,
0,3,0,0,0,0,503,0,1,70,0,622,0,0,0,0,574,0,2,135,1,16,0,1,70,0,56,0,2,146,2,255,0,0,0,0,110,0,1,73,0,332,0,1,106,0,620,0,2,133,1,547,0,1,104,0,98,0,0,0,0,320,0,1,70,0,31,0,1,78,0,430,0,0,0,0,115,0,1,97,0,514,0,1,92,0,365,0,1,91,0,14,0,1,
96,0,389,0,0,0,0,293,0,1,111,0,526,0,2,130,2,461,0,0,0,0,497,0,0,0,0,557,0,1,79,0,71,0,1,104,0,477,0,1,101,0,531,0,0,0,0,121,0,1,70,1,407,0,0,0,0,279,0,0,0,0,129,0,2,144,2,358,0,1,70,0,84,0,1,81,0,290,0,1,70,0,227,0,1,75,1,482,0,1,87,0,
604,0,1,115,0,552,0,1,115,0,115,0,1,95,0,340,0,0,0,0,158,0,1,110,0,412,0,0,0,0,99,0,1,70,2,284,0,0,0,0,250,0,1,86,0,613,0,1,113,0,7,0,0,0,0,245,0,0,0,0,182,0,2,138,1,585,0,0,0,0,549,0,2,140,2,504,0,1,95,0,417,0,0,0,0,51,0,1,79,1,605,0,0,
0,0,235,0,1,101,0,8,0,1,101,0,548,0,1,93,0,418,0,1,95,0,61,0,2,140,2,179,0,0,0,0,193,0,1,104,1,414,0,1,70,2,175,0,1,91,0,461,0,1,75,0,266,0,0,0,0,448,0,1,99,0,316,0,1,80,0,36,0,1,85,0,390,0,1,106,0,502,0,1,78,0,546,0,2,129,2,442,0,2,125,
2,429,0,2,146,2,621,0,1,113,1,339,0,1,78,0,226,0,1,92,0,197,0,1,95,1,575,0,1,70,0,370,0,1,107,1,489,0,0,0,0,98,0,1,70,1,322,0,1,108,0,601,0,0,0,0,567,0,1,93,0,311,0,1,86,0,193,0,1,80,0,482,0,2,126,2,215,0,0,0,0,126,0,0,0,0,525,0,0,0,0,
487,0,1,86,0,70,0,0,0,0,416,0,1,70,0,141,0,1,109,0,344,0,0,0,0,148,0,1,109,0,175,0,1,91,1,283,0,0,0,0,590,0,1,88,0,268,0,1,83,0,134,0,1,78,0,528,0,0,0,0,37,0,1,80,0,585,0,1,80,0,22,0,1,100,0,531,0,1,112,0,324,0,1,113,1,105,0,0,0,0,232,0,
1,97,1,609,0,0,0,0,115,0,1,75,0,472,0,2,126,2,598,0,1,92,0,469,0,1,106,0,164,0,0,0,0,205,0,1,70,0,393,0,1,99,0,187,0,1,94,0,511,0,1,83,0,411,0,1,70,0,308,0,1,105,2,64,0,1,102,0,283,0,1,79,0,79,0,1,109,0,455,0,1,74,0,209,0,1,78,0,391,0,1,
85,1,526,0,2,127,2,522,0,0,0,0,365,0,1,70,0,207,0,1,102,0,494,0,0,0,0,219,0,0,0,0,292,0,1,70,0,323,0,1,104,0,164,0,1,97,0,301,0,1,87,0,428,0,2,131,2,99,0,1,92,0,553,0,1,71,1,341,0,1,98,0,389,0,1,109,0,301,0,2,133,2,583,0,1,70,1,299,0,1,
104,0,543,0,0,0,0,326,0,1,103,0,602,0,0,0,0,271,0,1,70,0,486,0,1,89,0,221,0,1,86,0,351,0,1,87,0,411,0,1,106,0,619,0,0,0,0,138,0,1,78,0,590,0,1,110,0,604,0,1,80,0,88,0,2,131,1,177,0,0,0,0,217,0,1,98,0,156,0,1,110,2,190,0,1,97,0,108,0,1,
106,0,230,0,1,82,0,402,0,1,113,0,103,0,0,0,0,310,0,0,0,0,139,0,1,80,0,147,0,2,138,2,416,0,1,112,0,181,0,1,92,0,587,0,1,111,1,269,0,1,73,0,513,0,1,71,0,187,0,0,0,0,421,0,0,0,0,462,0,1,70,2,169,0,1,76,0,247,0,2,138,2,444,0,0,0,0,141,0,0,0,
0,443,0,1,102,1,533,0,1,74,0,174,0,1,80,0,543,0,0,0,0,89,0,1,77,0,126,0,1,85,1,130,0,2,137,1,317,0,1,91,0,96,0,1,101,1,67,0,1,70,0,501,0,0,0,0,200,0,1,98,0,244,0,0,0,0,167,0,0,0,0,439,0,1,81,0,523,0,1,70,0,6,0,0,0,0,416,0,1,70,0,440,0,2,
127,1,87,0,1,90,0,269,0,1,73,0,458,0,1,112,2,37,0,1,104,0,367,0,2,132,2,367,0,1,101,0,619,0,0,0,0,535,0,1,87,0,518,0,1,75,0,609,0,0,0,0,305,0,0,0,0,244,0,1,71,2,524,0,1,70,0,536,0,0,0,0,551,0,0,0,0,88,0,2,129,2,531,0,1,113,2,22,0,1,105,
0,31,0,1,70,0,237,0,0,0,0,10,0,1,70,0,136,0,1,106,0,151,0,2,144,2,110,0,1,92,0,89,0,1,112,1,581,0,1,102,2,166,0,1,76,0,569,0,1,70,1,83,0,0,0,0,353,0,1,111,0,93,0,1,79,1,258,0,0,0,0,578,0,1,90,1,29,0,0,0,0,264,0,1,70,0,11,0,0,0,0,398,0,1,
96,0,437,0,1,100,0,89,0,0,0,0,356,0,1,104,0,519,0,1,111,0,449,0,1,110,0,27,0,1,87,0,189,0,1,80,0,384,0,1,104,1,555,0,1,96,0,1,0,2,135,2,241,0,0,0,0,168,0,1,101,1,496,0,0,0,0,269,0,0,0,0,337,0,0,0,0,245,0,1,70,0,147,0,0,0,0,193,0,0,0,0,
85,0,1,104,0,166,0,1,102,0,117,0,0,0,0,139,0,1,93,0,411,0,0,0,0,77,0,1,70,1,348,0,1,80,0,526,0,1,103,0,131,0,1,84,0,134,0,0,0,0,119,0,1,97,1,266,0,2,130,2,321,0,1,96,2,560,0,0,0,0,462,0,1,86,0,131,0,1,87,1,371,0,0,0,0,89,0,2,140,1,540,0,
1,76,0,202,0,1,94,0,464,0,1,108,1,617,0,1,70,2,501,0,1,82,0,90,0,0,0,0,132,0,2,136,2,174,0,0,0,0,370,0,1,85,1,383,0,0,0,0,379,0,1,93,0,491,0,1,90,0,477,0,1,79,0,550,0,0,0,0,123,0,0,0,0,538,0,1,70,1,237,0,1,96,0,354,0,1,85,0,605,0,1,77,0,
352,0,1,78,1,204,0,0,0,0,476,0,0,0,0,414,0,1,70,0,410,0,1,97,1,564,0,1,109,0,35,0,1,93,0,248,0,1,89,0,387,0,1,88,0,335,0,2,140,2,32,0,2,131,2,417,0,2,135,2,199,0,1,82,0,116,0,1,83,0,356,0,0,0,0,502,0,0,0,0,73,0,1,97,0,8,0,2,149,2,436,0,
0,0,0,65,0,1,83,1,614,0,0,0,0,327,0,1,98,0,477,0,1,80,0,261,0,1,70,0,141,0,0,0,0,215,0,0,0,0,532,0,0,0,0,308,0,1,81,0,250,0,2,138,2,156,0,0,0,0,285,0,0,0,0,168,0,1,70,0,144,0,1,95,1,179,0,1,90,0,378,0,1,99,0,158,0,1,100,0,597,0,1,70,0,
477,0,2,143,2,369,0,1,73,1,21,0,2,133,2,190,0,2,143,2,625,0,1,113,1,112,0,1,99,0,11,0,1,94,0,533,0,0,0,0,313,0,1,80,0,14,0,1,78,0,516,0,1,103,0,615,0,1,70,0,512,0,1,80,0,294,0,1,74,0,433,0,1,93,0,595,0,0,0,0,22,0,1,89,0,243,0,0,0,0,78,0,
1,102,0,100,0,1,88,0,601,0,1,92,2,151,0,1,88,0,268,0,1,74,1,484,0,1,111,1,328,0,1,75,0,338,0,2,128,1,117,0,1,97,1,357,0,1,80,0,26,0,1,91,0,574,0,1,97,0,562,0,1,96,1,19,0,0,0,0,223,0,1,70,0,10,0,0,0,0,289,0,1,70,0,374,0,2,128,1,270,0,1,
105,2,425,0,1,80,0,395,0,1,97,0,435,0,1,112,1,409,0,1,99,0,394,0,0,0,0,261,
0],
  veins: [{"d":6344,"path":[36928,-17036,2003,36941,-18471,2375,36893,-19931,2641,36830,-21397,2840,36797,-22851,2988,36841,-24274,3091,37006,-25647,3152,37338,-26952,3172,37847,-28137,3152,38512,-29258,3091,39291,-30332,2988,40141,-31378,2840,
41020,-32413,2641,41884,-33453,2375,42691,-34516,2003]},{"d":6089,"path":[-11850,-81618,1922,-10715,-80720,2280,-9543,-79848,2534,-8363,-78983,2726,-7200,-78105,2868,-6083,-77194,2967,-5040,-76230,3025,-4097,-75193,3045,-3291,-74097,
3025,-2581,-72932,2967,-1940,-71716,2868,-1344,-70468,2726,-765,-69208,2534,-177,-67955,2280,446,-66726,1922]},{"d":7149,"path":[-13541,29902,2257,-14262,31158,2677,-15084,32421,2975,-15932,33685,3200,-16729,34946,3367,-17398,36199,3483,
-17864,37439,3552,-18050,38661,3574,-17928,39771,3552,-17566,40865,3483,-17031,41949,3367,-16388,43025,3200,-15701,44099,2975,-15035,45174,2677,-14457,46255,2257]},{"d":5151,"path":[-84795,-46344,1626,-83433,-47698,1928,-82103,-49126,
2144,-80782,-50574,2306,-79444,-51984,2426,-78066,-53300,2510,-76624,-54466,2559,-75093,-55426,2575,-73532,-56116,2559,-71890,-56617,2510,-70189,-56981,2426,-68451,-57260,2306,-66699,-57504,2144,-64954,-57765,1928,-63239,-58095,1626]},
{"d":5670,"path":[78210,81365,1790,79018,79731,2123,79827,78089,2360,80637,76446,2538,81446,74806,2671,82254,73176,2763,83058,71559,2817,83858,69961,2835,84617,68457,2817,85373,66971,2763,86126,65497,2671,86877,64032,2538,87628,62569,
2360,88379,61105,2123,89131,59635,1790]},{"d":6326,"path":[-64805,9170,1997,-63705,9674,2369,-62612,10171,2633,-61520,10666,2832,-60425,11165,2980,-59322,11673,3082,-58207,12195,3143,-57074,12738,3163,-55813,13358,3143,-54531,14003,3082,
-53234,14664,2980,-51928,15337,2832,-50618,16014,2633,-49310,16689,2369,-48010,17355,1997]},{"d":6610,"path":[6673,69941,2087,7415,69995,2475,8192,69985,2751,8978,69960,2959,9747,69966,3113,10471,70052,3220,11124,70267,3284,11679,70658,
3305,12309,71669,3284,12707,73099,3220,12937,74833,3113,13062,76758,2959,13144,78759,2751,13247,80722,2475,13435,82533,2087]},{"d":7967,"path":[62282,-99313,2515,61311,-99436,2983,60361,-99558,3316,59417,-99680,3567,58462,-99802,3753,
57480,-99926,3882,56455,-100053,3958,55370,-100184,3984,53846,-100362,3958,52221,-100546,3882,50522,-100735,3753,48777,-100927,3567,47013,-101120,3316,45259,-101313,2983,43541,-101503,2515]},{"d":7832,"path":[-50395,-88706,2472,-51034,
-89551,2932,-51639,-90432,3260,-52235,-91323,3506,-52848,-92195,3689,-53505,-93022,3816,-54232,-93777,3891,-55054,-94433,3916,-56099,-95024,3891,-57263,-95493,3816,-58512,-95873,3689,-59815,-96198,3506,-61140,-96500,3260,-62453,-96814,
2932,-63724,-97172,2472]},{"d":4229,"path":[84427,-11838,1335,85227,-11909,1583,86025,-11931,1760,86822,-11940,1893,87621,-11974,1992,88421,-12069,2060,89225,-12262,2101,90034,-12588,2114,91225,-13348,2101,92425,-14394,2060,93634,-15647,
1992,94846,-17029,1893,96061,-18464,1760,97275,-19872,1583,98485,-21177,1335]},{"d":7945,"path":[-103014,-9041,2508,-104326,-8204,2975,-105629,-7293,3307,-106929,-6363,3557,-108235,-5470,3742,-109551,-4670,3871,-110884,-4017,3947,
-112242,-3566,3973,-113529,-3362,3947,-114838,-3333,3871,-116161,-3431,3742,-117494,-3608,3557,-118830,-3818,3307,-120165,-4011,2975,-121492,-4141,2508]},{"d":5518,"path":[-23258,80458,1742,-24003,82228,2066,-24667,84138,2297,-25311,
86083,2470,-25996,87959,2599,-26781,89658,2688,-27727,91076,2741,-28895,92107,2759,-30260,92666,2741,-31829,92870,2688,-33546,92815,2599,-35356,92599,2470,-37202,92318,2297,-39030,92069,2066,-40784,91950,1742]},{"d":4123,"path":[-101679,
57072,1301,-100553,57813,1544,-99450,58564,1716,-98352,59316,1846,-97243,60065,1942,-96106,60801,2009,-94924,61520,2048,-93680,62214,2061,-92156,62977,2048,-90551,63707,2009,-88886,64413,1942,-87183,65104,1846,-85466,65789,1716,-83756,
66477,1544,-82076,67177,1301]},{"d":4136,"path":[57258,24277,1306,55906,23920,1549,54567,23492,1721,53231,23046,1852,51888,22636,1948,50530,22315,2015,49147,22137,2055,47729,22156,2068,45982,22483,2055,44186,23089,2015,42354,23900,1948,
40500,24838,1852,38637,25827,1721,36778,26790,1549,34937,27652,1306]},{"d":4432,"path":[-9908,-31776,1399,-10482,-32322,1659,-11057,-32835,1845,-11631,-33339,1984,-12206,-33861,2088,-12780,-34423,2160,-13355,-35052,2202,-13930,-35773,
2216,-14802,-37070,2202,-15674,-38576,2160,-16547,-40235,2088,-17421,-41989,1984,-18294,-43781,1845,-19168,-45554,1659,-20041,-47251,1399]},{"d":6720,"path":[110247,37312,2121,108881,35817,2516,107511,34289,2797,106140,32753,3008,104771,
31233,3165,103406,29755,3274,102048,28343,3339,100700,27022,3360,99554,25976,3339,98415,24997,3274,97281,24066,3165,96150,23166,3008,95020,22278,2797,93890,21384,2516,92757,20466,2121]},{"d":4630,"path":[85630,-58004,1461,87088,-57500,
1733,88664,-57058,1927,90271,-56632,2073,91818,-56175,2181,93216,-55639,2256,94376,-54977,2300,95208,-54142,2315,95614,-53259,2300,95778,-52248,2256,95766,-51144,2181,95643,-49981,2073,95476,-48795,1927,95331,-47621,1733,95274,-46493,
1461]},{"d":7785,"path":[28656,125244,2458,27283,124041,2915,25931,122817,3240,24583,121587,3485,23226,120368,3667,21843,119175,3793,20418,118025,3868,18938,116932,3892,17340,115876,3868,15681,114881,3793,13979,113931,3667,12250,113009,
3485,10510,112099,3240,8775,111183,2915,7062,110244,2458]},{"d":7123,"path":[19983,-123630,2249,18996,-122783,2667,18015,-121933,2965,17036,-121082,3189,16054,-120233,3355,15063,-119387,3470,14061,-118547,3539,13041,-117715,3561,11970,
-116868,3539,10881,-116030,3470,9779,-115197,3355,8668,-114369,3189,7554,-113542,2965,6442,-112714,2667,5336,-111883,
2249]}],
  lines: [{"o":2,"i":90,"p":[-82320,-4398,3090,-80753,-3094,5128,-79161,-2013,7055,-77541,-1327,8816]},{"o":1,"i":82,"p":[-82226,-7075,4736,-80588,-6899,6383,-78946,-6646,8045,-77308,-6292,9721,-75671,-5940,11395,-74031,-5736,13048,-73483,-5723,
13597,-72385,-5796,14697,-70735,-6102,16376,-69084,-6454,18064,-67431,-6705,19737,-65766,-6836,21407,-64097,-6820,23077,-62440,-6588,24751,-60817,-6068,26458,-59226,-5292,28228,-57643,-4454,30020,-56044,-3736,31773,-54415,-3221,33483,
-52764,-2829,35180,-51130,-2210,36932,-49520,-882,39027,-47846,1040,41575,-47262,1671,42435,-46068,2703,44015,-44297,3371,45929,-42613,3147,47633]},{"o":2,"i":1,"p":[-82082,-11284,3284,-80486,-10409,5105,-78895,-9245,7078,-77290,-7876,
9186,-75662,-6666,11216,-74028,-5910,13020,-73483,-5723,13597]},{"o":1,"i":-1,"p":[-81976,-14464,6390,-80350,-13984,8085,-78720,-13528,9778,-77068,-13151,11473,-75402,-12821,13170,-73760,-12457,14852,-72677,-12231,15959,-72133,-12145,
16510,-70468,-12036,18179,-68759,-12052,19888,-67060,-11945,21591,-65398,-11642,23281,-63762,-11200,24977,-62146,-10617,26695,-60539,-9906,28453,-58938,-9111,30241,-57358,-8280,32025,-55776,-7532,33775,-54152,-6950,35501,-52489,-6466,
37234,-50841,-5895,38979,-49250,-5129,40745,-47678,-4282,42531,-46062,-3547,44306,-44404,-2944,46071,-42764,-2319,47827,-41170,-1608,49572,-40644,-1363,50152]},{"o":2,"i":3,"p":[-81849,-18356,4862,-80231,-17575,6660,-78666,-16444,8594,
-77099,-15031,10703,-75450,-13746,12795,-73778,-12762,14736,-72677,-12231,15959]},{"o":1,"i":7,"p":[-81727,-22200,3232,-80022,-21453,5094,-78022,-20932,7163,-75620,-20646,9582,-73313,-20539,11893,-71373,-20450,13836,-69635,-20016,15631,
-69071,-19812,16230]},{"o":2,"i":5,"p":[-78729,-24376,3608,-78597,-22525,5465,-78022,-20932,7163]},{"o":0,"i":-1,"p":[-78080,-27428,4431,-76654,-26327,6233,-75261,-25171,8043,-73880,-23985,9864,-72488,-22769,11711,-71059,-21522,13608,
-69571,-20250,15565,-69071,-19812,16230,-68092,-18907,17564,-66742,-17573,19461,-65455,-16461,21164,-64007,-15617,22842,-62385,-14893,24618,-60753,-14091,26437,-59203,-13175,28238,-57684,-12258,30012,-56110,-11422,31794,-54486,-10694,
33574,-52870,-10090,35299,-51258,-9538,37003,-49677,-8853,38728,-48127,-7996,40499,-46498,-7209,42309,-44768,-6613,44140,-43044,-6051,45954,-42486,-5832,46553,-41405,-5322,47749,-39853,-4408,49550,-39345,-4084,50152]},{"o":2,"i":7,
"p":[-75595,-29622,3579,-75454,-27413,5792,-75261,-25171,8043]},{"o":2,"i":10,"p":[-75204,-32805,2530,-73716,-31705,4381,-72356,-30408,6262,-71060,-28820,8312,-69744,-27089,10487,-68389,-25395,12656,-67082,-23806,14714,-65907,-22374,
16566,-64710,-21139,18287,-63352,-20076,20013,-61848,-19105,21803,-60237,-18275,23617,-58579,-17805,25344,-56813,-17540,27130,-54911,-17023,29103,-53206,-16135,31030,-52211,-15412,32259]},{"o":1,"i":7,"p":[-71821,-34868,4412,-70567,
-33651,6159,-69430,-32360,7880,-68373,-31036,9574,-67327,-29723,11253,-66321,-28357,12950,-65319,-26971,14660,-64217,-25670,16366,-62957,-24469,18107,-61523,-23336,19935,-59951,-22235,21854,-58316,-21159,23811,-56727,-20078,25734,-55287,
-18929,27577,-54022,-17682,29354,-52902,-16343,31099,-52211,-15412,32259,-51883,-14933,32840,-50969,-13411,34616,-50349,-12323,35868,-50012,-11758,36526,-48930,-10023,38570,-47796,-8444,40516,-46498,-7209,42309]},{"o":2,"i":10,
"p":[-68965,-36437,4620,-67727,-35175,6387,-66629,-33824,8129,-65625,-32434,9844,-64680,-31045,11524,-63947,-29556,13186,-63492,-27926,14880,-63098,-26285,16568,-62481,-24741,18234,-61523,-23336,19935]},{"o":1,"i":10,"p":[-65835,-38158,
4786,-64672,-36876,6517,-63650,-35500,8232,-62690,-34096,9932,-61597,-32818,11616,-60369,-31652,13310,-59136,-30487,15006,-57986,-29245,16699,-56952,-27898,18398,-56013,-26461,20114,-55385,-25502,21261,-55055,-25033,21834,-53991,-23690,
23547,-52867,-22404,25256,-51855,-21055,26944,-51234,-19454,28668,-51022,-17572,30565,-50911,-15584,32555,-50636,-13617,34542,-50349,-12323,35868]},{"o":2,"i":12,"p":[-61988,-40280,4653,-61303,-38739,6339,-60588,-37212,8025,-59665,
-35823,9695,-58495,-34604,11386,-57356,-33375,13063,-56584,-31933,14705,-56212,-30251,16431,-56009,-28438,18255,-55696,-26647,20074,-55385,-25502,21261]},{"o":1,"i":7,"p":[-59249,-41794,5671,-58413,-40355,7335,-57537,-38939,8999,-56528,
-37602,10675,-55407,-36330,12371,-54257,-35073,14074,-53183,-33770,15763,-52207,-32410,17438,-51891,-31951,17995,-51268,-31027,19109,-50418,-29595,20775,-49764,-28053,22452,-49263,-26421,24159,-48753,-24790,25868,-48117,-23231,27552,
-47341,-21755,29220,-46471,-20335,30886,-45622,-18903,32551,-44886,-17405,34221,-44263,-15840,35905,-43900,-14108,37680,-44029,-12011,39784,-44294,-9707,42104,-43974,-7714,44138,-42914,-6257,45949,-42486,-5832,46553]},{"o":2,"i":14,
"p":[-55800,-43705,5512,-55126,-42179,7180,-54388,-40685,8847,-53633,-39198,10514,-53106,-37596,12204,-52833,-35858,13963,-52559,-34116,15727,-52081,-32480,17433,-51891,-31951,17995]},{"o":1,"i":-1,"p":[-52883,-45325,7264,-52082,-43856,
8938,-51274,-42395,10607,-50447,-40955,12268,-49574,-39549,13923,-48692,-38151,15576,-47905,-36703,17225,-47287,-35157,18891,-46857,-33500,20603,-46583,-31753,22372,-46374,-29964,24173,-46072,-28215,25949,-45544,-26580,27669,-44822,
-25050,29361,-44038,-23564,31041,-43258,-22094,32705,-42462,-20639,34364,-41690,-19167,36026,-41003,-17649,37693,-40366,-16105,39363,-39731,-14562,41032,-39088,-13014,42708,-38421,-11455,44404,-37830,-9849,46116,-37423,-8173,47841,
-37120,-6466,49575,-37024,-5896,50152]},{"o":2,"i":22,"p":[-49280,-47331,4583,-48821,-45675,6302,-48312,-44066,7990,-47724,-42532,9633,-46928,-41109,11265,-45868,-39783,12964,-44706,-38462,14724,-43730,-37035,16455,-43110,-35451,18159,
-42775,-33746,19898,-42603,-31971,21682,-42483,-30175,23482,-42175,-28439,25246,-41573,-26810,26984,-40849,-25251,28704,-40079,-23751,30390,-39011,-22388,32127,-37462,-21027,34189,-35728,-19418,36555,-34350,-17664,38791,-33627,-15851,
40748,-33469,-15245,41374]},{"o":1,"i":22,"p":[-45978,-49175,3989,-45727,-47423,5759,-45311,-45778,7457,-44593,-44295,9108,-43559,-42945,10811,-43171,-42508,11394,-42382,-41634,12571,-41237,-40284,14342,-40218,-38846,16106,-39427,-37287,
17856,-38872,-35615,19618,-38428,-33884,21406,-37832,-32162,23230,-36808,-30338,25323,-35469,-28360,27712,-34249,-26557,29889,-33566,-24875,31710,-33419,-24314,32290]},{"o":2,"i":18,"p":[-43254,-50698,3048,-43440,-48706,5050,-43772,
-46654,7127,-43858,-44720,9068,-43396,-43037,10820,-43171,-42508,11394]},{"o":2,"i":19,"p":[-40094,-52185,484,-41852,-49470,3719,-43772,-46654,7127]},{"o":2,"i":22,"p":[-36784,-50643,4531,-35287,-49404,6475,-33964,-48083,8345]},{"o":0,
"i":-1,"p":[-33535,-51733,4669,-33714,-49922,6489,-33964,-48083,8345,-34233,-46215,10232,-34477,-44337,12126,-34679,-42469,14005,-34828,-40630,15850,-34913,-38831,17651,-34845,-37066,19418,-34539,-35321,21191,-34136,-33585,22973,-33884,
-31852,24726,-33782,-30124,26456,-33621,-28403,28185,-33412,-26673,29927,-33380,-24912,31691,-33419,-24314,32290,-33529,-23105,33504,-33630,-21263,35349,-33562,-19410,37204,-33440,-17587,39031,-33437,-15822,40796,-33469,-15245,41374,
-33559,-14099,42524,-33724,-12373,44258,-33906,-10627,46014,-34061,-8864,47783,-34179,-7091,49560,-34215,-6500,50152]},{"o":2,"i":29,"p":[-30329,-50590,4159,-29989,-48990,5795,-29578,-47402,7435,-29242,-45804,9069,-29158,-44136,10741,
-29370,-42371,12520,-29791,-40547,14392,-30276,-38728,16275,-30623,-36945,18092,-30729,-35215,19827,-30489,-33579,21485,-29734,-31855,23370,-28781,-29719,25710,-28160,-27494,28023,-28153,-25552,29973,-28385,-24387,31161]},{"o":2,"i":23,
"p":[-26658,-52158,1852,-28222,-49743,4729,-29578,-47402,7435]},{"o":1,"i":29,"p":[-23797,-50579,3413,-23466,-48544,5475,-23163,-46523,7519,-23110,-44594,9451,-23434,-42821,11256,-24023,-41186,12995,-24682,-39613,14701,-25276,-38006,
16414,-25655,-36207,18255,-25638,-34099,20367,-25305,-31858,22633,-25157,-29803,24697,-25558,-28069,26482,-25762,-27529,27060]},{"o":2,"i":25,"p":[-20321,-48571,4008,-21846,-47604,5814,-23163,-46523,7519]},{"o":2,"i":28,"p":[-16828,
-46558,3818,-15951,-44140,6390,-15171,-41781,8875]},{"o":2,"i":29,"p":[-13560,-44680,5559,-14381,-43228,7227,-15171,-41781,8875,-16084,-40413,10522,-17270,-39175,12238,-18470,-37916,13978,-19307,-36441,15679,-19821,-34776,17423,-20361,
-33111,19174,-21162,-31588,20897,-21464,-31100,21471]},{"o":1,"i":-1,"p":[-10383,-42857,5146,-11228,-41415,6817,-12071,-39981,8480,-13019,-38614,10146,-14212,-37377,11866,-15553,-36208,13644,-16816,-34991,15399,-18061,-33761,17149,
-19476,-32608,18975,-20975,-31483,20849,-21464,-31100,21471,-22430,-30321,22711,-23886,-29142,24584,-25315,-27943,26450,-25762,-27529,27060,-26596,-26673,28255,-27713,-25323,30008,-28385,-24387,31161,-28695,-23905,31733,-29464,-22374,
33449,-29803,-21264,34609,-29913,-20682,35202,-30047,-18855,37036,-30099,-17006,38886,-30322,-15235,40672,-30651,-13513,42424,-30815,-11734,44213,-30821,-11122,44824,-30825,-9895,46052,-30969,-8108,47845,-31327,-6412,49579,-31469,-5857,
50152]},{"o":2,"i":29,"p":[-7040,-40944,3975,-8029,-39573,5666,-9015,-38198,7357,-10014,-36832,9050,-11072,-35504,10748,-12243,-34245,12468,-13481,-33025,14206,-14689,-31783,15938,-15910,-30545,17677,-17249,-29378,19455,-18734,-28294,
21293,-20320,-27252,23191,-22007,-26239,25159,-23926,-25321,27286,-25993,-24457,29527,-27853,-23477,31632,-29176,-22226,33461,-29803,-21264,34609]},{"o":2,"i":32,"p":[-3789,-39089,4795,-4797,-37702,6509,-5771,-36293,8222,-6812,-34936,
9932,-7932,-33637,11648,-9106,-32372,13374,-10328,-31137,15111,-11591,-29930,16858,-12887,-28744,18615,-14221,-27581,20385,-15620,-26456,22180,-17064,-25365,23990,-18419,-24223,25763,-19445,-22882,27457,-20057,-21297,29160,-20532,-19638,
30885,-21298,-18157,32558,-22444,-16898,34263]},{"o":2,"i":29,"p":[-650,-37301,4062,-1716,-35938,5793,-2684,-34501,7526,-3659,-33075,9254,-4709,-31699,10985,-5820,-30353,12729,-7025,-29080,14483,-8336,-27897,16249,-9733,-26787,18033,
-11217,-25751,19844,-12701,-24710,21657,-14046,-23553,23432,-15249,-22286,25179,-16414,-21002,26913,-17655,-19789,28649,-19065,-18707,30428,-20696,-17775,32307,-22444,-16898,34263,-24279,-16015,36299,-26268,-15164,38462,-28226,-14257,
40622,-29778,-13119,42553,-30631,-11653,44260,-30821,-11122,44824]},{"o":1,"i":37,"p":[2312,-35617,4960,1326,-34193,6693,444,-32677,8447,-450,-31173,10197,-1483,-29777,11935,-2634,-28444,13695,-3891,-27178,15480,-5258,-26004,17283,-6661,
-24859,19093,-8052,-23701,20904,-9478,-22583,22716,-10952,-21529,24528,-12357,-20434,26310,-13572,-19182,28056,-14634,-17796,29803,-15719,-16426,31550,-16960,-15200,33296,-18284,-14064,35041,-18688,-13659,35613,-19385,-12760,36752,
-20281,-11258,38500,-21343,-9758,40339,-22631,-8372,42233,-23985,-7143,44062]},{"o":2,"i":35,"p":[5617,-33742,2334,5602,-31524,4552,5362,-29441,6650]},{"o":2,"i":33,"p":[9151,-30995,2553,7218,-30261,4621,5362,-29441,6650,3583,-28556,
8638,1910,-27591,10569,355,-26537,12448,-1128,-25433,14297,-2549,-24268,16135,-3939,-23068,17971,-5344,-21891,19804,-6739,-20708,21633,-8110,-19509,23454,-9497,-18354,25259,-10973,-17299,27075,-12629,-16381,28969,-14440,-15550,30962,
-16324,-14763,33003,-18116,-13945,34974,-18688,-13659,35613]},{"o":2,"i":37,"p":[9417,-27885,3482,7920,-27111,5167,6457,-26290,6846,4981,-25449,8544,3464,-24583,10291,1966,-23595,12086,525,-22467,13916,-891,-21287,15759,-2320,-20110,
17611,-3687,-18796,19508,-4787,-17248,21410,-5751,-15594,23325,-6533,-14500,24670,-6977,-13974,25359,-7448,-13473,26046,-7936,-13001,26725,-8435,-12552,27396,-8937,-12114,28063]},{"o":0,"i":-1,"p":[12052,-25689,3030,10410,-24843,4877,
8799,-23956,6716,7233,-22996,8553,5689,-21955,10415,4141,-20874,12303,2585,-19793,14198,1052,-18676,16095,-460,-17518,17999,-1992,-16376,19910,-3038,-15645,21186,-3572,-15295,21824,-4112,-14957,22462,-4658,-14628,23100,-5207,-14307,
23735,-5755,-13988,24369,-6297,-13667,25000,-6834,-13345,25625,-7364,-13024,26245,-7890,-12708,26858,-8413,-12404,27464,-8937,-12114,28063,-9463,-11837,28657,-9991,-11571,29248,-10520,-11308,29839,-11051,-11044,30432,-11583,-10775,31028,
-13185,-9952,32829,-14821,-9224,34620,-16533,-8742,36401,-18378,-8482,38264,-20340,-8247,40241,-22249,-7809,42201,-23985,-7143,44062,-25610,-6352,45869,-27208,-5458,47701,-28760,-4471,49540,-29270,-4132,50152]},{"o":2,"i":37,"p":[12367,
-22525,3812,10958,-21656,5468,9561,-20769,7122,8213,-19778,8796,6910,-18665,10510,5552,-17615,12228,4083,-16738,13939,2595,-15854,15670,2110,-15530,16253,1630,-15197,16838,1151,-14863,17421,671,-14534,18003,186,-14216,18583,-306,-13907,
19164,-807,-13604,19750,-1321,-13302,20346,-1848,-12996,20956,-2388,-12684,21579,-2938,-12370,22212,-3495,-12063,22848,-4059,-11776,23481,-4631,-11520,24108,-5215,-11305,24730,-5818,-11132,25357,-6449,-10997,26003,-7115,-10893,26677,
-7816,-10809,27382,-8541,-10736,28112,-9276,-10665,28849,-9999,-10588,29577,-10695,-10497,30279,-11357,-10387,30949,-11985,-10255,31591,-13185,-9952,32829]},{"o":2,"i":38,"p":[15449,-20128,1400,13689,-19266,3359,11949,-18277,5361,10295,
-16980,7466,8701,-15500,9640,7075,-14179,11737,6522,-13791,12412,5967,-13420,13080,5410,-13065,13740,4853,-12728,14391,4293,-12421,15030,3727,-12159,15653,3153,-11957,16262,2569,-11822,16861,1976,-11755,17458,1373,-11747,18061,765,
-11780,18670,153,-11835,19284,-458,-11892,19898,-1066,-11933,20507,-1670,-11942,21112,-2269,-11915,21711,-2864,-11851,22309,-3455,-11757,22908,-4044,-11642,23507,-4631,-11520,24108]},{"o":2,"i":39,"p":[15671,-16567,1259,13812,-17537,
3357,11949,-18277,5361]},{"o":1,"i":-1,"p":[15587,-13469,4463,13914,-12570,6362,12250,-11729,8226,11131,-11237,9448,10564,-11016,10057,9992,-10808,10665,9415,-10613,11275,8833,-10425,11886,8248,-10243,12499,7661,-10065,13113,7073,-9888,
13727,6484,-9711,14341,5896,-9533,14955,5309,-9352,15570,4723,-9163,16186,4139,-8962,16803,3557,-8744,17425,2977,-8507,18051,2399,-8250,18684,1822,-7977,19323,1245,-7690,19967,668,-7398,20613,92,-7106,21260,-484,-6823,21902,-1059,-6554,
22536,-1633,-6308,23160,-2206,-6090,23773,-2777,-5903,24375,-3349,-5749,24967,-3921,-5628,25552,-4493,-5536,26131,-5066,-5469,26707,-5638,-5420,27282,-6209,-5382,27854,-6779,-5347,28425,-7348,-5312,28995,-7915,-5273,29563,-8481,-5230,
30131,-9046,-5183,30698,-9610,-5136,31264,-10174,-5092,31830,-10739,-5053,32396,-11304,-5024,32962,-11870,-5005,33528,-12438,-4995,34097,-13008,-4993,34666,-13579,-4994,35237,-14152,-4995,35810,-14727,-4991,36385,-15304,-4977,36962,
-17050,-4847,38714,-18816,-4576,40501,-20583,-4183,42311,-22323,-3665,44127,-23466,-3264,45338,-24035,-3056,45944,-25736,-2435,47755,-27434,-1839,49554,-27999,-1644,50152]},{"o":2,"i":41,"p":[15483,-9544,4944,13816,-8760,6786,13264,
-8470,7409,12714,-8170,8036,12162,-7872,8663,11606,-7593,9286,11043,-7350,9899,10472,-7160,10500,9894,-7034,11092,9312,-6976,11677,8726,-6985,12263,8140,-7053,12853,7555,-7170,13449,6973,-7325,14051,6395,-7503,14657,5819,-7689,15261,
5247,-7863,15860,4675,-8008,16450,4104,-8106,17029,3534,-8145,17601,2963,-8125,18172,2392,-8061,18746,1822,-7977,19323]},{"o":2,"i":44,"p":[15372,-5187,5042,14807,-4730,5768,14241,-4244,6515,13672,-3731,7280,13101,-3217,8049,12528,-2733,
8799,11952,-2301,9519,11374,-1918,10212,10796,-1557,10894]},{"o":2,"i":41,"p":[15314,-1907,6354,14749,-1832,6923,14185,-1756,7493,13621,-1682,8062,13057,-1615,8630,12492,-1564,9196,11928,-1535,9762,11362,-1533,10327,10796,-1557,10894,
10229,-1601,11463,9661,-1657,12033,9093,-1716,12605,8525,-1771,13175,7957,-1816,13745,7389,-1850,14314,6822,-1875,14882,6255,-1892,15449,5688,-1907,16016,5121,-1907,16583,4555,-1907,17149,3988,-1907,17716,3421,-1907,18283,2855,-1907,
18849,2288,-1907,19416,1721,-1907,19983,1155,-1907,20549,588,-1907,21116,21,-1907,21683,-546,-1907,22250,-1113,-1907,22817,-1680,-1907,23384,-2247,-1907,23951,-2814,-1907,24518,-3381,-1907,25085,-3948,-1907,25652,-4516,-1907,26220,-5083,
-1907,26787,-5651,-1907,27355,-6219,-1923,27924,-6788,-1940,28493,-7358,-1957,29062,-7927,-1973,29632,-8496,-1987,30201,-9065,-1996,30770,-9633,-1999,31338,-10201,-1994,31907,-10769,-1983,32474,-11336,-1965,33042,-11903,-1942,33609,
-12470,-1918,34177,-13038,-1894,34745,-13606,-1873,35314,-14175,-1862,35883,-14745,-1865,36452,-15315,-1889,37023,-17028,-2128,38754,-18757,-2588,40544,-20520,-3085,42375,-22293,-3296,44164,-23466,-3264,45338]},{"o":0,"i":-1,"p":[15212,
1907,6711,14644,1949,7280,14076,1995,7850,13508,2045,8420,12940,2095,8990,12373,2139,9560,11806,2170,10128,11240,2184,10694,10674,2179,11259,10110,2157,11824,9545,2123,12390,8982,2082,12955,8418,2041,13520,7853,2003,14086,7289,1971,
14651,6724,1946,15216,6159,1925,15782,5594,1907,16347,5028,1907,16913,4462,1907,17479,3896,1907,18045,3330,1907,18611,2764,1907,19177,2198,1907,19743,1632,1907,20310,1066,1907,20876,499,1907,21442,-67,1907,22008,-633,1907,22575,-1199,
1907,23141,-1766,1907,23707,-2332,1907,24274,-2899,1907,24840,-3465,1907,25407,-4032,1907,25973,-4598,1907,26540,-5165,1907,27107,-5732,1907,27673,-6297,1876,28239,-6861,1841,28804,-7425,1802,29370,-7989,1759,29935,-8553,1717,30501,
-9117,1680,31066,-9682,1652,31632,-10248,1638,32198,-10815,1638,32765,-11384,1651,33334,-11953,1675,33904,-12523,1705,34474,-13093,1736,35046,-13664,1768,35617,-14234,1799,36188,-14803,1833,36758,-15373,1873,37330,-17089,2079,39058,
-18832,2435,40837,-20592,2755,42627,-22321,2730,44361,-24000,2316,46092,-25662,1778,47839,-27334,1311,49575,-27894,1167,50152]},{"o":2,"i":45,"p":[15123,5422,5481,14575,4857,6268,14026,4290,7058,13474,3732,7842,12920,3194,8614,12363,
2677,9374,11806,2170,10128]},{"o":2,"i":48,"p":[15048,8904,2666,13313,10432,4979,11546,11665,7134]},{"o":1,"i":52,"p":[14958,13302,3350,13259,12476,5239,11546,11665,7134,10976,11384,7770,10405,11098,8408,9834,10811,9048,9263,10523,9687,
8692,10232,10327,8125,9934,10969,7561,9622,11613,7002,9293,12261,6449,8949,12913,5899,8594,13567,5352,8238,14221,4805,7889,14869,4258,7555,15510,3710,7242,16141,3160,6954,16762,2607,6695,17372,2053,6466,17972,1496,6267,18564,936,6098,
19148,374,5960,19727,-189,5850,20301,-755,5768,20873,-1321,5711,21442,-1889,5674,22010,-2455,5654,22577,-3021,5642,23143,-3585,5634,23707,-4147,5623,24270,-4708,5607,24830,-5266,5583,25390,-5824,5551,25948,-6382,5515,26507,-6940,5480,
27066,-7499,5454,27626,-8062,5447,28189,-8629,5474,28757,-9202,5547,29335,-9782,5672,29927,-10368,5845,30538,-10960,6059,31168,-11561,6297,31815,-12175,6548,32478,-12805,6797,33155,-13457,7031,33848,-14134,7239,34556,-16271,7604,36727,
-18407,7598,38864]},{"o":2,"i":48,"p":[14896,16442,1561,13181,15063,3762,11474,13326,6198,10354,12093,7864,9798,11509,8671,9241,10960,9453,8683,10440,10215,8125,9934,10969]},{"o":2,"i":51,"p":[14200,20125,820,12523,19287,2695,10842,
18436,4580,9239,17339,6524,7714,15977,8569,6156,14652,10616,5614,14273,11276,5061,13941,11922,4498,13660,12551,3929,13431,13165,3355,13250,13766,2780,13111,14358,2203,13006,14944,1626,12923,15527,1051,12845,16108,480,12747,16686,-80,
12598,17267,-628,12365,17862,-1161,12025,18494,-1680,11577,19180,-2190,11046,19916,-2696,10479,20675]},{"o":2,"i":48,"p":[10914,22573,2314,9635,21650,3891,8329,20762,5471,7083,19780,7058,5957,18633,8666,4867,17466,10263,3681,16400,11859,
2778,15736,12979,2291,15410,13566,1786,15084,14167,1270,14753,14780,750,14408,15404,233,14036,16041,-276,13618,16699,-773,13135,17393,-1258,12573,18135,-1735,11932,18934,-2212,11226,19786,-2696,10479,20675,-3192,9722,21581,-3702,8985,
22477,-4224,8292,23345,-4757,7663,24169,-5297,7112,24941,-5844,6644,25661,-6394,6259,26332,-6948,5946,26968,-7505,5686,27583,-8062,5447,28189]},{"o":0,"i":-1,"p":[10594,25628,4539,9068,24661,6346,7552,23655,8165,6038,22597,10012,4541,
21448,11900,3033,20261,13818,1479,19146,15732,-100,18131,17609,-1648,17163,19435,-3131,16156,21228,-4097,15451,22423,-4580,15094,23024,-5066,14738,23626,-5556,14385,24230,-6049,14037,24834,-6546,13692,25438,-7044,13351,26042,-7541,13015,
26642,-8035,12685,27236,-8522,12361,27821,-9003,12046,28396,-9476,11741,28959,-9944,11443,29513,-10407,11151,30061,-10870,10861,30607,-11333,10571,31154,-11802,10281,31705,-12278,9992,32262,-13271,9437,33400,-14887,8714,35171,-16630,
8131,37009,-18407,7598,38864,-20140,7093,40670,-21839,6639,42428,-23526,6143,44187,-25192,5500,45973,-26288,5013,47173,-26833,4765,47771,-28460,4027,49558,-29002,3783,50152]},{"o":2,"i":55,"p":[8186,27286,4857,6782,26550,6442,5379,25716,
8074,3916,24862,9768,2399,23999,11514,883,23056,13299,-613,22036,15110,-2120,21066,16903,-3659,20259,18640,-4170,20017,19206,-5175,19534,20321,-6630,18742,21978,-8045,17837,23657,-9421,16805,25378,-10753,15658,27136,-12148,14703,28831,
-13774,14244,30527,-15774,14047,32537,-17911,13681,34706,-19809,12989,36729,-20399,12719,37379]},{"o":2,"i":53,"p":[7626,31677,2474,6203,30513,4312,4773,29352,6154,3275,28276,7999,1792,27198,9833,431,25781,11801,-895,23900,14103,-2249,
21961,16468,-3682,20452,18552,-4170,20017,19206]},{"o":1,"i":52,"p":[5336,33620,3972,3648,32678,5905,2015,31686,7816,380,30694,9728,-178,30377,10370,-1299,29749,11655,-2907,28754,13547,-4356,27645,15371,-5665,26460,17138,-6856,25212,
18863,-7959,23895,20581,-9057,22536,22329,-10258,21209,24119,-11565,19939,25942,-12863,18650,27771,-14168,17389,29585,-15597,16279,31397,-17104,15256,33217,-18566,14202,35020,-19957,13099,36795,-20399,12719,37379,-21215,11905,38532,
-22199,10457,40285,-23065,8759,42192,-24126,7114,44151,-25387,5778,45991,-26288,5013,47173]},{"o":2,"i":55,"p":[1608,35882,4550,1133,34242,6259,763,32490,8049,101,30879,9796,-178,30377,10370]},{"o":2,"i":63,"p":[-1681,37882,5004,-2744,
36564,6698,-3765,35210,8394,-4709,33801,10090,-5624,32381,11779,-6626,31030,13462,-7799,29806,15158,-9053,28634,16875,-10218,27378,18588,-11286,26031,20308,-12384,24680,22048,-13586,23374,23823,-14840,22085,25622,-16157,20851,27428,
-17846,19908,29369,-19965,19291,31577,-22129,18709,33819,-23920,17852,35810,-25285,16693,37602]},{"o":2,"i":59,"p":[-4323,39492,4751,-5450,38202,6464,-6547,36895,8170,-7607,35569,9868,-8630,34220,11561,-9717,32915,13259,-10983,31730,
14996,-12546,30721,16858,-14448,29897,18932,-16461,29122,21089,-18294,28233,23128,-19996,27261,25087]},{"o":1,"i":63,"p":[-7339,41333,6108,-8437,40031,7811,-9569,38750,9520,-10662,37443,11225,-11642,36062,12918,-12639,34691,14613,-13787,
33415,16331,-15081,32225,18090,-16416,31054,19866,-17652,29818,21614,-18763,28503,23335,-19996,27261,25087,-21455,26165,26913,-22855,25042,28708,-23815,23677,30387,-24320,22054,32089]},{"o":2,"i":63,"p":[-10553,43300,3863,-11472,41889,
5547,-12429,40497,7236,-13412,39119,8929,-14443,37769,10628,-15597,36488,12353,-16946,35322,14138,-18651,34374,16091,-20599,33579,18195,-22502,32723,20283,-24031,31593,22191,-24820,30693,23388]},{"o":2,"i":63,"p":[-14277,45585,3686,
-14746,43911,5425,-15498,42393,7125,-16849,41237,8916,-18755,40435,10986,-20090,39944,12408,-20715,39668,13091,-22231,38591,14961,-23225,37171,16697]},{"o":2,"i":61,"p":[-17219,47394,3596,-17170,45424,5567,-17133,43437,7555,-17643,41751,
9334,-18964,40569,11120,-20090,39944,12408]},{"o":1,"i":-1,"p":[-20527,49432,3992,-21097,47744,5774,-21853,46146,7543,-22518,44548,9275,-22805,42815,11035,-22883,40955,12897,-23019,39058,14799,-23225,37171,16697,-23479,35322,18564,
-23910,33561,20378,-24489,31858,22176,-24820,30693,23388,-24938,30089,24003,-25043,28177,25922,-24854,26156,27952,-24565,24099,30029,-24320,22054,32089,-24309,20108,34037,-24674,18339,35847,-25285,16693,37602,-25952,15092,39337,-26743,
13581,41044,-27746,12202,42750,-28793,10846,44463,-29673,9395,46162,-30361,7838,47865,-30951,6228,49580,-31141,5687,50152]},{"o":2,"i":63,"p":[-23153,51053,2464,-22421,48559,5063,-21853,46146,7543]},{"o":2,"i":63,"p":[-26664,53222,939,
-26739,51234,2928,-26858,49231,4936,-27021,47219,6954,-27036,45191,8983,-26875,43151,11029,-26644,41112,13082,-26463,39102,15100,-26564,37196,17011,-27024,35420,18848,-27588,33673,20684,-27996,31848,22555,-28195,29941,24473,-28191,27989,
26426,-28017,26011,28412,-27746,24001,30440,-27302,21869,32618,-26745,19603,34952,-26388,17381,37203,-26384,15364,39224,-26743,13581,41044]},{"o":2,"i":67,"p":[-30426,53252,2518,-30340,51426,4346,-30387,49607,6166,-30344,47770,8004,
-30267,45908,9868,-30614,44057,11758,-31403,42285,13699,-32156,40580,15565,-32492,38805,17376,-32535,37569,18612]},{"o":0,"i":-1,"p":[-33112,54075,1961,-33206,52193,3845,-33295,50316,5725,-33455,48441,7607,-33651,46564,9494,-33731,44684,
11376,-33628,42798,13266,-33325,40877,15211,-32861,38906,17236,-32535,37569,18612,-32378,36897,19302,-31938,34897,21350,-31622,32972,23301,-31536,31118,25159,-31571,29277,27000,-31497,27413,28866,-31318,25529,30758,-31220,23652,32639,
-31221,21786,34505,-31216,19919,36372,-31221,18050,38241,-31338,16185,40110,-31524,14955,41354,-31650,14345,41977,-32114,12531,43850,-32649,10721,45737,-33223,8912,47635,-33744,7096,49525,-33904,6489,50152]},{"o":2,"i":67,"p":[-36443,
53667,1707,-36603,51787,3594,-36788,49906,5484,-36942,48025,7372,-37009,46145,9253,-37051,44266,11133,-37028,42397,13002,-36793,40550,14866,-36340,38721,16751,-35814,36899,18647,-35374,35076,20523,-35109,33242,22377,-35077,31388,24232,
-35188,29515,26108,-35193,27633,27991,-35046,25755,29875,-34814,23893,31752,-34289,22050,33672,-33347,20155,35789,-32317,18177,38020,-31697,16227,40070,-31524,14955,41354]},{"o":2,"i":70,"p":[-40128,53191,324,-40867,50907,2726,-41847,
48501,5323,-42516,46249,7676,-42684,44879,9057]},{"o":1,"i":67,"p":[-42734,51728,2137,-42976,49729,4151,-43126,47799,6087,-42990,46000,7895,-42684,44879,9057,-42481,44337,9636,-41795,42740,11374,-41157,41121,13115,-40639,39441,14873,
-40196,37720,16650,-39746,35989,18439,-39295,34242,20243,-38919,32446,22078,-38697,30575,23963,-38628,28632,25908,-38624,26654,27885,-38627,24681,29858,-38573,22749,31791,-38387,20890,33661,-37946,19149,35460,-36958,17617,37293,-35392,
16164,39430,-33823,14482,41734,-32907,12607,43831,-32649,10721,45737]},{"o":2,"i":-1,"p":[-46800,49450,4912,-46552,47698,6682,-46272,45960,8443,-45917,44263,10176,-45456,42622,11882,-44905,41009,13586,-44339,39377,15314,-43809,37704,
17068,-43298,36005,18843,-42766,34299,20630,-42207,32588,22430,-41741,30832,24248,-41494,28997,26100,-41443,27090,28008,-41522,25129,29971,-41674,23144,31962,-41793,21185,33924,-41781,19296,35814,-41610,17488,37631,-41266,15765,39389,
-40745,14129,41107,-40073,12569,42805,-39316,11055,44498,-38538,9551,46191,-37765,8042,47887,-37009,6521,49586,-36759,6012,50152]},{"o":2,"i":71,"p":[-50340,47471,5338,-49811,45860,7034,-49299,44232,8740,-48747,42612,10452,-48132,41014,
12164,-47496,39419,13881,-46919,37790,15610,-46372,36144,17344,-45652,34598,19053,-44584,33234,20788,-43301,31961,22595,-42201,30576,24369,-41494,28997,26100]},{"o":2,"i":71,"p":[-53018,45977,5102,-52546,44312,6832,-51949,42705,8547,
-51227,41154,10258,-50461,39624,11969,-49794,38049,13680,-49342,36378,15413,-49029,34639,17179,-48656,32920,18939,-48097,31290,20664,-47117,29884,22387,-45500,28812,24334,-43639,27863,26423,-42259,26663,28265,-41522,25129,29971]},{"o":1,
"i":78,"p":[-56187,44212,4629,-55503,42664,6322,-54615,41220,8019,-53659,39811,9722,-52872,38316,11412,-52357,36684,13126,-52072,34929,14904,-51806,33159,16694,-51554,32018,17864,-51409,31457,18443,-51025,29743,20200,-51031,27812,22136,
-51450,25641,24348,-51776,23503,26513,-51589,21636,28398,-50772,20144,30108,-50423,19695,30676]},{"o":2,"i":76,"p":[-60165,42003,4102,-59347,40544,5775,-58757,38976,7452,-58203,37385,9138,-57124,36058,10863,-55447,35034,12830]},{"o":2,
"i":74,"p":[-62991,40438,3273,-62020,39059,4960,-60901,37774,6666,-59481,36663,8472,-57597,35789,10552,-55447,35034,12830,-53553,34137,14930,-52231,32933,16725,-51554,32018,17864]},{"o":2,"i":74,"p":[-66569,38461,2697,-65366,37208,4435,
-64150,35967,6172,-62900,34756,7912,-61609,33575,9662,-60204,32449,11464,-58372,31533,13517,-56034,30869,15949,-53650,30232,18417,-51893,29263,20439,-51031,27812,22136]},{"o":1,"i":-1,"p":[-70362,36370,4526,-68791,35345,6402,-67320,
34258,8232,-65970,33097,10013,-64719,31870,11765,-63559,30565,13512,-62415,29238,15263,-61239,27930,17022,-60033,26628,18797,-58713,25399,20601,-57172,24343,22471,-55522,23359,24392,-53972,22277,26284,-52506,21122,28150,-50964,20034,
30037,-50423,19695,30676,-49325,19032,31959,-47760,17981,33845,-46427,16785,35638,-45368,15432,37357,-44576,13923,39064,-44358,13389,39640,-43949,12300,40803,-43273,10706,42536,-42447,9206,44249,-41541,7724,45986,-40575,6238,47758,
-39515,4790,49552,-39150,4314,50152]},{"o":2,"i":78,"p":[-73644,34565,2580,-71952,33633,4512,-70346,32661,6390,-68911,31573,8191,-67635,30375,9942,-66521,29046,11678,-65574,27553,13446,-64673,25992,15249,-63649,24500,17059,-62409,23153,
18892,-60969,21940,20776,-59377,20857,22702,-57683,19899,24648,-55948,19008,26598,-54203,18109,28562,-52325,17254,30626,-50196,16535,32874,-48007,15849,35167,-46107,14999,37253,-44741,13825,39060,-44358,13389,39640]},{"o":2,"i":82,
"p":[-76921,32765,1456,-75222,31825,3397,-73577,30892,5289,-72079,29798,7146,-70702,28466,9062,-69437,26906,11071,-68307,25109,13195,-67181,23270,15352,-65977,21561,17443,-64714,20031,19427,-63361,18724,21309,-61895,17629,23141,-60334,
16683,24966,-58706,15821,26808,-57065,14978,28653,-55487,14054,30482,-53985,13014,32309,-52572,11855,34138,-51327,10476,35997,-50167,8828,38013,-48939,7175,40074,-47480,5875,42032,-46412,5177,43308]},{"o":2,"i":80,"p":[-78233,29377,2198,
-76551,28660,4026,-74787,28094,5880,-72979,27672,7737,-71220,27212,9556,-69646,26397,11335,-68307,25109,13195]},{"o":0,"i":-1,"p":[-80531,27239,2392,-78926,26242,4281,-77331,25151,6215,-75816,23831,8226,-74381,22338,10297,-72909,20962,
12312,-71378,19775,14250,-70346,19040,15517,-69828,18681,16147,-68276,17621,18026,-66744,16561,19890,-65205,15548,21733,-63591,14685,23563,-61950,13854,25402,-60908,13215,26625,-60405,12871,27234,-58926,11811,29054,-57431,10780,30870,
-55919,9760,32694,-55411,9421,33305,-54373,8756,34537,-52735,7792,36438,-51612,7162,37726,-51047,6859,38367,-49330,6086,40251,-47575,5532,42092,-46412,5177,43308,-45841,4972,43915,-44187,4179,45751,-42613,3147,47633,-41078,2043,49524,
-40568,1676,50152]},{"o":2,"i":82,"p":[-81404,23994,1977,-79364,24665,4123,-77331,25151,6215]},{"o":2,"i":85,"p":[-83329,21458,0,-81624,19107,2905,-79927,17163,5486]},{"o":2,"i":82,"p":[-83191,18127,2041,-81555,17415,3825,-79927,17163,
5486,-78163,17792,7368,-75980,18779,9765,-73618,19373,12205,-71563,19319,14268,-70346,19040,15517]},{"o":1,"i":82,"p":[-83058,14874,4023,-81412,14084,5849,-79742,13601,7591,-78020,13532,9318,-76263,13663,11079,-74534,13668,12810,-72875,
13442,14484,-71249,13177,16133,-69620,13069,17767,-67975,13263,19425,-66155,13645,21284,-64090,13850,23363,-62109,13597,25364,-60908,13215,26625]},{"o":2,"i":82,"p":[-82884,10550,5234,-81261,10086,6923,-79623,9750,8596,-77930,9718,10292,
-76193,9876,12036,-74464,9960,13768,-72769,9886,15465,-71109,9685,17138,-69477,9347,18804,-67853,8904,20487,-66200,8500,22189,-64514,8252,23894,-62830,8338,25586,-61177,8878,27328,-59526,9549,29110,-57785,9852,30884,-56001,9580,32693,
-55411,9421,33305]},{"o":2,"i":82,"p":[-82747,7050,5519,-81115,6576,7218,-79472,6210,8903,-77792,6110,10587,-76091,6158,12289,-74403,6095,13979,-72743,5828,15661,-71090,5517,17343,-69423,5327,19022,-67750,5177,20702,-66093,4896,22382,
-64451,4509,24069,-62802,4191,25750,-61134,4034,27425,-59466,4143,29100,-57826,4773,30864,-56199,5844,32812,-54521,6836,34765,-52781,7211,36556,-51612,7162,37726]},{"o":2,"i":1,"p":[-82601,3264,6110,-80962,2993,7771,-79320,2689,9442,
-77668,2434,11114,-76008,2216,12787,-74349,1942,14469,-72690,1600,16163,-71030,1315,17848,-69365,1212,19516,-67703,1175,21179,-66047,992,22846,-64394,671,24529,-62742,409,26203,-61094,293,27855,-59450,235,29500,-57806,207,31145,-56158,
271,32794,-54509,271,34444,-52861,-45,36125,-51209,-424,37821,-49553,-103,39531,-47843,1156,41659,-47262,1671,42435]},{"o":1,"i":1,"p":[-82489,254,3618,-80843,-311,5358,-79194,-883,7103,-77541,-1327,8816,-75885,-1631,10499,-74227,-1879,
12176,-72566,-2141,13857,-70901,-2441,15549,-69231,-2787,17254,-67555,-3374,19033,-65860,-4353,20992,-64158,-5413,22998,-62471,-6026,24801,-60817,-6068,
26458]}],
  links: [-72934,-5743,-71585,-12083,14146,17062,327,-62990,-6694,-61610,-10392,24192,27277,323,-52764,-2829,-53600,-6786,35180,36077,357,-81017,-10726,-79808,-13826,4486,8650,370,-72133,-12145,-73227,-12492,16510,15350,387,-64850,-11509,-62385,
-14893,23845,24618,372,-54700,-7126,-54486,-10694,34926,33574,359,-45512,-3338,-45350,-6796,44895,43530,395,-74890,-13384,-74040,-20557,13462,11166,355,-74812,-20591,-74341,-24382,10392,9255,390,-74801,-24778,-71060,-28820,8648,8312,351,
-66742,-17573,-65521,-21940,19461,17147,396,-59203,-13175,-55542,-17238,28238,28437,330,-52333,-9908,-50012,-11758,35867,36526,403,-71491,-29376,-68023,-30599,7608,10134,387,-66290,-22830,-63816,-25260,15971,16940,411,-59687,-18072,
-58863,-21516,24203,23159,345,-66651,-28820,-63772,-29023,12382,13747,380,-56228,-19705,-53241,-22831,26357,24688,401,-48930,-10023,-44096,-15293,38570,36477,325,-64157,-30071,-59952,-31269,12630,13875,378,-63650,-35500,-60005,-36264,
8232,9139,373,-55055,-25033,-55545,-26072,21834,20669,419,-51130,-18851,-47613,-22239,29280,28665,338,-61303,-38739,-57841,-39404,6339,8444,395,-56424,-31394,-53528,-34212,15267,15202,336,-55407,-36330,-53423,-38682,12371,11072,399,
-49263,-26421,-45747,-27111,24159,27101,346,-44456,-16371,-41690,-19167,35341,36026,347,-53872,-39701,-51274,-42395,9958,10607,373,-49276,-39085,-45868,-39783,14475,12964,320,-46661,-32343,-42703,-33160,21777,20489,326,-44822,-25050,
-41093,-25766,29361,28134,327,-40577,-16620,-34042,-17061,38806,39468,385,-48129,-43544,-44593,-44295,8543,9108,348,-42975,-34893,-38872,-35615,18733,19618,398,-41093,-25766,-33958,-25995,28134,30523,366,-42382,-41634,-34784,-41238,
12571,15240,342,-38428,-33884,-34402,-34742,21406,21786,380,-43858,-44720,-34055,-47463,9068,8972,329,-34477,-44337,-29270,-42969,12126,11913,340,-34664,-35901,-30623,-36945,20597,18092,404,-33621,-28403,-28515,-28961,28185,26513,351,
-33517,-18797,-30027,-19473,37819,36417,417,-33845,-11211,-30815,-11734,45426,44213,333,-29333,-46341,-23163,-46523,8524,7519,340,-29791,-40547,-25092,-38553,14392,15837,328,-28781,-29719,-25234,-29194,25710,25311,327,-23106,-45865,
-22742,-46894,8179,6958,327,-25566,-36840,-19821,-34776,17616,17423,385,-14906,-42259,-11228,-41415,8328,6817,411,-19307,-36441,-15988,-35810,15679,14234,350,-12071,-39981,-8358,-39114,8480,6230,371,-16408,-35404,-13889,-32614,14818,
14784,396,-22912,-29929,-18224,-28648,23333,20673,420,-30047,-18855,-23040,-16601,37036,34928,325,-30820,-10508,-26146,-6066,45439,46477,369,-9678,-37285,-7178,-34498,8485,10503,413,-15494,-30953,-11591,-29930,17095,16858,330,-20320,
-27252,-17991,-24618,23191,25181,371,-7178,-34498,-3326,-33543,10503,8679,329,-13326,-28353,-11217,-25751,19203,19844,353,-19689,-22376,-16022,-21426,28018,26336,408,-4352,-32154,-450,-31173,10406,10197,326,-10715,-26090,-8520,-23320,
19238,21507,342,-18102,-19412,-15719,-16426,29234,31550,330,-28810,-13912,-20957,-10251,41300,39714,350,-2634,-28444,1381,-27247,13695,11201,366,-9967,-22227,-6278,-21106,23321,21024,346,-19689,-12271,-18378,-8482,37327,38264,347,1381,
-27247,3972,-24880,11201,9703,352,-3475,-23467,-2792,-19698,17359,18238,323,-9974,-17989,-6533,-14500,25860,24670,403,3972,-24880,7233,-22996,9703,8553,409,-3252,-19262,-2512,-16006,18871,20548,410,7233,-22996,7344,-19041,8553,9935,341,
548,-18292,1151,-14863,16729,17421,396,-14821,-9224,-14727,-4991,34620,36385,356,-23425,-7383,-20583,-4183,43452,42311,355,9105,-20455,10295,-16980,7676,7466,343,671,-14534,2569,-11822,18003,16861,368,-9276,-10665,-7348,-5312,28849,
28995,329,10835,-17448,9992,-10808,6750,10665,347,1976,-11755,668,-7398,17458,20613,342,11693,-11475,10472,-7160,8838,10500,409,-5638,-5420,-6788,-1940,27282,28493,360,-16466,-4906,-15315,-1889,38126,37023,344,14369,-9035,13101,-3217,
6168,8049,364,7555,-7170,6255,-1892,13449,15449,323,13057,-1615,14076,1995,8630,7850,347,5688,-1907,6724,1946,16016,15216,372,-6788,-1940,-5732,1907,28493,27673,412,-17028,-2128,-15943,1925,38754,37902,329,11240,2184,12363,2677,10694,
9374,353,6159,1925,7002,9293,15782,12261,328,-6297,1876,-5266,5583,28239,25390,410,-14803,1833,-16988,7629,36758,37445,364,-24000,2316,-26288,5013,46092,47173,346,7002,9293,7714,15977,12261,8569,399,-755,5768,-2190,11046,20873,19916,397,
-11561,6297,-11802,10281,31815,31705,400,12040,13938,12523,19287,5365,2695,385,7204,15514,6322,19028,9258,8128,326,9200,21354,7552,23655,4417,8165,388,3242,16065,2002,19506,12410,15097,352,-3192,9722,-6546,13692,21581,25438,416,6038,
22597,2907,24292,10012,10927,336,-623,17808,-3659,20259,18223,18640,333,-7044,13351,-9867,16427,26042,25963,363,-14887,8714,-19206,13248,35171,36073,396,-26833,4765,-25835,5391,47771,46583,414,4900,25430,5255,29733,8632,5540,353,-4676,
19777,-8320,23444,19766,21159,329,-11666,14972,-12863,18650,28279,27771,331,6676,30904,3098,32353,3699,6544,362,-11,25197,-2388,29098,12534,12923,378,-739,30063,-4709,33801,11013,10090,386,-7959,23895,-12008,25126,20581,21465,391,-12863,
18650,-17226,20179,27771,28692,339,-19502,13472,-23920,17852,36207,35810,407,-6626,31030,-8979,33776,13462,12126,364,-13175,23805,-18294,28233,23227,23128,419,-6906,36456,-9189,39176,8737,8950,335,-8437,40031,-12105,40959,7811,6672,330,
-15529,31837,-18043,34665,18682,15417,331,-19996,27261,-25049,28830,25087,25268,346,-11472,41889,-15195,42869,5547,6561,361,-16463,35691,-20715,39668,13530,13091,391,-22333,45091,-27051,46545,8702,7628,396,-23741,34137,-26564,37196,
19777,17011,394,-24854,26156,-28088,26673,27952,27746,369,-27057,13109,-31280,16805,41611,39487,339,-26858,49231,-30348,50820,4936,4953,415,-26723,41791,-30614,44057,12398,11758,345,-27747,33076,-31622,32972,21302,23301,401,-27474,22599,
-31215,23029,31868,33261,327,-30344,47770,-33592,47190,8004,8865,370,-33233,51567,-36547,52414,4472,2965,384,-33717,44057,-37038,44892,12003,10507,347,-32078,35558,-35263,34466,20675,21142,365,-31318,25529,-34909,24511,30758,31126,384,
-32839,10118,-32700,11348,46369,45108,414,-37024,45518,-42684,44879,9880,9057,330,-35814,36899,-39442,34828,18647,19639,353,-35213,28261,-38628,28632,27363,25908,371,-32317,18177,-37692,18613,38020,36053,371,-40971,40567,-44525,39925,
13699,14735,370,-39442,34828,-42033,32010,19639,23034,342,-38626,25995,-41484,25787,28545,29312,360,-37692,18613,-41685,18082,36053,37032,331,-46552,47698,-49471,44776,6682,8170,354,-44714,40469,-46919,37790,14159,15610,355,-41674,23144,
-48261,18345,31962,33225,343,-39573,11557,-43273,10706,43934,42536,398,-49984,46399,-52363,43769,6468,7405,334,-47496,39419,-49469,36946,13881,14831,357,-43301,31961,-47835,30787,22595,21232,331,-49469,36946,-51993,34335,14831,15504,408,
-46100,29138,-51031,27812,23651,22136,388,-53968,40285,-58757,38976,9156,7452,337,-51145,27105,-51263,28326,22853,21573,385,-59481,36663,-62045,33966,8472,9077,329,-61164,33188,-65125,32288,10252,11183,339,-68791,35345,-70865,32995,6402,
5773,405,-63180,30121,-65574,27553,14095,13446,333,-54989,23013,-59922,21203,25028,22056,392,-48784,18694,-52979,17525,32596,29918,362,-43949,12300,-49774,8256,40803,38707,320,-40232,5751,-43131,3508,48354,47002,377,-70865,32995,-75222,
31825,5773,3397,336,-64673,25992,-67939,24488,15249,13917,339,-58821,20526,-60334,16683,23349,24966,401,-50196,16535,-54980,13719,32874,31090,406,-74112,31211,-76551,28660,4666,4026,333,-67939,24488,-69828,18681,13917,16147,333,-59797,
16389,-62491,14144,25578,24789,368,-53500,12644,-56424,10100,32919,32085,328,-72382,27536,-76308,24301,8349,7545,397,-77331,25151,-78787,17497,6215,6678,382,-68276,17621,-70705,13115,18026,16679,345,-51047,6859,-52196,7199,38367,37140,
350,-42613,3147,-41697,-1852,47633,48991,413,-76755,18466,-78020,13532,8929,9318,404,-80860,13877,-81802,10237,6438,6361,397,-73974,13612,-72769,9886,13373,15465,398,-64090,13850,-63389,8257,23363,25021,399,-80174,9833,-78916,6146,8040,
9462,351,-68937,9205,-69980,5377,19363,18462,374,-61724,8659,-62802,4191,26738,25750,407,-81659,6731,-80416,2891,6652,8327,360,-70536,5439,-71584,1393,17902,17289,405,-63903,4388,-62742,409,24630,26203,403,-76008,2216,-76989,-1440,12787,
9379,341,-68811,1205,-69788,-2659,20071,16683,333,-59998,253,-58699,-5009,28952,28827,418,-74227,-1879,-72934,-5743,12176,14146,
345],
  cells: [-288,0,44,-79894,-4695,0,-80253,-8492,1,-78218,-7399,1,-73427,-8746,1,-71303,-8848,1,-68595,-9356,1,-66430,-9376,1,-63941,-9172,1,-61059,-7971,1,-58986,-7108,1,-56994,-6351,1,-54402,-5058,1,-52323,-4549,1,-50013,-3296,1,-47997,-1819,1,
-45661,-249,1,-81546,-12870,2,-79316,-11526,2,-77184,-10307,2,-74821,-9519,2,-81044,-16301,3,-78883,-14993,3,-72554,-14076,3,-71548,-15969,3,-69293,-15295,3,-66854,-14320,3,-64824,-13826,3,-62243,-12599,3,-60170,-11657,3,-57848,-10334,3,
-55448,-9246,3,-53224,-8282,3,-51169,-7747,3,-48779,-6498,3,-46729,-5655,3,-44083,-4773,3,-41606,-3711,3,-80295,-19795,4,-78333,-18750,4,-75820,-17843,4,-73347,-16748,4,-79781,-22805,5,-76451,-22809,5,-73610,-22128,5,-76591,-28214,7,
-73937,-27664,7,-72193,-26367,7,-70428,-23976,7,-68686,-22546,7,-66979,-20766,7,-65312,-19029,7,-63104,-17500,7,-61108,-16437,7,-58444,-15588,7,-55918,-14702,7,-54108,-13669,7,-52080,-11923,7,-49919,-10246,7,-40297,-7360,7,-38542,-5518,
7,-72173,-32922,9,-70421,-31033,9,-69074,-28785,9,-67709,-27155,9,-65778,-24943,9,-64034,-23242,9,-62523,-21572,9,-59988,-20268,9,-57943,-19263,9,-55994,-18007,9,-68761,-34218,10,-67319,-32320,10,-65808,-30049,10,-64525,-27841,10,-59997,
-24436,10,-57705,-23724,10,-56066,-22294,10,-53942,-20272,10,-52514,-18720,10,-49293,-13495,10,-47026,-13767,10,-46062,-11503,10,-65575,-35580,11,-64387,-33585,11,-63217,-31836,11,-61573,-29918,11,-60417,-27221,11,-62657,-37404,12,
-61032,-34999,12,-59351,-33039,12,-57985,-31245,12,-53830,-26638,12,-51980,-26145,12,-51062,-23809,12,-49733,-21606,12,-48842,-19250,12,-48245,-16740,12,-60103,-40150,13,-58862,-38155,13,-57587,-35914,13,-55552,-33929,13,-54256,-31966,
13,-53488,-29632,13,-56431,-40248,14,-54809,-38375,14,-53930,-36206,14,-49344,-33053,14,-48531,-30235,14,-47627,-27870,14,-47041,-25944,14,-46160,-23636,14,-44746,-21268,14,-43458,-19064,14,-42714,-16310,14,-42065,-13963,14,-41693,
-11514,14,-41072,-9773,14,-53070,-42341,15,-51923,-40344,15,-51145,-37914,15,-50077,-35510,15,-50563,-44925,16,-49715,-42642,16,-48347,-40158,16,-46822,-38543,16,-45627,-36158,16,-45015,-34015,16,-44373,-31323,16,-44251,-28694,16,-43597,
-26647,16,-42216,-24354,16,-41239,-21830,16,-39703,-20431,16,-38052,-18424,16,-36948,-16277,16,-36155,-13639,16,-36016,-11053,16,-35551,-8634,16,-47473,-47692,17,-46967,-45105,17,-45803,-42518,17,-44254,-40709,17,-42636,-39147,17,-41127,
-36575,17,-40920,-34171,17,-40235,-31750,17,-39599,-29636,17,-38222,-27130,17,-36975,-25012,17,-36114,-22468,17,-35100,-20323,17,-44519,-47262,18,-40889,-43074,18,-38455,-42519,18,-38063,-40384,18,-37142,-37457,18,-36636,-35548,18,
-36267,-32846,18,-35340,-30622,18,-42116,-50164,19,-41714,-47410,19,-38830,-47340,19,-39133,-44667,19,-38832,-48904,20,-34927,-50312,21,-31864,-49893,22,-31690,-47337,22,-31742,-44700,22,-31852,-42616,22,-32517,-39740,22,-32896,-37496,
22,-32576,-35119,22,-32038,-32383,22,-31230,-29864,22,-30966,-27885,22,-30906,-24973,22,-31609,-22712,22,-31728,-20399,22,-31755,-17871,22,-32104,-15299,22,-32009,-13080,22,-32422,-10254,22,-32730,-8016,22,-28574,-50683,23,-26924,-47263,
23,-26255,-45322,23,-26369,-42621,23,-27236,-40306,23,-27755,-38027,23,-28254,-35509,23,-28200,-33228,23,-27600,-30942,23,-26990,-28369,23,-25683,-50287,24,-22199,-49086,25,-20632,-45247,25,-19515,-43352,25,-20143,-41129,25,-21555,
-39426,25,-22622,-36662,25,-23067,-34610,25,-23490,-31901,25,-18606,-46528,26,-12577,-43056,28,-13599,-40839,28,-15383,-38657,28,-16632,-37216,28,-18536,-35041,28,-9614,-40621,29,-10548,-38736,29,-12298,-36504,29,-14267,-35072,29,-15874,
-33108,29,-18082,-31525,29,-19764,-29779,29,-21823,-28372,29,-23753,-27223,29,-26026,-25542,29,-28037,-20711,29,-26033,-18995,29,-27646,-16957,29,-28863,-15194,29,-29946,-11043,29,-28107,-9406,29,-28726,-7240,29,-6134,-38992,30,-7491,
-37124,30,-8905,-35209,30,-10904,-33097,30,-12547,-31709,30,-14283,-29580,30,-16265,-28202,30,-18456,-26569,30,-20280,-25422,30,-22270,-23614,30,-24136,-21644,30,-3032,-37359,31,-4381,-35219,31,-6110,-32941,31,-7411,-31255,31,-9155,
-29492,31,-11312,-27720,31,-13486,-26324,31,-15037,-24746,31,-16991,-23133,31,-18387,-21307,31,-454,-34387,32,-1763,-32391,32,-3326,-30611,32,-5191,-28534,32,-6409,-27017,32,-8518,-25490,32,-10674,-23883,32,-12886,-22213,32,-14495,
-20638,32,-16158,-19069,32,-18294,-16962,32,-20309,-15742,32,-22116,-14147,32,-23788,-12658,32,-25905,-11176,32,3508,-32360,33,2352,-30420,33,698,-28946,33,-1244,-27212,33,-3355,-25688,33,-5388,-23791,33,-6925,-22476,33,-9244,-20586,33,
-10728,-19299,33,-12828,-17797,33,-17619,-12893,33,-17538,-10896,33,-19929,-9386,33,6987,-32026,34,8025,-28713,35,6047,-28087,35,4000,-26676,35,1958,-25479,35,-339,-23653,35,-2372,-22160,35,-4157,-20840,35,-5848,-18582,35,-7465,-16666,
35,-9421,-14977,35,-11184,-13856,35,-13461,-12860,35,-15732,-11731,35,8743,-25949,36,6228,-24354,36,4479,-23189,36,2066,-21631,36,378,-20114,36,-1711,-18542,36,-3548,-16799,36,10474,-22990,37,7981,-21685,37,5812,-20161,37,4211,-19069,37,
1678,-17398,37,82,-15988,37,-2265,-14336,37,-4298,-13185,37,-6736,-11992,37,-12543,-8739,37,-13435,-7313,37,-15876,-6777,37,-18157,-6777,37,-20809,-6268,37,-23488,-5486,37,-25270,-4367,37,-27566,-3413,37,12805,-20532,38,10598,-19250,38,
8823,-18102,38,6747,-16446,38,4702,-14644,38,2491,-13905,38,373,-13116,38,-4682,-8634,38,-7014,-7932,38,-9363,-8068,38,12332,-16608,39,11352,-14392,39,9106,-13351,39,6976,-11811,39,4756,-10941,39,2496,-9959,39,165,-9287,39,-2375,-8885,
39,13920,-15084,40,14230,-10671,41,12305,-9857,41,9800,-8773,41,7586,-8731,41,1921,-5588,41,-105,-4664,41,-2426,-4086,41,-5017,-3502,41,-7470,-3552,41,-9662,-3644,41,-12269,-3621,41,-14756,-3426,41,-17571,-3699,41,-23269,-1497,41,-25004,
-545,41,14811,-7014,42,12901,-5674,42,10194,-4448,42,7920,-4608,42,5531,-4767,42,14113,-3045,43,14889,264,44,12141,505,44,9578,115,44,7170,192,44,4488,15,44,2210,179,44,-2790,206,44,-5151,146,44,-7649,32,44,-10076,-91,44,-12778,-31,44,
-15016,-96,44,-17628,38,44,-20112,55,44,13609,2830,45,12198,3690,45,11807,6156,45,10265,6754,45,7819,5978,45,5313,5166,45,2972,4220,45,328,3856,45,-2074,3560,45,-4606,3660,45,-6610,3540,45,-9515,3681,45,-12103,4005,45,-14428,4684,45,
-16881,4660,45,-19032,4684,45,-21526,4560,45,-23999,4272,45,-26827,3116,45,13853,7191,46,13108,13860,48,8205,11862,48,6588,11868,48,4214,10701,48,2062,9661,48,-259,8923,48,-2484,8134,48,-4660,6790,48,-8292,6913,48,-10410,8287,48,-12979,
8171,48,12993,17508,49,11092,15942,49,9108,14285,49,11733,20821,50,9676,19673,50,7571,18080,50,5852,16478,50,3946,14931,50,1456,13917,50,9277,23210,51,7108,21441,51,5319,20044,51,3172,18419,51,1214,17081,51,-850,15571,51,-2450,14274,51,
-4377,12097,51,-6064,10483,51,7521,25590,52,5199,24025,52,3138,22753,52,1185,21099,52,-810,19895,52,-3346,18521,52,-5109,17254,52,-7300,15679,52,-9274,14335,52,-11483,13028,52,-13654,11880,52,-16295,11243,52,-18565,10483,52,-20589,9141,
52,-22509,7618,52,-26517,5826,52,-28862,6091,52,5757,28033,53,3810,26589,53,1689,25359,53,134,23747,53,-5587,22242,53,-7277,21228,53,-9334,19278,53,-11135,17543,53,-13082,15864,53,-15065,15106,53,6011,32096,54,4121,31185,54,2135,29617,
54,-321,28301,54,-2079,26427,54,-3583,24421,54,2242,33200,55,-1858,31592,55,-3702,30866,55,-5663,29324,55,-7432,27780,55,-8929,25898,55,-10662,23807,55,-12243,21815,55,-13765,20241,55,-16194,18512,55,-18213,17643,55,-20341,16401,55,
-22678,14826,55,-24121,12992,55,-25228,10630,55,-26677,8424,55,-1281,34874,56,-4256,37145,57,-5661,35280,57,-7298,33210,57,-8755,31141,57,-10452,29746,57,-12700,28486,57,-15192,26745,57,-16641,25507,57,-18627,23551,57,-20688,21775,57,
-22195,20402,57,-7176,38792,58,-8956,37035,58,-10279,35305,58,-11724,33247,58,-14086,31469,58,-15862,30353,58,-9514,41286,59,-11338,39526,59,-12485,37423,59,-14222,35708,59,-15782,33868,59,-18362,32477,59,-20254,31381,59,-22016,29241,59,
-23375,27404,59,-12948,43569,60,-13973,41367,60,-15414,39719,60,-17975,38344,60,-19768,36688,60,-21536,35094,60,-16137,44105,61,-21340,40708,61,-19112,48066,62,-19292,44877,62,-20110,42828,62,-22820,47145,63,-24671,47066,63,-25066,44423,
63,-25004,42154,63,-24687,39344,63,-25027,37425,63,-25490,34457,63,-26118,32318,63,-26561,29995,63,-26686,27542,63,-26350,24992,63,-26099,22537,63,-25814,19913,63,-28021,14526,63,-29367,13542,63,-30796,11253,63,-31710,8735,63,-24776,
51028,64,-28621,51508,65,-28509,48860,65,-28474,46728,65,-28739,44404,65,-29135,41385,65,-29260,39332,65,-29849,36549,65,-29733,34240,65,-29943,31904,65,-29901,29065,65,-29839,26732,65,-29371,24086,65,-28964,21579,65,-28702,19150,65,
-28934,17018,65,-31671,50975,66,-32101,48831,66,-32073,46144,66,-32280,43586,66,-34820,53263,67,-34926,50962,67,-35100,48227,67,-35530,45805,67,-35162,43390,67,-35134,40600,67,-34493,38189,67,-33933,35927,67,-33572,33750,67,-33405,31364,
67,-33605,28493,67,-33306,26012,67,-33024,23797,67,-32557,21115,67,-32919,14857,67,-33933,10841,67,-35618,9070,67,-38911,51264,68,-39114,49292,68,-39917,46627,68,-39473,44138,68,-38949,41931,68,-38758,39460,68,-37916,36895,68,-37427,
34186,68,-36981,31928,68,-37031,29653,68,-36976,27071,68,-36821,24127,68,-36441,21667,68,-35560,19759,68,-34351,17715,68,-41619,51041,69,-44692,48772,70,-44482,46346,70,-44275,44134,70,-43258,41562,70,-42614,39353,70,-41818,37155,70,
-41003,34441,70,-40406,32119,70,-39988,29545,70,-40102,26890,70,-40239,24237,70,-40377,21849,70,-39933,19876,70,-39482,16937,70,-37678,14952,70,-36338,12792,70,-48349,47306,71,-47521,44809,71,-46794,42427,71,-46096,39966,71,-45281,38161,
71,-44711,35583,71,-43059,33138,71,-43058,24735,71,-44930,23433,71,-45693,21682,71,-44762,19015,71,-43571,16922,71,-43034,14684,71,-42067,12475,71,-41047,10009,71,-39689,7972,71,-38431,5803,71,-51273,46019,72,-51000,43906,72,-49745,
41610,72,-48840,39033,72,-47983,36734,72,-47234,34304,72,-46008,32101,72,-44658,30196,72,-53856,43555,73,-53048,41681,73,-52016,39374,73,-50832,36945,73,-50436,34235,73,-50128,31959,73,-49288,29823,73,-48688,27367,73,-47315,25247,73,
-56976,40917,74,-55887,38786,74,-54699,36913,74,-52644,34681,74,-52808,30882,74,-52777,27125,74,-53849,24975,74,-52677,22762,74,-60592,39534,75,-59430,37671,75,-63229,37852,76,-61630,35814,76,-59621,34686,76,-57168,33590,76,-54918,32439,
76,-67666,36888,77,-65931,35068,77,-63812,33518,77,-62173,32008,77,-60544,30255,77,-58170,29213,77,-56049,27856,77,-70819,34937,78,-68766,33513,78,-67073,32028,78,-65184,30320,78,-63623,28041,78,-62251,26085,78,-60425,24402,78,-58573,
22595,78,-56472,21471,78,-54144,20213,78,-52135,18845,78,-49575,17667,78,-47712,16626,78,-45071,13278,78,-47075,10885,78,-45855,8781,78,-44508,7185,78,-42269,5232,78,-40907,3851,78,-74362,33195,79,-72232,31712,79,-70456,30501,79,-68374,
28763,79,-66996,26442,79,-65851,24605,79,-64069,22127,79,-62426,20478,79,-60279,19275,79,-58190,17808,79,-56012,16982,79,-53781,15357,79,-51617,14652,79,-49217,13160,79,-76187,30330,80,-74046,29323,80,-71787,28538,80,-69050,24705,80,
-69547,22338,80,-68133,20880,80,-66540,18871,80,-64244,16932,80,-62445,16010,80,-59833,14743,80,-58047,13463,80,-55939,11797,80,-53788,10813,80,-51995,8995,80,-77447,27481,81,-75654,26502,81,-73160,25244,81,-71389,23974,81,-79639,25396,
82,-78077,24348,82,-78470,22102,82,-77175,20650,82,-74226,20502,82,-70941,17983,82,-70498,15717,82,-67927,15182,82,-65424,14387,82,-60522,10710,82,-54560,7691,82,-51882,5054,82,-51122,3015,82,-48369,3155,82,-45901,3804,82,-42825,1610,82,
-81477,22141,83,-82596,19119,84,-81130,15458,85,-78917,15505,85,-76224,16049,85,-73805,16463,85,-82145,12192,86,-79680,11879,86,-77593,11449,86,-74731,11815,86,-72192,11407,86,-69969,11175,86,-67325,10984,86,-64949,10860,86,-80799,8033,
87,-78120,7987,87,-75969,7807,87,-73522,7961,87,-70611,7647,87,-68580,7257,87,-65825,6529,87,-63623,6159,87,-61150,6569,87,-58669,6996,87,-82384,5052,88,-79776,4514,88,-77280,4194,88,-74403,4248,88,-72400,3865,88,-70006,3136,88,-67049,
3330,88,-64762,2514,88,-62418,2436,88,-60018,2350,88,-57171,2539,88,-55024,3541,88,-80032,1006,89,-77720,419,89,-75497,391,89,-73031,-84,89,-70189,-732,89,-68146,-847,89,-65259,-1890,89,-63205,-2812,89,-60720,-3032,89,-57993,-1974,89,
-55633,-1495,89,-53151,-1420,89,-80720,-1514,90,-77148,-4023,90,-74567,-3882,90,-72306,-3817,90,-69758,-4423,90,-67221,-5193,90,-65293,-5922,90,-83819,23277,-1,-83048,1780,-1,-79925,19133,-1,-79049,31023,-1,-78139,-25642,-1,-76619,
-32842,-1,-71976,-18968,-1,-67256,-37822,-1,-64853,-39212,-1,-64636,39948,-1,-62272,41556,-1,-59088,42965,-1,-57559,-43350,-1,-57663,-26497,-1,-54217,-44670,-1,-53461,1433,-1,-50137,24215,-1,-49710,10485,-1,-49602,21756,-1,-47737,19841,
-1,-44714,-50247,-1,-44897,26448,-1,-39349,-53527,-1,-39152,54394,-1,-36631,-45519,-1,-36636,55089,-1,-36127,-47990,-1,-29478,54299,-1,-27867,-53615,-1,-28015,-12825,-1,-25397,-8140,-1,-23072,-19221,-1,-23174,-9734,-1,-21506,24161,-1,
-21323,50673,-1,-17430,-41502,-1,-15006,-45423,-1,-15106,46597,-1,-2959,39383,-1,342,37019,-1,1036,-36960,-1,3968,-35213,-1,7201,3301,-1,8316,28687,-1,9709,31251,-1,10729,-31273,-1,10458,9476,-1,14580,-22449,-1,14343,21806,-1,15218,
-18468,-1,15171,11189,-1,15332,15186,-1,15247,19286,
-1]
},
world: {
  danube: [-608994,18788,-601920,10559,-599304,6904,-592711,138,-590421,-984,-588322,-1090,-586473,-195,-584636,183,-583216,-677,-580520,-3320,-578861,-4189,-573302,-4551,-569286,-3671,-567503,-2818,-564325,-436,-562910,1461,-561075,3035,-557509,
7288,-556643,7573,-555942,6016,-555602,4187,-554076,4245,-551232,5976,-547767,10008,-544690,12026,-539919,11954,-532046,9050,-527896,7870,-522254,7302,-520649,7687,-517699,9716,-515110,12961,-513868,14822,-512972,16929,-510739,20747,
-508393,23839,-507210,24956,-505926,25523,-502523,25901,-497291,24101,-495408,24025,-490329,25459,-484953,28207,-476786,33661,-472252,40043,-469527,42842,-467835,43943,-462637,45651,-458428,46111,-456229,46110,-451938,46750,-449868,
46760,-444673,47923,-443452,48664,-441998,50017,-440668,53581,-439634,55080,-438395,56251,-437050,57109,-429779,58216,-427875,58983,-424858,60496,-422025,62910,-413738,68895,-409735,70489,-404848,71343,-402974,71337,-398993,71751,
-396894,71547,-390372,71492,-386010,71007,-379708,70704,-374094,70695,-370939,70387,-369584,70524,-365553,71824,-364404,72943,-362813,73707,-359943,73987,-358201,73920,-356363,73580,-352551,73422,-350739,73085,-347555,73542,-346018,
74207,-344629,75085,-343359,76075,-341953,76856,-340791,77890,-338965,80296,-337276,84590,-336177,85690,-335073,86310,-333612,86888,-331796,86932,-327867,87599,-320811,87980,-319803,88405,-319348,88935,-320800,91855,-320056,93041,
-317686,95506,-317557,96854,-317999,98255,-317833,99188,-317163,99262,-314535,98817,-309462,96813,-306540,96241,-305022,96481,-302353,97486,-301023,97612,-299677,97427,-298156,97025,-296807,96251,-295134,94929,-295320,93864,-296262,
92758,-296609,91926,-296048,91590,-291574,90965,-288103,90985,-283978,89639,-282899,88946,-282325,88141,-282604,87171,-283301,86151,-283504,85386,-282659,85159,-280685,84976,-281424,83526,-280215,82257,-279169,81732,-278117,81852,
-275773,83064,-274511,83544,-273288,83679,-272087,83584,-270814,83162,-267293,81048,-266562,80138,-266193,78869,-266072,77459,-265742,76121,-265155,75187,-264118,74481,-262783,74153,-261553,74272,-260517,74767,-258400,76302,-257437,
76474,-256290,76440,-255082,76126,-251657,74575,-250870,73832,-248522,70892,-246601,66694,-246684,65295,-248289,62946,-248247,61984,-247512,61618,-243849,61497,-242854,61189,-242239,60444,-241371,57140,-239989,55486,-238792,53804,
-235011,50984,-231658,48998,-230542,48211,-229783,47859,-227992,47595,-225165,46816,-219853,45749,-217604,45517,-215399,44962,-212053,44840,-210994,44646,-208997,44050,-206204,43411,-204626,42749,-202842,42172,-201939,41646,-200395,
40383,-197422,38256,-195742,36392,-194360,35277,-192826,33004,-191114,31336,-190393,30899,-189571,30582,-188689,30359,-186017,30062,-185226,29703,-183127,27877,-180987,26421,-180113,26158,-178269,26174,-177405,26078,-176653,25674,
-176292,25179,-176064,24518,-175760,22886,-175124,21067,-174884,18256,-174493,16788,-174247,16257,-173722,15522,-173141,15019,-172433,14654,-171738,14449,-170935,14374,-167660,14606,-166877,14806,-165408,15519,-164560,15693,-163913,
15597,-160011,13829,-157700,12911,-157065,12754,-156522,12784,-155907,13237,-155448,13921,-154902,14504,-154267,14653,-153884,14352,-152644,11879,-151765,10693,-149724,8736,-147901,7561,-146406,6351,-145856,6016,-145245,5772,-142144,
4874,-141501,4783,-140120,4762,-137969,5026,-137259,5025,-135927,4743,-134253,4220,-133715,3896,-133263,3445,-132195,1767,-130907,277,-128925,-1619,-128533,-1944,-128061,-2214,-127475,-2383,-127066,-2412,-125008,-2181,-123110,-2091,
-118686,-890,-117644,-434,-116812,68,-116368,446,-114909,2044,-113816,3048,-113050,3608,-112585,3857,-112066,4048,-111513,4164,-108888,4281,-107969,4136,-107541,3955,-106764,3377,-106479,3056,-106226,2654,-105485,1220,-105144,778,
-104730,418,-104266,167,-103836,29,-101432,-595,-99558,-879,-99074,-1080,-98620,-1374,-97162,-2593,-96874,-2711,-96470,-2727,-96087,-2615,-95677,-2392,-95407,-2171,-95133,-1854,-94285,-650,-93636,9,-92958,398,-91212,1146,-90463,1355,
-90046,1404,-87738,1349,-86340,1501,-85472,1688,-83955,2121,-82371,2505,-81616,2773,-79947,3566,-78566,4019,-78224,4166,-77912,4341,-77367,4774,-75184,7141,-74727,7689,-74185,8527,-73920,9133,-73820,9459,-73684,10174,-73505,11943,-73254,
13523,-73226,15173,-73119,15943,-73015,16298,-72750,16928,-71811,18690,-71467,19255,-70894,20069,-70441,20626,-69897,21188,-69261,21692,-67968,22566,-66810,23494,-66498,23649,-66194,23737,-65902,23760,-65624,23722,-65358,23627,-65127,
23428,-64783,22832,-64551,22554,-64225,22384,-63828,22362,-63373,22448,-61658,22949,-58643,23657,-57236,23930,-56403,24006,-56121,23994,-55556,23901,-53892,23374,-53337,23260,-52244,23095,-51478,22907,-50054,22387,-47718,21368,-47276,
21224,-46837,21132,-46159,21108,-45453,21188,-44477,21358,-43074,21679,-42168,21828,-41709,21847,-41480,21831,-41251,21795,-40803,21665,-40164,21349,-39759,21088,-39354,20782,-38630,20177,-38174,19764,-36985,18568,-36400,18030,-35832,
17596,-35198,17228,-34748,17016,-34289,16865,-33953,16791,-32872,16631,-32379,16533,-31949,16416,-30996,16114,-30607,16022,-30202,15967,-29782,15958,-29350,15989,-28315,16110,-27713,16133,-27260,16117,-25592,15997,-24696,15973,-23968,
15974,-23264,16000,-22090,16083,-21624,16103,-21153,16102,-20201,16073,-19607,16092,-19021,16173,-17878,16433,-17427,16505,-16866,16542,-15981,16540,-15660,16550,-15246,16593,-14947,16651,-14661,16729,-14298,16857,-13956,17004,-13597,
17176,-13059,17477,-11740,18291,-11469,18441,-11196,18573,-10920,18685,-10642,18773,-10362,18834,-10135,18866,-9586,18908,-8141,18965,-7835,18967,-7551,18947,-7182,18878,-6813,18761,-6550,18638,-6314,18483,-6179,18369,-6011,18203,-5814,
17954,-5316,17220,-4691,16356,-4509,16072,-4340,15766,-4188,15443,-4051,15104,-3583,13784,-3126,12569,-3008,12230,-2899,11883,-2798,11529,-2705,11171,-2561,10569,-2182,8897,-2082,8495,-1978,8103,-1882,7778,-1797,7515,-1726,7311,-1616,
7017,-1452,6604,-1307,6262,-1159,5929,-1007,5605,-851,5288,-718,5029,-555,4723,-416,4471,-188,4073,54,3667,299,3274,514,2944,738,2620,940,2343,1194,2014,1431,1722,1690,1418,1980,1091,2303,744,2652,382,3023,8,3458,-417,3866,-805,4331,
-1238,4899,-1754,5233,-2051,5614,-2384,5991,-2708,6407,-3059,6856,-3429,7298,-3783,7798,-4173,8303,-4554,8911,-4999,9515,-5424,10208,-5886,11101,-6456,12246,-7148,12555,-7323,12814,-7458,13200,-7631,13573,-7768,13926,-7875,14800,-8101,
15167,-8207,15622,-8363,16614,-8750,16921,-8847,17240,-8921,17571,-8966,17913,-8983,18264,-8974,19253,-8914,19796,-8925,20247,-8974,21420,-9178,22055,-9257,23579,-9365,25747,-9553,26805,-9623,27407,-9642,27860,-9628,28310,-9580,28758,
-9499,29640,-9305,30076,-9238,30654,-9213,31801,-9294,32357,-9298,32627,-9275,33020,-9207,33641,-9030,35064,-8530,35777,-8226,36433,-7862,37748,-7018,38156,-6795,38424,-6675,38749,-6570,39149,-6510,40513,-6498,40825,-6430,40964,-6361,
41091,-6258,41202,-6119,41380,-5760,41506,-5337,41664,-4489,41716,-4304,41793,-4135,41906,-3992,42065,-3862,42246,-3754,42448,-3671,42665,-3615,42893,-3586,43127,-3587,43362,-3617,43818,-3760,44033,-3866,44345,-4087,44637,-4377,45715,
-5583,46231,-6079,46745,-6517,47074,-6757,48033,-7340,48614,-7629,49275,-7831,49698,-7886,50182,-7894,50979,-7798,52382,-7494,53215,-7451,53970,-7524,54575,-7630,55520,-7901,55952,-8119,56135,-8277,56287,-8478,56372,-8686,56407,-8923,
56400,-9181,56284,-9730,55814,-11136,55750,-11664,55799,-12209,55922,-12743,56121,-13250,56389,-13714,56879,-14324,58759,-16205,59230,-16546,60373,-17156,60948,-17504,62939,-19132,63636,-19754,63986,-20184,64148,-20436,64267,-20718,
64442,-21967,64515,-22206,64645,-22416,64772,-22536,65198,-22788,65481,-22906,66152,-23095,66916,-23170,68517,-23155,69253,-23299,69581,-23414,70124,-23683,70950,-24204,71682,-24747,72220,-25240,72687,-25741,74579,-28238,76069,-29851,
76571,-30606,77141,-31874,77613,-32642,78765,-33926,79718,-35143,80181,-35647,80865,-36215,81538,-36596,81976,-36749,83635,-37090,84022,-37263,84381,-37532,84636,-37825,85393,-38983,86393,-40224,87347,-41811,87590,-42088,87879,-42275,
88395,-42330,88912,-42155,89843,-41645,90270,-41552,90686,-41626,91447,-42070,92273,-42831,95626,-46701,96006,-47063,96426,-47362,96888,-47587,98837,-48207,100690,-49073,101629,-49448,103534,-50035,106299,-50681,106965,-50735,108775,
-50633,110919,-50797,111493,-50742,113887,-50255,117775,-50052,119710,-49627,121645,-49438,123485,-48977,124089,-48908,126924,-49026,129917,-48894,130634,-48973,132623,-49430,134539,-49473,136370,-49659,136989,-49637,137610,-49530,
142366,-48264,145089,-46915,147206,-46627,149270,-46109,151514,-45805,155321,-44972,157625,-44929,159785,-44488,161157,-44553,163758,-45020,167928,-45969,168733,-46029,171673,-45939,172461,-45787,173174,-45386,174959,-43524,177484,
-41197,178790,-40379,179665,-40141,183598,-39698,184547,-39884,186829,-40549,187565,-40983,188658,-42232,189229,-42537,189788,-42523,190530,-42322,191357,-41917,193078,-40796,195535,-39722,196487,-39408,197429,-39325,198329,-39472,
199904,-40090,202112,-41435,202715,-42132,203049,-42885,203842,-45561,204593,-51510,204516,-52503,204059,-54499,203971,-56614,203139,-60681,201581,-64682,200950,-66775,200010,-68688,199730,-69659,199778,-73674,200459,-77634,200361,
-81458,200219,-82422,198773,-85801,198199,-86578,197438,-87212,194919,-88914,193099,-91259,192609,-92138,192105,-94296,190870,-96948,190565,-97826,189546,-101886,189261,-104129,188632,-106307,188440,-107405,188272,-109553,187688,-112416,
187632,-113272,188046,-117489,188607,-119331,189007,-121161,189337,-122047,189960,-122921,192635,-125200,194790,-127430,195133,-128135,194931,-129157,194367,-130079,194079,-131272,194235,-133163,194625,-135486,195468,-137840,195653,
-139006,195320,-141017,194993,-142060,194434,-142974,193127,-144623,192763,-145560,192445,-147881,192467,-150287,192924,-151185,194488,-152839,196736,-155734,197319,-156709,198132,-158791,198799,-160975,198915,-162079,198169,-166293,
197615,-167330,196142,-169231,194442,-170926,191954,-171974,188607,-173879,188051,-174854,188059,-175795,188356,-176754,189844,-180191,191352,-182657,193284,-186397,193412,-187661,193285,-191198,193173,-192391,192477,-194741,191883,
-198493,191709,-205251,192117,-206745,193331,-214512,193926,-217279,194073,-221412,193957,-223085,193289,-223941,192250,-223323,190847,-222766,190165,-223041,188429,-224290,187441,-225258,186563,-226555,184070,-228933,180745,-233334,
179015,-236379,178347,-237832,177422,-241609,177595,-242852,178202,-244021,179095,-245107,183572,-249712,186184,-251667,187204,-252779,188702,-254945,189382,-256304,189695,-263335,190198,-264480,192463,-266822,194476,-269244,194998,
-270836,195145,-272618,195978,-275698,197148,-276660,198615,-277231,199703,-278148,199668,-279324,195410,-289330,195193,-290622,196061,-292236,197164,-293599,198479,-294395,199788,-293844,202774,-291356,204325,-290850,205678,-291258,
207062,-292366,208732,-293349,210123,-294606,210974,-295922,211308,-296858,210651,-298181,209198,-299134,203900,-298555,203321,-299835,203583,-303399,204370,-304836,205736,-305939,206351,-306981,205547,-307802,201668,-310188,201837,
-311113,202693,-311970,209495,-313989,210839,-314932,211722,-316138,212620,-319233,213583,-320641,216170,-321715,217631,-322562,221200,-323811,223158,-324276,229064,-325156,230889,-325120,232527,-325408,234564,-325319,238590,-324277,
240447,-323434,245518,-322806,247132,-323608,249715,-326163,251085,-326944,252528,-326976,258814,-324537,260636,-324560,266117,-326505,267725,-326332,269949,-323696,271788,-320503,272905,-319878,273936,-320444,275023,-321584,279887,
-328813,281486,-330015,284831,-330635,290788,-330224,292840,-329861,298606,-329996,300194,-330548,301848,-331462,306530,-335500,309704,-340214,311062,-342976,311537,-344289,311503,-345692,309806,-348443,307093,-350970,306513,-352281,
306888,-353865,307770,-355397,311079,-359636,315419,-363979,318705,-366180,320343,-366828,322063,-367137,324064,-367096,328166,-365620,331994,-364656,333489,-364744,334515,-365138,335149,-366365,334535,-370315,334784,-374471,335550,
-375943,338004,-378958,342520,-383195,345675,-384709,347448,-385091,349160,-385011,356495,-383392,364973,-378509,373164,-373210,375400,-372107,381254,-368085,386660,-365462,390722,-364185,391700,-364248,393071,-364959,396014,-368674,
397550,-369026,403558,-368202,407543,-368166,409233,-368446,410593,-369687,414507,-377085,415954,-378215,417572,-378589,421385,-377984,429766,-375801,435710,-376324,441371,-378201,444182,-380612,450381,-393067,452903,-395502,454637,
-396176,456293,-395933,458152,-394495,459008,-393036,463092,-382616,466164,-376919,468568,-374143,472977,-370630,476294,-369303,479763,-368736,483013,-369216,487007,-370578,497565,-376353,502376,-380155,504445,-383185,504079,-384662,
502921,-386133,501345,-387425,499600,-388001,495640,-387697,493476,-386689,489935,-386240,489099,-387428,488467,-391041,487796,-392328,486291,-393251,484317,-393506,482915,-394179,482631,-396813,482892,-398627,484918,-404620,487010,
-407816,488345,-408946,499166,-413490,500297,-414496,500897,-416034,500835,-421292,502535,-423870,503750,-424857,509271,-427246,516171,-429265,524799,-432494,529283,-434783,530120,-435659,530665,-437510,530639,-441102,529845,-442609,
528717,-443685,520686,-446521,519244,-447638,517762,-451047,516961,-457035,518310,-462263,519360,-463705,520900,-464838,522807,-465376,526803,-465263,531852,-464189,539766,-461872,542005,-461593,550812,-458807,559778,-456881,570080,
-456051,576045,-456528,578041,-457126,584343,-457906,588492,-459157,601178,-461918,603166,-462691,613032,-464679,618484,-465186,623433,-465172,627746,-464489,633553,-462355,640500,-458908,645666,-457345,647425,-457246,651050,-457173,
663168,-461067,668867,-461799,678364,-461865,699319,-460340,706495,-460510,712053,-461852,718731,-464919,725784,-465918,734857,-463505,740711,-461124,748311,-457002,755935,-450769,759665,-446310,772126,-425300,774269,-422581,779490,
-417886,783926,-415531,791247,-412666,816241,-400819,836601,-393121,846193,-391024,852424,-392005,859262,-394756,862810,-395260,864674,-395430,873833,-393739,893705,-385598,907193,-378511,915346,-372821,920271,-367629,924780,-360052,
926974,-354284,927371,-349298,926116,-346563,919125,-342285,917945,-340996,917573,-337388,918623,-333267,918043,-329143,917266,-327866,914787,-325522,907451,-321450,902173,-317354,899230,-314217,897360,-309480,896115,-300407,896059,
-289285,898466,-267698,901941,-253045,905840,-244648,908773,-241385,910342,-239888,913975,-237894,915740,-237101,919175,-236599,920666,-236835,923371,-238423,927426,-246010,930197,-249536,936385,-252651,945681,-254002,963875,
-254805],
  ring: [-1790,109.4,-1830.7,82.7,-1922.3,44.8,-2016.3,7.3,-2109,-30.3,-2197.1,-69.1,-2277,-109.7,-2345.1,-153.1,-2398,-200,-2422.4,-231.9,-2440.3,-265.1,-2453.4,-299.3,-2463.2,-334.4,-2471.3,-370,-2479.2,-405.9,-2488.6,-442,-2501,-478,-2518.7,
-517.2,-2539.2,-556.8,-2561.1,-596.7,-2583.1,-636.9,-2603.6,-677.4,-2621.2,-718.3,-2634.5,-759.5,-2642,-801,-2644.7,-844.4,-2644.2,-890.4,-2640.5,-937.6,-2633.3,-984.7,-2622.7,-1030.3,-2608.3,-1073.2,-2590.1,-1111.8,-2568,-1145,-2541.7,
-1170.9,-2510.1,-1191.7,-2474.3,-1208.6,-2435.4,-1223,-2394.6,-1236,-2353,-1248.9,-2311.8,-1262.8,-2272,-1279,-2229.4,-1298.8,-2186.4,-1319.1,-2143,-1339.7,-2099.1,-1360.7,-2054.5,-1381.8,-2009.2,-1402.9,-1963.1,-1424,-1916,-1445,
-1860.2,-1472.5,-1801,-1505.8,-1739.8,-1541.4,-1678,-1575.9,-1617.3,-1605.8,-1559.1,-1627.8,-1504.8,-1638.3,-1456,-1634,-1414.6,-1614.4,-1376.2,-1581.7,-1340.5,-1538.9,-1307.3,-1489,-1276.5,-1435.1,-1248,-1380.2,-1221.6,-1327.1,-1197,
-1279,-1178.7,-1239.9,-1164.1,-1200.5,-1151.9,-1160.9,-1141,-1121.2,-1130.1,-1081.8,-1117.9,-1042.9,-1103.3,-1004.5,-1085,-967,-1059.6,-927.8,-1029,-889.6,-995.2,-852.1,-960.1,-815,-925.9,-778.3,-894.4,-741.5,-867.8,-704.5,-848,-667,
-837.5,-636.6,-830.7,-606.2,-826.6,-575.7,-807.9,
-554.9],
  quay: [-1790,109.4,-1787.7,105.9,-1736,29.2,-1683.7,-52,-1627.8,-136.5,-1560,-206.6,-1491.6,-241.3,-1427.3,-257.7,-1368.4,-271.5,-1309.8,-286.7,-1252.2,-300.7,-1199.4,-317.6,-1149.1,-340.9,-1097.7,-369.4,-1044.4,-399.5,-991.3,-427.6,-940.6,
-454.9,-891.6,-485.6,-830.9,-534.2,-807.9,
-554.9],
  canal: [-1491,6704,-1630,6313,-1769,5923,-1880,5560,-1934,5301,-1972,5058,-2011,4837,-2046,4685,-2081,4547,-2123,4411,-2174,4273,-2231,4138,-2286,4002,-2336,3864,-2385,3726,-2432,3587,-2483,3446,-2532,3304,-2566,3169,-2575,3064,-2573,2963,
-2573,2862,-2580,2760,-2590,2659,-2598,2557,-2602,2455,-2605,2352,-2609,2250,-2623,2148,-2639,2047,-2641,1945,-2618,1841,-2580,1738,-2538,1636,-2492,1537,-2442,1440,-2398,1341,-2368,1237,-2344,1131,-2315,1026,-2280,922,-2242,818,-2196,
722,-2146,643,-2090,569,-2032,498,-1972,427,-1910,358,-1851,287,-1797,211,-1746,134,-1694,57,-1642,-25,-1589,-105,-1529,-167,-1474,-194,-1415,-209,-1356,-223,-1298,-238,-1239,-253,-1181,-271,-1126,-296,-1073,-326,-1020,-356,-968,-383,
-915,-412,-862,-445,-799,-496,-734,-554,-667,-609,-596,-656,-523,-700,-451,-746,-382,-795,-314,-846,-246,-898,-179,-947,-113,-997,-47,-1056,36,-1150,119,-1258,200,-1366,278,-1473,355,-1582,439,-1682,537,-1770,642,-1850,749,-1930,855,
-2009,961,-2088,1065,-2168,1161,-2243,1253,-2320,1342,-2399,1426,-2486,1506,-2576,1589,-2663,1679,-2743,1771,-2821,1860,-2901,1940,-2992,2016,-3086,2104,-3168,2218,-3231,2346,-3280,2471,-3333,2589,-3397,2706,-3464,2821,-3534,2934,-3606,
3046,-3679,3160,-3751,3275,-3817,3392,-3881,3513,-3945,3653,-4017,3798,-4089,3941,-4164,4081,-4242,4220,-4322,4360,-4401,4499,-4481,4638,-4561,4780,-4636,4926,-4702,5075,-4764,5219,-4833,5356,-4917,5490,-5008,5627,-5091,5772,-5159,5922,
-5219,6070,-5281,6217,-5346,6364,-5412,6508,-5482,6639,-5564,6768,-5651,6926,-5720,7265,-5772,7674,-5780,8100,-5760,8596,-5698,9114,-5600,9632,
-5502],
  avenue: [26.6,166.8,3637,
-1932.2],
  town: {"newDanube":[-2085,8921,-1936,8532,-1723,8174,-1528,7886,-1381,7654,-1282,7473,-1168,7191,-1007,6786,-867,6453,-722,6128,-574,5812,-422,5503,-293,5251,-133,4951,1,4707,226,4316,464,3917,704,3532,913,3212,1129,2898,1324,2631,1570,2312,
1800,2030,2052,1733,2335,1414,2651,1074,2995,718,3361,349,3792,-71,4194,-455,4655,-884,5221,-1397,5551,-1691,5928,-2021,6302,-2342,6714,-2690,7159,-3057,7595,-3407,8090,-3792,8589,-4169,9191,-4609,9786,-5028,10470,-5484,11320,-6101,
12298,-7062],"island":[-1676,7841,-1554,7596,-1467,7405,-1355,7119,-1192,6710,-1050,6373,-904,6045,-754,5726,-601,5413,-470,5159,-309,4856,-173,4609,53,4215,294,3813,535,3424,747,3100,966,2782,1164,2511,1413,2188,1646,1902,1901,1602,
2187,1280,2506,937,2852,578,3220,207,3653,-215,4057,-601,4520,-1031,5087,-1546,5418,-1841,5797,-2172,6172,-2495,6586,-2844,7033,-3212,7472,-3564,7968,-3950,8470,-4330,9074,-4771,9673,-5193,10361,-5651],"oldDanube":[1516,3503,1621,3444,
1727,3386,1834,3331,1945,3282,2057,3237,2168,3192,2278,3142,2388,3091,2500,3046,2620,3015,2741,2989,2849,2948,2927,2886,2993,2812,3058,2737,3122,2661,3185,2584,3254,2514,3333,2454,3417,2401,3500,2347,3585,2292,3669,2236,3738,2170,3781,
2094,3810,2008,3838,1923,3870,1840,3902,1757,3934,1674,3966,1591,3999,1508,4030,1425,4063,1338,4094,1251,4110,1170,4105,1111,4091,1056,4079,1000,4076,943,4076,885,4071,828,4060,772,4044,717,4027,662,4007,608,3984,555,3962,503],
"oldTown":[-1790,109,-1831,83,-1922,45,-2016,7,-2109,-30,-2197,-69,-2277,-110,-2345,-153,-2398,-200,-2422,-232,-2440,-265,-2453,-299,-2463,-334,-2471,-370,-2479,-406,-2489,-442,-2501,-478,-2519,-517,-2539,-557,-2561,-597,-2583,-637,
-2604,-677,-2621,-718,-2634,-759,-2642,-801,-2645,-844,-2644,-890,-2640,-938,-2633,-985,-2623,-1030,-2608,-1073,-2590,-1112,-2568,-1145,-2542,-1171,-2510,-1192,-2474,-1209,-2435,-1223,-2395,-1236,-2353,-1249,-2312,-1263,-2272,-1279,
-2229,-1299,-2186,-1319,-2143,-1340,-2099,-1361,-2055,-1382,-2009,-1403,-1963,-1424,-1916,-1445,-1860,-1473,-1801,-1506,-1740,-1541,-1678,-1576,-1617,-1606,-1559,-1628,-1505,-1638,-1456,-1634,-1415,-1614,-1376,-1582,-1340,-1539,-1307,
-1489,-1277,-1435,-1248,-1380,-1222,-1327,-1197,-1279,-1179,-1240,-1164,-1201,-1152,-1161,-1141,-1121,-1130,-1082,-1118,-1043,-1103,-1005,-1085,-967,-1060,-928,-1029,-890,-995,-852,-960,-815,-926,-778,-894,-741,-868,-704,-848,-667,-838,
-637,-831,-606,-827,-576,-808,-555,-831,-534,-892,-486,-941,-455,-991,-428,-1044,-400,-1098,-369,-1149,-341,-1199,-318,-1252,-301,-1310,-287,-1368,-271,-1427,-258,-1492,-241,-1560,-207,-1628,-136,-1684,-52,-1736,29,-1788,106],
"prater":[-159,445,434,189,1286,-277,2250,-833,3214,-1499,4549,-2498,6034,-3719,7296,-5052,6332,-5165,4848,-4388,3364,-3389,1955,-2390,991,-1501,212,-778,-492,55],"edge":[-3305,11953,1871,10509,7052,8291,11499,4964,13510,522,11526,-6155,
5597,-10058,-1083,-10842,-7021,-10062,-12954,-7830,-15762,-2820,-14416,2737,-11446,7179,-7743,10510],"woods":[-14392,13856,-5155,9952,-5675,6061,-7379,3838,-8863,1060,-9978,-1719,-10723,-3942,-12211,-7275,-14442,-9495,-25579,-10572,
-25478,13891],"lobau":[6326,-1162,9293,-2268,12265,-5041,12269,-6709,8558,-5606,7071,-3384],"radials":[[-1857,72,-1959,1541,-1908,2984,-1910,4426,-1871,5869,-1830,7312,-1811,8755],[-1450,-252,-509,1072,240,2309,1050,3503,1884,4680,2755,
5831,3534,7047],[-921,-467,-701,-397,-576,-154,-336,-225,-264,-214],[-1156,-1175,69,-1907,1350,-2575,2596,-3303,3868,-3984,5131,-4683,6303,-5538],[-1476,-1636,-859,-2783,-313,-4120,310,-5422,905,-6736,1447,-8075,2203,-9315],[-1919,-1443,
-2188,-3015,-2264,-4457,-2370,-5896,-2531,-7330,-2682,-8765,-2797,-10203],[-2213,-1307,-3188,-2634,-4111,-3749,-4777,-5044,-5717,-6147,-6481,-7373,-7331,-8540],[-2614,-1056,-4023,-1595,-5422,-1972,-6744,-2557,-8095,-3064,-9492,-3444,
-10854,-3919],[-2537,-553,-4106,-145,-5476,316,-6905,555,-8266,1051,-9710,1236,-11078,1706],[-2337,-148,-3371,1004,-4315,2096,-5297,3155,-6082,4380,-7004,5490,-8001,6536]],"paths":[[-122,256,-76,236,-33,211,16,201,63,186,101,154,136,119,
176,89,212,56,261,12,308,-34,346,-88,383,-143,405,-204,425,-267,445,-329,471,-389,501,-415,532,-440,558,-470,579,-504,604,-534,634,-560,666,-584,694,-611,757,-652,821,-690,874,-743,931,-791,1001,-816,1071,-843,1143,-861,1213,-889],[-307,
-300,-254,-310,-201,-312,-148,-321,-98,-338,-49,-361,-4,-388,49,-398,101,-411,139,-396,176,-378,212,-358,249,-341,290,-337,331,-335,372,-329,412,-322],[-307,33,-285,47,-261,57,-236,65,-212,73,-188,83,-165,94,-142,106,-122,122],[1361,
-1056,1387,-1106,1405,-1160,1440,-1205,1477,-1247,1506,-1296,1529,-1347,1554,-1397,1584,-1445,1661,-1460,1736,-1483,1809,-1512,1878,-1550,1942,-1596,2003,-1645,2072,-1683,2140,-1722,2201,-1756,2266,-1781,2325,-1818,2389,-1847,2449,-1882,
2512,-1913,2569,-1953,2622,-2000]],"meadows":[12,-56,200,953,-667,230,1880,-1278,170,3141,-2111,200,4550,-3054,160],"parks":[-12207.86,-5273.44,2200,0.1,-6125.38,-3446.14,650,0.45,-1418.27,1000.38,320,0.4,-1121.53,-1223.47,200,0.5,
3367.76,-7058.57,1100,0.3,1886.46,2724.83,450,0.6],"fair":[286,223,
250]}
},
thread: {
  s0: -327,
  p: [-20653,-6232,-5357,20411,6087,5546,-1,-1,-1,1,0,1,-1,1,0,0,-1,-1,1,1,1,-1,-1,-1,1,0,1,-1,1,-1,1,-1,1,-1,0,0,1,1,-1,-1,-1,1,1,0,-1,-1,1,1,0,-1,-1,1,1,1,-1,-1,0,1,0,-1,-1,1,1,1,-1,-1,-1,0,1,1,1,0,-1,-1,-1,0,1,1,1,-1,-1,-1,0,1,1,1,-1,-1,
-1,1,1,0,0,-1,1,-1,1,-1,1,-1,1,-1,1,-1,1,-1,0,-1,0,1,1,1,-1,0,-1,0,-1,1,1,1,-1,-1,-1,1,1,1,-1,-1,0,1,0,-1,-1,1,1,0,-1,-1,1,0,1,-1,1,-1,1,-1,1,-1,0,0,1,1,-1,-1,-1,1,1,1,-1,-1,-1,1,1,0,-1,-1,1,1,0,-1,0,1,0,-1,-1,1,1,1,-1,-1,-1,1,1,1,-1,-1,
0,-3,2,0,4,-1,-1,3,-3,-2,4,-1,-1,5,-2,-5,5,-5,-5,7,-5,-7,7,-9,-8,7,-11,-10,7,-13,-10,3,-16,-9,4,-17,-8,1,-18,-6,-1,-20,-5,-2,-19,-2,-3,-21,0,-4,-21,3,-5,-23,6,-4,-25,8,-6,-25,11,-7,-27,14,-7,-27,15,-7,-24,18,-8,-25,19,-7,-22,19,-4,-19,
21,-2,-17,21,1,-16,23,4,-15,24,9,-13,25,10,-13,26,13,-11,28,13,-9,27,15,-8,25,15,-6,26,15,-3,22,15,-2,21,16,0,19,16,3,18,17,4,17,16,5,16,17,8,15,15,9,15,15,9,12,13,11,12,12,12,10,13,12,8,13,15,6,11,16,7,13,19,6,12,22,5,11,25,6,10,27,5,9,
31,3,6,31,4,5,31,0,3,32,-1,3,30,-4,2,30,-8,2,28,-10,0,28,-13,0,26,-14,0,26,-18,-3,23,-17,-2,21,-19,-4,20,-20,-4,16,-21,-4,14,-21,-5,12,-23,-5,10,-22,-6,9,-23,-6,7,-24,-10,5,-22,-10,6,-23,-11,3,-20,-14,2,-21,-14,0,-20,-14,0,-19,-15,-4,
-19,-15,-5,-20,-15,-8,-20,-16,-11,-19,-17,-12,-18,-16,-15,-17,-17,-17,-15,-16,-20,-14,-15,-20,-12,-14,-23,-10,-11,-26,-8,-10,-26,-7,-9,-29,-4,-8,-30,-2,-7,-32,-1,-6,-29,1,-8,-30,4,-6,-27,4,-5,-25,7,-6,-23,6,-3,-20,8,-3,-19,9,-1,-18,10,0,
-17,13,-1,-17,14,0,-18,15,1,-15,19,1,-15,18,1,-15,20,2,-12,23,4,-12,22,6,-11,25,9,-8,27,11,-8,27,12,-7,29,13,-5,30,16,-3,28,14,-2,27,15,1,24,17,2,22,17,5,18,18,7,16,20,9,14,21,12,13,22,14,12,22,17,11,20,20,12,20,22,10,16,22,9,14,23,8,11,
23,6,8,23,4,5,22,4,3,23,1,2,22,3,-1,22,1,-1,22,2,-4,21,1,-3,16,2,-3,14,1,-2,9,0,0,4,0,2,-2,-1,6,-5,-3,6,-10,-2,9,-11,-3,6,-13,-2,5,-9,0,3,-7,2,-1,0,0,-2,0,2,-2,0,0,-1,0,2,-1,0,1,-2,0,1,-2,0,2,-1,0,0,-2,0,2,-1,0,1,-2,0,1,-1,0,0,-2,0,2,-2,
0,2,-1,0,0,-2,0,1,-2,0,1,-1,0,2,-1,0,0,-3,0,1,-1,0,2,-1,0,0,-2,0,2,-2,0,0,-2,0,1,-1,0,2,-2,0,0,-1,0,1,-2,0,2,-2,0,0,-2,0,1,-1,0,1,-2,0,1,-2,0,0,-1,0,2,-2,0,1,-2,0,0,-1,0,1,-2,0,1,-2,0,1,-2,0,1,-2,0,0,-1,0,2,-2,0,0,-1,0,1,-3,0,1,-1,0,0,
-2,0,1,-2,0,1,-1,0,1,-3,0,0,-1,0,1,-2,0,1,-1,0,1,-3,0,0,-1,0,1,-2,0,1,-2,0,0,-2,0,1,-1,0,0,-3,0,1,-1,0,1,-2,0,0,-2,0,1,-1,0,1,-3,0,0,-1,0,0,-2,0,2,-2,0,-1,-2,0,1,-2,0,1,-1,0,1,-3,0,-1,-1,0,2,-2,0,-1,-2,0,1,-2,0,1,-2,0,0,-2,0,1,-1,0,0,-3,
0,0,-1,0,1,-2,0,0,-2,0,0,-2,0,1,-2,0,1,-2,0,-1,-1,0,1,-3,0,0,-1,0,1,-3,0,0,-1,0,0,-2,0,0,-2,0,1,-2,0,0,-2,0,0,-2,0,1,-1,0,0,-3,0,-1,-1,0,2,-3,0,-1,-1,0,0,-2,0,1,-3,0,0,-1,0,0,-2,0,0,-2,0,0,-2,0,1,-1,0,-1,-3,0,1,-2,0,0,-1,0,-1,-3,0,1,-1,
0,0,-2,0,0,-3,0,0,-1,0,0,-2,0,0,-2,0,0,-2,0,0,-2,0,0,-2,0,0,-1,0,0,-3,0,0,-2,0,-1,-1,0,1,-3,0,0,-1,0,-1,-2,0,1,-3,0,-1,-1,0,0,-2,0,0,-2,0,0,-2,0,0,-1,0,-1,-3,0,0,-2,0,1,-1,0,-2,-3,0,1,-1,0,0,-3,0,-1,-1,0,0,-2,0,0,-2,0,-1,-2,0,0,-2,0,0,
-2,0,0,-1,0,-1,-3,0,0,-1,0,-1,-3,0,1,-1,0,-1,-2,0,-1,-2,0,0,-2,0,0,-2,0,-1,-2,0,0,-1,0,0,-3,0,-1,-1,0,0,-2,0,-1,-2,0,-1,-2,0,1,-2,0,-2,-2,0,1,-1,0,-1,-3,0,-1,-1,0,-1,-2,0,-2,-8,-2,-6,-11,-4,-6,-12,-3,-7,-12,-2,-5,-10,-3,-5,-6,-1,-1,-2,0,
1,3,3,2,9,5,4,10,7,6,15,9,5,16,13,4,15,13,4,17,15,2,16,16,0,16,16,-3,16,17,-6,16,18,-7,17,20,-12,16,19,-15,15,20,-17,16,22,-19,13,20,-21,11,19,-22,10,16,-22,11,14,-23,8,10,-24,11,7,-26,10,3,-26,12,0,-29,13,-3,-29,11,-5,-30,12,-8,-29,11,
-8,-29,9,-11,-25,8,-12,-24,6,-12,-21,7,-14,-18,4,-16,-18,4,-17,-15,3,-17,-15,0,-19,-13,-1,-18,-12,-1,-18,-11,-4,-17,-10,-5,-18,-7,-6,-18,-8,-6,-18,-4,-9,-19,-5,-9,-22,-4,-11,-23,-2,-15,-24,-1,-16,-25,-2,-18,-26,2,-21,-24,3,-19,-24,5,-21,
-22,7,-20,-22,10,-20,-19,13,-17,-19,16,-18,-17,18,-18,-16,20,-15,-14,21,-17,-11,22,-15,-10,22,-14,-7,22,-12,-5,23,-11,-5,22,-10,0,24,-8,-1,22,-8,1,24,-8,5,24,-7,5,22,-8,9,23,-8,8,20,-8,13,21,-7,12,20,-6,14,19,-4,16,18,-2,17,20,0,18,17,1,
20,18,4,22,17,6,23,14,8,23,13,8,26,12,13,24,8,13,24,8,17,24,4,19,25,4,20,23,0,22,24,-2,20,24,-2,21,23,-7,19,24,-6,16,21,-9,14,20,-9,13,17,-11,11,16,-11,10,13,-14,11,11,-13,10,11,-17,11,8,-17,11,10,-21,10,7,-20,9,7,-22,10,6,-23,8,5,-24,9,
0,-24,7,1,-27,8,-3,-27,9,-6,-29,8,-7,-28,6,-10,-30,8,-10,-28,4,-14,-27,5,-14,-23,4,-16,-20,3,-17,-17,2,-20,-16,3,-23,-12,1,-24,-11,-1,-28,-10,-2,-27,-9,-5,-30,-9,-7,-29,-7,-8,-27,-6,-12,-25,-4,-11,-22,-3,-12,-21,-2,-14,-19,1,-14,-15,1,
-14,-15,2,-16,-12,1,-16,-12,2,-16,-8,0,-15,-6,0,-14,-5,0,-10,-2,-3,-7,1,-1,-4,1,-4,-1,3,-2,-1,4,-5,2,6,-4,-1,6,-4,-1,8,-5,0,0,2,3,-4,2,2,-3,3,4,-4,2,2,-4,2,4,-2,2,4,-2,2,3,-3,1,5,-1,2,3,-1,1,5,-1,1,4,0,1,5,-1,0,3,2,2,6,0,-1,3,1,1,5,3,0,
4,1,-1,5,3,0,3,3,-1,4,3,0,4,3,-1,3,5,-2,3,3,0,2,4,-2,3,5,-1,3,4,-2,0,5,-2,3,4,-1,0,5,-1,0,5,-3,1,3,-1,0,6,-2,-1,3,-2,0,5,-1,-2,4,-3,-1,3,-1,-2,5,-2,-2,2,-2,-2,4,-1,-3,4,-3,-3,2,-1,-3,2,-2,-3,3,-1,-4,3,-2,-3,1,-1,-5,2,-1,-3,2,-3,-4,2,0,
-5,0,-1,-4,2,-2,-5,0,0,-4,2,-2,-4,-1,0,-6,1,-1,-4,1,-1,-5,-1,0,-4,0,-1,-6,0,0,-4,0,0,-5,-1,-1,-5,0,1,-5,-1,-1,-5,-1,0,-4,0,1,-5,-2,0,-4,0,0,-5,-2,0,-5,-1,2,-4,-1,-1,-4,-2,1,-5,0,1,-3,-3,1,-5,0,1,-4,-3,0,-3,0,1,-5,-3,1,-3,0,2,-3,-3,0,-4,
-1,1,-3,-2,1,-3,-1,2,-3,-3,0,-3,-1,2,-3,-1,1,-3,-3,1,-1,-1,0,-2,-1,1,0,0,-1,0,0,1,0,0,-1,0,-1,1,0,1,-1,0,0,1,0,0,-1,0,0,1,1,0,-1,-1,0,1,0,0,-1,0,-1,1,0,1,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,0,-1,1,1,1,-1,-1,0,1,0,0,-1,0,0,1,0,0,-1,
0,0,1,0,0,-1,0,-1,1,0,1,-1,0,0,0,0,0,1,0,0,-1,0,0,1,1,0,-1,-1,0,1,0,-1,-1,0,1,1,0,0,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,0,0,1,0,-1,-1,0,1,1,1,0,-1,-1,0,1,0,0,-1,0,0,1,0,0,-1,0,0,1,0,-1,-1,0,1,1,0,0,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,1,0,1,-1,0,-1,0,
-1,1,0,1,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,0,-1,1,0,1,-1,1,0,1,-1,0,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,0,-1,1,0,1,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,0,0,0,1,0,1,-1,-1,-1,0,1,1,0,0,-1,0,0,1,0,0,-1,0,0,1,0,0,-1,0,0,1,0,-1,-1,0,1,1,0,0,-1,1,0,
1,-1,
0],
  spools: [{"at":[21.465,-0.3698,2.3726],"q":[0.174541,-0.3984275,0.6288216,0.6444955],"s0":50,"s1":197,"back":false},{"at":[-40.3776,-16.3331,3.9728],"q":[-0.4373565,-0.6002255,-0.2239339,0.6311119],"s0":-267,"s1":-120,
"back":true}],
  crystal: {"pdb":"1KX5","centre":[46.2115,91.7569,6.2597],"axis":[-0.1197836,0.1206463,0.9854422],"radius":41.6389,
"letters":147},
  reader: {"at":[-15,6.5,-9],"from":197,"letters":86,"minBend":17,"s":[283,321],"middle":302,"dir":[-0.927969,-0.232117,
-0.291538]}
},
};
// PL, the shared places: where everything of "All the way in 3" stands, one source for every scene and every model file.
// Constants and pure functions, no THREE, nothing of the page: the story pastes it (after places-data.js), a model file
// imports it in node (import { PL } from '../sets/places.js'). Read only for everybody but its owner.
// The numbers are the plan's (01-look-and-base.md, section 2, with 02 to 04 for each scene); what comes from dive (today's
// story) is its value to the digit, and src/test-places.mjs holds both. places-data.js (lobules, thread, river, town) is
// written by src/models/layout.mjs. Illustrative: the lobules, the thread's way, the nucleus, the river's meanders.
// Frames: outdoors [east, north] metres from the spot; content x east, y up, z towards you, focus at 0; the body's P
// (m): x the person's left, y the crown, z up; the lobules [x, z] metres from the line through the focus; the thread nm.
const PL = (() => {
  const { min, max, abs, hypot, cos, sin, sqrt, floor, round, pow, PI, SQRT1_2 } = Math, RAD = PI / 180;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
  const DATA = once(() => (typeof PL_DATA !== 'undefined' ? PL_DATA : require('./places-data.js').PL_DATA));
  const v3 = {
    add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => hypot(a[0], a[1], a[2]), norm: a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };
  const { add, sub, mul, dot, cross, len, norm } = v3;
  const pairs = (a, k = 1, n = 2) => { const o = []; for (let i = 0; i < a.length; i += n) { const p = []; for (let m = 0; m < n; m++) p.push(a[i + m] * k); o.push(p); } return o; };

  // ---- outdoors ----------------------------------------------------------------------------------------------------------
  const EARTH = 12742000, REGION = 1.26e6, CITY = 3.0e4, REF = [48.202, 16.3647], SPOT = [48.21550, 16.39464], gy = 0.8;   // FACTS size_earth, size_region, size_city; GEO.ref
  const unit = (lat, lon) => { const p = lat * RAD, l = lon * RAD; return [cos(p) * sin(l), sin(p), cos(p) * cos(l)]; };
  const local = (lat, lon) => {   // [east, north] km on the plane about Vienna
    const Rk = EARTH / 2000, p0 = REF[0] * RAD, p = lat * RAD, dl = (lon - REF[1]) * RAD, c = Math.acos(clamp(sin(p0) * sin(p) + cos(p0) * cos(p) * cos(dl), -1, 1)), k = c < 1e-12 ? 1 : c / sin(c);
    return [Rk * k * cos(p) * sin(dl), Rk * k * (cos(p0) * sin(p) - sin(p0) * cos(p) * cos(dl))];
  };
  const latlon = (e, n) => {
    const Rk = EARTH / 2000, p0 = REF[0] * RAD, c = hypot(e, n) / Rk; if (c < 1e-12) return REF.slice();
    const p = Math.asin(cos(c) * sin(p0) + n * sin(c) * cos(p0) / (c * Rk));
    return [p / RAD, REF[1] + Math.atan2(e * sin(c), c * Rk * cos(p0) * cos(c) - n * sin(p0) * sin(c)) / RAD];
  };
  const axes = once(() => { const lo = REF[1] * RAD, la = REF[0] * RAD; return { V: unit(REF[0], REF[1]), E: [cos(lo), 0, -sin(lo)], N: [-sin(la) * sin(lo), cos(la), -sin(la) * cos(lo)] }; });
  const geo = {
    ref: REF, spot: SPOT, wheel: [48.2166, 16.3958], wheelAxle: 215, ringC: [48.2088, 16.3690], blanket: [2.0, 1.6, 0.012], head: 315, bodyGy: 0.5, gy, cityGy: gy,
    axes, unit, local, latlon,
    region: d => { const { V, E, N } = axes(), Re = EARTH / REGION; return [Re * dot(d, E), gy - Re + Re * dot(d, V), -Re * dot(d, N)]; },   // a direction from the Earth's middle -> units of the region
    city: (lat, lon) => { const en = local(lat, lon), u = CITY / 2000; return [en[0] / u, gy, -en[1] / u]; },
  };
  const spotKm = once(() => local(SPOT[0], SPOT[1]));
  const metres = (lat, lon) => { const a = local(lat, lon), b = spotKm(); return [(a[0] - b[0]) * 1000, (a[1] - b[1]) * 1000]; };   // a place -> [e, n]
  const place = (e, n) => { const b = spotKm(); return latlon(b[0] + e / 1000, b[1] + n / 1000); };                                  // and back
  // the ground's height over the plain the picnic lies on (m): 0 until setGround, 0 within 4.5 km, the real one from 7 km
  const PLAIN = 160, FLAT = [4500, 7000]; let G = null;
  const ground = (e, n) => {
    const r = hypot(e, n); if (!G || r <= FLAT[0]) return 0;
    const m = G.n - 1, k = m / (2 * G.half), x = clamp((e + G.half) * k, 0, m), y = clamp((n + G.half) * k, 0, m), i = min(m - 1, floor(x)), j = min(m - 1, floor(y)), a = x - i, b = y - j, o = j * G.n + i, h = G.h;
    return ((h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + G.n] * (1 - a) + h[o + G.n + 1] * a) * b - PLAIN) * soft((r - FLAT[0]) / (FLAT[1] - FLAT[0]));
  };
  const W = once(() => DATA().world), LANE = { bearing: [145, 215], r: 60, high: 0.35 };
  const danube = once(() => pairs(W().danube).map(p => [p[0], p[1], 175]));
  const RING = [[-1745, 122], [-2398, -200], [-2501, -478], [-2642, -801], [-2568, -1145], [-2272, -1279], [-1916, -1445], [-1456, -1634], [-1197, -1279], [-1085, -967], [-848, -667], [-819, -423]];
  const ring = once(() => ({ half: 28.5, points: RING, line: pairs(W().ring), quay: pairs(W().quay), quayHalf: 12 }));   // line: the drawn road, smooth, from quay to quay
  const canal = once(() => ({ half: 30, points: pairs(W().canal) }));
  const avenue = once(() => { const p = pairs(W().avenue), a = p[0], b = p[p.length - 1]; return { from: 150, points: p, half: 9, off: 13, step: 9, bearing: Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD, long: hypot(b[0] - a[0], b[1] - a[1]) }; });
  const town = once(() => { const w = W(), o = {}; for (const k in w.town) { const v = w.town[k]; o[k] = Array.isArray(v[0]) ? v.map(q => pairs(q)) : k === 'meadows' ? pairs(v, 1, 3) : k === 'parks' ? pairs(v, 1, 4) : k === 'fair' ? v : pairs(v); } return o; });

  // ---- the body ------------------------------------------------------------------------------------------------------------
  const STATIONS = [[1.46, .056, -.015, -.112], [1.386, .120, .052, -.120], [1.33, .134, .085, -.125], [1.238, .134, .104, -.125], [1.20, .137, .113, -.118], [1.122, .143, .124, -.100],
    [1.029, .143, .095, -.102], [.985, .150, .088, -.112], [.90, .166, .078, -.125], [.83, .160, .050, -.120]];   // h, half breadth, front z, back z
  const exponent = h => (h > 1.09 ? 2.6 : h < 1.03 ? 2.2 : 2.2 + 0.4 * (h - 1.03) / 0.06), ah = (a, h, z) => [a + 0.030, h - 0.877, z];
  const FO = [-0.0330, 0.2450, 0.0857], C = [-0.0330, 0.2450, 0.0217], RD = 0.070, UB = 0.85, O = [0, 0, -0.55];
  const skin = (x, y) => {   // the front of the trunk over (x, y); NaN beside it
    const h = y + .877, a = x - .030, T = STATIONS; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++;
    const f = soft((T[i][0] - h) / (T[i][0] - T[i + 1][0])), v = k => T[i][k] + (T[i + 1][k] - T[i][k]) * f, w = v(1), fr = v(2), b = v(3), q = abs(a) / w, n = exponent(h);
    return q < 1 ? (fr + b) / 2 + (fr - b) / 2 * pow(1 - pow(q, n), 1 / n) : NaN;
  };
  const rot = v => [SQRT1_2 * (v[0] - v[1]), v[2], -SQRT1_2 * (v[0] + v[1])], unrot = v => [SQRT1_2 * (v[0] - v[2]), -SQRT1_2 * (v[0] + v[2]), v[1]];   // P's directions to the content's, and back
  // where a layer's top ends, mm from the focus's axis (rim: skin, fat, muscle, lining): a smooth curve through the table
  const rim = (layer, bearing) => {
    const R = DATA().rim, T = R[layer], n = T.length, x = (((bearing % 360) + 360) % 360) / R.step, i = floor(x), t = x - i, p = k => T[(i + k + n) % n] / 100, a = p(-1), b = p(0), c = p(1), d = p(2);
    return b + t * (c - a) / 2 + t * t * (a - 2.5 * b + 2 * c - d / 2) + t * t * t * (1.5 * (b - c) + (d - a) / 2);
  };
  const ARCH = [290, 45, 5, 8], arch = bearing => rim('muscle', bearing) + ARCH[2] + (ARCH[3] - ARCH[2]) * clamp((((bearing - ARCH[0]) % 360 + 360) % 360) / 115, 0, 1);
  const body = {
    ah, Fo: FO, C, Rd: RD, lobule0: FO, blanketTop: -0.125, unit: UB, O,
    dome: { r: RD, exact: 0.032, ease: 0.050, top: 0.0917 },
    wall: { skin: 2, fatUpper: 7, sheet: 0.5, fatLower: 4.5, sheath: 0.8, muscle: 9.2, deepFat: 2.5, lining: 0.5 },   // mm over the focus, 27 in all
    stations: STATIONS, exponent, skin, rim, arch, low: r => 5 + 0.15 * (r - 38), stands: [290, 155], archSpan: [290, 45], archOval: [15, 8],   // low: the low side's cut, mm over the focus at r mm
    joints: {   // a, h, z (ah() gives P)
      right: { shoulder: [-.172, 1.370, -.045], elbow: [-.240, 1.053, -.070], wrist: [-.275, .800, -.085], hip: [-.088, .877, -.030], knee: [-.115, .470, -.045], ankle: [-.135, .070, -.075] },
      left: { shoulder: [.165, 1.385, -.040], elbow: [.400, 1.605, -.075], wrist: [.165, 1.700, -.085], hip: [.088, .877, -.030], knee: [.235, .500, -.070], ankle: [.175, .107, -.085] },
    },
    head: { ears: [0, 1.572, .030], turnRight: 35, chinDown: 18 },   // ears: a, h, z
    rot, unrot, toBody: p => mul(rot(sub(p, O)), 1 / UB), fromBody: p => add(mul(unrot(p), UB), O),   // P (m) <-> the body level's units
    fromFocus: p => rot(sub(p, FO)),                                                                      // P -> content metres from the focus
  };

  // ---- the lobules: [x, z] m from the line through the focus -----------------------------------------------------------------
  const GAP = .35e-6, ROUND = 2.2e-6, PLATE = 14.07e-6, OWN_Z = 19.07e-6;
  const L = once(() => DATA().lob), corners = once(() => pairs(L().corners, 1e-7)), seeds = once(() => pairs(L().seeds, 1e-7));
  const cells = once(() => pairs(L().cells, 1e-8, 3).map((c, i) => (i ? [c[0], c[1], round(c[2] * 1e8)] : [-2.88e-6, 0, round(c[2] * 1e8)])));   // [x, z, the channel its plate lies beside; -1 in a fork]
  // a polygon cut by a line: what lies where nx x + nz z <= c; each corner keeps the two sides that make it
  const cut = (Q, nx, nz, c, tag) => {
    const o = [], n = Q.length;
    for (let k = 0; k < n; k++) {
      const a = Q[k], b = Q[(k + 1) % n], fa = a.x * nx + a.z * nz - c, fb = b.x * nx + b.z * nz - c;
      if (fa <= 0) o.push(a);
      if (fa * fb < 0) { const t = fa / (fa - fb), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; o.push(fa <= 0 ? { x, z, i: a.o, o: tag } : { x, z, i: tag, o: a.o }); }   // i, o: the side that ends here, the side that begins
    }
    return o;
  };
  const middle3 = (a, b, c) => {   // the point as far from each of three
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), q = p => p[0] * p[0] + p[1] * p[1];
    return [(q(a) * (b[1] - c[1]) + q(b) * (c[1] - a[1]) + q(c) * (a[1] - b[1])) / d, (q(a) * (c[0] - b[0]) + q(b) * (a[0] - c[0]) + q(c) * (b[0] - a[0])) / d];
  };
  // the outline of cell i of our lobule before any gap: what lies nearer to its seed than to another's, within half of the
  // plate's middle line (own cell and its two neighbours: PL.lob.half) and within the lobule. Corners two cells share are the
  // same numbers to the bit
  const cell = (i, half = Infinity) => {
    const S = cells(), s = S[i], far = 2.7e-4, E = 1.3e-4; let Q = [[-E, -E], [E, -E], [E, E], [-E, E]].map((p, k) => ({ x: s[0] + p[0], z: s[1] + p[1], i: -99, o: -99 }));
    for (let j = 0; j < S.length; j++) { const q = S[j], dx = q[0] - s[0], dz = q[1] - s[1]; if (j !== i && dx * dx + dz * dz < far * far) Q = cut(Q, dx, dz, (q[0] * q[0] + q[1] * q[1] - s[0] * s[0] - s[1] * s[1]) / 2, j); }
    if (half < 1) { Q = cut(Q, 0, 1, half, -2); Q = cut(Q, 0, -1, half, -3); }
    const P = plan(0), turn = P.reduce((q, a, k) => { const b = P[(k + 1) % P.length]; return q + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
    P.forEach((a, k) => { const b = P[(k + 1) % P.length], nx = (b[1] - a[1]) * turn, nz = -(b[0] - a[0]) * turn; Q = cut(Q, nx, nz, nx * a[0] + nz * a[1], -4 - k); });
    return Q.map(v => {
      if (v.i >= 0 && v.o >= 0) return middle3(...[i, v.i, v.o].sort((a, b) => a - b).map(k => S[k]));
      const side = min(v.i, v.o);
      if ((side === -2 || side === -3) && max(v.i, v.o) >= 0) {   // where the border of two cells meets the plate's side
        const [a, b] = [i, max(v.i, v.o)].sort((p, q) => p - q).map(k => S[k]), z = side === -2 ? half : -half;
        return [((b[0] * b[0] + b[1] * b[1] - a[0] * a[0] - a[1] * a[1]) / 2 - z * (b[1] - a[1])) / (b[0] - a[0]), z];
      }
      return [v.x, v.z];
    });
  };
  // a convex outline drawn in by inset, its corners rounded by r
  const rounded = (P, inset, r, steps = 5) => {
    const turn = P.reduce((q, a, k) => { const b = P[(k + 1) % P.length]; return q + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1, N = P.map((a, k) => { const b = P[(k + 1) % P.length], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l * turn, -(b[0] - a[0]) / l * turn]; });
    let Q = P.map((p, k) => ({ x: p[0], z: p[1], i: (k + P.length - 1) % P.length, o: k })); N.forEach((n, k) => { Q = cut(Q, n[0], n[1], n[0] * P[k][0] + n[1] * P[k][1] - inset - r, k); });
    const out = []; Q.forEach(v => {
      const a = N[v.i], b = N[v.o], t = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
      for (let m = 0; m <= steps; m++) { const q = t * m / steps, c = cos(q), s = sin(q); out.push([v.x + r * (a[0] * c - a[1] * s), v.z + r * (a[0] * s + a[1] * c)]); }
    });
    return out;
  };
  const plan = i => { const K = corners(); return L().plans[i].map(k => K[k]); };
  const KIND = ['bare', 'plain', 'large'];
  const vessels = once(() => pairs(L().vessels, 1, 5).map(v => ({ kind: KIND[v[0]], scale: v[1] / 100, two: v[2], turn: v[3] / 100, near: !!v[4] })));   // two: 1 two arteries, 2 two ducts
  const veins = once(() => L().veins.map(v => { const p = pairs(v.path, 1e-7, 3), m = p[p.length >> 1]; return { at: [m[0], m[1]], d: v.d * 1e-7, path: p }; }));   // path: x, z, half width
  const channels = once(() => L().lines.map(l => ({ order: l.o, into: l.i, pts: pairs(l.p, 1e-8, 3) })));   // pts: x, z, the length along the flow
  const links = once(() => pairs(L().links, 1e-8, 7).map(q => ({ a: [q[0], q[1]], b: [q[2], q[3]], flow: [q[4], q[5]], half: q[6] })));
  const lob = {
    get seeds() { return seeds(); }, get corners() { return corners(); }, get vessels() { return vessels(); }, get veins() { return veins(); }, get channels() { return channels(); }, get links() { return links(); }, get cells() { return cells(); },
    plan, sides: i => L().plans[i], cell, rounded, own: null, half: PLATE, gap: GAP, round: ROUND, box: [12.5e-6, 14.07e-6], z: [-OWN_Z, OWN_Z],
    width: Z => max(10e-6, 8 / 370 * pow(10, Z) / 2),   // a channel's drawn width: the true one or 8 pixels
  };
  const own = once(() => rounded(cell(0, PLATE), GAP / 2, ROUND));
  Object.defineProperty(lob, 'own', { get: own, enumerable: true });

  // ---- one cell, m from the focus ----------------------------------------------------------------------------------------------
  const cellAt = [-2.88e-6, -7.73e-6, 0];
  const oneCell = {
    at: cellAt, box: [12.5e-6, 12.5e-6, 14.07e-6], nucleus: { at: [-2.88e-6, -2.48e-6, 0], r: 4e-6 }, cut: 2.27e-6, channels: [{ z: -OWN_Z }, { z: OWN_Z }],
    walls: { thick: 0.3e-6, foot: plane => min(2.0e-6, plane - 0.6e-6), outside: 0.05e-6 },   // plane: its height over the focus
    kinds: { short: [.75e-6, 1.1e-6, .30], bean: [.80e-6, 1.8e-6, .45], long: [.70e-6, 2.5e-6, .25] },   // mitochondria: width, length, share
    loaves: [['bean', [2.6e-6, 1.7e-6, 2.6e-6], [-.9, .1, .4]], ['long', [-.8e-6, 1.0e-6, 3.0e-6], [.95, 0, -.3]], ['short', [2.4e-6, .4e-6, 1.6e-6], [.3, .2, .9]]],   // kind, middle, direction
  };

  // ---- the nucleus (dive's DNUC and dnucTerr, the same numbers from the same seed): its middle 0, its radius 1 --------------------
  const DNUC = {
    Fn: [0.72, 0.62, 0], fy: 0.62, Rb: 2.8e-7, NB: 8000, NM: 280, dom: 1900, NL: 5500, bare: [-120, 50], stub: 20, bend: 6.0e-8, nearPores: 150, ppm: 3, faceZ: -7.3, lit: '#ffb25e', core: '#b7a8dc',
    LET: { A: [0.36, 0.80, 0.42], T: [0.93, 0.38, 0.36], G: [0.98, 0.80, 0.30], C: [0.36, 0.62, 0.98], N: [0.55, 0.55, 0.62] }, COMP: { A: 'T', T: 'A', G: 'C', C: 'G', N: 'N' },
  };
  const MB = [249.0, 242.2, 198.3, 190.2, 181.5, 170.8, 159.3, 145.1, 138.4, 133.8, 135.1, 133.3, 114.4, 107.0, 102.0, 90.3, 83.3, 80.4, 58.6, 64.4, 46.7, 50.8, 156.0, 57.2];   // chromosomes 1 to 22, X, Y in million letters (Ensembl)
  const RADIAL = { 1: 1, 16: 1, 17: 1, 19: 1, 22: 1, 20: 0.5, 4: -1, 5: -0.5, 13: -1, 18: -1, X: -0.5, Y: -0.5 }, NOR = ['13', '14', '15', '21', '22'];
  const rng = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const some = r => { const z = r() * 2 - 1, t = r() * PI * 2, s = sqrt(1 - z * z); return [s * cos(t), z, s * sin(t)]; };
  // (40 ms of work: `yield* PL.nuc.terrs()` makes it a little at a time at the load, PL.nuc.terr what is left at once)
  let terrIs = null, terrOn = null;
  const terrNext = () => { terrOn = terrOn || terrMake(); const r = terrOn.next(); if (r.done) terrIs = r.value; return terrIs; }, terr = () => { while (!terrIs) terrNext(); return terrIs; };
  function* terrs() { while (!terrNext()) yield; return terrIs; }
  function* terrMake() {
    const R = rng(4004), NUCL = [{ c: [-0.36, 0.6, 0.12], r: 0.2 }, { c: [-0.2, -0.42, -0.3], r: 0.12 }], CH = [], F = DNUC.Fn;
    MB.forEach((mb, i) => { for (let copy = 0; copy < (i < 22 ? 2 : 1); copy++) CH.push({ i, name: i < 22 ? String(i + 1) : i === 22 ? 'X' : 'Y', mb, copy }); });
    const all = CH.reduce((s, c) => s + c.mb, 0);
    for (const c of CH) { c.r = Math.cbrt(0.5 * c.mb / all) * 0.97; c.tr = clamp(0.47 - 0.24 * (RADIAL[c.name] || 0), 0.15, 0.95 - c.r); c.nor = NOR.includes(c.name); const u = some(R); c.p = mul(u, 0.3 + 0.4 * R()); }
    const lit = CH.find(c => c.name === '4' && c.copy === 0); lit.p = mul(norm(F), len(F) - 0.17); lit.fixed = true; lit.lit = true;   // chromosome 4 at the edge, its surface at the focus
    for (let it = 0; it < 260; it++) {
      if (it % 4 === 3) yield;
      for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) {
        const A = CH[a], B = CH[b], d = sub(B.p, A.p), l = len(d) || 1e-6, m = 0.92 * (A.r + B.r); if (l >= m) continue;
        const push = (m - l) * 0.5, wa = A.fixed ? 0 : B.fixed ? 1 : 0.5, wb = 1 - wa;
        A.p = sub(A.p, mul(d, push * 2 * wa / l)); B.p = add(B.p, mul(d, push * 2 * wb / l));
      }
      for (const c of CH) {
        if (c.fixed) continue;
        for (const n of NUCL) { const d = sub(c.p, n.c), l = len(d) || 1e-6, m = n.r + 0.55 * c.r; if (l < m) c.p = add(n.c, mul(d, m / l)); else if (c.nor && n === NUCL[0]) c.p = add(c.p, mul(d, -0.06 * (l - m) / l)); }
        const l = len(c.p) || 1e-6; if (!c.nor) c.p = mul(c.p, 1 + 0.05 * (c.tr - l) / l);
        const lm = 0.97 - 0.8 * c.r; if (len(c.p) > lm) c.p = mul(c.p, lm / len(c.p));
      }
    }
    // each a walk kept in a tilted ball; number 4's starts at the focus and goes both ways from it
    const walks = []; let w4 = null, j4 = 0;
    for (const c of CH) {
      yield; const n = round(c.mb * DNUC.ppm), e1 = some(R), e2 = norm(cross(e1, some(R))), e3 = cross(e1, e2), sa = 0.75 + 0.55 * R(), sb = 0.75 + 0.55 * R(), sc = 1 / (sa * sb);
      const ax = [[e1, sa * c.r], [e2, sb * c.r], [e3, max(0.7, min(1.4, sc)) * c.r]], step = c.r * 0.085 * sqrt(10 / DNUC.ppm) * 0.85;
      const walk = (p, d, m) => { const out = []; for (let k = 0; k < m; k++) {
        const u = some(R), q = sub(p, c.p); let e = 0; for (const [ev, s] of ax) { const x = dot(q, ev) / s; e += x * x; } e = sqrt(e);
        d = norm(add(mul(d, 0.8), mul(u, 0.6))); if (e > 0.8) d = norm(sub(d, mul(norm(q), 2.5 * (e - 0.8))));
        const lp = len(p); if (lp > 0.94) d = norm(sub(d, mul(p, 3 * (lp - 0.94) / lp)));
        p = add(p, mul(d, step)); out.push(p);
      } return out; };
      let pts;
      if (c.lit) { const fw = walk(F.slice(), [1, 0, 0], Math.ceil(n / 2)), bw = walk(F.slice(), [-1, 0, 0], floor(n / 2)); pts = bw.reverse().concat([F.slice()], fw); w4 = pts; j4 = bw.length; } else { const a = some(R), b = some(R); pts = walk(add(c.p, mul(a, 0.3 * c.r)), b, n); }
      walks.push({ c, pts });
    }
    return { CH, NUCL, walks, w4, j4 };
  }
  const NR = 4e-6, walk4 = once(() => terr().w4.map(p => mul(sub(p, DNUC.Fn), NR)));   // number 4's walk in metres from the focus; walk4[PL.nuc.at4] is the focus
  const nuc = { DNUC, r: NR, get terr() { return terr(); }, terrs, get walk4() { return walk4(); }, get at4() { return terr().j4; }, heroPore: [0.22e-6, 0.045e-6, -0.04e-6], fromFocus: p => mul(sub(p, DNUC.Fn), NR) };

  // ---- the slab ------------------------------------------------------------------------------------------------------------------
  // view units over the focus: the cut, the cell's lid (S6's lids in the plane till they sink to the cut), the tide's floor. One
  // object, filled again at every call (it runs every frame): give your own as the second to keep it
  const ramp = (Z, a, b) => soft((a - Z) / (a - b)), slabOut = { cut: 0.4, lid: 0.4, tide: 0.4 };
  const slab = (Z, o = slabOut) => {
    const u = pow(10, Z) / 2, plane = 0.4, c = min(plane, 2.27e-6 / u);
    o.cut = c; o.lid = plane + (c - plane) * ramp(Z, -4.1, -4.4); o.tide = c - min(1.6e-6 / u * ramp(Z, -4.35, -4.65), 1.1);
    return o;
  };

  // ---- the thread: nm from the focus, s in letters (0 at the focus) ------------------------------------------------------------------
  const RISE = 0.34, RC = 60, BARE = [-120, 50];
  const arc = s => { const a = s * RISE / RC; return { p: [RC * sin(a), -RC * (1 - cos(a)), 0], T: [cos(a), -sin(a), 0], N: [-sin(a), -cos(a), 0], B: [0, 0, -1] }; };
  // the places of layout.mjs with frames carried along both ways from the bare arc (no twist but the bend's own)
  const track = once(() => {
    const D = DATA().thread, s0 = D.s0, n = D.p.length / 3, P = [], T = [], N = [];
    for (let i = 0, a = [0, 0, 0], b = [0, 0, 0]; i < n; i++) { b = [b[0] + D.p[3 * i], b[1] + D.p[3 * i + 1], b[2] + D.p[3 * i + 2]]; a = add(a, b); P.push(mul(a, 1e-3)); }   // (second differences, thousandths of a nm)
    const inBare = i => i + s0 >= BARE[0] && i + s0 <= BARE[1];
    for (let i = 0; i < n; i++) if (inBare(i)) { const q = arc(i + s0); P[i] = q.p; T[i] = q.T; N[i] = q.N; }
    for (let i = 0; i < n; i++) if (!T[i]) T[i] = norm(sub(P[min(n - 1, i + 1)], P[max(0, i - 1)]));
    const carry = (i, j) => { N[i] = norm(add(N[j], T[i], -dot(N[j], T[i]))); };
    for (let i = BARE[1] - s0 + 1; i < n; i++) carry(i, i - 1);
    for (let i = BARE[0] - s0 - 1; i >= 0; i--) carry(i, i + 1);
    return { s0, n, P, T, N };
  });
  const path = s => {
    if (s >= BARE[0] && s <= BARE[1]) return arc(s);
    const { s0, n, P, T, N } = track(), x = s - s0;
    if (x <= 0 || x >= n - 1) { const i = x <= 0 ? 0 : n - 1; return { p: add(P[i], T[i], (x - i) * RISE), T: T[i].slice(), N: N[i].slice(), B: cross(T[i], N[i]) }; }   // (straight on past its ends)
    const i = floor(x), t = x - i, a = P[i], b = P[i + 1], u = T[i], w = T[i + 1], l = len(sub(b, a)), t2 = t * t, t3 = t2 * t;   // a cubic from letter to letter with their own directions
    const p = [0, 1, 2].map(k => (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * l * u[k] + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * l * w[k]);
    const d = norm([0, 1, 2].map(k => (6 * t2 - 6 * t) * a[k] + (3 * t2 - 4 * t + 1) * l * u[k] + (6 * t - 6 * t2) * b[k] + (3 * t2 - 2 * t) * l * w[k]));
    const m = add(mul(N[i], 1 - t), N[i + 1], t), q = norm(add(m, d, -dot(m, d)));
    return { p, T: d, N: q, B: cross(d, q) };
  };
  const thread = once(() => DATA().thread), dna = {
    path, bare: BARE, rise: RISE, turn: 10.5, radius: RC, get ends() { const { s0, n } = track(); return [s0, s0 + n - 1]; },
    // at: a spool's middle (nm), q: the crystal's turn (x, y, z, w). A crystal place X (PDB 1KX5, angstroms) stands at
    // at + q * (X - crystal.centre) / 10; its 147 letters are s0 + k, or s1 - k where back is true (the left one)
    get spools() { return thread().spools; }, get crystal() { return thread().crystal; }, get reader() { return thread().reader; },
  };

  return {
    v3, geo, m: metres, latlon: place, exag: d => 1 + soft((d - 12000) / 48000), ground, setGround(a) { G = a && a.h ? a : null; }, danube,
    get ring() { return ring(); }, get canal() { return canal(); }, get avenue() { return avenue(); }, get town() { return town(); },
    meadow: { at: [12, -55], r: 200 }, solitary: [-16, 18], wheel: { at: [86, 122], axle: 215 }, north: { shiftEast: 750 }, laneAt: LANE,
    lane(e, n) { const b = (Math.atan2(e, n) / RAD + 360) % 360; return hypot(e, n) < LANE.r && b >= LANE.bearing[0] && b <= LANE.bearing[1] ? LANE.high : Infinity; },
    body, lob, cell: oneCell, nuc, slab, slabOut, dna,
  };
})();
return PL;
})();

// ---- src/sets/forms.js, in a scope of its own
const FORMS = (function () {
// The story's models (FORMS): reads data/<file>.bin (written by tools/forms/run.mjs, the format in tools/forms/pack.mjs) and
// hands out geometries, crowds, pictures and numbers. A helpers file, not a set.
//   FORMS.load(files) -> done(ms)    fetch them all at once; call done(ms) each load step until it says true (10 ms a call)
//   FORMS.sort(name, px0)            for a crowd of over 500 copies, before swarm(name, mat, px0): `yield* FORMS.sort(..)` puts its copies
//                                    in order a level a piece (the same px0 function to both), so swarm itself is quick
//   FORMS.away(work, arg, got, lost) work's own text run in a Worker (it may name nothing outside itself): work(arg, give); each
//                                    give(value, buffers to hand over) comes to got(value). false: no Worker here; lost(why): it failed
//   FORMS.geo(name, level = 0)       a mesh's geometry, finest first (a crowd's name: its copies on it); userData: box, thickMax, tris, leave
//   FORMS.crowd(name)  FORMS.tex(name) (its slopes: name + '.nrm')  FORMS.anchor(name)  FORMS.stats(name)
//   FORMS.figure(name, level => material) -> Group     all levels of one model; g.at(Z, px) shows the one its size asks for
//   FORMS.swarm(name, level => material, px0) -> Group a crowd, each copy at the level its own size asks for; g.at(Z)
//   FORMS.trim(mesh, Z)              draws only the clusters that have not left yet (a mesh stored in leaving order)
//   FORMS.dispose()                  lets every picture and the files go, those still on their way too (the story's dispose, last)
// The files are fetched, inflated and read, and their pictures decoded, in a Worker made from this file's own text (unpack); what comes
// back is handed over, not copied, and only wrapped here. Without a Worker, or when it fails, the same is done here in slices.
// After load nothing is made, uploaded or sorted: at() sets visible, draw ranges, copy counts and uniforms alone.
const FORMS = (() => {
  const BORN = 0.3, MORPH = 0.2, SMALL = 8 / 12;   // decades to be born and to grow finer; first seen at 2/3 of the coarsest level's px
  const TYPE = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
  // the arrays as attributes: numbers a vertex, whether they are read as 0..1 (or -1..1)
  const ATTR = { position: [3, 1], aN: [2, 1], aCol: [4, 1], aBake: [4, 1], aKind: [4, 1], aUv: [2, 1], aFrom: [3, 1], aFromN: [2, 1], aCut: [2, 1], iPos: [4, 0], iQuat: [4, 1], iTint: [4, 1], iWin: [2, 0] };
  const files = {}, meshes = {}, crowds = {}, texs = {}, anchors = {}, stats = {}, jobs = [];
  const open_ = new Set(), shut = b => { open_.delete(b); if (b && b.close) b.close(); };   // (the browser's pictures not closed yet)
  let waiting = 0, failed = null, turn = 0;   // (turn: dispose ends one; what arrives from an ended one is let go)
  const clamp = x => (x < 0 ? 0 : x > 1 ? 1 : x), ease = x => { const t = clamp(x); return t * t * (3 - 2 * t); }, decades = (px, from) => Math.log10((px > 1e-9 ? px : 1e-9) / from);
  const get = (kind, all, name) => { const v = all[name]; if (!v) throw new Error(`FORMS: no ${kind} '${name}' (files: ${Object.keys(files).join(', ') || 'none'})`); return v; };

  // ---- away from the frames ----
  const crew = new Set();   // (what ends each Worker still at work)
  function away(work, arg, got, lost) {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return false;
    let w = null, url = '', t = 0, quiet = 0;
    const end = () => { clearTimeout(t); crew.delete(end); if (w) w.terminate(); w = null; if (url) URL.revokeObjectURL(url); url = ''; }, fail = why => { if (crew.has(end)) { end(); lost(why); } };
    try {
      url = URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\nPromise.resolve().then(() => (${work})(${JSON.stringify(arg)}, (v, own) => postMessage([v], own || []))).then(() => postMessage(1), e => postMessage(String(e && e.message || e)));`], { type: 'text/javascript' }));
      w = new Worker(url);
    } catch (e) { if (url) URL.revokeObjectURL(url); return false; }
    // (it says every 2 s that it lives, however slow its files: four looks 5 s apart without a word and it is taken for dead. Looks, not one long wait: a
    // page put to sleep wakes with its timers due and the Worker's words still on their way)
    const look = () => { if (++quiet > 3) fail('it went silent'); else t = setTimeout(look, 5000); };
    crew.add(end); t = setTimeout(() => fail('it never began'), 5000);
    w.onmessage = e => { const m = e.data; if (!crew.has(end)) return; quiet = 0; clearTimeout(t); t = setTimeout(look, 5000); if (Array.isArray(m)) got(m[0]); else if (m === 1) end(); else if (m !== 0) fail(m); };
    w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail(e && e.message || 'an error'); }; w.onmessageerror = () => fail('a message it could not read');
    return true;
  }
  // (in the Worker, so it names nothing of this file's) one file after the other in the order asked for, all fetched at once: { name, buf, head, pics }, or
  // { name, err }. pics: each map's bytes, colour and alpha joined, as picture() below joins them
  async function unpack(list, give) {
    const got = list.map(async f => { const r = await fetch(f[1]); if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }); for (const g of got) g.catch(() => {});
    const flat = async (part, w, h) => {
      const b = await createImageBitmap(new Blob([part], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), x = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true });
      x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, b.width, b.height); b.close(); return d;
    };
    for (let i = 0; i < list.length; i++) {
      const name = list[i][0];
      try {
        let buf = await got[i]; const z = new Uint8Array(buf, 0, 2);
        if (z[0] === 0x1f && z[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const dv = new DataView(buf), n = dv.getUint32(4, true); if (dv.getUint32(0, true) !== 0x31463344) throw new Error('is not a D3F1 file');
        const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), base = Math.ceil((8 + n) / 4) * 4, pics = {}, own = [buf];
        for (const k in head.maps) {
          const m = head.maps[k], p = pics[k] = {}, part = a => flat(new Uint8Array(buf, base + a[0], a[1])), keep = (d, to) => { p[to] = { w: d.width, h: d.height, buf: d.data.buffer }; own.push(d.data.buffer); };
          if (m.nrm) keep(await part(m.nrm), 'nrm');
          if (m.col) { const c = await part(m.col), o = c.data; if (m.alpha) { const a = (await part(m.alpha)).data; for (let j = 0; j < o.length; j += 4) o[j + 3] = a[j]; } if (/\.r$/.test(k)) { const r = new Uint8ClampedArray(o.length / 4); for (let j = 0; j < r.length; j++) r[j] = o[4 * j]; keep({ width: c.width, height: c.height, data: r }, 'col'); } else keep(c, 'col'); }
        }
        give({ name, buf, head, pics }, own);
      } catch (e) { give({ name, err: String(e && e.message || e) }); }
    }
  }

  // ---- reading ----
  const unzip = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
  function load(names) {
    const mine = turn, want = names.filter(f => !files[f]); for (const f of want) { files[f] = { name: f, buf: null }; waiting++; }
    const left = new Set(want), here = () => { for (const f of left) byHand(files[f]); left.clear(); };
    // (whole addresses: a Worker made from text has no folder of its own)
    if (want.length && !away(unpack, want.map(f => { const u = pkgUrl('data/' + f + '.bin'); return [f, typeof location === 'undefined' ? u : new URL(u, location.href).href]; }), v => {
      if (mine !== turn || !left.delete(v.name)) return; const e = files[v.name]; if (v.err) { byHand(e); return; }   // (a file it could not read is asked for once more here, and says why)
      e.buf = v.buf; e.head = v.head; e.pics = v.pics; jobs.push(() => open(e)); waiting--;
    }, () => { if (mine === turn) here(); })) here();
    return done;
  }
  // the old way, on the page itself: where there is no Worker, or its work failed
  function byHand(e) {
    const mine = turn, f = e.name;
    fetch(pkgUrl('data/' + f + '.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(unzip)
      .then(b => { if (mine !== turn) return; e.buf = b; jobs.push(() => open(e)); waiting--; }).catch(x => { if (mine !== turn) return; failed = failed || new Error(`data/${f}.bin: ${x.message}`); waiting--; });
  }
  // one slice: at most about `ms`; true when everything is in
  function done(ms = 10) {
    if (failed) throw failed; const t0 = performance.now();
    while (jobs.length && performance.now() - t0 < ms) { const j = jobs.shift(); if (j(ms - (performance.now() - t0)) === false) jobs.unshift(j); }
    return !jobs.length && !waiting;
  }
  function open(e) {
    const dv = new DataView(e.buf); if (dv.getUint32(0, true) !== 0x31463344) throw new Error(`data/${e.name}.bin is not a D3F1 file`);
    const n = dv.getUint32(4, true), h = e.head || JSON.parse(new TextDecoder().decode(new Uint8Array(e.buf, 8, n))), base = Math.ceil((8 + n) / 4) * 4; e.head = h;
    const view = a => new TYPE[a[2]](e.buf, base + a[0], a[1]), once = (all, k, v) => { if (all[k]) throw new Error(`FORMS: '${k}' is in two files (${e.name} is one)`); all[k] = v; };
    for (const k in h.anchors) once(anchors, k, { v: h.anchors[k] });
    stats[e.name] = h.stats || {}; for (const k in h.stats) if (h.stats[k] && h.stats[k].px) stats[k] = h.stats[k];
    for (const k in h.meshes) { const L = []; once(meshes, k, L); h.meshes[k].forEach((l, i) => jobs.push(() => { L[i] = geoOf(k + ' ' + i, l, view); })); }
    for (const k in h.crowds) { const c = h.crowds[k], A = c.arrays; once(crowds, k, { of: c.of, n: c.n, pos: view(A.iPos), quat: view(A.iQuat), tint: view(A.iTint), win: view(A.iWin), geos: [] }); }
    // (the Worker's pictures are plain bytes by now)
    if (e.pics) { for (const k in e.pics) { const p = e.pics[k], put = (q, name, colour) => jobs.push(() => { texs[name] = texOf(new THREE.DataTexture(new Uint8Array(q.buf), q.w, q.h, one(k) ? THREE.RedFormat : THREE.RGBAFormat), name, colour && !one(k), h.maps[k]); }); if (p.nrm) put(p.nrm, k + '.nrm', false); if (p.col) put(p.col, k, true); } e.pics = null; return; }
    for (const k in h.maps) { const m = h.maps[k], part = a => createImageBitmap(new Blob([new Uint8Array(e.buf, base + a[0], a[1])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); picture(k, m, part); }
  }
  function geoOf(name, l, view) {
    const g = new THREE.BufferGeometry(); g.name = name;
    for (const k in l.arrays) if (ATTR[k]) { const a = view(l.arrays[k]); g.setAttribute(k, new THREE.BufferAttribute(a, ATTR[k][0], !!ATTR[k][1] && !(a instanceof Float32Array))); }
    g.setIndex(new THREE.BufferAttribute(view(l.arrays.index), 1)); const b = l.box;
    g.userData = { box: b, thickMax: l.thickMax || 1, tris: l.tris, leave: l.arrays.leave ? view(l.arrays.leave) : null };
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(b[0][0] + b[1][0] / 2, b[0][1] + b[1][1] / 2, b[0][2] + b[1][2] / 2), Math.hypot(b[1][0], b[1][1], b[1][2]) / 2);
    return g;
  }
  // a picture: the browser reads it off the main thread; colour and alpha come apart (so neither is spoilt by the other)
  // and are joined here, a few rows at a time
  function picture(name, m, part) {
    const mine = turn, want = [m.col, m.alpha, m.nrm].map(a => (a ? part(a).then(b => { if (mine === turn) open_.add(b); else shut(b); return b; }) : null)); waiting++;
    Promise.all(want).then(([col, alpha, nrm]) => {
      if (mine !== turn) return; waiting--; if (nrm) jobs.push(() => { texs[name + '.nrm'] = texOf(new THREE.Texture(nrm), name + '.nrm', false, m); });
      const lone = one(name); if (!col) return; if (!alpha && !lone) { jobs.push(() => { texs[name] = texOf(new THREE.Texture(col), name, true, m); }); return; }
      const w = col.width, h = col.height, out = new Uint8Array((lone ? 1 : 4) * w * h), ctx = b => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, w, h); shut(b); return x; };
      let A = null, B = null, y = 0; jobs.push(() => { A = ctx(col); }, () => { if (alpha) B = ctx(alpha); }, ms => {
        const t0 = performance.now(); while (y < h && performance.now() - t0 < ms) { const r = Math.min(16, h - y), a = A.getImageData(0, y, w, r).data; if (lone) { for (let i = 0, o = w * y; i < w * r; i++) out[o + i] = a[4 * i]; y += r; continue; } const b = B.getImageData(0, y, w, r).data, o = 4 * w * y; for (let i = 0; i < 4 * w * r; i += 4) { out[o + i] = a[i]; out[o + i + 1] = a[i + 1]; out[o + i + 2] = a[i + 2]; out[o + i + 3] = b[i]; } y += r; }
        if (y < h) return false; texs[name] = texOf(new THREE.DataTexture(out, w, h, lone ? THREE.RedFormat : THREE.RGBAFormat), name, !lone, m); return true;
      });
    }).catch(x => { if (mine !== turn) return; failed = failed || new Error(`the picture '${name}': ${x.message}`); waiting--; });
  }
  // (a picture whose name ends in .r holds one number a texel: a quarter of the room on the card)
  const one = name => /\.r$/.test(name);
  function texOf(t, name, colour, m) {
    t.name = 'form ' + name; t.flipY = false; t.wrapS = t.wrapT = m.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
    if (colour) { if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding; }   // (r128 is a developer's choice)
    t.needsUpdate = true; return t;
  }

  // ---- sizes: from how many px each level is drawn, finest first (the model file's; else the plan's table) ----
  function pxOf(name, n) { const s = stats[name], p = s && s.px && s.px.length === n ? s.px : null; return p || [600, 250, 60, 12].slice(4 - Math.min(4, n)); }
  // how many of a rising list (every stride-th number, from first) lie under Z
  function under(a, n, Z, stride, first) { let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (a[stride * m + first] < Z) lo = m + 1; else hi = m; } return lo; }
  const left = (g, Z) => { const L = g.userData.leave; return L ? Math.min(g.index.count, 96 * under(L, L.length, Z, 1, 0)) : 3 * g.userData.tris; };
  function trim(o, Z) { const g = o.geometry, n = left(g, Z); if (g.userData.leave) { g.setDrawRange(0, n); if (!n) o.visible = false; } return n / 3; }
  const solo = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; o.visible = false; return o; };

  function geo(name, level = 0) {
    if (crowds[name]) return copies(name, crowds[name], null)[Math.min(level, crowds[name].geos.length - 1)];
    const L = get('mesh', meshes, name); return L[Math.max(0, Math.min(L.length - 1, level))];
  }
  // a material a level: each level has its own box (uBox0, uBox1). One given twice is copied, the shared uniforms still shared
  const each = (L, mat) => { const had = []; return i => {
    let m = mat(i); if (had.includes(m)) { const U = m.uniforms || {}, [a, b] = L[i].userData.box, v = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }); m = m.clone(); m.uniforms = Object.assign({}, U, { uBox0: v(...a), uBox1: v(...b), uFoot: v(a[0] + b[0] / 2, a[1], a[2] + b[2] / 2), uThickMax: { value: L[i].userData.thickMax }, uMorph: { value: 1 }, uBorn: { value: 1 }, uSwap: { value: new THREE.Vector3(1, 0, .03) } }); }
    had.push(m); return m;
  }; };
  function figure(name, mat) {
    const L = get('mesh', meshes, name), P = pxOf(name, L.length), last = L.length - 1, G = new THREE.Group(), from = P[last] * SMALL, own = each(L, mat), M = L.map((g, i) => { const o = solo(g, own(i), `${name} ${i}`); G.add(o); return o; });
    G.name = name; G.draws = G.tris = 0;
    // px: how wide it is now, seen from the seat (D3.px). Gives the level shown, or -1. Just after a finer one has taken over the one
    // before it is still drawn: they melt over (D3.melt)
    const level = px => { if (px < from) return -1; for (let i = 0; i < last; i++) if (px >= P[i]) return i; return last; };
    G.at = (Z, px) => {
      const k = level(px), w = D3.meltW(Z), here = k >= 0 && k < last ? decades(px, P[k]) : Infinity;
      G.draws = G.tris = 0;
      for (let i = 0; i <= last; i++) {
        const o = M[i], old = i === k + 1 && here < w, on = i === k || old; o.visible = on; if (!on) continue; const U = o.material.uniforms;
        if (U && U.uBorn) U.uBorn.value = i === last ? ease(decades(px, from) / BORN) : 1; if (U && U.uMorph) U.uMorph.value = i === last ? 1 : ease(decades(px, P[i]) / MORPH);
        D3.melt(o.material, old ? Infinity : here, old ? here : -Infinity, w);
        const n = trim(o, Z); if (o.visible) { G.draws++; G.tris += n; }
      }
      return k;
    };
    // what at(Z, px) draws, { draws, tris }, without a change (for a set's counts)
    G.count = (Z, px) => { const c = { draws: 0, tris: 0 }, k = level(px), n = i => { const t = left(L[i], Z) / 3; if (t) { c.draws++; c.tris += t; } }; if (k >= 0) { n(k); if (k < last && decades(px, P[k]) < D3.meltW(Z)) n(k + 1); } return c; };
    return G;
  }
  // a crowd's copies on each level: a copy is there from its Zin, on the coarsest level; the next takes over where it has
  // grown to that level's px (it is `from` px wide at its Zin; or px0(i) is given: its px at Z 0), up to its own Zout.
  // Every level keeps only the copies that ever reach it, in leaving order
  const copies = (name, c, px0) => { const g = sorted(name, c, px0); let r; do r = g.next(); while (!r.done); return r.value; };
  function* sorted(name, c, px0) {
    if (px0 && c.own && c.own.px0 === px0) return c.own.out;
    if (c.geos.length && !px0) return c.geos;
    const L = get('mesh', meshes, c.of), P = pxOf(c.of, L.length), last = L.length - 1, from = P[last] * SMALL, W = c.win, start = (i, l) => (l === last ? W[2 * i] : px0 ? Math.min(W[2 * i], Math.log10(px0(i) / P[l])) : W[2 * i] - Math.log10(P[l] / from)), out = [];
    for (let l = 0; l <= last; l++) {
      const I = []; for (let i = 0; i < c.n; i++) { if (i % 1024 === 1023) yield; const a = start(i, l), b = Math.max(W[2 * i + 1], l ? start(i, l - 1) : -Infinity); if (a > b) I.push([i, a, b]); }
      yield; I.sort((p, q) => p[2] - q[2] || p[0] - q[0]); yield;
      const n = I.length, pick = (a, k) => { const o = new a.constructor(k * n); for (let j = 0; j < n; j++) for (let e = 0; e < k; e++) o[k * j + e] = a[k * I[j][0] + e]; return o; }, win = new Float32Array(2 * n); let top = -Infinity; I.forEach((e, j) => { win[2 * j] = e[1]; win[2 * j + 1] = e[2]; top = Math.max(top, e[1]); });
      yield; const g = new THREE.InstancedBufferGeometry(), s = L[l]; g.name = `${name} ${l}`; g.index = s.index; for (const k in s.attributes) g.setAttribute(k, s.attributes[k]);
      for (const [k, a] of [['iPos', pick(c.pos, 4)], ['iQuat', pick(c.quat, 4)], ['iTint', pick(c.tint, 4)], ['iWin', win]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, ATTR[k][0], !!ATTR[k][1]));
      g.userData = Object.assign({}, s.userData, { leave: null, win, n, top, ins: Float32Array.from(I, e => e[1]).sort() }); g.boundingSphere = s.boundingSphere; g.instanceCount = 0; out.push(g);
    }
    if (!px0) c.geos = out; else c.own = { px0, out };
    return out;
  }
  // on every level but the coarsest a copy is not born again: it starts on the coarser level's surface and grows out of it,
  // each at its own time: sets/look.js does so where D3_GROWN is defined
  function grown(m) {
    m.defines = m.defines || {}; if (!m.defines.D3_GROWN) { m.defines.D3_GROWN = 1; m.needsUpdate = true; } return m;
  }
  function swarm(name, mat, px0) {
    const c = get('crowd', crowds, name), S = copies(name, c, px0), last = S.length - 1, G = new THREE.Group(), own = each(S, mat), M = S.map((g, i) => { const m = own(i); if (!(m.defines && m.defines.D3_CROWD)) { m.defines = Object.assign(m.defines || {}, { D3_CROWD: 1 }); m.needsUpdate = true; } if (i < last) grown(m); const o = solo(g, m, `${name} ${i}`); o.renderOrder = .01 * (last - i); G.add(o); return o; });
    G.name = name; G.draws = G.tris = 0;
    // the prefix that has not left (one that gives way to the next level stays while the two melt over: D3.meltW); the shader hides
    // those not born yet. Gives how many copies are drawn
    G.at = Z => {
      let all = 0; const w = D3.meltW(Z); G.draws = G.tris = 0;
      for (let i = 0; i <= last; i++) { const g = S[i], u = g.userData, n = Z <= u.top ? under(u.win, u.n, Z + w, 2, 1) : 0; g.instanceCount = n; if (n) D3.melting(M[i].material, n > under(u.win, u.n, Z, 2, 1) || (i < last && under(u.ins, u.n, Z + w, 1, 0) > under(u.ins, u.n, Z, 1, 0))); M[i].visible = n > 0; if (n) { G.draws++; G.tris += n * u.tris; all += n; } }
      return all;
    };
    return G;
  }
  // (geometries are let go with the scene that shows them; the pictures and the files' memory here)
  function dispose() { for (const end of [...crew]) end(); turn++; waiting = 0; failed = null; jobs.length = 0; for (const k in texs) { texs[k].dispose(); delete texs[k]; } for (const b of [...open_]) shut(b); for (const all of [files, meshes, crowds, anchors, stats]) for (const k in all) delete all[k]; }
  return {
    load, geo, levels: name => (crowds[name] ? get('mesh', meshes, crowds[name].of) : get('mesh', meshes, name)).length, figure, swarm, trim, dispose, away, sort: (name, px0) => sorted(name, get('crowd', crowds, name), px0), crowd: name => get('crowd', crowds, name), tex: name => get('picture', texs, name), anchor: name => (anchors[name] ? anchors[name].v : null), stats: name => stats[name] || {},
    has: (kind, name) => !!({ mesh: meshes, crowd: crowds, tex: texs, anchor: anchors })[kind][name],
  };
})();
return FORMS;
})();

// ---- src/sets/look.js, in a scope of its own
const D3 = (function () {
// The light and the materials of All the way in 3 (D3; the plan's 01-look-and-base.md, sections 1 and 4). One warm key light
// that follows the fall from the Earth to the DNA, the medium round it, eight shader families, one line that writes the
// picture, the three ways a level is cut, and the fine grain, drawn here at the load. A helpers file, not a set.
//   D3.u        the one shared uniform object (every material holds its entries by reference); only D3.apply writes it
//   D3.apply(Z, t, { az, xr, ar, linear, eye })   light, medium, haze, slab, output: a function of Z and t alone
//   D3.mood(Z)  { aperture, focusHeight, air, keyDir } for the laptop's lens
//   D3.mat(family, { geo, gloss, cut, inside, grain, morph, crowd, sun, haze, pull, leave, under, move, side, soft, uniforms, body })
//               (leave: true, it goes outside in, by its uGone, D3.leave; under: 1, its cut yields to a solid it runs into;
//               inside: slab, ball, tube, mixed, own, or for a short rod or a ring, whose size uRod gives, rod and ring)
//   D3.melt(m, here, over, w)  a change of level as a true blend   D3.melting(m, on)  a crowd's   D3.meltW(Z)  how long it takes, decades
//   D3.leave(Z, z0, z1, r0, r1)  that radius   D3.edge(Z)  the radii between which AR lets things go into your room
//   D3.px(at, size)  D3.lin(hex)  D3.first(z, order)  D3.ops(material)  D3.limit(material)  D3.prep()  D3.curve(x)
// All light is worked out in the content's frame, linear, once a pixel, for each eye: no three.js lights, no tone mapping by
// three.js, no hashed noise; derivatives only for the width of a pixel at an edge and at a highlight. Every edge a material cuts (the
// plane, the cap and its line, uGone) is a share of the pixel, d3Cov, given to the card as coverage (cover() below). The curve is after Hejl and Burgess-Dawson; the tangent frame Duff and others
// 2017. How wet things are drawn (low roughness, the key's lobe and a long cool strip that is not there) follows the
// method of Cloud Forest by Robin Witzner (MIT), written anew here: no code of theirs is copied.

// The mood (section 1): a row a zoom Z, eased between rows by smoothstep on Z. Colours as they look on a screen (sRGB), turned
// linear in code, x their strength in linear light. key: colour, x, bearing (degrees from north, clockwise), up, view (1: the
// bearing is held to the view, not to the ground: a page's slow turn is taken back). fill: the sky's light from above, bounce:
// the ground's from below. med: the medium and the horizon, given as it shows on the screen; top: the same overhead. haze a unit; exp exposure; ap, fh the lens's
// aperture and focus height; lamps 0 to 1. Then the free colours: sky, what wet things mirror; rim, the thin cool edge (a
// water's horizon); thru, the light that comes through thin things; strip, the cool strip's bearing, height over the horizon
// (degrees, held as the key is) and its circle's offset; soft, how far light reaches round an edge.
const D3_MOOD = [
  { Z: 7.3, key: ['#ffe9d0', 3.4, 276, 27, 0], fill: ['#3a5a9c', 1.70], bounce: ['#1a2440', 0.48], med: '#0b1020', top: '#070b18', haze: 0, exp: .60, ap: 0, fh: 0, lamps: 1, sky: ['#7fa6f0', .8], rim: ['#5f9cff', .40], thru: ['#ffd9a8', 1.0], strip: [60, 25, .55], soft: .06 },
  { Z: 7.0, key: ['#ffe9d0', 3.4, 279, 24, 0], fill: ['#3a5a9c', 1.70], bounce: ['#1a2440', 0.48], med: '#0b1020', top: '#070b18', haze: 0, exp: .60, ap: 0, fh: 0, lamps: 1, sky: ['#7fa6f0', .8], rim: ['#5f9cff', .40], thru: ['#ffd9a8', 1.0], strip: [60, 25, .55], soft: .06 },
  { Z: 6.7, key: ['#ffd9b0', 3.3, 286, 17, 0], fill: ['#3a5a9c', 1.76], bounce: ['#1f2640', 0.48], med: '#0e1428', top: '#090e20', haze: 0, exp: .62, ap: 0, fh: 0, lamps: 1, sky: ['#7fa6f0', .8], rim: ['#5f9cff', .36], thru: ['#ffd0a0', 1.2], strip: [60, 25, .55], soft: .06 },
  { Z: 6.4, key: ['#ffc890', 3.1, 295, 10, 0], fill: ['#465fa0', 1.76], bounce: ['#443c4c', 0.91], med: '#141a34', top: '#0d1230', haze: .005, exp: .66, ap: .03, fh: 0, lamps: 1, sky: ['#8ca8ea', .8], rim: ['#6f9cf4', .30], thru: ['#ffc48c', 1.4], strip: [60, 25, .55], soft: .08 },
  { Z: 6.0, key: ['#ffb27a', 3.0, 302, 4, 0], fill: ['#5266a4', 1.72], bounce: ['#54444a', 0.88], med: '#1b2140', top: '#121840', haze: .01, exp: .70, ap: .05, fh: 0, lamps: 1, sky: ['#9aacea', .8], rim: ['#e0a890', .25], thru: ['#ffb070', 1.6], strip: [60, 25, .55], soft: .10 },
  { Z: 4.6, key: ['#ffa876', 2.7, 303, 9, 0], fill: ['#6c7ab4', 1.55], bounce: ['#5c4a3c', 0.80], med: '#454d66', top: '#28325e', haze: .02, exp: 1.0, ap: .15, fh: 0, lamps: 1, sky: ['#98a4e4', .7], rim: ['#f0a890', .24], thru: ['#ff9a5c', 1.0], strip: [60, 25, .55], soft: .15 },
  { Z: 3.6, key: ['#ffbd8c', 2.9, 288, 17, 0], fill: ['#7a8cbc', 1.36], bounce: ['#6a5238', 0.74], med: '#99a0a6', top: '#4a72ae', haze: .02, exp: .84, ap: .25, fh: 0, lamps: .5, sky: ['#a8b4e4', .7], rim: ['#ffc09a', .22], thru: ['#ffc070', 1.4], strip: [60, 30, .50], soft: .15 },
  { Z: 2.6, key: ['#ffdeb8', 2.9, 270, 32, 0], fill: ['#7f9ccc', 1.18], bounce: ['#6b5f33', 0.61], med: '#bdb2a6', top: '#5b92d4', haze: .02, exp: .58, ap: .30, fh: 0, lamps: 0, sky: ['#c4d4f0', .8], rim: ['#dfe6ff', .15], thru: ['#dcee6c', 1.8], strip: [60, 35, .50], soft: .18 },
  { Z: -.5, key: ['#ffdeb8', 2.9, 270, 32, 0], fill: ['#7f9ccc', 1.18], bounce: ['#5c3a2c', 0.65], med: '#bdb2a6', top: '#5b92d4', haze: .02, exp: .58, ap: .55, fh: 0, lamps: 0, sky: ['#c4d4f0', .9], rim: ['#dfe6ff', .15], thru: ['#ff7a40', 1.6], strip: [55, 35, .50], soft: .20 },
  { Z: -1.2, key: ['#ffdcb8', 2.8, 270, 36, 0], fill: ['#8286b0', 1.04], bounce: ['#7a2c22', 0.77], med: '#3a1616', top: '#2a0d12', haze: .05, exp: .60, ap: .60, fh: .4, lamps: 0, sky: ['#cfdcff', 1.1], rim: ['#b8b4ff', .14], thru: ['#ff5a38', 1.4], strip: [50, 35, .45], soft: .20 },
  { Z: -2.5, key: ['#ffe2c4', 2.8, 300, 46, 1], fill: ['#9a88ac', 0.99], bounce: ['#6a1c20', 0.88], med: '#3b141c', top: '#2a0d16', haze: .07, exp: .60, ap: .55, fh: .4, lamps: 0, sky: ['#cfdcff', 1.1], rim: ['#b0a8ff', .14], thru: ['#ff5440', 1.3], strip: [50, 35, .45], soft: .20 },
  { Z: -4.0, key: ['#ffe6cf', 2.7, 300, 46, 1], fill: ['#9894b8', 0.99], bounce: ['#6a2c2c', 0.85], med: '#3a1a28', top: '#26101e', haze: .08, exp: .60, ap: .65, fh: .4, lamps: 0, sky: ['#cfe0ff', 1.1], rim: ['#b0b0ff', .15], thru: ['#ff6a50', 1.3], strip: [50, 35, .45], soft: .22 },
  { Z: -5.0, key: ['#ffe0b8', 2.7, 300, 46, 1], fill: ['#8cb0b0', 1.02], bounce: ['#7a4428', 1.04], med: '#22302e', top: '#141f22', haze: .08, exp: .60, ap: .75, fh: .4, lamps: 0, sky: ['#c8f0f0', 1.0], rim: ['#98dcd8', .14], thru: ['#ff9440', 1.3], strip: [50, 35, .45], soft: .25 },
  { Z: -6.0, key: ['#ffe4c8', 2.8, 300, 46, 1], fill: ['#9494d4', 0.99], bounce: ['#3a2a58', 0.85], med: '#2a2240', top: '#1a1634', haze: .07, exp: .60, ap: .85, fh: .3, lamps: 0, sky: ['#d4d0ff', 1.0], rim: ['#a89cff', .16], thru: ['#ffa070', 1.6], strip: [50, 35, .45], soft: .35 },
  { Z: -7.3, key: ['#fff0d4', 3.0, 300, 46, 1], fill: ['#86a4ff', 0.94], bounce: ['#241c44', 0.85], med: '#1d1d3a', top: '#11122c', haze: .05, exp: .60, ap: 1, fh: 0, lamps: 0, sky: ['#cfe0ff', 1.1], rim: ['#90b0ff', .18], thru: ['#ffc890', 1.5], strip: [50, 35, .45], soft: .28 },
  { Z: -8.4, key: ['#fff3dc', 3.2, 300, 46, 1], fill: ['#8cb6ff', 0.94], bounce: ['#1d1a3c', 0.90], med: '#161b34', top: '#0e1228', haze: .03, exp: .60, ap: 1, fh: 0, lamps: 0, sky: ['#cfe4ff', 1.2], rim: ['#88b4ff', .20], thru: ['#ffd8a8', 1.5], strip: [50, 35, .45], soft: .25 },
];

const D3 = (() => {
  // ================================================================ colour ==
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const toLin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const lin3 = h => hex(h).map(toLin);
  const lin = lin3;   // ([r, g, b], linear: a uniform takes it as it is, GLSL text takes it spread)
  // d3Curve in JavaScript, and the linear value that shows as v (the medium is given as it shows)
  const curve = c => { const q = 6.2 * c; return c * (q + .5) / (c * (q + 1.7) + .06); };
  const uncurve = v => { const a = 6.2 * (1 - v), b = .5 - 1.7 * v; return (-b + Math.sqrt(b * b + .24 * a * v)) / (2 * a); };

  // =========================================================== the numbers ==
  // your eyes over the focus, units (0.7 m up, 1.2 m back, 0.36 m a unit); the page's camera 3.5 units off; the far sphere 12 m
  const UNIT = .36, SEAT = [0, .7 / UNIT, 1.2 / UNIT], PAGE = 3.5, FAR = 12 / UNIT, PLANE = .4, WRAP = [.36, .16, .10], D2R = Math.PI / 180;
  // where the haze closes: Z, from, to (units off the focus): open but over the opened body and from the cells inwards
  const CLOSE = [[-.35, .8 * FAR, FAR], [-.7, 3.5, 5.5], [-1.05, 3.3, 4.9], [-1.2, 3.3, 4.9], [-1.5, .8 * FAR, FAR], [-3.9, .8 * FAR, FAR], [-4.2, 8, 14]];
  // AR: up to where all that is drawn stands whole, and where it has gone over into your room (units off the focus): the far
  // band, but over the opened body, where the island of it ends just past the haze's own edge. AIR: outdoors, how far off
  // (true units from the seat) the air has taken everything: a ground, a tower and a tree may go once they are past it
  const EDGE = [[-.35, .8 * FAR, FAR], [-.7, 5.5, 6], [-1.2, 4.9, 5.4], [-1.5, .8 * FAR, FAR], [-3.9, .8 * FAR, FAR], [-4.2, 14, 16.5]], AIR = 400;
  const v2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) }), v1 = x => ({ value: x });
  const w1 = w => 1 / (1 + w), wn = w => w / (1 + w);
  const u = {
    uKey: v3(-.85, .53, 0), uKeyC: v3(1, 1, 1), uFillA: v3(.2, .2, .2), uFillB: v3(0, 0, 0), uSky: v3(1, 1, 1), uRim: v3(0, 0, 0), uThruC: v3(1, 1, 1),
    uWrap: v2(1, 0), uWrapA: v3(...WRAP.map(w1)), uWrapB: v3(...WRAP.map(wn)), uStrip: v4(1, 0, 0, .5), uExp: v1(1), uLamps: v1(0),
    uPlane: v1(PLANE), uCut: v1(PLANE), uLid: v1(PLANE), uTide: v1(PLANE), uZ: v1(7.3), uT: v1(0), uSeat: v3(...SEAT), uHaze: v4(0, 3.859, FAR, 1), uClose: v2(.8 * FAR, FAR), uEdge: v4(1, 0, 0, AIR),
    uMed: v4(0, 0, 0, 0), uTop: v3(0, 0, 0), uFin: v1(1), uFarD: v1(50 / 49.95), uNearD: v1(2.5 / 49.95), uGrain: v1(null), uNoise: v1(null), uCI: v1(null), uRootW: v1(null),
    uSwapW: v1(.015),   // (how long a change of level takes, decades: meltW)
    uPx: v1(400), uTime: v1(0),   // (the kit's own two, K.U's: half the picture's height in pixels, for points; seconds)
  };
  u.uCI.value = new THREE.Matrix4(); u.uRootW.value = new THREE.Matrix4();

  // the mood's rows as numbers, colours linear with their strength in them (the medium: the value that shows as written)
  const COL = { Z: 0, key: 1, brg: 4, up: 5, view: 6, fill: 7, bnc: 10, med: 13, haze: 16, exp: 17, ap: 18, fh: 19, lamps: 20, sky: 21, rim: 24, thru: 27, sb: 30, su: 31, sh: 32, soft: 33, top: 34 }, WIDE = 37;
  const rows = D3_MOOD.map(m => {
    const c = a => lin3(a[0]).map(v => v * a[1]), r = new Float64Array(WIDE), put = (k, a) => a.forEach((v, i) => { r[COL[k] + i] = v; });
    put('Z', [m.Z]); put('key', c(m.key)); put('brg', m.key.slice(2)); put('fill', c(m.fill)); put('bnc', c(m.bounce)); put('med', hex(m.med).map(uncurve));
    put('haze', [m.haze, m.exp, m.ap, m.fh, m.lamps]); put('sky', c(m.sky)); put('rim', c(m.rim)); put('thru', c(m.thru)); put('sb', m.strip); put('soft', [m.soft]); put('top', hex(m.top).map(uncurve));
    return r;
  });
  const step3 = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  function row(Z, out) {
    let i = 0; while (i < rows.length - 2 && Z < rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], k = step3((a[0] - Z) / (a[0] - b[0]));
    for (let j = 0; j < WIDE; j++) out[j] = a[j] + (b[j] - a[j]) * k;
    return out;
  }
  // towards a bearing and a height, in the content's frame (east +x, up +y, north -z); turn: degrees a page has turned it
  const aim = (v, brg, up, turn) => { const b = (brg + turn) * D2R, e = up * D2R; return v.set(Math.cos(e) * Math.sin(b), Math.sin(e), -Math.cos(e) * Math.cos(b)); };

  // ============================================================= each frame ==
  // o: { az: how far a page has turned the content about its up, degrees (dive's DIVE.az); xr, ar; linear: the lens finishes the
  // picture; eye: [x, y, z], the placed seat over the focus in the content's frame, units (else the headset's seat, or the page's
  // 3.5 off) }. Beside them, all optional: near, far (the camera's depth, for the cut; never a reversed one: the shell makes none, and the cut and the backdrop would need their own sums for it); root: the group to take uRootW
  // and uCI from (its matrices up to date), for whoever does not write those two himself as DIVE does.
  const M = new Float64Array(WIDE), M2 = new Float64Array(WIDE), NONE = {};
  let turned = 0, seatPx = 0;
  const BAND = new THREE.Vector2();
  // a table's two distances at Z, eased as their logarithms
  function zone(T, Z, v) {
    let i = 0; while (i < T.length - 1 && Z < T[i + 1][0]) i++;
    const a = T[i], c = T[Math.min(i + 1, T.length - 1)], k = a === c || Z >= a[0] ? 0 : step3((a[0] - Z) / (a[0] - c[0]));
    return v.set(a[1] * Math.pow(c[1] / a[1], k), a[2] * Math.pow(c[2] / a[2], k));
  }
  const mul = (v, r, c, k) => v.set(r[c] * k, r[c + 1] * k, r[c + 2] * k);
  function apply(Z, t, o) {
    o = o || NONE;
    const r = row(Z, M), x = r[COL.exp], ar = !!(o.xr && o.ar), root = o.root;
    u.uZ.value = Z; u.uSwapW.value = meltW(Z); u.uT.value = u.uTime.value = t;
    if (root) { u.uRootW.value.copy(root.matrixWorld); u.uCI.value.copy(root.matrixWorld).invert(); }
    // the light: colours times strength times exposure
    turned = o.xr ? 0 : (o.az || 0);
    aim(u.uKey.value, r[COL.brg], r[COL.up], r[COL.view] * turned);
    mul(u.uKeyC.value, r, COL.key, x); mul(u.uSky.value, r, COL.sky, x); mul(u.uRim.value, r, COL.rim, x); mul(u.uThruC.value, r, COL.thru, x);
    const f = COL.fill, b = COL.bnc, h = x / 2;
    u.uFillA.value.set((r[f] + r[b]) * h, (r[f + 1] + r[b + 1]) * h, (r[f + 2] + r[b + 2]) * h);
    u.uFillB.value.set((r[f] - r[b]) * h, (r[f + 1] - r[b + 1]) * h, (r[f + 2] - r[b + 2]) * h);
    u.uWrap.value.set(w1(r[COL.soft]), wn(r[COL.soft]));
    { const s = u.uStrip.value, bb = (r[COL.sb] + r[COL.view] * turned) * D2R, e = r[COL.su] * D2R; s.set(Math.cos(e) * Math.sin(bb), Math.sin(e), -Math.cos(e) * Math.cos(bb), r[COL.sh]); }
    u.uExp.value = x; u.uLamps.value = r[COL.lamps];
    // the medium and the haze, measured from the placed seat
    u.uMed.value.set(r[COL.med], r[COL.med + 1], r[COL.med + 2], ar ? 1 : 0); u.uTop.value.set(r[COL.top], r[COL.top + 1], r[COL.top + 2]);
    if (o.xr) u.uSeat.value.set(SEAT[0], SEAT[1], SEAT[2]);
    else u.uSeat.value.set(0, 0, 1).transformDirection(u.uCI.value).multiplyScalar(PAGE);
    if (o.eye) u.uSeat.value.set(o.eye[0], o.eye[1], o.eye[2]);
    const off = u.uSeat.value.length();
    seatPx = 370 * off;
    u.uHaze.value.set(r[COL.haze], off, FAR, step3((Z - .95) / .35));
    if (ar) u.uClose.value.set(1e3, 2e3); else zone(CLOSE, Z, u.uClose.value);   // (in AR nothing closes: the far band lets go, and a colour closed to first is a dark rim before your room)
    // (AR's far band as the two numbers of a line in the square of the distance; outdoors the haze's zone counts for what is
    // pulled only from the window on)
    zone(EDGE, Z, BAND);
    { const d = 1 / (BAND.y * BAND.y - BAND.x * BAND.x); u.uEdge.value.set(ar ? BAND.y * BAND.y * d : 1, ar ? d : 0, step3((-.35 - Z) / .15), AIR); }
    // the slab (PL.slab), the output
    const s = PL.slab(Z);
    u.uPlane.value = PLANE; u.uCut.value = s.cut; u.uLid.value = s.lid; u.uTide.value = s.tide;
    u.uFin.value = o.linear ? 0 : 1;
    { const n = o.near || .05, q = o.far || 50; u.uFarD.value = q / (q - n); u.uNearD.value = n * u.uFarD.value; }
  }
  // the lens's numbers at Z (one object, refilled); keyDir in the content's frame, as last turned
  const MOOD = { aperture: 0, focusHeight: 0, air: 0, keyDir: new THREE.Vector3() };
  function mood(Z) {
    const r = row(Z, M2);
    MOOD.aperture = r[COL.ap]; MOOD.focusHeight = r[COL.fh]; MOOD.air = Math.min(1, 10 * r[COL.haze]);
    aim(MOOD.keyDir, r[COL.brg], r[COL.up], r[COL.view] * turned);
    return MOOD;
  }
  // how a thing that still shows goes: the radius round the focus, for its uGone (D3.mat's leave: true), from r0 units at Z = z0
  // to r1 at z1 (nearer than anything of it stands: then it may go). Outside in, so what is left of it is always whole
  const leave = (Z, z0, z1, r0, r1) => (Z >= z0 ? 1e4 : r0 * Math.pow(r1 / r0, step3((z0 - Z) / (z0 - z1))));
  // a thing's width in pixels as seen from the seat (at: its place over the focus, size: its width, both in units): 370 a unit
  // at the focus, on a page too, so a model's levels change at the same Z everywhere
  const px = (at, size) => { const s = u.uSeat.value, x = at.x === undefined ? at[0] : at.x, y = at.y === undefined ? at[1] : at.y, z = at.z === undefined ? at[2] : at.z; return size * (seatPx || 370 * 3.859) / Math.max(1e-3, Math.hypot(x - s.x, y - s.y, z - s.z)); };
  // the order of drawing inside one step of it: what stands nearer the seat first (z: its place towards you, units)
  const first = (z, order = 0) => order + .5 - .4 * Math.max(-1, Math.min(1, z / FAR));

  // ================================================================ the text ==
  // Every shared name, declared once in both stages and at one precision (half precision comes after them, for the leaves):
  // a set's own body, move and inside use them without declaring them again
  const UNI = `
uniform highp mat4 uCI, uRootW;
uniform highp vec3 uKey, uKeyC, uFillA, uFillB, uSky, uRim, uThruC, uWrapA, uWrapB, uSeat, uBox0, uBox1, uFoot, uTop, uRod;
uniform highp vec4 uMed, uStrip, uHaze, uEdge, uGround, uCap, uCapL;
uniform highp vec2 uWrap, uClose, uHollow;
uniform highp float uFin, uFarD, uNearD, uExp, uLamps, uPlane, uCut, uLid, uTide, uZ, uT, uShare, uGone, uScale, uField, uThickMax, uBorn, uMorph, uGrainK, uGrainA, uCapK, uPx, uSwapW;
uniform highp vec3 uSwap;
uniform highp sampler2D uNoise;
#ifdef D3_ARRAY
uniform highp sampler2DArray uGrain;
#endif
`;
  const VARY = `
varying vec3 vP, vV, vL, vLV, vN;
varying vec4 vCol, vBake, vKind;
varying vec2 vUv;
varying float vMelt;
#ifndef D3_HPX
varying vec2 vHz; varying vec4 vFar;
#endif
#ifdef D3_CAP
varying vec4 vCut, vLine;
#endif
#ifdef D3_TAN
varying vec3 vT;
#endif
#ifdef D3_GRAIN
#ifdef D3_GUV
varying vec3 vGA, vGB;
#else
flat varying vec3 vGA, vGB;
#endif
flat varying vec2 vGx;
#endif
`;
  const CURVE = 'vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }\n';
  // what lies behind everything, seen from the placed seat along e: the one text for the backdrop and for the colour every far
  // or shut surface goes over into, so where a thing has gone nothing of it is left to see
  const FARC = `
vec3 d3Look(vec3 D) {
  float k = dot(D, uKey) * 0.5 + 0.5, h = min(1.0 - D.y, 1.0);
  return mix(uTop, uMed.rgb, h * h * h) * (0.75 + 0.6 * k * k + 0.25 * D.y);
}
vec3 d3Far(vec3 e) { return d3Look(normalize(e)); }
`;
  // haze a vertex (or, with haze: 'pixel', a pixel), measured from the seat, never from your head: vHz.x how much of the colour
  // behind has come over it, vHz.y (1 but in AR's far band) how much of it stands before your room. d3Shut: the closing zone,
  // by the square of the distance from the focus
  // (leave: true, a thing on its way out: past uGone units nothing of it is drawn, and the haze closes in on it by itself; not in AR, a dark rim before your room; a cut face does the same: d3CapPost)
  const SHUTC = 'float d3Shut(float r) { return smoothstep(uClose.x * uClose.x, uClose.y * uClose.y, r); }\n', SHUT = `
#ifdef D3_LEAVE
float d3Shut(float r) { float g = uGone * uGone; return max(smoothstep(uClose.x * uClose.x, uClose.y * uClose.y, r), (1.0 - uMed.w) * smoothstep(0.36 * g, 0.8 * g, r)); }
#else
${SHUTC}#endif
`;
  const HAZE = SHUT + `
void d3Haze(vec3 p, float d) {   // (d: how far p is from the seat)
  float r = dot(p, p), k = exp2(-uHaze.x * max(d - uHaze.y, 0.0)) * (1.0 - d3Shut(r));
  vHz = vec2(max(1.0 - k, uShare), clamp(uEdge.x - r * uEdge.y, 0.0, 1.0));
}
`;
  // the outdoor pull: what lies past the far sphere is drawn nearer along the same look, the same size. The air takes at most
  // 0.6 of a thing, and all of it at uEdge.w; in AR what is past the far band fades over Z 1.3 to .95
  const PULL = SHUT + `
vec3 d3Pull(vec3 p) {
  vec3 e = p - uSeat; float d = length(e), k = 0.86 * uHaze.z, x = max(d - k, 0.0), r = dot(p, p);
  float air = smoothstep(0.5 * uEdge.w, uEdge.w, d), h = min(1.0 - exp2(-uHaze.x * max(d - uHaze.y, 0.0)), 0.6);
  h = 1.0 - (1.0 - h) * (1.0 - air) * (1.0 - uEdge.z * d3Shut(r));
  vHz = vec2(max(h, uShare), mix(uHaze.w, 1.0, clamp(uEdge.x - r * uEdge.y, 0.0, 1.0)) * (1.0 - uMed.w * air));
  return uSeat + e * ((d - x + 0.12 * uHaze.z * x / (x + k)) / d);
}
`;
  const VERT = `
vec3 d3Oct(vec2 e) {
  vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0);
  n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t);
  return normalize(n);
}
vec3 d3Tan(vec3 n, float b) {
  float s = n.z < 0.0 ? -1.0 : 1.0, k = -1.0 / (s + n.z), m = n.x * n.y * k, a = b * 6.2586416;
  return cos(a) * vec3(1.0 + s * n.x * n.x * k, s * m, -s * n.x) + sin(a) * vec3(m, s + n.y * n.y * k, -n.y);
}
vec3 d3Place(vec3 position) { return uBox0 + position * uBox1; }
float d3Relief(float r) { return 1.0 - smoothstep(0.8 * uField, uField, r); }
vec3 d3Ride(vec2 xz, float depth, float s) { return vec3(xz.x * s, uPlane - depth * s * d3Relief(length(xz) * s), xz.y * s); }
vec3 d3Turn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
`;
  // the vertex head: the file's arrays decoded, a copy placed, born and folded away outside its window, the levels' morph, the
  // set's own movement, then the ride on the plane, the cut's radii, the grain's two directions and the haze. d3Move(p, n, at, q):
  // the point and its normal in the model's own frame, at the copy's place and scale, q its turn (at 0 and 1, q none, for a mesh)
  // D3_GROWN (FORMS.swarm, every level but the coarsest): a copy is not born again, it grows out of the coarser level's surface
  const VMAIN = `
attribute vec2 aN, aUv;
attribute vec4 aCol, aBake, aKind;
#ifdef D3_MORPH
attribute vec3 aFrom; attribute vec2 aFromN;
#endif
#ifdef D3_CROWD
attribute vec4 iPos, iQuat, iTint; attribute vec2 iWin;
#endif
#ifdef D3_CAP
attribute vec2 aCut;
#endif
D3_MOVE_TEXT
void main() {
  vec3 p = d3Place(position), n = d3Oct(aN), t = d3Tan(n, aBake.w);
#ifdef D3_MORPH
  float mo = uMorph;
#ifdef D3_GROWN
  mo *= smoothstep(0.0, 0.2, iWin.x - uZ);
#endif
  p = mix(d3Place(aFrom), p, mo); n = normalize(mix(d3Oct(aFromN), n, mo) + vec3(1e-5));
#endif
  vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vBake = vec4(aBake.xy, 1.0 - aBake.z, 1.0); vUv = aUv * D3_UVK;
  vKind = aKind * D3_KINDK * vec4(1.0, 1.0 / 255.0, 1.0, 1.0 / 255.0);
  vec4 at = vec4(0.0, 0.0, 0.0, 1.0), q = vec4(0.0, 0.0, 0.0, 1.0); float b = uBorn, on = 1.0; vec2 melt = uSwap.xy;
#ifdef D3_CROWD
  at = iPos; q = iQuat; vCol.rgb *= iTint.rgb * iTint.rgb; vBake.x *= iTint.a;
  on = step(uZ, iWin.x) * step(iWin.y - uSwapW, uZ);
  melt.y = max(melt.y, (iWin.y - uZ) / uSwapW);
#ifdef D3_GROWN
  melt.x = min(melt.x, (iWin.x - uZ) / uSwapW);
#else
  b *= smoothstep(0.0, 0.3, iWin.x - uZ);
#endif
#endif
  vMelt = min(2.0 * melt.x, 2.0 - 2.0 * melt.y);
  // (what light does in a hollow: it goes from wall to wall and takes their colour, so no shade is ever grey or black)
  { vec3 f = 1.0 / (1.0 - 0.9 * (1.0 - vBake.x) * min(vCol.rgb, vec3(0.9))); float g = dot(f, vec3(0.3, 0.5, 0.2)); vBake.x *= g; vCol.rgb *= f / g; }
#ifdef D3_MOVE
  d3Move(p, n, at, q);
#endif
  vL = p;
  vec3 eye = (uCI * vec4(cameraPosition, 1.0)).xyz;
#ifdef D3_RIDE
  // (places count down, normals and tangents stand up: the shape as it is seen; a copy turns about the upright alone)
  vec3 r = at.xyz + d3Turn(q, p) * at.w, m = d3Turn(q, n), tv = d3Turn(q, t);
  float sc = uScale * at.w, k = b * d3Relief(length(r.xz) * uScale); mat3 A = mat3(1.0, 0.0, 0.0, 0.0, -1.0, 0.0, 0.0, 0.0, 1.0);
  vP = d3Ride(r.xz, r.y * b, uScale); vN = normalize(vec3(m.x * k, m.y, m.z * k));
#else
  mat3 A = mat3(uCI) * mat3(modelMatrix); float m = length(A[0]), sc = m * at.w; A /= m;
#ifdef D3_CROWD
  vec3 c = (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz, o = A * d3Turn(q, p) * sc;
#else
  vec3 c = (uCI * (modelMatrix * vec4(at.xyz + uFoot, 1.0))).xyz, o = A * (d3Turn(q, p) - uFoot) * sc;
#endif
  b = max(b, 0.02); o.y *= b; vP = c + o; vN = A * d3Turn(q, n); vN = normalize(vec3(vN.x * b, vN.y, vN.z * b));
  vec3 tv = A * d3Turn(q, t);
#endif
  vCol.rgb = mix(uGround.rgb, vCol.rgb, mix(1.0, b, uGround.w));
#ifdef D3_PULL
  vP = d3Pull(vP);
#endif
#ifdef D3_HAZEV
  d3Haze(vP, distance(vP, uSeat));
#endif
#ifndef D3_HPX
  { vec3 e = vP - uSeat; vFar = vec4(d3Far(e), length(e)); }
#endif
  vV = eye - vP;
  vec4 qi = vec4(-q.xyz, q.w); vLV = d3Turn(qi, vV * A) / sc;
#ifdef D3_TAN
  vT = tv;
#endif
#ifdef D3_CAP
  { float w = max(uBox1.x, max(uBox1.y, uBox1.z)), r = aCut.x * w, R = abs(aCut.y) * w;
    vCut = vec4(r, r < 0.0 ? -r : R, r < 0.0 ? R : r, aBake.z * uThickMax) * D3_CUTK;
    float lw = min(uCapL.w * D3_CUTK / sc, 0.1 * (r == 0.0 ? vCut.w : vCut.z - vCut.y)); vec2 lr = vec2(vCut.y + lw, vCut.z - lw);
    vLine = vec4(r == 0.0 ? vec2(lw, vCut.w - lw) : vec2(vCut.y > 0.0 ? lr.x * lr.x : -1.0, lr.y * lr.y), eye.y - uCut, r == 0.0 ? lw : vCut.z * vCut.z - lr.y * lr.y);
    if (r < 0.0) vBake.x = 1.0;
    vBake.x *= mix(uHollow.x, 1.0, exp2(-max(uCut - vP.y, 0.0) * uHollow.y)); }
#endif
#ifdef D3_GRAIN
#ifdef D3_KTILE
  float gk = floor(vKind.z / 32.0 + 1e-3), ga = -2.0 * uGrainA * gk / 7.0; vGx.y = floor(vKind.z - 32.0 * gk + 0.5);
#else
  vGx.y = D3_TILE; float ga = -2.0 * uGrainA;
#endif
#ifdef D3_GUV
  vGA = tv; vGB = cross(vN, vGA) * ga; vGA *= ga; vGx.x = 0.0;
#else
  vec3 an = abs(n); vGx.x = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0);
  vec3 g1 = vGx.x < 0.5 ? vec3(0.0, 1.0, 0.0) : vGx.x < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
  vGA = A * d3Turn(q, g1) * ga; vGB = A * d3Turn(q, vGx.x < 0.5 ? vec3(0.0, 0.0, 1.0) : vGx.x < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)) * ga;
#endif
#endif
  gl_Position = on > 0.5 ? projectionMatrix * (viewMatrix * (uRootW * vec4(vP, 1.0))) : vec4(2.0, 2.0, 2.0, 1.0);
  // (the level that comes in stands a hair before the one it takes the place of until that has gone, and the going one steps back once
  // it is covered: so neither hides the other's half)
  gl_Position.z += projectionMatrix[3][2] * (0.006 * (1.0 - step(1.0, melt.x)) - uSwap.z * clamp(10.0 * melt.y - 4.0, 0.0, 1.0)) * on;
}
`;
  // what lies behind everything (haze: any sphere about the focus, seen from inside): always at the far end of the depth, and
  // nothing at all in AR, where that is your room
  const VBACK = `
void main() {
  vP = normalize(position) * uHaze.z; vHz = vec2(0.0, 1.0); vFar = vec4(0.0); vV = vP - uSeat; vL = vP; vLV = vP; vN = vP; vCol = vec4(0.0); vBake = vCol; vKind = vCol; vUv = vec2(0.0);
  vec4 g = projectionMatrix * (viewMatrix * (uRootW * vec4(vP, 1.0)));
  g.z = g.w * 0.9999999;
  gl_Position = uMed.w > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : g;
}
`;
  // lights and stars: points, finished here (their edge then falls more slowly, as the curve would have it), added on. aCol: the colour (square root) and the size, a share of uDot.x (units);
  // never under uDot.y pixels, its light then kept true by its brightness, nor over uDot.z; movement (aKind.w): the shimmer
  const VLAMP = `
attribute vec4 aCol, aKind;
uniform highp vec4 uDot;
D3_MOVE_TEXT
void main() {
  vec3 p = d3Place(position), n = vec3(0.0, 1.0, 0.0); vec4 at = vec4(0.0, 0.0, 0.0, 1.0), q = at;
  vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vKind = aKind * D3_KINDK * vec4(1.0, 1.0 / 255.0, 1.0, 1.0 / 255.0);
#ifdef D3_MOVE
  d3Move(p, n, at, q);
#endif
  vL = p; vLV = n; vN = n; vBake = vec4(1.0); vUv = vec2(0.0); vFar = vec4(0.0);
  vP = (uCI * (modelMatrix * vec4(p, 1.0))).xyz;
#ifdef D3_PULL
  vP = d3Pull(vP);
#endif
#ifdef D3_HAZEV
  d3Haze(vP, distance(vP, uSeat));
#endif
  vV = (uCI * vec4(cameraPosition, 1.0)).xyz - vP;
  vec4 mv = viewMatrix * (uRootW * vec4(vP, 1.0));
  float w = uDot.x * vCol.a * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01), k = clamp(w, uDot.y, uDot.z);
  float s = 1.0 + 0.3 * vKind.w * sin(uT * 1.7 + 61.0 * fract(p.x * 7.13 + p.z * 3.71));
  vec3 c = vCol.rgb * (uDot.w * uExp * uLamps * s * min(w * w / (k * k), 1.0) * (1.0 - vHz.x) * vHz.y);
  vCol = vec4(uFin > 0.5 ? d3Curve(c + 0.02) - 0.1293 : c, 0.0);
  gl_PointSize = k; gl_Position = projectionMatrix * mv;
}
`;
  // ---- the pixels
  const SURF = `struct Surf { vec3 alb; float rough; vec3 N; float ao; float thin; float sun; float wet; vec3 glow; };
vec2 d3Hz;   // (vHz, or on a cut face the haze of the cut itself)
float d3Cov = 1.0;
float d3Edge(highp float x) { return clamp(0.5 + x / max(fwidth(x), 1e-12), 0.0, 1.0); }
float d3Soft(highp float x) { return clamp(1.0 + x / max(fwidth(x), 1e-12), 0.0, 1.0); }
vec4 d3FinO(vec3 c) {
  c = mix(c, vFar.rgb, d3Hz.x);
  c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));
  return vec4(c * d3Hz.y, d3Hz.y);
}
`;
  const FINA = `vec4 d3Fin(vec3 c, float a) {
  c = mix(c, vFar.rgb * a, d3Hz.x);
  // (finished here it is laid over what is finished already: right where that is of a middling tone, 0.12, near it elsewhere)
  float b = 1.0 - a;
  c = uFin > 0.5 ? d3Curve(c + 0.12 * b) - 0.4234 * b : min(c, vec3(8.0));
  return vec4(c, a) * d3Hz.y;
}
`;
  const LIGHT = `vec3 d3Light(Surf s, vec3 V) {
  float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
#ifdef D3_THIN
  vec3 k = clamp(nl * uWrapA + uWrapB, 0.0, 1.0) * s.sun;
  float t = max(0.3 - nl, 0.0);
  vec3 dif = uKeyC * k + uThruC * (t * t * s.thin) + (uFillA + uFillB * s.N.y) * s.ao;
#else
  float k = clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun;
  vec3 dif = uKeyC * k + (uFillA + uFillB * s.N.y) * s.ao;
#endif
  vec3 H = normalize(V + uKey);
  float nh = dot(s.N, H), r2 = s.rough * s.rough, a2 = r2 * r2;
#ifndef D3_CAP
  // (where the surface turns within one pixel its gloss is as much wider: a highlight finer than a pixel would blink. A cut wall's
  // normal jumps from its side to its cut face, and most of it is flat: left alone)
  vec2 nw = fwidth(s.N.xz); a2 += min(0.22 * dot(nw, nw), 0.18);
#endif
  float q = nh * nh * (a2 - 1.0) + 1.0;
  float key = min(a2 / (q * q * (2.0 * s.rough + 1.0)), 16.0) * max(nl, 0.0) * s.sun;
  float e = 1.0 - nv; e = e * e; e = e * e;
  float sky = (0.04 + 0.5 * e) * s.ao;
#ifdef D3_STRIP
  vec3 R = s.N * (2.0 * nv) - V;
  float x = abs(dot(R, uStrip.xyz) - uStrip.w);
#ifdef D3_TWO
  float w = clamp(1.0 - x * 3.0, 0.0, 1.0) + clamp(1.0 - x * 9.0, 0.0, 1.0);
#else
  float w = 2.0 * clamp(1.0 - x / (0.10 + 0.4 * s.rough), 0.0, 1.0);
#endif
  sky *= 1.0 + 3.3 * w * clamp(R.y * 1.4, 0.0, 1.0);
#endif
  return s.alb * dif + (uKeyC * (key * 0.25) + uSky * sky) * s.wet + uRim * (e * s.ao) + s.glow;
}
`;
  const DRY = `vec3 d3Dry(Surf s) {
  vec3 dif = uKeyC * (clamp(dot(s.N, uKey) * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun) + (uFillA + uFillB * s.N.y) * s.ao;
  return s.alb * dif + s.glow;
}
`;
  const LEAF = `vec3 d3Leaf(Surf s) {
  float nl = dot(s.N, uKey), k = clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0), t = max(-nl, 0.0) * s.thin;
  return s.alb * ((uKeyC * k + uThruC * t) * s.sun + (uFillA + uFillB * s.N.y) * s.ao) + s.glow;
}
`;
  const WATER = `vec3 d3Water(Surf s, vec3 V) {
  float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
  float e = 1.0 - nv; e = e * e; e = e * e;
  vec3 R = s.N * (2.0 * nv) - V, H = normalize(V + uKey);
  float g = max(dot(R, uKey), 0.0); g = g * g; g = g * g; g = g * g;
  vec3 sky = mix(uSky, uRim, clamp(1.0 - R.y * 2.0, 0.0, 1.0)) * (0.10 + 0.9 * e) + uKeyC * (g * g * s.wet);
  return s.alb * (uKeyC * max(nl * 0.4, 0.0) + uFillA) * s.ao + sky + uKeyC * (g * 0.12) + s.glow;
}
`;
  const GLASS = `vec4 d3Glass(Surf s, vec3 V) {
  float nv = abs(dot(s.N, V)), e = 1.0 - nv; e = e * e; e = e * e;
  vec3 R = s.N * (2.0 * nv) - V;
  float w = clamp(1.0 - abs(dot(R, uStrip.xyz) - uStrip.w) * 5.0, 0.0, 1.0);
  float a = clamp(s.thin * (0.08 + 0.8 * e), 0.0, 1.0);
  return vec4(s.alb * uFillA * a + uSky * ((0.05 + 0.4 * e) * (1.0 + 3.0 * w) * s.thin), a);
}
`;
  // the cut: over uCut nothing; a back face through which you look at the cut is drawn as the cut, at the cut's own depth, where
  // the inside test says the solid is there. d3Cut: 1 on the cut face; d3Q: how far into the solid it lies (slab: units under
  // its skin; tube and ball: the square of the distance from the axis or the middle)
  // The inside test gives how much of the pixel the solid fills: 1 up to its edge, then down to 0 one pixel further out (d3Soft). Out
  // there the solid's own wall lies right under the cut's plane, whole, and shows between: so the edge is as smooth as a triangle's and
  // nothing is ever seen through it
  // d3E: in pixels, how far inside the edge this place lies, and how wide the cut's line is: of the cut face, or of the wall under the
  // cut. A pixel's size on the cut, d3Pw, is taken from the place on the plane, which runs evenly over the picture: what the back
  // faces give jumps at every outline of theirs, and would leave bits of a cut face there
  // (d3Rod: a straight rod with round ends along its model's x, uRod: half the length between the ends' middles, the inner radius, the outer; it knows where it ends, so its
  // cut is whole at the tips too: for short things. d3Ring: a ring about its model's y, uRod.x its own radius. A tube reaches eight of its radii along itself and no more: a look along a short rod would find the cut far past the rod's end,
  // a stray light dot in front of whatever stands there)
  const CAP = `float d3Q; vec2 d3E = vec2(-9.0), d3Pw;
float d3Fill(vec2 R, float w) { d3E = vec2(min(d3Q - R.x, R.y - d3Q), vLine.w) / max(w, 1e-12); return clamp(1.0 + d3E.x, 0.0, 1.0); }
vec2 d3Two(vec2 r) { return vec2(r.x > 0.0 ? r.x * r.x : -1e4, r.y * r.y); }   // (a solid one has no inner edge)
float d3Slab(vec3 d, vec3 N, float T) { d3Q = -dot(d, N); return d3Fill(vec2(0.0, 1.25 * T), dot(abs(N.xz), d3Pw)); }
float d3Tube(vec3 d, vec3 N, vec3 D, float r, vec2 R) { vec3 a = d + N * r; float t = dot(a, D); a = a - D * t; d3Q = dot(a, a); return abs(t) > 8.0 * R.y ? 0.0 : d3Fill(d3Two(R), dot(abs(a.xz), d3Pw * 2.0)); }
vec3 d3On() { return vL + vLV * (1.0 - vLine.z / vV.y); }   // (the place on the cut, model units)
float d3Rod() { vec3 q = d3On(); q.x -= clamp(q.x, -uRod.x, uRod.x); d3Q = dot(q, q); return d3Fill(d3Two(uRod.yz), fwidth(d3Q)); }
float d3Ring() { vec3 q = d3On(); q.x = length(q.xz) - uRod.x; d3Q = dot(q.xy, q.xy); return d3Fill(d3Two(uRod.yz), fwidth(d3Q)); }
float d3Ball(vec3 d, vec3 N, float r, vec2 R) { vec3 a = d + N * r; d3Q = dot(a, a); return d3Fill(d3Two(R), dot(abs(a.xz), d3Pw * 2.0)); }
void d3CapPost(float s, float isIn, vec3 P, inout vec3 L, inout Surf S) {
  // (a wall ends under every cut face, its own and one that yields (under: 1, 2). Seen steeply its last pixel reaches from well over the
  // cut to well under it, and by the depth of its middle it would stand before the face next to it: a dotted line. So never nearer than the cut)
  float cutZ = uFarD - uNearD * gl_FragCoord.w / s; gl_FragDepth = max(gl_FragCoord.z, cutZ) + 2.6e-5 D3_YIELD;
  vec3 q = isIn > 0.0 ? P : vP; float r = dot(q, q);
#ifdef D3_LEAVE
  float g = uGone * uGone, e = fwidth(dot(vP, vP)); if (isIn > 0.0) e = dot(abs(q.xz), d3Pw * 2.0);
  e = clamp(0.5 + (g - r) / max(e, 1e-12), 0.0, 1.0); if (e <= 0.0) discard; d3Cov *= e;
#endif
  if (isIn > 0.0) {
    gl_FragDepth = cutZ D3_YIELD; S.N = vec3(0.0, 1.0, 0.0); S.ao = 1.0; S.sun = 1.0; d3Cov *= isIn;
    // (the haze of the cut, not of the back face it is drawn by: two back faces, one behind the other, draw the same cut)
    d3Hz = vec2(max(1.0 - exp2(-uHaze.x * max(vFar.w * s - uHaze.y, 0.0)) * (1.0 - d3Shut(r)), uShare), clamp(uEdge.x - r * uEdge.y, 0.0, 1.0));
#ifdef D3_LEAVE
    d3Hz.x = max(d3Hz.x, (1.0 - uMed.w) * smoothstep(0.36 * g, 0.8 * g, r));   // (as its walls: a face that kept its light to its last edge would hang there as a disc)
#endif
    L = vL + vLV * (1.0 - s);
  } else if (!gl_FrontFacing) { S.N = -S.N; S.sun = 0.0; }
}
`;
  // d3Rim(): how much of this pixel is the cut's line, uCapL.w units wide: on the cut face its outline, on the wall the last of it
  // under the cut. A line finer than a pixel goes pale instead of into dots (a set's own inside test sets d3Q, the square of its
  // distance in the model's units, to have it). d3Line(): the same as yes or no
  const LINE = `float d3Rim() { return clamp(1.0 + d3E.y - d3E.x, 0.0, 1.0) * min(d3E.y, 1.0); }
bool d3Line() { return d3Rim() > 0.5; }
// what a cut lays bare, unless the set's own body says: the thing's own colour, paler (uCap.w of uCap over it), a grain that grows with it, a
// shade under the rim, and inside the pale line a dark gap and a second, fainter line: a skin of two leaves
void d3Face(inout Surf s, vec3 L) {
  vec3 g = vec3(0.5);
#ifdef D3_ARRAY
  g = texture(uGrain, vec3(vec2(L.x + 0.37 * L.y, L.z + 0.61 * L.y) * uCapK, 5.0)).xyz;
#endif
  float e = d3E.x / max(d3E.y, 1.5);
  s.alb = mix(mix(s.alb, uCap.rgb, uCap.w) * ((0.8 + 0.6 * g.z) * clamp(0.55 + 0.08 * e, 0.0, 1.0)), uCapL.rgb, 0.5 * clamp(1.4 - abs(e - 2.8), 0.0, min(0.5 * d3E.y, 1.0)));
}
`;
  const INSIDE = { slab: 'd3Slab(d, vN, vCut.w)', ball: 'd3Ball(d, vN, vCut.x, vCut.yz)', rod: 'd3Rod()', ring: 'd3Ring()', tube: 'd3Tube(d, vN, vT, vCut.x, vCut.yz)', mixed: '(vCut.x == 0.0 ? d3Slab(d, vN, vCut.w) : d3Tube(d, vN, vT, vCut.x, vCut.yz))', own: 'd3In(d, vN)' };

  // A change of level (D3.melt): the new one comes in over the old, then the old goes, each laid over the other by its alpha as paint is
  // (melting() puts the material into the pass of see-through things for as long as it lasts; it still writes its depth). One of the
  // two is always whole, so nothing behind them shows. Shares of a pixel's samples, tried first, are a grid that stands on the eye like a dirty
  // window. D3.ops leaves the line out
  const MELT = {
    soft: '  if (m < 1.0) gl_FragColor.a = clamp(m, 0.0, 1.0);',
    blend: '  if (vMelt < 1.0) gl_FragColor *= clamp(vMelt, 0.0, 1.0);',
  };
  const FMAIN = `
float d3Cut = 0.0;
#ifdef D3_GRAIN
vec4 d3G;
#endif
D3_LINE_TEXT
D3_BODY_TEXT
void main() {
  vec3 L = vL;
#ifdef D3_GRAIN
#ifdef D3_GUV
  d3G = texture(uGrain, vec3(vUv * uGrainK, vGx.y));
#else
  d3G = texture(uGrain, vec3((vGx.x < 0.5 ? vL.yz : vGx.x < 1.5 ? vL.zx : vL.xy) * uGrainK, vGx.y));
#endif
#endif
#ifdef D3_PLANE
  d3Cov = d3Edge(uPlane - vP.y);
#endif
#ifdef D3_LEAVE
#ifndef D3_CAP
  d3Cov = min(d3Cov, d3Edge(uGone * uGone - dot(vP, vP)));
#endif
#endif
#ifdef D3_CAP
  // (a wall that faces you ends hard at the cut: the cut's own face, a pixel wider, lies over its end)
  float k = vLine.z / vV.y, isIn = 0.0; vec3 d = vV * (1.0 - k);
  vec3 P = vP + d; d3Pw = fwidth(P.xz);
  d3E = vec2(uCut - vP.y, uCapL.w) / max(fwidth(vP.y), 1e-12);
  if (gl_FrontFacing) d3Cov = step(0.0, d3E.x); else {
    d3Cov = clamp(0.5 + d3E.x, 0.0, 1.0);
#ifdef D3_OWNIN
    d3Q = 0.0; vec2 e = d3E;
#endif
    isIn = D3_INSIDE;
#ifdef D3_OWNIN
    float w = fwidth(d3Q); if (isIn > 0.0 && d3E == e) d3Fill(vCut.yz * vCut.yz, w);
#endif
  }
#endif
#ifdef D3_CUTS
  if (d3Cov <= 0.0) discard;
#endif
#ifdef D3_HPX
  { vec3 e = vP - uSeat; float d = length(e); d3Haze(vP, d); vFar = vec4(d3Look(e / d), d); }
#endif
  d3Hz = vHz;
#ifndef D3_NOV
  vec3 V = normalize(vV);
#endif
#ifdef D3_GRAIN
  vec3 N = normalize(vN + vGA * (d3G.x - 0.5) + vGB * (d3G.y - 0.5));
#else
  vec3 N = normalize(vN);
#endif
#ifdef D3_BOTH
  N = gl_FrontFacing ? N : -N;
#endif
  Surf s; s.alb = vCol.rgb; s.rough = vCol.a; s.N = N; s.ao = vBake.x; s.sun = vBake.y; s.thin = vBake.z; s.wet = vKind.y; s.glow = vec3(0.0);
#ifdef D3_CAP
  d3CapPost(k, isIn, P, L, s); d3Cut = isIn > 0.0 ? 1.0 : 0.0;
#endif
  d3Body(s, L);
  gl_FragColor = D3_OUT;
#ifdef D3_BLEND
${MELT.blend}
#else
#ifdef D3_SOFT
  float m = vMelt * gl_FragColor.a;
#else
  float m = vMelt;
#endif
${MELT.soft}
#ifdef D3_SOFT
  gl_FragColor.a *= d3Cov;
#endif
#endif
}
`;
  // (a wide dark slope of colour: half a step of the picture's 256 more or less from pixel to pixel, and it has no bands)
  const FBACK = 'void main() { vec3 c = d3Far(vV); if (uFin > 0.5) c = d3Curve(c) + (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }\n';
  const FLAMP = 'void main() { vec2 q = gl_PointCoord - 0.5; float a = max(1.0 - 4.0 * dot(q, q), 0.0); gl_FragColor = vec4(vCol.rgb * (a * (a + (1.0 - a) * uFin)), 0.0); }\n';

  // the bodies a family has when the set gives none: the model's own colours, the grain's height as tone and gloss, on a cut
  // the face (d3Face: uCap, its w how much of it over the model's own colour) and the line uCapL (w: its width, units)
  const B_CAP = 'if (d3Cut > 0.5) d3Face(s, L); s.alb = mix(s.alb, uCapL.rgb, 0.8 * d3Rim());';
  const bodyOf = (fam, d) => {
    const b = [];
    if (fam === 'water' && d.D3_ARRAY !== undefined) b.push('vec2 w = L.xz * uGrainK, a = texture(uGrain, vec3(w + uT * vec2(0.013, 0.021), 4.0)).xy + texture(uGrain, vec3(w.yx * 1.63 - uT * vec2(0.017, 0.011), 4.0)).xy - 1.0; s.N = normalize(s.N - uGrainA * vec3(a.x, 0.0, a.y));');
    else if (d.D3_GRAIN !== undefined) b.push(fam === 'lacquer' ? '' : fam === 'leaf' ? 's.alb *= 0.62 + 0.76 * d3G.z;' : 's.alb *= 0.86 + 0.28 * d3G.z; s.rough += (d3G.w - 0.5) * 0.3;');
    if (d.D3_CAP !== undefined) b.push(B_CAP);
    return `void d3Body(inout Surf s, vec3 L) { ${b.join(' ')} }\n`;
  };

  // =============================================================== materials ==
  // the families: the light's text and the line that uses it; lim: operations a pixel with the set's body, and reads (the
  // plan's table, section 4); cut: what a cap may add by its inside test
  const FAM = {
    dry: { text: DRY, out: 'd3FinO(d3Dry(s))', lim: [130, 4], def: ['D3_NOV'] },   // (four reads for the near land's sake: its colour, the finer half of its light, the fields, and those again finer under your feet)
    gloss: { text: LIGHT, out: 'd3FinO(d3Light(s, V))', lim: [177, 2] },
    leaf: { text: LEAF, out: 'd3FinO(d3Leaf(s))', lim: [105, 1], half: true, def: ['D3_NOV'] },
    wet: { text: LIGHT, out: 'd3FinO(d3Light(s, V))', lim: [237, 2], def: ['D3_THIN', 'D3_STRIP'] },
    lacquer: { text: LIGHT, out: 'd3FinO(d3Light(s, V))', lim: [197, 1], def: ['D3_STRIP', 'D3_TWO'] },
    water: { text: WATER, out: 'd3FinO(d3Water(s, V))', lim: [160, 2] },
    glass: { text: FINA + GLASS + 'vec4 d3See(Surf s, vec3 V) { vec4 g = d3Glass(s, V); return d3Fin(g.rgb, g.a); }\n', out: 'd3See(s, V)', lim: [105, 1] },
    haze: { lim: [68, 0] },
    lamp: { lim: [15, 0] },
  };
  const CUTLIM = { slab: 148, ball: 156, rod: 164, ring: 169, tube: 170, mixed: 170, own: 163 };   // (about 50 of it for edges and a line as smooth as a triangle's, 35 for what the cut lays bare: d3Face)
  // a set's own text may name a shared uniform again (it stands in the head already): that name is dropped from its line
  const KNOWN = {}; for (const m of (UNI + VARY).matchAll(/(?:uniform|varying) (?:highp )?(\w+) ([^;]+);/g)) for (const n of m[2].split(',')) KNOWN[n.trim()] = m[1];
  const tidy = t => (t || '').replace(/\b(uniform|varying)\s+((?:(?:highp|mediump|lowp)\s+)?)(\w+)\s+([^;]+);/g, (all, q, p, type, names) => { const l = names.split(',').map(n => n.trim()).filter(n => KNOWN[n] !== type); return l.length ? `${q} ${p}${type} ${l.join(', ')};` : ''; });
  // how many of the grain's pictures lie along one unit of a model on its cut: by its thickest wall, or the radius of what is solid
  function grainOf(g) {
    if (!g || !g.attributes.aCut) return 1; const D = g.userData; if (D.capK) return D.capK;
    const a = g.attributes.aCut, w = D.box ? Math.max(...(D.box[1].x !== undefined ? D.box[1].toArray() : D.box[1])) : 1; let m = 0; for (let i = 0; i < a.count; i += 5) m = Math.max(m, Math.abs(Math.abs(a.getX(i)) - Math.abs(a.getY(i))) * w);
    return (D.capK = m > 0 ? 1.1 / m : .2 / (D.thickMax || .2));
  }
  const old = () => !!(THREE.COMPAT && THREE.COMPAT.rev < 150);   // (three.js r128, a developer's choice: no grain)
  function mat(family, o = {}) {
    const fam = family === 'dry' && o.gloss ? 'gloss' : family, F = FAM[fam], g = o.geo, A = g ? g.attributes : {};
    if (!F) throw new Error('D3.mat: no family ' + family + ' (' + Object.keys(FAM).join(', ') + ')');
    if (!u.uGrain.value) while (!prep()) { /* (the load step calls D3.prep first; a page that does not gets it here, at once) */ }
    const d = {}, is = k => { d[k] = 1; }, byte = a => (a && a.normalized === false ? '1.0' : '255.0');
    const cut = o.cut || 'none', cap = cut === 'cap', inside = cap ? (INSIDE[o.inside || 'slab'] && o.inside !== 'own' ? o.inside || 'slab' : 'own') : null;
    const crowd = o.crowd !== undefined ? !!o.crowd : !!A.iPos, morph = o.morph !== undefined ? !!o.morph : !!A.aFrom, own = Object.assign({}, o.uniforms);
    if (!old()) is('D3_ARRAY');
    for (const k of F.def || []) is(k);
    if (crowd) is('D3_CROWD');
    if (morph) is('D3_MORPH');
    if (o.move) is('D3_MOVE');
    if (cut === 'ride') is('D3_RIDE');
    if (cut === 'plane') is('D3_PLANE');
    if (o.leave) is('D3_LEAVE');
    if (cap) is('D3_CAP');
    // (soft: its pixels are counted by their samples: what is cut, let go, or thins out in the set's own body by d3Cov, soft: true)
    const blend = fam === 'glass' || fam === 'lamp', smooth = !blend && (cap || cut === 'plane' || !!o.leave || !!o.soft);
    if (cap || cut === 'plane' || o.leave) is('D3_CUTS');
    if (blend) is('D3_BLEND'); else if (smooth) is('D3_SOFT');
    if (o.pull) is('D3_PULL'); else if (o.haze === 'pixel' && fam !== 'lamp') is('D3_HPX'); else is('D3_HAZEV');
    d.D3_KINDK = byte(A.aKind); d.D3_UVK = A.aUv && A.aUv.normalized === false ? '1.0 / 65535.0' : '1.0';
    const both = cap || o.side === THREE.DoubleSide || o.side === 'both';
    if (both && !cap) is('D3_BOTH');
    // the grain: a tile's number, or true for each vertex's own tile and strength (aKind.z: tile + 32 x strength of 7); a
    // weave, a bark and any tile asked with grainUv run along the mesh's own aUv, the others are laid on from its three sides
    const gr = o.grain !== undefined && o.grain !== null && o.grain !== false && !old() && fam !== 'water' && fam !== 'glass' && F.text;
    if (gr) { d.D3_GRAIN = 1; if (o.grain === true) is('D3_KTILE'); else d.D3_TILE = (+o.grain).toFixed(1); if (A.aUv && (o.grainUv !== undefined ? o.grainUv : o.grain === 1 || o.grain === 2)) is('D3_GUV'); }
    if (inside === 'own') is('D3_OWNIN');
    if (cap && (inside === 'tube' || inside === 'mixed')) is('D3_TAN');
    if (cap) d.D3_CUTK = inside === 'own' || inside === 'rod' || inside === 'ring' ? '1.0' : 'sc';   // (the set's own test and the rod's work in the model's units, the others in the view's)
    if (cap) d.D3_YIELD = o.under ? `+ ${(1.2e-5 * o.under).toFixed(7)}` : '';   // (solids that run into each other are cut in the one plane: this one's face lies under)
    // the uniforms: D3.u's by reference, this material's own, then what the set gives over either
    const box = (g && g.userData.box) || [[0, 0, 0], [1, 1, 1]], flat = [box[0].x !== undefined ? box[0].toArray() : box[0], box[1].x !== undefined ? box[1].toArray() : box[1]];
    const U = Object.assign({}, u, {
      uBox0: v3(...flat[0]), uBox1: v3(...flat[1]), uThickMax: v1((g && g.userData.thickMax) || 1), uFoot: v3(flat[0][0] + flat[1][0] / 2, flat[0][1], flat[0][2] + flat[1][2] / 2),
      uScale: v1(1), uField: v1(5), uBorn: v1(1), uMorph: v1(1), uSwap: v3(1, 0, .03), uShare: v1(0), uGone: v1(1e4), uGround: v4(0, 0, 0, 0), uGrainK: v1(3), uGrainA: v1(.5), uHollow: v2(.35, 1 / .35),
      uCap: v4(.8, .7, .6, .22), uCapL: v4(.82, .73, .66, .006), uCapK: v1(cap ? grainOf(g) : 1), uRod: v3(1, 0, 1),
    }, fam === 'lamp' ? { uDot: v4(.01, 1.5, 24, 1) } : null, own);
    // the text
    const head = UNI + (F.half ? 'precision mediump float;\n' : ''), moveText = t => t.replace('D3_MOVE_TEXT', () => tidy(o.move));
    let vs = UNI + VARY, fs = head + VARY + (d.D3_HPX ? 'vec2 vHz; vec4 vFar;\n' : '') + CURVE;
    if (fam === 'haze') { vs += VBACK; fs += FARC + FBACK; }
    else {
      vs += (o.pull ? PULL : '') + (d.D3_HAZEV ? HAZE : '') + FARC + VERT;
      if (fam === 'lamp') { vs += CURVE + moveText(VLAMP); fs += FLAMP; }
      else {
        vs += moveText(VMAIN);
        fs += (d.D3_HPX ? HAZE + FARC : cap ? SHUTC : '') + SURF + F.text + (cap ? CAP + (inside === 'own' ? tidy(o.inside) + '\n' : '') : '')
          + FMAIN.replace('D3_LINE_TEXT', () => (cap ? LINE : '')).replace('D3_BODY_TEXT', () => tidy(o.body) || bodyOf(fam, d)).replace('D3_INSIDE', () => INSIDE[inside] || '').replace('D3_OUT', () => F.out);
      }
    }
    const m = new THREE.ShaderMaterial({ name: 'd3-' + fam, defines: d, uniforms: U, vertexShader: vs, fragmentShader: fs });
    m.side = fam === 'haze' ? THREE.BackSide : both ? THREE.DoubleSide : o.side === THREE.BackSide ? THREE.BackSide : THREE.FrontSide;
    if (fam === 'glass' || fam === 'lamp') { m.transparent = true; m.depthWrite = false; m.premultipliedAlpha = true; m.blending = fam === 'lamp' ? THREE.AdditiveBlending : THREE.NormalBlending; }
    if (fam === 'haze') m.depthWrite = false;
    m.toneMapped = false;
    m.userData.d3 = { glass: m.transparent, family: fam, cut, inside, pixelHaze: !!d.D3_HPX, leave: !!o.leave, soft: smooth };
    if (smooth) cover(m);
    return m;
  }
  // a surface's alpha as how many of a pixel's samples it takes (alpha to coverage, a state of the card: no other program). What is
  // drawn keeps the larger alpha of the two, so a soft edge over something solid leaves no thin place in the picture's own alpha
  function cover(m) {
    m.alphaToCoverage = true; m.blending = THREE.CustomBlending;
    m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendEquationAlpha = THREE.MaxEquation; m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor;
  }

  // ======================================================= a change of level ==
  // D3.melt: whatever shows a thing at one of several levels (FORMS.figure and swarm, dnaRun, the stand-ins) lets it melt over: for
  // meltW(Z) decades (0.3 s of the fall) from the place where the finer one takes over both are drawn: in the first half the new one
  // comes in over the whole old one, in the second the old one goes. Both ways the same: only Z counts, never the time.
  //   a figure: D3.melt(material, how long it has been there, how long it is over its time), both in decades; Infinity: long ago, or
  //     -Infinity: not over. A material that is not soft becomes so for as long as it lasts
  //   a crowd: each copy by its own iWin (its last Z plus meltW: draw it until then), a grown one coming in the same way; the
  //     material: D3.melting(material, whether any copy is changing). The finer level is drawn after the coarser (renderOrder, + .01 a
  //     level) and lies a hair nearer until the old one has gone: so it comes in over it, and the old one leaves behind it
  const MELT_S = .3, WZ = new Float64Array(158);
  function meltW(Z) {   // (a table of the clock's own rate, every tenth of a decade; without the clock, a middling one)
    if (typeof diveRate !== 'function') return .015;
    if (!WZ[0]) for (let i = 0; i < 158; i++) { const z = Math.max(-8.4, 7.3 - i * .1); WZ[i] = Math.min(.035, Math.max(.008, MELT_S * diveRate(diveTAt(z)))); }
    const x = Math.min(156.999, Math.max(0, (7.3 - Z) * 10)), i = Math.floor(x); return WZ[i] + (WZ[i + 1] - WZ[i]) * (x - i);
  }
  // (while a level changes its material blends, drawn after all that is whole; a state of the card, no other program. Then it is as it was)
  function melting(m, on) {
    const k = m.userData.d3; if (!k || k.glass || (m.transparent && !k.melts) || !!k.melts === !!on) return;
    k.melts = !!on; m.transparent = !!on; m.alphaToCoverage = !on && k.soft;
    if (on) { m.blending = THREE.CustomBlending; m.blendEquation = m.blendEquationAlpha = THREE.AddEquation; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; }
    else if (k.soft) cover(m); else m.blending = THREE.NormalBlending;
  }
  function melt(m, here, over, w, back = .03) {   // (back: how far behind the new one the old one leaves, a share of its distance; 0 where another ground lies close under it)
    const U = m.uniforms && m.uniforms.uSwap; if (!U) return; const a = Math.min(1, here / w), b = Math.max(0, over / w);
    U.value.set(a, b, back); melting(m, a < .5 || b > .5);
  }
  // what a material may cost a pixel (section 4): { f, reads }
  function limit(m) {
    const k = m.userData.d3, l = FAM[k.family].lim;
    return { f: l[0] + (k.inside ? CUTLIM[k.inside] : 0) + (k.cut === 'plane' ? 10 : 0) + (k.pixelHaze ? 88 : 0) + (k.leave ? (k.pixelHaze ? 14 : 0) + (k.inside ? 17 : 16) : 0), reads: k.inside ? Math.max(2, l[1]) : l[1] };
  }

  // ==================================================== the grain and the noise ==
  // drawn at the load, nothing to fetch. uGrain: eight tiles of 256 x 256 that repeat (0 pores, 1 weave, 2 bark and stone, 3 leaf,
  // 4 ripple, 5 wet tissue, 6 membrane, 7 protein): the slope in RG, the height in B, the gloss in A (0.5: none). uNoise: two
  // soft clouds, a finer one, and plain chance. D3.prep(ms) makes them a slice at a time: call it each load step until true.
  // GRAIN's own text can also run in a Worker (D3.prep(ms, true): FORMS.away), so it names nothing outside itself; make() gives { out, no }.
  const GRAIN = () => {
  const N = 256;
  const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
  // soft noise of p cells across that repeats; the nearest two of p x p strewn points (W: their distances, the nearer's own number)
  function vn(x, y, p, s) {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * a * (a * (a * 6 - 15) + 10), g = b * b * b * (b * (b * 6 - 15) + 10), i0 = (i % p + p) % p, j0 = (j % p + p) % p, i1 = (i0 + 1) % p, j1 = (j0 + 1) % p;
    const q = hash(i0, j0, s), r = hash(i1, j0, s), t = hash(i0, j1, s), w = hash(i1, j1, s);
    return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g;
  }
  const W = [0, 0, 0];
  function near(x, y, p, s, jit) {
    const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
      const ci = ((i + di) % p + p) % p, cj = ((j + dj) % p + p) % p, px = i + di + .5 + jit * (hash(ci, cj, s) - .5) - x, py = j + dj + .5 + jit * (hash(ci, cj, s + 7) - .5) - y, q = px * px + py * py;
      if (q < a) { b = a; a = q; id = hash(ci, cj, s + 13); } else if (q < b) b = q;
    }
    W[0] = Math.sqrt(a); W[1] = Math.sqrt(b); W[2] = id;
  }
  const fbm = (x, y, p, s, n) => { let v = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { v += a * vn(x * p, y * p, p, s + i * 31); k += a; a *= .5; p *= 2; } return v / k; };
  const sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), soft = x => { x = sat(x); return x * x * (3 - 2 * x); };
  // the waves of the ripple tile: whole wave numbers, so it repeats, most of them across the wind
  const WAVES = Array.from({ length: 16 }, (e, i) => { const k = 2.5 + 11 * hash(i, 1, 5), a = .7 + 1.5 * (hash(i, 2, 5) - .5), x = Math.round(k * Math.cos(a)), y = Math.round(k * Math.sin(a)); return [x * 2 * Math.PI, y * 2 * Math.PI, hash(i, 3, 5) * 6.283, 1 / Math.pow(Math.hypot(x, y) + 1, 1.1)]; });
  // each tile: (x, y in 0 to 1) -> its height; GL its gloss, up to 0.5 either way
  let GL = 0;
  const TILES = [
    (x, y) => { near(x * 15, y * 15, 15, 3, .95); const g = soft((W[1] - W[0]) / .3), id = W[2]; near(x * 9, y * 9, 9, 23, .9); const pit = W[2] > .35 ? 1 - soft(W[0] / .2) : 0; GL = .28 * (1 - g) + .25 * pit; return .5 * g * (.8 + .4 * id) + .25 * fbm(x, y, 20, 41, 2) - .55 * pit; },
    (x, y) => { const X = x * 20, Y = y * 20, i = Math.floor(X), j = Math.floor(Y), a = X - i - .5, b = Y - j - .5, P = Math.PI, w = .5 * Math.cos(P * a) + .3 * Math.cos(P * (b + i + j)), f = .5 * Math.cos(P * b) - .3 * Math.cos(P * (a + i + j)), h = Math.max(w, f); GL = .1; return h + .16 * (w > f ? vn(x * 128, y * 40, 1e6, 9) : vn(x * 40, y * 128, 1e6, 9)) * (x > .02 && y > .02 && x < .98 && y < .98 ? 1 : 0); },
    (x, y) => { const q = .35 * (fbm(x, y, 4, 51, 2) - .5), r = .35 * (fbm(x, y, 4, 57, 2) - .5); let v = 0, a = .55; for (let i = 0, p = 5; i < 4; i++, p *= 2) { v += a * (1 - Math.abs(2 * vn((x + q) * p, (y + r) * p, p, 61 + i) - 1)); a *= .5; } GL = .25 * (.5 - v); return v; },
    null,   // (3, leaf: strewn below)
    (x, y) => { let v = 0; for (const w of WAVES) v += w[3] * Math.sin(w[0] * x + w[1] * y + w[2]); GL = 0; return v; },
    (x, y) => { near((x + .05 * fbm(x, y, 8, 71, 1)) * 8, y * 8, 8, 73, .9); const g = 1 - W[0] * W[0] * 1.3; GL = .22 * (fbm(x, y, 5, 79, 2) - .5) - .1 * g; return .6 * soft(g) + .5 * fbm(x, y, 6, 83, 3); },
    (x, y) => { const m = fbm(x, y, 5, 91, 2); near(x * 30, y * 30, 30, 97, .8); const b = W[2] > .3 ? soft(1 - W[0] / .52) : 0; GL = -.12 * b; return .9 * m + .28 * b * (.6 + .6 * W[2]); },
    (x, y) => { near(x * 13, y * 13, 13, 101, .85); const r = .5 + .2 * W[2], k = W[0] / r, a = k < 1 ? Math.sqrt(1 - k * k) * r : 0; near(x * 24, y * 24, 24, 107, .9); const l = W[0] / .5, c = l < 1 ? Math.sqrt(1 - l * l) * .27 : 0; GL = a > c + .12 ? -.1 : .15; return Math.max(a, c + .12); },
  ];
  function* strew(h, gl) {   // the leaf tile: 520 small blades lying over each other, each a little folded along its middle
    h.fill(0); gl.fill(.2);
    for (let i = 0; i < 520; i++) {
      const cx = hash(i, 1, 9) * N, cy = hash(i, 2, 9) * N, a = hash(i, 3, 9) * 6.283, l = 13 + 12 * hash(i, 4, 9), w = l * (.34 + .16 * hash(i, 5, 9)), ca = Math.cos(a), sa = Math.sin(a), z = .15 + .75 * i / 520, r = Math.ceil(l), g = .3 * (hash(i, 6, 9) - .6);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        const s = (x * ca + y * sa) / l, t = (y * ca - x * sa) / w, e = s * s + t * t / Math.max(.05, 1 - .7 * s * s);
        if (e >= 1) continue;
        const v = z + .16 * (1 - e) + .10 * Math.abs(t) + .1 * s, k = ((Math.floor(cy) + y + N) % N) * N + (Math.floor(cx) + x + N) % N;
        if (v > h[k]) { h[k] = v; gl[k] = g; }
      }
      if (i % 80 === 79) yield 0;
    }
  }
  return function* make() {
    const out = new Uint8Array(N * N * 4 * TILES.length), h = new Float32Array(N * N), gl = new Float32Array(N * N);
    for (let k = 0; k < TILES.length; k++) {
      const f = TILES[k];
      if (!f) yield* strew(h, gl); else for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) { h[y * N + x] = f(x / N, y / N); gl[y * N + x] = GL; } if (y % 8 === 7) yield 0; }
      // the slope's size made the same for every tile (its root mean square 0.36 of the full scale), the height 0 to 1 about 0.5
      let sum = 0, lo = 1e9, hi = -1e9, av = 0; const at = (x, y) => h[(y & 255) * N + (x & 255)];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = at(x + 1, y) - at(x - 1, y), b = at(x, y + 1) - at(x, y - 1), v = h[y * N + x]; sum += a * a + b * b; av += v; if (v < lo) lo = v; if (v > hi) hi = v; }
      yield 0;
      const s = .36 / Math.sqrt(sum / (2 * N * N)), mean = av / (N * N), r = .5 / Math.max(hi - mean, mean - lo), b8 = v => Math.max(0, Math.min(255, Math.round(255 * v)));
      for (let y = 0, i = k * N * N * 4; y < N; y++) for (let x = 0; x < N; x++, i += 4) { out[i] = b8(.5 + .5 * s * (at(x + 1, y) - at(x - 1, y))); out[i + 1] = b8(.5 + .5 * s * (at(x, y + 1) - at(x, y - 1))); out[i + 2] = b8(.5 + r * (h[y * N + x] - mean)); out[i + 3] = b8(.5 + gl[y * N + x]); if (x === 255 && y % 64 === 63) yield 0; }
    }
    const no = new Uint8Array(N * N * 4);
    for (let y = 0, i = 0; y < N; y++) {
      for (let x = 0; x < N; x++, i += 4) { const a = x / N, b = y / N; no[i] = 255 * soft(.5 + 1.5 * (fbm(a, b, 4, 111, 4) - .5)); no[i + 1] = 255 * soft(.5 + 1.5 * (fbm(a, b, 5, 131, 4) - .5)); no[i + 2] = 255 * soft(.5 + 1.4 * (fbm(a, b, 16, 151, 3) - .5)); no[i + 3] = 255 * hash(x, y, 171); }
      if (y % 8 === 7) yield 0;
    }
    return { out, no };
  };
  };
  function keep({ out, no }) {
    const N = 256, set = (t, c) => { t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.name = c; return t; };
    u.uNoise.value = set(new THREE.DataTexture(no, N, N), 'd3 noise');
    u.uGrain.value = old() ? u.uNoise.value : set(new THREE.DataArrayTexture(out, N, N, out.length / (N * N * 4)), 'd3 grain');
  }
  // (a call works about ms; true when both pictures are made. wait: a Worker makes them if there is one, and until it has the answer is
  // false at once; without `wait` they are made here and now, whatever is on its way)
  let made = null, far = 0;
  function prep(ms = 8, wait = false) {
    if (u.uGrain.value) return true;
    if (wait && !far) far = typeof FORMS !== 'undefined' && FORMS.away && FORMS.away(`(arg, give) => { const g = (${GRAIN})()(); let r; do r = g.next(); while (!r.done); give(r.value, [r.value.out.buffer, r.value.no.buffer]); }`, null, v => { if (!u.uGrain.value) keep(v); }, () => { far = -1; }) ? 1 : -1;
    if (wait && far > 0) return false;
    made = made || GRAIN()();
    const t0 = performance.now(); let r; do r = made.next(); while (!r.done && performance.now() - t0 < ms);
    if (r.done) { made = null; keep(r.value); }
    return r.done;
  }

  // ========================================================= counting the cost ==
  // D3.ops(material) -> { v, f, reads }: a stage's operations by the plan's rule, read from its text: 1 for each arithmetic
  // operation a component, 4 for a root, a normalize, an exp2, a sine, 8 for a pow, nothing for a read or a constant sum; of two
  // branches the dearer. Its own small reader of GLSL: declarations, if, for with whole numbers, calls; anything else throws.
  const WIDTH = { float: 1, bool: 1, int: 1, vec2: 2, vec3: 3, vec4: 4, bvec2: 2, bvec3: 3, mat3: 9, mat4: 16, void: 0, sampler2D: 0, sampler2DArray: 0 };
  const EACH = { abs: 1, min: 1, max: 1, step: 1, floor: 1, fract: 1, sign: 1, mod: 2, sqrt: 4, inversesqrt: 4, exp: 4, exp2: 4, log2: 4, sin: 4, cos: 4, acos: 4, asin: 4, atan: 4, pow: 8, dFdx: 1, dFdy: 1, fwidth: 3 };
  const BUILT = { gl_FragDepth: 1, gl_FragCoord: 4, gl_FrontFacing: 1, gl_PointCoord: 2, gl_FragColor: 4, gl_Position: 4, gl_PointSize: 1, position: 3, normal: 3, uv: 2, modelMatrix: 16, viewMatrix: 16, modelViewMatrix: 16, projectionMatrix: 16, cameraPosition: 3, isOrthographic: 1 };
  function count(src, defs) {
    const on = [], mac = Object.assign({}, defs), out = [];
    for (const l of src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').split('\n')) {
      const m = l.match(/^\s*#\s*(ifdef|ifndef|else|endif|define)\s*(\w*)\s*(.*)$/);
      if (!m) { if (on.every(Boolean)) out.push(l); continue; }
      if (m[1] === 'ifdef') on.push(mac[m[2]] !== undefined); else if (m[1] === 'ifndef') on.push(mac[m[2]] === undefined); else if (m[1] === 'else') on.push(!on.pop()); else if (m[1] === 'endif') on.pop(); else if (on.every(Boolean)) mac[m[2]] = m[3];
    }
    const TK = /[A-Za-z_]\w*|\d*\.?\d+(?:e[+-]?\d+)?\.?|<=|>=|==|!=|&&|\|\||\+\+|[+\-*/]=|[-+*/(){};,.<>?:=!\[\]]/g;
    const T = out.join('\n').match(TK).flatMap(t => (mac[t] !== undefined && /^[A-Za-z_]/.test(t) ? String(mac[t]).match(TK) || [] : [t])).filter(t => !['highp', 'mediump', 'lowp', 'flat', 'const', 'smooth'].includes(t));
    let i = 0, env = {}, reads = 0; const structs = {}, glob = Object.assign({}, BUILT), fns = {};
    const pk = () => T[i], nx = () => T[i++], eat = x => { if (T[i] !== x) throw new Error('D3.ops: want ' + x + ' got ' + T.slice(Math.max(0, i - 8), i + 5).join(' ')); i++; };
    const R = (w, o, c) => ({ w, o, c });
    const bin = (a, b, t) => {
      if (t === '*' && (a.w > 4 || b.w > 4)) { const m = Math.max(a.w, b.w), n = m === 9 ? 3 : 4, v = Math.min(a.w, b.w); return v === 1 ? R(m, a.o + b.o + m) : v === m ? R(m, a.o + b.o + n * n * (2 * n - 1)) : R(n, a.o + b.o + n * (2 * n - 1)); }
      const w = Math.max(a.w, b.w); return R(w, a.o + b.o + (a.c && b.c ? 0 : w), a.c && b.c);
    };
    const post = e => { for (;;) { if (pk() === '.') { nx(); const f = nx(); if (e.s) { const w = structs[e.s][f]; e = R(w, e.o); } else e = R(f.length, e.o, e.c); } else if (pk() === '[') { nx(); const k = expr(); eat(']'); e = R(e.w === 16 ? 4 : e.w === 9 ? 3 : 1, e.o + k.o); } else if (pk() === '++') { nx(); e = R(e.w, e.o + 1); } else return e; } };
    function prim() {
      const t = nx();
      if (t === '(') { const e = expr(); eat(')'); return post(e); }
      if (t === '-' || t === '+' || t === '!') { const e = prim(); return R(e.w, e.o, e.c); }
      if (/^[\d.]/.test(t)) return R(1, 0, true);
      if (t === 'true' || t === 'false') return R(1, 0, true);
      if (pk() === '(') {
        nx(); const a = []; while (pk() !== ')') { a.push(expr()); if (pk() === ',') nx(); } eat(')');
        const o = a.reduce((s, x) => s + x.o, 0), w = a.length ? Math.max(...a.map(x => x.w)) : 0, c = a.every(x => x.c); let r;
        if (WIDTH[t] !== undefined) r = R(WIDTH[t], o, c); else if (t === 'dot') r = R(1, o + 2 * w - 1); else if (t === 'length') r = R(1, o + 2 * w + 3); else if (t === 'distance') r = R(1, o + 3 * w + 3);
        else if (t === 'normalize') r = R(w, o + 4); else if (t === 'mix') r = R(w, o + 3 * w); else if (t === 'clamp') r = R(w, o + 2 * w); else if (t === 'smoothstep') r = R(w, o + 7 * w); else if (t === 'reflect') r = R(w, o + 4 * w); else if (t === 'cross') r = R(3, o + 9);
        else if (t === 'texture' || t === 'texture2D' || t === 'textureLod') { reads++; r = R(4, o); } else if (t === 'transpose') r = R(w, o); else if (EACH[t]) r = R(w, o + (c ? 0 : EACH[t] * w), c);
        else if (fns[t]) { reads += fns[t].reads; r = fns[t].s ? { w: 0, o: o + fns[t].o, s: fns[t].s } : R(fns[t].w, o + fns[t].o); } else throw new Error('D3.ops: no function ' + t);
        return post(r);
      }
      const v = env[t] !== undefined ? env[t] : glob[t]; if (v === undefined) throw new Error('D3.ops: no name ' + t + ' in ' + T.slice(Math.max(0, i - 8), i + 4).join(' '));
      return post(typeof v === 'string' ? { w: 0, o: 0, s: v } : R(v, 0));
    }
    const lv = (ops, next) => () => { let a = next(); while (ops.includes(pk())) { const t = nx(); a = bin(a, next(), t); } return a; };
    const mulE = lv(['*', '/'], prim), add = lv(['+', '-'], mulE), logic = lv(['&&', '||'], () => { let a = add(); while (['<', '>', '<=', '>=', '==', '!='].includes(pk())) { nx(); const b = add(); a = R(1, a.o + b.o + 1); } return a; });
    function expr() { const a = logic(); if (pk() === '?') { nx(); const b = expr(); eat(':'); const c = expr(); return R(Math.max(b.w, c.w), a.o + Math.max(b.o, c.o)); } return a; }
    function plain() { const e = prim(), op = nx(); if (op === ';' || op === ')') { i--; return e.o; } const r = expr(); return e.o + r.o + (op === '=' ? 0 : bin(R(e.w, 0), R(r.w, 0), op[0]).o); }
    function stmt() {
      const t = pk();
      if (t === ';') { nx(); return 0; }
      if (t === '{') return block();
      if (t === 'if') { nx(); eat('('); const c = expr(); eat(')'); const a = stmt(); let b = 0; if (pk() === 'else') { nx(); b = stmt(); } return c.o + Math.max(a, b); }
      if (t === 'for') { const s = T.slice(i, i + 16).join(' ').match(/^for \( int (\w+) = (\d+) ; \1 < (\d+) ; \1 \+\+ \)/); if (!s) throw new Error('D3.ops: a loop with whole numbers only'); env[s[1]] = 1; i += 14; const r0 = reads, n = +s[3] - +s[2], b = stmt(); reads = r0 + (reads - r0) * n; return b * n; }
      if (t === 'return') { nx(); const e = pk() === ';' ? R(0, 0) : expr(); eat(';'); return e.o; }
      if (t === 'discard') { nx(); eat(';'); return 0; }
      if ((WIDTH[t] !== undefined || structs[t]) && /^[A-Za-z_]/.test(T[i + 1])) { nx(); let s = 0; for (;;) { const n = nx(); env[n] = structs[t] ? t : WIDTH[t]; if (pk() === '=') { nx(); s += expr().o; } if (pk() === ',') { nx(); continue; } eat(';'); return s; } }
      const s = plain(); eat(';'); return s;
    }
    function block() { eat('{'); let s = 0; while (pk() !== '}') s += stmt(); eat('}'); return s; }
    while (i < T.length) {
      const t = nx();
      if (t === ';') continue;
      if (t === 'precision') { nx(); eat(';'); continue; }
      if (t === 'struct') { const n = nx(); eat('{'); const f = {}; while (pk() !== '}') { const y = nx(); do { if (pk() === ',') nx(); f[nx()] = WIDTH[y]; } while (pk() === ','); eat(';'); } eat('}'); eat(';'); structs[n] = f; continue; }
      if (t === 'uniform' || t === 'varying' || t === 'attribute') { const y = nx(); do { if (pk() === ',') nx(); glob[nx()] = WIDTH[y]; } while (pk() === ','); eat(';'); continue; }
      const n = nx();
      if (pk() !== '(') { i--; do { if (pk() === ',') nx(); glob[nx()] = WIDTH[t]; if (pk() === '=') { nx(); expr(); } } while (pk() === ','); eat(';'); continue; }
      eat('('); env = {}; while (pk() !== ')') { let y = nx(); if (['in', 'out', 'inout'].includes(y)) y = nx(); if (y === 'void') continue; env[nx()] = structs[y] ? y : WIDTH[y]; if (pk() === ',') nx(); } eat(')');
      if (pk() === ';') { nx(); continue; }
      reads = 0; fns[n] = { w: WIDTH[t] || 0, s: structs[t] ? t : null, o: 0, reads: 0 }; const o = block(); fns[n].o = o; fns[n].reads = reads;
    }
    return fns.main;
  }
  function ops(m) { const v = count(m.vertexShader, m.defines), f = count(m.fragmentShader.replace(MELT.soft, '').replace(MELT.blend, ''), m.defines); return { v: v.o, f: f.o, reads: f.reads }; }

  return { u, apply, mood, mat, melt, melting, meltW, leave, AIR, edge: Z => { const v = new THREE.Vector2(); zone(EDGE, Z, v); return v; }, px, lin, ops, limit, first, prep, curve, uncurve, FAM };
})();
return D3;
})();

// ---- src/sets/lens.js, in a scope of its own
const LENS = (function () {
// The laptop's lens (SPEC: the look and the base, section 7): what a camera adds to the picture, on the page only. The
// headset's own shaders draw the scene linear into a target of our own; then air, a shade where things touch, the blur of
// what is out of focus, a little glow, the film curve, a slight blue lift, a vignette and a fine grain. Nothing here is
// needed to read the picture, nothing is made in a headset, and whatever goes wrong the frame is drawn straight.
//
//   LENS.draw(renderer, scene, camera, Z, t, dt)   true: it drew the frame; false: draw it straight (uFin is then 1)
//   LENS.step      3 full, 2 no air, and near things stay sharp, 1 no blur and no shade (glow and grade only), 0 off
//   LENS.set(n, keep = true)   this device's own choice, the most it may use (kept in this browser unless keep is false)
//   LENS.auto      false holds the step where it is (pictures, tests); true: steps by the frame rate
//   LENS.warm(renderer)        one piece of the start a call (a program compiled, the noise), true while there is more: for
//                              a load step; without it the first frame does it all
//   LENS.after     the objects drawn after the lens, straight to the canvas (the ruler); null: GL.sets.scale's group
//   LENS.tune      how much of each part, 1 as designed; all 0 leaves only the film curve (test N)
//   LENS.fail(why)   LENS.dispose()   LENS.why (what failed last)
//
// The passes, with their targets (sizes in the scene target's; every colour half float, linear):
//   scene   full, 4 samples, depth     the story's own render, uFin 0
//   air     a third                    shade where things touch; at step 3 the air: 12 steps through a soft volume    2, 3
//   join    full                       both laid over, by distance; alpha: the blur's radius in px, near plus         2, 3
//   split   half, 4 textures, mips     what is far, what is near, what lies behind near things, each by its weight  2, 3
//   gather  half, 3 textures           the far disc (22 places); at step 3 the near one (32) and what shows under it   2, 3
//   glow    3 to 7 halves              down with a soft filter, up again                                            1 to 3
//   finish  the canvas                 blur put together, glow, curve, lift, vignette, grain
//   up      (the canvas over 2.35 million pixels only: finish goes into a target, and this draws it larger, kept sharp)
//
// Method after "Cloud Forest" by Robin Witzner (MIT, src/render/optics.ts: the blur's formula, contact shade by pairs, the
// glow's and the grade's strengths), written anew; the layers after Jimenez, "Next Generation Post Processing" (2014).
const LENS = (() => {
  const MAXPX = 2.35e6, KEY = 'dive3.lens', NAR = 32, FAR = 22;
  const T = { on: false, w: 0, h: 0, cw: 0, ch: 0, n: 0, spread: 1, step: -1, check: 0, warm: 0, rt: {}, ps: {}, r: null, tri: null, cam: null, noise: null, vol: null, xr: null, gl: null };
  const Q = { n: 0, s: 0, low: 0, high: 0, skip: 2.5, up: 1e9, wait: 0 };       // (the quality steps' own clock, all in seconds of drawn frames)
  const U = {};

  // ------------------------------------------------------------------------------------------------ the shaders --
  const HEAD = `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;
uniform sampler2D uPic, uDep, uNoi;
uniform vec4 uSize, uProj, uCoc;      // px and 1 / px of the scene's target; the lens's own numbers; blur: strength, focus, least, most (px)
uniform vec2 uOff;
in vec2 vUv;
float dist(float d) { return uProj.x / (2.0 * d - 1.0 + uProj.y); }                       // from a depth to the distance along the look
float coc(float z) { return clamp(uCoc.x * (uCoc.y - z) / max(z, 0.02), uCoc.z, uCoc.w); }
vec2 noi(vec2 o) { return texelFetch(uNoi, ivec2(mod(gl_FragCoord.xy + o, 128.0)), 0).rg; }
vec3 clean(vec3 c) { return dot(c, vec3(1.0)) < 1e4 ? clamp(c, 0.0, 16.0) : vec3(0.0); }  // (a bad number in one pixel never spreads)
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
const mat2 GOLD = mat2(-0.73737, 0.67549, -0.67549, -0.73737);
`;
  const FS = {
    // the air: ambient and beam apart, coloured in join; alpha: the distance it was worked out for, so that join keeps to edges
    air: `layout(location = 0) out vec4 o; uniform highp sampler3D uVol; uniform mat3 uRay; uniform vec3 uEye, uTo, uOct; uniform vec4 uZoom, uAirK;
uniform float uShade;
float touch(float z) {                                // pairs of depths either side: on a flat face, however it leans, the two cancel
  if (z > 24.0 || uShade <= 0.0) return 1.0;
  float sc = 0.5 * uSize.y * uProj.w, rad = clamp(0.15 * sc / z, 3.0, 0.045 * uSize.y), a = noi(vec2(37.0, 11.0)).g * 6.2831853, occ = 0.0;
  vec2 dir = vec2(cos(a), sin(a));
  for (int i = 0; i < 10; i++) {
    float r = rad * (0.06 + 0.1 * float(i));
    vec2 f = dir * uSize.zw * r;
    float p = z - dist(texture(uDep, vUv + f).r), m = z - dist(texture(uDep, vUv - f).r), h = r * z / sc + 1e-4;
    occ += max(clamp(p / h, -1.0, 1.0) + clamp(m / h, -1.0, 1.0) - 0.16, 0.0) * (1.0 - smoothstep(0.06, 0.36, max(abs(p), abs(m))));
    dir = GOLD * dir;
  }
  return 1.0 - uShade * min(occ * 0.05, 0.45);
}
float wisp(vec3 p) {                                  // three sizes that follow the fall: each grows out as the next comes in
  float n = 0.0;                                      // (uOct: each size's own place in the noise, which goes with it when they move up; nothing at either end)
  for (int i = 0; i < 3; i++) { float x = float(i) - uZoom.x; n += texture(uVol, p * exp2(x) * 0.036 + uZoom.yzw + uOct[i]).r * smoothstep(-1.0, 0.0, x) * (1.0 - smoothstep(0.0, 2.0, x)); }
  return n;
}
void main() {
  float z = dist(texelFetch(uDep, ivec2(gl_FragCoord.xy * 3.0), 0).r);
  vec2 nd = vUv * 2.0 - 1.0;
  vec3 d = uRay * vec3((nd.x + uOff.x) / uProj.z, (nd.y + uOff.y) / uProj.w, -1.0);
  float a = dot(d, d), b = dot(uEye, d), q = b * b - a * (dot(uEye, uEye) - 30.0);         // a ball of 5.5 units about the focus
  o = vec4(0.0, 0.0, touch(z), z);
  if (uAirK.x <= 0.0 || q <= 0.0) return;
  float s0 = max((-b - sqrt(q)) / a, 0.3), s1 = min((-b + sqrt(q)) / a, z);
  if (s1 <= s0) return;
  float ds = (s1 - s0) / 12.0, j = noi(vec2(0.0)).r;
  vec3 look = d / sqrt(a);
  float to = 0.5 + 0.5 * dot(look, uTo), ph = 0.35 + 2.2 * to * to * to * to;
  vec2 sum = vec2(0.0);
  for (int i = 0; i < 12; i++) {
    vec3 p = uEye + d * (s0 + ds * (float(i) + j));
    float n = wisp(p), low = exp(-0.75 * max(p.y + 0.4, 0.0)), rim = 1.0 - smoothstep(12.0, 30.0, dot(p, p));
    float den = (0.35 + 0.8 * smoothstep(0.3, 1.1, n)) * low * rim;   // (air, thicker here and thinner there; never patches with clear dark between them, which read as smoke)
    vec3 k = p - uTo * dot(p, uTo);                   // the same all along the light: shafts
    float sh = smoothstep(0.38, 0.72, texture(uVol, k * exp2(-uZoom.x) * 0.05 + 0.61).r * (1.0 - uZoom.x) + texture(uVol, k * exp2(1.0 - uZoom.x) * 0.05 + 0.61).r * uZoom.x);
    sum += vec2(den, den * (0.3 + 0.9 * sh));
  }
  o.xy = sum * ds * sqrt(a) * vec2(1.0, ph);
}`,
    // the small picture laid over the full one
    join: `layout(location = 0) out vec4 o; uniform sampler2D uAirT; uniform vec4 uAirK; uniform vec3 uAmb, uBeam;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec3 c = clean(texelFetch(uPic, p, 0).rgb);
  float z = dist(texelFetch(uDep, p, 0).r);
  {                                                   // nine places of the small picture, those at this distance only
    vec2 s = vec2(textureSize(uAirT, 0)), q = gl_FragCoord.xy / 3.0; ivec2 m = ivec2(s) - 1; vec3 sum = vec3(0.0); float all = 1e-6;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      ivec2 i = ivec2(q) + ivec2(x, y); vec2 e = max(1.5 - abs(vec2(i) + 0.5 - q), 0.0); vec4 v = texelFetch(uAirT, clamp(i, ivec2(0), m), 0);
      float w = e.x * e.y / (0.03 + abs(v.a - z) / z); sum += v.xyz * w; all += w;
    }
    vec3 a = sum / all; a.xy *= uAirK.x; float k = exp(-a.x * uAirK.y);
    c = c * a.z * k + uAmb * (1.0 - k) + uBeam * (1.0 - exp(-a.y * uAirK.z));
  }
  o = vec4(c, coc(z));
}`,
    // half size: each of the four pixels goes to the far, the near and the behind picture by its weight, with the alpha that
    // undoes it. A pixel beside something nearer goes with that: multisampling has mixed the two (or hairs would break into dashes)
    split: `layout(location = 0) out vec4 oFar; layout(location = 1) out vec4 oNear; layout(location = 2) out vec4 oCoc; layout(location = 3) out vec4 oBack;
void main() {
  ivec2 b = ivec2(gl_FragCoord.xy) * 2 - 1, m = ivec2(uSize.xy) - 1; vec4 s[16];
  for (int i = 0; i < 16; i++) s[i] = texelFetch(uPic, clamp(b + ivec2(i & 3, i >> 2), ivec2(0), m), 0);
  oFar = oNear = oCoc = oBack = vec4(0.0);
  for (int k = 0; k < 4; k++) {
    int i = 5 + (k & 1) + 4 * (k >> 1); vec4 c = s[i];
    float hi = max(max(max(s[i - 5].a, s[i - 4].a), max(s[i - 3].a, s[i - 1].a)), max(max(s[i + 1].a, s[i + 3].a), max(s[i + 4].a, s[i + 5].a)));
    float e = mix(c.a, hi, smoothstep(1.0, 2.5, hi - c.a)), f = smoothstep(0.4, 1.6, -e), g = max(hi, c.a), n = smoothstep(0.6, 2.8, g), a = 1.0 - smoothstep(1.5, 3.0, g);
    oFar += vec4(c.rgb, 1.0) * f; oNear += vec4(c.rgb, 1.0) * n; oCoc += vec4(-e * f, g * n, g * g * n, 0.0); oBack += vec4(c.rgb, 1.0) * a;
  }
  oFar *= 0.25; oNear *= 0.25; oCoc *= 0.25; oBack *= 0.25;
}`,
    // half size: the disc of each. far: the average of the far places whose own disc reaches here. near: each place's light
    // spread over its own disc, so alpha is how much of the view it covers (the nearest things there only: a near ground under a
    // nearer ball goes under it). under: what shows through that edge, from around it
    gather: `layout(location = 0) out vec4 oFar; layout(location = 1) out vec4 oNear; layout(location = 2) out vec4 oUnder;
uniform sampler2D uFar, uNear, uCc, uBack; uniform float uNearOn;
void main() {
  vec2 px = 2.0 * uSize.zw; ivec2 q = ivec2(gl_FragCoord.xy); vec2 uv = gl_FragCoord.xy * px;
  float turn = noi(vec2(71.0, 3.0)).r * 0.5; vec2 dir = vec2(cos(turn), sin(turn));
  oFar = oNear = oUnder = vec4(0.0);
  vec4 fw = textureLod(uFar, uv, 3.0); float rf = 0.0;
  if (fw.a > 0.001) {
    vec4 f0 = texelFetch(uFar, q, 0); rf = mix(textureLod(uCc, uv, 3.0).r / fw.a, texelFetch(uCc, q, 0).r / max(f0.a, 1e-3), smoothstep(0.0, 0.5, f0.a));
    float foot = max(rf * ${Math.sqrt(Math.PI / FAR).toFixed(4)}, 1.0), lod = max(log2(foot * 0.5) + 0.25, 0.0), has = 0.0; vec2 d = dir;
    for (int i = 0; i < ${FAR}; i++) {
      float r = rf * sqrt((float(i) + 0.5) / ${FAR}.0); vec2 u = uv + d * uSize.zw * r; vec4 s = textureLod(uFar, u, lod); has += s.a;
      if (s.a > 0.0) oFar += s * smoothstep(r - 0.6 * foot - 0.5, r + 0.4 * foot, textureLod(uCc, u, lod).r / s.a);
      d = GOLD * d;
    }
    oFar = oFar.a > 1e-3 ? vec4(oFar.rgb / oFar.a, 1.0) : vec4(fw.rgb / fw.a, 1.0);
    oFar *= smoothstep(0.02, 0.15, has / ${FAR}.0);   // (behind a close comb of hairs there is next to nothing to go by: left sharp, not guessed)
  }
  if (uNearOn < 0.5) return;
  float rn = 0.0, top = 0.0;                          // the largest near disc that may reach here; top comes in softly, or its squares would show
  for (int i = 0; i < 5; i++) { vec2 e = i == 0 ? vec2(0.0) : vec2(i < 3 ? -16.0 : 16.0, (i & 1) == 0 ? -16.0 : 16.0); vec4 c = textureLod(uCc, uv + e * px, 4.0); if (c.g > 1e-4) { rn = max(rn, c.b / c.g); top = max(top, c.b / c.g * smoothstep(0.0, 0.3, c.g)); } }
  if (rn <= 0.0) return;
  rn = min(rn * 1.15 + 1.0, uCoc.w);
  // under: a place that is itself not of the nearest things keeps its own light, spread over its own disc, and goes over
  // to what lies round about as the edge covers it; one that is takes that alone. So both sides of an outline meet
  vec4 n0 = texelFetch(uNear, q, 0), own = texelFetch(uBack, q, 0), un = vec4(0.0); own.rgb = mix(own.rgb, oFar.rgb / max(oFar.a, 1e-3) * own.a, smoothstep(0.6, 2.8, rf) * oFar.a);
  float c0 = texelFetch(uCc, q, 0).g / max(n0.a, 1e-3);
  if (n0.a > 0.01 && c0 < 0.65 * top) {
    float foot = max(c0 * 0.56, 1.0), lod = max(log2(foot * 0.5) + 0.5, 0.0); vec2 d = dir;
    for (int i = 0; i < 10; i++) {
      float r = c0 * sqrt((float(i) + 0.5) / 10.0); vec2 u = uv + d * uSize.zw * r; vec4 s = textureLod(uNear, u, lod); d = GOLD * d;
      if (s.a > 0.0) { float c = textureLod(uCc, u, lod).g / s.a; own += s * (smoothstep(r - 0.5 * foot, r + 0.5 * foot, c) * (1.0 - smoothstep(0.35 * top, 0.65 * top, c))); }
    }
  }
  for (int i = 0; i < ${NAR}; i++) {
    float x = (float(i) + 0.5) / ${NAR}.0, r = rn * pow(x, 0.7), da = 1.4 * pow(x, 0.4) / ${NAR}.0, foot = max(rn * sqrt(3.14159 * da), 1.0), lod = max(log2(foot * 0.5) + 0.5, 0.0), by = 1.1 - r / rn;
    vec2 u = uv + dir * uSize.zw * r; vec4 s = textureLod(uNear, u, lod); un += textureLod(uBack, u, lod) * by;
    if (s.a > 0.0) {
      float c = max(textureLod(uCc, u, lod).g / s.a, 1.0), on = smoothstep(r - 0.5 * foot, r + 0.5 * foot, c), front = smoothstep(0.35 * top, 0.65 * top, c);
      oNear += s * (front * on * da * rn * rn / (c * c)); un += s * ((1.0 - front) * by);
    }
    dir = GOLD * dir;
  }
  oNear *= 1.06; if (oNear.a > 1.0) oNear /= oNear.a;
  float mine = min(own.a * 2.0, 1.0), k = max(1.0 - mine, smoothstep(0.12, 0.48, oNear.a)) * smoothstep(0.0, 0.6, un.a);
  if (mine + k > 0.0) oUnder = vec4(mix(own.rgb / max(own.a, 1e-3), un.rgb / max(un.a, 1e-3), k), 1.0) * max(mine, k);
}`,
    // the glow on its way down: thirteen places, so a small light never jumps from one square to the next. The first time only
    // what is brighter than a lit surface goes in (a surface's own glow is a veil: the curve is steep near black), and
    // single bright pixels count less (no sparks)
    down: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec4 uStep;
vec4 tap(vec2 e) {
  vec3 c = clean(textureLod(uSrc, vUv + e * uStep.xy, 0.0).rgb);
  if (uStep.z > 0.5) { float l = max(c.r, max(c.g, c.b)); l *= l * l; c *= l / (l + 1.0); }
  return vec4(c, 1.0);
}
vec4 box(vec4 a, vec4 b, vec4 c, vec4 d, float w) { vec4 s = (a + b + c + d) * 0.25; return s * (w * (uStep.z > 0.5 ? 1.0 / (1.0 + 0.3 * luma(s.rgb)) : 1.0)); }
void main() {
  vec4 m = tap(vec2(0.0)), a = tap(vec2(-2.0, -2.0)), b = tap(vec2(0.0, -2.0)), c = tap(vec2(2.0, -2.0)), d = tap(vec2(-2.0, 0.0)), e = tap(vec2(2.0, 0.0)),
    f = tap(vec2(-2.0, 2.0)), g = tap(vec2(0.0, 2.0)), h = tap(vec2(2.0, 2.0)), i = tap(vec2(-1.0, -1.0)), j = tap(vec2(1.0, -1.0)), k = tap(vec2(-1.0, 1.0)), l = tap(vec2(1.0, 1.0));
  vec4 s = box(i, j, k, l, 0.5) + box(a, b, d, m, 0.125) + box(b, c, m, e, 0.125) + box(d, m, f, g, 0.125) + box(m, e, g, h, 0.125);
  o = vec4(s.rgb / s.a, 1.0);
}`,
    rise: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec4 uStep;
void main() {
  vec3 s = vec3(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += textureLod(uSrc, vUv + vec2(x, y) * uStep.xy, 0.0).rgb * float((2 - abs(x)) * (2 - abs(y)));
  o = vec4(s / 16.0, uStep.w);                        // (blended over the level below by this alpha)
}`,
    finish: `layout(location = 0) out vec4 o; uniform sampler2D uFarG, uNearG, uUnder, uGlowT; uniform vec4 uHow, uLook; uniform vec3 uGrain;
vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), m = ivec2(uSize.xy) - 1; vec4 C = texelFetch(uPic, p, 0); vec3 col = clean(C.rgb);
  if (uHow.x > 0.5) {
    float c = C.a, w = abs(c); vec3 B = col;
    vec4 n[4]; n[0] = texelFetch(uPic, clamp(p + ivec2(1, 0), ivec2(0), m), 0); n[1] = texelFetch(uPic, clamp(p - ivec2(1, 0), ivec2(0), m), 0);
    n[2] = texelFetch(uPic, clamp(p + ivec2(0, 1), ivec2(0), m), 0); n[3] = texelFetch(uPic, clamp(p - ivec2(0, 1), ivec2(0), m), 0);
    float hi = max(max(max(n[0].a, n[1].a), max(n[2].a, n[3].a)), c);
    if (c < -0.6) { vec4 f = texture(uFarG, vUv); if (f.a > 0.01) B = mix(B, f.rgb / f.a, smoothstep(0.6, 2.8, w) * smoothstep(0.02, 0.3, f.a)); }
    float e = hi - c;
    if (c < -1.0 && e > 1.0 && hi > -2.5) {                      // an edge before a blurred ground: multisampling mixed the two; keep the edge's share
      vec4 F = vec4(0.0), S = vec4(0.0);              // F: the edge's colour; S: the ground's, on the side away from it
      for (int i = 0; i < 4; i++) { float k = smoothstep(0.4, 0.8, (n[i].a - c) / e), a = smoothstep(0.4, 0.8, (n[i ^ 1].a - c) / e); F += vec4(n[i].rgb, 1.0) * k; S += vec4(n[i ^ 1].rgb, 1.0) * (k * (1.0 - a)); }
      if (F.a > 0.01) {
        F.rgb /= F.a; vec3 g = S.a > 0.3 ? S.rgb / S.a : B, x = F.rgb - g; float a = clamp(dot(col - g, x) / max(dot(x, x), 1e-5), 0.0, 1.0);
        B = mix(B, F.rgb, a * smoothstep(1.0, 2.0, e) * smoothstep(-2.5, -1.0, hi));
      }
    }
    if (uHow.y > 0.5) {
      vec4 N = texture(uNearG, vUv);
      vec4 b = texture(uUnder, vUv);                  // under the edge both sides fade to the same, or the thing's own outline would show
      vec4 g = b + vec4(N.rgb, N.a) * (1.0 - b.a);   // (deep inside, where nothing else reaches: its own colour)
      float h = smoothstep(0.6, 2.8, hi), A = min(N.a, 1.0);     // h: how much of this place itself went to the near picture
      if (g.a > 1e-3) B = mix(B, g.rgb / g.a, max(max(h - A, 0.0) / (1.001 - A) * min(g.a * 4.0, 1.0), smoothstep(0.12, 0.48, (A - h) / (1.001 - h)) * b.a));
      B = N.rgb + (1.0 - min(N.a, 1.0)) * B;
    }
    col = B;
  }
  vec3 g = texture(uGlowT, vUv).rgb;
  col += 0.1 * g * uLook.x;
  vec2 v = vUv - 0.5; col *= 1.0 + (0.03 - 0.72 * dot(v, v)) * uLook.y;
  col = d3Curve(col);
  col = mix(col, col * vec3(0.99, 0.993, 0.975) + vec3(0.008, 0.0115, 0.0165), uLook.z);
  if (uHow.z > 0.5) { vec2 a = noi(uGrain.xy); col += (a.x + a.y - 1.0) / 255.0 + (a.x - 0.5) * uGrain.z * (0.55 + 1.8 * col * (1.0 - col)); }
  o = vec4(col, 1.0);
}`,
    // larger than the scene's target: a cubic that keeps edges, on finished colours so that no highlight rings
    up: `layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec3 uGrain;
void main() {
  vec2 s = uSize.xy, p = vUv * s, c = floor(p - 0.5) + 0.5, f = p - c;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), wm = w1 + w2;
  vec2 a = (c - 1.0) / s, b = (c + w2 / wm) / s, d = (c + 2.0) / s; vec4 k = vec4(0.0);
  k += vec4(texture(uSrc, vec2(b.x, a.y)).rgb, 1.0) * wm.x * w0.y; k += vec4(texture(uSrc, vec2(a.x, b.y)).rgb, 1.0) * w0.x * wm.y;
  k += vec4(texture(uSrc, b).rgb, 1.0) * wm.x * wm.y; k += vec4(texture(uSrc, vec2(d.x, b.y)).rgb, 1.0) * w3.x * wm.y; k += vec4(texture(uSrc, vec2(b.x, d.y)).rgb, 1.0) * wm.x * w3.y;
  vec3 col = clamp(k.rgb / k.a, 0.0, 1.0);
  vec2 n = noi(uGrain.xy); col += (n.x + n.y - 1.0) / 255.0 + (n.x - 0.5) * uGrain.z * (0.55 + 1.8 * col * (1.0 - col));
  o = vec4(col, 1.0);
}`,
  };
  const VS = 'out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const NAMES = Object.keys(FS);

  // ------------------------------------------------------------------------------------------ made once, at first use --
  const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // two pictures of blue noise, 128 x 128: even at every size, with no clumps (white noise less its own blur, ranked, five times)
  function blue() {
    const n = 128, N = n * n, d = new Uint8Array(4 * N), r = seeded(9241), K = [0.36, 0.23, 0.07, 0.02];
    let a = new Float32Array(N), b = new Float32Array(N); const o = new Uint32Array(N);
    for (let c = 0; c < 2; c++) {
      for (let i = 0; i < N; i++) a[i] = r();
      for (let k = 0; k < 5; k++) {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let e = -3; e <= 3; e++) s += K[Math.abs(e)] * a[y * n + ((x + e) & 127)]; b[y * n + x] = s; }
        for (let i = 0; i < N; i++) o[i] = i;
        const h = new Float32Array(N);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let e = -3; e <= 3; e++) s += K[Math.abs(e)] * b[((y + e) & 127) * n + x]; h[y * n + x] = a[y * n + x] - s; }
        o.sort((i, j) => h[i] - h[j]); for (let i = 0; i < N; i++) a[o[i]] = (i + 0.5) / N;
      }
      for (let i = 0; i < N; i++) d[4 * i + c] = a[i] * 256;
    }
    for (let i = 0; i < N; i++) d[4 * i + 3] = 255;
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.needsUpdate = true; return t;
  }
  function volume() {
    const n = 32, d = new Uint8Array(n * n * n), r = seeded(7049); for (let i = 0; i < d.length; i++) d[i] = r() * 256;
    const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.needsUpdate = true; return t;
  }
  const PASS = {   // each pass's own uniforms beside HEAD's
    air: ['uVol', 'uRay', 'uEye', 'uTo', 'uOct', 'uZoom', 'uAirK', 'uShade'], join: ['uAirT', 'uAirK', 'uAmb', 'uBeam'], split: [], gather: ['uFar', 'uNear', 'uCc', 'uBack', 'uNearOn'],
    down: ['uSrc', 'uStep'], rise: ['uSrc', 'uStep'], finish: ['uFarG', 'uNearG', 'uUnder', 'uGlowT', 'uHow', 'uLook', 'uGrain'], up: ['uSrc', 'uGrain'],
  };
  function uniforms() {
    const v = (n, x) => { U[n] = { value: x }; };
    for (const n of ['uPic', 'uDep', 'uNoi', 'uVol', 'uAirT', 'uFar', 'uNear', 'uCc', 'uFarG', 'uNearG', 'uBack', 'uUnder', 'uGlowT', 'uSrc']) v(n, null);
    for (const n of ['uSize', 'uProj', 'uCoc', 'uZoom', 'uAirK', 'uStep', 'uHow', 'uLook']) v(n, new THREE.Vector4());
    for (const n of ['uEye', 'uTo', 'uOct', 'uAmb', 'uBeam', 'uGrain']) v(n, new THREE.Vector3());
    v('uOff', new THREE.Vector2()); v('uRay', new THREE.Matrix3()); v('uShade', 0); v('uNearOn', 0);
  }
  function material(k) {
    const u = {}; for (const n of ['uPic', 'uDep', 'uNoi', 'uSize', 'uProj', 'uCoc', 'uOff'].concat(PASS[k])) u[n] = U[n];
    return new THREE.ShaderMaterial(Object.assign({ name: 'lens.' + k, glslVersion: THREE.GLSL3, uniforms: u, vertexShader: VS, fragmentShader: HEAD + FS[k], depthTest: false, depthWrite: false, toneMapped: false },
      k === 'rise' ? { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : { blending: THREE.NoBlending }));
  }
  const _s = new THREE.Vector2(), _m4 = new THREE.Matrix4(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _cc = new THREE.Color(), _cl = new THREE.Color();

  // one piece of the start a call: the noise, then a program at a time, compiled and asked whether it links
  function warm(r) {
    if (T.warm > NAMES.length) return false;
    if (!T.warm) {
      if (!T.on) { uniforms(); T.on = true; }
      T.gl = r.getContext();
      if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) throw Error('no half-float targets');
      T.tri = new THREE.BufferGeometry(); T.tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      T.cam = new THREE.Camera(); T.noise = blue(); T.vol = volume(); U.uNoi.value = T.noise; U.uVol.value = T.vol;
      T.xr = () => sleep(); r.xr.addEventListener('sessionstart', T.xr); T.r = r;   // (a headset session: every target freed at once)
    } else {
      const k = NAMES[T.warm - 1], m = new THREE.Mesh(T.tri, material(k)); m.frustumCulled = false; m.matrixAutoUpdate = false; T.ps[k] = m;
      r.compile(m, T.cam);
      const p = r.properties.get(m.material).currentProgram;
      if (!p || !T.gl.getProgramParameter(p.program, T.gl.LINK_STATUS)) throw Error('its shader "' + k + '" does not compile');
    }
    T.warm++; return true;
  }
  const target = (w, h, o) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, o));
  const MIP = { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter };
  // the targets this step needs, at this size; made or freed as the step changes (the first check follows)
  function need(k, on, w, h, o) {
    const R = T.rt;
    if (!on) { if (R[k]) { free(R[k]); R[k] = null; } return; }
    if (R[k]) { if (R[k].width !== w || R[k].height !== h) { R[k].setSize(w, h); T.check = 1; } return; }
    if (k === 'scene') { o = Object.assign({ depthBuffer: true, samples: Math.min(4, T.r.capabilities.maxSamples) }, o); o.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); }
    R[k] = target(w, h, o); T.check = 1;
  }
  function free(rt) { if (rt.depthTexture) rt.depthTexture.dispose(); rt.dispose(); }
  function size(cw, ch, step) {
    const k = Math.min(1, Math.sqrt(MAXPX / (cw * ch))), w = Math.max(8, Math.round(cw * k)), h = Math.max(8, Math.round(ch * k)), hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    T.w = w; T.h = h; T.cw = cw; T.ch = ch;
    need('scene', true, w, h); need('join', step > 1, w, h); need('air', step > 1, Math.ceil(w / 3), Math.ceil(h / 3), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    need('split', step > 1, hw, hh, Object.assign({ count: 4 }, MIP)); need('gather', step > 1, hw, hh, { count: 3 });
    need('out', w !== cw || h !== ch, w, h);
    const n = Math.max(3, Math.min(7, Math.round(Math.log2(h / 17)))); T.spread = Math.min(1.35, h / (17 << n));   // (the glow's widest ring: the same share of the picture at any size)
    for (let i = 0, x = hw, y = hh; i < 7; i++, x = Math.max(2, Math.ceil(x / 2)), y = Math.max(2, Math.ceil(y / 2))) need('g' + i, i < n, x, y);
    T.n = n;
  }

  // --------------------------------------------------------------------------------------------------- a frame --
  const cast = (r, k, to) => {
    r.setRenderTarget(to);
    if (T.check && to && T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER) !== T.gl.FRAMEBUFFER_COMPLETE) throw Error('its target for "' + k + '" is not complete');
    r.render(T.ps[k], T.cam);
  };
  // the finished colour whose curve is y, back to linear (the clear colour is a finished one)
  const undo = y => { y = Math.min(y, 0.999); const a = 6.2 * (1 - y), b = 0.5 - 1.7 * y; return (-b + Math.sqrt(b * b + 0.24 * a * y)) / (2 * a); };
  const frac = x => x - Math.floor(x);
  function passes(r, scene, cam, Z, t, step, after) {
    const D = D3.u, mood = D3.mood(Z), R = T.rt, P = cam.projectionMatrix.elements, tn = LENS.tune, w = T.w, h = T.h, S = U.uStep.value;
    // the scene, linear, without what is drawn after the lens
    const ca = r.getClearAlpha(); r.getClearColor(_cc); _cl.setRGB(undo(_cc.r), undo(_cc.g), undo(_cc.b)); r.setClearColor(_cl, 1);
    try {
      r.autoClear = true; r.setRenderTarget(R.scene);
      if (T.check && T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER) !== T.gl.FRAMEBUFFER_COMPLETE) throw Error('its target for the scene is not complete');
      r.render(scene, cam);
    } finally { r.setClearColor(_cc, ca); }
    r.info.autoReset = false; r.autoClear = false;     // (info keeps the story's own counts: the lens's few draws are taken off again)
    const I = r.info.render, calls = I.calls, tris = I.triangles, pts = I.points, lns = I.lines;
    // the lens: focused on the base pair, or on the ground as high over it as the mood says, along the look
    cam.matrixWorld.extractBasis(_v, _v, _w); _m4.copy(cam.matrixWorld).invert();
    const rw = D.uRootW.value, up = _v.setFromMatrixColumn(rw, 1).normalize().dot(_w);
    const f = Math.max(0.1, -_v.setFromMatrixPosition(rw).applyMatrix4(_m4).z - mood.focusHeight / Math.max(0.2, up)), ap = mood.aperture * tn.blur;
    U.uSize.value.set(w, h, 1 / w, 1 / h); U.uProj.value.set(P[14], P[10], P[0], P[5]); U.uOff.value.set(P[8], P[9]);
    U.uCoc.value.set(0.034 * ap * h, f, -0.016 * h, 0.032 * h);
    U.uDep.value = R.scene.depthTexture; U.uPic.value = R.scene.texture;
    const blur = step > 1 && ap > 0.004, air = step > 2 ? mood.air * tn.air : 0;
    if (step > 1) {
      _m4.multiplyMatrices(D.uCI.value, cam.matrixWorld); U.uRay.value.setFromMatrix4(_m4); U.uEye.value.setFromMatrixPosition(_m4); U.uTo.value.copy(mood.keyDir);
      const k = -Z * 3.3219281, M = D.uMed.value, F = D.uFillA.value; U.uZoom.value.set(frac(k), t * 0.004, -t * 0.0016, t * 0.0011);
      const q = Math.floor(k); U.uOct.value.set(frac(q * 0.37), frac((q + 1) * 0.37), frac((q + 2) * 0.37));   // (by the size's own number, never by its row: or the noise jumps at every doubling)
      U.uAmb.value.set(M.x + 0.12 * F.x, M.y + 0.12 * F.y, M.z + 0.12 * F.z); 
      const c = Math.max(M.x, M.y, M.z, 1e-4), b = (k, m) => k * (0.25 + 0.75 * m / c), K = D.uKeyC.value; U.uBeam.value.set(b(K.x, M.x), b(K.y, M.y), b(K.z, M.z));   // (lit air is mostly of the medium's own colour: the bare key's warm white lay on the navy as grey dirt)
      U.uAirK.value.set(air > 0.002 ? air : 0, 0.026, 0.0075, 0); U.uShade.value = tn.shade;
      cast(r, 'air', R.air); U.uAirT.value = R.air.texture;
      cast(r, 'join', R.join); U.uPic.value = R.join.texture;
      if (blur) {
        cast(r, 'split', R.split); const X = R.split.textures; U.uFar.value = X[0]; U.uNear.value = X[1]; U.uCc.value = X[2]; U.uBack.value = X[3];
        U.uNearOn.value = step > 2 ? 1 : 0;
        cast(r, 'gather', R.gather); U.uFarG.value = R.gather.textures[0]; U.uNearG.value = R.gather.textures[1]; U.uUnder.value = R.gather.textures[2];
      }
    }
    // the glow: down to a few pixels, and up again, each level a share of the next wider one
    let from = U.uPic.value, fw = w, fh = h;
    for (let i = 0; i < T.n; i++) { const g = R['g' + i]; U.uSrc.value = from; S.set(1 / fw, 1 / fh, i ? 0 : 1, 0); cast(r, 'down', g); from = g.texture; fw = g.width; fh = g.height; }
    for (let i = T.n - 2; i >= 0; i--) { const g = R['g' + (i + 1)]; U.uSrc.value = g.texture; S.set(T.spread / g.width, T.spread / g.height, 0, i ? 0.7 : 0.9); cast(r, 'rise', R['g' + i]); }
    U.uGlowT.value = R.g0.texture;
    // together, and to the canvas; the grain changes five times a second of the story
    const k = Math.floor(t * 5), last = !R.out;
    U.uHow.value.set(blur ? 1 : 0, blur && step > 2 ? 1 : 0, last ? tn.grain : 0, 0); U.uLook.value.set(tn.glow, tn.vignette, tn.grade, 0);
    U.uGrain.value.set(Math.floor(frac(k * 0.7548777) * 128), Math.floor(frac(k * 0.5698403) * 128), 0.012 * tn.grain);
    cast(r, 'finish', last ? null : R.out);
    if (!last) { U.uSrc.value = R.out.texture; cast(r, 'up', null); }
    if (T.check) tile(r, scene, cam);
    I.calls = calls; I.triangles = tris; I.points = pts; I.lines = lns;
    // the ruler and the ladder, straight to the canvas, over everything
    if (after.length) { r.clearDepth(); for (const o of after) { o.visible = true; r.render(o, cam); } }
  }
  // new targets: the middle of the canvas read back once. Black, where the frame drawn straight is not: the lens failed
  const _px = new Uint8Array(4 * 256);
  function middle() {
    const g = T.gl; g.readPixels((g.drawingBufferWidth >> 1) - 8, (g.drawingBufferHeight >> 1) - 8, 16, 16, g.RGBA, g.UNSIGNED_BYTE, _px);
    let m = 0; for (let i = 0; i < 1024; i++) if ((i & 3) !== 3 && _px[i] > m) m = _px[i]; return m;
  }
  function tile(r, scene, cam) {
    const m = middle(), e = T.gl.getError(); if (e) throw Error('the graphics card answered with error ' + e);
    if (m < 16) {
      const u = D3.u.uFin.value; D3.u.uFin.value = 1; r.setRenderTarget(null); r.autoClear = true; r.render(scene, cam); r.autoClear = false; D3.u.uFin.value = u;
      if (middle() > 2 * m + 12) throw Error('its picture is black');
      cast(r, T.rt.out ? 'up' : 'finish', null);
    }
    T.check = 0;
  }
  const NONE = [], _af = [null], _on = [];
  function draw(r, scene, cam, Z, t, dt) {
    if (r.xr.isPresenting) return false;
    const U0 = D3.u.uFin, step = LENS.step;
    // (a step changed between D3.apply and here, or the canvas is not where the frame goes: this one frame straight)
    if (!(step > 0) || U0.value > 0.5 || r.getRenderTarget()) { U0.value = 1; if (!(step > 0)) pace(dt); return false; }
    const G = r.getContext(); if (G.isContextLost()) { fail('the graphics card took its context back'); return false; }
    const auto0 = r.autoClear, reset0 = r.info.autoReset; let af = LENS.after || NONE;
    if (!LENS.after && typeof GL !== 'undefined' && GL.sets && GL.sets.scale && GL.sets.scale.group) { _af[0] = GL.sets.scale.group; af = _af; }
    _on.length = 0; for (const o of af) if (o.visible) _on.push(o);
    let ok = false, why = '';
    try {
      if (T.warm <= NAMES.length) { while (G.getError() && !G.isContextLost()); while (warm(r)); }
      r.getDrawingBufferSize(_s); if (T.step !== step || T.cw !== _s.x || T.ch !== _s.y) { size(_s.x, _s.y, step); T.step = step; }
      if (T.check) while (G.getError() && !G.isContextLost());   // (what others left behind is not the lens's)
      for (const o of _on) o.visible = false;
      passes(r, scene, cam, Z, t, step, _on);
      ok = !G.isContextLost(); if (!ok) why = 'the graphics card took its context back';
    } catch (e) { why = String(e && e.message || e); }
    for (const o of _on) o.visible = true;
    r.setRenderTarget(null); r.autoClear = auto0; r.info.autoReset = reset0;
    if (!ok) { fail(why); return false; }
    pace(dt); return true;
  }

  // ------------------------------------------------------------------------------------ steps, failure and the end --
  // under 42 frames a second for 2.1 s: a step down; over 56 for 6.4 s: one up, never over the device's own choice. A step
  // that fell back within 6 s is not tried again for 42 s. Only drawn frames count (pageIdle's quiet ones never come here)
  function pace(dt) {
    if (!LENS.auto || !(dt > 0) || !LENS.top) return;
    dt = Math.min(dt, 0.25); Q.up += dt; if (Q.wait > 0) Q.wait -= dt;   // (one long pause is no slow machine)
    if (Q.skip > 0) { Q.skip -= dt; return; }          // (the first seconds, and those after a change, say nothing)
    Q.n++; Q.s += dt; if (Q.s < 0.7) return;
    const f = Q.n / Q.s; Q.low = f < 42 ? Q.low + Q.s : 0; Q.high = f > 56 ? Q.high + Q.s : 0; Q.n = Q.s = 0;
    if (Q.low >= 2.1 && LENS.step > 0) { if (Q.up < 6) Q.wait = 42; go(LENS.step - 1); }
    else if (Q.high >= 6.4 && LENS.step < LENS.top && Q.wait <= 0) { go(LENS.step + 1); Q.up = 0; }
  }
  function go(n) { LENS.step = n; Q.n = Q.s = Q.low = Q.high = 0; Q.skip = 0.5; if (!n) sleep(); }
  const sleep = () => {                               // the targets go, the programs stay
    for (const k in T.rt) if (T.rt[k]) { free(T.rt[k]); T.rt[k] = null; }
    for (const k in U) if (U[k].value && U[k].value.isTexture && k !== 'uNoi' && k !== 'uVol') U[k].value = null;
    T.step = -1;
  };
  function dispose() {
    sleep(); for (const k in T.ps) { T.ps[k].material.dispose(); delete T.ps[k]; }
    if (T.tri) T.tri.dispose(); if (T.noise) T.noise.dispose(); if (T.vol) T.vol.dispose();
    if (T.xr) T.r.xr.removeEventListener('sessionstart', T.xr);
    if (T.on) U.uNoi.value = U.uVol.value = null;
    T.tri = T.noise = T.vol = T.xr = T.gl = T.r = T.cam = null; T.warm = 0; T.check = 0;
  }
  function fail(why) {
    LENS.why = why; LENS.step = LENS.top = 0; if (typeof D3 !== 'undefined' && D3.u && D3.u.uFin) D3.u.uFin.value = 1;
    try { dispose(); } catch (e) { /* (a lost context: nothing left to free) */ }
    console.warn('The laptop\'s lens is off: ' + why + '. The picture is drawn without it.');
  }
  // off without asking: in a headset's browser, on three.js r128 (a developer's choice), on small touch screens
  const may = () => !(THREE.COMPAT && THREE.COMPAT.rev < 150) && !(typeof navigator !== 'undefined' && /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent)) &&
    !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && innerWidth < 900);
  function set(n, keep = true) {
    n = Math.max(0, Math.min(3, Math.round(+n) || 0));
    if (keep) try { localStorage.setItem(KEY, n); } catch (e) { /* (a private window: this visit only) */ }
    LENS.top = LENS.can ? n : 0; Q.up = 1e9; Q.wait = 0; go(LENS.top);
  }
  let first = 3; try { const s = localStorage.getItem(KEY); if (/^[0-3]$/.test(s)) first = +s; } catch (e) { /* (storage blocked) */ }
  const can = typeof THREE !== 'undefined' && may(); if (!can) first = 0;
  const LENS = { step: first, top: first, can, auto: true, after: null, why: '', tune: { blur: 1, glow: 1, air: 1, shade: 1, vignette: 1, grade: 1, grain: 1 }, draw, set, fail, dispose,
    warm: r => { if (!LENS.step || r.xr.isPresenting) return false; try { return warm(r); } catch (e) { fail(String(e && e.message || e)); return false; } }, FS };
  return LENS;
})();
return LENS;
})();

// The stand-in levels' own tools (the spine's builder's; no other set needs them): plain bodies made at load, in the file
// format's arrays, drawn through D3.mat, each part shown, born and morphed by its width on screen as the contract asks.
// src/build.mjs pastes this file only while a set still calls stStand or stParts; it goes with the last stand-in.

// ------------------------------------------------------------------------------------------------- a mesh --
const stS16 = x => Math.max(-32767, Math.min(32767, Math.round(x * 32767)));
function stOct(n) {   // a normal as two 16-bit numbers (octahedral), never adding up to exactly 32767 (the format's rule)
  const l = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) || 1, s = v => (v < 0 ? -1 : 1);
  let x = n[0] / l, y = n[1] / l;
  if (n[2] < 0) [x, y] = [(1 - Math.abs(y)) * s(x), (1 - Math.abs(x)) * s(y)];
  const o = [stS16(x), stS16(y)];
  if (Math.abs(o[0]) + Math.abs(o[1]) === 32767) o[0] += o[0] > 0 ? -1 : 1;
  return o;
}
const stUnit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const stCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const stDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// the byte that says a tube's axis t about the normal n (the format's one frame for the tangent)
function stTan(n, t) {
  const s = n[2] < 0 ? -1 : 1, k = -1 / (s + n[2]), m = n[0] * n[1] * k;
  const a = Math.atan2(stDot(t, [m, s + n[1] * n[1] * k, -n[1]]), stDot(t, [1 + s * n[0] * n[0] * k, s * m, -s * n[0]]));
  return Math.round(((a / (2 * Math.PI)) % 1 + 1) % 1 * 256) & 255;
}
// a generator run to its end at once
const stAll = g => { let r; do r = g.next(); while (!r.done); return r.value; };
// a mesh in the making. o of each shape: { col (linear rgb), ao, rough, cut ([this surface's signed radius, the solid's
// other], model units), thick (model units), part }
class StMesh {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.k = []; this.f = []; this.i = []; }
  v(p, n, o = {}) {
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]);
    const c = o.col || [.5, .5, .5]; this.c.push(c[0], c[1], c[2], o.rough === undefined ? .6 : o.rough);
    this.b.push(o.ao === undefined ? 1 : o.ao, 1, o.thick || 0, o.axis ? stTan(n, o.axis) : 0); this.k.push(o.cut ? o.cut[0] : 0, o.cut ? o.cut[1] : 0); this.f.push(o.part || 0);
    return this.p.length / 3 - 1;
  }
  t(a, b, c) {   // (turned to face the way its normals do)
    const P = this.p, N = this.n, q = i => [P[3 * i], P[3 * i + 1], P[3 * i + 2]], A = q(a), B = q(b), C = q(c);
    const f = stCross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]]);
    const d = f[0] * (N[3 * a] + N[3 * b] + N[3 * c]) + f[1] * (N[3 * a + 1] + N[3 * b + 1] + N[3 * c + 1]) + f[2] * (N[3 * a + 2] + N[3 * b + 2] + N[3 * c + 2]);
    if (d < 0) this.i.push(a, c, b); else this.i.push(a, b, c);
  }
  // rows of a ring each, joined: at(j, i) gives [p, n, o]; closed round
  rings(rows, sides, at, open = false) { return stAll(this.ringing(rows, sides, at, open)); }
  // (the same a few rows at a time, for a load step: yield* m.ringing(..); geoing() is geo's)
  *ringing(rows, sides, at, open = false) {
    const id = [], w = open ? sides + 1 : sides;
    for (let j = 0; j < rows; j++) { if (j % 2) yield; for (let i = 0; i < w; i++) id.push(this.v(...at(j, i))); }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < sides; i++) { if (!i && j % 4 === 3) yield; const a = j * w + i, b = j * w + (i + 1) % w, c = a + w, d = b + w; this.t(id[a], id[b], id[d]); this.t(id[a], id[d], id[c]); }
    return this;
  }
  // an ellipsoid, r a number or [x, y, z]; turn: v => v (a rotation)
  ball(...a) { return stAll(this.balling(...a)); }
  *balling(c, r, rows, sides, o = {}, turn = v => v) {
    const R = Array.isArray(r) ? r : [r, r, r], u = Array.isArray(r) ? null : r, s = o.inside ? -1 : 1;
    return yield* this.ringing(rows + 1, sides, (j, i) => {
      const a = Math.PI * j / rows, b = 2 * Math.PI * i / sides, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
      const q = turn([d[0] * R[0], d[1] * R[1], d[2] * R[2]]), n = turn(stUnit([d[0] / R[0], d[1] / R[1], d[2] / R[2]]));
      return [[c[0] + q[0], c[1] + q[1], c[2] + q[2]], n.map(x => x * s), Object.assign({ cut: u ? [u * s, 0] : undefined }, o, typeof o.col === 'function' ? { col: o.col(d) } : null)];
    });
  }
  // a tube along points (closed by round ends), r a number or a function of the place along it (0..1)
  tube(pts, r, sides, o = {}) {
    const n = pts.length, R = typeof r === 'function' ? r : () => r, T = pts.map((_, i) => stUnit([0, 1, 2].map(k => pts[Math.min(n - 1, i + 1)][k] - pts[Math.max(0, i - 1)][k])));
    let U = stUnit(stCross(T[0], Math.abs(T[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
    const rows = [], cap = 3;
    for (let i = 0; i < n; i++) {
      U = stUnit([0, 1, 2].map(k => U[k] - T[i][k] * stDot(U, T[i])));
      const V = stCross(T[i], U), q = R(n > 1 ? i / (n - 1) : 0), row = (off, k, along) => rows.push({ c: [0, 1, 2].map(j => pts[i][j] + T[i][j] * off * q), U, V, T: T[i], q: q * k, k, along });
      if (i === 0) for (let j = 0; j < cap; j++) { const a = Math.PI / 2 * j / cap; row(-Math.cos(a), Math.max(1e-3, Math.sin(a)), -Math.cos(a)); }
      row(0, 1, 0);
      if (i === n - 1) for (let j = cap - 1; j >= 0; j--) { const a = Math.PI / 2 * j / cap; row(Math.cos(a), Math.max(1e-3, Math.sin(a)), Math.cos(a)); }
    }
    return this.rings(rows.length, sides, (j, i) => {
      const w = rows[j], a = 2 * Math.PI * i / sides, d = [0, 1, 2].map(k => w.U[k] * Math.cos(a) + w.V[k] * Math.sin(a)), x = Math.sqrt(Math.max(0, 1 - w.along * w.along));
      return [[0, 1, 2].map(k => w.c[k] + d[k] * w.q), stUnit([0, 1, 2].map(k => d[k] * x + w.T[k] * w.along)), Object.assign({ cut: [w.q || 1e-6, 0], axis: w.T }, o, typeof o.col === 'function' ? { col: o.col(j / (rows.length - 1)) } : null)];
    });
  }
  // a flat many-sided face with sides: outline [[x, z]...] from y0 to y1; hole: a smaller outline of as many corners
  prism(out, y0, y1, o = {}, hole = null, bottom = false) {
    const n = out.length, up = [0, 1, 0], mid = out.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), side = o.side ? Object.assign({}, o, o.side) : o;
    const face = (y, nn) => {
      if (hole) for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [out[i], out[j], hole[j], hole[i]].map(p => this.v([p[0], y, p[1]], nn, o)); this.t(q[0], q[1], q[2]); this.t(q[0], q[2], q[3]); }
      else { const c = this.v([mid[0], y, mid[1]], nn, o), q = out.map(p => this.v([p[0], y, p[1]], nn, o)); for (let i = 0; i < n; i++) this.t(c, q[i], q[(i + 1) % n]); }
    };
    const wall = (L, s) => { for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n], e = [b[0] - a[0], b[1] - a[1]]; let nn = stUnit([e[1], 0, -e[0]]); const m = [(a[0] + b[0]) / 2 - mid[0], (a[1] + b[1]) / 2 - mid[1]]; if ((nn[0] * m[0] + nn[2] * m[1]) * s < 0) nn = nn.map(x => -x); const q = [[a, y0], [b, y0], [b, y1], [a, y1]].map(([p, y]) => this.v([p[0], y, p[1]], nn, side)); this.t(q[0], q[1], q[2]); this.t(q[0], q[2], q[3]); } };
    face(y1, up); if (bottom) face(y0, [0, -1, 0]); wall(out, 1); if (hole) wall(hole, -1);
    return this;
  }
  // the file format's arrays, the places as f32 (a box of 0 and 1), as FORMS.geo gives them
  geo() { return stAll(this.geoing()); }
  *geoing() {
    const n = this.p.length / 3, g = new THREE.BufferGeometry(), A = (name, a, k, norm) => g.setAttribute(name, new THREE.BufferAttribute(a, k, norm));
    let tm = 0; for (let i = 0; i < n; i++) tm = Math.max(tm, this.b[4 * i + 2]); tm = tm || 1; yield;
    // (aCut is a share of the box's longest side, and the box here is 1: a cut radius over 1 does not fit, so the box grows)
    let mx = 1; for (let i = 0; i < 2 * n; i++) mx = Math.max(mx, Math.abs(this.k[i]) * 1.001); yield;
    const pos = new Float32Array(3 * n), nrm = new Int16Array(2 * n), col = new Uint8Array(4 * n), bake = new Uint8Array(4 * n), kind = new Uint8Array(4 * n), uv = new Uint16Array(2 * n), cut = new Int16Array(2 * n);
    const by = x => Math.max(0, Math.min(255, Math.round(x * 255)));
    for (let i = 0; i < n; i++) {
      if (i % 256 === 255) yield;
      for (let k = 0; k < 3; k++) { pos[3 * i + k] = this.p[3 * i + k] / mx; col[4 * i + k] = by(Math.sqrt(Math.max(0, this.c[4 * i + k]))); }
      col[4 * i + 3] = by(this.c[4 * i + 3]);
      nrm.set(stOct([this.n[3 * i], this.n[3 * i + 1], this.n[3 * i + 2]]), 2 * i);
      bake[4 * i] = by(this.b[4 * i]); bake[4 * i + 1] = 255; bake[4 * i + 2] = by(this.b[4 * i + 2] / tm); bake[4 * i + 3] = this.b[4 * i + 3];
      kind[4 * i] = this.f[i]; cut[2 * i] = stS16(this.k[2 * i] / mx); cut[2 * i + 1] = stS16(this.k[2 * i + 1] / mx);
    }
    A('position', pos, 3, false); A('aN', nrm, 2, true); A('aCol', col, 4, true); A('aBake', bake, 4, true); A('aKind', kind, 4, true); A('aUv', uv, 2, true); A('aCut', cut, 2, true);
    g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    g.userData = { box: [[0, 0, 0], [mx, mx, mx]], thickMax: tm, tris: this.i.length / 3 };
    return g;
  }
}
// copies of a mesh: list of { p, s, q ([x, y, z, w]), tint (0..1 rgb as painted), win ([Z in, Z out]) }, in leaving order
const stCrowd = (g, list) => stAll(stCrowding(g, list));
function* stCrowding(g, list) {
  const L = list.slice().sort((a, b) => (a.win ? a.win[1] : -99) - (b.win ? b.win[1] : -99)), n = L.length, i = new THREE.InstancedBufferGeometry();
  const pos = new Float32Array(4 * n), quat = new Int16Array(4 * n), tint = new Uint8Array(4 * n), win = new Float32Array(2 * n);
  yield; for (let j = 0; j < n; j++) {
    const c = L[j]; if (j % 128 === 127) yield;
    pos.set([c.p[0], c.p[1], c.p[2], c.s === undefined ? 1 : c.s], 4 * j); quat.set((c.q || [0, 0, 0, 1]).map(stS16), 4 * j);
    tint.set((c.tint || [1, 1, 1]).map(x => Math.round(Math.max(0, Math.min(1, x)) * 255)).concat(255), 4 * j); win.set(c.win || [99, -99], 2 * j);
  }
  i.index = g.index; for (const k in g.attributes) i.setAttribute(k, g.attributes[k]);
  i.setAttribute('iPos', new THREE.InstancedBufferAttribute(pos, 4)); i.setAttribute('iQuat', new THREE.InstancedBufferAttribute(quat, 4, true));
  i.setAttribute('iTint', new THREE.InstancedBufferAttribute(tint, 4, true)); i.setAttribute('iWin', new THREE.InstancedBufferAttribute(win, 2));
  i.userData = Object.assign({}, g.userData, { n, win }); i.instanceCount = n;
  return i;
}
const stYaw = a => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const stLerp = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f), stSm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// a number 0..1 from a place (smooth, two octaves), for fields and marks on the land: nothing random
const stHash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function stNoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (stHash(i, j) * (1 - u) + stHash(i + 1, j) * u) * (1 - v) + (stHash(i, j + 1) * (1 - u) + stHash(i + 1, j + 1) * u) * v;
}

// ------------------------------------------------------------------------------------------------ the parts --
// A level's parts, each one draw: { name, size (its width, level units; none: a ground, never small), at (its middle from
// the focus, level units), levels: [{ px, geo }] (finest first; px: from that width on), mat(level, geo) (a D3 material),
// from, to (Z: drawn for from >= Z > to), born (false: whole at once), min (px it starts at, 8 unless said), set(Z, uniforms, mesh), tris(Z) (where it draws a
// part of itself), share, over (test H's) }.
// What shows is a function of Z and the seat alone. Returns the contract's update, load and counts.
function stParts(set, L, parts, name = null) {
  const G = name ? new THREE.Group() : set.group, at = [0, 0, 0];
  if (name) { G.name = 'd3:' + name; set.group.add(G); }
  for (const p of parts) {
    p.meshes = p.levels.map((l, i) => {
      const o = new THREE.Mesh(l.geo, l.mat || p.mat(i, l.geo));   // (l.mat: made in a step before, stStand)
      o.name = p.name; o.frustumCulled = false; o.visible = false; o.renderOrder = p.order || 0;
      G.add(o); set.mats.push(o.material);
      return o;
    });
    p.size = p.size || Infinity; p.at = p.at || [0, 0, 0];   // (never the scratch one: px() writes it)
  }
  const px = (p, Z) => { const s = Math.pow(10, L - Z); at[0] = p.at[0] * s; at[1] = p.at[1] * s; at[2] = p.at[2] * s; return p.size === Infinity ? 1e6 : D3.px(at, p.size * s); };
  const level = (p, Z, w) => (w < (p.min || 8) || (p.from !== undefined && Z > p.from) || (p.to !== undefined && Z <= p.to) ? -1 : p.levels.findIndex(l => w >= l.px));
  const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  // what of a part is drawn: [level, how long it has been there, how long it is over its time] (decades), as D3.melt wants them. A part
  // that starts or ends at a Z of its own comes and goes the same way as a level does
  const D8 = (w, px) => Math.log10(w / px), shown = (p, Z, w) => {
    const k = level(p, Z, w), W = D3.meltW(Z), out = [], n = p.levels.length;
    if (k < 0) { if (p.to !== undefined && Z <= p.to && p.to - Z < W && w >= (p.min || 8)) { const i = p.levels.findIndex(l => w >= l.px); if (i >= 0) out.push([i, Infinity, p.to - Z]); } return out; }
    const by = p.size === Infinity ? Infinity : k < n - 1 ? D8(w, p.levels[k].px) : D8(w, p.min || 8), from = p.from === undefined ? Infinity : p.from - Z;
    out.push([k, Math.min(by, from), -Infinity]); if (k < n - 1 && by < W) out.push([k + 1, from, by]);
    return out;
  };
  const inWin = (g, Z) => { const w = g.userData.win; if (!w) return 1; const z = Z + D3.meltW(Z); let n = g.userData.n; while (n > 0 && w[2 * n - 1] >= z) n--; return n; };
  return {
    parts,
    update(S) {
      const Z = S.dz;
      for (const p of parts) {
        const w = px(p, Z), on = shown(p, Z, w);
        for (let i = 0; i < p.meshes.length; i++) {
          const o = p.meshes[i], q = on.find(x => x[0] === i); o.visible = !!q;
          if (!q) continue;
          const U = o.material.uniforms; D3.melt(o.material, q[1], q[2], D3.meltW(Z));
          U.uBorn.value = p.born === false || p.size === Infinity ? 1 : cl(Math.log10(w / 8) / 0.3);
          if (o.geometry.userData.win) o.geometry.instanceCount = inWin(o.geometry, Z);
          if (p.leave) U.uGone.value = D3.leave(Z, ...p.leave);   // (its material made with leave: true)
          if (p.set) p.set(Z, U, o, w);
        }
      }
    },
    load(Z) {
      const out = [];
      for (const p of parts) {
        const w = px(p, Z), k = level(p, Z, w);
        if (k < 0) continue;
        const m = p.meshes[k].material, d = m.userData.d3 || { family: p.family || 'dry' };
        const sh = typeof p.share === 'function' ? p.share(Z) : p.share !== undefined ? p.share : Math.min(.8, Math.PI / 4 * w * w / (1700 * 1700));
        out.push({ family: d.family, share: sh, over: p.over || 1, ops: D3.ops(m).f, name: p.name });
      }
      return out;
    },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] };
      for (const p of parts) {
        const w = px(p, Z), k = level(p, Z, w);
        const inZ = !((p.from !== undefined && Z > p.from) || (p.to !== undefined && Z <= p.to));
        if (p.size !== Infinity) c.models.push({ name: (name || set.key) + '.' + p.name, px: w, level: k, levels: p.levels.map(l => ({ tris: l.geo.userData.tris, px: l.px })), here: inZ });
        for (const [i] of shown(p, Z, w)) {
          const g = p.meshes[i].geometry, n = g.userData.win ? inWin(g, Z) : 1;
          if (!n) continue;
          c.draws++; c.tris += (p.tris ? p.tris(Z) : g.userData.tris) * n;
          if (p.meshes[i].material.transparent) c.glass += typeof p.share === 'function' ? p.share(Z) : p.share || .5;
        }
      }
      return c;
    },
  };
}
// the Z a level starts to draw at (diveOn's rule), where its parent leaves it its place
const stOnAt = key => ZL(DIVE_LKEY[key]) - Math.log10(8 / (2 * DIVE_PX));
// how far (m) something of `size` metres is from being `px` wide: the Z it is that wide at, at the focus
const stZAt = (size, px) => Math.log10(2 * size * DIVE_PX / px);
// metres from the focus in the person's frame P to a level's own, focus at 0 (the content's axes)
const stP = (p, unit) => diveRotP([p[0] - PL.body.Fo[0], p[1] - PL.body.Fo[1], p[2] - PL.body.Fo[2]]).map(v => v / unit);
const stAdd = (...L) => ({
  update(S, t) { for (const l of L) l.update(S, t); },
  load: Z => L.flatMap(l => l.load(Z)),
  counts: Z => L.map(l => l.counts(Z)).reduce((a, b) => ({ draws: a.draws + b.draws, tris: a.tris + b.tris, points: a.points + b.points, segs: a.segs + b.segs, glass: a.glass + b.glass, models: (a.models || []).concat(b.models || []) })),
});
// a whole stand-in set in the contract's shape: o { files, far, sdf, cover, parts(F, L) -> [the parts, or what stParts or a
// D3_* call gave] (a generator or not: `yield* stLanding(..)`, `yield* m.geoing()`), labels, drawn, rings() -> [k0, k1] (the land's rings it needs) }
function stStand(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey);
  let P = null;
  const F0 = () => set.F || [0, 0, 0];
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: o.files || [], far: o.far || null, prime: [], labels: o.labels || [], stand: true,
    *build(K2, F) {
      if (o.rings) yield* stRowsMade(...o.rings());
      const parts = yield* diveOf(o.parts(F, L, set)), own = parts.filter(p => p.levels), more = parts.filter(p => p.update);
      for (const p of own) for (let i = 0; i < p.levels.length; i++) { p.levels[i].mat = p.mat(i, p.levels[i].geo); yield; }
      P = stAdd(...(own.length ? [stParts(set, L, own)] : []), ...more);
      set.group.traverse(o => { if (o.geometry) set.prime.push(o.geometry); });
    },
    update(S, t) { P.update(S, t); },
    // (test H's: what lies behind another is not shaded, so a level is at most 1.1 of the view, less what its child covers)
    load(Z) {
      if (!P) return [];
      const l = P.load(Z), sum = l.reduce((a, b) => a + b.share * b.over, 0), c = DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key) + 1]];
      const most = 1.1 * (1 - (c && c.cover ? c.cover(Z, 2.5) : 0));
      if (sum > most) for (const x of l) x.share *= most / sum;
      return l;
    },
    counts: Z => (P ? P.counts(Z) : { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }),
    sdf: o.sdf || (p => Math.hypot(p[0], p[1], p[2]) - (o.reach || 1)), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    // the share of the view's disc (radius `view`) the level covers: a ball's by default
    cover(Z, view = 1) { if (o.cover) return o.cover(Z, view); const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], F0()); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * (o.reach || 1), view); },
  }, o.drawn ? { drawn: o.drawn } : null);
}

// ------------------------------------------------------------------------------------------------- the land --
// One ground for the globe, the region, the city, the park and the picnic: rings about the focus's foot, a twelfth wider
// each, coloured by one function of the place, so each level's part of it meets the next without a seam. Metres in the
// content's frame (x east, y up, z south) from the focus; r along the ground.
const ST_RE = () => ZF('size_earth') / 2, ST_Q = 1.085, ST_N = 96;
const stRing = r => Math.round(Math.log(r) / Math.log(ST_Q));               // (the ring at about r metres)
const stFoot = () => PL.body.blanketTop - PL.body.Fo[2] - 0.012;            // (the ground under the focus, m)
let ST_MASK = null, ST_RIVER = null, ST_REF = null;
function stMasks() { if (ST_MASK) return false; ST_MASK = { land: geoMask(GEO.land), patch: geoMask(GEO.patch) }; ST_REF = geoLocal(PL.geo.spot[0], PL.geo.spot[1]); return true; }   // (true: made now, a load step of its own)
function stLandAt(e, n) {   // land 1, sea 0 at metres east and north of the spot
  stMasks();
  const x = e / 1000 + ST_REF[0], y = n / 1000 + ST_REF[1], P = GEO.patch, i = Math.round(x / P.km + P.w / 2), j = Math.round(P.h / 2 - y / P.km);
  if (i >= 1 && j >= 1 && i < P.w - 1 && j < P.h - 1) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += ST_MASK.patch[(j + b) * P.w + i + a] ? 1 : 0; return s / 9; }
  const g = geoLatLon(x, y), M = GEO.land, u = ((Math.round((g[1] + 180) / 360 * M.w) % M.w) + M.w) % M.w, v = Math.max(1, Math.min(M.h - 2, Math.round((90 - g[0]) / 180 * M.h)));
  let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += ST_MASK.land[(v + b) * M.w + ((u + a + M.w) % M.w)] ? 1 : 0;
  return s / 9;
}
function stRiver(e, n) {   // metres from the river's middle line (squares first, the root once: 180 pieces a corner of the land)
  if (!ST_RIVER) { const R = PL.danube().filter(p => Math.hypot(p[0], p[1]) < 9e5); ST_RIVER = new Float64Array(5 * Math.max(0, R.length - 1)); for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], x = b[0] - a[0], y = b[1] - a[1]; ST_RIVER.set([a[0], a[1], x, y, x * x + y * y || 1], 5 * i); } }
  let d = 1e18; const R = ST_RIVER;
  for (let i = 0; i < R.length; i += 5) { const u = e - R[i], v = n - R[i + 1], x = R[i + 2], y = R[i + 3]; let f = (u * x + v * y) / R[i + 4]; f = f < 0 ? 0 : f > 1 ? 1 : f; const p = u - f * x, q = v - f * y, k = p * p + q * q; if (k < d) d = k; }
  return Math.sqrt(d);
}
const ST_C = { sea: [.02, .06, .14], land: [.13, .17, .06], dry: [.26, .22, .11], town: [.26, .22, .19], grass: [.108, .176, .042], water: [.05, .10, .15], snow: [.7, .72, .76] };
function stLandCol(e, n) {
  const r = Math.hypot(e, n), k = stLandAt(e, n), g = stNoise(e / 5e5 + 3, n / 5e5 + 7), f = .5 * stNoise(e / 900 + 5, n / 900) + .5 * stNoise(e / 240, n / 240 + 9);
  let c = stLerp(stLerp(ST_C.land, ST_C.dry, stSm(.35, .8, g)), ST_C.grass, .5 * stSm(4e4, 8e3, r));
  if (r < 6e4) c = c.map(x => x * (.8 + .4 * f));
  const town = stSm(9500, 6500, Math.hypot(e + 2400, n + 700)) * stSm(1500, 2100, r); c = stLerp(c, ST_C.town.map(x => x * (.75 + .5 * f)), town);
  c = stLerp(c, ST_C.grass.map(x => x * (.7 + .6 * f)), stSm(2100, 1500, r));
  c = stLerp(ST_C.sea, c, k);
  if (r < 1.2e5) c = stLerp(c, ST_C.water, stSm(260, 150, stRiver(e, n)) * (r < 3e4 ? 1 : 1 - (r - 3e4) / 9e4));
  return c;
}
// the ground's height at metres from the spot, over the ground there, the Earth's curve apart
const stHigh = (e, n) => { const d = Math.hypot(e, n); return d < 4500 ? 0 : (PL.ground(e, n) - PL.ground(0, 0)) * PL.exag(d) * stSm(4500, 9000, d); };
// one ring of it, made once and kept: places (m, content's axes, from the focus), normals, colours. k null: the foot.
const ST_ROW = new Map();
const stRow = k => stAll(stRowing(k));
function* stRowing(k) {
  if (ST_ROW.has(k)) return ST_ROW.get(k);
  const R = ST_RE(), y0 = stFoot(), F = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]), r = k === null ? 0 : Math.min(Math.PI * R * .9999, Math.pow(ST_Q, k)), P = new Float64Array(3 * ST_N), N = new Float64Array(3 * ST_N), C = [];
  const at = (q, a) => { const e = q * Math.sin(a), n = q * Math.cos(a), th = q / R, h = R + stHigh(e, n), s = Math.sin(th) * h; return [s * Math.sin(a) - F[0], y0 + h * Math.cos(th) - R, -s * Math.cos(a) - F[2]]; };
  for (let i = 0; i < ST_N; i++) {
    if (i % 4 === 3) yield;
    const a = 2 * Math.PI * i / ST_N, p = at(r, a), up = stUnit([p[0] + F[0], p[1] - y0 + R, p[2] + F[2]]); let nn = up;
    if (r > 4500 && r < 9e4) { const t = at(r * 1.04, a), u = at(r, a + .04); nn = stUnit(stCross([t[0] - p[0], t[1] - p[1], t[2] - p[2]], [u[0] - p[0], u[1] - p[1], u[2] - p[2]])); if (stDot(nn, up) < 0) nn = nn.map(x => -x); }
    P.set(p, 3 * i); N.set(nn, 3 * i); C.push(stLandCol(r * Math.sin(a), r * Math.cos(a)));
  }
  const o = { P, N, C }; ST_ROW.set(k, o);
  return o;
}
// the rows of rings k0 (null: down to the foot itself) to k1, from the rim inwards, so a draw range drops what a child has
// taken over; stRowsMade makes them, a few corners at a time
const stRows = (k0, k1) => { const rows = []; for (let k = k1; k >= (k0 === null ? 0 : k0); k--) rows.push(k); if (k0 === null) rows.push(null); return rows; };
function* stRowsMade(k0, k1) { stMasks(); yield; for (const k of stRows(k0, k1)) if (!ST_ROW.has(k)) yield* stRowing(k); }
// the part of the land from ring k0 to k1, for a level: its unit in metres, its turn undone
function* stGround(key, k0, k1) {
  const m = new StMesh(), U = ZF(DIVE_LKEY[key]) / 2, qi = dqInv(DIVE.Q[key]), rows = stRows(k0, k1).map(stRow), v = (A, i) => dqRot(qi, [A[3 * i], A[3 * i + 1], A[3 * i + 2]]);
  yield* m.ringing(rows.length, ST_N, (j, i) => [v(rows[j].P, i).map(x => x / U), v(rows[j].N, i), { col: rows[j].C[i], rough: .8 }]);
  return yield* m.geoing();
}
// No triangle of a ground is smaller than a pixel: inside 36 px of the focus (ST_PIN units) every corner goes to the foot itself, so what is
// left there is one fan. Rings of a pixel and less, thousands of them on a few pixels, were the ragged black hole a Quest 3 showed at the
// focus from the Earth to the park (22 December 2026). A child's ground takes over once its own rim is past that
// and it is drawn at all (stHand: its key, the ring of its rim)
const ST_PIN = 36 / DIVE_PX, stHand = (key, k) => Math.min(stOnAt(key), Math.log10(2 * DIVE_PX * Math.pow(ST_Q, k) / 40));
const ST_PINNED = 'uniform highp vec4 uPin; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { vec3 d = p - uPin.xyz; if (dot(d, d) < uPin.w) p = uPin.xyz; }';
// a ground's part: whole while the child is not drawn yet (Z over `hand`), then without what lies inside ring k0
const stLand = (...a) => stAll(stLanding(...a));
function* stLanding(key, k0, k1, hand, share, o = {}) {
  const g = yield* stGround(key, hand === null ? k0 : hand === 99 ? k0 : null, k1), full = g.index.count, cut = 6 * ST_N * (k1 - k0), P = g.attributes.position, mx = g.userData.box[1][0], e = P.count - 1, uPin = { value: new THREE.Vector4(P.getX(e) * mx, P.getY(e) * mx, P.getZ(e) * mx, 0) }, L = ZL(DIVE_LKEY[key]), foot = hand !== 99 && (hand !== null || k0 === null);
  const n = Z => (hand !== null && Z <= hand - D3.meltW(Z) ? cut : full);   // (not before the child's ground has come in whole: under it there is nothing else)
  return Object.assign({ name: 'ground', levels: [{ px: 0, geo: g }], mat: (l, geo) => D3.mat('dry', { geo, pull: o.pull, move: ST_PINNED, uniforms: { uPin } }), share, tris: Z => n(Z) / 3, set(Z, U, mesh) { mesh.geometry.setDrawRange(0, n(Z)); uPin.value.w = foot ? Math.pow(ST_PIN * Math.pow(10, Z - L), 2) : 0; } }, o);
}

// All the way in 3's scale (src/SPEC.md, section 6): the ruler and the ladder of powers of ten, always on screen, drawn as one fine
// instrument at the edge of the view. It began as dive's (packages/dive/src/sets/scale.js, which stays as it is) and was
// made anew after the frame-by-frame look (22 December 2026): lines one pixel wide shimmered in every chapter, up to five names
// lay over the subject and each other, and around you its letters were five pixels high.
//
//   The ruler: true at the focus's distance. Zero at its left end, graduated evenly; the divisions grow apart as the scene
//   does, and the next finer ones come in between them once they stand 5 px apart, so it never thins to a hatch. The largest power of
//   ten it holds is drawn as a bar, its value over it at zero.
//   The ladder: a power of ten a tick, 10^7 m at the top to 10^-9 m, every third one named in plain units; the bead stands at the
//   width of the view, the way fallen so far is bright: it is the only marker. The landmarks are short ticks on the other side, at their
//   true sizes; of their names at most two show, never on each other: the one the words are at (SCALE_SAID) and, paler, the one
//   that comes next. A name lights up only while the bead stands at it.
//   Where: on a page the ladder stands at the right edge and the ruler under the view, clear of the story's panel (layout); in a
//   headset both are one block 30 degrees to the right of the focus, over the slab, turned to face you where it stands.
//
// One draw, one program, no upload after the load, nothing allocated a frame; everything is placed in the vertex shader
// from a few uniforms, a pure function of Z (and of the head's place). Every line is a quad whose edge the shader softens over 1.5 real
// pixels (2.5 in an eye): at least SCALE.line px wide, by the picture's true height (uPx) and the camera that draws, an eye's too; what would be
// thinner is drawn that wide and fainter. A soft dark shade goes under lines and letters, no plate.
//   SCALE: the nominal layout; SCALE.lay the one drawn now, written each frame by update (view units, in the group's plane).
//   SCALE_MARKS: the landmarks ({ name, key, L, size, grey }), from FACTS (a key FACTS lacks is left out, with a console warning).
//   scaleLadY(L), scaleLadZ(y): the ladder's height of a log10 size, and back. scaleHit(x, y, loose): what a point of the
//   group's plane lies on (engine/e4_explore.js). scaleReadout(Z): the words of the HTML and canvas twins.
const SCALE = {
  win: 0.6, y: -0.76, low: 76, nTop: 7, nBot: -9, top: 0.82,   // (win: the ruler's half length on a page; y: how far under the focus; low: on a wide page, its place over the window's foot, CSS px: just over the timeline, out of the middle)
  // a headset: the block's middle (view units from the focus: 30 degrees to the right of you, 1.32 m off, 9 degrees under your eyes),
  // then in its own plane the ruler's half length and height, the spine, the ladder's top and foot, a letter's cell and the ruler's
  xr: { at: [1.8, 1.42, 0.2], win: 0.6, ry: -0.98, lx: -0.2, top: 0.95, bot: -0.42, cell: 0.125, value: 0.15 },
  cell: 22, value: 25,       // (a page's: a line's cell, the ruler's, CSS px; the letters are 0.7 of it)
  line: [1.6, 2.6], fine: [5, 14],  // (px: a line's least width on a page, in an eye; the least distance of two divisions, and where the finest are in full)
  shade: { page: 0.8, vr: 0.72, ar: 0.95 },   // (how dark the shade under lines and letters is)
  eye: [0.863, 3.75],        // (an eye's picture: 1 / tan of half its height, and the block's distance in units: only for which divisions show)
  lay: { len: 1.2, rx: -0.6, ry: -0.76, lx: 1.05, top: 0.82, per: 0.0987, phone: 0, cell: 0.055, value: 0.0625, u: 0.0025, side: 1 },
};
// the landmarks: name, FACTS key, grey (a mark off the path)
const SCALE_MARK_KEYS = [['the Earth', 'size_earth'], ['the Alps’ arc', 'alps_arc'], ['Vienna', 'size_city'],
  ['the ring road', 'ring_len'], ['the Ferris wheel', 'wheel_h'], ['a person', 'size_person'], ['the liver', 'size_liver'],
  ['a lobule', 'size_lobule'], ['the eye’s limit', 'eye_limit', 1], ['a liver cell', 'size_hepatocyte'],
  ['a red blood cell', 'rbc'], ['the nucleus', 'size_nucleus'], ['a mitochondrion', 'size_mito'],
  ['the limit of light', 'light_limit', 1], ['a nuclear pore', 'pore_w'], ['a nucleosome', 'nuc_w'], ['the double helix', 'size_helix']];
// when the words come to each (story seconds, from engine/e3_story.js' lines and cues): its name is bright from then on
const SCALE_SAID = [['size_earth', 0], ['alps_arc', 22.8], ['size_city', 31], ['ring_len', 42.8], ['wheel_h', 53.4], ['size_person', 58],
  ['size_liver', 89.6], ['size_lobule', 111.6], ['rbc', 131.7], ['eye_limit', 134.5], ['size_hepatocyte', 139], ['size_mito', 149],
  ['size_nucleus', 158.8], ['light_limit', 181.8], ['nuc_w', 195], ['size_helix', 209.4]];
// a length in round words for the ladder: 2 significant figures (3 from 1,000 on), in the unit that keeps it >= 1
function scaleRound(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  const u = U.find(x => m >= x[0] * 0.999) || U[U.length - 1], v = m / u[0], r = +v.toPrecision(v >= 1000 ? 3 : 2);
  return r.toLocaleString('en-GB') + ' ' + u[1];
}
const SCALE_MARKS = (() => {
  const out = [];
  for (const [name, key, grey] of SCALE_MARK_KEYS) {
    const f = FACTS[key];
    if (!f || !(f.n > 0)) { if (typeof console !== 'undefined') console.warn('dive scale: no FACTS.' + key + ' (' + name + ' left off the ladder)'); continue; }
    out.push({ name, key, L: Math.log10(f.n), size: scaleRound(f.n), grey: grey ? 1 : 0 });
  }
  return out;
})();
// the ladder's height (view units) of a log10 size, and back, in the layout drawn now
const scaleLadY = L => SCALE.lay.top - (SCALE.nTop - L) * SCALE.lay.per;
const scaleLadZ = y => SCALE.nTop - (SCALE.lay.top - y) / SCALE.lay.per;
// the read-out: [the band's name, 'This view: about 3 km across'] (at most 10 Hz on a page: the engine asks)
const scaleReadout = Z => [diveBandAtZ(Z).name, diveView(Math.pow(10, Z))];
// The names at Z: SCALE_NAMES[i] = [height, strength, brightness] of landmark i. One hands over to the next in the 1.4 s before the words
// reach it: the old one goes out, then the next slides from where it waited, clear of the old one, to its own place, then the one after it comes in, faint. By Z alone, so a jump and the walk of explore give the same.
const SCALE_NAMES = SCALE_MARKS.map(() => new Float64Array(3));
const SCALE_WAIT = 0.82;     // (the coming one's strength)
const SCALE_TURN = (() => {
  const T = []; for (const [key, t] of SCALE_SAID) { const i = SCALE_MARKS.findIndex(m => m.key === key); if (i >= 0) T.push({ i, a: t ? diveZ(t - 1.4) : 99, b: t ? diveZ(t) : 98 }); }
  return T;
})();
const scaleSs = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const scaleLit = (Z, i) => 1 - scaleSs(Math.abs(Z - SCALE_MARKS[i].L), 0.3, 0.7);   // (how near the bead is to landmark i)
function scaleNames(Z) {
  for (const n of SCALE_NAMES) n[1] = 0;
  let c = 0; while (c + 1 < SCALE_TURN.length && Z < SCALE_TURN[c + 1].a) c++;
  const G = SCALE.lay, gap = 1.95 * G.cell, T = SCALE_TURN[c], u = Math.max(0, Math.min(1, (T.a - Z) / (T.a - T.b)));
  const clear = (y, y0) => (Math.abs(y - y0) >= gap ? y : y0 + (y > y0 ? gap : -gap));   // (y, or as near it as leaves y0's name free)
  const me = SCALE_NAMES[T.i], y = scaleLadY(SCALE_MARKS[T.i].L), old = c ? SCALE_TURN[c - 1] : null, nx = SCALE_TURN[c + 1];
  me[0] = y; me[1] = 1; me[2] = scaleLit(Z, T.i);
  if (old && u < 1) {
    const y0 = scaleLadY(SCALE_MARKS[old.i].L), o = SCALE_NAMES[old.i], on = scaleSs(u, 0.35, 0.9);
    o[0] = y0; o[1] = 1 - scaleSs(u, 0, 0.45); o[2] = scaleLit(Z, old.i);
    me[0] = y + (clear(y, y0) - y) * (1 - scaleSs(u, 0.45, 0.85)); me[1] = SCALE_WAIT + (1 - SCALE_WAIT) * on; me[2] *= on;
  }
  if (nx) { const n = SCALE_NAMES[nx.i]; n[0] = clear(scaleLadY(SCALE_MARKS[nx.i].L), y); n[1] = SCALE_WAIT * (c ? scaleSs(u, 0.75, 1) : 1); n[2] = 0; }
}
// what a point of the group's plane lies on: { z, mark } or null: the ladder from its units to its names' far end (loose: any
// height beside it, while the bead is dragged); mark: the landmark whose shown name is there, or -1
function scaleHit(x, y, loose) {
  const G = SCALE.lay, c = G.cell;
  if (!loose && (x < G.lx - 3 * c || x > G.lx + 7 * c || y < scaleLadY(SCALE.nBot) - c || y > G.top + 2 * c)) return null;
  let mark = -1;
  if (x > G.lx + 0.5 * c) { let best = 0.95 * c; for (let i = 0; i < SCALE_MARKS.length; i++) { const n = SCALE_NAMES[i], e = Math.abs(y - n[0]); if (n[1] > 0.2 && e < best) { best = e; mark = i; } } }
  if (!loose && mark < 0 && x > G.lx + 1.5 * c) return null;   // (beside the ladder, where no name stands)
  return { z: scaleLadZ(y), mark };
}

SETS.scale = function (K) {
  const { THREE } = K, set = K.newSet('scale'), col = K.rgb(DCOL.scale), lit = K.rgb(DCOL.lit), faint = K.rgb(DCOL.faint);
  const NT = SCALE.nTop, ND = 18, NP = SCALE.nTop - SCALE.nBot + 1, MK = SCALE_MARKS, NM = Math.max(1, MK.length), NG = 121;
  const v3 = c => new THREE.Color(c[0], c[1], c[2]);
  // (uR: the ruler's left end, height, length, log10 of the metres it spans; uL: the ladder's spine, top, a decade, the foot's;
  // uL.w: how strong the landmarks' ticks with no name are; uG: the finest divisions' distance as a share of the ruler, in px, a px of the layout in units, the names' strength;
  // uT: a line's cell, the ruler's, the shade, a phone; uN: the names; uSharp: the letters' mip bias, a line's least width and half its soft edge, px)
  const U = {
    uZ: DIVE.u.uZ, uR: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4() }, uT: { value: new THREE.Vector4() },
    uN: { value: Array.from({ length: NM }, () => new THREE.Vector3()) }, uCol: { value: v3(col) }, uLit: { value: v3(lit) }, uGrey: { value: v3(faint) }, uA: set.uA, uPx: K.U.uPx, uMap: { value: null }, uSharp: { value: new THREE.Vector3(0, SCALE.line[0], 0.75) },
  };
  // ---- the parts, each a quad: aK (kind, a, b, under: 1 the shade), aC (the corner, -1 to 1), aW (a text's shape, its cells high), uv
  //   0 a division: a = its number;  1 the ruler's edge;  2 the bar to 10^a m;  3 the ladder's spine: a = 0 fallen, 1 to come;
  //   4 its tick at 10^a m;  5 a landmark's tick: a = its log10, b = its number;  6 the bead;  7 a name's hairline: b;
  //   8 the bar's value: a;  9 a tick's value: a;  10 a landmark's name: b
  const P = [];
  for (const under of [1, 0]) {
    const p = (k, a, b) => P.push({ k, a: a || 0, b: b || 0, under });
    p(1); for (let i = 0; i < NG; i++) p(0, i); for (let i = 0; i < ND; i++) p(2, NT - i);
    p(3, 0); p(3, 1); for (let i = 0; i < NP; i++) p(4, NT - i);
    MK.forEach((m, i) => p(7, m.L, i)); MK.forEach((m, i) => p(5, m.L, i)); p(6);
  }
  // ---- the texts, one picture drawn once here: the round values, and each name over its size
  const TW = 1024, TH = 512, PAD = 10, doc = typeof document !== 'undefined' && document.createElement ? document : null;
  let cv = null, cx = null, x = 0, y = 0, row = 0;
  if (doc) { cv = doc.createElement('canvas'); cv.width = TW; cv.height = TH; cx = cv.getContext('2d'); cx.textBaseline = 'alphabetic'; cx.lineJoin = 'round'; }
  const font = (px, w) => `${w} ${px}px B612, system-ui, sans-serif`, measure = (str, px, w) => (cx ? (cx.font = font(px, w), cx.measureText(str).width) : str.length * px * 0.55);
  // (white letters over a soft dark shade: first the shade, twice, wide and close, then the letters)
  const ink = (str, x, y, px, w, c) => { cx.font = font(px, w); cx.fillStyle = cx.shadowColor = cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.globalAlpha = 0.8; cx.shadowBlur = 9; cx.strokeText(str, x, y); cx.shadowBlur = 4; cx.strokeText(str, x, y); cx.globalAlpha = 1; cx.shadowBlur = 0; cx.fillStyle = c; cx.fillText(str, x, y); };
  const cell = (w, h) => { if (x + w > TW) { x = 0; y += row; row = 0; } const r = [x, y, w, h]; x += w; row = Math.max(row, h); return r; };
  const vals = DIVE_RULER.map((t, i) => { const w = Math.ceil(measure(t, 28, 600)) + 2 * PAD, r = cell(w, 40); if (cx) ink(t, r[0] + PAD, r[1] + 30, 28, 600, '#fff'); return { n: NT - i, r }; });
  const names = MK.map(m => { const w = Math.ceil(Math.max(measure(m.name, 28, 600), measure(m.size, 23, 400))) + 2 * PAD, r = cell(w, 74); if (cx) { ink(m.size, r[0] + PAD, r[1] + 60, 23, 400, '#e4e4e4'); ink(m.name, r[0] + PAD, r[1] + 32, 28, 600, '#fff'); } return r; });
  if (y + row > TH && typeof console !== 'undefined') console.warn('dive scale: the label texture is too small');
  const tex = cv ? new THREE.CanvasTexture(cv) : new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  tex.generateMipmaps = !!cv; tex.minFilter = cv ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; tex.needsUpdate = true; U.uMap.value = tex;
  const text = (k, a, b, r) => P.push({ k, a, b, under: 0, asp: r[2] / 40, h: r[3] / 40, uv: [r[0] / TW, 1 - (r[1] + r[3]) / TH, (r[0] + r[2]) / TW, 1 - r[1] / TH] });
  for (const v of vals) text(8, v.n, 0, v.r);
  for (const v of vals) if (v.n >= SCALE.nBot && v.n <= NT && v.n % 3 === 0) text(9, v.n, 0, v.r);
  names.forEach((r, i) => text(10, MK[i].L, i, r));
  const WIDE = Math.max(4, ...names.map(r => r[2] / 40)), NQ = P.length, aC = new Float32Array(NQ * 12), aK = new Float32Array(NQ * 16), aW = new Float32Array(NQ * 8), uv = new Float32Array(NQ * 8), ix = [];
  P.forEach((q, i) => {
    aC.set([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 12 * i); const t = q.uv || [0, 0, 0, 0]; uv.set([t[0], t[1], t[2], t[1], t[2], t[3], t[0], t[3]], 8 * i);
    for (let j = 0; j < 4; j++) { aK.set([q.k, q.a, q.b, q.under], 16 * i + 4 * j); aW.set([q.asp || 0, q.h || 0], 8 * i + 2 * j); }
    ix.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(aC, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(aK, 4)); geo.setAttribute('aW', new THREE.BufferAttribute(aW, 2)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(ix);

  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aK; attribute vec2 aW;
uniform float uZ, uPx; uniform vec3 uSharp; uniform vec4 uR, uL, uG, uT; uniform vec3 uN[${NM}]; uniform vec3 uCol, uLit, uGrey;
varying vec4 vC, vS; varying vec3 vT;                 // vS: across and along the line, half its width and length, px; vT: uv, 1 a text
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
float ladY(float L) { return uL.y - (${NT.toFixed(1)} - L) * uL.z; }
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
void main() {
  float k = aK.x, px = uG.z, a = 1.0, wide = 0.0, round = 0.0; vec2 A = vec2(0.0), B = vec2(0.0); vec3 c = uCol; vT = vec3(uv, 0.0); vS = vec4(0.0);
  if (k > 7.5) {                                      // the texts
    float h = uT.x, w; vec2 p;
    if (k < 8.5) {                                    // (over the bar's own end, at zero, where it stands still: letters that slide with a division crawl. One value turns into the next in its place, in a sixth of a second or less: the ruler never stands there without a number)
      float s = pow(10.0, aK.y - uR.w); a = ss(0.0895, 0.0911, s) * (1.0 - ss(0.895, 0.911, s)); h = uT.y; w = h * aW.x;
      p = vec2(uR.x - 0.25 * h + 0.5 * (position.x + 1.0) * w, uR.y + 15.0 * px + 0.5 * (position.y + 1.0) * h);
    } else if (k < 9.5) {
      a = 0.8 * (1.0 - uT.w); h *= 0.86; w = h * aW.x; p = vec2(uL.x - 13.0 * px - 0.5 * (1.0 - position.x) * w + 0.25 * h, ladY(aK.y) + 0.5 * position.y * h);
    } else {
      vec3 n = uN[int(aK.z + 0.5)]; a = n.y * uG.w; c = mix(uCol, uLit, n.z); w = h * aW.x; h *= aW.y;
      p = vec2(uL.x + 16.0 * px + 0.5 * (position.x + 1.0) * w, n.x + 0.5 * position.y * h - 0.36 * uT.x);   // (its own line at its height, its size under it)
    }
    if (a < 0.004) { gl_Position = OUT; return; }
    vC = vec4(c, a); vT.z = 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0); return;
  }
  if (k < 0.5) {                                      // a division: i of the finest that show; S: how far apart its own kind stand, px: what it is as tall and as strong as
    float i = aK.y, s = i * uG.x, t10 = step(abs(mod(i + 0.5, 10.0) - 0.5), 0.1), t100 = step(abs(mod(i + 0.5, 100.0) - 0.5), 0.1), five = step(abs(mod(i + 0.5, 5.0) - 0.5), 0.1);
    float S = i < 0.5 ? 1e4 : uG.y * (t100 > 0.5 ? 100.0 : t10 > 0.5 ? 10.0 : 1.0), mid = five * (1.0 - t10);
    a = mix(ss(${SCALE.fine[0]}.0 + 1.0, ${SCALE.fine[1]}.0, S), ss(${SCALE.fine[0]}.0, ${SCALE.fine[1] - 5}.0, S), mid) * (1.0 - ss(0.9, 1.0, s)) * 0.8;
    if (s > 1.0) a = 0.0;
    float h = mix(5.0, 11.0, ss(1.0, 2.2, log(S) * 0.4342945)) * (1.0 + 0.45 * mid);
    A = vec2(uR.x + uR.z * s, uR.y); B = A + vec2(0.0, h * px);
  } else if (k < 1.5) { A = uR.xy; B = A + vec2(uR.z, 0.0); a = 0.75; }
  else if (k < 2.5) {
    float s = pow(10.0, aK.y - uR.w); a = ss(0.086, 0.094, s) * (1.0 - ss(0.88, 0.97, s)); A = uR.xy;   // (the next, ten times shorter, comes in as it goes)
    B = A + vec2(uR.z * min(s, 1.0), 0.0); wide = 3.2;
  } else if (k < 3.5) {
    float b = ladY(clamp(uZ, ${SCALE.nBot.toFixed(1)}, ${(NT + 0.3).toFixed(1)}));
    A = vec2(uL.x, aK.y < 0.5 ? ladY(${(NT + 0.3).toFixed(1)}) : b); B = vec2(uL.x, aK.y < 0.5 ? b : ladY(${SCALE.nBot.toFixed(1)})); a = aK.y < 0.5 ? 0.8 : 0.45;
  } else if (k < 4.5) {
    float big = step(abs(mod(aK.y + 9.5, 3.0) - 0.5), 0.1); A = vec2(uL.x, ladY(aK.y)); B = A - vec2((big > 0.5 ? 9.0 : 5.0) * px, 0.0); a = (aK.y > uZ ? 0.9 : 0.6) * (big > 0.5 ? 1.0 : 0.7);
  } else if (k < 5.5) {
    vec3 n = uN[int(aK.z + 0.5)]; A = vec2(uL.x, ladY(aK.y)); B = A + vec2(6.0 * px, 0.0); c = mix(uCol, uLit, n.z * n.y); a = max((aK.y > uZ ? 0.8 : 0.5) * uL.w, 0.9 * n.y);
  } else if (k < 6.5) { A = B = vec2(uL.x, ladY(uZ)); c = uLit; round = 12.0; }
  else {                                              // from the dot to its name, wherever that waits
    vec3 n = uN[int(aK.z + 0.5)]; a = 0.8 * n.y * uG.w; A = vec2(uL.x + 5.0 * px, ladY(aK.y)); B = vec2(uL.x + 18.0 * px, n.x); c = mix(uCol, uLit, n.z);
  }
  if (a < 0.004) { gl_Position = OUT; return; }
  // the quad: the line, its soft edge and, under it, the shade. u: a real pixel of this picture at this place, in units; a line is as wide
  // as the layout asks and never under uSharp.y of them
  vec4 q = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B), 0.0, 1.0);
  float u = q.w / (uPx * projectionMatrix[1][1]), hw = 0.5 * (round > 0.0 ? max(round * px / u, 3.5) : max(max(wide, 1.3) * px / u, uSharp.y));
  vec2 d = B - A; float l = length(d), hl = 0.5 * l / u, e = aK.w > 0.5 ? 1.0 + 7.0 * px / u : uSharp.z + 0.25;
  d = l > 1e-9 ? d / l : vec2(1.0, 0.0); vec2 o = vec2((hw + e) * position.y, (hl + (round > 0.0 ? hw : 0.0) + e) * position.x);
  vS = vec4(o, hw, round > 0.0 ? -e : hl); vC = vec4(aK.w > 0.5 ? vec3(-e) : c, a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B) + u * (d * o.y + vec2(-d.y, d.x) * o.x), 0.0, 1.0);
}`, fragmentShader: `uniform sampler2D uMap; uniform float uA; uniform vec3 uSharp; uniform vec4 uT; varying vec4 vC, vS; varying vec3 vT;
const vec3 DARK = vec3(0.03, 0.04, 0.06);
void main() {
  if (vT.z > 0.5) {                                   // letters over their shade: the shade fades a little later than they do, so a faint name keeps its edge on a light ground
    vec4 t = texture2D(uMap, vT.xy, uSharp.x); float w = max(t.r, max(t.g, t.b)) * t.a * vC.a, s = t.a * uT.z * 1.35 * pow(vC.a, 0.75), o = 1.0 - (1.0 - min(s, 1.0)) * (1.0 - w);
    gl_FragColor = vec4(mix(DARK, vC.rgb, w / max(o, 1e-3)), o * uA); return;
  }
  // the distance to the line's edge, px: a ball's, or a box's
  float d = vS.w < 0.0 ? length(vS.xy) - vS.z : max(abs(vS.x) - vS.z, abs(vS.y) - vS.w);
  if (vC.r < 0.0) { float s = 1.0 - clamp(d / -vC.r, 0.0, 1.0); gl_FragColor = vec4(DARK, uT.z * s * s * pow(vC.a, 0.75) * uA); }
  else gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(-uSharp.z, uSharp.z, d)) * uA);
}` });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'scale'; mesh.frustumCulled = false; mesh.renderOrder = 100;
  set.mats.push(mat); set.group.add(mesh);

  const _sm = new THREE.Matrix4(), _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), side = { w: 0, h: 0, bare: null, x: 0 };
  // the story's panel on a wide page: its right edge, CSS px (asked for once a size of the page)
  function panelX(w, h) {
    const bare = !!GL.bare; if (side.w === w && side.h === h && side.bare === bare) return side.x;
    const p = GL.wide && !bare && doc && doc.getElementById('panel'), r = p && p.getBoundingClientRect(); if (r && !r.width) return 0;   // (not laid out yet: asked again)
    side.w = w; side.h = h; side.bare = bare; return (side.x = r && r.left < w / 2 ? r.right : 0);
  }
  // the layout, into SCALE.lay, in the group's plane; returns the ruler's length in px (which divisions show)
  function layout() {
    const G = SCALE.lay, c = typeof GL !== 'undefined' && GL.camera, g = set.group;
    if (DIVE.xr || !c || !c.projectionMatrix) {
      const X = SCALE.xr, xr = DIVE.xr;
      // (it stands where it stands, in the room, and turns on its own middle to face your head: XR.head, in GL.world's frame, only read)
      let hx = 0, hz = DIVE.seat.ahead / DIVE.seat.m;
      if (xr) {
        if (typeof XR !== 'undefined' && XR.on && GL.rig && GL.world) { _sm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _s0.copy(XR.head).applyMatrix4(_sm); hx = _s0.x; hz = _s0.z; }
        g.position.set(X.at[0], X.at[1], X.at[2]); hx -= X.at[0]; hz -= X.at[2];
        g.rotation.set(-0.21, hx * hx + hz * hz > 0.02 ? Math.atan2(hx, hz) : 0, 0, 'YXZ');   // (leaning back 12 degrees, square to your look)
      }
      G.len = 2 * X.win; G.rx = -X.win; G.ry = X.ry; G.lx = X.lx; G.top = X.top; G.per = (X.top - X.bot) / (NT - SCALE.nBot); G.phone = 0; G.cell = X.cell; G.value = X.value; G.u = X.cell / SCALE.cell;
      return G.len * (typeof XR !== 'undefined' && XR.viewH || 1600) * 0.5 * SCALE.eye[0] / SCALE.eye[1];
    }
    // (the view's edges at the focus's depth, in the group's own units: the focus and a unit right and up projected, with
    // this frame's matrices: the engine has updated the page camera's matrixWorld; a page at rest draws nothing more, so
    // last frame's would leave a resize half done; nothing asked of a headset's eyes: this is the page's branch)
    g.position.set(0, 0, 0); g.updateWorldMatrix(true, false);
    _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(g.matrixWorld);
    _s0.set(0, 0, 0).applyMatrix4(_sm); _s1.set(1, 0, 0).applyMatrix4(_sm); _s2.set(0, 1, 0).applyMatrix4(_sm);
    const bx = _s1.x - _s0.x, by = _s2.y - _s0.y;
    if (!(bx > 1e-6 && by > 1e-6)) return 400;
    const w = typeof innerWidth === 'number' ? innerWidth : 1280, h = typeof innerHeight === 'number' ? innerHeight : 800, u = 2 / (by * h);   // (u: a CSS px in units)
    // (a phone's chapter title stands in the middle down to 104 px: upright, the ladder starts below it; on its side, where there is
    // width and no height, it stands right of the title, from under the top bar to over the subtitles)
    const phone = w < 640 || h < 500 ? 1 : 0, lying = phone && w > h, xR = (1 - _s0.x) / bx, xL = (-1 - _s0.x) / bx, yT = (1 - _s0.y) / by;
    const cell = SCALE.cell * (phone ? 0.86 : 1) * u, right = xR - (phone ? 6 : 14) * u, names = (WIDE + 0.9) * cell;   // (the longest name's width, from the ladder on)
    G.cell = cell; G.value = SCALE.value * u; G.u = u; G.phone = phone; G.ry = phone ? SCALE.y : Math.min(SCALE.y + 0.12, (-1 - _s0.y) / by + SCALE.low * u);
    G.lx = lying ? Math.min(330 * u, right - names) : right - names - 16 * u;
    // the ruler: under the focus, as long as leaves the panel and the ladder's units free
    const from = Math.max(xL + 24 * u, phone ? -9 : panelX(w, h) * 2 / (bx * w) + xL + 28 * u), to = phone ? xR - 24 * u : G.lx - 4.6 * cell;
    G.len = Math.min(2 * SCALE.win, Math.max(0.5, to - from)); G.rx = Math.max(from, Math.min(to - G.len, -0.5 * G.len));
    G.top = lying ? yT - 72 * u : phone ? yT - 128 * u : Math.min(SCALE.top, yT - 84 * u);
    G.per = Math.max(0.02, (G.top - (lying ? yT - (h - 150) * u : phone ? SCALE.y + 60 * u : G.ry)) / (NT - SCALE.nBot));
    return G.len / u;
  }
  return Object.assign(set, {
    params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    cam: { default: [0, 0, 3.5, 0, 0, 0] },
    prime: [geo, tex],
    update(S) {
      const Z = S.dz, G = SCALE.lay, long = layout(), lg = Z + Math.log10(G.len / 2);   // (2 view units are 10^Z m: the ruler spans len / 2 of that)
      // the finest divisions that show: the smallest power of ten whose steps stand at least fine[0] px apart
      const m = Math.ceil(Math.log10(SCALE.fine[0] / long) + lg - 1e-9), step = Math.pow(10, m - lg);
      U.uR.value.set(G.rx, G.ry, G.len, lg); U.uL.value.set(G.lx, G.top, G.per, scaleSs(G.per / G.u, 18, 28));
      if (DIVE.xr) U.uSharp.value.set(0.7, SCALE.line[1], 1.25); else U.uSharp.value.set(-0.5, SCALE.line[0], 0.75);   // (a page's lines and letters stand still and may be sharp; a head never does: the widths and edges that swing least as a line crosses pixels)
      const lm = typeof XR !== 'undefined' && XR && XR.lm;
      U.uG.value.set(step, step * long, G.u, DIVE.xr && lm === 'hidden' ? 0 : 1);
      U.uT.value.set(G.cell, G.value, DIVE.xr ? (DIVE.ar ? SCALE.shade.ar : SCALE.shade.vr) : SCALE.shade.page, G.phone);
      scaleNames(Z); for (let i = 0; i < MK.length; i++) { const n = SCALE_NAMES[i]; U.uN.value[i].set(n[0], n[1], n[2]); }
    },
    counts() { return { draws: 1, tris: 2 * NQ, points: 0, segs: 0 }; },
  });
};

// All the way in 3, globe: the Earth from 4,281 km off Vienna round to its far side, the air at its edge and the stars; and what the
// ground of globe.js and region.js have in common (EARTH): one shader text and one round picture about the spot in two halves
// (src/models/earth-bake.mjs), so the two meshes are one surface with one light and there is no seam to hide.
// The picture holds real colours, the real weather of one day and the light a low sun lays on real heights; what changes
// slowly over a ball is worked out a corner: day, dusk and night by the sun's height there, light reddened by its way
// through the air, the air over the ground (thick at the limb), the sky as water mirrors it. A pixel adds the fine half of
// the picture, the sun's sheen on open water, and near by the fields, from far the lights of the night side. The way light
// reddens, the air by its path, the sea's sheen: after the living globe's Earth, packages/airports3d, commit 95542fac2.
const EARTH = (() => {
  // a corner's own eye, in the frame of the mesh, and how many view units one of its units is
  const EYE = 'mat3 B = mat3(uCI) * mat3(modelMatrix); float m2 = dot(B[0], B[0]); vec3 e = ((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * vec4(modelMatrix[3].xyz, 1.0)).xyz) * B / m2;';
  // the sea as an eye sees it (V: the way to it, n: up): it mirrors the sky, little where one looks down into it and more the flatter one looks
  // uHz: how the air thickens towards the horizon. uPool: how much more light lies on the town, and its size, view units (a break in the evening's
  // cloud: the one patch of light the words follow). uGl: where on the ground the low sun mirrors in the river (view units east and south of the
  // focus: a bend of the river), how broad (its ripples' lean, squared), how bright. The spot is ours to place: always up the river, towards the sun; from each
  // eye the light that falls there is thrown back, so it is one place on the land and swims with no head.
  // d3Glint: the power of two it stands in, so a pixel between wide corners has the spot's own shape
  const WATER = `uniform highp vec4 uEs, uGl; uniform highp vec3 uSun, uAmb, uAir; uniform highp vec4 uHz;
vec3 d3Sky(float nv) { float f = 1.0 - nv; f *= f; return uAir * mix(vec3(0.30, 0.47, 0.82), vec3(1.0, 1.05, 1.08), f) * (0.028 + 0.60 * f * f); }
float d3Thick(float nv) { return (1.0 - exp2(-uHz.x / (nv + uHz.y))) * uEs.w; }
float d3Pool(vec2 p) { return 1.0 + uHz.z * exp2(-uHz.w * dot(p, p)); }
// a river: an olive body, dim, and over it the sky it throws back, blue from overhead, pale from the horizon and warm on the sun's side
vec3 d3Water(vec3 V, vec3 n) {
  float nv = max(dot(n, V), 0.0), k = 1.0 - nv, f = k * k; f *= f * k; f = 0.03 + 0.97 * f; float w = max(dot(normalize(-V.xz), normalize(uKey.xz)), 0.0) * k;
  return vec3(0.0250, 0.0330, 0.0215) * (uAmb * 1.5 + uSun * (0.25 + 2.0 * max(dot(n, uKey), 0.0))) * (1.0 - f) + (uAir * mix(vec3(0.62, 0.86, 1.25), vec3(1.35, 1.36, 1.36), k * k) + uSun * vec3(0.17, 0.10, 0.045) * (w * w)) * f;
}
float d3Glint(vec3 e, vec3 p, vec3 V, float u) {
  vec3 g = normalize(e - vec3(uGl.x, 0.0, uGl.y) / u), h = normalize(V + vec3(-g.x, g.y, -g.z)); float c = h.y * h.y; return 1.4427 * (c - 1.0) / (c * uGl.z);
}
`;
  // uEs: 1 / (the sun's height at Vienna + 0.05), the sheen, the painted lights, how much of the air. uGr: over 0, uDusk holds the
  // tile of real fields instead of the lights, so many tiles a unit of the mesh; how strong the fields are; the sun on the
  // ground; the red band and the blue night. uSun, uAmb, uAir: the sun, the light of the sky, the colour of the air
  // the light on land (n: up there, V: the way to the eye): lSun times the light its slope takes (1/4 on the level), lAmb from the whole sky, lOver the air before it.
  // The city's own ground stands in the same light where it meets the land (CITY_GMOVE in city.js)
  const LIGHT = `float mu = dot(n, uKey), nv = max(dot(n, V), 0.0), up = max(mu, 0.0), low = 1.0 / (up + 0.05) - uEs.x; vec3 X = vec3(-0.06, -0.13, -0.26);
  // the band where the sun is setting: gold on its day side, rose on the other
  float t = (mu - 0.02) * 9.5; vec3 band = mix(vec3(0.58, 0.30, 0.25), vec3(0.95, 0.58, 0.29), smoothstep(-0.05, 0.08, mu)) * (exp2(-t * t) * uGr.w);
`, LAID = `float day = smoothstep(-0.10, 0.10, mu), air = d3Thick(nv), o = 1.0 - air, pool = d3Pool(p.xz * sqrt(dot(B[0], B[0])));
    vec3 T = exp2(X * low) * day, sky = uAmb * ((0.03 + day) * o * (0.5 + 0.5 * pool)), lOver = uAir * T * air + band * uSun * (0.006 + 0.07 * air) + vec3(0.0016, 0.0036, 0.0105) * ((1.0 - day) * (0.55 + 2.0 * air)),
      lSun = uSun * T * (pool * 4.0 * o * uGr.z * (up + 0.04) / (up + 0.30)) + sky * vec3(0.52, 0.30, 0.0), lAmb = sky * vec3(0.80, 0.94, 1.16) + (band * uSun * 0.17 + vec3(0.030, 0.056, 0.118) * (1.0 - day)) * o;
`;
  const MOVE = WATER + `varying highp vec3 vSun, vAmb, vHalf, vRef; varying highp vec4 vOver, vG; varying highp vec2 vLs; varying highp vec3 vQ;
uniform highp vec4 uAirR, uGr, uTi;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vSun = vec3(0.0); vAmb = vec3(0.0); vHalf = vec3(0.0); vRef = vec3(0.0); vLs = vec2(0.0); vQ = vec3(0.0); vG = vUv.xyxy; float h = vUv.y * vUv.y;
  if (vKind.x > 2.5) {
    // the stars: on no surface, small and round, gone by the time the sky is not black; none in your room
    float d = 27.0 / sqrt(m2), s = d * 0.0011; vec3 r = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    float mid = 1.0 - step(0.1, abs(vUv.x - 0.5) + abs(vUv.y - 0.5)); p = e + n * d + (r * (vUv.x - 0.5) - cross(n, r) * (vUv.y - 0.5)) * (2.0 * s);
    vOver = vec4(mix(vec3(1.0, 0.82, 0.62), vec3(0.70, 0.82, 1.0), vKind.w) * (mid * vKind.y * uAirR.w * (1.0 - uMed.w)), 0.0); return;
  }
  if (vKind.x > 1.5) {
    // the air at the limb: laid, for each eye, on the looks that pass the Earth's edge, from it up to where no air is left
    // (from inside the air: well up the sky). uv: round it, and how high. uAirR: the air's height, the ball's radius (units of
    // the mesh, the middle of the Earth at -y), how bright, how bright the stars
    vec3 a = e + vec3(0.0, uAirR.y, 0.0); float d = length(a), x = (uAirR.y + uAirR.x * (1.0 + 0.8 * uMed.w)) / d, dip = acos(min(uAirR.y / d, 1.0)); a /= d;
    float w = dip - acos(min(x, 1.0)) + 30.0 * max(x - 1.0, 0.0), up = w * (h - 0.004) - dip, f = vUv.x * 6.2831853;
    vec3 u = normalize(cross(a, abs(a.x) < 0.8 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))), v = cross(a, u);
    p = e + ((u * cos(f) + v * sin(f)) * cos(up) + a * sin(up)) * (1.004 * d * sin(dip)); n = normalize(p + vec3(0.0, uAirR.y, 0.0));
  }
  vec3 V = normalize(e - p); ${LIGHT}  if (vKind.x > 1.5) {
    // (added to what lies behind, so in your room, which is bright, half as much, and blue down to the ground)
    float g = exp2(-34.0 * h) * (1.0 - 0.85 * uMed.w), day = smoothstep(-0.16, 0.12, mu);
    vOver = vec4((uAir * exp2(X * min(low, 14.0) * g) * mix(vec3(0.55, 0.74, 1.05), vec3(1.2, 1.08, 0.94), g) * day + band * uAir * (1.6 * g)) * (exp2(-8.5 * h) * (1.0 - h) * uAirR.z * (1.0 - 0.65 * uMed.w)), 0.0);
  } else {
    ${LAID}    vOver = vec4(lOver, 1.0); vSun = 0.1768 * lSun; vAmb = 0.1768 * lAmb;   // (2^-2.5: the finer half's middle)
    vRef = d3Sky(nv) * T * (1.3 * o); vHalf = normalize(V + uKey); { float k = 1.0 - max(dot(vHalf, V), 0.0); k = k * k * k * k * k; vLs.x = 3.43 * uEs.y * day * o * (0.02 + 0.98 * k) / max(0.25, 0.35 * (up + nv)); }
    if (uGr.x > 0.0) { vG = vec4(p.xz, uTi.x * p.x - uTi.y * p.z, uTi.y * p.x + uTi.x * p.z) * uGr.x; float f = uGr.y * (0.40 + 0.60 * smoothstep(0.08, 0.18, vUv.y)); vQ = f * vec3(1.0, uTi.z, 0.5 + 0.5 * uTi.z); vec3 d = vHalf - n; vLs.y = -24.0 * dot(d, d); } else vLs.y = (1.0 - smoothstep(-0.10, 0.06, mu)) * uEs.z * o;
  }
}`;
  // a: the ground's colour and (its alpha) the light on its relief, 1/4 on the flat; uFine: how much brighter this very place is. w: open water, by its
  // colour. The sun's sheen on it: a wide dim patch, by how far the surface is from standing half way between the look and the sun. From far the lights of
  // the night side (uDusk, a root); from near, in the same slot, a tile of real fields (light against dark; little on what is dark: water and the woods),
  // laid twice, the second time turned (uTi: that turn and its scale, how strong): 5.3 times finer from Z 4.1 down, where its lanes and trees are there when
  // the first one's texels grow wide; from Z 4.2 up a third as fine, for the big fields that are finer than the round picture and coarser than the first
  const BODY = fine => `varying highp vec3 vSun, vAmb, vHalf, vRef; varying highp vec4 vOver, vG; varying highp vec2 vLs; uniform sampler2D uDay, uFine, uDusk; uniform highp vec3 uSun; uniform highp vec4 uTi;
void d3Body(inout Surf s, vec3 L) {
  vec4 a = texture2D(uDay, vUv); vec3 d = vHalf - s.N; float b = texture2D(uDusk, vG.xy).r; a.rgb *= exp2(5.0 * ${fine});
  s.sun = 0.0; s.ao = 0.0; s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb) + (vRef + uSun * (vLs.x * exp2(-24.0 * dot(d, d)))) * clamp(a.b / (a.r + 0.0226) - 1.46, 0.0, 0.77) + vOver.rgb`;
  // (from far the fine half is read a third of a step softer, or the thinnest veils of cloud crawl)
  const FAR_BODY = BODY('texture2D(uFine, vUv, 0.35).r') + ` + vec3(1.0, 0.58, 0.27) * (b * b * vLs.y); d3Hz.x *= vOver.a;
}`;
  // (near: what each corner can work out it does: the sheen's power of two (vLs.y), how much of each laying of the fields (vQ))
  const NEAR_BODY = `varying highp vec3 vSun, vAmb, vRef, vQ; varying highp vec4 vOver, vG; varying highp vec2 vLs; uniform sampler2D uDay, uFine, uDusk; uniform highp vec3 uSun; uniform highp vec4 uTi;
void d3Body(inout Surf s, vec3 L) {
  vec4 a = texture2D(uDay, vUv); float q = texture2D(uDusk, vG.xy).r * vQ.x + texture2D(uDusk, vG.zw).r * vQ.y - vQ.z;
  a.rgb *= exp2(5.0 * texture2D(uFine, vUv).r + q * clamp(9.0 * a.g, 0.25, 1.0)) + vec3(3.4, 0.68, -1.81) * (q * uTi.w);
  s.sun = 0.0; s.ao = 0.0; s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb) + (vRef + uSun * (vLs.x * exp2(vLs.y))) * clamp(a.b / (a.r + 0.0226) - 1.46, 0.0, 0.77) + vOver.rgb; d3Hz.x *= vOver.a;
}`;
  // the river: a ribbon with both edges on its middle line, drawn apart; laid a little nearer to each eye than the ground. Where a pixel is
  // finer than some 80 m and the strip knows the river (vKind.z), it is drawn as it is: the strip says for each place how far it is
  // to the water's edge, so arms, islands and the changing width are there and the edge is as sharp as the pixel. Farther
  // off it is a line of its measured width (vKind.w, of 1,200 m): under a pixel wide it grows no thicker, only fainter. Its water is
  // the sea's (d3Water): dark, unless the sun mirrors in it. uWide: a metre, a pixel of the headset's at distance 1 (uPx goes with
  // the set's scale), how far towards the eye, how much of it is there; uBand: half the strip in metres and in the picture, what a full texel says
  // In the river: slow lanes of wind; along its banks the woods lie in it, dark, and here and there a bar of gravel stands out, pale. Where the sun mirrors
  // (d3Glint) it is broken by those lanes and stronger on the reaches that run towards the sun, so it changes from bend to bend
  const RIVER_MOVE = WATER + `varying highp vec4 vRiv, vWat, vTell, vBank, vAt; varying highp vec3 vVeil, vBar, vGl; uniform highp vec4 uWide, uBand; uniform highp float uLift, uWind;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vec3 t = d3Tan(n, aBake.w); p += n * (aBake.z * uThickMax * uLift); float d = distance(p, e), side = dot(cross(n, t), (e - p) / d), px = max(uWide.y, sqrt(m2) / (uPx * projectionMatrix[1][1])) * d / max(sqrt(1.0 - side * side), 0.12) / uWide.x, own = 600.0 * vKind.w, W = max(max(own, px) + px, uBand.x * vKind.z);
  vec3 V = normalize(e - p); float air = d3Thick(max(dot(n, V), 0.0)), run = dot(t.xz, normalize(uKey.xz));
  vWat = vec4(d3Water(V, n) * ((1.0 - air) * (1.0 + smoothstep(60.0, 200.0, px) * (1.3 + 2.4 * smoothstep(0.75, 0.45, dot(n, V))))), d3Glint(e, p, V, sqrt(m2)) - 2.2); vVeil = uAir * air;
  vBar = (uAmb * vec3(0.30, 0.30, 0.29) + uSun * vec3(0.32, 0.28, 0.21)) * (1.0 - air); vGl = uSun * vec3(1.0, 0.86, 0.66) * uGl.w * (1.0 - air) * (0.30 + 0.70 * run * run) * (0.62 + 0.38 * sin(p.x / uWide.x / 4300.0 + 1.9 * sin(p.z / uWide.x / 6100.0))); float x = (vKind.y * 2.0 - 1.0) * W, l = max(own, px), k = vKind.z * smoothstep(120.0, 60.0, px), b = 0.35 * k * px / (20.0 + 2.5 * px);
  vRiv = vec4(x, l / px + 0.5, 1.0 / px, k); vTell = vec4(vec3(2.0 * uBand.z, 5.0, -uBand.z - 2.5) / px + vec3(0.0, 0.0, 0.5), 0.55 * k); vBank = vec4(1.0 - 0.35 * k - 0.5 * b, b, px / 26.0, 3.76 - px / 52.0);
  p += cross(n, t) * (x * uWide.x); p = mix(p, e, uWide.z); vAt = vec4(vUv.x, vUv.y + x / uBand.x * uBand.y, vec2(dot(p.xz, vec2(0.8, 0.6)) * 3.0, dot(p.xz, vec2(-0.6, 0.8))) * uWind); vBar *= vTell.w; vBank.x = max(vBank.x, 0.5); vUv = vec2(sqrt(own / l), 10.0 / uBand.x);
}`;
  // (d: how far inside the water, in pixels; the corners bring all that does not change within a face: vTell what the strip and the noise say of d, vBank how the
  // bank darkens and where gravel lies, vUv how faint a thread it is and where the strip ends)
  const RIVER_BODY = `varying highp vec4 vRiv, vWat, vTell, vBank, vAt; varying highp vec3 vVeil, vBar, vGl; uniform sampler2D uRiver; uniform highp vec4 uWide;
void d3Body(inout Surf s, vec3 L) {
  vec4 h = texture2D(uNoise, vAt.zw); float o = abs(vRiv.x), d = texture2D(uRiver, vAt.xy).r * vTell.x + h.b * vTell.y + vTell.z, lane = h.r + 0.7 * h.b;
  s.sun = 0.0; s.ao = 0.0; s.glow = (vWat.rgb * (0.62 + 0.44 * lane) + vGl * exp2(vWat.a + 2.4 * lane)) * min(vBank.x + d * vBank.y, 1.0) + vBar * clamp(7.0 * h.g - d * vBank.z - vBank.w, 0.0, 1.0) + vVeil;
  d3Hz.y *= mix(clamp(vRiv.y - o * vRiv.z, 0.0, 1.0) * vUv.x, clamp(min(d, 10.0 - o * vUv.y), 0.0, 1.0), vRiv.w) * uWide.w;
}`;
  // a puff of cloud: a small picture turned to the eye. vK: the sun in the picture's own frame; vC, vD: the sun and the sky that reach it; vE: how high
  // over the flat base this corner stands (halves of its size), how much of the puff is there, the light that comes through a rim
  const PUFF_MOVE = `varying highp vec3 vK, vC, vD, vE; uniform highp vec4 uPuff; uniform highp vec3 uSun, uAmb, uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vec3 V = e - p; float d = length(V), a = aCol.a * 6.2831853, s = uPuff.x * aCol.b * aCol.b; V /= d; vec2 c = vec2(mod(vKind.x, 2.0), floor(vKind.x * 0.5)) * vec2(2.0, -2.0) + vec2(-1.0, 1.0);
  // (kind.y: a flat one is broad and low from the side, and as broad every way from above)
  float f = vKind.y, tall = mix(1.0 - 0.70 * f, 1.0 + 0.9 * f, V.y * V.y);
  vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), V)), u = cross(V, r), x = r * cos(a) + u * sin(a), y = u * cos(a) - r * sin(a), o = (r * ((cos(a) * c.x - sin(a) * c.y) * (1.0 + 0.9 * f)) + u * ((sin(a) * c.x + cos(a) * c.y) * tall)) * s; p += o;
  vK = vec3(dot(uKey, x), dot(uKey, y), dot(uKey, V)); float air = 1.0 - exp2(-d * uPuff.z), z = max(-vK.z, 0.0);
  vC = uSun * vec3(4.0, 3.2, 2.15) * (aCol.r * aCol.r * (1.0 - air)); vD = (uAmb * vec3(0.44, 0.64, 0.66) * (aCol.g * aCol.g) + uSun * vec3(0.12, 0.09, 0.06)) * (1.0 - air) + uAir * (0.9 * air);
  vE = vec3((aBake.x * 3.0 + o.y / s) / tall, uPuff.y * aBake.z * smoothstep(0.7, 1.6, s / (uPuff.w * d)), z * z);
}`;
  const PUFF_BODY = `varying highp vec3 vK, vC, vD, vE; uniform sampler2D uSkin;
void d3Body(inout Surf s, vec3 L) {
  vec4 m = texture2D(uSkin, vUv); float a = m.a * smoothstep(-0.10, 0.42, vE.x) * vE.y, l = clamp(0.42 + dot(m.rg - 0.5, vK.xy) * 1.4 + 0.20 * vK.z, 0.0, 1.3);
  s.sun = 0.0; s.ao = 0.0; s.glow = vC * (l * (0.55 + 0.45 * m.b) + vE.z * (1.0 - m.a)) + vD * (0.42 + 0.34 * m.b + 0.35 * min(vE.x, 1.0)); d3Hz.y *= a;
}`;
  // the lamps near by, points: each lit once its own sun is down, at its own moment, so none by day; a little nearer to the eye than the ground.
  const LAMP_MOVE = `uniform highp vec4 uOn; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  ${EYE}
  vec3 u = normalize(p + vec3(0.0, uOn.x, 0.0)); float mu = dot(u, uKey);
  vCol.rgb *= smoothstep(0.02, -0.07, mu + 0.05 * (vKind.y - 0.5)) * smoothstep(0.02, 0.20, dot(u, normalize(e - p))) * uOn.w; p = mix(p, e, 0.010);
}`;
  let U = null, zU = NaN;
  // the uniforms both sets share; made once the pictures are in
  function shared() {
    if (U) return U; const day = FORMS.tex('earth.day'), fine = FORMS.tex('earth.fine.r'), dusk = FORMS.tex('earth.dusk.r'), grain = FORMS.tex('earth.grain.r'); grain.wrapT = THREE.RepeatWrapping; for (const t of [day, fine, dusk, grain]) t.wrapS = THREE.RepeatWrapping; day.anisotropy = fine.anisotropy = grain.anisotropy = 16;
    U = { uDay: { value: day }, uFine: { value: fine }, uDusk: { value: dusk }, uEs: { value: new THREE.Vector4() }, uGr: { value: new THREE.Vector4(0, 0, 1, 1) }, uAirR: { value: new THREE.Vector4(.016, 1, 0, 0) }, uSun: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3() }, uAir: { value: new THREE.Vector3() }, uGl: { value: new THREE.Vector4(0, 0, .03, 0) }, uHz: { value: new THREE.Vector4(.1, .055, 0, 1) }, uTi: { value: new THREE.Vector4(0, 0, 0, 0) } }; U.uDusk.pics = [dusk, grain]; U.uLater = { value: grain }; return U;   // (uLater: no shader reads it; the load sends to the card what a material names)
  }
  const at = (T, Z) => { for (let i = 1; i < T.length; i++) if (Z >= T[i][0]) { const a = T[i - 1], b = T[i], f = Math.min(1, Math.max(0, (a[0] - Z) / (a[0] - b[0]))); return a[1] + (b[1] - a[1]) * f * f * (3 - 2 * f); } return T[T.length - 1][1]; };
  const SHEEN = [[7.3, .55], [6.4, .5], [5.8, .40], [2, .4]], LAMPS = [[7.3, 2.0], [6.4, 1.9], [6.0, 1.2], [5.72, 0]], VEIL = [[7.3, 1], [4.4, 1], [3.4, .95], [2.6, .5]], LIT = [[7.3, 1.45], [6.4, 1.8], [5.7, 3.2], [4.6, 2.95], [3, 1.9]];
  // (from Z 5.7 in the tile of fields takes the place of the lights in the one slot: from up there both are their own mean, so nobody sees the change)
  const FIELDS = [[5.7, .40], [4.9, .42], [4.3, .66], [3.8, .85], [2, .85]], WIDER = [[5.4, 0], [4.9, .7], [4.4, .9], [4.15, 0]], FINER = [[4.15, 0], [3.95, 1.0], [3.7, 1.0], [2, 1.0]], DYE = [[4.2, 1], [3.8, .25]], HAZE = [[5.1, 0], [4.2, 1]], POOL = [[5.9, 0], [5.4, .5], [4.6, .5], [3.7, 0]], GLINT = [[6.1, 0], [5.7, 1.4], [4.9, 1.0], [4.3, 1.5], [3.6, 1.5], [3.1, 0]], REACH = [[5.1, .6], [4.4, 1.0]], FLAT = [[5.6, 1.4], [5.1, 2.3], [4.6, 1.8], [4.2, 1]], RIPPLE = [[5.6, .045], [4.9, .014], [4.3, .0026], [3.6, .0020]], BAND = [[6.4, 1], [5.9, .45], [5.2, .12]], TINT = [[6.2, 0], [5.4, 1]], TILE = 5.7;
  // (the mood's light, nearer to white by so much: a land under a wholly orange sun is orange)
  const pale = (v, c, k, s) => { const g = .3 * c.x + .59 * c.y + .11 * c.z; return v.set((c.x + (g - c.x) * k) * s, (c.y + (g - c.y) * k) * s, (c.z + (g - c.z) * k) * s); };
  // the Danube so many metres up the river from the spot, as the crow flies: [east, north]
  let up = null; const bend = r => { if (!up) { const d = PL.danube(); let k = 0; d.forEach((p, i) => { if (Math.hypot(p[0], p[1]) < Math.hypot(d[k][0], d[k][1])) k = i; }); up = d.slice(0, k + 1).reverse(); } let i = 1; while (i < up.length - 1 && Math.hypot(up[i][0], up[i][1]) < r) i++; const a = up[i - 1], b = up[i], x = Math.hypot(a[0], a[1]), y = Math.hypot(b[0], b[1]), f = Math.min(1, Math.max(0, (r - x) / (y - x || 1))); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  function light(Z) {
    if (Z === zU) return; zU = Z; const g = Z < TILE, D = D3.u, k = D.uKeyC.value, y = .3 * k.x + .59 * k.y + .11 * k.z; U.uEs.value.set(1 / (Math.max(D.uKey.value.y, 0) + .05), at(SHEEN, Z), at(LAMPS, Z) * D.uLamps.value, at(VEIL, Z));
    U.uDusk.value = U.uDusk.pics[g ? 1 : 0]; U.uGr.value.set(g ? ZF('size_region') / 2 / 13000 : 0, g ? at(FIELDS, Z) : 0, at(LIT, Z), at(BAND, Z));
    { const n = Z < 4.15, s = n ? 5.3 : .37; U.uTi.value.set(.8 * s, .6 * s, g ? at(n ? FINER : WIDER, Z) : 0, at(DYE, Z)); }
    pale(U.uSun.value, k, .56, 1); { const f = at(TINT, Z), s = U.uSun.value; s.set(s.x * (1 - .12 * f), s.y * (1 + .06 * f), s.z * (1 - .12 * f)); } pale(U.uAmb.value, D.uFillA.value, .22, 1); U.uAir.value.set(.21, .27, .37).multiplyScalar(y);
    // (from Z 5 down the air ends in the sky's own colour at the horizon, so far land goes over into it and no edge stands there)
    { const f = at(HAZE, Z), m = D.uMed.value, v = U.uAir.value; v.set(v.x + (m.x * 1.08 - v.x) * f, v.y + (m.y * 1.08 - v.y) * f, v.z + (m.z * 1.08 - v.z) * f); U.uHz.value.set(D.uSeat.value.length() < 3.7 ? .10 - .02 * f : .10 + .05 * f, .055 - .029 * f, at(POOL, Z), (Math.pow(10, Z) / 2 / 6500) ** 2); }
    { const page = D.uSeat.value.length() < 3.7, h = Math.pow(10, Z) / 2, b = bend(Math.max((page ? .55 : at(REACH, Z)) * h, 2300)); U.uGl.value.set(b[0] / h, -b[1] / h, at(RIPPLE, Z) * (page ? 1 : 2.5), at(GLINT, Z) * (page ? 1 : at(FLAT, Z))); }
  }
  // (what is laid over the ground keeps the ground's own share of the picture whole: in AR nothing of the land lets your room through)
  const over = (m, whole) => { m.transparent = true; m.depthWrite = false; m.premultipliedAlpha = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; if (whole) { m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; } return m; };
  const some = (...n) => { const u = shared(), o = {}; for (const k of n) o[k] = u[k]; return o; };
  const ground = (geo, own, near) => D3.mat('dry', { geo, pull: true, move: MOVE, body: near ? NEAR_BODY : FAR_BODY, uniforms: Object.assign({}, shared(), own) });
  const river = (geo, own) => over(D3.mat('dry', { geo, pull: true, side: 'both', move: RIVER_MOVE, body: RIVER_BODY, uniforms: Object.assign(some('uEs', 'uSun', 'uAmb', 'uAir', 'uGl', 'uHz'), { uRiver: { value: FORMS.tex('earth.strip.r') } }, own) }), true);
  const puff = (geo, own) => over(D3.mat('dry', { geo, pull: true, side: 'both', move: PUFF_MOVE, body: PUFF_BODY, uniforms: Object.assign(some('uSun', 'uAmb', 'uAir'), { uSkin: { value: FORMS.tex('earth.puff') } }, own) }));
  const lamps = (geo, own) => D3.mat('lamp', { geo, pull: true, move: LAMP_MOVE, uniforms: own });
  // (light added to what lies behind, in AR to your room; it hides nothing)
  const air = (geo, own, near) => { const m = over(ground(geo, own, near), true); m.blendDst = THREE.OneFactor; return m; };
  // a mesh of the set: at the foot of the focus, the set's own turn undone (the models lie as the content does: x east, y up)
  function mesh(set, geo, mat, name, order = 0, points) { const o = new (points ? THREE.Points : THREE.Mesh)(geo, mat), u = ZF(DIVE_LKEY[set.key]) / 2; o.name = name; o.frustumCulled = false; o.renderOrder = order; const q = dqInv(DIVE.Q[set.key]); o.quaternion.set(q[0], q[1], q[2], q[3]); o.position.set(...dqRot(q, [0, (PL.body.blanketTop - PL.body.Fo[2] - .012) / u, 0])); set.group.add(o); set.mats.push(mat); set.prime.push(geo); return o; }
  return { WATER, LIGHT, LAID, ground, air, puff, river, lamps, light, mesh, shared, over, some, at, TILE, forget() { U = null; zU = NaN; } };
})();

SETS.globe = function (K) {
  const set = K.newSet('globe'), L = ZL('size_earth'), OFF = 5.7, STARS = [[6.9, .9], [6.4, .5], [5.85, 0]], RIM = [[7.3, 1.1], [6.4, .8], [5.4, .36], [4.4, .24], [3.3, 0]];   // (the region reaches past the horizon from OFF on)
  const share = Z => Math.min(.75, .35 * Math.pow(10, 7.1 - Z) ** 2); let ball = null, air = null, ring = null;
  return Object.assign(set, {
    L, Lkey: 'size_earth', child: diveChild('globe'), files: ['earth'], far: null, prime: [], labels: [],
    *build() {
      EARTH.forget(); EARTH.shared(); yield; const g = FORMS.geo('earth.globe'); yield; const a = FORMS.geo('earth.air'); ring = FORMS.anchor('earth.air'); yield; ball = EARTH.mesh(set, g, EARTH.ground(g), 'ground');
      yield; const v = { uAirR: { value: new THREE.Vector4(.016, 1, 1, 0) } }; air = []; for (const near of [false, true]) { yield; air.push(EARTH.mesh(set, a, EARTH.air(a, v, near), 'air', 20)); }   // (each with the ground's own program of its Z)
    },
    drawn: Z => Z > 3.3,
    update(S) {
      const Z = S.dz; EARTH.light(Z); ball.visible = Z > OFF; const v = air[0].material.uniforms.uAirR.value;
      // the air's true height, 100 km where nothing of it is left, but never so thin that its glow is under a pixel or so
      v.x = Math.max(.0157, .0157 * .55 * Math.pow(10, Z - 6.8)); v.z = EARTH.at(RIM, Z); v.w = EARTH.at(STARS, Z); air[0].visible = v.z > 0 && Z >= EARTH.TILE; air[1].visible = v.z > 0 && Z < EARTH.TILE; air[0].geometry.setDrawRange(0, v.w > 0 ? ring.count : ring.ring);
    },
    load(Z) { return [{ family: 'dry', share: Z > OFF ? share(Z) * Math.min(1, Math.pow(10, Z - 6.1)) : 0, over: 1, ops: ball ? D3.ops(ball.material).f : 130, name: 'ground' }, { family: 'dry', share: .06, over: 1, ops: air ? D3.ops(air[Z < EARTH.TILE ? 1 : 0].material).f : 60, name: 'air' }]; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!ball || !set.drawn(Z)) return c; if (Z > OFF) { c.draws++; c.tris += ball.geometry.userData.tris; } if (!(EARTH.at(RIM, Z) > 0)) return c; c.draws++; c.tris += (EARTH.at(STARS, Z) > 0 ? ring.count : ring.ring) / 3; c.glass = .06; return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1.025, contains: (p, r = 0) => set.sdf(p) + r <= 1e-12,
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.globe, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};

// All the way in 3, region: the land from Vienna out to 4,281 km (the Alps, the plain, the seas round Italy), the Danube, the
// lamps of the towns and the evening's small clouds. Its levels are parts of one index over one list of corners
// (src/models/earth-mesh.mjs): a draw range is a level whole, or a level without what lies inside 3.3 km, once the city's own
// ground is there. The light, the pictures and the words: EARTH, globe.js.
// The city's ground comes in over the middle from Z `from` on, `slow` decades long, while the town is a speck; from `hand` less `slow` the land gives up the middle inside `edge` (m) but for a ring of it down
// to `under`: over that ring the city's painted ground thins out to nothing (city.js), so what shows at its rim is this one picture, in this one light
const REGION_CITY = { from: 5.7, hand: 4.9, slow: .1, edge: 8000, under: 3300, fade: [3700, 5500] };
SETS.region = function (K) {
  const set = K.newSet('region'), L = ZL('size_region'), UNIT = ZF('size_region') / 2, STEP = [6.55, 6.0, 5.5, 5.0, 4.4, 3.0];
  // by Z: how much of the river, of the clouds, how bright the lamps (past the line where the sun is down)
  const RIVER = [[6.35, 0], [5.8, 1]], CLOUD = [[5.45, 0], [5.0, 1], [3.65, 1], [3.05, 0]], LAMP = [[6.75, 0], [6.35, 1], [5.6, .7], [5.0, .4]];
  const GONE = REGION_CITY.hand - REGION_CITY.slow; let land = null, river = null, R = null, puffs = null, lamps = null, ring = null, runs = null; const LV = [];   // (LV: the ground's levels, one list of corners, each its own part of the index: 1.3 MB of it in one frame would be felt)
  const here = { river: Z => Z < 6.35 && Z > 2.2, puffs: Z => Z < 5.45 && Z > 3.05, lamps: Z => Z < 6.75 && Z > 4.66, ring: Z => Z <= GONE && Z > 2.2 };
  const level = Z => { const i = STEP.findIndex(z => Z > z); return i < 0 ? STEP.length : i; };
  // the level's part of the index: [from, how many]; the two finest are made without their middle and are only drawn once it is the city's
  const part = Z => { const r = R[level(Z)]; return [r.start, Z <= GONE ? r.hole : r.count]; };
  const share = Z => Math.min(.75, .35 * Math.pow(10, 6.5 - Z) ** 2), run = Z => (Z <= GONE ? runs.out : runs.all);
  return Object.assign(set, {
    L, Lkey: 'size_region', child: diveChild('region'), files: ['earth'], far: null, prime: [], labels: [],
    *build() {
      const G = {}; for (const k of ['land', 'river', 'clouds', 'lamps']) { G[k] = FORMS.geo('earth.' + k); yield; } const { land: g, river: r, clouds: c, lamps: s } = G; R = FORMS.anchor('earth.land'); LV.length = 0; land = [];
      for (const q of R) { const l = new THREE.BufferGeometry(); l.name = g.name + ' ' + LV.length; for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new THREE.BufferAttribute(g.index.array.subarray(q.start, q.start + q.count), 1)); l.boundingSphere = g.boundingSphere; l.boundingBox = g.boundingBox; l.userData = Object.assign({}, g.userData, { tris: q.count / 3 }); LV.push(l); set.prime.push(l); }
      yield; for (const near of [false, true]) { land.push(EARTH.mesh(set, LV[LV.length - 1], EARTH.ground(g, null, near), 'ground')); yield; }
      // (which of these triangles lie farther out than the ring's inner edge, and no farther than `to`)
      const outer = function* (g, I, to = 1e9) { const A = g.attributes.position, P = A.array, w = A.itemSize, b = g.userData.box, k = REGION_CITY.under / UNIT, at = (i, c) => b[0][c] + b[1][c] * P[w * i + c] / (A.normalized ? 65535 : 1), far = [], near = []; for (let t = 0; t < I.length; t += 3) { if (t % 768 === 765) yield; const r = Math.hypot(at(I[t], 0), at(I[t], 2)); if (r < to / UNIT) (r > k ? far : near).push(I[t], I[t + 1], I[t + 2]); } return [far, near]; };
      { const q = R[level(REGION_CITY.hand - .01)], [far] = yield* outer(g, g.index.array.subarray(q.start, q.start + q.count), 9500), l = new THREE.BufferGeometry(); l.name = g.name + ' ring'; for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new THREE.BufferAttribute(Uint32Array.from(far), 1)); l.boundingSphere = g.boundingSphere; l.boundingBox = g.boundingBox; l.userData = Object.assign({}, g.userData, { tris: far.length / 3 }); yield;
        ring = EARTH.mesh(set, l, EARTH.ground(l, null, true), 'ground', 1); ring.material.polygonOffset = true; yield; }   // (a little of it under the land's own edge too, whose levels meet it with slits. Real hills, and the city's smoother ground must not cut through them: so it stands 250 m of depth farther off than it is)
      { const [far, near] = yield* outer(r, r.index.array); r.setIndex(new THREE.BufferAttribute(new r.index.array.constructor(far.concat(near)), 1)); runs = { out: far.length, all: far.length + near.length }; }
      { const b = FORMS.anchor('earth.river'), t = FORMS.tex('earth.strip.r'); t.anisotropy = 8; river = EARTH.mesh(set, r, EARTH.river(r, { uWide: { value: new THREE.Vector4() }, uBand: { value: new THREE.Vector4(b.half, b.tall, b.tell, 0) }, uLift: { value: 1 }, uWind: { value: UNIT / 5200 } }), 'river', 2); }
      yield; const p = new THREE.BufferGeometry(); for (const k in s.attributes) p.setAttribute(k, s.attributes[k]); p.userData = s.userData; p.boundingSphere = s.boundingSphere;
      lamps = EARTH.mesh(set, p, EARTH.lamps(p, { uOn: { value: new THREE.Vector4(6371000 / UNIT, 0, 0, 0) }, uDot: { value: new THREE.Vector4() } }), 'lamps', 9, true);
      yield; puffs = EARTH.mesh(set, c, EARTH.puff(c, { uPuff: { value: new THREE.Vector4() } }), 'cloud', 10);
    },
    drawn: Z => Z > Math.log10(2 * REGION_CITY.edge / DIVE.air),
    update(S) {
      const Z = S.dz, r = R[level(Z)], px = 1 / (DIVE_PX * 3.859), u = Math.pow(10, Z) / 2; EARTH.light(Z); { const l = LV[level(Z)]; l.setDrawRange(0, Z <= GONE ? r.hole : r.count); land[0].geometry = land[1].geometry = l; } land[0].visible = Z >= EARTH.TILE; land[1].visible = Z < EARTH.TILE; ring.visible = here.ring(Z); { const m = land[1].material; m.polygonOffset = Z <= REGION_CITY.from && Z > GONE; m.polygonOffsetUnits = ring.material.polygonOffsetUnits = 7e4 * 250 / u; }   // (so does all the land while the city's ground comes in over it)
      // the river: it comes out of the land between Z 6.3 and 5.8
      if ((river.visible = here.river(Z))) { river.geometry.setDrawRange(0, run(Z)); river.material.uniforms.uWide.value.set(1 / UNIT, px, .02, EARTH.at(RIVER, Z)); river.material.uniforms.uLift.value = Z > STEP[2] ? 1 : 0; }
      // the clouds: from thin air by Z 5; they melt away when we are among them. (their size, how much, the haze a unit, a pixel)
      if ((puffs.visible = here.puffs(Z))) puffs.material.uniforms.uPuff.value.set(1.35 * FORMS.anchor('earth.clouds').size, EARTH.at(CLOUD, Z), UNIT / 1.7e5, px);
      // the lamps of the towns: as wide as a town's middle, never under a pixel and a half
      if ((lamps.visible = here.lamps(Z))) { const m = lamps.material.uniforms; m.uOn.value.w = EARTH.at(LAMP, Z); m.uDot.value.set(Math.max(2.4 * px * 3.859, 210 / u), 2.4, 4.5, .8); }
    },
    load(Z) { const f = m => D3.ops(m.material).f; return !land ? [{ family: 'dry', share: share(Z), over: 1.1, ops: 130, name: 'ground' }] : [{ family: 'dry', share: share(Z), over: 1.1, ops: f(land[Z < EARTH.TILE ? 1 : 0]), name: 'ground' }, { family: 'dry', share: here.river(Z) ? .012 : 0, over: 1, ops: f(river), name: 'river' }, { family: 'dry', share: here.puffs(Z) ? .05 : 0, over: 4, ops: f(puffs), name: 'cloud' }, { family: 'lamp', share: here.lamps(Z) ? .02 : 0, over: 1, ops: f(lamps), name: 'lamps' }]; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!land || !set.drawn(Z)) return c; c.draws = 1; c.tris = part(Z)[1] / 3; if (here.ring(Z)) { c.draws++; c.tris += ring.geometry.userData.tris; } if (here.river(Z)) { c.draws++; c.tris += run(Z) / 3; } if (here.puffs(Z)) { c.glass = .05; c.draws++; c.tris += puffs.geometry.userData.tris; } if (here.lamps(Z)) { c.draws++; c.points = lamps.geometry.attributes.position.count; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains: (p, r = 0) => set.sdf(p) + r <= 1e-12,
    cover(Z, view = 1) { const F = dqRot(DIVE.Q.region, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * Math.pow(10, L - Z), 4.281e6 / UNIT * Math.pow(10, L - Z), view); },
  });
};

// All the way in 3, city (S2): Vienna at evening from about 10 km up to the edge of the park. The models are data/city.bin
// (src/models/city.mjs and city-*.mjs, src/notes/S2.md), in metres about the spot, laid by one scale and one place: nothing is placed here.
//
// One text for houses, landmarks, bridges, trees and wood. aKind.x says what a face is: 0 a wall with windows, 1 a roof, 2 a flat roof or paving, 3 stone, 4 a glass front, 5 leaves; aUv its place on the wall (metres / 512, / 256).
// The shade of the houses over the way: aBake.y holds how high they stand towards the evening sun, as a tangent, so the edge of the shade climbs
// the walls as the sun does. All that can be worked out a corner is: d3Move leaves in the varyings, for the body,
//   vKind.x 0 a front, 1 a plain face, 2 leaves (they wear the picture of crowns);  vKind.z the sun, before its clamp;  vCol.a the face's own light in the mean;
//   a front: vUv in windows, vKind.w windows a pixel (one over), vBake.y how much of its windows is left, vBake.z of the light at its foot;  a plain face: vUv in the noise, vBake.z how strong it is.
// The models' files are in metres; the set lays them in its own units of CITY_U metres (float32 and 16 bits hold there).
const CITY_U = 15000, CITY_LIFT = `uniform sampler2D uHigh;
float cityLift(inout vec3 p) {
  vec3 m = p * 15000.0; m.y += texture2D(uHigh, m.xz / 16500.0 + 0.5).r * 400.0 - dot(m.xz, m.xz) / 12742000.0; p = m / 15000.0;
  return distance((uCI * (modelMatrix * vec4(p, 1.0))).xyz, uSeat) * exp2(3.3219281 * uZ) / 2856.0;   // (metres a pixel of the headset)
}
// (the same for this picture's own pixels, that a small window is as calm)
float cityFar(float w) { return w * 2856.0 * length(modelMatrix[0].xyz) / (uPx * projectionMatrix[1][1]); }
`;
// The light the land stands in (globe.js), as the painted ground has it: the land's own at the rim (own 1), and by uFar for all of it while the town is a patch in
// that land (the paint is that much paler than the land's picture, PALE_BY in models/city.mjs); so: how much is left to the mood's lights. Gives the way to the eye and how much of the look gets through the air. citySun: the sun on that ground
const CITY_LAND = EARTH.WATER + CITY_LIFT + `varying highp vec3 vAir, vHaze; uniform highp vec4 uGr; uniform highp vec3 uDusk; uniform highp float uFar;
// (lit: what the sun gives the face against level land, 1 there; up: how much of the sky it sees)
vec4 cityLand(vec3 p, float own, vec2 lit, out float so) {
  mat3 B = mat3(uCI) * mat3(modelMatrix); vec3 n = vec3(0.0, 1.0, 0.0), V = normalize(((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * vec4(modelMatrix[3].xyz, 1.0)).xyz) * B / dot(B[0], B[0]) - p);
  ${EARTH.LIGHT} ${EARTH.LAID} float r = max(own, uFar); vAir = mix(uDusk, (0.25 * lit.x * lSun + lit.y * lAmb) * vec3(0.44, 0.45, 0.48), r); vHaze = lOver * r; so = 1.0 - r; return vec4(V, o);
}
float citySun() { return 7.14 * (max(uKey.y / length(uKey.xz), 0.30) + 0.75) + 3.70; }
`;
// Houses of a few pixels: their roofs wear the ground's own picture of them (vWorn.x: how much), in its light, so they rise out of it and sink into it
// unseen and glitter no more than it does; their windows and stains are gone into their mean by then (gone). Their walls, which that picture does not have,
// keep their own colour in that light, and as they rise each face takes its share of the sun. uSink: 1 where the rows end at the town's edge: they get lower outwards, unevenly. vWorn.y: what is left to the mood's lights;
// z: the picture's shade, against vKind.z. uTown: the finer of the ground's two pictures where all of the mesh lies in it; uWin: how it lies; uWear: how much
// softer it is read (0: not at all, no house is so far off any more), softer yet in a window under 600 pixels high
const CITY_MOVE = CITY_LAND + `varying highp vec3 vWorn; varying highp vec2 vPic; uniform highp vec3 uWin; uniform highp float uWear, uSink;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  { vec2 g = p.xz * 15000.0; p.y *= 1.0 - uSink * 0.85 * smoothstep(2500.0, 4100.0, length(g) + 420.0 * sin(g.x * 0.0049 + 1.3 * sin(g.y * 0.0031)) + 330.0 * sin(g.y * 0.0083 + 0.6)); }
  float w = cityLift(p), k = vKind.x, dark = 1.0 - vBake.x, so; vec2 m = p.xz * 15000.0;
  float far = cityFar(w), gone = max(smoothstep(0.5, 1.4, w), smoothstep(3.0, 5.0, far));
  vKind.z = 7.14 * (max(uKey.y / length(uKey.xz), 0.30) - vBake.y * 2.75 + 0.75) + 0.5;
  vWorn = vec3(max(smoothstep(1.4, 4.6, w), smoothstep(5.0, 18.0, far)) * step(0.5, uWear), 1.0, 0.0);
  if (k < 0.5 || k > 3.5 && k < 4.5) {
    vec2 z = k < 0.5 ? vec2(0.36, 0.27) : vec2(0.02, 0.24);
    vUv = (vUv * vec2(512.0, 256.0) - vec2(0.0, 1.0)) * z; float o = k < 0.5 ? 0.22 : 0.62; vKind.w = 1.0 / (z.y * w + 0.02); vBake.w = 0.5 + (k < 0.5 ? 0.25 : 0.42) * vKind.w; vKind.y *= 0.36; vKind.x = 0.0; vBake.y = 1.0 - gone; vBake.z = dark * (1.0 - gone); vCol.a = (4.0 * o * vKind.y + 0.19 * dark) * gone;   // (o: the glass's share of a wall; a: a wall's mean light, for far off: a wall of a pixel would blink)
    if (k > 3.5) vCol.rgb *= 0.7 + 0.006 * p.y * 15000.0;   // (glass: it takes the sky the higher up the more)
    vCol.rgb *= 1.0 - 0.72 * o * gone;
  } else {
    vKind.x = k > 4.5 ? 2.0 : 1.0; if (k > 4.5) vCol.rgb *= 2.6;
    vUv = m * (k > 4.5 ? 0.00390625 : 0.0041);
    vBake.z = k < 1.5 ? 0.42 * (1.0 - gone) : 0.0;
    vCol.a = dot(vCol.rgb, vec3(0.5, 0.4, 0.1)) * (k > 2.5 && k < 3.5 ? mix(vKind.y * (2.4 + 3.6 * exp2(-p.y * 330.0)), 0.6, vWorn.x) : k > 4.5 ? 0.0 : k > 1.5 ? dark * 0.6 : dark * 2.0);   // (the lit bands shine on as the picture's roads do)
  }
  vPic = p.xz * uWin.x + uWin.yz; vAir = uDusk; vHaze = vec3(0.0);
  if (vWorn.x > 0.0) {
    float x = vWorn.x, wall = 1.0 - smoothstep(0.15, 0.5, n.y), f = clamp(dot(n, uKey) / max(uKey.y, 0.13), 0.0, 2.6), y = x * (1.0 - wall * (1.0 - smoothstep(2.6, 7.0, w)));
    cityLand(p, smoothstep(3000.0, 4800.0, length(m)), mix(vec2(1.0), vec2(mix(clamp(f, 0.42, 1.7), 0.12 + 0.75 * f, wall), 0.62 + 0.38 * n.y), uBorn * (k > 4.5 ? 0.6 : 1.0) * (1.0 - 0.9 * smoothstep(1.8, 5.8, w)) * (1.0 - smoothstep(6.0, 11.0, w))), so); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), y));
    vWorn = vec3(y, mix(1.0, so, x), 34.2 * y); vAir = mix(uDusk, vAir, x); vHaze *= x; vKind.z = mix(vKind.z, 1.5 * citySun(), y); vBake.x = mix(vBake.x, 0.93, y); if (vKind.x < 0.5 || k < 2.5) vCol.a *= 1.0 - x;
  }
}`;
const CITY_BODY = `varying highp vec3 vAir, vHaze, vWorn; varying highp vec2 vPic; uniform sampler2D uPic, uTown; uniform vec3 uLit; uniform highp float uWear;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = vec4(0.0); if (uWear > 0.5) c = texture2D(uTown, vPic, uWear);
  vec3 b = vec3(1.0); if (vKind.x > 1.5) b = texture2D(uPic, vUv).rgb;
  if (vWorn.y < 0.999 || vWorn.x > 0.0) {
    s.alb = mix(s.alb * b, c.rgb, vWorn.x); s.sun = clamp(vKind.z - vWorn.z * c.a, 0.0, 1.0 + 0.5 * vWorn.x);
    s.glow = uLit * s.rough + s.alb * vAir + vHaze; s.alb *= vWorn.y;
  } else {
    s.sun = clamp(vKind.z, 0.0, 1.0);
    if (vKind.x > 1.5) s.alb *= b;
    else {
      vec2 q = vUv; if (vKind.x < 0.5) q = floor(vUv * vec2(0.5, 1.0)) * 0.00390625 + s.wet * 0.7;
      vec4 h = textureLod(uNoise, q, 0.0);
      if (vKind.x > 0.5) { s.alb *= 1.0 + vBake.z * (h.b - 0.5); s.glow = uLit * s.rough; }
      else {
        vec2 f = clamp(vBake.w - abs(fract(vUv) - 0.5) * vKind.w, 0.0, 1.0);
        float pane = f.x * f.y * vBake.y, foot = max(1.0 - 0.36 * vUv.y, 0.0);
        s.alb *= 1.0 - 0.72 * pane; s.glow = uLit * (step(1.0 - s.wet, h.a) * pane * h.b * 8.0 + foot * foot * vBake.z + s.rough);
      }
    }
    s.glow += s.alb * vAir;
  }
}
`;
// The ground: the painted picture; its alpha: under .08 water (0 its middle), from .14 on the tangent of the horizon towards the sun. The street lamps
// shine where it is pale, most in the shade: the roads. A corner: vKind.z the sun before the picture's tangent is taken off, vBake.y how strong the
// noise is, vBake.z how much softer the picture is read
const CITY_GMOVE = CITY_LAND + `varying highp vec4 vWater, vGl, vN2, vMix; uniform highp vec4 uOut; uniform highp vec3 uPi;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vUv = vUv * uPi.x + uPi.yz;
  float w = cityLift(p); vKind.z = 1.5 * citySun(); vBake.y = 0.26 * (1.0 - smoothstep(2.0, 6.0, w)); vBake.z = 0.7 * max(smoothstep(1.0, 3.0, w), smoothstep(4.0, 12.0, cityFar(w))) + 0.7 * smoothstep(5.0, 11.0, w) - 1.0 * smoothstep(20.0, 60.0, w); vKind.w = mix(12.0, 5.5, smoothstep(1.5, 4.0, w));   // (w: near by the bank is a line; far off a pixel is water by as much of it as is water, or a glinting river's edge would crawl)
  { float o = clamp(uOut.x - uOut.y * dot(p.xz, p.xz) + uOut.z * (sin(19.0 * p.x + 5.0 * p.z) + sin(23.0 * p.z - 7.0 * p.x)), 0.0, 1.0); vBake.w = o * o * (3.0 - 2.0 * o) * uOut.w; }
  // (the water is the region's river and the sea's, d3Water in globe.js: one river)
  vec4 V = cityLand(p, vCol.r, vec2(1.0), vBake.x); vWater = vec4(d3Water(V.xyz, vec3(0.0, 1.0, 0.0)) * V.w + uAir * (1.0 - V.w), p.z * 6.1); { mat3 B = mat3(uCI) * mat3(modelMatrix); float u = length(B[0]); vKind.y = d3Glint(p + V.xyz * (((uCI * vec4(cameraPosition, 1.0)).y - (uCI * vec4(modelMatrix[3].xyz, 1.0)).y) / (u * V.y)), p, V.xyz, u) - 2.2; vGl = vec4(uSun * vec3(1.0, 0.86, 0.66) * (0.8 * V.w * uGl.w), p.x * 6.1); }
  vN2 = vec4(dot(p.xz, vec2(0.8, 0.6)) * 8.6, dot(p.xz, vec2(-0.6, 0.8)) * 2.9, p.xz * 210.0); float k = 1.8 * smoothstep(2200.0, 4200.0, 15000.0 * length(p.xz)) * smoothstep(0.7, 1.6, w) * (1.0 - smoothstep(4.0, 7.0, w)); vMix = vec4(k, vBake.y, 1.0 - 0.5 * (k + vBake.y), 0.168 + 0.2277 * vKind.w);   // (out where no house of ours stands: lanes and trees finer than the picture, the land's tile)
}`;
// (vN2: where the lanes on the water and the fine grain are read; vMix: how much of the land's tile, of that grain, and what is left; its w: the water's edge)
const CITY_GROUND = `varying highp vec3 vAir, vHaze; varying highp vec4 vWater, vGl, vN2, vMix; uniform sampler2D uPic, uTile;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uPic, vUv, vBake.z), h = texture2D(uNoise, vN2.xy); float wet = clamp(vMix.w - c.a * vKind.w, 0.0, 1.0), lane = h.r + 0.7 * h.b;
  c.rgb *= vMix.x * texture2D(uTile, vec2(vGl.w, vWater.w)).r + vMix.y * texture2D(uNoise, vN2.zw).b + vMix.z; s.sun = clamp(vKind.z - 34.2 * c.a, 0.0, 1.5); s.ao = clamp(1.3125 - 0.75 * c.a, 0.75, 1.0);
  s.glow = mix(c.rgb * vAir + vHaze, vWater.rgb * (0.62 + 0.44 * lane - 2.5 * c.a) + vGl.rgb * exp2(vKind.y + 2.4 * lane), wet);
  s.alb = c.rgb * (vBake.x * (1.0 - wet));
  d3Hz.y *= vBake.w;
}
`;
// the blocks' index, left out of the file: each face is a fan of its own corners, as many as aKind.z says; the last two corners only stretch the box.
// And the ball round what is really there, for the frustum
function* cityFans(g) {
  const K = g.attributes.aKind.array, P = g.attributes.position.array, b = g.userData.box, n = K.length / 4 - 2, lo = [9, 9, 9], hi = [-9, -9, -9]; let m = 0, w = 0, k = 0;
  for (let i = 0; i < n; k++) { if (k % 8192 === 8191) yield; const c = K[4 * i + 2]; m += c - 2; i += c; } yield;
  const id = new (n > 65535 ? Uint32Array : Uint16Array)(3 * m);
  for (let i = 0; i < n; k++) { if (k % 4096 === 4095) yield; const c = K[4 * i + 2]; for (let q = 1; q + 1 < c; q++) { id[w++] = i; id[w++] = i + q; id[w++] = i + q + 1; } i += c; }
  for (let i = 0; i < 3 * n; i++) { if (i % 24576 === 24575) yield; const v = P[i] / 65535, q = i % 3; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
  g.setIndex(new THREE.BufferAttribute(id, 1)); g.userData.tris = m;
  const e = b[1], v = q => b[0][q] + (lo[q] + hi[q]) / 2 * e[q]; g.userData.reach = [lo, hi].map(L => L.map((v, q) => b[0][q] + v * e[q])); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(v(0), v(1), v(2)), Math.hypot(...[0, 1, 2].map(q => (hi[q] - lo[q]) * e[q])) / 2 + 60 / CITY_U); return g;
}
// a mesh of the file, in the set's units
function cityGeo(name) {
  const g = FORMS.geo(name), b = g.userData.box; if (g.userData.laid) return g; g.userData.laid = true;
  g.userData.box = [0, 1].map(i => b[i].map(v => v / CITY_U)); g.boundingSphere.center.divideScalar(CITY_U); g.boundingSphere.radius /= CITY_U; return g;
}
SETS.city = function (K) {
  const set = K.newSet('city'), Lkey = DIVE_LKEY.city, L = ZL(Lkey), U = ZF(Lkey) / 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, P = [];
  const zAt = r => Math.log10(2 * r / DIVE.air), FINE = 3.06, UP = [4.05, 3.7], DOWN = [2.95, 2.5], OUT = [3.55, 3.35], high = { value: null }, HAND = REGION_CITY.from;
  // the ground's height out to 8 km, one picture of 96 x 96, read by every corner
  const heights = function* () { const n = 96, d = new Uint8Array(4 * n * n); for (let j = 0; j < n; j++, yield) for (let i = 0; i < n; i++) { const e = ((i + .5) / n - .5) * 16500, s = ((j + .5) / n - .5) * 16500; d[4 * (j * n + i)] = Math.max(0, Math.min(255, Math.round(255 * PL.ground(e, -s) / 400))); d[4 * (j * n + i) + 3] = 255; } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.name = 'city heights'; return t; };
  function add(name, geo, mat, o) { const m = new THREE.Mesh(geo, mat), f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]); m.name = name; m.position.set(-f[0] / U, (stFoot() + (o.up || 0)) / U, -f[2] / U); m.visible = false; m.renderOrder = o.order || 0; m.frustumCulled = !!o.cull; set.group.add(m); set.mats.push(mat); set.prime.push(geo); P.push(Object.assign({ name, mesh: m, mat, geo }, o)); }
  // the lamps' colour now
  const uLit = { value: new THREE.Vector3() }, uDusk = { value: new THREE.Vector3() }, uFar = { value: 0 }, uWear = { value: 0 };
  // how much of the painted ground is there: whole out to REGION_CITY.fade[0], nothing from fade[1] on, its edge wavy; w: how far it has come in over the land
  const FADE = REGION_CITY.fade.map(r => (r / CITY_U) ** 2), uOut = { value: new THREE.Vector4(FADE[1] / (FADE[1] - FADE[0]), 1 / (FADE[1] - FADE[0]), .13, 1) };
  // (the sun is up over this town: no street lamp burns, a window here and there is lit, and only once one can tell a window)
  function light(Z) { EARTH.light(Z); const u = D3.u, l = .30 * sm(2.5, 3.0, Z) * (1 - sm(3.3, 3.7, Z)); uLit.value.set(l, .56 * l, .24 * l);
    // (uDusk: the light of the whole evening sky that the mood's two fills leave out of the streets)
    uFar.value = sm(2.95, 3.45, Z); uWear.value = Z > 2.4 ? .7 + .3 * sm(3.2, 3.4, Z) + .4 * sm(3.55, 3.95, Z) + .9 * Math.max(0, 1 - u.uPx.value / 300) : 0;
    uOut.value.w = Math.min(1, Math.max(0, (HAND - Z) / REGION_CITY.slow));
    const c = u.uKeyC.value, h = .8 + .5 * sm(3.5, 4.1, Z); uDusk.value.set((.06 * c.x + .11) * h, (.06 * c.y + .095) * h, (.06 * c.z + .06) * h); }
  // how much of an eye a disc of r metres fills that is seen from where you sit
  // (the shares below are of what is seen: the ground is drawn after the houses that stand on it)
  const disc = (r, Z) => Math.min(1, .063 * Math.pow(2 * r / Math.pow(10, Z), 2));
  // (the paint's middle and half its width in metres, models/city.mjs: C2 where the whole mesh is in it, else C1)
  const worn = geo => { const b = geo.userData.reach, C = [[-650, 350, 2400], [0, 0, 5900]], i = b && [0, 1].every(q => Math.max(Math.abs(b[0][2 * q] * CITY_U - C[0][q]), Math.abs(b[1][2 * q] * CITY_U - C[0][q])) < C[0][2]) ? 0 : 1, [x, z, r] = C[i]; return { uWear, uTown: { value: FORMS.tex(i ? 'C1' : 'C2') }, uWin: { value: new THREE.Vector3(CITY_U / 2 / r, .5 - x / 2 / r, .5 - z / 2 / r) } }; };
  const solid = (geo, ground, dirt = [.20, .165, .135], sink = 0) => D3.mat('dry', { geo, pull: true, move: ground ? CITY_GMOVE : CITY_MOVE, body: ground ? CITY_GROUND : CITY_BODY, uniforms: Object.assign({ uHigh: high, uLit, uDusk, uFar, uOut }, EARTH.some('uSun', 'uAmb', 'uAir', 'uEs', 'uGr', 'uGl', 'uHz'), ground ? null : Object.assign(worn(geo), { uSink: { value: sink } }), { uGround: { value: new THREE.Vector4(...dirt, 1) } }, { uPic: { value: FORMS.tex(ground || 'crowns') } }, ground ? { uTile: { value: FORMS.tex('earth.grain.r') }, uPi: { value: new THREE.Vector3(1, 0, 0) } } : null) });
  // (the ground goes over the land it lies on: a blend, its depth kept)
  const laid = (geo, pic) => { const m = EARTH.over(solid(geo, pic)); m.depthWrite = true; lay.push(m); return m; }, lay = [];
  const born = Z => sm(UP[0], UP[1], Z), here = (p, Z) => Z <= (p.from === undefined ? 99 : p.from) && Z > p.to - (p.melt ? D3.meltW(Z) : 0), count = (p, Z) => (p.geo.index ? p.geo.index.count : p.geo.attributes.position.count);
  // (UP: the houses rise out of the picture of their own roofs as you come; OUT, DOWN: those of the outer and then the middle districts, by then a few
  // pixels high at the skyline, sink into it again and leave)
  const built = function* () {
    high.value = yield* heights(); yield;
    for (const [n, from, to] of [['core', HAND, 3.95], ['ground', HAND, zAt(2300)]]) { const g = cityGeo('city.' + n); yield; add('ground', g, laid(g, 'C2'), { fine: true, up: n === 'core' ? -5 : .8, from, to, order: 8, share: Z => .08 * disc(2300, Z) }); yield; }
    { const h = cityGeo('city.land'); yield; add('ground', h, laid(h, 'C1'), { up: .8, from: HAND, to: zAt(2300), order: 8, share: Z => .24 * disc(8000, Z) }); yield; }
    const t = FORMS.tex('crowns'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    for (const [n, d] of [['mid', DOWN], ['outer', OUT]]) { const g = yield* cityFans(cityGeo('city.' + n)); add(n, g, solid(g, null, undefined, 1), { from: UP[0], to: d[1], share: Z => .05 * disc(5000, Z), born: Z => born(Z) * (1 - sm(d[0], d[1], Z)) }); yield; }
    for (let i = 0; FORMS.has('mesh', 'city.near' + i); i++) { const g = yield* cityFans(cityGeo('city.near' + i)); add('near ' + i, g, solid(g), { from: FINE, to: i ? 1.2 : 1.72, cull: true, share: .05, over: 1.25, melt: true }); yield; }
    { const c = yield* cityFans(cityGeo('city.coarse')); add('coarse', c, solid(c), { from: UP[0], to: FINE, share: Z => .15 * disc(3000, Z), born, melt: true }); yield; }
    { const g = cityGeo('city.marks'); yield; add('marks', g, solid(g, null, [.055, .085, .04]), { from: UP[0], to: .9, share: Z => .085 * disc(4000, Z), born }); yield; }   // (landmarks, bridges, quays, the ring's bands, hedges and woods)
  };
  return Object.assign(set, {
    L, Lkey, child: diveChild('city'), files: ['city'], far: 'C1', prime: [], labels: [],
    build() { P.length = 0; return built(); },
    drawn: Z => Z <= HAND && Z > zAt(480),
    update(S) { const Z = S.dz; light(Z); for (const p of P) { const on = p.mesh.visible = here(p, Z); if (!on) continue; if (p.born) p.mat.uniforms.uBorn.value = p.born(Z);
      // (from afar the middle wears the wide picture too, as the houses that rise out of it do: the same roofs in both, so nothing flickers between them)
      if (p.fine) { const u = p.mat.uniforms, far = Z > 3.72; u.uPic.value = FORMS.tex(far ? 'C1' : 'C2'); if (far) u.uPi.value.set(4800 / 11800, 2850 / 11800, 3850 / 11800); else u.uPi.value.set(1, 0, 0); }
      if (p.melt) D3.melt(p.mat, p.from === FINE ? FINE - Z : Infinity, p.to === FINE ? FINE - Z : -Infinity, D3.meltW(Z), 0);
        p.mesh.renderOrder = p.mat.userData.d3.melts ? p.from === FINE ? 8.7 : 8.6 : p.order || 0; }   // (while it melts it is drawn over the painted ground, which blends too)
      // (while the houses and woods are still flat the ground lies up to 12 m of depth under them, or it would flicker through them)
      { const h = Z <= UP[0] ? 12 * (1 - born(Z)) : 0; for (const m of lay) { m.polygonOffset = h > 0; m.polygonOffsetUnits = 14e4 * h / Math.pow(10, Z); } } },
    load(Z) { return P.filter(p => here(p, Z)).map(p => ({ family: p.mat.userData.d3.family, share: typeof p.share === 'function' ? p.share(Z) : p.share, over: p.over || 1.05, ops: D3.ops(p.mat).f, name: p.name })); },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!set.drawn(Z)) return c; for (const p of P) if (here(p, Z)) { c.draws++; c.tris += count(p, Z) / 3; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.city, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};

// All the way in 3, park (S3): the giant wheel, the trees, the people and the lawn out to a kilometre, then the land to 4 km. The models are
// data/park.bin (src/models/park.mjs and park-*.mjs, src/notes/S3.md), in metres about the spot, each laid once: nothing is placed here.
//
// Leaves are cut out of one picture (park.leaf), opaque. Which level a tree has, and from where to where on the fall, was worked out
// for every tree when the models were made (its iWin); a level is one draw. sets/picnic.js draws the lawn round the blanket and what grows there with the same means.
//
// How what has leaves moves: each copy is turned and stretched its own way (iQuat: x how much taller, y and w the turn, z how much of the sun it does without; under 0: clover), the wind
// goes through, and vKind.y becomes how full of leaves a pixel must be: a card seen from its edge is not drawn, or it is a bright line in the crown.
// A whole tree far off (aKind.x 5) is two flat pictures of itself about its middle, turned to you: from the height you see it, the picture under
// and the one over that height. The one goes and the other comes clump by clump (the cut runs through the numbers in the picture's alpha), as does the
// whole tree where it is born and where the tree of real leaves has taken its place. iQuat then: x taller, y which tree, w under 0 the other way round.
// What the sun does is in the picture: vBake holds how much of it comes from the left, the right and from behind you.
const PARK_LEAF_MOVE = `uniform vec4 uWind, uGreen;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vCol.rgb = vec3(vCol.rg, vCol.b + uGreen.w * vCol.g) * uGreen.xyz;
  if (vKind.x > 4.5) {
    vec4 k = q; q = vec4(0.0, 0.0, 0.0, 1.0); mat3 A = mat3(uCI) * mat3(modelMatrix); A /= length(A[0]);
    vec3 e = normalize((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz), r = normalize(vec3(e.z + 1e-4, 0.0, -e.x)), u = cross(e, r);
    float up = step(0.5, e.y), w = mix(smoothstep(0.20, 0.34, e.y), smoothstep(0.65, 0.78, e.y), up); w = vKind.z > 0.5 ? w : 1.0 - w;
#ifdef D3_CROWD
    w = min(w, smoothstep(0.0, 0.07, uZ - iWin.y));
#endif
    w = min(1.0, 1.7 * w * uBorn); float m = k.w < 0.0 ? -1.0 : 1.0;
    vUv = vec2(floor(k.y * 8.0 + 0.5) + 0.5 + m * (vUv.x - 0.5), up + vKind.z + vUv.y) * vec2(170.0 / 1024.0, 170.0 / 512.0);
    p = (w < 0.01 ? 0.0 : 1.0) * ((r * p.x + u * p.y * (1.0 + k.x) + e * p.z) * A);
    vec2 h = normalize(uKey.xz), s = vec2(dot(h, r.xz), dot(h, normalize(e.xz + 1e-4))); vec2 t = s * s;
    vBake.xyz = vec3(s.y > 0.0 ? 0.92 * t.y : 0.30 * t.y, s.x < 0.0 ? t.x : 0.0, s.x > 0.0 ? t.x : 0.0) * (1.0 - abs(k.z)); if (m < 0.0) vBake.yz = vBake.zy;
    vKind.y = mix(1.02, 0.20, w); return;
  }
  vec4 k = q; q = normalize(vec4(0.0, q.y, 0.0, q.w)); float a = at.x * 0.37 + at.z * 0.23;
  p.y *= 1.0 + k.x; vBake.y *= 1.0 - abs(k.z);
  if (k.z < 0.0) { vUv.x += vKind.x > 2.5 ? 0.25 : 0.5; p *= vec3(0.85, 0.7, 0.85); }   // (a card of grass that is clover: the same card, other cells of the picture)
  p.xz *= 1.0 + 0.10 * k.x * sin(a * 7.0) + uWind.w * sin(p.y * uWind.z + a + vec2(0.0, 1.7));
#ifdef D3_CROWD
  if (uWind.w == 0.0) { float b = smoothstep(0.0, 0.3, iWin.x - uZ); p *= b; }   // (what grows on the lawn comes up out of it; a tree that changes its level does not)
#endif
  float g = sin(uT * 0.9 - a * 0.11 + p.y * 0.05), f = sin(uT * 2.3 + a + dot(p, vec3(1.7, 0.9, 1.3)));
  p.xz += vKind.w * (uWind.x * (0.6 + 0.4 * g) * vec2(0.9, 0.3) * g + uWind.y * f * vec2(0.5, 0.8));
  vec2 e = vec2(vKind.y * 255.0 - 1.0, vKind.z - 1.0) / 127.0 - 1.0; vec3 w = d3Oct(e), c = (uCI * (modelMatrix * vec4(at.xyz + d3Turn(q, p) * at.w, 1.0))).xyz;
  w = normalize(mat3(uCI) * mat3(modelMatrix) * d3Turn(q, w)); float s = abs(dot(w, normalize((uCI * vec4(cameraPosition, 1.0)).xyz - c)));
  vKind.y = vKind.y > 0.0 ? mix(1.1, 0.42, smoothstep(0.10, 0.34, s)) : vKind.x > 1.5 ? 0.42 : -1.0;
  if (uWind.w > 0.0 && vKind.x > 1.5) n = normalize(n + 0.42 * d3Turn(vec4(-q.xyz, q.w), normalize(uKey * mat3(uCI) * mat3(modelMatrix))));   // (light goes round and through a leafy crown)
}`;
const PARK_LEAF = `uniform sampler2D uLeaf;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uLeaf, vUv); if (c.a < s.wet) discard;
  if (vKind.x > 4.5) {
    s.sun = dot(c.rgb, vec3(s.sun, s.thin, s.ao)); s.ao = c.b; s.N = uKey; s.thin = 0.0;
    s.alb = c.a > 0.97 ? vec3(0.13, 0.10, 0.075) : s.alb * (vec3(1.23, 1.43, 1.60) + min(s.sun, 0.45) * vec3(0.95, 0.13, -1.33));
  } else { s.alb *= c.rgb * (0.6 + 2.8 * c.g); s.N = normalize(vN); }
  d3Hz.x = max(0.64 * d3Hz.x, 2.44 * d3Hz.x - 1.44);
}
`;
// The wheel: aKind.x 0 goes round with it, 1 to 15 hangs from that pin, 20 stands. A thin member never gets under a pixel wide: it is
// widened, and what it covers too much goes into what lies behind it (the air, or the ground where you look down).
const PARK_WHEEL_MOVE = `void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = vKind.x, a = uT * 0.02464; vec2 h = vec2(0.0, 34.27), r = vec2(cos(a), sin(a));
  if (k < 0.5) { vec2 d = p.xy - h; p.xy = vec2(d.x * r.x - d.y * r.y, d.x * r.y + d.y * r.x) + h; n.xy = vec2(n.x * r.x - n.y * r.y, n.x * r.y + n.y * r.x); }
  else if (k < 16.0) { float b = (k - 1.0) * 0.4188790, w = 0.026 * sin(uT * 1.3 + k * 2.1), c = cos(w), s = sin(w); vec2 d = p.xy - h - 30.48 * vec2(cos(b), sin(b)); p.xy = vec2(d.x * c - d.y * s, d.x * s + d.y * c) + h + 30.48 * vec2(cos(a + b), sin(a + b)); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
  mat3 A = mat3(uCI) * mat3(modelMatrix); vec3 c = (uCI * (modelMatrix * vec4(p, 1.0))).xyz, e = (uCI * vec4(cameraPosition, 1.0)).xyz - c;
  float t = (1.0 - vBake.z) * uThickMax, w = max(0.55 * abs((viewMatrix * (uRootW * vec4(c, 1.0))).z) / (t * length(A[0]) * uPx * projectionMatrix[1][1]), 1.0);
  p += n * t * (w - 1.0); float o = 1.0 - 1.0 / w, d = smoothstep(0.02, 0.20, normalize(e).y);
  vCol.rgb = mix(vCol.rgb, vec3(0.075, 0.115, 0.035), o * d); vBake.x = mix(vBake.x, 1.0, o); vBake.z = o * (1.0 - d);
}`;
// (the air takes half as much of it as of what else stands so far off, until the haze closes: it is the one landmark, a dark drawing on the sky)
const PARK_WHEEL = 'void d3Body(inout Surf s, vec3 L) { d3Hz.x = mix(mix(d3Hz.x * 0.42, 1.0, smoothstep(0.6, 1.0, d3Hz.x)), 1.0, s.thin); s.thin = 0.0; }\n';
// The ground: a picture of the lawn (its alpha: the sun that reaches it) times turf from above; past the picture (s.thin 0) the corners' own colour. The land and the
// people take the same text (s.thin and s.wet 0: their own colours and shade), so all that is no leaf and no iron is one program. A person's shadow is a flat
// shape a finger over the lawn that shows the lawn itself (s.thin 1) with little of its sun (s.rough), and more of it until the people are there (uBorn)
const PARK_LAWN = `uniform sampler2D uLawn, uTurf; uniform vec3 uLie; uniform float uIn;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uLawn, L.xz * uLie.x + 0.5); vec3 f = texture2D(uTurf, L.xz * uLie.y).rgb;
  s.alb = mix(s.alb, c.rgb, s.thin) * mix(vec3(1.0), f * 2.0, uLie.z * s.wet); s.sun = mix(s.sun, c.a * mix(1.0, s.rough, uBorn), s.thin); d3Hz.y *= (1.0 - vUv.x) * uIn;
}
`;
// the picture of leaves, for whatever has a body that asks for it (null until the files are in); the wind: how far a tree's top sways (m), its leaves, how lumpy
D3.u.uLeaf = { get value() { return FORMS.has('tex', 'park.leaf') ? FORMS.tex('park.leaf') : null; } };
D3.u.uWind = { value: new THREE.Vector4(.16, .035, .5, .05) };
const parkGreen = (geo, wind, pic) => { const m = D3.mat('leaf', { geo, side: 'both', pull: true, crowd: true, move: PARK_LEAF_MOVE, body: PARK_LEAF, uniforms: Object.assign({ uGround: { value: new THREE.Vector4(.108, .176, .042, 1) }, uGreen: { value: new THREE.Vector4(...(wind ? [1, 1, 1, 0] : [.52, .57, .66, .07])) } }, wind ? { uWind: { value: new THREE.Vector4(...wind) } } : null, pic ? { uLeaf: { value: FORMS.tex(pic) } } : null) }); m.defines.D3_GROWN = 1; return m; };
// What lies within 36 px of the focus is one fan to the foot (uPin: the foot, the radius squared; SPEC.md section 3): thousands of triangles under a pixel
// were a ragged black hole there on the Quest 3. parkSet writes the radius of a part that says `pin`.
const PARK_PIN = 'uniform highp vec4 uPin;\nvoid d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { vec3 d = p - uPin.xyz; if (dot(d.xz, d.xz) < uPin.w) p = uPin.xyz; }';
const parkLawn = (geo, name, wide, turf, over = 'park.turf', each = 1.1) => { const f = FORMS.tex(over); f.wrapS = f.wrapT = THREE.RepeatWrapping; return D3.mat('dry', { geo, pull: true, move: PARK_PIN, body: PARK_LAWN, uniforms: { uPin: { value: new THREE.Vector4(0, 0, 0, 0) }, uLawn: { value: FORMS.tex(name) }, uTurf: { value: f }, uLie: { value: new THREE.Vector3(1 / wide, 1 / each, turf) }, uIn: { value: 1 } } }); };
// a crowd as it lies in the file (in leaving order, each copy with its own window), on one level of its model
// (some: which copies, by their distance from the spot in metres, [from, to), or a function of its number; part: how much of the model each is)
function* parkCopies(name, of, level, some, part = 1) {
  const s0 = FORMS.geo(of, level), s = part === 1 ? s0 : Object.assign(s0.clone(), { index: new THREE.BufferAttribute(s0.index.array.slice(0, 3 * Math.round(part * s0.index.count / 3)), 1), userData: Object.assign({}, s0.userData, { tris: Math.round(part * s0.index.count / 3) }), boundingSphere: s0.boundingSphere });
  const all = FORMS.crowd(name), FOUR = [['iPos', 'pos', 4], ['iQuat', 'quat', 4], ['iTint', 'tint', 4], ['iWin', 'win', 2]], I = [];
  for (let i = 0; i < all.n; i++) { if (i % 1024 === 1023) yield; const r = Array.isArray(some) ? Math.hypot(all.pos[4 * i], all.pos[4 * i + 2]) : 0; if (!some || (typeof some === 'function' ? some(i) : r >= some[0] && r < some[1])) I.push(i); }
  // (the copies I names, in that order, as the four arrays of a crowd)
  const pick = function* (I) { const c = {}; for (const [, k, w] of FOUR) { const a = all[k], q = c[k] = new a.constructor(w * I.length); for (let j = 0; j < I.length; j++) { if (j % 1024 === 1023) yield; for (let e = 0; e < w; e++) q[w * j + e] = a[w * I[j] + e]; } } return c; };
  const crowd = (c, name) => { const g = new THREE.InstancedBufferGeometry(); g.name = name; g.index = s.index; for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); for (const [k, q, w] of FOUR) g.setAttribute(k, new THREE.InstancedBufferAttribute(c[q], w, w === 4 && q !== 'pos' && !(c[q] instanceof Float32Array))); g.userData = Object.assign({}, s.userData, { leave: null, win: c.win, n: I.length }); g.boundingSphere = s.boundingSphere; g.instanceCount = 0; return g; };
  yield; const g = crowd(some ? yield* pick(I) : all, name);
  // the same copies in the order they are born, for the way down to the lawn: only so many of a crowd are ever sent as the shorter list asks
  yield; const O = I.slice().sort((a, b) => all.win[2 * b] - all.win[2 * a]); yield; g.userData.born = crowd(yield* pick(O), name + ' born'); return g;
}
// A set of parts, each one draw: { name, geo, mat, from, to (Z), share(Z), over, born(Z), tris(Z), px, size, at }. What is given in metres about the spot
// is laid by one scale and one place. counts tells what is really there: a copy outside its window costs its corners only.
function parkSet(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey), U = ZF(Lkey) / 2, f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]), y0 = stFoot() / U, P = [];
  const at = (e, n, h = 0) => [(e - f[0]) / U, y0 + h / U, (-n - f[2]) / U], here = (p, Z) => Z <= (p.from === undefined ? 99 : p.from) && Z > (p.to === undefined ? -99 : p.to);
  // how many of a crowd must be sent: those not gone, or those born, whichever are fewer (under 0: by the second list)
  const half = (w, n, f) => { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (f(w, m)) a = m + 1; else b = m; } return a; }, ZN = { v: 0 }, stays = (w, m) => w[2 * m + 1] < ZN.v, born = (w, m) => w[2 * m] >= ZN.v;
  const which = (g, Z) => { const u = g.userData; if (!u.win) return 1; ZN.v = Z; const a = half(u.win, u.n, stays), b = half(u.born.userData.win, u.n, born); return a <= b ? a : -b; }, inWin = (g, Z) => Math.abs(which(g, Z));
  const real = (g, Z, n) => { const u = g.userData; if (!u.win) return 1; let k = 0; for (let i = 0; i < n; i++) if (u.win[2 * i] >= Z) k++; return k; };
  const add = p => { const m = p.mesh = new THREE.Mesh(p.geo, p.mat); m.name = p.name; m.frustumCulled = false; m.visible = false; m.renderOrder = p.order || 0; if (!p.laid) { m.scale.setScalar(1 / U); m.position.set(...at(...(p.at || [0, 0, 0]))); if (p.turn) m.rotation.y = p.turn; } set.group.add(m); set.mats.push(p.mat); set.prime.push(p.geo); const b = p.geo.userData.born; if (b) { const q = p.twin = m.clone(); q.geometry = b; set.group.add(q); set.prime.push(b); } P.push(p); };
  const steps = o.steps(add, { L, U, at });
  const pxOf = (p, Z) => { const s = Math.pow(10, L - Z), a = at(p.at[0], p.at[1], (p.at[2] || 0) + p.mid); return D3.px(a.map(v => v * s), p.size / U * s); };
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: o.files || ['park'], far: o.far, prime: [], labels: [], drawn: o.drawn,
    // (a part a step, a generator or not)
    *build() { for (const s of steps) { yield* diveOf(s()); yield; } },
    update(S) { const Z = S.dz; for (const p of P) { const n = here(p, Z) && (!p.on || p.on(Z)) ? which(p.geo, Z) : 0; p.mesh.visible = n > 0; if (p.twin) p.twin.visible = n < 0; if (!n) continue; if (p.twin) (n > 0 ? p.geo : p.twin.geometry).instanceCount = Math.abs(n); if (p.pin) p.mat.uniforms.uPin.value.set(...(p.laid ? at(0, 0, 0) : [0, 0, 0]), Math.pow(ST_PIN * Math.pow(10, Z - L) * (p.laid ? 1 : U), 2)); if (p.born) p.mat.uniforms.uBorn.value = p.born(Z); if (p.melt) p.mat.uniforms.uIn.value = Math.min(1, (p.from - Z) / .05); if (p.count) p.geo.setDrawRange(0, p.count(Z)); } },
    load(Z) { return P.filter(p => here(p, Z) && (!p.on || p.on(Z)) && inWin(p.geo, Z)).map(p => ({ family: p.mat.userData.d3.family, share: typeof p.share === 'function' ? p.share(Z) : p.share, over: p.over || 1, ops: D3.ops(p.mat).f, name: p.name })); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, models = {};
      for (const p of P) {
        const on = here(p, Z) && (!p.on || p.on(Z)), n = on ? inWin(p.geo, Z) : 0; if (p.size) { const m = models[p.model] = models[p.model] || { name: p.model, px: pxOf(p, Z), level: -1, levels: FORMS.stats(p.model).px.map((px, i) => ({ px, tris: FORMS.geo(p.model, i).userData.tris })), here: here(p, Z) }; if (n) m.level = p.level; }
        if (n) { c.draws++; c.tris += p.count ? p.count(Z) / 3 : p.geo.userData.tris * n; }
      }
      c.models = Object.values(models); return c;
    },
    // (copies that are there, not only sent: for whoever reads the picture's cost)
    shown: Z => P.reduce((s, p) => { const n = here(p, Z) && (!p.on || p.on(Z)) ? inWin(p.geo, Z) : 0; return s + (n ? (p.count ? p.count(Z) / 3 : p.geo.userData.tris * real(p.geo, Z, n)) : 0); }, 0),
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
}
// How far from the spot the park's own wood reaches, by bearing: past it all is the city's (src/models/city-place.mjs has the same line)
const PARK_EDGE = [[0, 640], [45, 660], [80, 900], [100, 985], [125, 985], [140, 800], [160, 560], [185, 500], [215, 480], [250, 500], [285, 590], [320, 640], [360, 640]];
const parkEdge = (e, n) => { const b = (Math.atan2(e, n) * 180 / Math.PI + 360) % 360; let i = 0; while (PARK_EDGE[i + 1][0] < b) i++; const [a, r] = PARK_EDGE[i], [c, s] = PARK_EDGE[i + 1], t = (b - a) / (c - a); return r + (s - r) * t * t * (3 - 2 * t); };
// The far trees as they lie in the file stand 800 to 980 m out all round, on the canal and between the houses too: those past the edge fill the wood where
// it ends short of it (bearings 78 to 140), about as thick as the rest, never on the avenue; the others are never drawn
function* parkFill(all) {
  const D = Math.PI / 180, B = PL.avenue.bearing * D, A = PL.avenue.points[0], N = 210, off = new Set(); let k = 0;
  for (let i = 0; i < all.n; i++) {
    if (i % 512 === 511) yield; const p = all.pos.subarray(4 * i, 4 * i + 4); if (Math.hypot(p[0], p[2]) <= parkEdge(p[0], -p[2])) continue; let set = false;
    while (k < N && !set) { k++; const b = (78 + 62 * (k * .618034 % 1)) * D, u = k * .754878 % 1, s = Math.sin(b), c = Math.cos(b), to = parkEdge(s, c) - 8, r = to - 8 - 135 * u, e = r * s, n = r * c; if (Math.abs((e - A[0]) * Math.cos(B) - (n - A[1]) * Math.sin(B)) < 21) continue; p[0] = e; p[2] = -n; set = true; }
    if (!set) off.add(i);
  }
  return i => !off.has(i);
}
SETS.park = function (K) {
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, zAt = r => Math.log10(2 * r / DIVE.air), HAND = 1.5, OUT = -.5, WHEEL = .02, BORN = 4.05;   // (it comes in over the city's painted middle, which goes at 3.95. OUT, WHEEL: from there on the air or the person hides it, whichever way you look)
  const wheelPx = Z => { const u = Math.pow(10, Z) / 2; return 65 * 1428 / Math.hypot(86, 122 + 3.333 * u, 34 - 1.944 * u); };
  const set = parkSet(K, 'park', { far: 'P1', drawn: Z => Z <= BORN && Z > OUT, steps: (add, { U, at }) => [
    function* () {   // the wood from above: whole to PARK_EDGE, where the city's own ground begins, and thinning out over that in the last 90 m
      const g = FORMS.geo('park.woods'), P = g.attributes.position, C = g.attributes.aCol, S = g.attributes.aKind, b = g.userData.box, one = P.array instanceof Float32Array, n = P.count, w = P.itemSize, at = new Float32Array(3 * n), thin = new Uint16Array(2 * n), sum = [0, 0, 0, 0];
      for (let i = 0; i < n; i++) { if (i % 256 === 255) yield; for (let k = 0; k < 3; k++) at[3 * i + k] = b[0][k] + P.array[w * i + k] / (one ? 1 : 65535) * b[1][k]; if (at[3 * i + 1] < .25 && S.array[S.itemSize * i + 1] > 250) { for (let k = 0; k < 3; k++) sum[k] += C.array[4 * i + k]; sum[3]++; } }
      for (let i = 0; i < n; i++) {
        if (i % 256 === 255) yield; const x = at[3 * i], z = at[3 * i + 2], r = Math.hypot(x, z), e = parkEdge(x, -z); if (at[3 * i + 1] > .25) { at[3 * i + 1] = 1.9; continue; }   // (the avenue's strip)
        const out = r > 1020, q = out ? e + 60 : Math.min(r, e - 30); at[3 * i] *= q / r; at[3 * i + 2] *= q / r; at[3 * i + 1] = r > 400 ? 1.6 : at[3 * i + 1]; if (out) thin[2 * i] = 65535;
        if (r > 500) { for (let k = 0; k < 3; k++) C.array[4 * i + k] = sum[k] / sum[3]; S.array[S.itemSize * i + 1] = 255; }
      }
      g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.userData.box = [[0, 0, 0], [1, 1, 1]]; g.setAttribute('aUv', new THREE.BufferAttribute(thin, 2, true));
      yield; const m = parkLawn(g, 'P1', 512, 1, 'park.canopy', 128); EARTH.over(m).depthWrite = true; add({ name: 'ground', geo: g, mat: m, pin: true, order: 9, from: BORN, melt: true, to: zAt(206), share: Z => .5 * sm(1.6, 2.6, Z) + .05 }); yield; const g1 = FORMS.geo('park.ground'); add({ name: 'ground', geo: g1, pin: true, mat: parkLawn(g1, 'P1', 512, 1, 'park.sward', 16), from: BORN - .04, to: OUT, share: Z => .7 * sm(-.6, .8, Z) + .1 }); yield; const g2 = FORMS.geo('park.middle'); add({ name: 'ground', geo: g2, pin: true, mat: parkLawn(g2, 'P1', 512, 1, 'park.sward', 16), from: BORN - .04, to: HAND, share: Z => .8 * sm(2.6, 1.2, Z) });
    },
    function* () { const [w, s] = [geoLocal(...PL.geo.wheel), geoLocal(...PL.geo.spot)], e = (w[0] - s[0]) * 1e3, n = (w[1] - s[1]) * 1e3, px = FORMS.stats('park.wheel').px; for (const [i, p] of px.entries()) { yield; const geo = FORMS.geo('park.wheel', i); add({ name: 'wheel ' + i, model: 'park.wheel', level: i, size: ZF('wheel_h'), mid: ZF('wheel_h') / 2, at: [e, n, 0], turn: Math.PI - PL.geo.wheelAxle * Math.PI / 180, geo, mat: D3.mat('dry', { geo, gloss: true, pull: true, move: PARK_WHEEL_MOVE, body: PARK_WHEEL, uniforms: { uPx: { get value() { return D3.u.uPx.value; } } } }), to: WHEEL, on: Z => { const v = wheelPx(Z); return v >= p && (i === 0 || v < px[i - 1]); }, share: Z => .02, born: Z => sm(3.12, 2.9, Z) }); } },
    function* () { for (const [n, of] of [['solo0', 'solitary'], ['a0', 'tree.a'], ['b0', 'tree.b'], ['c0', 'tree.c'], ['cards', 'card']]) { const far = n === 'cards'; const some = far ? yield* parkFill(FORMS.crowd('park.wood.' + n)) : null; const geo = yield* parkCopies('park.wood.' + n, 'park.' + of, 0, some), mat = parkGreen(geo, null, far ? 'park.trees' : null); add({ name: 'wood ' + n, geo, mat, order: far ? 0 : -1, to: OUT, share: far ? Z => .06 + .34 * sm(1.0, 2.3, Z) : n === 'solo0' ? .06 : .025, over: far ? 2.2 : 1.6, born: far ? Z => sm(3.12, 2.8, Z) : () => 1 }); yield; } },
    function* () {   // those more than 60 m off are a few pixels in the haze by the time the wall of the belly turns to glass: they sink into the lawn just before
      const all = FORMS.geo('park.people'), I = all.index.array, A = all.attributes.position, b = all.userData.box, v = (i, k) => b[0][k] + A.array[A.itemSize * i + k] / (A.normalized ? 65535 : 1) * b[1][k], L = [[], []];
      for (let i = 0; i < I.length; i += 3) { if (i % 1536 === 1533) yield; L[Math.hypot(v(I[i], 0), v(I[i], 2)) < 60 ? 0 : 1].push(I[i], I[i + 1], I[i + 2]); }
      // (one mesh of all, the near ones first in its index; the far ones have their own from where they begin to sink)
      for (const [far, l] of [[0, L[0].concat(L[1])], [1, L[1]]]) { yield; const geo = new THREE.BufferGeometry(); for (const k in all.attributes) geo.setAttribute(k, all.attributes[k]); geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(l), 1)); geo.userData = Object.assign({}, all.userData, { tris: l.length / 3 }); geo.boundingSphere = all.boundingSphere; geo.name = all.name;
        const mat = parkLawn(geo, 'P1', 512, 1, 'park.sward', 16); mat.uniforms.uGround = { value: new THREE.Vector4(.108, .176, .042, 1) }; add({ name: 'folk', geo, mat, from: far ? .3 : 2.55, to: far ? .02 : OUT, share: .01, count: Z => (far || Z > .3 ? l.length : L[0].length), born: far ? Z => 1 - sm(.3, .03, Z) : Z => sm(2.55, 2.15, Z) }); }
    },
  ] });
  return set;
};

// All the way in 3, picnic (S3): the lawn round the blanket, out to 30 m, and what grows at the blanket's edge: tufts of blades, grass, clover, daisies.
// From data/park.bin too, with sets/park.js's means (parkSet); the blanket and who lies on it are the body's. It goes at Z -.7: from there on the
// blanket, the person or the air hides all of it, whichever way you look.
SETS.picnic = function (K) {
  const GONE = -.7, HAND = 1.5, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return parkSet(K, 'picnic', { far: 'P2', drawn: Z => Z <= HAND && Z > GONE, files: ['park', 'blanket'], steps: add => [
    () => { const geo = FORMS.geo('park.lawn'); add({ name: 'ground', geo, mat: parkLawn(geo, 'P2', 64, 1), from: HAND, to: GONE, share: Z => .75 - .25 * sm(0, -1, Z) }); },
    function* () {   // (a clump over 9 m off has half its cards: they stood in the far lawn as dark spots; no daisy beyond 4.5 m)
      for (const [n, sway, share, some, part] of [['tuft', .004, .03], ['grass', .006, .12, [0, 9]], ['grass', .006, .04, [9, 99], .5], ['daisy', .004, .01, [0, 4.5]]]) { const geo = yield* parkCopies('park.grow.' + n, 'park.' + n, 0, some, part); add({ name: n, geo, mat: parkGreen(geo, [sway, sway * .4, 9, 0]), from: { tuft: .88, daisy: .75 }[n], to: GONE, share: Z => share * sm(1, 0, Z), over: 1.3 }); yield; } },
  ] });
};

// All the way in 3, the blanket and its things (D3_BLANKET, called once by body.js): the woollen blanket with its turned
// corner and its fringe, the wicker basket, the shoes, the book, the apples. The models are data/blanket.bin (made by
// src/models/picnic-things.mjs, in the body level's units about the focus: nothing is turned or moved here). Two draws.
//
// The wool takes two pictures: one repeat of the tartan, and the light on the whole cloth (the way it faces, x and z; the open sky; the
// sun), so its folds and the shade under somebody are as fine on the coarsest level as on the finest. aKind of the wool: x 0
// the upper face and the rim, 1 the underside, 3 the fringe (it takes its yarns from the same picture, drawn together, which gives them their twist); y how bright the wool is here; w whether the light's picture holds this place.
// Hairy wool passes light on from thread to thread: a tenth of the sun goes everywhere, so its shade stays red.
// What is the same for the whole draw or needs no pixel's care is worked out at the corners: the cloth's axes turned (vMx, vMy, vMz),
// that tenth of the sun (vLit), the wool's brightness (vKind.y), what is added to its colour (vCol: the reverse is hairier and paler; the grass while it grows out of it).
const BLANKET_WORK = 'flat varying vec3 vMx, vMy, vMz, vLit;\n';
const BLANKET_MOVE = BLANKET_WORK + `void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 A = mat3(uCI) * mat3(modelMatrix); vMx = normalize(A[0]); vMy = normalize(A[1]); vMz = normalize(A[2]); vLit = uKeyC * 0.10;
  float u = step(abs(vKind.x - 1.0), 0.5); vCol.rgb = vec3(0.075, 0.055, 0.034) * u; vKind.y *= (1.43 + 0.85 * u) * uBorn;
}`;
const BLANKET_BODY = BLANKET_WORK + `uniform sampler2D uWool, uLie;
void d3Body(inout Surf s, vec3 L) {
  vec4 f = texture2D(uLie, vUv); vec2 h = f.xz * 2.0 - 1.0;
  s.alb += texture2D(uWool, vUv * 8.0 + vKind.x * 0.578125).rgb * vKind.y; s.glow = s.alb * vLit;
  s.N = mix(s.N, vMx * h.x + vMy * (1.0 - 0.55 * dot(h, h)) + vMz * h.y, vKind.w); s.ao = mix(s.ao, f.y, vKind.w); s.sun = mix(s.sun, f.w, vKind.w);
}`;
// Far off the plain dry material does for the wool: under 60 px, where a tartan is one colour.
const BLANKET_GONE = { value: 1e4 };   // (how it is let go, with the person on it: D3.leave)
const blanketFar = geo => D3.mat('dry', { geo, leave: true, uniforms: { uGone: BLANKET_GONE, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } } });
const blanketMat = (geo, l) => {
  if (l > 2) return blanketFar(geo);
  const wool = FORMS.tex('blanket.wool'), lie = FORMS.tex('blanket.light'); wool.wrapS = wool.wrapT = THREE.RepeatWrapping;
  return D3.mat('dry', { geo, leave: true, move: BLANKET_MOVE, body: BLANKET_BODY, uniforms: { uGone: BLANKET_GONE, uWool: { value: wool }, uLie: { value: lie }, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } } });
};
// (the things have the person's material, one program for both: what skin has and wicker has not, light through it and the broad window's reflection, its uniforms take away)
const blanketThings = geo => bodyWet(geo, { uHow: { value: new THREE.Vector3(1, 0, .28) }, uWrapA: { v: new THREE.Vector3(), get value() { return this.v.setScalar(D3.u.uWrap.value.x); } }, uWrapB: { v: new THREE.Vector3(), get value() { return this.v.setScalar(D3.u.uWrap.value.y); } }, uThruC: { value: new THREE.Vector3() }, uStrip: { value: new THREE.Vector4(0, 0, 0, 100) },
  uGone: BLANKET_GONE, uGrainK: { value: 46 }, uGrainA: { value: .45 }, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } });
// (LET: the wool and the things, from where the leaving or the air has taken the last of them, whichever way you look)
function* D3_BLANKET(set, K, F) {
  const G = new THREE.Group(), LET = [-1.2, -.92], FROM = .95, at = [0, 0, 0], none = { update() {}, load: () => [], counts: () => ({ draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }) }; G.name = 'd3:blanket'; set.group.add(G);
  if (!FORMS.has('mesh', 'blanket.cloth')) { console.warn('dive3: data/blanket.bin is not loaded (body.js names it in `files`)'); return none; }
  const parts = []; for (const [name, mat, share] of [['blanket.cloth', blanketMat, Z => Math.min(.5, .2 * Math.pow(10, .3 - Z))], ['blanket.things', blanketThings, Z => Math.min(.08, .02 * Math.pow(10, .3 - Z))]]) {
    const f = FORMS.figure(name, yield* diveMats(name, l => mat(FORMS.geo(name, l), l))), b = FORMS.geo(name, 0).userData.box, size = Math.max(...b[1]); G.add(f);
    f.children.forEach(o => set.mats.push(o.material)); parts.push({ name, f, size, mid: b[0].map((v, i) => v + b[1][i] / 2), share, let: LET[name === 'blanket.things' ? 1 : 0], k: -1, stats: FORMS.stats(name) }); yield;
  }
  // (the things from .95 on: before that all of them together are three pixels)
  const on = (p, Z) => Z > p.let && (p.name !== 'blanket.things' || Z < FROM);
  // how wide one is now, seen from the seat
  const px = (p, Z) => { const s = Math.pow(10, set.L - Z); for (let i = 0; i < 3; i++) at[i] = p.mid[i] * s; return D3.px(at, p.size * s); };
  const level = (p, w) => { const P = p.stats.px; if (w < P[P.length - 1] * 2 / 3) return -1; const i = P.findIndex(v => w >= v); return i < 0 ? P.length - 1 : i; };
  return {
    update(S) { const Z = S.dz; BLANKET_GONE.value = D3.leave(Z, -1.02, -1.45, 9, 2); for (const p of parts) p.f.at(Z, on(p, Z) ? px(p, Z) : 0); },
    load(Z) { return Z > LET[0] ? parts.filter(p => on(p, Z) && level(p, px(p, Z)) >= 0).map(p => { const m = p.f.children[0].material; return { family: m.userData.d3.family, share: p.share(Z), over: 1, ops: D3.ops(m).f, name: p.name }; }) : []; },
    counts(Z) {
      const c = none.counts(); for (const p of parts) { const w = px(p, Z), k = on(p, Z) ? level(p, w) : -1; c.models.push({ name: p.name, px: w, level: k, levels: p.stats.tris.map((tris, i) => ({ tris, px: p.stats.px[i] })), here: on(p, Z) }); if (k >= 0) { const q = p.f.count(Z, w); c.draws += q.draws; c.tris += q.tris; } }
      return c;
    },
  };
}

// All the way in 3, what lies under the wall of the belly (called by body.js, in the body level's group): the window's wall, the
// cage with the trunk's far side, the organs but the liver (data/organs.bin; src/models/organs.mjs, src/notes/S5.md).
//   Z 0 to -.56      cage and organs, seen through the glass; gone when the closing skin has covered them
//   -.39 to -.50     the wall grows down out of a line on the skin's edge while the lid over it lets go: before that it would stand
//                    round the liver as a dark well, seen from outside through the glass
//   -1.2 to -1.5     the baked sun fades (nothing inside the body is lit by it)
//   -1.85 to -2.15   the wall lets go from outside in, after the skin round it (body.js); its nearest part is then 9.6 units away
// All of it takes the person's own material (bodyWet in body.js): one program.
function* D3_INNER(set, K, F) {
  const { THREE } = K, L = set.L, UL = ZF('size_liver') / 2, UP = ZF('size_person') / 2, IN = [0, -.56], WALL = [-.39, -.50], AWAY = [-1.85, -2.15];
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = (m, Z) => DIVE_PX * m / UP * Math.pow(10, L - Z);   // (m metres across, in pixels at the focus)
  const N = { uHow: { value: new THREE.Vector3(1, 0, -1) }, uGrainK: { value: 6 }, uGrainA: { value: .3 } };
  const mat = n => l => bodyWet(FORMS.geo(n, l), N);
  { // the lowest loop of the bowel shows through a crease between the shorts' belly and their leg: down there it has the shorts' colour (the glass is thick cloth there anyhow)
    const g = FORMS.geo('organs.rest', 0), A = g.attributes.position, C = g.attributes.aCol, b = g.userData.box, navy = [46, 58, 92], q = [0, 0, 0];
    for (let i = 0; i < A.count; i++) { if (i % 256 === 255) yield; for (let k = 0; k < 3; k++) q[k] = (b[0][k] + A.array[A.itemSize * i + k] / (A.normalized ? 65535 : 1) * b[1][k]) * UL / UP + set.F[k]; const y = diveFromBody(q)[1], w = sm(-.040, -.050, y); if (w > 0) for (let k = 0; k < 3; k++) C.array[4 * i + k] += (navy[k] - C.array[4 * i + k]) * w; } }
  const P = [{ name: 'organs.window', wide: .140, z: [WALL[0], AWAY[1]] }, { name: 'organs.cage', wide: .280, z: IN }, { name: 'organs.rest', wide: .250, z: IN }];
  for (const p of P) { yield; p.g = FORMS.figure(p.name, yield* diveMats(p.name, mat(p.name))); p.g.scale.setScalar(UL / UP); p.g.visible = false; set.group.add(p.g); for (const m of p.g.children) { m.updateMatrix(); set.mats.push(m.material); } p.tris = p.g.children.map((m, i) => { const g = FORMS.geo(p.name, i); return g.index.count / 3; }); p.px = p.tris.map((t, i) => ({ px: FORM_PX(p.name, i), tris: t })); }
  const on = (p, Z) => Z < p.z[0] && Z > p.z[1], level = (p, Z) => { if (!on(p, Z)) return -1; const w = px(p.wide, Z); return Math.max(0, p.px.findIndex((l, i) => w >= l.px || i === p.px.length - 1)); };
  return {
    update(S) {
      const Z = S.dz; N.uHow.value.y = sm(-1.2, -1.5, Z); const gone = D3.leave(Z, AWAY[0], AWAY[1], 12, 8.8);
      for (const p of P) { p.g.visible = on(p, Z); if (!p.g.visible) continue; p.g.at(Z, px(p.wide, Z)); for (const m of p.g.children) m.material.uniforms.uGone.value = gone; }
      const w = P[0].g; if (w.visible && w.children[1].visible) w.children[1].material.uniforms.uMorph.value = sm(WALL[0], WALL[1], Z);
    },
    load(Z) { const w = on(P[0], Z), o = on(P[1], Z), f = w && P[0].g.children[0].material, out = []; if (o) out.push({ family: 'wet', share: Math.min(.42, .16 * Math.pow(10, -Z)), over: 1.25, ops: D3.ops(P[1].g.children[0].material).f, name: 'organs' }); if (w) out.push({ family: 'wet', share: Math.min(.45, .07 * Math.pow(10, -2 * (Z + .3))) * (1 - .6 * sm(-1.3, -2, Z)), over: 1.2, ops: D3.ops(f).f, name: 'window' }); return out; },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] };
      for (const p of P) { const k = level(p, Z); c.models.push({ name: p.name, px: px(p.wide, Z), level: k, levels: p.px, here: k >= 0 }); if (k >= 0) { const q = p.g.count(Z, px(p.wide, Z)); c.draws += q.draws; c.tris += q.tris; } }
      return c;
    },
  };
}
const FORM_PX = (name, i) => { const s = FORMS.stats(name); return s.px ? (Array.isArray(s.px) ? s.px[i] : s.px) : 0; };

// All the way in 3, body: the person on the blanket (data/person.bin; src/models/person.mjs, src/notes/S4-person.md), with the
// blanket and its things (D3_BLANKET) and what lies under the wall (D3_INNER).
//
// The figure is two models that change level together: person.body (head, arms, legs, the jumper: never glass) and person.trunk
// (shirt, belly, shorts), whose finest level is open over the liver; person.lid is the piece out of the opening. What happens to
// them, all of it from Z alone but the breath:
//   Z 1.95 to .3     born flat out of the grass (figure().at), a level finer three times (Z 1.6, .92, .55)
//   .02 to -.20      the trunk turns to glass: its skin and cloth thin out to a veil that is thickest at the edges
//   -.34 to -.50     the lid's veil goes
//   -.42 to -.56     the glass closes from the ends towards the opening and is skin again
//   -1.02 to -1.22   the whole figure is let go from outside in (D3.leave, uGone), the blanket with it: all of it is past the closing haze. The skin round
//                    the opening stays (or the wall's ring would hang in the air with the liver's ball under it) until the ring itself has grown past the edge, -1.62
// Glass is drawn as ONE layer: the trunk still writes its depth, and its faces stand in the file in the order they hide each other (person.mjs, nearFirst),
// so of two faces behind each other only the nearer shows. It is a mesh of its own over the same data, so nothing is made on the way.
//
// One program for all that is wet or shiny in this picture: the person, the blanket's things (blanket.js) and what lies in the body (inner.js, and liver.js
// while the liver is whole) take this very text, and only their uniforms differ (bodyWet). uHow: x 1 for all but the person, y how far the
// baked sun has gone, z the strength of the grain's tone (under 0: each corner's own); of the person z is how far the clothes have sunk into the skin.
const BODY_AIR = `uniform vec3 uAx, uAy, uAz, uHow; uniform float uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec2 b = vec2(dot(p, uAx), dot(p, uAy)), c = (b - vec2(0.045, 0.110)) * vec2(6.2, 5.0);
  p += uAz * (uAir * exp(-dot(c, c)) * smoothstep(-0.10, 0.06, dot(p, uAz)));
  vBake.w = min(vKind.z / 340.0, 0.28);
  if (uHow.x > 0.5) { if (uHow.z >= 0.0) vBake.w = uHow.z; vBake.y = mix(vBake.y, 0.8, uHow.y); return; }
  vBake.w *= min(uGrainA / 0.35, 1.0);
  // (shirt and shorts sink into the skin before their edges are let go: the shirt's hem hung there as a loose strip, in your room above all)
  if (vKind.x > 4.5) p -= uAz * (0.05 * uHow.z);
  // (the wall's cut edge comes with the opening: while the lid is on, its rim would glint through the seam)
  if (vKind.x + 1.0 - vKind.w < 0.1 && uZ > -0.3) p = vec3(0.0);
  // (skin in the shade is warm: the light has come through it and off the cloth beside it)
  if (vKind.x < 1.5) vCol.rgb *= mix(vec3(1.22, 1.03, 0.90), vec3(1.0), smoothstep(0.0, 0.7, vBake.y));
}`;
// (the grain's tone and gloss by each vertex's own strength, vBake.w: a lens and a button have none)
const BODY_SKIN = 'void d3Body(inout Surf s, vec3 L) { s.alb *= 1.0 + vBake.w * (d3G.z - 0.5); s.rough += (d3G.w - 0.5) * vBake.w; }\n';
// The same as glass: of the lit skin a veil is left (little in front, more at the edges) and all of its sheen. How much is
// worked out at the corners (vGl.x; y the rest of 1): it changes slowly, and a pixel then pays no more than skin's limit.
const BODY_GLASS_AIR = BODY_AIR.replace('void d3Move', 'varying vec2 vGl; uniform vec4 uGl; uniform vec2 uVeil;\nvoid d3Move').replace(/}$/, `  mat3 A = mat3(uCI) * mat3(modelMatrix); vec3 v = normalize((uCI * vec4(cameraPosition, 1.0)).xyz - A * p);
  float e = 1.0 - max(dot(normalize(A * n), v), 0.0), far = length((b - uGl.xy) * uGl.zw); vGl.y = uVeil.x * (1.0 - smoothstep(0.80, 1.16, far));
  vKind.y = max(vKind.y, 0.8 * vGl.y); vGl.y *= 0.93 - 0.55 * e * e;
  // (a cloth's inner side is no second layer: it is not there while its outer side is glass)
  float in1 = vKind.w; vKind.y *= 1.0 - in1 * uVeil.x; vGl.y = mix(vGl.y, uVeil.x * (1.0 - smoothstep(1.5, 1.9, far)), in1);
  if (vKind.x > 7.5) vCol.rgb = mix(vCol.rgb, vec3(0.79, 0.72, 0.56), smoothstep(0.0, 0.3, vGl.y));   // (a button is glass as its shirt is)
  vGl.x = 1.0 - vGl.y; vCol.rgb *= vGl.x;
}`);
const BODY_GLASS = BODY_SKIN + `varying vec2 vGl; uniform vec2 uVeil;
vec4 d3Thin(vec3 c) {
  c = mix(c, vFar.rgb * vGl.x, d3Hz.x);
  c = uFin > 0.5 ? d3Curve(c + 0.12 * vGl.y) - 0.4234 * vGl.y : min(c, vec3(8.0));
  return vec4(c, vGl.x) * (d3Hz.y * uVeil.y);
}
`;
// (morph: the one text wants every level to have a coarser surface to come from; where the file has none, uMorph is held at 1)
const bodyWet = (geo, uniforms) => D3.mat('wet', { geo, grain: true, leave: true, morph: true, move: BODY_AIR, body: BODY_SKIN, uniforms: Object.assign({ uAx: { value: new THREE.Vector3(1, 0, 0) }, uAy: { value: new THREE.Vector3(0, 1, 0) }, uAz: { value: new THREE.Vector3(0, 0, 1) }, uAir: { value: 0 }, uHow: { value: new THREE.Vector3(1, 0, -1) } }, geo.attributes.aFrom ? null : { uMorph: { get value() { return 1; }, set value(v) {} } }, uniforms) });
SETS.body = function (K) {
  const { THREE } = K, set = K.newSet('body'), key = 'body', L = ZL('size_person'), U = ZF('size_person') / 2, PX = [354, 151, 30, 10], WIDE = 1.7 / U, FO = PL.body.Fo;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, f) => a + (b - a) * f;
  // the hand-overs' places on the fall
  const GLASS = [.02, -.20], LID = [-.34, -.50], SHUT = [-.42, -.56], LEAVE = [-1.02, -1.22, 9, 4], GONE = -1.62, LIMBS = -1.2;   // (GONE, LIMBS: the trunk, and head, arms and legs: past the edge by then, whichever way you look)
  // the trunk's outline at a height y of P: [centre x, half breadth, middle z, half depth, exponent] (test D's distance)
  const ring = y => { const T = PL.body.stations, h = y + .877; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = sm(T[i][0], T[i + 1][0], h), [w, a, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f); return [.030, w, (a + b) / 2, (a - b) / 2, PL.body.exponent ? PL.body.exponent(h) : 2.4]; };
  const edge = (y, a) => { const [x, w, z, d, n] = ring(y), c = Math.cos(a), s = Math.sin(a); return [x + w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y, z + d * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
  let own = null, trio, body, trunk, glass, lid, more = [];
  const V = v => new THREE.Vector3(...v), wide = Z => DIVE_PX * WIDE * Math.pow(10, L - Z), level = Z => { const w = wide(Z); if (w < PX[3] * 2 / 3) return -1; const i = PX.findIndex(p => w >= p); return i < 0 ? 3 : i; };
  // what they share: the body's axes (for the glass's edge and the breath), the light in skin, the grain
  const N = { uAx: { value: V([1, 0, 0]) }, uAy: { value: V([0, 1, 0]) }, uAz: { value: V([0, 0, 1]) }, uGl: { value: new THREE.Vector4(0, 0, 1, 1) }, uAir: { value: 0 }, uHow: { value: V([0, 0, 0]) }, uGone: { value: 1e4 }, uWrapA: { value: V([.77, .88, .92]) }, uWrapB: { value: V([.23, .12, .08]) }, uGrainK: { value: 42.5 }, uGrainA: { value: .35 }, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } };
  const skin = geo => bodyWet(geo, N);
  function thin(geo, uniforms) {
    const m = D3.mat('wet', { geo, grain: true, move: BODY_GLASS_AIR, body: BODY_GLASS, uniforms: Object.assign({}, N, uniforms) }), line = 'gl_FragColor = d3FinO(d3Light(s, V));';
    if (!m.fragmentShader.includes(line)) throw new Error('dive3 body: look.js ends its pixels another way now, and the glass with it');
    m.fragmentShader = m.fragmentShader.replace(line, 'gl_FragColor = d3Thin(d3Light(s, V));'); m.name = 'd3-skin-glass';
    m.transparent = true; m.premultipliedAlpha = true; m.depthWrite = true; return m;
  }
  const glassy = Z => Z < GLASS[0] && Z > SHUT[1], lidOn = Z => level(Z) === 0 && Z > LID[1], tris = (n, k) => { const g = FORMS.geo(n, k); return (g.index ? g.index.count : g.attributes.position.count) / 3; };
  const person = {
    update(S, t) {
      const Z = S.dz, w = wide(Z), k = level(Z), see = glassy(Z), o1 = Math.min(1, Math.max(0, (Z - SHUT[0]) / (SHUT[1] - SHUT[0]))), out = .6 * o1 + .4 * sm(0, 1, o1), near = sm(GLASS[0], GLASS[1], Z);
      body.visible = Z > LIMBS; trunk.visible = Z > GONE; if (body.visible) body.at(Z, w); if (trunk.visible) trunk.at(Z, w); N.uGone.value = D3.leave(Z, ...LEAVE); N.uHow.value.z = sm(-.98, -1.16, Z);
      const M = trunk.children[0]; glass.visible = see && M.visible; if (see) M.visible = false; lid.visible = lidOn(Z); lid.renderOrder = near < 1 ? 3 : 4;   // (first while a lining behind it still fades)
      lid.material = lid.userData[see ? 'thin' : 'skin'];
      for (const m of trio) { m.uniforms.uMorph.value = M.material.uniforms.uMorph.value; m.uniforms.uBorn.value = 1; }
      // the glass: an oval from the rib arch's top to the groin, opening from the belly outwards; it closes about the opening
      const o = N.uGl.value, a = mix(mix(.125, .165, near), .030, out), b = mix(mix(.15, .215, near), .030, out);
      o.set(mix(.030, FO[0], out) - FO[0], mix(.190, FO[1], out) - FO[1], 1 / a, 1 / b);
      glass.material.uniforms.uVeil.value.set(near * (1 - .45 * out), 1); lid.userData.thin.uniforms.uVeil.value.set(near, 1 - sm(LID[0], LID[1], Z));
      N.uGrainA.value = mix(.35, .09, sm(-.45, -.95, Z));   // (the grain is a skin's at arm's length: nearer it would be leather, and the weave a waffle)
      N.uAir.value = .004 / U * sm(-.3, -.12, Z) * sm(1.0, .7, Z) * (.5 - .5 * Math.cos(t * 2 * Math.PI / 4.4));
    },
    load(Z) { return Z > GONE && level(Z) >= 0 ? [{ family: 'wet', share: Math.min(.5, .1 * Math.pow(10, .3 - Z)), over: 1.2, ops: D3.ops(glassy(Z) ? glass.material : trunk.children[0].material).f, name: 'person' }] : []; },
    counts(Z) {
      const k = level(Z), w = wide(Z), c = { draws: 0, tris: 0, points: 0, segs: 0, glass: glassy(Z) ? .2 : 0, models: [{ name: 'person.body', px: w, level: Z > LIMBS ? k : -1, levels: PX.map((px, l) => ({ px, tris: tris('person.body', l) })), here: Z > LIMBS }] };
      if (k >= 0) for (const [f, on] of [[body, Z > LIMBS], [trunk, Z > GONE]]) if (on) { const q = f.count(Z, w); c.draws += q.draws; c.tris += q.tris; }
      if (lidOn(Z)) { c.draws++; c.tris += tris('person.lid', 0); }
      return c;
    },
  };
  return Object.assign(set, {
    L, Lkey: 'size_person', child: diveChild(key), files: ['person', 'organs', 'blanket'], far: 'person.far', prime: [], labels: [],
    *build(K2, F) {
      const G = set.group, g0 = FORMS.geo('person.trunk', 0), gl = FORMS.geo('person.lid', 0);
      // (a direction of P as the content has it; times U: metres from the focus along it)
      N.uAx.value.copy(V(diveRotP([U, 0, 0]))); N.uAy.value.copy(V(diveRotP([0, U, 0]))); N.uAz.value.copy(V(diveRotP([0, 0, 1])));
      body = FORMS.figure('person.body', yield* diveMats('person.body', l => skin(FORMS.geo('person.body', l)))); yield; trunk = FORMS.figure('person.trunk', yield* diveMats('person.trunk', l => skin(FORMS.geo('person.trunk', l)))); yield;
      const veil = () => ({ uVeil: { value: new THREE.Vector2(0, 1) } }), mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; o.visible = false; o.matrixAutoUpdate = false; G.add(o); return o; };
      G.add(body, trunk); glass = mesh(g0, thin(g0, veil()), 'person.glass'); yield; lid = mesh(gl, skin(gl), 'person.lid'); yield; lid.userData = { skin: lid.material, thin: thin(gl, veil()) }; lid.userData.alt = [lid.userData.thin]; yield;   // (alt: what it is drawn with too, sent to the card with it)
      trio = [glass.material, lid.userData.thin, lid.userData.skin]; for (const m of trio) m.uniforms.uSwap = trunk.children[0].material.uniforms.uSwap;   // (the lid comes in with the trunk it closes)
      glass.renderOrder = lid.renderOrder = 4;   // over what lies in the body
      own = [body, trunk].flatMap(g => g.children).concat(glass, lid); for (const o of own) set.mats.push(o.material); set.mats.push(lid.userData.thin);
      more = [person]; more.push(yield* diveOf(D3_BLANKET(set, K2, F))); yield; more.push(yield* diveOf(D3_INNER(set, K2, F))); G.traverse(o => { if (o.geometry && !set.prime.includes(o.geometry)) set.prime.push(o.geometry); });
    },
    update(S, t) { for (const p of more) p.update(S, t); },
    // (what lies behind another is not shaded: at most 1.1 of the view, less what the liver covers)
    load(Z) {
      const l = more.flatMap(p => p.load(Z)), sum = l.reduce((a, b) => a + b.share * b.over, 0), c = DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key) + 1]], most = 1.1 * (1 - (c && c.cover ? c.cover(Z, 2.5) : 0));
      if (sum > most) for (const x of l) x.share *= most / sum; return l;
    },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of more) { const q = p.counts(Z); for (const k of ['draws', 'tris', 'points', 'segs', 'glass']) c[k] += q[k]; c.models.push(...(q.models || [])); } return c; },
    // (the distance to the trunk's outline, from below)
    sdf(q) {
      const p = diveFromBody(q), [x, w, z, d, n] = ring(p[1]), inside = Math.pow(Math.abs(p[0] - x) / w, n) + Math.pow(Math.abs(p[2] - z) / d, n) < 1;
      let m = 9; for (let j = -6; j <= 6; j++) for (let i = 0; i < 90; i++) { const e = edge(p[1] + j * .015, i / 90 * 2 * Math.PI); m = Math.min(m, Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2])); }
      return (inside ? -m : m) / U;
    },
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};

// All the way in 3, liver: the liver with its ligament and the gallbladder (data/organs.bin; src/models/organs.mjs,
// src/notes/S5.md). Within 32 mm of the axis its front is the ball PL.body.dome, the ground the lobules stand in.
//   Z 0              first shown, while the skin over it only begins to turn to glass; to -.2 in the person's own material (bodyWet in body.js: a
//                    program less; nothing that is the liver's alone shows yet)
//   -.39 to -.50     the shade the window's wall throws on it, worked out from the way to the lining's edge
//   -1.2 to -1.5     the lobules' plan comes up under the capsule, as faint as it is drawn (a healthy surface shows none), and the
//                    baked sun goes
//   -1.52            the plane reaches the dome's top: what is over it is not drawn, the cut's edge is the capsule, a pale line
//   -2.4             gone: the ground has filled the view
SETS.liver = function (K) {
  const { THREE } = K, set = K.newSet('liver'), L = ZL('size_liver'), U = ZF('size_liver') / 2, Rd = PL.body.Rd / U, WIDE = .206, Z0 = 0, WHOLE = -.2, Z1 = -2.4, NAME = 'organs.liver', COMB = .56;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = Z => DIVE_PX * WIDE / U * Math.pow(10, L - Z), on = Z => Z < Z0 && Z > Z1;
  const N = { uComb: { value: null }, uTone: { value: new THREE.Vector3(0, 0, 1) }, uWet: { value: new THREE.Vector2(1, 1) }, uRing: { value: 0 }, uSkinW: { value: 1 }, uVes: { value: 0 }, uLip: { value: 0 }, uRound: { value: 0 }, uDusk: { value: new THREE.Vector2(0, .8) } };
  const MOVE = `uniform vec2 uDusk; uniform float uRing, uRound;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { float r = mix(1.0, vKind.w, uRing); vBake.x *= r; vBake.y = mix(vBake.y * mix(1.0, r, 0.6), uDusk.y, uDusk.x); n = normalize(n + uRound * vec3(p.x, 0.0, p.z)); }`;
  const BODY = `uniform sampler2D uComb; uniform vec3 uTone; uniform float uSkinW, uVes, uLip; uniform vec2 uWet;
void d3Body(inout Surf s, vec3 L) {
  vec3 c = texture(uComb, L.xz * ${(1 / COMB).toFixed(4)} + 0.5).rgb;
  s.alb *= uTone.z + dot(uTone.xy, c.rb); s.wet *= uWet.x; s.rough *= uWet.y;
  s.alb = mix(s.alb, vec3(0.09, 0.008, 0.014), c.g * uVes);
  float e = clamp((uPlane - vP.y) * uSkinW, 0.0, 1.0); s.alb = mix(s.alb, vec3(0.62, 0.36, 0.28), (1.0 - e * e) * uLip);
}
`;
  let fig = null, whole = null, tris = [], lv = [];
  return Object.assign(set, {
    L, Lkey: 'size_liver', child: diveChild('liver'), files: ['organs'], far: null, prime: [], labels: [],
    *build() {
      N.uComb.value = FORMS.tex('organs.comb'); fig = FORMS.figure(NAME, yield* diveMats(NAME, l => D3.mat('wet', { geo: FORMS.geo(NAME, l), cut: 'plane', move: MOVE, body: BODY, uniforms: Object.assign({}, N) }))); set.group.add(fig); yield;
      whole = FORMS.figure(NAME, yield* diveMats(NAME, l => bodyWet(FORMS.geo(NAME, l), { uHow: { value: new THREE.Vector3(1, 0, 0) }, uGrainA: { value: 0 } }))); set.group.add(whole); for (const m of whole.children) set.mats.push(m.material);
      tris = fig.children.map((m, i) => FORMS.geo(NAME, i).index.count / 3); lv = tris.map((t, i) => ({ px: FORM_PX(NAME, i), tris: t })); for (const m of fig.children) { set.mats.push(m.material); set.prime.push(m.geometry); }
    },
    update(S) {
      const Z = S.dz, w = Z >= WHOLE; whole.visible = on(Z) && w; if (whole.visible) whole.at(Z, px(Z)); fig.visible = on(Z) && !w; if (!fig.visible) return; fig.at(Z, px(Z));
      const c = sm(-.2, -.6, Z), a = .24 * sm(-1.15, -1.5, Z); N.uTone.value.set(1.1 * a, .35 * c, 1 - .55 * a - .175 * c); N.uWet.value.set(1 - .25 * c - .8 * a, 1 - .6 * c);   // (near, a small crisp light on it instead of a broad one, and a soft mottle)
      N.uRound.value = 1.1 * sm(-.2, -.6, Z) * (1 - sm(-1.15, -1.5, Z));   // (its light bent as on a rounder ball: the sky's reflection a narrow arc, not a broad band)
      N.uRing.value = sm(-.39, -.5, Z); N.uVes.value = .6 * sm(-.48, -.7, Z); N.uDusk.value.x = sm(-1.2, -1.5, Z);
      N.uLip.value = sm(-1.53, -1.68, Z);   // (on the flat top so thin a skin is a wide disc: it pales as the cut opens, not at once)
      N.uSkinW.value = 1 / Math.max(2.2 / 370, 7e-5 / U * Math.pow(10, L - Z));   // (the capsule, 70 um, never under two pixels; one over its width)
    },
    load(Z) { return on(Z) ? [{ family: 'wet', share: (1 - .8 * sm(-1.2, -1.7, Z)) * Math.min(.6, .12 * Math.pow(10, -.4 - Z)), over: 1.1, ops: D3.ops(fig.children[0].material).f, name: 'liver' }] : []; },
    counts(Z) { const k = on(Z) ? 0 : -1; return { draws: k < 0 ? 0 : 1, tris: k < 0 ? 0 : tris[k], points: 0, segs: 0, glass: 0, models: [{ name: NAME, px: px(Z), level: k, levels: lv, here: k >= 0 }] }; },
    // (places here are from the ball's middle, as every level's own)
    sdf: p => Math.hypot(p[0], p[1], p[2]) - Rd, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.liver, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * Rd, view); },
  });
};

// All the way in 3, the liver's cells (D3_CELLS): a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S6's own
// file takes its place at this path. Our lobule from Z -2.72 in: plates of box-shaped cells riding in the plane, a floor between, red cells as flat balls.
function* D3_CELLS(set, K, F) {
  const U = Math.pow(10, set.L) / 2, HAND = -2.72, C = PL.cell, wide = 2 * C.box[2], apart = 2 * Math.abs(C.channels[0].z), pitch = 2 * C.box[0], S0 = PL.lob.seeds[0], R = 1e-3 / Math.sqrt(3);
  const hexIn = (x, z, r) => { const a = Math.abs(x), b = Math.abs(z); return a < r * .8660 && b < r - a * .57735; };
  const geoRide = function* (m) { for (let i = 1; i < m.p.length; i += 3) m.p[i] = -m.p[i]; return yield* m.geoing(); }, top = [.40, .11, .085];
  const cell = new StMesh().prism([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [p[0] * (C.box[0] - 3e-7) / U, p[1] * (C.box[2] - 3e-7) / U]), -2.4e-5 / U, 0, { col: top, rough: .45, side: { col: [.36, .10, .08] } });
  const list = [], red = [], redDeep = [];
  for (let j = 14; j >= -14; j--) for (let i = -24; i <= 24; i++) {   // (from the seat's side on, so that a plate's pixels hide the ones behind it)
    if (i === -24 && j % 4 === 0) yield;
    const x = C.at[0] + i * pitch, z = j * apart, h = stHash(i + 31, j + 7);
    if (hexIn(x - S0[0], z - S0[1], R - 2.2e-5) && Math.hypot(x - S0[0], z - S0[1]) > 1.15e-4 && (i || j)) list.push({ p: [x / U, 0, z / U], tint: [.9 + .1 * h, .88 + .12 * stHash(j, i), .9] });
    if (Math.abs(i) < 9 && Math.abs(j) < 4) for (const k of [.2, .7]) (j < -1 || j > 1 ? redDeep : red).push({ p: [(x + pitch * (k + .2 * h)) / U, 6e-6 / U, (z + apart / 2) / U], s: 1, q: stYaw(3 * h) });
  }
  const hex = Array.from({ length: 6 }, (_, k) => [(S0[0] + (R - 1.6e-5) * Math.sin(k * Math.PI / 3)) / U, (S0[1] + (R - 1.6e-5) * Math.cos(k * Math.PI / 3)) / U]);
  const floor = new StMesh().prism(hex, -1e-6 / U, 0, { col: top, rough: .45, side: { col: [.30, .07, .06] } }), disc = new StMesh().ball([0, 0, 0], [3.9e-6 / U, 1.3e-6 / U, 3.9e-6 / U], 4, 8, { col: [.62, .05, .04], rough: .3 });
  // (the channels sink and darken as the cells are born: at the hand-over the floor is the block's own top)
  const uDeep = { value: 0 }, sink = 'uniform float uDeep; void d3Body(inout Surf s, vec3 L) { s.alb = mix(s.alb, vec3(0.24, 0.025, 0.02), uDeep); }';
  const at = (Z, u) => { u.uScale.value = Math.pow(10, set.L - Z); u.uField.value = 1e6; }, none = { value: 0 };
  const uSink = { value: 0 }, down = 'uniform float uSink; void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q) { p.y += uSink; }', deep = Z => stSm(HAND, HAND - .35, Z);
  // (one program for the three: only the floor's two numbers ever move)
  const ride = (geo, d = none, y = none) => D3.mat('wet', { geo, cut: 'ride', side: THREE.DoubleSide, crowd: true, body: sink, move: down, uniforms: { uDeep: d, uSink: y } });
  yield; const f0 = yield* geoRide(floor); yield; const floorG = yield* stCrowding(f0, [{ p: [0, 0, 0] }]); yield; const c0 = yield* geoRide(cell); yield; const plates = yield* stCrowding(c0, list); yield; const r0 = yield* geoRide(disc); yield; const reds = yield* stCrowding(r0, red); yield; const r1 = yield* geoRide(disc); yield; const redsFar = yield* stCrowding(r1, redDeep); yield;
  return stParts(set, set.L, [
    { name: 'floor', levels: [{ px: 0, geo: floorG }], mat: (l, geo) => ride(geo, uDeep, uSink), from: HAND, to: -5.8, share: Z => .4 * (1 - .8 * stSm(3.9, 4.4, -Z)), order: 8,   // (order: what lies behind is drawn last, or its pixels are paid for twice)
      set(Z, u) { at(Z, u); uDeep.value = deep(Z); uSink.value = (2.3e-5 * deep(Z) + 2e-7) / U; } },
    { name: 'plates', size: pitch / U, levels: [{ px: 7, geo: plates }], mat: (l, geo) => ride(geo), set: at, from: HAND, to: -5.8, share: Z => .4 * (1 - .8 * stSm(3.9, 4.4, -Z)), over: 1.3, born: false, order: 7 },
    { name: 'red', size: 7.8e-6 / U, levels: [{ px: 8, geo: reds }], mat: (l, geo) => ride(geo), set: at, to: -5.4, share: .05, order: 6 },
    // (the far channels' red cells: from here on they lie too deep between the plates to be seen from the seat or on a page)
    { name: 'red.far', size: 7.8e-6 / U, levels: [{ px: 8, geo: redsFar }], mat: (l, geo) => ride(geo), set: at, to: -4.76, share: .01, order: 6 },
  ], 'cells');
}

// All the way in 3, lobule: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S6's own
// file takes its place at this path. The liver's cut face: a dark floor and one hollow six-sided block a lobule, their tops riding in the plane.
SETS.lobule = function (K) {
  const Rd = PL.body.Rd, dc = PL.body.Fo[2] - PL.body.C[2], FIELD = .0128;
  // the radius (m) of the cut the plane makes in the liver's dome at Z: -1 until it reaches the dome's top
  const cutR = Z => { const h = dc + D3.u.uPlane.value * Math.pow(10, Z) / 2; return h < Rd ? Math.sqrt(Rd * Rd - h * h) : -1; };
  const HAND = -2.72;   // (Z: our own block gives way to its cells: cells.js)
  return stStand(K, 'lobule', { files: ['tissue', 'cells'], far: 'lob.far3', *parts(F, L, set) {
    const U = Math.pow(10, L) / 2, top = [.40, .11, .085], floor = [.16, .02, .02], S = PL.lob.seeds, R = 1e-3 / Math.sqrt(3), hex = r => Array.from({ length: 6 }, (_, k) => [r * Math.sin(k * Math.PI / 3), r * Math.cos(k * Math.PI / 3)]);
    // (a ride mesh keeps its depth under the plane in y, downwards: a prism's top is depth 0)
    const down = m => { for (let i = 0; i < m.p.length; i += 3) { m.p[i + 1] = -m.p[i + 1]; } return m; };
    const block = () => new StMesh().prism(hex((R - 1.6e-5) / U), -3.5e-4 / U, 0, { col: top, rough: .5, side: { col: [.30, .07, .06] } }, hex(1.1e-4 / U));
    const g = yield* new StMesh().ringing(40, 72, (j, i) => { const r = j === 0 ? 0 : j < 12 ? FIELD * j / 11 : FIELD * (j === 12 ? 1.0002 : Math.pow(.031 / FIELD, (j - 12) / 27)), a = 2 * Math.PI * i / 72; return [[r * Math.cos(a) / U, j < 12 ? 3.5e-4 / U : 0, r * Math.sin(a) / U], [0, 1, 0], { col: j < 12 ? floor : stLerp(top, floor, .16), rough: .5 }]; });
    const uCutR = { value: 0 }, body = 'uniform float uCutR; void d3Body(inout Surf s, vec3 L) { float r = dot(vP.xz, vP.xz), x = uCutR - r, k = smoothstep(0.3, 0.95, r / uCutR); d3Cov *= clamp(1.5 + x / max(fwidth(x), 1e-9), 0.0, 1.0); s.alb = mix(s.alb, vec3(0.30, 0.055, 0.045), k); s.N = mix(s.N, vec3(0.0, 1.0, 0.0), k); }';   // (a pixel past the cut's rim: the dome lies whole under it there; towards the rim they take the dome's own colour and slope, so no disc lies on it)
    const move = 'uniform float uCutR; void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q) { vec2 c = (at.xz + p.xz) * uScale; p.y *= 1.0 - smoothstep(0.3, 0.8, dot(c, c) / max(uCutR, 1e-9)); }';   // (and lie ever flatter: at the rim there is no depth to look into)
    const ride = (geo, o) => D3.mat('wet', Object.assign({ geo, cut: 'ride', body, uniforms: { uCutR }, move, side: THREE.DoubleSide }, o));
    const scale = (Z, Um) => { const s = Math.pow(10, L - Z); Um.uScale.value = s; Um.uField.value = 1e6; const R = cutR(Z) / U * s; uCutR.value = R * Math.abs(R); };
    // (from: a melt and a bit before the dome opens, .018 decades there by D3.meltW, whose table is not made in a build's turn: they are whole by then, no dark hole: what makes room never does so before what fills it has come in)
    const open = Math.log10(2 * (Rd - dc) / .4), from = open + .022, blocks = S.map((p, i) => ({ p: [p[0] / U, 0, p[1] / U], tint: [.93 + .07 * stHash(i, 1), .9 + .1 * stHash(i, 2), .9 + .1 * stHash(i, 3)], i }));
    yield; const ground = yield* g.geoing(); yield; const b0 = yield* down(block()).geoing(); yield; const rest = yield* stCrowding(b0, blocks.filter(b => b.i)); yield; const b1 = yield* down(block()).geoing(); yield; const ours = yield* stCrowding(b1, blocks.filter(b => !b.i)); yield;
    return [
      { name: 'ground', order: 9, levels: [{ px: 0, geo: ground }], mat: (l, geo) => ride(geo, { leave: true }), set: scale, from, to: -4.45, leave: [-4.25, -4.43, 19, 8], share: Z => .5 * (1 - .75 * stSm(3.4, 3.9, -Z)) },
      { name: 'blocks', size: 1e-3 / U, levels: [{ px: 8, geo: rest }], mat: (l, geo) => ride(geo, { crowd: true, leave: true }), set: scale, from, to: -4.45, leave: [-4.25, -4.43, 19, 8], share: Z => .45 * (1 - .75 * stSm(3.4, 3.9, -Z)), over: 1.3, born: false },
      { name: 'ours', size: 1e-3 / U, levels: [{ px: 8, geo: ours }], mat: (l, geo) => ride(geo, { crowd: true, leave: true }), set: scale, from, to: HAND, share: .1, born: false },
      yield* D3_CELLS(set, K, F),
    ];
  } });
};

// All the way in 3, cell (S7): inside one liver cell. A crowd of mitochondria round the dome of the nucleus, the stacked
// sheets of the rough ER on its right and far side, tubes, the Golgi stack, stored sugar, fat, and the cell's own wall and
// floor. The models are data/cell.bin (src/models/cell.mjs), in thousandths of a millimetre from the focus.
// The room goes down like a lift: from Z -4.7 on the plane sinks, and all that stands in the room sinks with it and makes way
// for the dome, which comes up through the floor (models/cell-place.mjs says how; uWay). So nothing here is cut by a shader,
// born, shrunk or let go in sight: the opened mitochondria are opened models. They come in eight bodies with the same
// triangles, so one crowd draws them all: a copy reads its body's points from a table (uForm) by the corner's own number (its aUv).
// How the room goes: what stands on the floor goes down through it, a whole body at a time, as it came up; it is under the floor
// before the floor itself goes at uGone units (D3.leave), into the haze or, before your own room, thinner towards its edge
const CELL_SINK = `
uniform highp vec3 uDrop;   // one over the square of uGone, how deep a thing goes down, the square of the floor's depth under the focus
// (e: from the focus along the floor, l: how far the thing reaches: it is under before the floor's edge has come to its far end)
float cellSink(vec2 e, float l) { float r = length(e) + l; return -uDrop.y * smoothstep(0.08, 0.70, (r * r + uDrop.z) * uDrop.x); }
`;
const CELL_WAY = CELL_SINK + `
uniform highp vec4 uWay;   // the dome's middle x, z; how far things make way for it; how far the room has gone down
void cellWay(inout vec4 at, float l) { vec2 e = at.xz - uWay.xy; float r = length(e); at.xz += e * (uWay.z * clamp((12.0 - r) * 0.2, 0.0, 1.0) / r); at.y += uWay.w; at.y += cellSink(at.xz, l); }
vec3 cellHue(float h) { return mix(vec3(0.72, 0.84, 0.98), vec3(1.22, 1.06, 0.84), h) * (0.80 + 0.36 * fract(h * 5.7)); }
`;
// (tint: r which body and how long, g how it bows to the side, b its tone; as models/cell-place.mjs, openShape)
const OPEN_MOVE = CELL_WAY + `
uniform highp sampler2D uForm; uniform highp float uCorners;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = iTint.r * 8.0, v = min(floor(k), 7.0), l = 0.90 + 0.22 * (k - v);
  highp vec2 w = vec2((floor(aUv.x * 65535.0 + 0.5) + 0.5) / uCorners, (v + 0.5) * 0.0625); vec4 a = texture(uForm, w), b = texture(uForm, w + vec2(0.0, 0.5)); p = a.xyz; n = b.xyz; vBake.x = a.w;
  vUv = (vec2(mod(v, 2.0), floor(v * 0.5)) + p.xz / vec2(2.84, 1.065) + 0.5) * vec2(0.5, 0.25);
  float c = (iTint.g - 0.5) * 0.42 / (b.w * l); p.x *= l; p.z += c * p.x * p.x; n.x = n.x / l - 2.0 * c * p.x * n.z; n = normalize(n);
  at.xz += 0.012 * sin(uT * vec2(0.7, 0.62) + 40.0 * iTint.gb); cellWay(at, b.w * l * at.w);
  vCol.rgb = aCol.rgb * aCol.rgb; if (vKind.x < 0.5) vCol.rgb *= cellHue(iTint.b);
}`;
const OPEN_BODY = `
uniform sampler2D uPic;
void d3Body(inout Surf s, vec3 L) { if (vKind.x > 2.5 && vKind.x < 3.5) { s.alb = texture(uPic, vUv).rgb; s.wet = 0.12; s.rough = 0.62; } else s.alb *= 0.90 + 0.20 * d3G.z; }`;
// (tint: r kind and length, g how much it bends, b which way about its own axis; as loafShape)
const LOAF_MOVE = CELL_WAY + `
uniform highp vec4 uKH, uKR; uniform highp vec3 uSnake; uniform highp vec4 uLess;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = iTint.r * 3.0, i = min(floor(k), 2.0), l = uLess.x + uLess.y * (k - i);
  float H = (i < 0.5 ? uKH.x : i < 1.5 ? uKH.y : uKH.z) * l, R = i < 0.5 ? uKR.x : i < 1.5 ? uKR.y : uKR.z, c = i < 0.5 ? uSnake.x : i < 1.5 ? uSnake.y : uSnake.z;
  vec3 S = vec3(H / uKH.w, R / uKR.w, R / uKR.w); p *= S; n /= S;
  float tp = 0.13 * sin(6.2831853 * (7.3 * iTint.g + 3.1 * iTint.b)) / H; p.yz *= 1.0 + tp * p.x; n.x -= tp * dot(p.yz, n.yz);   // (one end fuller than the other)
  float a = iTint.b * 6.2831853; vec2 D = vec2(cos(a), sin(a)) * iTint.g * uLess.z / (H / l); c = c / (H / l);
  p.yz += D * ((1.0 + c * p.x) * p.x * p.x); n.x -= (2.0 + 3.0 * c * p.x) * p.x * dot(D, n.yz); n = normalize(n);
  at.xyz += 0.014 * sin(uT * vec3(0.7, 0.55, 0.62) + 40.0 * iTint.gbr); cellWay(at, H * at.w);
  vCol.rgb = aCol.rgb * aCol.rgb * cellHue(fract(iTint.g * 7.3 + iTint.b * 3.1));
}`;
const LOAF_BODY = 'void d3Body(inout Surf s, vec3 L) { s.alb *= 0.86 + 0.28 * d3G.z; }';
// the floor and the wall: heights 0 the floor's, 1 the cut's. On the floor a picture: at the lid's height the room itself from
// above, further down what shades it; the dome's own shade comes with the dome
const TUB_MOVE = `
uniform highp vec2 uLow; uniform highp vec4 uWay, uBoxC; uniform highp vec2 uMode, uDisc; uniform vec3 uNuc;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  p.y = p.y < 0.0 ? uLow.x - 0.56 : mix(uLow.x, uLow.y, p.y * 12.5);
  vec2 e = p.xz - uWay.xy; float r = length(e); vUv = (p.xz - e * (uWay.z * clamp(2.4 - 2.5 * r, 0.0, 1.0) / max(r, 0.01)) - uBoxC.xy) * uBoxC.zw;   // (the picture makes way with the things)
  if (vKind.x < 0.5) {
    vBake.z = 0.3 + (r * r - uMode.y) * 11.0;   // (the dome's own shade round its foot)
    float w = clamp(uDisc.x - r * r * uDisc.y, 0.0, 0.9); vCol.rgb = mix(vCol.rgb, uNuc, w); vBake.w = (1.0 - w) * uMode.x;   // (the dome under the floor, seen through it until it is out)
  }
}`;
const TUB_BODY = `
uniform sampler2D uPic; uniform highp vec4 uWay; uniform highp vec2 uMode;
void d3Body(inout Surf s, vec3 L) {
  if (vKind.x < 0.5) {
    if (vBake.z < 0.1) discard;   // (within the dome there is no floor)
    s.alb = mix(s.alb, texture(uPic, vUv).rgb, vBake.w);
    s.ao = min(vBake.z, 1.0); s.sun = s.ao; s.thin = 1.0;
  } else s.alb *= 0.86 + 0.28 * d3G.z;
  d3Hz.y *= clamp(2.1 - dot(vP, vP) * uWay.w, 0.0, 1.0);
}`;
// what stands in the room, in the cell's own unit
const ROOM_MOVE = CELL_SINK + `
uniform highp vec4 uWay;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec2 e = p.xz - uWay.xy; float r = length(e); p.xz += e * (uWay.z * clamp(2.4 - 2.5 * r, 0.0, 1.0) / r); p.y += uWay.w; p.y += cellSink(p.xz, 0.0);
  if (vKind.x < 0.5) vBake.z *= 0.40; else if (vKind.x < 4.5) vBake.z *= 0.25;
}`;
const ROOM_BODY = `
uniform sampler2D uPic; uniform vec3 uRibo;
void d3Body(inout Surf s, vec3 L) {
  s.alb *= 0.88 + 0.24 * d3G.z;
  vec3 w = texture(uPic, vUv * 22.857).rgb;   // (a sheet's ribosomes; the sugar's fine rosettes; all else looks at the tile's first corner, where b is 1)
  if (vKind.x < 0.5) s.alb = mix(s.alb, uRibo * w.g, w.r); else s.alb *= w.b;
}`;

SETS.cell = function (K) {
  const set = K.newSet('cell'), C = PL.cell, L = ZL(DIVE_LKEY.cell), U = Math.pow(10, L) / 2, UM = 1e-6 / U, u = D3.u, lin = D3.lin;
  // (these are models/cell-place.mjs's: PLANE, FLOOR, GONE, domeR, wayOf)
  const PLANE = 2.27, DEEP = 1.6, GONE = [-5.05, -6.35, 11.5, .62], FROM = -4.06, TO = -6.35, DX = C.nucleus.at[0] * 1e6, DY = C.nucleus.at[1] * 1e6, NR = C.nucleus.r * 1e6;
  const domeR = y => Math.sqrt(Math.max(0, NR * NR - Math.pow(Math.max(0, y - DY), 2)));
  const R2 = Math.pow(domeR(.67) * UM, 2);
  const V2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), V3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const parts = [], uGone = { value: 1e4 }, uDrop = V3(0, 0, 0), uDropC = V3(0, 0, 0), uWay = V4(DX, C.nucleus.at[2] * 1e6, 0, 0), uWayF = V4(DX * UM, C.nucleus.at[2] * 1e6 * UM, 0, 0), uWayC = V4(DX * UM, C.nucleus.at[2] * 1e6 * UM, 0, 0), uLow = V2(0, 1), uFloor = { value: null }, uMode = V2(0, 0), uDisc = V2(0, 0), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // a level's eight bodies as one table: a row a body its points (and the light there), eight rows on its normals (and its half length)
  const O0 = [0, 0, 0], HALF = [0.92, 1.30, 0.66, 1.02, 1.18, 0.80, 0.96, 0.72], tables = [];
  function* table(l) {
    const n = FORMS.geo('cell.open', l).attributes.position.count, d = new Float32Array(4 * n * 16);
    for (let v = 0; v < 8; v++) {
      const g = FORMS.geo(v ? 'cell.open.' + v : 'cell.open', l), A = g.attributes, P = A.position.array, N = A.aN.array, B = A.aBake.array, [lo, size] = g.userData.box; if (A.position.count !== n) throw new Error('cell.open: body ' + v + ' has other corners');
      for (let i = 0; i < n; i++) {
        if (i % 256 === 255) yield;
        const o = 4 * (v * n + i), q = o + 32 * n; for (let k = 0; k < 3; k++) d[o + k] = lo[k] + P[3 * i + k] / 65535 * size[k]; d[o + 3] = B[4 * i] / 255;
        let x = Math.max(-1, N[2 * i] / 32767), y = Math.max(-1, N[2 * i + 1] / 32767), z = 1 - Math.abs(x) - Math.abs(y); const t = Math.max(-z, 0); x += x < 0 ? t : -t; y += y < 0 ? t : -t; const w = Math.hypot(x, y, z) || 1; d[q] = x / w; d[q + 1] = y / w; d[q + 2] = z / w; d[q + 3] = HALF[v];
      }
    }
    const t = new THREE.DataTexture(d, n, 16, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'cell bodies ' + l; t.needsUpdate = true; return { value: t };
  }
  // a copy's px at Z 0. The few round the focus, which the page comes close to, change level early, one by one (the finest from Z -5.09 to -5.13);
  // the others by how long they are from the headset's seat, the less the further off to the side, or a little from the page's.
  // (A copy is on a level's list from the first one's time on, drawn or not, so the waves are kept apart)
  const px0 = (name, long) => { const c = FORMS.crowd(name), cl = (v, a, b) => Math.min(b, Math.max(a, v)); return i => {
    if (Math.hypot(c.pos[4 * i], c.pos[4 * i + 2]) < 4.5) return 850 * Math.pow(10, -5.09 - .04 * (i * .618 % 1));
    const len = 2 * long(c.tint[4 * i] / 255) * c.pos[4 * i + 3]; let q = 0, Z = -5;
    for (let j = 0; j < 8; j++) { const w = Math.pow(10, Z) / 2 * 1e6, x = c.pos[4 * i] / w, y = c.pos[4 * i + 1] / w, z = c.pos[4 * i + 2] / w, d = Math.max(.8, Math.hypot(x, y - 1.94, z - 3.33)), k = (-(y - 1.94) * 1.94 - (z - 3.33) * 3.33) / d / 3.854, see = k > .72 ? 1 : k > .3 ? .5 + .5 * (k - .3) / .42 : .5 * cl((k + .3) / .6, 0, 1); q = len / .5e6 * 370 * 3.859 * Math.max(.8 * see / d, .6 / Math.max(.8, Math.hypot(x + 1.98, y - 2.87, z))); Z = .5 * Z + .5 * Math.log10(q / 300); }
    return q; }; };
  const every = m => { m.defines.D3_GROWN = 1; set.mats.push(m); return m; }, keep = m => { set.mats.push(m); return m; };
  const add = p => { if (p.crowd) p.g.scale.setScalar(UM); set.group.add(p.g); p.g.traverse(o => { if (o.isMesh) { o.renderOrder = p.order || 0; set.prime.push(o.geometry); } }); parts.push(p); return p; };
  const KH = [.62, .92, 1.30], KR = [.345, .40, .35];
  function* build() {
    while (tables.length < 3) { tables.push(yield* table(tables.length)); yield; }
    uFloor.value = FORMS.tex('cell.lid'); FORMS.tex('cell.ribo').wrapS = FORMS.tex('cell.ribo').wrapT = THREE.RepeatWrapping;
    const X0 = (C.at[0] - C.box[0]) / U, Z0 = (C.at[2] - C.box[2]) / U;
    const tub = FORMS.figure('cell.tub', yield* diveMats('cell.tub', l => keep(D3.mat('wet', { geo: FORMS.geo('cell.tub', l), grain: true, haze: 'pixel', move: TUB_MOVE, body: TUB_BODY, leave: true, uniforms: { uGone, uLow, uPic: uFloor, uLater: { value: FORMS.tex('cell.floor') }, uMode, uNuc: { value: lin('#a898c0') }, uDisc, uWay: uWayF, uBoxC: V4(X0, Z0, U / (2 * C.box[0]), U / (2 * C.box[2])), uGrainK: { value: 37.5 } } })))); yield;   // (uLater: no uniform of the shader's; it sends the second picture to the card with the first)
    add({ name: 'cell.tub', g: tub, size: 25, at: (Z, w) => tub.at(Z, Z > (GL.sets.lobule && GL.sets.lobule.stand ? -3.3 : FROM) || Z <= -5.86 ? 0 : w),   // (its floor has gone down by then; the lobule's stand-in has no picture of this cell: it lies there from -3.3 itself)
       share: Z => Math.min(.36, .15 * Math.pow(10, 2 * (-4.6 - Z))) * (Z < -5.75 ? .25 : Z < -5.5 ? .6 : 1), order: 5 });   // (after all that stands in it: it is the dearest here)
    const px1 = px0('cell.opens', r => { const k = r * 8, v = Math.min(7, Math.floor(k)); return HALF[v] * (.90 + .22 * (k - v)); }); yield* FORMS.sort('cell.opens', px1);
    const opens = FORMS.swarm('cell.opens', yield* diveMats('cell.opens', l => every(D3.mat('wet', { geo: FORMS.geo('cell.open', l), crowd: true, grain: 6, move: OPEN_MOVE, body: OPEN_BODY, uniforms: { uDrop, uWay, uForm: tables[l], uCorners: { value: tables[l].value.image.width }, uPic: { value: FORMS.tex('cell.faces') }, uGrainA: { value: .35 } } }))), px1); yield;
    add({ name: 'cell.opens', g: opens, size: 2.0, crowd: 'cell.open', at: Z => opens.at(Z), share: Z => Math.min(.16, .06 * Math.pow(10, 2 * (-4.6 - Z))), over: 1.3, order: 2 });
    // (the coarsest level is given itself to grow from: one program for all three)
    const far = FORMS.geo('cell.loaf', 2); if (!far.attributes.aFrom) { far.setAttribute('aFrom', far.attributes.position); far.setAttribute('aFromN', far.attributes.aN); }
    const px2 = px0('cell.loaves', r => { const k = r * 3, i = Math.min(2, Math.floor(k)); return KH[i] * (.86 + .30 * (k - i)); }); yield* FORMS.sort('cell.loaves', px2);
    const loaves = FORMS.swarm('cell.loaves', yield* diveMats('cell.loaves', l => every(D3.mat('wet', { geo: FORMS.geo('cell.loaf', l), crowd: true, grain: 6, move: LOAF_MOVE, body: LOAF_BODY, uniforms: { uDrop, uWay, uKH: V4(...KH, KH[1]), uKR: V4(...KR, KR[1]), uSnake: V3(0, .10, -.55), uLess: V4(.86, .30, .34, 0), uGrainA: { value: .35 } } }))), px2); yield;
    add({ name: 'cell.loaves', g: loaves, size: 1.8, crowd: 'cell.loaf', at: Z => loaves.at(Z), share: Z => Math.min(.12, .05 * Math.pow(10, 2 * (-4.6 - Z))), over: 1.2, order: 1 });
    const ribo = lin('#4a3f86'), room = FORMS.figure('cell.er', yield* diveMats('cell.er', l => keep(D3.mat('wet', { geo: FORMS.geo('cell.er', l), grain: true, move: ROOM_MOVE, body: ROOM_BODY, uniforms: { uDrop: uDropC, uWay: uWayC, uPic: { value: FORMS.tex('cell.ribo') }, uGrainK: { value: 18 }, uGrainA: { value: .4 }, uRibo: V3(...ribo.map(v => v * 1.75)) } }))));
    add({ name: 'cell.er', g: room, size: 9, at: (Z, w) => room.at(Z, Z > -4.35 || Z <= TO ? 0 : w), share: () => .12, over: 1.4, order: 1 });
  }
  const HX = C.box.map(v => v / U);
  return Object.assign(set, {
    L, Lkey: DIVE_LKEY.cell, child: diveChild('cell'), files: ['cell'], far: 'cell.lid', labels: [], prime: [],
    build,
    update(S, t) {
      const Z = S.dz, s = Math.pow(10, L - Z) * UM, plane = u.uCut.value / s, cut = PLANE - Math.log(1 + Math.exp(1.5 * (PLANE - .4 / s))) / 1.5, tide = (u.uLid.value - (u.uCut.value - u.uTide.value)) / s + cut - plane, way = .5 * (domeR(cut - DEEP) - domeR(PLANE - DEEP));
      const low = tide - 2.5 * (1 - sm(-5.9, -5.66, Z)) / s;   // (once it is bare the floor itself goes down, or its edge would cut across the dome)
      uGone.value = D3.leave(Z, ...GONE); { const g = uGone.value / s, h = cut - tide + 1.1; uDrop.value.set(1 / (g * g), h, tide * tide); uDropC.value.set(1 / (g * g * UM * UM), h * UM, tide * tide * UM * UM); uWayF.value.w = u.uMed.value.w * 2.2 / (uGone.value * uGone.value); }   // (its edge thins out before your own room only)
      uLow.value.set(low, plane).multiplyScalar(UM);
      uWay.value.z = way; uWay.value.w = cut - PLANE; uWayC.value.z = uWayF.value.z = way * UM; uWayC.value.w = uWay.value.w * UM;
      const d = cut - tide; uMode.value.set(d < .32 ? 1 - sm(0, .32, d) : sm(.32, 1.0, d) * .97, Math.sign(1.5 - tide) * Math.pow((tide > 1.5 ? 9 : domeR(low)) * UM, 2)); uFloor.value = FORMS.tex(d < .32 ? 'cell.lid' : 'cell.floor');
      { const m = uMode.value, k = .96 * Math.exp((DY + NR - Math.max(low, .67)) / .75) * (d < .32 ? 1 - m.x : 1); uDisc.value.set(k, k / R2); }   // (as the lid has it: the dimmer the deeper)
      for (const p of parts) p.at(Z, D3.px(O0, p.size * s));
    },
    load(Z) { return parts.filter(p => p.g.draws).map(p => { let m = null; p.g.traverse(o => { if (!m && o.isMesh && o.visible) m = o.material; }); return { family: 'wet', name: p.name, share: p.share(Z), over: p.over || 1, ops: D3.ops(m).f }; }); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, s = Math.pow(10, L - Z) * UM;
      for (const p of parts) { c.draws += p.g.draws; c.tris += p.g.tris; const w = D3.px([0, 0, 0], p.size * s), st = FORMS.stats(p.crowd || p.name), l = st.px || [12]; c.models.push({ name: p.name, px: w, level: p.g.draws ? Math.max(0, l.findIndex(q => w >= q)) : -1, levels: l.map((q, i) => ({ px: q, tris: st.tris ? st.tris[i] : 0 })), here: p.g.draws > 0 }); }
      return c;
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX[0], Math.abs(p[1]) - HX[1], Math.abs(p[2]) - HX[2]), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.cell, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * 1.13, view); },
  });
};

// All the way in 3, the nucleus (Z -4.4 to -7.5): the envelope with its pores, opened from the top by the plane, and in it the
// chromosomes, places that fill it and lie against each other, each of one chain bent every way, number 4 the pale warm one. Models: models/nucleus.mjs (a unit the
// nucleus's radius, from the focus). Look: 04-cell.md, 4 and 7; notes/S8.md.
// Only the envelope's wall has the cut's material, and of it only the band the plane is in; the rest
// is two plain ones (the envelope's, with a sieve for the nearest pores, and the chromatin's). The filling is never cut: its top goes
// down with the plane. A pore's arms are cut in the vertex shader. What lies deep under the plane is dark and not drawn.
const NUC_R = 4e-6, NUC_NM = 1 / 4000, nucBand = xr => (xr ? .07 : .36);   // (how far under the plane the wall needs the cut's material: a line of sight that enters between its skins has left them by then, sooner round you than on a page, whose camera looks down more steeply)
const nucH = Z => Math.min(.4 * Math.pow(10, Z) / 2, 2.27e-6) / NUC_R;   // (the plane over the focus, model units: PL.slab's cut)
// uH: that height; uDeep: how fast it gets dark under the plane; uDusk: how far the bed has gone into blue shade, once the beads are what you
// look at; uFine: how fine a pixel is
const NUC_U = { uH: { value: 1 }, uDeep: { value: .07 }, uDusk: { value: 0 }, uFine: { value: 1e-3 }, uMid: { value: new THREE.Vector3() }, uYarn: { value: new THREE.Vector3(0, 0, 1) } };
// The bed of chromatin (part 0; 7: a nucleolus in it; 8: a strand on it) goes down with the plane (once that is inside the wall's dome), a place by as much as it says itself
// (aCut.x: a tenth of it; none in the hollow round the focus). Where the wall stands at that height the bed ends: what lies further
// out is drawn in under its inner face, and along the wall it leaves a moat, in which the pores' baskets hang. uYarn.x: how far the
// strands have come up out of the bed (0 to 1); y: how far the DNA's own path (part 9) has grown thin round its spools
const NUC_CHROM = `attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uDusk, uFine; uniform vec3 uMid, uYarn;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vKind.z -= 2.0;
  float W = max(uBox1.x, max(uBox1.y, uBox1.z)), w = vKind.x; vBake.zw = vec2(smoothstep(0.3, 0.75, floor(vKind.z / 32.0) / 7.0), 0.0);
  if (w > 8.5) {
    vec3 c = d3Place(aFrom); float m = clamp(1.7 * uYarn.y - 0.7 * length(c) / 0.085, 0.0, 1.0); p = m > 0.999 ? c : c + (p - c) * (1.0 - 0.93 * m);
  } else {
    float r = 10.0 * W * aCut.x, R = ${((4000 - 27) / 4000).toFixed(6)} * (1.0 + W * aCut.y) - 0.02 * smoothstep(0.2, 0.36, uH), k = min(uH, 0.07); p.y += r * min(uH, 0.335) - (w > 7.5 ? 0.0065 * (1.0 - uYarn.x) : 0.0);
    vec2 X = p.xz + uMid.xz; float l = length(X), y = p.y + uMid.y, d = sqrt(max(R * R - y * y, 0.0)) - l, m = smoothstep(1.3, 0.1, d / k) * r; p.y -= 0.8 * k * m; y -= 0.8 * k * m;
    d = sqrt(max(R * R - y * y, 0.0)) - l + 0.002; if (d < 0.0) p.xz += X * (d / l);
    n = normalize(n + vec3(X.x, 0.0, X.y) / l * (2.2 * m * (1.0 - m) * step(0.0, d)));
    if (uEdge.y > 0.0) { float s = 0.0032432 / uFine, b = (uEdge.x - 1.0) / uEdge.y; p.y -= 0.40 * sqrt(b) / s * smoothstep(0.30, 1.5, dot(p, p) * s * s / b) * uDusk; }   // (in AR the far ground bends away under the near: no band of it half there behind what you look at)
  }
  // near light, far dark and blue: what lies deep is dusk, but never nothing
  float e = exp2(-max(uH - p.y, 0.0) / uDeep); vBake.xy *= mix(0.30, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.50, 0.42, 1.0), vCol.rgb, 0.25 + 0.75 * e);
  vCol.rgb *= mix(vec3(1.0), vec3(0.34, 0.32, 0.52), uDusk * step(w, 8.5));
}`;
// the envelope's pores and ribosomes (parts 3 to 6); whole pieces of the wall come through here too
const NUC_MOVE = `attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vKind.z -= 2.0;
  if (vKind.x > 3.5 && vKind.x < 4.5) at.w *= smoothstep(21.5, 32.0, ${(28 / 4000 * 370).toFixed(3)} * length(uSeat) / distance(at.xyz, uSeat * uFine * ${(370 / 1.2).toFixed(2)})) + 0.02;   // (a ribosome grows out of the wall)
  float W = max(uBox1.x, max(uBox1.y, uBox1.z)), R = aCut.x * W * at.w, w = vKind.x; vBake.w = -1.0;
  if (w > 2.5 && w < 4.5) {
    // a pore's arm or a ribosome is cut: what stands over the plane slides down along the arm onto it, and what lies further along
    // goes with it to its middle: a true section, the colour of the wall's
    vec3 c = d3Place(aFrom), C = at.xyz + d3Turn(q, c) * at.w, P = at.xyz + d3Turn(q, p) * at.w, T = d3Turn(q, d3Tan(d3Oct(aN), aBake.w)); float ty = abs(T.y), v = smoothstep(0.45, 0.80, ty); T = mix(vec3(0.0, 1.0, 0.0), T / (T.y < 0.0 ? min(T.y, -0.4) : max(T.y, 0.4)), v);
    float h = uH + aCut.y * W, up = C.y - R * sqrt(max(1.0 - ty * ty, 0.0)) - h, l = mix(0.0006, ${(14 / 4000).toFixed(6)}, v), k = 1.0 - smoothstep(l, l * 1.5, up); vBake.w = 54.0 * smoothstep(${(19 / 4000).toFixed(6)}, ${(25 / 4000).toFixed(6)}, up) - 1.0;
    P = mix(C, P, k); if (P.y > h) { P += T * max(h - P.y, ${(-20 / 4000).toFixed(6)}); P.y = h; n = d3Turn(vec4(-q.xyz, q.w), vec3(0.0, 1.0, 0.0)); vBake.xy = max(vBake.xy, vec2(0.9, 1.0)); vCol.rgb *= 0.72; }
    p = d3Turn(vec4(-q.xyz, q.w), P - at.xyz) / at.w;
  }
  if (w > 5.5 && w < 6.5 && (iTint.a < 0.9 || at.y > uH - 0.004)) p = vec3(0.0);
  vec3 P = at.xyz + d3Turn(q, p) * at.w; bool in_ = w > 1.5 && w < 2.5;
  if (w > 4.5 && w < 5.5) {   // (a dot goes under the plane as the wall does: what stands over it slides down along the wall, or its open mouth would show)
    vec3 N = d3Turn(q, vec3(0.0, 1.0, 0.0)); float t = sqrt(max(1.0 - N.y * N.y, 0.0)), up = P.y - uH + 0.0002; in_ = dot(N, at.xyz + uMid) < 0.0;
    if (at.y > uH + 0.018 * t || t < 0.15) p = vec3(0.0); else if (up > 0.0) { P -= vec3(-N.x * N.y, t * t, -N.z * N.y) * (up / (t * t)); p = d3Turn(vec4(-q.xyz, q.w), P - at.xyz) / at.w; }
  } else if (w > 2.5 && w < 6.5) vCol.rgb /= max(vec3(0.02), iTint.rgb * iTint.rgb);
  // what lies deep is dark and blue, but never nothing: the bowl is full
  float e = exp2(-max(uH - P.y, 0.0) / uDeep), f = in_ ? 0.45 : 1.0;
  vBake.xy *= mix(f, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, smoothstep(0.2, 0.7, f)));
}`;
const NUC_BODY = 'void d3Body(inout Surf s, vec3 L) { s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; }', NUC_SIEVE = 'void d3Body(inout Surf s, vec3 L) { d3Cov *= clamp(6.0 * d3G.z - vBake.w, 0.0, 1.0); s.alb *= 1.5 * d3G.w; s.ao *= 0.5 + 0.5 * d3G.z; }';
// the wall's own inside test. A place on the cut lies in the plane, so all is asked in the plane's own two directions, from the
// nucleus's middle: n, its height over the middle of the wall; q, its distance to the axis of its pore, squared. (A face
// seen through a hole belongs to another pore: the two holes in the plane nearest your eyes are asked too.) nucD: how far it is
// from the middle of the space between the membranes, squared (models/nucleus.mjs, WALL). vW.w: the wall is no true ball (wav): how
// far out it stands here. Its edge is a pixel's share (d3Fill's rule, look.js): the width of a pixel comes from the place on the plane, d3Pw
const NUC_CUTMOVE = `attribute vec3 aFrom; varying vec4 vQ, vW; uniform float uH, uDeep, uInv, uFine; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vKind.z -= 2.0;
  vec3 o = d3Place(aFrom), P = p + uMid; float y = uH - o.y, h = uH + uMid.y, w = length(P) + (vKind.x > 1.5 ? ${(23.5 / 4000).toFixed(6)} : ${(-23.5 / 4000).toFixed(6)}) * smoothstep(0.80, 1.0, abs(dot(n, P)) / length(P)); w = distance(p, o) < 0.021 ? 1.0 : w; w = 1.0 / (w * w); o += uMid;
  float f = 385.0 / (uFine * length(p / uInv - uSeat)); vQ = vec4(P.x, P.z, f, min(0.5, 1.2e-5 * f - 0.45) - 1.71e-5 * f); vW = vec4(-2.0 * o.x, -2.0 * o.z, o.x * o.x + o.z * o.z + y * y, 0.5 * w * h * h - 0.5 + 0.5 * (w - 1.0) * dot(P.xz, P.xz)); vBake.w = 4e-6 * p.y / uInv; vCol.rgb *= 1.5;
  if (vKind.x > 1.5) { float e = exp2(-max(uH - p.y, 0.0) / uDeep); vBake.xy *= mix(0.45, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, 0.62)); }
}`;
const NUC_IN = `varying vec4 vQ, vW; uniform vec3 uHoleA, uHoleB; uniform float uInv; float nucD;
float d3In(vec3 d, vec3 N) {
  vec2 p = vQ.xy + d.xz * uInv; float r = dot(p, p), n = 0.5 * r + vW.w;
  float m = max(0.019 - sqrt(r + min(min(dot(p, vW.xy) + vW.z, dot(p, uHoleA.xy) + uHoleA.z), dot(p, uHoleB.xy) + uHoleB.z)), 0.0);
  nucD = n * n + m * m; vec2 w = d3Pw * uInv; return clamp(1.0 + (3.45e-5 - nucD) / max(2.0 * (abs(n) * dot(abs(p), w) + m * max(w.x, w.y)), 1e-12), 0.0, 1.0);
}`;
// (on the cut: two thin membranes, a step lighter than the skin, and the violet space between them, darkest in its middle; far off,
// where a membrane is finer than a pixel, they are let go into it: no dashes along the rim)
const NUC_CUTBODY = `void d3Body(inout Surf s, vec3 L) {
  if (d3Cut > 0.5) { float k = max(4e3 * nucD, min(nucD * vQ.z + vQ.w, 0.80)); s.alb = vec3(k * vec2(0.54, 0.40), k); s.wet = 0.0; s.glow = vec3(0.018, 0.013, 0.034); gl_FragDepth -= vBake.w; }   // (of all the back faces that draw one place of the cut the nearest one has it)
  else s.alb *= d3G.w;
}`;
// the grain of all things in here: the look's own tiles, but number 5 the beads of a chromosome's skin, 3 the felt inside the wall, 4 a pore
// from above; w: how light a place is (2/3: as painted), z: how open. (Nothing in here wears tiles 0 and 1: they are left out, and d3Move counts two down.)
function* nucGrain() {
  const G = D3.u.uGrain.value; if (!G.isDataArrayTexture) return G;
  const M = G.image.width, N = 512, one = 4 * N * N, d = new Uint8Array(6 * one), g = G.image.data;
  // (a picture's bytes: the file's Worker has given them, or, where there is none, they are read back from it)
  const bytes = im => { if (im.data && im.width === N && im.height === N) return im.data; const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); if (im.data) { const e = document.createElement('canvas'); e.width = im.width; e.height = im.height; e.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.data), im.width, im.height), 0, 0); im = e; } x.drawImage(im, 0, 0, N, N); return x.getImageData(0, 0, N, N).data; };
  yield;   // (the look's own two, twice as fine; w and z as below)
  for (const k of [6, 7]) for (let y = 0; y < N; y++) {
    if (y % 8 === 7) yield; const b = (y + .5) * M / N - .5, j = Math.floor(b), v = b - j, J0 = 4 * M * (k * M + (j + M) % M), J1 = 4 * M * (k * M + (j + 1) % M);
    for (let x = 0; x < N; x++) {
      const a = (x + .5) * M / N - .5, i = Math.floor(a), u = a - i, i0 = 4 * ((i + M) % M), i1 = 4 * ((i + 1) % M), o = 4 * (((k - 2) * N + y) * N + x), A = (1 - u) * (1 - v), B = u * (1 - v), C = (1 - u) * v, D = u * v;
      for (let e = 0; e < 3; e++) d[o + e] = g[J0 + i0 + e] * A + g[J0 + i1 + e] * B + g[J1 + i0 + e] * C + g[J1 + i1 + e] * D;
      d[o + 3] = Math.round((.8 * 255 + .4 * d[o + 2]) / 1.5); d[o + 2] = 255;
    }
  }
  for (const [k, name] of [[2, 'nuc.chain.nrm'], [4, 'nuc.dot.nrm'], [5, 'nuc.strand.nrm'], [3, 'nuc.felt.nrm']]) {
    yield; const p = bytes(FORMS.tex(name).image), o = (k - 2) * one; yield;
    for (let i = 0; i < one; i += 4) { if (i % 32768 === 0) yield; d[o + i] = 255 - p[i]; d[o + i + 1] = p[i + 1]; const b = p[i + 2]; d[o + i + 2] = k === 4 ? 255 : b; d[o + i + 3] = k === 4 ? b : k === 2 || k === 5 ? Math.round(255 * (.30 + .95 * b / 255) / 1.5) : Math.round((.62 * 255 + .70 * b) / 1.5); }
  }
  const t = new THREE.DataArrayTexture(d, N, N, 6); for (const k of ['format', 'type', 'wrapS', 'wrapT', 'minFilter', 'magFilter', 'generateMipmaps']) t[k] = G[k]; t.anisotropy = 4; t.name = 'nucleus grain'; t.needsUpdate = true; return t;
}
// where your eyes are, model units from the focus (u: a view unit): round you the seat, on a page the camera with its slow turn
const nucEye = (xr, Z, u, out) => { const a = -diveAz(Z) * Math.PI / 180, c = 3.5 * Math.cos(55 * Math.PI / 180); out[0] = xr ? 0 : c * Math.sin(a) * u; out[1] = (xr ? DNA_SEAT[1] : 3.5 * Math.sin(55 * Math.PI / 180)) * u; out[2] = (xr ? DNA_SEAT[2] : c * Math.cos(a)) * u; return out; };
// a few copies out of many: the card is given only those there now. For every step of the fall (NUC_STEP decades) their list is
// made at the load, all lists one behind the other in the same arrays, and a step's geometry reads its own part: nothing is
// written again on the way. A copy's level changes where a step begins, so a list ends with those whose time ran out there: they are drawn
// for D3.meltW(Z) more, while the next level comes in over them (look.js, "a change of level")
const NUC_STEP = .12;
function* nucRun(name, src, items, at, mat, order) {
  const n = items.length, tris = src.userData.tris, L = [], G = []; if (!n) return null; let top = -99, end = 99; for (const e of items) { top = Math.max(top, e[1]); end = Math.min(end, e[2]); }
  const N = Math.ceil((top - end) / NUC_STEP) + 1, from = [], past = []; for (let b = 0; b < N; b++) { const m = top - (b + .5) * NUC_STEP, h = m + NUC_STEP; from.push(L.length); for (const e of items) if (e[1] >= m && e[2] <= m) L.push(e); past.push(L.length - from[b]); for (const e of items) if (e[2] > m && e[1] >= h && e[2] <= h) L.push(e); yield; } from.push(L.length); if (!L.length) return null;
  const A = {}; for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * L.length); for (let j = 0; j < L.length; j++) { if (j % 256 === 255) yield; a.set(fn(L[j][0], L[j]), w * j); } A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
  for (let b = 0; b < N; b++) { if (b % 4 === 3) yield; const g = new THREE.InstancedBufferGeometry(); g.name = `${name} ${b}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], from[b] * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = from[b + 1] - from[b]; G.push(g); }
  yield; const q = new THREE.Mesh(G[0], mat(G[0])); q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  return { q, G, n, tris, has: (i, Z) => { const b = Math.floor((top - Z) / NUC_STEP); return b >= 0 && b < N && L.slice(from[b], from[b] + past[b]).some(e => e[0] === i); }, mid: Z => top - (Math.floor((top - Z) / NUC_STEP) + .5) * NUC_STEP, at(Z) {
    const b = Math.floor((top - Z) / NUC_STEP), on = top - b * NUC_STEP - Z < D3.meltW(Z), c = b < 0 || b >= N ? 0 : on ? from[b + 1] - from[b] : past[b];
    q.visible = c > 0; if (c) { q.geometry = G[b]; G[b].instanceCount = c; D3.melting(q.material, on); }
  } };
}
const NUC_LOAD = {
  cut: Object.assign([[0, .02, .03, .07, .11, .18, .27, .36, .38, .37, .36, .33, .30, .28, .26, .24, .24, .26, .25, .26, .28, .20, .12, .09, .04, 0, 0], [0, .03, .05, .13, .27, .38, .45, .56, .57, .62, .66, .46, .33, .28, .33, .33, .36, .26, .25, .26, .28, .23, .18, .14, .14, 0, 0]], { z: -5.1 }),
  skin: Object.assign([[0, .01, .01, .02, .02, .03, .03, .05, .08, .13, .21, .19, .18, .15, .12, .12, .10, .09, .07, .07, .08, .06, .05, .04, .03, .03, .02, .01, .01, 0, 0, 0, 0], [.01, .01, .01, .02, .02, .03, .04, .06, .10, .15, .22, .21, .20, .17, .14, .14, .11, .10, .08, .08, .09, .06, .05, .04, .03, .03, .02, .01, .01, 0, 0, 0, 0]], { z: -4.5 }),
  bed: Object.assign([[0, 0, 0, 0, 0, 0, .01, .02, .03, .05, .08, .13, .17, .22, .28, .30, .34, .38, .42, .46, .48, .54, .56, .58, .61, .63, .64, .61, .54, .44, .35, .20, 0], [0, 0, 0, 0, 0, 0, .01, .02, .03, .05, .09, .15, .19, .25, .31, .34, .39, .43, .48, .52, .56, .59, .61, .62, .64, .66, .67, .62, .55, .44, .35, .20, 0]], { z: -4.5 }),
};
SETS.nucleus = function (K) {
  const set = K.newSet('nucleus'), Lkey = DIVE_LKEY.nucleus, L = ZL(Lkey), INV = { value: 1 }, GRAIN = { value: 1.2 };
  let P = [], cutM = null;
  // a mesh of the file as a crowd of one, so that all share one program; its patches of 32 lie from the top down: lo, hi, their
  // lowest and highest corner (of the part each belongs to)
  const one = g => { const o = new THREE.InstancedBufferGeometry(); o.index = g.index; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); const put = (k, a, w, n) => o.setAttribute(k, new THREE.InstancedBufferAttribute(a, w, n)); put('iPos', new Float32Array([0, 0, 0, 1]), 4); put('iQuat', new Int16Array([0, 0, 0, 32767]), 4, true); put('iTint', new Uint8Array([255, 255, 255, 255]), 4, true); put('iWin', new Float32Array([99, -99]), 2); o.instanceCount = 1; o.userData = Object.assign({}, g.userData); o.boundingSphere = g.boundingSphere; return o; };
  // where its patches of 32 triangles lie: from the top down, as the file has them (lo, hi: the lowest and the highest corner, of the
  // part each belongs to; both only fall), and a second list of the same ones from the focus out (near: how far each begins)
  const heights = function* (g) {
    const I = g.index.array, A = g.attributes, [b0, b1] = g.userData.box, W = Math.max(...b1), at = (a, i, k) => { const v = a.array[3 * i + k]; return b0[k] + (a.normalized ? v / 65535 : v) * b1[k]; }, n = Math.ceil(I.length / 96), lo = new Float32Array(n), hi = new Float32Array(n), d = new Float32Array(n), far = new Float32Array(n), own = new Float32Array(3 * n);
    for (let c = 0; c < n; c++) { if (c % 32 === 31) yield; let a = 9, b = -9, e = 9, x = 0; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) { const v = I[i], R = A.aCut ? A.aCut.array[2 * v] / 32767 * W : 0, m = at(R > 0 ? A.aFrom : A.position, v, 1); a = Math.min(a, m - R); b = Math.max(b, m + R); const q = Math.hypot(at(A.position, v, 0), at(A.position, v, 1), at(A.position, v, 2)); e = Math.min(e, q); x = Math.max(x, q); } far[c] = x; lo[c] = own[3 * c] = a; hi[c] = own[3 * c + 1] = b; d[c] = own[3 * c + 2] = e; }
    yield; for (let c = 1; c < n; c++) lo[c] = Math.min(lo[c], lo[c - 1]); for (let c = n - 2; c >= 0; c--) hi[c] = Math.max(hi[c], hi[c + 1]);
    const gone = c => far[c] < .054, O = Array.from({ length: n - 1 }, (_, i) => i).sort((p, q) => gone(q) - gone(p) || d[p] - d[q]), past = O.filter(gone).length, J = new I.constructor(96 * (n - 1)), near = Float32Array.from(O, (i, k) => (k < past ? 0 : d[i])); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k));   // (the last patch, a short one and the lowest of all, is left out)
    return { n, lo, hi, own, all: I.length, near, past, index: new THREE.BufferAttribute(J, 1) };
  };
  const first = (a, n, h) => { let l = 0, r = n; while (l < r) { const m = (l + r) >> 1; if (a[m] < h) r = m; else l = m + 1; } return l; };   // (of a falling list, the first under h)
  const within = (a, r) => { let l = 0, q = a.length; while (l < q) { const m = (l + q) >> 1; if (a[m] <= r) l = m + 1; else q = m; } return l; };
  const outward = (g, H) => { const o = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(H.index); o.instanceCount = 1; o.userData = g.userData; o.boundingSphere = g.boundingSphere; return o; };
  const mesh = (name, geo, mat, order) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; m.visible = false; m.renderOrder = order; set.group.add(m); set.mats.push(m.material); set.prime.push(geo); return m; };
  // the one plain material (its two uniforms by thing: how large its grain is, how deep)
  // (D3_GROWN: a copy does not grow in, it comes in over the level before it)
  const grown = m => { m.defines.D3_GROWN = 1; return m; };
  let grain = null; const plain = (geo, k, deep, sieve) => grown(D3.mat('dry', { geo, soft: !!sieve, gloss: true, crowd: true, morph: false, grain: true, grainUv: true, move: NUC_MOVE, body: sieve ? NUC_SIEVE : NUC_BODY, uniforms: { ...NUC_U, uGrain: { value: grain }, uGrainK: { value: k }, uGrainA: { value: deep } } }));
  const chrom = (geo, k, deep) => D3.mat('dry', { geo, crowd: true, morph: false, grain: true, grainUv: true, move: NUC_CHROM, body: NUC_BODY, uniforms: { ...NUC_U, uGrain: { value: grain }, uGrainK: { value: k }, uGrainA: typeof deep === 'number' ? { value: deep } : deep } });
  const range = (m, a, b) => { m.visible = b > a; if (b > a) m.geometry.setDrawRange(a, b - a); };
  // what is drawn: between the plane and the dark (from the top down), or all this side of the haze (from the focus out),
  // whichever is less
  const HAZE = 14.2, reach = Z => HAZE * Math.pow(10, Z) / 2 / NUC_R;
  // a mesh of chromatin, its patches of 32 triangles from the focus out: those are drawn that lie this side of the haze, and a third further (it is
  // measured from your seat, and in AR a patch that ends before the haze does shows its corners)
  const bed = function* (name, from, to, k, deep, order) {
    const src = FORMS.geo(name), g = one(src), I = src.index.array, A = src.attributes.position, [b0, b1] = src.userData.box, at = (i, k) => b0[k] + (A.normalized ? A.array[3 * i + k] / 65535 : A.array[3 * i + k]) * b1[k], n = Math.ceil(I.length / 96), near = new Float32Array(n);
    for (let c = 0; c < n; c++) { if (c % 32 === 31) yield; let e = 9; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) e = Math.min(e, Math.hypot(at(I[i], 0), at(I[i], 1), at(I[i], 2))); near[c] = e; }
    yield; const O = Array.from({ length: n - (I.length % 96 ? 1 : 0) }, (_, i) => i).sort((p, q) => near[p] - near[q]), J = new I.constructor(96 * O.length), N = Float32Array.from(O, c => near[c]); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k)); g.setIndex(new THREE.BufferAttribute(J, 1)); yield;
    const m = mesh(name, g, chrom(g, k, deep), order); let live = 0;
    return { name, m, at(Z) { const c = Z > from || Z <= to ? 0 : 96 * within(N, 1.35 * reach(Z)); range(m, 0, c); live = c / 3; }, counts: () => ({ draws: live ? 1 : 0, tris: live }), hide() { m.visible = false; live = 0; } };
  };
  // the wall's patches once few of them are left: a list for every .08 decades, first those the plane is in (or nearly), then those
  // wholly under it; none that lies over it or behind the haze. All lists in one index: only the range drawn moves
  const steps = function* (u, H) {
    const I = u.index.array, D = .08, top = -5.9, L = [], at = [[], []]; for (const xr of [1, 0]) for (let Z = top; Z > -7.7; Z -= D) { yield; const h0 = nucH(Z), h1 = nucH(Z - D), r = reach(Z), A = [], B = []; for (let c = 0; c < H.n; c++) if (H.own[3 * c] < h0 && H.own[3 * c + 2] < r) (H.own[3 * c + 1] > h1 - nucBand(xr) ? A : B).push(c); const q = [L.length * 96]; L.push(...A); q.push(L.length * 96); L.push(...B); q.push(L.length * 96); at[xr].push(q); }
    const J = new I.constructor(96 * L.length); for (let k = 0; k < L.length; k++) { if (k % 512 === 511) yield; const c = L[k]; J.set(I.subarray(96 * c, Math.min(I.length, 96 * c + 96)), 96 * k); } H = Object.assign({}, H, { index: new THREE.BufferAttribute(J, 1) });
    return { top, g: outward(u, H), w: outward(u, H), at: Z => at[DIVE.xr ? 1 : 0][Math.min(at[0].length - 1, Math.max(0, Math.floor((top - Z) / D)))] };
  };
  const wall = function* () {
    const src = FORMS.geo('nuc.shell'), H = yield* heights(src), g = one(src), u = one(src), W = yield* steps(u, H), whole = mesh('nuc.shell', g, plain(g, 88, .34), 3), F = set.F; let live = [0, 0]; set.prime.push(W.g, W.w);
    const HOLES = [0, 1].map(() => new THREE.Vector3()), best = new Float64Array(2), A = FORMS.anchor('nuc.holes'), E = [0, 0, 0], hole = (Z, h) => {
      nucEye(!!DIVE.xr, Z, Math.pow(10, Z) / 2 / NUC_R, E); best.fill(1e9); for (const v of HOLES) v.set(0, 0, 9);
      for (let i = 0; i < A.length; i += 3) if (Math.abs(A[i + 1] - h) < .019) { const d = (A[i] - E[0]) ** 2 + (A[i + 1] - E[1]) ** 2 + (A[i + 2] - E[2]) ** 2; for (let k = 0; k < 2; k++) if (d < best[k]) { for (let j = 1; j > k; j--) { best[j] = best[j - 1]; HOLES[j].copy(HOLES[j - 1]); } best[k] = d; const x = A[i] + F[0], z = A[i + 2] + F[2]; HOLES[k].set(-2 * x, -2 * z, x * x + z * z + (h - A[i + 1]) ** 2); break; } }
    };
    yield; cutM = D3.mat('dry', { geo: u, gloss: true, morph: false, crowd: true, grain: true, grainUv: true, cut: 'cap', inside: NUC_IN, move: NUC_CUTMOVE, body: NUC_CUTBODY, uniforms: { ...NUC_U, uInv: INV, uHoleA: { value: HOLES[0] }, uHoleB: { value: HOLES[1] }, uHollow: { value: new THREE.Vector2(1, 1) }, uGrain: { value: grain }, uGrainK: { value: 88 }, uGrainA: { value: .34 } } });
    const cut = mesh('nuc.shell cut', u, cutM, 4);
    return {
      at(Z, h) {
        hole(Z, h); const a = 96 * first(H.lo, H.n, h), b = Math.max(a, 96 * first(H.hi, H.n, h - nucBand(DIVE.xr)));
        if (H.hi[0] < h) { whole.geometry = g; range(cut, 0, 0); range(whole, 0, H.all); live = [0, H.all / 3]; } else if (Z < W.top) { const q = W.at(Z); cut.geometry = W.g; whole.geometry = W.w; range(cut, q[0], q[1]); range(whole, q[1], q[2]); live = [(q[1] - q[0]) / 3, (q[2] - q[1]) / 3]; } else { cut.geometry = u; whole.geometry = g; range(cut, a, b); range(whole, b, H.all); live = [(b - a) / 3, (H.all - b) / 3]; }
      },
      m: whole, counts: () => ({ draws: (live[0] > 0) + (live[1] > 0), tris: live[0] + live[1] }), hide() { cut.visible = whole.visible = false; live = [0, 0]; },
    };
  };
  // pores and ribosomes: each copy at the level its width on the screen asks for (dnaRun, dnaFrom: sets/chromatin.js), while it
  // is over the haze; of the pores also a dot on the inner face
  const many = function* (name, size, px, inner) {
    const c = FORMS.crowd(name), R = [], q = new THREE.Quaternion(), X = new THREE.Quaternion(1, 0, 0, 0);
    // for each of the two ways of looking (round you; a page's slow turn): per level the first and the last Z it is that wide, not
    // yet passed by the plane, this side of the haze and turned your way; dots and rings also on the inner face
    // (IN: the inner side, whose basket is thin and hangs towards you, takes its levels at this part of their size)
    const SIZE = size / 4000, E = [0, 0, 0], IN = [.7, .5, 1.15, 1, 4];
    // I[level]: [[copy (+ c.n: its inner side), from, to], ..]
    const runs = function* (xr) {
      const I = px.map(() => []), last = new Map(), D = NUC_STEP, put = (l, id, Z) => { const k = 65536 * l + id, r = last.get(k), a = px[l] < 5 ? D * .75 : D / 2; if (r && r[2] < Z + D) r[2] = Z - a; else { const e = [id, Z + a, Z - a]; last.set(k, e); I[l].push(e); } }, F = set.F;
      // (a list holds for a whole step: what the plane has not passed at its beginning, what it comes near by its end)
      for (let Z = -4.3; Z > -7.5; Z -= D) {
        yield; const u = Math.pow(10, Z) / 2 / NUC_R, h = nucH(Z), h0 = nucH(Z + D / 2), h1 = nucH(Z - D / 2), e = nucEye(xr, Z, u, E), reach = 12.5 * u, wide = SIZE * 370 * (xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5);
        for (let i = 0; i < c.n; i++) {
          if (i % 1024 === 1023) yield; const x = c.pos[4 * i], y = c.pos[4 * i + 1], z = c.pos[4 * i + 2]; if (y - SIZE * .7 > h0 || x * x + y * y + z * z > reach * reach) continue;
          const d0 = e[0] - x, d1 = e[1] - y, d2 = e[2] - z, P = wide / Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2), f = (x + F[0]) * d0 + (y + F[1]) * d1 + (z + F[2]) * d2;
          let a = 9; if (f > -.13 * Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2) || (inner ? P >= 62 && y > h1 - .03 : y > h1 - .012)) {   // (what stands out of the wall shows over its edge, and at the cut the outer half too)
            a = px.findIndex(t => P >= t); if (a < 0) a = 9; } let b = 9; if (inner && f < .008) { b = px.findIndex((t, j) => P >= t * IN[j]); if (b < 0) b = 9; }
          if (Math.min(a, b) < 2) put(Math.min(a, b), i, Z); else { if (a < 9) put(a, i, Z); if (b < 9) put(b, i + c.n, Z); }
        }
      } return I;
    };
    const turned = i => q.set(c.quat[4 * i], c.quat[4 * i + 1], c.quat[4 * i + 2], c.quat[4 * i + 3]).normalize(), wide = !(c.quat instanceof Float32Array) ? 32767 : 1;
    const arrays = { iPos: [4, i => (i < c.n ? c.pos.subarray(4 * i, 4 * i + 4) : [c.pos[4 * (i - c.n)], c.pos[4 * (i - c.n) + 1], c.pos[4 * (i - c.n) + 2], 1])], iQuat: [4, i => (i < c.n ? c.quat.subarray(4 * i, 4 * i + 4) : turned(i - c.n).multiply(X).toArray().map(x => Math.round(x * wide))), c.quat.constructor, wide > 1], iTint: [4, i => { const t = c.tint.subarray(4 * (i % c.n), 4 * (i % c.n) + 4); return i < c.n ? t : [t[0] * .90, t[1] * .90, t[2] * .92, t[3]]; }, c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]] };
    for (const xr of [true, false]) {
      const J = yield* runs(xr);
      for (const [l, w] of px.entries()) {
        const few = w >= 5; for (const [I, src, tag] of inner && l === 2 ? [[J[l].filter(e => e[0] < c.n), FORMS.geo(c.of, l), ''], [J[l].filter(e => e[0] >= c.n), FORMS.geo(c.of + '.in'), ' in']] : [[J[l], FORMS.geo(c.of, l), '']]) {
          yield; const r = yield* (few ? nucRun : dnaRun)(`${name} ${l}${tag}${xr ? '' : ' page'}`, src, I, arrays, g => plain(g, w < 20 ? 1 : 128, w < 20 ? 1 : .3, w > 200), 1 + .01 * (px.length - l)); if (r) { r.xr = xr; r.l = l; r.tag = tag; R.push(r); set.group.add(r.q); set.mats.push(r.q.material); set.prime.push(...r.G); }
        }
      }
    }
    // for the tests: the copy nearest the way down, at its width in the middle of the step its level was chosen for (each copy has a
    // level of its own, by the side of it that is seen)
    let hero = 0; for (let i = 1, d = 9; i < c.n; i++) { const e = Math.hypot(c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]); if (e < d) { d = e; hero = i; } }
    const models = Z => {
      const now = R.filter(r => r.xr === !!DIVE.xr && px[r.l] >= 5 && !r.tag), on = now.find(r => r.has(hero, Z)); if (!on) return [];
      const z = on.mid(Z), e = nucEye(!!DIVE.xr, z, Math.pow(10, z) / 2 / NUC_R, E), P = SIZE * 370 * (DIVE.xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5) / Math.hypot(e[0] - c.pos[4 * hero], e[1] - c.pos[4 * hero + 1], e[2] - c.pos[4 * hero + 2]);
      const f = [0, 1, 2].reduce((t, k) => t + (c.pos[4 * hero + k] + set.F[k]) * (e[k] - c.pos[4 * hero + k]), 0);
      return [{ name: c.of, px: P, level: on.l, sooner: inner && f < .008 ? IN : undefined, levels: px.map((w, l) => ({ px: w, tris: FORMS.geo(c.of, l).userData.tris })), here: true }];
    };
    return { at(Z) { for (const r of R) if (r.xr === !!DIVE.xr) r.at(Z); else r.q.visible = false; }, counts: () => Object.assign(dnaSum(R), { models }) , hide() { for (const r of R) r.q.visible = false; }, R };
  };
  const OFF = -7.62, FROM = -4.2, ease = (Z, a, b) => { const x = Math.min(1, Math.max(0, (a - Z) / (a - b))); return x * x * (3 - 2 * x); };
  return Object.assign(set, {
    L, Lkey, child: diveChild('nucleus'), files: ['nucleus'], far: null, prime: [], labels: [], mats: [],
    *build() {
      grain = yield* nucGrain(); NUC_U.uMid.value.set(...set.F); yield;
      P = []; for (const make of [bed('nuc.bed', -5.09, OFF, 64, GRAIN, 2), bed('nuc.yarn', -5.45, OFF, 64, .9, 1), bed('nuc.path', -5.6, -6.4, 64, .9, 1), wall(), many('nuc.pores', 105, [520, 260, 62, 13, 1.5], true), many('nuc.ribos', 28, [23])]) { P.push(yield* make); yield; }
    },
    update(S) {
      const Z = S.dz, h = nucH(Z), s = Math.pow(10, L - Z);
      NUC_U.uH.value = h; NUC_U.uDusk.value = ease(Z, -6.2, -6.85); GRAIN.value = 1.2 - .7 * NUC_U.uDusk.value; NUC_U.uDeep.value = .06 + .3 * h; INV.value = 1 / s; NUC_U.uFine.value = 1.2 / (370 * s);
      NUC_U.uYarn.value.set(ease(Z, -5.45, -5.8), Math.min(1, Math.max(0, (-6.02 - Z) / .36)), 1); P[2].m.quaternion.setFromAxisAngle(_dnaUp, dnaYaw() * Math.PI / 180);
      for (const p of P) if (Z > FROM || Z <= OFF) p.hide(); else p.at(Z, h);
    },
    // round you, all counted in pictures of 150 x 157 at every .1 decades: the wall's cut band (every triangle, hidden ones too: a
    // cut thing hides nothing early) and the rest as the depth lets it through; what shows of each, and how often it is drawn
    load(Z) {
      const at = (T, k) => { const x = Math.min(T[0].length - 1.001, Math.max(0, (T.z - Z) * 10)), i = Math.floor(x); return T[k][i] + (T[k][i + 1] - T[k][i]) * (x - i); };
      return [['cap', NUC_LOAD.cut, cutM], ['none', NUC_LOAD.skin, P[3].m.material], ['none', NUC_LOAD.bed, P[0].m.material]].map(([cut, T, m], i) => { const share = Math.max(0, at(T, 0)), all = Math.max(0, at(T, 1)); return Object.assign({ family: 'dry', name: ['nuc.shell cut', 'nuc.shell', 'nuc.bed'][i], share, over: share > 1e-3 ? all / share : 1, ops: D3.ops(m).f }, i ? null : { cut }); }).filter(r => r.share > 0);
    },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of P) { const q = p.counts(); c.draws += q.draws; c.tris += q.tris; if (q.models) c.models.push(...q.models(Z)); } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.nucleus, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};

// All the way in 3, chromatin (Z -6 to -8.4): beads on a string. The tangle of spools and thread round the start of the albumin
// gene, the bare stretch between two spools, and the reader further along; the helix itself is helix.js. The models and every
// place come from data/dna.bin (models/dna.mjs), nanometres from the focus. Look: 04-cell.md, 5 and 7; notes/S9.md.

// ---- what both files of the DNA share --------------------------------------------------------------------------------------
// one surface for spool, thread, reader and helix. aKind.x: 0 and 1 round parts, 2 the letters, 3 their bonds, 9 the thread.
// Nothing here is cut: the tangle is woven under the plane, so that the bare stretch stands highest (models/dna.mjs).
// uNm: nanometres to a view unit. uStage: what the light rests on, the bare stretch: how much of its length (0..1), from how far off (nm)
// the blue shade begins, where it is full, how deep it is. uBack: how much cooler and darker the far strand and its letters stand than
// the near ones. uGone: how what is not the bare stretch is let go (D3.leave, DNA_OUT). A material's own: uDim how much of the shade it
// takes, uSpelt 0 where the letters' colours come with the copy
const DNA_LOOK = { uNm: { value: 1 }, uStage: { value: new THREE.Vector4(1, 14, 44, 0) }, uOver: { value: 0 }, uBack: { value: 0 } }, DNA_GONE = { value: 1e4 }, DNA_ENDS = { value: 1e4 }, DNA_READ = { value: 1e4 };
// everything but the bare stretch goes outside in, over these Z and radii (units), and is not drawn past DNA_END; then the far ends of the stretch itself. The reader and the thread it holds go a little sooner: the copy and the loop reach towards you
const DNA_OUT = [-7.77, -8.27, 15, 2.6], DNA_TIPS = [-8.0, -8.32, 16, 7.5], DNA_SHUT = [-7.86, -8.17, 11, 1.2], DNA_END = -8.275;
const DNA_HEAD = `uniform float uNm, uDim, uSpelt, uOver, uBack; uniform vec4 uStage;
float dnaOff(vec3 p, float l) { vec3 a = vec3(-38.0, -12.6, 0.0) * l, d = vec3(17.0, -2.5, 0.0) * l - a; return distance(p, a + d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }
// (the tangle breathes, under half a nanometre; the bare stretch and its two spools stand still)
vec3 dnaSway(vec3 p) { return 0.27 * smoothstep(17.0, 46.0, dnaOff(p, 1.0)) * sin(uT * vec3(0.52, 0.43, 0.47) + vec3(p.y * 0.031 + p.z * 0.02, p.x * 0.028 + 1.0, p.x * 0.02 + p.y * 0.026 + 2.0)); }
// P in nanometres. What lies off the stage goes into blue shade; at the very end it goes over into what stands behind it (vBake.z, beside
// the haze: none in AR, where that is your room), and one lit helix is left
// aside: a piece of thread that is not the bare stretch stands in the shade wherever it is (0..1)
void dnaShade(vec3 P, float aside) {
  float o = max(smoothstep(uStage.y, uStage.z, dnaOff(P, uStage.x)), aside), k = o * uStage.w * uDim; vCol.rgb = mix(vCol.rgb, 0.36 * vCol.rgb + dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.13, 0.20, 0.52), k); vBake.xy *= 1.0 - 0.45 * k;
  vBake.z = uMed.w > 0.5 ? 0.0 : o * uOver;
}
`;
const DNA_MOVES = `${DNA_HEAD}
#ifdef DNA_RUNG
attribute vec4 iB; attribute vec2 iC;
#endif
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
#ifdef DNA_RUNG
  // (a link's far end bent onto the place where the neighbour's own link begins: helix.js)
  float u = 2.0 * vUv.x - 1.0; vec3 c = u > 0.0 ? iB.xyz : vec3(iB.w, iC), h = floor(c / 4096.0), l = c - 4096.0 * h, t = vec3(h.x, l.x, h.y) / 4096.0 - 0.5, e = vec3(l.y, h.z, l.z) / 4096.0 - 0.5; p += abs(u) * (cross(t, p) + e); n = normalize(n + abs(u) * cross(t, n));
#endif
#ifdef DNA_RUNG
  // (what lies behind the helix's own axis, as you look at it, in cool shade: the near strand stands out before the far one)
  { mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 v = normalize(((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz) * M);
    float g = uBack * smoothstep(-0.35, 0.85, -dot(v, d3Turn(q, p))); vCol.rgb *= mix(vec3(1.0), vec3(0.17, 0.24, 0.50), g); vBake.y *= 1.0 - 0.6 * g; vKind.y *= 1.0 - 0.6 * g; }
#endif
  if (vKind.x > 1.5 && vKind.x < 2.5) vCol.rgb = mix(vec3(0.38, 0.30, 0.28), vCol.rgb, max(uSpelt, smoothstep(0.0, 0.2, iWin.x - uZ)));
  at.xyz += dnaSway(at.xyz); dnaShade(at.xyz + d3Turn(q, p) * at.w, 0.0);
}`;
const dnaMat = (geo, own, defines) => { const m = D3.mat('lacquer', { geo, crowd: true, grain: true, leave: true, move: own.move || DNA_MOVES, uniforms: { ...DNA_LOOK, uGone: own.gone || DNA_GONE, uGrainK: { value: 1.1 }, uGrainA: { value: .08 }, uDim: { value: own.dim === undefined ? 1 : own.dim }, uSpelt: { value: own.spelt === undefined ? 1 : own.spelt } } }); for (const k of defines || []) m.defines[k] = 1;
  // (a surface goes over into what stands behind it by the haze or by dnaShade, whichever is more; nothing here glows)
  const put = (a, b) => { if (!m.fragmentShader.includes(a)) throw new Error('dive3 chromatin: look.js writes its pixels another way now: ' + a); m.fragmentShader = m.fragmentShader.replace(a, b); };
  put('mix(c, vFar.rgb, d3Hz.x)', 'mix(c, vFar.rgb, max(d3Hz.x, vBake.z))'); put(' + uRim * (e * s.ao) + s.glow', ' + uRim * (e * s.ao)'); return m; };
// On a page the view has turned by 111 to 126 degrees when the DNA comes: the bare stretch would lie end on. So on a page the whole
// scene stands turned back by one fixed angle about the focus, and the stretch lies across the picture as it does round you
// (turned so, the tangle still lies inside the nucleus). What shows it from afar, the tile chrom.far, takes the same angle there
const DNA_YAW = 8 * -15.2, dnaYaw = () => (DIVE.xr ? 0 : DNA_YAW);   // degrees; diveAz(-7.9) turned back
const _dnaQ = new THREE.Quaternion(), _dnaUp = new THREE.Vector3(0, 1, 0);
// how wide (px, as D3.px counts them round you) a thing of `size` at p is at Z, both in nm; and the Z it first is that wide at
const DNA_SEAT = [0, .7 / .36, 1.2 / .36], dnaUnit = Z => Math.pow(10, Z) / 2e-9;   // (a view unit in nm)
const dnaPx = (p, size, Z) => { const u = dnaUnit(Z); return size / u * 370 * Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) / Math.max(1e-3, Math.hypot(p[0] / u, p[1] / u - DNA_SEAT[1], p[2] / u - DNA_SEAT[2])); };
function dnaFrom(p, size, px, top = -5.4, end = -8.45) {
  if (dnaPx(p, size, top) >= px) return top; let a = top, b = null;
  for (let Z = top; Z > end; Z -= .05) if (dnaPx(p, size, Z - .05) >= px) { a = Z; b = Z - .05; break; }
  if (b === null) return -99; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (dnaPx(p, size, m) >= px) b = m; else a = m; } return b;
}
// when it is let go: the haze has closed over it, or it lies behind you
const DNA_FAR = 13.1, dnaTill = (p, r, how = DNA_OUT) => {
  const d = Math.hypot(...p) - r, far = Math.log10(2e-9 * Math.max(1, d) / DNA_FAR), back = p[2] > r ? Math.log10(2e-9 * (p[2] - r) / 3.4) : -99;
  let a = how[0], b = how[1]; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (D3.leave(m, ...how) * dnaUnit(m) < d) b = m; else a = m; } return Math.max(far, back, D3.leave(how[1], ...how) * dnaUnit(how[1]) < d ? a : -99);
};
// copies of one geometry that come and go: src the geometry, items [[number, from, to], ..], at: { name: [items a copy, fill(n, item) ->
// numbers, type] }. The card is given only the run from the first one that is there to the last: they lie in the order they come, and
// the run may start at any sixteenth of them (the same arrays read from another place, so nothing is sent again)
const DNA_STEPS = 16;
function* dnaRun(name, src, items, at, mat, order) {
  const I = items.slice().sort((p, q) => q[1] - p[1] || q[2] - p[2] || p[0] - q[0]), n = I.length; if (!n) return null;
  const A = {}; for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * n); for (let j = 0; j < n; j++) { if (j % 256 === 255) yield; a.set(fn(I[j][0], I[j]), w * j); } A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
  const G = [], from = []; for (let s = 0; s < Math.min(DNA_STEPS, n); s++) {
    const o = Math.floor(s * n / DNA_STEPS), g = new THREE.InstancedBufferGeometry(); if (s && o === from[from.length - 1]) continue; if (s % 4 === 3) yield; from.push(o); g.name = `${name} ${s}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], o * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = 0; G.push(g);
  }
  yield; const q = new THREE.Mesh(G[0], mat(G[0])), tris = src.userData.tris; q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  const ends = Float64Array.from(I, e => e[2]).sort(), past = z => { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (ends[m] < z) a = m + 1; else b = m; } return a; };   // (how many end before z)
  return { q, G, n, tris, at(Z) {
    const z = Z + D3.meltW(Z);   // (one whose time is over stays while the next level comes in over it: D3.melt)
    let a = 0, b = n; while (b > 0 && I[b - 1][1] < Z) b--; while (a < b && I[a][2] >= z) a++; q.visible = b > a; if (b <= a) return;
    let s = from.length - 1; while (from[s] > a) s--; q.geometry = G[s]; G[s].instanceCount = b - from[s];
    D3.melting(q.material, I[b - 1][1] < z || past(z) > past(Z));
  } };
}
const dnaSum = L => { let draws = 0, tris = 0; for (const l of L) if (l.q.visible) { draws++; tris += l.q.geometry.instanceCount * l.tris; } return { draws, tris }; };
// a crowd whose every copy takes the level its own size on the screen asks for. crowd: its name; o { size (nm), r (nm, its half
// height), mat(level, geo, last), first(copy, its first Z in the file) -> px of its birth, instead of the last level's, near [nm] (how far from the focus the finest levels go at most), grown (true: the last
// level grows out of its aFrom too), more(crowd) -> more arrays a copy, as dnaRun has them, order, goes (how it is let go, instead of DNA_OUT), sooner(p, l) (what a copy's px for level l is taken times) }
function* dnaCrowd(name, o) {
  const c = FORMS.crowd(name), L = [], P = FORMS.stats(c.of).px, last = P.length - 1, W = [], more = o.more ? yield* diveOf(o.more(c)) : {}, four = (a, i) => a.subarray(4 * i, 4 * i + 4);
  for (let i = 0; i < c.n; i++) { if (i % 8 === 7) yield; const p = [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]], k = c.pos[4 * i + 3]; W.push({ s: P.map((px, l) => (o.near && Math.hypot(...p) > (o.near[l] || 1e9) ? -99 : dnaFrom(p, o.size * k, (l === last && o.first ? o.first(i, c.win[2 * i]) : px) * (o.sooner ? o.sooner(p, l) : 1)))), out: Math.max(dnaTill(p, o.r * k, o.goes), c.win[2 * i + 1]) }); }
  for (let l = 0; l <= last; l++) {
    yield; const I = []; for (let i = 0; i < c.n; i++) { const w = W[i], a = w.s[l], b = Math.max(w.out, ...w.s.slice(0, l)); if (a > b && a > -90) I.push([i, a, b]); }
    yield; I.sort((p, q) => q[1] - p[1] || p[0] - q[0]); const half = l && l < last && I.length > 60 ? I.length >> 1 : I.length;   // (the crowded levels in two runs)
    for (const J of [I.slice(0, half), I.slice(half)]) { yield; const r = yield* dnaRun(`${name} ${l}`, FORMS.geo(c.of, l), J, { iPos: [4, i => four(c.pos, i)], iQuat: [4, i => four(c.quat, i), c.quat.constructor, true], iTint: [4, i => four(c.tint, i), c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]], ...more }, g => { const m = o.mat(l, g, last); if (l < last || o.grown) { m.defines.D3_GROWN = 1; m.needsUpdate = true; } return m; }, (o.order || 0) + .01 * (last - l)); if (r) L.push(r); }
  }
  return { meshes: L.map(l => l.q), geos: L.flatMap(l => l.G), of: c.of, P, at(Z) { for (const l of L) l.at(Z); }, counts: () => dnaSum(L) };
}
// the bones of a set of the DNA: its frame, its parts, what the tests ask. parts(): makers of { meshes, at(Z), counts() }, models(Z), load(Z)
function dnaSet(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey), nm = 2e-9 / Math.pow(10, L); let P = [];
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: ['dna'], far: o.far || null, prime: [], labels: [], mats: [], nm,
    // (parts() gives a maker of each, a generator or not)
    *build() {
      P = []; for (const make of o.parts(set, nm)) { const p = yield* diveOf(make()); P.push(p); for (const m of p.meshes) { m.scale.setScalar(nm); set.group.add(m); set.mats.push(m.material); } set.prime.push(...p.geos); yield; }
    },
    update(S) {
      const Z = S.dz, ease = (a, b) => { const x = Math.min(1, Math.max(0, (a - Z) / (a - b))); return x * x * (3 - 2 * x); }, k = ease(-7.45, -8.3);
      DNA_LOOK.uNm.value = dnaUnit(Z); DNA_LOOK.uStage.value.set(1 - .5 * k, 15 - 12 * k, 46 - 34 * k, .8 * ease(-6.45, -7.15) + .1 * k); DNA_LOOK.uOver.value = ease(-7.96, -8.28); DNA_LOOK.uBack.value = ease(-7.6, -8.05); DNA_GONE.value = D3.leave(Z, ...DNA_OUT); DNA_ENDS.value = D3.leave(Z, ...DNA_TIPS); DNA_READ.value = D3.leave(Z, ...DNA_SHUT);
      set.group.quaternion.set(...DIVE.Q[key]); if (!DIVE.xr) set.group.quaternion.premultiply(_dnaQ.setFromAxisAngle(_dnaUp, dnaYaw() * Math.PI / 180));
      for (const p of P) p.at(Z);
    },
    drawn: o.drawn,
    load(Z) { const l = P.length ? o.load(Z, P) : [], sum = l.reduce((a, b) => a + b.share * b.over, 0), c = DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key) + 1]], most = 1.1 * (1 - (c && c.cover ? c.cover(Z, 2.5) : 0)); if (sum > most) for (const x of l) x.share *= most / sum; return l; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: o.models(Z, P) }; for (const p of P) { const q = p.counts(Z); c.draws += q.draws; c.tris += q.tris; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
}
const dnaLevel = (px, P, from) => (px < from ? -1 : Math.max(0, P.findIndex(q => px >= q) < 0 ? P.length - 1 : P.findIndex(q => px >= q)));

// the thread between the spools: every piece a bent line of four points, as a round rope of six sides where it is wide on the
// screen (39 px) and as a ribbon that faces you, shaded round, before that (3 px). The bare stretch is a finer rope from 11 px on, with
// the two strands and the two grooves of the helix it is going to be, deep enough to see. One geometry copied a piece; the numbers: the
// anchor dna.threads (models/dna.mjs says what they are). The stretch's rope goes in as its rungs open out of it (helix.js)
const DNA_MOVE = `${DNA_HEAD}
attribute vec4 iA, iB, iC;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float t = p.x, u = 1.0 - t, shrink = 1.0; vec3 b = iA.xyz, c = iB.xyz, d = iC.xyz;
  vec3 m = 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d, T = normalize(u * u * b + 2.0 * u * t * (c - b) + t * t * (d - c)); m += dnaSway(at.xyz + m);
  if (iQuat.w > 0.5) {   // (its width on the screen, as dnaPx has it: from iQuat.w pixels on its rungs come, and grow in the 0.2 decades look.js gives a copy)
    vec4 c4 = modelMatrix * vec4(at.xyz + m, 1.0); shrink = 1.0 - smoothstep(0.0, 0.2, 0.30103 * log2(2.2 * length(mat3(uCI) * modelMatrix[0].xyz) * 1427.8 / (distance((uCI * c4).xyz, uSeat) * iQuat.w)));
  }
  float r = mix(0.98, 1.0, step(iC.w, 0.01)) * shrink;
#ifdef DNA_RIBBON
  mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 e = (((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz + m, 1.0))).xyz)) * M;
  vec3 s = normalize(cross(e, T)), f = cross(T, s); n = normalize(p.y * s + 0.45 * f); p = m + s * p.y * r; vKind.x = 0.0;
#else
  vec3 N = normalize(iQuat.xyz - T * dot(iQuat.xyz, T)), B = cross(T, N); 
  // (its corners run along the two strands: p.y the turn from the middle of the wide groove, p.z how far out; vKind.w the slope there)
  float w = 6.2831853 * (iA.w + t * iB.w + p.y), g = step(0.01, abs(iB.w)) * smoothstep(0.0, DNA_DEEP, iWin.x - uZ) * (1.0 - 0.85 * iC.w), cw = cos(w), sw = sin(w); vec3 o = N * cw + B * sw;
  n = normalize(o - (B * cw - N * sw) * (vUv.x * 4.0 - 2.0) * g); p = m + o * r * mix(1.0, p.z, g); vCol.rgb *= mix(1.0, vUv.y, g); vCol.gb *= mix(vec2(1.0), vec2(0.8, 0.5) + vec2(0.2, 0.5) * vUv.y, g);
#endif
  q = vec4(0.0, 0.0, 0.0, 1.0); dnaShade(at.xyz + p, iC.w);
}`;
function* dnaThread() {
  // three crowds of it: [rows, sides, px it comes at]: the bare stretch's rope, the others', the ribbon all begin as. aside: how far in the shade
  const A = FORMS.anchor('dna.threads'), n = A.length / 18, P = [39, 3], BARE = 11, I = [[], [], [], []], W = [], ASIDE = [.86, 0, .78, .86];
  for (let i = 0; i < n; i++) {
    if (i % 8 === 7) yield;
    const a = A.slice(18 * i, 18 * i + 18).map((v, k) => (k === 15 ? v / 1000 : k === 17 ? v : v / 100)), mid = [0, 1, 2].map(k => a[k] + (3 * a[3 + k] + 3 * a[6 + k] + a[9 + k]) / 8), bare = a[17] === 1, s = [bare ? BARE : P[0], P[1]].map(px => dnaFrom(mid, 2.2, px));
    let out = bare ? -8.45 : dnaTill(mid, 9, a[17] === 2 ? DNA_SHUT : DNA_OUT); if (bare) out = Math.max(out, Math.min(...[0, .5, 1].map(t => { const u = 1 - t; return dnaFrom([0, 1, 2].map(k => a[k] + 3 * u * u * t * a[3 + k] + 3 * u * t * t * a[6 + k] + t * t * t * a[9 + k]), 2.2, 82); })));
    W.push(a); if (s[1] > out) { I[2].push([i, s[1], Math.max(out, s[0])]); if (s[0] > out) I[bare ? 0 : a[17] === 2 ? 3 : 1].push([i, s[0], out]); }
  }
  const col = (() => { const c = new THREE.Color('#f4e0b0'); return [c.r, c.g, c.b]; })();
  // (round the rope: degrees from the middle of the wide groove, how far out, how much of the strands' cream. The first is the bare stretch's: dna.mjs's
  // `ridge` holds its two ridges too)
  const half = [[0, .60, 0], [38, .62, 0], [68, .94, .75], [88, 1.08, 1], [108.7, 1.12, 1], [129, 1.08, 1], [149, .94, .75], [166, .74, .1]], GS = [[...half, [180, .70, 0], ...half.slice().reverse().map(([a, r, c]) => [360 - a, r, c])], [[0, .88, 0], [68, .95, .4], [108.7, 1.05, 1], [180, .93, .2], [251.3, 1.05, 1], [292, .95, .4], [360, .88, 0]]];
  const L = []; for (const [l, [rows, sides]] of [[18, 16], [12, 6], [4, 1], [12, 6]].entries()) {
    yield;
    const G = GS[Math.min(l, 1)], dark = l ? .7 : .16;   // (the last: the piece the reader holds, a crowd of its own, since it goes with the reader)
    const pos = [], idx = [], uv = [], wrap = sides > 1; for (let j = 0; j <= rows; j++) for (let k = 0; k <= sides; k++) if (wrap) { const [a, r, c] = G[k], o = G[k % sides + 1], p = k ? G[k - 1] : [G[sides - 1][0] - 360, G[sides - 1][1]], dr = (o[1] - p[1]) / ((o[0] + (k === sides ? 360 : 0) - p[0]) * Math.PI / 180); pos.push(j ? (j === rows ? 1.008 : j / rows) : -.008, a / 360, r); uv.push(65535 * Math.min(1, Math.max(0, (dr / r + 2) / 4)), 65535 * (dark + (1 - dark) * c)); } else { pos.push(j / rows, 2 * k - 1, 1); uv.push(0, 65535); }
    const w = sides + 1; for (let j = 0; j < rows; j++) for (let k = 0; k < sides; k++) { const o = j * w + k; if (wrap) idx.push(o, o + 1, o + w, o + 1, o + w + 1, o + w); else idx.push(o, o + w, o + w + 1, o, o + w + 1, o + 1); }
    const v = pos.length / 3, g = new THREE.BufferGeometry(), put = (k, w, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, norm)), fill = q => { const o = new Uint8Array(4 * v); for (let j = 0; j < v; j++) o.set(q, 4 * j); return o; };
    put('position', 3, Float32Array.from(pos)); put('aN', 2, new Int16Array(2 * v), true); put('aUv', 2, Uint16Array.from(uv), true); put('aCol', 4, fill([...col.map(c => 255 * Math.sqrt(c)), 77]), true); put('aBake', 4, fill([235, 255, 255, 0]), true); put('aCut', 2, new Int16Array(2 * v), true); put('aKind', 4, fill([9, 0, 32 + 7, 0]), true);
    g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 2, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400);
    const w4 = f => [4, i => f(W[i])];
    yield; const r = yield* dnaRun(`dna.chain ${['bare', 0, 1, 'held'][l]}`, g, I[l], { iPos: w4(a => [a[0], a[1], a[2], 1]), iA: w4(a => [a[3], a[4], a[5], a[15]]), iB: w4(a => [a[6], a[7], a[8], a[16]]), iC: w4(a => [a[9], a[10], a[11], ASIDE[a[17]]]), iQuat: w4(a => [a[12], a[13], a[14], a[17] === 1 ? 50 : 0]), iTint: w4(a => (a[17] === 1 ? [1.08, 1.08, 1.08, 1] : [.9, .9, .9, 1])), iWin: [2, (i, e) => [e[1], e[2]]] },
      q => dnaMat(q, { gone: l === 3 ? DNA_READ : DNA_GONE, move: DNA_MOVE.replace('DNA_DEEP', l ? '0.3' : '0.12') }, l === 2 ? ['D3_GROWN', 'DNA_RIBBON'] : ['D3_GROWN']), 0); if (r) L.push(r);
  }
  return { meshes: L.map(l => l.q), geos: L.flatMap(l => l.G), P, of: 'dna.chain', at(Z) { for (const l of L) l.at(Z); }, counts: () => dnaSum(L) };
}

// at the end all but the bare stretch has been let go (DNA_OUT), and is not drawn
const dnaOver = Z => Z < DNA_END;
// the two spools beside the bare stretch take their middle levels sooner than the crowd: the thread's two rounds are to be seen from Z -7.2 on
const DNA_HERO = [1.15, .42, .45, .5, .8, 1];
SETS.chromatin = function (K) {
  const S = PL.dna.spools[0], READ = 14;   // (READ: how far the reader reaches with its copy, nm)
  return dnaSet(K, 'chromatin', {
    far: 'chrom.far',
    parts: () => [
      () => dnaCrowd('dna.spools', { size: 11, r: 5.6, order: 1, near: [1e9, 1e9, 1e9, 100, 118], sooner: (p, l) => (PL.dna.spools.some(s => Math.hypot(...s.at.map((v, k) => v - p[k])) < .1) ? DNA_HERO[l] : 1), mat: (l, geo) => dnaMat(geo, { spelt: l ? 1 : 0 }) }),
      () => dnaCrowd('dna.readers', { size: 14, r: READ, order: 1, goes: DNA_SHUT, mat: (l, geo) => dnaMat(geo, { dim: .3, gone: DNA_READ }) }),   // (pale behind the stretch: it takes little of the shade)
      dnaThread,
    ],
    models(Z, P) {
      const px = dnaPx(S.at, 11, Z), t = dnaPx([12, -1, -40], 2.2, Z), gone = Z < dnaTill(S.at, 5.6) || dnaOver(Z), R = PL.dna.reader.at, rd = dnaPx(R, 14, Z), past = Z < dnaTill(R, READ, DNA_SHUT) || dnaOver(Z);
      return [{ name: 'dna.spool', px, level: gone ? -1 : dnaLevel(px, P[0].P.map((q, l) => q * DNA_HERO[l]), 8), levels: P[0].P.map((q, l) => ({ px: q * DNA_HERO[l], tris: FORMS.geo('dna.spool', l).userData.tris })), here: !gone, life: true, sooner: DNA_HERO },
        { name: 'dna.reader', px: rd, level: past ? -1 : dnaLevel(rd, P[1].P, 12), levels: P[1].P.map((q, l) => ({ px: q, tris: FORMS.geo('dna.reader', l).userData.tris })), here: !past, life: true },
        { name: 'dna.chain', px: t, level: dnaLevel(t, P[2].P, 3), levels: [{ px: 39, tris: 96 }, { px: 3, tris: 8 }], here: true, life: true }];
    },
    load: (Z, P) => [{ family: 'lacquer', share: Math.min(.4, .4 * Math.pow(10, -6.6 - Z)), over: 1.5, ops: D3.ops(P[0].meshes[0].material).f }],
  });
};

// All the way in 3, the double helix (Z -7.5 to -8.4): one rung, a pair of letters with each strand's share, copied along the
// thread's own way so that the two strands run on without a break: the start of the albumin gene, letter for letter, the first
// copied one at the focus. Before a rung is there the thread is a rope (chromatin.js), and it opens out of that rope. The models and
// the places: data/dna.bin (models/dna.mjs); what is shared with the chromatin (dnaCrowd, dnaSet, dnaMat) stands in its file.

// how each rung's two neighbours stand against where a straight helix would have them, in the rung's own frame: a small turn and
// a step for the next one and for the one before (12 numbers). The far end of each link is bent by just that much, so it
// meets the neighbour's own first ring exactly, whatever the thread's bend and twist do
function* dnaNear(crowds) {
  const A = [], cell = new Map(), key = p => p.map(v => Math.round(v)).join(), V = (q, v) => dqRot(q, v), inv = q => [-q[0], -q[1], -q[2], q[3]];
  for (const [k, c] of crowds.entries()) for (let i = 0; i < c.n; i++) { if (i % 64 === 63) yield; const q = [0, 1, 2, 3].map(e => { const v = c.quat[4 * i + e]; return c.quat instanceof Int16Array ? v / 32767 : v; }), e = { k, i, p: [0, 1, 2].map(e => c.pos[4 * i + e]), q }; A.push(e); const s = key(e.p), l = cell.get(s); if (l) l.push(e); else cell.set(s, [e]); }
  const out = crowds.map(c => new Float32Array(12 * c.n)), W = 2 * Math.PI / 10.5, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let m = 0;
  for (const e of A) for (const [sg, o] of [[1, 0], [-1, 6]]) {
    if (++m % 16 === 0) yield;
    const z = V(e.q, [0, 0, 1]), t = e.p.map((v, k) => v + sg * .34 * z[k]), c = t.map(v => Math.round(v)); let best = null, d = .15;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const g of cell.get([c[0] + i, c[1] + j, c[2] + k].join()) || []) { const l = Math.hypot(g.p[0] - t[0], g.p[1] - t[1], g.p[2] - t[2]); if (g !== e && l < d) { d = l; best = g; } }
    if (!best) continue;
    // R: the neighbour's axes in this one's frame (turned over where it reads the other strand); S: a straight helix's
    const flip = dot(V(best.q, [0, 0, 1]), z) < 0 ? -1 : 1, ax = [[1, 0, 0], [0, flip, 0], [0, 0, flip]].map(v => V(inv(e.q), V(best.q, v))), w = sg * W, S = [[Math.cos(w), Math.sin(w), 0], [-Math.sin(w), Math.cos(w), 0], [0, 0, 1]];
    const M = (i, j) => ax[0][i] * S[0][j] + ax[1][i] * S[1][j] + ax[2][i] * S[2][j], r = [(M(2, 1) - M(1, 2)) / 2, (M(0, 2) - M(2, 0)) / 2, (M(1, 0) - M(0, 1)) / 2], s = V(inv(e.q), best.p.map((v, k) => v - e.p[k])), h = sg * .34;
    out[e.k].set([...r, s[0] - r[1] * h, s[1] + r[0] * h, s[2] - h], 12 * e.i + o);
  }
  // (two numbers in one, each -0.5 to 0.5 in 4096 steps: a shader has room for so many arrays only)
  const step = v => Math.round(Math.min(.4999, Math.max(-.5, v)) * 4096) + 2048, two = (a, i) => step(a[i]) * 4096 + step(a[i + 1]);
  return out.map(a => ({ iB: [4, i => [0, 2, 4, 6].map(k => two(a, 12 * i + k))], iC: [2, i => [8, 10].map(k => two(a, 12 * i + k))] }));
}
SETS.helix = function (K) {
  return dnaSet(K, 'helix', {
    parts() {
      const N = ['dna.rungs.at', 'dna.rungs.gc']; let near = null;
      return N.map((n, k) => () => dnaCrowd(n, { size: 2.2, r: 1.1, grown: true, near: [4.5, 11.5], order: 0, goes: DNA_TIPS, *more() { near = near || (yield* dnaNear(N.map(n => FORMS.crowd(n)))); return near[k]; }, first: () => 50, mat: (l, geo, last) => dnaMat(geo, { spelt: l === last ? 0 : 1, gone: DNA_ENDS }, ['DNA_RUNG']) }));
    },
    models: (Z, P) => P.map(p => { const px = dnaPx([0, 0, 0], 2.2, Z); return { name: p.of, px, level: dnaLevel(px, p.P, p.P[2]), levels: p.P.map((q, l) => ({ px: q, tris: FORMS.geo(p.of, l).userData.tris })), here: true }; }),
    load: (Z, P) => [{ family: 'lacquer', share: Math.min(.32, .035 * Math.pow(10, -7.5 - Z)), over: 1.3, ops: D3.ops(P[0].meshes[0].material).f }],
  });
};

// The gate's probes (src/notes/G.md, src/SPEC.md section 7): one still test at a time in place of the fall, in the story's own
// materials (D3.mat), for a headset's frame time. A helpers file, not a set. The bench's switch dive3.probe names one
// (HOST.bench.ab, only in a bench job; '' by default); the harness takes &probe=<name>. Nothing is made before one is asked
// for, and all of it is let go when none is, so the fall is then as it was. Meant for around you (the seat's place): on a page
// the shells fill the view too, the loaves may lie beside it. Names (DIVE_PROBES):
//   empty                 nothing: the floor, the story's own panel alone (with dive3.fill 1 or 500 beside it, a plain layer)
//   dry gloss leaf wet lacquer water haze glass     that family on a shell round your head: the whole eye, drawn once
//   lamp                  20,000 lights over the view, the most a level may have
//   loaf.near loaf.far loaf.low     hollow bent loaves cut by a level plane: under you, the same three times as far and as
//                         large, and just under your eyes, seen along; green pins stand half in each cut face. With .whole
//                         after it: the same loaves uncut
//   tris                  150,000 triangles in 22 draws and 10 programs
const DPROBE = { on: '', g: null, now: null, made: {} };
const PB_R = 8;   // the shells' radius, units (2.9 m: behind the panel, so what the panel costs is in the floor and in every probe alike)

// ---- shapes in the file format's arrays: at(u, v) -> { p, n, t (the tangent), col, rough, ao, thick (0..1), cut }
function pbSurf(M, nu, nv, at) {
  const b = M.p.length, unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const o = at(i / nu, j / nv); o.n = unit(o.n); o.t = unit(o.t); o.uv = [i / nu, j / nv]; M.p.push(o); }
  const face = (a, c, d) => {   // (turned to face the way its normals do)
    const A = M.p[a].p, B = M.p[c].p, C = M.p[d].p, x = [0, 1, 2].map(k => B[k] - A[k]), y = [0, 1, 2].map(k => C[k] - A[k]), n = [0, 1, 2].map(k => M.p[a].n[k] + M.p[c].n[k] + M.p[d].n[k]);
    if ((x[1] * y[2] - x[2] * y[1]) * n[0] + (x[2] * y[0] - x[0] * y[2]) * n[1] + (x[0] * y[1] - x[1] * y[0]) * n[2] < 0) M.i.push(a, d, c); else M.i.push(a, c, d);
  };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + 1, d = a + nu + 1, e = d + 1; face(a, c, e); face(a, e, d); }
  return M;
}
function pbGeo(M, thickMax = 1) {
  const n = M.p.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], u8 = v => Math.max(0, Math.min(255, Math.round(v * 255))), s16 = v => Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
  for (const o of M.p) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], o.p[k]); hi[k] = Math.max(hi[k], o.p[k]); }
  const size = lo.map((v, k) => Math.max(1e-6, hi[k] - v)), wide = Math.max(...size);
  const P = new Uint16Array(3 * n), N = new Int16Array(2 * n), C = new Uint8Array(4 * n), B = new Uint8Array(4 * n), K = new Uint8Array(4 * n), U = new Uint16Array(2 * n), T = new Int16Array(2 * n);
  M.p.forEach((o, i) => {
    const s = Math.abs(o.n[0]) + Math.abs(o.n[1]) + Math.abs(o.n[2]); let x = o.n[0] / s, y = o.n[1] / s;
    if (o.n[2] < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
    const e = [s16(x), s16(y)]; if (Math.abs(e[0]) + Math.abs(e[1]) === 32767) e[0] += e[0] > 0 ? -1 : 1;
    // (the tangent as an angle about the normal, in the format's one frame)
    const z = o.n[2] < 0 ? -1 : 1, k = -1 / (z + o.n[2]), m = o.n[0] * o.n[1] * k, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const an = Math.atan2(dot(o.t, [m, z + o.n[1] * o.n[1] * k, -o.n[1]]), dot(o.t, [1 + z * o.n[0] * o.n[0] * k, z * m, -z * o.n[0]])) / (2 * Math.PI), c = o.col || [.5, .5, .5], q = o.cut || [0, 0];
    P.set(o.p.map((v, j) => Math.round((v - lo[j]) / size[j] * 65535)), 3 * i); N.set(e, 2 * i);
    C.set([u8(Math.sqrt(c[0])), u8(Math.sqrt(c[1])), u8(Math.sqrt(c[2])), u8(o.rough === undefined ? .5 : o.rough)], 4 * i);
    B.set([u8(o.ao === undefined ? 1 : o.ao), 255, u8(o.thick === undefined ? 1 : o.thick), Math.round((an - Math.floor(an)) * 256) & 255], 4 * i);
    K.set([0, 255, 0, 0], 4 * i); U.set(o.uv.map(v => Math.round(v * 65535)), 2 * i); T.set(q.map(v => s16(v / wide)), 2 * i);
  });
  const g = new THREE.BufferGeometry(), put = (k, a, w) => g.setAttribute(k, new THREE.BufferAttribute(a, w, true));
  put('position', P, 3); put('aN', N, 2); put('aCol', C, 4); put('aBake', B, 4); put('aKind', K, 4); put('aUv', U, 2); put('aCut', T, 2);
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(M.i) : new Uint16Array(M.i), 1));
  g.userData = { box: [lo, size], thickMax };
  return g;
}
// copies of a shape: { p, s, yaw, roll, tint }
function pbCrowd(g, L) {
  const c = new THREE.InstancedBufferGeometry(), n = L.length, P = new Float32Array(4 * n), Q = new Int16Array(4 * n), T = new Uint8Array(4 * n), W = new Float32Array(2 * n), q = new THREE.Quaternion(), e = new THREE.Euler();
  c.index = g.index; for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.userData = g.userData; c.instanceCount = n;
  L.forEach((o, i) => { P.set([...o.p, o.s || 1], 4 * i); q.setFromEuler(e.set(o.roll || 0, o.yaw || 0, 0, 'YXZ')); Q.set([q.x, q.y, q.z, q.w].map(v => Math.round(v * 32767)), 4 * i); T.set((o.tint || [1, 1, 1]).map(v => Math.round(255 * Math.sqrt(v))).concat(255), 4 * i); W.set([99, -99], 2 * i); });
  const put = (k, a, w, z) => c.setAttribute(k, new THREE.InstancedBufferAttribute(a, w, z));
  put('iPos', P, 4, false); put('iQuat', Q, 4, true); put('iTint', T, 4, true); put('iWin', W, 2, false);
  return c;
}
const pbWave = (p, f, s = 0) => Math.sin(p[0] * f + s) * Math.sin(p[1] * f * 1.13 + 2 * s) + Math.sin(p[2] * f * .9 + 3 * s) * Math.sin(p[0] * f * 1.3 - s);
// a ball of any radius with a soft swell in it; inside: seen from its middle
const pbBall = (R, cols, o = {}) => (u, v) => {
  const a = 2 * Math.PI * u, b = Math.PI * v, d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], w = pbWave(d, 9, 1), k = Math.max(0, Math.min(1, .5 + .4 * pbWave(d, 5))), s = o.inside ? -1 : 1, c = o.c || [0, 0, 0];
  return { p: d.map((x, i) => c[i] + x * R), n: d.map((x, i) => s * x + .25 * Math.sin(7 * d[(i + 1) % 3] + 2 * i)), t: [-Math.sin(a), 0, Math.cos(a)], col: cols[0].map((x, i) => x + (cols[1][i] - x) * k), rough: (o.rough || .4) + .05 * w, ao: .8 + .1 * w, thick: .5 + .2 * w };
};

// ---- the materials: no haze (the numbers alone: the text is the same), the grain and, where the family may read twice, a picture
const pbClear = () => ({ uHaze: { value: new THREE.Vector4(0, 0, 100, 1) }, uClose: { value: new THREE.Vector2(1e5, 1e6) } });
const PB_TONE = 's.alb *= 0.86 + 0.28 * d3G.z; s.rough += (d3G.w - 0.5) * 0.3;';
const pbBody = (tone, pic) => `void d3Body(inout Surf s, vec3 L) {\n${pic ? '  vec4 w = texture(uNoise, vUv * vec2(9.0, 5.0)); s.alb *= 0.6 + 0.8 * w.x;\n' : ''}#ifdef D3_GRAIN\n  ${tone}\n#endif\n}\n`;
const PB_FAM = {   // each family as the levels will ask for it: colours, roughness, grain, its options
  dry: { cols: ['#a83a30', '#84261f'], rough: .9, grain: 2, two: true }, gloss: { cols: ['#24507f', '#c08a5c'], rough: .42, grain: 7, two: true, o: { gloss: true } },
  leaf: { cols: ['#5d7a30', '#a4ac48'], rough: .6, grain: 3 }, wet: { cols: ['#a03a3c', '#7a2430'], rough: .28, grain: 5, two: true },
  lacquer: { cols: ['#b7a8dc', '#ffb25e'], rough: .3, grain: 7 }, water: { cols: ['#1c3f63', '#3c6a72'], rough: .1 }, glass: { cols: ['#ffd8c0', '#b8d4ff'], rough: .1 },
};
const pbCols = f => PB_FAM[f].cols.map(D3.lin);
function pbMat(f, geo, k = 3, o = {}) {
  const F = PB_FAM[f], u = Object.assign(pbClear(), { uGrainK: { value: k }, uGrainA: { value: .2 } }, o.uniforms), own = Object.assign({ geo }, F.o, o, { uniforms: u });
  if (F.grain) { own.grain = F.grain; own.grainUv = false; }
  if (!own.body && f !== 'water' && f !== 'glass') own.body = pbBody(f === 'leaf' ? 's.alb *= 0.62 + 0.76 * d3G.z;' : f === 'lacquer' ? '' : f === 'gloss' ? 's.alb *= 0.86 + 0.28 * d3G.z;' : PB_TONE, F.two);
  return D3.mat(f === 'gloss' ? 'dry' : f, own);
}
const pbMesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; return o; };

function pbShell(f) {
  if (f === 'haze') {   // the spine's own backdrop, its medium shown in AR too (diveProbe gives it the colour)
    const g = new THREE.SphereGeometry(1, 24, 16); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 };
    const m = D3.mat('haze', { geo: g, uniforms: { uMed: { value: new THREE.Vector4() } } });
    return { parts: [pbMesh(g, m, 'haze')], tick() { const a = D3.u.uMed.value; m.uniforms.uMed.value.set(a.x, a.y, a.z, 0); } };
  }
  const g = pbGeo(pbSurf({ p: [], i: [] }, 64, 40, pbBall(PB_R, pbCols(f), { inside: true, rough: PB_FAM[f].rough })));
  return { parts: [pbMesh(g, pbMat(f, g, .75), f)] };
}
function pbLamp() {
  const n = 20000, P = new Float32Array(3 * n), C = new Uint8Array(4 * n), K = new Uint8Array(4 * n), lo = Math.cos(65 * Math.PI / 180);   // (spread evenly within 65 degrees of straight ahead)
  for (let i = 0; i < n; i++) { const z = lo + (1 - lo) * (i + .5) / n, r = Math.sqrt(1 - z * z), a = i * 2.399963; P.set([PB_R * r * Math.cos(a), PB_R * r * Math.sin(a), -PB_R * z], 3 * i); C.set([255, 224, 178, 90 + (i * 97) % 166], 4 * i); }
  const g = new THREE.BufferGeometry(), put = (k, a, w, z) => g.setAttribute(k, new THREE.BufferAttribute(a, w, z)); put('position', P, 3, false); put('aCol', C, 4, true); put('aKind', K, 4, true);
  const dot = new THREE.Vector4(.3, 16, 16, .5), m = D3.mat('lamp', { uniforms: Object.assign(pbClear(), { uDot: { value: dot }, uLamps: { value: 1 } }) }), o = new THREE.Points(g, m);
  o.name = 'lamp'; o.frustumCulled = false;
  return { parts: [o], tick() { dot.y = dot.z = Math.max(2, .0095 * 2 * D3.u.uPx.value); } };   // (a light a fixed share of the picture's height, whatever the resolution)
}
// the loaves: a capsule along x, bent upwards, hollow (the plan's work/loaf.glsl; the inside test unbends the place on the cut)
const PB_LOAF = { h: .24, r: .19, w: .05, k: [.55, -.35], cut: .04 }, PB_IN = `uniform vec3 uBend;
float d3In(vec3 d, vec3 N) {
  vec3 q = vL + vLV * (d.y / vV.y);
  q.y -= (uBend.x + uBend.y * q.x) * q.x * q.x;
  q.x = max(abs(q.x) - uBend.z, 0.0);
  float w = dot(q, q); d3Q = w;
  return d3Soft(min(w - vCut.y * vCut.y, vCut.z * vCut.z - w));
}`;
// (units: how far the cut lies under your eyes, how large the loaves are, how many times as large as the near ones, their rows)
const PB_LIE = { near: { y: 1.1, s: 1.7, k: 1, rows: 5 }, far: { y: 3.3, s: 5.1, k: 3, rows: 5 }, low: { y: .38, s: 1.7, k: 1, rows: 2 } };
function pbLoaves(where, whole) {
  const { h, r, w, k, cut } = PB_LOAF, L = PB_LIE[where], M = { p: [], i: [] }, cols = ['#d9822b', '#f0b060'].map(D3.lin);
  const skin = (R, sg, col) => (u, v) => {
    const a = 2 * Math.PI * u, s = (v - .5) * 2 * (h + R * Math.PI / 2), b = Math.max(0, Math.min(1.5707, (Math.abs(s) - h) / R)), g = Math.sign(s), x = g * (Math.min(Math.abs(s), h) + R * Math.sin(b)), q = R * Math.cos(b), n = [g * Math.sin(b), Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a)];
    const sl = 2 * k[0] * x + 3 * k[1] * x * x;   // (the bend leans the normal: the outward one of a sheared body)
    return { p: [x, q * Math.cos(a) + (k[0] + k[1] * x) * x * x, q * Math.sin(a)], n: [n[0] - sl * n[1], n[1], n[2]].map(v => v * sg), t: [1, sl, 0], col, rough: .3, thick: 1, cut: [sg * R, sg < 0 ? r : r - w] };
  };
  pbSurf(M, 28, 30, skin(r, 1, cols[0])); pbSurf(M, 28, 30, skin(r - w, -1, cols[1]));
  // (rows of them, the middle one ahead of you; every other one rolled a little, the rest level with a pin at each side of the wall)
  const list = [], pins = [], y = -cut;
  for (let j = 0; j < L.rows; j++) for (let i = -2; i <= 2; i++) {
    const odd = (i + j + 4) % 2 === 1, yaw = .35 * Math.sin(3 * i + 2 * j), p = [(i * .95 + (j % 2) * .3) * L.s, -L.y + y * L.s, (-.35 - j * .62) * L.s];
    list.push({ p, s: L.s, yaw, roll: odd ? .22 : 0, tint: [.85 + .15 * Math.sin(i + 3 * j), .8, .8] });
    if (!odd) for (const z of [-1, 1]) { const q = z * Math.sqrt((r - w / 2) * (r - w / 2) - cut * cut); pins.push({ p: [p[0] + q * Math.sin(yaw) * L.s, -L.y, p[2] + q * Math.cos(yaw) * L.s], s: L.s }); }
  }
  const g = pbCrowd(pbGeo(M, w), list), uCut = { value: 0 }, U = { uCut, uBend: { value: new THREE.Vector3(k[0], k[1], h) }, uCap: { value: new THREE.Vector4(...D3.lin('#7a3a18'), 1) }, uCapL: { value: new THREE.Vector4(...D3.lin('#ffd9a0'), .008 * L.k) } };
  // (the family's own body for a cut: the face and its line; the whole one has the tone alone, both the same grain)
  const o = whole ? { side: THREE.DoubleSide, body: pbBody(PB_TONE) } : { cut: 'cap', inside: PB_IN, uniforms: U, body: `void d3Body(inout Surf s, vec3 L) {\n#ifdef D3_GRAIN\n  ${PB_TONE}\n#endif\n  if (d3Line()) s.alb = uCapL.rgb; else if (d3Cut > 0.5) s.alb = uCap.rgb;\n}\n` };
  const pg = pbCrowd(pbGeo(pbSurf({ p: [], i: [] }, 12, 8, pbBall(.016, [[0, .5, 0], [0, .5, 0]]))), pins), pm = pbMat('dry', pg, 1, { body: 'void d3Body(inout Surf s, vec3 L) { s.alb = vec3(0.0); s.glow = vec3(0.0, 1.5, 0.0); }' });
  const loaf = pbMesh(g, pbMat('wet', g, 4, o), 'loaf'), pin = pbMesh(pg, pm, 'pins'); pin.renderOrder = 1;
  return { parts: [loaf, pin], tick(s) { uCut.value = s.y - L.y; } };
}
function pbTris() {
  const parts = [], kinds = ['dry', 'gloss', 'leaf', 'wet', 'lacquer'], turn = 2.399963, geo = {};
  // where the k-th of n things lies: over the view's lower middle, on a slope that rises away from you
  const at = (k, n) => { const r = Math.sqrt((k + .5) / n), a = k * turn, x = 3.3 * r * Math.cos(a), y = 2.9 * r * Math.sin(a); return [x, y - .5, -3.6 - .55 * y]; };
  for (let i = 0; i < 22; i++) {
    const f = kinds[i % 5], many = i % 2 === 1, key = f + many;
    const g = geo[key] = geo[key] || pbGeo(pbSurf({ p: [], i: [] }, many ? 31 : 62, many ? 10 : 55, pbBall(many ? .24 : .52, pbCols(f), { rough: PB_FAM[f].rough })));
    const q = many ? pbCrowd(g, Array.from({ length: 11 }, (_, k) => ({ p: at(11 * i + k, 242), s: .9 + .2 * Math.sin(k), yaw: k }))) : g;
    const o = pbMesh(q, pbMat(f, q, 3), 'tris ' + i); if (!many) o.position.set(...at(i, 22));
    parts.push(o);
  }
  return { parts };
}
// each probe: how it is made and how many times over it draws the eye, counted in software for an eye of a Quest 3's shape
// (test P counts them again): over the pixels its shader works on, glass its see-through layers
const DIVE_PROBES = { empty: { make: () => ({ parts: [] }), over: 0 } };
for (const f of ['dry', 'gloss', 'leaf', 'wet', 'lacquer', 'water', 'haze', 'glass']) DIVE_PROBES[f] = { make: () => pbShell(f), over: 1, glass: f === 'glass' ? 1 : 0 };
DIVE_PROBES.lamp = { make: pbLamp, over: 1.48 };
// (cut: hidden or not, every triangle's pixels are worked on, since a cut writes its own depth; whole: only what shows)
// seen: what of it shows; add: what a cut that lies across the view costs over the line (measured on a Quest 3, 22 December 2026)
for (const [w, a, b, add] of [['near', 1.32, .48, 1.3], ['far', 1.32, .48, 1.3], ['low', 2.13, .7, 0]]) { DIVE_PROBES['loaf.' + w] = { make: () => pbLoaves(w, false), over: a, seen: b, add }; DIVE_PROBES['loaf.' + w + '.whole'] = { make: () => pbLoaves(w, true), over: b }; }
DIVE_PROBES.tris = { make: pbTris, over: .51 };

// Each frame, after diveApply: name the probe on show ('' none), scale the ruler's group (out of the way meanwhile). What it
// hides is shown again by the next diveApply, so leaving one leaves nothing behind.
function diveProbe(name, scale) {
  name = String(name || '');
  if (!name && !DPROBE.on) return;
  if (name !== DPROBE.on) {
    DPROBE.on = name; if (DPROBE.now) DPROBE.now.g.visible = false; DPROBE.now = null;
    if (!name) {
      if (DPROBE.g) { DIVE.root.remove(DPROBE.g); DPROBE.g.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); }
      DPROBE.g = null; DPROBE.made = {}; return;
    }
    if (!DIVE_PROBES[name]) console.warn('dive3.probe: no probe ' + name + ' (' + Object.keys(DIVE_PROBES).join(', ') + ')');
    else {
      if (!DPROBE.g) { DPROBE.g = new THREE.Group(); DPROBE.g.name = 'd3:probe'; DIVE.root.add(DPROBE.g); }
      let p = DPROBE.made[name];
      if (!p) { p = DPROBE.made[name] = DIVE_PROBES[name].make(); p.g = new THREE.Group(); p.g.name = name; for (const o of p.parts) p.g.add(o); DPROBE.g.add(p.g); }
      p.g.visible = true; DPROBE.now = p;
    }
  }
  for (const k of DIVE_CHAIN) DIVE.sets[k].group.visible = false;
  if (DIVE.bg) DIVE.bg.visible = false;
  if (scale) scale.visible = false;
  if (!DPROBE.now) return;
  const s = D3.u.uSeat.value; DPROBE.g.position.copy(s);   // (about the placed seat, never the live head)
  if (DPROBE.now.tick) DPROBE.now.tick(s);
}
// the probe on show in numbers, with what the plan's cost line expects of it, ms an eye (for the bench's script and test P)
function diveProbeSay() {
  const d = DIVE_PROBES[DPROBE.on], p = DPROBE.now; if (!d || !p) return null;
  let draws = 0, tris = 0, points = 0; const progs = new Set(), mats = [];
  for (const o of p.parts) { const g = o.geometry, m = o.material, n = g.index ? g.index.count : g.attributes.position.count, k = g.isInstancedBufferGeometry ? g.instanceCount : 1; draws++; if (o.isPoints) points += n; else tris += n / 3 * k; progs.add(m.vertexShader + m.fragmentShader + JSON.stringify(m.defines) + m.side); if (o.name !== 'pins') mats.push(m); }
  const c = mats.map(m => D3.ops(m)), l = mats.map(m => D3.limit(m)), mean = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0), ops = mean(c.map(x => x.f));
  // (the cost line measured on a Quest 3: SPEC.md, section 9; a light counts as a triangle)
  const work = d.seen ? d.seen + .65 * (d.over - d.seen) : d.over, at = o => .006 * work * o + 1.5 * (tris + points) / 1e5 + (d.add || 0);
  return { name: DPROBE.on, draws, tris, points, programs: progs.size, over: d.over, work, add: d.add || 0, ops: Math.round(ops), limit: Math.round(mean(l.map(x => x.f))), reads: Math.max(0, ...c.map(x => x.reads)), ms: +at(ops).toFixed(2), most: +at(mean(l.map(x => x.f))).toFixed(2), held: c.every((x, i) => x.f <= l[i].f && x.reads <= l[i].reads) };
}

//#from e2_scene
//#use head GL
// the sets: the scale (drawn always, in the view's own units, in GL.world) and the levels from the Earth down
// (src/sets/dive.js, DIVE_CHAIN), which hang in DIVE.root, turned about the focus. The kit is joined to the story's one
// uniform object before any set is made (diveKit: K.U is D3.u)
const SET_ORDER = ['scale'].concat(DIVE_CHAIN);
// every set in the scale's frame: the story never turns one set to meet the camera (setYaw stays 0), the dive places
// them all (updateSets)
const FRAME = Object.fromEntries(SET_ORDER.map(k => [k, 'scale']));
//#use STRIP_FIT frameOf buildScene BUILD buildMs buildTurn PRIME primeCheck primeStep _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight

// ---------------------------------------------------------------------------------------------------- dive --
// The load (e7_app.js, init): every set made at once (cheap: each level's L and child, no geometry), the chain's frames
// composed (diveSetup: F, the focus in each level's frame, float64); the data files fetched and unpacked in slices
// (diveFetch); the land's heights to PL and the backdrop (diveGround); then each level builds its geometry about its F as a
// load step of its own (buildSet), its shaders compiled (warm). The levels hang in DIVE.root (turned about the focus each
// frame), the scale in GL.world. Page camera: fov 32, the focus 3.5 units away, near 0.05, far 50 (src/SPEC.md).
function* diveMake() {
  diveKit(K);
  for (const k of SET_ORDER) { yield; const s = SETS[k](K); GL.sets[k] = s; s.uA.value = 1; s.group.visible = false; }
  DIVE.root = new THREE.Group(); DIVE.root.name = 'dive';
  GL.world.add(DIVE.root, GL.sets.scale.group);
  for (const k of DIVE_CHAIN) DIVE.root.add(GL.sets[k].group);
  yield; diveSetup(K, Object.fromEntries(DIVE_CHAIN.map(k => [k, GL.sets[k]])), DIVE.root);
  yield LOAD_REST;
  diveIn = FORMS.load(diveFiles(DIVE.sets)); if (D3.prep) D3.prep(0, true);   // (both begun here: they go on in Workers while the page does the rest)
  GL.camera.near = 0.05; GL.camera.far = 50; GL.camera.updateProjectionMatrix();
  GL.stars.visible = false;   // (the shell's stars stay out: they know nothing of the lens's linear picture; a scene brings its own)
}
// a load step that runs again until the files are in: FORMS unpacks a slice a call; and the grain and the noise with them. Both
// are made in Workers (forms.js, look.js) where there are any: then there is little to do here but wait
let diveIn = null;
function diveFetch() {
  const t0 = performance.now(), left = () => Math.max(1, Math.min(10, DIVE_TURN.end - performance.now())), a = diveIn(left()), b = !D3.prep || D3.prep(left(), true);
  return a && b ? false : performance.now() - t0 > 1 ? true : LOAD_WAIT;   // (it had work to do: on with it; else it waits)
}
// one level's geometry, a load step (true: it has more to build, the step runs again)
function buildSet(k) { return k === 'scale' ? false : diveBuild(K, k); }
// once every set is built: the clock's comfort band checked (a console warning if not: diveCheck, twenty times a second of the story;
// the test looks a thousand times)
function sceneJoin() { DIVE.check = diveCheck(DIVE_CLOCK, .05); LENS.after = [GL.sets.scale.group]; }   // (the ruler is drawn after the lens)

// Each frame: Z (the story's diveZ of story time, or explore's walk, X.z) places every level (diveApply: the root turned by
// the tilt about the focus, the light and the haze, the slab, each level's scale 10^(L - Z)); the scale follows Z. All a
// set draws with is on the graphics card since the load (diveSend, e7_app.js). GL.rig is never moved: in a headset the world is placed round you
// (xrPlaceLife) and the fall scales the levels inside it, about the focus. There is one way to see it in a headset, Around
// you (a ball in front of you, dive's other one, waits: src/notes/B1a.md).
const _dAsVR = /^(1|true)$/, _dOpt = { xr: false, ar: false, eye: null, az: 0, dE: 0, linear: false, near: .05, far: 50 }, _dEye = [0, 0, 1], _dSky = new THREE.Color(), _dBlack = new THREE.Color(0, 0, 0);
function updateSets(S, t, dt, story) {
  const xr = GL.renderer.xr.isPresenting;
  if (xr && !story) diveSticks(dt);
  // (the session ended under a held stick or a ladder press: let go, never h: 1 left behind)
  if (!xr && DSTK.xr) { DSTK.on = false; if (X.zh) diveTarget(X.ze, 1); }
  DSTK.xr = xr;
  const Z = story ? diveZ(t) : X.z;
  diveFacing();
  if (!xr) { const p = GL.camera.position; _dEye[0] = p.x; _dEye[1] = p.y; _dEye[2] = p.z; }
  // (ar: a passthrough session, the room shows where the fall draws nothing; the bench's switch dive3.asvr, only in a bench
  // job: '1' (or true) draws an AR session as VR (backdrop, opaque clear), so a bench headset that runs in AR can measure VR)
  const ab = !!(HOST.bench && HOST.bench.ab), ar = xr && !XR.clear && !(ab && _dAsVR.test(String(dive3Ab('asvr', ''))));
  // (its options one object kept and refilled: no allocation a frame; linear: the lens finishes the picture, a page's only)
  const o = _dOpt; o.xr = xr; o.ar = ar; o.eye = xr ? null : _dEye; o.az = story ? 0 : X.az; o.dE = story ? 0 : X.dE; o.linear = !xr && LENS.step > 0;
  o.near = GL.camera.near; o.far = GL.camera.far;  // (a session's eyes take the camera's)
  diveApply(Z, t, S, o);
  // (the bench's switches, only in a bench job: what not to draw, and the fill probe: src/sets/dive.js)
  if (ab || DIVE_WAS.off) diveOff(ab ? dive3Ab('off', '') : '');
  if (ab) { diveFill(dive3Ab('fill', 0), GL.scene); }
  const sc = GL.sets.scale;
  sc.group.rotation.set(0, xr ? DIVE.face * D2R : 0, 0);
  sc.group.visible = true; S.scale_a = 1;
  sc.update(S, t, dt);
  if (ab || DPROBE.on) diveProbe(dive3Ab('probe', ''), sc.group);   // (one still test in place of the fall: src/sets/probe.js)
  // in AR the clear lets the room through wherever nothing is drawn, and what is far fades to it (D3); in VR and on the page
  // the backdrop covers all, and the clear is the same colour for the frame it is not there yet
  GL.stars.visible = false;
  if (ar) GL.renderer.setClearColor(_dBlack, 0);
  else if (xr) { const m = D3.u.uMed.value; GL.renderer.setClearColor(_dSky.setRGB(m.x, m.y, m.z), 1); }
  primeStep(dt);   // (nothing waits there but what a set adds later: all of it went to the card in the load, e7_app.js, diveSend)
  divePanel();
}
// explore in a headset: the right stick's up and down moves the target at up to 0.5 decades a second (up: in), held
// while the stick is off its rest (the room's h: 1), never while the sticks move you (xrWalking), the shell's
// controllers' holder claims that hand (HOST.extras: an extra's spaceship flying with it), or the controller holds or presses something, nor while either controller carries the scene or the
// panel (v270: the sticks steer that, carry), nor on a headset held by a shared room's presenter mode (the shell's
// HOST.room.sticksLocked, plan row PR); never A or X (src/SPEC.md, section 8)
const DSTK = { on: false, xr: false };
function diveSticks(dt) {
  let on = false;
  const held = XR.ctrls.some(stkCarry);
  for (const c of XR.ctrls) {
    const gp = c.src && c.src.gamepad;
    if (held || !gp || c.src.handedness !== 'right' || gp.axes.length < 4 || c.press || c.grab || xrWalking() || (HOST.extras && HOST.extras.claims && HOST.extras.claims(c.src)) ||
      (HOST.room && HOST.room.sticksLocked && HOST.room.sticksLocked())) continue;
    const ay = gp.axes[3];
    if (Math.abs(ay) > 0.2) { on = true; diveTarget(X.ze + 0.5 * dt * Math.sign(ay) * Math.min(1, (Math.abs(ay) - 0.2) / 0.7), 2); }
  }
  if (DSTK.on && !on) diveTarget(X.ze, 1);   // (let go: no longer held)
  DSTK.on = on;
}
// the scale's turn about up (DIVE.face, degrees: it faces you): from the camera on a page (GL.world is not moved there),
// from your head in a headset (taken into GL.world's frame; the camera's own pose is never asked for)
const _zm = new THREE.Matrix4(), _zv = new THREE.Vector3();
function diveFacing() {
  if (GL.renderer.xr.isPresenting) { _zm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _zv.copy(XR.head).applyMatrix4(_zm); }
  else _zv.copy(GL.camera.position);
  DIVE.face = Math.atan2(_zv.x, _zv.z) / D2R;
}
// the scale's HTML twin (src/SPEC.md, section 6): a sticky strip at the panel's top, above the story and explore mode
// (the headset's: the panel's foot, xrHint): the view's width on a 1-2-5 ladder (scaleReadout), and
// a small CSS ruler bar
// (not in a headset, where it is not shown; on a page at most every 100 ms: the view's size changes every frame)
const ZPANEL = { el: null, s: '', at: 0 };
function divePanel() {
  if (GL.renderer.xr.isPresenting) return;
  const now = performance.now();
  if (now - ZPANEL.at < 100 && now >= ZPANEL.at) return;
  ZPANEL.at = now;
  if (!ZPANEL.el) {
    const p = $('#panel'), st = $('#story');
    if (!p || !st) return;
    ZPANEL.el = document.createElement('div');
    ZPANEL.el.id = 'dscale';
    ZPANEL.el.setAttribute('aria-live', 'off');
    // (held at the panel's top while the story scrolls under it: always on screen)
    ZPANEL.el.style.cssText = 'position:sticky;top:0;z-index:3;font-size:15px;line-height:1.35;color:var(--muted);margin:-12px 0 10px;padding:6px 10px;border-left:3px solid ' + DCOL.scale + ';background:linear-gradient(rgba(143,211,255,0.09),rgba(143,211,255,0.09)),var(--panel-solid,#f3f6fb);border-radius:4px;box-shadow:0 6px 10px -6px rgba(0,0,0,0.35)';
    p.insertBefore(ZPANEL.el, st);
    ZPANEL.txt = document.createElement('div'); ZPANEL.el.appendChild(ZPANEL.txt);
    const rb = document.createElement('div');
    rb.style.cssText = 'height:3px;margin-top:4px;background:rgba(127,140,160,0.25);border-radius:2px;overflow:hidden';
    ZPANEL.bar = document.createElement('div');
    ZPANEL.bar.style.cssText = 'height:100%;background:' + DCOL.lit + ';transform-origin:0 50%';
    rb.appendChild(ZPANEL.bar); ZPANEL.el.appendChild(rb);
  }
  // (held flush with the panel's top edge, whatever its padding in this layout: no strip of text above it)
  const top = -parseFloat(getComputedStyle(ZPANEL.el.parentNode).paddingTop) + 'px';
  if (ZPANEL.el.style.top !== top) ZPANEL.el.style.top = top;
  const r = scaleReadout(DIVE.z), lg = DIVE.z + Math.log10(SCALE.lay.len / 2), bar = Math.pow(10, Math.floor(lg) - lg);   // (the largest power of ten the ruler's window holds, as a share of it)
  const s = `<span style="opacity:0.8">${esc(r[1])}</span>`;
  if (ZPANEL.bar) ZPANEL.bar.style.transform = `scaleX(${bar.toFixed(3)})`;
  if (s !== ZPANEL.s) {
    const h0 = ZPANEL.el.offsetHeight;
    ZPANEL.s = s; ZPANEL.txt.innerHTML = s;
    if (ZPANEL.el.offsetHeight !== h0) diveHeadClear();   // (a read-out that wraps to one more line, or one fewer)
  }
}
// the panel's line below which nothing is under the read-out once it is held at the top (its foot then: sticky's top is
// taken from the panel's padding edge); the panel's own top without it
function diveClearTop(p, pr) {
  pr = pr || p.getBoundingClientRect();
  const el = ZPANEL.el, top = pr.top + p.clientTop;
  if (!el || !el.offsetParent) return top;
  return top + parseFloat(getComputedStyle(p).paddingTop) + (parseFloat(getComputedStyle(el).top) || 0) + el.offsetHeight;
}
// scroll the panel to `top`, giving the chapter room at its foot when the panel cannot go that far (the last line of a
// chapter, with a heading to take out of sight under the read-out); the room goes when the chapter changes
function diveScroll(p, sec, top, smooth) {
  const short = top - (p.scrollHeight - p.clientHeight);
  if (short > 0 && sec) sec.style.paddingBottom = Math.ceil((parseFloat(sec.style.paddingBottom) || 0) + short) + 'px';
  if (smooth) p.scrollTo({ top, behavior: 'smooth' }); else p.scrollTop = top;
}
// a chapter's heading is shown whole below the read-out or scrolled out of sight under it, never cut in half (after the
// read-out changes height while it is held at the top)
function diveHeadClear() {
  const p = $('#panel'), sec = $('#story .ch.on'), h = sec && sec.querySelector('h1, h2');
  if (!p || !h || document.body.classList.contains('exploring')) return;
  const hr = h.getBoundingClientRect(), edge = diveClearTop(p);
  if (hr.top < edge && hr.bottom > edge) diveScroll(p, sec, p.scrollTop + hr.bottom - edge + 4, false);
}
//#from e3_story
//#use head
// ================================================================== STORY ==
// The chapters, on story time (seconds): one a band (src/sets/dive.js, DIVE_BANDS), named as its band, from its t0. They
// are markers for jumping only: a jump seeks t, nothing waits there, nothing is keyed at them (src/SPEC.md, section 2).
const CH = DIVE_BANDS.map(b => ({ key: b.key, name: b.name, a: b.t0, b: b.t1 }));
// Narration timing: [time in the recording, story time] pairs, dive's own to the digit (its recording, copied: audio/narration.mp3). The bands
// (DIVE_BANDS) and the lines' cues (DIVE_CUES) were sized from the rendered voice so that every line fits at the even
// pace, so the table is one straight line (the recording runs 1.1 x story time throughout: the zoom's rate is never
// bent by the voice). Story time never holds while the narration lags: audioFollow only nudges the pace (e7_app.js),
// and there is no slideshow stop (src/SPEC.md, sections 1 and 11).
const NARRATION_SYNC = [
  [0, 0],                                             // The Earth
  [22, 20],                                           // A river in Europe
  [36.85, 33.5],                                      // The city
  [56.1, 51],                                         // A park, one person
  [80.85, 73.5],                                      // Through the skin
  [102.3, 93],                                        // The liver
  [120.45, 109.5],                                    // Lobules
  [141.35, 128.5],                                    // Among the cells
  [160.05, 145.5],                                    // Inside one cell
  [179.85, 163.5],                                    // The nucleus
  [206.8, 188],                                       // Chromatin
  [228.8, 208], [255.75, 232.5],                      // The double helix
];
// where each chapter's words end in the recording (seconds by chapter key; no slideshow stops here, so only for the checks)
const NARRATION_ENDS = { earth: 17.15, river: 34.9, city: 53.85, park: 76.8, skin: 100, liver: 118.15, lobules: 139.25, cells: 157.85, cell: 177.65, nucleus: 204.9, chromatin: 226.7, helix: 253.3 };
//#use storyT narrT T_END
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own param beside the sets': dz, the zoom (log10 of the view's width in metres), written each frame from
// diveZ (story) or explore's walk, never keyed
const DEF_MORE = { dz: DIVE_BANDS[0].z0 }, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// each set's views nudged so they fit beside the side panel on a wide screen (none here) and how much further back a
// view stands on a phone held upright (none: the view's width is the scale's truth)
const FIT = {}, NARROW = {};
//#use narrowOf anchorOf
//#use f2 word listOf
//#use inkCol swCol
// a fact's words for the panel (FACTS[key].text), escaped
const FT = k => esc(FACTS[k] ? FACTS[k].text : '?');

// The spoken script (the main conversation's words, verbatim; src/SPEC.md section 2's bands): one paragraph a band, cut
// at sentence ends into the lines the voice says (data-say, on the panel's points; tools/voice/narrate.mjs speaks them,
// the headset's subtitles show them). Each line's cue (seconds into its band, DIVE_CUES) and each band's length
// (DIVE_BANDS, src/sets/dive.js) come from the rendered voice: every line fits before the next cue at the narration's
// even pace (1.1 x story time, narrate.mjs's SLOW), so NARRATION_SYNC stays one straight line and the zoom's rate is
// never bent by the voice (src/SPEC.md, section 1).
const DIVE_SAY = {
  earth: ['This is home, seen whole. Twelve thousand seven hundred kilometres across, and more than eight billion of us on it.',
    'We are going to fall towards one of them, and we will not stop on the way. Keep an eye on the ruler. It will tell you how small we have become.'],
  river: ['Europe, at dusk. That arc of mountains is the Alps, and the river that slips around them is the Danube, on its way through ten countries.',
    'We follow it to one patch of light.'],
  city: ['The light is a city: Vienna, or our drawing of it. Two million people, thirty kilometres from edge to edge.',
    'The river, the canal, the ring road around the old town. From up here you still cannot see a single one of the people it was built for.'],
  park: ['A park. Trees, a meadow, the old Ferris wheel, sixty-five metres tall, and at last, people.',
    'We pick one, lying on a blanket in the sun. The ruler now reads in metres. This is the scale you live at.',
    'Everything so far was bigger than you. Everything from here on is inside you.'],
  skin: ['One person, about one metre seventy long. And about thirty trillion cells, though you would never guess it from here.',
    'The skin is the largest organ, nearly two square metres of it. We go straight through, under the ribs on the right, towards the largest organ inside: the liver.'],
  liver: ['Skin, fat, muscle, and then the liver itself. A kilo and a half, and every minute, a litre and a half of blood runs through it.',
    'Its surface is smooth and glossy. But just under it, in our drawing, a honeycomb begins to show.'],
  lobules: ['Each cell of the honeycomb is a lobule, about a millimetre across. Blood comes in at the six corners and drains to the vein in the middle, past walls of cells.',
    'The neat hexagon is the textbook\'s drawing; the real thing is rougher. We are now at the size of a grain of sand.'],
  cells: ['Now the walls turn out to be single cells, and red blood cells squeeze past in single file. A tenth of a millimetre: this is where your eye gives up.',
    'We choose one liver cell, twenty-five thousandths of a millimetre across, and go in.'],
  cell: ['Inside, it is crowded. Well over a thousand mitochondria, burning fuel. Folded membranes, stores of sugar, and billions of proteins we cannot see yet.',
    'Ahead, the largest thing in the cell: the nucleus, its surface dotted with pores.'],
  nucleus: ['The nucleus is less than a hundredth of a millimetre across, and it holds two metres of DNA. That is like packing well over ten kilometres of fine thread into a tennis ball.',
    'Each chromosome keeps to its own territory. We head for chromosome four, near the edge.',
    'Around here, light itself becomes too coarse to see with. From now on, this is a model.'],
  chromatin: ['The thread, close up. It is not neatly coiled, as old textbooks drew it. It is a loose tangle, and along it, beads: DNA wrapped not quite twice around a spool of protein, about thirty million times over in this one nucleus.',
    'Just ahead, a stretch lies bare. The cell is reading it.'],
  helix: ['And here it is. The double helix, two millionths of a millimetre wide. About ten letters to every turn.',
    'This stretch is the start of the gene for albumin, the commonest protein in the fluid part of your blood, and this liver cell is making it now.',
    'From the whole Earth to here: sixteen powers of ten, and we never left one person, on a blanket, in a park.'],
};
// each line's cue, seconds into its band (from the rendered voice: see DIVE_SAY)
const DIVE_CUES = {
  earth: [0.8, 8.2], river: [0.8, 9.7], city: [0.8, 8.2], park: [0.8, 7.2, 14.5], skin: [0.8, 8.1], liver: [0.8, 8.8],
  lobules: [0.8, 10.8], cells: [0.8, 10.2], cell: [0.8, 11.5], nucleus: [0.8, 11.8, 18], chromatin: [0.8, 14.9], helix: [0.8, 7.7, 16.3],
};

function buildStory() {
  // ------------------------------------------------------------ panel copy
  // One short section a band (src/SPEC.md, section 6, "The panel"): its name, its points with the exact numbers (FACTS),
  // each point carrying its spoken line (data-say), and the hedges as small print (section 9: silent, never read).
  // Nothing is keyed at a chapter: its points only fade in at their cues.
  const sy = s => ` data-say="${esc(s)}"`, mute = ' data-say=""';
  const P = {
    earth: [`<b>The Earth</b>: ${FT('size_earth')} across; ${FT('n_people')}.`,
      'One zoom that never stops: the ruler and, to its right, the ladder of powers of ten say how small we have become.'],
    river: [`<b>Europe at dusk</b>: the Alps\' arc, ${FT('alps_arc')}; the Danube, ${FT('danube_len')}, through ${FT('danube_countries')}.`,
      `Vienna\'s light, with Bratislava ${FT('vie_bts')} to the east.`],
    city: [`<b>Vienna</b>, or our drawing of it: ${FT('n_vienna')}, ${FT('size_city_area')}, ${FT('size_city')} across.`,
      `The Danube and its canal; the ring road (${FT('ring_len')}) round the old town.`],
    park: [`<b>A park</b>: the Giant Ferris Wheel, ${FT('wheel_h')} tall.`,
      `One person on a blanket, ${FT('size_person')} tall: the scale you live at.`,
      'Bigger than you so far; from here on, inside you.'],
    skin: [`<b>One person</b>: ${FT('n_cells_body')}, ${FT('share_rbc')} of them red blood cells.`,
      `The skin, the largest organ: ${FT('skin_area')}. Under the right ribs, the largest organ inside: the liver.`],
    liver: [`<b>The liver</b>: ${FT('liver_mass')}; blood through it, ${FT('liver_lpm')}.`,
      'Under the wall (skin, fat, muscle), a smooth, glossy capsule; beneath it, in our drawing, a honeycomb of lobules.'],
    lobules: [`<b>A lobule</b>: ${FT('size_lobule')} across. Blood comes in at the corners and drains to the central vein; bile flows the other way.`,
      'The hexagon is a textbook picture: human lobules have no walls.'],
    cells: [`<b>The eye\'s limit</b>: ${FT('eye_limit')} (a hair: ${FT('hair')}). Red blood cells, ${FT('rbc')}, in sinusoids of ${FT('sinusoid')}.`,
      `<b>A liver cell</b>: ${FT('size_hepatocyte')} across, one of ${FT('n_hepatocytes')}.`],
    cell: [`<b>Inside the cell</b>: mitochondria, ${FT('n_mito')} (${FT('mito_share')}); ${FT('n_protein_molecules')} protein molecules.`,
      `The nucleus ahead: ${FT('n_pores')} pores, each ${FT('pore_w')} across.`],
    nucleus: [`<b>The nucleus</b>: ${FT('size_nucleus')}, holding ${FT('dna_length')} of DNA (${FT('n_bp_diploid')}): like ${FT('thread_ball')}.`,
      `${FT('n_chromosomes')} chromosomes, each in its own territory; chromosome 4 near the edge.`,
      `Light gives out at ${FT('light_limit')}: from here on, a model. Colours are ours; below the limit of light nothing has colour.`],
    chromatin: [`<b>Chromatin</b>: a loose chain of nucleosomes, each ${FT('nuc_bp')} in ${FT('nuc_turns')} round a spool ${FT('nuc_w')} across; ${FT('n_nucleosomes')} in this nucleus.`,
      'A bare stretch: the cell is reading it.'],
    helix: [`<b>The double helix</b>: ${FT('size_helix')} wide, ${FT('dna_bp_turn')}, ${FT('dna_rise')}.`,
      `The start of the albumin gene on chromosome 4. Albumin: ${FT('alb_plasma')}, made only in the liver.`,
      `From the Earth to here: ${FT('decades')}.`],
  };
  // the hedges, small print at the foot of their band: dive's, word for word, but for the four of the plan's list (Earth,
  // river, park, chromatin: 01-look-and-base.md, section 8)
  const SMALL = {
    earth: 'Land and city lights: NASA Blue Marble and Black Marble. Sea floor: ETOPO 2022 (NOAA). The clouds are one real day\'s, 22 September 2024 (NASA), moved a little west and cleared over Central Europe. The evening runs faster than a real one.',
    river: 'Away from Vienna, mountains are drawn twice as high; the small clouds are ours. Land and river: Sentinel-2 cloudless (s2maps.eu) by EOX IT Services GmbH, with modified Copernicus Sentinel data of 2016 (CC BY 4.0), colours changed. Heights: Terrain Tiles (SRTM, GMTED, ETOPO1, EU-DEM and others).',
    city: 'Drawn after Vienna, not a map: the outlines are simplified and moved a little near the park; houses, roofs and lights are ours. Data sources: Stadt Wien, data.wien.gv.at, and basemap.at (both CC BY 4.0), changed by us.',
    park: 'The people are made-up figures, nobody\'s likeness.',
    skin: 'See-through skin is our convention; the organs\' places and the layers\' thickness are typical, not one person\'s.',
    liver: `A healthy liver\'s surface is smooth; the honeycomb under it is our drawing of the lobules. The wall\'s layers are drawn at a typical thickness (epidermis ${FT('epidermis')}, dermis ${FT('dermis')}), not measured.`,
    cells: 'Colours are ours. About a quarter of liver cells have two nuclei, and many carry extra copies of the genome: ours has one nucleus with two copies.',
    nucleus: 'Chromosome places are tendencies (Croft et al. 1999; Cremer and Cremer 2001).',
    chromatin: 'The tangle and the loops are a sketch. The tidy 30 nm coil of old textbooks forms in a test tube; in a living cell chromatin is a looser chain (Ou et al. 2017). The pale shape on the thread is an RNA polymerase, drawn from its known structure; its place is our sketch.',
    helix: 'The letters are the real start of the albumin gene (Ensembl 116, GRCh38: the human reference genome, a composite from several donors, not a patient\'s). The narration is a synthetic voice (Kokoro).',
  };
  const html = {};
  CH.forEach((c, i) => {
    const say = DIVE_SAY[c.key] || [], cue = DIVE_CUES[c.key] || [], pts = P[c.key] || [], last = i === CH.length - 1;
    const lastCue = cue[cue.length - 1] || 1;
    html[c.key] = `<${i ? 'h2' : 'h1'} data-at="0.4"${mute}>${esc(i ? c.name : XR_TITLE)}</${i ? 'h2' : 'h1'}>
      ${i ? '' : `<p class="lede" data-at="0.6"${mute}>From the planet to DNA in one zoom</p>`}
      ${pts.map((p, j) => `<p data-at="${cue[j] !== undefined ? cue[j] : lastCue + j}"${say[j] ? sy(say[j]) : mute}>${p}</p>`).join('\n      ')}
      ${SMALL[c.key] ? `<p class="credits" data-at="${(lastCue + 1).toFixed(1)}"${mute}>${esc(SMALL[c.key])}</p>` : ''}
      ${last ? `<p data-at="${(lastCue + 2).toFixed(1)}"${mute}><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>` : ''}`;
  });
//#use chapterSections chapterItems
  // ------------------------------------------------------------ timeline keys
  // No keys: Z is diveZ of story time (src/sets/dive.js), the tilt and the frames functions of Z. The camera stands still
  // (the scale's view: the focus 3.5 units ahead), the content turns about the focus (diveApply).
  const v = view('scale', 'default'), wp = [0, T_END].map(t => [t, ...v, undefined, frameOf('scale'), 1, [0, 0, 0]]);
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
}
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// the timeline's ticks and names (the engine's trackHTML): the chapters are short (twelve in four minutes), so the track
// names each by a short word (its full name in the tooltip and everywhere else)
const DIVE_SHORT = { river: 'River', city: 'City', park: 'Park', skin: 'Skin', liver: 'Liver', lobules: 'Lobules', cells: 'Cells',
  cell: 'Cell', nucleus: 'Nucleus', chromatin: 'Chromatin', helix: 'Helix' };
function trackHTML() {
  const tr = $('#track');
  tr.innerHTML = '<div class="rail"></div><div class="done"></div>' + CH.slice(1).map(c =>
    `<div class="tick" data-k="${c.key}" style="left:${(100 * c.na / T_END).toFixed(2)}%"></div><div class="name" data-k="${c.key}" title="${esc(c.name)}" style="left:${(100 * c.na / T_END).toFixed(2)}%;font-size:11px">${esc(DIVE_SHORT[c.key] || c.name)}</div>`).join('') + '<div class="knob"></div>';
  tr.setAttribute('aria-valuemax', Math.round(T_END));
}
// the engine's updateStoryDOM, with the panel's top taken as the read-out's foot (diveClearTop): the read-out is held at
// the panel's top, so a chapter's heading scrolled to the panel's edge would sit half under it
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    ST.items.forEach(it => { it.sec.classList.toggle('on', it.ch === c); it.sec.style.paddingBottom = ''; });
    curCh = c;
    $('#panel').scrollTop = 0;
  }
  const it = ST.items.find(x => x.ch === c);
  let fresh = null;
  for (const e of it.els) {
    const o = Math.round(fadeVal(t, e.at, e.out, 0.6) * 100) / 100;
    if (o !== e.o) {
      if (e.o <= 0 && o > 0 && !e.el.classList.contains('credits')) fresh = e.el;
      e.el.style.opacity = o; e.o = o; e.el.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }
  // on a short (phone) panel, scroll just far enough that a line that has just appeared is not below the fold
  if (fresh) {
    const p = $('#panel'), pr = p.getBoundingClientRect(), over = fresh.getBoundingClientRect().bottom - (pr.bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) {
      // (a chapter's heading is shown whole below the read-out or scrolled out of sight under it, never cut in half)
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = diveClearTop(p, pr) + over;
      diveScroll(p, it.sec, p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), true);
    }
  }
  if (c === CH[0]) {   // (the first chapter's title arc, where it has one)
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode (src/SPEC.md, section 8): one state, the target Ze in [-8.4, 7.3], starting where the story ended. The
// shown Z walks to it at most 0.6 decades a second (min(0.6, 0.12 + 1.2 |dZ|), easing in and out: diveWalk); the tilt
// and the frames are the same functions of Z as the story's, so explore is the story's own path. Inputs on a page: the
// wheel (0.1 decade a notch), a pinch on a phone, keys + and -, the slider and buttons in the pane ("Out to the Earth",
// "In to the helix", one per band); dragging the scene turns it about the focus (az) and tilts it (dE, within 30 to 80
// degrees at rest); dragging the ladder's bead (or anywhere on its spine) sets the target, a click on a landmark's name
// glides there (diveLadderHit). In a headset the same with the ray and the trigger, and the right stick's up and down
// moves the target at up to 0.5 decades a second (diveSticks, e2_scene.js; never A or X, never while the sticks move you).
const SCENES = [['scale', 'The dive', 'One zoom from the Earth to the double helix.']];
const TABS = [['zoom', 'Zoom']];
const Z_TOP = DIVE_BANDS[0].z0, Z_BOT = DIVE_BANDS[DIVE_BANDS.length - 1].z1;
//#use SCENE_SHORT ctlsOf ctlShown~2
// z: the Z shown, ze: the target, v: the walk's speed; az, dE: the turn and the tilt added by hand (a page's own)
// zts, zh: the relay's time of the last move of the target by hand (whole ms) and whether it is still held (the room's
// ts and h: 1, src/SPEC.md section 8)
const X = { tab: 'zoom', scene: 'scale', ctl: {}, t0: 0, turn: 'off', z: Z_BOT, ze: Z_BOT, v: 0, az: 0, dE: 0, zt: 0, zts: 0, zh: 0 };
//#use XS
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set();
//#use orbit ctlValue ctlOf
//#use CAM_ALIAS camFor viewCam viewIs~2
//#use api NEXT

// the walk: one step of dt seconds towards X.ze; true when there
function diveWalk(dt) {
  const d = X.ze - X.z;
  if (Math.abs(d) < 1e-4) { X.z = X.ze; X.v = 0; return true; }
  const vmax = Math.min(0.6, 0.12 + 1.2 * Math.abs(d));
  X.v = Math.min(vmax, X.v + dt * 1.2);
  X.z += Math.sign(d) * Math.min(Math.abs(d), X.v * dt);
  return false;
}
// a new target (clamped to the story's range); hand: 1 a move by hand, 2 one still held (a drag, the stick), else none
// (the room's own, or the story's end)
function diveTarget(z, hand) {
  if (!isFinite(z)) return;
  X.ze = clamp(z, Z_BOT, Z_TOP);
  if (hand) { X.zts = Math.round(HOST.collab && HOST.collab.now ? HOST.collab.now() : Date.now()); X.zh = hand === 2 ? 1 : 0; }
  const sl = $('#dzSlider');
  if (sl && document.activeElement !== sl) sl.value = String(X.ze);
}
// what explore asks for: the sets' resting params (no keys here); the walk moves on, once a frame
function exploreTargets(now = performance.now()) {
  const dt = X.zt ? Math.min(0.1, Math.max(0, (now - X.zt) / 1000)) : 0;
  X.zt = now;
  diveWalk(dt);
  diveZoomSync(now);
  const out = {};
  for (const n in DEF) out[n] = XS[n];
  return out;
}
// the explore pane's read-out and band chips follow the target between renders (the wheel, keys, a pinch, the bead and
// the slider move it without one): on a page, at most 5 times a second, in place (the slider is never rewritten while
// it is held)
const DZS = { at: 0, ze: NaN, b: null };
function diveZoomSync(now) {
  if (X.ze === DZS.ze || now - DZS.at < 200 || (GL.renderer && GL.renderer.xr.isPresenting)) return;
  const rd = $('#dzRead');
  if (!rd || !rd.firstChild) return;
  DZS.at = now; DZS.ze = X.ze;
  const s = scaleReadout(X.ze).join('. ');
  if (rd.firstChild.nodeValue !== s) rd.firstChild.nodeValue = s;
  const b = diveBandAtZ(X.ze);
  if (b === DZS.b) return;
  DZS.b = b;
  for (const el of document.querySelectorAll('#pane-zoom [data-b]')) {
    const on = !!b && el.dataset.b === b.key;
    el.setAttribute('aria-pressed', String(on)); el.style.cssText = on ? 'background:var(--cyan);color:var(--panel-solid)' : '';
  }
}
//#use exploreStep pushState
function openScene(k) { renderAll(); }
//#use setCtl
// (sound effects: a control changed)
function ctlSound(k, key, v) { sfxAct('step', k, null); }
//#use showView flyTo orbitStep flyNear sceneCtl

// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the target (3 decimals), an outcome of a move by hand; followers
// glide there at the cap, never jump. The walk, the camera, the turn and tilt by hand, the stick's rate are each
// person's own. A move by hand carries ts (the relay's time of the move, whole ms) and h: 1 while still held (a drag of
// the bead, the stick); comparisons leave both out. v: the shape of this state (2: ts and h).
const COLLAB_V = 2;
//#use collabView collabSetView
function collabState() {
  const o = { v: COLLAB_V, z: Math.round(X.ze * 1000) / 1000 };
  if (X.zts) o.ts = X.zts;
  if (X.zh) o.h = 1;
  return o;
}
// every field is checked; unknown ones are ignored; only the target is set (ts and h kept, so state() gives the same
// back); nothing is published
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return;
  if (typeof v.z !== 'number' || !isFinite(v.z) || v.z < Z_BOT - 1e-9 || v.z > Z_TOP + 1e-9) return;
  X.zts = typeof v.ts === 'number' && isFinite(v.ts) && v.ts > 0 ? Math.round(v.ts) : 0;
  X.zh = v.h === 1 ? 1 : 0;
  if (Math.abs(v.z - X.ze) < 5e-4) return;
  diveTarget(v.z);
  renderAll();
}

//#use chip cap
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  $('#explore').addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'z') { diveTarget(parseFloat(b.dataset.v), 1); sfxAct('whoosh', 'scale', null, { dur: 0.8 }); renderAll(); }
    if (b.dataset.act === 'lens') { LENS.set(+b.dataset.v); renderAll(); }
  });
  $('#explore').addEventListener('input', ev => { if (ev.target.id === 'dzSlider') diveTarget(parseFloat(ev.target.value), 2); });
  $('#explore').addEventListener('change', ev => { if (ev.target.id === 'dzSlider') { diveTarget(parseFloat(ev.target.value), 1); renderAll(); } });
  renderAll();
  $('#viewctl').innerHTML = '';
  showTab(X.tab);
}
//#use setTurn showTab
function pickTab(k) { showTab(k); }
function renderAll() { renderZoom(); updateExtraLabels(); }
// the pane: out and in, a button a band, the slider (the target's Z: the Earth at the top)
function renderZoom() {
  const pane = $('#pane-zoom');
  if (!pane) return;
  const b = diveBandAtZ(X.ze);
  DZS.ze = X.ze; DZS.b = b;
  pane.innerHTML = `<div class="chips">${chip(`data-act="z" data-v="${Z_TOP}"`, '↑ Out to the Earth', false)}${chip(`data-act="z" data-v="${Z_BOT}"`, '↓ In to the helix', false)}</div>
    <div class="chips">${DIVE_BANDS.map(c => chip(`data-act="z" data-b="${c.key}" data-v="${((c.z0 + c.z1) / 2).toFixed(3)}"`, esc(c.name), c === b)).join('')}</div>
    <p class="grp-h">Zoom: the Earth at the top, the helix at the foot</p>
    <div style="display:flex;gap:14px;align-items:stretch"><input id="dzSlider" type="range" min="${Z_BOT}" max="${Z_TOP}" step="0.01" value="${X.ze}" aria-label="Zoom: log10 of the view's width in metres" aria-orientation="vertical" style="writing-mode:vertical-lr;direction:rtl;height:200px;width:28px;margin:0">
    <p class="sub" id="dzRead" style="margin:0">${esc(scaleReadout(X.ze).join('. '))}<br><br>The wheel, + and − zoom; drag the bead on the ladder, or click a landmark's name to glide there.</p></div>`;
  renderLens(pane);
}
// the camera's effects (LENS: air, blur, glow), this device's own choice. On the page only: a headset draws none, so the
// canvas pane (drawScenesPane, e6_panels.js) leaves the row out on purpose, the one row that has no twin
function renderLens(pane) {
  if (LENS.stub || LENS.can === false) return;
  const top = LENS.top === undefined ? LENS.step : LENS.top;
  pane.insertAdjacentHTML('beforeend', `<p class="grp-h">Camera effects (this device only)</p>
    <div class="chips">${[[3, 'Full'], [2, 'Less'], [1, 'Glow only'], [0, 'Off']].map(([n, w]) => chip(`data-act="lens" data-v="${n}"`, w, top === n)).join('')}</div>`);
}
//#use updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene: the ladder (diveLadderHit), or null
function pickWith(rc) { return diveLadderHit(rc.ray.origin, rc.ray.direction); }
// The ladder of powers of ten (sets/scale.js) as something to point at: a ray (world coordinates) taken into the scale's
// own frame (its group in GL.world) meets its plane (z = 0); a point beside the spine, from its names on the left to a
// little right of it, between its foot and its top, is on the ladder. Returns { kind: 'ladder', z: the Z of that height,
// mark: the landmark whose name is there (its index in SCALE_MARKS) or -1, point: the world point } or null.
const _dlm = new THREE.Matrix4(), _dlo = new THREE.Vector3(), _dld = new THREE.Vector3();
const DLAD = { loose: false };   // (loose: while the bead is dragged, any height counts, beside the ladder or not)
function diveLadderHit(o, d) {
  const g = GL.sets.scale && GL.sets.scale.group;
  if (!g || !g.visible) return null;
  g.updateWorldMatrix(true, false);
  _dlm.copy(g.matrixWorld).invert();
  _dlo.copy(o).applyMatrix4(_dlm); _dld.copy(d).transformDirection(_dlm);
  if (Math.abs(_dld.z) < 1e-6) return null;
  const t = -_dlo.z / _dld.z;
  if (!(t > 0)) return null;
  const h = scaleHit(_dlo.x + _dld.x * t, _dlo.y + _dld.y * t, DLAD.loose);
  if (!h) return null;
  return { kind: 'ladder', z: h.z, mark: h.mark, point: _dlo.clone().addScaledVector(_dld, t).applyMatrix4(g.matrixWorld) };
}
// a press let go on the ladder without moving: a landmark's name glides there, the spine sets the target at its height
function diveLadderClick(h) {
  diveTarget(h.mark >= 0 ? SCALE_MARKS[h.mark].L : h.z, 1);
  sfxAct('whoosh', 'scale', null, { dur: 0.8 });
  renderAll();
}
//#use pickAt
function pickPos(p) { return null; }
const pickText = p => ['', ''];
function choosePick(p) {}
// the canvas in explore mode: the wheel and a pinch move the target, a drag turns and tilts the scene about the focus
function bindCanvas() {
  const cv = GL.canvas, pts = new Map();
  let down = null, pinch = 0;
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    // (on the ladder in explore mode: the bead follows the pointer; else the scene turns)
    const lad = APP.mode === 'explore' && pts.size === 1 ? pickAt(ev.clientX, ev.clientY) : null;
    down = { x: ev.clientX, y: ev.clientY, moved: false, lad };
    orbit.held = !lad;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    if (!pts.has(ev.pointerId)) { if (APP.mode === 'explore' && !ev.buttons) cv.style.cursor = pickAt(ev.clientX, ev.clientY) ? 'ns-resize' : ''; return; }
    if (APP.mode !== 'explore') return;
    const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0 && d > 0) diveTarget(X.ze - Math.log10(d / pinch), 2);
      pinch = d; down.moved = true; return;
    }
    if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
    if (down && down.lad) {
      if (down.moved) { DLAD.loose = true; const h = pickAt(ev.clientX, ev.clientY); DLAD.loose = false; if (h) diveTarget(h.z, 2); }
      return;
    }
    if (down && down.moved) {
      X.az -= dx * 0.25;
      const E0 = diveTilt(X.z);
      // (within 30 to 80 degrees, but from straight down above Z 6 too: the first move never snaps the tilt by 10)
      X.dE = clamp(E0 + X.dE + dy * 0.25, 30, Math.max(80, E0)) - E0;
    }
  });
  const end = ev => {
    if (down && down.lad && pts.size === 1) {
      // (a cancelled drag, a phone's gesture or a lost capture, is let go too: the room never keeps h: 1)
      if (ev.type === 'pointerup' && !down.moved) diveLadderClick(down.lad); else if (down.moved || ev.type !== 'pointerup') { diveTarget(X.ze, 1); renderAll(); }
    }
    pts.delete(ev.pointerId);
    if (pts.size < 2 && pinch) { pinch = 0; diveTarget(X.ze, 1); }   // (a pinch let go: no longer held)
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    diveTarget(X.ze + Math.sign(ev.deltaY) * 0.1, 1);
  }, { passive: false });
  document.addEventListener('keydown', ev => {
    if (APP.mode !== 'explore' || ev.target.closest('input, textarea')) return;
    if (ev.key === '+' || ev.key === '=') diveTarget(X.ze - 0.1, 1);
    else if (ev.key === '-' || ev.key === '_') diveTarget(X.ze + 0.1, 1);
  });
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
// Around you, the one way in a headset: the fall fills the room. The focus 1.2 m ahead of your eyes and 0.7 m under them
// (about 0.9 m over the floor of someone 1.6 m to the eyes), a view unit XR.baseR metres (Z keeps its meaning: the view at
// the focus 0.72 m wide), level, turned only to face you (the rig's turn), never resized or turned by hand: the grip moves
// the panel only (xrGrabScene)
function xrPlaceLife() {
  if (!XR.on) return false;
  const P = DIVE.seat;
  P.m = XR.baseR; XR.R = P.m; XR.hitR = 1.15; XR.target.set(0, 0, 0);
  GL.world.quaternion.identity(); GL.world.scale.setScalar(XR.R);
  GL.world.position.set(0, -P.below, -P.ahead);
  return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene
// the trigger on the ladder of powers of ten (explore mode): held, the bead follows the ray; let go unmoved, a
// landmark's name glides there (diveLadderHit, e4_explore.js); anywhere else as every story (dragging turns the scene:
// the shared xrPressScene, xrDrag and xrReleaseScene ask these three first, S3; true: the ladder's, in any mode)
function xrPressOwn(c, h) {
  if (h.kind === 'ladder') { if (APP.mode === 'explore') { c.press = { kind: 'ladder', h, y0: h.z, moved: false }; buzz(c, 0.2, 12); } return true; }
}
//#use xrRelease xrReleaseScene
function xrReleaseOwn(c, p) {
  if (p.kind === 'ladder') { if (p.moved) { diveTarget(X.ze, 1); renderAll(); } else { buzz(c); diveLadderClick(p.h); } return true; }
}
//#use xrGrab
// the grip holds the panel only: the world is the room
function xrGrabScene() { return true; }
//#use _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit
// what a controller points at: the ladder, else the scene as every story
function xrSceneHit(c) { return diveLadderHit(c.o, c.d) || xrBallHit(c); }
//#use xrDrag
function xrDragOwn(c) {
  const p = c.press;
  if (p && p.kind === 'ladder') {
    DLAD.loose = true; const h = diveLadderHit(c.o, c.d); DLAD.loose = false;
    if (h && Math.abs(h.z - p.y0) > 0.03) p.moved = true;
    if (h && p.moved) diveTarget(h.z, 2);
  }
}
// the right stick zooms the target here (diveSticks, e2_scene.js), not the engine's orbit
function xrSticks() { return false; }
//#use _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup

// (no cap of the story's own on the scene's size: the world is the room, a view unit always XR.baseR metres)
//#use xrCap
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
// the story's own part of the main panel's signature (sigMain): the view's width at its foot (xrHint: it
// changes about 12 times a story, never each frame)
const sigMainS = () => xrHint();
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, diveBandAtZ(X.ze).key, xrHint()].join('|');
}
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
// under the story, how wide the view is about the middle of the band that leads (src/SPEC.md, section 6, "Canvas twin"): nothing that changes each
// frame or second is on any card (in a shared room the room's own hint takes its place there: drawMain)
const ZHINT = {}, xrHint = () => { const b = diveBandAtZ(DIVE.z); return ZHINT[b.key] || (ZHINT[b.key] = diveView(Math.pow(10, (b.z0 + b.z1) / 2))); };
// the main panel is the engine's drawMain; under the story it draws the hint
//#use drawMain
function drawMainFoot(ctx, P, story) {
  if (!story) return;
  ctx.fillStyle = VC.line; ctx.fillRect(36, P.h - 96, P.w - 72, 2);
  textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : xrHint(), 44, P.h - 74, P.w - 88, 22, 30, VC.faint);
}

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js
function drawTabPane(ctx, P, x, y, W, bottom) {
  ({ scenes: drawScenesPane }[X.tab] || drawScenesPane)(ctx, P, x, y, W, bottom);
}
//#use flow head~2 vSlider stats
// out and in, a button a band (renderZoom's twin; the slider is the page's: in a headset, the ladder's bead; and the
// camera's effects are the page's alone, renderLens: a headset draws none)
function drawScenesPane(ctx, P, x, y, W, bottom) {
  const bw = (W - 12) / 2, b = diveBandAtZ(X.ze);
  vButton(ctx, P, 'z:out', x, y, bw, 52, '↑ Out to the Earth', () => { diveTarget(Z_TOP); renderAll(); }, { px: 22 });
  vButton(ctx, P, 'z:in', x + bw + 12, y, bw, 52, '↓ In to the helix', () => { diveTarget(Z_BOT); renderAll(); }, { px: 22 });
  y += 68;
  y += flow(ctx, P, DIVE_BANDS.map(c => ({ id: 'band:' + c.key, label: c.name, on: c === b, fn: () => { diveTarget((c.z0 + c.z1) / 2); renderAll(); } })), x, y, W, bottom, { px: 21, h: 50 }) + 16;
  if (y + 40 < bottom) textBlock(ctx, xrHint(), x, Math.max(y, bottom - 40), W, 22, 30, VC.faint, 400, 1);
}

//#use sigFoot drawFoot drawFootX
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only by default. A recording, audio/narration.mp3 in the package (and NARRATION_SYNC in e3_story.js to
// match it), is played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
//#use narrationFile hasNarration
// (audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it do nothing)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); DAF.at = 0; DAF.d = 0; if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go; DAF: a pause, seek or mode change is no slow frame to make up)
  }
}
//#use audioSync
// While the narration plays it is the clock, but only by nudging the story's pace, never by a jump or a hold: the zoom
// never stops or skips while the voice lags or runs ahead (src/SPEC.md, section 1; the engine's audioFollow jumps the
// clock to the sound 0.6 s away and holds it with a stalled one). AUD.follow(t) gives t + 0.2 d for a sound d seconds
// off within 0.6 s, else the sound's place: d is read back from it. While the sound is known to play, the clock also
// keeps the time a slow frame lost to the frame's 0.1 s cap (the sound does not wait for frames; up to 0.5 s a frame),
// then closes what is left at most 25 % faster or slower. A sound more than 4 s off (it stalled, or came back after a
// pause) is moved to the story instead (AUD.seeked: the next sync plays it from the story's place).
const DAF = { at: 0, d: 0 };
function audioFollow() {
  // (a gap over 0.5 s is no slow frame but a pause, a hidden tab or a stall: nothing to make up, never a jump)
  const now = performance.now(), gap = DAF.at ? (now - DAF.at) / 1000 : 0, real = gap > 0.5 ? 0 : Math.max(0, gap), dt = Math.min(0.1, real);
  DAF.at = now;
  if (!AUD || SLIDE.tail) return;
  if (ARR.R) { APP.t = arrFollow(APP.t); return; }   // (an arrangement's own recording: as every story)
  const g = AUD.follow(APP.t) - APP.t;
  if (!g) return;
  APP.t += real - dt;
  const d = (Math.abs(g) < 0.13 ? g / 0.2 : g) - (real - dt);
  if (Math.abs(d) > 4) { AUD.seeked(); DAF.d = 0; return; }
  // (the lag smoothed over about a second: a media element's coarse currentTime would otherwise jitter the pace)
  DAF.d = (DAF.d || 0) + (d - (DAF.d || 0)) * Math.min(1, dt);
  APP.t += clamp(0.5 * DAF.d, -0.25, 0.25) * dt;
}
//#use audioLabel audioToggle SLIDE
// No slideshow here: the story never waits at a chapter's end (src/SPEC.md, section 11, item 6: one shot, no stop). The
// switch reads off and does nothing in this story; the page's row with Next and the switch is hidden (slideDOM).
const slidesOn = () => false;
//#use slideStop slideVoice slideStep slideTail slideSound slideNext
function slideToggle() {}
//#use slideSig SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// the page's slideshow row (Next and the switch): hidden in this story, which never waits (slidesOn); its mark is left
// so the next story's slideDOM shows the row again
function slideDOM() {
  const row = $('#slides');
  if (!row || row.dataset.s === 'dive3') return;
  row.dataset.s = 'dive3'; row.hidden = true;
  const bar = $('#btnNextBar');
  if (bar) bar.hidden = true;
}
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
    // carry on from where the story is: the target and the shown Z both the story's Z now (src/SPEC.md, section 8)
    const z = diveZ(storyT(this.t));
    X.z = z; X.v = 0; X.zt = 0; X.az = 0; X.dE = 0; X.zts = 0; X.zh = 0; diveTarget(z);   // (no move by hand yet: no old ts or h)
    X.t0 = performance.now();
    orbit.cur = storyCam(storyT(this.t)).slice(0, 6); orbit.to = null;
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    if (X.zh) diveTarget(X.ze, 1);   // (a drag, a pinch or the stick cut off by the story: let go, never h: 1 left behind)
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle
// a frame of the story or of explore mode: the engine's own part `frame`, pasted here (22 December 2026) for the one line
// that differs, the lens's (LENS, src/sets/lens.js); a change to the engine's part is brought over by hand (test L). The story's hooks: frameLife() (a life-size view, which stands neither further
// back nor shifted: the PET scanner's), frameLow(vn, ke) (more of explore's view eased: LOW, where the story has it) and
// frameFloor(S) (passthrough: the story's own floor hidden)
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
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  if (!xr && pageIdle(now, dt)) { window.__frames = (window.__frames || 0) + 1; return; }   // (a page at rest: nothing changed, nothing drawn)
  if (!xr) labelRead();   // (the panel's and the timeline's places, before the frame writes anything: placeLabels)
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts, storyOwn()); tSet = ts;   // (the frame's own object, filled again: M5)
    const v = storyCam(ts);
    GL.nf = v[6];
    if (xr) xrPlace(v, dt); else { applyCamera(v); keepCamera(S, ts); }
    updateStoryDOM(ts);
    updateTimeline(APP.t, APP.playing);
  } else {
    const pn = performance.now();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    // (a wide view stands further back on a phone held upright, and its target's shift clear of the side panel, FIT,
    // goes back where there is none: both eased as the views change)
    // (neither for a life-size view: the story's frameLife; and the story's own eased views: frameLow)
    const vn = viewCam(X.scene) || 'default', life = frameLife(), fs = life ? [0, 0, 0] : fitShift(X.scene, vn), ke = 1 - Math.exp(-dt * 3);
    GL.nf += ((life ? 1 : narrowOf(X.scene, vn)) - GL.nf) * ke;
    for (let i = 0; i < 3; i++) EXV[7 + i] += (fs[i] - EXV[7 + i]) * ke;
    frameLow(vn, ke);
    orbitStep(xr ? pn : now);
    for (let i = 0; i < 6; i++) EXV[i] = orbit.cur[i];
    if (xr) xrPlace(orbit.cur, dt); else { applyCamera(EXV); keepCamera(S, null); }
  }
  frameFloor(S);   // (in passthrough the room's own floor, where the story has one of its own)
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  // (dive3's one changed line: on the page the lens draws the frame, unless it is off; in a headset always straight. It has the
  // sets' time: the story's own in the story, the wall clock in explore, so its grain and haze go on there)
  if (GL.renderer.xr.isPresenting || !LENS.draw(GL.renderer, GL.scene, GL.camera, DIVE.z, tSet, dt)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}
//#use applyTheme LOAD
// ------------------------------------------------------------- the load --
// (src/SPEC.md, section 7) The steps of LOAD run in turns. In a headset you move your head while the loading card stands there, so
// a turn is LOAD_MS after a frame of the session's own, begun once that frame has been handed over, and the next waits for the next frame; a
// page without a session, or whose session shows no frames (put away, or a test's), works 40 ms at a time as every story does.
// A step gives: false, it is done; true, more to do in this turn or the next; LOAD_REST, enough for one frame (it has sent the card much): the turn is
// over where there are frames to keep, else it goes on; LOAD_WAIT, it waits for a file or the driver: the turn is over; or a generator, which gives
// the same (nothing: true) at each yield and stops where the turn ends (diveLate, dive.js).
// Without frames to keep, a turn follows the last by a message, not a timer: a tab in the background wakes its timers once a second only.
const LOAD_REST = 'rest', LOAD_WAIT = 'wait', LOAD_MS = 4, PACE = { ses: null, at: -1e9, due: false, said: 0, lab: '', n: 0, ch: null };
const loadPaced = () => !!HOST.session && performance.now() - PACE.at < 150;
function loadBeat(s) {
  s.requestAnimationFrame(() => {
    if (LOAD.gone || LOAD.done || PACE.ses !== s) return;
    PACE.at = performance.now(); PACE.n++; loadBeat(s);
    if (PACE.due) { PACE.due = false; clearTimeout(LOAD.t); LOAD.t = setTimeout(loadStep, 0); }
  });
}
// (wait: the last turn ended waiting for something)
function loadNext(wait) {
  const s = HOST.session || null;
  if (s !== PACE.ses) { PACE.ses = s; if (s) { PACE.at = performance.now(); loadBeat(s); } }
  // (200 ms without a frame: on by the clock, until one comes)
  PACE.due = loadPaced();
  if (!PACE.due && !wait && typeof MessageChannel !== 'undefined') {
    if (!PACE.ch) { PACE.ch = new MessageChannel(); PACE.ch.port1.onmessage = () => { if (!LOAD.gone) loadStep(); }; }
    PACE.ch.port2.postMessage(0); return;
  }
  LOAD.t = setTimeout(PACE.due ? () => { PACE.due = false; loadStep(); } : loadStep, PACE.due ? 200 : 0);
}
let loadRun = null;   // (the generator a step gave, until it is done)
function loadStep() {
  LOAD.t = 0; const t0 = performance.now(), paced = loadPaced(); DIVE_TURN.end = t0 + (paced ? LOAD_MS : 40);
  let rest = false, wait = false;
  while (!LOAD.gone && LOAD.i < LOAD.steps.length && !rest && !diveLate()) {
    const [label, fn, scene] = LOAD.steps[LOAD.i], t1 = performance.now(); let more = false;
    try {
      do {
        const r = loadRun ? loadRun.next() : fn(), v = loadRun ? r.value : r;
        if (loadRun) { more = !r.done; if (!more) loadRun = null; } else if (r && typeof r.next === 'function') { loadRun = r; more = true; } else more = r === true || r === LOAD_REST || r === LOAD_WAIT;
        wait = more && v === LOAD_WAIT; rest = wait || (more && paced && v === LOAD_REST);
      } while (more && !rest && !diveLate() && loadRun);
    } catch (err) {
      DIVE_TURN.end = Infinity;
      if (!scene) throw err;
      console.error(err);
      $('#nogl').style.display = 'grid';
      $('#loading').classList.add('gone');
      return;
    }
    LOAD.ms.push([label, Math.round(10 * (performance.now() - t1)) / 10]);
    if (!more) { LOAD.i++; LOAD.part = 0; }
    loadSay();
  }
  DIVE_TURN.end = Infinity;
  if (!LOAD.gone && LOAD.i < LOAD.steps.length) loadNext(wait);
}
// how far it is: a step counts as long as it takes (its fourth number, measured on a Quest 3), and what is done of it by itself (LOAD.part, 0 to
// 1). In a headset at most four times a second, since the shell draws its card and sends it whole for each new word or number
function loadSay() {
  if (!HOST.progress) return;
  const S = LOAD.steps, now = performance.now(), next = S[LOAD.i], lab = next ? next[0] : '', w = s => s[3] || 1;
  if (next && loadPaced() && now - PACE.said < 250) return;
  PACE.said = now; let all = 0, on = 0; S.forEach((s, i) => { all += w(s); if (i < LOAD.i) on += w(s); });
  HOST.progress(next ? on + w(next) * Math.min(1, LOAD.part || 0) : all, all, lab);
}
// ---- to the card, before anything shows ----
// All a set draws with goes to the card in the load, so its first frame has only drawing to do: its programs asked for (linked side
// by side by the driver, one a frame, never waited for), its numbers (at most SEND_MB a frame) and its pictures, a strip at a time; and at
// the end each thing drawn once with each of its materials (userData.alt: the others it may take), unseen, into a target of its own,
// when its program is ready: the first use of a program costs a frame's time too, and at most one is first used in a frame.
const SEND_MB = 1e6, SEND = { seen: new Set(), draw: [], sent: 0, sc: null, cam: null, put: null };
const sendDone = n => { SEND.sent += n; if (SEND.sent < SEND_MB) return false; SEND.sent = 0; return true; };
function sendFind(s) {
  const L = { pairs: [], arrays: [], tex: [] }, one = (v, to) => { if (v && !SEND.seen.has(v)) { SEND.seen.add(v); to.push(v); } }, geo = g => { for (const k in g.attributes) { const a = g.attributes[k]; if (!SEND.seen.has(a.data || a)) { SEND.seen.add(a.data || a); L.arrays.push(a); } } };
  s.group.traverse(o => {
    if (!o.geometry || !o.material) return; geo(o.geometry);
    for (const m of [].concat(o.material, o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [])) {
      if (!m || !m.isMaterial) continue; L.pairs.push({ o, m }); one(m.map, L.tex);
      for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v && v.isTexture) one(v, L.tex); }
    }
  });
  for (const g of s.prime || []) if (g && g.attributes) geo(g);
  L.tex = L.tex.filter(t => t.version > 0 && t.image && !t.isRenderTargetTexture); return L;
}
// a stand-in for the scene with its lights, holding one thing under one material. The shell's compile asks each program for its uniforms at once,
// as r128 did (three-compat.js, link), and that waits until the driver has linked it, 5 to 10 ms on a Quest 3: so while it runs
// the program has none to give (link looks first), and it is asked in diveFirst, when it is ready
function sendAsk({ o, m }) {
  const r = GL.renderer, hid = [], sc = SEND.sc = SEND.sc || new THREE.Scene();
  sc.children = GL.scene.children.filter(x => x.isLight).concat({ traverse: f => {
    const m0 = o.material; o.material = m; try { f(o); } finally { o.material = m0; }
    const q = r.properties.get(m).currentProgram; if (q && q.getUniforms) { hid.push([q, q.getUniforms]); q.getUniforms = null; }
  }, traverseVisible() {} });
  try { r.compile(sc, GL.camera); } catch (e) { /* made at its first use instead */ } finally { sc.children = []; for (const [q, f] of hid) q.getUniforms = f; }
}
function* diveSend(s) {
  const r = GL.renderer, L = sendFind(s), n = L.pairs.length + L.arrays.length + L.tex.length; let k = 0; const on = () => { LOAD.part = ++k / n; };
  // (asking for one takes the page 4 to 5 ms on a Quest 3: a turn of its own)
  for (const p of L.pairs) {
    if (loadPaced() && DIVE_TURN.end - performance.now() < LOAD_MS - 1) yield LOAD_REST;
    const q = r.info.programs ? r.info.programs.length : 0; sendAsk(p); SEND.draw.push(p); on();
    yield r.info.programs && r.info.programs.length > q ? LOAD_REST : true;
  }
  // (a thing nobody sees, of nothing but arrays: three.js sends what a mesh holds before it finds there is nothing to draw)
  const h = SEND.put = SEND.put || Object.assign(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ visible: false })), { frustumCulled: false }), g = h.geometry;
  let b = 0; const go = () => { sendDraw(h); for (const x of Object.keys(g.attributes)) g.deleteAttribute(x); b = 0; };
  for (const a of L.arrays) { const z = (a.data || a).array.byteLength; if (b && b + z > SEND_MB) { go(); yield LOAD_REST; } g.setAttribute(b ? 'a' + k : 'position', a); b += z; on(); }
  if (b) { const z = b; go(); yield sendDone(z) ? LOAD_REST : true; }
  for (const t of L.tex) { yield* sendPicture(t); on(); }
  s.primed = true;
}
// (the target as the headset's own is, four samples a pixel and a depth: a driver makes some of a program for the kind of target, and with a plain
// one the first jump to chapter 9 still had two frames of 25 ms)
function sendDraw(o) {
  const r = GL.renderer, sc = SEND.sc = SEND.sc || new THREE.Scene(), rt = SEND.rt = SEND.rt || new THREE.WebGLRenderTarget(4, 4, { samples: HOST.session ? 4 : 0 }), was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;   // (primeRT and the camera that looks away: as primeStep's)
  if (!SEND.cam) { const c = SEND.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 10); c.position.set(0, 1e5, 0); c.lookAt(0, 2e5, 0); c.updateMatrixWorld(); }
  sc.children = GL.scene.children.filter(x => x.isLight).concat(o); r.xr.enabled = false; r.autoClear = false;
  try { r.setRenderTarget(rt); r.render(sc, SEND.cam); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; sc.children = []; }
}
// a picture in strips of at most a quarter of SEND_MB's bytes a call to the card, its smaller copies made after the last
function* sendPicture(t) {
  const r = GL.renderer, im = t.image, d = im.data, deep = t.isDataArrayTexture ? im.depth : 1, red = t.format === THREE.RedFormat, B = red ? 1 : 4, bytes = im.width * im.height * B;   // (one number a texel or four)
  if (!d || !t.source || !r.capabilities.isWebGL2 || !r.state.pixelStorei || !red && t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType || t.flipY || t.premultiplyAlpha) { r.initTexture(t); yield sendDone(bytes * deep) ? LOAD_REST : true; return; }
  const gl = r.getContext(), S = r.state, F = red ? gl.RED : gl.RGBA, T = deep > 1 || t.isDataArrayTexture ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, rows = Math.max(1, Math.min(im.height, Math.floor(SEND_MB / 4 / (im.width * B))));
  t.source.dataReady = false; try { r.initTexture(t); } finally { t.source.dataReady = true; }   // (its room on the card alone)
  const x = r.properties.get(t).__webglTexture; yield LOAD_REST;
  for (let z = 0; z < deep; z++) for (let y = 0; y < im.height; y += rows) {
    const n = Math.min(rows, im.height - y), part = d.subarray(B * im.width * (y + im.height * z), B * im.width * (y + n + im.height * z));
    S.bindTexture(T, x); S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); S.pixelStorei(gl.UNPACK_ALIGNMENT, B); S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    if (T === gl.TEXTURE_2D) gl.texSubImage2D(T, 0, 0, y, im.width, n, F, gl.UNSIGNED_BYTE, part); else gl.texSubImage3D(T, 0, 0, y, z, im.width, n, 1, F, gl.UNSIGNED_BYTE, part);
    yield sendDone(part.byteLength) ? LOAD_REST : true;
  }
  if (t.generateMipmaps) { S.bindTexture(T, x); gl.generateMipmap(T); yield LOAD_REST; }
}
// everything drawn once: whatever is ready first, a new program a frame
function* diveFirst() {
  const r = GL.renderer, seen = new Set(), all = SEND.draw.length, t0 = performance.now();
  while (SEND.draw.length) {
    const ready = p => { const q = r.properties.get(p.m).currentProgram; return !q || !q.isReady || q.isReady(); };
    let i = SEND.draw.findIndex(ready); if (i < 0) { if (performance.now() - t0 < 8000) { yield LOAD_WAIT; continue; } i = 0; }
    const { o, m } = SEND.draw.splice(i, 1)[0], g = o.geometry, q = r.properties.get(m).currentProgram, fresh = !!q && !seen.has(q); if (q) seen.add(q);
    if (fresh && q.getUniforms) { try { q.getUniforms(); } catch (e) { /* asked again as it is drawn */ } yield LOAD_REST; }   // (its uniforms and its driver's words, 3 to 5 ms of asking and answering: a frame of their own, before its first draw)
    const K = o.isPoints ? THREE.Points : o.isLineSegments ? THREE.LineSegments : o.isLine ? THREE.Line : o.isSprite ? THREE.Sprite : THREE.Mesh, st = K === THREE.Sprite ? new K(m) : new K(g, m), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount;
    st.frustumCulled = false; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
    try { sendDraw(st); } catch (e) { console.warn('dive3: not drawn ahead', e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; }
    LOAD.part = 1 - SEND.draw.length / all; yield fresh ? LOAD_REST : true;
  }
}
// the engine's and the shell's own things in this story's scene (its panels, signs and tips, the controllers' dots, the shell's cards and notes): xrWarm
// has compiled their kinds on a bare triangle, but three.js r187 keys a program by its geometry's normals too, and these are planes and
// balls that have them; so each kind once more as it is drawn, and drawn once with the rest. Kept, as xrWarm's are
function diveKinds() {
  const G = new THREE.Group(), t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), g = new THREE.PlaneGeometry(1, 1), flat = { transparent: true, depthTest: false, depthWrite: false }; t.needsUpdate = true;
  for (const o of [{ map: t, ...flat }, { map: t, ...flat, side: THREE.DoubleSide }, { map: t, transparent: true, alphaTest: 0.1 }, { color: 0xffffff, ...flat }]) G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial(o)));
  if (XR.warmed) XR.warmed.traverse(o => { if (o.material) SEND.draw.push({ o, m: o.material }); });
  XR.warmed2 = G; return { group: G };
}
// the headset's two panels painted and sent before the story's first frame, which would otherwise do both at once (in a session only: a page
// that never enters a headset makes no canvas). They are painted as that frame will want them, in the font it will have, and kept
// if it agrees (XR.last, initEnd); a paint and its sending never share a frame, since the browser draws a canvas only when it is asked for it
function* divePanels() {
  if (!HOST.session) return;
  if (document.fonts && !XR.fontOK) { let in_ = false; Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => { XR.fontOK = 1; TXW.clear(); }).catch(() => {}).then(() => { in_ = true; }); const t0 = performance.now(); while (!in_ && performance.now() - t0 < 1500) yield LOAD_WAIT; }
  if (APP.mode === 'story') updateStoryDOM(storyT(APP.t)); XR.last = [];
  for (const P of [XR.main, XR.foot]) {
    yield LOAD_REST; panelLook(P, performance.now(), true); yield LOAD_REST; yield LOAD_REST; GL.renderer.initTexture(P.tex); XR.last.push(P.last);
    yield LOAD_REST; if (P.back && P.back.t === undefined) panelBackDraw(P.back, true);
  }
}
// the first frame gone through once, a part a turn and unseen (in a session): it took 12 ms on a Quest 3, most of them the browser compiling what had
// never run and three.js meeting each thing for the first time. All it sets, the frame itself sets again
function* diveOnce() {
  if (!HOST.session || APP.mode !== 'story') return;
  const r = GL.renderer, ts = storyT(APP.t), S = storyState(ts, storyOwn()); storyCam(ts); yield LOAD_REST;
  // (the clear stays the loading card's: in AR your room, not the sky)
  const c = r.getClearColor(new THREE.Color()), k = r.getClearAlpha(); try { updateSets(S, ts, 0, true); updateLight(true); } finally { r.setClearColor(c, k); } yield LOAD_REST;
  sendDraw(GL.rig); yield LOAD_REST;
}
// Enter VR and Enter AR are the story's from its last step on, as in every story: xrSetup, which hangs them, runs some turns before it here (the panels
// it makes are painted ahead), and a session begun in between stood without a frame until the story was built, with the Stories
// screen it was asked from lost (xrEnterScene twice). So until then a press does nothing, and a button not yet shown stays unseen
{ const go = xrStart; xrStart = mode => (LOAD.done ? go(mode) : undefined); }
const BTN = [];
function btnHold(over) {
  for (const b of BTN.splice(0)) b.style.display = '';
  if (!over) for (const b of [$('#btnVR'), $('#btnAR')]) if (b.hidden) { b.style.display = 'none'; BTN.push(b); }
}
// The load (src/SPEC.md, section 7): the scene; every set made and the frames composed (diveMake), the data files on their way; they and
// the grain in (diveFetch), the land's heights and the backdrop (diveGround); each level's geometry (buildSet) and it to the card
// (diveSend); then the story, explore mode and the panels, and each thing drawn once (diveFirst). Seeking never builds.
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', function* () { buildScene($('#gl')); yield LOAD_REST; }, true], ['Setting up the scene', diveMake, true],   // (a frame each: the shell's card draws its new words in the next)
   
    ['Fetching the models', diveFetch, true, 40], ['Fetching the models', diveGround, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true, 6], [l, () => diveSend(GL.sets[k]), true, 4]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => diveSend({ group: DIVE.bg }), true],
    ['Setting up the camera', () => !!(LENS.warm && !GL.renderer.xr.isPresenting && LENS.warm(GL.renderer)), true],
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
    }],
    ['Writing the story', () => { buildStory(); }],
    ['Writing the story', () => {
      buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],
    ['Making the headset panels', () => { audioInit(); xrSetup(); btnHold(); }],
    ['Making the headset panels', () => xrWarm()],
    ['Making the headset panels', () => diveSend(diveKinds()), true],
    ['Sending the scenes to the card', diveFirst, true, 20],
    ['Making the headset panels', divePanels, true, 2], ['Making the headset panels', diveOnce, true],
    ['Making the headset panels', () => { LOAD.done = true; btnHold(true); initEnd(); }]);
  loadSay();
  if (HOST.session) loadNext(); else loadStep();   // (in a headset the first turn too waits for a frame)
}
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&z=<Z> (the target: log10 of the view's width in metres), &now (no walk: there at once)
    if (hp.has('z')) diveTarget(parseFloat(hp.get('z')));
    if (hp.has('now')) { X.z = X.ze; X.v = 0; }
    renderAll();
  }
//#use initGo
  if (XR.last && XR.on) [XR.main, XR.foot].forEach((P, i) => { P.last = XR.last[i]; });   // (divePanels: a panel that shows something else by now is painted again)
}
// (asked for in a job of its own, once this whole program has returned: a browser with someone listening in notes for each timer where it
// was set, and to find the line in a function of 900 KB took it 23 ms on a Quest 3)
Promise.resolve().then(() => { if (!LOAD.gone) LOAD.t = setTimeout(init, 40); });

//#use ARR

// what the app shell needs to change story (the same contract as stories/<key>.js)
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state explore's target, and there are no effects
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // (the engine's storyReturn lines for info and openStories, carried in this story's own copy of
  // the object, which keeps its own dispose: dive, its source, is still on tools/packages/check.mjs's INFO_TODO, a list a
  // new story never joins)
  // (the declared hook, the modularity review's row 7) what the shell reads of a story, as functions made once (T_END is a
  // let and building changes every frame; automatic quality reads building once a frame, so nothing is made per read):
  // its chapters, end and chapters' ends on the narration's clock, its camera, its sets still building between frames
  // (buildTurn's GL.jobPend) or waiting to go to the card (PRIME's queue), and its headset Stories screen. v: 1; the shell
  // gives a story without info the same members read through its peek, v: 0 (legacyInfo, docs/agents/shell.md)
  info: {
    v: 1,
    chapters: () => CH,
    end: () => T_END,
    chapterEnds: () => CH.map(c => narrT(c.b)),
    camera: () => GL.camera,
    building: () => !!(GL.jobPend === true || (typeof PRIME !== 'undefined' && PRIME.q.length)),
    inXR: () => !!XR.on,
    stories: () => !!XR.stories,
    inStory: () => !!XR.inStory,
  },
  // the one write: the headset's Stories screen opened where the shell hosts it (xrHomeOK), on the story's own panel at
  // once where it does not; inStory: the Stories screen's Back goes to the story. Whether the Stories screen is open
  openStories(inStory) { const k = typeof xrHomeOK !== 'function' || xrHomeOK(); XR.stories = k; XR.inStory = !k || !!inStory; return !!XR.stories; },
  // for tests and the browser console: HOST.cur.peek('APP.t')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); SEND.draw.length = 0; SEND.seen.clear(); if (SEND.rt) SEND.rt.dispose(); if (SEND.put) { SEND.put.geometry.dispose(); SEND.put.material.dispose(); } SEND.rt = SEND.put = null; clearTimeout(xrMsg.t);
    if (PACE.ch) { PACE.ch.port1.onmessage = null; PACE.ch.port1.close(); PACE.ch = null; } btnHold(true);
    // (drawn once in the load, so on the card: xrWarm's shapes, and diveKinds' whole; xrWarm's own materials stay, as in every story, for their programs)
    for (const w of [XR.warmed, XR.warmed2]) if (w) w.traverse(o => { if (o.geometry) o.geometry.dispose(); if (w === XR.warmed2 && o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    if (GL.mo) GL.mo.disconnect();
    LENS.dispose();
    if (ZPANEL.el) ZPANEL.el.remove();   // (the read-out added to the shell's panel)
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
    if (FORMS.dispose) FORMS.dispose();   // (last: the pictures and the data files, those still on their way too)
  },
};
}));
