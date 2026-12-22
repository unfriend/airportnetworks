//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('dive3', function (HOST) {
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
  land: { w: 1024, h: 512, proj: 'equirect', rle: 'gCCAIIAggCCAIIAggCCAIIAggCCAIIAggCCAIIAggCCAIIAg4AxZyBKIDB0IHQhZOAWcEvQIIQghBEUMEQQJ+AHdAYASuAgFHO0BeBEcGQj9AfwRlAgFGCUEDQjVASQ9BBEQKRipAXQF3BHwB6kCBAkkHQiBAwgdOCWoBgnkCogIiQEEaQwVLDEEjQMQZYQGGQQF4ArIByUYBSAJDD0IiQEgBQTNAwhlhAYJGBEQESANwAIltAe8BwkILRwNCCEMFRB9IL0EuAUVCAUIHSwRHCHcAjmoB7gHUQgNNJEBJMUEiAMFDA0UCQwF/AEZLAkcDQQR9AJFrAeMBxEYbQgtCH1I/QMQDYADBRhhhAIRWAnkAhUUJQgNlAfIB1kECQwtDFFciQTYAhUQDQgZFEm4BAnAAU2MB9AGHXhVCGF4kQTUAgkEKQgdMBGcBjkcBQQJ7AbYBgUEEQQRTEUEDSwJBEVQrQToAgUEYVgFiAYhDCncBogGHUQtEBUwMQiNASDFBOwCBQwZCA0EJRAN+AY90AbsBgUMGRQdKBEMCQwNBA0IZSDJBBgFiAMpFB3kBikkBcQG5AURBB1gCQwRGAlkCRAdBDVMtQQICYQDIQQRJCHsDdAFBSQhNAloHRwNGBkIBRA9YAkcjQSIAzEcEQgNgAclzAawBSWAAQnEAU0ECWDZBPgCHYQHBTgl2AakBTUQDcQBISQFBIUBVAUErQQYCYQDDbQEHewCSbwGmAUhCA0UDTARMBEYFQQNFDUcHQQVBBUQGWydBCAFuAcp2AIdBHmEBowFFQQJKC0kDSwVCBEEITQZhAEFdBFI0QOcB0WwAgUEERgRBJUBBAWYAg0YBXwFtAKcBQUUDRA9GC0kNSQFGCE8CQQV/AHBA/wGRbwC5QEEDYwCIQglmAPIBYUBEAUoIQgFCBkQSQRJ8AG9A+wGMeABCUyZAvgBCQw5CBkQBQgN6ALYBQUECSQdBB0QCSwZECUQiQH8AZkDBAUcEcQGOawCqQKUAkEIBSAtzALsBSm0AREUHQg9BCGIApkDBA3cBi2oAgkEnQK0AgXQA/gELdgFiQMEHdAGKbgCCQSFAhAV+AX4BFnMAQ0gHQQNkAOBA+wGIcwC/QEMBQgFlAIFMAm8A/wEYWQZLC0QOSAhFBUIEQgJ/AHpAgQpzAYtkAI5CO0BHCUQFUwVsAEdpAP4BGEMCUgFEBEsBQQdGDEcIQwtBDH0AcUCBAkEFQwF6AYNCAWYARVkPQTlARh1ODmYARWgA/gETQglCAkUCRQdBAUcDQwlBAUMLRwhDAUEMQQt9AHRAggd3AYhlAEFNAUwCRCdAgRRBFUECQhFyATwBEUMKQQhDBEMHSRFDBUsJQw5GBn0AdkCBBnUBiGYAS0YCRQJIKUEiAEtkAPsBEEUbQghMDEQESwpFC0IDQQJBCHcAekCDAnQBiWYAS0cBRgZHIkEBA1wOQgx4ALwBDkQeQwdNCkQCTQtBIUB1AH5AsgGMZQBLRARCBEIJRSJBAQFdEUILdQCEfAEJRydATgRGB0oNQhxBA0EEbgBFQQFCKECECXMBjGIATEMHQxJCIUEJA0YDQgJBAkMddQCHegBEfACCTyVAVwpOBkMmQHIAQUEBQSxAgwh0AYFCB14QQwlFC0MkQQY5QG0Ag3oAQUIHQQRBBWEA6EBVC0ovQEEFdwBiQIEHQwdkAEF+AIRCAUIDQQFlAItbEUQXQQFCJkECPEBBEkMBdwB4AFhDAUEDewBCawBcUgxKGkIVQQhoAEdCP0BCAkMBRwZ/AMFBBEEDQQNBBmgA0EQZQjlBuQByAG9AcgBERgFWLEBOC1IVQxZBAkICZABFQidAgQp5AMFBAUEBQgpBDnEAg1UPRDVB+QBxAHxAXARCAkEGRAJEBE0qQEEBQQFIAkQKVARIAUEBQQFHHGMASEIBQi1AtwDBQxtDAUIDbACDQQJPEUI2QdcEQxFKMABlQIoEQgNBAUIOQgJDCUsmQEECSgVDAUUITwhPAUIaZQBFRCxAtgDCQgRBJEBsAENfDEoMRDlBwRNGF0QuAGpAhghBKUBNEkYJRwpFCkMDSwlHAUgXcABpQLQAwUMBQSxAQQhiAEVfDkcMTDFBwRZEGUEDZABzQQMNRQVJAkMBRgdGCUIFRwxNAUUScQBmQLQAxEEBQjpAawBDSwVDE0UMRAdCI0JGYAB2QQ8GQQJWAkgLQQZGCVkTZwB8QEEJewDEQgFBPEBQBk8CQQNEDUEYQQ5DCEIiQkpgAG5BFQ1NCEEVRAFBC08FQQNCE2UAfUBnASZAjAdJIkCFB0EjQk1gAH1BAx1BA0IVRQ5MBkgXXgVDM0BoAStAiARJJUCFCEIiQk9fPkECIEBDFkIQTARJFkMBWzpAaAEsQIgDSCZAhC5CT0IDQQFeOEEDH0EBQR1CB1obQwFXOUBoATRAQhdJBEYkQIYuQk5CCVsCQT5BmhJBDUIBVjZAaAE4QEQSSidAgQFBAkUxQkJBGUwGSDVBhAFBAUEBWRJEC1kuQEEEQQFkAEFQAkIBbwCCQThASQlFBUIuQIEzQkFCGEo3QYMBQQpDAUIBWxFICFswQGQARkMCQQ1tAKBAkSxDAkIEQQxBA0kgQcIFQgNhAFFHBV4lQEcBZABIQRVqAJxJG04vQwFLClAiQcMGUwRBGEcEXyRAcQBZagCaSxpQLkMNB1MOQTJBgwlOI0BnAGFAbwBdZgCdSxxFBEciQwECQQZBEQVTAkQBQQFDMUGEDUsHQQJBAUEXZgBBQQNBHHQAVWgAnkgeRjBDBzYAakGBBEYNWBZnAEJBG3cAUWoAn0ckQEUwQwQ3AGFBgQFBBUgKRAZXFWUAYEB4AEpsAIRBG0Y7Q0QXBlUBQSlBjwRRAkIBTglDB0EBZQBdfgBDbACEQRpJPENEHQFOA0EuQbcASkQEaABZQQFsAR9IIUOCKwBuQZkFXwFDB0UBagBYagEDQRxJO0NBB0EqAG5BmQRIAUQFRwFNB24AV2sBHks0QwQiQEYCQikAbkGlAEJED1ADbwBBQRNjAMJiAGNASzNDAx9OKABuQaYAQkUQYQCTZwEkQEsiQwkIQh1RKABtQa4AUWEAkmcBI0BMIUMJBUcZVCoAZ0BFBEECQjVBLgBWYACEQQpnASNATD9CzAJHGVYqAERBIEBCCUgxQTAAV2MAiWkBIkBMPkLUGFkmAENDBUEcQwlBAUEBRi9BMABXTQF3AEZ2AMJSAkEjQEoKSSZC1QpCAkgCWyUAREQEQhtCB0UBUQVBPkDyAFVOAnkAQUEBagEBQSVAXQJBIULUBkQBagB0AFdHA14/QPEAV0wEZQGmQFQBRjhChAtSB3AAcwBXRgFkAH1A8ABZSgdsAUFWAUENQRVPM0KJAVEITglwAHQAQ0IDQQRBCmwAQkIBQQFBM0DuAFhCAkgHagFBWQtFEk4BQjFCmgJWCUMCbAB7AEFECm8AREE5QOoAXUQKZgFBQQNZCUcQTwNBL0KzAElyAGEAiEMDbgBBQgFCNUDsAFtBDX8BAkMFXQRKD1YqQrMASnMAYACGRAFBAW8AREEBQjRA7QBrQHwBAUMFbABORgFPK0KwAE1BAnAAfwBFRAJBAkEBbgBBQwJBNUDtAGlAQQF8AQJBC2EAQkQNRQFJA0QoQrIAUXAAfQBGRQFBAUEBcgBDQzRAwgRnAGtAfwEKXwVFDE4FQyZCswBRcQB7AEVgAIFBAUECQT1A4gBoQEECfgEKXwFBA0cMTC5CsgBTcQB5AERjAIFBAUMgQRcCRypAfgECQQZgAEhFCk4tQrIAU0EBcAB3AEZnAIJBAUE+QNYBSC1AfAEIYABGRQhSK0K0AFJCAXAAcwBGawCDQQFBAUE/QNovQHoBAUEBQQlcBUMCQQJBA1QpQrYAUXQAcQBDcgCCQQJBIUEWMUB+AQpdAkEDQQNCAVYnQrcAUnQAbgBBQQFHAUEBagCBQQJBLEELNUBBAXABAkEEQwpdAkYBWAFBJUKEAUECcgBScwBrAER+AKlBBz9AawEIRwdcBEMBUAREKUK5AFJQAWIAbQEpQQg9QG0BCEMBQglaBkQCSTdChQFwAE14AGUAQX8AhEMqQQk5QEEEZgELSgdaB0EGQjxCgQJDBEcBZABMeQBlAEFgAMNFAkIkQQk1QEMFQgJkAQpJCVQDQS5CwgFBBkUCZQBLeQBgAEJlAMFGAUEBQSRBCSJApAEKRAFBDE8iQwEEZQBLeQBfAWgAwUgBQSNBAgJGIUCkAQpEDUEDSSRDAwRkAEdoAEJTKQEBSSVBCCBApQEJRhFIJUMBBWUARn0AUAF5AMFIAUEjQQkhQKEBC0YRRyZDAQRmAEZ9AEUBQwFqASZBBiBAogECQQNJE0cnQwEEZgBFfgB1ASZBAwFBPkBCAWMBAk8CQQlJAUElQwMEZQBDfQBBQjUBJEGFA3MBEEQoQwUDZgBBYQCzAQJDIEGGA3IBCUECQQFEK0MEBWMAQWMAtAEFQzpBRwNyAQROLEMEBWIAQWQAtgEsQVoDcgEBUixDBAVnAPcBB0IhQUgETgNBAmABb0MEBmYA+QEFQyBBSgRLCUEDdAECQzBDBAZmAPoBBkM6QQUHUQ11ATNDBQNpAP0BBEE5QQQKUA5tAQREM0MFAkUBZAD9AQFCAUM2QQIMUQ9sATpDBgJqAP0BPEECCUQBThBBAWoBOkMHAmoA/gEEQSVBTwJDBEEBQQJCAm4BNUMIAmoA/wEDQTRBAQ9cAUMDbwEBQTBDCQNpAOABdkEBEEIBSQFNAkMBQQJwATBAxSFAQwJCM0HKA2kA4AFoQUoCZwF9QIUJRSNASTNByQJCAWgA4QFoQUIBQQFEA2gBekCDCUofSzJBywFrAP8BMEEBG0YBQgFnAXpAiQRJHk0xQeIAQXUAvwEoQUELawFlQEQtQEkHRxxPMUH5AP8BLUEBFkUBQQdsAWZARC1ASyhASzNBzAFBAk8CegC/ASJBRQhvAWZARyhAQQFMBEYcSzNBzwNNAXwAvwEgQUUFcwFnQEcoQE4BSxlKNEHQBGkA/wE9QQgEdAFcRAhGKEBdGEoxQdEGZwD/ATlBDQJ1AVlICEgkQF8XSjBB0QtEAX4AvgE6QTABS0EDRBBCBksJSSBAYgBVSy5B0gtjAP4BOUEvAWNAVQlKHmUAU0wjQcIGUg1jAP4BOUEvAWNAUQFECUscZwBSTj9BmQtnAP4BOEExAWJATwNGCEwaZwBTTT5BmgFGA2gA/wE4QTABYkBQAkcJSxpTAVMTSwJCOUGcA28A/wE5QS8BYUBRAkgKSxhMC08VSgFEN0GdAnAA/wE0QTQBX18KSBtHDkEBTBdPNkGgAEFuAP8BL0ECA3QBXFYCTQlGEEEGRRpBHlA+QUEWXgFwAP4BMUE4AVtVBU4JRA1IAUU7QEkiQYQUXgRuAP4BMEE5AVpXA08GQwFDCUICSCFAiSFBhBNgAEVtAOABbUE6AVlIAU8EUQJKCEYBQiNAiQFBPEFGB0EKYgBGbADgAW1BOQFZSQJOA1IDSAlJIkCLPEFGBEcHYwBGbADgAWZBAQNBAXkBWlkDUwNJB0kBQSBAjTZBQQJIAUoFZABGbADgAWZBAQN7AVtuAEFMBkEBSj5ATjZBSgFKCGIARW0A4gFkQQEEZAEBdwBYbgBCTQlGIECONkFVCWAARm0A4gFkQQICfQFXZwBBRARMAUIDQgJBAUY/QE43QVMLWwFDBG8A5AFjQTABAW8AV2UASFEGSz5ATjpBRAFQB1wGbwDkAWNBIAGVagBFUwNBAUIBRyFAizlBQwdMCFYBQwdvAOQBY0E/AUFBAkMOWQFEBEsDUgRGAkUhQIsiQY0HWAlvAOYBYkEmAYZCAVEHQQ9LAVYBTAFCBkMIQQNBKkBFI0GOCVULcADlAWNBJgGDURx1AERFBUUxQdEIVAxwAOYBYEE6AZ5KAWYAQVYwQdIJUg1wAOcBYUEnAYJNIUBnAK9B0whQAUINcADoAX5A6QGDRQFEI0BkAEVWA0UuQdQISRRBAXEA6QF8QMEBZwGxQGcAQlQFRS1B1AZLEkEBdADpAXtA6gGwQGgArkHTAkECSgdEA3wA7QF2QOoBsEBoALFB3gRBAUMBQQZ7AOoBQUQzQOoBsUBoALFB4QBBQgVBA30A8QFuQOsBtEBnALJB2wNBAUIFQwJ9APIBbUDpAbhAZACzQdoGQgJlATIBa0DqAbxAQgFXA2QAdEHbBEIBZgEzAWlA6gGjQJEIYQB2QdoEaQEzAWdA7AGmQI0KYAB2QdoDagE0AUVBP0CsAadAjQ5bNkHBAlcEagE0AUVEPECrAalAjBNMA0c3QdsCagE1AURFOkCsAa1AiBZGBkIBQTtB5gF2AUREOkCsAbBAhSBCZwF2AURFJkCBEm0BsECDM0CBLEGcAWsBNwFDRSBAgQFMA0EIawGnQUQrQYEBZAF3AURFMkBBAkMCQQZMAUQHawG4QMEtQEUsQaUBeQFDQQFCMkBLA0EBUQZqAaZBRytBpQFvAUFKA0MxQGQARX8BQUg7QMErQEgpQaYBewFDRC1AZgBGcgFBSgFHPUDBBEEnQEcpQaYBfAFDRCtAZwBFdgFBTj9AwQNBJ0BIJkGBAWYBewFERShAaABHeAFBRyRBAQJCJ0BHJkGoAXoBRkUmQGoAR34BZUEGJkBKIkGpAXoBR0UlQGoAR34BZkEGJkBKIUGpAXwBRkUkQGwARX4BZkEGKEBKBkEBQjRBagF/AURGIkBrAEZEAUMBdAFoQQYnQE0BRjNBawFgAYNGI0BrAEV7AWpBBydAVDFBVwF0ASEBgkYjQGwARHsBa0EGJ0BCAkwBQzFBbAFhAYNHIEBuAEN6AW1BBiZAQQJMAkgtQWsBYQGERx9uAEF8AW1BBylASgNOAU80QQcBZgFhAYRIHXcAQnMBbkEGKEBKBV4zQQYDSQF7ASMBgkkceABBcgFvQQcnQEkGXjBBCANmAWQBg0gbeABBcQFxQQcnQEIDQQleL0EHBGYBZQGDSBppAfJBCDhAXSxBCARmAWcBgkgZaAHzQQk5QFw+QEEqQIoDZwFnAYFKGGoAR3cBc0EJOkBcBEE4QEEpQIsDZwFzAZdnAERCB3QBdUEIOkBfOUBBIUCBA08CaAFzAZdmAENECXEBd0EHO0BaPkBDPkBUAWgBeABBQQF5ARZlAEJKB24BeUEGO0BbCEEsQEEEQQFEPEBWAWgBfgBBdQEWagBBSQdrAXlBBjpAXQhBKkBDAUgwQEEIYgG1AZZVCVgGaQF6QQU5QF8GQihATyxARgNlAaEAg3ABF1QKWAhmAXtBBjdAYQBDRChATylASQFnAbUBl1MJXAdmAXlBBzRAQQJnAGhAUChASQJmAbQBmVIIXQllAXhBCDNAagBnQFMmQHEBpACDbQEaUAlcAUwCQgFBAXoBOUEJMUBrAGZAUwFBI0BKBWQBpACEbQEZUAlqAEh4ATlBCjBAawBjQFgjQEkFZQGlAIFwARlOCmoASXgBOEELL0BrAGJAWSNASAZlAbgBmEwJQQFpAEFBC3UBOUEKLUBtAGJAWQFBIUBIBWYBuQGZRgNBCV0CSBFEA24BOkEKK0BuAGFAXCFASQNeAkIBZAF8AalAXQVNAksEbQE8QQgrQG8AXl8iQGgARWQBfwGmQG8AQVIBagE8QQknQHIAXWAAYkBnAEVlAWAB5UBtAb1BCSVAcwBcYQBjQGcARWQBYgHjQGsAgWcAwVk9QQokQHMAWmMAZEBmAEVkAWUB4EBsAb5BCAFBHnoAWWIAR0IdZABGZAFoAdxtAIF/AP9BCht8AFZBAWMARUQeYwBGZAFqAcdEDm0AgWABP0EKGn0AVmUAREYeYQBFZgF2AdtgAb9BAgFHGn4AUnIAX2AARWYBdwHcfgBBagDBUyJBRxlgAJJyAGBAXwRnAXkB2mcBQVQkQUcVZACRcgBgQF8FZgF5Adp/AEF8AOZBRRJnAJFzAF9gAEFBAmYBewHYfQFmQUUQaQCQcwBgQGAAQ0ICYgF/AdR/AEF9AOdBRA1sAJBzAGBAYQBCQQFBAUEBQQF+ASECEX8BZ0FDC24AkHQAX2UAQUECYAFlAgFBC2QAgXkA6UFCBnQAj2QAQU4GQhhgAEJGAWABZwILfgFrQUEEdQCPdQBDQxhhAEJGAX8BKAIKfgFrQV0DegBPdQBDRhVhAEFDAUUCfAEpAglhAENCAVcBYQEpQXsAjXYAQ0gTXgFIAUEBQQN7ASoCCGAAQ0MBewEmQVYCZQCMZABBUQNJEl4BRQFHAnsBKwIHXgNFBHgBJ0FSBGYAjGQAQVECShFlAENFAnsBLAIGWwdCCHcBJ0FKC2cAi3YAQkoBQQ5mAENEAnwBLAIGWApBCU8BQwJjASdBRBBnAIt1AENMDGAAQUcCQQFBAUIBfAEsAgdWC0EPRQVDAWUBOkFnAIt1AEJPB2MAQUkCQQFCAXwBLAICQQVVCkIZagE5QWgAiHYAQUEBUQNkAEFKA0EBQwF6AS8CBlQKQxxnAThBaACIQwFzAEJQBWIAQUoCQgJ+ATECBUYFRwxCHWcBNkFpAIhDAnIAQlADYwBBTAJGAXoBMgIEQQFCBEEERCxAZwE2QWoAhUQDcgBETgJiAEJUA3kBMgILRANBLUBCAWUBNUFrAIRFBHAARU4BdABBQwR5ATYCBUQBQQRBMUBkATRBbACDRQVxAERhAIJBB3gBOAIERTdAYwEzQXUAhXIAQ38ATHgBNwIBQgJGN0BiAQFBMEF2AIZxAER9AEFBAkIHeAEiAnhAZAEvQXYAhnIAQ28AQU0BRQRBAngBIwJ2QGYBLUF3AIZzAEVsAEFTBHsBJAJ4QGUBK0F3AIV1AEVpAERMAUUEewEkAnlAZQEiQEk+QPkAg3YARmcARVMDewEkAnlAQQh+AN9LPUDyAQdmAEdTAXsBJAJlQLwA2lA7QOUBAk0HYwBKbgFkAmdAuwDKRwVTO0DlAQdICGMASm0BZAJoQLwAxWMAeUDnAQdHCGAASnABZAJpQL0AwWYAQkEBRC9A6QEGRwheDVcBdwEkAmpArAFBQStA6wEGRwdNAVAKWgF3ASQCa0CsAWtA7QEGRgddDHEBZAJrQKkBQUMpQO8BB0UGXA1xAWMCbECtAWhA8QEHRAZaD3EBYgJtQK0BZ0DuAQFEB0QGVhJxAWACcECsAWZA9AEIRAZUFF0BcgEhAnBAqwFkQPgBCUMETwFEE1wBdAE/AjNAqQFkQPoBCkMDTQVBFFMBRwF0ASACckCpAWNA9wEBQwpTHEYBSQJGAkEBcgE9AjRAqgFhQPkBAUQLRAFMHEUGQQJBAkkBcwE8AjRAgQFpAWBA/wELURlGDUkDcgE8AjNAgQN/AQFJPkChAUxPGEcBVQF0ATwBwV8yQIEDQgFmAX5AowFKQwFMGF0BRwJrATsCMkCDBmQBf0CkAUlRF1wBSAFEA2UBPAHCQwFZM0CCBkEEfgE/QKUBSlAXRgJFBFQBQQhFAX0A+gIyQIECQQVBCHwBPUCiAUFEC04BQRNIA0IEQQFVCmIBOgIxQIEHQgt7ATtAowFBRAtEAUsSSAlCAkoCSwdJAncA+gI2QIEQegE6QKoBSkIDSxJIBkkCTQJEB0gFdQD6AjlAgQ55ATlAqwFLQwFLE0cHYwBBRglXAXsAuwIBQSRAwgR1ATdAqQFBQxBCAkUSRwlfBEUPWQF0AL0CMkDuATVAqwFBQwxFAkcBQgNBCEgEQgRQB0YHQhJaAXEAvAI1QO0BNECvAUxRAUEBQgFBBkcEQgRKBEMBQQFBA0YGQRZZAW8AugI4QO0BMkCyAUpZA0EBSQNBBEsCSgFGAkEcWAFuALkCOkDtATFAsgFKWQFNAkQDQQFbAUQdVgFtALkCO0DtAS9AtAFJZwBCRANjAF1SAkECbAC5Aj1A7AEuQLYBR2cAQkQBQQJmAFpRAm8AuQIhQSgBLUC4AUZnAEJGAmkAWE8CcAC6AiJBJwEsQLkBRWcAQkcBawBWTgRvALoCIkEnAStAuwFBQgFTAXgAQUQBShlECUkBZwC6AiJBJwErQIEBfQFFbACBSxpFBEwBZgC7AiJBJgEsQL0BSUYBYQCCSxtUAmUAvQIgQScBLEC9AUtCBWwAl34AvQIgQSgBK0C/AVFBAnMAQVUWXAFhAL4CP0DoAStAogGPaQBBSgFTAkEXfQC+Aj9A6AErQKkBjWEAQU0BUhFFBmAAQXsAfwI+QOkBKkCtAYhBA0IBQgJGAUcBQgNkAENDCkgFWgJEAXoAYAJ8QOoBKkC1AYFBAUIFQQNCCEcFZwBISQVZAUEBRwF2AGACfEDpAStAvAGDVARpAEhJBmIAQXYAYQJ6QOoBLECwAcR9AEZDAVoBQwF1AGECeUDsAStAogHESQNgAIhbA0IBdABiAnhA7AErQKQBw0gCYgCGQwFyAKICd0DtAS1AtwJCXwF0AGMCdEDwASxAqwHBdQBCdgBCSgFnAGMCc0DxASxAoQJCagDkAnJA8QEsQL8BxEIBWwJqAOQCcUDyASxAiAF2AcFBAUQDWAJyAEF3AGUCcEDyASxAiwF2AcFDB0EBQgFOBGkA5gJuQPIBLUCYAmcB0U4FaADmAm1A8gEuQI0BSgNlAdFPBWgA5wJqQPMBL0CYA2QB0VAFaADVAXECKkDzAS9AlwRjAdJQBWgA1wFvAipA8gEwQJUHegGBRxJBAU0GaADnAmpA8gExQJQHeAGERRJCAk0GYwCBYwBoAmlA8gExQJQHdQGIRRFRCWQA6QJoQPIBMUCSCXUBiEECQhBSCmMA6gJnQPEBMkCRC3MBoEBQCn0AQWUAbAJlQPEBMUCRCUEBcwGiQE4LfgBBZABtAmRA8QEwQI4NdQGkQEwMYgDvAmJA8QEvQI0QcgGBQiVASgx+AEFhAEFBMgJ/QLEBLkCOD3ABgUIpQEkMYACBXQRzAn5AsAEtQJAPbwGDQSxARQ5hAPUCe0CxAStAkRBuAbJARA57AIFFNwCBVwFlAbxAsAEpQJMQbwGkQLkAg0Q3AnhAswEnQJQQbwGjQLkAhEQ4AndAswEmQJUPbwGlQKAA+AJ3QLQBJECXDm4BpkCgAPgCd0C1ASFAmQ5tAahAvwC4AndAtQEhQJkNbgGrQL0AQV44AnZAtwE+QFsNawGvQLsAuAJ2QLcBPkBbDVgBbgF1QLkAuAJ1QLkBPUBaDWUBuECsAEJrAHgCdEC6AT5AWQ1TAW0BfUCsAEJFAWQAeQJyQLwBPUBYDlMCagFgQOwAQmkAeQJyQL0BPEBYDX8BYUDuAEJnAHgCc0C9ATxAVw57AUFBI0DvAEJmAHgCcUCgAXtAVw18AWZA8ABBZQB4AnFAoAF8QFYNewFqQPMAuAJpQKgBfEBXDHwBaUDzALcCaUCpAXxAVwx8AWlA8wC4AmdAqgF8QFcLfAFrQPIAtwJlQK0BfEBXC3wBbUDwALcCY0CvAXtAWAt8AW1A8AC3AmJAsQF5QFoJfQFvQO4AuAJgQLIBdkBeB38BbkDuALcCfkB1AXRAYgBCYgGwQOwAtwJ/QHQBc0BkAcFDLkDtALcCf0B1AXJAZQHCQS9A7AC3An9AdQFzQGYB8EDsALcCf0B1AXNAZgHwQOwAtgJgQLUBckBnAfBA7AC2AmBAtgFxQGgB8EDrALYCYEC3AXBAaAHvQOwAtgJgQLgBbkBpAfBA6wC1AmBAugFtQGoB70DrALUCfkB9AWpAbAHvQOsAtQJ+QH0BaUBuAe1A7AC1An1AfwFoQG4B7UDsALUCfEBgAadAbwHtQOwAtAJ6QEIBYAGmQHAB7EDtALQCekBkAaVAcQHrQO0AtAJ5QEECYgGkQHIB60DtALQCeEBCAWQBokB0AepA7QC1AndAaAGfdgHlQEk8QG0AtQJ3QGgBnncB4kBQN0BuALUCZUBBEGkBnXgB3FkzQG8AtAJ3QGgBnXkB2lsyQHAAtAJ2QGkBm3sB2F4IQSdAcQC0AnVAawGZewHYYABGQiZAcgC0AnRAbAGVfgHQRAJBAWIAREInQHIAswJnQEEMbQGBQQhpAg1tAENDJkBzALMCZ0BECHEBg28CCW8AQkQBQiNAcwCzAmlAbwPFdgBCQiNAYACBUjICa0BtBGJAYQCDUDECbEBpBEFEIEBjAIJQMQJsQGgEQUceYwCDTzECbkBuBF5lAIFPMAJvQG8EXWUAgUIBTDACbkBvBF5mAINMLwJvQHAEXWYAhEsvAm5AcgRYQQFpAIRDA0QvAm1AdgRJQgdtAIpFLwJrQHwEREQEbwCKRS8CZ0BqBIFwAIlGMAJffwUKSC8CYEBgBUhJLwJgQGoEgUoBbQCFSS4CYEBkBUVJLgJhQGMFREouAllCBW0EhEUCZACCRgNLLgJZdQSKYwCHQQNMLgJCQRZ1BIpjAIZRLQJCQxV2BIhjAIdRLQJCQhdCAXIEiGIAh1ItAkFDFkICcgSIYQCHUy0CQkIYdQSFQQFgAIdUMAJXeASDYQCIVQkCZQJWewUIQgFUMAJWeQUJWCwCQkIWeAUJWSoCQUEEQRR3BQtZLQJBQRR4BQtaLAJVeQUMWioCREERegUMWioCQkETewUBQQdcKQJBQRV/BQNeLQJVaQJBcQLBYgBtAlh7BW0CWHsFagJBRBV8BWkCWn0FaQJBQhVjAwF7AmkCREESZQMBegJpAldkAwN5AmkCQ0ESYQWqAkFBEWMFqwJBQQ9kBasCUH0FAWcAbAJPZQWuAk5YA0EEZAVqAkFBAUICQQpWAUECQQNmBWsCQUEQYwWtAkRDBUEBZQWvAkFBA0IBQQZiBa8CR0IFYwWvAkNBA0QFYQWxAkFBAkECQQdgBbUCQUEBQQFBB3UAgmcE9QJScgCBZgT2AkJBBEEDfwV6AkFBAmIFoAKBfwVgCCAIIAggCCAIIAggCCAIIAggCCAIIAggCD4CwWEFIAggCCAIOQKCZQV2AoFpBWAIPwKBYAV6AoRCAX8FNwKDQQJjBW4CgUQGQgJjBWoCgkUEQQFBAUQBYgVrAoFBBm0FagKHcwOBewGkAoFFBm0Dg2AB6AKHaAKFZwECWQV9AWUChkECQgFBAX4CT38AzU8KbgBLQgN9AOMCgUEFQwFhApRvAIFQB0IEQQhCF0gOWAFDBUgccwD9AkJEBWMCgUQQdwCxQJMPRiVAQgJnAPwCQkIHfQJCRhxmALZAgwtCJ0C5AEFrAHwCQUICQQR8AkVBAUEwQHAAcEFCBGAA4QKFdgJqQJ0/QX4AogKFcQJvQJkkQYkBRwFqAKECh0IBcwIDUzJAmS9BgQNDA2gAswJGSAtxAgNRNUCXP0GkALECQUIGQxFBAW4CBk0zQJYrQfsAagJBSQdCEX8Bgm8AS0ECRDVAjQFEMEH5AGoCQkkHQhJzAUFgAEFlAEJPE0ExQI86QfcAdgJHQhF+AQFHAlABQwFICEYPQgJHA0QBTjJAxwFBPEHDA3AAaAJGSgVDEHoBAkEDRwNQLUBFCkg2QMg/QcIQYwBwAk5CEnEBA0QFVCBBiDRCIQBsAlJCEWwBCkMUQiFBijhCAQFbIQHCQwNDA3sAREIBRQhEDnEBP0GJPUIaIQHLQQNkAIJCBUURbQE/QYQBQj5CHDEBwkgDdABHSBF/AMFKI0HDP0IfOgGDXwJCBWQARFEWZAEmQcM4QgEJXTYBA2MAkkEOQQpCA0wBQQRJBEEBRxtCAX8A6kQkAHYBBmAAgkctQEcMRQFDJUByAMFLJEQBAmgAegEFRAdCAUYCRANiAHJA8wDCUT9D6wBpAQFKAU4EUgNGBFozQPIAwUkDQiJEKgB/AMJVAVITRgRdKUDBA30A4kQDAW0AfADoQKIAZkD/AONEMgBxAO9AwStA4AEhRDMAZQDiQfQA80QyAHoAgUIBQiBB9AD6RDIAeACDQzxBswDiRHEAdwCCSSJBpQEmRHEAfgBCQwZQAUgkQb0A7kRvAH4AVEg0QbAA80RICV49AHtBhxFoAIZeN0RtAGgAqkGCC3UAj1c4REMCQQRkAGQArkGFDVgFcABSVjJEQQxBAmUAbgBGUi9BogBHcwBTVzFEdABtAEtYKUGDAVcHQwNvAFVTB0s/RDcAcgBJXDFBjQRGBWwAVl0CSDpEOQBoAIJQK0GeAk0EVxdlAEFSLUQ3AHQAtEGaAk0FURhpAHtEPQB4ALJBiwJRAkMJTw5oAG5EdwBvAK9B8QCHQTJEdwBuAEZPIUImAKBEtgBqALtB4gCnRLIAfgBBSjxB5wBRSCxErwBtAKNCExlEK0SGBWoAaACnQg89ROUAVwhhAHJCCCVFIQBfE0QDQytHWSwAZkeOLAByR4IYWDBHsUBQP0dgSCBIIEggSCBIIEggSCBIIEggSCBIIEggSCBIA==' },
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
//   on a page, a slow turn about up (diveAz). The scale (packages/dive/src/sets/scale.js) hangs in GL.world beside it.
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
// (XR.baseR); on a page the camera stands 3.5 units from the focus. DIVE.far: the far sphere, units.
const DIVE = {
  get u() { return D3.u; },   // (the scale's: DIVE.u.uZ)
  z: 7.3, root: null, sets: null, F: null, Q: null, E: 90, az: 0, xr: false, ar: false, sur: { on: false }, far: 12 / 0.36,
  seat: { ahead: 1.2, below: 0.7, m: 0.36, page: 3.5 }, eye: [0, 0, 1], bg: null, light: { az: 0, xr: false, ar: false, linear: false, eye: null },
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
// one level's geometry (a load step: each under 100 ms; a set may build in parts: build returns true while it has more)
function diveBuild(K, k) { const s = DIVE.sets[k]; return s.build ? s.build(K, DIVE.F[k]) === true : false; }
// a set's point sizes follow its scale: a material that shares the kit's uPx gets the set's own, uPx times s
function divePx(set, s) {
  const px = D3.u.uPx;
  if (!px) return;
  if (!set.dpx) { set.dpx = { value: px.value }; set.dpxN = -1; }
  if (set.dpxN !== set.mats.length) { for (const m of set.mats) if (m.uniforms && m.uniforms.uPx === px) m.uniforms.uPx = set.dpx; set.dpxN = set.mats.length; }
  set.dpx.value = px.value * s;
}
// Whether a level draws at Z (outermost first; i its place in the chain): by its own drawn(Z), if it has one, else from
// where it is 8 px across until its child's ball has passed the far sphere, with a third of a decade to spare. A set's own
// counts(Z) must agree (draws 0 where it does not draw: test C).
const DIVE_PX = 370;   // one view unit at the focus, pixels a headset's eye (25 a degree)
function diveOn(i, Z) {
  const s = DIVE.sets[DIVE_CHAIN[i]], lf = s.L - Z;
  if (s.drawn) return !!s.drawn(Z);
  const n = DIVE.sets[DIVE_CHAIN[i + 1]];
  return lf >= Math.log10(8 / (2 * DIVE_PX)) && (!n || lf <= Math.log10(DIVE.far) + s.L - n.L + 0.3);
}
const _dvm = new THREE.Matrix4(), _dvx = new THREE.Vector3(), _dvy = new THREE.Vector3(), _dvz = new THREE.Vector3(), _dvq = new THREE.Quaternion(), _dve = new THREE.Vector3(), _dva = new THREE.Vector3(0, 1, 0), _dvs = new THREE.Vector3();
// Each frame: the zoom Z (and story time t, for idle motion), S the params (S.dz is written here); o: { xr (a headset: the
// content stands level round you, no page turn), ar (its AR: no medium, what is far fades to your room), eye ([x, y, z]:
// towards the eye from the focus, in the root's parent's frame; default [0, 0, 1]; a page's only), az (degrees more about
// the content's up), dE (degrees more tilt), linear (the lens finishes the picture) }. Turns the root about the focus,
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
// (a probe: one opaque layer over each eye at so many operations a pixel). look.js reads dive3.strip, .grain and .cap the
// same way. This device's only, in memory; never in state().
function dive3Ab(name, dflt) { return typeof HOST === 'undefined' || !HOST.bench || !HOST.bench.ab ? dflt : HOST.bench.ab('dive3.' + name, dflt); }
const DIVE_PARTS = ['blanket', 'inner', 'cells', 'back'];
// what not to draw, after diveApply: a level by its key, a part by its group's name ('d3:blanket' and so on)
function diveOff(off) {
  if (!off) return;
  const l = ',' + off + ',';
  for (const k of DIVE_CHAIN) if (l.indexOf(',' + k + ',') >= 0) DIVE.sets[k].group.visible = false;
  for (const p of DIVE_PARTS) if (l.indexOf(',' + p + ',') >= 0) DIVE.root.traverse(o => { if (o.name === 'd3:' + p) o.visible = false; });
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

// ---- src/stubs/places.js, in a scope of its own
const PL = (function () {
// PL, a stand-in: every name of src/SPEC.md's places table with the plan's numbers (scratchpad plan3 work/places-numbers.mjs)
// pasted in, so the spine runs before src/sets/places.js is there. src/build.mjs takes this file only while that one is
// absent. What is simpler than the real one: the ground is flat (0), the lobules are dive's even lattice, the thread keeps
// to its arc past the bare stretch, the nucleus's territories are balls. No file but the builder of the spine edits it.
// Pasted in a scope of its own (PL is what comes out); it reads FACTS, ZF, geodata's GEO, geoUnit and geoLocal.
const D2R = Math.PI / 180, hyp = Math.hypot, cl = (x, a, b) => (x < a ? a : x > b ? b : x), sm = x => x * x * (3 - 2 * x);

// ---- outdoors: dive's DGEO and dgeo* (globe.js), DGR (city.js), DPARK (park.js) ------------------------------------------
const gy = 0.8, spot = [48.21550, 16.39464], wheel = [48.2166, 16.3958], ringC = [48.2088, 16.3690];
let AX = null;
const axes = () => {
  if (AX) return AX;
  const V = geoUnit(GEO.ref[0], GEO.ref[1]), lo = GEO.ref[1] * D2R, la = GEO.ref[0] * D2R;
  return (AX = { V, E: [Math.cos(lo), 0, -Math.sin(lo)], N: [-Math.sin(la) * Math.sin(lo), Math.cos(la), -Math.sin(la) * Math.cos(lo)] });
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const region = d => { const { V, E, N } = axes(), Re = Math.pow(10, ZL('size_earth') - ZL('size_region')); return [Re * dot(d, E), gy - Re + Re * dot(d, V), -Re * dot(d, N)]; };
const city = (lat, lon) => { const en = geoLocal(lat, lon), u = ZF('size_city') / 2000; return [en[0] / u, gy, -en[1] / u]; };
const local = (lat, lon) => { const a = geoLocal(lat, lon), b = geoLocal(spot[0], spot[1]); return [(a[0] - b[0]) * 1000, (a[1] - b[1]) * 1000]; };   // m from the spot
const EXAG = { from: 12000, to: 60000, k: [1, 2] };
const LANE = { bearing: [145, 215], r: 60, high: 0.35 };
let GROUND = null;

// ---- the body, frame P -------------------------------------------------------------------------------------------------
const BODY = {
  stations: [[1.46, .056, -.015, -.112], [1.386, .120, .052, -.120], [1.33, .134, .085, -.125], [1.238, .134, .104, -.125], [1.20, .137, .113, -.118], [1.122, .143, .124, -.100],
    [1.029, .143, .095, -.102], [.985, .150, .088, -.112], [.90, .166, .078, -.125], [.83, .160, .050, -.120]],   // h, half breadth, front z, back z
  exponent: h => (h > 1.09 ? 2.6 : h < 1.03 ? 2.2 : 2.2 + 0.4 * (h - 1.03) / 0.06),
  rim: { bearing: [315, 0, 45, 90, 135], skin: [56, 60, 64, 67, 70], fat: [49, 52, 55, 58, 61], muscle: [41, 43, 46, 48, 49], lining: [34, 35, 38, 37, 36],
    liningLow: { bearing: [180, 225, 270], mm: 38 }, stands: [290, 155], low: r => 5 + 0.15 * (r - 38) },
  arch: { bearing: [290, 45], overMuscle: [5, 8], oval: [15, 8] },
};
function skin(x, y) {                                          // the front of the trunk over (x, y), z in P; NaN beside it
  const h = y + .877, a = x - .030, T = BODY.stations; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++;
  const f = sm(cl((T[i][0] - h) / (T[i][0] - T[i + 1][0]), 0, 1)), [w, fr, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f);
  const q = Math.abs(a) / w, n = BODY.exponent(h);
  return q < 1 ? (fr + b) / 2 + (fr - b) / 2 * Math.pow(1 - Math.pow(q, n), 1 / n) : NaN;
}
// a layer's rim, mm from the focus's axis at a bearing (degrees): here straight between the points, the real one a periodic cubic
function rim(layer, bearing) {
  const R = BODY.rim, P = R.bearing.map((b, i) => [(b + 360) % 360, R[layer][i]]);
  if (layer === 'lining') R.liningLow.bearing.forEach(b => P.push([b, R.liningLow.mm]));
  P.sort((a, b) => a[0] - b[0]);
  const b = ((bearing % 360) + 360) % 360, n = P.length;
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[(i + 1) % n], w = (q[0] - p[0] + 360) % 360 || 360, d = (b - p[0] + 360) % 360;
    if (d <= w) return p[1] + (q[1] - p[1]) * d / w;
  }
  return P[0][1];
}
const arch = bearing => { const [a, b] = BODY.arch.bearing, w = (b - a + 360) % 360, d = cl(((bearing - a + 360) % 360) / w, 0, 1), [lo, hi] = BODY.arch.overMuscle; return rim('muscle', bearing) + lo + (hi - lo) * d; };

// ---- the lobules: dive's even lattice, 1 mm apart, ours with its vein 0.34 of a lobule behind the focus ------------------
const LOBS = (() => {
  const pitch = 1e-3, V0 = [-0.34e-3 - 2.88e-6, 0], S = [], reach = 0.013, up = pitch * Math.sqrt(3) / 2;
  for (let j = -16; j <= 16; j++) for (let i = -16; i <= 16; i++) {
    const p = [V0[0] + (i + (j & 1 ? 0.5 : 0)) * pitch, V0[1] + j * up];
    if (hyp(p[0], p[1]) < reach) S.push(p);
  }
  S.sort((a, b) => hyp(a[0] - V0[0], a[1] - V0[1]) - hyp(b[0] - V0[0], b[1] - V0[1]));   // (0: ours)
  const R = pitch / Math.sqrt(3), hex = c => Array.from({ length: 6 }, (_, k) => [c[0] + R * Math.sin(k * Math.PI / 3), c[1] + R * Math.cos(k * Math.PI / 3)]);
  const seen = new Map();
  for (const c of S) for (const v of hex(c)) { const k = Math.round(v[0] * 1e7) + ',' + Math.round(v[1] * 1e7); if (!seen.has(k)) seen.set(k, v); }
  return { seeds: S, plan: i => hex(S[i]), corners: [...seen.values()], veins: S.filter((_, i) => i % 19 === 0).map(p => ({ at: p, d: 6e-4 })),
    channels: hex(S[0]).map(v => [v, V0].map(p => [p[0], p[1]])), own: { box: [12.5e-6, 14.07e-6], z: [-19.07e-6, 19.07e-6] }, cells: [] };
})();

// ---- one cell, m from the focus -------------------------------------------------------------------------------------------
const CELL = {
  at: [-2.9e-6, -7.7e-6, 0], box: [12.5e-6, 12.5e-6, 14.07e-6], nucleus: { at: [-2.9e-6, -2.5e-6, 0], r: 4e-6 }, cut: 2.27e-6,
  channels: [{ z: -19.07e-6 }, { z: 19.07e-6 }],
  walls: { thick: 0.3e-6, foot: plane => Math.min(2.0e-6, plane - 0.6e-6), outside: 0.05e-6 },
  kinds: { short: [.75e-6, 1.1e-6, .30], bean: [.80e-6, 1.8e-6, .45], long: [.70e-6, 2.5e-6, .25] },
  loaves: [['bean', [2.6e-6, 1.7e-6, 2.6e-6], [-.9, .1, .4]], ['long', [-.8e-6, 1.0e-6, 3.0e-6], [.95, 0, -.3]], ['short', [2.4e-6, .4e-6, 1.6e-6], [.3, .2, .9]]],
};

// ---- the nucleus: 46 balls pushed apart, chromosome 4 at the edge by the focus (dive's rule, none of its walks) ----------
const DNUC = { Fn: [0.72, 0.62, 0], fy: 0.62, Rb: 2.8e-7, NB: 8000, NM: 280, dom: 1900, NL: 5500, bare: [-120, 50], stub: 20, bend: 6.0e-8, nearPores: 150, ppm: 3 };
let TERR = null;
const terr = () => {
  if (TERR) return TERR;
  const CH = [], F = DNUC.Fn, lf = hyp(...F), G = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 46; i++) {
    const y = 1 - (2 * i + 1) / 46, q = Math.sqrt(1 - y * y), rr = i % 3 === 0 ? 0.32 : 0.66;
    CH.push({ i: i >> 1, name: String((i >> 1) + 1), r: 0.2 + 0.05 * ((i * 7) % 5) / 4, p: [rr * q * Math.cos(G * i), rr * y, rr * q * Math.sin(G * i)], lit: false });
  }
  CH[6].lit = true; CH[6].name = '4'; CH[6].p = F.map(x => x * (lf - 0.17) / lf);
  for (let it = 0; it < 120; it++) for (let a = 0; a < 46; a++) for (let b = a + 1; b < 46; b++) {
    const A = CH[a], B = CH[b], d = [0, 1, 2].map(k => B.p[k] - A.p[k]), l = hyp(...d) || 1e-6, m = 0.92 * (A.r + B.r);
    if (l >= m) continue;
    const wa = A.lit ? 0 : B.lit ? 1 : 0.5, u = (m - l) / l;
    for (let k = 0; k < 3; k++) { A.p[k] -= d[k] * u * wa; B.p[k] += d[k] * u * (1 - wa); }
    for (const c of [A, B]) { const q = hyp(...c.p), lm = 0.97 - 0.8 * c.r; if (!c.lit && q > lm) for (let k = 0; k < 3; k++) c.p[k] *= lm / q; }
  }
  return (TERR = { CH, NUCL: [{ c: [-0.36, 0.6, 0.12], r: 0.2 }, { c: [-0.2, -0.42, -0.3], r: 0.12 }] });
};

// ---- the thread, nm from the focus, s in letters ---------------------------------------------------------------------------
const arc = s => { const a = s * 0.34 / 60; return { p: [60 * Math.sin(a), -60 * (1 - Math.cos(a)), 0], T: [Math.cos(a), -Math.sin(a), 0], N: [-Math.sin(a), -Math.cos(a), 0], B: [0, 0, 1] }; };
const turned = (deg, sgn) => { const a = deg * D2R / 2; return [sgn * Math.sin(a), 0, 0, Math.cos(a)]; };

const PL = {
  stub: true,
  geo: { ref: GEO.ref, axes, region, city, spot, wheel, wheelAxle: 215, ringC, blanket: [2.0, 1.6, 0.012], head: 315, bodyGy: 0.5, gy },
  exag: d => { const x = cl((d - EXAG.from) / (EXAG.to - EXAG.from), 0, 1); return EXAG.k[0] + (EXAG.k[1] - EXAG.k[0]) * sm(x); },
  ground(e, n) {                                               // m over the sea: 0 until the heights are in
    if (!GROUND) return 0;
    const g = GROUND, k = (g.n - 1) / (2 * g.half), x = cl((e + g.half) * k, 0, g.n - 1.001), y = cl((n + g.half) * k, 0, g.n - 1.001), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
    const h = (u, v) => g.h[v * g.n + u];
    return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
  },
  setGround(anchor) { GROUND = anchor && anchor.h ? anchor : null; },
  danube() { const D = GEO.danube, out = []; for (let i = 0; i < D.length; i += 2) { const p = local(D[i], D[i + 1]); out.push([p[0], p[1], 175]); } return out; },
  ring: { half: 28.5, points: [[-1745, 122], [-2398, -200], [-2501, -478], [-2642, -801], [-2568, -1145], [-2272, -1279], [-1916, -1445], [-1456, -1634], [-1197, -1279], [-1085, -967], [-848, -667], [-819, -423]] },
  avenue: { from: 150, bearing: 135, long: 4400 }, canal: { half: 25, points: [[-2700, 1500], [-1700, 250], [-800, -350], [300, -1400]] },
  meadow: { at: [12, -55], r: 200 }, solitary: [-16, 18],
  lane(e, n) { const b = (Math.atan2(e, n) / D2R + 360) % 360; return hyp(e, n) < LANE.r && b >= LANE.bearing[0] && b <= LANE.bearing[1] ? LANE.high : Infinity; },
  body: {
    P: (a, h, z) => [a + 0.030, h - 0.877, z], ah: (a, h, z) => [a + 0.030, h - 0.877, z],
    Fo: [-0.0330, 0.2450, 0.0857], C: [-0.0330, 0.2450, 0.0217], Rd: 0.070, lobule0: [-0.0330, 0.2450, 0.0857], blanketTop: -0.125,
    dome: { r: 0.070, exact: 0.032, ease: 0.050, top: 0.0917 },
    wall: { skin: 2, fatUpper: 7, sheet: 0.5, fatLower: 4.5, sheath: 0.8, muscle: 9.2, deepFat: 2.5, lining: 0.5 },
    stations: BODY.stations, exponent: BODY.exponent,
    joints: {
      right: { shoulder: [-.172, 1.370, -.045], elbow: [-.240, 1.053, -.070], wrist: [-.275, .800, -.085], hip: [-.088, .877, -.030], knee: [-.115, .470, -.045], ankle: [-.135, .070, -.075] },
      left: { shoulder: [.165, 1.385, -.040], elbow: [.400, 1.605, -.075], wrist: [.165, 1.700, -.085], hip: [.088, .877, -.030], knee: [.235, .500, -.070], ankle: [.175, .107, -.085] },
    },
    head: { ears: [0, 1.572, .030], turnRight: 35, chinDown: 18 },
    skin, rim, arch,
  },
  lob: LOBS,
  cell: CELL,
  nuc: { DNUC, get terr() { return terr(); }, walk4: [], heroPore: [0.22e-6, 0.045e-6, -0.04e-6] },
  slab(Z) {                                                    // view units over the focus: the cut, the cell's lid, the floor
    const ramp = (a, b) => sm(cl((a - Z) / (a - b), 0, 1)), u = Math.pow(10, Z) / 2, plane = 0.4, cut = Math.min(plane, 2.27e-6 / u);
    const o = PL.slabOut;                                      // (one object: called every frame)
    o.cut = cut; o.lid = plane + (cut - plane) * ramp(-4.1, -4.4); o.tide = cut - Math.min(1.6e-6 / u * ramp(-4.35, -4.65), 1.1);
    return o;
  },
  slabOut: { cut: 0.4, lid: 0.4, tide: 0.4 },
  dna: {
    path: arc, bare: [-120, 50], rise: 0.34, turn: 10.5,
    spools: [{ at: [20.2, -4.4, -3.9], q: turned(75, 1), s0: 50, s1: 197 }, { at: [-39.2, -17.7, 3.2], q: turned(45, -1), s0: -267, s1: -120 }],
    reader: { at: [-12, -9, -30], from: 197, letters: 108, minBend: 17 },
  },
};
return PL;
})();

// ---- src/stubs/forms.js, in a scope of its own
const FORMS = (function () {
// FORMS, a stand-in for src/sets/forms.js (the loader of data/*.bin): the same names, nothing fetched. src/build.mjs takes
// this file only while that one is absent. Every model is one ball in three nested levels (1,280, 320 and 80 triangles)
// with every array of the file format, every crowd 100 copies of it on a golden spiral, every picture a grey 4 x 4, no
// anchor. Pasted in a scope of its own: FORMS is what comes out.
const LEVELS = [{ tris: 1280, px: 260 }, { tris: 320, px: 60 }, { tris: 80, px: 8 }];
const s16 = x => Math.max(-32767, Math.min(32767, Math.round(x * 32767)));
// a normal as two 16-bit numbers (octahedral), never adding up to exactly 32767 (the format's rule)
function oct(n) {
  const l = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]), s = v => (v < 0 ? -1 : 1);
  let x = n[0] / l, y = n[1] / l;
  if (n[2] < 0) [x, y] = [(1 - Math.abs(y)) * s(x), (1 - Math.abs(x)) * s(y)];
  const o = [s16(x), s16(y)];
  if (Math.abs(o[0]) + Math.abs(o[1]) === 32767) o[0] += o[0] > 0 ? -1 : 1;
  return o;
}
// the ball: an icosahedron split k times; each corner knows its place on the ball split once less
function ball(k) {
  const g = (1 + Math.sqrt(5)) / 2, unit = p => { const l = Math.hypot(...p); return p.map(v => v / l); };
  let P = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit), Q = P.map(p => p.slice());
  let T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < k; s++) {
    const mid = new Map(), next = [];
    Q = P.map(p => p.slice());
    const half = (a, b) => {
      const key = a < b ? a + ',' + b : b + ',' + a; let i = mid.get(key);
      if (i === undefined) { const m = [0, 1, 2].map(j => (P[a][j] + P[b][j]) / 2), l = Math.hypot(...m); i = P.length; P.push(m.map(v => v / l)); Q.push(m); mid.set(key, i); }
      return i;
    };
    for (const [a, b, c] of T) { const x = half(a, b), y = half(b, c), z = half(c, a); next.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); }
    T = next;
  }
  return { P, Q, T };
}
const MADE = [];
function geo(name, level = 0) {
  const lv = Math.max(0, Math.min(2, level));
  if (MADE[lv]) return MADE[lv];
  const { P, Q, T } = ball(3 - lv), n = P.length, g = new THREE.BufferGeometry(), q16 = v => Math.round((v + 1) / 2 * 65535);
  const A = (name, Arr, k, f, norm = true) => { const a = new Arr(n * k); for (let i = 0; i < n; i++) a.set(f(i), i * k); g.setAttribute(name, new THREE.BufferAttribute(a, k, norm)); };
  A('position', Uint16Array, 3, i => P[i].map(q16)); A('aN', Int16Array, 2, i => oct(P[i]));
  A('aFrom', Uint16Array, 3, i => Q[i].map(q16)); A('aFromN', Int16Array, 2, i => { const l = Math.hypot(...Q[i]); return oct(Q[i].map(v => v / l)); });
  A('aCol', Uint8Array, 4, () => [226, 226, 226, 140]); A('aBake', Uint8Array, 4, i => [Math.round(200 + 55 * P[i][1]), 255, 255, 0]);
  A('aKind', Uint8Array, 4, () => [0, 0, 0, 0]); A('aUv', Uint16Array, 2, i => [q16(P[i][0]), q16(P[i][2])]); A('aCut', Int16Array, 2, () => [s16(.5), 0]);
  g.setIndex(T.flat());
  g.userData = { box: [[-1, -1, -1], [2, 2, 2]], thickMax: 1, tris: T.length };
  return (MADE[lv] = g);
}
function crowd(name) {
  const n = 100, c = { of: name, n, pos: new Float32Array(4 * n), quat: new Int16Array(4 * n), tint: new Uint8Array(4 * n), win: new Float32Array(2 * n) };
  for (let i = 0; i < n; i++) {
    const r = 10 * Math.sqrt((i + .5) / n), a = i * Math.PI * (3 - Math.sqrt(5)), h = a / 2, s = .8 + .4 * ((i * 37 % 100) / 100);
    c.pos.set([r * Math.cos(a), 0, r * Math.sin(a), .5 * s], 4 * i); c.quat.set([0, s16(Math.sin(h)), 0, s16(Math.cos(h))], 4 * i);
    c.tint.set([230 - i % 40, 220, 215, 255], 4 * i); c.win.set([99, -99], 2 * i);
  }
  return c;
}
// a crowd's four arrays on a copy of a mesh's geometry (shared arrays, no second upload)
function onto(g, c) {
  const i = new THREE.InstancedBufferGeometry(); i.index = g.index;
  for (const k in g.attributes) i.setAttribute(k, g.attributes[k]);
  i.setAttribute('iPos', new THREE.InstancedBufferAttribute(c.pos, 4)); i.setAttribute('iQuat', new THREE.InstancedBufferAttribute(c.quat, 4, true));
  i.setAttribute('iTint', new THREE.InstancedBufferAttribute(c.tint, 4, true)); i.setAttribute('iWin', new THREE.InstancedBufferAttribute(c.win, 2));
  i.userData = g.userData; i.instanceCount = c.n;
  return i;
}
const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x), decades = (px, from) => Math.log10(Math.max(px, 1e-9) / from);
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; };
let TEX = null;
const FORMS = {
  stub: true, LEVELS, geo, crowd, onto,
  load: () => () => true,
  tex() { if (!TEX) { TEX = new THREE.DataTexture(new Uint8Array(64).fill(128).map((v, i) => (i % 4 === 3 ? 255 : v)), 4, 4); TEX.needsUpdate = true; } return TEX; },
  anchor: () => null, stats: () => ({}),
  // all levels of one model; at(Z, px): which shows, how far it is born (8 px on, over 0.3 decades) and morphed (0.2)
  figure(name, mat) {
    const G = new THREE.Group(), M = LEVELS.map((l, i) => { const g = geo(name, i), o = mesh(g, mat(i)); o.visible = false; G.add(o); return o; });
    G.at = (Z, px) => {
      const k = px < 8 ? -1 : LEVELS.findIndex(l => px >= l.px);
      for (let i = 0; i < M.length; i++) {
        const on = i === k; M[i].visible = on;
        if (on) { const U = M[i].material.uniforms; U.uBorn.value = cl(decades(px, 8) / .3); U.uMorph.value = i === 2 ? 1 : cl(decades(px, LEVELS[i].px) / .2); }
      }
      return k;
    };
    return G;
  },
  swarm(name, mat) {
    const G = new THREE.Group(), c = crowd(name), M = LEVELS.map((l, i) => { const o = mesh(onto(geo(name, i), c), mat(i)); o.visible = i === 2; G.add(o); return o; });
    G.at = Z => { let n = c.n; while (n > 0 && c.win[2 * n - 1] >= Z) n--; for (const o of M) o.geometry.instanceCount = n; return n; };
    return G;
  },
};
return FORMS;
})();

