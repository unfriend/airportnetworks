// The ride (data/cell.bin, src/models/cell.mjs and cell-atoms.py; the virus itself is the door's, data/virus.bin; what is measured and what is drawn: src/notes/cell.md). Units: 1 um, the origin at
// WORLD.SITE, the cell's skin y 0, the cut plane z 0: of the cell one sees what lies behind it. What is as small as a protein is made in nanometres and set in with a size of .001.
// cell_ride 0 to 1: motors carry the bubble along a rail from the skin to beside the nucleus: at walking pace first, then fast, then slowly again. cell_acid 0 to 1: pumps in the bubble's wall let acid in; the cut
// goes back through the virus. cell_melt 0 to .7: the hooks spring, grip the wall, fold back, the two skins meet and a hole opens; .7 to 1 it widens and the eight threads slip out. cell_go 0 to .5: they are taken to the
// nucleus, where sets/core.js has them from story second 254.0 on. cell_full 0 to 1: the cell fills with new parts on their way up.
// The bubble, the virus's skin and the hole between them are one kind of surface: a line turned about the axis X on which the two skins meet, worked out from a few numbers a frame (FUSE), and everything that stands on them is
// carried along by the same map.
const CELL = (() => {
  const c01 = x => (x < 0 ? 0 : x > 1 ? 1 : x), sm = (a, b, x) => { x = c01((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  // (a param of the score's is eased; this gives back how much of its time has gone)
  const even = u => (u <= 0 ? 0 : u >= 1 ? 1 : .5 - Math.sin(Math.asin(1 - 2 * u) / 3));
  const rnd = s => () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; };
  // ---- a curve through points, by its own length ----
  function curve(P, n) {
    const X = [], S = [0]; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], t = (p, q) => Math.max(1e-4, Math.sqrt(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))), h1 = t(b, c), h0 = i ? t(a, b) : h1, h2 = i + 2 < P.length ? t(c, d) : h1; for (let k = i ? 1 : 0; k <= n; k++) { const x = k / n, x2 = x * x, x3 = x2 * x; X.push([0, 1, 2].map(j => { const m1 = i ? ((b[j] - a[j]) / h0 - (c[j] - a[j]) / (h0 + h1) + (c[j] - b[j]) / h1) * h1 : c[j] - b[j], m2 = i + 2 < P.length ? ((c[j] - b[j]) / h1 - (d[j] - b[j]) / (h1 + h2) + (d[j] - c[j]) / h2) * h1 : c[j] - b[j]; return (2 * x3 - 3 * x2 + 1) * b[j] + (x3 - 2 * x2 + x) * m1 + (3 * x2 - 2 * x3) * c[j] + (x3 - x2) * m2; })); } }
    for (let i = 1; i < X.length; i++) S.push(S[i - 1] + Math.hypot(X[i][0] - X[i - 1][0], X[i][1] - X[i - 1][1], X[i][2] - X[i - 1][2])); const N = X.length;
    // at(s, o): the place there and the way it runs, into o (six numbers)
    return { X, S, all: S[N - 1], at(s, o) { let a = 0, b = N - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const d = S[b] - S[a], w = c01((s - S[a]) / d), A = X[a], B = X[b], A0 = X[Math.max(0, a - 1)], B1 = X[Math.min(N - 1, b + 1)]; let l = 0; for (let k = 0; k < 3; k++) { o[k] = A[k] + (B[k] - A[k]) * w; o[3 + k] = (B[k] - A0[k]) * (1 - w) + (B1[k] - A[k]) * w; l += o[3 + k] * o[3 + k]; } l = Math.sqrt(l); for (let k = 3; k < 6; k++) o[k] /= l; return o; } };
  }
  const RAIL = [[-.40, -.030, -.012], [-.08, -.176, -.012], [.22, -.40, -.012], [.55, -.90, -.012], [.86, -1.8, -.012], [1.0, -3.2, -.012], [.93, -5.0, -.012], [.80, -6.8, -.012], [.80, -8.2, -.012], [.875, -9.0, -.012], [1.15, -10.2, -.05], [2.0, -11.8, -.45], [3.6, -14.0, -1.3], [5.0, -17, -1.9]];
  const rail = curve(RAIL, 40), near = (x, y) => { let b = 0, d = 1e9; rail.X.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; b = i; } }); return rail.S[b]; }, S0 = near(-.08, -.176), S1 = near(.875, -9.0);
  // ---- the ride: how far the bubble has come (um along the rail) and how far the feet have walked (nm), over the ride's own 14 seconds. Fast, the feet go on at a walk's beat: nobody could follow them there ----
  const T0 = 211.5, LONG = 14, NT = 700, way = new Float64Array(NT + 1), legs = new Float64Array(NT + 1), SLOW = .064; {
    const walk = t => sm(.3, 1.3, t) * (1 - sm(12.7, 13.9, t)), run = t => sm(4.6, 7.4, t) * (1 - sm(10.8, 13.5, t)); let a = 0, b = 0; for (let i = 1; i <= NT; i++) { const t = (i - .5) / NT * LONG; a += walk(t); b += run(t); } const h = LONG / NT, V = (S1 - S0 - SLOW * a * h) / (b * h);
    for (let i = 1; i <= NT; i++) { const t = (i - .5) / NT * LONG, v = SLOW * walk(t) + V * run(t); way[i] = way[i - 1] + v * h; legs[i] = legs[i - 1] + Math.min(1000 * v, 1000 * SLOW * (1 + .25 * run(t))) * h; }
  }
  const read = (A, u) => { const x = c01(u) * NT, i = Math.min(NT - 1, Math.floor(x)); return A[i] + (A[i + 1] - A[i]) * (x - i); };
  // ---- the feet: each stands on a place of the rail's own (one every 8.2 nm) and goes on by a step of its own length, now one, now the other, now the same again ----
  const SITE = 8.2, steps = [[], []]; {
    const r = rnd(4243), at = [0, SITE]; let last = 0, mean = SITE / 2, q = 0; const end = legs[NT] + 200;
    while (mean < end) { const rear = at[0] < at[1] ? 0 : 1; let k = r() < .82 ? rear : 1 - rear; const gap = at[1 - k] - at[k]; let to = at[k] + SITE * (k === rear ? Math.max(1, Math.round(gap / SITE) + (r() < .55 ? 1 : r() < .6 ? 2 : 0)) : 1); if (to - at[1 - k] > 3.1 * SITE) { k = 1 - k; to = at[1 - k] + SITE; } const m1 = mean + (to - at[k]) / 2; steps[k].push([mean - SITE / 2 + .18 * (m1 - mean), mean - SITE / 2 + .82 * (m1 - mean), at[k], to, r() - .5, r()]); at[k] = to; mean = m1; last = k; q = m1; }
  }
  // where foot k is when the body has walked q nm: into o: ahead of its place under the body, off the rail, to the side
  function foot(k, q, o) { const L = steps[k]; let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m][0] <= q) a = m + 1; else b = m; } const e = L[Math.max(0, a - 1)]; const x = a ? c01((q - e[0]) / (e[1] - e[0])) : 0, w = x * x * (3 - 2 * x), lift = Math.sin(Math.PI * x); o[0] = e[2] + (e[3] - e[2]) * w - q - (k ? SITE : 0); o[1] = lift * (4.5 + 2.5 * e[5]); o[2] = lift * (e[4] * 7); return o; }

  // ---- where the eight threads go: from the hole down to the gate, in a file (the last place is sets/core.js's too: SPEC.md, section 4); thread k's place on that way when w (0 to 1) of the time has gone ----
  const GATE = [1.5, -13.2, -2.6], GN = [.082, .817, .571], gate = d => GATE.map((x, k) => x + GN[k] * d), GO = curve([[1.088, -9.062, 0], [1.24, -9.35, -.05], [1.42, -10.3, -.42], gate(1.75), gate(.95), gate(.30)], 40), file = (k, w) => mix(.021 * (7 - k), GO.all - .085 * k, w * w * (1.6 - .6 * w));

  // ---- the two skins (GLSL): which: V the virus's skin, W the bubble's wall, L the lip that joins them. th: the angle from the axis. Gives (along the axis, off the axis, and which way out)
  const FUSE = `
uniform vec4 uV, uW, uL, uCt; uniform vec4 uVQ; uniform vec4 uAc;
// uV: the virus's middle on the axis, half its length, half its width, how far it bulges to the wall. uW: the bubble's radius, its dimple, how wide both are, 0. uL: the hole's lip: its middle's radius, its own radius, where on the axis, 1 once the skins are one
// uCt: the cut's place in z, .. ; uVQ: how the virus lies; uAc: the acid 0 to 1, the bubble's middle in the set's frame
vec4 fuV(float th) { float s = sin(th), c = cos(th), r = uV.z * s, b = th < 1.5708 ? uV.w * exp(-r * r / (2.0 * uW.z * uW.z)) : 0.0; vec2 n = normalize(vec2(uV.z * c, uV.y * s + b * r * uV.z * c / (uW.z * uW.z)) + vec2(1e-5, 0.0)); return vec4(uV.x + uV.y * c + b, r, n); }
vec4 fuW(float th) { float s = sin(th), c = cos(th), r = uW.x * s, b = th < 1.5708 ? uW.y * exp(-r * r / (2.0 * uW.z * uW.z)) : 0.0; vec2 n = normalize(vec2(uW.x * c, uW.x * s - b * r * uW.x * c / (uW.z * uW.z)) + vec2(1e-5, 0.0)); return vec4(uW.x * c - b, r, n); }
float fuV0() { return uL.w > 0.5 ? asin(clamp(uL.x / uV.z, 0.0, 1.0)) : 0.0; }
float fuW0() { return uL.w > 0.5 ? asin(clamp(uL.x / uW.x, 0.0, 1.0)) : 0.0; }
// what stands on the virus's skin gives way as the hole opens: every piece of skin keeps its size
float fuGive(float th) { float t0 = fuV0(); if (t0 < 1e-3) return th; float c0 = cos(t0); return acos(clamp(c0 - (1.0 - cos(th)) * (1.0 + c0) * 0.5, -1.0, 1.0)); }
`;
  return { c01, sm, mix, even, rnd, curve, rail, S0, S1, T0, LONG, way, legs, read, foot, steps, SITE, FUSE, GO, file };
})();
SETS.cell = function (K) {
  const { THREE } = K, set = K.newSet('cell'), f = FX.of(set), L = TRIP.level(set, SETS.cell.world), G = L.g, { c01, sm, mix, even, rnd, curve, rail, S0, S1, T0, LONG, way, legs, read, foot, FUSE, GO, file } = CELL;
  f.fog(4.6, .14); f.gain(1.30, 1.18, .5, 1.12);
  const u1 = v => ({ value: v }), V3 = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c), V4 = (a = 0, b = 0, c = 0, d = 0) => new THREE.Vector4(a, b, c, d), Qn = () => new THREE.Quaternion(), sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), add = (g, m, to = G, order = 0) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = order; to.add(e); return e; };
  const MW = MODELS.meta('cell').walker, U = { uV: u1(V4(0, 49, 45.7, 0)), uW: u1(V4(65.5, 0, 20, 0)), uL: u1(V4(0, 2.6, 60, 0)), uCt: u1(V4(80, 0, 0, 0)), uVQ: u1(V4(0, 0, 0, 1)), uAc: u1(V4(0, 0, 0, 0)), uVC: u1(V4(0, 0, 0, .1)),
    uFoc: u1(V4(0, 0, 0, 1)), uFoot: { value: [V3(), V3()] }, uRing: { value: [V4(), V4()] }, uMs: u1(V4()), uRp: { value: Array.from({ length: 8 }, () => V4(0, 0, 0, .001)) }, uRq: { value: Array.from({ length: 8 }, () => V4(0, 0, 0, 1)) } };
  // uFoc: what is looked at (um) and how wide (um a view unit); uVC: the virus's middle and radius in the set's frame; uMs: seconds since the hooks began, how much of the crowd is there
  // light comes from the skin's side and falls off with the depth; and what lies far behind the subject lies in the dark
  const DEEP = `
uniform vec4 uFoc, uVC;
float cDeep(vec3 P) { float y = uFoc.y + P.y * uFoc.w; return mix(1.0, 0.74, smoothstep(0.0, -12.0, y)); }
vec2 cShade(vec3 P, vec3 n) { vec3 d = uVC.xyz - P; float l = max(length(d), 1e-4), t = dot(d, uKey), s = length(d - uKey * t); float sun = t > 0.0 ? 0.25 + 0.75 * smoothstep(0.55 * uVC.w, 1.15 * uVC.w, s) : 1.0, q = min(uVC.w / l, 1.0); return vec2(sun, 1.0 - 0.72 * q * q * clamp(0.35 + 0.65 * dot(n, d / l), 0.0, 1.0)); }
`;

  // ================================================================ the solids: one program, told by uKind what they are ==
  // 0 the virus's spikes; 1 hooks that can spring; 2 the walkers; 3 the eight threads; 4 what lies in the cell; 5 pumps
  const HEAD = `
#ifdef attribute
attribute vec4 iTo, aM1; attribute vec3 aP1, aP2, aP3; attribute vec2 aM3; uniform float uKind, uHero; uniform vec3 uFoot[2]; uniform vec4 uRing[2], uMs, uRp[8], uRq[8];
${FUSE}${DEEP}
vec3 cTrem(float s) { return vec3(sin(uT * 1.9 + s * 41.0) + 0.6 * sin(uT * 3.1 + s * 77.0), sin(uT * 2.3 + s * 63.0) + 0.6 * sin(uT * 3.7 + s * 19.0), sin(uT * 2.1 + s * 97.0) + 0.6 * sin(uT * 2.9 + s * 53.0)); }
vec4 cMul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
vec4 cFrom(vec3 a, vec3 b) { return normalize(vec4(cross(a, b), 1.0 + dot(a, b) + 1e-5)); }
// a walker that is nobody's hero: its feet go by a beat of their own
vec3 cStep(float ph) { ph = fract(ph); float w = smoothstep(0.62, 0.98, ph); return vec3(mix(15.0 - 30.0 * ph / 0.8, 15.0, w), 6.0 * sin(3.1416 * clamp((ph - 0.62) / 0.36, 0.0, 1.0)), 0.0); }
#endif
varying float vAc; varying vec4 vLoc; varying vec3 vLn;
`;
  const MOVE = `
float aSun = 1.0, aSky = 1.0; vAc = 0.0; vLoc = vec4(p, uKind > 3.5 && uKind < 4.5 ? 1.0 : uKind > 0.5 && uKind < 3.5 && (uKind > 2.5 || uKind < 1.5) ? 2.0 : 0.0); vLn = n;
if (uKind < 1.5) {   // a spike on the virus's skin. iPos: its foot as the virus was built (the bubble's frame, the virus lying ready); iTo: when it springs, when it folds back, 1 a hook that can
  if (uKind > 0.5) { float x = uMs.x - iTo.x, y = uMs.x - iTo.y, a1 = smoothstep(0.0, 0.5, x), a2 = smoothstep(0.0, 1.3, y), a3 = smoothstep(1.0, 2.4, y); { vec3 fo = fxTurn(uVQ, iPos.xyz); if (fo.x > 0.0) { float r = length(fo.yz), th = asin(min(r / uV.z, 0.99)); vec4 a = fuV(th), w = fuW(asin(min(r / uW.x, 0.99))); float room = (w.x - a.x) * mix(1.0, a.z, 0.6); a2 = max(a2, smoothstep(17.0, 10.0, room)); a3 = max(a3, smoothstep(12.0, 7.0, room)); a1 = max(a1, smoothstep(21.0, 16.5, room)); x = max(x, 0.4 * smoothstep(21.0, 16.5, room)); } } a1 *= 1.0 + 0.10 * exp(-3.0 * max(x - 0.4, 0.0)) * sin(9.0 * max(x - 0.4, 0.0));
    vec3 p1 = aP1 * 0.001, p2 = aP2 * 0.001, p3 = aP3 * 0.001; if (x > 0.0) { p = mix(mix(mix(p, p1, a1), p2, a2), p3, a3); n = normalize(mix(mix(mix(n, fxOct(aM1.xy), min(a1, 1.0)), fxOct(aM1.zw), a2), fxOct(aM3), a3) + vec3(0.0, 1e-4, 0.0)); vBake.x = mix(vBake.x, max(vBake.x, 0.72), min(a1, 1.0)); vBake.y = 1.0; } }
  float h = clamp(p.y / 13.6, 0.0, 1.0), seed = tint.a; aSky = mix(0.16, 1.0, smoothstep(0.10, 0.86, h)); aSun = mix(0.05, 1.0, smoothstep(0.34, 0.90, h)); { float free_ = uCt.y; aSky = mix(aSky, max(aSky, 0.55), free_); aSun = mix(aSun, max(aSun, 0.5), free_); }
  p.xz += p.y * 0.012 * cTrem(seed).xz * min(h, 1.0); vec3 fo = fxTurn(uVQ, iPos.xyz); vec4 qq = cMul(uVQ, iQuat); float size = iPos.w;
  if (uV.w > 0.01 || uL.w > 0.5) { float r = length(fo.yz), th = atan(r / uV.z, fo.x / uV.y); vec2 di = r > 1e-3 ? fo.yz / r : vec2(1.0, 0.0); vec4 a = fuV(min(fuGive(th) + 0.10 * uL.w * exp(-2.5 * (th - fuV0())), 3.14159)), nn = vec4(normalize(vec2(uV.z * cos(th), uV.y * sin(th))), 0.0, 0.0); vec3 n0 = vec3(nn.x, di * nn.y), n1 = vec3(a.z, di * a.w); fo = vec3(a.x, di * a.y) + n1 * 1.6; qq = cMul(cFrom(n0, n1), qq); } else fo.x += uV.x;
  size *= 1.0 - smoothstep(uCt.x - 1.0, uCt.x + 5.0, fo.z); p = fo + fxTurn(qq, p * size); n = fxTurn(qq, n); at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); vAc = 1.0; if (size < 0.02) on = 0.0; { float back = uCt.y * smoothstep(-5.0, -26.0, p.z); aSky *= 1.0 - 0.50 * back; aSun *= 1.0 - 0.62 * back; vAc = 1.0 + back; }
}
else if (uKind < 2.5) {   // a walker: the feet and the two rings go their own ways, all else is carried
  int k = int(iTo.z + 0.5); float wr = iTo.x / 255.0, wf = iTo.y / 255.0, ph = uT * (0.9 + 0.25 * fract(iTint.a * 7.3)) + iTint.a * 13.0; vec3 fo, ro; float ra; if (uHero > 0.5) { fo = uFoot[k]; ro = uRing[k].xyz; ra = uRing[k].w; } else { fo = cStep(ph + 0.5 * float(k)); ro = vec3(0.55 * fo.x, 1.2 * sin(ph * 6.283 + float(k) * 3.0), 0.0); ra = 0.012 * fo.x; }
  vec3 c = k == 0 ? vec3(${MW.e.ring}) : vec3(${MW.f.ring}), e = p - c; float a = ra * wr, ca = cos(a), sa = sin(a); e = vec3(ca * e.x - sa * e.y, sa * e.x + ca * e.y, e.z); n = vec3(ca * n.x - sa * n.y, sa * n.x + ca * n.y, n.z); p = c + e + ro * wr + fo * wf; if (wr + wf < 0.01) p += 0.35 * cTrem(floor(p.x * 0.08) * 0.13 + iTint.a);
}
else if (uKind < 3.5) { int k = int(iTo.x + 0.5); vec4 a = uRp[k], b = uRq[k]; p = a.xyz + fxTurn(b, p * a.w); n = fxTurn(b, n); vAc = iTo.y; if (a.w < 1e-6) on = 0.0; float f = 1.0;
  for (int j = 0; j < 8; j++) if (j != k && uRp[j].w > 1e-6) { vec3 ax = fxTurn(uRq[j], vec3(0.0, 1.0, 0.0)), e = uRp[j].xyz - p; e += ax * clamp(-dot(e, ax), -32.0, 32.0); float d = length(e); f *= 1.0 - 0.62 * smoothstep(15.0, 5.0, d) * smoothstep(-0.4, 0.6, dot(n, e) / max(d, 1e-3)); }   // (the others shade it where they lie against it)
  float own = 0.80 + 0.26 * fract(float(k) * 0.618 + 0.3); aSky = 0.95 * own * f; aSun = own * mix(0.35, 1.0, f); }
else if (uKind > 4.5) { p.y += 0.0; vAc = 0.4; }
`;
  const LAST = `
{ vBake.x *= aSky; vBake.y *= aSun; float dl = cDeep(vP);
  if (uKind < 1.5) { vec3 o = (vP - uVC.xyz) / max(length(vP - uVC.xyz), 1e-5); float d = dot(o, uKey); vBake.y *= mix(smoothstep(-0.30, 0.34, d + 0.12), 1.0, 0.45 * uCt.y); vBake.x *= 0.62 + 0.38 * smoothstep(-0.9, 0.6, d); }
  else if (uKind > 1.5 && uKind < 2.5) { vec2 s = cShade(vP, vN); vBake.y *= s.x; vBake.x *= s.y; }
  vBake.xy *= dl; }
`;
  const BODY = `{ float a = vAc * uAcid.x; m.col *= mix(vec3(1.0), vec3(1.06, 1.02, 0.74), a); m.emi += m.col * vec3(0.10, 0.10, 0.02) * a; }
if (vLoc.w > 1.5) { vec3 an = abs(vLn); vec2 c = an.z > max(an.x, an.y) ? vLoc.xy : an.y > an.x ? vLoc.xz : vLoc.yz; vec4 g1 = texture(uGrain, vec3(c * 0.075, 5.0)); m.col *= 1.0 + 0.55 * (g1.b - 0.5); m.n = normalize(m.n + vec3(g1.rg - 0.5, 0.0) * 0.85); }
else if (vLoc.w > 0.5) { vec3 an = abs(vLn); vec2 c = an.z > max(an.x, an.y) ? vLoc.xy : an.y > an.x ? vLoc.xz : vLoc.yz; vec4 g1 = texture(uGrain, vec3(c * 0.0052, 4.0)), g2 = texture(uGrain, vec3(c.yx * 0.0014 + 0.3, 4.0)); m.col *= 1.0 + 0.40 * (g1.b - 0.5) + 0.34 * (g2.b - 0.5); m.n = normalize(m.n + vec3(g1.rg - 0.5, 0.0) * 0.42 + vec3(g2.rg - 0.5, 0.0) * 0.16); m.emi += m.col * 0.05; }`;
  const UA = { uAcid: u1(V4()) };
  const solid = (geo, kind, o = {}) => FX.solid(set, Object.assign({ geo, rough: .62, wrap: .42, near: 1.06, head: HEAD, fhead: 'uniform vec4 uAcid; uniform highp sampler2DArray uGrain;', move: MOVE, last: LAST, body: BODY, uniforms: Object.assign({}, U, UA, { uKind: u1(kind), uHero: u1(o.hero || 0) }) }, o));
  const copies = (geo, n, kind, o = {}) => { const g = FX.inst(geo, n), e = add(g, solid(g, kind, o), o.to || G, o.order || 0); for (const k of ['iPos', 'iQuat', 'iTint']) g.attributes[k].setUsage(THREE.DynamicDrawUsage); return { g, e, n: 0, P: g.attributes.iPos.array, Q: g.attributes.iQuat.array, C: g.attributes.iTint.array, sent() { g.instanceCount = this.n; e.visible = this.n > 0; for (const k of ['iPos', 'iQuat', 'iTint']) g.attributes[k].needsUpdate = true; } }; };

  // ================================================================ the bubble's frame: nanometres, X the axis on which the two skins will meet ==
  const B = new THREE.Group(), AX = -35 * Math.PI / 180, qB = Qn().setFromAxisAngle(V3(0, 0, 1), AX); B.scale.setScalar(.001); G.add(B);
  // how the virus lies in the end: its own long way (y, the threads' knobs) along X; round it so that a gap between two hooks lies in the cut
  const qR = Qn().setFromAxisAngle(V3(1, 0, 0), .6).multiply(Qn().setFromUnitVectors(V3(0, 1, 0), V3(1, 0, 0)));
  const SP = MODELS.arr('virus', 'spikes'), NS = SP.length / 10, FO = new Float32Array(3 * NS), QO = new Float32Array(4 * NS), DIR = new Float32Array(3 * NS), TINT = new Uint8Array(4 * NS), v = V3(), w = V3(), q1 = Qn(), q2 = Qn(), w3 = V3(), eul = new THREE.Euler();
  for (let i = 0; i < NS; i++) { v.set(SP[10 * i], SP[10 * i + 1], SP[10 * i + 2]).applyQuaternion(qR); FO.set([v.x, v.y, v.z], 3 * i); v.normalize(); DIR.set([v.x, v.y, v.z], 3 * i); q1.set(SP[10 * i + 3], SP[10 * i + 4], SP[10 * i + 5], SP[10 * i + 6]).premultiply(qR); QO.set([q1.x, q1.y, q1.z, q1.w], 4 * i); const a = SP[10 * i + 8], b = SP[10 * i + 9], na = SP[10 * i + 7]; TINT.set([255 - 26 * a, 255 - 26 * a - (na ? 14 : 34) * b, 255 - 26 * a - (na ? 24 : 20) * (1 - b), 255 * b], 4 * i); }
  // the hooks that do it: seven of the virus's own, the nearest to seven places round the axis; while the acid comes in they drift there and turn their back to it. [off the axis (nm), round it (0: up in the cut), when they spring, when they fold]
  const HERO = [[13.6, .05, .55, 4.0], [14.2, 3.09, 1.25, 4.15], [18, -1.57, 2.3, 4.2], [29.5, -.06, 2.0, 4.6], [30, -3.08, 2.9, 4.75], [29, -.95, 2.6, 4.5], [29, -2.2, 3.2, 4.6]], heroOf = new Int32Array(NS).fill(-1), HF = [];
  for (let k = 0; k < HERO.length; k++) { const [r, a] = HERO[k], y = r * Math.cos(a), z = r * Math.sin(a); let b = -1, d = 1e9; for (let i = 0; i < NS; i++) if (!SP[10 * i + 7] && heroOf[i] < 0 && FO[3 * i] > 0) { const e = Math.hypot(FO[3 * i + 1] - y, FO[3 * i + 2] - z); if (e < d) { d = e; b = i; } } heroOf[b] = k;
    const th = Math.asin(r / 45.7), n = V3(45.7 * Math.cos(th), 49 * Math.sin(th) * Math.cos(a), 49 * Math.sin(th) * Math.sin(a)).normalize(), out = V3(0, Math.cos(a), Math.sin(a)); out.addScaledVector(n, -out.dot(n)).normalize(); const x = V3().crossVectors(n, out), M4 = new THREE.Matrix4().makeBasis(x, n, out); HF.push({ i: b, p: V3(49 * Math.cos(th), y, z), q: Qn().setFromRotationMatrix(M4) }); }
  // each spike drawn at the size its place asks for: hooks that can spring (this set's), hooks and scissors at rest (the door's)
  const mk = (geo, n, kind) => { const o = copies(geo, n, kind, { to: B }); o.g.setAttribute('iTo', new THREE.InstancedBufferAttribute(o.T = new Float32Array(4 * n), 4).setUsage(THREE.DynamicDrawUsage)); return o; };
  const hookGeo = l => { const a = MODELS.geo('cell', 'hook', l), g = new THREE.BufferGeometry(); for (const k in a.attributes) g.setAttribute(k, a.attributes[k]); g.setIndex(a.index); g.userData = a.userData; for (let k = 1; k < 4; k++) { g.setAttribute('aP' + k, new THREE.BufferAttribute(MODELS.arr('cell', `hook${l}_p${k}`), 3)); } const a1 = MODELS.arr('cell', `hook${l}_n1`), a2 = MODELS.arr('cell', `hook${l}_n2`), m = new Int8Array(2 * a1.length); for (let i = 0; i < a1.length; i += 2) m.set([a1[i], a1[i + 1], a2[i], a2[i + 1]], 2 * i); g.setAttribute('aM1', new THREE.BufferAttribute(m, 4, true)); g.setAttribute('aM3', new THREE.BufferAttribute(MODELS.arr('cell', `hook${l}_n3`), 2, true)); return g; };
  const LOD = [mk(MODELS.geo('virus', 'ha', 1), 300, 0), mk(MODELS.geo('virus', 'ha', 3), 300, 0), mk(MODELS.geo('virus', 'na', 1), 40, 0), mk(MODELS.geo('virus', 'na', 2), 40, 0), mk(hookGeo(0), 4, 1), mk(hookGeo(2), 120, 1), mk(hookGeo(3), 220, 1), mk(MODELS.geo('virus', 'ha', 0), 90, 0), mk(MODELS.geo('virus', 'na', 0), 20, 0), mk(hookGeo(1), 14, 1), mk(MODELS.geo('virus', 'ha', 2), 300, 0)];
  const ROLL = new Float32Array(2 * NS); { const r = rnd(97); for (let i = 0; i < NS; i++) { ROLL[2 * i] = 2.6 + 9 * r(); ROLL[2 * i + 1] = r(); } }
  const eye = V3(), hq = Qn(), hp = V3();
  // (e: from the virus to the seat, as the virus lay when it was built; ready: how far the nine have come; spring: the hooks that can spring instead of those at rest; cut: nothing before it)
  function sort(ready, spring, cut, W0) { const close = W0 < .22, fine = W0 < .36;
    for (const o of LOD) o.n = 0;
    for (let i = 0; i < NS; i++) {
      const c = DIR[3 * i] * eye.x + DIR[3 * i + 1] * eye.y + DIR[3 * i + 2] * eye.z; if (c < -.55 && !spring) continue; const na = SP[10 * i + 7], h = heroOf[i]; if (cut < 40 && FO[3 * i + 2] > cut + 6 && h < 0) continue; if (h < 0 && FO[3 * i] > 20 && FO[3 * i + 2] > cut - 15 && Math.abs(FO[3 * i + 1]) < 36 && ready > ROLL[2 * i + 1]) continue;
      const o = na ? (close && c > .8 && LOD[8].n < 20 ? LOD[8] : LOD[c > .1 && fine ? 2 : 3]) : h >= 0 && ready > 0 ? LOD[W0 < .075 && h < 2 ? 4 : close ? 9 : 6] : spring ? LOD[FO[3 * i] > 30 && W0 < .12 ? 5 : 6] : close && c > .88 && LOD[7].n < 40 ? LOD[7] : fine ? LOD[c > .3 ? 0 : c > -.05 ? 10 : 1] : LOD[c > .2 && W0 < .52 ? 10 : 1], j = 4 * o.n++;
      if (h >= 0 && ready > 0) { const H = HF[h]; hp.set(FO[3 * i], FO[3 * i + 1], FO[3 * i + 2]).lerp(H.p, ready); hq.set(QO[4 * i], QO[4 * i + 1], QO[4 * i + 2], QO[4 * i + 3]).slerp(H.q, ready); o.P[j] = hp.x; o.P[j + 1] = hp.y; o.P[j + 2] = hp.z; o.Q[j] = hq.x; o.Q[j + 1] = hq.y; o.Q[j + 2] = hq.z; o.Q[j + 3] = hq.w; o.T[j] = HERO[h][2]; o.T[j + 1] = HERO[h][3]; }
      else { for (let k = 0; k < 3; k++) o.P[j + k] = FO[3 * i + k]; for (let k = 0; k < 4; k++) o.Q[j + k] = QO[4 * i + k]; o.T[j] = ROLL[2 * i]; o.T[j + 1] = ROLL[2 * i] + 2.5 + 3 * ROLL[2 * i + 1]; }
      o.P[j + 3] = 1; for (let k = 0; k < 4; k++) o.C[j + k] = TINT[4 * i + k];
    }
    for (const o of LOD) { o.sent(); o.g.attributes.iTo.needsUpdate = true; }
  }

  // ================================================================ the two skins: surfaces of revolution and their edges in the cut ==
  // position: (0 to 1 along the line, round it or which side, what: 0 the virus's skin, 1 the bubble's wall, 2 the lip, 3 the virus's skin from within; +4 the edge in the cut), normal: (0, 0, across the edge 0 to 1)
  const skinGeo = (() => {
    const P = [], N = [], I = [], U_ = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1)), sheet = (rows, cols, what, from, to) => { const o = P.length / 3; for (const u of rows) for (let j = 0; j <= cols; j++) { P.push(u, from + (to - from) * j / cols, what); N.push(0, 0, 1); } for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < cols; j++) { const a = o + i * (cols + 1) + j, b = a + cols + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }, edge = (rows, what) => { for (const s of [-1, 1]) { const o = P.length / 3; for (const u of rows) for (const c of [0, 1]) { P.push(u, s, what + 4); N.push(0, 0, c); } for (let i = 0; i < rows.length - 1; i++) { const a = o + 2 * i; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } }, st = [];
    const mark = () => st.push(I.length), sq2 = r => r.map(x => x * x); mark(); edge(sq2(U_(56, 0, 1)), 1); edge(U_(17, 0, 1), 2); mark(); edge(sq2(U_(48, 0, 1)), 0); mark(); sheet(sq2(U_(30, 0, 1)), 40, 1, Math.PI, 2 * Math.PI); sheet(U_(9, 0, 1), 40, 2, Math.PI, 2 * Math.PI); mark(); sheet(sq2(U_(26, 0, 1)), 52, 0, 0, 2 * Math.PI); mark(); sheet(sq2(U_(24, 0, 1)), 40, 3, Math.PI, 2 * Math.PI); mark();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.userData.start = st; return g;
  })();
  const SHEAD = `varying vec4 vS; varying vec3 vO, vC1; ${FUSE}${DEEP}
float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;
  const ROW = `
