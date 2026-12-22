// Where a flight is (a file of helpers, not a set): one curve, the same in JavaScript and in GLSL, for the planes, the
// route lines, the highlights and the picking. A flight climbs off its airport's ground, cruises over the clouds and the
// mountains and comes down on the other's. ARCS.make(W) fills W with the network's heights and routes:
//   W.net           AIRNET (NET, A, bfs ...)
//   W.gh            Float32Array N: the drawn ground's height under each airport (radii over the sphere of 1)
//   W.height(p)     the highest ground near a direction [x, y, z] (0 over water), from data/relief.bin
//   W.route         { th, lift } Float32Array E each: the route's angle, and how much higher it must cruise to clear the land
//   W.lift(u, v)    the same for any two airports; W.arc(u, v) -> { a, b, th, ga, gb, lift } for ARCS.pos and the uniforms
// Where the hills stand close round an airport (Lima, Santiago, Kathmandu) a flight climbs off it more steeply: how much so
// at each end is the whole part of its lift (16 x the step at A + the step at B; 0 for nearly all), the rest is the lift.
const ARCS = (() => {
  const { NET } = AIRNET, sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // how high over the line between the two grounds a flight of th radians cruises, and its shape: s 0 to 1 along it
  const cruise = th => Math.min(0.030 + 0.050 * Math.pow(th / Math.PI, 0.8), 0.26 * th + 0.004);
  const STEEP = 1.2, bow = th => 2 + 2 * sm((th - 0.1) / 0.7), shape = (s, th, k = 0) => 1 - Math.pow(Math.abs(2 * s - 1), bow(th) + STEEP * (s < 0.5 ? k >> 4 : k & 15));
  const angle = (a, b) => 2 * Math.asin(Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2));
  // a flight's place at s: into o, an array of three
  function pos(q, s, o) {
    const { a, b, th } = q, sn = Math.sin(th), w1 = sn < 1e-6 ? 1 - s : Math.sin((1 - s) * th) / sn, w2 = sn < 1e-6 ? s : Math.sin(s * th) / sn;
    const k = Math.floor(q.lift), r = 1 + q.ga + (q.gb - q.ga) * s + (cruise(th) + q.lift - k) * shape(s, th, k);
    o[0] = (w1 * a[0] + w2 * b[0]) * r; o[1] = (w1 * a[1] + w2 * b[1]) * r; o[2] = (w1 * a[2] + w2 * b[2]) * r; return o;
  }
  // the same in GLSL: g = (ground at A, ground at B, th, lift)
  const GLSL = `
float arcCruise(float th) { return min(0.030 + 0.050 * pow(th / 3.14159265, 0.8), 0.26 * th + 0.004); }
vec3 arcPos(vec3 A, vec3 B, float s, vec4 g) {
  float sn = sin(g.z), w1 = sn < 1e-5 ? 1.0 - s : sin((1.0 - s) * g.z) / sn, w2 = sn < 1e-5 ? s : sin(s * g.z) / sn;
  float k = floor(g.w), a = floor(k / 16.0), sh = 1.0 - pow(abs(2.0 * s - 1.0) + 1e-6, 2.0 + 2.0 * smoothstep(0.1, 0.8, g.z) + 1.2 * (s < 0.5 ? a : k - 16.0 * a));
  return (w1 * A + w2 * B) * (1.0 + mix(g.x, g.y, s) + (arcCruise(g.z) + g.w - k) * sh);
}
`;
  const D = { relief: null, ports: null, route: null, k: 0, steep: new Map(), near: null, at: null, tri: 0 };
  const height = p => {
    if (!D.relief) return 0;
    const i = Math.floor((Math.atan2(-p[2], p[0]) / 6.2831853 + 0.5) * 1024) & 1023, j = Math.min(511, Math.max(0, Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, p[1]))) / Math.PI) * 512)));
    return D.relief[1024 * j + i] / 255 * 0.06;
  };
  const P3 = i => [NET.P[3 * i], NET.P[3 * i + 1], NET.P[3 * i + 2]], _q = { a: null, b: null, th: 0, ga: 0, gb: 0, lift: 0 }, _p = [0, 0, 0];
  function lift(u, v) {
    const a = P3(u), b = P3(v), th = angle(a, b), ga = D.gh[u], gb = D.gh[v], c = cruise(th), n = Math.min(24, 4 + Math.ceil(th * 30)); let m = 0;
    _q.a = a; _q.b = b; _q.th = th; _q.ga = ga; _q.gb = gb; _q.lift = 0;
    for (let k = 1; k < n; k++) {
      const s = k / n, w = shape(s, th); if (s < 0.1 || s > 0.9) continue;
      pos(_q, s, _p); const l = Math.hypot(_p[0], _p[1], _p[2]); _p[0] /= l; _p[1] /= l; _p[2] /= l;
      m = Math.max(m, (height(_p) + 0.006 - (ga + (gb - ga) * s + c * w)) / w);
    }
    return Math.min(0.03, m);
  }
  // the ends of the routes that a hill stands close to: looked for in the coarse heights, then measured against the drawn
  // ground itself (its triangles), so that the line clears what is seen and no other end is made steep for nothing
  const CLEAR = 0.0026, G = 96, cell = (x, y, z) => (((x + 1) / 2 * G | 0) * G + ((y + 1) / 2 * G | 0)) * G + ((z + 1) / 2 * G | 0);
  const over = (q, d, h) => h + CLEAR * sm(d / 0.02) - q.ga - (q.gb - q.ga) * d / q.th;   // (how high it must be over its two grounds' line, d from its end)
  function hills(e) {
    const { eu, ev } = NET, th = D.route.th[e];
    for (let end = 0; end < 2; end++) {
      const u = end ? ev[e] : eu[e], v = end ? eu[e] : ev[e]; _q.a = P3(u); _q.b = P3(v); _q.th = th; _q.ga = D.gh[u]; _q.gb = D.gh[v]; _q.lift = D.route.lift[e];
      const at = d => { pos(_q, d / th, _p); const l = Math.hypot(_p[0], _p[1], _p[2]); _p[0] /= l; _p[1] /= l; _p[2] /= l; return l - 1; }, far = Math.min(0.085, 0.45 * th); let low = false;
      for (const d of [0.007, 0.014, 0.022, 0.033, 0.05, 0.075]) if (d < far && at(d) < height(_p) + CLEAR * sm(d / 0.02)) { low = true; break; }
      if (!low) continue;
      const n = { e, end, d: [], h: [] }; D.near.push(n);
      for (let d = 0.003; d < far; d += 0.0012 + 0.06 * d) { at(d); const k = n.d.length, c = cell(_p[0], _p[1], _p[2]); n.d.push(d); n.h.push(0); if (!D.at.has(c)) D.at.set(c, []); D.at.get(c).push([_p[0], _p[1], _p[2], n, k]); }
    }
  }
  function measure(t0, ms) {
    const g = LG.L.mesh, p = g.getAttribute('position').array, h = g.getAttribute('aH').array, x = g.index.array, m = x.length / 3, e = 0.002;
    const det = (q, a, b) => q[0] * (p[a + 1] * p[b + 2] - p[a + 2] * p[b + 1]) + q[1] * (p[a + 2] * p[b] - p[a] * p[b + 2]) + q[2] * (p[a] * p[b + 1] - p[a + 1] * p[b]), f = v => (v + 1) / 2 * G | 0;
    for (; D.tri < m; D.tri++) {
      if (!(D.tri & 511) && performance.now() - t0 > ms) return false;
      const i = x[3 * D.tri], j = x[3 * D.tri + 1], k = x[3 * D.tri + 2], a = 3 * i, b = 3 * j, c = 3 * k;
      const lo = o => f(Math.min(p[a + o], p[b + o], p[c + o]) - e), hi = o => f(Math.max(p[a + o], p[b + o], p[c + o]) + e), x1 = hi(0), y0 = lo(1), y1 = hi(1), z0 = lo(2), z1 = hi(2);
      for (let X = lo(0); X <= x1; X++) for (let Y = y0; Y <= y1; Y++) for (let Z = z0; Z <= z1; Z++) {
        const l = D.at.get((X * G + Y) * G + Z); if (!l) continue;
        for (const q of l) { const u = det(q, b, c), v = det(q, c, a), w = det(q, a, b), s = u + v + w; if (u >= 0 && v >= 0 && w >= 0 && s > 0) q[3].h[q[4]] = Math.max(q[3].h[q[4]], (u * h[i] + v * h[j] + w * h[k]) / s); }
      }
    }
    return true;
  }
  function steep() {
    const { eu, ev, N } = NET, { th: TH, lift: LI } = D.route;
    for (const { e, end, d, h } of D.near) {
      const u = end ? ev[e] : eu[e], v = end ? eu[e] : ev[e], th = TH[e], c = cruise(th) + LI[e] % 1; let p = 0; _q.th = th; _q.ga = D.gh[u]; _q.gb = D.gh[v];
      for (let k = 0; k < d.length; k++) { const y = Math.min(0.97, over(_q, d[k], h[k]) / c); if (y > 0) p = Math.max(p, Math.log(1 - y) / Math.log(1 - 2 * d[k] / th)); }
      const k = Math.min(15, Math.ceil((p - bow(th)) / STEEP)); if (k <= 0) continue;
      LI[e] += end ? k : 16 * k; D.steep.set(eu[e] * N + ev[e], Math.floor(LI[e]));
    }
    D.near = D.at = null; return true;
  }
  // the load's steps: the heights read, then every route's angle and lift, some thousands a call, then the steep ends
  function prep(ms) {
    if (!D.gh) {
      const u = LG.L.ports; D.gh = new Float32Array(NET.N); if (u) for (let i = 0; i < NET.N; i++) D.gh[i] = u[i] / 65535 * 0.06;
      D.relief = LG.L.relief; D.route = { th: new Float32Array(NET.E), lift: new Float32Array(NET.E) }; D.near = []; D.at = new Map();
    }
    const t0 = performance.now(), { eu, ev, E } = NET;
    while (D.k < E) { const e = D.k++; D.route.lift[e] = lift(eu[e], ev[e]); D.route.th[e] = _q.th; if (D.relief) hills(e); if (!(D.k & 63) && performance.now() - t0 > ms) return false; }
    return !D.near || !LG.L.mesh || (measure(t0, ms) && steep());
  }
  // any two airports' lift, with how steeply it climbs at each end where it is one of the routes
  const lifted = (u, v) => { const k = D.steep.get(u * NET.N + v), r = D.steep.get(v * NET.N + u); return lift(u, v) + (k !== undefined ? k : r !== undefined ? 16 * (r & 15) + (r >> 4) : 0); };
  function make(W) {
    W.net = AIRNET; W.gh = D.gh; W.height = height; W.route = D.route; W.lift = lifted;
    W.arc = (u, v) => { const a = P3(u), b = P3(v); return { a, b, th: angle(a, b), ga: D.gh[u], gb: D.gh[v], lift: lifted(u, v) }; };
    return W;
  }
  return { prep, make, pos, shape, cruise, angle, GLSL, P3 };
})();