// ---- src/stubs/look.js, in a scope of its own
const D3 = (function () {
// D3, a stand-in for src/sets/look.js: the same names, arguments, uniforms and shader interface (the plan's section 4), so
// a set built on it needs no change when the real one comes. src/build.mjs takes this file only while that one is absent.
// Final here, word for word the plan's shared text: the output (d3Curve, d3Fin, d3FinO), the haze (d3Haze, d3Pull), the
// decoding (d3Oct, d3Tan, d3Place), the relief (d3Ride) and the cut (d3Slab, d3Tube, d3Ball, d3CapPre, d3CapPost).
// A stand-in: the light (one lamp and a fill by the normal, for every family alike), the mood (a few rows), D3.ops (the
// plan's totals a family, nothing counted), grain and noise (none). Pasted in a scope of its own: D3 is what comes out.
const V3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), V4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), F = x => ({ value: x });
const M4 = () => ({ value: new THREE.Matrix4() });
const grey = (r, g, b, a) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
const u = {
  uKey: V3(0, 1, 0), uKeyC: V3(2, 2, 2), uFillA: V3(.3, .3, .3), uFillB: V3(.1, .1, .1), uSky: V3(.2, .2, .3), uRim: V3(.1, .1, .15), uThruC: V3(1, .5, .4),
  uWrap: { value: new THREE.Vector2(.8, .2) }, uWrapA: V3(.74, .86, .91), uWrapB: V3(.26, .14, .09), uStrip: V4(0, .8, .6, .75), uExp: F(1), uLamps: F(1),
  uPlane: F(.4), uCut: F(.4), uLid: F(.4), uTide: F(.4), uZ: F(7.3), uT: F(0), uSeat: V3(0, 0, 3.5), uHaze: V4(0, 3.5, 100 / 3, 1), uClose: { value: new THREE.Vector2(26.6, 33.3) },
  uMed: V4(.01, .01, .02, 0), uFin: F(1), uFarD: F(50 / (50 - .05)), uGrain: { value: null }, uNoise: { value: grey(128, 128, 128, 128) }, uShare: F(0), uCI: M4(), uRootW: M4(),
};
const lin1 = c => (c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4));
const lin = hex => [1, 3, 5].map(i => lin1(parseInt(hex.slice(i, i + 2), 16) / 255));