float u = position.x, fi = position.y, what = position.z; bool edge = what > 3.5; if (edge) what -= 4.0; vec4 a; float s;
if (what < 0.5 || what > 2.5) { float t = mix(fuV0(), 3.14159, u); a = fuV(t); s = uV.y * (t - fuV0()); }
else if (what < 1.5) { float t = mix(fuW0(), 3.14159, u); a = fuW(t); s = uW.x * (t - fuW0()); }
else { float be = (u - 0.5) * 3.14159; vec4 e = u < 0.5 ? fuV(fuV0()) : fuW(fuW0()); a = vec4(uL.z + uL.y * sin(be), max(uL.x - uL.y * cos(be), 0.0), sin(be) * -1.0, cos(be)); if (uL.w < 0.5) { a = e; on = 0.0; } a.zw = u < 0.5 ? vec2(-sin(be), cos(be)) : vec2(-sin(be), cos(be)); s = uL.y * (be + (u < 0.5 ? 1.5708 : -1.5708)); }
// (which way is out for the one skin they have become: off the virus's threads, off the acid; on the lip off the axis turned about)
float ha = 4.8;
if (edge) { float cz = what < 0.5 ? uCt.x : 0.0, y = sqrt(max(a.y * a.y - cz * cz, 0.0)); vec2 di = vec2(fi * y, cz) / max(a.y, 1e-3); if (a.y < abs(cz) + 1e-4) { on = what < 0.5 && abs(cz) > 0.01 ? 0.0 : on; di = vec2(fi, 0.0); } vec3 no = vec3(a.z, a.w * di.x, 0.0); if (what > 1.5) no = -no; float lo = max(length(no), 0.35); no /= lo; float d = mix(ha, -ha - (what < 0.5 ? 7.5 : 0.0), normal.z); p = vec3(a.x, fi * y, cz) + no * d / lo; n = vec3(0.0, 0.0, 1.0); vS = vec4(s * fi + 0.31 * fi, d, 4.0 + what, uL.w); vC1 = no; }
else { vec2 di = vec2(cos(fi), sin(fi)); p = vec3(a.x, a.y * di); n = vec3(a.z, a.w * di); if (what > 1.5 && what < 2.5) n = -n; p += n * (what < 0.5 ? 2.5 : -2.4); if (what > 2.5) { n = -n; if (uCt.x > 40.0) on = 0.0; } vS = vec4(s, fi, what, uL.w); vC1 = p; }
vO = p;
`;
  const SBODY = `
