// The bench: a wax block with a small piece of ovary goes past a blade, one slice curls off, spreads on warm water, is lifted out on a glass slide, takes its two
// dyes and stands up into the light as the page (src/README.md, "bench"; models/bench.mjs: the things). The only bright place of the story: daylight from a window.
//   bench_cut    0 .. 1  the block goes down past the blade and one slice curls off it
//   bench_float  0 .. 1  the slice lays itself on the water and spreads, its creases going; the slide dips in under it
//   bench_on     0 .. 1  the slide lifts it out and carries it to the dish
//   bench_dye1, bench_dye2   0 .. 1  the tide of blue-violet, the tide of pink
//   bench_up     0 .. 1  the slide lifts, turns to the light and becomes the page's glass (sets/page.js at its start), the daylight goes   (bench_lift: the same)
// The picture on the slice and the slide is the page's own, through the page's own shader (sets/stain.js): one picture from the first cut on.
SETS.bench = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('bench'), fx = FX.of(set), M = MODELS.meta('bench'), G = n => MODELS.geo('bench', n), { W, H, SC, bends: BENDS, glsl: PIC, pane: PANE, own: STAINED } = STAIN();
  const { TY, ZF, YE, X0, X1, X2, Z1, Z2, FW, FH, SLOPE, WL, SY } = M, OFF = .10, SM = FW / W, f = x => x.toFixed(4), v1 = x => ({ value: x }), v4 = (...a) => ({ value: new THREE.Vector4(...a) }), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, KY = FX.KEY;
  const own = STAINED('y'), uGo = v4(0, 0, 0, 0), uDye = v4(0, 0, 0, 0), uBlk = v1(0), uSl = v1(new THREE.Matrix4()), uSi = v1(new THREE.Matrix4()), uGl = v4(0, 0, 1, 1), uUp = v1(0), uDay = v1(1), uCut = v4(0, 0, 0, 0);
  const sh = new THREE.DataTexture((() => { const a = MODELS.arr('bench', 'shade'), d = new Uint8Array(4 * M.NS * M.NT); for (let i = 0; i < M.NS * M.NT; i++) { d[4 * i] = a[2 * i]; d[4 * i + 1] = a[2 * i + 1]; d[4 * i + 3] = 255; } return d; })(), M.NS, M.NT, THREE.RGBAFormat); sh.minFilter = sh.magFilter = THREE.LinearFilter; sh.needsUpdate = true;
  const SHARE = Object.assign({ uGo, uDye, uBlk, uSl, uSi, uGl, uUp, uDay, uCut, uShade: v1(sh) }, own), HEAD = 'uniform vec4 uGo, uDye, uGl, uCut; uniform float uBlk, uUp, uDay; uniform mat4 uSl, uSi;';
  // -------------------------------------------------------------- what the shaders share
  // the daylight: pale walls, a row of tall windows behind the bench, white bars between the panes; seen in everything wet, glassy or bare metal
  const DAY = `
uniform sampler2D uShade;
float bBox(vec2 p, vec2 h, float s) { vec2 q = smoothstep(-s, s, h - abs(p)); return q.x * q.y; }
vec3 bDay(vec3 R, float rough) {
  float s = 0.015 + 0.9 * rough * rough + 0.10 * rough + min(1.2 * length(fwidth(R)), 0.9); vec3 c = mix(vec3(0.225, 0.205, 0.180), vec3(0.355, 0.335, 0.305), smoothstep(-0.25, 0.6, R.y));
  if (R.z < -0.03) { vec2 q = R.xy / -R.z; float bars = smoothstep(0.014, 0.014 + s, abs(fract(q.x / 0.62 + 0.20) - 0.5) * 0.62) * smoothstep(0.012, 0.012 + s, abs(q.y - 1.06)); c += vec3(1.74, 1.72, 1.68) * bBox(q - vec2(-0.12, 0.80), vec2(1.55, 0.52), s) * mix(1.0, bars, 0.92); }
  else { c *= 0.55; vec2 q = R.xy / max(R.z, 0.05); c += vec3(1.0, 0.95, 0.86) * bBox(q - vec2(0.15, 1.25), vec2(1.3, 0.16), s) + vec3(0.58, 0.53, 0.46) * bBox(q - vec2(-1.7, 0.45), vec2(0.35, 0.9), s); }   // (behind you the room: a lamp along the ceiling, a door)
  return c * uDay;
}
float bWet(float nv) { float e = 1.0 - nv, e2 = e * e; return 0.02 + 0.98 * e2 * e2 * e; }
float bF(float nv, float rough) { float e = 1.0 - nv, e2 = e * e; return 0.04 + (0.96 - 0.75 * rough) * e2 * e2 * e; }
// light on a flat thing lying there, open and sun as baked
vec3 bLit(float open, float sun) { vec4 n = vec4(0.0, 1.0, 0.0, 1.0); return uKeyC * (uKey.y * sun * uGain.x) + vec3(dot(uShR, n), dot(uShG, n), dot(uShB, n)) * (open * uGain.y); }
// the sun through the panes behind you: where it falls on the bench and what stands there
float bSun(vec3 P) { vec2 q = P.xz - uKey.xz / uKey.y * (P.y - ${f(TY)}); q = vec2(0.94 * q.x - 0.34 * q.y, 0.34 * q.x + 0.94 * q.y) - vec2(-0.02, 0.10); vec2 a = abs(fract(q / vec2(1.10, 0.92) + 0.5) - 0.5) * vec2(1.10, 0.92), w = smoothstep(vec2(0.510), vec2(0.465), a) ; w.y = smoothstep(0.425, 0.380, a.y); return mix(0.42, 1.12, w.x * w.y * (1.0 - smoothstep(1.5, 1.9, abs(q.x))) * (1.0 - smoothstep(1.2, 1.4, abs(q.y)))); }
// the dish's floor: x open, y sun (the walls' shade, the two rods')
vec2 bDish(vec2 d) { vec2 e = vec2(0.476, 0.231) - abs(d); float o = min(e.x, e.y), r = abs(abs(d.x - 0.045) - 0.30), s = smoothstep(0.018, 0.040, d.x + 0.476) * smoothstep(0.016, 0.036, 0.231 - d.y) * (1.0 - 0.72 * smoothstep(0.022, 0.006, r)); return vec2(0.62 + 0.34 * smoothstep(0.0, 0.10, o) - 0.10 * smoothstep(0.05, 0.0, abs(abs(d.x) - 0.30)), s); }
// what the slide throws on what lies under it: a pale shade, and the colors it holds
vec3 bCast(vec3 P) {
  vec3 c = uSl[3].xyz; float up = c.y - P.y; if (up < 0.004) return vec3(1.0); vec2 q = P.xz + uKey.xz / uKey.y * up; vec4 l = uSi * vec4(q.x, c.y, q.y, 1.0); float s = 0.03 + 0.9 * up;
  float in_ = bBox(l.xy - uGl.xy, uGl.zw, s) * (1.0 - smoothstep(0.1, 0.5, up)); if (in_ < 0.004) return vec3(1.0);
  vec2 uv = vec2(l.x / ${f(W)} + 0.5, 0.5 - l.y / ${f(H)}); float sec = bBox(l.xy, vec2(${f(W / 2)}, ${f(H / 2)}), s), h = -log(max(textureLod(uPh, uv, 6.0).r, 0.02)) * uDye.x, e = -log(max(textureLod(uPe, uv, 6.0).r, 0.02)) * uDye.y;
  return mix(vec3(1.0), vec3(0.90, 0.92, 0.925) * mix(vec3(1.0), exp(-(vec3(1.02, 1.20, 0.36) * h + vec3(0.15, 1.02, 0.42) * e) * 0.55), sec), in_);
}
`;
  const GONE = 'vOn *= 1.0 - uGone;', gone = v1(0), put = (geo, m, order) => { const e = new THREE.Mesh(geo, m); e.frustumCulled = false; e.renderOrder = order || 0; set.group.add(e); return e; };
  const SHINE = 'float nv = clamp(dot(m.n, V), 0.0, 1.0); vec3 R = 2.0 * dot(m.n, V) * m.n - V; m.emi += bDay(R, m.rough) * mix(vec3(bF(nv, m.rough)), m.col, m.metal) * (0.25 + 0.75 * m.open);';
  // -------------------------------------------------------------- the hard things. How rough a thing is says what it is made of (models/bench.mjs)
  const hard = (n, o = {}) => { const g = G(n); return put(g, FX.solid(set, { geo: g, grain: { tile: 1, scale: 5, bump: .05, col: .06, rough: .10 }, uniforms: Object.assign({ uGone: gone }, SHARE), head: HEAD + 'uniform float uGone;', fhead: PIC + DAY, last: GONE,
    body: `float ro = vCol.a; m.metal = smoothstep(0.15, 0.17, ro) * (1.0 - smoothstep(0.31, 0.32, ro)); float liq = 1.0 - smoothstep(0.08, 0.11, ro); m.n = normalize(mix(normalize(vN), m.n, m.metal * smoothstep(0.255, 0.265, ro))); m.rough = mix(ro, m.rough, m.metal * smoothstep(0.255, 0.265, ro)); ${o.body || ''} m.sun *= bSun(vP); m.rough = min(m.rough + 0.55 * min(length(fwidth(m.n)), 1.0), 0.9);
    m.emi += m.col * liq * vec3(0.9) * (0.35 + 0.65 * smoothstep(0.0, 0.3, vP.y - ${f(TY)})) * uDay; ${SHINE}` })); };
  // (the dish lies in the slide's colored shade; the holder in the block's)
  const body = hard('body', { body: `if (vP.x > ${f(X2 - .55)} && vP.y < ${f(TY + .09)}) m.col *= bCast(vP); { vec2 d = vP.xz - vec2(${f(X2)}, ${f(Z2)}); if (abs(d.x) < 0.476 && abs(d.y) < 0.231 && vP.y < ${f(TY + .020)}) { vec2 k = bDish(d); m.open = k.x; m.sun = k.y; } } if (liq > 0.5) { float e_ = 1.0 - clamp(dot(m.n, V), 0.0, 1.0); float side_ = step(abs(m.n.y), 0.5); m.col *= mix(vec3(mix(0.50, 0.22, side_)), vec3(1.5, 1.3, 1.2), side_ * smoothstep(0.25, 0.95, e_)) * mix(1.0, 1.0 + 1.6 * smoothstep(0.16, 0.02, vP.y - ${f(TY)}), side_); }` });
  const head = hard('head'), wheel = hard('wheel'); wheel.position.set(...M.wheel);
  // the wax: white, light going some way in, the piece of tissue in it showing through its sides; its planed face shows what the slice will carry
  const WAX = `
float bPiece(vec3 p) { float e = length(p.xy / vec2(${f(1.335 * SM)}, ${f(.745 * SM)})); return (1.0 - smoothstep(0.90, 1.06, e)) * smoothstep(-0.082, -0.070, p.z); }
varying vec3 vW;
`;
  const wax = put(G('wax'), FX.solid(set, { geo: G('wax'), wrap: .75, thin: .7, coat: .35, uniforms: Object.assign({ uGone: gone }, SHARE), head: HEAD + 'uniform float uGone;' + WAX, move: 'vW = p;', fhead: PIC + DAY, last: GONE,
    body: `vec3 N0 = normalize(vN); float face = smoothstep(0.93, 0.985, N0.z) * smoothstep(-0.004, -0.001, vW.z), in_ = 0.0; for (int i = 0; i < 5; i++) { float d = 0.006 + 0.016 * float(i); in_ += bPiece(vW - N0 * d) * exp2(-28.0 * d); } in_ *= 0.27;
    vec3 waxc = m.col, flesh = vec3(0.60, 0.36, 0.27); m.col = mix(m.col, flesh, clamp(in_, 0.0, 0.55));
    vec2 pg = vW.xy / ${f(SM)}; vec2 uv = vec2(pg.x / ${f(W)} + 0.5, 0.5 - pg.y / ${f(H)}); float h = -log(max(texture2D(uPh, uv).r, 0.02)), e = -log(max(texture2D(uPe, uv).r, 0.02)), dens = 1.0 - exp(-0.95 * (h + e)), edge = smoothstep(0.02, 0.10, texture2D(uPm, uv).r);
    vec3 cut = mix(mix(waxc, flesh, 0.20), vec3(0.62, 0.36, 0.29) * (1.12 - 0.40 * h), dens); m.col = mix(m.col, mix(waxc, cut, smoothstep(0.0, 0.1, h + e)), face);
    float lines = sin(vW.x * 900.0 + 5.0 * sin(vW.x * 70.0)) * 0.5 + sin(vW.x * 370.0); m.n = normalize(m.n + vec3(0.010 * lines, 0.0, 0.0) * face); m.rough = mix(m.rough, 0.20, face); m.sun *= bSun(vP); ${SHINE}` }));
  // -------------------------------------------------------------- the water: black below, daylight on it, rings where the slice lands and the slide goes through
  const WG = (() => { const [hx, hz, r] = M.bath, n = 40, P = [0, 0, 0], I = []; for (let i = 0; i < 4 * n; i++) { const q = i / n, k = Math.floor(q), a = (k + (q - k)) * Math.PI / 2, cx = (hx - r) * [1, -1, -1, 1][k], cz = (hz - r) * [1, 1, -1, -1][k]; P.push(cx + r * Math.cos(a), 0, cz + r * Math.sin(a)); I.push(0, 1 + (i + 1) % (4 * n), 1 + i); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => +(i % 3 === 1)), 3)); g.setIndex(I); return g; })();
  const water = put(WG, FX.solid(set, { geo: WG, col: '#0a1013', rough: .05, uniforms: Object.assign({ uGone: gone }, SHARE), head: HEAD + 'uniform float uGone;', fhead: PIC + DAY, last: GONE,
    body: `vec2 q = vP.xz - vec2(${f(X1)}, ${f(Z1)}), g = vec2(0.0); float t = uT;
    g += 0.0032 * vec2(sin(q.x * 17.0 + q.y * 9.0 + 0.9 * t) + sin(q.x * 7.0 - q.y * 15.0 - 0.6 * t), sin(q.y * 16.0 - q.x * 7.0 + 0.8 * t) + sin(q.x * 11.0 + q.y * 10.0 - 0.7 * t));
    { float d = length(q - vec2(0.0, 0.10)), w = uCut.x * 0.75, a = uCut.y * smoothstep(0.0, 0.08, w); g += normalize(q + 1e-4) * a * 0.22 * exp2(-140.0 * (d - w) * (d - w)) * sin((d - w) * 95.0); }
    vec2 wl = vec2(${f(M.bath[0])}, ${f(M.bath[1])}) - abs(q); float el = min(wl.x, wl.y); g -= sign(q) * (wl.x < wl.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * 0.9 * exp2(-el * 130.0);
    { vec2 b = abs(q) - vec2(${f(FW * .52)}, ${f(FH * .52)}); float d = max(b.x, b.y); g += sign(q) * (b.x > b.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * 0.55 * uCut.z * exp2(-abs(d) * 160.0) * step(0.0, d); }
    m.n = normalize(vec3(g.x, 1.0, g.y)); m.col = vec3(0.010, 0.016, 0.018); m.coat = 0.0;
    // the slide under the water, seen dimly
    vec3 D = -V; D = normalize(vec3(D.x * 0.75, D.y, D.z * 0.75)); vec3 o = (uSi * vec4(vP, 1.0)).xyz, r = mat3(uSi) * D; float k = -o.z / (abs(r.z) < 1e-3 ? 1e-3 : r.z); vec2 s = o.xy + r.xy * k - uGl.xy; float deep = k * length(D); if (k > 0.0) { float a = bBox(s, uGl.zw, 0.03), rim = a - bBox(s, uGl.zw - 0.05, 0.03); m.emi += (vec3(0.035, 0.050, 0.055) * a + vec3(0.10, 0.16, 0.16) * rim) * exp2(-9.0 * deep) * uDay; }
    { float nv = clamp(dot(m.n, V), 0.0, 1.0); vec3 R = 2.0 * dot(m.n, V) * m.n - V; m.emi += bDay(R, 0.24) * bWet(nv) * 0.85; }` }));
  water.position.set(X1, WL, Z1);
  wax.renderOrder = -4; head.renderOrder = -3; body.renderOrder = -2; wheel.renderOrder = -1;   // (front to back)
  // -------------------------------------------------------------- the slice, from the blade to the slide. Worked out for each corner, and for two beside it (its slant)
  const NX = 56, NY = 44, sg = new THREE.BufferGeometry(); { const P = [], N = [], I = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { P.push(i / NX - .5, .5 - j / NY, 0); N.push(0, 0, 1); if (i < NX && j < NY) { const a = j * (NX + 1) + i; I.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); } } sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); sg.setIndex(I); }
  const WAY = `
float bCrease(vec2 s) { float a = s.x + 0.10 * sin(s.y * 6.0 + 1.0), b = 0.8 * s.x + 0.6 * s.y + 0.05 * sin(s.x * 11.0), c = s.y + 0.12 * sin(s.x * 5.0 + 2.0); return exp2(-3500.0 * (a - 0.13) * (a - 0.13)) * smoothstep(0.42, -0.1, s.y) + 0.8 * exp2(-4200.0 * (b + 0.21) * (b + 0.21)) * smoothstep(-0.5, 0.1, s.y) + 0.6 * exp2(-5200.0 * (c - 0.27) * (c - 0.27)) * smoothstep(0.45, 0.0, abs(s.x + 0.1)); }
vec3 bWay(vec2 s, out float off) {
  float cut = uGo.x, fl = uGo.y, Y = uBlk + s.y * ${f(FH)}; off = smoothstep(${f(YE + .002)}, ${f(YE - .001)}, Y);
  // on the blade: straight down its face, then rolling up from the end that came first
  float all = max(${f(YE)} - (uBlk - ${f(FH / 2)}), 0.0), d = max(${f(YE)} - Y, 0.0), turn = mix(3.7, 1.9, smoothstep(0.55, 1.0, cut)) * (1.0 - 0.6 * smoothstep(0.0, 0.35, fl)), L = 0.075 + 0.05 * cut, ph = -turn * (1.0 - exp(-all / L)), h = d / 14.0; vec2 q = vec2(${f(ZF + .001)}, ${f(YE)});
  float a0 = 0.0; for (int i = 0; i < 14; i++) { float l = all - (float(i) + 0.5) * h, a = turn * (exp(-l / L) - exp(-all / L)) - ${f(SLOPE)}; q += h * vec2(cos(a), sin(a)); }
  float free_ = smoothstep(0.02, 0.09, d); vec3 A = vec3(${f(X0)} + s.x * ${f(FW)} * (1.0 + 0.01 * free_), Y, ${f(ZF + .0006)}); if (Y < ${f(YE)}) { A.y = q.y + 0.011 * free_ * ${f(Math.cos(SLOPE))}; A.z = q.x + 0.011 * free_ * ${f(Math.sin(SLOPE))}; A.y += 0.0045 * free_ * sin(s.x * 13.0 + 1.0) * sin(d * 21.0); }
  // through the air, the near edge first
  float e = clamp(fl * 1.80 - 0.32 * (0.5 + s.y) - 0.06 * sin(s.x * 5.0 + 1.0), 0.0, 1.0); e = e * e * (3.0 - 2.0 * e); float soft_ = 1.0 - smoothstep(0.55, 1.0, fl), rise = sin(3.14159 * e);
  vec3 B = vec3(${f(X1)} + s.x * ${f(FW * 1.03)}, ${f(WL + .0012)}, ${f(Z1)} - s.y * ${f(FH * 1.03)}); B.y += 0.0006 * sin(s.x * 8.0 + uT) * sin(s.y * 7.0 - 0.8 * uT) + bCrease(s) * mix(0.0016, 0.011, soft_) + 0.008 * soft_ * (0.5 + 0.5 * sin(s.x * 17.0 + 3.0 * s.y));
  vec3 p = mix(A, B, e); p.y += rise * (0.20 + 0.030 * sin(s.x * 6.0 + 4.0 * fl) + 0.022 * sin(s.y * 7.0 - 5.0 * fl)); p.z += 0.05 * rise;
  // on the slide as it comes up under it: what is out of the water lies on the glass
  vec3 C = (uSl * vec4(s * vec2(${f(W)}, ${f(H)}), 0.090, 1.0)).xyz; if (uGo.z > 0.0) p = mix(p, C, smoothstep(-0.004, 0.006, C.y - B.y));
  return p;
}
`;
  // the two tides: a wet front with a high lip, a flat pool, a thin end that draws off. s_: how far behind the front; back: how deep it is
  const TIDE = `
float bTide(vec2 p, float go, float si, out float s_) {
  vec2 u = vec2((p.x - uGl.x) / uGl.z, p.y / uGl.w), ed = uGl.zw - abs(p - uGl.xy); s_ = go * 4.25 - 1.25 - u.x - si * (0.030 * sin(u.y * 5.0 + 1.0) + 0.018 * sin(u.y * 11.0 + 2.0 + 3.0 * u.x)) - 0.07 * u.y * u.y; if (s_ < 0.0 || s_ > 1.75) return 0.0;
  float a = smoothstep(0.0, 0.045, s_), back = 1.0 - smoothstep(1.15, 1.70, s_ + 0.10 * sin(u.y * 6.0 + si)), side_ = smoothstep(0.02, 0.15, min(ed.x, ed.y)); a *= 2.0 - a; side_ *= 2.0 - side_;
  return a * back * side_ * (0.78 + 0.42 * exp2(-150.0 * (s_ - 0.06) * (s_ - 0.06)) + 0.035 * sin(u.x * 23.0 - 4.0 * uT + 2.0 * sin(u.y * 4.0)) + 0.03 * sin(u.y * 7.0 + u.x * 9.0 + 3.0 * uT));
}
`;
  // how a slice looks before it is dyed: wax and tissue as thin as breath, whitish, a little of the colors of a soap film
  const PALE = `
vec4 bPale(vec2 s, float nv, float thick) {
  vec2 uv = s + 0.5; uv.y = 1.0 - uv.y; float h = -log(max(texture2D(uPh, uv).r, 0.02)), e = -log(max(texture2D(uPe, uv).r, 0.02)), dens = 1.0 - exp(-1.5 * h - 1.15 * e), wob = sin(s.x * 7.0 + 2.0 * sin(s.y * 5.0)) + sin(s.y * 9.0 - s.x * 4.0);
  vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 1.15 * nv + 0.16 * wob + 0.5)); vec3 c = mix(vec3(0.76, 0.745, 0.70) * mix(vec3(1.0), film, 0.18), vec3(0.74, 0.46, 0.36) * mix(vec3(1.0), film, 0.06) * (1.10 - 0.34 * min(h, 1.2)), smoothstep(0.02, 0.75, dens)); return vec4(c, mix(0.36, 0.95, dens) * thick);
}
`;
  const slice = put(sg, FX.over(FX.solid(set, { geo: sg, side: THREE.DoubleSide, rough: .22, wrap: .6, uniforms: Object.assign({ uGone: gone }, SHARE), head: HEAD + 'uniform float uGone; varying vec2 vS; varying float vOff;', fhead: 'float bA = 1.0;\n' + PIC + DAY + PALE + 'float bCrease2(vec2 s) { return 0.0; }', last: 'vOn *= step(0.001, uGo.x);',
    move: 'float o1, o2; vS = p.xy; vec3 p0 = bWay(vS, vOff), p1 = bWay(vS + vec2(0.012, 0.0), o1), p2 = bWay(vS + vec2(0.0, -0.012), o2); n = normalize(cross(p2 - p0, p1 - p0)); p = p0;',
    body: `float nv0 = abs(dot(m.n, V)); vec4 k = bPale(vS, nv0, 1.0); vec2 b = 0.5 - abs(vS); float rim = smoothstep(0.012, 0.0, min(b.x, b.y)); bA = clamp(k.a + 0.25 * rim + 0.45 * pow(1.0 - nv0, 2.0), 0.0, 0.96) * smoothstep(0.4, 0.6, vOff) * (1.0 - uGo.w); m.col = k.rgb; m.open = 0.9; m.sun = 0.85; m.emi += k.rgb * 0.05 * uDay; ${SHINE}` })), 6);
  slice.material.vertexShader = slice.material.vertexShader.replace('void main()', WAY + 'void main()');
  slice.material.fragmentShader = slice.material.fragmentShader.replace('gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);', 'gl_FragColor = vec4(fxFin(c), 1.0) * (bA * vOn);');
  // -------------------------------------------------------------- the slide: glass with what lies on it, what is under it seen through it, and in the end the page itself
  // (its corners are worked out in the shader, since its outline goes from the slide's to the page's: up to 1 the flat part, 1 to 2 the corner)
  const pg = (() => {
    const run = (n, c) => { const o = []; for (let i = c; i > 0; i--) o.push(-1 - i / c); for (let i = 0; i <= n; i++) o.push(-1 + 2 * i / n); for (let i = 1; i <= c; i++) o.push(1 + i / c); return o; }, X = run(36, 5), Y = run(12, 5), nx = X.length, ny = Y.length, P = [], N = [], I = [];
    for (const z of [1, 0]) { const o = P.length / 3; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { P.push(X[i], Y[j], z); N.push(0, 0, z ? 1 : -1); if (i + 1 < nx && j + 1 < ny) { const q = o + j * nx + i, t = [q, q + 1, q + nx + 1, q, q + nx + 1, q + nx]; I.push(...(z ? t : t.reverse())); } } }
    const edge = []; for (let i = 0; i < nx; i++) edge.push([X[i], -2]); for (let j = 1; j < ny; j++) edge.push([2, Y[j]]); for (let i = nx - 2; i >= 0; i--) edge.push([X[i], 2]); for (let j = ny - 2; j >= 0; j--) edge.push([-2, Y[j]]);
    const o = P.length / 3; edge.forEach(([x, y], i) => { const u = Math.max(Math.abs(x) - 1, 0) * Math.sign(x), v = Math.max(Math.abs(y) - 1, 0) * Math.sign(y), l = Math.hypot(u, v) || 1; for (const z of [1, 0]) { P.push(x, y, z); N.push(u / l, v / l, 0); } if (i + 1 < edge.length) { const q = o + 2 * i; I.push(q, q + 1, q + 3, q, q + 3, q + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  })();
  const slide = put(pg, FX.solid(set, { geo: pg, coat: .5, rough: .22, uniforms: SHARE, head: HEAD + BENDS + 'varying vec2 vXY; varying float vSide; varying vec3 vT, vB;', fhead: 'float bA = 1.0, bW = 0.0, bD = 0.0; vec4 bS = vec4(0.0);\n' + PIC + DAY + PALE + TIDE,
    move: `vSide = 1.0 - abs(n.z); float cr = mix(0.10, 0.07, uUp); vec2 kn = max(abs(p.xy) - 1.0, 0.0); float kl = length(kn); if (kl > 0.0) kn *= max(kn.x, kn.y) / kl; vec2 c = uGl.xy + min(abs(p.xy), vec2(1.0)) * sign(p.xy) * (uGl.zw - cr) + sign(p.xy) * kn * cr; vXY = c; float th = mix(0.080, 0.002, smoothstep(0.3, 0.9, uUp)), be = smoothstep(0.25, 0.95, uUp); vec3 flat_ = vec3(c, (p.z - 1.0) * th + mix(0.0, 0.004, uUp) + mix(0.075, 0.0, uUp)), n0 = n; p = mix(flat_, pgBend(flat_), be); n = normalize(mix(n0, pgTurn(c.x, n0), be)); vT = mat3(uSl) * vec3(1.0, 0.0, 0.0); vB = mat3(uSl) * vec3(0.0, 1.0, 0.0);
    p = (uSl * vec4(p, 1.0)).xyz; n = normalize(mat3(uSl) * n);`,
    body: `vec2 ed = uGl.zw - abs(vXY - uGl.xy); float cr = mix(0.10, 0.07, uUp), cd = length(max(cr - ed, 0.0)); float rim = min(min(ed.x, ed.y), cr - cd);
    // the two tides: x how far along, y the liquid's height; a wet front with a high lip, a thin end that draws off and leaves the color behind
    float s1, s2, h1 = bTide(vXY, uDye.z, 1.0, s1), h2 = bTide(vXY, uDye.w, -1.0, s2), wet = max(h1, h2), q_;
    vec2 dye = vec2(smoothstep(0.02, 0.75, s1), smoothstep(0.02, 0.75, s2)); dye = mix(dye, vec2(1.0), smoothstep(0.2, 0.5, uUp));
    if (wet > 0.001) { vec2 g = vec2(bTide(vXY + vec2(0.012, 0.0), uDye.z, 1.0, q_) + bTide(vXY + vec2(0.012, 0.0), uDye.w, -1.0, q_), bTide(vXY + vec2(0.0, 0.012), uDye.z, 1.0, q_) + bTide(vXY + vec2(0.0, 0.012), uDye.w, -1.0, q_)) - h1 - h2; m.n = normalize(vN - (normalize(vT) * g.x + normalize(vB) * g.y) * (0.085 / 0.012) * (1.0 - vSide)); }
    // the glass over what is behind it: how that looks there on something as pale as the dish, and how much of it this leaves (bA: what it covers)
    vec3 base = vec3(0.80, 0.82, 0.83) * bLit(0.92, 0.95) * (0.25 + 0.75 * uDay); float clear, lamp = 1.0; vec2 sec = vXY / vec2(${f(W)}, ${f(H)}); float on = uGo.w * step(max(abs(sec.x), abs(sec.y)), 0.5); vec3 T = pgPic(vXY, dye * on, lamp, clear); vec4 k = bPale(sec, 0.8, on * mix(0.85, 0.95, uCut.w) * (1.0 - 0.92 * max(dye.x, 0.6 * dye.y)));
    vec3 A = mix(base * vec3(0.985, 0.995, 0.99), pow(k.rgb, vec3(1.7)) * bLit(0.95, 0.95) * 0.92, k.a) * mix(vec3(1.0), pow(min(T / vec3(0.965, 0.95, 0.925), vec3(1.0)), vec3(1.5)), on) * exp(-vec3(3.7, 4.2, 1.15) * h1 - vec3(0.12, 3.0, 1.55) * h2);
    float lab = smoothstep(0.985, 1.0, (vXY.x - uGl.x + uGl.z) / (2.0 * uGl.z - 0.92)) * (1.0 - smoothstep(0.05, 0.35, uUp)), side_ = max(vSide * 0.75, 0.55 * smoothstep(0.030, 0.0, rim)) * (1.0 - uUp); A = mix(A, vec3(0.74, 0.80, 0.86) * bLit(0.95, 0.95) * 0.9, lab * 0.9); A = mix(A, vec3(0.30, 0.55, 0.50) * (0.5 + 0.5 * uDay), side_);
    { float nv = clamp(dot(m.n, V), 0.0, 1.0); vec3 R = 2.0 * dot(m.n, V) * m.n - V; A += bDay(R, 0.05) * bF(nv, 0.05) * (0.30 + 0.45 * wet) * (1.0 - lab * 0.8); }
    { vec3 want = fxFin(A), est = max(fxFin(base), vec3(0.02)), r = want / est; float t = min(min(r.x, min(r.y, r.z)), min(1.0, 1.0 - max(0.92 * lab, max(side_, k.a)))); t = clamp(t, 0.0, 1.0); bS = vec4(max(want - est * t, vec3(0.0)), 1.0 - t); }
    // turned to the light: the lamp, and the page's own picture before it
    lamp = pgLamp(vXY); vec3 pic = pgPic(vXY, dye, lamp, clear); vec2 e = uGl.zw - abs(vXY - uGl.xy); pic += vec3(0.75, 0.85, 1.0) * (0.10 * smoothstep(0.012, 0.002, min(e.x, e.y)) * uLamp.x); float w = smoothstep(0.25, 0.80, uUp);
    ${PANE} m.coat = 0.5 * smoothstep(0.93, 1.0, uUp); m.open = mix(0.2, 1.0, smoothstep(0.90, 1.0, uUp)); bW = w; bD = clear * (1.0 - clamp(lamp * 1.15, 0.0, 1.0)); bA = mix(1.0, clamp(max(1.0 - clear * 1.02, lamp * 1.05), 0.0, 1.0), uAR);` }), 9);
  FX.over(slide.material); const get = (m, k, g) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: g, set() {} }), ar = () => FX.u.uAR.value > .5 || !solidNow; get(slide.material, 'transparent', ar); get(slide.material, 'blending', () => (ar() ? THREE.CustomBlending : THREE.NoBlending)); get(slide.material, 'depthWrite', () => !ar());
  slide.material.fragmentShader = slide.material.fragmentShader.replace('gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);', 'gl_FragColor = mix(bS * vOn, uAR > 0.5 ? vec4(fxFin(c), 1.0) * (bA * vOn) : vec4(fxFin(mix(vBk, c + vBk * bD, vOn)), 1.0), bW);');
  // the jars' glass, and the table: pale, the shade of what stands on it, a little of the windows in it
  const glass = put(G('glass'), FX.glass(set, { geo: G('glass'), cover: .05, edge: .62, shine: .5, uniforms: Object.assign({ uGone: gone }, SHARE), head: 'uniform float uGone;' + HEAD, fhead: PIC + DAY, last: GONE, body: 'm.col = vec3(0.10, 0.17, 0.165); float nv = abs(dot(m.n, V)); vec3 R = 2.0 * dot(m.n, V) * m.n - V; m.emi += bDay(R, 0.08) * min(bF(nv, 0.1) * 2.6, 0.22) * (vP.y > ' + f(TY + .30) + ' ? 0.45 : 1.0); m.rough = 0.08;' }), 8);
  glass.material.fragmentShader = glass.material.fragmentShader.replace('vec3 o = fxFin(c);', 'vec3 o = fxFin(vec3(0.22) * uDay + 0.02 + c) - fxFin(vec3(0.22) * uDay + 0.02);');   // (what it adds to the bright bench behind it: added up by itself it would burn out)
  const floor = FX.floor(set, { r: 3.2, y: TY, col: '#d8d0c2', rough: .5, gloss: .4, pool: (x, z) => { const q = Math.min(1, Math.hypot(x * .80, z) / 2.5), k = 1 - q * q; return k * k * (3 - 2 * k); }, uniforms: Object.assign({ uGone: gone }, SHARE), head: HEAD + 'uniform float uGone; float bO = 1.0;', fhead: PIC + DAY, last: GONE,
    body: `vec2 s = texture2D(uShade, vec2((vP.x + 1.7) / 3.4, (vP.z + 1.25) / 2.3)).rg; bO = s.x; k = 1.0 - smoothstep(0.25, 1.0, length(vP.xz * vec2(0.80, 1.0)) / 2.45); vec3 R_ = vec3(-V.x, V.y, -V.z); float sn_ = bSun(vP); vec3 top_ = vec3(0.520, 0.480, 0.415) * (1.0 + 0.018 * sin(vP.x * 9.0 + 3.0 * sin(vP.z * 4.0)) + 0.014 * sin(vP.z * 23.0 + 2.0 * sin(vP.x * 7.0))); c = top_ * mix(vec3(0.93, 0.97, 1.06), vec3(1.03, 1.0, 0.95), smoothstep(0.42, 1.12, sn_)) * bLit(s.x, s.y * sn_) * bCast(vP) + bDay(R_, 0.42) * (0.03 + 0.5 * e * e * e * e * e) * s.x;` }); set.group.add(floor); floor.frustumCulled = false;
  floor.material.fragmentShader = floor.material.fragmentShader.replace('0.55 * (1.0 - vBake.x)', '0.55 * (1.0 - bO)');
  // -------------------------------------------------------------- where the slide is: at its place; under the slice in the water; up; and before you, as the page
  const V = (x, y, z) => new THREE.Vector3(x, y, z), E = (x, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, z, 'ZXY')), flatQ = E(-Math.PI / 2, 0), dipQ = E(-Math.PI / 2, .30), inQ = E(-Math.PI / 2, .55), noQ = new THREE.Quaternion(), REST = V(X2 - OFF, SY, Z2), DIP = V(X1, WL - .078, Z1), _p = V(0, 0, 0), _q = new THREE.Quaternion(), _s = V(1, 1, 1);
  const day = { top: '#8e8a86', low: '#7d746a', pool: '#e2d9cb', size: 1.35, up: .20 }, night = { top: '#0c0a10', low: '#070609', pool: '#241c24', size: 1.25, up: .02 }, mD = FX.moodOf(day).slice(), mN = FX.moodOf(night), mE = FX.moodOf({ top: '#0c0e15', low: '#06070b', pool: '#1c2130', size: 1.3, up: .1 }), now = FX.moodOf(day);   // (night: the page's own; mE: the ring of people's, which the bench comes after: its daylight comes up with it)
  let solidNow = false; const BENCH = [body, head, wheel, wax, water, glass, floor];
  function update(S, t) {
    const c = clamp(S.bench_cut, 0, 1), fl = clamp(S.bench_float, 0, 1), on = clamp(S.bench_on, 0, 1), up = clamp(Math.max(S.bench_up, S.bench_lift), 0, 1), back = st(.05, .6, fl);
    const y = lerp(lerp(YE + FH / 2 + .035, YE - FH / 2 - .012, c), YE + FH / 2 + .035, back); uBlk.value = lerp(YE + FH / 2 + .035, YE - FH / 2 - .012, c); head.position.set(X0, y, ZF - .03 * st(0, .1, back) * (1 - .0)); wax.position.copy(head.position); wheel.rotation.x = (c + back) * Math.PI * 2;
    // the slide
    if (up > 0) { const u = st(0, 1, up), a = st(0, .85, up); _p.lerpVectors(REST, V0, a); _p.y += .34 * Math.sin(Math.PI * Math.pow(a, .8)) * (1 - .45 * a); _p.z += .62 * Math.sin(Math.PI * a); _q.slerpQuaternions(flatQ, noQ, st(.08, .92, up)); _s.setScalar(SM * Math.pow(SC / SM, st(.02, 1, up))); uUp.value = u; } else {
      uUp.value = 0; _s.setScalar(SM); const g = st(.22, .95, fl);
      if (on <= 0) { const h = st(0, .55, g), dn = st(.50, 1, g); _p.lerpVectors(REST, DIP, st(.05, .55, g)); _p.y = lerp(SY + .30 * h, DIP.y, dn); _p.x += .46 * st(.05, .5, g) * (1 - st(.25, 1, dn)); _q.slerpQuaternions(flatQ, inQ, h); _q.slerp(dipQ, st(.4, 1, dn)); }
      else { const r = st(0, .42, on), g2 = st(.34, .90, on); _p.lerpVectors(DIP, REST, g2); _p.y = lerp(DIP.y + .24 * r, SY, st(.55, 1, on)) + .05 * Math.sin(Math.PI * g2); _q.slerpQuaternions(dipQ, flatQ, st(.30, .85, on)); } }
    uSl.value.compose(_p, _q, _s); uSi.value.copy(uSl.value).invert();
    { const k = st(.10, .80, up); uGl.value.set(lerp(OFF / SM, 0, k), 0, lerp(.43 / SM, W / 2 + .115, k), lerp(.158 / SM, H / 2 + .105, k)); }
    const laid = up > 0 ? 1 : st(.44, .66, on); uGo.value.set(c, fl, on, laid); uDye.value.set(st(.25, .75, S.bench_dye1), st(.25, .75, S.bench_dye2), clamp(S.bench_dye1, 0, 1), clamp(S.bench_dye2, 0, 1)); uCut.value.set(st(.55, 1, fl) * (1 - on) + on, Math.max(0, fl < .55 ? 0 : 1 - st(.6, 1, fl)) + 4 * on * (1 - on) * (on < .7 ? 1 : 0) * .6, st(.75, .95, fl) * (1 - st(.05, .25, on)), up > 0 ? 1 - st(.02, .2, up) : on > 0 ? 1 - st(.70, 1, on) : 1); solidNow = uUp.value > .80;
    own.uLamp.value.set(1, 1, t * .11, 1); const wake = up > 0 ? 1 : st(.05, 1, set.uA.value), dark = Math.max(st(.08, .75, up), 1 - wake), m0 = up > 0 ? mN : mE; gone.value = st(.10, .56, up); uDay.value = 1 - dark; for (let i = 0; i < now.length; i++) { const q = lerp(Math.sqrt(mD[i]), Math.sqrt(m0[i]), dark); now[i] = q * q; }   // (even to the eye)
    const pageOn = up > .999 && typeof GL !== 'undefined' && GL.sets && GL.sets.page && GL.sets.page.group.visible && GL.sets.page.uA.value > .995;
    slide.visible = !pageOn; slice.visible = c > .001 && laid < .999; const stay = gone.value < .995; for (const m of BENCH) m.visible = stay;
    fx.gain(lerp(.92, .22, dark), lerp(.78, .35, dark), lerp(.30, .8, dark), 1);
  }
  const V0 = V(0, 0, 0);
  return Object.assign(set, {
    mood: day,
    params: { bench_cut: 1, bench_float: 1, bench_on: 1, bench_dye1: 1, bench_dye2: 1, bench_up: 0, bench_lift: 0 },
    update,
    anchors: { block: [X0, .26, ZF], blade: [X0 + .30, YE - .02, ZF + .05], slice: [X0, -.10, .26], water: [X1, WL + .03, Z1 + .16], slide: [X2 - OFF, SY + .02, Z2 + .12], up: [0, 0, 0], center: [0, 0, 0] },
    labels: [],
    // (up: the page's default)
    cam: { default: [0, 14, 3.7, 0, -.05, 0], cut: [22, 16, 1.50, X0 + .05, -.01, .10], water: [-5, 32, 1.75, X1 + .06, -.32, .08], dye: [6, 40, 1.55, X2 - .10, -.38, .10], up: [0, 2, 3.05, 0, 0, 0] },
    controls: [],
    explore: () => ({ bench_cut: 1, bench_float: 1, bench_on: 1, bench_dye1: 1, bench_dye2: 1, bench_up: 0, bench_lift: 0 }),
    api: () => ({}),
  });
};
SETS.bench.prep = ms => MODELS.prep('bench page', ms);