// the mood, a few of the plan's rows: Z, key colour and strength, bearing, up, the medium, haze a unit, exposure
const ROWS = [
  [7.3, '#ffe9d0', 3.4, 276, 27, '#0b1020', 0, .85], [6.7, '#ffd9b0', 3.3, 286, 17, '#0e1428', 0, .88], [6.0, '#ffb27a', 3.0, 302, 14, '#1b2140', .01, .95],
  [4.6, '#ffb08a', 1.8, 305, 16, '#2c2c4c', .02, 1.1], [3.6, '#ffa76e', 2.2, 290, 20, '#6a5f78', .02, 1], [2.6, '#ffc784', 3, 270, 32, '#b5afae', .02, .8], [-.6, '#ffc784', 3, 270, 32, '#b5afae', .02, .8],
  [-1.2, '#ffd9b0', 2.8, 270, 36, '#3a1616', .05, .85], [-2.5, '#ffe2c4', 2.8, 300, 46, '#3b141c', .07, .85], [-4, '#ffe6cf', 2.7, 300, 46, '#3a1a28', .08, .85],
  [-5, '#ffe0b8', 2.7, 300, 46, '#22302e', .08, .85], [-6, '#ffe4c8', 2.8, 300, 46, '#2a2240', .07, .85], [-7.3, '#fff0d4', 3, 300, 46, '#1d1d3a', .05, .85], [-8.4, '#fff3dc', 3.2, 300, 46, '#161b34', .03, .85],
].map(r => ({ Z: r[0], key: lin(r[1]).map(c => c * r[2]), az: r[3], up: r[4], med: lin(r[5]), haze: r[6], exp: r[7] }));
// (where the haze closes, units off the focus: over the opened body, and from the cells inwards)
const CLOSE = [[7.3, 26.6, 33.3], [-.3, 26.6, 33.3], [-.7, 3.5, 5.5], [-1.05, 3.3, 4.9], [-1.2, 3.3, 4.9], [-1.5, 26.6, 33.3], [-3.9, 26.6, 33.3], [-4.2, 8, 14], [-8.4, 8, 14]];
const sm = x => x * x * (3 - 2 * x), D2R = Math.PI / 180;
const at = (R, Z, zOf) => { let i = 0; while (i < R.length - 2 && Z < zOf(R[i + 1])) i++; const a = zOf(R[i]), b = zOf(R[i + 1]); return [i, sm(Math.min(1, Math.max(0, (a - Z) / (a - b || 1))))]; };
const rowZ = r => r.Z, clZ = r => r[0], MO = { aperture: .5, focusHeight: 0, air: .5, keyDir: u.uKey.value };

