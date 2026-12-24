// The bench: a laboratory at night, one lamp. The slide that was left alight in the ring comes to lie here; a wax block with a piece of ovary in it goes past a blade as the wheel
// turns, slice after slice, each hanging on to the last, a pale ribbon that slides down onto warm water; one slice is lifted out on the slide, takes its two dyes and is held up to the
// light as the page (src/README.md, "bench"; models/bench.mjs: the things).
//   bench_in     0 .. 1  the slide, upright and alone in the dark where the ring left it, is laid on its rods, and the lamp comes on
//   bench_cut    0 .. 1  the wheel goes round four times: four slices, one ribbon
//   bench_float  0 .. 1  the first slice parts from the ribbon and spreads on the water, its creases going; the slide dips in under it
//   bench_on     0 .. 1  the slide lifts it out and carries it back to its rods
//   bench_dye1, bench_dye2   0 .. 1  a pool of blue-violet, a pool of pink: poured, left to stand, tipped off
//   bench_up     0 .. 1  the slide is lifted, turned to the light and becomes the page (sets/page.js at its start); the lamp and the room go   (bench_lift: the same)
// The picture on the slices and the slide is the page's own, through the page's own shader (sets/stain.js): one picture from the first cut on. All the light here is the lamp's
// (bLamp: how much of it reaches a place), what the lit table sends back (bFill), and what shows in wet and polished things (bNight: the lamp itself, the table, the window).
SETS.bench = calmParts(function* (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('bench'), fx = FX.of(set), M = MODELS.meta('bench'), G = n => MODELS.geo('bench', n), { W, H, SC, bends: BENDS, glsl: PIC, pane: PANE, own: STAINED } = STAIN();
  const { TY, YE, ZE, X0, X1, Z1, X2, Y2, Z2, FW, FH, SLOPE, WL, LAMP, SX, SZ, ZS } = M, OFF = .10, SM = FW / W, TURNS = 4, LS = FH * .93, f = x => x.toFixed(4), v1 = x => ({ value: x }), v4 = (...a) => ({ value: new THREE.Vector4(...a) }), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const own = STAINED('y'), uGo = v4(0, 0, 0, 0), uDye = v4(0, 0, 0, 0), uRib = v1(0), uSl = v1(new THREE.Matrix4()), uSi = v1(new THREE.Matrix4()), uGl = v4(0, 0, 1, 1), uUp = v1(0), uNite = v4(1, 1, 0, 0), uCut = v4(0, 0, 0, 0), gone = v1(0), XF = X1 + .06, ZF = Z1 + .05;
  const sh = new THREE.DataTexture(yield* (function* () { const a = MODELS.arr('bench', 'shade'), d = new Uint8Array(4 * M.NS * M.NT); for (let i = 0; i < M.NS * M.NT; i++) { if (!(i & 8191)) yield; d[4 * i] = a[2 * i]; d[4 * i + 1] = a[2 * i + 1]; d[4 * i + 3] = 255; } return d; })(), M.NS, M.NT, THREE.RGBAFormat); sh.minFilter = sh.magFilter = THREE.LinearFilter; sh.needsUpdate = true;
  const topT = MODELS.tex('bench', 'top'); topT.anisotropy = 8; topT.wrapS = topT.wrapT = THREE.MirroredRepeatWrapping;
  yield;
  // -------------------------------------------------------------- the ribbon's way: down the knife's face, off it, down onto the water and out over it, a point every DS along it
  const NWAY = 72, DS = .02, WAYP = (() => {
    const c = Math.cos(SLOPE), s = Math.sin(SLOPE), P = [], a = [ZE + c * .285 + s * .0075, YE - s * .285 + c * .0075], b = [.215, WL + .0014], out = []; P.push([ZE + s * .0030, YE + c * .0030]); for (let i = 1; i < 30; i++) P.push([lerp(P[0][0], a[0], i / 30), lerp(P[0][1], a[1], i / 30)]);
    for (let i = 0; i <= 60; i++) { const t = i / 60, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2; P.push([h0 * a[0] + h1 * c * .52 + h2 * b[0] + h3 * .42, h0 * a[1] - h1 * s * .52 + h2 * b[1]]); } P.push([3, b[1]]);
    let i = 0, l = 0; for (let k = 0; k < NWAY; k++) { const w = k * DS; for (;;) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (l + d >= w) { const t = (w - l) / d; out.push(new THREE.Vector2(lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t))); break; } l += d; i++; } } return out;
  })(), WET = WAYP.findIndex(p => p.y < WL + .003) * DS;
  const SHARE = Object.assign({ uGo, uDye, uRib, uSl, uSi, uGl, uUp, uNite, uCut, uGone: gone, uShade: v1(sh), uTop: undefined, uStone: v1(topT) }, own); delete SHARE.uTop; const HEAD = 'uniform vec4 uGo, uDye, uGl, uCut, uNite; uniform float uRib, uUp, uGone; uniform mat4 uSl, uSi;\n';
  yield;
  // -------------------------------------------------------------- the light
  const NIGHT = `
uniform sampler2D uShade, uStone;
const vec3 LP = vec3(${LAMP.map(f).join(', ')}), WARM = vec3(1.0, 0.68, 0.37);
float bBox(vec2 p, vec2 h, float s) { vec2 q = smoothstep(-s, s, h - abs(p)); return q.x * q.y; }
vec3 bLamp(vec3 P, out vec3 l) { vec3 d = LP - P; float q = dot(d, d); l = d / sqrt(q); return WARM * (3.1 * uNite.x * smoothstep(0.10, 0.40, l.y) / (q + 0.22)); }   // (the shade lets its light out downwards only)
// what the lit table and the pale things on it send back, a breath of the window, the room
vec3 bFill(vec3 P, vec3 n, float open) { vec3 d = vec3(0.30, ${f(TY)}, -0.52) - P; float q = dot(d, d), w = 0.5 + 0.5 * dot(n, d / sqrt(q)); vec3 g = vec3(0.10, ${f(TY - .3)}, 1.1) - P; float w2 = 0.5 + 0.5 * dot(n, normalize(g)); return (1.0 + 1.5 * uAR) * (vec3(0.115, 0.070, 0.036) * (w * w / (0.22 + q)) + vec3(0.052, 0.037, 0.024) * w2) * (uNite.x * open) + vec3(0.010, 0.017, 0.034) * (uNite.y * open * (0.35 + 0.65 * clamp(dot(n, vec3(0.55, 0.35, -0.75)), 0.0, 1.0))); }
vec3 bStone(vec2 q) { vec3 c = texture2D(uStone, vec2((q.x - ${f(SX[0])}) / ${f(SX[1] - SX[0])}, 1.0 - (q.y - ${f(SZ[0])}) / ${f(SZ[1] - SZ[0])})).rgb; return c * c; }
vec2 bShade(vec2 q) { return texture2D(uShade, vec2((q.x - ${f(SX[0])}) / ${f(SX[1] - SX[0])}, (q.y - ${f(SZ[0])}) / ${f(SZ[1] - SZ[0])})).rg; }
// what a ray from P along R meets: the lamp under its shade, the table in its light, the window, the dark
vec3 bNight(vec3 P, vec3 R, float rough) {
  vec3 c = vec3(0.0050, 0.0052, 0.0065) + (vec3(0.115, 0.080, 0.049) * smoothstep(0.0, 0.8, R.y) * (0.25 + 1.5 * exp2(-0.9 * dot(P.xz + R.xz * (2.0 - P.y) / max(R.y, 0.15) - vec2(0.2, -0.3), P.xz + R.xz * (2.0 - P.y) / max(R.y, 0.15) - vec2(0.2, -0.3)))) + vec3(0.050, 0.035, 0.022) * smoothstep(-0.1, 0.9, R.z) * smoothstep(-0.8, 0.0, R.y)) * uNite.x;   // (the ceiling and the room behind you, by the table's light)
  float fw = min(length(fwidth(R)), 0.4), sp = 0.55 * rough + 0.8 * fw;
  if (R.y > 0.02) { float t = (LP.y - 0.040 - P.y) / R.y; if (t > 0.0) { float r = length(P.xz + R.xz * t - LP.xz), s = 0.010 + sp * t * 0.55, k = 0.172 * 0.172 / (0.172 * 0.172 + s * s); c += WARM * (uNite.x * k * (3.4 * smoothstep(0.172 + s, 0.172 - min(s, 0.16), r) + 13.0 * exp2(-r * r / (0.0011 + s * s)) * 0.0022 / (0.0011 + s * s))); } }
  else if (R.y < -0.02) { float t = (${f(TY)} - P.y) / R.y; if (t > 0.0) { vec2 q = P.xz + R.xz * t; vec3 l, E = bLamp(vec3(q.x, ${f(TY)}, q.y), l); c += vec3(0.115, 0.120, 0.110) * E * l.y * exp2(-0.25 * t); } }
  if (R.z < -0.05) { float t = (${f(ZS - .25)} - P.z) / R.z; vec2 q = P.xy + R.xy * t; float s = 0.012 + sp * t * 0.5; c += mix(vec3(0.020, 0.045, 0.115), vec3(0.055, 0.075, 0.125), smoothstep(0.9, 0.0, q.y)) * (uNite.y * 2.0 * bBox(q - vec2(1.42, 0.72), vec2(0.50, 0.70), s) * mix(1.0, smoothstep(0.012, 0.03 + s, abs(q.x - 1.42)), 0.85)); }
  return c;
}
float bWet(float nv) { float e = 1.0 - nv, e2 = e * e; return 0.02 + 0.98 * e2 * e2 * e; }
float bSpec(vec3 n, vec3 l, vec3 V, float rough) { vec3 h = normalize(l + V); float a = rough * rough + 0.035, a2 = a * a, nh = clamp(dot(n, h), 0.0, 1.0), d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.1416 * d * d) * 0.25 / max(0.25, 0.5 * (clamp(dot(n, l), 0.0, 1.0) + clamp(dot(n, V), 0.0, 1.0))) * smoothstep(0.0, 0.08, dot(n, l)); }
// a surface in all this. sun: how much of the lamp is to be seen from there
vec3 bSurf(vec3 P, vec3 n, vec3 V, vec3 col, float rough, float metal, float open, float sun) {
  vec3 l, E = bLamp(P, l), F0 = mix(vec3(0.04), col, metal); float nv = clamp(dot(n, V), 0.0, 1.0), e = 1.0 - nv, e2 = e * e; vec3 F = F0 + (1.0 - F0) * (e2 * e2 * e * (1.0 - 0.8 * rough));
  return col * (1.0 - 0.75 * metal) * bFill(P, n, open) * step(0.5, metal) + col * (1.0 - metal) * (E * (max(dot(n, l), 0.0) * sun) + bFill(P, n, open)) + E * F * (bSpec(n, l, V, rough) * sun) + bNight(P, 2.0 * dot(n, V) * n - V, rough) * F * (0.25 + 0.75 * open);
}
// what the slide throws on what lies under it: a pale shade, and the colors it holds
vec3 bCast(vec3 P) {
  vec3 c = uSl[3].xyz; float up = c.y - P.y; if (up < 0.004 || c.y > 0.0) return vec3(1.0); vec3 q = mix(P, LP, up / (LP.y - P.y)), l = (uSi * vec4(q, 1.0)).xyz; float s = 0.03 + 0.9 * up;
  float in_ = bBox(l.xy - uGl.xy, uGl.zw, s) * (1.0 - smoothstep(0.15, 0.5, up)); if (in_ < 0.004) return vec3(1.0);
  vec2 uv = pgUV(l.xy); float sec = bBox(l.xy, vec2(${f(W / 2)}, ${f(H / 2)}), s) * uGo.w, h = -log(max(textureLod(uPh, uv, 6.0).r, 0.02)) * uDye.x, e = -log(max(textureLod(uPe, uv, 6.0).r, 0.02)) * uDye.y;
  return mix(vec3(1.0), vec3(0.86, 0.90, 0.90) * mix(vec3(1.0), exp(-(vec3(1.02, 1.20, 0.36) * h + vec3(0.15, 1.02, 0.42) * e) * 0.7), sec) * exp(-vec3(2.2, 2.6, 0.55) * uCut.w * (1.0 - step(0.001, uDye.w)) - vec3(0.10, 2.0, 0.9) * uCut.w * step(0.001, uDye.w)), in_);
}
// the lamp through a bottle: dark where its shoulder stands in the way, a burning streak of its color where the dye gathers the light
vec3 bJar(vec3 P, vec2 c, float top, vec3 ink) { vec2 d = LP.xz - P.xz, e = c - P.xz; float L = length(d); d /= L; float t = dot(e, d), o = abs(e.x * d.y - e.y * d.x); if (t < 0.0) return vec3(1.0); float y = P.y + (LP.y - P.y) * t / L - ${f(TY)}, in_ = smoothstep(0.126, 0.094, o) * smoothstep(0.330, 0.290, y); vec3 c_ = mix(vec3(0.62, 0.66, 0.66), ink * (0.7 + 3.2 * exp2(-o * o * 900.0)), smoothstep(top + 0.012, top - 0.004, y)); return mix(vec3(1.0), c_, in_); }
vec3 bJars(vec3 P) { return bJar(P, vec2(0.72, -0.42), 0.200, vec3(0.16, 0.08, 0.95)) * bJar(P, vec2(1.02, -0.36), 0.165, vec3(1.0, 0.10, 0.28)); }
`;
  const LIT = 'vec3 c = fxLight(m, V);', LAST = 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);', swap = (m, a, b) => { if (!m.fragmentShader.includes(a)) throw new Error('bench: the look has changed: ' + a.slice(0, 40)); m.fragmentShader = m.fragmentShader.replace(a, b); return m; }, night = m => swap(m, LIT, 'vec3 c = m.emi * uGain.w;');
  const GONE = 'vOn *= 1.0 - uGone;', put = (geo, m, order) => { const e = new THREE.Mesh(geo, m); e.frustumCulled = false; e.renderOrder = order || 0; set.group.add(e); return e; };
  yield;
  // -------------------------------------------------------------- the hard things. How rough a thing is says what it is made of (models/bench.mjs)
  const hard = (n, more = '') => { const g = G(n); return put(g, night(FX.solid(set, { geo: g, grain: { tile: 1, scale: 5, bump: .05, col: .10, rough: .10 }, uniforms: SHARE, head: HEAD, fhead: PIC + NIGHT, last: GONE + ` if (uAR > 0.5 && vP.z < ${f(ZS + .20)}) on = 0.0;`,   // (in your own room the bench stands without its shelves)
    body: `float ro = vCol.a; m.metal = smoothstep(0.155, 0.17, ro) * (1.0 - smoothstep(0.31, 0.32, ro)); float liq = 1.0 - smoothstep(0.070, 0.085, ro), hot = smoothstep(0.95, 0.99, ro); vec3 n0 = normalize(vN); m.col = mix(vCol.rgb, m.col, m.metal); m.n = normalize(mix(n0, m.n, 0.35 * m.metal)); m.rough = clamp(m.rough + 0.5 * min(length(fwidth(n0)), 1.0), 0.05, 0.9); ${more}
    vec3 lit = bSurf(vP, m.n, V, m.col, m.rough, m.metal, m.open, m.sun);
    if (liq > 0.5) { vec3 l, E = bLamp(vP, l); vec2 ln = normalize(l.xz); float nv = clamp(dot(n0, V), 0.0, 1.0), side_ = 1.0 - step(0.5, abs(n0.y)), th = side_ * -dot(normalize(n0.xz + 1e-5), ln), low = smoothstep(${f(TY)}, ${f(TY + .10)}, vP.y); vec3 ab = -log(max(m.col, vec3(0.004))); float thick = mix(1.9, 0.10 + 1.7 * nv, side_); lit = bNight(vP, 2.0 * dot(n0, V) * n0 - V, 0.05) * bWet(nv) + E * exp(-ab * thick) * mix(0.42, (0.30 + 0.45 * low) * (0.8 + 2.4 * pow(max(th, 0.0), 8.0) * low), side_); }
    m.emi = mix(lit, m.col * WARM * (m.col.r > 0.9 ? 16.0 : 9.0) * uNite.x, hot);` }))); };
  const body = hard('body', `if (vP.x > ${f(X2 - .55)} && vP.y < ${f(TY + .10)}) m.sun *= 1.0; if (vP.x > ${f(X2 - .55)} && vP.y < ${f(TY + .06)} && vP.z > ${f(Z2 - .32)}) m.col *= bCast(vP);`), head = hard('head'), wheel = hard('wheel'); wheel.position.set(...M.wheel);
  // the wax: the lamp goes some way into it, so it glows from its lit side; the piece of tissue in it stands dark in that glow, and its planed face shows what each slice carries
  const wax = put(G('wax'), night(FX.solid(set, { geo: G('wax'), uniforms: SHARE, head: HEAD + 'varying vec3 vW;', move: 'vW = p;', fhead: PIC + NIGHT + `float bPiece(vec3 p) { float e = length(p.xy / vec2(${f(1.335 * SM)}, ${f(.745 * SM)})); return (1.0 - smoothstep(0.86, 1.08, e)) * smoothstep(-0.082, -0.066, p.z); }\n`, last: GONE,
    body: `vec3 N0 = normalize(vN), l, E = bLamp(vP, l); float face = smoothstep(0.93, 0.985, N0.z) * smoothstep(-0.004, -0.001, vW.z), in_ = 0.0;
    vec3 q = vW - N0 * 0.012; vec2 hs = vec2(${f(FW / 2)}, ${f(FH / 2)}) + 0.18 * max(-vW.z, 0.0); float way = min((hs.x - q.x) / max(l.x, 0.05), (hs.y + 0.05 - q.y) / max(l.y, 0.05)), dark = 0.0; way = max(way, 0.0); for (int i = 0; i < 5; i++) dark += bPiece(q + l * way * (float(i) + 0.5) * 0.2); dark *= way * 0.2;
    vec3 glow = E * (vec3(0.95, 0.70, 0.46) * exp(-way * vec3(3.4, 5.0, 8.0)) * exp(-dark * vec3(9.0, 16.0, 17.0)) * 0.62);
    vec2 uv = pgUV(vW.xy / ${f(SM)}), dy = pgDyes(uv); float tis = 1.0 - exp(-1.3 * (0.7 * dy.x + dy.y)), show = max(tis * face, 0.55 * bPiece(vW - N0 * 0.016) * (1.0 - face)); vec3 col = mix(m.col, vec3(0.50, 0.27, 0.20) * (1.15 - 0.4 * min(dy.x, 1.2)), show * 0.85);
    float lines = sin(vW.x * 900.0 + 5.0 * sin(vW.x * 70.0)) * 0.5 + sin(vW.x * 370.0); m.n = normalize(m.n + vec3(0.010 * lines, 0.0, 0.0) * face); m.emi = bSurf(vP, m.n, V, col, mix(m.rough, 0.16, face), 0.0, m.open, m.sun) + glow * mix(vec3(1.0), vec3(0.55, 0.32, 0.26), show * 0.8);` })));
  yield;
  // -------------------------------------------------------------- the water: black below, the lamp in it, rings where the slice lands and the slide goes through
  const WG = (() => { const [hx, hz, r] = M.bath, n = 40, P = [0, 0, 0], I = []; for (let i = 0; i < 4 * n; i++) { const q = i / n, k = Math.floor(q), a = (k + (q - k)) * Math.PI / 2, cx = (hx - r) * [1, -1, -1, 1][k], cz = (hz - r) * [1, 1, -1, -1][k]; P.push(cx + r * Math.cos(a), 0, cz + r * Math.sin(a)); I.push(0, 1 + (i + 1) % (4 * n), 1 + i); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => +(i % 3 === 1)), 3)); g.setIndex(I); return g; })();
  const water = put(WG, night(FX.solid(set, { geo: WG, uniforms: SHARE, head: HEAD, fhead: PIC + NIGHT, last: GONE,
    body: `vec2 q = vP.xz - vec2(${f(X1)}, ${f(Z1)}), g = vec2(0.0); float t = uT;
    g += 0.0050 * vec2(sin(q.x * 17.0 + q.y * 9.0 + 0.9 * t) + sin(q.x * 7.0 - q.y * 15.0 - 0.6 * t), sin(q.y * 16.0 - q.x * 7.0 + 0.8 * t) + sin(q.x * 11.0 + q.y * 10.0 - 0.7 * t)) + 0.0030 * vec2(sin(q.x * 41.0 - q.y * 23.0 + 2.1 * t), sin(q.y * 47.0 + q.x * 19.0 - 1.8 * t));
    { vec2 c = q - vec2(${f(XF - X1)}, ${f(ZF - Z1)}); float d = length(c), w = uCut.x * 0.75, a = uCut.y * smoothstep(0.0, 0.08, w); g += normalize(c + 1e-4) * a * 0.24 * exp2(-140.0 * (d - w) * (d - w)) * sin((d - w) * 95.0); }
    // the ribbon coming on pushes small waves before it
    { vec2 c = vec2(max(abs(vP.x - ${f(X0)}) - ${f(FW * .5)}, 0.0), vP.z - uRib); float d = length(c); g += vec2(sign(vP.x - ${f(X0)}) * c.x, c.y) / (d + 0.01) * uCut.z * step(0.0, vP.z - uRib) * 0.12 * exp2(-9.0 * d) * sin(d * 80.0 - 9.0 * t); }
    vec2 wl = vec2(${f(M.bath[0])}, ${f(M.bath[1])}) - abs(q); float el = min(wl.x, wl.y); g -= sign(q) * (wl.x < wl.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * 0.9 * exp2(-el * 130.0);
    vec3 n = normalize(vec3(g.x, 1.0, g.y)); float nv = clamp(dot(n, V), 0.0, 1.0); vec3 l, E = bLamp(vP, l); vec2 cq = q * 17.0 - V.xz / max(V.y, 0.3) * 1.5; float ca = 0.0; for (int i = 0; i < 3; i++) { cq = mat2(0.80, 0.60, -0.60, 0.80) * cq * 1.25 + vec2(0.7, 1.9); ca += 1.0 - abs(sin(cq.x + 1.4 * sin(cq.y * 0.8 + 0.7 * t) + 0.5 * t) ); } ca *= 0.333; m.emi = E * vec3(0.0050, 0.0062, 0.0066) * (0.40 + 1.9 * ca * ca * ca * ca) * smoothstep(0.0, 0.10, el) + bNight(vP, 2.0 * dot(n, V) * n - V, 0.02) * bWet(nv) * 1.25;
    // the slide under the water, seen dimly
    vec3 D = -V; D = normalize(vec3(D.x * 0.75, D.y, D.z * 0.75)); vec3 o = (uSi * vec4(vP, 1.0)).xyz, r = mat3(uSi) * D; float k = -o.z / (abs(r.z) < 1e-3 ? 1e-3 : r.z); vec2 s = o.xy + r.xy * k - uGl.xy; float deep = k * length(D); if (k > 0.0) { float a = bBox(s, uGl.zw, 0.03), rim = a - bBox(s, uGl.zw - 0.05, 0.03); m.emi += (vec3(0.040, 0.034, 0.026) * a + vec3(0.22, 0.17, 0.11) * rim) * exp2(-9.0 * deep) * uNite.x; }` })));
  water.position.set(X1, WL, Z1);
  // (the body's depth goes in first, for nothing: it holds everything that stands still, so much of it hides more of it; then front to back)
  const deep = put(body.geometry, new THREE.ShaderMaterial({ name: 'fx-solid', defines: body.material.defines, uniforms: body.material.uniforms, vertexShader: body.material.vertexShader, fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }', glslVersion: body.material.glslVersion, colorWrite: false }), -5);
  water.renderOrder = -4.5; body.renderOrder = -4; wax.renderOrder = -3; head.renderOrder = -2; wheel.renderOrder = -1;
  yield;
  // -------------------------------------------------------------- the slices: four of them, corner by corner on their way (and two beside each corner: its slant)
  const NX = 38, NY = 30, sg = new THREE.BufferGeometry(); { const P = [], N = [], I = []; for (let k = 3; k >= 0; k--) { const o = P.length / 3; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { P.push(i / NX - .5, .5 - j / NY, k); N.push(0, 0, 1); if (i < NX && j < NY) { const a = o + j * (NX + 1) + i; I.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); } } } sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); sg.setIndex(I); }
  const WAY = `
uniform vec2 uWay[${NWAY}];
vec2 bAt(float d) { float q = clamp(d / ${f(DS)}, 0.0, ${f(NWAY - 2.01)}); int i = int(q + 0.5); float t = q + 0.5 - float(i); vec2 a = uWay[max(i - 1, 0)], b = uWay[i], c = uWay[i + 1]; return 0.5 * (a * (1.0 - t) * (1.0 - t) + c * t * t) + b * (0.5 + t - t * t); }
float bCrease(vec2 s) { float a = s.x + 0.10 * sin(s.y * 6.0 + 1.0), b = 0.8 * s.x + 0.6 * s.y + 0.05 * sin(s.x * 11.0), c = s.y + 0.12 * sin(s.x * 5.0 + 2.0); return exp2(-900.0 * (a - 0.13) * (a - 0.13)) * smoothstep(0.42, -0.1, s.y) + 0.8 * exp2(-1100.0 * (b + 0.21) * (b + 0.21)) * smoothstep(-0.5, 0.1, s.y) + 0.6 * exp2(-1000.0 * (c - 0.27) * (c - 0.27)) * smoothstep(0.45, 0.0, abs(s.x + 0.1)); }
// x: how far down its way the ribbon's first edge has come. s: a corner of a slice, k: which slice; way: how far down it is
vec3 bWay(vec2 s, float k, out float way) {
  float E = uGo.x, d = E - (k + s.y + 0.5) * ${f(LS)}; way = d; float dd = max(d, 0.0), wet = smoothstep(${f(WET - .02)}, ${f(WET + .16)}, dd), m_ = (k + s.y) * ${f(LS)}; vec2 q = bAt(dd), u = normalize(bAt(dd + 0.012) - bAt(max(dd - 0.012, 0.0)) + vec2(1e-5, 0.0)), up = vec2(-u.y, u.x);
  // it comes off the blade in fine folds across it, and its free end lifts and rolls until the water takes it
  float air = smoothstep(0.25, 0.36, dd) * (1.0 - wet), free_ = smoothstep(0.0, 0.03, dd), h = free_ * (1.0 - 0.72 * wet) * (0.0018 * (1.0 + sin(m_ * 190.0 + 2.5 * sin(s.x * 5.0 + k))) + 0.0016 * (1.0 + sin(m_ * 83.0 + 3.0 * sin(s.x * 3.0 - 1.7 * k)))) + air * (0.010 * cos(s.x * 3.1) + 0.004 * sin(uT * 1.3 + m_ * 9.0 + s.x * 4.0));
  float roll = 1.0 - smoothstep(${f(WET * .72)}, ${f(WET + .05)}, E), bk = max(E - d, 0.0), a = roll * 3.0 * exp(-bk / 0.055) * smoothstep(0.02, 0.10, E), r_ = 0.050 * roll * smoothstep(0.02, 0.12, E) * exp(-bk / 0.050); h += r_ * (1.0 - 0.3 * cos(a)); q -= u * r_ * 0.9 * sin(a) * 0.9; h += roll * 0.0;
  q += up * h; vec3 A = vec3(${f(X0)} + s.x * ${f(FW)} * (1.0 - 0.030 * s.y), q.y, q.x);
  if (k > 0.5) { A.z -= 0.0 * uGo.y; return A; }
  // the first one parts from the others, turns a little as it drifts out, and the warm water draws it flat
  float fl = uGo.y, e = smoothstep(0.0, 0.62, fl), flat_ = smoothstep(0.25, 0.95, fl), an = 0.10 * sin(3.1416 * e) * (1.0 - 0.5 * e), sz = mix(0.93, 1.0, flat_); vec2 b = vec2(s.x * ${f(FW)}, -s.y * ${f(FH)} * sz) * mat2(cos(an), sin(an), -sin(an), cos(an));
  vec3 B = vec3(mix(${f(X0)}, ${f(XF)}, e) + b.x, ${f(WL + .0016)}, mix(${f(WAYP[Math.round((TURNS - .5) * LS / DS)].x)}, ${f(ZF)}, e) + b.y); B.y += 0.0007 * sin(s.x * 8.0 + uT) * sin(s.y * 7.0 - 0.8 * uT) + (1.0 - flat_) * (0.007 * bCrease(s) + 0.0016 * (1.0 + sin(m_ * 83.0 + 3.0 * sin(s.x * 3.0))));
  vec3 p = mix(A, B, smoothstep(0.0, 0.10, fl)), C = (uSl * vec4(s * vec2(${f(W)}, ${f(H)}), 0.090, 1.0)).xyz; if (uGo.z > 0.0) p = mix(p, C, smoothstep(-0.004, 0.006, C.y - B.y));   // (on the slide as it comes up under it: what is out of the water lies on the glass)
  return p;
}
`;
  // how a slice looks before it is dyed: wax and tissue as thin as breath, whitish, a little of the colors of a soap film
  const PALE = `
vec4 bPale(vec2 s, float nv, float thick) {
  vec2 uv = s + 0.5; uv.y = 1.0 - uv.y; vec2 d = pgDyes(uv); float dens = 1.0 - exp(-1.1 * d.x - 0.9 * d.y), wob = sin(s.x * 7.0 + 2.0 * sin(s.y * 5.0)) + sin(s.y * 9.0 - s.x * 4.0);
  vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 1.15 * nv + 0.16 * wob + 0.5)); vec3 c = mix(vec3(0.70, 0.69, 0.66) * mix(vec3(1.0), film, 0.22), vec3(0.95, 0.80, 0.70) * mix(vec3(1.0), film, 0.08) * (1.12 - 0.42 * min(d.x, 1.3)), smoothstep(0.02, 0.60, dens)); return vec4(c, mix(0.20, 0.80, dens) * thick);
}
`;
  // liquid on the glass: poured on its middle it runs out to the edges in a lobed pool and stands there, held by its own skin; tipped, it runs off over the near edge. go: 0 .. 1; since: how long it has been wet there
  const POOL = `
float bPlate(float d, float w) { float k = clamp(1.0 - d / w, 0.0, 1.0); return sqrt(max(1.0 - k * k, 0.0)); }
float bPool(vec2 p, float go, float si, out float since) {
  vec2 u = p - uGl.xy, ed = uGl.zw - abs(u); float cd = length(max(0.12 - ed, 0.0)), rim = min(min(ed.x, ed.y), 0.12 - cd); vec2 c = u - vec2(-uGl.x + 0.25 * si, 0.12); float a = atan(c.y, c.x), r = length(c * vec2(0.72, 1.0)), lob = 0.10 * sin(3.0 * a + 1.3 * si) + 0.07 * sin(5.0 * a - 2.0) + 0.04 * sin(9.0 * a + si), R = 3.2 * smoothstep(0.0, 0.46, go) + 0.10; since = go - 0.10 * r; if (go <= 0.0 || go >= 1.0) return 0.0;
  float front = R * (1.0 + lob * smoothstep(0.1, 0.5, R)) - r, off_ = smoothstep(0.60, 0.97, go), yr = mix(uGl.w + 0.15, -uGl.w - 0.10, off_) + (0.10 * sin(u.x * 2.1 + si) + 0.07 * sin(u.x * 4.7 + 2.0) + 0.05 * sin(u.x * 9.1 + si)) * smoothstep(0.0, 0.2, off_) * (1.0 - 0.75 * off_), left = yr - u.y;
  float h = bPlate(front, 0.16) * bPlate(rim, 0.13) * bPlate(left, 0.34); return h * (1.0 + 0.45 * off_ * smoothstep(0.5, 0.0, ed.y) * step(u.y, 0.0) + 0.05 * sin(u.x * 3.0 - 5.0 * uT) * sin(u.y * 4.0 + 3.0 * uT) * smoothstep(0.5, 0.0, front) + 0.30 * exp2(-60.0 * (front - 0.14) * (front - 0.14)) * (1.0 - smoothstep(0.3, 0.5, go)));
}
`;
  const slice = put(sg, FX.over(night(FX.solid(set, { geo: sg, side: THREE.DoubleSide, uniforms: Object.assign({ uWay: v1(WAYP) }, SHARE), head: HEAD + 'varying vec3 vS; varying float vWay;', fhead: 'float bA = 1.0;\n' + PIC + NIGHT + PALE, last: GONE + ' vOn *= step(0.001, uGo.x);',
    move: 'float o1, k_ = p.z; vS = p; vec3 p0, p1, p2; for (int i = 0; i < uThree; i++) { vec3 q = bWay(vS.xy + vec2(i == 1 ? 0.012 : 0.0, i == 2 ? -0.012 : 0.0), k_, o1); if (i == 0) { p0 = q; vWay = o1; } else if (i == 1) p1 = q; else p2 = q; } n = normalize(cross(p2 - p0, p1 - p0)); p = p0;',
    body: `if (vWay < 0.0 || (vS.z < 0.5 && uGo.w > 0.999)) discard; vec3 N0 = normalize(vN); if (dot(N0, V) < 0.0) N0 = -N0; float nv0 = dot(N0, V); vec4 k = bPale(vS.xy, nv0, 0.92); vec2 b = 0.5 - abs(vS.xy); float ax = smoothstep(0.010, 0.0, b.x), ay = smoothstep(0.014, 0.0, b.y), free_ = smoothstep(0.20, 0.32, vWay);
    bA = clamp(k.a + 0.30 * max(ax, ay) + 0.40 * pow(1.0 - nv0, 2.0), 0.0, 0.96) * (vS.z < 0.5 ? 1.0 - uGo.w : 1.0); vec3 l, E = bLamp(vP, l); float nl = dot(N0, l), thr = (max(nl, 0.0) * 0.8 + free_ * 0.62 * abs(nl) + 0.16 + 0.10 * free_);
    { float g_ = dot(E, vec3(0.35, 0.5, 0.15)); E = mix(E, vec3(g_) * vec3(1.06, 1.0, 0.90), 0.55); } m.emi = k.rgb * (E * thr * mix(vec3(1.0), vec3(1.0, 0.86, 0.72), free_) + bFill(vP, N0, 1.0)) * (1.0 + 0.25 * ay) + bNight(vP, 2.0 * nv0 * N0 - V, 0.10) * bWet(nv0) * 1.3 + E * bSpec(N0, l, V, 0.30) * 0.05; m.emi /= max(bA, 0.3) * 0.55 + 0.45;` }))), 6);
  slice.material.vertexShader = slice.material.vertexShader.replace('void main()', WAY + 'void main()'); swap(slice.material, LAST, 'gl_FragColor = vec4(fxFin(c), 1.0) * (bA * vOn);');
  yield;
  // -------------------------------------------------------------- the slide: glass with what lies on it, what is under it seen through it, and in the end the page itself
  // (its corners are worked out in the shader, since its outline goes from the slide's to as far as the page's light reaches: up to 1 the flat part, 1 to 2 the corner)
  const pg = (() => {
    const run = (n, c) => { const o = []; for (let i = c; i > 0; i--) o.push(-1 - i / c); for (let i = 0; i <= n; i++) o.push(-1 + 2 * i / n); for (let i = 1; i <= c; i++) o.push(1 + i / c); return o; }, X = run(36, 5), Y = run(12, 5), nx = X.length, ny = Y.length, P = [], N = [], I = [];
    for (const z of [1, 0]) { const o = P.length / 3; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { P.push(X[i], Y[j], z); N.push(0, 0, z ? 1 : -1); if (i + 1 < nx && j + 1 < ny) { const q = o + j * nx + i, t = [q, q + 1, q + nx + 1, q, q + nx + 1, q + nx]; I.push(...(z ? t : t.reverse())); } } }
    const edge = []; for (let i = 0; i < nx; i++) edge.push([X[i], -2]); for (let j = 1; j < ny; j++) edge.push([2, Y[j]]); for (let i = nx - 2; i >= 0; i--) edge.push([X[i], 2]); for (let j = ny - 2; j >= 0; j--) edge.push([-2, Y[j]]);
    const o = P.length / 3; edge.forEach(([x, y], i) => { const u = Math.max(Math.abs(x) - 1, 0) * Math.sign(x), v = Math.max(Math.abs(y) - 1, 0) * Math.sign(y), l = Math.hypot(u, v) || 1; for (const z of [1, 0]) { P.push(x, y, z); N.push(u / l, v / l, 0); } if (i + 1 < edge.length) { const q = o + 2 * i; I.push(q, q + 1, q + 3, q, q + 3, q + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  })();
  const slide = put(pg, FX.solid(set, { geo: pg, coat: .5, rough: .22, uniforms: SHARE, head: HEAD + BENDS + 'varying vec2 vXY; varying float vSide; varying vec3 vT, vB;', fhead: 'float bA = 1.0, bW = 0.0; vec4 bS = vec4(0.0);\n' + PIC + NIGHT + PALE + POOL,
    move: `vSide = 1.0 - abs(n.z); float cr = mix(0.10, 0.25, uUp); vec2 kn = max(abs(p.xy) - 1.0, 0.0); float kl = length(kn); if (kl > 0.0) kn *= max(kn.x, kn.y) / kl; vec2 c = uGl.xy + min(abs(p.xy), vec2(1.0)) * sign(p.xy) * (uGl.zw - cr) + sign(p.xy) * kn * cr; vXY = c; float th = mix(0.080, 0.0, smoothstep(0.3, 0.9, uUp)), be = smoothstep(0.25, 0.95, uUp); vec3 flat_ = vec3(c, (p.z - 1.0) * th + mix(0.075, 0.0, uUp)), n0 = n; p = mix(flat_, pgBend(flat_), be); n = normalize(mix(n0, pgTurn(c.x, n0), be)); vT = mat3(uSl) * vec3(1.0, 0.0, 0.0); vB = mat3(uSl) * vec3(0.0, 1.0, 0.0);
    p = (uSl * vec4(p, 1.0)).xyz; n = normalize(mat3(uSl) * n);`,
    body: `vec2 ed = uGl.zw - abs(vXY - uGl.xy); float cr = mix(0.10, 0.25, uUp), cd = length(max(cr - ed, 0.0)); float rim = min(min(ed.x, ed.y), cr - cd), w = smoothstep(0.05, 0.62, uUp), clear, lampP = pgLamp(vXY), lamp = mix(1.0, lampP, w), far_ = pgEdge(vXY), two = step(0.0005, uDye.w), h = 0.0; vec3 n0 = normalize(vN), n = n0; vec2 dye = mix(uDye.xy, vec2(1.0), smoothstep(0.2, 0.5, uUp));
    if (w < 0.999) {   // on the bench: the stain poured over it
      float go = mix(uDye.z, uDye.w, two), si = 1.0 - 2.0 * two, since; vec2 g = vec2(0.0); for (int i = 0; i < uThree; i++) { if (i > 0 && h <= 0.001) break; float q_, h_ = bPool(vXY + vec2(i == 1 ? 0.012 : 0.0, i == 2 ? 0.012 : 0.0), go, si, q_); if (i == 0) { h = h_; since = q_; } else if (i == 1) g.x = h_ - h; else g.y = h_ - h; } float took = smoothstep(0.02, 0.30, since) * step(0.0005, go); dye = mix(dye, two > 0.5 ? vec2(1.0, took) : vec2(took, 0.0), 1.0 - smoothstep(0.2, 0.5, uUp));
      if (h > 0.001) { float gl2 = length(g) * 7.0; g *= 7.0 / max(1.0, gl2 / 0.9); n = normalize(n0 - (normalize(vT) * g.x + normalize(vB) * g.y) * (1.0 - vSide)); }
    }
    // the picture on the glass, once for both: on the bench in plain light, turned to the light in the lamp's
    vec2 sec = vXY / vec2(${f(W)}, ${f(H)}); float on = uGo.w * step(max(abs(sec.x), abs(sec.y)), 0.5); vec3 pic = pgPic(vXY, dye * mix(on, 1.0, w), lamp, clear);
    if (w < 0.999) {   // how the glass and what is on it look there, over what lies behind
      vec3 D = -V, l, l2; float tt = (${f(TY + .012)} - vP.y) / min(D.y, -0.05); vec3 Q = vP + D * tt, E = bLamp(vP, l); float over = bBox(Q.xz - vec2(${f(X2)}, ${f(Z2)}), vec2(0.465, 0.250), 0.02); vec3 El = bLamp(Q, l2) * max(l2.y, 0.0) + vec3(0.02), base = mix(bStone(Q.xz) * bJars(Q), vec3(0.70, 0.62, 0.50), over) * El * mix(0.35, 1.0, bShade(Q.xz).y * (1.0 - over) + over) * step(abs(vP.y - ${f(Y2)}), 0.12) + 0.002;
      vec3 T = pic * pgDusk(1.0) / max(pgDusk(mix(1.0, lampP, w)), 0.02); { vec2 d_ = pgDyes(pgUV(vXY)); T *= mix(vec3(1.0), vec3(0.90, 0.86, 0.79), on * (1.0 - exp(-1.4 * (0.6 * d_.x + d_.y)))); } vec4 k = bPale(sec, 0.8, on * mix(0.80, 0.62, smoothstep(0.0, 0.3, max(dye.x, dye.y)) ));
      vec3 thr = mix(vec3(1.0), pow(min(T / vec3(0.965, 0.95, 0.925), vec3(1.0)), vec3(1.35)), on) * exp(-(two < 0.5 ? vec3(3.6, 4.2, 1.05) : vec3(0.14, 3.0, 1.45)) * h), film = k.rgb * E * (0.35 + 0.65 * max(dot(n0, l), 0.0)) * 0.55, more = film * k.a * thr; thr *= 1.0 - k.a;   // (thr: what comes through of what lies behind; more: what is laid over it)
      float lab = smoothstep(0.985, 1.0, (vXY.x - uGl.x + uGl.z) / (2.0 * uGl.z - 0.92)) * (1.0 - smoothstep(0.05, 0.35, uUp)), side_ = max(vSide * 0.75, 0.55 * smoothstep(0.030, 0.0, rim)) * (1.0 - uUp); more = mix(more, vec3(0.62, 0.68, 0.68) * (E * (0.30 + 0.70 * max(dot(n0, l), 0.0)) + 0.01) * 0.7, lab * 0.80); thr *= 1.0 - 0.80 * lab; more = mix(more, vec3(0.36, 0.60, 0.50) * (E * 0.42 + 0.008), side_); thr *= 1.0 - side_;
      float nv = clamp(dot(n, V), 0.0, 1.0), wet = step(0.001, h); more += bNight(vP, 2.0 * dot(n, V) * n - V, mix(0.04, 0.02, wet)) * bWet(nv) * (1.4 - 0.5 * wet) * (1.0 - 0.8 * lab) + E * bSpec(n, l, V, 0.12) * 0.05 * wet;
      // stood up alone in the dark: a small light at its foot runs up inside the glass and leaves by its ground edge
      if (uNite.z > 0.001) { float up_ = (vXY.x - uGl.x + uGl.z) * ${f(SM)}, run_ = exp2(-up_ * 4.2), un = 0.80 + 0.20 * sin(up_ * 23.0) * sin(up_ * 9.0 + vXY.y * 6.0), ln = max(smoothstep(0.055, 0.015, rim), vSide); vec3 ec = mix(vec3(0.34, 0.62, 0.60), vec3(1.0, 0.68, 0.34), clamp(1.25 * run_, 0.0, 1.0)) * ((0.10 + 1.5 * run_ * run_ + 0.35 * run_) * un); more += ec * (ln * 1.6 + 0.13 * exp2(-rim * 18.0) + 0.030) * uNite.z + mix(vec3(0.42, 0.55, 0.62), vec3(1.0, 0.70, 0.42), 0.35) * (lab * 0.075 * uNite.z); thr *= 1.0 - 0.45 * ln * uNite.z; }
      { base = max(base, vec3(0.002)); vec3 est = fxFin(base), r = fxFin(base * thr) / est; float t = clamp(min(r.x, min(r.y, r.z)), 0.0, 1.0); bS = vec4(max(fxFin(base * thr + more) - est * t, vec3(0.0)), 1.0 - t); }   // (one number says how much of what lies behind is kept: the darkest color's; the others' share is added)
    }
    // turned to the light: the page's own picture before the lamp, and past the tissue the light dying away (sets/page.js: sheet and glow)
    if (far_ <= 0.0) { float e_ = pgFar(far_); pic = pgRound(e_); bA = e_ * lampP * lampP; }
    ${PANE} m.coat = 0.5; m.open = 1.0; bW = w;` }), 9);
  swap(FX.over(slide.material), LAST, 'gl_FragColor = mix(bS, uAR > 0.5 ? vec4(fxFin(c), 1.0) * bA : vec4(fxFin(mix(vBk, c, vOn)), 1.0) * bA, bW) * mix(vOn, uAR > 0.5 ? vOn : 1.0, bW);');
  { const m = slide.material, get = (k, g) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: g, set() {} }); get('depthWrite', () => focus); get('depthFunc', () => (high ? THREE.LessEqualDepth : THREE.AlwaysDepth)); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -8; }   // (alone in the dark, and as the page, it is what the lens looks at)
  // the bottles' glass; paper: the labels, the notebook; the table
  const glass = put(G('glass'), FX.glass(set, { geo: G('glass'), cover: .03, edge: .50, shine: 0, uniforms: SHARE, head: HEAD, fhead: 'vec3 glz;\n' + PIC + NIGHT, last: GONE, body: 'vec3 l, E = bLamp(vP, l); float nv_ = abs(dot(m.n, V)); glz = bNight(vP, 2.0 * dot(m.n, V) * m.n - V, 0.05) * (bWet(nv_) * 1.5) + vec3(0.30, 0.42, 0.38) * E * (0.10 * pow(1.0 - nv_, 3.0)) + E * bSpec(normalize(vN), l, V, 0.16) * 0.10; m.col = vec3(0.0);' }), 8);
  swap(glass.material, 'vec3 o = fxFin(c);', 'c = glz * uGain.w; vec3 o = fxFin(c);');
  const ink = yield* (function* () {   // (drawn here: two labels as a pharmacy printed them, and a page of somebody's notes that cannot be read)
    const cv = document.createElement('canvas'), S_ = 1024; cv.width = cv.height = S_; const g = cv.getContext('2d', { willReadFrequently: true }), r = K.rng(7), blot = (n, a, x0, y0, w, h, c) => { for (let i = 0; i < n; i++) { const x = x0 + w * r(), y = y0 + h * r(), R = 8 + 60 * r() * r(), q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, c + a + ')'); q.addColorStop(1, c + '0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); } };
    yield;
    g.fillStyle = '#e9dcbd'; g.fillRect(0, 0, S_, S_); blot(90, .10, 0, 0, S_, S_, 'rgba(120,80,30,'); blot(60, .16, 0, 0, S_, S_, 'rgba(255,248,226,');
    yield;
    ['Hematoxylin', 'Eosin'].forEach((w, i) => { const x = i * 512, c = i ? '#6e1526' : '#1f1a4a'; g.strokeStyle = c; g.lineWidth = 7; g.strokeRect(x + 26, 24, 460, 246); g.lineWidth = 2; g.strokeRect(x + 38, 36, 436, 222); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 84; do { g.font = `600 ${s}px Georgia, 'Times New Roman', serif`; s -= 2; } while (g.measureText(w).width > 392); g.fillText(w, x + 256, 128); g.fillRect(x + 150, 186, 212, 3); g.font = "italic 34px Georgia, 'Times New Roman', serif"; g.fillText(i ? 'the pink' : 'the blue', x + 256, 218); blot(7, .5, x + 30, 150, 440, 130, i ? 'rgba(190,40,90,' : 'rgba(60,40,150,'); });
    yield;
    const pen = (x, y, w, a) => { g.beginPath(); let t = 6 * r(), px = x; g.moveTo(px, y); while (px < x + w) { t += .62 + .5 * r(); px += 3.2 + 1.6 * Math.sin(t * .5); g.quadraticCurveTo(px - 2, y - a * (1 + Math.sin(t) + .9 * r() * (r() < .16 ? 2.4 : .3)), px, y - a * .2 * Math.sin(t * 1.7)); } g.stroke(); };
    yield;
    g.strokeStyle = 'rgba(110,130,160,.30)'; g.lineWidth = 1.5; for (let y = 372; y < 1010; y += 34) { g.beginPath(); g.moveTo(10, y); g.lineTo(1014, y); g.stroke(); } g.strokeStyle = 'rgba(28,30,58,.86)'; g.lineWidth = 2.1; for (let y = 372, k = 0; y < 1000; y += 34, k++) { yield; if (k % 7 === 5) continue; let x = 44; while (x < 430) { const w = 24 + 66 * r(); pen(x, y - 4, w, 6.5); x += w + 15; } if (k < 4 || k > 12) { x = 556; const to = 820 + 150 * r(); while (x < to) { const w = 24 + 66 * r(); pen(x, y - 4, w, 6.5); x += w + 15; } } }
    yield;
    g.lineWidth = 2.6; const ring = (x, y, a, b, k = 0) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * 6.4 + k, w = 1 + .03 * Math.sin(3 * q + k) + .02 * Math.sin(7 * q); g.lineTo(x + a * w * Math.cos(q), y + b * w * Math.sin(q)); } g.stroke(); }; ring(770, 656, 168, 104, .4); ring(700, 640, 40, 38, 1); ring(700, 640, 30, 29, 2); ring(708, 648, 9, 9, 3); ring(838, 676, 26, 25, 4); ring(838, 676, 17, 16, 5); for (let i = 0; i < 26; i++) { const a = 6.28 * i / 26 + .1 * r(); ring(770 + 150 * Math.cos(a), 656 + 89 * Math.sin(a), 5, 5, a); } g.lineWidth = 1.6; for (const [x, y, u, v] of [[720, 605, 880, 520], [850, 660, 985, 610]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); }
    yield;
    const t = new THREE.CanvasTexture(cv); t.flipY = false; t.anisotropy = 8; return t;
  })();
  const paper = put(G('paper'), night(FX.solid(set, { geo: G('paper'), uv: true, side: THREE.DoubleSide, uniforms: Object.assign({ uInk: v1(ink) }, SHARE), head: HEAD, fhead: PIC + NIGHT + 'uniform sampler2D uInk;\n', last: GONE, body: 'vec3 t = texture2D(uInk, vUv).rgb; vec3 n0 = normalize(vN); if (dot(n0, V) < 0.0) n0 = -n0; vec3 l, E = bLamp(vP, l); m.emi = t * t * (E * (max(dot(n0, l), 0.0) * m.sun) + bFill(vP, n0, m.open) * 1.6 + E * 0.05);' })), 1);
  const floor = FX.floor(set, { r: 3.2, y: TY, col: '#404040', rough: .5, gloss: 0, pool: (x, z) => { const q = Math.min(1, Math.hypot(x * .80, z) / 2.5), k = 1 - q * q; return k * k * (3 - 2 * k); }, uniforms: SHARE, head: HEAD + 'float bO = 1.0;', fhead: PIC + NIGHT, last: GONE,
    body: `vec2 s = bShade(vP.xz); bO = s.x; k = (1.0 - smoothstep(0.55, 1.0, length((vP.xz - vec2(0.0, -0.35)) * vec2(0.80, 1.0)) / 2.05)); vec3 st0 = bStone(vP.xz); float px = 0.004, lum = dot(st0, vec3(0.4)); vec2 dl = vec2(dot(bStone(vP.xz + vec2(px, 0.0)), vec3(0.4)), dot(bStone(vP.xz + vec2(0.0, px)), vec3(0.4))) - lum;
    vec3 n = normalize(vec3(-dl.x * 0.35, 1.0, -dl.y * 0.35)); vec3 thrown = bCast(vP) * bJars(vP); vec3 l, E = bLamp(vP, l); float nv = clamp(dot(n, V), 0.0, 1.0), e_ = 1.0 - nv, F = 0.035 + 0.55 * e_ * e_ * e_ * e_ * e_;
    c = st0 * (E * l.y * s.y * thrown + bFill(vP, vec3(0.0, 1.0, 0.0), s.x)) + E * thrown * (F * bSpec(n, l, V, 0.34) * s.y) + bNight(vP, 2.0 * dot(n, V) * n - V, 0.30) * F * s.x * s.x; k *= 1.0;` }); set.group.add(floor); floor.frustumCulled = false; floor.renderOrder = 1;
  swap(floor.material, 'vec4(0.0, 0.0, 0.0, 0.55 * (1.0 - vBake.x) * k * vOn)', 'vec4(fxFin(c), 1.0) * (k * k * vOn)');
  yield;
  // -------------------------------------------------------------- the room behind: a wall the lamp just reaches, a window with the last blue in it. Not in your own room
  const WZ = ZS - .24, wg = new THREE.PlaneGeometry(7.4, 3.6, 1, 1); wg.translate(.2, TY + 1.35, WZ);
  const wall = put(wg, night(FX.solid(set, { geo: wg, uniforms: SHARE, head: HEAD, fhead: PIC + NIGHT, last: GONE + ' vOn *= 1.0 - uAR;',
    body: `vec3 l, E = bLamp(vP, l); float g_ = sin(vP.x * 3.1 + 1.7 * sin(vP.y * 2.3)) * sin(vP.y * 4.7 + sin(vP.x * 1.9)), side_ = vP.x < 0.24 && vP.x > -2.1 ? 0.55 : 1.0; vec3 wallc = vec3(0.20, 0.185, 0.155) * (1.0 + 0.10 * g_), c_ = wallc * (E * max(l.z, 0.0) + bFill(vP, vec3(0.0, 0.0, 1.0), 0.8)) * side_ + wallc * WARM * (0.050 * uNite.x * exp2(-1.6 * length((vP.xy - LP.xy) * vec2(0.8, 1.0))));
    vec2 q = vP.xy - vec2(1.42, 0.72), a = abs(q); float fr = bBox(q, vec2(0.56, 0.76), 0.006), in_ = bBox(q, vec2(0.50, 0.70), 0.005), bars = max(smoothstep(0.020, 0.014, a.x), smoothstep(0.016, 0.010, abs(q.y - 0.22)));
    float hz = smoothstep(-0.70, 0.62, q.y); vec3 sky = mix(vec3(0.062, 0.058, 0.066), mix(vec3(0.017, 0.031, 0.072), vec3(0.006, 0.012, 0.036), smoothstep(0.3, 1.0, hz)), smoothstep(0.0, 0.34, hz)); float roof = -0.40 + 0.06 * step(0.1, sin(q.x * 9.0 + 1.0)) + 0.10 * step(0.6, sin(q.x * 5.0 + 2.6)); sky = mix(vec3(0.0045, 0.0060, 0.012), sky, smoothstep(0.0, 0.008, q.y - roof)); { vec2 w_ = abs(q - vec2(-0.27, -0.53)); sky += vec3(0.30, 0.19, 0.08) * smoothstep(0.018, 0.012, w_.x) * smoothstep(0.026, 0.020, w_.y); }
    vec3 R = vec3(-V.x, -V.y, V.z); vec3 pane_ = sky * uNite.y + vec3(0.0); vec3 wood = vec3(0.10, 0.085, 0.065) * (E * max(l.z, 0.0) + bFill(vP, vec3(0.0, 0.0, 1.0), 0.8)) + vec3(0.0035, 0.005, 0.009) * uNite.y; c_ = mix(c_, mix(wood, pane_, in_ * (1.0 - bars)), fr);
    { float u_ = max(0.0, 1.0 - 1.2 * length(max(a - vec2(0.56, 0.76), 0.0))); c_ += vec3(0.0025, 0.0045, 0.010) * uNite.y * u_ * (1.0 - fr); }
    float fade = smoothstep(3.1, 1.6, abs(vP.x - 0.1)) * smoothstep(1.95, 1.0, vP.y); m.emi = mix(vBk, c_, fade);` })), 2);
  yield;
  // -------------------------------------------------------------- where the slide is: upright in the dark; on its rods; under the slice in the water; up; and before you, as the page
  const V = (x, y, z) => new THREE.Vector3(x, y, z), E = (x, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, z, 'ZXY')), flatQ = E(-Math.PI / 2, 0), dipQ = E(-Math.PI / 2, .30), inQ = E(-Math.PI / 2, .55), noQ = new THREE.Quaternion(), REST = V(X2 - OFF, Y2 + .001, Z2 + .035), DIP = V(XF, WL - .078, ZF), _p = V(0, 0, 0), _q = new THREE.Quaternion(), _t = new THREE.Quaternion(), _s = V(1, 1, 1), _x = V(1, 0, 0), _o = V(0, 0, 0);
  // STAND: where the ring's last slide stops, half way through people_pick (sets/people.js takes `slide` for its end): the same place, turn and size
  const LIE = { at: [.86, -.38, .12], long: .80 }, PH = .51, STAND = [0, 1, 2].map(i => .25 * [-.15, -1.05, -.35][i] + .5 * [.10, .10, .45][i] + .25 * LIE.at[i]), STS = lerp(1, LIE.long / PH, st(0, 1, .2 / .7)) * PH / .86, standQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.25, .35, .12)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2)), S0 = V(...STAND);
  const lab = { top: '#0a0c13', low: '#070608', pool: '#17130f', size: 1.3, up: .15 }, page = { top: '#0c0a10', low: '#070609', pool: '#241c24', size: 1.25, up: .02 }, mL = FX.moodOf(lab).slice(), mN = FX.moodOf(page), mE = FX.moodOf({ top: '#04060c', low: '#030408', pool: '#070b15', size: 1.6, up: -.05 }), now = FX.moodOf(lab);   // (page: the page's own; mE: the ring's, which the bench comes after)
  const BENCH = [deep, body, head, wheel, wax, water, glass, paper, floor, wall, slice], BXR = { at: [.42, -.20, -1.55], big: 1.9, most: 1.0 }, AT0 = [.42, -.20, -1.55], PX = { at: [.62, -.04, -2.5], big: 3.6, most: 1.24 };   // (in a headset: the table a little under your hands, clear of the panel; as the slide comes up, the page's own place)
  let focus = false, high = true;
  function update(S, t) {
    const inn = clamp(S.bench_in, 0, 1), c = clamp(S.bench_cut, 0, 1), fl = clamp(S.bench_float, 0, 1), on = clamp(S.bench_on, 0, 1), up = clamp(Math.max(S.bench_up, S.bench_lift), 0, 1);
    // the wheel, the block and the ribbon: down past the blade in the first half of a turn, up again, a hair drawn back, in the second
    const tau = c * TURNS, n = Math.min(Math.floor(tau), TURNS - 1), q = tau - n, HI = YE + FH / 2 + .030, LO = YE - FH / 2 - .014, y = q < .56 ? lerp(HI, LO, st(-.04, .60, q) * .96 + .04 * (q / .56)) : lerp(LO, HI, st(.56, 1, q)), cut = q < .56 ? clamp((YE - (y - FH / 2)) / FH, 0, 1) : 1;
    head.position.set(X0, y, ZE - .010 * (q < .56 ? 0 : st(.56, .62, q) * (1 - st(.94, 1, q)))); wax.position.copy(head.position); wheel.rotation.x = tau * Math.PI * 2; const E0 = (n + (c > 0 ? cut : 0)) * LS; { const k = E0 / DS, i = Math.min(Math.floor(k), NWAY - 2); uRib.value = lerp(WAYP[i].x, WAYP[i + 1].x, k - i); }
    // the slide
    uUp.value = 0;
    if (up > 0) { const a = st(0, .85, up); _p.lerpVectors(REST, _o, a); _p.y += .34 * Math.sin(Math.PI * Math.pow(a, .8)) * (1 - .45 * a); _p.z += .62 * Math.sin(Math.PI * a); _q.slerpQuaternions(flatQ, noQ, st(.04, .80, up)); _s.setScalar(SM * Math.pow(SC / SM, st(.02, 1, up))); uUp.value = st(0, 1, up); }
    else if (inn < 1) { const u = st(0, 1, inn), k = st(0, .9, inn); _q.slerpQuaternions(standQ, flatQ, k); _s.setScalar(SM * lerp(STS, 1, u)); _p.set(OFF * lerp(STS, 1, u), 0, 0).applyQuaternion(_q); _p.set(lerp(S0.x, REST.x + OFF, u) - _p.x, lerp(S0.y, REST.y, u) + .24 * Math.sin(Math.PI * u) - _p.y, lerp(S0.z, REST.z, u) - _p.z); }
    else {
      _s.setScalar(SM); const g = st(.22, .95, fl);
      if (on <= 0) { const h = st(0, .55, g), dn = st(.50, 1, g); _p.lerpVectors(REST, DIP, st(.05, .55, g)); _p.y = lerp(REST.y + .30 * h, DIP.y, dn); _p.x += .46 * st(.05, .5, g) * (1 - st(.25, 1, dn)); _q.slerpQuaternions(flatQ, inQ, h); _q.slerp(dipQ, st(.4, 1, dn)); }
      else { const r = st(0, .42, on), g2 = st(.34, .90, on); _p.lerpVectors(DIP, REST, g2); _p.y = lerp(DIP.y + .24 * r, REST.y, st(.55, 1, on)) + .05 * Math.sin(Math.PI * g2); _q.slerpQuaternions(dipQ, flatQ, st(.30, .85, on));
        const d = S.bench_dye2 > 0 ? S.bench_dye2 : S.bench_dye1, tip = st(.55, .72, d) * (1 - st(.90, 1, d)); if (tip > 0) { _t.setFromAxisAngle(_x, .34 * tip); _q.premultiply(_t); _p.y += .070 * tip; } }   // (tipped towards you, about the near rod: the dye runs off)
    }
    uSl.value.compose(_p, _q, _s); uSi.value.copy(uSl.value).invert();
    { const k = st(.10, .80, up); uGl.value.set(lerp(OFF / SM, 0, k), 0, lerp(.43 / SM, W / 2 + .75, k), lerp(.158 / SM, H / 2 + .75, k)); }
    const d1 = clamp(S.bench_dye1, 0, 1), d2 = clamp(S.bench_dye2, 0, 1), laid = up > 0 ? 1 : st(.44, .66, on), d = d2 > 0 ? d2 : d1; uGo.value.set(E0, fl, on, laid); uDye.value.set(st(.1, .5, d1), st(.1, .5, d2), d1 < 1 ? d1 : 1, d2); uCut.value.set(st(.0, .6, fl) * (1 - on) + on, 4 * on * (1 - on) * (on < .7 ? 1 : 0) * .6 + .5 * st(0, .1, fl) * (1 - st(.4, .9, fl)), q > .05 && q < .7 && c > 0 && c < 1 ? 1 : 0, d > 0 && d < 1 ? st(.05, .4, d) * (1 - st(.6, .85, d)) : 0);
    // the lamp: on with a breath as the slide is laid down; out, with all that stands there, as it goes up
    const wake = st(.30, .85, inn), off = st(.10, .62, up); own.uLamp.value.set(up > 0 ? lerp(.40, 1, st(.12, .92, up)) : 1, 1, t * .11, 1); gone.value = Math.max(st(.10, .60, up), 1 - st(.12, .60, inn)); uNite.value.set(wake * (1 + .12 * Math.exp(-14 * (wake - .8) * (wake - .8))) * (1 - .6 * off), 1, 1 - st(.25, .8, inn), 0);
    const a = up > 0 ? st(.08, .75, up) : 1 - st(.1, .8, inn), m0 = up > 0 ? mN : mE; for (let i = 0; i < now.length; i++) { const p = mL[i], q_ = m0[i]; if (p < 0 || q_ < 0) now[i] = lerp(p, q_, a); else { const v = lerp(Math.sqrt(p), Math.sqrt(q_), a); now[i] = v * v; } }   // (even to the eye)
    { const k = st(.25, 1, up); for (let i = 0; i < 3; i++) BXR.at[i] = lerp(AT0[i], PX.at[i], k); BXR.big = lerp(1.9, PX.big, k); BXR.most = lerp(1.0, PX.most, k); }
    const pageOn = up > .999 && typeof GL !== 'undefined' && GL.sets && GL.sets.page && GL.sets.page.group.visible && GL.sets.page.uA.value > .995;
    { const p = typeof GL !== 'undefined' && GL.sets && GL.sets.people, ring = p && p.group.visible && p.uA.value > .2; focus = up > .22 || (inn < .6 && !ring); high = up <= .2 && (inn > .62 || inn <= 0); }
    slide.visible = !pageOn; const stay = gone.value < .995; for (const m of BENCH) m.visible = stay; if (stay) slice.visible = E0 > .001;
    fx.gain(.22, .35, .8, 1);
  }
  return Object.assign(set, {
    mood: lab,
    params: { bench_in: 1, bench_cut: 1, bench_float: 1, bench_on: 1, bench_dye1: 1, bench_dye2: 1, bench_up: 0, bench_lift: 0 },
    update,
    anchors: { block: [X0, .30, ZE], blade: [X0 + .30, YE - .04, ZE + .07], slice: [X0, -.10, 0], water: [X1, WL + .03, Z1 + .16], slide: [X2 - OFF, Y2 + .02, Z2 + .12], up: [0, 0, 0], center: [0, 0, 0] },
    labels: [],
    // (up: the page's default)
    cam: { default: [5, 13, 3.0, .10, -.06, -.10], cut: [24, 15, 1.95, X0 + .10, .02, -.02], water: [-3, 29, 1.66, X1 + .06, -.27, .14], dye: [18, 36, 1.34, X2 - .09, -.33, .07], in: [4, 5, 2.3, .23, -.29, .17], up: [0, 2, 3.05, 0, 0, 0] },
    controls: [], xr: BXR,
    explore: () => ({ bench_in: 1, bench_cut: 1, bench_float: 1, bench_on: 1, bench_dye1: 1, bench_dye2: 1, bench_up: 0, bench_lift: 0 }),
    api: () => ({ slide: LIE }),
  });
});
SETS.bench.prep = ms => MODELS.prep('bench page', ms);
