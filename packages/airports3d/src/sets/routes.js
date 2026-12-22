// The routes: every one as a thin thread on the flights' own curve (ARCS), and the bright ones laid over them (the
// highlights: London to New York, a hub's fan, a path, a picked airport's), with what the airports' part shares with them
// (NETGL: the network's uniforms, its colours and who is closed, as GLSL). src/SPEC.md.
//   ROUTES(W)  -> { group, update, look, closed, highlight(key, pairs, [r, g, b], { radius, spread, seed, hops }), hlScale }
// How the threads keep from washing the globe out: each knows how crowded the network is along it (a count made once, in
// prep) and how large a pixel is there, so a thread alone over an ocean is drawn full and a thousand over Europe share
// their light. By night they add light; by day they are copper wire in the sun: fewer where hundreds lie together, each
// with the glint a wire has where it turns to the light, pale over the sea and forests, dark over sand and cloud. A few
// hundred trunk routes are clear, the rest a faint web that says how many there are; far from land they thin out.
// Who is closed, who that cuts off and how many routes each airport still has is worked out once when the closed set changes
// and kept in a small picture (tState) that the vertex programs look up: nothing is counted in a frame.
const NETGL = (() => {
  const { NET, COMM_COLORS, INTER_COLOR } = AIRNET, h1 = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  const NAMES = ['uReveal', 'uWDeg', 'uWBtw', 'uWComm', 'uFocus', 'uPathProg', 'uRnd', 'uTgt', 'uXrm', 'uDegH', 'uBtwH'];
  // the uniforms a globe's airports and routes share, made once a globe
  function make(W) {
    if (W.netU) return W.netU;
    const u = W.netU = {};
    for (const k of NAMES) u[k] = { value: 0 };
    return Object.assign(u, { uIso: { value: -1 }, uEye: { value: new THREE.Vector3(3, 0, 0) }, uPx: { value: new THREE.Vector3(1e-3, 1e-3, 0) }, uLean: { value: 2 },
      uPal: { value: COMM_COLORS.concat([INTER_COLOR]).map(c => new THREE.Vector3(...c)) }, uShut: { value: 0 }, uLost: { value: 0 }, uLoud: { value: 1 }, uXt: { value: new THREE.Vector2(1, 1) }, tState: { value: stateOf(W) } });
  }

  // ---- the closures: when each airport closes, and what that does to the rest, worked out once (prep) and again when
  // explore's change; four texels an airport in one small picture, which the programs of the airports and the routes read:
  //   0: its place in the random row (1 to 100, 0 none), in the most central's; the closing in each that cuts it off from the
  //      largest connected piece (0: never, or it was never in it)
  //   1: the share of its routes it still has after 25, 50, 75 and 100 of the most central
  //   2, 3: explore's: closed, cut off, its share, before the last change (2; w: its turn in it) and after it (3); 3.w: its share
  //      after the random ones
  const COLD = 'vec3(0.62, 0.40, 1.0)';   // (what is cut off from the largest connected piece: violet, as nothing else is then)
  const WIDE = 64, ROW = { rnd: 0.36, tgt: 0.38 }, now = () => performance.now() / 1000;   // (ROW: how much of a row's time one closing takes)
  let base = null;
  // the largest connected piece (a byte an airport), shut ones left out
  function largest(shut) {
    const { N, adjS, adj } = NET, of = new Int32Array(N), q = new Int32Array(N), g = new Uint8Array(N); let best = 0, k = 0, n = 0;
    for (let s = 0; s < N; s++) {
      if (shut[s] || of[s]) continue;
      let a = 0, b = 1; q[0] = s; of[s] = ++k;
      while (a < b) { const u = q[a++]; for (let j = adjS[u]; j < adjS[u + 1]; j++) { const v = adj[j]; if (!shut[v] && !of[v]) { of[v] = k; q[b++] = v; } } }
      if (b > n) { n = b; best = k; }
    }
    if (n) for (let i = 0; i < N; i++) g[i] = of[i] === best ? 1 : 0;
    return g;
  }
  // the closing of a row (1 the first) that cuts each airport off: found backwards, opening them again one by one
  function cuts(row) {
    const { N, adjS, adj } = NET, shut = new Uint8Array(N), cut = new Uint8Array(N), q = new Int32Array(N); for (const i of row) shut[i] = 1;
    const g = largest(shut);
    for (let k = row.length; k > 0; k--) {
      const x = row[k - 1]; let near = false, a = 0, b = 1; shut[x] = 0;
      for (let j = adjS[x]; j < adjS[x + 1] && !near; j++) near = g[adj[j]] === 1;
      if (!near) continue;
      q[0] = x; g[x] = 1;
      while (a < b) { const u = q[a++]; for (let j = adjS[u]; j < adjS[u + 1]; j++) { const v = adj[j]; if (!shut[v] && !g[v]) { g[v] = 1; cut[v] = k; q[b++] = v; } } }
    }
    return cut;
  }
  // the share of its routes each airport still has
  function shares(shut, put) {
    const { N, adjS, adj, deg } = NET;
    for (let i = 0; i < N; i++) { let n = 0; for (let j = adjS[i]; j < adjS[i + 1]; j++) if (!shut[adj[j]]) n++; put(i, Math.round(255 * n / deg[i])); }
  }
  // the story's two rows of a hundred: the random ones in a turn of their own (the data's order begins with Paris), the most
  // central a quarter at a time, and within a quarter each far from the three before it: one after another round the globe,
  // not Europe's all at once
  const far = (i, j) => { const p = NET.P; return Math.hypot(p[3 * i] - p[3 * j], p[3 * i + 1] - p[3 * j + 1], p[3 * i + 2] - p[3 * j + 2]); };
  function apart(l) {
    const o = [], left = l.slice();
    while (left.length) { let b = 0, bs = -1; left.forEach((i, k) => { let m = 9; for (let j = 1; j <= 3 && j <= o.length; j++) m = Math.min(m, far(i, o[o.length - j]) * j); if (o.length && m > bs) { bs = m; b = k; } }); o.push(left.splice(b, 1)[0]); }
    return o;
  }
  let two = null;
  const rows = () => two || (two = { rnd: NET.rnd.slice().sort((a, b) => h1(a) - h1(b)), tgt: [0, 25, 50, 75].reduce((o, q) => o.concat(apart(NET.btwOrd.slice(q, q + 25))), []) });
  // the share of the routes that are lost with these airports shut
  const lost = shut => { let n = 0; for (let e = 0; e < NET.E; e++) if (shut[NET.eu[e]] || shut[NET.ev[e]]) n++; return n / NET.E; };
  const LOST = { rnd: 0, tgt: [0, 0, 0, 0, 0] };
  function prep() {
    const { N, rndFlag } = NET, rnd = rows().rnd, d = base = new Uint8Array(4 * 4 * WIDE * Math.ceil(N / WIDE)), tgt = rows().tgt, at = i => 16 * i, m = new Uint8Array(N);
    rnd.forEach((i, k) => { d[at(i)] = k + 1; }); tgt.forEach((i, k) => { d[at(i) + 1] = k + 1; });
    const a = cuts(rnd), b = cuts(tgt); for (let i = 0; i < N; i++) { d[at(i) + 2] = a[i]; d[at(i) + 3] = b[i]; d[at(i) + 10] = d[at(i) + 14] = 255; }
    for (let q = 0; q < 4; q++) { for (let k = 25 * q; k < 25 * q + 25; k++) m[tgt[k]] = 1; shares(m, (i, v) => { d[at(i) + 4 + q] = v; }); LOST.tgt[q + 1] = lost(m); }
    shares(rndFlag, (i, v) => { d[at(i) + 15] = v; }); LOST.rnd = lost(rndFlag);
  }
  function stateOf(W) {
    if (!base) prep();
    const d = base.slice(), t = new THREE.DataTexture(d, 4 * WIDE, d.length / 16 / WIDE, THREE.RGBAFormat); t.needsUpdate = true;
    W.shut = { d, t, on: new Uint8Array(NET.N), n: 0, t0: -99, dur: 1, rings: [], gone: [0, 0] }; return t;
  }
  const turn = (x, m, d) => Math.min(1, Math.max(0, (x - m * (1 - d)) / d)), sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // explore's closures (a byte an airport): from what is seen now to what they come to, the largest first, each in about a
  // second. rings: the airports that close now, for the light that runs out from each
  function closed(W, r) {
    const q = W.shut, { N, deg } = NET, { d, on } = q, hit = [];
    for (let i = 0; i < N; i++) { const v = r[i] ? 1 : 0; if (v !== on[i]) { on[i] = v; hit.push(i); } }
    if (!hit.length) return false;
    const x = (now() - q.t0) / q.dur, part = Math.min(1, 1.1 / q.dur);
    for (let i = 0; i < N; i++) {   // (what is seen at this moment is where it starts from)
      const k = 16 * i + 8, to = k + 4, u = turn(x, d[k + 3] / 255, part), c = sm((x - 0.45) / 0.55), l = Math.min(1, x);
      d[k] += (d[to] - d[k]) * u; d[k + 1] += (d[to + 1] - d[k + 1]) * c; d[k + 2] += (d[to + 2] - d[k + 2]) * l; d[k + 3] = 0;
    }
    q.gone[0] += (q.gone[1] - q.gone[0]) * Math.min(1, x); q.gone[1] = lost(on);
    const g = largest(on), was = largest(new Uint8Array(N)); hit.sort((a, b) => deg[b] - deg[a]);
    for (let i = 0; i < N; i++) { const k = 16 * i + 12; d[k] = 255 * on[i]; d[k + 1] = !on[i] && !g[i] && was[i] ? 255 : 0 }
    shares(on, (i, v) => { d[16 * i + 14] = v; });
    const row = hit.filter(i => d[16 * i + 8] < 4 || !on[i]); q.dur = 1.1 + 1.3 * Math.min(1, (row.length - 1) / 25); row.forEach((i, k) => { d[16 * i + 11] = Math.round(255 * k / Math.max(1, row.length - 1)); });
    q.rings = hit.filter(i => on[i]).slice(0, 64); q.n = on.reduce((n, v) => n + v, 0); q.t0 = now(); q.t.needsUpdate = true; return true;
  }
  function update(u, S, W) {
    const x = S.world_x > 0.5, q = W.shut, t = Math.min(1, (now() - q.t0) / q.dur);
    u.uXt.value.set(t, Math.min(1, 1.1 / q.dur)); u.uShut.value = S.world_rnd > 0 || S.world_tgt > 0 || (S.world_xrm > 0.5 && (q.n > 0 || t < 1)) ? 1 : 0;
    // how loud a closing is: one alone the loudest, many at once and the story's first, the largest hubs, half as loud, or the
    // picture burns out; the random ones, of which few matter, quieter still; none while the routes themselves are out
    u.uLoud.value = Math.min(1, 1.3 * S.world_routes * S.world_route_a) * (S.world_rnd > 0 ? 0.42 : S.world_tgt > 0 ? 0.50 + 0.25 * Math.min(1, S.world_tgt) : 0.9 - 0.45 * Math.min(1, (q.dur - 1.1) / 1.3));
    // the share of the routes that is lost: what is left of the network dims with it
    const g = Math.min(3.999, S.world_tgt), k = Math.floor(g); u.uLost.value = S.world_xrm > 0.5 ? q.gone[0] + (q.gone[1] - q.gone[0]) * t : Math.max(LOST.rnd * S.world_rnd, LOST.tgt[k] + (LOST.tgt[k + 1] - LOST.tgt[k]) * (g - k));
    u.uReveal.value = S.world_nodes; u.uWDeg.value = S.world_wdeg; u.uWBtw.value = S.world_wbtw; u.uWComm.value = S.world_wcomm;
    u.uFocus.value = S.world_focus; u.uPathProg.value = S.world_path; u.uRnd.value = S.world_rnd; u.uTgt.value = S.world_tgt; u.uXrm.value = S.world_xrm;
    u.uDegH.value = S.world_degh; u.uBtwH.value = S.world_btwh; u.uIso.value = x ? S.world_iso : -1;
  }
  // the eye in the globe's frame, and how large a pixel is there: the angle of one of the screen's (x) and the unit the
  // sizes are in (y: a page's own pixel, which a dense screen draws with several); z: 1 in a headset's view. uLean: how
  // far the view is from the ground, by which the lines thin out and go as it comes down (world.js, W.lean: in a headset
  // the seat's, not the head's)
  const _s = new THREE.Vector2();
  function look(W, r, cam) {
    const u = W.netU, e = W.set.group.matrixWorld.elements;
    const half = W.xr ? W.K.U.uPx.value / Math.max(Math.hypot(e[0], e[1], e[2]), 1e-6) : r.getDrawingBufferSize(_s).y / 2;
    const px = 1 / (cam.projectionMatrix.elements[5] * Math.max(half, 1));
    u.uEye.value.copy(W.eye); u.uPx.value.set(px, W.xr ? 0.00085 : Math.min(px * r.getPixelRatio(), 0.0014), W.xr ? 1 : 0); u.uLean.value = W.lean;
  }
  const GLSL = LG.CLOUDY + `
uniform vec3 uPal[11], uEye, uPx; uniform float uLean, uReveal, uWDeg, uWBtw, uWComm, uFocus, uPathProg, uRnd, uTgt, uXrm, uDegH, uBtwH, uIso;
uniform highp sampler2D tState; uniform vec2 uXt; uniform float uShut, uLost, uLoud;
uniform vec3 uSun; uniform float uTime, uDim; uniform samplerCube tSky, tFlow, tCol, tDat;
vec3 degRamp(float x) {
  vec3 c0 = vec3(0.12, 0.34, 1.0), c1 = vec3(0.16, 0.86, 1.0), c2 = vec3(1.0, 0.72, 0.18), c3 = vec3(1.0, 0.42, 0.12);
  return x < 0.45 ? mix(c0, c1, x / 0.45) : x < 0.78 ? mix(c1, c2, (x - 0.45) / 0.33) : mix(c2, c3, (x - 0.78) / 0.22);
}
vec3 btwRamp(float x) {
  vec3 c0 = vec3(0.10, 0.42, 0.38), c1 = vec3(0.22, 0.95, 0.52), c2 = vec3(0.92, 1.0, 0.95);
  return x < 0.45 ? mix(c0, c1, x / 0.45) : mix(c1, c2, (x - 0.45) / 0.55);
}
vec4 state(int k, int c) { return texelFetch(tState, ivec2((k & 63) * 4 + c, k >> 6), 0); }
// one closing in a row: x how far the row has come, m its place there (0 to 1), d how much of the row's time it takes
float turn(float x, float m, float d) { return clamp((x - m * (1.0 - d)) / d, 0.0, 1.0); }
float central(float n) { float q = floor((n - 0.5) / 25.0); return turn(clamp(uTgt - q, 0.0, 1.0), (n - 1.0 - 25.0 * q) / 24.0, ${ROW.tgt.toFixed(2)}); }
// what the closures have done to an airport by now (i its index): x how far it is closed, y how far it is cut off from the
// largest connected piece, z the share of its routes it still has
vec3 net(float i) {
  if (uShut < 0.5) return vec3(0.0, 0.0, 1.0);
  int k = int(i + 0.5); vec4 b = state(k, 3);
  if (uXrm > 0.5) { vec4 a = state(k, 2); return vec3(mix(a.x, b.x, turn(uXt.x, a.w, uXt.y)), mix(a.y, b.y, smoothstep(0.45, 1.0, uXt.x)), mix(a.z, b.z, uXt.x)); }
  vec4 n = floor(state(k, 0) * 255.0 + 0.5); vec3 o = vec3(0.0, 0.0, mix(1.0, b.w, uRnd));
  if (uRnd > 0.0) { if (n.x > 0.5) o.x = turn(uRnd, (n.x - 1.0) / 99.0, ${ROW.rnd.toFixed(2)}); if (n.z > 0.5) o.y = smoothstep(0.4, 1.0, turn(uRnd, (n.z - 1.0) / 99.0, ${ROW.rnd.toFixed(2)})); }
  if (uTgt > 0.0) {
    vec4 l = state(k, 1); if (n.y > 0.5) o.x = max(o.x, central(n.y)); if (n.w > 0.5) o.y = max(o.y, smoothstep(0.4, 1.0, central(n.w)));
    o.z *= uTgt < 1.0 ? mix(1.0, l.x, uTgt) : uTgt < 2.0 ? mix(l.x, l.y, uTgt - 1.0) : uTgt < 3.0 ? mix(l.y, l.z, uTgt - 2.0) : mix(l.z, l.w, min(uTgt - 3.0, 1.0));
  }
  return o;
}
// an airport's mark: its half width, d from the eye, z the root of its share of the most routes: in the picture a pixel for the
// smallest, five for the largest, and only a little more as you come near
float beadR(float d, float z) { return uPx.y * pow(d, 0.8) * 1.25 * (0.52 + 2.9 * z); }
// how much of a point under the clouds shows through them to the eye (v towards it): read where the line of sight meets them
float through(vec3 p, vec3 v) {
  float r = length(p); vec3 q = normalize(p + v * (max(1.0125 - r, 0.0) / max(dot(p, v) / r, 0.2)));
  q = cloudAt(q); return 1.0 - smoothstep(0.14, 0.62, cloudy(textureLod(tSky, q, 1.0).b, q)) * (1.0 - smoothstep(1.010, 1.020, r));
}
// how bright the day's picture is behind a point (v towards the eye): land, sea and cloud there, 0 to 1; 0 past the disc
float behind(vec3 p, vec3 v) {
  float b = dot(p, v), q = b * b - dot(p, p) + 1.0; if (q <= 0.0 || b <= 0.0) return 0.0;
  vec3 g = p - v * (b - sqrt(q)), k = cloudAt(g); float l = dot(textureLod(tCol, g, 3.0).rgb, vec3(0.3, 0.6, 0.1));
  return mix(mix(l, 0.30, smoothstep(0.49, 0.53, textureLod(tDat, g, 2.0).b)), 0.95, smoothstep(0.08, 0.60, cloudy(textureLod(tSky, k, 2.0).b, k)));
}
`;
  return { make, update, look, closed, prep, cuts, rows, ROW, COLD, GLSL, h1 };
})();