function apply(Z, t, o) {
  const [i, f] = at(ROWS, Z, rowZ), a = ROWS[i], b = ROWS[i + 1], m = (x, y) => x + (y - x) * f, ex = m(a.exp, b.exp), e = o.eye, ar = !!(o.xr && o.ar);
  const view = sm(Math.min(1, Math.max(0, (-1.2 - Z) / 1.3))), az = (m(a.az, b.az) + (o.az || 0) * view) * D2R, up = m(a.up, b.up) * D2R;   // (from the liver in, the light holds to the view)
  u.uKey.value.set(Math.sin(az) * Math.cos(up), Math.sin(up), -Math.cos(az) * Math.cos(up));
  u.uKeyC.value.set(m(a.key[0], b.key[0]) * ex, m(a.key[1], b.key[1]) * ex, m(a.key[2], b.key[2]) * ex);
  u.uFillA.value.set(.34 * ex, .33 * ex, .38 * ex); u.uFillB.value.set(.10 * ex, .13 * ex, .20 * ex);
  u.uMed.value.set(m(a.med[0], b.med[0]) * ex, m(a.med[1], b.med[1]) * ex, m(a.med[2], b.med[2]) * ex, ar ? 1 : 0);
  const [j, g] = at(CLOSE, Z, clZ), c = CLOSE[j], d = CLOSE[j + 1];
  u.uClose.value.set(c[1] + (d[1] - c[1]) * g, c[2] + (d[2] - c[2]) * g);
  u.uHaze.value.set(m(a.haze, b.haze), Math.hypot(e[0], e[1], e[2]), 100 / 3, Math.min(1, Math.max(0, (Z - .95) / .35)));
  u.uSeat.value.set(e[0], e[1], e[2]);
  const s = PL.slab(Z); u.uCut.value = s.cut; u.uLid.value = s.lid; u.uTide.value = s.tide;
  u.uExp.value = ex; u.uLamps.value = Math.min(1, Math.max(0, (Z - 2.6) / 1.4)); u.uZ.value = Z; u.uT.value = t; u.uFin.value = o.linear ? 0 : 1;
}

// ---- the shared text (the plan's, unchanged) -----------------------------------------------------------------------------
const HAZE_V = `
uniform vec3 uSeat; uniform vec4 uHaze, uMed; uniform vec2 uClose; uniform float uShare;
varying vec2 vHz;
void d3Haze(vec3 p) {
  float h = 1.0 - exp2(-uHaze.x * max(distance(p, uSeat) - uHaze.y, 0.0));
  h = max(1.0 - (1.0 - h) * (1.0 - smoothstep(uClose.x, uClose.y, length(p))), uShare);
  vHz = uMed.w > 0.5 ? vec2(0.0, 1.0 - h) : vec2(h, 1.0);
}
vec3 d3Pull(vec3 p) {
  vec3 e = p - uSeat; float d = length(e), k = 0.86 * uHaze.z, x = max(d - k, 0.0);
  float h = min(1.0 - exp2(-uHaze.x * max(d - uHaze.y, 0.0)), 0.6);
  vHz = uMed.w > 0.5 ? vec2(0.0, (1.0 - h) * uHaze.w) : vec2(h, 1.0);
  return uSeat + e * ((d - x + 0.12 * uHaze.z * x / (x + k)) / d);
}`;
const PLACE_V = `
uniform vec3 uBox0, uBox1; uniform float uPlane, uScale, uField;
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
vec3 d3Ride(vec2 xz, float depth, float s) { return vec3(xz.x * s, uPlane - depth * s * d3Relief(length(xz) * s), xz.y * s); }`;
const FIN_F = `
vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
struct Surf { vec3 alb; float rough; vec3 N; float ao; float thin; float sun; float wet; vec3 glow; };
uniform vec3 uKey, uKeyC, uFillA, uFillB;
uniform vec4 uMed;
uniform float uFin, uCut, uFarD, uPlane, uLamps;
varying vec3 vP, vV, vL, vLV;
varying vec2 vHz;
vec4 d3Fin(vec3 c, float a) {
  c = mix(c, uMed.rgb * a, vHz.x);
  float b = 1.0 - a;   // (glass is laid over what is finished already: right where that is of a middling tone)
  c = uFin > 0.5 ? d3Curve(c + 0.12 * b) - 0.4234 * b : min(c, vec3(8.0));
  return vec4(c, a) * vHz.y;
}
vec4 d3FinO(vec3 c) {
  c = mix(c, uMed.rgb, vHz.x);
  c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));
  return vec4(c * vHz.y, vHz.y);
}
vec3 d3Back(vec3 p) {
  vec3 D = normalize(p); float k = clamp(dot(D, uKey) * 0.5 + 0.5, 0.0, 1.0);
  return uMed.rgb * (0.75 + 0.6 * k * k + 0.25 * D.y);
}`;
const CUT_F = `
float d3Slab(vec3 d, vec3 N, float T) { float k = -dot(d, N); return step(0.0, k) * step(k, 1.25 * T); }
float d3Tube(vec3 d, vec3 N, vec3 D, float r, vec2 R) {
  vec3 a = d + N * r; a = a - D * dot(a, D); float q = dot(a, a);
  return step(R.x * R.x, q) * step(q, R.y * R.y);
}
float d3Ball(vec3 d, vec3 N, float r, vec2 R) { vec3 a = d + N * r; float q = dot(a, a); return step(R.x * R.x, q) * step(q, R.y * R.y); }
void d3CapPre(out float s, out vec3 d) {
  if (vP.y > uCut) discard;
  s = (vV.y + vP.y - uCut) / vV.y; d = vV * (1.0 - s);
}
void d3CapPost(float s, float isIn, inout vec3 L, inout vec3 N) {
  gl_FragDepth = gl_FragCoord.z;
  if (isIn > 0.5) { gl_FragDepth = uFarD + (gl_FragCoord.z - uFarD) / s; L = vL + vLV * (1.0 - s); N = vec3(0.0, 1.0, 0.0); }
}
varying vec4 vCut; varying vec3 vT;`;   // (vCut: this surface's signed radius, the solid's inner and outer, its thickness, view units; vT: the tube's axis)
const IN = {
  slab: 'float d3In(vec3 d, vec3 N) { return d3Slab(d, N, vCut.w); }', ball: 'float d3In(vec3 d, vec3 N) { return d3Ball(d, N, vCut.x, vCut.yz); }',
  tube: 'float d3In(vec3 d, vec3 N) { return d3Tube(d, N, normalize(vT), vCut.x, vCut.yz); }',
  mixed: 'float d3In(vec3 d, vec3 N) { return vCut.x != 0.0 ? d3Tube(d, N, normalize(vT), vCut.x, vCut.yz) : d3Slab(d, N, vCut.w); }',
};
const VERT = `${HAZE_V}${PLACE_V}
uniform mat4 uCI, uRootW; uniform float uZ, uT, uBorn, uMorph, uThickMax;
attribute vec2 aN, aUv; attribute vec4 aCol, aBake, aKind;
#ifdef D3_MORPH
attribute vec3 aFrom; attribute vec2 aFromN;
#endif
#ifdef D3_CROWD
attribute vec4 iPos, iQuat, iTint; attribute vec2 iWin;
#endif
#ifdef D3_CAP
attribute vec2 aCut; varying vec4 vCut; varying vec3 vT;
#endif
varying vec3 vP, vV, vL, vLV, vN; varying vec4 vCol, vBake, vKind; varying vec2 vUv;
vec3 d3Q(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
//MOVE
void main() {
  vec3 p = d3Place(position), n = d3Oct(aN); float b = uBorn, s = 1.0;
#ifdef D3_MORPH
  p = mix(d3Place(aFrom), p, uMorph); n = normalize(mix(d3Oct(aFromN), n, uMorph));
#endif
  vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vBake = aBake; vKind = aKind; vUv = aUv; vL = p;
#ifdef D3_CROWD
  b = min(b, clamp((iWin.x - uZ) / 0.3, 0.0, 1.0)) * step(iWin.y, uZ);
  vec4 q = normalize(iQuat); s = iPos.w; vCol.rgb *= iTint.rgb * iTint.rgb; vBake.x *= iTint.a;
#endif
#ifdef D3_MOVE
#ifdef D3_CROWD
  d3Move(p, n, iPos, q);
#else
  d3Move(p, n, vec4(0.0, 0.0, 0.0, 1.0), vec4(0.0, 0.0, 0.0, 1.0));
#endif
#endif
  p *= vec3(smoothstep(0.0, 0.5, b), b, smoothstep(0.0, 0.5, b));
#ifdef D3_CROWD
  p = iPos.xyz + d3Q(q, p) * s; n = d3Q(q, n);
#endif
#ifdef D3_RIDE
  vP = d3Ride(p.xz, p.y, uScale); float k = uScale; mat3 T = mat3(1.0);
#else
  mat4 M = uCI * modelMatrix; vP = (M * vec4(p, 1.0)).xyz; float k = length(M[0].xyz); mat3 T = mat3(M) / k;
#endif
  vN = T * n;
  vV = (uCI * vec4(cameraPosition, 1.0)).xyz - vP;
  vLV = (vV * T) / (k * s);
#ifdef D3_CROWD
  vLV = d3Q(vec4(-q.xyz, q.w), vLV);
#endif
#ifdef D3_CAP
  float mx = max(uBox1.x, max(uBox1.y, uBox1.z)) * k * s; vec2 c = aCut * mx, ac = abs(c);
  vCut = vec4(c.x, min(ac.x, ac.y), max(ac.x, ac.y), aBake.z * uThickMax * k * s);
  vec3 tn = d3Tan(d3Oct(aN), aBake.w);
#ifdef D3_CROWD
  tn = d3Q(q, tn);
#endif
  vT = T * tn;
#endif
  vec3 o = vP;
#ifdef D3_PULL
  o = d3Pull(vP);
#else
  d3Haze(vP);
#endif
  gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(o, 1.0);
}`;
const FRAG = `${FIN_F}
varying vec3 vN; varying vec4 vCol, vBake, vKind; varying vec2 vUv;
#ifdef D3_CAP
${CUT_F}
//IN
#endif
//BODY
void main() {
#ifdef D3_BACK
  gl_FragColor = vec4(uFin > 0.5 ? d3Curve(d3Back(vP)) : d3Back(vP), 1.0); return;
#endif
  vec3 L = vL, N = normalize(vN); float in1 = 0.0;
#ifdef D3_PLANE
  if (vP.y > uPlane) discard;
#endif
#ifdef D3_CAP
  float s; vec3 d; d3CapPre(s, d);
  if (!gl_FrontFacing) in1 = d3In(d, N);
  d3CapPost(s, in1, L, N);
#endif
  if (!gl_FrontFacing && in1 < 0.5) N = -N;
  Surf S = Surf(vCol.rgb, vCol.a, N, vBake.x, 0.0, vBake.y, 1.0, vec3(0.0));
#ifdef D3_CAP
  if (!gl_FrontFacing && in1 < 0.5) S.ao *= 0.45;
#endif
  d3Body(S, L);
  vec3 c = S.alb * (uKeyC * (clamp(dot(S.N, uKey) * 0.8 + 0.2, 0.0, 1.0) * S.sun) + (uFillA + uFillB * S.N.y) * S.ao) + S.glow;
#ifdef D3_LAMP
  gl_FragColor = vec4(min(vCol.rgb * uLamps, vec3(1.0)) * (1.0 - vHz.x) * vHz.y, 0.0);
#elif defined(D3_GLASS)
  float e = 1.0 - abs(dot(S.N, normalize(vV))); float a = clamp((S.thin + 0.12) * (0.25 + 0.75 * e * e), 0.0, 1.0);
  gl_FragColor = d3Fin(c * a, a);
#else
  gl_FragColor = d3FinO(c);
#endif
}`;

// ---- the materials --------------------------------------------------------------------------------------------------------
const TOTAL = { dry: 69, leaf: 89, wet: 191, lacquer: 166, water: 131, glass: 96, haze: 42, lamp: 12 }, EXTRA = { slab: 28, ball: 35, tube: 46, mixed: 46 };
const BODY0 = 'void d3Body(inout Surf s, vec3 L) {}';
const zero = [0, 0, 0], one = [1, 1, 1];
function mat(family, o = {}) {
  if (!(family in TOTAL)) throw new Error('D3.mat: no family ' + family);
  const g = o.geo && o.geo.userData, box = (g && g.box) || [zero, one], cut = o.cut || 'none', glass = family === 'glass', lamp = family === 'lamp', back = family === 'haze';
  const own = { uBox0: V3(...box[0]), uBox1: V3(...box[1]), uThickMax: F((g && g.thickMax) || 1), uBorn: F(1), uMorph: F(1), uScale: F(1), uField: F(5) };
  const def = {};
  if (o.morph) def.D3_MORPH = 1; if (o.crowd) def.D3_CROWD = 1; if (o.move) def.D3_MOVE = 1; if (o.pull) def.D3_PULL = 1;
  if (cut === 'ride') def.D3_RIDE = 1; if (cut === 'plane') def.D3_PLANE = 1; if (cut === 'cap') def.D3_CAP = 1;
  if (glass) def.D3_GLASS = 1; if (lamp) def.D3_LAMP = 1; if (back) def.D3_BACK = 1;
  const ins = o.inside || 'slab';
  const m = new THREE.ShaderMaterial({
    defines: def, uniforms: Object.assign({}, u, own, o.uniforms),
    vertexShader: VERT.replace('//MOVE', o.move || ''),
    fragmentShader: FRAG.replace('//IN', IN[ins] || ins).replace('//BODY', o.body || BODY0),
    side: back ? THREE.BackSide : cut === 'cap' ? THREE.DoubleSide : o.side !== undefined ? o.side : THREE.FrontSide,
    transparent: glass || lamp, depthWrite: !(glass || lamp || back),
  });
  if (glass) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; }
  if (lamp) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; }
  m.userData.d3 = { family, cut, gloss: !!o.gloss, f: (family === 'dry' && o.gloss ? 135 : TOTAL[family]) + (cut === 'cap' ? EXTRA[ins] || 50 : 0) };
  return m;
}
const D3 = {
  stub: true, u, apply, mat, lin,
  mood: () => MO,
  // a thing's width seen from the seat: at in the content's frame, size too, both view units; 25 pixels a degree
  px(p, size) { const s = u.uSeat.value, x = p.x !== undefined ? p.x : p[0], y = p.y !== undefined ? p.y : p[1], z = p.z !== undefined ? p.z : p[2]; return 1430 * size / Math.max(1e-6, Math.hypot(x - s.x, y - s.y, z - s.z)); },
  ops: m => ({ v: 0, f: m.userData.d3 ? m.userData.d3.f : 0, reads: 0 }),
  first: (z, order = 0) => order + Math.min(.9, Math.max(0, z) / 100),
};
return D3;
})();