m.n = normalize(vN); float px = length(dFdx(vO)) + length(dFdy(vO)), early = uCt.w, ac = uAcid.x, dl = cDeep(vP); if (vS.z < 3.5 && dot(m.n, V) < 0.0) m.n = -m.n;
if (vS.z > 3.5) {   // the edge in the cut: two rows of heads, the tails between, a protein across it here and there: the door's own, 5 nm thick
  float what = vS.z - 4.0, y = vS.y, x = vS.x, ay = abs(y), per = 1.06, k = clamp(per / px * 0.9 - 0.9, 0.0, 1.0), up = step(0.0, y); vec3 head = vec3(0.80, 0.47, 0.37), tail = vec3(0.36, 0.17, 0.12); if (what < 0.5) { head = vec3(0.72, 0.30, 0.34); tail = vec3(0.33, 0.11, 0.13); } vec3 far = mix(tail, head, smoothstep(0.9, 1.9, ay));
  float i = floor(x / per + 0.5 * up), gx = (fract(x / per + 0.5 * up) - 0.5) * per; vec2 h = vec2(gx, ay - 2.05 - 0.22 * sin(uT * 1.7 + i * 3.1) - 0.18 * sin(i * 12.9)) / 0.60; float q = dot(h, h), ball = 1.0 - smoothstep(0.80, 1.10, q), z = sqrt(max(1.0 - q, 0.0));
  float w = abs(fract(x / per * 2.0 + 0.20 * sin(ay * 4.2 + i * 1.7 + uT) + 0.5 * up) - 0.5), leg = smoothstep(0.42, 0.18, w) * (0.55 + 0.30 * ay); vec3 c = mix(mix(tail * (0.35 + 1.15 * leg), head * 0.55, step(1.62, ay)), head * (0.86 + 0.26 * fract(i * 0.618)), ball);
  vec3 T = vec3(vC1.y, -vC1.x, 0.0), nn = normalize(T * h.x * 0.9 + vC1 * (h.y * sign(y) * 0.9) + vec3(0.0, 0.0, z + 0.15)); m.n = normalize(mix(vec3(0.0, 0.0, 1.0), nn, ball * k)); m.col = mix(far, c, k); m.open = 1.0; float cov = max(ball, step(ay, 2.45));
  if (what > 0.5 && what < 1.5) { float cell = floor(x / 13.0), cx = (cell + 0.3 + 0.4 * hs(vec2(cell, 3.0))) * 13.0, kd = hs(vec2(cell, 9.0)), wd = (1.0 + 1.6 * hs(vec2(cell, 7.0))) * (1.0 + 0.16 * sin(y * 1.3 + kd * 6.0)), on = step(0.62, hs(vec2(cell, 1.0))) * step(24.0, abs(x)); vec2 e = vec2((x - cx - 0.12 * y * (kd - 0.5)) / wd, (y - 0.6 * (kd - 0.5)) / (3.2 + 1.1 * kd)); float in_ = (1.0 - smoothstep(0.86, 1.02, sqrt(dot(e * e, e * e)))) * on; m.col = mix(m.col, mix(vec3(0.44, 0.21, 0.22), vec3(0.33, 0.19, 0.30), kd) * (0.8 + 0.3 * hs(vec2(cell, 5.0))), in_); m.n = normalize(mix(m.n, normalize(vec3(T.xy * e.x * 0.85 + vC1.xy * e.y * 0.5, 1.0 - 0.5 * dot(e, e))), in_)); cov = max(cov, in_); }
  if (what < 0.5 && y < -2.7) { float bx = x / 3.6, j = floor(bx), go = clamp(uCt.z * 1.7 - 0.5 * hs(vec2(j, 2.0)) - 0.2, 0.0, 1.0), e = length(vec2((fract(bx) - 0.5) * 3.6 + go * 1.2 * sin(j * 9.0), y + 5.6 + 0.5 * sin(j * 5.0) + go * 5.0) / (vec2(1.75, 2.2) * (1.0 - 0.75 * go))), o = 1.0 - smoothstep(0.86, 1.04, e); m.col = mix(vec3(0.10, 0.05, 0.05), vec3(0.62, 0.32, 0.20) * (0.85 + 0.3 * fract(j * 0.37)), o); cov = o; m.n = vec3(0.0, 0.0, 1.0); }
  cov = mix(step(ay, 2.62), cov, k); fxCov *= cov; m.rough = 0.6; m.wrap = 0.3; vec2 sh = cShade(vP, m.n); m.sun *= mix(1.0, sh.x, 0.4) * dl; m.open *= mix(1.0, sh.y, 0.4) * dl; m.col *= mix(vec3(1.0), vec3(1.12, 1.04, 0.66), ac * (what < 1.5 && what > 0.5 ? step(y, 0.0) : 0.6)); m.emi += m.col * vec3(0.10, 0.10, 0.01) * ac;
} else {
  if (vS.z > 0.5 && vS.z < 2.5 && vO.z > 0.02) discard; if (vS.z < 0.5) { fxCov *= fxEdge(uCt.x - vO.z); if (fxCov < 0.004) discard; }
  vec3 a = abs(vC1); int ch = a.y > max(a.x, a.z) ? 0 : a.x > a.z ? 1 : 2; vec2 cp = ch == 0 ? vC1.xz : ch == 1 ? vC1.zy : vC1.xy; float near_ = clamp(1.7 - px * 0.7, 0.0, 1.0); vec4 g1 = texture(uGrain, vec3(cp * 0.030, 4.0)), g4 = texture(uGrain, vec3(cp.yx * 0.0121 + 0.3, 5.0)); vec3 A1 = ch == 1 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), A2 = ch == 0 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
  bool vir = vS.z < 0.5 || vS.z > 2.5, in_ = vir ? vS.z > 2.5 : true; vec3 c0 = vec3(0.53, 0.235, 0.19), c1 = vec3(0.78, 0.43, 0.32); if (vir) { c0 = in_ ? vec3(0.155, 0.062, 0.060) : vec3(0.115, 0.035, 0.05); c1 = in_ ? vec3(0.33, 0.145, 0.11) : vec3(0.25, 0.09, 0.10); }
  float h = g1.b, w = g4.b; m.col = mix(c0, c1, clamp(0.5 + 1.1 * (w - 0.5), 0.0, 1.0)); m.col *= 1.0 + 0.75 * (h - 0.5) * near_; m.n = normalize(m.n - (A1 * (g1.r - 0.5) + A2 * (g1.g - 0.5)) * (0.9 * near_) - (A2 * (g4.r - 0.5) + A1 * (g4.g - 0.5)) * 0.8); m.rough = 0.62 - 0.10 * h; m.wrap = 0.35;
  if (!vir) { vec2 s = cShade(vP, m.n); m.sun *= s.x * dl; m.open *= s.y * dl * 0.82; m.open *= mix(1.0, 0.42, early); m.col = mix(m.col * mix(vec3(0.80, 0.93, 1.10), vec3(1.0), early), mix(vec3(0.40, 0.40, 0.13), vec3(0.62, 0.58, 0.24), clamp(0.5 + 1.1 * (w - 0.5) + 0.8 * (h - 0.5) * near_, 0.0, 1.0)), 0.85 * ac); { float nv = clamp(dot(m.n, V), 0.0, 1.0); m.emi += vec3(0.105, 0.115, 0.022) * (ac * (0.35 + 0.65 * nv * nv)); } } else { if (!in_) { m.col = mix(m.col, vec3(0.34, 0.080, 0.165) * (0.8 + 0.5 * w), 0.86 * early); } m.open *= (in_ ? 0.55 : 0.6) * dl; m.sun *= (in_ ? 0.35 : 0.42) * dl; m.emi += m.col * vec3(0.10, 0.09, 0.02) * ac; }
}
`;
  const skin = add(skinGeo, FX.solid(set, { geo: skinGeo, rough: .6, wrap: .35, soft: true, near: 1.06, side: THREE.DoubleSide, head: SHEAD, fhead: 'uniform vec4 uAcid;', move: ROW, body: SBODY, grain: { scale: 1, bump: 0, tile: 4 }, uniforms: Object.assign({}, U, UA) }), B, 1);

  // ================================================================ the pumps in the bubble's wall ==
  const PUMP = [[.95, 0], [2.05, Math.PI], [2.75, .2], [1.75, -.9], [2.35, -2.2], [1.35, -2.5], [2.9, -1.4]], pumps = copies(MODELS.geo('cell', 'pump', 0), PUMP.length, 5, { to: B });

  // ================================================================ the eight threads: one mesh, told by iTo which is which ==
  const RODS = MODELS.arr('virus', 'rods'), rodGeo = l => {
    const list = Array.from({ length: 8 }, (_, i) => MODELS.geo('cell', 'thread' + (i < 6 ? 0 : i), l)); let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index.count; }
    const P = new Float32Array(3 * nv), N = new Int16Array(2 * nv), C = new Uint8Array(4 * nv), Bk = new Uint8Array(4 * nv), T = new Float32Array(4 * nv), I = new Uint16Array(ni); let v0 = 0, i0 = 0;
    for (let k = 0; k < 8; k++) { const g = list[k], a = g.attributes, n = a.position.count, [lo, sz] = g.userData.box; for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) P[3 * (v0 + i) + c] = lo[c] + sz[c] * a.position.array[3 * i + c] / 65535; T[4 * (v0 + i)] = k; T[4 * (v0 + i) + 1] = 1; } N.set(a.aN.array, 2 * v0); C.set(a.aCol.array, 4 * v0); Bk.set(a.aBake.array, 4 * v0); for (let i = 0; i < g.index.count; i++) I[i0 + i] = g.index.array[i] + v0; v0 += n; i0 += g.index.count; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aN', new THREE.BufferAttribute(N, 2, true)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aBake', new THREE.BufferAttribute(Bk, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData = { box: [[0, 0, 0], [1, 1, 1]] }; const G1 = FX.inst(g, 1); G1.attributes.iPos.array[3] = 1; G1.setAttribute('iTo', new THREE.BufferAttribute(T, 4)); return G1;
  };
  const carry = FX.lin(INF_DATA.colours.carry), rods = [0, 1].map(l => { const g = rodGeo(l); return add(g, solid(g, 3, { rough: .5, emi: carry.map(x => x * .06) })); });

  // ================================================================ the walkers ==
  const walkGeo = l => { const a = MODELS.geo('cell', 'walker', l), g = new THREE.BufferGeometry(); for (const k in a.attributes) g.setAttribute(k, a.attributes[k]); g.setIndex(a.index); g.userData = a.userData; g.setAttribute('iTo', new THREE.BufferAttribute(MODELS.arr('cell', `walker${l}_bone`), 4)); return g; };
  const hero = copies(walkGeo(0), 1, 2, { hero: 1 }), hero1 = copies(walkGeo(1), 1, 2, { hero: 1 }); hero.n = hero1.n = 1; const others = copies(walkGeo(2), 24, 2);

  // ================================================================ the rails: tubes with the measured lattice for a skin; and the ground, far behind everything ==
  // position: a point of the middle line, normal: out from it; aS: how far round (in strands), how far along (nm), what (0 a rail, 1 a rope of actin, 2 the ground, 3 the nucleus from afar), a chance number
  const railGeo = { P: [], N: [], S: [], T: [], I: [] }, tube = (c, s0, s1, rows, sides, what, seed, z = 0) => { const o = [0, 0, 0, 0, 0, 0], b = railGeo.P.length / 3; for (let j = 0; j <= rows; j++) { const s = s0 + (s1 - s0) * j / rows; c.at(s, o); v.set(o[3], o[4], o[5]); w.set(0, 0, 1).addScaledVector(v, -v.z).normalize(); const e = V3().crossVectors(w, v); for (let i = 0; i <= sides; i++) { const a = i / sides * 2 * Math.PI; railGeo.P.push(o[0], o[1], o[2]); railGeo.N.push(w.x * Math.cos(a) + e.x * Math.sin(a), w.y * Math.cos(a) + e.y * Math.sin(a), w.z * Math.cos(a) + e.z * Math.sin(a)); railGeo.S.push(i / sides * 13, s * 1000, what, seed); railGeo.T.push(v.x, v.y, v.z); } } for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) { const a = b + j * (sides + 1) + i, d = a + sides + 1; railGeo.I.push(a, d, a + 1, a + 1, d, d + 1); } };
  tube(rail, 0, rail.all, 190, 16, 0, 0);
  // the other rails: they come from under the skin, pass the nucleus and go on down, each a little behind the last
  const RAILS = [rail]; { const r = rnd(2027); const at = [[-1.5, -.35, .4, -.30], [2.3, 1.75, 1.9, -.55], [-.5, .25, -.4, -.75], [3.4, 2.9, 4.6, -.45], [-2.5, -2.2, -1.6, -.9], [1.2, 1.5, 2.6, -1.0], [.2, -.9, -1.9, -.6], [4.4, 4.2, 5.6, -1.1], [-3.0, -3.1, -3.4, -.5], [2.9, 2.2, .3, -1.35], [-1.2, -1.6, -.4, -1.5], [3.8, 3.0, 3.2, -1.7]];
    for (const [a, b, c, z] of at) { const j = () => (r() - .5) * .7, P = [[a, -.10, z * .6], [a + (b - a) * .3 + j() * .5, -2.2 + j(), z + j() * .2], [b + j(), -5.6 + j(), z + j() * .2], [b + (c - b) * .5 + j(), -9.2 + j(), z + j() * .3]]; const side = c < 1.3 ? -1 : 1; P.push([c + side * 1.1, -13 + j(), z - .3], [c + side * 2.4, -17.5 + j(), z - .5], [c + side * 1.6, -24, z - .4]); const cv = curve(P, 14); RAILS.push(cv); tube(cv, 0, cv.all, 44, 6, 0, r()); }
    // short ones that cross the way in the middle distance
    for (const [x, y, z, a, l] of [[.1, -.75, -.22, .35, 1.7], [1.0, -2.6, -.42, 2.75, 2.2], [.9, -4.3, -.20, .5, 1.9], [.9, -6.0, -.34, 2.5, 2.4], [.6, -8.9, -.33, .30, 2.2], [1.35, -9.5, -.52, 2.78, 2.6]]) { const d = [Math.cos(a), Math.sin(a)], cv = curve([[x - d[0] * l, y - d[1] * l, z - .1], [x, y + .05, z], [x + d[0] * l, y + d[1] * l, z - .16]], 16); RAILS.push(cv); tube(cv, 0, cv.all, 26, 8, 0, r()); }
    railGeo.actin = railGeo.I.length; // actin: a felt of thin ropes under the skin
    for (let i = 0; i < 110; i++) { const x = -3.2 + 8.4 * r(), y = -.03 - .42 * Math.pow(r(), 1.6), z = -.03 - .8 * r(), a = r() * 6.283, l = .16 + .34 * r(), t = (r() - .5) * .3; if (Math.abs(x) < .42 && z > -.24) continue; const cv = curve([[x, y, z], [x + Math.cos(a) * l * .5, Math.min(-.02, y + t * l * .5 + .012), z + Math.sin(a) * l * .5 * .6], [x + Math.cos(a) * l, Math.min(-.02, y + t * l), z + Math.sin(a) * l * .6]], 4); tube(cv, 0, cv.all, 4, 4, 1, r()); }
  }
  const NUC = { x: 1.3, y: -17, z: -4, a: 3.1, b: 4.27, c: 3.1 }, edgeL = d => -3.5 + .45 * Math.sin(.42 * d) - .012 * d, edgeR = d => 5.5 + .40 * Math.sin(.36 * d + .8) - .40 * Math.sin(.8) - .03 * d;
  railGeo.actinEnd = railGeo.I.length;
  { // the ground: the back of the hollow the cut has left: about 1.1 um behind it at the top, 3 further down, and forward to the cut at the cell's sides and floor
    const nx = 40, ny = 78, b = railGeo.P.length / 3, H = (x, y) => { const d = -y, l = edgeL(d), r = edgeR(d), e = Math.min(x - l, r - x, (32 - d) * .9), in_ = Math.sqrt(Math.max(0, 1 - (1 - c01(e / 2.2)) ** 2)); return -(1.05 + 2.4 * sm(1, 11, d) + .28 * Math.sin(x * 1.3 + y * .7) + .22 * Math.sin(x * .6 - y * 1.1)) * in_; };
    for (let j = 0; j <= ny; j++) { const d = 32 * Math.pow(j / ny, 1.25); for (let i = 0; i <= nx; i++) { const t = i / nx * 2 - 1, k = .5 + .5 * Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.6)), l = edgeL(d), x = l + (edgeR(d) - l) * k, y = -d - .004, z = H(x, y), h = .06; v.set(H(x - h, y) - H(x + h, y), H(x, Math.min(-.001, y - h)) - H(x, Math.min(-.001, y + h)), 2 * h).normalize(); railGeo.P.push(x, y, z); railGeo.N.push(v.x, v.y, v.z); railGeo.S.push(0, 0, 2, 0); railGeo.T.push(1, 0, 0); } }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i, d = a + nx + 1; railGeo.I.push(a, d, a + 1, a + 1, d, d + 1); } }
  { const a = railGeo.actin, e = railGeo.actinEnd; railGeo.I = railGeo.I.slice(0, a).concat(railGeo.I.slice(e), railGeo.I.slice(a, e)); }   // (the felt last, so that it can be left out further down)
  const pack = r => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(r.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(r.N, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(r.S, 4)); g.setAttribute('aT', new THREE.Float32BufferAttribute(r.T, 3)); g.setIndex(r.I); return g; }, rg = pack(railGeo);
  // the nucleus as the whole cell shows it (nearer by it is sets/core.js's)
  const ng = (() => { const o = new THREE.SphereGeometry(1, 40, 28), p = o.attributes.position.array, n = p.length / 3, r = { P: [], N: [], S: [], T: [], I: o.index.array }; for (let i = 0; i < n; i++) { const x = p[3 * i], y = p[3 * i + 1], z = p[3 * i + 2]; r.P.push(NUC.x + NUC.a * x, NUC.y + NUC.b * y, NUC.z + NUC.c * z); v.set(x / NUC.a, y / NUC.b, z / NUC.c).normalize(); r.N.push(v.x, v.y, v.z); r.S.push(0, 0, 3, 0); r.T.push(1, 0, 0); } r.I = Array.from(r.I); return pack(r); })();
  const RHEAD = `
