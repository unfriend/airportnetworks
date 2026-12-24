// The map: a sheet of midnight-blue paper, two panels high and four wide, with an example network stitched on it: a knot a gene, a gold
// thread a link inside a neighborhood, a pale blue one a link between two. It folds the way a road map does, right half over left, the
// half once more, top over bottom. Folded in half and in half again, panels side by side get addresses that differ in one digit, and
// so do the first and the last column: rolled up, the sheet closes, and its eight panels are the corners of a cube.
//   map_f1, map_f2, map_f3  the three folds (0 to 1)      map_roll  the sheet rolls up into a tube      map_ball  its knots gather at the cube's corners
//   map_up   from lying on a slant to upright              map_num   how many digits of the addresses are printed (0 to 3)
//   map_mark a crease lights up (1, 2, 3)                  map_walk  seconds the two walkers have been out (0: none)
//   map_gap  the folded packet opens a little and turns see-through: eight neighborhoods, one above the other
//   map_fan  one knot after another shows all its pairs (seconds, 0: none)      map_in, map_out  how bright the threads inside, between are
const MAP_W = .62, MAP_R = .175, MAP_COL = [0, 1, 3, 2];   // (the columns' first two digits, from the left: 00, 01, 11, 10)
SETS.map = function (K) {
  const { clamp, lerp } = K, set = K.newSet('map'), A = QW.net(QW.DEFAULT), net = QMATH.network(QW.DEFAULT), n = net.n, W = MAP_W, code = A.code, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const colOf = c => MAP_COL.indexOf(c >> 1), rowOf = c => c & 1, r = QMATH.rng(5);
  // ---------------------------------------------- where the knots stand ----
  // on the sheet: linked ones near each other, each a little towards the panels it has threads to, none on top of another
  const P = new Float32Array(2 * n), own = Array.from({ length: 8 }, () => []); for (let i = 0; i < n; i++) own[code[i]].push(i);
  const pull = new Float32Array(2 * n); for (let i = 0; i < n; i++) for (let e = net.off[i]; e < net.off[i + 1]; e++) { const j = net.adj[e]; if (code[j] !== code[i]) { let dx = colOf(code[j]) - colOf(code[i]), dy = rowOf(code[j]) - rowOf(code[i]); const l = Math.hypot(dx, dy); if (l < 1.5) { pull[2 * i] += dx / l / net.deg[i]; pull[2 * i + 1] += dy / l / net.deg[i]; } } }
  for (const g of own) {
    g.forEach((i, k) => { const a = k * 2.39996, q = .19 * Math.sqrt((k + .5) / g.length); P[2 * i] = q * Math.cos(a) + (r() - .5) * .05; P[2 * i + 1] = q * Math.sin(a) + (r() - .5) * .05; });
    for (let it = 0; it < 90; it++) {
      const h = 1 - it / 90; for (const i of g) {
        let fx = pull[2 * i] * .0030 - P[2 * i] * .0045, fy = pull[2 * i + 1] * .0030 - P[2 * i + 1] * .0045;
        for (let e = net.off[i]; e < net.off[i + 1]; e++) { const j = net.adj[e]; if (code[j] === code[i]) { fx += (P[2 * j] - P[2 * i]) * .0006; fy += (P[2 * j + 1] - P[2 * i + 1]) * .0006; } }
        for (const j of g) if (j !== i) { const dx = P[2 * i] - P[2 * j], dy = P[2 * i + 1] - P[2 * j + 1], d = Math.hypot(dx, dy) + 1e-6; if (d < .062) { const f = (.062 - d) * .40 / d; fx += dx * f; fy += dy * f; } }
        P[2 * i] = clamp(P[2 * i] + fx * (.4 + .6 * h), -.262, .262); P[2 * i + 1] = clamp(P[2 * i + 1] + fy * (.4 + .6 * h), -.262, .262);
      }
    }
  }
  // in the ball at a cube's corner: spread evenly over it
  const B = new Float32Array(3 * n); own.forEach((g, c) => { const o = QW.corner(c); g.forEach((i, k) => { const y = 1 - 2 * (k + .5) / g.length, q = Math.sqrt(1 - y * y), a = k * 2.39996 + c; B.set([o[0] + MAP_R * q * Math.cos(a), o[1] + MAP_R * y, o[2] + MAP_R * q * Math.sin(a)], 3 * i); }); });
  const GT = new Float32Array(4 * n * 2); for (let i = 0; i < n; i++) { GT.set([code[i], P[2 * i], P[2 * i + 1], r()], 4 * i); GT.set([B[3 * i], B[3 * i + 1], B[3 * i + 2], net.deg[i]], 4 * (n + i)); }
  const gtex = new THREE.DataTexture(GT, n, 2, THREE.RGBAFormat, THREE.FloatType); gtex.needsUpdate = true;
  // the height of the printed contour lines: how closely the knots stand. A picture of the sheet, 512 x 256
  const TW = 512, TH = 256, den = new Float32Array(TW * TH); for (let i = 0; i < n; i++) { const x = (colOf(code[i]) + .5 + P[2 * i] / W) / 4 * TW, y = (rowOf(code[i]) + .5 + P[2 * i + 1] / W) / 2 * TH, R = 30; for (let v = Math.max(0, Math.floor(y - R)); v < Math.min(TH, y + R); v++) for (let u = Math.max(0, Math.floor(x - R)); u < Math.min(TW, x + R); u++) { const d = ((u + .5 - x) ** 2 + (v + .5 - y) ** 2) / (R * R); if (d < 1) den[v * TW + u] += (1 - d) * (1 - d) * (1 - d); } }
  const dp = new Uint8Array(4 * TW * TH); for (let i = 0; i < TW * TH; i++) { const v = Math.min(255, den[i] * 30); dp[4 * i] = Math.floor(v); dp[4 * i + 1] = Math.floor((v % 1) * 255); dp[4 * i + 3] = 255; } const dq = new Uint16Array(4 * TW * TH), half = v => THREE.DataUtils.toHalfFloat(v); for (let i = 0; i < TW * TH; i++) dq[4 * i] = half(den[i]);
  const dtex = new THREE.DataTexture(dq, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType); dtex.magFilter = dtex.minFilter = THREE.LinearFilter; dtex.needsUpdate = true;
  // the printed addresses: 8 x 3 digits
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const cx = cv.getContext('2d'); cx.fillStyle = '#000'; cx.fillRect(0, 0, 1024, 512); cx.textBaseline = 'middle'; cx.textAlign = 'center'; cx.font = '700 48px B612, "DejaVu Sans", Arial, sans-serif';
  const print = () => { cx.fillStyle = '#000'; cx.fillRect(0, 0, 1024, 512); for (let c = 0; c < 8; c++) { const s = QW.bits(c); for (let d = 0; d < 3; d++) { cx.fillStyle = ['#f00', '#0f0', '#00f'][d]; cx.fillText(s[d], colOf(c) * 256 + 40 + d * 36, rowOf(c) ? 36 : 512 - 36); } } };
  const ntex = new THREE.CanvasTexture(cv); ntex.colorSpace = THREE.NoColorSpace; ntex.generateMipmaps = true; ntex.minFilter = THREE.LinearMipmapLinearFilter; ntex.anisotropy = 4; print(); if (document.fonts && document.fonts.load) document.fonts.load('700 48px B612').then(() => { print(); ntex.needsUpdate = true; }).catch(() => {});

  // ------------------------------------------------ the sheet's hinges ----
  const pan = Array.from({ length: 8 }, () => new THREE.Matrix4()), col = Array.from({ length: 4 }, () => new THREE.Matrix4()), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), v1 = LK.V3([0, 0, 0]), mid = LK.V3([0, 0, 0]);
  const tr = (m, x, y, z) => m.multiply(m1.makeTranslation(x, y, z));
  function pose(f1, f2, f3, roll, up, gap) {
    const DZ = .016 + .165 * sm(gap);
    f1 = sm(f1); f2 = sm(f2); f3 = sm(f3); const H = Math.PI / 2 * sm(roll), am = Math.PI * f1 - H, al = Math.PI * f2 - H, ar = -Math.PI * f2 - H;
    col[1].identity(); col[0].identity(); tr(col[0], -W, 0, 0).multiply(m1.makeRotationY(al)); tr(col[0], W, 0, 0); col[2].makeRotationY(-am); col[3].copy(col[2]); tr(col[3], W, 0, 0).multiply(m1.makeRotationY(-ar)); tr(col[3], -W, 0, 0);
    const lay = [3 * DZ * f2, 0, DZ * f1, DZ * (f1 + f2)]; mid.set(0, 0, 0);
    for (let c = 0; c < 8; c++) {
      const k = colOf(c), w = rowOf(c), M = pan[c]; M.identity(); if (w && f3 > 0) { tr(M, 0, 0, 3.5 * DZ).multiply(m1.makeRotationX(Math.PI * f3)); tr(M, 0, 0, -3.5 * DZ); }
      tr(M, 0, 0, lay[k]).multiply(col[k]); tr(M, (k - 1.5) * W, (w - .5) * W, 0); v1.setFromMatrixPosition(M); mid.addScaledVector(v1, 1 / 8);
    }
    // the whole of it, its middle in the middle: on a slant, then upright and turned so that the panels look out to the cube's corners
    m2.makeRotationX(-(1 - sm(up)) * (.86 + .56 * sm(gap))).multiply(m1.makeRotationY(-Math.PI / 4 * sm(roll))); tr(m2, -mid.x, -mid.y, -mid.z); for (let c = 0; c < 8; c++) pan[c].premultiply(m2);
  }
  pose(0, 0, 0, 0, 0, 0);
  const U = { uPan: { value: pan }, uG: { value: gtex }, uDen: { value: dtex }, uNum: { value: ntex }, uBall: { value: 0 }, uLift: { value: 1 }, uIn: { value: 1 }, uOut: { value: 1 }, uW: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, uDig: { value: 0 }, uMk: { value: LK.V3([0, 0, 0]) }, uFanT: { value: 0 }, uFanA: { value: 0 }, uGhost: { value: 0 }, uFold: { value: 0 } };
  const GP = `uniform mat4 uPan[8]; uniform highp sampler2D uG; uniform float uBall, uLift;
float gb(vec4 a) { float e = clamp((uBall - .20) * 1.5 - .18 * a.w, 0., 1.); return e * e * (3. - 2. * e); }
vec3 gc(int i, out vec3 nr) { vec4 a = texelFetch(uG, ivec2(i, 0), 0); int k = int(a.x + .5); nr = uPan[k][2].xyz; vec3 c = .62 * vec3((k & 4) != 0 ? 1. : -1., (k & 1) != 0 ? 1. : -1., (k & 2) != 0 ? 1. : -1.); return mix(uPan[k][3].xyz, c, gb(a)); }
vec3 gp(int i, float h, out vec3 nr, out float e, out vec3 c) { vec4 a = texelFetch(uG, ivec2(i, 0), 0), b = texelFetch(uG, ivec2(i, 1), 0); int k = int(a.x + .5); mat4 M = uPan[k]; e = gb(a); c = .62 * vec3((k & 4) != 0 ? 1. : -1., (k & 1) != 0 ? 1. : -1., (k & 2) != 0 ? 1. : -1.);
  vec3 p = (M * vec4(a.yz, h, 1.)).xyz; vec3 q = b.xyz - c; float s = sin(.7 * (1. - e)), o = cos(.7 * (1. - e)); q.xz = mat2(o, s, -s, o) * q.xz; nr = normalize(mix(M[2].xyz, q / ${MAP_R}, e)); return mix(p, c + q, e) + nr * .10 * e * (1. - e); }
`;
  const WALK = `uniform vec4 uW[2];
vec3 walkers(vec3 p) { vec3 a = p - uW[0].xyz, b = p - uW[1].xyz; return vec3(1., .42, .12) * uW[0].w * exp(-dot(a, a) * 520.) + vec3(.16, .62, 1.) * uW[1].w * exp(-dot(b, b) * 520.); }
`;
  // ------------------------------------------------------------- the paper ----
  const SEG = 26, NX = 4 * SEG, NY = 2 * SEG, uv = [], ix = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const q = (v, m) => { const f = v / SEG, c = Math.floor(f), t = f - c, s = t < .5 ? 2 * t * t * (2 - 2 * t) * 1 : 1 - 2 * (1 - t) * (1 - t) * 2 * t; return Math.min(m, c + lerp(t, s, .85)); }; uv.push(q(i, 4), q(j, 2)); }   // (closer together at the creases)
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uv), 2)); sg.setIndex(ix); sg.setDrawRange(0, ix.length);
  const PAPER_V = `attribute vec2 aUv; uniform mat4 uPan[8]; varying vec3 vO, vN, vE; varying vec2 vU; ${LK.GLSL.EYE}
int code(int k, int r) { return (k == 0 ? 0 : k == 1 ? 2 : k == 2 ? 6 : 4) + r; }
void main() { vU = aUv; const float B = .030; float cx = floor(aUv.x + .5), cy = floor(aUv.y + .5), wx = clamp((aUv.x - cx) / B * .5 + .5, 0., 1.), wy = clamp((aUv.y - cy) / B * .5 + .5, 0., 1.); int k0 = int(clamp(cx - 1., 0., 3.)), k1 = int(clamp(cx, 0., 3.)), r0 = int(clamp(cy - 1., 0., 1.)), r1 = int(clamp(cy, 0., 1.));
  vec3 p = vec3(0.), n = vec3(0.); for (int i = 0; i < 4; i++) { int k = (i & 1) == 0 ? k0 : k1, r = i < 2 ? r0 : r1; float w = ((i & 1) == 0 ? 1. - wx : wx) * (i < 2 ? 1. - wy : wy); if (w <= 0.) continue; mat4 M = uPan[code(k, r)]; vec2 l = (aUv - vec2(float(k) + .5, float(r) + .5)) * ${W}; p += w * (M * vec4(l, 0., 1.)).xyz; n += w * M[2].xyz; }
  vO = p; vN = n; vE = eyeOf(modelViewMatrix); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
  const PAPER_F = `uniform float uA, uDig, uGhost, uBall, uFold; uniform vec3 uMk; uniform sampler2D uDen, uNum; varying vec3 vO, vN, vE; varying vec2 vU; ${LK.GLSL.FIN}${LK.GLSL.ENV}${LK.GLSL.GRAIN}${WALK}