// ---- src/stubs/lens.js, in a scope of its own
const LENS = (function () {
// LENS, a stand-in for src/sets/lens.js (the laptop's camera effects): off, so the story's frame draws straight.
// src/build.mjs takes this file only while that one is absent. Pasted in a scope of its own: LENS is what comes out.
const LENS = {
  stub: true, step: 0,
  draw: () => false,          // (renderer, scene, camera, Z, t, dt): true when it drew the frame
  set() {},                   // the switch in explore: 3 full, 2, 1, 0 off
  fail() { LENS.step = 0; D3.u.uFin.value = 1; },
  dispose() {},
};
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
  rings(rows, sides, at, open = false) {
    const id = [], w = open ? sides + 1 : sides;
    for (let j = 0; j < rows; j++) for (let i = 0; i < w; i++) id.push(this.v(...at(j, i)));
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < sides; i++) { const a = j * w + i, b = j * w + (i + 1) % w, c = a + w, d = b + w; this.t(id[a], id[b], id[d]); this.t(id[a], id[d], id[c]); }
    return this;
  }
  // an ellipsoid, r a number or [x, y, z]; turn: v => v (a rotation)
  ball(c, r, rows, sides, o = {}, turn = v => v) {
    const R = Array.isArray(r) ? r : [r, r, r], u = Array.isArray(r) ? null : r, s = o.inside ? -1 : 1;
    return this.rings(rows + 1, sides, (j, i) => {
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
  geo() {
    const n = this.p.length / 3, g = new THREE.BufferGeometry(), A = (name, a, k, norm) => g.setAttribute(name, new THREE.BufferAttribute(a, k, norm));
    let tm = 0; for (let i = 0; i < n; i++) tm = Math.max(tm, this.b[4 * i + 2]); tm = tm || 1;
    // (aCut is a share of the box's longest side, and the box here is 1: a cut radius over 1 does not fit, so the box grows)
    let mx = 1; for (const x of this.k) mx = Math.max(mx, Math.abs(x) * 1.001);
    const pos = new Float32Array(3 * n), nrm = new Int16Array(2 * n), col = new Uint8Array(4 * n), bake = new Uint8Array(4 * n), kind = new Uint8Array(4 * n), uv = new Uint16Array(2 * n), cut = new Int16Array(2 * n);
    const by = x => Math.max(0, Math.min(255, Math.round(x * 255)));
    for (let i = 0; i < n; i++) {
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
function stCrowd(g, list) {
  const L = list.slice().sort((a, b) => (a.win ? a.win[1] : -99) - (b.win ? b.win[1] : -99)), n = L.length, i = new THREE.InstancedBufferGeometry();
  const pos = new Float32Array(4 * n), quat = new Int16Array(4 * n), tint = new Uint8Array(4 * n), win = new Float32Array(2 * n);
  L.forEach((c, j) => {
    pos.set([c.p[0], c.p[1], c.p[2], c.s === undefined ? 1 : c.s], 4 * j); quat.set((c.q || [0, 0, 0, 1]).map(stS16), 4 * j);
    tint.set((c.tint || [1, 1, 1]).map(x => Math.round(Math.max(0, Math.min(1, x)) * 255)).concat(255), 4 * j); win.set(c.win || [99, -99], 2 * j);
  });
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
      const o = new THREE.Mesh(l.geo, p.mat(i, l.geo));
      o.name = p.name; o.frustumCulled = false; o.visible = false; o.renderOrder = p.order || 0;
      G.add(o); set.mats.push(o.material);
      return o;
    });
    p.size = p.size || Infinity; p.at = p.at || at;
  }
  const px = (p, Z) => { const s = Math.pow(10, L - Z); at[0] = p.at[0] * s; at[1] = p.at[1] * s; at[2] = p.at[2] * s; return p.size === Infinity ? 1e6 : D3.px(at, p.size * s); };
  const level = (p, Z, w) => (w < (p.min || 8) || (p.from !== undefined && Z > p.from) || (p.to !== undefined && Z <= p.to) ? -1 : p.levels.findIndex(l => w >= l.px));
  const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  const inWin = (g, Z) => { const w = g.userData.win; if (!w) return 1; let n = g.userData.n; while (n > 0 && w[2 * n - 1] >= Z) n--; return n; };
  return {
    parts,
    update(S) {
      const Z = S.dz;
      for (const p of parts) {
        const w = px(p, Z), k = level(p, Z, w);
        for (let i = 0; i < p.meshes.length; i++) {
          const o = p.meshes[i]; o.visible = i === k;
          if (i !== k) continue;
          const U = o.material.uniforms;
          U.uBorn.value = p.born === false || p.size === Infinity ? 1 : cl(Math.log10(w / 8) / 0.3);
          if (o.geometry.userData.win) o.geometry.instanceCount = inWin(o.geometry, Z);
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
        if (k < 0) continue;
        const g = p.meshes[k].geometry, n = g.userData.win ? inWin(g, Z) : 1;
        if (!n) continue;
        c.draws++; c.tris += (p.tris ? p.tris(Z) : g.userData.tris) * n;
        if (p.meshes[k].material.transparent) c.glass += typeof p.share === 'function' ? p.share(Z) : p.share || .5;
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
// D3_* call gave], labels, drawn, rings() -> [k0, k1] (the land's rings it needs, made over several steps) }
function stStand(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey);
  let P = null;
  const F0 = () => set.F || [0, 0, 0];
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: o.files || [], far: o.far || null, prime: [], labels: o.labels || [], stand: true,
    build(K2, F) {
      if (o.rings && stRowsReady(...o.rings())) return true;
      const parts = o.parts(F, L, set), own = parts.filter(p => p.levels), more = parts.filter(p => p.update);
      P = stAdd(...(own.length ? [stParts(set, L, own)] : []), ...more);
      set.group.traverse(o => { if (o.geometry) set.prime.push(o.geometry); });
      return false;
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
function stLandAt(e, n) {   // land 1, sea 0 at metres east and north of the spot
  if (!ST_MASK) { ST_MASK = { land: geoMask(GEO.land), patch: geoMask(GEO.patch) }; ST_REF = geoLocal(PL.geo.spot[0], PL.geo.spot[1]); }
  const x = e / 1000 + ST_REF[0], y = n / 1000 + ST_REF[1], P = GEO.patch, i = Math.round(x / P.km + P.w / 2), j = Math.round(P.h / 2 - y / P.km);
  if (i >= 1 && j >= 1 && i < P.w - 1 && j < P.h - 1) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += ST_MASK.patch[(j + b) * P.w + i + a] ? 1 : 0; return s / 9; }
  const g = geoLatLon(x, y), M = GEO.land, u = ((Math.round((g[1] + 180) / 360 * M.w) % M.w) + M.w) % M.w, v = Math.max(1, Math.min(M.h - 2, Math.round((90 - g[0]) / 180 * M.h)));
  let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += ST_MASK.land[(v + b) * M.w + ((u + a + M.w) % M.w)] ? 1 : 0;
  return s / 9;
}
function stRiver(e, n) {   // metres from the river's middle line
  if (!ST_RIVER) ST_RIVER = PL.danube().filter(p => Math.hypot(p[0], p[1]) < 9e5);
  let d = 1e9; const R = ST_RIVER;
  for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], x = b[0] - a[0], y = b[1] - a[1], f = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(e - a[0] - f * x, n - a[1] - f * y)); }
  return d;
}
const ST_C = { sea: [.02, .06, .14], land: [.13, .17, .06], dry: [.26, .22, .11], town: [.26, .22, .19], grass: [.10, .19, .045], water: [.05, .10, .15], snow: [.7, .72, .76] };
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
function stRow(k) {
  if (ST_ROW.has(k)) return ST_ROW.get(k);
  const R = ST_RE(), y0 = stFoot(), F = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]), r = k === null ? 0 : Math.min(Math.PI * R * .9999, Math.pow(ST_Q, k)), P = new Float64Array(3 * ST_N), N = new Float64Array(3 * ST_N), C = [];
  const at = (q, a) => { const e = q * Math.sin(a), n = q * Math.cos(a), th = q / R, h = R + stHigh(e, n), s = Math.sin(th) * h; return [s * Math.sin(a) - F[0], y0 + h * Math.cos(th) - R, -s * Math.cos(a) - F[2]]; };
  for (let i = 0; i < ST_N; i++) {
    const a = 2 * Math.PI * i / ST_N, p = at(r, a), up = stUnit([p[0] + F[0], p[1] - y0 + R, p[2] + F[2]]); let nn = up;
    if (r > 4500 && r < 9e4) { const t = at(r * 1.04, a), u = at(r, a + .04); nn = stUnit(stCross([t[0] - p[0], t[1] - p[1], t[2] - p[2]], [u[0] - p[0], u[1] - p[1], u[2] - p[2]])); if (stDot(nn, up) < 0) nn = nn.map(x => -x); }
    P.set(p, 3 * i); N.set(nn, 3 * i); C.push(stLandCol(r * Math.sin(a), r * Math.cos(a)));
  }
  const o = { P, N, C }; ST_ROW.set(k, o);
  return o;
}
// the rows of rings k0 (null: down to the foot itself) to k1, from the rim inwards, so a draw range drops what a child has
// taken over; stRowsReady makes them for at most about 40 ms a call (true: there is more to do)
const stRows = (k0, k1) => { const rows = []; for (let k = k1; k >= (k0 === null ? 0 : k0); k--) rows.push(k); if (k0 === null) rows.push(null); return rows; };
function stRowsReady(k0, k1) { const t0 = performance.now(); for (const k of stRows(k0, k1)) if (!ST_ROW.has(k)) { if (performance.now() - t0 > 40) return true; stRow(k); } return false; }
// the part of the land from ring k0 to k1, for a level: its unit in metres, its turn undone
function stGround(key, k0, k1) {
  const m = new StMesh(), U = ZF(DIVE_LKEY[key]) / 2, qi = dqInv(DIVE.Q[key]), rows = stRows(k0, k1).map(stRow), v = (A, i) => dqRot(qi, [A[3 * i], A[3 * i + 1], A[3 * i + 2]]);
  m.rings(rows.length, ST_N, (j, i) => [v(rows[j].P, i).map(x => x / U), v(rows[j].N, i), { col: rows[j].C[i], rough: .8 }]);
  return m.geo();
}
// a ground's part: whole while the child is not drawn yet (Z over `hand`), then without what lies inside ring k0
function stLand(key, k0, k1, hand, share, o = {}) {
  const g = stGround(key, hand === null ? k0 : hand === 99 ? k0 : null, k1), full = g.index.count, cut = 6 * ST_N * (k1 - k0);
  const n = Z => (hand !== null && Z <= hand ? cut : full);
  return Object.assign({ name: 'ground', levels: [{ px: 0, geo: g }], mat: (l, geo) => D3.mat('dry', { geo, pull: o.pull }), share, tris: Z => n(Z) / 3, set(Z, U, mesh) { mesh.geometry.setDrawRange(0, n(Z)); } }, o);
}

// ---- packages/dive/src/sets/scale.js, unchanged
// The scale (src/SPEC.md, section 6), always on screen, in the scene: children of GL.world (not of DIVE.root: it never
// tilts), in view units, facing you by yaw (the engine turns its group, diveFacing), over everything. Three draws (a
// fourth, the dark plate, only in AR), no uploads after the load, nothing allocated a frame:
//   1. one LineSegments: the sliding tick ruler (18 decades x 9 ticks, 10^7 to 10^-10 m, placed in the shader from one
//      number, uLogL = log10 of the metres the ruler's window spans), its base, the ladder's spine and its 17 ticks;
//   2. one Points: the ladder's landmarks at their true log10 size and the bead at Z;
//   3. one Mesh of quads from the scale's own label texture (made once at load): the ruler's 18 values (at most two
//      shown, one decade apart), the ladder's 10^n m and the landmarks' names with their round sizes.
// Everything is placed in the vertex shaders from a handful of uniforms (the layout and Z): a page's layout follows its
// camera (the right edge of the view at the focus's depth, so a phone keeps the ladder on screen), a headset's is fixed.
// The ruler is true at any layout: its window is uLen view units long and uLogL = Z + log10(uLen / 2) (2 view units are
// 10^Z metres). Labels are text drawn once in a canvas; the shell's labels setting 'hidden' (a headset) hides the
// landmarks' names only. scaleReadout(Z) gives the HTML and canvas twins their words (engine/e2_scene.js, divePanel;
// e4_explore.js; e6_panels.js, xrHint).
//   SCALE: the nominal layout (view units); SCALE.lay the one drawn now ({ len, ry, lx, top, per, phone }, written each
//   frame by update). SCALE_MARKS: the landmarks ({ name, key, L, size, grey, off }), from FACTS (a key FACTS lacks is
//   left out, with a console warning). scaleLadY(L) and scaleLadZ(y): the ladder's height of a log10 size in the current
//   layout, and back (explore's bead drag and landmark clicks: WP9).
const SCALE = {
  win: 0.8, y: -0.74, nTop: 7, nBot: -9, top: 0.82, bot: -0.52,   // (the nominal page: ruler 0.8 of the view's 2 units, under the focus)
  xr: { len: 1.6, ry: -0.74, lx: 1.75, top: 0.85, bot: -0.75, ts: 1.3, rs: 1.5 },   // (a headset: the ladder beside the core, radius 1.5; rs: the ruler's values larger again, barely readable at 1.3)
  rulerH: 0.06, powH: 0.04, nameH: 0.045, gap: 0.5,  // (label heights, view units; gap: the names' least spacing, decades)
  calm: [1.5, 3],   // (the ladder's text by its distance from the bead, decades: full within calm[0], down to ticks only past calm[1]; a headset's)
  calmPage: [0.9, 2.0],   // (a page's: three or four names at full strength, the rest ticks; the art review's calmer ladder)
  // the soft shadow behind each name and value wherever the scene is light (the zoom review's dark plate, the art
  // review's soft ground, the craft review's scrim S6; made a shadow about each line of text, not one cloud, after the
  // first plate read as a dark smear): its strength by Z alone, in from Z 3.6 to 3.2 (the city's lights to the park),
  // out from -6.5 to -6.8 (the dark nucleoplasm; the Earth above and the nucleus's violet below are dark already: none
  // there), in again from -8.1 to -8.25 (the helix behind the ladder); a page's peak alpha. Drawn in each label's own
  // quad (no draw more, no quad more); dark on the dark wine of the re-keyed cells it barely shows, as meant.
  plate: { in: [3.6, 3.2], out: [-6.5, -6.8], end: [-8.1, -8.25], a: 0.3 },
  lay: { len: 1.6, ry: -0.74, lx: 1.05, top: 0.82, per: 1.54 / 16, phone: 0, ts: 1, rs: 1 },
};
// the landmarks (section 6): name, FACTS key, grey (a mark off the path)
const SCALE_MARK_KEYS = [['the Earth', 'size_earth'], ['the Alps’ arc', 'alps_arc'], ['Vienna', 'size_city'],
  ['the ring road', 'ring_len'], ['the Ferris wheel', 'wheel_h'], ['a person', 'size_person'], ['the liver', 'size_liver'],
  ['a lobule', 'size_lobule'], ['a hair', 'hair', 1], ['the eye’s limit', 'eye_limit', 1], ['a liver cell', 'size_hepatocyte'],
  ['a red blood cell', 'rbc'], ['the nucleus', 'size_nucleus'], ['a mitochondrion', 'size_mito'],
  ['the limit of light', 'light_limit', 1], ['a nuclear pore', 'pore_w'], ['a nucleosome', 'nuc_w'], ['the double helix', 'size_helix']];
// a length in round words for the ladder: 2 significant figures (3 from 1,000 on), in the unit that keeps it >= 1
function scaleRound(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  const u = U.find(x => m >= x[0] * 0.999) || U[U.length - 1], v = m / u[0], r = +v.toPrecision(v >= 1000 ? 3 : 2);
  return r.toLocaleString('en-GB') + ' ' + u[1];
}
// the names spread apart so none overlaps (at least gap decades between neighbours), each moved as little as it can;
// the dots stay at their true sizes. o: the offsets (decades), written into the given array (no allocation: a page
// re-spreads them on a resize, when its letters take more or fewer decades of the ladder)
function scaleSpread(M, gap, o) {
  const n = M.length, ord = scaleSpread.ord && scaleSpread.ord.length === n ? scaleSpread.ord : (scaleSpread.ord = M.map((m, i) => i).sort((a, b) => M[b].L - M[a].L));
  const p = scaleSpread.p && scaleSpread.p.length === n ? scaleSpread.p : (scaleSpread.p = new Float64Array(n));
  for (let j = 0; j < n; j++) p[j] = M[ord[j]].L;
  for (let it = 0; it < 2000; it++) {
    let moved = 0;
    for (let j = 0; j + 1 < n; j++) {
      const d = gap - (p[j] - p[j + 1]);
      if (d > 1e-9) { p[j] += d / 2; p[j + 1] -= d / 2; moved = 1; }
    }
    if (n && p[n - 1] < SCALE.nBot - 0.2) { p[n - 1] = SCALE.nBot - 0.2; moved = 1; }   // (none below the ladder's foot: over the ruler's values)
    if (!moved) break;
  }
  for (let j = 0; j < n; j++) o[ord[j]] = p[j] - M[ord[j]].L;
  scaleSpread.o = o;
  return o;
}
const SCALE_MARKS = (() => {
  const out = [];
  for (const [name, key, grey] of SCALE_MARK_KEYS) {
    const f = FACTS[key];
    if (!f || !(f.n > 0)) { if (typeof console !== 'undefined') console.warn('dive scale: no FACTS.' + key + ' (' + name + ' left off the ladder)'); continue; }
    out.push({ name, key, L: Math.log10(f.n), size: scaleRound(f.n), grey: grey ? 1 : 0, off: 0 });
  }
  scaleSpread(out, SCALE.gap, out.map(() => 0));
  out.forEach((m, i) => { m.off = scaleSpread.o[i]; });
  return out;
})();
// the ladder's height (view units) of a log10 size, and back, in the layout drawn now
const scaleLadY = L => SCALE.lay.top - (SCALE.nTop - L) * SCALE.lay.per;
const scaleLadZ = y => SCALE.nTop - (SCALE.lay.top - y) / SCALE.lay.per;
// the read-out: [the band's name, 'the view: about 3 km across'] (at most 10 Hz on a page: the engine asks)
const scaleReadout = Z => [diveBandAtZ(Z).name, 'the view: ' + diveSize(Math.pow(10, Z)) + ' across'];

// the soft shadow behind the labels on a page (on), and in a headset's VR ball (off until a bench A/B: more blended pixels
// in the labels' draw; around you the ladder is hidden while the story plays, in AR the opaque plate stands, around you too).
// The switches are the shadow only: the calmer page ladder (calmPage) and the labels' draw order stay either way
const DX_PLATE_PAGE = true, DX_PLATE_VR = false;
SETS.scale = function (K) {
  const { THREE } = K, set = K.newSet('scale'), col = K.rgb(DCOL.scale), lit = K.rgb(DCOL.lit), faint = K.rgb(DCOL.faint);
  const NT = SCALE.nTop, ND = 18, NP = SCALE.nTop - SCALE.nBot + 1, MK = SCALE_MARKS;
  // the layout and Z: every shader reads these (written by update; nothing else changes a frame)
  const U = {
    uLogL: { value: 7.3 + Math.log10(0.8) }, uZ: DIVE.u.uZ, uLen: { value: 1.6 }, uRY: { value: SCALE.y }, uLX: { value: 1.05 },
    uTop: { value: SCALE.top }, uPer: { value: (SCALE.top - SCALE.bot) / 16 }, uD3: { value: 9 }, uNames: { value: 1 }, uPhone: { value: 0 }, uTS: { value: 1 }, uRS: { value: 1 }, uOpq: { value: 0 }, uCalm: { value: new THREE.Vector2(SCALE.calm[0], SCALE.calm[1]) }, uPlA: { value: 0 }, uOff: { value: new Float32Array(Math.max(1, MK.length)) },
    uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uLit: { value: new THREE.Color(lit[0], lit[1], lit[2]) },
    uGrey: { value: new THREE.Color(faint[0], faint[1], faint[2]) }, uA: set.uA, uPx: K.U.uPx,
  };
  const LAD = `uniform float uLogL, uZ, uLen, uRY, uLX, uTop, uPer, uD3, uNames, uPhone, uTS, uRS, uOpq, uPlA; uniform vec2 uCalm;
uniform float uOff[${Math.max(1, MK.length)}];
float ladY(float L) { return uTop - (${NT.toFixed(1)} - L) * uPer; }
// (calm: 1 within uCalm.x decades of the bead, down to 0 past uCalm.y (SCALE.calm a headset's, calmPage a page's): by Z,
// never by time)
float calm(float L) { return 1.0 - smoothstep(uCalm.x, uCalm.y, abs(uZ - L)); }
const vec3 PLATE = vec3(0.035, 0.045, 0.065);   // (the AR plate's colour, as its fragment shader's)
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
`;
  const mat = (vs, fs, extra) => new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: LAD + vs, fragmentShader: fs, transparent: true, depthTest: false, depthWrite: false }, extra || {}));

  // ---- 1. the lines: aA = (kind, a, b); position.y the tick's height (ruler ticks)
  //   kind 0 a ruler tick: a = n, b = k (k x 10^n m); 1 the ruler's base: a = 0 or 1 (its ends); 2 the ladder's spine:
  //   a = its end's log10 size; 3 a ladder tick: a = n, b = 0 or 1 (its ends)
  const nSeg = ND * 9 + 1 + 1 + NP, lpos = new Float32Array(nSeg * 6), la = new Float32Array(nSeg * 6);
  let s = 0;
  const seg = (y0, y1, a0, a1) => { lpos.set([0, y0, 0, 0, y1, 0], 6 * s); la.set(a0.concat(a1), 6 * s); s++; };
  for (let i = 0; i < ND; i++) for (let k = 1; k <= 9; k++) seg(0, k === 1 ? 0.07 : k === 5 ? 0.05 : 0.035, [0, NT - i, k], [0, NT - i, k]);
  seg(0, 0, [1, 0, 0], [1, 1, 0]);
  seg(0, 0, [2, NT + 0.5, 0], [2, SCALE.nBot - 0.2, 0]);
  for (let i = 0; i < NP; i++) seg(0, 0, [3, NT - i, 0], [3, NT - i, 1]);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  lg.setAttribute('aA', new THREE.BufferAttribute(la, 3));
  const lm = mat(`attribute vec3 aA; varying float vA;
void main() {
  vec3 p = vec3(0.0); vA = 1.0;
  if (aA.x < 0.5) {
    // (10^n m sits at u = 10^(n - uLogL) of the window; k x 10^n at k u: born at the zero end, sliding right)
    float u = pow(10.0, aA.y - uLogL), x = aA.z * u;
    vA = aA.z > 1.5 ? 0.6 * smoothstep(0.015, 0.04, u) : smoothstep(0.003, 0.012, u);
    if (x > 1.0 || vA < 0.002) { gl_Position = OUT; return; }
    p = vec3(-0.5 * uLen + uLen * x, uRY + position.y, 0.0);
  } else if (aA.x < 1.5) { p = vec3(-0.5 * uLen + uLen * aA.y, uRY, 0.0); vA = 0.9; }
  else if (aA.x < 2.5) { p = vec3(uLX, ladY(aA.y), 0.0); vA = 0.45; }
  else { p = vec3(uLX + 0.024 * aA.z, ladY(aA.y), 0.0); vA = 0.7; }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`, `uniform vec3 uCol; uniform float uA; varying float vA; void main() { gl_FragColor = vec4(uCol, vA * uA); }`);
  const lines = new THREE.LineSegments(lg, lm);

  // ---- 2. the points: aP = (kind, L, grey): kind 0 a landmark at its L, 1 the bead at Z
  const NPt = MK.length + 1, ppos = new Float32Array(NPt * 3), pa = new Float32Array(NPt * 3);
  MK.forEach((m, i) => pa.set([0, m.L, m.grey], 3 * i));
  pa.set([1, 0, 0], 3 * MK.length);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(ppos, 3));
  pg.setAttribute('aP', new THREE.BufferAttribute(pa, 3));
  const pm = mat(`attribute vec3 aP; uniform float uPx; varying vec4 vC; uniform vec3 uCol, uLit, uGrey;
void main() {
  float bead = aP.x, L = bead > 0.5 ? uZ : aP.y, d = abs(uZ - aP.y), near = bead > 0.5 ? 1.0 : exp(-d * d / 0.12);
  float a = aP.z > 0.5 ? 0.6 : (aP.y > uZ ? 0.9 : 0.45);   // (passed ones stay lit, coming ones dim; grey marks off the path)
  vec3 c = aP.z > 0.5 ? uGrey : mix(uCol, uLit, near);
  // (far from the bead a landmark's dot is a faint tick: dimmed by colour on AR's opaque plate, by alpha elsewhere)
  float f = mix(0.4, 1.0, calm(aP.y)); a = max(a, near);
  if (uOpq > 0.5) c = mix(PLATE, c, f); else a *= f;
  vC = vec4(bead > 0.5 ? uLit : c, bead > 0.5 ? 1.0 : a);
  vec4 mv = modelViewMatrix * vec4(uLX, ladY(L), 0.0, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = (bead > 0.5 ? 0.045 : 0.017 + 0.012 * near) * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01);
}`, `uniform float uA; varying vec4 vC;
void main() { vec2 c = gl_PointCoord - 0.5; float r = dot(c, c); if (r > 0.25) discard; gl_FragColor = vec4(r > 0.13 ? vC.rgb * 0.25 : vC.rgb, vC.a * uA); }`);
  const points = new THREE.Points(pg, pm);

  // ---- 3. the labels: one texture of every text (drawn once here), one quad each
  //   aL = (kind, n or L, a landmark's index into uOff (its name's offset, decades), grey); kind 0 a ruler value, 1 a
  //   ladder 10^n m, 2 a landmark
  const texts = [];
  DIVE_RULER.forEach((t, i) => texts.push({ t, kind: 0, n: NT - i, h: SCALE.rulerH }));
  for (let i = 0; i < NP; i++) texts.push({ pow: NT - i, kind: 1, n: NT - i, h: SCALE.powH });
  MK.forEach((m, i) => texts.push({ t: m.name + ' · ' + m.size, kind: 2, n: m.L, off: i, grey: m.grey, h: SCALE.nameH }));
  const TW = 1024, TH = 512, RH = 40, PAD = 8, doc = typeof document !== 'undefined' && document.createElement ? document : null;
  let cv = null, cx = null;
  if (doc) { cv = doc.createElement('canvas'); cv.width = TW; cv.height = TH; cx = cv.getContext('2d'); }
  const FONT = (px, w) => `${w || 600} ${px}px B612, system-ui, sans-serif`;
  const SUP = String.fromCharCode(8315), measure = (str, px) => (cx ? (cx.font = FONT(px), cx.measureText(str).width) : str.length * px * 0.55);
  const ink = (str, x, y, px) => { cx.font = FONT(px); cx.strokeText(str, x, y); cx.fillText(str, x, y); };
  if (cx) { cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = 6; cx.strokeStyle = 'rgba(0,0,0,0.75)'; cx.fillStyle = '#ffffff'; }
  let x = 0, y = 0;
  for (const L of texts) {
    // (10^n m: the exponent drawn small and raised, a real minus)
    const ex = L.pow !== undefined ? (L.pow < 0 ? SUP : '') + Math.abs(L.pow) : '';
    const w = Math.ceil(L.pow !== undefined ? measure('10', 28) + measure(ex, 19) + measure(' m', 28) + 2 : measure(L.t, 28)) + 2 * PAD;
    if (x + w > TW) { x = 0; y += RH; }
    if (cx) {
      if (L.pow !== undefined) {
        const w10 = measure('10', 28), we = measure(ex, 19);
        ink('10', x + PAD, y + RH / 2 + 2, 28); ink(ex, x + PAD + w10 + 1, y + RH / 2 - 7, 19); ink(' m', x + PAD + w10 + we + 2, y + RH / 2 + 2, 28);
      } else ink(L.t, x + PAD, y + RH / 2 + 1, 28);
    }
    L.uv = [x / TW, 1 - (y + RH) / TH, (x + w) / TW, 1 - y / TH]; L.asp = w / RH;
    x += w;
  }
  if (y + RH > TH && typeof console !== 'undefined') console.warn('dive scale: the label texture is too small');
  const tex = cv ? new THREE.CanvasTexture(cv) : new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  tex.generateMipmaps = !!cv; tex.minFilter = cv ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; tex.needsUpdate = true;
  U.uMap = { value: tex };
  const NQ = texts.length, qpos = new Float32Array(NQ * 12), quv = new Float32Array(NQ * 8), qa = new Float32Array(NQ * 16), qw = new Float32Array(NQ * 8), qi = [];
  texts.forEach((L, i) => {
    const [u0, v0, u1, v1] = L.uv;
    qpos.set([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 12 * i);
    quv.set([u0, v0, u1, v0, u1, v1, u0, v1], 8 * i);
    for (let j = 0; j < 4; j++) { qa.set([L.kind, L.n, L.off || 0, L.grey || 0], 16 * i + 4 * j); qw.set([L.asp, L.h], 8 * i + 2 * j); }
    qi.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  });
  const qg = new THREE.BufferGeometry();
  qg.setAttribute('position', new THREE.BufferAttribute(qpos, 3));
  qg.setAttribute('uv', new THREE.BufferAttribute(quv, 2));
  qg.setAttribute('aL', new THREE.BufferAttribute(qa, 4));
  qg.setAttribute('aW', new THREE.BufferAttribute(qw, 2));
  qg.setIndex(qi);
  const qm = mat(`attribute vec4 aL; attribute vec2 aW; varying vec2 vUv, vQ; varying vec4 vC; uniform vec3 uCol, uLit, uGrey;
void main() {
  vUv = uv; vQ = position.xy; float h = aW.y * uTS, w = aW.x * h, a = 1.0; vec3 c = uCol, p;
  if (aL.x < 0.5) {
    // (a ruler value over its tick: in while the tick is 0.08 to 0.1 along, out from 0.8 to its end: the next value,
    // a decade down, is at a tenth of the way, so the two ramps are one and the same and their alphas sum to 1: a value
    // is always on the ruler at full strength, never a dip at the relabel)
    float u = pow(10.0, aL.y - uLogL);
    a = smoothstep(0.08, 0.1, u) * (1.0 - smoothstep(0.8, 1.0, u));
    h *= uRS; w *= uRS;   // (a headset's ruler values larger again)
    p = vec3(-0.5 * uLen + uLen * u + (position.x - 0.5) * w, uRY + 0.075 + 0.007 * uTS + position.y * h, 0.0);
  } else if (aL.x < 1.5) {
    // (10^n m: full near the bead, faint far from it)
    float f = mix(0.25, 1.0, calm(aL.y)); a = 0.6; c = uGrey;
    if (uOpq > 0.5) c = mix(PLATE, c, f); else a *= f;
    p = vec3(uLX + 0.03 * uTS + position.x * w, ladY(aL.y) + (position.y - 0.5) * h, 0.0);
  } else {
    // (a landmark's name: the nearest brightest, passed ones lit, coming ones dim; full only near the bead, gone past
    // calm[1] decades (the ladder calm: ticks and the bead only far off); on a phone the two nearest only. On AR's opaque
    // plate the fade is by colour, into the plate's, and only the gone ones are left out)
    float d = abs(uZ - aL.y), near = exp(-d * d / 0.12), f = calm(aL.y);
    a = max(aL.w > 0.5 ? 0.6 : (aL.y > uZ ? 0.85 : 0.42), near) * uNames;
    a *= mix(1.0, clamp((uD3 - d) / 0.15, 0.0, 1.0), uPhone);
    c = aL.w > 0.5 ? uGrey : mix(uCol, uLit, near);
    if (uOpq > 0.5) { c = mix(PLATE, c, f); if (f < 0.002) a = 0.0; } else a *= f;
    p = vec3(uLX - 0.03 * uTS - w + position.x * w, ladY(aL.y + uOff[int(aL.z + 0.5)]) + (position.y - 0.5) * h, 0.0);
  }
  if (a < 0.002) { gl_Position = OUT; return; }
  vC = vec4(c, a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`, `uniform sampler2D uMap; uniform float uA, uPlA; varying vec2 vUv, vQ; varying vec4 vC;
const vec3 PLATE = vec3(0.035, 0.045, 0.065);
void main() {
  vec4 t = texture2D(uMap, vUv); float l = max(t.r, max(t.g, t.b)), ta = t.a * vC.a;
  // (the soft shadow (SCALE.plate): a dark lozenge in the label's own cell, soft to nothing at its edges, as strong as the
  // label squared, so faint names and ticks carry next to none; the text over it)
  vec2 q = vQ; float hA = uPlA * vC.a * vC.a * smoothstep(0.0, 0.22, q.x) * smoothstep(1.0, 0.78, q.x) * smoothstep(0.0, 0.4, q.y) * smoothstep(1.0, 0.6, q.y);
  if (t.a < 0.02 && hA < 0.004) discard;
  float oa = ta + hA * (1.0 - ta);
  gl_FragColor = vec4((vC.rgb * l * ta + PLATE * hA * (1.0 - ta)) / oa, oa * uA); }`);
  const labels = new THREE.Mesh(qg, qm);

  // ---- the AR plate: two dark rectangles behind the ruler and the ladder (aR = (which, corner x, corner y)), only in AR
  const ra = new Float32Array([0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1]);
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3));
  rg.setAttribute('aR', new THREE.BufferAttribute(ra, 3));
  rg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const rm = mat(`attribute vec3 aR;
void main() {
  vec2 lo = aR.x < 0.5 ? vec2(-0.5 * uLen - 0.06, uRY - 0.05) : vec2(uLX - 0.55 * uTS, ladY(${SCALE.nBot.toFixed(1)}) - 0.06);
  vec2 hi = aR.x < 0.5 ? vec2(0.5 * uLen + 0.06, uRY + 0.1 + ${SCALE.rulerH.toFixed(3)} * uTS * uRS) : vec2(uLX + 0.18 * uTS, ladY(${(SCALE.nTop + 0.5).toFixed(1)}) + 0.04);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(lo, hi, aR.yz), 0.0, 1.0);
}`, `uniform float uA; void main() { gl_FragColor = vec4(0.035, 0.045, 0.065, uA); }`, { transparent: false });
  const plate = new THREE.Mesh(rg, rm);
  plate.visible = false;

  // (the labels' draw holds the soft shadows, so it goes first; its text meets the lines and dots nowhere)
  plate.renderOrder = 100; labels.renderOrder = 100.5; lines.renderOrder = 101; points.renderOrder = 102;
  for (const o of [plate, lines, points, labels]) o.frustumCulled = false;
  set.mats.push(lm, pm, qm, rm);
  set.group.add(plate, lines, points, labels);
  const dist = new Float64Array(MK.length);
  let lastGap = -1;
  const _sm = new THREE.Matrix4(), _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3();
  // the layout: a headset's is fixed; a page's follows its camera (the view's right edge at the focus's depth, so the
  // ladder stays on screen beside the panel or on a phone; a narrow view shortens the ruler, which stays true)
  function layout() {
    const Ly = SCALE.lay, c = typeof GL !== 'undefined' && GL.camera, xr = DIVE.xr;
    if (xr || !c || !c.projectionMatrix) {
      const X = SCALE.xr;
      Ly.len = X.len; Ly.ry = X.ry; Ly.lx = xr ? X.lx : 1.05; Ly.top = xr ? X.top : SCALE.top; Ly.per = ((xr ? X.top - X.bot : SCALE.top - SCALE.bot)) / (NT - SCALE.nBot); Ly.phone = 0; Ly.ts = xr ? X.ts : 1; Ly.rs = xr ? X.rs : 1;
      return;
    }
    // (the view's edges at the focus's depth, in the scale's own units: the focus and a unit right and up projected, with
    // this frame's matrices: the engine has updated the page camera's matrixWorld; a page at rest draws nothing more, so
    // last frame's would leave a resize half done; nothing asked of a headset's eyes: this is the page's branch)
    set.group.updateWorldMatrix(true, false);
    _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(set.group.matrixWorld);
    _s0.set(0, 0, 0).applyMatrix4(_sm); _s1.set(1, 0, 0).applyMatrix4(_sm); _s2.set(0, 1, 0).applyMatrix4(_sm);
    const bx = _s1.x - _s0.x, by = _s2.y - _s0.y;
    if (!(bx > 1e-6 && by > 1e-6)) return;
    const xR = (1 - _s0.x) / bx, yT = (1 - _s0.y) / by;
    // (a name's cell at least 20 px tall, its letters about half that: a phone's view units are few pixels; a phone shows only the two nearest names)
    const hpx = typeof innerHeight === 'number' ? innerHeight : 800, pxu = by * hpx / 2;
    const ts = Math.max(1, Math.min(2.4, 20 / (SCALE.nameH * pxu))), phone = typeof innerWidth === 'number' && innerWidth < 640 ? 1 : 0;
    const lx = Math.min(1.05, xR - 0.2 * ts);
    Ly.lx = lx; Ly.phone = phone; Ly.ry = SCALE.y; Ly.ts = ts; Ly.rs = 1;
    Ly.len = Math.max(0.6, Math.min(2 * SCALE.win, 2 * (lx - 0.12)));
    Ly.top = phone ? yT - 72 / pxu : Math.min(SCALE.top, yT - 0.14);   // (a phone: the ladder as tall as the strip under the top bar lets it)
    const bot = SCALE.y + 0.14 + (SCALE.rulerH + SCALE.nameH / 2) * ts;   // (the ladder's foot and its names above the ruler's values)
    Ly.per = Math.max(0.02, (Ly.top - bot) / (NT - SCALE.nBot));
  }
  return Object.assign(set, {
    params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    cam: { default: [0, 0, 3.5, 0, 0, 0] },
    prime: [lg, pg, qg, rg, tex],
    update(S) {
      const Z = S.dz, Ly = SCALE.lay;
      layout();
      U.uLen.value = Ly.len; U.uLogL.value = Z + Math.log10(Ly.len / 2);   // (2 view units are 10^Z m: the window spans len / 2 of that)
      U.uRY.value = Ly.ry; U.uLX.value = Ly.lx; U.uTS.value = Ly.ts; U.uRS.value = Ly.rs;
      // (the names' least spacing: their letters' height in decades of the ladder drawn now, never under SCALE.gap)
      const gap = Math.max(SCALE.gap, 0.62 * SCALE.nameH * Ly.ts / Ly.per);
      if (Math.abs(gap - lastGap) > 0.005) { lastGap = gap; scaleSpread(MK, gap, U.uOff.value); }
      U.uTop.value = Ly.top; U.uPer.value = Ly.per; U.uPhone.value = Ly.phone;
      // (the third-nearest landmark's distance in decades: a phone shows the names nearer than it, fading as it passes)
      for (let i = 0; i < MK.length; i++) dist[i] = Math.abs(Z - MK[i].L);
      let a = 1e9, b = 1e9, c3 = 1e9;
      for (let i = 0; i < MK.length; i++) { const d = dist[i]; if (d < a) { c3 = b; b = a; a = d; } else if (d < b) { c3 = b; b = d; } else if (d < c3) c3 = d; }
      U.uD3.value = Math.min(c3, 9);
      const lm2 = typeof XR !== 'undefined' && XR && XR.lm;
      U.uNames.value = DIVE.xr && lm2 === 'hidden' ? 0 : 1;
      // (AR, in a ball and, since the fix round of v329, around you too: the room shows behind the scale there now, no
      // backdrop (DIVE.ar: a headset's AR, not drawn as VR by the bench's dive.asvr); until v329 around you sat on the
      // opaque backdrop and had none)
      plate.visible = !!(DIVE.xr && DIVE.ar);
      U.uOpq.value = plate.visible ? 1 : 0;
      // (the soft shadow: on a page; in a headset's VR ball only with DX_PLATE_VR (more blended area: bench A/B first))
      const P = SCALE.plate, ss = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
      const pk = ss(Z, P.in[0], P.in[1]) * (1 - ss(Z, P.out[0], P.out[1])) + ss(Z, P.end[0], P.end[1]);
      const pOn = DIVE.xr ? DX_PLATE_VR && !DIVE.sur.on && !plate.visible : DX_PLATE_PAGE;
      U.uPlA.value = pOn ? P.a * pk : 0;
      const cm = DIVE.xr ? SCALE.calm : SCALE.calmPage; U.uCalm.value.set(cm[0], cm[1]);
    },
    counts() { return { draws: plate.visible ? 4 : 3, tris: 2 * NQ + (plate.visible ? 4 : 0), points: NPt, segs: nSeg }; },
  });
};

