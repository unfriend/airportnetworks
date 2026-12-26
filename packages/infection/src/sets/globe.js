// The Earth at night, the airlines strung across it, an outbreak that runs along them, and the map that shows it for what it is (src/notes/globe.md).
//   globe_net   0 to 1  the routes light up, planes fly
//   globe_day   the outbreak's day (-1: none yet); globe_cut 1: the other run, with nine flights in ten cancelled (INF_DATA.fewer)
//   globe_flat  0 to 1  the whole Earth opens from the far side and lies down flat about Chicago: distance and direction from there true (sets/planet.js, ROLL)
//   globe_fold  0 to 1  on that flat map every airport goes along its own ray, in or out, to its effective distance; the picture of land and lights goes out, the rings of
//                       kilometres become rings of days
//   globe_one   0 to 1  one link stands out, Chicago to Vienna, all else steps back; globe_plane 0 to 1: how far along it its plane is
//               (at the story's end it stands alone and is cut in its middle: MARK.snap, story seconds)
//   globe_dawn  0 to .4 at the end the sun waits behind the Earth; to 1: it rises in the east
// All that moves is worked out in the vertex shaders, from one small texture (tPort: three numbers' rows an airport) and a few uniforms: no frame sends the card anything else.
SETS.globe = function (K) {
  const { THREE } = K, set = K.newSet('globe'), f = FX.of(set), M = MODELS.meta('globe'), W = SETS.globe.world, L = TRIP.level(set, W), { NET, A } = AIRNET, N = NET.N, G = L.g, U = FX.u, FACE = 10, HERE = ROLL.frame(WORLD.dir);
  const v1 = x => ({ value: x }), v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), s01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x), sm = (a, b, x) => { x = s01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  f.fog(60, .01);

  // ---------------------------------------------------------------- the outbreak, the airports' texture
  const run = INF_DATA.outbreak(), less = INF_DATA.fewer(), { ORD, VIE } = INF_DATA, FAR = 25, DISC = 2.86, NEVER = 900, days = x => (isFinite(x) ? x : NEVER);
  // how the ring runs: day = lag + pace * effective distance, the straight line through every airport's own
  const line = r => { let n = 0, x = 0, y = 0, xx = 0, xy = 0; for (let i = 0; i < N; i++) { if (i === r.from || !isFinite(r.at[i]) || !isFinite(r.d[i])) continue; n++; x += r.d[i]; y += r.at[i]; xx += r.d[i] * r.d[i]; xy += r.d[i] * r.at[i]; } const b = (n * xy - x * y) / (n * xx - x * x); return [(y - b * x) / n, b]; };
  const [LAG, PACE] = line(run), TW = 96, TH = Math.ceil(3 * N / TW), port = new Float32Array(4 * TW * TH), rnd = K.rng(11), dir = new Float32Array(3 * N), big = new Float32Array(N);
  let most = 0; for (let i = 0; i < N; i++) most = Math.max(most, NET.deg[i]);
  for (let i = 0; i < N; i++) {
    const g = WORLD.dir(NET.lat[i], NET.lon[i]), on = isFinite(run.d[i]) ? 1 : 0; dir.set(g, 3 * i); big[i] = Math.sqrt(NET.deg[i] / most);
    port.set([g[0], g[1], g[2], 1.004], 12 * i); port.set([on ? run.d[i] / FAR : 1.2, 0, days(run.at[i]), days(less.at[i])], 12 * i + 4);
    port.set([big[i], on ? .10 + .62 * Math.min(1, run.d[i] / FAR) + .28 * rnd() : 0, rnd(), on], 12 * i + 8);
  }
  const placed = planet => { for (let i = 0; i < N; i++) port[12 * i + 3] = 1.0022 + Math.max(0, planet.height(NET.lat[i], NET.lon[i])); tPort.needsUpdate = true; };   // (they stand on the drawn ground)
  const tPort = new THREE.DataTexture(port, TW, TH, THREE.RGBAFormat, THREE.FloatType); tPort.minFilter = tPort.magFilter = THREE.NearestFilter; tPort.generateMipmaps = false; tPort.needsUpdate = true; tPort.name = 'globe airports';
  set.group.addEventListener('removed', () => tPort.dispose());

  // ---------------------------------------------------------------- the days laid on the ground: how the cities' own lights turn as their airport is reached
  const Q = 128, faces = [];
  { const C = [(s, t) => [1, -t, -s], (s, t) => [-1, -t, s], (s, t) => [s, 1, t], (s, t) => [s, -1, -t], (s, t) => [s, -t, 1], (s, t) => [-s, -t, -1]], D = Math.PI / 180;
    for (let q = 0; q < 6; q++) {
      const w = new Float32Array(Q * Q), a = new Float32Array(Q * Q), b = new Float32Array(Q * Q), px = new Uint8Array(4 * Q * Q), n = C[q](0, 0), su = C[q](1, 0).map((v, c) => v - n[c]), tu = C[q](0, 1).map((v, c) => v - n[c]);
      for (let i = 0; i < N; i++) {
        if (!isFinite(run.at[i])) continue; const la = NET.lat[i] * D, lo = NET.lon[i] * D, p = [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)], m = p[0] * n[0] + p[1] * n[1] + p[2] * n[2]; if (m < .4) continue;
        const s = (p[0] * su[0] + p[1] * su[1] + p[2] * su[2]) / m, t = (p[0] * tu[0] + p[1] * tu[1] + p[2] * tu[2]) / m, r = .016 + .030 * big[i], R = 3.2 * r / m, x0 = Math.max(0, Math.floor((s - R + 1) * Q / 2)), x1 = Math.min(Q - 1, Math.ceil((s + R + 1) * Q / 2)), y0 = Math.max(0, Math.floor((t - R + 1) * Q / 2)), y1 = Math.min(Q - 1, Math.ceil((t + R + 1) * Q / 2)), da = Math.min(254, 2 * run.at[i]), db = Math.min(254, 1.5 * days(less.at[i]));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const S = 2 * (x + .5) / Q - 1 - s, T = 2 * (y + .5) / Q - 1 - t, k = Math.exp(-(S * S + T * T) * m * m / (r * r)) * (.15 + big[i]), j = y * Q + x; w[j] += k; a[j] += k * da; b[j] += k * db; }
      }
      for (let j = 0; j < Q * Q; j++) { const k = w[j]; px[4 * j] = k > 1e-6 ? a[j] / k : 255; px[4 * j + 1] = k > 1e-6 ? b[j] / k : 255; px[4 * j + 2] = 255 * (1 - Math.exp(-9 * k)); px[4 * j + 3] = 255; }
      const t = new THREE.DataTexture(px, Q, Q, THREE.RGBAFormat); t.needsUpdate = true; faces.push(t);
    } }
  const tDays = new THREE.CubeTexture(faces); tDays.format = THREE.RGBAFormat; tDays.generateMipmaps = false; tDays.minFilter = tDays.magFilter = THREE.LinearFilter; tDays.flipY = false; tDays.needsUpdate = true; tDays.name = 'globe days';

  // ---------------------------------------------------------------- the planet
  const CARRY = FX.lin(INF_DATA.colours.carry), glsl = a => `vec3(${a.map(x => x.toFixed(4)).join(', ')})`;
  const uDay = v4(-1, 0, 1, 1), uFold = v4(0, 0, 0, 0), uNet = v4(0, 0, 0, 0), uEnd = v4(0, 0, 0, 0), SHEET = new Float32Array(132), uRoll = v1(SHEET), uFlat = v4(0, 1, 0, 0), uSunL = v3(0, 0, -1), uClock = v1(0), uCar = v3(...CARRY);
  // uDay: the day, how many of the flights are cancelled (over a half: the other run), how much of it shows, how much of the net it dims; uFold: how far the airports are on their way, the wave's own place, how high it lifts, how much nearer than the whole globe we are;
  // uNet: the routes, the one link, what of the airports a near view leaves, the plane's place; uEnd: the last link: 1 at the story's end, seconds since it was cut, story time, how far along it somebody is
  const SICK = `
// the light of a place so many days after the first case came: a flare as it is caught, then a glow that follows the share of its people who are ill (sets/epi.js: the same curve everywhere)
float flare(float s) { return s < 0.0 ? 0.0 : smoothstep(0.0, 0.5, s) * exp(-s * 0.42); }
float ill(float s) { return s < 0.0 ? 0.0 : 0.30 * smoothstep(0.0, 3.0, s) * smoothstep(75.0, 40.0, s) + 0.70 * exp(-(s - 38.0) * (s - 38.0) / 260.0); }
`;
  const uTown = v4(1, 0, 0, 0), turn = new THREE.Group(); G.add(turn);
  let FRAMES = '';      // (GLSL: from the world's frame to the one the planet's group hangs in, and on to the maps' own)
  { const x = WORLD.dir(0, FACE + 90), y = WORLD.dir(90, 0), z = WORLD.dir(0, FACE), a = -(FACE + 90) * WORLD.D, c = Math.cos(a), s = Math.sin(a), m = l => `mat3(${l.map(v => v.toFixed(6)).join(', ')})`; FRAMES = `const highp mat3 TURNED = ${m([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]])}, LON0 = ${m([c, 0, s, 0, 1, 0, -s, 0, c])};\n`; turn.quaternion.set(...WORLD.rows([x[0], y[0], z[0]], [x[1], y[1], z[1]], [x[2], y[2], z[2]])); }
  const planet = PLANET.make(K, set, { face: FACE, radius: 1, drift: 0, web: { lamp: true, uniforms: { tDays: v1(tDays), uSickP: uDay, uCarP: uCar }, head: `uniform samplerCube tDays; uniform vec4 uSickP; uniform vec3 uCarP;${SICK}
vec3 webLight(vec3 p, float flat1) { return vec3(0.0); }
vec3 webLamp(vec3 p, vec3 c) {
  if (uSickP.x < 0.0) return c; vec4 q = textureCube(tDays, p); float s = uSickP.x - (uSickP.y > 0.5 ? q.g * 170.0 : q.r * 127.5), k = q.b * uSickP.z * clamp(1.6 * flare(s) + 1.2 * ill(s) + 0.35 * smoothstep(0.0, 2.0, s), 0.0, 1.0), l = dot(c, vec3(0.4, 0.4, 0.2));
  return mix(c * (1.0 - 0.45 * uSickP.z), uCarP * (2.6 * l) + vec3(0.5, 0.35, 0.3) * l * l, k);
}
` } });
  const sky = { sun: [-15, 200], up: 1, night: .9, dim: 0, cloud: .95, lamps: 1, moon: [.84, .97, 1.20] }; turn.add(planet.group); placed(planet);

  // ---------------------------------------------------------------- where an airport is, for every vertex shader here
  const uni = Object.assign({ tPort: v1(tPort), uDay, uFold, uNet, uEnd, uRoll, uFlat, uRU: v3(...HERE.U), uRE: v3(...HERE.E), uRN: v3(...HERE.N), uSunL, uClock, uCar }, { uA: set.uA, uFin: U.uFin, uAR: U.uAR, uPx: K.U.uPx, uMelt: f.uMelt });
  const HEAD = `
uniform highp sampler2D tPort; uniform highp vec4 uDay, uFold, uNet, uEnd; uniform highp vec3 uSunL, uCar; uniform highp float uClock, uA, uFin, uAR, uPx, uMelt;
${ROLL.glsl}${SICK}
const highp float DISC = ${DISC.toFixed(4)};      // (how far out on the sheet an effective distance of 1 lies)
vec4 row(int i, int k) { int n = 3 * i + k; return texelFetch(tPort, ivec2(n % ${TW}, n / ${TW}), 0); }
float came(vec4 r1) { return uDay.y > 0.5 ? r1.w : r1.z; }
// how far on its way to its new distance an airport is that waits so long
float gone(float wait) { float x = clamp(uFold.x * 1.75 - wait * 0.75, 0.0, 1.0); return x * x * x * (x * (6.0 * x - 15.0) + 10.0); }
// how the map lifts as the ring goes through
float ripple(vec2 X) { float q = (length(X) / DISC - uFold.y) / 0.045; return uFold.z * exp(-q * q); }
// a place: on the ball its own direction g, on the sheet X; h over the ground; n: its upright
vec3 put(vec3 g, vec2 X, float h, out vec3 n) { if (uFlat.w < 0.5) { n = g; return g * (1.0 + h); } return rolled(X, h, n); }
vec3 put(vec3 g, float h, out vec3 n) { if (uFlat.w < 0.5) { n = g; return g * (1.0 + h); } return rolled(flatOf(g), h, n); }
// an airport between its two distances on its one ray: X0 in kilometres, X1 in days
struct Port { vec3 g; vec2 X0, X1, X; float e, h; };
Port portOf(vec4 a0, vec4 a1, float wait) {
  Port p; p.g = a0.xyz; p.e = 0.0; p.h = a0.w - 1.0; if (uFlat.w < 0.5) return p;
  p.e = gone(wait); p.X0 = flatOf(a0.xyz); float l = length(p.X0); p.X1 = l < 1e-4 ? vec2(0.0) : p.X0 * (a1.x * DISC / l); p.X = mix(p.X0, p.X1, p.e); p.h += 0.62 * p.e * (1.0 - p.e) + ripple(p.X); return p;
}
vec3 eyeL() { return (cameraPosition - modelMatrix[3].xyz) * mat3(modelMatrix) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz); }
vec4 clipL(vec3 p) { return projectionMatrix * (modelViewMatrix * vec4(p, 1.0)); }
float pixel(vec4 c) { return max(c.w, 0.01) / (uPx * projectionMatrix[1][1]); }      // (one pixel's width there, in the world)
float sizeL() { return length(modelMatrix[0].xyz); }
float daylight(vec3 g) { return smoothstep(-0.13, 0.10, dot(g, uSunL) - 1.3 * uFlat.z); }
// a place on a route: the great circle, and up off it in between; on the sheet the same way laid flat; in days: out along its branch and round to its place
struct Way { Port a, b; vec4 a1, b1; float th, sn, lift, aa, ab; };
Way wayOf(int ia, int ib, float th, float lift) {
  Way w; w.a1 = row(ia, 1); w.b1 = row(ib, 1); w.a = portOf(row(ia, 0), w.a1, row(ia, 2).y); w.b = portOf(row(ib, 0), w.b1, row(ib, 2).y); w.th = th; w.sn = max(sin(th), 1e-4); w.lift = lift; w.aa = w.ab = 0.0;
  if (max(w.a.e, w.b.e) > 0.0) { w.ab = atan(w.b.X0.x, w.b.X0.y); w.aa = w.a1.x < 0.001 ? w.ab : atan(w.a.X0.x, w.a.X0.y); float d = w.ab - w.aa; w.ab -= 6.2831853 * floor(d / 6.2831853 + 0.5); } return w;
}
vec3 on(Way w, float s, out vec3 n) {
  float u = 4.0 * s * (1.0 - s), up = w.lift * u * (0.55 + 0.45 * u); vec3 g = (sin((1.0 - s) * w.th) * w.a.g + sin(s * w.th) * w.b.g) / w.sn; g = normalize(g);
  float h = mix(w.a.h, w.b.h, s) + up; if (uFlat.w < 0.5) { n = g; return g * (1.0 + h); }
  float em = mix(w.a.e, w.b.e, s); vec2 X = mix(w.a.X, w.b.X, s); if (em < 1.0) X += (flatOf(g) - mix(w.a.X0, w.b.X0, s)) * ((1.0 - em) * (1.0 - em));
  if (em > 0.0) { float a = mix(w.aa, w.ab, s * s * (3.0 - 2.0 * s)); X += (vec2(sin(a), cos(a)) * (mix(w.a1.x, w.b1.x, s) * DISC) - mix(w.a.X1, w.b.X1, s)) * (em * em); }
  return rolled(X, mix(h, w.a.h + (w.b.h - w.a.h) * s + ripple(X), em), n);
}
// which way it runs there, across the way to the eye: its width
vec3 across(Way w, float s, vec3 P, vec3 E) { vec3 n; float s1 = s > 0.5 ? s - 0.012 : s + 0.012; return normalize(cross((on(w, s1, n) - P) * (s > 0.5 ? -1.0 : 1.0), E) + vec3(1e-7, 0.0, 0.0)); }
`;
  const FHEAD = `uniform highp float uFin, uAR, uA, uClock; uniform highp vec3 uCar;
const vec3 uShut = ${glsl(FX.lin(INF_DATA.colours.shut))};
vec3 curve(vec3 c) { vec3 q = 6.2 * max(c, vec3(0.0)); return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
// a light laid over what is there: many of them on one spot come to its own colour, never to white
// (in a headset it is laid over the finished picture: so it goes through the curve as thin as it is, or a faint line would not show at all)
vec4 laid(vec3 c, float a) { return vec4(uFin > 0.5 ? mix(curve(c) * a, curve(c * a), 0.65) : c * a, a); }
// thin light, which adds up where many run together, and stops at gold
vec4 shone(vec3 c, float a, float k) { return vec4(uFin > 0.5 ? mix(curve(c) * a, curve(c * a), 0.34) : c * a, mix(k, 1.0, 0.25 * uFin) * a); }
`;
  function mesh(geo, name, vs, fs, order, more = {}) {
    const m = new THREE.ShaderMaterial({ name: 'globe-' + name, uniforms: Object.assign({}, uni, more.uniforms), defines: more.defines || {}, vertexShader: HEAD + vs, fragmentShader: FHEAD + fs, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    m.toneMapped = false; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.OneFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; set.mats.push(m);
    const e = new THREE.Mesh(geo, m); e.name = 'globe ' + name; e.frustumCulled = false; e.renderOrder = order; G.add(e); return e;
  }
  const inst = (corners, index, n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setIndex(index); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
  const TRI = [[0, 2, 0, -1.7321, -1, 0, 1.7321, -1, 0], [0, 1, 2]];

  // ---------------------------------------------------------------- the routes: the tree of shortest ways, and the busiest of the others
  const treeOf = new Map(); for (let i = 0; i < N; i++) if (run.up[i] >= 0) treeOf.set(Math.min(i, run.up[i]) * 4096 + Math.max(i, run.up[i]), i);
  // (on the map of days each stays on its own ray: where many airports lie the same way their branches are fainter, or that side would be a white blot)
  const crowd = new Float32Array(72), bear = i => { const x = dir[3 * i], y = dir[3 * i + 1], z = dir[3 * i + 2], { E, N } = HERE; return Math.atan2(x * E[0] + y * E[1] + z * E[2], x * N[0] + y * N[1] + z * N[2]); }, side = (i, k) => (Math.floor((bear(i) / Math.PI + 1) * 36) + k + 72) % 72;
  for (let i = 0; i < N; i++) if (run.up[i] >= 0) for (let k = -2; k <= 2; k++) crowd[side(i, k)] += 1;
  const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dir[3 * a] * dir[3 * b] + dir[3 * a + 1] * dir[3 * b + 1] + dir[3 * a + 2] * dir[3 * b + 2]))), way = [];
  for (const i of run.order) if (run.up[i] >= 0) way.push([run.up[i], i, 1]);
  const REST = 950, others = []; for (let e = 0; e < NET.E; e++) { const u = NET.eu[e], v = NET.ev[e]; if (!treeOf.has(Math.min(u, v) * 4096 + Math.max(u, v))) others.push([u, v, NET.deg[u] * NET.deg[v] * (.6 + .8 * rnd())]); }
  others.sort((a, b) => b[2] - a[2]); for (let k = 0; k < REST; k++) way.push([others[k][0], others[k][1], 0]);
  // nine in ten cancelled: what still flies is one tree from Chicago to the best connected, each of them with its whole way there
  const KEPT = new Uint8Array(N); { KEPT[ORD] = 1; let left = Math.round(way.length / 10); const l = [...run.order].sort((a, b) => NET.deg[b] - NET.deg[a]); for (const i of l) for (let j = i; left > 0 && j >= 0 && !KEPT[j]; j = run.up[j]) { KEPT[j] = 1; left--; } }
  for (const w of way) w.kept = w[2] && KEPT[w[1]] ? 1 : 0;
  // how much of the sky over each part of the Earth they take: where many run each is fainter, so that Europe stays a web and does not become a blot
  const GR = 30, load = new Float32Array(6 * GR * GR), cell = (x, y, z) => { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), [q, m, u, v] = a >= b && a >= c ? [x > 0 ? 0 : 1, a, y, z] : b >= c ? [y > 0 ? 2 : 3, b, x, z] : [z > 0 ? 4 : 5, c, x, y], h = w => Math.min(GR - 1, Math.floor((w / m + 1) * GR / 2)); return (q * GR + h(u)) * GR + h(v); };
  const along = (w, k) => { const [a, b] = w, x = dir[3 * a] * (1 - k) + dir[3 * b] * k, y = dir[3 * a + 1] * (1 - k) + dir[3 * b + 1] * k, z = dir[3 * a + 2] * (1 - k) + dir[3 * b + 2] * k; return cell(x, y, z); };
  for (const w of way) { w.th = angle(w[0], w[1]); w.n = Math.max(2, Math.ceil(w.th / .05)); for (let k = 0; k < w.n; k++) load[along(w, (k + .5) / w.n)] += 1; }
  for (const w of way) { let s = 0; for (let k = 0; k < w.n; k++) s += load[along(w, (k + .5) / w.n)]; w.load = s / w.n; }
  // (a strip of so many pieces, by how long a route is)
  const strip = n => { const P = [], X = []; for (let i = 0; i <= n; i++) { P.push(i / n, -1, 0, i / n, 1, 0); if (i < n) X.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); } return [P, X]; };
  const WVS = `
attribute vec4 iWay, iMore; varying highp vec4 vS; varying highp vec3 vT; varying vec3 vC; varying vec4 vL;
void main() {
  int ia = int(iWay.x), ib = int(iWay.y); vec4 a2 = row(ia, 2), b2 = row(ib, 2); bool kept = iMore.z < 0.0;
  float s = position.x, tree = step(0.001, iWay.z), th = iMore.x; Way w = wayOf(ia, ib, th, iMore.y); vec4 a1 = w.a1, b1 = w.b1;
  vec3 n, P = on(w, s, n), E = eyeL() - P; float d = length(E); vec4 c = clipL(P);
  float px = pixel(c) / sizeL(), e2 = max(w.a.e, w.b.e), day = came(b1), left = max(came(a1), day - mix(min(6.0, 2.0 + 5.0 * th), ${(PACE * FAR).toFixed(2)} * max(b1.x - a1.x, 0.02), e2)), sick = tree * step(0.0, uDay.x) * uDay.z * (uDay.y > 0.5 && !kept ? 0.0 : 1.0);
  // the stowaway on its way along it: where its head is, and what is left behind it
  float head = (uDay.x - left) / max(day - left, 0.5), run = sick * step(0.0, head) * smoothstep(1.35, 1.0, head) * mix(0.30 + 0.60 * smoothstep(0.08, 0.35, b2.x), 0.34 + 0.3 * b2.x, e2), past = sick * smoothstep(1.0, 1.08, head) * exp(-max(uDay.x - day, 0.0) * mix(0.22, 0.20, e2));
  // nine in ten go out: from its far end back to where it began, a small cold light at the end that is left
  float out1 = kept ? 0.0 : clamp(uDay.y * 1.45 - iMore.z, 0.0, 0.45) / 0.45, grow = min(clamp(uNet.x * 1.6 - iMore.w * 0.6, 0.0, 1.0), 1.0 - out1), warm = iWay.w * mix(1.0, tree, smoothstep(0.0, 0.25, e2)) * step(0.001, grow), day1 = daylight(w.a.g) * 0.5 + daylight(w.b.g) * 0.5;
  warm *= mix(1.0 - 0.94 * day1, 1.0, e2) * mix(1.0, 0.34, uDay.w * (1.0 - e2) * (1.0 - step(0.5, uDay.y))) * uNet.z * (1.0 - uNet.y) * (1.0 - 0.93 * uFlat.x * (1.0 - e2)) * (1.0 + uEnd.x * (kept ? 0.8 + 1.4 * uDay.y : 0.8));
  warm = mix(warm, 0.036 * iWay.z * uNet.z * (0.5 + 1.1 * b2.x) * (1.0 - (uFlat.w > 0.5 ? 0.75 : 1.0) * uNet.y), e2 * e2); warm *= mix(0.16 + 0.84 * smoothstep(0.0, 0.60, dot(n, E) / d), 1.0, e2);
  float spark = out1 > 0.0 && out1 < 1.0 ? smoothstep(0.0, 0.12, out1) * smoothstep(1.0, 0.85, out1) * uNet.x * uNet.z * (0.30 + 0.70 * smoothstep(0.0, 0.3, dot(n, E) / d)) : 0.0;
  vL = vec4(warm, run, past * mix(0.17, 0.13, e2), head); vS = vec4(s, position.y, grow, mix(0.9, 0.35, e2));
  float wide = mix(1.0, 2.0, step(0.001, run + spark)); vC = mix(vec3(1.0, 0.66, 0.34), vec3(0.50, 0.62, 0.95), e2);
  vec3 na, nb; float len = uFlat.w < 0.5 ? th : length(on(w, 1.0, nb) - on(w, 0.0, na)); vT = vec3(wide, len / px, spark);      // (its length in pixels: the head is round, whatever the route's length)
  P += across(w, s, P, E) * (position.y * (wide + 1.0) * px);
  gl_Position = warm + run + past + spark < 0.002 || a2.w * b2.w < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, WFS = `