float ln(float d, float w, float f) { return 1. - smoothstep(w - f, w + f, abs(d)); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 p = vU * ${W}; vec3 V = normalize(vE - vO), N = normalize(vN); bool back = !gl_FrontFacing; if (back) N = -N; vec4 g = grain(vec3(p * 26., back ? 3. : 0.)), fb = texture(uGr, vec3(p.x * 10. + .5 * g.x, p.y * 120., .3)) , fc = texture(uGr, vec3(p.x * 105. + .3 * g.y, p.y * 12. + .5 * g.x, .7)); float fib = (fb.x - .5) + (fc.x - .5);
  // it wears away from its creases outwards when its knots leave it, a glowing edge
  float ed = 0.;
#ifdef OPEN
  if (uBall > 0.) { vec2 q = abs(fract(vU) - .5) * 2.; float k = 1. - max(q.x, q.y) * .75 - .25 * length(q) + .22 * fib + .10 * g.x, z = uBall * 3.6 - .15; if (k < z) discard; ed = exp(-(k - z) * 26.); }
#endif
  float w = fwidth(p.x) + fwidth(p.y), lod = clamp(.0016 / max(w, 1e-5), 0., 1.); vec3 alb = vec3(.0062, .0098, .0300) * (1. + .70 * fib + .30 * g.x); float m = 0., r = .70;
  // creases: worn a little paler, each a shallow groove
  vec2 cr = vec2(min(abs(vU.x - 1.), min(abs(vU.x - 2.), abs(vU.x - 3.))), abs(vU.y - 1.)) * ${W}, cw = exp(-cr * cr * 9e4) * uFold; alb = mix(alb, vec3(.075, .10, .19) * (1. + fib), .55 * max(cw.x, cw.y) * (.6 + .8 * fb.y)); N = normalize(N + vec3(0., 0., 0.) + (g.yzw * .25 + (fb.yzw - .5) * .9) * .08);
  if (!back) {
    float d = texture2D(uDen, vec2(vU.x / 4., vU.y / 2.)).r, h = d / .55, fw = fwidth(h) + 1e-4, cl = abs(fract(h + .5) - .5) / fw, deep = mod(floor(h + .5), 4.) < .5 ? 1. : .45; alb = mix(alb, vec3(.085, .135, .30), (1. - smoothstep(.35, 1.25, cl)) * step(.4, h) * deep * .55 * lod); alb *= mix(1., .72, smoothstep(.3, 3.2, d));
    // gold foil: a frame, a fine net of lines, the printed addresses
    vec2 e = min(p, vec2(${(4 * W).toFixed(3)}, ${(2 * W).toFixed(3)}) - p); float f = .6 * w, edg = min(e.x, e.y), go = max(ln(edg - .022, .0011, f), ln(edg - .0275, .0004, f) * .8); vec2 gq = abs(fract(vU * 4. + .5) - .5) / 4. * ${W}; float inx = step(.0275, edg); go = max(go, inx * max(ln(gq.x, .00022, f), ln(gq.y, .00022, f)) * .40 * lod);
    vec3 t = texture2D(uNum, vec2(vU.x / 4., vU.y / 2.)).rgb, on = clamp(vec3(uDig, uDig - 1., uDig - 2.), 0., 1.); go = max(go, dot(smoothstep(vec3(.35), vec3(.65), t), on)); m = go * .62; alb = mix(alb, vec3(.95, .62, .24), go); r = mix(r, .30 + .12 * abs(g.x), go);
  }
  if (back) {   // the map's cover: a gold frame on every panel, and in its middle a compass rose
    vec2 q = (fract(vU) - .5) * ${W}, a = abs(q); float f = .6 * w, ed2 = ${W} * .5 - max(a.x, a.y), go = max(ln(ed2 - .030, .0010, f), ln(ed2 - .036, .0004, f) * .8), l = length(q); if (l < .15) {
      go = max(go, max(ln(l - .135, .0010, f), ln(l - .128, .0004, f) * .8)); bool sw = a.y > a.x; vec2 k = sw ? a.yx : a, I = vec2(.0277, .0115), T = vec2(.116, 0.), D = vec2(.052); go = max(go, ln(min(min(seg(k, T, I), seg(k, D, I)), min(seg(k, vec2(0.), T), seg(k, vec2(0.), D))), .0006, f));
      float t1 = I.x * (k.y - 0.) - I.y * (k.x - 0.), t2 = (T.x - I.x) * (k.y - I.y) - (T.y - I.y) * (k.x - I.x), t3 = (D.x - I.x) * (k.y - I.y) - (D.y - I.y) * (k.x - I.x); bool hf = (q.x * q.y > 0.) != sw; if (hf) go = max(go, max((1. - smoothstep(-f * .03, f * .03, t1)) * (1. - smoothstep(-f * .09, f * .09, t2)), 0.)); else go = max(go, smoothstep(-f * .03, f * .03, t1) * smoothstep(-f * .045, f * .045, t3)); }
    m = go * .62; alb = mix(alb, vec3(.95, .62, .24), go); r = mix(r, .30 + .12 * abs(g.x), go);
  }
  float ao = back ? 1. : mix(1., .55, smoothstep(0., 3.5, texture2D(uDen, vec2(vU.x / 4., vU.y / 2.)).r)); vec3 c = shade(alb, m, r, N, V, ao, ao, 1., vec3(0.), 0.);
  c += alb * walkers(vO) * 16. + ed * vec3(1.6, .62, .16) * smoothstep(0., .035, uBall); float mk = uMk.x * exp(-pow((vU.x - 2.) * 46., 2.)) + uMk.y * (exp(-pow((vU.x - 1.) * 46., 2.)) + exp(-pow((vU.x - 3.) * 46., 2.))) + uMk.z * exp(-pow((vU.y - 1.) * 46., 2.)); c += mk * vec3(1.25, .62, .20);
  
#ifdef OPEN
  gl_FragColor = fin(c, mix(1., max(.46, smoothstep(.2, .6, m)), uGhost));
#else
  gl_FragColor = fin(c, 1.);
#endif
}`;
  const [paper, open] = [0, 1].map(o => { const m = LK.show(set, new THREE.Mesh(sg), soft => LK.mat(set, PAPER_V, PAPER_F, Object.assign({}, U), { side: THREE.DoubleSide, cover: !!o, defines: Object.assign(o ? { OPEN: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) })); m.name = o ? 'paper, open' : 'paper'; return m; });
  // ----------------------------------------------------------- the threads ----
  const inner = [], outer = []; for (let e = 0; e < net.m; e++) { const a = net.edges[2 * e], b = net.edges[2 * e + 1]; (code[a] === code[b] ? inner : outer).push(a, b, r(), code[a] === code[b] ? 0 : QW.folds(code[a], code[b])); }
  // the fans: one knot of each neighborhood in turn, each fan far from the one before (more of them, faster, came as a flicker)
  const FANS = 8, FAN_S = 5.77, fanOf = [0, 6, 1, 7, 2, 4, 3, 5].map(c => { const o = own[c]; let best = o[0], bd = Infinity; for (const i of o) { const d = Math.abs(Math.hypot(P[2 * i], P[2 * i + 1]) - .16 * W); if (d < bd) { bd = d; best = i; } } return best; });
  const THREAD_V = `attribute vec3 position; attribute vec4 iE; uniform float uHalf, uT, uWd, uFanA; varying vec3 vO, vE, vS, vT, vLt; varying vec4 vX; varying vec2 vG; ${LK.GLSL.EYE}${LK.GLSL.ENV}${GP}