// All the way in 3, globe: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S1's own
// file takes its place at this path. The Earth as a grid about Vienna, land and sea from geodata.js, with a thin air round it.
SETS.globe = function (K) {
  const kr = stRing(2.5e6), kPole = stRing(Math.PI * ST_RE()) + 1;
  return stStand(K, 'globe', { files: ['earth'], reach: 1.025, rings: () => [kr, kPole], parts(F) {
    const air = new StMesh().ball([-F[0], -F[1], -F[2]], 1.02, 24, 48, { col: D3.lin('#9cc8ff'), thick: .02 });
    return [
      stLand('globe', kr, kPole, 99, Z => Math.min(.7, .35 * Math.pow(10, 7.1 - Z) ** 2), { pull: true }),
      { name: 'air', size: 2, at: [-F[0], -F[1], -F[2]], levels: [{ px: 8, geo: air.geo() }], mat: (l, geo) => D3.mat('glass', { geo, pull: true }), to: 5.9, share: .15, order: 20, born: false,
        // (it sinks under the ground as we come near, so it never goes at once)
        set(Z, u, o) { const k = .03 * stSm(6.9, 5.95, Z); o.scale.setScalar(1 - k); o.position.set(-F[0] * k, -F[1] * k, -F[2] * k); } },
    ];
  } });
};

// All the way in 3, region: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S1's own
// file takes its place at this path. The ground from 60 km to 2,500 km about Vienna, flat colour, with PL.ground's heights.
SETS.region = function (K) {
  return stStand(K, 'region', { files: ['earth'], far: 'E1', rings: () => [null, stRing(2.5e6)], parts: () => [stLand('region', stRing(6e4), stRing(2.5e6), stOnAt('city'), .7, { pull: true })] });
};

// All the way in 3, city: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S2's own
// file takes its place at this path. The ground from 4 to 60 km, blocks as plain boxes on an even grid, the river as a ribbon.
SETS.city = function (K) {
  return stStand(K, 'city', { files: ['city'], far: 'E3', rings: () => [null, stRing(6e4)], parts(F, L) {
    const U = Math.pow(10, L) / 2, eF = F[0] - PL.geo.city(...PL.geo.spot)[0], nF = -(F[2] - PL.geo.city(...PL.geo.spot)[2]), y0 = stFoot() / U;
    const at = (e, n, h = 0) => [e / U - eF, y0 + (h - (e * e + n * n) / (2 * ST_RE())) / U, -n / U + nF];
    // the blocks: 110 m apart over the town, none in the park or on the river
    const box = new StMesh().prism([[-42, -34], [42, -34], [42, 34], [-42, 34]].map(p => p.map(v => v / U)), 0, 21 / U, { col: [.55, .42, .33], side: { col: [.5, .42, .36] } }).geo(), list = [];
    for (let j = -42; j <= 42; j++) for (let i = -42; i <= 42; i++) {
      const e = i * 118 - 2400, n = j * 104 - 700, r = Math.hypot(e, n), town = Math.hypot(i * 118, j * 104), h = stHash(i, j);
      if (town > 4300 || r < 1750 || r > 6500 || stRiver(e, n) < 320 || h < .12) continue;
      list.push({ p: at(e, n), s: .8 + .35 * h, q: stYaw(.3 + .02 * j), tint: [.9 + .1 * h, .86 + .1 * h, .8 + .16 * h] });
    }
    // the river: a ribbon of its true width, 12 m over the ground
    const R = PL.danube().filter(p => Math.hypot(p[0], p[1]) < 2.2e4), W = new StMesh(), id = [];
    R.forEach((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], t = stUnit([b[0] - a[0], b[1] - a[1], 0]); for (const s of [-1, 1]) id.push(W.v(at(p[0] - t[1] * s * p[2], p[1] + t[0] * s * p[2], 12), [0, 1, 0], { col: ST_C.water.map(x => x * 1.3), rough: .3 })); });
    for (let i = 0; i < R.length - 1; i++) { W.t(id[2 * i], id[2 * i + 1], id[2 * i + 3]); W.t(id[2 * i], id[2 * i + 3], id[2 * i + 2]); }
    return [
      stLand('city', stRing(4e3), stRing(6e4), stOnAt('park'), .7, { pull: true }),
      { name: 'river', size: 350 / U, levels: [{ px: 8, geo: W.geo() }], mat: (l, geo) => D3.mat('dry', { geo, pull: true, gloss: true, side: THREE.DoubleSide }), share: .05 },
      { name: 'blocks', size: 84 / U, levels: [{ px: 8, geo: stCrowd(box, list) }], mat: (l, geo) => D3.mat('dry', { geo, crowd: true, pull: true }), share: .25, over: 1.4 },
    ];
  } });
};

// All the way in 3, park: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S3's own
// file takes its place at this path. The ground from 400 m to 4 km, trees as balls on posts with the lane kept empty, the wheel as a ring on four legs.
SETS.park = function (K) {
  return stStand(K, 'park', { files: ['park'], far: 'P1', rings: () => [null, stRing(4e3)], parts(F, L) {
    const U = Math.pow(10, L) / 2, y0 = stFoot() / U, f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]), at = (e, n, h = 0) => [(e - f[0]) / U, y0 + h / U, (-n - f[2]) / U];
    const tree = new StMesh().ball([0, 7.2 / U, 0], [5 / U, 5.4 / U, 5 / U], 4, 7, { col: d => stLerp([.03, .075, .02], [.10, .20, .05], .5 + .5 * d[1]), rough: .9 }).prism([[-.4, -.4], [.4, -.4], [.4, .4], [-.4, .4]].map(q => q.map(v => v / U)), 0, 4 / U, { col: [.10, .07, .05] }).geo(), list = [];
    const M = PL.meadow, put = (e, n, s) => { const d = Math.hypot(e, n), h = stHash(e, n); if (PL.lane(e, n) < 12 * s || d < 14) return; list.push({ p: at(e, n), s, q: stYaw(6.28 * h), tint: [.85 + .15 * h, .9 + .1 * stHash(n, e), .8], win: [99, Math.log10(2 * d / 60)] }); };
    put(PL.solitary[0], PL.solitary[1], 1.1);
    for (let j = -22; j <= 22; j++) for (let i = -22; i <= 22; i++) {
      const e = i * 44 + 22 * (stHash(i, j) - .5), n = j * 44 + 22 * (stHash(j, i + 9) - .5), r = Math.hypot(e, n);
      if (r > 960 || Math.hypot(e - M.at[0], n - M.at[1]) < M.r || Math.hypot(e - 86, n - 122) < 45 || stHash(i + 3, j) < .45) continue;
      put(e, n, .75 + .6 * stHash(i, j + 5));
    }
    // the wheel: the rim's middle 34.4 m up, its radius 30.4 (both from the height in FACTS), its axle at bearing 215
    const H = ZF('wheel_h'), R = .47 * H, w = geoLocal(...PL.geo.wheel), s = geoLocal(...PL.geo.spot), we = (w[0] - s[0]) * 1e3, wn = (w[1] - s[1]) * 1e3, b = PL.geo.wheelAxle * Math.PI / 180, ax = [Math.sin(b), Math.cos(b)], al = [ax[1], -ax[0]], W = new StMesh(), red = [.45, .07, .05], grey = [.30, .30, .32];
    const on = (a, r, d) => at(we + al[0] * r * Math.cos(a) + ax[0] * d, wn + al[1] * r * Math.cos(a) + ax[1] * d, H - R + r * Math.sin(a));
    for (const d of [-2.6, 2.6]) W.tube(Array.from({ length: 49 }, (_, i) => on(i / 48 * 2 * Math.PI, R, d)), .8 / U, 5, { col: grey });
    for (let i = 0; i < 15; i++) { W.ball(on(i / 15 * 2 * Math.PI, R, 0), 2.4 / U, 4, 6, { col: red }); W.tube([on(0, 0, 0), on(i / 15 * 2 * Math.PI, R, 0)], .25 / U, 3, { col: grey }); }
    for (const d of [-1, 1]) for (const e of [-1, 1]) W.tube([on(0, 0, 0), at(we + al[0] * 17 * e + ax[0] * 9 * d, wn + al[1] * 17 * e + ax[1] * 9 * d)], .9 / U, 5, { col: grey });
    return [
      stLand('park', stRing(400), stRing(4e3), stOnAt('picnic'), .7, { pull: true, to: 1.3 }),
      { name: 'wheel', size: H / U, at: at(we, wn, H / 2), levels: [{ px: 8, geo: W.geo() }], mat: (l, geo) => D3.mat('dry', { geo, pull: true }), share: .02, to: .3 },
      { name: 'trees', size: 11 / U, levels: [{ px: 8, geo: stCrowd(tree, list) }], mat: (l, geo) => D3.mat('leaf', { geo, crowd: true, pull: true }), share: .3, over: 1.3, to: .3 },
    ];
  } });
};