varying highp vec4 vS; varying highp vec3 vT; varying vec3 vC; varying vec4 vL;
void main() {
  float w = vT.x, x = vS.y * (w + 1.0), core = exp(-x * x * 1.25), s = vS.x;
  float a = vL.x * core * (vS.z >= 1.0 ? 1.0 : smoothstep(vS.z, vS.z - 0.12, s)); vec3 c = vC * 0.62;
  float t = vL.z * core;
  // the pulse: a round head, a tail that thins out behind it
  float b = (vL.w - s) * vT.y, p = vL.y * exp(-x * x * mix(0.7, 1.8, clamp(b / 10.0, 0.0, 1.0))) * (b > 0.0 ? 0.75 * exp(-b / 13.0) + 0.25 * exp(-b * b / 6.0) : exp(-b * b / 1.6));
  vec3 hot = mix(uCar * 1.3, vec3(1.9, 1.05, 1.0), clamp(p * p * vS.w, 0.0, 1.0));
  float al = 1.0 - (1.0 - a) * (1.0 - t); c = mix(c, uCar * 1.15, t / max(al, 1e-3)); al = 1.0 - (1.0 - al) * (1.0 - p); c = mix(c, hot, p / max(al, 1e-3));
  float y = (s - vS.z) * vT.y, z = vT.z * exp(-x * x * 0.9 - y * y * 0.45); al = 1.0 - (1.0 - al) * (1.0 - z); c = mix(c, uShut * 1.35, z / max(al, 1e-3));
  al *= uA; if (al < 0.003) discard; gl_FragColor = shone(c, al, mix(0.36, 1.0, clamp(1.6 * max(max(p, t), z), 0.0, 1.0)));
}`;
  const LOTS = [[.12, 1], [.25, 3], [.8, 8], [9, 20]], lists = LOTS.map(() => []); for (const w of way) lists[LOTS.findIndex(l => w.th < l[0])].push(w);
  const liftOf = th => .004 + .060 * th * Math.min(1, .35 + th * .5) / (1 + .28 * th);
  const wires = lists.map((l, k) => {
    const [P, X] = strip(LOTS[k][1]), g = inst(P, X, l.length), a = new Float32Array(4 * l.length), b = new Float32Array(4 * l.length);
    l.forEach((w, i) => { const flip = !w[2] && big[w[0]] < big[w[1]], u = flip ? w[1] : w[0], v = flip ? w[0] : w[1], light = (w[2] ? .085 : .155) * Math.min(1, 3.2 / Math.pow(w.load, .7)) * (.45 + .75 * Math.sqrt(big[u] * big[v])) * (w.th < .12 ? .7 : 1); a.set([u, v, w[2] ? Math.min(1, Math.pow(170 / crowd[side(v, 0)], .8)) : 0, light], 4 * i); b.set([w.th, liftOf(w.th), w.kept ? -1 : .72 * angle(ORD, v) / Math.PI + .28 * rnd(), Math.min(1, .5 * (1 - big[u]) + .5 * rnd())], 4 * i); });      // (iMore.z: when it goes out as nine in ten are cancelled, from Chicago outwards; under 0: it stays)
    g.setAttribute('iWay', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iMore', new THREE.InstancedBufferAttribute(b, 4)); g.userData = { all: l.length, tree: l.filter(w => w[2]).length }; return mesh(g, 'routes', WVS, WFS, 20);
  });

  // ---------------------------------------------------------------- the planes: points of light with a short trail, some hundreds, each on its own route, out and back
  const FLY = 460, fly = [];
  { const seen = new Uint8Array(way.length), sky1 = new Float32Array(6 * GR * GR); for (let n = 0; fly.length < FLY && n < 60000; n++) { const i = Math.floor(rnd() * way.length), w = way[i]; if (seen[i] || w.th < .10 || rnd() > .25 + w.th || rnd() > .15 + big[w[0]] * big[w[1]] * 2) continue; let full = false; for (let k = 0; k < w.n; k++) if (sky1[along(w, (k + .5) / w.n)] > .55) full = true; if (full) continue; for (let k = 0; k < w.n; k++) sky1[along(w, (k + .5) / w.n)] += 1 / w.n; seen[i] = 1; fly.push(w); } }
  const planes = (() => {
    const g = inst(...strip(3), fly.length), a = new Float32Array(4 * fly.length), b = new Float32Array(4 * fly.length);
    fly.forEach((w, i) => { const back = rnd() < .5, u = back ? w[1] : w[0], v = back ? w[0] : w[1]; a.set([u, v, rnd(), .034 / w.th], 4 * i); b.set([w.th, liftOf(w.th), rnd(), .5 + .5 * rnd()], 4 * i); });
    g.setAttribute('iWay', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iMore', new THREE.InstancedBufferAttribute(b, 4));
    return mesh(g, 'planes', `
