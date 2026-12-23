// The planes in the air (src/SPEC.md): some hundreds of airliners that fly the network's own routes, out and back for ever,
// each a pure function of the time. What never changes about a flight stands in one float texture (a row a plane), read by
// the vertex shaders, which work out where it is (FLY below; at() is the same in JavaScript, for the choice of detail);
// update() sets uniforms only. look() sorts the planes the eye can see, some frames apart, into near and far ones: a list
// of row numbers in a small texture, near ones first. Four draws: the near models, the far ones, the marks (each
// plane's lamps, a near one's faint shadow, a turboprop's propellers) and the trails. The shapes: sets/jets.js.
const PLANES = (() => {
  const { NET, mulberry } = AIRNET, sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // M: every flight's round trip is a whole share of this many seconds, so the clock may start again at 0 and stay exact
  const COLS = 8, M = 3600, SPEED = 0.028, RAMP = 0.12, PAGE = LG.PAGE, COUNT = PAGE ? 1300 : 600;
  // the fans' planes (which leaves when: as the highlights' seeds and spread, SPEC.md) and the story's own large ones
  const FANS = [['AMS', 5], ['ANC', 6]], SPREAD = 0.5, BIG = { exA: 0, exB: 1, path: 2 };
  // made-up airlines: muted paints, as light reflects from them; two to a plane, and how they are laid on
  const PAINT = [[0.014, 0.030, 0.085], [0.200, 0.020, 0.028], [0.018, 0.098, 0.110], [0.300, 0.100, 0.022], [0.022, 0.078, 0.044], [0.290, 0.185, 0.040], [0.070, 0.150, 0.250], [0.100, 0.014, 0.034], [0.055, 0.064, 0.078], [0.062, 0.040, 0.105], [0.022, 0.062, 0.170], [0.230, 0.066, 0.070]], OWN = [0.150, 0.013, 0.016];   // (OWN: the story's own large plane's)
  // how far along its way a flight is, by its share of its time in the air (0 to 1): it gathers speed and slows down
  const way = x => (x < RAMP ? x * x / (2 * RAMP * (1 - RAMP)) : x > 1 - RAMP ? 1 - (1 - x) * (1 - x) / (2 * RAMP * (1 - RAMP)) : (x - 0.5 * RAMP) / (1 - RAMP));
  const D = { step: 0, e: 0, n: 0, k: 0, tries: 0, rows: null, data: null, jets: null, cell: null, long: 0, mid: 0, near: 0, at: {} };

  // ================= which flights: a fixed, seeded choice =================
  // The routes are gone through in a mixed order, busy airports' ones taken more readily, and each flight taken adds its
  // share of time to the cells of sky it crosses: a cell that is full takes no more, so Europe and the eastern USA are
  // busy but never a swarm. A little under half of the flights are long-haul, so the oceans have traffic
  const G = 22, CAP = PAGE ? [0.80, 0.95, 1.10] : [0.40, 0.48, 0.55], SHARE = [0.24, 0.36, 0.40];
  const cellOf = (x, y, z) => {
    const X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z); let f, u, v;
    if (X >= Y && X >= Z) { f = x > 0 ? 0 : 1; u = y / X; v = z / X; } else if (Y >= Z) { f = y > 0 ? 2 : 3; u = x / Y; v = z / Y; } else { f = z > 0 ? 4 : 5; u = x / Z; v = y / Z; }
    const q = w => Math.min(G - 1, Math.floor((Math.atan(w) / 1.5707963 + 0.5) * G)); return (f * G + q(u)) * G + q(v);
  };
  const _q = { a: null, b: null, th: 0, ga: 0, gb: 0, lift: 0 }, _p = [0, 0, 0], RND = mulberry(2014);
  function kindOf(u, v, th, r) {
    const big = NET.deg[u] * NET.deg[v];
    if (th < 0.11 || (th < 0.17 && big < 2500)) return r < 0.85 ? 3 : 0;
    if (th > 0.60) return big > 9000 && r < 0.34 ? 2 : 1;
    return th > 0.33 && big > 9000 && r < 0.2 ? 1 : 0;
  }
  // a plane's row: its airports, its flight, its kind and size, its airline
  function row(i, u, v, th, lift, r, o) {
    const d = D.data, a = 4 * COLS * i, P = NET.P, gh = D.air.gh, kind = o.kind === undefined ? kindOf(u, v, th, r()) : o.kind, seed = r();
    const size = [0.0202, 0.0242, 0.0264, 0.0172][kind] * (0.96 + 0.08 * r()) * (o.big || 1);
    const speed = SPEED * (kind === 3 ? 0.62 : 0.70 + 0.30 * sm((th - 0.10) / 0.5)), wait = 5 + 5 * r(), air = th / speed / (1 - RAMP), half = M / Math.max(1, Math.round(M / (2 * (wait + air)))) / 2;
    d.set([P[3 * u], P[3 * u + 1], P[3 * u + 2], gh[u], P[3 * v], P[3 * v + 1], P[3 * v + 2], gh[v]], a);
    // (a little higher or lower than its neighbours; the trails: the long flights and about a third of those that cruise high)
    const cu = NET.comm[u], cv = NET.comm[v], trail = !o.mode && kind !== 3 && (th > 0.2 && r() < (th > 0.6 ? 0.78 : 0.32)) ? 1 : 0;
    const p1 = o.paint ? OWN : PAINT[Math.floor(r() * PAINT.length)], p2 = PAINT[o.paint ? o.paint[1] : Math.floor(r() * PAINT.length)], pattern = o.paint ? o.paint[2] : Math.floor(r() * 5);
    d.set([th, lift + (o.mode ? 0 : 0.0035 * r() * sm(th / 0.3)), 0.5 / half, r(), kind, size, seed, cu + 16 * cv, o.rank || 0, NET.rndFlag[u] || NET.rndFlag[v] ? 1 : 0,
      NET.wave[u] && NET.wave[v] ? Math.min(NET.wave[u], NET.wave[v]) : NET.wave[u] || NET.wave[v], o.mode || 0, u, v, wait / half, trail, ...p1, pattern, ...p2, o.rv || 0], a + 8);
    // (a double, for JavaScript's own sums)
    const c = D.calc; c[6 * i] = Math.sin(th); c[6 * i + 1] = ARCS.cruise(th) + d[a + 9] % 1; c[6 * i + 2] = 2 + 2 * sm((th - 0.1) / 0.7);
  }
  // a route a plane may be seen on: once it has left an airport's own hills it stays well over the ground (the few that would
  // cut a corner of the Andes or the Himalaya on their way down are left to the lines)
  function clear() {
    const { th } = _q, n = Math.ceil(th / 0.010);
    for (let k = 1; k < n; k++) {
      const s = k / n, out = Math.min(s, 1 - s) * th; if (out < 0.024) continue;
      ARCS.pos(_q, s, _p); const l = Math.hypot(_p[0], _p[1], _p[2]); _p[0] /= l; _p[1] /= l; _p[2] /= l; if (l - 1 - D.air.height(_p) < (out < 0.04 ? 0.003 : 0.0055)) return false;
    }
    return true;
  }
  const STEPS = [
    ms => { D.jets = JETS.make(PAGE); D.hero = JETS.hero(PAGE); D.air = ARCS.make({}); return true; },
    ms => {   // room for all: the everyday flights, the fans, the large ones
      const fan = FANS.reduce((n, [c]) => n + NET.deg[NET.index.get(c)], 0); D.rows = COUNT + fan + 3;
      D.data = new Float32Array(D.rows * COLS * 4); D.calc = new Float32Array(D.rows * 6); D.cell = new Float32Array(6 * G * G); D.took = new Uint8Array(NET.E); D.got = [0, 0, 0]; return true;
    },
    ms => {   // the everyday flights
      const t0 = performance.now(), { E, eu, ev, deg } = NET, { th: TH, lift: LI } = D.air.route, hits = D.hits || (D.hits = new Int32Array(200));
      while (D.n < COUNT && D.tries < 14 * E) {
        // (the clock before the count: a try given up half way would make the choice depend on how fast the machine is)
        if (!(D.tries & 31) && performance.now() - t0 > ms) return false;
        D.tries++;
        const e = (D.tries * 7919 + 13) % E, round = Math.floor(D.tries / E), th = TH[e]; if (D.took[e] || th < 0.072) continue;
        const c = th < 0.2 ? 0 : th < 0.6 ? 1 : 2; if (D.got[c] >= SHARE[c] * COUNT * (1 + 0.5 * (round > 8))) continue;
        if (RND() > Math.pow(deg[eu[e]] * deg[ev[e]] / 20000, c === 2 ? 0.35 : 0.6) * (0.35 + 0.2 * round)) continue;
        // (its share of time in each cell it crosses; the ends count double: planes come together there)
        const u = eu[e], v = ev[e], n = Math.min(199, Math.max(4, Math.ceil(th / 0.03))), cap = CAP[c] * (round > 8 ? 1.4 : 1); let full = false;
        _q.a = ARCS.P3(u); _q.b = ARCS.P3(v); _q.th = th; _q.ga = D.air.gh[u]; _q.gb = D.air.gh[v]; _q.lift = LI[e];
        for (let k = 0; k < n && !full; k++) { ARCS.pos(_q, (k + 0.5) / n, _p); hits[k] = cellOf(_p[0], _p[1], _p[2]); full = D.cell[hits[k]] + 0.5 / n > cap; }
        if (full || !clear()) continue;
        for (let k = 0; k < n; k++) D.cell[hits[k]] += 0.85 / n;
        D.took[e] = 1; D.got[c]++; row(D.n++, u, v, th, LI[e], RND, { rank: RND() });
      }
      return true;
    },
    // who goes first when there are to be fewer: the flights through the busiest sky, so what is left is spread evenly
    () => {
      const d = D.data, n = D.n, load = new Float32Array(n), order = Array.from({ length: n }, (_, i) => i);
      for (let i = 0; i < n; i++) { const a = 32 * i; for (let k = 1; k < 10; k += 2) { const s = k / 10; load[i] += D.cell[cellOf(d[a] * (1 - s) + d[a + 4] * s, d[a + 1] * (1 - s) + d[a + 5] * s, d[a + 2] * (1 - s) + d[a + 6] * s)] / 5; } load[i] = 0.7 * load[i] + 0.6 * d[a + 16]; }
      order.sort((a, b) => load[a] - load[b]).forEach((i, k) => { d[32 * i + 16] = (k + 0.5) / n; }); return true;
    },
    // no two fly as one: a flight that would keep another company, the same way over the same ground, leaves at another time
    // (the first four minutes, every three seconds: T knows who was in a cell of sky at a moment, W which way each one goes round)
    ms => {
      const t0 = performance.now(), d = D.data, T = D.slot || (D.slot = new Uint16Array(1 << 18)), W = D.ways || (D.ways = new Float32Array(3 * D.n)), S = 70, spot = w => Math.floor((w + 1) * 52);
      for (; D.k < D.n; D.k++) {
        if (performance.now() - t0 > ms) return false;
        const i = D.k, a = 32 * i, o = 3 * i, th = d[a + 8], sn = Math.sin(th), wait = d[a + 22], r = mulberry(9000 + i);
        W[o] = (d[a + 1] * d[a + 6] - d[a + 2] * d[a + 5]) / sn; W[o + 1] = (d[a + 2] * d[a + 4] - d[a] * d[a + 6]) / sn; W[o + 2] = (d[a] * d[a + 5] - d[a + 1] * d[a + 4]) / sn;
        const meets = (p, put) => {
          let bad = 0;
          for (let j = 0; j < S; j++) {
            const c = 2 * ((3.4 * j * d[a + 10] + p) % 1), x = (c % 1 - 0.5 * wait) / (1 - wait); if (x <= 0 || x >= 1) continue;
            const s = c < 1 ? way(x) : 1 - way(x), w1 = Math.sin((1 - s) * th) / sn, w2 = Math.sin(s * th) / sn, h = ((spot(w1 * d[a] + w2 * d[a + 4]) * 11027 + spot(w1 * d[a + 1] + w2 * d[a + 5]) * 105 + spot(w1 * d[a + 2] + w2 * d[a + 6])) * 71 + j) & 262143;
            if (put) T[h] = 2 * i + (c < 1 ? 2 : 3); else if (T[h]) { const q = 3 * ((T[h] >> 1) - 1); bad += (W[o] * W[q] + W[o + 1] * W[q + 1] + W[o + 2] * W[q + 2]) * (c < 1 === !(T[h] & 1) ? 1 : -1) > 0.75 ? 1 : 0.1; }
          }
          return bad;
        };
        let p = d[a + 11], best = meets(p); for (let k = 0; k < 4 && best > 0.5; k++) { const p1 = r(), b = meets(p1); if (b < best) { best = b; p = p1; } }
        d[a + 11] = p; meets(p, true);
      }
      D.slot = null; return true;
    },
    // the fans' planes after the everyday ones, a fan a turn, then the large ones
    ...FANS.map(([c, seed], f) => () => {
      let i = f ? D.big : D.every = D.n; const u = NET.index.get(c), order = mulberry(seed), r = mulberry(seed + 40); D.at['fan' + f] = [i, 0];
      for (let k = NET.adjS[u]; k < NET.adjS[u + 1]; k++) { const v = NET.adj[k], a = ARCS.P3(u), b = ARCS.P3(v); row(i++, u, v, ARCS.angle(a, b), D.air.lift(u, v), r, { mode: 1 + f, rv: order() }); }
      D.at['fan' + f][1] = D.big = i; return true;
    }),
    () => {   // (the two that fly London to New York are one plane to the viewer: the same draw of the seed)
      const L = NET.index.get('LHR'), J = NET.index.get('JFK'); let i = D.big;
      for (const [mode, kind, paint] of [[3, 1, [0, 5, 1]], [4, 1, [0, 5, 1]], [5, 1, [0, 5, 1]]]) row(i++, L, J, 0.87, 0, mulberry(77), { mode, kind, paint, big: 3.9 });
      D.rows = i; return true;
    },
  ];
  const prep = ms => { if (D.step < STEPS.length && STEPS[D.step](ms || 10)) D.step++; return D.step >= STEPS.length; };

  // ================= where a plane is, in GLSL =================
  // fly(row) fills: gN its nose, gF gU gR forward, up and to the right, gL its length now (0: not in the air), gQ (which way,
  // how far along 0 to 1, that as time, the time in its half of the round trip), gW its time in the air, and its row's facts
  const FLY = `
uniform highp sampler2D tFl, tMod, tLs, tOff; uniform int uOff; uniform float uT, uNow, uShare, uK, uMin, uWC, uRim, uDark; uniform vec3 uEye, uCut, uIso, uSel, uPal[11];
uniform vec2 uFan; uniform vec4 uBN[3], uBA[3], uBB[3], uBG[3]; uniform vec3 uBF[3];
vec3 gN, gF, gU, gR; float gL, gVis, gSel, gC0, gC1; int gMode; vec4 gQ, gK, gA, gB, gD, gE;
float sm(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
vec4 fl(int i, int k) { return texelFetch(tFl, ivec2(k, i), 0); }
// (gHush: 1, or less where another plane stands too near it on the screen and it steps aside: sort() below says since when)
float gHush; int listed(int k) {
  k += uOff; vec2 q = texelFetch(tLs, ivec2(k & 63, k >> 6), 0).rg; gHush = q.g > 0.0 ? 1.0 - sm((uNow - q.g) * 2.0) : q.g < 0.0 ? sm((uNow + q.g) * 2.0) : 1.0; return int(q.r + 0.5);
}
// how far along its way a flight is, by its time in the air: it gathers speed and slows down
float way(float x) { x = clamp(x, 0.0, 1.0); const float r = ${RAMP}, v = 1.0 / (1.0 - r); return x < r ? v * x * x / (2.0 * r) : x > 1.0 - r ? 1.0 - v * (1.0 - x) * (1.0 - x) / (2.0 * r) : v * (x - 0.5 * r); }
// from far off, past the globe's edge: planes stand high here, and against black space a rim of them would look like debris in orbit
float past(vec3 P) { vec3 d = P - uEye; float l2 = dot(d, d), k = -dot(uEye, d) / l2; return uRim * smoothstep(0.984, 1.010, length(uEye + d * k)); }
// (what stays of them there steps back into the dark, the trails most: in a headset they all stay, things in the room)
float rim(vec3 P) { vec3 d = P - uEye; float k = -dot(uEye, d) / dot(d, d); return 1.0 - uDark * smoothstep(0.990, 1.035, length(uEye + d * k)); }
float is(float a, float b) { return abs(a - b) < 0.5 ? 1.0 : 0.0; }
// a flight whose airport is closed goes: not all at one instant (its own moment within the closing)
float shut(float c) { return sm((c - 0.20 - 0.50 * fract(gK.z * 7.13)) / 0.28); }
void fly(int i) {
  gD = fl(i, 2); gK = fl(i, 3); vec4 r4 = fl(i, 4); gE = fl(i, 5); int mode = int(r4.w + 0.5); gMode = mode; gSel = 0.0;
  gC1 = floor(gK.w / 16.0 + 0.01); gC0 = gK.w - 16.0 * gC1; gK.w = is(gC0, gC1) > 0.5 ? gC0 : 10.0;   // (the communities of its two ends; its own: the one they share, 10 none)
  if (mode > 2) {
    vec4 b = uBN[mode - 3]; gN = b.xyz; gL = b.w; gF = uBF[mode - 3]; gU = normalize(gN - gF * 0.5 * gL); gQ = vec4(1.0, 0.5, 0.5, 0.5); gVis = 1.0;
  } else {
    float s, vis; gA = fl(i, 0); gB = fl(i, 1);
    if (mode == 0) {
      float c = 2.0 * fract(uT * gD.z + gD.w), f = fract(c), x = (f - 0.5 * gE.z) / (1.0 - gE.z); s = way(x);
      gQ = vec4(c < 1.0 ? 1.0 : -1.0, s, x, f); if (c >= 1.0) s = 1.0 - s;
      vis = sm((uShare * 1.08 - r4.x) / 0.08);
    } else { s = clamp((uFan[mode - 1] - fl(i, 7).w * ${SPREAD.toFixed(2)}) / ${(1 - SPREAD).toFixed(2)}, 0.0, 1.0); gQ = vec4(1.0, s, s, s); vis = 1.0; }
    float off = texelFetch(tOff, ivec2(i & 63, i >> 6), 0).r, xr = off > 0.0 ? sm((uNow - off) * 2.0) : off < 0.0 ? 1.0 - sm((uNow + off) * 2.0) : 0.0;
    vis *= 1.0 - max(max(r4.y * shut(uCut.x), r4.z > 0.5 ? shut(clamp(uCut.y - r4.z + 1.0, 0.0, 1.0)) : 0.0), xr * uCut.z);
    vis *= gHush * mix(uIso.x < -0.5 ? 1.0 : is(uIso.x, gK.w), uIso.y < -0.5 ? 1.0 : is(uIso.y, gK.w), uIso.z); gVis = vis;
    // it comes off the ground small and is gone when it has landed (sooner grown where a page's eye is near and all planes are small)
    float th = gD.x, out0 = min(s, 1.0 - s) * th; vis *= sm(out0 / min(0.055 * uK, 0.42 * th));
    gN = arcPos(gA.xyz, gB.xyz, s, vec4(gA.w, gB.w, gD.xy)); gU = normalize(gN);
    gSel = mix(max(is(gE.x, uSel.x), is(gE.y, uSel.x)), max(is(gE.x, uSel.y), is(gE.y, uSel.y)), uSel.z);
    gL = max(gK.y * uK, uMin * gK.y * distance(uEye, gN)) * vis * (1.0 + 0.4 * gSel) * (mode == 0 ? 1.0 - past(gN) : 1.0);
    // its nose follows the path, a steep climb made a little gentler, level where it leaves the ground and comes down
    vec3 d = gN - arcPos(gA.xyz, gB.xyz, s - gQ.x * 0.006 / th, vec4(gA.w, gB.w, gD.xy)); float up = dot(d, gU); vec3 h = normalize(d - gU * up);
    float sl = up / max(length(d - gU * up), 1e-6); sl = sl / sqrt(1.0 + sl * sl * 1.8) * sm(out0 / 0.02); gF = normalize(h + gU * sl);
  }
  gU = normalize(gU - gF * dot(gU, gF)); gR = cross(gF, gU);
  float roll = 0.05 * sin(uT * 0.31416 + gK.z * 40.0) * (mode > 2 ? 0.0 : 1.0), cr = cos(roll), sr = sin(roll); vec3 u0 = gU; gU = gU * cr + gR * sr; gR = gR * cr - u0 * sr;
}
// the communities: a plane carries the colour of the airport it has come from, its trail goes over from one end's to the other's
vec3 commOf(float s) { vec3 a = uPal[int(gC0 + 0.5)], b = uPal[int(gC1 + 0.5)]; return mix(a, b, smoothstep(0.38, 0.62, s)); }
vec3 comm() { return uPal[int((gQ.x > 0.0 ? gC0 : gC1) + 0.5)]; }
vec3 paint(vec3 c) { vec3 q = comm(); return mix(c, q * q * 0.80, uWC); }
const vec4 RAD = vec4(${JETS.KINDS.map(k => k.R.toFixed(4)).join(', ')});
`;

  const make = W => {
    const { U, mat, K } = W, group = new THREE.Group(), J = D.jets, N = D.rows, { COMM_COLORS, INTER_COLOR } = AIRNET; group.name = 'planes';
    const tex = (data, w, h, f) => { const t = new THREE.DataTexture(data, w, h, f, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
    const TW = 64, listH = Math.ceil(2 * N / TW), list = new Float32Array(2 * TW * listH), hush = new Float32Array(N), off = new Float32Array(TW * Math.ceil(N / TW));
    const tLs = tex(list, TW, listH, THREE.RGFormat), tOff = tex(off, TW, Math.ceil(N / TW), THREE.RedFormat), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
    const F = { tFl: { value: tex(D.data.subarray(0, N * COLS * 4), COLS, N, THREE.RGBAFormat) }, tMod: { value: tex(J.data, J.w, J.h, THREE.RGBAFormat) }, tLs: { value: tLs }, tOff: { value: tOff },
      uT: { value: 0 }, uNow: { value: 0 }, uShare: { value: 1 }, uK: { value: 1 }, uMin: { value: 0 }, uRim: { value: 0 }, uDark: { value: 0 }, uWC: { value: 0 }, uEye: { value: V3(3.6, 0, 0) }, uCut: { value: V3() }, uIso: { value: V3(-1, -1, 1) }, uSel: { value: V3(-1, -1, 1) },
      uPal: { value: [...COMM_COLORS, INTER_COLOR].map(c => V3(...c)) }, uFan: { value: new THREE.Vector2() }, uBN: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uBF: { value: [0, 1, 2].map(() => V3(1, 0, 0)) }, uBA: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uBB: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uBG: { value: [0, 1, 2].map(() => new THREE.Vector4(1, 0, 0, 1)) }, uPx: { value: 0.001 } };
    // a draw of some of the listed planes, from place uOff of the list on: the geometry's corners say only which they are
    function draw(name, idx, corners, order, o) {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(corners, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.instanceCount = 0;
      const m = new THREE.Mesh(g, mat(name, Object.assign(o, { vs: ARCS.GLSL + FLY + o.vs, uniforms: Object.assign({}, F, { uOff: { value: 0 } }, o.uniforms || {}) })));
      m.name = name; m.renderOrder = order; m.frustumCulled = false; group.add(m); return m;
    }
    const ids = (a, n) => { const c = new Float32Array(3 * n); for (let i = 0; i < n; i++) c[3 * i] = a + i; return c; };

    // ================= a plane from near by: its paint, its windows and the light on it (the near models and the story's own) =================
    const LIT = `
// the light the Earth throws back up at a plane: white over cloud, blue over the sea
vec3 upLight(vec3 sun, vec3 sky, float mu, float cover) { return mix(vec3(0.055, 0.100, 0.155), vec3(0.52, 0.55, 0.60), cover) * sun * max(mu, 0.0) * 0.42 + sky * 0.24; }
`;
    const SKIN = LIT + `
varying vec3 vM, vN, vP, vV; varying float vX; flat varying vec4 vE; flat varying vec4 vC1; flat varying vec4 vC2; flat varying vec4 vTi; flat varying vec4 vS; flat varying float vS2;
float edge(float a, float x) { float w = fwidth(x) * 0.75 + 1e-6; return smoothstep(a - w, a + w, x); }
float band(float a, float b, float x) { return edge(a, x) * (1.0 - edge(b, x)); }
float within(float a, float b, float x, float w) { return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
float line(float x, float w) { return 1.0 - smoothstep(0.0, w, abs(x)); }
void main() {
  vec3 p = normalize(vP), v = normalize(vV), n = normalize(vN);
  float mu = dot(p, uSun), x = -vM.x, R = vE.z, y = vM.y / R, z = abs(vM.z), seed = vE.w, night = 1.0 - smoothstep(-0.08, 0.08, mu), px = fwidth(x) + 1e-6;
  int part = int(vE.x + 0.5), kind = int(vE.y + 0.5), pat = int(vC1.w + 0.5);
  vec3 white = vec3(0.500, 0.510, 0.522) * (0.94 + 0.10 * fract(seed * 5.7)), grey = vec3(0.165, 0.182, 0.212), alb = white, glow = vec3(0.0); float shine = 1.0, rough = 0.030, occ = 1.0;
  if (part == 0) {
    // the body: a grey belly under a stripe of the airline's colour, which sweeps up over the tail; windows, doors, the cockpit's glass
    float rear = x + (kind == 3 ? 0.03 : 0.045) * y;
#ifdef HERO
    // (the story's own: warm white, a grey belly, between them a deep red line that opens over the tail)
    alb = mix(vec3(0.430, 0.410, 0.375), vC1.rgb, 1.0 - edge(-0.10 + 2.5 * smoothstep(0.66, 0.93, x), y)); alb = mix(alb, vec3(0.170, 0.176, 0.190), 1.0 - edge(-0.34 - 0.9 * smoothstep(0.58, 0.80, x), y));
#else
    alb = mix(alb, grey, 1.0 - edge(-0.46, y)); alb = mix(alb, vC1.rgb, band(-0.46, -0.24, y) * (pat == 4 ? 0.0 : 1.0));
    if (pat == 1) { alb = mix(alb, vC2.rgb, band(0.765, 0.79, rear)); alb = mix(alb, vC1.rgb, edge(0.79, rear)); }
    if (pat == 2) alb = mix(alb, vC1.rgb, band(-0.17, -0.02, y - 0.6 * smoothstep(0.62, 0.95, x)) * edge(0.075, x));
    if (pat == 3 || pat == 0) alb = mix(alb, vC1.rgb, edge(0.86, rear));
    if (pat == 4) alb = mix(alb, vC1.rgb, 1.0 - edge(-0.42 + 1.5 * smoothstep(0.55, 0.92, x), y));
#endif
    // (windows: a row, a second one on the jumbo's upper deck; far off they run together into a faint line)
    float gap = kind == 0 ? 0.0150 : kind == 3 ? 0.0300 : 0.0092, w0 = kind == 2 ? 0.12 : 0.30, wx = x / gap, far = smoothstep(0.30, 0.75, px / gap), at = mix((floor(wx) + 0.5) * gap, x, far);   // (each window whole or not at all: judged by its middle)
    float up = kind == 2 ? band(0.80, 1.00, y) * within(0.085, 0.300, at, px) : 0.0;
    float r1 = band(w0 - 0.085, w0 + 0.105, y) * within(kind == 3 ? 0.17 : 0.125, kind == 3 ? 0.76 : 0.80, at, px), cell = abs(fract(wx) - 0.5), wf = px / gap;
    float win = max(r1, up) * mix(1.0 - smoothstep(0.19 - wf, 0.19 + wf, cell), 0.36, far);
#ifdef PAGE
    float door = 0.0; for (int i = 0; i < 4; i++) { float d0 = i == 0 ? 0.112 : i == 1 ? 0.300 : i == 2 ? 0.560 : 0.812, dx = abs(x - d0); door = max(door, (1.0 - smoothstep(0.0, px * 1.2, abs(dx - 0.0095))) * band(w0 - 0.62, w0 + 0.22, y)); win *= smoothstep(-px, px, abs(at - d0) - 0.0105 - 0.19 * gap); }
    alb *= 1.0 - 0.30 * door * (1.0 - smoothstep(0.0025, 0.0065, px));
#endif
#ifdef HERO
    // the skin's joints, as faint as they are
    alb *= 1.0 - 0.10 * max(line(fract(x * 11.0) / 11.0 - 0.045, px), line(y - 0.70, px / R)) * step(0.12, x) * (1.0 - smoothstep(0.0010, 0.0030, px));
#endif
    alb = mix(alb, vec3(0.030, 0.038, 0.052), win * 0.88);
    glow += vec3(1.0, 0.70, 0.38) * win * night * (far > 0.5 ? 0.42 : step(0.30, hash1(floor(wx) + seed * 91.0))) * 0.75;
    float cx = kind == 2 ? 0.052 : kind == 3 ? 0.048 : 0.040, cy = kind == 2 ? 0.62 : 0.16, pane = band(cy, cy + 0.34, y - (x - cx) * 6.0) * band(cx - 0.018, cx + 0.021, x);
    float post = max(1.0 - smoothstep(0.0, px, abs(z / R - 0.02) - 0.02), 1.0 - smoothstep(px * 0.5, px * 1.5, abs(x - cx - 0.35 * R * (y - cy) + 0.002))); pane *= 1.0 - 0.8 * post;
    alb = mix(alb, vec3(0.012, 0.015, 0.020), pane); shine += 1.5 * pane; glow += vec3(1.0, 0.8, 0.5) * pane * night * 0.10;
    occ = 1.0 - 0.35 * band(-0.75, 0.05, y) * smoothstep(0.30, 0.36, x) * (1.0 - smoothstep(0.50, 0.58, x)) * smoothstep(0.4, 1.0, z / R);
  } else if (part == 1) {
    // a wing: bare metal at its leading edge, the flaps', spoilers' and ailerons' lines, a tip in the airline's colour
    alb = vec3(0.135, 0.150, 0.180); alb = mix(vec3(0.40, 0.405, 0.415), alb, edge(0.075, vX));
    float tip = kind == 0 ? 0.4535 : kind == 1 ? 0.462 : kind == 2 ? 0.4375 : 0.47, e = fwidth(vX) + 1e-6, l = max(line(vX - 0.74, e), line(fract(z * 9.0) / 9.0 - 0.05, px) * step(0.74, vX));
#ifdef HERO
    l = max(l, 0.8 * max(line(vX - 0.62, e), line(fract(z * 17.0) / 17.0 - 0.03, px) * step(0.62, vX) * step(vX, 0.74)) * step(0.075, z) * step(z, 0.40)); l = max(l, 0.5 * line(vX - 0.17, e));
    alb *= 0.82; alb = mix(alb, alb * 0.86, smoothstep(0.075, 0.09, vX) * (1.0 - smoothstep(0.55, 0.62, vX)) * step(z, 0.40)); tip = 0.470;   // (the walkway's darker grey)
#endif
    alb *= 1.0 - 0.32 * l * step(z, tip) * (1.0 - smoothstep(0.03, 0.10, e)); alb = mix(alb, pat == 3 ? vC2.rgb : vC1.rgb, edge(tip, z) * (kind == 3 ? 0.0 : 1.0));
    occ = 0.72 + 0.28 * smoothstep(R * 0.8, R * 2.4, z);
  } else if (part == 2) { alb = kind == 3 ? white : vec3(0.150, 0.166, 0.196);
#ifdef HERO
    alb = mix(vec3(0.40), vC1.rgb, edge(0.08, vX)); alb *= 1.0 - 0.30 * line(vX - 0.68, fwidth(vX) + 1e-6);
#endif
  } else if (part == 3) {
    // the fin: the airline's colour, on some with a slanted band of the second one
    alb = vC1.rgb; float h = (vM.y - R) / 0.155, q = x - 0.86 - 0.62 * (vM.y - R);
#ifdef HERO
    // (a mark of its own: a pale ring round a small disc, the airline's sun)
    vec2 m = vec2(x - 0.893, vM.y - 0.112); float d = length(m), w = fwidth(d) + 1e-6; alb = mix(alb, vC2.rgb, 1.0 - smoothstep(0.014 - w, 0.014 + w, d)); alb = mix(alb, white, 1.0 - smoothstep(0.0022 - w, 0.0022 + w, abs(d - 0.0215))); alb = mix(white * 0.9, alb, edge(0.05, vX));
#else
    if (pat == 0) alb = mix(alb, vC2.rgb, band(0.010, 0.034, q)); if (pat == 3) alb = mix(vC2.rgb, alb, edge(0.0, q)); if (pat == 2) alb = mix(alb, white, 1.0 - edge(0.30, h));
#endif
    alb *= 1.0 - 0.22 * line(vX - 0.70, fwidth(vX) + 1e-6);
    if (fract(seed * 17.3) > 0.35) glow += alb * vec3(1.0, 0.86, 0.66) * night * 0.50 * (1.0 - 0.5 * h);   // (lamps on the tailplane light it at night)
  } else if (part == 4) {
    alb = mix(vec3(0.42, 0.425, 0.435), pat == 0 || pat == 4 ? vC1.rgb : pat == 1 ? vC2.rgb : white, edge(0.075, vX)); if (kind == 3) alb = white;
#ifdef HERO
    alb = mix(vec3(0.46, 0.465, 0.475), vC1.rgb, edge(0.060, vX)); alb = mix(alb, vC2.rgb, band(0.50, 0.53, vX)); alb *= 1.0 - 0.4 * line(vX - 0.42, fwidth(vX) + 1e-6); rough = vX < 0.060 ? 0.010 : 0.030;
#endif
    if (vX < -0.01) { alb = vec3(0.10); shine = 0.2; occ = 0.6; }
  } else if (part == 5) {
#ifdef HERO
    float a = atan(vM.y + 0.0560, z - 0.158) * (vM.z > 0.0 ? 1.0 : -1.0), s = clamp(vX / 0.84, 0.0, 1.0); alb = vec3(0.060, 0.064, 0.072) * (0.55 + 0.75 * smoothstep(0.1, 0.9, fract(a * 3.1831 + s * 0.9 - uTime * 1.7))); alb = mix(vec3(0.05), alb, edge(0.34, s)); occ = 0.7;
    float sp = fract(a / 6.2831853 + s * 1.9 - uTime * 0.6); alb = mix(alb, vec3(0.55), band(0.0, 0.10, sp) * (1.0 - edge(0.32, s)));   // (the white comma on the spinner)
#else
    float a = atan(vM.y, vM.z); alb = vec3(0.045) * (0.7 + 0.3 * sin(a * 18.0)); alb = mix(vec3(0.30), alb, edge(kind == 3 ? 0.7 : 0.28, vX));
#endif
    shine = 0.3;
  } else if (part == 7) { alb = mix(vec3(0.16, 0.145, 0.135), vec3(0.060, 0.056, 0.054), smoothstep(0.85, 1.1, vX)); shine = 0.7; }
  else if (part == 8) { alb = grey; occ = 0.8; }
  if (part < 3) alb = mix(alb, vTi.rgb, vTi.a * (part == 0 ? 0.10 : 0.10 + 0.70 * smoothstep(0.12, 0.44, z)));   // (the communities' colours: out along the wings, a breath of them on the body; the tail and the engines have them whole)
#ifdef HERO
  alb *= 1.0 - 0.22 * vS.w;
#endif
  alb *= 1.0 - 0.16 * vS.w;   // (white on white: a shade greyer over cloud, as the eye would have it)
  // ---- the light: the sun and the sky, the light the Earth throws up, the sun's own image on the paint
  float up = dot(n, p), nl = max(dot(n, uSun), 0.0), hi = mu + 0.05, nv = max(dot(n, v), 0.0); vec3 sun = sunLight(hi), sky = skyLight(hi) * vec3(0.92, 1.0, 1.12), low = upLight(sun, sky, hi, vS.w);
#ifdef HERO
  // (the body's own shadow on the wing beyond it, and a wing's on the body's side below it)
  if (part == 1 || part == 2 || part == 4) { vec2 d = vS.yz, c = vM.yz; float dd = dot(d, d) + 1e-5, t = -dot(c, d) / dd, sx = vM.x + t * vS.x; if (t > 0.0) { float w = 0.0025 + 0.02 * t; nl *= smoothstep(R - w, R + w, length(c + d * t)) + (1.0 - within(-0.97, -0.01, sx, 0.01)); nl = min(nl, 1.0); } }
  else if (part == 0 && vS.y > 0.02 && y < 0.2) { float t = (-0.022 - vM.y) / vS.y; vec2 q = vM.xz + vS.xz * t; float o = abs(q.y), le = 0.293 + 0.72 * o, ch = mix(0.236, 0.07, clamp(o * 2.4, 0.0, 1.0)); if (t > 0.0 && o < 0.45) nl *= 1.0 - within(le, le + ch, -q.x, 0.006); }
#endif
  vec3 c = alb * (sun * nl * 0.88 + mix(low, sky * 1.25, 0.5 + 0.5 * up) * occ);
  vec3 h = normalize(uSun + v); float nh = max(dot(n, h), 0.0), q = nh * nh * (rough - 1.0) + 1.0, fr = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
  c += sun * min(rough / (3.14159 * q * q) * 0.075, 2.4) * smoothstep(0.0, 0.08, nl) * shine;
  // (what the paint mirrors: the ground below, a bright line of haze, then the deep sky; at the rim, against white cloud, a little darker)
  vec3 r = reflect(-v, n); float rh = dot(r, p); c += (mix(low * 0.8, sky * 0.7, smoothstep(-0.08, 0.10, rh)) + sky * 1.0 * exp(-rh * rh * 60.0)) * fr * shine * 0.8;
  c *= 1.0 - 0.30 * smoothstep(0.55, 0.95, 1.0 - nv) * smoothstep(0.0, 0.2, mu);
  // (by night no black cut-out: the moon on its back and its rim, its own lamps on the wings' roots, the engines and the tail)
  c += night * (alb * (vec3(0.060, 0.078, 0.125) * (0.30 + 0.70 * max(up, 0.0)) + vec3(1.0, 0.84, 0.62) * (part == 1 || part == 4 ? 0.50 * exp(-max(z - R, 0.0) * 9.0) : part == 2 ? 0.40 : 0.0)) + vec3(0.070, 0.095, 0.160) * fr);
  c = c * (1.0 + 0.30 * vC2.w) + glow;
  c = haze(c, p, v, mu, length(vP) - 1.0);
#ifndef HERO
  c = mix(dimmed(c), c, vTi.a * 0.6);
#endif
  gl_FragColor = vec4(finish(c) * vS2, uA);
}`;
    // (the corner's own part of the vertex programs: vS the sun as the plane sees it, and how much cloud is under it)
    const WEAR = `
varying vec3 vM, vN, vP, vV; varying float vX; flat varying vec4 vE; flat varying vec4 vC1; flat varying vec4 vC2; flat varying vec4 vTi; flat varying vec4 vS; flat varying float vS2;
uniform vec3 uSun; uniform samplerCube tSky;
void wear(int i, vec3 m, vec3 q, vec2 part, float R, float k) {
  vP = gN + (gF * m.x + gU * m.y + gR * m.z) * gL; vM = m; vN = gF * q.x + gU * q.y + gR * q.z; vX = part.y;
  vE = vec4(part.x, k, R, gK.z); vC1 = fl(i, 6); vC2 = fl(i, 7); vC1.rgb = paint(vC1.rgb); vC2.rgb = mix(vC2.rgb, vec3(0.42), 0.75 * uWC); vC2.w = gSel; vTi = vec4(paint(vC1.rgb) * 1.4, uWC);
  vS2 = gMode > 2 ? 1.0 : rim(gN); vec3 c = cloudAt(normalize(gN)); vS = vec4(dot(uSun, gF), dot(uSun, gU), dot(uSun, gR), smoothstep(0.1, 0.6, cloudy(textureLod(tSky, c, 4.0).b, c)));
  vec4 w = modelMatrix * vec4(vP, 1.0); vV = toEye(w.xyz); gl_Position = projectionMatrix * viewMatrix * w;
}
`;
    const near = draw('planes near', J.near, ids(0, J.nNear), 7, {
      vs: LG.CLOUDY + WEAR + `
void main() {
  int i = listed(gl_InstanceID); fly(i); if (gL <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int k = int(gK.x + 0.5), id = int(position.x + 0.5); vec4 m = texelFetch(tMod, ivec2(id, 2 * k), 0), q = texelFetch(tMod, ivec2(id, 2 * k + 1), 0);
  wear(i, m.xyz, q.xyz, vec2(m.w, q.w), RAD[k], float(k));
}`, fs: SKIN });

    // ================= the story's own large plane, a finer model by itself: it flies London to New York and the long flight =================
    const HM = D.hero, hero = draw('plane of the story', HM.index, HM.position, 7, { defines: { HERO: 1 },
      vs: LG.CLOUDY + WEAR + `
attribute vec2 part;
void main() {
  int i = listed(gl_InstanceID); fly(i); if (gL <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  wear(i, position, normal, part, ${HM.R.toFixed(4)}, 1.0);
}`, fs: SKIN });
    hero.geometry.setAttribute('normal', new THREE.BufferAttribute(HM.normal, 3)); hero.geometry.setAttribute('part', new THREE.BufferAttribute(HM.part, 2));

    // ================= the far ones: the same silhouette, lit at its corners =================
    const far = draw('planes far', J.far, ids(J.farAt, J.w - J.farAt), 7, { side: THREE.DoubleSide,
      vs: LG.GLSL + LIT + `
uniform samplerCube tSky; uniform float uPx; varying vec3 vC;
void main() {
  int i = listed(gl_InstanceID); fly(i); if (gL <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int k = int(gK.x + 0.5), id = int(position.x + 0.5); vec4 m = texelFetch(tMod, ivec2(id, 2 * k), 0), q = texelFetch(tMod, ivec2(id, 2 * k + 1), 0);
  // (a few pixels of it are one glint: all as bright as its back, no dark side to it, and on a page its wings drawn in, so
  // that it is a spark of sun and no little sign for a plane)
  float tiny = 1.0 - smoothstep(9.0, 22.0, gL / (uPx * distance(uEye, gN)));
  vec3 P = gN + (gF * m.x + gU * m.y + gR * m.z * (1.0 - 0.48 * tiny * step(1e-9, uMin))) * gL, n = normalize(gF * q.x + gU * q.y + gR * q.z), p = normalize(P); vec4 w = modelMatrix * vec4(P, 1.0); vec3 v = normalize(toEye(w.xyz));
  if (q.w > 0.5 && dot(n, v) < 0.0) n = -n;
  vec4 c1 = fl(i, 6); int part = int(m.w + 0.5), pat = int(c1.w + 0.5); vec3 livery = paint(c1.rgb);
  vec3 alb = part == 0 ? vec3(0.500, 0.510, 0.522) : part == 3 ? livery : part == 4 ? (pat == 0 || pat == 4 ? livery : vec3(0.36)) : vec3(0.128, 0.143, 0.174);
  if (part == 0) { if (q.y < -0.5) alb = mix(vec3(0.165, 0.182, 0.212), livery, 0.5); if (m.x < -0.9) alb = mix(alb, livery, 0.85); }
  alb = mix(alb, vec3(0.44, 0.435, 0.42), 0.80 * tiny); n = normalize(mix(n, p, 0.60 * tiny));
  // (the communities' colours: on the tail, the engines and out along the wings, a breath of them on the body)
  alb = mix(alb, livery * 1.4, (part == 0 ? 0.12 : part < 3 ? 0.10 + 0.75 * smoothstep(0.12, 0.42, abs(m.z)) : 0.0) * uWC);
  vec3 cq = cloudAt(p); float mu = dot(p, uSun) + 0.05, up = dot(n, p); vec3 sun = sunLight(mu), sky = skyLight(mu) * vec3(0.92, 1.0, 1.12), low; float cov = smoothstep(0.1, 0.6, cloudy(textureLod(tSky, cq, 4.0).b, cq)); low = upLight(sun, sky, mu, cov);
  alb *= 1.0 - 0.42 * cov;   // (white on white: a shade greyer over cloud, as the eye would have it)
  vec3 h = normalize(uSun + v); float nh = max(dot(n, h), 0.0);
  vec3 c = alb * (sun * max(dot(n, uSun), 0.0) * 0.88 + mix(low, sky * 1.25, 0.5 + 0.5 * up)) + sun * 0.35 * pow(nh, 60.0);
  // (by night as the near ones are: the moon on its back, its own lamps on the wings' roots, a faint row of windows)
  float night = 1.0 - smoothstep(-0.08, 0.08, mu); c += night * (alb * (vec3(0.060, 0.078, 0.125) * (0.25 + 0.75 * max(up, 0.0)) + vec3(1.0, 0.84, 0.62) * (part == 0 ? 0.030 : 0.34 * exp(-abs(m.z) * 12.0))) + vec3(0.010, 0.013, 0.022));
  c = haze(c * (1.0 + 0.30 * gSel), p, v, mu, length(P) - 1.0); vC = finish(mix(dimmed(c), c, 0.6 * uWC)) * rim(P); gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fs: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, uA); }' });

    // ================= the marks: each plane's soft shadow on the ground, the sea or the clouds, its lamps, its propellers =================
    const over = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
    // the near ones and the story's own have all QN marks, the far ones one lamp: corners numbered through, and
    // which plane and which mark a corner is, worked out from its number (uNear: how many planes have them all)
    const QN = 10, NEAR = PAGE ? 110 : 16, QM = (NEAR + 3) * QN + N, qc = new Float32Array(QM * 12), qi = new Uint16Array(QM * 6), uNear = { value: 0 };
    for (let q = 0; q < QM; q++) for (let c = 0; c < 4; c++) { qc.set([c & 1 ? 1 : -1, c & 2 ? 1 : -1, q], 3 * (4 * q + c)); qi.set([4 * q, 4 * q + 1, 4 * q + 2, 4 * q + 1, 4 * q + 3, 4 * q + 2], 6 * q); }
    const marks = draw('planes marks', qi, qc, 6.5, { side: THREE.DoubleSide, more: over, uniforms: { uNear },
      vs: LG.GLSL + `
uniform samplerCube tSky, tFlow; uniform float uPx; uniform int uNear; varying vec2 vQ; varying vec4 vC; flat varying float vW;
void none() { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }
float pulse(float x, float a, float w) { return sm(1.0 - abs(x - a) / w); }
void main() {
  int id = int(position.z + 0.5), all = uNear * ${QN}, what = id < all ? id % ${QN} : 1; bool lone = id >= all; int i = listed(id < all ? id / ${QN} : uNear + id - all); fly(i);
  vQ = position.xy; vW = float(what); vC = vec4(0.0); if (gL <= 0.0) { none(); return; }
  int k = int(gK.x + 0.5); vec3 mid = gN - gF * gL * 0.5, p = normalize(mid); float mu = dot(p, uSun);
  if (what == 0) {
    // faint and soft, as from so high up: a little way from the sun, further as it sinks but never more than about the plane's own
    // length (it is there to tie the plane to the ground), and gone before the evening. On the ground or on the clouds below,
    // out for a moment between the two; only what is large on the screen has one, and the story's own
    vec4 seen = projectionMatrix * viewMatrix * modelMatrix * vec4(mid, 1.0); if (seen.w <= 0.0) { none(); return; }   // (and never without its plane)
    float a = sm((mu - 0.10) / 0.35) * (1.0 - smoothstep(0.85, 1.05, max(abs(seen.x), abs(seen.y)) / seen.w)) * (gMode > 2 ? 1.0 : sm((gL / (uPx * distance(uEye, gN)) - 26.0) / 40.0)); if (a <= 0.0) { none(); return; }
    vec3 cq = cloudAt(p); float cov = smoothstep(0.24, 0.42, cloudy(textureLod(tSky, cq, 4.0).b, cq)), h = length(mid) - 1.0 - mix(textureLod(tFlow, p, 1.0).b * 0.05, 0.0150, cov), sz = sqrt(max(1.0 - mu * mu, 1e-6)), far = 1.1 * gL * (1.0 - exp(-max(h, 0.0) * sz / (mu * 1.1 * gL)));
    vec3 q = normalize(p - (uSun - p * mu) / sz * far), f = normalize(gF - q * dot(gF, q)), s = cross(f, q); float w = 0.060 + 0.070 * sm(h / (gL * 1.8)), k = 0.56 + 1.3 * w; vQ *= k; vec3 c = normalize(q + (f * vQ.y + s * vQ.x) * gL);
    // (seen far from its plane, by a low eye, it would be a second plane: it goes as the two come apart in the view)
    vec3 to = q * (length(mid) - max(h, 0.0)) - mid, e0 = normalize(uEye - mid); a *= 1.0 - smoothstep(1.4, 4.6, length(to - e0 * dot(to, e0)) / gL);
    a *= sm(h / 0.006) * mix(0.42, 0.30, sm(h / (gL * 1.8))) * (1.0 - 4.0 * cov * (1.0 - cov)); if (a < 0.003) { none(); return; }
    // (drawn as if it lay a little nearer the eye, so no hill cuts a piece out of it)
    vec4 W0 = modelMatrix * vec4(c * (1.0 + mix(textureLod(tFlow, c, 0.0).b * 0.05 + 0.0012, 0.0160, cov)), 1.0), e = projectionMatrix * viewMatrix * vec4(mix(W0.xyz, cameraPosition, 0.007 / distance(uEye, c)), 1.0);
    vC = vec4(0.0, w, 0.0, a); gl_Position = projectionMatrix * viewMatrix * W0; gl_Position.z = e.z / e.w * gl_Position.w; return;
  }
  float night = 1.0 - smoothstep(-0.06, 0.16, mu), t1 = fract(uTime / 1.35 + gK.z), flash = pulse(t1, 0.05, 0.035) + pulse(t1, 0.16, 0.035), beat = pow(0.5 + 0.5 * sin(6.2831853 * (uTime / 1.1 + gK.z * 3.7)), 5.0), big = 1.0;
  vec4 m = lone ? vec4(-0.45, 0.02, 0.0, 0.0) : texelFetch(tMod, ivec2(${J.spots - 1} + min(what, 7), 2 * k), 0); if (gMode > 2 && what < 3) m.y -= 0.0105;
  if (what == 6 || what == 7) {
    if (m.w == 0.0) { none(); return; }
    vec3 P = gN + (gF * m.x + gU * m.y + gR * m.z) * gL + (gU * vQ.y + gR * vQ.x) * m.w * gL, sun = sunLight(mu + 0.05); vC = vec4(finish(sun * 0.10 + skyLight(mu) * 0.35), 0.30);
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(P, 1.0); return;
  }
  vec3 c; float dist, low = 0.0;
  if (what > 7) {
    // landing lights at the wings' roots: on near an airport, seen from ahead, brightest straight into the beam
    float s = gQ.y, out0 = min(s, 1.0 - s) * gD.x; m = vec4(-0.33, -0.012, what == 8 ? -0.05 : 0.05, 0.0); low = (gMode > 2 ? 0.0 : 1.0 - smoothstep(0.05, 0.11, out0)) * (1.0 - smoothstep(0.0, 0.55, mu));
  }
  vec3 P = gN + (gF * m.x + gU * m.y + gR * m.z) * gL; dist = distance(uEye, P); vec3 e0 = (uEye - P) / dist;
  if (what > 7) { float b = max(dot(gF, e0), 0.0); c = vec3(1.0, 0.95, 0.86) * low * (0.25 * smoothstep(0.0, 0.5, b) + 1.4 * pow(b, 12.0)); big = 1.5; }
  else if (lone) {
    // (far off: one small warm point that flashes; brighter where it lands or takes off)
    float s = gQ.y, out0 = min(s, 1.0 - s) * gD.x; low = 1.0 - smoothstep(0.05, 0.13, out0);
    c = mix(vec3(0.86, 0.60, 0.36), vec3(1.0, 0.88, 0.70), low) * (0.34 + 0.42 * low) + vec3(1.0, 0.94, 0.86) * flash * 0.45; c *= night; big += 0.3 * min(flash, 1.0);
  } else {
    // red left, green right, white at the tail, white flashes at the tips, a red beacon that swells and fades
    c = what == 1 ? vec3(1.0, 0.06, 0.03) : what == 2 ? vec3(0.05, 1.0, 0.28) : what == 3 ? vec3(0.85, 0.88, 1.0) * 0.7 : vec3(1.0, 0.05, 0.03) * beat * 1.4;
    c *= mix(0.10, 0.85, night); if (what < 3) { c += vec3(0.95, 0.97, 1.0) * flash * mix(0.35, 1.5, night); big += 0.7 * min(flash, 1.0); } if (what > 3) big += 0.6 * beat;
  }
  // (a plane too small to be made out has no red and green points either, and from afar only a faint warm one)
  float seen = gL / (uPx * dist); if (gMode < 3) c *= lone ? mix(0.30, 1.0, smoothstep(5.0, 16.0, seen)) : smoothstep(12.0, 34.0, seen);
  vec3 cc = comm(); c = mix(c, (cc * cc * 1.1 + 0.06) * (0.55 + 0.65 * max(c.r, max(c.g, c.b))) * mix(0.25, 1.0, night), uWC * (lone ? 0.92 : 0.35)); big += 0.45 * uWC; if (dot(c, c) < 1e-5) { none(); return; }
  // (never smaller than a point or two on the screen; less so at the globe's edge, where many stand close together)
  float edge = smoothstep(0.05, 0.5, dot(p, e0)); if (lone) c *= 0.35 + 0.65 * edge;
  float r = max(gL * (what > 7 ? 0.030 : lone ? 0.0 : gMode > 2 ? 0.020 : 0.030), uPx * dist * mix(1.2, mix(1.3, 2.2, edge), night)) * big; vec4 w = modelMatrix * vec4(P + e0 * gL * (lone ? 0.10 : 0.03), 1.0), e = viewMatrix * w; r *= min(1.0, gL / (gK.y * uK) * 1.5);
  e.xy += vQ * r * length(modelMatrix[0].xyz); vC = vec4(c, 0.0); gl_Position = projectionMatrix * e;
}`,
      fs: `
varying vec2 vQ; varying vec4 vC; flat varying float vW;
// how far from a limb that runs from a to b, r0 thick at a, r1 at b
float limb(vec2 p, vec2 a, vec2 b, float r0, float r1) { vec2 q = p - a, d = b - a; float t = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return length(q - d * t) - mix(r0, r1, t); }
float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
void main() {
  if (vW < 0.5) {   // the shadow: the plane's outline, its limbs run into one another as they blur
    vec2 q = vec2(abs(vQ.x), vQ.y); float w = vC.g, d0 = limb(q, vec2(0.0, 0.45), vec2(0.0, -0.47), 0.045, 0.030), d1 = limb(q, vec2(0.03, 0.11), vec2(0.48, -0.145), 0.070, 0.020), d2 = limb(q, vec2(0.0, -0.385), vec2(0.150, -0.455), 0.036, 0.016);
    float d = join(join(d0, d1, w), d2, w), a = 1.0 - smoothstep(-w * 1.1, w * 1.1, d); a *= vC.a * uA; gl_FragColor = vec4(vec3(0.008, 0.016, 0.034) * a, a); return;
  }
  float r = dot(vQ, vQ);
  if (vW > 5.5 && vW < 7.5) {   // a propeller's disc: the blades' blur, brighter where they pass
    float a = atan(vQ.y, vQ.x), b = 0.5 + 0.5 * cos(a * 6.0 - uTime * 21.0), rr = sqrt(r), e = fwidth(rr);
    a = (0.12 + 0.34 * b * b * b) * (1.0 - smoothstep(1.0 - e * 2.0, 1.0, rr)) * smoothstep(0.10, 0.25, rr) * uA; gl_FragColor = vec4(vC.rgb * a, a); return;
  }
  gl_FragColor = vec4(vC.rgb * (exp(-r * 9.0) + 0.22 * exp(-r * 3.0)) * max(1.0 - r, 0.0) * uA, 0.0);
}` });
    marks.geometry.instanceCount = 1;

    // ================= the trails: a ribbon along the way already flown, two streaks that spread into one and fade =================
    const SEG = PAGE ? 22 : 9, tc = new Float32Array(6 * (SEG + 1)), ti = new Uint16Array(6 * SEG);
    for (let s = 0; s <= SEG; s++) { tc.set([s / SEG, -1, 0, s / SEG, 1, 0], 6 * s); if (s < SEG) ti.set([2 * s, 2 * s + 2, 2 * s + 1, 2 * s + 1, 2 * s + 2, 2 * s + 3], 6 * s); }
    const trails = draw('planes trails', ti, tc, 7.5, { side: THREE.DoubleSide, more: over,
      vs: LG.GLSL + `
uniform float uPx; varying vec4 vQ; varying vec3 vP; varying vec4 vC;
void main() {
  int i = listed(gl_InstanceID); fly(i); vQ = vec4(position.xy, 1.0, 9.0); vP = vec3(0.0); vC = vec4(0.0);
  float th, s, a, len, far = uK < 0.999 ? sm((uK - 0.25) / 0.40) : 0.6, full = mix(0.62, 0.34, far); vec3 A, B; vec4 g; vec3 tint;   // (far: how much of the globe is in the picture: from far off a trail is short and faint)
  if (gMode > 2) {
    // the story's own plane: its trail as long as the way it has just come, clean behind its engines
    vec4 a4 = uBA[gMode - 3], b4 = uBB[gMode - 3], q4 = uBG[gMode - 3]; th = q4.x; len = gL; A = a4.xyz; B = b4.xyz; g = vec4(a4.w, b4.w, th, q4.y); tint = vec3(1.0);
    float to = q4.w, x = to > 0.0 ? 1.0 - q4.z : q4.z; s = q4.z - to * (0.47 * len + pow(position.x, 1.35) * 0.62) / th;
    float sh = 1.0 - pow(abs(2.0 * s - 1.0) + 1e-6, 2.0 + 2.0 * smoothstep(0.1, 0.8, th)); a = smoothstep(0.52, 0.86, sh) * step(0.0, s) * step(s, 1.0) * sm(x * th / 0.10); full = 0.92;
  } else {
    // (its age where this point stands: the trail stays where it was made, and goes on fading after its plane has landed)
    th = gD.x; float half0 = 0.5 / gD.z, air = half0 * (1.0 - gE.z), life = ${PAGE ? '7.5' : '6.5'} * mix(1.0, 0.72, far), age = pow(position.x, 1.35) * life, x = gQ.z - age / air; len = max(gK.y * uK, uMin * gK.y * distance(uEye, gN)); s = way(x) - 0.52 * len / th;
    float landed = 1.0 - sm((gQ.w - 1.0 + 0.5 * gE.z) / (0.5 * gE.z + 1e-4)), sh = 1.0 - pow(abs(2.0 * s - 1.0) + 1e-6, 2.0 + 2.0 * smoothstep(0.1, 0.8, th));
    a = gVis * landed * smoothstep(0.62, 0.86, sh) * step(0.0, x) * step(0.0, s); if (gQ.x < 0.0) s = 1.0 - s; A = gA.xyz; B = gB.xyz; g = vec4(gA.w, gB.w, gD.xy); tint = commOf(s);
  }
  s = clamp(s, 0.0, 1.0);
  vec3 P = arcPos(A, B, s, g), t = P - arcPos(A, B, s - 0.004 / th, g), p = normalize(P); P -= p * len * 0.06;
  float mu = dot(p, uSun) + 0.05; vec3 side = normalize(cross(t, uEye - P)); float w = len * (0.21 + 0.24 * pow(position.x, 1.25));
  // (the ribbon faces the eye; its two streaks stand apart along the wings, so from the side they are one; vQ.w: its width in
  // pixels, never drawn under a few: a streak thinner than a pixel is drawn wider and fainter, or it breaks into a comb)
  float one = uPx * distance(uEye, P); vQ.w = w / one; vQ.z = abs(dot(side, normalize(cross(t, p)))); P += side * position.y * max(w, 2.4 * one); vec4 W = modelMatrix * vec4(P, 1.0); vec3 v = normalize(toEye(W.xyz)); vec3 c = sunLight(mu) * 0.30 + skyLight(mu) * 0.55;
  c = mix(c, tint * tint * (c * 1.6 + 0.42), 0.92 * uWC); vP = P; if (gMode < 3) a *= (1.0 - 0.8 * past(P)) * rim(P) * rim(P);
  c = haze(c, p, v, mu, length(P) - 1.0); if (gMode < 3) c = mix(dimmed(c), c, 0.6 * uWC);
  vC = vec4(finish(c), a * max(mix(gMode > 2 ? 0.26 : 0.10, full, smoothstep(-0.10, 0.12, mu)), 0.60 * uWC) * mix(0.38, 1.0, smoothstep(0.0, 0.40, dot(p, v))));
  gl_Position = projectionMatrix * viewMatrix * W;
}`,
      fs: `
varying vec4 vQ; varying vec3 vP; varying vec4 vC;
void main() {
  // two cords, thin and sharp behind the engines; they swell, sink into beads, run into one and come apart into wisps
  float q = vQ.x, k = smoothstep(0.05, 0.60, q), fp = length(fwidth(vP)), n1 = mix(texture(tVol, vP * 21.0).a, 0.5, smoothstep(0.0006, 0.0021, fp)), n2 = mix(texture(tVol, vP * 90.0).a, 0.5, smoothstep(0.0002, 0.0007, fp)), wob = (n1 - 0.5) * 0.5 * smoothstep(0.05, 0.5, q);   // (seen along itself it would break into a comb)
  float slim = min(vQ.w / 2.4, 1.0), sep = mix(0.66, 0.16, k) * vQ.z * slim, w1 = mix(0.085, 0.40, smoothstep(0.0, 0.9, q)) * slim, w = length(vec2(w1, 0.75 / max(vQ.w, 2.4))), a0 = (vQ.y - sep + wob) / w, a1 = (vQ.y + sep + wob) / w;
  float c = min((exp(-a0 * a0) + exp(-a1 * a1)) * w1 / w, 1.0) * (1.0 - smoothstep(0.80, 1.0, abs(vQ.y)));
  float a = vC.a * uA * c * smoothstep(0.0, 0.03, q) * pow(1.0 - q, 1.1);
  if (a < 0.003) discard;
  a *= mix(1.0, smoothstep(0.30, 0.66, n1 * 0.55 + n2 * 0.45) * 1.5, smoothstep(0.06, 0.55, q));
  gl_FragColor = vec4(vC.rgb * a, a);
}` });

    // ================= the story's large planes, worked out here each frame: nose exactly at a line's tip =================
    // put(slot, q, s, dir, size, bend, k, out): the nose at s of the arc q; bend: the whole angle it turns by on the ground, k how
    // much of it is done, out: whether this is the way out after the turn (else the way in before it)
    const _n = [0, 0, 0], _b = [0, 0, 0], _f = V3(), _u = V3(), _r = V3(), _m1 = V3(), _x = V3(), swing = (v, a) => { _x.crossVectors(_u, v); v.multiplyScalar(Math.cos(a)).addScaledVector(_x, Math.sin(a)); }, BL = [0, 1, 2].map(k => D.data[4 * COLS * (D.big + k) + 13]);
    const taxi = 0.30, ground = (s, th, turn = 0) => taxi + (1 - taxi) * sm(Math.min(Math.min(s, 1 - s) * th / 0.10, (Math.min(s, 1 - s) - turn) / 0.10));
    function put(slot, q, s, dir, size, bend, k, out) {
      const N4 = F.uBN.value[slot], th = q.th, d = 0.006 / th; F.uBA.value[slot].set(q.a[0], q.a[1], q.a[2], q.ga); F.uBB.value[slot].set(q.b[0], q.b[1], q.b[2], q.gb); F.uBG.value[slot].set(th, q.lift, s, dir); ARCS.pos(q, s, _n); ARCS.pos(q, s - dir * d, _b);
      _u.set(_n[0], _n[1], _n[2]).normalize(); _f.set(_n[0] - _b[0], _n[1] - _b[1], _n[2] - _b[2]); const up = _f.dot(_u); _f.addScaledVector(_u, -up); const sl0 = up / _f.length(); _f.normalize();
      const sl = sl0 / Math.sqrt(1 + 1.8 * sl0 * sl0) * sm(Math.min(s, 1 - s) * th / 0.05);
      _m1.copy(_f); if (bend) { swing(_f, bend * (out ? k - 1 : k)); swing(_r.copy(_m1), out ? -bend : bend); _m1.lerp(_r, out ? 1 - k : k); }
      _f.addScaledVector(_u, sl).normalize(); F.uBF.value[slot].copy(_f);
      // (off the ground by its own half height; on the ground it swings about its middle, not its nose)
      const lift = 0.055 * size * (1 - sm(Math.min(s, 1 - s) * th / 0.05)), w = bend ? size * 0.5 : 0; _m1.sub(_f);
      N4.set(_n[0] + _u.x * lift - _m1.x * w, _n[1] + _u.y * lift - _m1.y * w, _n[2] + _u.z * lift - _m1.z * w, size);
    }
    const EX = W.arc(NET.index.get('LHR'), NET.index.get('JFK')); let hops = null, bends = null;
    // the turn between two hops: the signed angle about the airport's up from the way in to the way out
    function onPath(path) {
      hops = path && path.length > 1 ? path.slice(0, -1).map((u, k) => W.arc(u, path[k + 1])) : null; if (!hops) return;
      const head = (q, s) => { const a = ARCS.pos(q, s, [0, 0, 0]), b = ARCS.pos(q, s - 0.01, [0, 0, 0]), u = V3(...a).normalize(), f = V3(...a).sub(V3(...b)); return [f.addScaledVector(u, -f.dot(u)).normalize(), u]; };
      bends = hops.map((q, k) => { if (!k) return 0; const [a, u] = head(hops[k - 1], 1), [b] = head(q, 0); return Math.atan2(V3().crossVectors(a, b).dot(u), a.dot(b)); });
    }
    function big(S, t) {
      const N4 = F.uBN.value, near1 = F.uK.value, a = sm(S.world_ex_a / 0.6) * near1, e = S.world_ex, known = S.world_ex_t > 0;
      // London to New York: while the line draws, at its tip; then to and fro by the clock, from New York at world_ex_t (the story
      // time at which the line arrives; 0, not said: this one is gone as it lands, and the other comes up where the clock has it)
      N4[0].w = N4[1].w = N4[2].w = 0; if (W.uHero) W.uHero.value = 0;
      if (a > 0 && e > 0 && e < 1) put(0, EX, e, 1, BL[0] * a * sm(e / 0.05) * (known || e < 0.5 ? ground(e, EX.th) : ground(e, EX.th) * sm((1 - e) / 0.05)), 0, 0, false);
      if (W.uHero) W.uHero.value = N4[0].w;
      const w = known ? (e >= 1 ? 1 : 0) : sm((e - 0.92) / 0.08);
      if (a > 0 && w > 0) {
        const air = EX.th / 0.030 / (1 - RAMP), wait = 3, H = air + wait, c = (((t - (known ? S.world_ex_t : 0)) / H) % 2 + 2) % 2, home = c < 1, f = (c % 1) * H, x = Math.min(1, Math.max(0, (f - wait) / air));
        const s = way(x), g = home ? 1 - s : s;
        put(1, EX, g, home ? -1 : 1, BL[1] * a * w * ground(g, EX.th), f < wait ? Math.PI : 0, sm(f / wait), true);
      }
      const p = S.world_path, b = sm(S.world_path_a / 0.6) * near1;
      if (hops && p > 0 && b > 0) {
        const k = Math.min(hops.length - 1, Math.floor(p)), f = Math.min(1, p - k), T = 0.03, q = hops[k];
        const into = f > 1 - T && k + 1 < hops.length, out = f < T && k > 0;
        put(2, q, f, 1, BL[2] * b * sm(p / 0.03) * ground(f, q.th, T), into ? bends[k + 1] : out ? bends[k] : 0, into ? sm((f - 1 + T) / (2 * T)) : sm(0.5 + f / (2 * T)), out); if (W.uHero) W.uHero.value = N4[2].w;
      }
    }

    // ================= each frame: uniforms only =================
    const from = new Map(), T0 = performance.now() - 10000, now = () => (performance.now() - T0) / 1000; let drawn = false, clock = 0, fresh = -9;
    // a choice made in explore mode (the community shown alone, the airport picked): the change takes half a second of the
    // viewer's time, not the story's (taken back half way, it goes back from where it stands)
    const turn = since => { fresh = now(); return fresh - Math.max(0, 0.5 - (fresh - since)); };
    const eased = (u, v) => { if (u.y !== v) { from.set(u, u.x === v ? turn(from.get(u) || 0) : now()); u.x = drawn ? u.y : v; u.y = v; } u.z = Math.min(1, (now() - (from.get(u) || 0)) * 2); };
    const P = { t: 0, share: 1, seen: 1, fan: [0, 0], key: 0 };
    function update(S, t) {
      clock = t; P.t = F.uT.value = ((t % M) + M) % M; F.uNow.value = now() - fresh < 0.6 ? now() : 1e5; P.share = S.world_planes * (1 - 0.45 * Math.min(1, S.world_degh + S.world_btwh));   // (fewer while the towers stand: they are what is looked at. uNow: the viewer's clock while something turns, else at rest, so the same time shows the same)
      F.uWC.value = S.world_wcomm;
      F.uCut.value.set(S.world_rnd, S.world_tgt, S.world_xrm); eased(F.uIso.value, S.world_iso); eased(F.uSel.value, S.world_sel);
      P.fan[0] = S.world_ams_a > 0 ? S.world_ams : 0; P.fan[1] = S.world_anc_a > 0 ? S.world_anc : 0; F.uFan.value.set(P.fan[0], P.fan[1]); big(S, t);
    }

    // ================= which planes the eye can see, and how fine: some frames apart =================
    const isNear = new Uint8Array(N), size = new Float32Array(N), nearMax = NEAR, bins = new Int32Array(64), _c = V3(), _m = new THREE.Matrix4(), last = { n: 0, t: -1e9, eye: V3(), dir: V3(), fr: -1, w: 0 }, d = D.data, calc = D.calc, _o = { s: 0, vis: 0 };
    // where plane i is (into _c) and its share of its size, as fly() above
    function at(i) {
      const a = 32 * i, mode = d[a + 19], th = d[a + 8]; let s;
      if (mode > 2) { const b = F.uBN.value[mode - 3]; _c.set(b.x, b.y, b.z); return b.w; }
      let vis = 1, trail = d[a + 23];
      if (!mode) {
        vis = sm((P.seen * 1.08 - d[a + 16]) / 0.08); if (vis <= 0) return 0;
        const c = 2 * ((P.t * d[a + 10] + d[a + 11]) % 1), f = c % 1; sw[i] = c < 1 ? 1 : -1; const x = Math.min(1, Math.max(0, (f - 0.5 * d[a + 22]) / (1 - d[a + 22])));
        s = way(x); if (c >= 1) s = 1 - s;
      } else { const f = P.fan[mode - 1]; if (f <= 0) return 0; s = Math.min(1, Math.max(0, (f - d[a + 31] * SPREAD) / (1 - SPREAD))); }
      const e = 6 * i, sn = calc[e], w1 = sn < 1e-6 ? 1 - s : Math.sin((1 - s) * th) / sn, w2 = sn < 1e-6 ? s : Math.sin(s * th) / sn, r = 1 + d[a + 3] + (d[a + 7] - d[a + 3]) * s + calc[e + 1] * (1 - Math.pow(Math.abs(2 * s - 1), calc[e + 2]));
      _c.set((w1 * d[a] + w2 * d[a + 4]) * r, (w1 * d[a + 1] + w2 * d[a + 5]) * r, (w1 * d[a + 2] + w2 * d[a + 6]) * r);
      vis *= sm(Math.min(s, 1 - s) * th / Math.min(0.055 * F.uK.value, 0.42 * th)); return vis > 0 ? vis * d[a + 13] : trail && s > 0 ? -1 : 0;
    }
    const seen = [], trailed = []; let geoN = [0, 0, 0, 0];   // near, the story's, far, trails
    // two planes on top of each other on the screen look like one gone wrong: the later in the list steps aside for as long
    // as they are, in the viewer's own half second. Small ones keep a little sky round them, so a busy place is a scatter of
    // glints and no swarm; large ones make way for one they would touch, the largest only for one beside them on the same way
    const sx = new Float32Array(N), sy = new Float32Array(N), sw = new Int8Array(N), head = new Int16Array(4096), next = new Int16Array(N), ways = D.ways, CELL = 40;
    function crowd(n, jump) {
      head.fill(-1);
      for (let k = 0; k < n; k++) {
        const i = seen[k]; if (i >= D.every) break;
        const big1 = size[i] > 18, was = hush[i] > 0, m = was ? 1.3 : 1, far1 = Math.min(3, Math.ceil(m * (big1 ? 1.1 * size[i] : 26) / CELL)), X = Math.floor(sx[i] / CELL), Y = Math.floor(sy[i] / CELL); let no = false;
        for (let y = Y - far1; y <= Y + far1 && !no; y++) for (let x = X - far1; x <= X + far1 && !no; x++) for (let j = head[(y & 63) * 64 + (x & 63)]; j >= 0; j = next[j]) {
          const both = size[i] + size[j], r = m * (big1 ? 0.55 * both : Math.max(24, 0.6 * both)), dx = sx[i] - sx[j], dy = sy[i] - sy[j], q = dx * dx + dy * dy; if (q > r * r) continue;
          if (big1 && (size[i] > 45 || q > 0.17 * both * both * m * m) && (ways[3 * i] * ways[3 * j] + ways[3 * i + 1] * ways[3 * j + 1] + ways[3 * i + 2] * ways[3 * j + 2]) * sw[i] * sw[j] < 0.8) continue; no = true; break;
        }
        if (was !== no) hush[i] = (no ? 1 : -1) * (jump ? 1e-3 : turn(Math.abs(hush[i])));
        if (!no) { const c = (Y & 63) * 64 + (X & 63); next[i] = head[c]; head[c] = i; }
      }
    }
    const put1 = (k, i) => { list[2 * k] = i; list[2 * k + 1] = hush[i]; };
    function sort(cam, view, jump) {
      const e = W.eye, De = e.length(), aH = Math.acos(Math.min(1, 1 / De)), k = F.uK.value, m0 = F.uMin.value, M4 = _m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(W.set.group.matrixWorld).elements;
      const fx = 1 / (cam.projectionMatrix.elements[0] * F.uPx.value), fy = 1 / (cam.projectionMatrix.elements[5] * F.uPx.value);   // (from the screen's -1 to 1 to pixels)
      let n = 0, nt = 0, top = 0; bins.fill(0);
      for (let i = 0; i < N; i++) {
        const v = at(i); size[i] = 0; if (v === 0) continue;
        // behind the globe: further round than where the line of sight touches the sphere and then rises to its height
        const r = _c.length(), co = _c.dot(e) / (r * De), ang = Math.acos(Math.max(-1, Math.min(1, co))), hid = ang - aH - Math.acos(1 / Math.max(1, r)); if (hid > 0.32) continue;
        const w = M4[3] * _c.x + M4[7] * _c.y + M4[11] * _c.z + M4[15], x = M4[0] * _c.x + M4[4] * _c.y + M4[8] * _c.z + M4[12], y = M4[1] * _c.x + M4[5] * _c.y + M4[9] * _c.z + M4[13], out = !view ? 0 : w <= 0 ? 99 : Math.max(Math.abs(x), Math.abs(y)) / Math.max(w, 1e-6);
        if ((d[32 * i + 23] || i >= D.big) && out < 2.4) trailed[nt++] = i;
        if (v < 0 || hid > 0.04 || out > (i < D.big ? 1.25 : 1.7)) continue;
        sx[i] = w > 0 ? x / w * fx : 1e5 + 200 * i; sy[i] = w > 0 ? y / w * fy : 0;
        const dist = _c.distanceTo(e), L = d[32 * i + 19] > 2 ? v : Math.max(v * k, m0 * v * dist), px = L / dist / F.uPx.value * (isNear[i] ? 1.18 : 1);
        size[i] = px; bins[Math.min(63, Math.floor(8 * Math.log2(Math.max(1, px))))]++; seen[n++] = i;
      }
      crowd(n, jump);
      // near: those that are larger on the screen than some 19 pixels, and never more than nearMax of them (the largest)
      let b = 63, c = 0; while (b > 0 && c + bins[b] <= nearMax) c += bins[b--]; const cut = Math.max(PAGE ? 19 : 26, Math.pow(2, (b + 1) / 8));
      // (the list: the near ones, the story's own, the far ones, then whose trails show)
      let nn = 0, nh = 0; for (let j = 0; j < n; j++) { const i = seen[j], on = i < D.big && size[i] >= cut; isNear[i] = on ? 1 : 0; if (on) put1(top++, i); } nn = top;
      for (let j = 0; j < n; j++) if (seen[j] >= D.big) { put1(top++, seen[j]); nh++; }
      for (let j = 0; j < n; j++) if (seen[j] < D.big && !isNear[seen[j]]) put1(top++, seen[j]);
      for (let j = 0; j < nt; j++) put1(top++, trailed[j]);
      tLs.needsUpdate = true; geoN = [nn, nh, n - nn - nh, nt];
      near.geometry.instanceCount = nn; hero.geometry.instanceCount = nh; hero.material.uniforms.uOff.value = nn; far.geometry.instanceCount = n - nn - nh; far.material.uniforms.uOff.value = nn + nh;
      uNear.value = nn + nh; marks.geometry.setDrawRange(0, 6 * ((nn + nh) * QN + n - nn - nh)); trails.geometry.instanceCount = nt; trails.material.uniforms.uOff.value = n;
      for (const m of [near, hero, far, trails]) m.visible = m.geometry.instanceCount > 0; marks.visible = n > 0;
    }
    const _s = new THREE.Vector2(), _d = V3();   // (the way the camera looks, read from its matrix: a headset's eye keeps its pose only there)
    function look(r, cam) {
      F.uEye.value.copy(W.eye); const fr = r.info.render.frame; if (W.xr && last.fr === fr) return; last.fr = fr; drawn = true;
      // (a page: planes shrink as the eye comes nearer, but less than they come nearer, and to a tenth at most: who leans in
      // to one sees it grow; never below 7 pixels; in a headset a plane has one size, as a model in the room has)
      const px = 2 / (cam.projectionMatrix.elements[5] * Math.max(1, r.getSize(_s).y)); F.uPx.value = W.xr ? 0.0007 : px;
      F.uK.value = W.xr ? 1 : Math.max(0.10, Math.pow(Math.max(0.04, W.dist - 1) / 2.6, 0.55)); F.uMin.value = W.xr ? 0 : 6.4 * px / 0.0202; F.uRim.value = W.xr ? 0 : sm((W.dist - 1.35) / 0.8); F.uDark.value = W.xr ? 0.55 : 0.50;
      P.seen = F.uShare.value = P.share * (W.xr ? 1 : 1 - 0.40 * sm((W.dist - 1.5) / 1.8));   // (from far off fewer of them, or they would be a rash)
      const E = cam.matrixWorld.elements, h = Math.max(0.05, W.dist - 1); _d.set(-E[8], -E[9], -E[10]).normalize(); const moved = last.eye.distanceTo(W.eye) / h, turned = _d.distanceTo(last.dir), jump = Math.abs(clock - last.t) > 0.6 || moved > 0.2 || turned > 0.15; last.n++;
      const sig = P.seen * 7 + P.fan[0] * 31 + P.fan[1] * 57 + F.uBN.value[0].w * 101 + F.uBN.value[1].w * 211 + F.uBN.value[2].w * 307;
      if (!jump && last.n < 3) return; if (!jump && last.n < 8 && moved < 0.02 && turned < 0.02 && sig === last.w) return;
      last.n = 0; last.t = clock; last.w = sig; last.eye.copy(W.eye); last.dir.copy(_d); sort(cam, !W.xr, jump);
    }

    // explore's closures: a byte an airport; a flight to or from a closed one shrinks away in the viewer's next half second
    function closed(bytes) {
      let ch = false; for (let i = 0; i < N; i++) { const on = !!(bytes && (bytes[d[32 * i + 20]] || bytes[d[32 * i + 21]])); if (on === off[i] > 0) continue; off[i] = (on ? 1 : -1) * (drawn ? turn(Math.abs(off[i])) : 1e-3); ch = true; }
      if (ch) tOff.needsUpdate = true;
    }
    return { group, update, look, closed, onPath, counts: () => geoN, facts: D };
  };
  make.prep = prep; make.D = D; return make;
})();