// All the way in 3, picnic: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S3's own
// file takes its place at this path. The meadow from the spot out to 400 m, nothing on it (the blanket and the person are the body's).
SETS.picnic = function (K) {
  return stStand(K, 'picnic', { files: ['park'], far: 'P2', rings: () => [null, stRing(400)], parts: () => [stLand('picnic', null, stRing(400), null, .7, { to: -1.9 })] });
};

// All the way in 3, the blanket and its things (D3_BLANKET): a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S4's own
// file takes its place at this path. One flat cloth with a pale edge and a box for the basket, in the body's frame.
function D3_BLANKET(set, K, F) {
  const U = ZF('size_person') / 2, [bl, bw, bt] = PL.geo.blanket, top = PL.body.blanketTop, p = (x, y, z) => stP([x, y, z], U), m = new StMesh();
  const box = (x0, x1, y0, y1, z0, z1, col) => { const o = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(q => { const v = p(q[0], q[1], 0); return [v[0], v[2]]; }); m.prism(o, p(0, 0, z0)[1], p(0, 0, z1)[1], { col }); };
  box(-bw / 2, bw / 2, -bl / 2, bl / 2, top - bt, top - .002, [.62, .55, .42]); box(-bw / 2 + .07, bw / 2 - .07, -bl / 2 + .07, bl / 2 - .07, top - bt, top, [.42, .07, .06]);
  box(.52, .74, .45, .78, top, top + .2, [.36, .22, .10]);
  return stParts(set, set.L, [{ name: 'cloth', size: bl / U, at: p(0, 0, top), levels: [{ px: 8, geo: m.geo() }], mat: (l, geo) => D3.mat('dry', { geo }), share: Z => Math.min(.5, .2 * Math.pow(10, .3 - Z)), to: -1.9 }], 'blanket');
}

// All the way in 3, the organs under the wall (D3_INNER): a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S5's own
// file takes its place at this path. The cavity's lining and a few organs as balls, seen through the opening in the wall.
function D3_INNER(set, K, F) {
  const U = ZF('size_person') / 2, m = new StMesh(), p = (x, y, z) => stP([x, y, z], U), e = (x, y, z, r, col) => m.ball(p(x, y, z), r.map(v => v / U), 10, 16, { col, rough: .35 }, v => diveRotP(v));
  const red = [.42, .06, .05], pink = [.55, .20, .16], tan = [.50, .26, .18];
  m.ball(p(-.005, .20, -.005), [.118 / U, .20 / U, .085 / U], 16, 24, { col: [.20, .035, .03], inside: true, rough: .5 }, v => diveRotP(v));
  e(.078, .205, .03, [.05, .075, .04], pink); e(.03, .335, .03, [.05, .055, .045], red); e(-.03, .06, .02, [.09, .05, .035], tan); e(.05, .03, .02, [.06, .06, .04], tan); e(-.05, .13, -.05, [.03, .05, .025], red);
  return stParts(set, set.L, [{ name: 'organs', size: .3 / U, levels: [{ px: 8, geo: m.geo() }], mat: (l, geo) => D3.mat('wet', { geo }), share: .3, over: 1.2, from: -.2, to: -1.9, born: false }], 'inner');
}

// All the way in 3, body: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S4's own
// file takes its place at this path. A person of tubes and an oval trunk (PL.body's joints and stations), opened by a round hole that grows about the focus.
SETS.body = function (K) {
  const U = ZF('size_person') / 2;
  // the trunk's outline at a height y of P: [centre x, half breadth, middle z, half depth, exponent]
  const ring = y => { const T = PL.body.stations, h = y + .877; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = stSm(T[i][0], T[i + 1][0], h), [w, a, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f); return [.030, w, (a + b) / 2, (a - b) / 2, PL.body.exponent ? PL.body.exponent(h) : 2.4]; };
  const edge = (y, a) => { const [x, w, z, d, n] = ring(y), c = Math.cos(a), s = Math.sin(a); return [x + w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y, z + d * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
  return stStand(K, 'body', { files: ['person', 'organs'], far: 'person.far',
    // (the distance to the trunk's outline, from below: enough for test D)
    sdf(q) {
      const p = diveFromBody(q), [x, w, z, d, n] = ring(p[1]), inside = Math.pow(Math.abs(p[0] - x) / w, n) + Math.pow(Math.abs(p[2] - z) / d, n) < 1;
      let m = 9; for (let j = -6; j <= 6; j++) for (let i = 0; i < 90; i++) { const e = edge(p[1] + j * .015, i / 90 * 2 * Math.PI); m = Math.min(m, Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2])); }
      return (inside ? -m : m) / U;
    },
    parts(F, L, set) {
      const m = new StMesh(), p = v => stP(v, U), T = PL.body.stations, top = T[0][0] - .877, low = T[T.length - 1][0] - .877, skin = [.60, .33, .23], shirt = [.62, .60, .55], cloth = [.10, .16, .28];
      m.rings(30, 40, (j, i) => { const y = top + (low - top) * j / 29, k = j === 0 || j === 29 ? .25 : 1, a = 2 * Math.PI * i / 40, e = edge(y, a), c = ring(y), q = [c[0] + (e[0] - c[0]) * k, e[1], c[2] + (e[2] - c[2]) * k], d = edge(y, a + .05), n = stUnit(diveRotP([d[2] - e[2], 0, -(d[0] - e[0])])); return [p(q), stDot(n, diveRotP([e[0] - c[0], 0, e[2] - c[2]])) < 0 ? n.map(v => -v) : n, { col: y > -.02 ? shirt : cloth }]; });
      const limb = (a, b, c, r, col, col2) => { m.tube([a, stLerp(a, b, .5), b].map(p), f => (r[0] + (r[1] - r[0]) * f) / U, 12, { col }); m.tube([b, stLerp(b, c, .5), c].map(p), f => (r[1] + (r[2] - r[1]) * f) / U, 12, { col: col2 || col }); };
      const J = PL.body.joints, A = q => (PL.body.ah ? PL.body.ah(q[0], q[1], q[2]) : [q[0] + .03, q[1] - .877, q[2]]);
      for (const k of ['left', 'right']) { const j = J[k]; limb(A(j.shoulder), A(j.elbow), A(j.wrist), [.05, .042, .028], shirt, skin); limb(A(j.hip), A(j.knee), A(j.ankle), [.085, .055, .035], cloth, cloth); const w = A(j.wrist), e = A(j.elbow), an = A(j.ankle), d = stUnit([w[0] - e[0], w[1] - e[1], w[2] - e[2]]); m.ball(p([w[0] + d[0] * .07, w[1] + d[1] * .07, w[2]]), .045 / U, 6, 10, { col: skin }); m.tube([an, [an[0], an[1] - .03, an[2] + .16]].map(p), .035 / U, 10, { col: [.14, .10, .08] }); }
      const hd = A(PL.body.head.ears); m.ball(p([hd[0], hd[1] + .02, hd[2] - .05]), [.078 / U, .118 / U, .098 / U], 14, 20, { col: d => (d[1] > .35 || d[2] < -.2 ? [.07, .045, .03] : skin) }, v => diveRotP(v)); m.tube([A([0, 1.44, -.07]), hd].map(p), .055 / U, 12, { col: skin });
      // (the hole: from 0 at Z -.25 to 60 mm at -.65, then out to where the haze has closed; only in the front half)
      const open = Z => (.060 * stSm(-.25, -.65, Z) + .115 * stSm(-.65, -1.2, Z)) / U, uOpen = { value: 0 };
      const body = `uniform float uOpen; void d3Body(inout Surf s, vec3 L) { if (L.y > ${(-.10 / U).toFixed(4)} && dot(L.xz, L.xz) < uOpen * uOpen) discard; if (!gl_FrontFacing) { s.alb = vec3(0.30, 0.05, 0.04); } }`;
      return [{ name: 'person', size: 1.7 / U, levels: [{ px: 8, geo: m.geo() }], mat: (l, geo) => D3.mat('wet', { geo, body, side: THREE.DoubleSide, uniforms: { uOpen } }), set(Z) { uOpen.value = open(Z); }, share: Z => Math.min(.5, .1 * Math.pow(10, .3 - Z)), over: 1.2, to: -1.9 },
        D3_BLANKET(set, K, F), D3_INNER(set, K, F)];
    } });
};

// All the way in 3, liver: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S5's own
// file takes its place at this path. Its dome, a ball cut by the plane; what shows on the cut is the lobules' ground.
SETS.liver = function (K) {
  const Rd = PL.body.Rd, Ul = ZF('size_liver') / 2;
  return stStand(K, 'liver', { files: ['organs'], reach: Rd / Ul, parts(F, L) {
    const U = Math.pow(10, L) / 2, dy = PL.body.C[2] - PL.body.Fo[2], m = new StMesh();   // (its middle, straight under the focus)
    m.rings(56, 64, (j, i) => { const f = j / 55, a = Math.max(1e-4, Math.PI * Math.pow(f, 2.2)), b = 2 * Math.PI * i / 64, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; return [[d[0] * Rd / U, (dy + d[1] * Rd) / U, d[2] * Rd / U], d, { col: [.30, .055, .045], rough: .3 }]; });
    return [{ name: 'dome', size: 2 * Rd / U, at: [0, dy / U, 0], levels: [{ px: 8, geo: m.geo() }], mat: (l, geo) => D3.mat('wet', { geo, cut: 'plane' }), from: -.2, to: -3.1, born: false, share: Z => (1 - .8 * stSm(1.2, 1.7, -Z)) * Math.min(.6, .12 * Math.pow(10, -.4 - Z)) }];
  } });
};

// All the way in 3, the liver's cells (D3_CELLS): a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S6's own
// file takes its place at this path. Our lobule from Z -2.72 in: plates of box-shaped cells riding in the plane, a floor between, red cells as flat balls.
function D3_CELLS(set, K, F) {
  const U = Math.pow(10, set.L) / 2, HAND = -2.72, C = PL.cell, wide = 2 * C.box[2], apart = 2 * Math.abs(C.channels[0].z), pitch = 2 * C.box[0], S0 = PL.lob.seeds[0], R = 1e-3 / Math.sqrt(3);
  const hexIn = (x, z, r) => { const a = Math.abs(x), b = Math.abs(z); return a < r * .8660 && b < r - a * .57735; };
  const geoRide = m => { for (let i = 1; i < m.p.length; i += 3) m.p[i] = -m.p[i]; return m.geo(); }, top = [.40, .11, .085];
  const cell = new StMesh().prism([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [p[0] * (C.box[0] - 3e-7) / U, p[1] * (C.box[2] - 3e-7) / U]), -2.4e-5 / U, 0, { col: top, rough: .45, side: { col: [.36, .10, .08] } });
  const list = [], red = [];
  for (let j = -14; j <= 14; j++) for (let i = -24; i <= 24; i++) {
    const x = C.at[0] + i * pitch, z = j * apart, h = stHash(i + 31, j + 7);
    if (hexIn(x - S0[0], z - S0[1], R - 2.2e-5) && Math.hypot(x - S0[0], z - S0[1]) > 1.15e-4 && (i || j)) list.push({ p: [x / U, 0, z / U], tint: [.9 + .1 * h, .88 + .12 * stHash(j, i), .9] });
    if (Math.abs(i) < 9 && Math.abs(j) < 4) for (const k of [.2, .7]) red.push({ p: [(x + pitch * (k + .2 * h)) / U, 6e-6 / U, (z + apart / 2) / U], s: 1, q: stYaw(3 * h) });
  }
  const hex = Array.from({ length: 6 }, (_, k) => [(S0[0] + (R - 1.6e-5) * Math.sin(k * Math.PI / 3)) / U, (S0[1] + (R - 1.6e-5) * Math.cos(k * Math.PI / 3)) / U]);
  const floor = new StMesh().prism(hex, -1e-6 / U, 0, { col: top, rough: .45, side: { col: [.30, .07, .06] } }), disc = new StMesh().ball([0, 0, 0], [3.9e-6 / U, 1.3e-6 / U, 3.9e-6 / U], 4, 8, { col: [.62, .05, .04], rough: .3 });
  // (the channels sink and darken as the cells are born: at the hand-over the floor is the block's own top)
  const uDeep = { value: 0 }, sink = 'uniform float uDeep; void d3Body(inout Surf s, vec3 L) { s.alb = mix(s.alb, vec3(0.24, 0.025, 0.02), uDeep); }';
  const at = (Z, u) => { u.uScale.value = Math.pow(10, set.L - Z); u.uField.value = 1e6; }, none = { value: 0 };
  const uSink = { value: 0 }, down = 'uniform float uSink; void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q) { p.y += uSink; }', deep = Z => stSm(HAND, HAND - .35, Z);
  // (one program for the three: only the floor's two numbers ever move)
  const ride = (geo, d = none, y = none) => D3.mat('wet', { geo, cut: 'ride', side: THREE.DoubleSide, crowd: true, body: sink, move: down, uniforms: { uDeep: d, uSink: y } });
  return stParts(set, set.L, [
    { name: 'floor', levels: [{ px: 0, geo: stCrowd(geoRide(floor), [{ p: [0, 0, 0] }]) }], mat: (l, geo) => ride(geo, uDeep, uSink), from: HAND, to: -5.8, share: Z => .4 * (1 - .8 * stSm(3.9, 4.4, -Z)),
      set(Z, u) { at(Z, u); uDeep.value = deep(Z); uSink.value = (2.3e-5 * deep(Z) + 2e-7) / U; } },
    { name: 'plates', size: pitch / U, levels: [{ px: 7, geo: stCrowd(geoRide(cell), list) }], mat: (l, geo) => ride(geo), set: at, from: HAND, to: -5.8, share: Z => .4 * (1 - .8 * stSm(3.9, 4.4, -Z)), over: 1.3, born: false },
    { name: 'red', size: 7.8e-6 / U, levels: [{ px: 8, geo: stCrowd(geoRide(disc), red) }], mat: (l, geo) => ride(geo), set: at, to: -5.4, share: .06 },
  ], 'cells');
}

// All the way in 3, lobule: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S6's own
// file takes its place at this path. The liver's cut face: a dark floor and one hollow six-sided block a lobule, their tops riding in the plane.
SETS.lobule = function (K) {
  const Rd = PL.body.Rd, dc = PL.body.Fo[2] - PL.body.C[2], FIELD = .0128;
  // the radius (m) of the cut the plane makes in the liver's dome at Z: 0 until it reaches the dome's top
  const cutR = Z => { const h = dc + D3.u.uPlane.value * Math.pow(10, Z) / 2; return h < Rd ? Math.sqrt(Rd * Rd - h * h) : 0; };
  const HAND = -2.72;   // (Z: our own block gives way to its cells: cells.js)
  return stStand(K, 'lobule', { files: ['tissue', 'cells'], far: 'lob.far3', parts(F, L, set) {
    const U = Math.pow(10, L) / 2, top = [.40, .11, .085], floor = [.16, .02, .02], S = PL.lob.seeds, R = 1e-3 / Math.sqrt(3), hex = r => Array.from({ length: 6 }, (_, k) => [r * Math.sin(k * Math.PI / 3), r * Math.cos(k * Math.PI / 3)]);
    // (a ride mesh keeps its depth under the plane in y, downwards: a prism's top is depth 0)
    const down = m => { for (let i = 0; i < m.p.length; i += 3) { m.p[i + 1] = -m.p[i + 1]; } return m.geo(); };
    const block = () => new StMesh().prism(hex((R - 1.6e-5) / U), -3.5e-4 / U, 0, { col: top, rough: .5, side: { col: [.30, .07, .06] } }, hex(1.1e-4 / U));
    const g = new StMesh().rings(40, 72, (j, i) => { const r = j === 0 ? 0 : j < 12 ? FIELD * j / 11 : FIELD * (j === 12 ? 1.0002 : Math.pow(.031 / FIELD, (j - 12) / 27)), a = 2 * Math.PI * i / 72; return [[r * Math.cos(a) / U, j < 12 ? 3.5e-4 / U : 0, r * Math.sin(a) / U], [0, 1, 0], { col: j < 12 ? floor : stLerp(top, floor, .16), rough: .5 }]; });
    const uCutR = { value: 0 }, body = 'uniform float uCutR; void d3Body(inout Surf s, vec3 L) { if (dot(vP.xz, vP.xz) > uCutR * uCutR) discard; }';
    const ride = (geo, o) => D3.mat('wet', Object.assign({ geo, cut: 'ride', body, uniforms: { uCutR }, side: THREE.DoubleSide }, o));
    const scale = (Z, Um) => { const s = Math.pow(10, L - Z); Um.uScale.value = s; Um.uField.value = 1e6; uCutR.value = cutR(Z) / U * s; };
    const from = Math.log10(2 * (Rd - dc) / .4), blocks = S.map((p, i) => ({ p: [p[0] / U, 0, p[1] / U], tint: [.93 + .07 * stHash(i, 1), .9 + .1 * stHash(i, 2), .9 + .1 * stHash(i, 3)], i }));
    return [
      { name: 'ground', levels: [{ px: 0, geo: g.geo() }], mat: (l, geo) => ride(geo), set: scale, from, to: -4.25, share: Z => .5 * (1 - .75 * stSm(3.4, 3.9, -Z)) },
      { name: 'blocks', size: 1e-3 / U, levels: [{ px: 8, geo: stCrowd(down(block()), blocks.filter(b => b.i)) }], mat: (l, geo) => ride(geo, { crowd: true }), set: scale, from, to: -4.25, share: Z => .45 * (1 - .75 * stSm(3.4, 3.9, -Z)), over: 1.3, born: false },
      { name: 'ours', size: 1e-3 / U, levels: [{ px: 8, geo: stCrowd(down(block()), blocks.filter(b => !b.i)) }], mat: (l, geo) => ride(geo, { crowd: true }), set: scale, from, to: HAND, share: .1, born: false },
      D3_CELLS(set, K, F),
    ];
  } });
};