const ROUTES = W => {
  const { NET } = AIRNET, { COLD } = NETGL, { PAGE, mat } = W, D = ROUTES.D, NU = NETGL.make(W), group = new THREE.Group();
  const OVER = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

  // ================= every route: as many pieces as its curve needs, cut into parts of a few pieces each, in two draws (one
  // for each size of part) =================
  // On a page a thread is a band facing the eye with soft edges; in a headset a line one pixel wide.
  const uA0 = { value: 0 }, uWeave = { value: 0 };
  const thread = mat('routes', { uniforms: Object.assign({ uWeave, uA0 }, NU), more: OVER, side: THREE.DoubleSide,
    vs: NETGL.GLSL + ARCS.GLSL + `
attribute vec3 aA, aB, aI; attribute vec4 aG, aR, aN;   // aR: community, weight, its turn, which part this is (64 x its first piece + the route's pieces); aN: how crowded at its thirds; aI: its airports' indices, each with its share of the most routes behind the point, and how much of a trunk route it is (0 to 1)
uniform float uWeave, uA0; varying vec4 vC; varying vec2 vX;
// a route's light by night: w its weight, k how much of a trunk route it is, n how many share the pixel. A few hundred trunk
// routes are drawn clear and fine, the rest are a faint web, whose light says how many there are
float glow(float w, float k, float n) { return mix(mix(0.19, 0.48, w), 0.64, k) / pow(1.0 + mix(2.5, 1.3, k) * n, 0.81); }
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vC = vec4(0.0); vX = vec2(0.0);
  // it grows from the busier end (A) in its turn; as an airport closes, it flares and burns back into that end
  float g = clamp((uWeave * 1.02 - aR.z * 0.72) / 0.28, 0.0, 1.0); g = g * (2.0 - g);
  vec3 na = net(floor(aI.x)), nb = net(floor(aI.y)); float r = max(na.x, nb.x), burnt = clamp((r - 0.22) / 0.74, 0.0, 1.0); burnt *= mix(burnt, 1.0, 0.35);
  // (a stump of it stays there, no two the same length: a closed airport stands in the burr of the routes it has lost)
  float stump = min((0.012 + 0.032 * fract(sin(dot(aA.xz + aB.yx, vec2(269.5, 183.3))) * 4375.85)) / aG.z, 0.30); burnt *= 1.0 - stump;
  float atA = step(nb.x, na.x), s0 = burnt * (1.0 - atA), s1 = min(g, 1.0 - burnt * atA);
  float inter = step(9.5, aR.x), iso = uIso < -0.5 ? 1.0 : abs(aR.x - uIso) < 0.5 ? 1.0 : 0.0;
  float a = uA0 * iso * mix(1.0, 0.30, inter * uWComm);
  if (a < 0.002 || s1 <= s0 + 1e-4) return;
#ifndef PAGE
  // In a headset a crowd of faint lines is the dearest thing in the picture (5 ms of 11 for all of them), and none of them can
  // be told from its neighbour: where a route would be fainter than THIN only a share of them is drawn, that much brighter,
  // the busier ones first; which stay is each route's own number against how crowded it is as seen from here, so they come and
  // go one by one, softly, as the globe comes nearer (the globe, not the head: that sees the lines there are from the seat)
  vec3 mid = normalize(aA + aB + 1e-4), mv = uEye - mid; float md = length(mv);
  float mn = exp2(4.0 * (aN.x + aN.y + aN.z + aN.w)) * uPx.y * max(md, uLean) / max(dot(mid, mv) / md, 0.30), keep = min(glow(aR.y, aI.z, mn) / THIN, 1.0) * mix(0.45, 1.0, smoothstep(0.35, 1.7, uLean));
  float lot = fract(sin(dot(aA.xz + aB.yx, vec2(127.1, 311.7))) * 4375.85), on = smoothstep(lot * 0.88, lot * 1.12 + 1e-4, keep);
  // (by day only the trunk routes show at all: see few, below)
  float mday = smoothstep(0.05, 0.20, min(dot(aA, uSun), dot(aB, uSun))), mfew = clamp(0.34 * log2(1.0 + 4.0 * mn), 0.0, 0.91);
  on *= 1.0 - mday * (1.0 - smoothstep(mfew - 0.30, mfew - 0.14, 0.75 * aR.y + 0.25 * aR.z));
  if (on < 0.004) return;
  a *= on * mix(1.0 / keep, 1.0, mday);
  // (close to the ground only the climbs out of the airports stay, see near below: a part with nothing of them is left out whole)
  float all0 = mod(aR.w, 64.0), t0 = floor(aR.w / 64.0) / all0, t1_ = min(t0 + 3.0 / all0, 1.0), ev = max(0.05, 0.7 - 0.3 * max(floor(aG.w / 16.0), mod(floor(aG.w), 16.0)));
  float me = min(mix(0.5 - 0.5 * cos(3.14159265 * t0), t0, ev), 1.0 - mix(0.5 - 0.5 * cos(3.14159265 * t1_), t1_, ev)) * aG.z;
  if (s1 - s0 > 0.999 && (1.0 - smoothstep(0.18, 0.68, uLean)) * (1.0 - 0.45 * exp(-me * me * 1100.0)) > 0.93) return;
  // (and far from land most of the web ends, what is left of it that much clearer)
  float ends = step(0.42, fract(lot * 57.31)) * (1.0 - aI.z) * (1.0 - smoothstep(0.0, 0.10, r)); if (ends > 0.99 && me > 0.42) return;
#endif
  float all_ = mod(aR.w, 64.0), t = min((floor(aR.w / 64.0) + position.x) / all_, 1.0), even = max(0.05, 0.7 - 0.3 * max(floor(aG.w / 16.0), mod(floor(aG.w), 16.0)));
  float s = mix(s0, s1, mix(0.5 - 0.5 * cos(3.14159265 * t), t, even));   // (its corners closer together at its ends, the more so where it climbs steeply)
  vec3 P = arcPos(aA, aB, s, aG); float R = length(P); vec3 p = P / R, V = uEye - P; float d = length(V); vec3 v = V / d;
  float f = dot(p, v), up = R - 1.0;
  // round the edge of the disc it fades, quickly where it stands out over the edge itself (no cage round the globe); well
  // behind the globe it is not drawn at all
  a *= smoothstep(-0.30, 0.24, f) * (1.0 - 0.88 * smoothstep(0.998, 1.020, length(cross(P, v))));
  if (a < 0.002) return;
  float w = aR.y, unit = uPx.y * d, mu = dot(p, uSun), sunny = smoothstep(-0.14, 0.12, mu), day = sunny * (1.0 - 0.25 * uDim);
  // how many threads share this pixel, seen as slanted as it is
  vec3 k = clamp(vec3(s * 3.0, s * 3.0 - 1.0, s * 3.0 - 2.0), 0.0, 1.0);
  float n = exp2(16.0 * (aN.x + (aN.y - aN.x) * k.x + (aN.z - aN.y) * k.y + (aN.w - aN.z) * k.z)) * unit / max(f, 0.20);
  // (and a hub's own fan where it comes together)
  n = max(n, 25.0 * unit * max(fract(aI.x) / (s * aG.z + 0.002), fract(aI.y) / ((1.0 - s) * aG.z + 0.002)));
  // full near its airports, thinner the further out it is, so that the sea between stays the sea
  float trunk = aI.z * (1.0 - 0.7 * (1.0 - smoothstep(0.18, 0.68, uLean))), end = min(s, 1.0 - s) * aG.z, out_ = mix(1.0, mix(0.20, 0.55, trunk), smoothstep(0.07, 0.42, end));
#ifndef PAGE
  out_ = mix(mix(1.0, mix(0.42, 0.55, trunk), smoothstep(0.07, 0.42, end)), 1.0 - smoothstep(0.10, 0.42, end), ends);
#endif
  float dark = glow(w, trunk, n) * out_;
  // as you lean in, what flies overhead fades and only the climbs out of the airports near by stay
  float near = 1.0 - smoothstep(0.18, 0.68, uLean);
  a *= 1.0 - near * (1.0 - 0.45 * exp(-end * end * 1100.0) * (1.0 - smoothstep(0.35, 1.1, d)));
  // by day a thread is a fine wire of copper in the sun: where many lie together only the trunk routes stay; its body light
  // over the dark sea and dark over cloud and sand; and where it lies square to the sun and the eye, it glints
  vec3 T = arcPos(aA, aB, min(s + 0.01, 1.0), aG) - arcPos(aA, aB, max(s - 0.01, 0.0), aG), t1 = T / max(length(T), 1e-7);
  float tl = dot(t1, uSun), tv = dot(t1, v), sl = sqrt(max(1.0 - tl * tl, 0.0)), shine = pow(max(sl * sqrt(max(1.0 - tv * tv, 0.0)) - tl * tv, 0.0), 70.0) * sunny;
  float bg = behind(P, v), rank = max(0.75 * w + 0.25 * aR.z, trunk), few = clamp(0.34 * log2(1.0 + 4.0 * n), 0.0, 0.91);
  float lit = mix(mix(0.13, 0.40, w), 0.66, trunk) * mix(out_, 1.0, 0.30) / pow(1.0 + mix(1.6, 0.6, trunk) * n, 0.55) * mix(0.02, 1.0, smoothstep(few - 0.14, few + 0.18, rank)) * (0.70 + 1.9 * shine);
  float seen = a, left = na.z * nb.z, off = max(na.y, nb.y);
  a *= mix(dark, lit, day) * (1.0 - 1.4 * day * (1.0 - day));   // (fewer in the dusk, where both looks meet)
  // what stays has the light of the routes its two airports still have; in a piece that is cut off, hardly any
  a *= mix(1.0, left, 0.72) * (1.0 - 0.45 * off) * (1.0 - 0.80 * uLost);
  // closing: the airport's whole fan stands out, thin at the airport itself, where hundreds meet
  float flare = smoothstep(0.0, 0.12, r) * (1.0 - smoothstep(0.90, 1.0, r)), from = (atA > 0.5 ? s : 1.0 - s) * aG.z;
  a = max(a, seen * uLoud * flare * mix(0.24, 0.62, w) * mix(1.0, 0.25, exp(-from * 12.0)) / sqrt(1.0 + 0.30 * n));
  // closed: the stumps, together never more than a veil however many they are, and none at the airport itself, where its cross is
  float dead = smoothstep(0.86, 1.0, r), k1 = clamp(from / (stump * aG.z), 0.0, 1.0); a = mix(a, seen * mix(0.62, 0.80, day) * smoothstep(0.05, 0.40, k1) * (1.0 - k1) / (1.0 + 1.3 * n), dead);
  if (up < 0.022) a *= through(P, v);
  a *= mix(0.45, 1.0, sqrt(max(1.0 - tv * tv, 0.0)));   // (seen along its length it would gather light)
  vec3 wire = mix(vec3(1.0, 0.76, 0.42), vec3(0.58, 0.33, 0.06), smoothstep(0.35, 0.85, bg)) * mix(vec3(1.0, 0.62, 0.42), vec3(1.0), smoothstep(0.0, 0.30, mu)) * (0.70 + 0.30 * sl);
  wire = mix(wire, vec3(1.0, 0.95, 0.84), 0.85 * shine);
  vec3 c = mix(mix(vec3(0.34, 0.60, 1.0), wire, day), uPal[int(aR.x + 0.5)], uWComm);
  c = mix(c, vec3(0.30, 0.42, 0.62), 0.7 * uLost * (1.0 - uWComm)); c = mix(c, ${COLD}, 0.85 * off);
  c = mix(c, mix(vec3(1.0, 0.62, 0.20), vec3(1.0, 0.17, 0.06), smoothstep(0.10, 0.75, r)), smoothstep(0.0, 0.10, r)); c = mix(c, vec3(0.78, 0.10, 0.055), dead);
  // the tip that grows, and the end that burns back, glow
  float len = (s1 - s0) * aG.z, back = exp(-t * len * 22.0), fore = exp(-(1.0 - t) * len * 22.0), tip = max(fore * step(g, 0.999), step(0.001, burnt) * mix(back, fore, atA)) * (1.0 - dead);
  a = min(a * (1.0 + 1.6 * tip), 1.0); c += 0.35 * tip;
#ifdef BAND
  // the band: half its width (at least half a pixel of the screen) and a pixel's soft edge
  float hw = max(0.5 * unit * mix(0.70, 1.15, w) * (1.0 + 0.5 * tip) * pow(max(2.6 / d, 1.0), 0.20), 0.5 * uPx.x * d), e = uPx.x * d;
  vec3 sd = cross(T, v);
  P += sd / max(length(sd), 1e-7) * position.y * (hw + e); vX = vec2(position.y * (hw + e) / e, hw / e);
#endif
  vC = vec4(c * a, a * mix(0.10, 0.92, day));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P + v * 0.0008, 1.0);
}`,
    fs: `
varying vec4 vC; varying vec2 vX;
void main() {
#ifdef BAND
  gl_FragColor = vC * (clamp(vX.y + 0.5 - abs(vX.x), 0.0, 1.0) * uA);
#else
  gl_FragColor = vC * uA;
#endif
}`, defines: PAGE ? { BAND: 1 } : { THIN: '0.16' } });
  // a strip of n pieces along x, y -1 and 1 its sides (or a line)
  const strip = n => {
    const p = [], x = [];
    for (let k = 0; k <= n; k++) { if (PAGE) p.push(k, -1, 0, k, 1, 0); else p.push(k, 0, 0); if (k < n) { if (PAGE) x.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 2, 2 * k + 1, 2 * k + 3); else x.push(k, k + 1); } }
    return { p: new THREE.BufferAttribute(new Float32Array(p), 3), x };
  };
  const all = new THREE.Group(); all.name = 'routes'; group.add(all);
  D.b.forEach(b => {
    const g = new THREE.InstancedBufferGeometry(), s = strip(b.n), at = (n, a, w, u8) => g.setAttribute(n, new THREE.InstancedBufferAttribute(a, w, u8 === 1));
    g.setAttribute('position', s.p); g.setIndex(s.x); g.instanceCount = b.m;
    at('aA', b.A, 3); at('aB', b.B, 3); at('aG', b.G, 4); at('aR', b.R, 4); at('aN', b.N, 4, 1); at('aI', b.I, 3);
    const o = PAGE ? new THREE.Mesh(g, thread) : new THREE.LineSegments(g, thread);
    o.name = 'routes ' + b.n; o.frustumCulled = false; o.renderOrder = 6.4; all.add(o);
  });

  // ================= the bright ones =================
  const HL = {}; let scale = 1;
  // in a headset the bands are coarser; a fan of many more so
  const pieces = m => (PAGE ? (m <= 14 ? 72 : 36) : m <= 14 ? 40 : 12);
  const HU = { uEye: NU.uEye, uPx: NU.uPx, uHero: W.uHero = { value: 0 } };   // (uHero: how long the large plane at a line's tip is, planes.js: the line comes out of its tail)
  const HV = `
attribute vec3 aA, aB; attribute vec4 aG, aQ;   // aQ: its turn in a fan or its number in a path, the size of the airport at A, at B, a number of its own
uniform float uProg, uSpread, uStep, uR; varying vec4 vX, vF; varying vec3 vK; uniform float uFan;
uniform float uHero;
float tail(float togo, float g) { return mix(1.0, smoothstep(0.50, 0.95, togo / max(uHero, 1e-4)), step(1e-4, uHero) * (1.0 - uFan) * clamp((1.0 - g) * 30.0, 0.0, 1.0)); }
float grown() { float g = uStep > 0.5 ? clamp(uProg - aQ.x + 1.0, 0.0, 1.0) : clamp((uProg - aQ.x * uSpread) / (1.0 - uSpread), 0.0, 1.0); return g; }
`;
  function hlMats(key) {
    const u = Object.assign({ uProg: { value: 0 }, uHA: { value: 0 }, uCol: { value: new THREE.Vector3(1, 1, 1) }, uSpread: { value: 0 }, uStep: { value: 0 }, uR: { value: 0.002 }, uFan: { value: 0 } }, HU);
    // the band itself: a bright core, a soft glow round it, slow pulses of light running along it
    const over = mat('highlight', { uniforms: Object.assign({}, NU, u), more: OVER, side: THREE.DoubleSide,
      vs: NETGL.GLSL + ARCS.GLSL + HV + `
void main() {
  float g = grown(), t = position.x, s = t * g;
  if (g <= 0.0 || position.z > 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vX = vF = vec4(0.0); vK = vec3(0.0); return; }
  float togo = (1.0 - t) * aG.z * g;
  vec3 P = arcPos(aA, aB, s, aG), T = arcPos(aA, aB, min(s + 0.008, 1.0), aG) - arcPos(aA, aB, max(s - 0.008, 0.0), aG), V = uEye - P;
  float d = length(V); vec3 v = V / d, sd = cross(T, v); float unit = uPx.y * d;
  // half the core's width and the glow's reach; near the ground at both ends it draws in
  float c = max(0.42 * uR * (1.0 - 0.5 * uFan), mix(0.95, 0.42, uFan) * unit) * (1.0 + 0.45 * uStep), gl = c + max(2.4 * uR, 3.8 * unit) * (1.0 - 0.40 * uFan), W = gl + uPx.x * d;
  float head = step(g, 0.9999) * exp(-togo * 60.0) * (1.0 - 0.5 * uFan);
  float cut = tail(togo, g); head *= cut;
  P += sd / max(length(sd), 1e-7) * position.y * W;
  vX = vec4(position.y * W, c * (1.0 + 0.25 * head), gl, uPx.x * d);
  vK = vec3(s * aG.z + aQ.w * 7.0 - uTime * mix(0.055, 0.095, uStep), head, smoothstep(-0.14, 0.12, dot(normalize(P), uSun)) * (1.0 - 0.5 * uDim));
  // a fan's threads are fine and half clear, leave their hub thin, and come up where they land and where the sun or the eye
  // catches them; over a cloud or a desert by day a line is a deeper shade of its colour
  vec3 t1 = T / max(length(T), 1e-7); float tl = dot(t1, uSun), tv = dot(t1, v), sl = sqrt(max(1.0 - tl * tl, 0.0)), shine = pow(max(sl * sqrt(max(1.0 - tv * tv, 0.0)) - tl * tv, 0.0), 60.0) * vK.z;
  vF = vec4(cut * (1.0 - uFan * 0.75 * exp(-s * aG.z * 9.0)) * mix(1.0, min(0.42 + 0.35 * shine + 0.50 * exp(-togo * 10.0) + head, 1.0), uFan), togo, shine, smoothstep(0.40, 0.85, behind(P, v)) * smoothstep(-0.05, 0.15, dot(normalize(P), uSun)));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P + v * 0.001, 1.0);
}`,
      fs: `
uniform float uHA, uFan, uStep; uniform vec3 uCol; varying vec4 vX, vF; varying vec3 vK;
void main() {
  float x = length(vec2(vX.x, max(vX.y - vF.y, 0.0))), core = clamp((vX.y - x) / vX.w + 0.5, 0.0, 1.0), q = clamp((x - vX.y) / (vX.z - vX.y), 0.0, 1.0), glow = (1.0 - q) * (1.0 - q); glow *= glow;
  // a pulse every 0.22 of a radian, its tail behind it; along a path fewer, larger and with a long tail: they say which way it goes
  float u = fract(vK.x / mix(0.22, 0.50, uStep)), pulse = exp(-min((1.0 - u) * mix(20.0, 11.0, uStep), u * mix(90.0, 130.0, uStep)));
  float lit = 1.0 + (pulse * (1.0 - 0.5 * uFan) + 1.5 * vK.y) * 0.9, day = vK.z;
  // by night the glow is light; by day, when light alone would be lost on a cloud or a desert, a deeper shade of its own colour
  float m = 0.85 * min(uCol.r, min(uCol.g, uCol.b)); vec3 deep = (uCol - m) / (max(uCol.r, max(uCol.g, uCol.b)) - m) * 0.58;
  vec3 c = mix(mix(uCol, vec3(1.0), 0.40 * core * (1.0 - 0.6 * uFan)), deep, vF.w * mix(0.30, 1.0, uFan)), g = mix(uCol * min(lit, 1.8), uCol * uCol * 0.30 + uCol * 0.55 * (lit - 1.0), day * 0.85);
  c = mix(c, vec3(1.0, 0.98, 0.94), max(0.75 * vF.z, 0.40 * min(pulse + vK.y, 1.0)) * core); g = mix(g, deep, vF.w);
  // (a path by day lies in a soft dark halo, so that it stands out from any ground)
  g = mix(g, vec3(0.010, 0.014, 0.040) + deep * 0.10 + uCol * 0.5 * pulse, 0.85 * uStep * day);
  float ac = core * mix(0.86, 0.96, day), ag = glow * (1.0 - core) * (mix(0.42, 0.62, day) + 0.25 * vF.w * (1.0 - uStep)) * (1.0 - 0.55 * uFan), k = uHA * uA * vF.x;
  gl_FragColor = vec4((c * ac * mix(lit, 1.0, 0.6) + g * ag) * k, (ac + ag * mix(0.25, 1.0, day)) * k);
}` });
    // what lies on the ground below it: by day its shadow, cast a little way along the sun's rays, by night its glow; and
    // a ring where it lands
    const under = mat('highlight ground', { uniforms: Object.assign({}, NU, u), more: OVER, side: THREE.DoubleSide,
      vs: NETGL.GLSL + ARCS.GLSL + HV + `
float land(vec3 q) { return textureLod(tFlow, q, 0.0).b * 0.05; }
void main() {
  float g = grown(), t = position.x;
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vX = vec4(0.0); vK = vec3(0.0); vF = vec4(1.0 - uFan * 0.7 * exp(-t * g * aG.z * 9.0));
  if (g <= 0.0) return;
  vec3 P;
  if (position.z < 0.5) {
    // (on its way it ends where the line does, at the plane's tail, and softly: neither runs ahead of its nose, nor stops short)
    float s = t * g, togo = (1.0 - t) * aG.z * g; vF.x *= tail(togo, g) * mix(1.0, smoothstep(0.0, 0.07, togo - 0.6 * uHero * (1.0 - uFan)), clamp((1.0 - g) * 30.0, 0.0, 1.0));
    vec3 A = arcPos(aA, aB, s, aG), T = arcPos(aA, aB, min(s + 0.01, 1.0), aG) - arcPos(aA, aB, max(s - 0.01, 0.0), aG);
    float R = length(A), mu = dot(A, uSun) / R, day = smoothstep(-0.02, 0.25, mu), h; vec3 p = A / R;
    h = max(R - 1.0 - land(p), 0.0);
    vec3 q = normalize(p - (uSun - p * mu) * h * day / max(mu, 0.45)); float gr = land(q);
    vec3 sd = normalize(cross(T, q)); float d = length(uEye - q), w = 0.9 * uR + 0.10 * h + uPx.y * d;
    P = q * (1.0 + gr + 0.0022) + sd * position.y * w;
    vX = vec4(position.y, 0.0, smoothstep(0.0, 0.004, h) * uR / w, day); vK = vec3(0.0, 0.0, dot(q, normalize(uEye - q)));
  } else {
    // the ring at B (z 1), and at A too for the first flight of a path (z 2): lying on the ground
    float a = position.z < 1.5 ? smoothstep(0.90, 1.0, g) : uStep * step(aQ.x, 1.5) * smoothstep(0.0, 0.08, g);
    if (a <= 0.0) return;
    vec3 q = position.z < 1.5 ? aB : aA; float gr = position.z < 1.5 ? aG.y : aG.x, d = length(uEye - q), z = position.z < 1.5 ? aQ.z : aQ.y;
    vec3 e = normalize(vec3(q.z, 0.0, -q.x) + vec3(1e-5, 0.0, 0.0)), n = cross(q, e), v = normalize(uEye - q);
    float R = beadR(d, z) * mix(3.6, 3.0, uFan) + uPx.y * d * mix(5.0, 2.0, uFan);
    P = q * (1.0 + gr + 0.0012) + (e * position.x + n * position.y) * R + v * 0.004;
    vX = vec4(position.xy, 1.0 + a, uPx.x * d / R); vK = vec3(a, fract(uTime * 0.28 + aQ.w), smoothstep(-0.14, 0.12, dot(q, uSun)));
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.0);
}`,
      fs: `
uniform float uHA, uFan; uniform vec3 uCol; varying vec4 vX, vF; varying vec3 vK;
void main() {
  float a; vec3 c;
  if (vX.z > 1.0) {
    float r = length(vX.xy), e = vX.w * 1.2, k = vK.x;
    // a fan's landings: a soft glow of its colour round the airport's own bead, wide for a moment as the line comes in
    if (uFan > 0.5) { float l = max(1.0 - r / (0.62 + 1.5 * k * (1.0 - k)), 0.0); a = l * l * min(k * 3.0, 1.0) * (0.75 + 1.2 * k * (1.0 - k)) * uHA * uA; gl_FragColor = vec4(uCol * a, a * mix(0.3, 0.9, vK.z)); return; }
    float R = 0.56 * (0.4 + 0.6 * k), w = max(0.030, e * 0.7);
    float ring = 1.0 - smoothstep(w, w + e, abs(r - R)), rip = (1.0 - smoothstep(0.0, 0.10, abs(r - R - (0.95 - R) * vK.y))) * (1.0 - vK.y) * 0.45;
    a = (ring * 0.95 + rip) * k * uHA * uA; c = mix(uCol, vec3(1.0), 0.45 * ring);
    if (a < 0.004) discard;
    gl_FragColor = vec4(c * a, a * mix(0.4, 1.0, vK.z)); return;
  }
  float q = 1.0 - vX.x * vX.x; a = q * q * vX.z * smoothstep(0.02, 0.25, vK.z) * uHA * uA * (1.0 - 0.62 * uFan) * vF.x;
  gl_FragColor = vec4(uCol * a * 0.34 * (1.0 - vX.w), a * mix(0.0, 0.85, vX.w));
}` });
    return { u, over, under };
  }
  function geo(h) {
    const { pairs, o } = h, m = pairs.length, n = pieces(m), nu = Math.ceil(n * 0.5), rng = AIRNET.mulberry(o.seed || 1);
    const A = new Float32Array(3 * m), B = new Float32Array(3 * m), G = new Float32Array(4 * m), Q = new Float32Array(4 * m), size = i => Math.sqrt(NET.deg[i] / NET.maxDeg);
    pairs.forEach(([a, b], k) => { const q = W.arc(a, b); A.set(q.a, 3 * k); B.set(q.b, 3 * k); G.set([q.ga, q.gb, q.th, q.lift], 4 * k); const r = rng(); Q.set([o.hops ? o.hops[k] : r, size(a), size(b), r], 4 * k); });
    const make = (n, rings) => {
      const p = [], x = [], g = new THREE.InstancedBufferGeometry();
      for (let k = 0; k <= n; k++) { p.push(k / n, -1, 0, k / n, 1, 0); if (k < n) x.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 2, 2 * k + 1, 2 * k + 3); }
      for (let z = 1; z <= rings; z++) { const b = p.length / 3; p.push(-1, -1, z, 1, -1, z, -1, 1, z, 1, 1, z); x.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(x); g.instanceCount = m;
      for (const [k, a, w] of [['aA', A, 3], ['aB', B, 3], ['aG', G, 4], ['aQ', Q, 4]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, w));
      return g;
    };
    return [make(nu, o.hops ? 2 : 1), make(n, 0)];
  }
  function highlight(key, pairs, color, o = {}) {
    let h = HL[key];
    if (!pairs || !pairs.length) { if (h) { h.pairs = null; h.low.visible = h.top.visible = false; } return null; }
    if (!h) {
      const m = hlMats(key); h = HL[key] = { m, low: new THREE.Mesh(new THREE.BufferGeometry(), m.under), top: new THREE.Mesh(new THREE.BufferGeometry(), m.over) };
      h.low.name = key + ' ground'; h.top.name = key; h.low.renderOrder = 2; h.top.renderOrder = 7.5; h.low.frustumCulled = h.top.frustumCulled = false; h.low.visible = h.top.visible = false; group.add(h.low, h.top);
    }
    h.pairs = pairs; h.o = o; const [a, b] = geo(h), u = h.m.u;
    h.low.geometry.dispose(); h.top.geometry.dispose(); h.low.geometry = a; h.top.geometry = b;
    u.uCol.value.set(...color); u.uR.value = (o.radius || 0.002) * scale; u.uSpread.value = o.hops ? 0 : o.spread || 0; u.uStep.value = o.hops ? 1 : 0; u.uFan.value = pairs.length > 14 ? 0.55 + 0.45 * Math.min(1, (pairs.length - 14) / 120) : 0; u.uProg.value = 0;
    return h.top;
  }
  function hlScale(k) { scale = k; for (const key in HL) if (HL[key].o) HL[key].m.u.uR.value = (HL[key].o.radius || 0.002) * k; }

  const show = (k, p, a) => { const h = HL[k]; if (!h || !h.pairs) return; h.m.u.uProg.value = p; h.m.u.uHA.value = a; h.low.visible = h.top.visible = a > 0.003 && p > 0.001; };
  let sent = false;
  function update(S) {
    NETGL.update(NU, S, W); const x = S.world_x > 0.5;
    uWeave.value = S.world_routes; uA0.value = S.world_route_a * (x ? 1 - 0.55 * Math.max(S.world_wdeg, S.world_wbtw) : 1);   // (explore's colours are the airports': the lines step back)
    all.visible = !sent || (S.world_routes > 0.0001 && S.world_route_a > 0.001); sent = true;   // (drawn once, showing nothing, so that its buffers are on the card before the chapter that needs them)
    show('ex', S.world_ex, x ? 0 : S.world_ex_a); show('ams', S.world_ams, x ? 0 : S.world_ams_a); show('anc', S.world_anc, x ? 0 : S.world_anc_a);
    show('path', S.world_path, x ? 0 : S.world_path_a * 0.8); show('sel', S.world_selp, x ? 0.9 : 0); show('xpath', S.world_path, x ? 0.8 : 0);
  }
  return { group, update, look: (r, cam) => NETGL.look(W, r, cam), highlight, hlScale, thread };
};