#ifdef attribute
attribute vec4 aS; attribute vec3 aT;
#endif
varying vec4 vS; varying vec3 vO, vGR; varying float vPx; uniform sampler2D uRail; ${DEEP}
`;
  const RMOVE = `vS = aS; float rr = aS.z < 0.5 ? 0.0133 : aS.z < 1.5 ? 0.0042 : 0.0; { vec3 cc = (uSI * modelMatrix * vec4(p, 1.0)).xyz; float px = fxWide(fxClip(cc)) * uFoc.w; vPx = px * 1000.0; if (rr > 0.0) { float least = (aS.z < 0.5 ? 0.62 : 0.5) * px; p += n * max(rr, least); } } vO = p;`;
  const RLAST = `vGR = normalize(A * aT);`;
  const RBODY = `
float dl = cDeep(vP), nv = clamp(dot(m.n, V), 0.0, 1.0);
if (vS.z < 0.5) {   // a rail: strands of beads, light and dark in turn (tubulin, PDB 6DPU), 13 round, each strand a little ahead of the last
  vec2 uv = vec2(fract(vS.x), vS.y / 8.39 + floor(vS.x) * 0.1129); vec2 dx = vec2(dFdx(vS.x), dFdx(vS.y) / 8.39), dy = vec2(dFdy(vS.x), dFdy(vS.y) / 8.39);
  vec4 t = textureGrad(uRail, uv, dx, dy); float k = clamp(1.4 - vPx * 0.55, 0.0, 1.0); vec2 e = (t.rg * 2.0 - 1.0) * k;
  vec3 up = m.n, s = normalize(vGR), a = cross(up, s); m.n = normalize(up * sqrt(max(1.0 - dot(e, e), 0.05)) + a * e.x * 0.9 + s * e.y * 0.9); m.col = mix(vec3(0.46, 0.245, 0.105), vec3(0.62, 0.40, 0.20), mix(0.5, t.a, k)); m.col *= 0.92 + 0.16 * vS.w; float op = mix(0.86, 0.30 + 0.70 * t.b, k); m.open *= op; m.sun *= mix(1.0, smoothstep(0.35, 0.9, op), k);
  m.rough = 0.6; m.wrap = 0.35; vec2 sh = cShade(vP, up); m.sun *= sh.x * dl; m.open *= sh.y * dl;
} else if (vS.z < 1.5) { m.col = vec3(0.40, 0.30, 0.24); float b = 0.5 + 0.5 * sin(vS.y * 1.14 + vS.x * 2.0); m.open *= dl * mix(0.8, 0.55 + 0.45 * b, clamp(1.3 - vPx, 0.0, 1.0)); m.sun *= dl; m.rough = 0.7; }
else if (vS.z < 2.5) {   // the ground: a dense crowd too small to tell apart
  vec4 g1 = texture(uGrain, vec3(vO.xy * 0.62, 4.0)), g2 = texture(uGrain, vec3(vO.yx * 0.17 + 0.37, 4.0)), g3 = texture(uGrain, vec3(vO.xy * 3.1 + 0.1, 4.0)); float k3 = clamp(1.6 - uFoc.w * 0.9, 0.0, 1.0); m.col = mix(vec3(0.032, 0.112, 0.118), vec3(0.092, 0.245, 0.232), clamp(0.45 + 1.1 * (g2.b - 0.5) + 0.7 * (g1.b - 0.5), 0.0, 1.0)); m.col = mix(m.col, vec3(0.075, 0.095, 0.155), 0.5 * smoothstep(0.55, 0.9, g2.b)); m.col *= 1.0 + 0.45 * (g3.b - 0.5) * k3;
  m.n = normalize(m.n + vec3(g1.rg - 0.5, 0.0) * 0.38 + vec3(g3.rg - 0.5, 0.0) * 0.35 * k3 + vec3(g2.rg - 0.5, 0.0) * 0.35); m.rough = 0.8; m.wrap = 0.4; m.open *= dl * 0.9; m.sun *= dl * 0.8;
} else { vec4 g = texture(uGrain, vec3(vO.xy * 0.55, 4.0)); vec2 c = vO.xy * 3.6; float r = length(fract(c + 0.25 * sin(c.yx * 1.7)) - 0.5); m.col = mix(vec3(0.150, 0.122, 0.355), vec3(0.24, 0.20, 0.46), g.b) * (1.0 - 0.34 * smoothstep(0.20, 0.10, r)); m.n = normalize(m.n + vec3(g.rg - 0.5, 0.0) * 0.8); m.rough = 0.65; m.wrap = 0.4; m.open *= dl; m.sun *= dl; }
`;
  const uNuc = u1(0), track = (geo, more, order) => add(geo, FX.solid(set, Object.assign({ geo, rough: .6, near: 1.06, head: RHEAD, move: RMOVE, last: RLAST, body: RBODY, grain: { scale: 1, bump: 0, tile: 5 }, uniforms: Object.assign({}, U, { uRail }) }, more)), G, order), uRail = u1(MODELS.tex('cell', 'rail', { repeat: true })), rails = track(rg, {}, 6), nucleus = track(ng, { part: uNuc }, 5);

  // ================================================================ what lies in the cell: opened mitochondria, sheets, a stack; whole ones behind; the hairs' feet ==
  // [what, x, y, z, turned (about z), leaned (about x), size]; those near the way by hand, the rest strewn
  const LIE = [['mito0', -.42, -1.45, -.13, 1.15, 0, 1], ['mito1', 1.95, -2.55, -.12, -1.25, .05, 1], ['mito2', .02, -3.75, -.17, 1.75, 0, 1.05], ['mito0', 2.05, -5.15, -.20, .55, -.05, 1], ['mito1', -.18, -6.35, -.11, -.95, 0, .95], ['mito2', 1.98, -7.35, -.15, 1.35, 0, 1], ['mito1', 2.45, -9.75, -.16, .35, 0, 1], ['mito0', -1.35, -9.35, -.2, -.5, 0, 1], ['mito2', .1, -10.9, -.2, .7, 0, 1],
    ['er', 1.15, -1.65, -.55, -.45, 0, 1], ['er', .15, -2.75, -.48, .30, 0, .9], ['er', 1.75, -4.0, -.50, 1.15, 0, 1], ['er', .25, -5.15, -.46, -.25, 0, 1], ['er', 1.55, -6.3, -.52, .5, 0, .95], ['golgi', -.35, -8.05, -.30, -.9, 0, 1], ['golgi', -1.0, -7.3, -.55, -.5, .1, .9], ['er', 1.9, -8.6, -.55, -.7, 0, 1], ['er', .1, -9.8, -.6, .1, 0, 1], ['er', 2.4, -11.4, -.7, -.5, 0, 1]];
  { const PATH = [0, .1, .2, .3, .4, .5, .6].map(k => rail.at(S0 + k * (S1 - S0) / .6, [0, 0, 0, 0, 0, 0])).concat([.2, .45, .7, 1].map(k => GO.at(k * GO.all, [0, 0, 0, 0, 0, 0]))), r = rnd(5531), used = LIE.map(l => [l[1], l[2], l[3], .75]), clear = (x, y, z, d) => used.every(e => Math.hypot(e[0] - x, e[1] - y, 1.3 * (e[2] - z)) > (e[3] + d) * (used.length < 93 ? 1 : .62)), inNuc = (x, y, m) => Math.hypot((x - NUC.x) / (NUC.a + m), (y - NUC.y) / (NUC.b + m)) < 1;
    for (let i = 0, n = 0; i < 9000 && n < 150; i++) { const y = -1.0 - 29.5 * Math.pow(r(), 1.12), d = -y, x = edgeL(d) + .7 + (edgeR(d) - edgeL(d) - 1.4) * r(), deep = n % 5 > 2, z = deep ? -.9 - 1.3 * r() * sm(2, 10, d) : -.10 - .35 * r(); if (inNuc(x, y, .55) || !clear(x, y, z, .62) || used.length > 92 && y > -12.6 && Math.min(...PATH.map(q => Math.hypot(q[0] - x, q[1] - y))) < 1.7) continue; const k = r(); LIE.push([deep ? 'mito' : k < .52 ? 'mito' + Math.floor(r() * 3) : k < .60 ? 'golgi' : k < .84 ? 'er' : 'mito', x, y, z, r() * 3.14, (r() - .5) * .3, .85 + .3 * r()]); used.push([x, y, z, .70]); n++; } }
  // the hairs' feet, each with its root, under the lawn's own hairs (data/carpet.bin; without it there are none)
  const FEET = []; { let N = null; try { N = MODELS.arr('carpet', 'near'); } catch (e) { N = null; } if (N) for (let i = 0; i < N.length; i += 4) if (Math.abs(N[i + 2] - 1) + Math.abs(N[i + 3] + 3.5) < .01 && N[i + 1] > -1.3 && N[i + 1] < -.42) FEET.push([N[i], N[i + 1]]); }
  const feet = copies(MODELS.geo('cell', 'basal', 0), Math.max(1, FEET.length), 4, { order: 4 }); FEET.forEach(([x, z], i) => { feet.P.set([x, 0, z, .001], 4 * i); q1.setFromAxisAngle(V3(0, 0, 1), .16 * Math.sin(x * 9.1)); feet.Q.set([q1.x, q1.y, q1.z, q1.w], 4 * i); feet.C.set([255, 246, 235, 128], 4 * i); }); feet.n = FEET.length; feet.sent();
  // the virus's new parts, on their way up the rails: bubbles with three new threads on them, bubbles with new hooks
  const NEW = []; { const r = rnd(4099); for (let i = 0; i < 260; i++) NEW.push({ k: r() < .82 ? 1 + Math.floor(r() * 12) : 0, u: r(), v: .10 + .22 * r(), shell: i % 5 === 2 ? 1 : 0, side: r() < .5 ? 1 : -1, off: .05 + .16 * r() * r(), a: r() * 6.28, tilt: r() - .5 }); }
  const PARTS = ['parcel', 'shell'].map(k => [0, 1].map(l => copies(MODELS.geo('cell', k, l), l ? 220 : 24, 4, { order: 3, emi: k === 'parcel' ? FX.lin(INF_DATA.colours.carry).map(x => x * .22) : [.05, .012, .018] })));
  function parts(full, x, y, w, t) {
    for (const p of PARTS) for (const o of p) o.n = 0;
    if (full > 0) for (let i = 0; i < NEW.length; i++) { const T = NEW[i], on = sm(i / NEW.length * .85, i / NEW.length * .85 + .15, full); if (on <= 0) continue; const c = RAILS[T.k], uu = ((T.u - T.v * t / c.all) % 1 + 1) % 1; c.at(uu * c.all, o6); const l = Math.hypot(o6[3], o6[4]), px = o6[0] - o6[4] / l * T.side * T.off, py = o6[1] + o6[3] / l * T.side * T.off; if (Math.abs(px - x) > 2.4 * w || Math.abs(py - y) > 1.5 * w || py > -.09) continue; const o = PARTS[T.shell][w < .5 && PARTS[T.shell][0].n < 24 ? 0 : 1], j = 4 * o.n; if (o.n >= 220) continue; o.n++; o.P[j] = px; o.P[j + 1] = py; o.P[j + 2] = o6[2] + .06; o.P[j + 3] = .001 * on * sm(0, .03, uu) * sm(1, .97, uu) * (1 + 2.2 * sm(1.0, 5, w)); q1.setFromAxisAngle(w3.set(0, 0, 1), T.a + .3 * Math.sin(t * .4 + i)); q2.setFromAxisAngle(w3.set(1, 0, 0), T.tilt); q1.multiply(q2); o.Q[j] = q1.x; o.Q[j + 1] = q1.y; o.Q[j + 2] = q1.z; o.Q[j + 3] = q1.w; o.C[j] = o.C[j + 1] = o.C[j + 2] = 255; o.C[j + 3] = 128; }
    for (const p of PARTS) for (const o of p) o.sent();
  }
  const LAY = {}, KINDS = { mito0: [1, 12, 40], mito1: [1, 12, 40], mito2: [1, 12, 40], mito: [4, 24, 70], er: [2, 14, 50], golgi: [1, 5, 20] }; for (const k in KINDS) LAY[k] = KINDS[k].map((n, l) => copies(MODELS.geo('cell', k, l), n, 4, { order: 4 }));
  LIE.splice(LIE.findIndex(l => l[0] === 'er' && l[1] === 2.4), 1);   // (it kept its room free of the others; the threads pass there)
  for (const l of LIE) { q1.setFromAxisAngle(V3(1, 0, 0), l[5]); q2.setFromAxisAngle(V3(0, 0, 1), l[4]).multiply(q1); l.q = [q2.x, q2.y, q2.z, q2.w]; const a = Math.abs(Math.sin(l[1] * 12.9 + l[2] * 7.7)); const er = l[0] === 'er', mi = l[0][0] === 'm'; l.c = er ? [214 - 24 * a, 236 - 20 * a, 222 - 20 * (1 - a), 255 * a] : mi ? [232 - 20 * a, 222 - 26 * a, 226 - 20 * a, 255 * a] : [246, 250 - 14 * a, 208, 255 * a]; }
  function lie(x, y, w) {
    for (const k in LAY) for (const o of LAY[k]) o.n = 0;
    for (const l of LIE) { const d = Math.max(Math.abs(l[1] - x) * .56, Math.abs(l[2] - y)); if (d > 1.35 * w + 1.3) continue; const A = LAY[l[0]], big = 1 / w, L_ = big > .55 && w > .2 && d < 1.0 * w + .8 && A[0].n < KINDS[l[0]][0] ? 0 : A[2] && big < .42 ? 2 : 1, o = A[L_], j = 4 * o.n; if (o.n >= KINDS[l[0]][L_]) continue; o.n++; o.P[j] = l[1]; o.P[j + 1] = l[2]; o.P[j + 2] = l[3]; o.P[j + 3] = .001 * l[6]; for (let c = 0; c < 4; c++) { o.Q[j + c] = l.q[c]; o.C[j + c] = l.c[c]; } }
    for (const k in LAY) for (const o of LAY[k]) o.sent();
  }

  // ================================================================ the crowd: small proteins as pictures that know which way they face (the door's), balls for bubbles ==
  // iAux: what it is (0 stands still, 1 to 4 proteins, 5 bubbles: these fill a box each, the next one bigger than the last, about what is looked at, and are the same ones when one comes back; 6 carried along a rail), its picture (16: a ball), two chance numbers
  const BOX = [[.24, .16, .13], [.70, .46, .32], [1.75, 1.1, .60], [4.2, 2.6, 1.2], [8.8, 5.6, 2.6]], TS = MODELS.meta('virus').tiles, railTex = (() => { const n = 64, D = new Float32Array(4 * n * RAILS.length), o = [0, 0, 0, 0, 0, 0]; RAILS.forEach((c, i) => { for (let k = 0; k < n; k++) { c.at(c.all * k / (n - 1), o); D.set([o[0], o[1], o[2], c.all], 4 * (i * n + k)); } }); const t = new THREE.DataTexture(D, n, RAILS.length, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const TRAF = []; { const r = rnd(881); for (let i = 0; i < 96; i++) { const long = r() < .62, k = long ? 1 + Math.floor(r() * 12) : 13 + Math.floor(r() * 6), dir = r() < .6 ? 1 : -1; TRAF.push({ k, u: r(), v: dir * (.22 + .34 * r()), r: .034 + .040 * r(), side: r() < .5 ? 1 : -1, s: r() }); } }
  const N1 = 650, NA = 4200, NM = 2100, NB = 2300, NC = 330, RB = MODELS.arr('cell', 'ribo'), ERS = LIE.filter(l => l[0] === 'er').slice(0, 9), NR = ERS.length * RB.length / 4, NN = N1 + NA + NM + NB + NC + TRAF.length;
  const dust = n => FX.beads(set, n, { rough: .68, wrap: .4, split: false, order: 3, minPx: .7, glow: 1.5, uniforms: Object.assign({}, U, UA, { uTiles: u1(MODELS.tex('virus', 'tiles')), uRails: u1(railTex), uBx: { value: BOX.map(b => V4(b[0], b[1], b[2], 1)) }, uBub: u1(V4(0, 0, 0, .08)) }),
    fhead: 'uniform highp sampler2DArray uGrain;', head: `varying vec4 vTl; uniform sampler2D uTiles; ${DEEP}
