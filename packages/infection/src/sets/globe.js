// The Earth at night, the airlines strung across it, an outbreak that runs along them, and the map that shows it for what it is (src/notes/globe.md).
//   globe_net   0 to 1  the routes light up, planes fly
//   globe_day   the outbreak's day (-1: none yet); globe_cut 1: the other run, with nine flights in ten cancelled (INF_DATA.fewer)
//   globe_fold  0 to 1  every airport leaves the globe and settles on a flat map about Chicago: its distance there is the effective distance; the Earth goes dark and sinks back
//   globe_one   0 to 1  one link stands out, Chicago to Vienna, all else steps back; globe_plane 0 to 1: how far along it its plane is
//   globe_dawn  0 to 1  the sun comes round
// All that moves is worked out in the vertex shaders, from one small texture (tPort: three numbers' rows an airport) and a few uniforms: no frame sends the card anything else.
SETS.globe = function (K) {
  const { THREE } = K, set = K.newSet('globe'), f = FX.of(set), M = MODELS.meta('globe'), W = SETS.globe.world, L = TRIP.level(set, W), { NET, A } = AIRNET, N = NET.N, G = L.g, U = FX.u, FACE = 10;
  const v1 = x => ({ value: x }), v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), s01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x), sm = (a, b, x) => { x = s01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  f.fog(60, .01);

  // ---------------------------------------------------------------- the outbreak, the airports' texture
  const run = INF_DATA.outbreak(), less = INF_DATA.fewer(), { ORD, VIE } = INF_DATA, FAR = 25, NEVER = 900, days = x => (isFinite(x) ? x : NEVER);
  // how the ring runs: day = lag + pace * effective distance, the straight line through every airport's own
  const line = r => { let n = 0, x = 0, y = 0, xx = 0, xy = 0; for (let i = 0; i < N; i++) { if (i === r.from || !isFinite(r.at[i]) || !isFinite(r.d[i])) continue; n++; x += r.d[i]; y += r.at[i]; xx += r.d[i] * r.d[i]; xy += r.d[i] * r.at[i]; } const b = (n * xy - x * y) / (n * xx - x * x); return [(y - b * x) / n, b]; };
  const [LAG, PACE] = line(run), TW = 96, TH = Math.ceil(3 * N / TW), port = new Float32Array(4 * TW * TH), rnd = K.rng(11), dir = new Float32Array(3 * N), big = new Float32Array(N);
  let most = 0; for (let i = 0; i < N; i++) most = Math.max(most, NET.deg[i]);
  for (let i = 0; i < N; i++) {
    const g = WORLD.dir(NET.lat[i], NET.lon[i]), on = isFinite(run.d[i]) ? 1 : 0; dir.set(g, 3 * i); big[i] = Math.sqrt(NET.deg[i] / most);
    port.set([g[0], g[1], g[2], 1.004], 12 * i); port.set([on ? run.d[i] / FAR : 1.2, run.ang[i], days(run.at[i]), days(less.at[i])], 12 * i + 4);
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
  const uDay = v4(-1, 0, 1, 1), uFold = v4(0, 0, 0, 0), uNet = v4(0, 0, 0, 0), uEC = v3(), uER = v1(new THREE.Matrix3()), uDX = v3(), uDY = v3(), uDZ = v3(), uDC = v3(), uSunL = v3(0, 0, -1), uClock = v1(0), uCar = v3(...CARRY);
  // uDay: the day, which run, how much of it shows; uFold: how far the map is unfolded, the wave's own place on it, how high it lifts, how much nearer than the whole globe we are; uNet: the routes, the one link, what of the airports a near view leaves, the plane's place
  const SICK = `
// the light of a place so many days after the first case came: a flare as it is caught, then a glow that follows the share of its people who are ill (sets/epi.js: the same curve everywhere)
float flare(float s) { return s < 0.0 ? 0.0 : smoothstep(0.0, 0.5, s) * exp(-s * 0.42); }
float ill(float s) { return s < 0.0 ? 0.0 : 0.30 * smoothstep(0.0, 3.0, s) * smoothstep(75.0, 40.0, s) + 0.70 * exp(-(s - 38.0) * (s - 38.0) / 260.0); }
`;
  const uTown = v4(1, 0, 0, 0), holder = new THREE.Group(), turn = new THREE.Group(); G.add(holder); holder.add(turn);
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
  const uni = Object.assign({ tPort: v1(tPort), uDay, uFold, uNet, uEC, uER, uDX, uDY, uDZ, uDC, uSunL, uClock, uCar }, { uA: set.uA, uFin: U.uFin, uAR: U.uAR, uPx: K.U.uPx, uMelt: f.uMelt });
  const HEAD = `
uniform highp sampler2D tPort; uniform highp vec4 uDay, uFold, uNet; uniform highp vec3 uEC, uDX, uDY, uDZ, uDC, uSunL, uCar; uniform highp mat3 uER; uniform highp float uClock, uA, uFin, uAR, uPx, uMelt;
${SICK}
vec4 row(int i, int k) { int n = 3 * i + k; return texelFetch(tPort, ivec2(n % ${TW}, n / ${TW}), 0); }
float came(vec4 r1) { return uDay.y > 0.5 ? r1.w : r1.z; }
// how far on its way to the map an airport is that waits so long
float gone(float wait) { float x = clamp(uFold.x * 1.75 - wait * 0.75, 0.0, 1.0); return x * x * x * (x * (6.0 * x - 15.0) + 10.0); }
// the ring's own place on the map now; and how the map lifts as it goes through
float ripple(float r) { float q = (r - uFold.y) / 0.045; return uFold.z * exp(-q * q); }
vec3 onMap(float r, float a) { return uDC + (uDX * sin(a) + uDY * cos(a)) * r + uDZ * ripple(r); }
vec3 onEarth(vec3 g) { return uEC + uER * g; }
// from the one to the other: up off the ground, round the Earth's edge if it stands behind it, then down on to the map
vec3 between(vec3 g, vec3 m, float e) {
  if (e <= 0.0) return g; if (e >= 1.0) return m;
  vec3 h = g - uEC; float z = dot(h, uDZ); vec3 s = h - uDZ * z; float l = max(length(s), 1e-3);
  vec3 c = uEC + s / l * max(l, 1.42 - 0.9 * max(z, 0.0)) + uDZ * (0.62 + 0.45 * max(z, 0.0));
  return mix(mix(g, c, e), mix(c, m, e), e);
}
vec3 eyeL() { return (cameraPosition - modelMatrix[3].xyz) * mat3(modelMatrix) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz); }
vec4 clipL(vec3 p) { return projectionMatrix * (modelViewMatrix * vec4(p, 1.0)); }
float pixel(vec4 c) { return max(c.w, 0.01) / (uPx * projectionMatrix[1][1]); }      // (one pixel's width there, in the world)
float sizeL() { return length(modelMatrix[0].xyz); }
float daylight(vec3 g) { return smoothstep(-0.13, 0.10, dot(g, uSunL)); }
// a place on a route. Over the Earth: the great circle, and up off it in between; on the map: out along its branch and round to its place
struct Way { vec3 ga, gb, A, B; vec4 a1, b1; float ea, eb, th, sn, lift; };
Way wayOf(int ia, int ib, float th, float lift) {
  Way w; vec4 a0 = row(ia, 0), b0 = row(ib, 0); w.a1 = row(ia, 1); w.b1 = row(ib, 1); w.ea = gone(row(ia, 2).y); w.eb = gone(row(ib, 2).y); w.th = th; w.sn = max(sin(th), 1e-4); w.lift = lift;
  w.ga = a0.xyz * a0.w; w.gb = b0.xyz * b0.w; w.A = between(onEarth(w.ga), onMap(w.a1.x, w.a1.y), w.ea); w.B = between(onEarth(w.gb), onMap(w.b1.x, w.b1.y), w.eb); return w;
}
vec3 on(Way w, float s) {
  float em = mix(w.ea, w.eb, s); vec3 P = mix(w.A, w.B, s);
  if (em < 1.0) { float u = 4.0 * s * (1.0 - s); vec3 g = (sin((1.0 - s) * w.th) * w.ga + sin(s * w.th) * w.gb) / w.sn * (1.0 + w.lift * u * (0.55 + 0.45 * u)); P += (uER * (g - mix(w.ga, w.gb, s))) * ((1.0 - em) * (1.0 - em)); }
  if (em > 0.0) { float aa = w.a1.x < 0.001 ? w.b1.y : w.a1.y, q = s * s * (3.0 - 2.0 * s); P += (onMap(mix(w.a1.x, w.b1.x, s), mix(aa, w.b1.y, q)) - mix(onMap(w.a1.x, aa), onMap(w.b1.x, w.b1.y), s)) * (em * em); }
  if (em > 0.0 && em < 1.0) { vec3 h = P - uEC; float l = length(h); if (l < 1.006) P = uEC + h * (1.006 / max(l, 0.05)); }      // (never through the Earth)
  return P;
}
`;
  const FHEAD = `uniform highp float uFin, uAR, uA, uClock; uniform highp vec3 uCar;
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
  const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dir[3 * a] * dir[3 * b] + dir[3 * a + 1] * dir[3 * b + 1] + dir[3 * a + 2] * dir[3 * b + 2]))), way = [];
  for (const i of run.order) if (run.up[i] >= 0) way.push([run.up[i], i, 1]);
  const REST = 950, others = []; for (let e = 0; e < NET.E; e++) { const u = NET.eu[e], v = NET.ev[e]; if (!treeOf.has(Math.min(u, v) * 4096 + Math.max(u, v))) others.push([u, v, NET.deg[u] * NET.deg[v] * (.6 + .8 * rnd())]); }
  others.sort((a, b) => b[2] - a[2]); for (let k = 0; k < REST; k++) way.push([others[k][0], others[k][1], 0]);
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
  int ia = int(iWay.x), ib = int(iWay.y); vec4 a2 = row(ia, 2), b2 = row(ib, 2);
  float s = position.x, tree = iWay.z, th = iMore.x; Way w = wayOf(ia, ib, th, iMore.y); vec4 a1 = w.a1, b1 = w.b1;
  vec3 P = on(w, s), P1 = on(w, min(s + 0.015, 1.0)), P0 = on(w, max(s - 0.015, 0.0));
  vec3 E = eyeL() - P, T = P1 - P0; float d = length(E); vec3 X = normalize(cross(T, E) + vec3(1e-7, 0.0, 0.0)); vec4 c = clipL(P);
  float px = pixel(c) / sizeL(), e2 = max(w.ea, w.eb), day = came(b1), left = max(came(a1), day - mix(min(6.0, 2.0 + 5.0 * th), ${(PACE * FAR).toFixed(2)} * max(b1.x - a1.x, 0.02), e2)), sick = tree * step(0.0, uDay.x) * uDay.z;
  // the stowaway on its way along it: where its head is, and what is left behind it
  float head = (uDay.x - left) / max(day - left, 0.5), run = sick * step(0.0, head) * smoothstep(1.35, 1.0, head) * mix(0.30 + 0.60 * smoothstep(0.08, 0.35, b2.x), 0.34 + 0.3 * b2.x, e2) * (1.0 - 0.62 * uDay.y), past = sick * smoothstep(1.0, 1.08, head) * exp(-max(uDay.x - day, 0.0) * mix(0.22, 0.20, e2));
  vec3 g = normalize(mix(w.ga, w.gb, s)); float flat1 = 1.0 - e2;
  float grow = clamp(uNet.x * 1.6 - iMore.w * 0.6, 0.0, 1.0), warm = iWay.w * mix(1.0, tree, smoothstep(0.0, 0.25, e2)) * grow;
  warm *= mix(1.0, 1.0 - 0.94 * daylight(g), flat1) * mix(1.0, 0.34, uDay.z * step(0.0, uDay.x) * flat1) * uNet.z * (1.0 - 0.92 * uNet.y) * (iMore.z < 0.12 ? 1.0 : 1.0 - smoothstep(iMore.z * 0.8, iMore.z * 0.8 + 0.2, uDay.y));      // (nine flights in ten cancelled: one route after another goes out)
  warm = mix(warm, 0.030 * tree * uNet.z * (0.5 + 1.1 * b2.x) * (1.0 - 0.75 * uNet.y), e2 * e2);
  vL = vec4(warm, run, past * mix(0.17, 0.13, e2) * (1.0 - 0.62 * uDay.y), head); vS = vec4(s, position.y, grow, mix(0.9, 0.35, e2)); 
  float wide = mix(1.0, 2.0, step(0.001, run)); vT = vec3(wide, d * th / px, 0.0);
  vC = mix(vec3(1.0, 0.66, 0.34), vec3(0.50, 0.62, 0.95), e2); warm *= mix(0.16 + 0.84 * smoothstep(0.0, 0.60, dot(g, E) / d), 1.0, e2);
  float len = mix(th, length(w.B - w.A), e2); vT.y = len / px;      // (its length in pixels: the head is round, whatever the route's length)
  P += X * (position.y * (wide + 1.0) * px);
  gl_Position = warm + run + past < 0.002 || a2.w * b2.w < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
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
  al *= uA; if (al < 0.003) discard; gl_FragColor = shone(c, al, mix(0.36, 1.0, clamp(1.6 * max(p, t), 0.0, 1.0)));
}`;
  const LOTS = [[.12, 2], [.25, 4], [.8, 10], [9, 22]], lists = LOTS.map(() => []); for (const w of way) lists[LOTS.findIndex(l => w.th < l[0])].push(w);
  const liftOf = th => .004 + .060 * th * Math.min(1, .35 + th * .5) / (1 + .28 * th);
  const wires = lists.map((l, k) => {
    const [P, X] = strip(LOTS[k][1]), g = inst(P, X, l.length), a = new Float32Array(4 * l.length), b = new Float32Array(4 * l.length);
    l.forEach((w, i) => { const flip = !w[2] && big[w[0]] < big[w[1]], u = flip ? w[1] : w[0], v = flip ? w[0] : w[1], light = (w[2] ? .085 : .155) * Math.min(1, 3.2 / Math.pow(w.load, .7)) * (.45 + .75 * Math.sqrt(big[u] * big[v])) * (w.th < .12 ? .7 : 1); a.set([u, v, w[2], light], 4 * i); b.set([w.th, liftOf(w.th), rnd(), Math.min(1, .5 * (1 - big[u]) + .5 * rnd())], 4 * i); });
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
  Way w = wayOf(int(iWay.x), int(iWay.y), iMore.x, iMore.y); float x = fract(iWay.z + uClock * iWay.w / 1.12) * 1.12, tail = min(0.034 * uFold.w / iMore.x, 0.5), s = clamp(x - tail * (1.0 - position.x), 0.0, 1.0), e = max(w.ea, w.eb);
  vec3 P = on(w, s), P1 = on(w, min(s + 0.01, 1.0)), P0 = on(w, max(s - 0.01, 0.0)), E = eyeL() - P, X = normalize(cross(P1 - P0, E) + vec3(1e-7, 0.0, 0.0)); float px = pixel(clipL(P)) / sizeL();
  float light = smoothstep(0.0, 0.05, x) * (1.0 - smoothstep(1.0, 1.05, x)) * iMore.w * (1.0 - smoothstep(0.0, 0.2, e)) * smoothstep(0.35, 0.9, uNet.x - 0.35 * iMore.z) * uNet.z * (1.0 - uNet.y) * mix(1.0, 0.25, daylight(normalize(P - uEC))) * (1.0 - step(0.12, iMore.z) * uDay.y);
  vS = vec4(position.x, position.y, light, 0.0); P += X * (position.y * 2.6 * px); gl_Position = light < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, `
varying vec4 vS;
void main() { float q = vS.y * vS.y * 6.76, h = (1.0 - vS.x) * 11.0, a = vS.z * uA * (0.95 * exp(-q * 0.75 - h * h * 0.55) + 0.20 * vS.x * vS.x * vS.x * exp(-q * 1.2)); if (a < 0.004) discard; gl_FragColor = laid(vec3(1.5, 1.32, 1.08), a); }`, 22);
  })();

  // ---------------------------------------------------------------- the one link, and the airliner on it
  const TWO = [ORD, VIE], thOne = angle(ORD, VIE);
  const one = (() => {
    const g = inst(...strip(110), 1); g.setAttribute('iWay', new THREE.InstancedBufferAttribute(new Float32Array([ORD, VIE, 1, 1]), 4)); g.setAttribute('iMore', new THREE.InstancedBufferAttribute(new Float32Array([thOne, liftOf(thOne) * .8, 0, 0]), 4));
    return mesh(g, 'one', `
attribute vec4 iWay, iMore; varying highp vec4 vS;
void main() {
  Way w = wayOf(int(iWay.x), int(iWay.y), iMore.x, iMore.y); float s = position.x; vec3 P = on(w, s), P1 = on(w, min(s + 0.006, 1.0)), P0 = on(w, max(s - 0.006, 0.0)), E = eyeL() - P, X = normalize(cross(P1 - P0, E) + vec3(1e-7, 0.0, 0.0)); float px = pixel(clipL(P)) / sizeL();
  vS = vec4(s, position.y, uNet.y, uNet.w); P += X * (position.y * 5.0 * px); gl_Position = clipL(P);
}`, `
varying highp vec4 vS;
void main() { float x = vS.y * 5.0, b = vS.w - vS.x, been = smoothstep(-0.002, 0.004, b), a = vS.z * uA * (exp(-x * x * 0.75) * mix(0.22, 0.45 + 0.5 * exp(-b * 9.0), been) + exp(-x * x * 0.10) * 0.16 * been); if (a < 0.004) discard; gl_FragColor = laid(mix(vec3(1.0, 0.78, 0.6), uCar * 1.5 + 0.12, been), a); }`, 30);
  })();
  const jet = (() => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(MODELS.arr('globe', 'jet'), 3)); g.setAttribute('aN', new THREE.BufferAttribute(MODELS.arr('globe', 'jetN'), 4)); g.setIndex(new THREE.BufferAttribute(MODELS.arr('globe', 'jetX'), 1));
    const e = mesh(g, 'airliner', `
attribute vec4 aN; varying vec3 vN, vE, vP, vSu; varying float vK;
void main() {
  Way w = wayOf(${ORD}, ${VIE}, ${thOne.toFixed(5)}, ${(liftOf(thOne) * .8).toFixed(5)}); float s = uNet.w; vec3 P = on(w, s), P1 = on(w, min(s + 0.004, 1.0)), P0 = on(w, max(s - 0.004, 0.0));
  vec3 F = normalize(P1 - P0), U0 = normalize(mix(normalize(P - uEC), normalize(uDZ), max(w.ea, w.eb))), R = normalize(cross(F, U0)), U1 = cross(R, F); float k = 0.085 / sizeL();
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

  // ---------------------------------------------------------------- the map's rings: the same number of steps from Chicago all round; and the front of the wave
  const rings = (() => {
    const g = inst(...strip(150), 5), a = new Float32Array(20); for (let i = 0; i < 5; i++) a.set([(i + 1) / 5, i, 0, 0], 4 * i); g.setAttribute('iRing', new THREE.InstancedBufferAttribute(a, 4));
    return mesh(g, 'rings', `
attribute vec4 iRing; varying vec3 vS;
void main() {
  bool front = iRing.y > 3.5; float r = front ? uFold.y : iRing.x, a = position.x * 6.2831853; vec3 P = onMap(r, a); float px = pixel(clipL(P)) / sizeL(), w = front ? max(0.13 * length(uDX), 2.0 * px) : 1.6 * px;
  P += normalize(uDX * sin(a) + uDY * cos(a)) * (position.y * w); float show = smoothstep(0.90, 1.0, uFold.x) * (1.0 - 0.7 * uNet.y);
  vS = vec3(front ? 1.0 : 0.0, position.y, front ? show * smoothstep(0.03, 0.12, r) * smoothstep(1.12, 0.85, r) * step(0.0, uDay.x) : show); gl_Position = vS.z < 0.002 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, `
varying vec3 vS;
void main() { float y = vS.y; float a = vS.x > 0.5 ? (y > 0.0 ? 0.09 * exp(-y * y * 900.0) : 0.09 * exp(y * 4.0)) * (1.0 - y * y) : 0.085 * exp(-y * y * 3.2); a *= vS.z * uA; if (a < 0.002) discard; gl_FragColor = laid(vS.x > 0.5 ? uCar * 1.1 : vec3(0.42, 0.55, 0.85), a); }`, 18);
  })();

  // ---------------------------------------------------------------- the towns: sharp points over the planet's own soft glow, so a coast is a string of lamps
  const FARL = M.lamps, FEW = 17000, lamps = (() => {      // (the first FARL over the whole Earth; the rest, far finer, lie round Vienna and take over there as we come near)
    const p = MODELS.arr('globe', 'lamp'), q = MODELS.arr('globe', 'glow'), LAMPS = p.length / 2, g = inst(...TRI, LAMPS), a = new Float32Array(4 * LAMPS), b = new Uint8Array(4 * LAMPS), [s0, w0, n0, e0] = M.box, D = WORLD.D, X = WORLD.X, Y = WORLD.Y, Z = WORLD.Z;
    for (let i = 0; i < LAMPS; i++) {
      const u = p[2 * i] / 65535, v = p[2 * i + 1] / 65535, la = (i < FARL ? u * 180 - 90 : s0 + (n0 - s0) * u) * D, lo = (i < FARL ? v * 360 - 180 : w0 + (e0 - w0) * v) * D, c = Math.cos(la), x = c * Math.cos(lo), y = c * Math.sin(lo), z = Math.sin(la), r = 1.0012 + Math.max(0, planet.height(la / D, lo / D)), away = Math.hypot(la / D - 48.2, (lo / D - 16.4) * .667) * 111;
      a.set([(x * X[0] + y * X[1] + z * X[2]) * r, (x * Y[0] + y * Y[1] + z * Y[2]) * r, (x * Z[0] + y * Z[1] + z * Z[2]) * r, 0], 4 * i); b.set([q[2 * i], q[2 * i + 1], 256 * rnd(), i < FARL ? 255 * (1 - sm(300, 480, away)) * .5 : 255 * (.5 + .5 * (1 - sm(330, 500, away)))], 4 * i);
    }
    g.userData = { all: LAMPS }; g.setAttribute('iPos', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iLamp', new THREE.InstancedBufferAttribute(b, 4, true));
    return mesh(g, 'lamps', `
attribute vec4 iPos, iLamp; varying vec2 vQ; varying vec4 vC; uniform vec4 uTown; uniform samplerCube tDays; ${planet.under.head}${FRAMES}void main() {
  vec3 g = iPos.xyz, P = onEarth(g), E = eyeL() - P; float d = length(E); vec3 F = E / d, X = normalize(cross(vec3(0.0, 1.0, 0.0), F)), Y = cross(F, X); float k = sizeL(), px = pixel(clipL(P)) / k, mu = dot(normalize(P - uEC), F), e = iLamp.x;
  bool fine = iLamp.w > 0.501; float r = min(fine ? 0.00016 + 0.00022 * e : 0.00062 + 0.0011 * e * e, 0.0085 / k), R = max(r, 0.56 * px), light = uTown.x * (fine ? (0.10 + 1.25 * e * e) * uTown.z * (2.0 * iLamp.w - 1.0) : (0.05 + 1.55 * e * e * e * e) * (1.0 - 0.94 * uTown.z * min(2.0 * iLamp.w, 1.0))) * min(1.0, pow(r / R, 0.9) * 1.7) * (0.55 + 0.9 * iLamp.z) * (0.25 + 0.75 * smoothstep(0.10, 0.60, mu)) * smoothstep(0.02, 0.20, mu) * (1.0 - daylight(normalize(g))) * smoothstep(uTown.y, uTown.y + 0.15, 1.0 - iLamp.z * 0.85) * (gl_InstanceID < ${FEW} ? 1.0 : 1.0 - uTown.w);      // (under the airlines the faint half goes out: nobody misses it there)
  vec3 c = mix(vec3(1.0, 0.45, 0.11), vec3(1.0, 0.72, 0.36), clamp(iLamp.y * 0.3 + e * e * 0.7, 0.0, 1.0));
  if (light > 0.003) light *= planetClear(TURNED * normalize(g));
  if (uDay.x >= 0.0 && light > 0.003) { vec3 q = TURNED * normalize(g); q = LON0 * q; vec4 t = textureLod(tDays, q, 0.0); float s = uDay.x - (uDay.y > 0.5 ? t.g * 170.0 : t.r * 127.5), w = t.b * uDay.z * clamp(1.6 * flare(s) + 1.2 * ill(s) + 0.35 * smoothstep(0.0, 2.0, s), 0.0, 1.0); c = mix(c * (1.0 - 0.45 * uDay.z), uCar * 1.5 + 0.06, w); }
  vC = vec4(c * 1.35, light); vQ = position.xy * 2.1; P += (X * vQ.x + Y * vQ.y) * R + F * 0.0035; gl_Position = light < 0.003 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, `
varying vec2 vQ; varying vec4 vC;
void main() { float a = min(vC.w, 1.0) * exp(-dot(vQ, vQ) * 0.9) * uA; if (a < 0.004) discard; gl_FragColor = laid(vC.rgb * max(vC.w, 1.0), a); }`, 12, { uniforms: Object.assign({ uTown, tDays: v1(tDays) }, planet.under.uniforms) });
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
varying highp vec2 vQ; varying vec4 vI; varying vec3 vR;
void main() {
  vec4 a0 = row(gl_InstanceID, 0), a1 = row(gl_InstanceID, 1), a2 = row(gl_InstanceID, 2); float e = gone(a2.y), big = a2.x, s = uDay.x - came(a1), sick = step(0.0, uDay.x) * uDay.z;
  vec3 P = between(onEarth(a0.xyz * a0.w), onMap(a1.x, a1.y), e), E = eyeL() - P; float d = length(E); vec3 F = E / d, X = normalize(cross(vec3(0.0, 1.0, 0.0), F)), Y = cross(F, X); float k = sizeL(), px = pixel(clipL(P)) / k;
  float dark = mix(1.0 - 0.96 * daylight(a0.xyz), 1.0, e), fl = sick * flare(s), il = sick * ill(s), up = step(0.001, sick) * step(0.0, s);
  // small lamps, the great airports larger; caught: a flare that settles, then a glow as wide as its share of the ill
  float move = 4.0 * e * (1.0 - e), core = (0.0019 + 0.0046 * big * big + 0.0020 * big) * mix(0.75, 1.15, e) / k, halo = (0.010 + 0.046 * big) * (0.55 * sqrt(il) + 0.95 * fl) / k;
  float rest = mix(0.42 * uNet.x * smoothstep(0.02, 0.35, big + 0.25 * a2.z), 0.80, e) * (1.0 + 0.4 * move) * (1.0 - 0.55 * sick * (1.0 - e));
  core *= 1.0 + 0.9 * fl + 0.35 * il; core = max(core, 0.85 * px);
  float R = max(core * 2.6, halo); vQ = position.xy * R / core; vI = vec4(mix(rest, 0.95, up) * dark, max(fl, 0.0) * dark, il * dark, core * core / max(halo * halo, 1e-9)); vI *= uNet.z * (1.0 - 0.9 * uNet.y);
  vR = mix(vec3(1.0, 0.76, 0.48), uCar * 1.25 + vec3(0.42, 0.26, 0.24) * (0.35 + fl), up);
  P += (X * position.x + Y * position.y) * R + F * 0.004;
  gl_Position = a2.w < 0.5 || vI.x + vI.y + vI.z < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : clipL(P);
}`, `
varying highp vec2 vQ; varying vec4 vI; varying vec3 vR;
void main() {
  float q = dot(vQ, vQ), a = vI.x * exp(-q * 1.1), h = q * vI.w, g = h < 1.0 ? (1.0 - h) * (1.0 - h) * (0.30 * exp(-h * 3.0) + 0.55 * exp(-h * 16.0)) * clamp(1.5 * vI.y + 0.8 * vI.z, 0.0, 1.0) : 0.0;
  vec3 c = mix(uCar * 1.15, vR * (1.0 + 1.1 * vI.y), a / max(a + g, 1e-3)); a = (1.0 - (1.0 - a) * (1.0 - g)) * uA; if (a < 0.004) discard; gl_FragColor = laid(c, a);
}`, 24);

  // ---------------------------------------------------------------- every frame
  const q = new THREE.Quaternion(), qi = new THREE.Quaternion(), ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3(), sun = new THREE.Vector3(), sunV = new THREE.Vector3(), tq = new THREE.Quaternion(), _s = new THREE.Vector3(), ONEX = new THREE.Vector3(1, 0, 0);
  const lonlat = d => { const { X, Y, Z } = WORLD, x = X[0] * d.x + Y[0] * d.y + Z[0] * d.z, y = X[1] * d.x + Y[1] * d.y + Z[1] * d.z, z = X[2] * d.x + Y[2] * d.y + Z[2] * d.z; sky.sun[0] = Math.asin(Math.max(-1, Math.min(1, z))) / WORLD.D; sky.sun[1] = Math.atan2(y, x) / WORLD.D; };
  // ---- the names: seven, each at its own airport, on the globe and on the map
  const now = { S: null, t: 0 }, _p = new THREE.Vector3(), _m = new THREE.Vector3(), anchors = { origin: [0, 0, 0] }, labels = [];
  const spotOf = i => { const S = now.S; if (!S) return [0, 0, 0]; if (S.globe_fold > .5) { const r = run.d[i] / FAR, a = run.ang[i]; _p.copy(uDC.value).addScaledVector(uDX.value, r * Math.sin(a)).addScaledVector(uDY.value, r * Math.cos(a)); } else _p.set(dir[3 * i], dir[3 * i + 1], dir[3 * i + 2]).multiplyScalar(1.01).add(uEC.value); _p.multiplyScalar(L.k).applyQuaternion(G.quaternion).add(G.position); return [_p.x, _p.y, _p.z]; };
  const faces1 = i => _m.set(dir[3 * i], dir[3 * i + 1], dir[3 * i + 2]).applyQuaternion(G.quaternion).z, onMap1 = S => sm(.985, 1, S.globe_fold);
  const CITY = { chicago: ORD, vienna: VIE, london: A('LHR'), dubai: A('DXB'), tokyo: A('NRT'), sydney: A('SYD'), saopaulo: A('GRU') }, DAY = Math.round(run.at[VIE]);
  for (const c of Object.keys(CITY)) {
    const i = CITY[c]; anchors[c] = () => spotOf(i);
    labels.push({ text: () => [T('lbl.globe.' + c), c === 'vienna' && now.S && now.S.globe_day >= DAY && now.t < MARK.gate ? T('lbl.globe.day', DAY) : ''], at: c, cls: '', minor: !(i === ORD || i === VIE), alpha: S => { const at = S.trip_at || 0; if (at > MARK.gate) return 0;
      const map = onMap1(S) * (i === ORD || i === VIE ? 1 : 1 - sm(.1, .5, S.globe_one)), ball = S.globe_fold > .01 ? 0 : sm(.25, .45, faces1(i)) * (i === ORD ? sm(-.2, .3, S.globe_day) * (1 - sm(16, 22, S.globe_day)) + sm(.5, .9, S.globe_one) * sm(6.55, 6.75, L.lw) : i === VIE ? sm(.5, .9, S.globe_one) * sm(5.75, 5.95, L.lw) : 0); return Math.max(map, ball); } });
  }
  const DISC = 1.10, EVENING = new THREE.Vector3(-.47, -.20, -.86).normalize(), HOME = new THREE.Vector3(0, -Math.sin(16 * WORLD.D), -Math.cos(16 * WORLD.D));
  return Object.assign(set, { params: { globe_day: -1, globe_cut: 0, globe_fold: 0, globe_net: 1, globe_one: 0, globe_plane: 0, globe_dawn: 0, trip_at: 0 }, mood: { top: '#020309', low: '#010205', pool: '#040811', size: 1.1, up: 0 }, stop: .001,
    update(S, t) {
      if (!L.put(S)) return; const at = S.trip_at || 0, fold = S.globe_fold, k = L.k;
      q.copy(G.quaternion); qi.copy(q).invert(); ex.set(1, 0, 0).applyQuaternion(qi); ey.set(0, 1, 0).applyQuaternion(qi); ez.set(0, 0, 1).applyQuaternion(qi);
      // the sun: this evening it stands still in the picture and the Earth turns under it; over Vienna it has just set, where the hall looks; at the end it comes round from the east
      sunV.copy(EVENING).applyQuaternion(qi); const home = sm(MARK.fly - 1.7, MARK.fly + 4.3, at); sun.copy(sunV).lerp(HOME, home).normalize();
      if (at > MARK.gate) { const w = S.globe_dawn, d = WORLD.dir(-22.5, 186 - 109 * w); sun.set(d[0], d[1], d[2]); }
      sky.night = .9 - .62 * (at > MARK.gate ? sm(.40, .95, S.globe_dawn) : 0);
      uSunL.value.copy(sun); lonlat(sun);
      // the map, face on to you, leaning back a little; the Earth sinks away behind it, its lamps gone out
      const tilt = -.42; tq.setFromAxisAngle(ONEX, tilt); uDX.value.copy(ex).multiplyScalar(DISC / k); uDY.value.copy(ey).multiplyScalar(Math.cos(tilt)).addScaledVector(ez, Math.sin(tilt)).multiplyScalar(DISC / k); uDZ.value.copy(ez).multiplyScalar(Math.cos(tilt)).addScaledVector(ey, -Math.sin(tilt)).multiplyScalar(DISC / k); uDC.value.copy(ez).multiplyScalar(.05 / k);
      const sink = sm(.36, 1, fold); holder.position.copy(ez).multiplyScalar(-7.5 * sink / k).addScaledVector(ey, -2.45 * sink / k).addScaledVector(ex, -2.75 * sink / k); uEC.value.copy(holder.position); uER.value.identity(); TWO.length = 2;
      sky.lamps = 1 - .85 * sm(.05, .7, fold); uTown.value.set((1 - sm(.05, .75, fold)) * (1 - .35 * S.globe_net), sm(0, .8, fold), 1 - sm(6.0, 6.45, L.lw), 0); { const few = sm(.5, 1, S.globe_net) * sm(6.6, 6.75, L.lw); uTown.value.w = few; lamps.geometry.instanceCount = uTown.value.z > .01 ? lamps.geometry.userData.all : few > .999 ? FEW : FARL; } sky.dim = .5 * sm(.3, 1, fold); planet.update(sky, t);
      uDay.value.set(S.globe_day, S.globe_cut, at > MARK.gate ? 1 - sm(.62, .90, S.globe_dawn) : at > MARK.fold ? sm(.55, 1, fold) : 1, 1); uFold.value.set(fold, (S.globe_day - LAG) / PACE / FAR, .05 * sm(.96, 1, fold) * s01(S.globe_day * .2), Math.min(1, .84 / k)); uNet.value.set(S.globe_net, S.globe_one, sm(5.75, 6.35, L.lw), S.globe_plane); uClock.value = t;
      lamps.visible = uTown.value.x > .01; planes.visible = S.globe_net > .3 && fold < .3; one.visible = jet.visible = S.globe_one > .01; rings.visible = fold > .9; stars.visible = L.lw > 5.6; for (const w of wires) { w.visible = S.globe_net > .01 && uNet.value.z > .01; const n = w.geometry.userData; w.geometry.instanceCount = fold > .5 ? n.tree : n.all; } spots.visible = uNet.value.z > .01;
      { const a = sun, v = uSunV.value; _s.copy(a).applyQuaternion(q); v.set(_s.x, _s.y, _s.z, at > MARK.gate && _s.z < -.5 ? 1 : 0); flash.visible = v.w > 0; if (v.w > 0) { set.group.localToWorld(_s.copy(G.position)); uGlobe.value.set(_s.x, _s.y, _s.z, k * 1.004 * set.group.getWorldScale(_m).x); } }
      now.S = S; now.t = at;
    }, anchors, labels, cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.globe.prep = ms => { const m = MODELS.prep('globe', ms); return PLANET.prep(ms) && m && FX.prep(); };
SETS.globe.world = { unit: WORLD.R, at: WORLD.C, lw: [9, 9, 5.4, 4.9] };