// the load's steps: how crowded the network is, everywhere; then every route put into its bucket
ROUTES.D = { b: null };
ROUTES.prep = (() => {
  const { NET } = AIRNET, G = 64, D = ROUTES.D; let e = 0, step = 0, den = null, soft = null, w = null, of = null, trunk = null;
  // the number of pieces that keep a drawn route near its curve: for its climb and for its way round the globe, more where it
  // climbs steeply. They come in parts of a few pieces, of the size that wastes fewer. Together 150,000 pieces on a page,
  // 60,000 in a headset
  const NS = LG.PAGE ? [4, 6] : [2, 3], OFF = LG.PAGE ? [800, 180, 0.12, 0] : [98, 29, 0.3, 2], many = (n, k) => NS[k] * Math.ceil(n / NS[k]);
  const cell = (x, y, z) => {   // a direction's cell: a cube's face, its squares made nearly the same size
    const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), m = Math.max(a, b, c); let f, u, v;
    if (m === a) { f = x > 0 ? 0 : 1; u = y / m; v = z / m; } else if (m === b) { f = y > 0 ? 2 : 3; u = x / m; v = z / m; } else { f = z > 0 ? 4 : 5; u = x / m; v = y / m; }
    const q = s => Math.min(G - 1, Math.max(0, Math.floor((Math.atan(s) * 4 / Math.PI + 1) / 2 * G)));
    return G * (G * f + q(v)) + q(u);
  };
  return ms => {
    const t0 = performance.now(), { P, E, eu, ev, deg, maxDeg, comm } = NET, { route: { th, lift }, gh } = ARCS.make({}), late = () => performance.now() - t0 > ms;
    const at = (e, s) => { const u = 3 * eu[e], v = 3 * ev[e], t = th[e], sn = Math.sin(t) || 1e-6, a = Math.sin((1 - s) * t) / sn, b = Math.sin(s * t) / sn; return cell(a * P[u] + b * P[v], a * P[u + 1] + b * P[v + 1], a * P[u + 2] + b * P[v + 2]); };
    if (step === 0) {
      if (!den) den = new Float32Array(6 * G * G);
      while (e < E) { const n = Math.ceil(th[e] / 0.012); for (let k = 0; k < n; k++) den[at(e, (k + 0.5) / n)] += th[e] / n; e++; if (!(e & 255) && late()) return false; }
      soft = new Float32Array(den.length); const area = 4 * Math.PI / den.length;
      for (let f = 0; f < 6; f++) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
        let s = 0, c = 0; for (let y = Math.max(0, j - 1); y <= Math.min(G - 1, j + 1); y++) for (let x = Math.max(0, i - 1); x <= Math.min(G - 1, i + 1); x++) { s += den[G * (G * f + y) + x]; c++; }
        soft[G * (G * f + j) + i] = s / c / area;
      }
      den = null; e = 0; step = 1; return false;
    }
    if (step === 1) {   // which are the trunk routes: long ones between busy airports, a few hundred; then each one's bucket and its place there
      const of_ = e => Math.sqrt(deg[eu[e]] * deg[ev[e]]) * (0.30 + 0.70 * Math.min(1, th[e] / 0.8)), ord = Array.from({ length: E }, (_, i) => i), v = Float32Array.from(ord, of_);
      ord.sort((a, b) => v[b] - v[a]); trunk = new Float32Array(E); ord.forEach((i, k) => { const x = Math.min(1, Math.max(0, (700 - k) / 500)); trunk[i] = x * x * (3 - 2 * x); });
      w = new Uint8Array(E); of = new Uint32Array(E); const m = NS.map(() => 0);
      for (let i = 0; i < E; i++) {
        const l = Math.floor(lift[i]), up = Math.max(l >> 4, l & 15), n = Math.min(60, Math.ceil(Math.sqrt(OFF[0] * (ARCS.cruise(th[i]) + lift[i] - l) * (1 + OFF[2] * up) + OFF[1] * th[i] * th[i])) + (up ? OFF[3] : 0)), k = many(n, 1) < many(n, 0) ? 1 : 0;
        w[i] = many(n, k) / NS[k]; of[i] = m[k] << 1 | k; m[k] += w[i];
      }
      D.b = NS.map((n, k) => ({ n, m: m[k], A: new Float32Array(3 * m[k]), B: new Float32Array(3 * m[k]), G: new Float32Array(4 * m[k]), R: new Float32Array(4 * m[k]), N: new Uint8Array(4 * m[k]), I: new Float32Array(3 * m[k]) }));
      D.rng = AIRNET.mulberry(3); step = 2; return false;
    }
    if (step === 2) {
      while (e < E) {
        const kind = of[e] & 1, b = D.b[kind], n = w[e], k0 = of[e] >> 1, flip = deg[ev[e]] > deg[eu[e]], u = flip ? ev[e] : eu[e], v = flip ? eu[e] : ev[e], d = Math.sqrt(deg[u] * deg[v]) / maxDeg, sm = Math.min(1, Math.max(0, (th[e] - 0.03) / 0.5)), r = D.rng(), l = Math.floor(lift[e]);
        // (all its parts say the same but which they are)
        for (let j = 0; j < n; j++) {
          const k = k0 + j, q = 4 * k;
          for (let c = 0; c < 3; c++) { b.A[3 * k + c] = P[3 * u + c]; b.B[3 * k + c] = P[3 * v + c]; }
          b.G[q] = gh[u]; b.G[q + 1] = gh[v]; b.G[q + 2] = th[e]; b.G[q + 3] = lift[e] - l + (flip ? 16 * (l & 15) + (l >> 4) : l);
          // its weight: a trunk route between hubs 1, a hop between two small ones near 0; its turn: the busy ones a little sooner
          b.R[q] = comm[u] === comm[v] ? comm[u] : 10; b.R[q + 1] = Math.min(1, 0.55 * sm * (2 - sm) + 0.75 * Math.sqrt(d)); b.R[q + 2] = Math.min(1, r * (1.05 - 0.35 * Math.sqrt(deg[u] / maxDeg))); b.R[q + 3] = 64 * j * b.n + n * b.n;
          for (let c = 0; c < 4; c++) { const s = Math.min(0.97, Math.max(0.03, c / 3)); b.N[q + c] = Math.round(Math.log2(1 + soft[at(e, flip ? 1 - s : s)]) / 16 * 255); }
          b.I[3 * k] = u + 0.96 * deg[u] / maxDeg; b.I[3 * k + 1] = v + 0.96 * deg[v] / maxDeg; b.I[3 * k + 2] = trunk[e];
        }
        e++; if (!(e & 255) && late()) return false;
      }
      soft = w = of = trunk = null; step = 3;
    }
    return true;
  };
})();