#ifdef attribute
uniform vec4 uBx[5], uBub, uMs; uniform highp sampler2D uRails;
vec4 cRail(float i, float u) { float x = clamp(u, 0.0, 1.0) * 63.0, a = floor(min(x, 62.0)); return mix(texelFetch(uRails, ivec2(int(a), int(i)), 0), texelFetch(uRails, ivec2(int(a) + 1, int(i)), 0), x - a); }
#endif
`,
    move: `{ float cls = floor(iAux.x * 255.0 + 0.5), kd = floor(iAux.y * 255.0 + 0.5), s = iAux.z, dx = iAux.w, now = uMs.z, an = s * 6.283 + 0.16 * sin(now * 0.7 + dx * 50.0); shade = 1.0; float px = uFoc.w / 420.0; vec3 tr = vec3(sin(now * 1.1 + s * 80.0) + 0.6 * sin(now * 2.3 + dx * 90.0), sin(now * 1.3 + dx * 70.0) + 0.6 * sin(now * 1.9 + s * 60.0), 0.0);
  if (cls > 0.5 && cls < 5.5) { vec4 bx = uBx[int(cls) - 1]; if (bx.w < 0.01) on = 0.0; vec3 c = vec3(uFoc.xy, uFoc.z - 0.42 * bx.z), h = (fract(P - c / bx.xyz + 0.5) - 0.5), e = abs(h); float ell = length(e.xy * 2.0) + 0.22 * (dx - 0.5); P = c + h * bx.xyz + tr * (cls < 2.5 ? 0.0014 : cls < 4.5 ? 0.003 : 0.012); r *= (1.0 - smoothstep(0.44, 0.5, max(e.x, e.y))) * (1.0 - smoothstep(0.80, 1.0, ell) * step(cls, 4.5)) * smoothstep(0.0, 1.0, bx.w * 1.6 - 0.6 * s) * smoothstep(-0.5, -0.44, h.z);
    vec3 q = P - uBub.xyz; float l = max(length(q), 1e-4), R1 = uBub.w; if (l < 4.0 * R1) P = uBub.xyz + q / l * pow(l * l * l + R1 * R1 * R1, 0.33333); if (P.z > -r - 0.001) { float back = max(smoothstep(1.5, 1.2, length(P.xy - uBub.xy) / R1), smoothstep(1.35, 0.95, length((P.xy - uFoc.xy) / vec2(1.7, 1.0)) / uFoc.w)); P.z = mix(P.z, -r - 0.001 - 0.3 * bx.z * dx * dx, back); }
    if (cls > 4.5) P.z = min(P.z, -r - 0.004 - 0.35 * dx * step(-r, P.z)); if (cls > 4.5) r *= smoothstep(1.05, 1.6, length(P - uBub.xyz) / (uBub.w + r + 1e-5)); P.y = min(P.y, -0.012 - r); vec2 b = vec2(abs(P.x) / 0.36, -P.y / 0.35); if (max(b.x, b.y) < 0.93 + 0.14 * dx && P.z > -0.19 && cls < 4.5) r = 0.0; vec3 nq = (P - vec3(${NUC.x.toFixed(2)}, ${NUC.y.toFixed(2)}, ${NUC.z.toFixed(2)})) / vec3(3.3, 4.47, 3.3); if (dot(nq, nq) < 1.0) r = 0.0;
    shade = mix(0.50, 1.0, exp(min(P.z, 0.0) / (0.45 * bx.z))); }
  else if (cls > 5.5) { float u = P.y, v = iPos.z; vec4 a = cRail(P.x, 0.0); u = fract(u + v * now / a.w); vec4 c0 = cRail(P.x, u), c1 = cRail(P.x, u + 0.012), c2 = cRail(P.x, u - 0.012); vec3 T = normalize(c1.xyz - c2.xyz), N = normalize(vec3(-T.y, T.x, 0.0)); { P = c0.xyz + N * ((dx > 0.5 ? 1.0 : -1.0) * (0.047 + r)); shade = mix(0.35, 1.0, exp(P.z / 0.9)); r *= smoothstep(1.0, 1.25, length(P - uBub.xyz) / (uBub.w + r + 1e-5)); r *= smoothstep(0.0, 0.03, u) * smoothstep(1.0, 0.97, u); }
  if (P.y > -0.02 - r) r = 0.0; }
  { vec3 q = (uSI * modelMatrix * vec4(P, 1.0)).xyz; float d = length(q - fxSeat()); r *= smoothstep(1.25, 1.7, d); shade *= cDeep(q); vec2 sh = cShade(q, vec3(0.0, 0.0, 1.0)); shade *= mix(1.0, sh.x, 0.5); }
  if (r < 1e-5) on = 0.0; vTl = vec4(kd > 15.5 ? -1.0 : mod(kd, 4.0), kd > 15.5 ? s : floor(kd / 4.0), cos(an), sin(an)); }`,
    body: `if (vTl.x >= 0.0) { vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), vF) + vec3(1e-5, 0.0, 0.0)), Y = cross(vF, X); vec2 w = vec2(vTl.z * vQ.x - vTl.w * vQ.y, vTl.w * vQ.x + vTl.z * vQ.y); vec4 t = texture2D(uTiles, (vTl.xy + clamp(vec2(0.5 + 0.5 * w.x, 0.5 - 0.5 * w.y), 0.01, 0.99)) * 0.25); a = t.a; if (a < 0.03) discard; vec2 e = t.rg * 2.0 - 1.0; vec2 o = vec2(vTl.z * e.x + vTl.w * e.y, -vTl.w * e.x + vTl.z * e.y); m.n = normalize(X * o.x + Y * o.y + vF * sqrt(max(1.0 - dot(e, e), 0.02))); m.open *= t.b; m.sun *= t.b; m.emi = vec3(0.0); }