void main() {
  float t = position.x, e0, e1, h = .0040 + .010 * iE.z * uLift; vec3 n0, n1, c0, c1;
#ifdef FAN
  int A = int(uFanA + .5), B = int(iE.y + .5);
#else
  int A = int(iE.x + .5), B = int(iE.y + .5);
#endif
  vec3 a = gp(A, .004, n0, e0, c0), b = gp(B, .004, n1, e1, c1), n = normalize(n0 + n1 + 1e-4), d = b - a; float L = length(d), e = min(e0, e1);
#ifdef FAN
  float k = .16 + .10 * iE.z;
#elif defined(OUT)
  vec3 m0, m1, C0 = gc(A, m0), C1 = gc(B, m1); float D = length(C1 - C0), z2 = fract(iE.z * 17.31), up = (D < .7 ? .010 + .016 * iE.z : D < 1. ? .055 + .014 * iE.z : (.24 + .020 * iE.z) * D) * uLift * (1. - e), bun = mix(.955, .72, e), j0 = (z2 - .5) * mix(.034, .05, e);
  vec3 sd = normalize(cross(normalize(C1 - C0 + 1e-5), n)) * j0, g0 = mix(a, mix(C0, C1, mix(.30, .36, e)), bun) + n0 * up + sd, g1 = mix(b, mix(C1, C0, mix(.30, .36, e)), bun) + n1 * up + sd; float k = 0.;
#else
  float k = mix(h / max(L, .02), .0, e);
#endif
#ifdef OUT
  #define WAY(q) (a * (1. - (q)) * (1. - (q)) * (1. - (q)) + g0 * 3. * (q) * (1. - (q)) * (1. - (q)) + g1 * 3. * (q) * (q) * (1. - (q)) + b * (q) * (q) * (q))
#else
  #define WAY(q) (a + d * (q) + n * L * k * 4. * (q) * (1. - (q)))
#endif
  vec3 p = WAY(t), p1 = WAY(t + .02);
#ifndef OUT
#ifndef FAN
  if (e > 0.) { float R = ${MAP_R} * (.86 + .20 * iE.z); vec3 q = p - c0, q1 = p1 - c0; float l = length(q) + 1e-5, l1 = length(q1) + 1e-5; p = c0 + q / l * mix(l, R, e * .92 * (1. - pow(abs(2. * t - 1.), 6.))); p1 = c0 + q1 / l1 * mix(l1, R, e * .92 * (1. - pow(abs(2. * t - .96), 6.))); }
#endif
#endif
  vE = eyeOf(modelViewMatrix); vec4 mv = modelViewMatrix * vec4(p, 1.); vec3 T = normalize(p1 - p), S = normalize(cross(T, vE - p)); float sc = length(modelViewMatrix[0].xyz), px = -mv.z / (uHalf * projectionMatrix[1][1] * sc), w = uWd * (.8 + .4 * iE.z), ww = max(w, px * .80);
  vO = p + S * position.y * ww; vS = S; vT = T; vX = vec4(position.y, w / ww, t * L, t); vG = vec2(w / px, fract(iE.z * 53.7 + iE.x * .37)); vLt = vec3(0.);
#ifndef FAN
  { vec3 V = normalize(vE - p), F = normalize(cross(S, T)); if (dot(F, V) < 0.) F = -F; vLt = max(shade(HUE, 1., mix(.62, .20, smoothstep(1.2, 4., vG.x)), F, V, .85, .8, 1., vec3(0.), 0.), HUE * .075); }
#endif
  gl_Position = projectionMatrix * modelViewMatrix * vec4(vO, 1.);
}`;
  const HAZE = '.18', THREAD_F = `uniform float uA, uIn, uOut, uFanT; varying vec3 vO, vE, vS, vT, vLt; varying vec4 vX; varying vec2 vG; ${LK.GLSL.FIN}${LK.GLSL.ENV}${WALK}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
