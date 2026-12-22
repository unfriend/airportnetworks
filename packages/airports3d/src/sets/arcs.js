// Where a flight is (a file of helpers, not a set): one curve, the same in JavaScript and in GLSL, for the planes, the
// route lines, the highlights and the picking. A flight climbs off its airport's ground, cruises over the clouds and the
// mountains and comes down on the other's. ARCS.make(W) fills W with the network's heights and routes:
//   W.net           AIRNET (NET, A, bfs ...)
//   W.gh            Float32Array N: the drawn ground's height under each airport (radii over the sphere of 1)
//   W.height(p)     the highest ground near a direction [x, y, z] (0 over water), from data/relief.bin
//   W.route         { th, lift } Float32Array E each: the route's angle, and how much higher it must cruise to clear the land
//   W.lift(u, v)    the same for any two airports; W.arc(u, v) -> { a, b, th, ga, gb, lift } for ARCS.pos and the uniforms
const ARCS = (() => {
  const { NET } = AIRNET, sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // how high over the line between the two grounds a flight of th radians cruises, and its shape: s 0 to 1 along it
  const cruise = th => Math.min(0.030 + 0.050 * Math.pow(th / Math.PI, 0.8), 0.26 * th + 0.004);
  const shape = (s, th) => 1 - Math.pow(Math.abs(2 * s - 1), 2 + 2 * sm((th - 0.1) / 0.7));
  const angle = (a, b) => 2 * Math.asin(Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2));
  // a flight's place at s: into o, an array of three
  function pos(q, s, o) {
    const { a, b, th } = q, sn = Math.sin(th), w1 = sn < 1e-6 ? 1 - s : Math.sin((1 - s) * th) / sn, w2 = sn < 1e-6 ? s : Math.sin(s * th) / sn;
    const r = 1 + q.ga + (q.gb - q.ga) * s + (cruise(th) + q.lift) * shape(s, th);
    o[0] = (w1 * a[0] + w2 * b[0]) * r; o[1] = (w1 * a[1] + w2 * b[1]) * r; o[2] = (w1 * a[2] + w2 * b[2]) * r; return o;
  }
  // the same in GLSL: g = (ground at A, ground at B, th, lift)
  const GLSL = `
float arcCruise(float th) { return min(0.030 + 0.050 * pow(th / 3.14159265, 0.8), 0.26 * th + 0.004); }
vec3 arcPos(vec3 A, vec3 B, float s, vec4 g) {
  float sn = sin(g.z), w1 = sn < 1e-5 ? 1.0 - s : sin((1.0 - s) * g.z) / sn, w2 = sn < 1e-5 ? s : sin(s * g.z) / sn;
  float sh = 1.0 - pow(abs(2.0 * s - 1.0) + 1e-6, 2.0 + 2.0 * smoothstep(0.1, 0.8, g.z));
  return (w1 * A + w2 * B) * (1.0 + mix(g.x, g.y, s) + (arcCruise(g.z) + g.w) * sh);
}
`;
  const D = { relief: null, ports: null, route: null, k: 0 };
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
  // the load's steps: the heights read, then every route's angle and lift, some thousands a call
  function prep(ms) {
    if (!D.gh) {
      const u = LG.L.ports; D.gh = new Float32Array(NET.N); if (u) for (let i = 0; i < NET.N; i++) D.gh[i] = u[i] / 65535 * 0.06;
      D.relief = LG.L.relief; D.route = { th: new Float32Array(NET.E), lift: new Float32Array(NET.E) };
    }
    const t0 = performance.now(), { eu, ev, E } = NET;
    while (D.k < E) { const e = D.k++; D.route.lift[e] = lift(eu[e], ev[e]); D.route.th[e] = _q.th; if (!(D.k & 63) && performance.now() - t0 > ms) return false; }
    return true;
  }
  function make(W) {
    W.net = AIRNET; W.gh = D.gh; W.height = height; W.route = D.route; W.lift = lift;
    W.arc = (u, v) => { const a = P3(u), b = P3(v); return { a, b, th: angle(a, b), ga: D.gh[u], gb: D.gh[v], lift: lift(u, v) }; };
    return W;
  }
  return { prep, make, pos, shape, cruise, angle, GLSL, P3 };
})();