attribute vec4 iWay, iMore; varying vec4 vS;
void main() {
  Way w = wayOf(int(iWay.x), int(iWay.y), iMore.x, iMore.y); float x = fract(iWay.z + uClock * iWay.w / 1.12) * 1.12, tail = min(0.034 * uFold.w / iMore.x, 0.5), s = clamp(x - tail * (1.0 - position.x), 0.0, 1.0);
  vec3 n, P = on(w, s, n), E = eyeL() - P, X = across(w, s, P, E); float px = pixel(clipL(P)) / sizeL();
  float light = smoothstep(0.0, 0.05, x) * (1.0 - smoothstep(1.0, 1.05, x)) * iMore.w * (1.0 - smoothstep(0.0, 0.35, uFlat.x)) * smoothstep(0.35, 0.9, uNet.x - 0.35 * iMore.z) * uNet.z * (1.0 - uNet.y) * mix(1.0, 0.25, daylight(n)) * (1.0 - step(0.12, iMore.z) * smoothstep(0.2, 0.8, uDay.y));
  vS = vec4(position.x, position.y, light, 0.0); P += X * (position.y * 2.6 * px); gl_Position = light < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, `
varying vec4 vS;
void main() { float q = vS.y * vS.y * 6.76, h = (1.0 - vS.x) * 11.0, a = vS.z * uA * (0.95 * exp(-q * 0.75 - h * h * 0.55) + 0.20 * vS.x * vS.x * vS.x * exp(-q * 1.2)); if (a < 0.004) discard; gl_FragColor = laid(vec3(1.5, 1.32, 1.08), a); }`, 22);
  })();

  // ---------------------------------------------------------------- the one link, and the airliner on it
  const thOne = angle(ORD, VIE);
  const LAST = `
// the last link, at the story's end: it stands high over the ocean; cut (uEnd.y seconds ago), its two ends spring back to their cities
struct End { float back, tip, u, whip; };
End endOf(float x, inout Way w, out float s) {
  End e; e.back = 0.0; e.u = min(x, 1.0 - x); e.whip = 0.0; s = x; w.lift *= 3.1; float t = uEnd.y; e.tip = 0.5; if (t <= 0.0) return e;
  float r = clamp(t / 1.25, 0.0, 1.0); e.back = 1.0 - (1.0 - r) * (1.0 - r) * (1.0 - r); e.u *= 1.0 - e.back; e.tip *= 1.0 - e.back; s = x > 0.5 ? 1.0 - e.u : e.u; w.lift *= 1.0 - 0.55 * e.back;
  e.whip = 0.060 * sin(30.0 * (e.tip - e.u) - 17.0 * t) * exp(-7.0 * (e.tip - e.u) - 2.6 * t) * smoothstep(0.0, 0.10, t); return e;
}`;
  const one = (() => {
    const g = inst(...strip(111), 1); g.setAttribute('iWay', new THREE.InstancedBufferAttribute(new Float32Array([ORD, VIE, 1, 1]), 4)); g.setAttribute('iMore', new THREE.InstancedBufferAttribute(new Float32Array([thOne, liftOf(thOne) * .8, 0, 0]), 4));
    return mesh(g, 'one', LAST + `
attribute vec4 iWay, iMore; varying highp vec4 vS, vZ;
void main() {
  Way w = wayOf(int(iWay.x), int(iWay.y), iMore.x, iMore.y); float s = position.x, wide = 5.0; vZ = vec4(position.x, 0.5, 0.0, 0.0); vec3 n; if (uEnd.x > 0.5) { End e = endOf(position.x, w, s); wide = 15.0; vZ = vec4(position.x, e.tip - e.u, e.whip, e.back); }
  vec3 P = on(w, s, n); P += n * vZ.z; vec3 E = eyeL() - P, X; if (uEnd.y > 0.0 && uEnd.x > 0.5) { Way w1 = wayOf(int(iWay.x), int(iWay.y), iMore.x, iMore.y); float x1 = position.x < 0.5 ? max(position.x - 0.01, 0.0) : min(position.x + 0.01, 1.0), s1; End e1 = endOf(x1, w1, s1); vec3 n1, P1 = on(w1, s1, n1); P1 += n1 * e1.whip; X = normalize(cross((P1 - P) * (position.x < 0.5 ? 1.0 : -1.0), E) + vec3(1e-7, 0.0, 0.0)); } else X = across(w, s, P, E); float px = pixel(clipL(P)) / sizeL();
  vS = vec4(s, position.y * wide, uNet.y, uNet.w); P += X * (position.y * wide * px); gl_Position = clipL(P);
}`, `
varying highp vec4 vS, vZ; uniform highp vec4 uEnd;
void main() {
  float x = vS.y;
  if (uEnd.x < 0.5) { float b = vS.w - vS.x, been = smoothstep(-0.002, 0.004, b), a = vS.z * uA * (exp(-x * x * 0.75) * mix(0.22, 0.45 + 0.5 * exp(-b * 9.0), been) + exp(-x * x * 0.10) * 0.16 * been); if (a < 0.004) discard; gl_FragColor = laid(mix(vec3(1.0, 0.78, 0.6), uCar * 1.5 + 0.12, been), a); return; }
  // the one link that is left: it grows from Chicago to Vienna; somebody is on the way along it
  float t = uEnd.y, grown = smoothstep(0.0, 0.03, vS.z * 1.05 - vS.x), swell = smoothstep(-1.15, -0.90, t) * exp(-2.6 * max(t + 0.90, 0.0)); if (t > 0.0 && vZ.x > 0.5 - 0.0046 && vZ.x < 0.5 + 0.0046) discard;
  float cap = t > 0.0 ? smoothstep(0.0, 0.05, vZ.y) : 1.0, a = (exp(-x * x * 0.32) + (0.20 + 0.20 * swell) * cap * exp(-x * x * 0.022)) * grown * (1.0 - smoothstep(0.72, 1.0, vZ.w * step(0.0, t)) ); vec3 c = uCar * (1.35 + 0.8 * swell) + 0.10 + 0.25 * exp(-x * x * 1.2);
  float b = uEnd.w - vS.x, p = t < 0.0 && b > -0.05 ? (b > 0.0 ? exp(-b * 26.0) : exp(-b * b * 9000.0)) * smoothstep(0.0, 0.02, uEnd.w) : 0.0; c = mix(c, vec3(2.6, 1.9, 1.8), p * exp(-x * x * 0.10)); a = max(a, p * exp(-x * x * 0.07));
  float raw = t > 0.0 ? exp(-vZ.y * 32.0) * exp(-1.6 * t) * exp(-x * x * 0.10) : 0.0; c = mix(c, uShut * 2.2 + 0.3, raw); a *= 1.0 + 0.6 * raw; a = min(a, 1.0) * uA; if (a < 0.004) discard; gl_FragColor = shone(c, a, 0.7);
}`, 30);
  })();
  // the cut itself: a short cold stroke across it, a flash, a few sparks that fly and fall
  const snap = mesh(inst([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3], 1), 'cut', LAST + `
varying highp vec2 vQ;
void main() {
  Way w = wayOf(${ORD}, ${VIE}, ${thOne.toFixed(5)}, ${(liftOf(thOne) * .8 * 3.1).toFixed(5)}); vec3 n, P = on(w, 0.5, n), E = normalize(eyeL() - P), Y = across(w, 0.5, P, E), X = cross(Y, E); vQ = position.xy; gl_Position = clipL(P + (X * position.x + Y * position.y) * 0.42 + E * 0.03);
}`, `
varying highp vec2 vQ; uniform highp vec4 uEnd;
void main() {
  float t = uEnd.y, r = length(vQ), g = max(t, 0.0); vec2 q = vQ; float edge = smoothstep(1.0, 0.8, r), y0 = mix(0.62, -0.62, smoothstep(-0.16, 0.02, t));
  float stroke = exp(-q.x * q.x * 5200.0) * smoothstep(y0 - 0.02, y0 + 0.02, q.y) * smoothstep(0.60, 0.05, abs(q.y)) * exp(-11.0 * g), f = smoothstep(-0.03, 0.02, t);
  float hot = f * (exp(-r * r * mix(700.0, 120.0, min(g * 4.0, 1.0))) * exp(-6.0 * g) + 0.17 * exp(-r * r * 10.0) * exp(-6.0 * g));
  float sp = 0.0; for (int i = 0; i < 11; i++) { float k = float(i), an = 6.2832 * fract(sin(k * 12.99 + 3.1) * 4375.5), v = 0.16 + 0.95 * fract(sin(k * 78.23) * 9137.3), m = 1.0 - exp(-2.6 * g); vec2 o = vec2(cos(an), 0.75 * sin(an)), d = q - o * v * m + vec2(0.0, 0.10 * g * g), l = normalize(o * v * exp(-2.6 * g) * 2.6 - vec2(0.0, 0.20 * g)); d = vec2(dot(d, l), dot(d, vec2(-l.y, l.x))); sp += (0.4 + 0.6 * fract(k * 0.618)) * exp(-d.x * d.x * mix(900.0, 9000.0, min(1.6 * g, 1.0)) - d.y * d.y * 22000.0); } sp *= f * exp(-2.2 * g);
  float a = min(1.0, stroke + hot + sp) * edge * uA; if (a < 0.004) discard; gl_FragColor = shone(uShut * (1.3 + 0.8 * (hot + stroke)) + vec3(0.9) * clamp(1.5 * hot + 0.6 * stroke + 0.5 * sp, 0.0, 1.0), a, 0.25);
}`, 31);
  const jet = (() => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(MODELS.arr('globe', 'jet'), 3)); g.setAttribute('aN', new THREE.BufferAttribute(MODELS.arr('globe', 'jetN'), 4)); g.setIndex(new THREE.BufferAttribute(MODELS.arr('globe', 'jetX'), 1));
    const e = mesh(g, 'airliner', `
attribute vec4 aN; varying vec3 vN, vE, vP, vSu; varying float vK;
void main() {
  Way w = wayOf(${ORD}, ${VIE}, ${thOne.toFixed(5)}, ${(liftOf(thOne) * .8).toFixed(5)}); float s = clamp(uNet.w, 0.004, 0.996); vec3 U0, m, P = on(w, s, U0), P1 = on(w, s + 0.004, m), P0 = on(w, s - 0.004, m);
  vec3 F = normalize(P1 - P0), R = normalize(cross(F, U0)), U1 = cross(R, F); float k = 0.085 / sizeL();
  vec3 q = position + vec3(0.45, 0.0, 0.0), n = aN.xyz / 127.0; vN = F * n.x + U1 * n.y + R * n.z; vP = position; vK = aN.w; P += (F * q.x + U1 * q.y + R * q.z) * k; vE = normalize(eyeL() - P); vSu = uSunL; gl_Position = clipL(P + vE * 0.004);
}`, `
varying vec3 vN, vE, vP, vSu; varying float vK; uniform highp vec4 uNet;
void main() {
  vec3 n = normalize(vN), e = normalize(vE); float up = 0.5 + 0.5 * dot(n, e), rimL = pow(1.0 - max(dot(n, e), 0.0), 2.5);
  vec3 c = vec3(0.30, 0.36, 0.48) * (0.25 + 0.75 * up * up) + vec3(0.9, 0.5, 0.3) * (0.7 * pow(max(dot(n, vSu), 0.0), 1.5)) + vec3(0.35, 0.45, 0.65) * rimL * 0.5; if (vK > 3.5 && vK < 4.5) c *= 0.8;
  float win = step(vK, 0.5) * step(0.004, vP.y) * step(vP.y, 0.013) * step(-0.90, vP.x) * step(vP.x, -0.09); c += vec3(1.5, 1.05, 0.55) * win * 0.8;
  float a = uNet.y * uA; gl_FragColor = laid(c, a);
}`, 32); e.material.depthWrite = true; e.material.side = THREE.FrontSide; return e;
  })();

  // ---------------------------------------------------------------- the flat map's rings: every 5,000 km from Chicago all round, which become every so many days; the sheet's
  // own edge, that glows as the Earth's rim did; the front of the wave; and the thin leaders from a town to its name
  const KM = 5e6 / WORLD.R, DAYS = [30, 45, 60, 75], dayAt = d => (d - LAG) / PACE / FAR * DISC, RINGS = DAYS.map((d, i) => [(i + 1) * KM, dayAt(d)]);
  const rings = (() => {
    const list = [...RINGS.map(r => [0, ...r, 0]), [1, Math.PI, Math.PI, 0], [2, 0, 0, 0]], g = inst(...strip(128), list.length), a = new Float32Array(4 * list.length); list.forEach((r, i) => a.set(r, 4 * i)); g.setAttribute('iRing', new THREE.InstancedBufferAttribute(a, 4));
    return mesh(g, 'rings', `
attribute vec4 iRing; varying vec3 vS;
void main() {
  float kind = iRing.x, r = kind > 1.5 ? uFold.y * DISC : mix(iRing.y, iRing.z, smoothstep(0.15, 0.95, uFold.x)), a = position.x * 6.2831853; vec2 X = vec2(sin(a), cos(a)) * min(r, kind > 0.5 && kind < 1.5 ? 3.1376 : 9.0);
  vec3 n, P = rolled(X, 0.004 + ripple(X), n), Q = rolled(X * (1.0 + 0.01 / max(r, 0.01)), 0.004 + ripple(X), n), E = eyeL() - P; float px = pixel(clipL(P)) / sizeL(), w = kind > 1.5 ? max(0.13 * DISC, 2.0 * px) : kind > 0.5 ? max(0.13, 3.0 * px) : 1.6 * px;
  P += normalize(Q - P) * (position.y * w); float map1 = smoothstep(0.55, 1.0, uFlat.x), show = map1 * (1.0 - 0.7 * uNet.y);
  vS = vec3(kind, position.y, kind > 1.5 ? smoothstep(0.90, 1.0, uFold.x) * (1.0 - 0.7 * uNet.y) * smoothstep(0.03, 0.12, uFold.y) * smoothstep(1.12, 0.85, uFold.y) * step(0.0, uDay.x) : kind > 0.5 ? smoothstep(0.02, 0.30, uFlat.x) * (1.0 - smoothstep(0.10, 0.60, uFold.x)) : show); gl_Position = vS.z < 0.002 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, `
varying vec3 vS;
void main() {
  float y = vS.y, a = vS.x > 1.5 ? (y > 0.0 ? 0.09 * exp(-y * y * 900.0) : 0.09 * exp(y * 4.0)) * (1.0 - y * y) : vS.x > 0.5 ? (y > 0.0 ? 0.62 * exp(-y * 5.5) * (1.0 - y) : 0.62 * exp(y * 26.0)) : 0.15 * exp(-y * y * 3.2);
  a *= vS.z * uA; if (a < 0.002) discard; gl_FragColor = laid(vS.x > 1.5 ? uCar * 1.1 : vS.x > 0.5 ? vec3(0.26, 0.46, 0.92) : vec3(0.42, 0.55, 0.85), a);
}`, 18);
  })();

  // what a ring stands for, written along it on the map itself: kilometres, and as the ring goes to its new place, days
  const words = (() => {
    const cv = document.createElement('canvas'), w = 256, h = 64; cv.width = 2 * w; cv.height = 4 * h; const cx = cv.getContext('2d'); cx.font = '700 40px B612, system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff';
    for (let n = 0; n < 4; n++) { cx.fillText(T('lbl.globe.km', num(5000 * (n + 1))), w / 2, (n + .54) * h, w - 8); cx.fillText(T('lbl.globe.days', DAYS[n]), 1.5 * w, (n + .54) * h, w - 8); }
    const t = new THREE.CanvasTexture(cv); t.flipY = false; t.anisotropy = 4; t.name = 'globe rings'; set.group.addEventListener('removed', () => t.dispose());
    const g = inst([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3], 8), a = new Float32Array(32); for (let i = 0; i < 8; i++) a.set([RINGS[i & 3][0], RINGS[i & 3][1], i >> 2, i & 3], 4 * i); g.setAttribute('iWord', new THREE.InstancedBufferAttribute(a, 4));
    return mesh(g, 'words', `
attribute vec4 iWord; varying vec4 vS;
void main() {
  float r = mix(iWord.x, iWord.y, smoothstep(0.15, 0.95, uFold.x)), m = smoothstep(0.3, 0.8, uFold.x), a = mix(${(122 * WORLD.D).toFixed(5)}, ${(112 * WORLD.D).toFixed(5)}, m), b = mix(${(24 * WORLD.D).toFixed(5)}, 0.10, m); vec2 q = position.xy; vec3 n, P = rolled(vec2(sin(a), cos(a)) * min(r, 3.02) + vec2(cos(b), sin(b)) * (0.44 * q.x) + vec2(-sin(b), cos(b)) * (0.11 * q.y), 0.014, n);
  float show = (iWord.z > 0.5 ? smoothstep(0.55, 0.90, uFold.x) : smoothstep(0.75, 1.0, uFlat.x) * smoothstep(0.45, 0.20, uFold.x)) * (1.0 - 0.6 * uNet.y); vS = vec4(vec2(0.5 * iWord.z + 0.25 + 0.25 * q.x, (iWord.w + 0.5 - 0.5 * q.y) * 0.25), q.x, show); gl_Position = show < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P); }`, `
varying vec4 vS; uniform sampler2D tWords;
void main() { float v = fract(vS.y * 4.0) * 2.0 - 1.0, k = texture2D(tWords, vS.xy, -0.7).a, b = smoothstep(1.0, 0.35, abs(vS.z)) * smoothstep(1.0, 0.1, abs(v)) * 0.72, a = 1.0 - (1.0 - b) * (1.0 - k * 0.95); a *= vS.w * uA; if (a < 0.004) discard; gl_FragColor = laid(mix(vec3(0.006, 0.010, 0.022), vec3(0.62, 0.76, 1.0), k * 0.95 / max(k * 0.95 + b * (1.0 - k), 1e-3)), a); }`, 25, { uniforms: { tWords: v1(t) } });
  })();

  // ---------------------------------------------------------------- the towns: sharp points over the planet's own soft glow, so a coast is a string of lamps
  const FARL = M.lamps, FEW = 17000, near = (d, a, b) => 1 - sm(a, b, d), uTown1 = v4(0, 0, 1, 0);      // (the first FARL over the whole Earth; the rest, far finer, lie round Vienna and take over there as we come near)
  const lampsOf = (name, uTown, a, b) => {
    const g = inst(...TRI, a.length / 4); g.userData = { all: a.length / 4 }; g.setAttribute('iPos', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iLamp', new THREE.InstancedBufferAttribute(b, 4, true));
    return mesh(g, name, `
attribute vec4 iPos, iLamp; varying vec2 vQ; varying vec4 vC; uniform vec4 uTown; uniform samplerCube tDays; ${planet.under.head}${FRAMES}void main() {
  vec3 g = iPos.xyz, n, P = put(normalize(g), length(g) - 1.0, n), E = eyeL() - P; float d = length(E); vec3 F = E / d, X = normalize(cross(vec3(0.0, 1.0, 0.0), F)), Y = cross(F, X); float k = sizeL(), px = pixel(clipL(P)) / k, mu = dot(n, F), e = iLamp.x;
  bool fine = iLamp.w > 0.501; float r = min(iPos.w > 0.5 ? 0.000034 + 0.000055 * e : fine ? 0.00016 + 0.00022 * e : 0.00062 + 0.0011 * e * e, 0.0040 / k), R = max(r, 0.56 * px), light = uTown.x * (fine ? (0.10 + 1.25 * e * e) * uTown.z * (2.0 * iLamp.w - 1.0) : (0.05 + 1.55 * e * e * e * e) * (1.0 - 0.94 * uTown.z * min(2.0 * iLamp.w, 1.0))) * min(1.0, pow(r / R, 0.9) * 1.7) * (0.55 + 0.9 * iLamp.z) * (0.25 + 0.75 * smoothstep(0.10, 0.60, mu)) * smoothstep(0.02, 0.20, mu) * (1.0 - daylight(normalize(g))) * smoothstep(uTown.y, uTown.y + 0.15, 1.0 - iLamp.z * 0.85) * (gl_InstanceID < ${FEW} ? 1.0 : 1.0 - uTown.w);      // (under the airlines the faint half goes out: nobody misses it there)
  vec3 c = mix(vec3(1.0, 0.45, 0.11), vec3(1.0, 0.72, 0.36), clamp(iLamp.y * 0.3 + e * e * 0.7, 0.0, 1.0));
  if (light > 0.003) light *= planetClear(TURNED * normalize(g));
  if (uDay.x >= 0.0 && light > 0.003) { vec3 q = TURNED * normalize(g); q = LON0 * q; vec4 t = textureLod(tDays, q, 0.0); float s = uDay.x - (uDay.y > 0.5 ? t.g * 170.0 : t.r * 127.5), w = t.b * uDay.z * clamp(1.6 * flare(s) + 1.2 * ill(s) + 0.35 * smoothstep(0.0, 2.0, s), 0.0, 1.0); c = mix(c * (1.0 - 0.45 * uDay.z), uCar * 1.5 + 0.06, w); }
  vC = vec4(c * 1.35, light); vQ = position.xy * 2.1; P += (X * vQ.x + Y * vQ.y) * R + F * 0.0035; gl_Position = light < 0.003 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, `
varying vec2 vQ; varying vec4 vC;
void main() { float a = min(vC.w, 1.0) * exp(-dot(vQ, vQ) * 0.9) * uA; if (a < 0.004) discard; gl_FragColor = laid(vC.rgb * max(vC.w, 1.0), a); }`, 12, { uniforms: Object.assign({ uTown, tDays: v1(tDays) }, planet.under.uniforms) });
  };
  const lamps = (() => {
    const p = MODELS.arr('globe', 'lamp'), q = MODELS.arr('globe', 'glow'), LAMPS = p.length / 2, a = new Float32Array(4 * LAMPS), b = new Uint8Array(4 * LAMPS), [s0, w0, n0, e0] = M.box, D = WORLD.D, X = WORLD.X, Y = WORLD.Y, Z = WORLD.Z;
    for (let i = 0; i < LAMPS; i++) {
      const u = p[2 * i] / 65535, v = p[2 * i + 1] / 65535, la = (i < FARL ? u * 180 - 90 : s0 + (n0 - s0) * u) * D, lo = (i < FARL ? v * 360 - 180 : w0 + (e0 - w0) * v) * D, c = Math.cos(la), x = c * Math.cos(lo), y = c * Math.sin(lo), z = Math.sin(la), r = 1.0012 + Math.max(0, planet.height(la / D, lo / D)), away = Math.hypot(la / D - 48.2, (lo / D - 16.4) * .667) * 111, far = Math.hypot(la / D - ROLL.LA, (lo / D - ROLL.LO) * .743) * 111;
      a.set([(x * X[0] + y * X[1] + z * X[2]) * r, (x * Y[0] + y * Y[1] + z * Y[2]) * r, (x * Z[0] + y * Z[1] + z * Z[2]) * r, 0], 4 * i); b.set([q[2 * i], q[2 * i + 1], 256 * rnd(), i < FARL ? 255 * Math.max(near(away, 300, 480), near(far, 180, 320)) * .5 : 255 * (.5 + .5 * near(away, 330, 500))], 4 * i);
    }
    return lampsOf('lamps', uTown, a, b);
  })();
  // Chicago's streets, the first the film sees of the Earth: a mile apart, as the country there was laid out
  const streets = (() => {
    const p = MODELS.arr('globe', 'street'), q = MODELS.arr('globe', 'streetG'), n = p.length / 2, a = new Float32Array(4 * n), b = new Uint8Array(4 * n), { U, E, N } = HERE;
    for (let i = 0; i < n; i++) { const x = (p[2 * i] / 65535 * 2 - 1) * M.span / WORLD.R, y = (p[2 * i + 1] / 65535 * 2 - 1) * M.span / WORLD.R, l = 1.0012 / Math.hypot(1, x, y); for (let k = 0; k < 3; k++) a[4 * i + k] = (U[k] + E[k] * x + N[k] * y) * l; a[4 * i + 3] = 1; b.set([q[2 * i], q[2 * i + 1], 256 * rnd(), 255], 4 * i); }
    return lampsOf('streets', uTown1, a, b);
  })();

  // ---------------------------------------------------------------- the stars, very far off, still as the sun is; the sun itself as it comes round the edge
  const uSunV = v4(0, 0, -1, 0), uGlobe = v4(0, 0, 0, 1);
  const stars = (() => {
    const n = 1500, g = inst(...TRI, n), a = new Float32Array(4 * n), sr = K.rng(5); for (let i = 0; i < n; i++) { const z = 2 * sr() - 1, h = 6.2832 * sr(), c = Math.sqrt(1 - z * z); a.set([c * Math.cos(h), z, c * Math.sin(h), Math.pow(sr(), 3.2)], 4 * i); }
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(a, 4)); const e = mesh(g, 'stars', `
attribute vec4 iPos; varying vec2 vQ; varying vec4 vC;
void main() { vec4 c = projectionMatrix * (viewMatrix * vec4((modelMatrix * vec4(iPos.xyz * 90.0, 1.0)).xyz, 1.0)); float px = 1.0 / uPx, m = iPos.w; vQ = position.xy * 2.0; c.xy += vQ * (0.62 + 0.75 * m) * px * c.w * vec2(projectionMatrix[0][0] / projectionMatrix[1][1], 1.0); vC = vec4(mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.86, 0.70), fract(m * 91.0)), 0.10 + 0.75 * m); gl_Position = uAR > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : c; }`, `
varying vec2 vQ; varying vec4 vC; void main() { float a = vC.w * exp(-dot(vQ, vQ)) * uA; if (a < 0.004) discard; gl_FragColor = laid(vC.rgb, a); }`, 4); set.group.add(e); return e;
  })();
  const flash = (() => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const e = mesh(g, 'sun', `
varying vec2 vQ; varying vec2 vSee; varying highp vec3 vD; uniform vec4 uSunV, uGlobe;
void main() {
  vQ = position.xy; vec3 s = normalize(mat3(modelMatrix) * uSunV.xyz), X = normalize(cross(vec3(0.0, 1.0, 0.0), s)), Y = cross(s, X), C = uGlobe.xyz - cameraPosition; float d = length(C);
  float off = acos(clamp(dot(C / d, s), -1.0, 1.0)) - asin(min(uGlobe.w / d, 1.0)); vSee = vec2(smoothstep(-0.0035, 0.0045, off), smoothstep(-0.055, 0.004, off)) * uSunV.w * (1.0 - uAR);      // (how much of it the Earth's edge leaves, from where this eye is)
  vD = s * 60.0 + (X * position.x + Y * position.y) * 34.0;
  gl_Position = vSee.y < 0.002 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * vec4(mat3(viewMatrix) * vD, 1.0);
}`, `
varying vec2 vQ; varying vec2 vSee; varying highp vec3 vD; uniform highp vec4 uGlobe;
void main() {
  // its disc, a glare that thins out (a little of it before the disc itself is up), and the thin rays a small lens opening gives
  float q = length(vQ), f = clamp(1.0 - q, 0.0, 1.0), n = atan(vQ.y, vQ.x) + 0.2, ray = pow(abs(cos(n * 3.5)), 220.0), see = sqrt(vSee.x);
  float a = f * f * f * (0.10 * exp(-q * 8.0) * vSee.y * (0.4 + 0.6 * see) + 0.10 * exp(-q * 26.0) * vSee.y + (0.40 * exp(-q * 40.0) + ray * (0.42 * exp(-q * 26.0) + 0.03 * exp(-q * 9.0))) * vSee.x) + smoothstep(0.0105 * see, 0.0060 * see, q) * vSee.x;
  highp vec3 C = uGlobe.xyz - cameraPosition; highp float d = length(C); float off = length(cross(normalize(vD), C / d)) - uGlobe.w / d; a *= mix(0.30 * see, 1.0, smoothstep(-0.004, 0.012, off));      // (over the Earth itself little of the glare)
  a = min(a, 1.0) * uA; if (a < 0.0004) discard; float hot = exp(-q * 30.0); vec3 c = mix(vec3(0.86, 0.88, 1.0), vec3(1.0, 0.96, 0.90), smoothstep(0.02, 0.5, hot)) * (0.9 + 2.6 * hot);
  gl_FragColor = vec4((uFin > 0.5 ? curve(c) : c) * a, a * 0.6);
}`, 34, { uniforms: { uSunV, uGlobe } }); e.material.depthTest = false; set.group.add(e); return e;
  })();

  // ---------------------------------------------------------------- the airports: a triangle each
  const spots = mesh(inst(...TRI, N), 'airports', `
varying highp vec2 vQ; varying vec4 vI; varying vec3 vR; varying float vS2;
void main() {
  vec4 a0 = row(gl_InstanceID, 0), a1 = row(gl_InstanceID, 1), a2 = row(gl_InstanceID, 2); Port o = portOf(a0, a1, a2.y); float e = o.e, big = a2.x, s = uDay.x - came(a1), sick = step(0.0, uDay.x) * uDay.z;
  vec3 n, P = put(o.g, o.X, o.h, n), E = eyeL() - P; float d = length(E); vec3 F = E / d, X = normalize(cross(vec3(0.0, 1.0, 0.0), F)), Y = cross(F, X); float k = sizeL(), px = pixel(clipL(P)) / k;
  float dark = mix(1.0 - 0.96 * daylight(a0.xyz), 1.0, e), fl = sick * flare(s), il = sick * ill(s), up = step(0.001, sick) * step(0.0, s);
  // small lamps, the great airports larger; caught: a flare that settles, then a glow as wide as its share of the ill
  float move = 4.0 * e * (1.0 - e), core = (0.0019 + 0.0046 * big * big + 0.0020 * big) * mix(0.75, 1.15, e) / k, halo = (0.010 + 0.046 * big) * (0.55 * sqrt(il) + 0.95 * fl) / k;
  float rest = mix(0.42 * uNet.x * smoothstep(0.02, 0.35, big + 0.25 * a2.z), 0.80, e) * (1.0 + 0.4 * move) * (1.0 - 0.55 * sick * (1.0 - e));
  core *= 1.0 + 0.9 * fl + 0.35 * il; core = max(core, 0.85 * px);
  float R = max(core * 2.6, halo); vQ = position.xy * R / core; vI = vec4(mix(rest, 0.95, up) * dark, max(fl, 0.0) * dark, il * dark, core * core / max(halo * halo, 1e-9)); vI *= uNet.z * (1.0 - 0.9 * uNet.y);
  vR = mix(vec3(1.0, 0.76, 0.48), uCar * 1.25 + vec3(0.42, 0.26, 0.24) * (0.35 + fl), up);
  vS2 = e;
  P += (X * position.x + Y * position.y) * R + F * 0.004;
  gl_Position = a2.w < 0.5 || vI.x + vI.y + vI.z < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, `
varying highp vec2 vQ; varying vec4 vI; varying vec3 vR; varying float vS2;
void main() {
  float q = dot(vQ, vQ), a = vI.x * exp(-q * 1.1), h = q * vI.w, g = h < 1.0 ? (1.0 - h) * (1.0 - h) * (0.30 * exp(-h * 3.0) + 0.55 * exp(-h * 16.0)) * clamp(1.5 * vI.y + 0.8 * vI.z, 0.0, 1.0) : 0.0;
  vec3 c = mix(uCar * 1.15, vR * (1.0 + 1.1 * vI.y), a / max(a + g, 1e-3)); a = (1.0 - (1.0 - a) * (1.0 - g)) * uA; if (a < 0.004) discard;
  // (in a headset thousands of them crowd on a disc a hand wide: a deeper gold, laid on as it is, or their sum burnt out to white)
  if (uFin > 0.5) { c *= mix(vec3(1.0), vec3(0.60, 0.50, 0.34), vS2); a *= 1.0 - 0.25 * vS2; gl_FragColor = vec4(mix(curve(c) * a, curve(c * a), 0.65 - 0.45 * vS2), a); } else gl_FragColor = laid(c, a);
}`, 24);

  // ---------------------------------------------------------------- every frame
  const q = new THREE.Quaternion(), qi = new THREE.Quaternion(), sun = new THREE.Vector3(), sunV = new THREE.Vector3(), _s = new THREE.Vector3();
  const lonlat = d => { const { X, Y, Z } = WORLD, x = X[0] * d.x + Y[0] * d.y + Z[0] * d.z, y = X[1] * d.x + Y[1] * d.y + Z[1] * d.z, z = X[2] * d.x + Y[2] * d.y + Z[2] * d.z; sky.sun[0] = Math.asin(Math.max(-1, Math.min(1, z))) / WORLD.D; sky.sun[1] = Math.atan2(y, x) / WORLD.D; };
  // ---- the names: a few, each at its own airport or, on the flat maps, at the end of a thin leader in a quiet place: [airport, that place on the map of kilometres, on that of
  // days]: which way from Chicago (degrees from north), how far (radians along the ground; shares of DISC). A page writes a name to the right of its place: so none lies far to the left
  const now = { S: null, t: 0 }, _p = new THREE.Vector3(), _m = new THREE.Vector3(), anchors = { origin: [0, 0, 0] }, labels = [], RFD = A('RFD');
  const NAMES = { chicago: [ORD, [126, .66], [180, 0]], tokyo: [A('NRT'), [-56, 1.86], [-14, .615]], london: [A('LHR'), [21, .72], [37, .615]], rockford: [RFD, [208, 1.12], [-56, .615]], vienna: [VIE, [44, 1.19], [62, .47]] };
  // (on a page the names keep off the rings' kilometres, written towards the south-east: on a wide one, on a phone held upright, and on one held sideways, where all of them stand beside the small Earth)
  const AWAY = [{ chicago: [300, 1.0], rockford: [222, 1.5] }, { chicago: [285, 1.9] }, { chicago: [88, 3.5], tokyo: [38, 3.6], london: [62, 3.5] }], away = (c, km) => (XR.on ? km : AWAY[GL.wide && !GL.bare ? 0 : innerHeight < 500 && innerWidth > innerHeight ? 2 : 1][c] || km);
  const _r = [0, 0, 0, 0], { U: RU, E: RE, N: RN } = HERE, D1 = WORLD.D, uLead = v1(new Float32Array(8 * Object.keys(NAMES).length));
  // a place on the sheet, r from Chicago (an angle), that way (clockwise from north), into o, in the level's units; and what the page needs of it: view units
  const sheetAt = (r, a, h, o) => { ROLL.at(SHEET, r, _r); const s = Math.sin(a), c = Math.cos(a); for (let k = 0; k < 3; k++) { const e = RE[k] * s + RN[k] * c; o[k] = RU[k] * (1 + _r[1] + h * _r[2]) + e * (_r[0] + h * _r[3]); } return o; };
  const seen = (o, to) => { _p.set(o[0], o[1], o[2]).multiplyScalar(L.k).applyQuaternion(G.quaternion).add(G.position); to[0] = _p.x; to[1] = _p.y; to[2] = _p.z; return to; };
  const goneAt = (i, F) => { const x = s01(F * 1.75 - port[12 * i + 9] * .75); return x * x * x * (x * (6 * x - 15) + 10); };
  const faces1 = i => _m.set(dir[3 * i], dir[3 * i + 1], dir[3 * i + 2]).applyQuaternion(G.quaternion).z, DAY = Math.round(run.at[VIE]);
  // (a name of the flat maps comes as its airport is reached, and stays with it to its new distance; Vienna's comes for London's)
  const flatName = (c, i, S, at) => (c === 'vienna' ? sm(.1, .5, S.globe_one) * sm(.9, 1, S.globe_fold) : (c === 'chicago' ? sm(.7, 1, S.globe_flat) : at < MARK.back ? sm(run.at[i], run.at[i] + 2.5, S.globe_day) * sm(.9, 1, S.globe_flat) : at < MARK.front ? 1 : 1 - sm(run.at[i] + 6, run.at[i] + 13, S.globe_day)));
  const marks = Object.keys(NAMES).map((c, n) => {
    const [i, km, da] = NAMES[c], x = dir[3 * i], y = dir[3 * i + 1], z = dir[3 * i + 2], c0 = x * RU[0] + y * RU[1] + z * RU[2], e0 = x * RE[0] + y * RE[1] + z * RE[2], n0 = x * RN[0] + y * RN[1] + z * RN[2], r0 = Math.atan2(Math.hypot(e0, n0), c0), a0 = Math.atan2(e0, n0), P = [0, 0, 0], V = [0, 0, 0], T_ = uLead.value.subarray(8 * n, 8 * n + 8);
    anchors[c] = () => V; const day = c === 'vienna' ? DAY : Math.round(run.at[i]);
    labels.push({ text: () => [T('lbl.globe.' + (c === 'rockford' && now.S && now.S.globe_fold < .5 ? 'near' : c)), i !== ORD && now.S && now.S.globe_flat > .5 && (c !== 'vienna' || now.S.globe_day >= DAY) ? T('lbl.globe.day', day) : ''], at: c, cls: '', minor: c === 'rockford', alpha: S => {
      const at = S.trip_at || 0; if (S.globe_flat > .5) return flatName(c, i, S, at);
      return S.globe_flat > .01 ? 0 : sm(.25, .45, faces1(i)) * (i === ORD ? sm(-.2, .3, S.globe_day) * (1 - sm(16, 22, S.globe_day)) + sm(.5, .9, S.globe_one) * sm(6.55, 6.7, L.lw) * (1 - sm(.6, 1.1, at - MARK.snap)) : i === VIE ? sm(.5, .9, S.globe_one) * sm(5.75, 5.95, L.lw) * (1 - sm(.6, 1.1, at - MARK.snap)) : 0); } });
    return (S, at) => {
      if (S.globe_flat < .01) { P[0] = x * 1.01; P[1] = y * 1.01; P[2] = z * 1.01; seen(P, V); return; }
      const e = goneAt(i, S.globe_fold), far = r0 + (run.d[i] / FAR * DISC - r0) * e, m = sm(.25, 1, S.globe_fold), K0 = away(c, km), ra = K0[1] * (1 - m) + da[1] * DISC * m, aa = (K0[0] * (1 - m) + da[0] * m) * D1;
      sheetAt(far, a0, .02, P); T_[0] = P[0]; T_[1] = P[1]; T_[2] = P[2]; T_[3] = (c === 'rockford' && !GL.wide && !XR.on ? 0 : flatName(c, i, S, at)) * (Math.abs(ra - far) > .02 || Math.abs(aa - a0) > .02 ? 1 : 0); sheetAt(ra, aa, .06, P); T_[4] = P[0]; T_[5] = P[1]; T_[6] = P[2]; seen(P, V);
    };
  });
  const leaders = mesh(inst([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3], marks.length), 'leaders', `
uniform highp vec4 uLead[${2 * marks.length}]; varying vec3 vS;
void main() { vec4 a = uLead[2 * gl_InstanceID], b = uLead[2 * gl_InstanceID + 1]; vec3 P = mix(a.xyz, b.xyz, position.x), E = eyeL() - P, X = normalize(cross(b.xyz - a.xyz, E) + vec3(1e-7, 0.0, 0.0)); P += X * (position.y * 1.7 * pixel(clipL(P)) / sizeL()); vS = vec3(position.x, position.y * 1.7, a.w); gl_Position = a.w < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P); }`, `
varying vec3 vS; void main() { float a = 0.75 * vS.z * uA * exp(-vS.y * vS.y * 2.2) * mix(0.55, 1.0, vS.x); if (a < 0.004) discard; gl_FragColor = laid(vec3(0.74, 0.82, 0.95), a); }`, 26, { uniforms: { uLead } });
  const EVENING = new THREE.Vector3(-.47, -.20, -.86).normalize(), HOME = new THREE.Vector3(0, -Math.sin(16 * WORLD.D), -Math.cos(16 * WORLD.D));
  return Object.assign(set, { params: { globe_day: -1, globe_cut: 0, globe_flat: 0, globe_fold: 0, globe_net: 1, globe_one: 0, globe_plane: 0, globe_dawn: 0, trip_at: 0 }, mood: { top: '#020309', low: '#010205', pool: '#040811', size: 1.1, up: 0 }, stop: .001,
    update(S, t) {
      if (!L.put(S)) return; const at = S.trip_at || 0, fold = S.globe_fold, flat = S.globe_flat, k = L.k;
      q.copy(G.quaternion); qi.copy(q).invert();
      // the sun: this evening it stands still in the picture and the Earth turns under it; over Vienna it has just set, where the hall looks; at the end it waits behind the Earth and rises in the east once the link is cut
      sunV.copy(EVENING).applyQuaternion(qi); const home = sm(MARK.fly - 1.7, MARK.fly + 4.3, at); sun.copy(sunV).lerp(HOME, home).normalize();
      if (at > MARK.gate) { const w = S.globe_dawn, d = WORLD.dir(-22.5, 154 - 12 * Math.min(1, w / .4) - 92 * Math.max(0, (w - .4) / .6)); sun.set(d[0], d[1], d[2]); }
      sky.night = .9 - .62 * (at > MARK.gate ? sm(.40, .95, S.globe_dawn) : 0);
      uSunL.value.copy(sun); lonlat(sun);
      // the sheet: how it is bent, and that night has fallen all over it
      const eve = sm(0, .55, flat); uFlat.value.set(flat, 1 - Math.min(1, 4 * flat), eve, flat > 0 ? 1 : 0); if (flat > 0) ROLL.table(flat, SHEET); sky.flat = flat; sky.eve = eve; sky.sheet = SHEET; const come = at < MARK.wave ? sm(4.9, 5.5, L.lw) : 1; sky.up = (1 - sm(.04, .62, fold)) * come;      // (at the opening nothing lies over it as it comes: it comes up out of the dark)
      uTown.value.set(come * (1 - sm(.02, .55, fold)) * (1 - .35 * S.globe_net), sm(0, .6, fold), at < MARK.wave || at > MARK.gate ? 1 - sm(5.65, 6.1, L.lw) : 1 - sm(5.1, 5.6, L.lw), 0); sky.lamps = (1 - .85 * sm(.02, .55, fold)) * (at < MARK.wave ? 1 - .72 * uTown.value.z : 1); { const few = sm(.5, 1, S.globe_net) * sm(6.6, 6.75, L.lw); uTown.value.w = few; lamps.geometry.instanceCount = uTown.value.z > .01 ? lamps.geometry.userData.all : few > .999 ? FEW : FARL; } planet.update(sky, t);
      uDay.value.set(S.globe_day, S.globe_cut, at > MARK.gate ? 1 - s01(S.globe_one * 1.4) : at > MARK.fold ? sm(.55, 1, fold) : 1, sm(-1, 0, S.globe_day)); uFold.value.set(fold, (S.globe_day - LAG) / PACE / FAR, .16 * sm(.96, 1, fold) * s01(S.globe_day * .2), Math.min(1, .84 / k)); { const c = at - MARK.snap; uEnd.value.set(at > MARK.gate ? 1 : 0, c, t, .5 * sm(-3.6, 0, c - .0)); snap.visible = at > MARK.gate && c > -.17 && c < 2; } uNet.value.set(S.globe_net, S.globe_one, at > MARK.gate ? sm(6.03, 6.3, L.lw) : sm(5.75, 6.35, L.lw), S.globe_plane); uClock.value = t;
      lamps.visible = uTown.value.x > .01; uTown1.value.set(come, 0, uTown.value.z, 0); streets.visible = at < MARK.wave && uTown.value.z > .01; planes.visible = S.globe_net > .3 && flat < .4 && S.globe_one < .995 && uNet.value.z > .01; one.visible = S.globe_one > .01 && at < MARK.snap + 1.4; jet.visible = one.visible && at < MARK.gate; rings.visible = flat > .02; words.visible = flat > .7; stars.visible = L.lw > 5.6; for (const w of wires) { w.visible = S.globe_net > .01 && uNet.value.z > .01 && (S.globe_one < .995 || flat > 0); const n = w.geometry.userData; w.geometry.instanceCount = flat > .99 ? n.tree : n.all; } spots.visible = uNet.value.z > .01;
      { const a = sun, v = uSunV.value; _s.copy(a).applyQuaternion(q); v.set(_s.x, _s.y, _s.z, at > MARK.snap && _s.z < -.5 ? 1 : 0); flash.visible = v.w > 0; if (v.w > 0) { set.group.localToWorld(_s.copy(G.position)); uGlobe.value.set(_s.x, _s.y, _s.z, k * 1.004 * set.group.getWorldScale(_m).x); } }
      now.S = S; now.t = at; for (const m of marks) m(S, at); leaders.visible = flat > .5 && at < MARK.gate;
    }, anchors, labels, cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.globe.prep = ms => { const m = MODELS.prep('globe', ms); return PLANET.prep(ms) && m && FX.prep(); };
SETS.globe.even = ['globe_day'];   // (the outbreak's day runs at an even pace, not eased)
SETS.globe.world = { unit: WORLD.R, at: WORLD.C, lw: [9, 9, 5.4, 4.9] };