#ifdef FAN
  float fr = uFanT, on = smoothstep(0., .14, fr) * (1. - smoothstep(.70, 1., fr)); float lit = on * uA * vX.y * smoothstep(fr * 1.9, fr * 1.9 - .3, vX.w); gl_FragColor = vec4(vec3(1., .62, .26) * .30 * lit, 0.);
#ifdef DEEP
  if (lit < .06) discard;
#endif
#else
#ifdef OUT
  float dm = uOut;
#else
  float dm = uIn;
#endif
  vec3 c = vLt, gl = walkers(vO); if (vG.x > 2.6) { vec3 V = normalize(vE - vO), F = normalize(cross(vS, vT)); if (dot(F, V) < 0.) F = -F; float x = clamp(vX.x, -1., 1.) * smoothstep(2.6, 4.2, vG.x), tw = sin(vX.z * 420. + x * 1.5), near = clamp(vG.x * .5 - 1.3, 0., 1.); vec3 N = normalize(vS * x + F * sqrt(max(1. - x * x, 0.)) + vT * tw * .42 * near); c = max(shade(HUE, 1., mix(.62, .20, smoothstep(1.2, 4., vG.x)), N, V, .85 - .15 * tw * near, .8, 1., vec3(0.), 0.), HUE * .075); }
  c += HUE * gl * 3.2;
  // finer than a pixel, a thread covers a part of it (alpha to coverage), so far away the threads are a haze, not a black mat; each its own share of the steps, and as they fade in or out they come and go one by one
  float al = mix(${HAZE}, 1., vX.y) * mix(dm, 1., clamp((gl.x + gl.z) * 2., 0., 1.)); if (al < .018 + .06 * vG.y) discard; gl_FragColor = fin(c, clamp(al + (vG.y - .5) * min(.25, al) * step(al, .9), 0., 1.));