else { vec3 q = N; vec4 g = texture(uGrain, vec3(vec2(atan(q.x, q.z) * 0.62 + vTl.y * 7.0, q.y * 0.8), 4.0)); float k = clamp(vPxr * 0.03 - 0.2, 0.0, 1.0); m.n = normalize(N + vec3(g.rg - 0.5, 0.0) * 1.3 * k); m.col *= 1.0 + (0.9 * (g.b - 0.5)) * k; m.open *= 0.62 + 0.38 * N.y; }` });
  const crowd = dust(NN), ribs = dust(NR), UPTO = [0, 0, 0, 0, 0, 0, 0];
  { const r = rnd(6007), PAL = ['#3f7f80', '#4a8c86', '#35707a', '#5a968a', '#3a6f86', '#6a9a86'].map(sq), DUSK = ['#55618f', '#6a6796', '#4a6d8c', '#7a6d92', '#548082'].map(sq), BAL = ['#b88a72', '#a87a86', '#8d83b4', '#c09a78', '#7aa39a'].map(sq), KD = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15], cr = [];
    const put = (p, rad, c, lit, cls, kd, s, d) => cr.push([p[0], p[1], p[2], rad, c[0], c[1], c[2], 255 * lit, cls, kd, 255 * s, 255 * d]), pick = (P, q) => P[Math.floor(q * P.length) % P.length], tone = (c, q) => c.map(x => x * q);
    for (let n = 0; n < N1; n++) { const k = KD[Math.floor(Math.pow(r(), .9) * 11)]; put([r(), r(), r()], TS[k] * .001, tone(r() < .74 ? pick(PAL, r()) : pick(DUSK, r()), .74 + .26 * r()), 0, 1, k, r(), r()); }
    for (let n = 0; n < NA; n++) { const k = KD[Math.floor(Math.pow(r(), .8) * 11)]; put([r(), r(), r()], TS[k] * .001, tone(r() < .78 ? pick(PAL, r()) : pick(DUSK, r()), .72 + .28 * r()), 0, 2, k, r(), r()); }
    for (let n = 0; n < NM; n++) { const k = KD[Math.floor(Math.pow(r(), 1.1) * 11)]; put([r(), r(), r()], Math.max(.0058, TS[k] * .001), tone(r() < .72 ? pick(PAL, r()) : pick(DUSK, r()), .70 + .28 * r()), 0, 3, k, r(), r()); }
    for (let n = 0; n < NB; n++) { const k = r() < .5 ? Math.floor(r() * 4) : KD[Math.floor(r() * 6)]; put([r(), r(), r()], Math.max(.0075, TS[k] * .001), tone(k < 2 ? pick(DUSK, r()) : pick(PAL, r()), .70 + .26 * r()), 0, 4, k, r(), r()); }
    for (let n = 0; n < NC; n++) put([r(), r(), r()], .026 + .052 * Math.pow(r(), 2.2), tone(pick(BAL, r()), .7 + .3 * r()), 0, 5, 16, r(), r());
    for (const q of TRAF) put([q.k, q.u, q.v], q.r, tone(pick(BAL, q.s), .92), 0, 6, 16, q.s, q.side > 0 ? .8 : .2);
    for (const l of ERS) { q1.set(...l.q); for (let n = 0; n < RB.length; n += 4) { v.set(RB[n], RB[n + 1], RB[n + 2]).multiplyScalar(.001 * l[6]).applyQuaternion(q1); const q = RB[n + 3]; put([v.x + l[1], v.y + l[2], v.z + l[3]], .0125, tone(DUSK[1], .85 + .15 * q), 0, 0, Math.floor(q * 2), q, (q * 7.7) % 1); } }
    // (the widest box first, so that those too small to see at a width can be left out of the draw; the ribosomes for themselves)
    const lay = (o, list) => { list.forEach((c, i) => { o.at.iPos.set([c[0], c[1], c[2], c[3]], 4 * i); o.at.iCol.set([c[4], c[5], c[6], c[7]], 4 * i); o.at.iAux.set([c[8], c[9], c[10], c[11]], 4 * i); }); o.sent(); }; lay(ribs, cr.filter(c => c[8] === 0)); const some = cr.filter(c => c[8] > 0).sort((a, b) => b[8] - a[8]); lay(crowd, some); for (let k = 1; k < 7; k++) UPTO[k] = some.filter(c => c[8] >= k).length; }
  const cU = crowd.material.uniforms; G.add(crowd); G.add(ribs);

  // ================================================================ small lights: the acid coming in, a glow about each thread ==
  const NL = 130, lights = FX.glow(set, NL + 8, { light: 1, fall: 9, uniforms: Object.assign({}, U, UA), head: '#ifdef attribute\nuniform vec4 uAcid, uMs;\n#endif\n', move: `if (iPos.w < 0.0) { float s = iPos.z, now = uMs.z, k = fract(s * 7.13 + now * (0.10 + 0.10 * s)), th = P.x + 0.35 * sin(now * 0.4 + s * 50.0), fi = P.y + 0.3 * sin(now * 0.31 + s * 90.0), R = mix(63.0, 53.0, k) + 4.0 * uAcid.x; P = vec3(R * cos(th), R * sin(th) * vec2(cos(fi), -abs(sin(fi)) - 0.05)); r = 1.5 + 1.1 * fract(s * 3.7); if (P.x > 30.0 && length(P.yz) < 34.0) r = 0.0; light *= smoothstep(s * 0.7, s * 0.7 + 0.3, uAcid.x) * smoothstep(0.0, 0.15, k) * smoothstep(1.0, 0.6, k); }` });
  { const r = rnd(17), A = lights.at, a = sq('#ffe56a'); for (let i = 0; i < NL; i++) { A.iPos.set([r() * 3.1, r() * 6.28, (i + r()) / NL, -1], 4 * i); A.iCol.set([a[0], a[1], a[2], 120 + 100 * r()], 4 * i); } const c = sq(INF_DATA.colours.carry); for (let i = 0; i < 8; i++) A.iCol.set([c[0], c[1], c[2], 0], 4 * (NL + i)); lights.sent(); B.add(lights); }

  // ================================================================ where everything is at a moment ==
  const HANDQ = Qn().setFromEuler(new THREE.Euler(.532, -.06, 0)), qV0 = qB.clone().invert().multiply(HANDQ).multiply(qR.clone().invert()), qV = Qn(), qI = Qn(), o6 = [0, 0, 0, 0, 0, 0], fe = [0, 0, 0], ff = [0, 0, 0], C = V3(), D = [Math.cos(AX), Math.sin(AX)];
  const nz = (t, s) => (Math.sin(t * .83 + s) + .7 * Math.sin(t * 1.37 + 2.1 * s) + .5 * Math.sin(t * 2.29 + 3.7 * s)) / 1.6;
  const r0 = Array.from({ length: 8 }, (_, k) => { const q = Qn().set(RODS[8 * k + 3], RODS[8 * k + 4], RODS[8 * k + 5], RODS[8 * k + 6]).premultiply(qR); if (v.set(0, 1, 0).applyQuaternion(q).x < 0) q.multiply(Qn().setFromAxisAngle(V3(1, 0, 0), Math.PI)); return { p: V3(RODS[8 * k], RODS[8 * k + 1], RODS[8 * k + 2]).applyQuaternion(qR), q, l: RODS[8 * k + 7] }; }), rp = V3(), rq = Qn(), Y = V3(0, 1, 0), TM = new THREE.Matrix4(), eye2 = V3();
  // names, each for the seconds it is wanted: [when it comes, when it goes]
  const AN = { walker: [0, 0, 0], pump: [0, 0, 0] }, sign = (o, x, y, z) => { w.set(x, y, z).applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position); o[0] = w.x; o[1] = w.y; o[2] = w.z; };
  const name = (k, a, b, minor) => ({ text: () => [T('lbl.cell.' + k), T('lbl.cell.' + k + '.is')], at: k, minor, alpha: S => { const at = S.trip_at || 0; return sm(a, a + .6, at) * (1 - sm(b, b + .5, at)); } });
  const mood = { top: '#22474a', low: '#0d1e21', pool: '#3a7577', size: 1.0, up: .26 };
  return Object.assign(set, { params: { cell_ride: 0, cell_acid: 0, cell_melt: 0, cell_go: 0, cell_full: 0, trip_at: 0 }, mood,
    update(S, t) {
      if (!L.put(S)) return; f.uDeep.value = 1;
      const at = S.trip_at || 0, P = TRIP.pose(at), W0 = L.w * 1e6, fx = (P.f[0] - L.o.at[0]) * 1e6, fy = (P.f[1] - L.o.at[1]) * 1e6, fz = (P.f[2] - L.o.at[2]) * 1e6, u = S.cell_ride, acid = S.cell_acid, melt = S.cell_melt, go = even(c01(S.cell_go * 2));
      U.uFoc.value.set(fx, fy, fz, W0);
      // the walk
      const tau = even(u), s = read(way, tau), q = read(legs, tau), M = 8.64 * even(c01(melt / .7)), x = 3.64 * even(c01((melt - .7) / .3));
      foot(0, q, fe); foot(1, q, ff); const lead = .5 * (fe[0] + ff[0]), up = .5 * (fe[1] + ff[1]);
      U.uFoot.value[0].set(fe[0] + .3 * nz(t, 1), fe[1], fe[2]); U.uFoot.value[1].set(ff[0] + .3 * nz(t, 2), ff[1], ff[2]); U.uRing.value[0].set(.58 * fe[0] + .6 * nz(t, 3), .35 * fe[1] + .5 * nz(t, 5), .4 * fe[2] + .5 * nz(t, 6), .016 * fe[0]); U.uRing.value[1].set(.58 * ff[0] + .6 * nz(t, 4), .35 * ff[1] + .5 * nz(t, 7), .4 * ff[2] + .5 * nz(t, 8), .016 * ff[0]);
      rail.at(S0 + s + .034, o6); const tx = o6[3], ty = o6[4], nx = -ty, ny = tx, lx = o6[0], ly = o6[1], sway = .0010 * (.30 * lead), rise = .001 * (.5 * up);
      q1.setFromAxisAngle(w.set(0, 0, 1), Math.atan2(ty, tx) + .012 * nz(t * .8, 2)); hero.P[0] = lx + nx * (.0125 + rise) + tx * sway; hero.P[1] = ly + ny * (.0125 + rise) + ty * sway; hero.P[2] = -.012; hero.P[3] = .001; hero.Q[0] = q1.x; hero.Q[1] = q1.y; hero.Q[2] = q1.z; hero.Q[3] = q1.w; hero1.P.set(hero.P); hero1.Q.set(hero.Q); hero.sent(); hero1.sent(); hero.e.visible = W0 < .24; hero1.e.visible = W0 >= .24 && W0 < 2;
      // the bubble: over the walker's back and a little behind, a beat late
      foot(0, q - 14, fe); foot(1, q - 14, ff); const lag = .5 * (fe[0] + ff[0]), rb = 65.5 + 8.5 * sm(.1, 1, acid), hold = sm(MARK.gulp, MARK.gulp + 1.6, at), high = .1165 + (rb - 65.5) * .001 + .0010 * nz(t * .7, 4) * hold, back = -.034 + .0010 * (.55 * lag) + .0016 * nz(t * .6, 9) * hold;
      C.set(lx + nx * high + tx * back, ly + ny * high + ty * back, 0); C.x = mix(0, C.x, hold); C.y = mix(-.08, C.y, hold); B.position.copy(C); const rock = .02 * nz(t * .6, 1) * hold * (1 - acid); q1.setFromAxisAngle(w.set(0, 0, 1), rock); B.quaternion.copy(qB).premultiply(q1);
      // the virus in it: from how the door left it to lying ready
      const lay = sm(.12, 1, .75 * tau + .25 * sm(0, .6, acid)); qV.copy(qV0).slerp(qI.identity(), lay); eul.set(.035 * nz(t * .7, 2) * (1 - acid), .035 * nz(t * .6, 6) * (1 - acid), .03 * nz(t * .5, 8) * (1 - acid)); qV.premultiply(q1.setFromEuler(eul)); U.uVQ.value.set(qV.x, qV.y, qV.z, qV.w);
      // the two skins
      const F = sm(4.0, 6.7, M), wide = x / 3.64, gap = mix(18.8, 5.2, F), rest = 1 - .38 * sm(0, 1, wide), D_ = (18.8 - gap) * .57 * rest, Bv = (18.8 - gap) * .43 * rest, xv = mix(0, rb - 67.8, sm(.25, 1, acid)) + 1.2 * nz(t, 3) * .4 * (1 - F), sig = 21; U.uV.value.set(xv, 49, 45.7, Bv); U.uW.value.set(rb, D_, sig, 0);
      if (M > 6.75) { const rpore = mix(-2.6, 4.5, sm(6.75, 8.64, M)) + 12.5 * sm(0, .75, wide); let rl = 0, h = 2.6, xm = 0; for (let i = 0; i < 5; i++) { rl = Math.max(0, rpore + h); const a = Math.asin(Math.min(.98, rl / 45.7)), b = Math.asin(Math.min(.98, rl / rb)), g = Math.exp(-rl * rl / (2 * sig * sig)), xa = xv + 49 * Math.cos(a) + Bv * g, xb = rb * Math.cos(b) - D_ * g; h = Math.max(2.4, .5 * (xb - xa)); xm = .5 * (xa + xb); } U.uL.value.set(rl, h, xm, 1); } else U.uL.value.set(0, 2.6, .5 * (xv + 49 + Bv + rb - D_), 0);
      const cut = mix(70, 0, sm(.12, .95, acid)); U.uCt.value.set(cut, sm(.5, 1, acid), acid, 1 - sm(MARK.gulp + .2, MARK.gulp + 2.7, at)); UA.uAcid.value.set(acid, 0, 0, 0); U.uMs.value.set(M, 0, t, 0);
      // your seat, as the virus sees it
      const near = Math.abs(fx - C.x) + Math.abs(fy - C.y) < 3 * W0 + .3; B.visible = near && W0 < 3 && at >= MARK.gulp && at < MARK.gate; v.set(D[0] * xv * .001 + C.x, D[1] * xv * .001 + C.y, 0).applyQuaternion(G.quaternion).multiplyScalar(L.k).add(G.position); U.uVC.value.set(v.x, v.y, v.z, (near ? .063 : 1e-5) * L.k);
      if (B.visible) { eye.set(-v.x, -v.y, 3.6 - v.z).normalize(); q2.copy(G.quaternion).multiply(B.quaternion).multiply(qV).invert(); eye.applyQuaternion(q2); sort(sm(.25, 1, acid), acid > .01, cut, W0); }
      skinGeo.setDrawRange(0, skinGeo.userData.start[cut < 40 ? 5 : 4]);
      // the pumps: their feet in the wall
      for (let k = 0; k < PUMP.length; k++) { const [th, fi] = PUMP[k], j = 4 * k, st = Math.sin(th), ct = Math.cos(th); w.set(ct, st * Math.cos(fi), st * Math.sin(fi)); pumps.P[j] = rb * w.x; pumps.P[j + 1] = rb * w.y; pumps.P[j + 2] = rb * w.z - (Math.abs(Math.sin(fi)) < .3 ? 7 : 0); pumps.P[j + 3] = Math.max(1e-3, sm(210.8 + .12 * k, 211.6 + .12 * k, at)); q1.setFromUnitVectors(Y, w); pumps.Q[j] = q1.x; pumps.Q[j + 1] = q1.y; pumps.Q[j + 2] = q1.z; pumps.Q[j + 3] = q1.w; } pumps.n = PUMP.length; pumps.sent();
      // the threads
      const LA = lights.at; let gone = at >= MARK.gate - 8 && at < MARK.out + 1.8 || at >= MARK.out + 1.8; for (let k = 0; k < 8; k++) {
        const R = r0[k], e = c01((x - .15 - .36 * k) / 1.0), a = uRodP(k, R, e, go, t); U.uRp.value[k].set(rp.x, rp.y, rp.z, gone ? 0 : .001 * (1 + .7 * sm(.35, .7, W0))); U.uRq.value[k].set(rq.x, rq.y, rq.z, rq.w);
        const j = 4 * (NL + k); v.copy(rp).sub(C).applyQuaternion(q2.copy(B.quaternion).invert()).multiplyScalar(1000); LA.iPos[j] = v.x; LA.iPos[j + 1] = v.y; LA.iPos[j + 2] = v.z; LA.iPos[j + 3] = Math.max(30, 60 * W0) * (1 + .6 * sm(.35, .7, W0)); LA.iCol[j + 3] = gone ? 0 : (30 + 70 * sm(.25, .6, W0)) * a; }
      lights.geometry.attributes.iPos.needsUpdate = lights.geometry.attributes.iCol.needsUpdate = true; rods[0].visible = !gone && at > MARK.gulp - 5.7 && W0 < .2 && cut < 69; rods[1].visible = !gone && at > MARK.gulp - 5.7 && W0 >= .2 && cut < 69;
      // the others on the rails, and what fills the cell
      let n = 0; for (const T of TRAF) { if (n >= 24) break; const c = RAILS[T.k], uu = ((T.u + T.v * t / c.all) % 1 + 1) % 1; c.at(uu * c.all, o6); if (Math.abs(o6[0] - fx) > 2.4 * W0 || Math.abs(o6[1] - fy) > 1.5 * W0 || W0 > 1.5) continue; const dir = T.v > 0 ? 1 : -1, j = 4 * n++, l = Math.hypot(o6[3], o6[4]), sx = -o6[4] / l * T.side, sy = o6[3] / l * T.side; v.set(o6[3] * dir, o6[4] * dir, o6[5] * dir); w.set(sx, sy, 0).addScaledVector(v, -(v.x * sx + v.y * sy)).normalize(); const M4 = TM.makeBasis(v, w, eye2.crossVectors(v, w)); q1.setFromRotationMatrix(M4); others.P[j] = o6[0] + sx * .0125 + v.x * .034; others.P[j + 1] = o6[1] + sy * .0125 + v.y * .034; others.P[j + 2] = o6[2]; others.P[j + 3] = .001 * (1 - sm(.9, 1.5, W0)); others.Q[j] = q1.x; others.Q[j + 1] = q1.y; others.Q[j + 2] = q1.z; others.Q[j + 3] = q1.w; others.C[j + 3] = 255 * T.s; } others.n = n; others.sent();
      feet.e.visible = feet.n > 0 && fy > -2.6 - 1.2 * W0; lie(fx, fy, W0); parts(S.cell_full, fx, fy, W0, t); const BX = cU.uBx.value; BX[0].w = 1 - sm(.05, .095, W0); BX[1].w = 1 - sm(.15, .27, W0); BX[2].w = 1 - sm(.36, .66, W0); BX[3].w = 1 - sm(.9, 1.6, W0); BX[4].w = 1 - sm(4, 7, W0); { let k = 6; for (let i = 4; i >= 0; i--) if (BX[i].w > .01 && !(i === 3 && W0 < .045)) k = i + 1; crowd.geometry.instanceCount = UPTO[k]; } ribs.visible = W0 > .16 && W0 < 2.8; cU.uBub.value.set(C.x, C.y, 0, near ? (rb + 10) * .001 : 0); rg.setDrawRange(0, rg.index.count - (fy > -1 - 1.2 * W0 ? 0 : railGeo.actinEnd - railGeo.actin)); uNuc.value = sm(2.5, 4, W0); nucleus.visible = W0 > 2.5;
      sign(AN.walker, hero.P[0] + .026 * nx + .010 * tx, hero.P[1] + .026 * ny + .010 * ty, .012); { const p = v.fromArray(pumps.P, 8).multiplyScalar(1.09e-3).applyQuaternion(B.quaternion).add(C); sign(AN.pump, p.x, p.y, p.z); }
    }, anchors: { origin: [0, 0, 0], walker: () => AN.walker, pump: () => AN.pump }, labels: [name('walker', 213.1, 216.1), name('pump', 228.9, 231, true)], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
  // where thread k is: in the virus (e 0), through the hole (e 0 to 1), on the way to the gate (g 0 to 1): into rp (um), rq; gives how far it is out
  function uRodP(k, R, e, g, t) {
    const V = U.uV.value, Lp = U.uL.value, d0 = (7 - k) * 21, fan = [[.0, 0], [16, -7], [-15, -11], [25, 5], [-24, -4], [9, -16], [-8, 4], [4, -20]][k]; v.copy(R.p).applyQuaternion(qV); v.x += V.x; { const c = 1 - c01(U.uCt.value.x / 70); v.z = mix(v.z, .62 * v.z - 11, c); } rq.copy(R.q).premultiply(qV);
    if (e > 0) { const a = e * e * (3 - 2 * e), X0 = v.x, X1 = Lp.z + 74 + d0, k1 = sm(0, .42, a), k2 = sm(.55, 1, a); v.x = mix(X0, X1, Math.pow(a, 1.25)); v.y = v.y * (1 - k1) + fan[0] * k2; v.z = v.z * (1 - k1) + fan[1] * k2; q1.setFromAxisAngle(w.set(0, 0, 1), -Math.PI / 2); rq.slerp(q1, sm(0, .4, a)); q1.setFromAxisAngle(w.set(0, 0, 1), -.02 * fan[0] * k2); rq.premultiply(q1); }
    rp.copy(v).multiplyScalar(.001).applyQuaternion(B.quaternion).add(C); rq.premultiply(B.quaternion);
    if (g > 0) { const b = sm(0, .22, g); GO.at(file(k, g), o6); const a = 2.4 * k, wob = .02 * (1 - g) * nz(t, k); w.set(o6[0] + .03 * Math.cos(a) * g + wob, o6[1], o6[2] + .03 * Math.sin(a) * g + wob); rp.lerp(w, b); v.set(o6[3] + .22 * nz(t * .7, k), o6[4], o6[5] + .22 * nz(t * .6, k + 5)).normalize(); q1.setFromUnitVectors(Y, v); q2.setFromAxisAngle(Y, k); q1.multiply(q2); rq.slerp(q1, sm(0, .3, g)); }
    return e;
  }
};
SETS.cell.prep = ms => MODELS.prep('virus cell', ms);
SETS.cell.world = { unit: 1e-6, at: WORLD.SITE, lw: [-4.6, -4.7, -12, -12], near: 3.2e-5, when: [[0, MARK.slime - 1.35, 0, .3], [MARK.land - .7, MARK.gate - 3.2, .3, .5], [MARK.out, 999, 1.2]] };   // (in the slime over the lawn it is out of sight; after the gate: the eye is in the gate or inside the nucleus, whose own room is what is seen: nothing of this)