// All the way in 3, cell: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S7's own
// file takes its place at this path. A box with a thin wall, cut at uCut; a lid that sinks and becomes the floor (uLid, then uTide); mitochondria as short rods.
SETS.cell = function (K) {
  const C = PL.cell, HX = p => [C.box[0], C.box[1], C.box[2]];
  return stStand(K, 'cell', { files: ['cell'], far: 'cell.lid', reach: 1.13,
    sdf: p => { const U = ZF('size_hepatocyte') / 2; return Math.max(Math.abs(p[0]) - C.box[0] / U, Math.abs(p[1]) - C.box[1] / U, Math.abs(p[2]) - C.box[2] / U); },
    parts(F, L) {
      const U = Math.pow(10, L) / 2, c = C.at.map(v => v / U), [a, b, d] = HX().map(v => v / U), t = C.walls.thick / U, wall = [.42, .13, .10], in1 = [.36, .17, .11];
      const rect = (x, z) => [[c[0] - x, c[2] - z], [c[0] + x, c[2] - z], [c[0] + x, c[2] + z], [c[0] - x, c[2] + z]];
      const shell = new StMesh(), side = (x, z, s) => { const q = rect(x, z); for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4], n = [[0, 0, -s], [s, 0, 0], [0, 0, s], [-s, 0, 0]][i], id = [[p, c[1] - b], [r, c[1] - b], [r, c[1] + b], [p, c[1] + b]].map(([v, y]) => shell.v([v[0], y, v[1]], n, { col: wall, thick: t, rough: .4 })); shell.t(id[0], id[1], id[2]); shell.t(id[0], id[2], id[3]); } };
      side(a - 5e-8 / U, d - 5e-8 / U, 1); side(a - 5e-8 / U - t, d - 5e-8 / U - t, -1);
      const lid = new StMesh().prism(rect(a - 5e-8 / U - t * .5, d - 5e-8 / U - t * .5), -.02, 0, { col: [1, 1, 1], rough: .4 });
      // (the rods: at heights the floor uncovers, none in the nucleus or through the wall)
      const list = [], N = C.nucleus, rod = new StMesh().tube([[-.6e-6 / U, 0, 0], [0, .05e-6 / U, 0], [.6e-6 / U, 0, 0]], .38e-6 / U, 8, { col: [.60, .20, .06], rough: .3 });
      for (let i = 0; i < 900 && list.length < 330; i++) {
        const p = [(stHash(i, 1) * 2 - 1) * 11, 0, (stHash(i, 2) * 2 - 1) * 12.6].map(v => v * 1e-6), y = (3.1 - 5.2 * stHash(i, 3)) * 1e-6, q = [C.at[0] + p[0], y, C.at[2] + p[2]];
        if (Math.hypot(q[0] - N.at[0], q[1] - N.at[1], q[2] - N.at[2]) < N.r + .9e-6 || list.some(o => Math.hypot(o.m[0] - q[0], o.m[1] - q[1], o.m[2] - q[2]) < 1.0e-6)) continue;
        const h = stHash(i, 4), e = stHash(i, 5) * .5 - .25, y1 = stYaw(6.28 * h); list.push({ m: q, p: q.map(v => v / U), s: .85 + .4 * h, q: dqMul(y1, [0, 0, Math.sin(e / 2), Math.cos(e / 2)]), tint: [.9 + .1 * h, .85 + .15 * stHash(i, 6), .8] });
      }
      const uTone = { value: new THREE.Vector3() }, uDark = { value: new THREE.Vector3() }, A = [.40, .11, .085], tone = 'uniform vec3 uTone, uDark; void d3Body(inout Surf s, vec3 L) { s.alb = uTone; s.glow = uDark; }';
      return [
        { name: 'wall', size: 2 * a, levels: [{ px: 8, geo: shell.geo() }], mat: (l, geo) => D3.mat('wet', { geo, cut: 'cap', inside: 'slab' }), from: -4.05, share: Z => Math.min(.15, .04 * Math.pow(10, 2 * (-4.6 - Z))), over: 1.5, born: false, to: -5.9, order: 2 },
        { name: 'lid', size: 2 * a, levels: [{ px: 7, geo: lid.geo() }], mat: (l, geo) => D3.mat('wet', { geo, body: tone, uniforms: { uTone, uDark } }), born: false, to: -6.2, share: Z => Math.min(.6, .15 * Math.pow(10, 2 * (-4.6 - Z))),
          set(Z, u, o) { const v = D3.u, k = stSm(-4.1, -4.5, Z), s = Math.pow(10, L - Z); o.position.y = (v.uLid.value - (v.uCut.value - v.uTide.value)) / s; 
            const dk = stSm(-5.3, -6.1, Z), m = v.uMed.value;   // (it goes over into the nucleus's own dark before it leaves)
            uTone.value.set(A[0] + (in1[0] - A[0]) * k, A[1] + (in1[1] - A[1]) * k, A[2] + (in1[2] - A[2]) * k).multiplyScalar(1 - dk); uDark.value.set(m.x, m.y, m.z).multiplyScalar(dk); } },
        { name: 'rods', size: 1.9e-6 / U, levels: [{ px: 8, geo: stCrowd(rod.geo(), list) }], mat: (l, geo) => D3.mat('wet', { geo, cut: 'cap', inside: 'tube', crowd: true }), from: -4.3, to: -6.2, share: Z => Math.min(.15, .04 * Math.pow(10, 2 * (-4.6 - Z))), over: 1.6, born: false, order: 3 },
      ];
    } });
};

// All the way in 3, nucleus: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S8's own
// file takes its place at this path. A hollow ball for the envelope with rings for its pores, and 46 balls for the chromosomes, number 4 warm.
SETS.nucleus = function (K) {
  return stStand(K, 'nucleus', { files: ['nucleus'], far: 'nuc.far', parts(F, L) {
    const c = F.map(x => -x), shell = new StMesh(), T = PL.nuc.terr.CH, lilac = [.26, .20, .42], Fl = Math.hypot(...F);
    // (the ball's pole towards the focus, so the grid is finest where we go in)
    const e2 = stUnit(F), e1 = stUnit(stCross(e2, [0, 0, 1])), e3 = stCross(e1, e2), turn = v => [0, 1, 2].map(k => e1[k] * v[0] + e2[k] * v[1] + e3[k] * v[2]);
    shell.ball(c, 1, 44, 60, { col: [.34, .28, .50], rough: .3, cut: [1, .955] }, turn).ball(c, .955, 30, 44, { col: lilac, rough: .4, cut: [-.955, 1], inside: true }, turn);
    // the pores: rings lying on the envelope, the 220 nearest the focus of an even spread
    const NP = 2200, rp = 6e-8 / (Math.pow(10, L) / 2), ring = new StMesh().tube(Array.from({ length: 11 }, (_, i) => [rp * Math.cos(i / 10 * 2 * Math.PI), 0, rp * Math.sin(i / 10 * 2 * Math.PI)]), rp * .34, 5, { col: [.62, .50, .72], rough: .3 }), pores = [];
    for (let i = 0; i < NP; i++) { const y = 1 - (2 * i + 1) / NP, q = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)), n = [q * Math.cos(a), y, q * Math.sin(a)], w = Math.sqrt((1 + n[1]) / 2); pores.push({ d: Math.hypot(n[0] - F[0], n[1] - F[1], n[2] - F[2]), p: n.map((v, k) => v * 1.004 + c[k]), q: w < 1e-3 ? [1, 0, 0, 0] : [n[2] / (2 * w), 0, -n[0] / (2 * w), w] }); }
    pores.sort((a, b) => a.d - b.d);
    const blob = new StMesh().ball([0, 0, 0], 1, 10, 16, { col: [1, 1, 1], rough: .6 }).geo(), rest = T.filter(x => !x.lit), lit = T.find(x => x.lit), at = x => x.p.map((v, k) => v + c[k]);
    const near = Math.min(...rest.map(x => Math.hypot(...at(x)) - x.r * .9)), U = Math.pow(10, L) / 2;
    const uOpen = { value: 0 }, uDark = { value: new THREE.Vector4(0, 0, 0, 0) }, melt = 'uniform float uOpen; uniform vec4 uDark; void d3Body(inout Surf s, vec3 L) { if (dot(vP, vP) < uOpen * uOpen) discard; s.alb *= 1.0 - uDark.w; s.glow = uDark.rgb * uDark.w; }';
    // (one program for all 46: only number 4 opens, and goes over into the dark round it)
    const cap = (geo, u, d) => D3.mat('dry', { geo, gloss: true, cut: 'cap', inside: 'ball', crowd: true, body: melt, uniforms: { uOpen: u, uDark: d } });
    const seen = (a, b) => Z => Math.min(a, b * Math.pow(10, 2 * (-5.2 - Z)));   // (the share of the picture: by the nucleus's own size)
    return [
      { name: 'envelope', size: 2, at: c, levels: [{ px: 8, geo: stCrowd(shell.geo(), [{ p: [0, 0, 0] }]) }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'ball', crowd: true }), share: seen(.4, .1), over: 1.4, to: -8.2, from: -4.2, born: false, order: 1 },
      { name: 'pores', size: 2.7 * rp, at: at({ p: F.map(x => x / Fl) }), levels: [{ px: 8, geo: stCrowd(ring.geo(), pores.slice(0, 220)) }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'ball', crowd: true }), share: .06, over: 1.4, to: -7.4, order: 2 },
      { name: 'territories', size: .44, levels: [{ px: 8, geo: stCrowd(blob, rest.map(x => ({ p: at(x), s: x.r * .9, tint: [.62 + .3 * stHash(x.i, 1), .52 + .2 * stHash(x.i, 2), .80 + .2 * stHash(x.i, 3)] }))) }], mat: (l, geo) => cap(geo, { value: 0 }, { value: new THREE.Vector4(0, 0, 0, 0) }), share: seen(.35, .1), over: 1.3, from: -4.9, to: Math.min(-6.8, Math.log10(2 * near * U / 14)), born: false, order: 3 },
      { name: 'chr4', size: 2 * lit.r, at: at(lit), levels: [{ px: 8, geo: stCrowd(blob, [{ p: at(lit), s: lit.r * .9, tint: [1, .72, .42] }]) }], mat: (l, geo) => cap(geo, uOpen, uDark), set(Z) { uOpen.value = Z > -6 ? 0 : .05 * Math.pow(10, 2.6 * (-6 - Z)); const m = D3.u.uMed.value; uDark.value.set(m.x, m.y, m.z, stSm(-6.1, -6.8, Z)); }, share: seen(.3, .05), from: -4.9, to: -7.15, born: false, order: 3 },
    ];
  } });
};

// All the way in 3, chromatin: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S9's own
// file takes its place at this path. Beads on a string: balls on a wandering line through the two spools beside the bare stretch.
SETS.chromatin = function (K) {
  return stStand(K, 'chromatin', { files: ['dna'], far: 'chrom.far', reach: 1, parts(F, L) {
    const U = Math.pow(10, L) / 2, nm = 1e-9 / U, R = K.rng(41), beads = [], G = [];
    // each arm: from a spool outwards, 19 nm a step, kept in a ball about the focus and off what is there already
    PL.dna.spools.forEach((s, k) => {
      let p = s.at.slice(), d = stUnit([k ? -1 : 1, -.7, k ? .4 : -.4]); const arm = [p.slice()];
      for (let i = 0; i < 165; i++) {
        let best = null, bs = -1;
        for (let t = 0; t < 9; t++) {
          const q = stUnit([0, 1, 2].map(j => d[j] + 1.5 * (R() - .5) * (1 + t / 4))), e = [0, 1, 2].map(j => p[j] + 19 * q[j]), r = Math.hypot(...e);
          let near = Math.min(40, Math.hypot(e[0] + 10, (e[1] + 4) * 1.5, e[2]) - 22); for (const b of beads) near = Math.min(near, Math.hypot(e[0] - b[0], e[1] - b[1], e[2] - b[2]));
          const sc = Math.min(near, 15) - Math.max(0, r - 235) * .3 - Math.max(0, e[1] - 60) * .05; if (sc > bs || !best) { bs = sc; best = [e, q]; }
        }
        beads.push(p); p = best[0]; d = best[1]; arm.push(p.slice());
      }
      beads.push(p); G.push(arm);
    });
    const ball = new StMesh().ball([0, 0, 0], [5.4 * nm, 3 * nm, 5.4 * nm], 6, 10, { col: [.42, .33, .62], rough: .3 }), thread = new StMesh();
    for (const a of G) thread.tube(a.map(p => p.map(v => v * nm)), nm, 5, { col: [.80, .62, .30], rough: .4 });
    const list = beads.map((p, i) => { const q = stUnit([R() - .5, R() - .5, R() - .5]), a = R() * 3; return { p: p.map(v => v * nm), q: [...q.map(v => v * Math.sin(a / 2)), Math.cos(a / 2)], tint: i % 2 ? [1, .92, .95] : [.86, .85, 1] }; });
    // (each bead a flattened ball: cut open by its own thickness is near enough here)
    const g = ball.geo();
    return [
      { name: 'beads', size: 11 * nm, levels: [{ px: 8, geo: stCrowd(g, list) }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'slab', crowd: true }), share: .15, over: 1.4, order: 4 },
      { name: 'thread', size: 6 * nm, levels: [{ px: 8, geo: thread.geo() }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'tube' }), share: .04, order: 4 },
    ];
  } });
};

// All the way in 3, helix: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S9's own
// file takes its place at this path. The bare stretch along PL.dna.path: a tube, then two strands with a rung a letter, right-handed.
SETS.helix = function (K) {
  return stStand(K, 'helix', { files: ['dna'], parts(F, L) {
    const U = Math.pow(10, L) / 2, nm = 1e-9 / U, [s0, s1] = PL.dna.bare, a = s0 - 12, b = s1 + 12, at = s => { const q = PL.dna.path(s); return { p: q.p.map(v => v * nm), T: q.T, N: q.N, B: q.B || stCross(q.T, q.N) }; };
    const turn = PL.dna.turn || 10.5, on = (s, r, off) => { const q = at(s), w = 2 * Math.PI * s / turn + off; return [0, 1, 2].map(k => q.p[k] + (q.N[k] * Math.cos(w) + q.B[k] * Math.sin(w)) * r * nm); };
    const n = (b - a) * 2, tube = new StMesh().tube(Array.from({ length: 61 }, (_, i) => at(a + (b - a) * i / 60).p), nm, 9, { col: [.80, .62, .30], rough: .35 });
    const two = new StMesh(), col = [[.90, .74, .42], [.74, .60, .40]], LET = [[.10, .42, .25], [.62, .10, .14], [.70, .42, .06], [.10, .22, .70]];
    [0, 2.4].forEach((off, k) => two.tube(Array.from({ length: n + 1 }, (_, i) => on(a + i / 2, .92, off)), .17 * nm, 6, { col: col[k], rough: .3 }));
    for (let s = Math.ceil(a); s <= b; s++) { const x = Math.floor(stHash(s, 3) * 4), p = on(s, .82, 0), q = on(s, .82, 2.4), m = stLerp(p, q, .5); two.tube([p, m], .13 * nm, 5, { col: LET[x], rough: .3 }); two.tube([m, q], .13 * nm, 5, { col: LET[x ^ 1], rough: .3 }); }
    return [{ name: 'dna', size: 2 * nm, levels: [{ px: 34, geo: two.geo() }, { px: 3, geo: tube.geo() }], mat: (l, geo) => D3.mat('lacquer', { geo }), share: Z => Math.min(.35, .04 * Math.pow(10, -7.6 - Z)), born: false, min: 3 }];
  } });
};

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
function diveMake() {
  diveKit(K);
  for (const k of SET_ORDER) { const s = SETS[k](K); GL.sets[k] = s; s.uA.value = 1; s.group.visible = false; }
  DIVE.root = new THREE.Group(); DIVE.root.name = 'dive';
  GL.world.add(DIVE.root, GL.sets.scale.group);
  for (const k of DIVE_CHAIN) DIVE.root.add(GL.sets[k].group);
  diveSetup(K, Object.fromEntries(DIVE_CHAIN.map(k => [k, GL.sets[k]])), DIVE.root);
  GL.camera.near = 0.05; GL.camera.far = 50; GL.camera.updateProjectionMatrix();
  GL.stars.visible = false;   // (the shell's stars stay out: they know nothing of the lens's linear picture; a scene brings its own)
}
// a load step that runs again until the files are in: FORMS unpacks a slice a call; then the grain and the noise
let diveIn = null;
function diveFetch() {
  if (!diveIn) diveIn = FORMS.load(diveFiles(DIVE.sets));
  if (!diveIn()) return true;
  return D3.prep ? !D3.prep() : false;
}
// one level's geometry, a load step (true: it has more to build, the step runs again)
function buildSet(k) { return k === 'scale' ? false : diveBuild(K, k); }
// once every set is built: the clock's comfort band checked (a console warning if not: diveCheck)
function sceneJoin() { DIVE.check = diveCheck(); LENS.after = [GL.sets.scale.group]; }   // (the ruler is drawn after the lens)

// Each frame: Z (the story's diveZ of story time, or explore's walk, X.z) places every level (diveApply: the root turned by
// the tilt about the focus, the light and the haze, the slab, each level's scale 10^(L - Z)); the scale follows Z. Hidden
// sets go to the graphics card meanwhile (PRIME). GL.rig is never moved: in a headset the world is placed round you
// (xrPlaceLife) and the fall scales the levels inside it, about the focus. There is one way to see it in a headset, Around
// you (a ball in front of you, dive's other one, waits: src/notes/B1a.md).
const _dAsVR = /^(1|true)$/, _dOpt = { xr: false, ar: false, eye: null, az: 0, dE: 0, linear: false }, _dEye = [0, 0, 1], _dSky = new THREE.Color(), _dBlack = new THREE.Color(0, 0, 0);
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
  diveApply(Z, t, S, o);
  // (the bench's switches, only in a bench job: what not to draw, and the fill probe: src/sets/dive.js)
  if (ab) { diveOff(dive3Ab('off', '')); diveFill(dive3Ab('fill', 0), GL.scene); }
  const sc = GL.sets.scale;
  sc.group.rotation.set(0, xr ? DIVE.face * D2R : 0, 0);
  sc.group.visible = true; S.scale_a = 1;
  sc.update(S, t, dt);
  // in AR the clear lets the room through wherever nothing is drawn, and what is far fades to it (D3); in VR and on the page
  // the backdrop covers all, and the clear is the same colour for the frame it is not there yet
  GL.stars.visible = false;
  if (ar) GL.renderer.setClearColor(_dBlack, 0);
  else if (xr) { const m = D3.u.uMed.value; GL.renderer.setClearColor(_dSky.setRGB(m.x, m.y, m.z), 1); }
  for (const k of SET_ORDER) { const s = GL.sets[k]; if (!s.primed) { primeCheck(s); if (s.primed) primeSmall(s); } }
  primeStep(dt);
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
// the rest of a set to the card too, one thing a frame (primeStep): primeCheck sends only its big buffers, the small ones
// go here (zoom's primeSmall: a first showing never uploads)
function primeSmall(s) {
  if (PRIME.off) return;
  const q = new Set(PRIME.q);
  s.group.traverse(o => {
    if (q.has(o) || !o.material || !o.geometry || !(o.isMesh || o.isPoints || o.isLine)) return;
    const ms = [].concat(o.material);
    for (const m of ms) { if (m.map && m.map.isTexture && m.map.image && !q.has(m.map)) { q.add(m.map); PRIME.q.push(m.map); } }
    if (ms.some(m => m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial)) return;   // (as primeCheck)
    q.add(o); PRIME.q.push(o);
  });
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
// (the headset's: the panel's foot, xrHint): the band's name and the view's width on a 1-2-5 ladder (scaleReadout), and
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
  const r = scaleReadout(DIVE.z), lg = DIVE.z + Math.log10(SCALE.win), bar = Math.pow(10, Math.floor(lg) - lg);   // (the largest power of ten the ruler's window holds, as a share of it)
  const s = `<b style="color:var(--ink)">${esc(r[0])}</b> · <span style="opacity:0.8">${esc(r[1])}</span>`;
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
      'One zoom that never stops: the ruler under the view and the ladder of powers of ten beside it say how small we have become.'],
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
    earth: 'The lights are the airports of the network story, standing for the cities. The clouds are one real day\'s, 19 June 2021 (NASA). The evening runs faster than a real one.',
    river: 'Away from Vienna, mountains are drawn twice as high. Ground: NASA Blue Marble. Heights: Terrain Tiles (SRTM, GMTED, ETOPO1, EU-DEM and others). The Danube and Lake Neusiedl: Natural Earth (public domain). The lights are the airports of the network story and the cities near Vienna.',
    city: 'Drawn after Vienna, not a map: no streets, no addresses, no real people.',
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
  const s = scaleReadout(X.ze).join(': ');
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
    <p class="sub" id="dzRead" style="margin:0">${esc(scaleReadout(X.ze).join(': '))}<br><br>The wheel, + and − zoom; drag the bead on the ladder, or click a landmark's name to glide there.</p></div>`;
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
  const x = _dlo.x + _dld.x * t, y = _dlo.y + _dld.y * t, Ly = SCALE.lay, ts = Ly.ts || 1;
  if (!DLAD.loose && (x < Ly.lx - 0.6 * ts || x > Ly.lx + 0.2 * ts || y < scaleLadY(SCALE.nBot) - 0.08 || y > scaleLadY(SCALE.nTop + 0.5) + 0.05)) return null;
  const z = scaleLadZ(y), off = scaleSpread.o || [];
  let mark = -1;
  if (x < Ly.lx - 0.04 * ts) {   // (on the names: the nearest name's landmark, within half a name's spacing)
    let best = 0.5 * SCALE.gap;
    SCALE_MARKS.forEach((m, i) => { const e = Math.abs(z - (m.L + (off[i] || 0))); if (e < best) { best = e; mark = i; } });
  }
  return { kind: 'ladder', z, mark, point: _dlo.clone().addScaledVector(_dld, t).applyMatrix4(g.matrixWorld) };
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
// the story's own part of the main panel's signature (sigMain): the band's name and size at its foot (xrHint: it
// changes about 12 times a story, never each frame)
const sigMainS = () => xrHint();
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, diveBandAtZ(X.ze).key, xrHint()].join('|');
}
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
// under the story, the band that leads and its size (src/SPEC.md, section 6, "Canvas twin"): nothing that changes each
// frame or second is on any card (in a shared room the room's own hint takes its place there: drawMain)
const ZHINT = {}, xrHint = () => { const b = diveBandAtZ(DIVE.z); return ZHINT[b.key] || (ZHINT[b.key] = `${b.name}: ${diveSize(Math.pow(10, (b.z0 + b.z1) / 2))} across`); };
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
  // (dive3's one changed line: on the page the lens draws the frame, unless it is off; in a headset always straight)
  if (GL.renderer.xr.isPresenting || !LENS.draw(GL.renderer, GL.scene, GL.camera, DIVE.z, ts, dt)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}
//#use applyTheme LOAD loadStep warm
// The load (as the engine's init, src/SPEC.md section 7): the scene; every set made and the frames composed (diveMake);
// the data files fetched and unpacked (diveFetch, a slice a step), the land's heights and the backdrop (diveGround);
// each level's geometry a step of its own (each under 100 ms; a level that builds in parts runs its step again), its
// shaders compiled (warm); then the story, explore mode and the panels. Seeking never builds.
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true], ['Setting up the scene', diveMake, true],
    ['Fetching the models', diveFetch, true], ['Fetching the models', diveGround, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Setting up the camera', () => !!(LENS.warm && !GL.renderer.xr.isPresenting && LENS.warm(GL.renderer)), true],
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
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
}
LOAD.t = setTimeout(init, 40);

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
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    LENS.dispose();
    if (ZPANEL.el) ZPANEL.el.remove();   // (the read-out added to the shell's panel)
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