#endif
}`;
  const strand = (arr, seg, def, wd, name) => {
    const g = new THREE.InstancedBufferGeometry(), q = [], ii = []; for (let i = 0; i <= seg; i++) q.push(i / seg, -1, 0, i / seg, 1, 0); for (let i = 0; i < seg; i++) { const a = 2 * i; ii.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q), 3)); g.setAttribute('iE', new THREE.InstancedBufferAttribute(new Float32Array(arr), 4)); g.setIndex(ii); g.instanceCount = arr.length / 4;
    const m = LK.show(set, new THREE.Mesh(g), soft => { const M = LK.mat(set, THREAD_V.replace('attribute vec3 position; ', ''), THREAD_F, Object.assign({ uWd: { value: wd } }, U), { side: THREE.DoubleSide, cover: !def.FAN, defines: Object.assign({ HUE: def.OUT ? 'vec3(.30, .52, .88)' : 'vec3(1., .68, .28)' }, def, soft && !def.FAN ? { DISSOLVE: 1 } : {}) }); if (def.FAN) { M.transparent = true; M.depthWrite = false; M.blending = THREE.CustomBlending; M.blendSrc = THREE.OneFactor; M.blendDst = THREE.OneFactor; } return M; }); m.name = name; return m;
  };
  const tIn = strand(inner, 6, {}, .00125, 'threads inside'), tOut = strand(outer, 20, { OUT: 1 }, .00062, 'threads between'), all = []; for (let i = 0; i < n; i++) all.push(0, i, r(), 0); const fan = strand(all, 16, { FAN: 1 }, .0011, 'pairs'); fan.renderOrder = 5;
  // on the page the lens goes by depth, and light leaves none: past the map's edge the threads came out blurred like the dark behind. So their depth is drawn after them
  const fanM = LK.mat(set, THREAD_V.replace('attribute vec3 position; ', ''), THREAD_F, Object.assign({ uWd: { value: .0011 } }, U), { side: THREE.DoubleSide, defines: { FAN: 1, DEEP: 1, HUE: 'vec3(1.)' } }), fanD = new THREE.Mesh(fan.geometry, fanM); fanM.transparent = true; fanM.colorWrite = false; fanD.renderOrder = 6; fanD.frustumCulled = false; fanD.visible = false; fanD.name = 'pairs, depth'; set.group.add(fanD);
  // ------------------------------------------------------------- the knots ----
  const kg = new THREE.BufferGeometry(), ki = new Float32Array(3 * n); for (let i = 0; i < n; i++) ki.set([i, net.deg[i], r()], 3 * i); kg.setAttribute('position', new THREE.BufferAttribute(ki, 3)); kg.setDrawRange(0, n);
  const KNOT_V = `uniform float uHalf; varying vec3 vO, vE; varying vec2 vS; ${LK.GLSL.EYE}${GP}
void main() { vec3 nr, c; float e, R = (.0062 + .00016 * position.y) * mix(.46, 1., clamp((uLift - .15) / .85, 0., 1.)); vec3 p = gp(int(position.x + .5), R * .8, nr, e, c); vO = p; vE = eyeOf(modelViewMatrix); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float px = 2. * R * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.6, 700.); gl_PointSize = s + 1.6; vS = vec2(s + 1.6, R); }`;
  const KNOT_F = `uniform mat4 modelViewMatrix; uniform float uA; varying vec3 vO, vE; varying vec2 vS; ${LK.GLSL.FIN}${LK.GLSL.ENV}${WALK}
void main() {
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec2 q = gl_PointCoord * 2. - 1.; q.y = -q.y; float a = clamp(vS.x * .5 * (1. - length(q)), 0., 1.); if (a < .02) discard; q *= vS.x / (vS.x - 1.); vec3 N = normalize(transpose(mat3(modelViewMatrix)) * vec3(q, sqrt(max(1. - dot(q, q), 0.)))), V = normalize(vE - vO);
  vec3 c = shade(vec3(.70, .66, .60), 0., .12, N, V, .75 + .25 * N.y, .8, 1., vec3(0.), 0.) + vec3(.10, .05, .09) * pow(1. - max(dot(N, V), 0.), 2.); c += walkers(vO) * 1.8; gl_FragColor = fin(c, a);
}`;
  const knots = new THREE.Points(kg, LK.mat(set, KNOT_V, KNOT_F, Object.assign({}, U), { cover: true })); knots.frustumCulled = false; knots.name = 'knots'; set.group.add(knots);
  // ----------------------------------------------------------- the walkers ----
  // two real walks on the network, a step every half second, each along a thread picked by lot
  const STEP = .5, NS = 160, walk = seed => { const q = QMATH.rng(seed), o = [Math.floor(q() * n)]; while (o.length < NS) { const i = o[o.length - 1]; o.push(net.adj[net.off[i] + Math.floor(q() * (net.off[i + 1] - net.off[i]))]); } return o; }, routes = [walk(40), walk(77)], TR = 100;
  const q0 = LK.V3([0, 0, 0]), q1 = LK.V3([0, 0, 0]), nz = LK.V3([0, 0, 0]), c0 = LK.V3([0, 0, 0]), c1 = LK.V3([0, 0, 0]), g0 = LK.V3([0, 0, 0]), g1 = LK.V3([0, 0, 0]); const spot = (i, o) => { o.set(P[2 * i], P[2 * i + 1], .010).applyMatrix4(pan[code[i]]); return o; };
  function on(w, t, o) { const s = clamp(t / STEP, 0, NS - 1.01), k = Math.floor(s), f = sm((s - k) * 1.15), a = routes[w][k], b = routes[w][k + 1]; spot(a, q0); spot(b, q1); const A = code[a], B = code[b], m = pan[A].elements, l = q0.distanceTo(q1); nz.set(m[8], m[9], m[10]);
    if (A === B) return o.copy(q0).lerp(q1, f).addScaledVector(nz, l * .03 * 4 * f * (1 - f));
    c0.setFromMatrixPosition(pan[A]); c1.setFromMatrixPosition(pan[B]); const D = c0.distanceTo(c1), up = D < .7 ? .026 : D < 1 ? .07 : .26 * D, g = 1 - f; g0.copy(c0).lerp(c1, .30).lerp(q0, .045).addScaledVector(nz, up); const e = pan[B].elements; g1.copy(c1).lerp(c0, .30).lerp(q1, .045); g1.x += e[8] * up; g1.y += e[9] * up; g1.z += e[10] * up;
    return o.set(0, 0, 0).addScaledVector(q0, g * g * g).addScaledVector(g0, 3 * f * g * g).addScaledVector(g1, 3 * f * f * g).addScaledVector(q1, f * f * f); }
  const lg = new THREE.BufferGeometry(), lp = new Float32Array(3 * 2 * TR), lw = new Float32Array(2 * 2 * TR); for (let i = 0; i < 2 * TR; i++) { lw[2 * i] = 1 - (i % TR) / TR; lw[2 * i + 1] = i < TR ? 0 : 1; } lg.setAttribute('position', new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage)); lg.setAttribute('aW', new THREE.BufferAttribute(lw, 2)); lg.setDrawRange(0, 2 * TR);
  const lights = LK.show(set, new THREE.Points(lg), () => { const m = LK.mat(set, `attribute vec2 aW; uniform float uHalf, uA; uniform vec4 uW[2]; varying vec4 vC; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float hd = step(.999, aW.x), R = mix(.019 * aW.x, .058, hd); gl_PointSize = clamp(2. * R * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), 1.5, 400.); vC = vec4(aW.y < .5 ? vec3(1., .42, .10) : vec3(.14, .58, 1.), hd); vC.rgb *= uA * (aW.y < .5 ? uW[0].w : uW[1].w) * mix(.36 * aW.x * aW.x, 1.15, hd); }`,
    'varying vec4 vC; uniform float uFin; void main() { float d = length(gl_PointCoord * 2. - 1.); if (d > 1.) discard; float k = mix(1. - smoothstep(.2, 1., d), exp(-d * d * 7.) * .9 + (1. - smoothstep(.24, .34, d)) * 2.2, vC.a); vec3 c = vC.rgb * k + vC.a * vec3(1.6) * (1. - smoothstep(.10, .30, d)) * step(.01, vC.r + vC.b); gl_FragColor = vec4(uFin > .5 ? min(c, vec3(1.)) : c * 2.2, 0.); }', U); m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; return m; }); lights.renderOrder = 6; lights.name = 'walkers';
  const wp = LK.V3([0, 0, 0]);
  // how many of the steps that could be taken stay inside a neighborhood
  const stay = inner.length / 4 / net.m;
  return Object.assign(set, {
    params: { map_a: 0, map_f1: 0, map_f2: 0, map_f3: 0, map_roll: 0, map_ball: 0, map_up: 0, map_num: 0, map_mark: 0, map_gap: 0, map_walk: 0, map_fan: 0, map_in: 1, map_out: 1, map_walkA: 1 }, stay, lens: 1,
    update(S) {
      pose(S.map_f1, S.map_f2, S.map_f3, S.map_roll, S.map_up, S.map_gap); const gap = sm(S.map_gap); U.uGhost.value = gap; U.uBall.value = S.map_ball; const fo = Math.max(S.map_f1, S.map_f2 * .98); U.uLift.value = 1 - (.85 - .45 * gap) * sm(fo * 1.4 - .4); U.uFold.value = Math.min(1, set.creased || 0) > 0 || fo > 0 || S.map_num > 0 ? 1 : 0; U.uIn.value = S.map_in; U.uOut.value = S.map_out * Math.max(1 - sm(S.map_f1 * 3.2 - 2.1), .55 * gap); U.uDig.value = S.map_num; const mk = S.map_mark; U.uMk.value.set(clamp(1 - Math.abs(mk - 1), 0, 1), clamp(1 - Math.abs(mk - 2), 0, 1), clamp(1 - Math.abs(mk - 3), 0, 1)); const fk = S.map_fan * FANS / FAN_S, fi = Math.min(FANS - 1, Math.floor(fk)); U.uFanA.value = fanOf[fi]; U.uFanT.value = clamp(fk - fi, 0, 1); fan.visible = S.map_fan > 0; fanD.visible = fan.visible && fanM.uniforms.uFin.value < .5; const op = S.map_ball > 0 || gap > 0; paper.visible = !op; open.visible = op && S.map_ball < .999;
      const t = S.map_walk, w = t > 0 ? S.map_walkA * Math.min(1, t * 2) : 0; lights.visible = w > .002; for (let i = 0; i < 2; i++) { if (w > .002) { for (let k = 0; k < TR; k++) { on(i, Math.max(0, t - k * .016), wp); wp.toArray(lp, 3 * (i * TR + k)); if (!k) U.uW.value[i].set(wp.x, wp.y, wp.z, w); } } else U.uW.value[i].w = 0; } if (w > .002) lg.attributes.position.needsUpdate = true;
    },
    anchors: { middle: [0, .1, 0], left: [-.9, .3, 0], right: [.9, .3, 0], w0: () => { const v = U.uW.value[0]; return [v.x, v.y + .03, v.z]; }, w1: () => { const v = U.uW.value[1]; return [v.x, v.y + .03, v.z]; }, top: [0, .62, -.3] },
    cam: { default: [-8, 30, 3.25, 0, -.03, 0], near: [-52, 17, 1.9, -.40, 0, .05], close: [-22, 13, 1.1, -.50, .05, .10], fold: [-20, 26, 3.0, 0, 0, 0], packet: [-24, 26, 2.0, 0, 0, 0], tube: [-24, 14, 3.1, 0, 0, 0], cube: [-28, 16, 3.9, 0, 0, 0], over: [0, 56, 3.1, 0, -.05, 0], read: [-8, 38, 3.45, 0, -.05, 0], stack: [-30, 9, 2.75, 0, 0, 0], valley: [-20, 7, 1.45, -.2, .10, .2], bridge: [-34, 10, 1.1, .1, .10, .15], far: [34, 9, 1.5, .3, .10, .1], hills: [0, 7, 1.95, 0, .13, 0] },
    controls: [{ key: 'fold', label: 'Fold', options: [['0', 'Open'], ['1', 'Once'], ['2', 'Twice'], ['3', 'Three times'], ['roll', 'Rolled up'], ['ball', 'A cube']] }, { key: 'show', label: 'Threads', options: [['all', 'All'], ['in', 'Inside'], ['out', 'Between']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['near', 'Near'], ['over', 'From above']] }],
    explore(c) { const f = c.fold; return { map_f1: +(f > 0), map_f2: +(f > 1), map_f3: +(f > 2), map_roll: +(f === 'roll' || f === 'ball'), map_ball: +(f === 'ball'), map_up: +(f === 'roll' || f === 'ball'), map_num: 3, map_in: c.show === 'out' ? .12 : 1, map_out: c.show === 'in' ? .05 : 1 }; },
    api: () => ({ stay, inside: inner.length / 4, spot }),
  });
};
