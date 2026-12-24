// table: a breakfast before sunrise, after the breakfast pieces of Haarlem (src/SPEC.md, section 4; notes/table.md). Its shapes, its colours and its light are worked out by src/models/table_*.py:
// the light that falls on each spot is baked for four lamps, one grey picture each (the sky in the windows before sunrise; the candle; the sky at sunrise with what the sun sends round the room; the sun
// itself), and mixed here; what shines, and so changes as you move, is worked out in every pixel from the same two windows. The glass of water is looked through ray by ray. Smoke and steam are sheets carried by a flow
// that was worked out beforehand. Nothing here knows of a clock but update().
SETS.table = K => {
  const { THREE } = K, set = K.newSet('table'), f = FX.of(set), C = EXPO.colours, J = EXPO.join, M = Object.assign({}, MODELS.meta('table')), v = (...a) => ({ value: a.length === 1 ? a[0] : new THREE[`Vector${a.length}`](...a) }), g3 = a => `vec3(${a.map(x => (+x).toFixed(5)).join(', ')})`, n1 = x => (+x).toFixed(5);
  const st = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), mix = (a, b, x) => a + (b - a) * x, span = (x, a, b) => st((x - a) / (b - a)), unease = y => (y <= 0 ? 0 : y >= 1 ? 1 : .5 - Math.sin(Math.asin(1 - 2 * y) / 3));   // (a ramp is eased; what goes by its own clock wants the even time back)
  const { PW, HW, HH, BAR, STILE, WALL, T: TOP } = M, UW = [Math.cos(M.TH), 0, -Math.sin(M.TH)], NW = [Math.sin(M.TH), 0, Math.cos(M.TH)], SUN = M.SUN, win = (a, b, c) => [PW[0] + a * UW[0] + c * NW[0], PW[1] + b, PW[2] + a * UW[2] + c * NW[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, FU = unit(cross([0, 1, 0], M.FN)), FV = cross(M.FN, FU);
  const { view: SV, at: SA } = J.sun, el0 = SV[1] * Math.PI / 180, seat = [SV[3], SV[4] + SV[2] * Math.sin(el0), SV[5] + SV[2] * Math.cos(el0)], SD = unit(SA.map((x, k) => x - seat[k]));   // (SD: where the sun is seen, from where you sit as the globe's sunrise becomes the window's)
  M.smoke = M.smoke || M.steam; const TOPL = M.top, AGE = (M.smoke[1] - 1) * M.smoke[4], SMT = (M.smoke[0] - 1) * M.smoke[3] + AGE, WISP = [null, [1.0, .93, .62], [.80, .86, 1.0]];
  // -------------------------------------------------------------- the light, as every material here reads it --
  const pic = (n, o) => { const t = MODELS.tex('table', n, o); if (n === 'view' || n[0] === 't') t.format = THREE.RGFormat; else if (n !== 'paint' && n !== 'viewc') t.format = THREE.RedFormat; return v(t); };
  const uns = { uDawn: pic('dawn'), uSkyL: pic('sky'), uBounce: pic('bounce'), uCandle: pic('candle'), uStoL: pic('stove'), uSunL: pic('sun'), uCD: v(0, 0, 0), uCS: v(0, 0, 0), uCB: v(0, 0, 0), uCC: v(0, 0, 0), uCW: v(0, 0, 0), uCU: v(0, 0, 0), uWinC: v(0, 0, 0), uRevC: v(0, 0, 0), uFilC: v(0, 0, 0), uRoomC: v(0, 0, 0), uRise: v(0), uExp: v(1), uEmber: v(0), uMol: { value: [0, 1, 2].map(() => new THREE.Vector4()) } };
  const LIT = `
uniform sampler2D uDawn, uSkyL, uBounce, uCandle, uStoL, uSunL; uniform vec3 uCD, uCS, uCB, uCC, uCW, uCU, uWinC, uRevC, uFilC, uRoomC; uniform float uRise, uExp, uEmber; uniform highp sampler2DArray uGrain;
const vec3 PW = ${g3(PW)}, UW = ${g3(UW)}, NW = ${g3(NW)}, SUN = ${g3(SUN)}, FP = ${g3(M.FP)}, FN = ${g3(M.FN)}, FU = ${g3(FU)}, FV = ${g3(FV)};
float sq(float x) { return x * x; }
// all the light that falls on a place of the chart; sun: the sun's own, apart
float gSoft = 1.0, gWarm = 1.0, gPale = 0.0;   // gPale: linen takes less of the stove's orange, or its folds look spilt on
// (the wall's own share of the candle and the stove: it goes into the dark towards the right, as if a cupboard stood there)
vec3 wLit(vec2 uv, vec3 td, vec3 tr, out float sun, float lod) {
  vec3 L = vec3(0.0); sun = 0.0;
  if (uRise < 0.999) L += uCD * td * sq(textureLod(uDawn, uv, lod).r);
  if (uRise > 0.001) { L += uCS * td * sq(textureLod(uSkyL, uv, lod).r) + uCB * tr * sq(textureLod(uBounce, uv, max(lod - 1.0, 0.0)).r); sun = sq(textureLod(uSunL, uv, lod + gSoft).r); }
  if (uCC.r > 0.0) L += uCC * gWarm * sq(textureLod(uCandle, uv, max(lod - 1.0, 0.0)).r);
  L += mix(uCW, vec3(0.80, 0.70, 0.58) * uCW.r * 0.42, gPale) * gWarm * sq(textureLod(uStoL, uv, max(lod - 1.0, 0.0)).r);
  return L;
}
float wBox(float x, float h, float s) { return smoothstep(-s, s, x + h) - smoothstep(-s, s, x - h); }
// what a polished thing sees of the room from p along r, blurred by sp (a tangent)
vec3 wEnv(vec3 p, vec3 r, float sp) {
  vec3 e = uRoomC * (0.55 + 0.45 * r.y); float n = -dot(r, NW);
  if (n > 0.02) { float t = dot(p - PW, NW) / n; vec3 h = p + r * t - PW; float u = dot(h, UW), w = h.y, s = 0.004 + t * sp, a = wBox(u, ${n1(HW)}, s) * wBox(w, ${n1(HH)}, s), b = min(wBox(u, ${n1(BAR)}, s) + wBox(w, ${n1(BAR)}, s), 1.0), c = wBox(u, ${n1(HW + .10)}, s + 0.04) * wBox(w, ${n1(HH + .08)}, s + 0.04); e += (uWinC * (a * (1.0 - b)) * (0.75 + 0.5 * w) + uRevC * max(c - a, 0.0)) * smoothstep(0.0, 0.06 + 2.2 * sp, n); }
  { vec3 q = vec3(2.35, -0.12, 1.45) - p; e += uCW * (0.9 * exp2((dot(q, r) / length(q) - 1.0) / (0.010 + 0.5 * sp * sp)) / (1.0 + 30.0 * sp * sp)); }   // (the stove)
  n = -dot(r, FN);
  if (n > 0.02) { float t = dot(p - FP, FN) / n; if (t > 0.0) { vec3 h = p + r * t - FP; float s = 0.05 + t * sp; e += uFilC * (wBox(dot(h, FU), ${n1(M.FS[0] / 2)}, s) * wBox(dot(h, FV), ${n1(M.FS[1] / 2)}, s)); } }
  return e;
}
const mat3 CLO = mat3(${[0, 1, 2].map(c => [M.cloth[0][c], M.cloth[1][c], 0].map(n1).join(', ')).join(', ')}), WOO = mat3(${[0, 1, 2].map(c => [M.wood[0][c], M.wood[1][c], 0].map(n1).join(', ')).join(', ')});
const mat3 WAL = mat3(${[0, 1, 2].map(c => [M.wall[0][c], M.wall[1][c], 0].map(n1).join(', ')).join(', ')}); const vec4 WAR = vec4(${M.wallR.map(n1).join(', ')});
bool wIn(vec2 u, vec4 r) { return u.x > r.x && u.y > r.y && u.x < r.z && u.y < r.w; }
// the table as seen in something: from p along r (downwards)
vec4 wTable(vec3 p, vec3 r, float sp) {
  float t = (${n1(TOP)} - p.y) / min(r.y, -1e-3); vec3 h = p + r * max(t, 0.0); float lod = clamp(log2(max(t * sp * 900.0, 1.0)), 0.0, 6.0), sun;
  vec2 u = (CLO * vec3(h.x, h.z, 1.0)).xy; if (wIn(u, vec4(${M.clothR.map(n1).join(', ')}))) { vec3 L = wLit(u, vec3(1.0), vec3(1.3, 0.95, 0.7), sun, lod); return vec4((L + uCU * sun) * vec3(0.78, 0.73, 0.63), t); }
  u = (WOO * vec3(h.x, h.z, 1.0)).xy; if (wIn(u, vec4(${M.woodR.map(n1).join(', ')}))) { vec3 L = wLit(u, vec3(1.0), vec3(1.3, 0.95, 0.7), sun, lod); return vec4((L + uCU * sun) * vec3(0.075, 0.036, 0.017), t); }
  return vec4(uRoomC * 0.12, 40.0);
}
uniform vec4 uMol[3]; const vec3 MOC[3] = vec3[3](vec3(0.42, 0.45, 0.52), vec3(0.62, 0.50, 0.07), vec3(0.66, 0.27, 0.06));
float wShade(vec3 p) { float k = 1.0; vec3 l = normalize(FP - p); for (int i = 0; i < 3; i++) { float r = uMol[i].w; if (r > 0.0) { vec3 o = uMol[i].xyz - p; float a = max(dot(o, l), 0.0), s = r + 0.17 * a; k *= 1.0 - 0.62 * r * r / (s * s) * exp(-1.5 * (dot(o, o) - a * a) / (s * s)) * step(1e-4, a); } } return k; }
vec3 wMol(vec3 e, vec3 p, vec3 d, float sp) { for (int i = 0; i < 3; i++) { float r = uMol[i].w; if (r > 0.0) { vec3 o = uMol[i].xyz - p; float a = dot(o, d), s = r * 0.8 + sp * a; if (a > 0.0) e = mix(e, MOC[i] * (0.5 * (uFilC + uCW) + 0.3 * uRevC), 0.75 * r * r / (s * s) * smoothstep(1.25, 0.6, length(o - d * a) / s)); } } return e; }
float wDust(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }
`;
  // -------------------------------------------------------------- everything that stands still, one mesh --
  const geo = MODELS.geo('table', 'still'), nv = geo.attributes.position.count, put = (n, a, w) => geo.setAttribute(n, new THREE.BufferAttribute(a, w, true)); put('aUv2', MODELS.arr('table', 'uv2'), 2); put('aTd', MODELS.arr('table', 'td'), 4); put('aTr', MODELS.arr('table', 'tr'), 4);
  const still = new THREE.Mesh(geo, FX.solid(set, { geo, uv: true, uniforms: Object.assign({ uPaint: pic('paint') }, uns), head: `
#ifdef attribute
attribute vec2 aUv2; attribute vec4 aTd, aTr, aKind;
#endif
varying vec2 vUv2; varying vec3 vTd, vTr; flat varying vec4 vKi; flat varying float vGr;`,
    last: 'vUv2 = aUv2; vTd = aTd.rgb * 2.0; vTr = aTr.rgb * 2.0; vKi = vec4(aKind.x, exp2(aKind.y / 16.0), aKind.z / 255.0, aKind.w); vGr = aTr.a; vOn *= aTd.a;',
    fhead: 'uniform sampler2D uPaint;' + LIT, body: `{
  vec3 Ng = normalize(vN), N = Ng; float ki = vKi.w, metal = vBake.x, coat = vBake.y, rough = vCol.a, sun;
  if (ki > 16.5) {   // old boards that run up to the wall, each its own tone, dark between them, worn a little bright where feet go; they go off into the dark all round. With the room itself in sight there is only the table's shadow
    float u = dot(vP - PW, UW), w = dot(vP - PW, NW), k = smoothstep(1.0, 0.42, length(vec2((u - 0.60) / 1.75, (w - 0.85) / 2.05))) * vOn;
    if (uAR > 0.5) { vec2 q = abs(vP.xz - vec2(0.02, 0.0)) - vec2(1.0, 0.42); float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0), l = length(abs(vP.xz - vec2(0.02, 0.0)) - vec2(1.025, 0.425)); gl_FragColor = vec4(0.0, 0.0, 0.0, (0.42 * smoothstep(0.55, -0.35, d) + 0.40 * exp(-l * l * 260.0)) * k); return; }
    float x = u / 0.43 + 0.5, i = floor(x), f = abs(fract(x) - 0.5) * 0.43, h = fract(sin(i * 127.1 + 3.0) * 43758.5453), e = 0.7 * fwidth(u) + 0.0006, z = w / 3.1 + h * 7.0, j = floor(z); h = fract(h * 13.7 + 0.618 * j); float g1 = min(0.215 - f, abs(fract(z) - 0.5) < 0.499 ? min(fract(z), 1.0 - fract(z)) * 3.1 : 0.0), seam = smoothstep(0.0045 + e, 0.0015, g1);
    vec4 a = texture(uGrain, vec3(w * 0.42 + h * 5.0, u * 2.3 + h * 3.0, 1.0)), b = texture(uGrain, vec3(vec2(u, w) * 0.7 + h, 7.0)); float wear = smoothstep(0.3, 0.8, b.z); vec3 al = mix(vec3(0.088, 0.056, 0.034), vec3(0.150, 0.108, 0.072), 0.55 * h + 0.45 * wear) * (0.55 + 0.9 * a.z) * (1.0 - 0.88 * seam);
    vec3 L = wLit(vUv, vTd, vTr, sun, 0.0), n = normalize(vec3((a.x - 0.5) * 0.10, 1.0, (a.y - 0.5) * 0.10)), R = reflect(-V, n); float fr = 0.03 + 0.55 * pow(1.0 - max(V.y, 0.0), 5.0); vec3 c = al * (L + uCU * sun) * 1.6 + wEnv(vP, R, 0.30) * fr * (1.0 - 0.8 * seam) * smoothstep(0.0, 0.10, dot(L, vec3(0.33)) / uExp);
    vec3 o = fxFin(mix(vBk, c * uGain.w, k)); if (uFin > 0.5) o += wDust(gl_FragCoord.xy) / 255.0; gl_FragColor = vec4(o, 1.0); return; }
  vec3 pt = texture2D(uPaint, vUv2).rgb, al = vCol.rgb * pt * pt; vec4 g = texture(uGrain, vec3(vUv * vKi.y, vKi.x));
  { vec3 px = dFdx(vP), py = dFdy(vP); vec2 ux = dFdx(vUv), uy = dFdy(vUv); float d = ux.x * uy.y - ux.y * uy.x; vec3 a = px * uy.y - py * ux.y, b = py * ux.x - px * uy.x; float s = d < 0.0 ? -1.0 : 1.0, la = length(a), lb = length(b); if (la > 1e-12 && lb > 1e-12) N = normalize(N - (a / la * (g.x - 0.5) + b / lb * (g.y - 0.5)) * (s * (ki > 14.5 ? 0.6 : 2.0) * vKi.z)); }
  if (ki > 1.5 && ki < 2.5) { float s1 = texture(uGrain, vec3(vUv * vec2(7.0, 410.0), 2.0)).z, s2 = texture(uGrain, vec3(vUv.yx * vec2(9.0, 530.0) + 0.37, 2.0)).z; N = normalize(mix(Ng, N, 0.30 + 0.5 * abs(s1 + s2 - 1.0))); al *= 1.0 + 0.13 * (s1 + s2 - 1.0); gPale = 1.0; }   // (linen: each thread thicker here, thinner there)
  if (ki > 6.5 && ki < 7.5) { vec2 q = vUv * 170.0, i = floor(q), h = fract(sin(vec2(dot(i, vec2(127.1, 311.7)), dot(i, vec2(269.5, 183.3)))) * 43758.5453); float r = 0.05 + 0.12 * h.x * h.y, w = 0.7 * length(fwidth(q)); al *= 1.0 - 0.55 * step(0.68, fract(h.x * 13.7 + h.y * 5.3)) * smoothstep(r + w + 0.02, r - w, length(fract(q) - 0.2 - 0.6 * h)) * smoothstep(0.9, 0.3, w); }   // (iron specks in the glaze)
  al *= 1.0 + vGr * 2.0 * (g.z - 0.5); rough = clamp(rough + 0.5 * vKi.z * (g.w - 0.5), 0.03, 1.0);
  float ld = textureQueryLodFix(vUv); if (ki > 3.5 && ki < 4.5) gSoft = max(3.2 - ld, 1.0);   // (the low sun makes every pore of the toast a crater)
  if (ki > 13.5 && ki < 14.5) al *= mix(0.42, 1.0, smoothstep(0.003, 0.016, dot(vP - PW, NW)));   // (the bars' edges next to the glass: old dirt, not a bright line)
  if (ki > 14.5 && ki < 15.5) { float w = dot(vP - PW, UW); gWarm = w > 0.33 ? 1.0 - 0.96 * smoothstep(0.35, 1.42, w) : 1.0; }
  vec3 L = wLit(vUv, vTd, vTr, sun, ld); float open = smoothstep(0.0, 0.05, dot(L, vec3(0.3, 0.55, 0.15)) / uExp); L *= wShade(vP);
  vec3 toW = normalize(PW + NW * 0.05 - vP); L *= max(1.0 + 1.3 * dot(N - Ng, mix(toW, normalize(FP - vP), 0.35)), 0.2);
  float ns = max(dot(N, -SUN), 0.0) / max(dot(Ng, -SUN), 0.12); vec3 S = uCU * sun, c;
  if (ki > 9.5 && ki < 10.5) { float d = distance(vP, ${g3(M.wick)}); L += uCC * (0.55 * exp(-d * 13.0)) * vec3(1.0, 0.72, 0.42); }   // (the flame lights the wax it stands on from within)
  if (ki > 3.5 && ki < 4.5) ns = mix(1.0, ns, 0.45); c = al * (1.0 - metal) * (L + S * min(ns, 1.6));
  if (vBake.z > 0.0) c += al * al * vBake.z * (0.35 * uWinC * max(dot(-toW, N) * 0.5 + 0.5, 0.0) * open * 0.12);
  if (ki < 14.5 || ki > 15.5) {   // what shines
  float nk = clamp(dot(N, V), 0.02, 1.0), sp = 0.012 + 0.75 * rough * rough; vec3 R = reflect(-V, N); vec4 q = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04); float fk = min(q.x * q.x, exp2(-9.28 * nk)) * q.x + q.y; vec2 ab = vec2(-1.04, 1.04) * fk + q.zw;
  vec3 F0 = mix(vec3(0.04), al, metal), E = wEnv(vP + N * 0.002, R, sp);
  if (metal > 0.5) E = mix(E, mix(vec3(dot(L, vec3(0.3, 0.55, 0.15))), L, 0.45) * 1.35 + S * 0.8, smoothstep(0.18, 0.55, rough) * 0.75);   // (dull metal looks all round: the light that falls on it, more than any one thing)
  if (metal > 0.5 || coat > 0.35) {
    if (R.y < 0.0 && vP.y > ${n1(TOP + .004)}) { vec4 t = wTable(vP, R, sp); E = mix(E, t.rgb, smoothstep(0.0, 0.10 + sp, -R.y)); }
    if (ki > 2.5 && ki < 3.5) { vec3 o = ${g3(M.lemon)} - vP; float al2 = dot(o, R), d = length(o - R * al2), k = al2 > 0.0 ? smoothstep(0.100 + al2 * sp, 0.085 - al2 * sp * 0.6, d) : 0.0; E = mix(E, vec3(0.62, 0.40, 0.05) * (uCD * 0.10 + uCS * 0.13 + uCC * 0.03) * (0.55 + 0.9 * max(-R.x, 0.0)), k); }
  }
  if (rough < 0.40) E = wMol(E, vP, R, sp);
  float occ = mix(0.16, 1.0, open); c += E * (F0 * ab.x + ab.y) * occ;
  if (coat > 0.0) { float e = 1.0 - nk, fr = 0.04 + 0.96 * e * e * e * e * e; vec3 Rg = reflect(-V, Ng); c = c * (1.0 - fr * coat) + wEnv(vP + Ng * 0.002, Rg, 0.02) * (fr * coat * occ); }
  { vec3 H = normalize(V - SUN); float a = max(rough * rough, 0.004), nh = max(dot(N, H), 0.0), d = nh * nh * (a * a - 1.0) + 1.0; c += S * (F0 * min(a * a / (d * d) * 0.25, 60.0) * 0.35); }
  if (uCC.r > 0.0) { vec3 l = ${g3([M.wick[0] + .004, M.wick[1] + .03, M.wick[2]])} - vP; float d2 = dot(l, l); l /= sqrt(d2); vec3 H = normalize(V + l); float a = max(rough * rough, 0.006), nh = max(dot(N, H), 0.0), d = nh * nh * (a * a - 1.0) + 1.0; c += uCC * (F0 + 0.02) * (min(a * a / (d * d), 90.0) * 0.012 / (d2 + 0.02) * max(dot(N, l), 0.0) * open); }
  }
  if (ki > 10.5 && ki < 11.5) { float d = distance(vP, ${g3(M.wick)}); c += vec3(2.6, 0.55, 0.09) * uEmber * smoothstep(0.020, 0.002, d) * (0.7 + 0.6 * g.z); }
  c *= uGain.w; vec3 o = fxFin(mix(vBk, c, vOn)); if (uFin > 0.5) o += wDust(gl_FragCoord.xy) / 255.0;
  gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(o, 1.0); return;
}`.replace('textureQueryLodFix(vUv)', 'max(0.0, 0.5 * log2(max(dot(dFdx(vUv), dFdx(vUv)), dot(dFdy(vUv), dFdy(vUv))) * 1048576.0))') }));
  still.name = 'table'; still.frustumCulled = false; set.group.add(still);
  // -------------------------------------------------------------- outside: a hillside before and at sunrise, as far off as it looks (it is found by the way you look, not by where you stand), the sun over it, and a branch near the house --
  const [VX0, VX1, VY0, VY1] = M.view, OUT = `
uniform float uRise, uExp, uHaze, uUp; uniform sampler2D uView, uViewC, uTree, uTreeB; const vec3 SD = ${g3(SD)};
// q: where the look goes through the window; d: its way; lod: how coarse; blur: how far the branch is out of focus; uUp: how much of the sun itself is there
vec3 wSky(vec3 q, vec3 d, float lod, float blur) {
  float iz = 1.0 / max(-d.z, 0.05); vec2 g = d.xy * iz, u = (g - vec2(${n1(VX0)}, ${n1(VY0)})) / vec2(${n1(VX1 - VX0)}, ${n1(VY1 - VY0)}), w0 = u; float over = 1.0 - exp(-3.5 * max(max(0.02 - u.x, u.x - 1.0), 0.0)), near = smoothstep(0.76, 0.90, u.y);
  // (seen from further aside than the picture was taken, in a headset, the meadow goes on, folded back, short of the half tree at its left edge, and ever softer, never drawn out into stripes)
  u.x = u.x < 0.02 ? 0.02 + 0.28 * over : u.x > 1.0 ? 1.0 - 0.28 * over : u.x; u = clamp(u, 0.002, 0.998); u.y = min(u.y, 0.90); lod += 6.0 * over; vec2 l = textureLod(uView, u, lod).rg;
  // (and from higher up the look passes its lower edge: from there on the ground is laid out towards the eye, a clean strip of the same grass in perspective, as light or dark as the picture is above it)
  if (near > 0.0) { float z = 1.0 / (w0.y - 0.52), x = (w0.x - 0.5) * z; vec2 k = abs(fract(vec2(x * 1.55, z * 0.62)) * 2.0 - 1.0), s = vec2(0.03 + 0.23 * k.x, 0.658 + 0.05 * k.y);
    vec2 far = textureLod(uView, vec2(clamp(w0.x, 0.06, 0.94), 0.80), 6.0).rg, grass = textureLod(uView, s, max(lod - 1.0, 0.0)).rg / max(textureLod(uView, vec2(0.2, 0.68), 6.0).rg, vec2(0.02)); l = mix(l, far * mix(vec2(1.0), grass, 0.9), near); } float v = clamp(u.y, 0.008, 0.992) * 0.5, sky = smoothstep(0.46, 0.38, u.y) * uRise;
  // (the lit sky is smooth: four soft looks beside one another in place of one sharp one, or the picture's packing shows in it as faint squares)
  if (sky > 0.0) { float s4 = 0.0; for (int i = 0; i < 4; i++) s4 += textureLod(uView, clamp(u + (vec2(i & 1, i >> 1) - 0.5) * vec2(0.017, 0.022), 0.002, 0.998), max(lod, 4.0)).g; l.g = mix(l.g, 0.25 * s4, sky); }
  l *= l;
  vec3 c = mix(textureLod(uViewC, vec2(u.x, v), 0.0).rgb * (l.r * ${n1(3 * M.viewT[0])}), textureLod(uViewC, vec2(u.x, v + 0.5), 0.0).rgb * (l.g * ${n1(3 * M.viewT[1])}), uRise);
  float e = distance(d, SD), w = 0.0105 + 0.0014 * exp2(lod); c += uUp * (vec3(11.0, 7.6, 4.2) * smoothstep(w * 1.12, w * 0.88, e) / (1.0 + 30.0 * w) + vec3(1.5, 0.80, 0.30) * exp(-e * 24.0) + vec3(0.42, 0.20, 0.06) * exp(-e * 6.0));
  g = (q.xy + g * (q.z - ${n1(M.tree[3])}) - vec2(${n1(M.tree[0])}, ${n1(M.tree[1])})) * vec2(${n1(1 / M.tree[2])}, ${n1(-1 / M.tree[2])}); g += vec2(0.0006, 0.0022) * (1.0 - g.x) * vec2(sin(uT * 0.83 + 5.0 * g.y), sin(uT * 0.61 + 3.0 * g.x) + 0.4 * sin(uT * 1.37 + 9.0 * g.x));   // (it stirs a little, more towards its tips)
  if (min(g.x, g.y) > 0.0 && max(g.x, g.y) < 1.0) { vec2 m = mix(textureLod(uTree, g, lod).rg, textureLod(uTreeB, g, max(lod - 1.0, 0.0)).rg, blur); c = mix(c, mix(vec3(0.010, 0.014, 0.019) * (0.6 + m.g), vec3(1.55, 1.25, 0.42) * (m.g * m.g * 1.2) + vec3(0.012, 0.012, 0.014), uRise), m.r * 0.985); }
  return c * uExp;
}`;
  const uSky = { uRise: uns.uRise, uExp: uns.uExp, uHaze: v(1), uUp: v(0), uView: pic('view'), uViewC: pic('viewc'), uTree: pic('tree'), uTreeB: pic('treeb') };
  { const P = [], N = [], U = [], w = HW + .012, h = HH + .012; for (const [a, b] of [[-w, -h], [w, -h], [w, h], [-w, h]]) { P.push(...win(a, b, -.004)); N.push(...NW); U.push(a, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const e = new THREE.Mesh(g, FX.solid(set, { geo: g, uv: true, uniforms: uSky, fhead: OUT + 'uniform highp sampler2DArray uGrain; float wDust(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }', body: `{
  // blown glass: each pane a little askew, long slow waves in it
  vec2 p = vUv, c = step(vec2(0.0), p), r = fract(sin(vec2(dot(c, vec2(12.7, 31.1)), dot(c, vec2(26.9, 18.3))) + 4.0) * 437.58) - 0.5, k = p * 31.0 + r * 40.0; vec4 w2 = texture(uGrain, vec3(p * vec2(1.3, 0.7) - r, 7.0));
  vec2 w = vec2(sin(k.x * 0.62 + 1.3 * sin(k.y * 0.31 + r.x * 9.0)) + 0.55 * sin(k.x * 1.37 - k.y * 0.52), sin(k.y * 0.47 + 1.1 * sin(k.x * 0.36)) + 0.6 * sin(k.y * 1.21 + k.x * 0.44)) * 0.0019;
  vec3 d = normalize(-V + vec3(r * 0.006 + w, 0.0)); vec2 fw = fwidth(V.xy / max(V.z, 0.05)); vec3 col = wSky(vP, d, clamp(log2(max(fw.x, fw.y) * 600.0), 0.0, 6.0), smoothstep(1.7, 0.7, length(vV)));
  float n = clamp(dot(V, ${g3(NW)}), 0.0, 1.0), e = 1.0 - n; col *= 0.93 - 0.30 * e * e * e * e;
  // the night's breath on it, low down in the panes and in their corners
  vec2 q = vec2(p.x < 0.0 ? p.x + ${n1(HW)} : p.x, p.y < 0.0 ? p.y + ${n1(HH)} : p.y) / vec2(${n1(HW)}, ${n1(HH)}); float m = exp(-q.y * 9.0) + 0.55 * exp(-min(q.x, 1.0 - q.x) * 13.0) * (1.0 - q.y); m = clamp(m * (0.65 + 0.7 * w2.z) * uHaze, 0.0, 1.0); col = mix(col, mix(vec3(0.075, 0.095, 0.135), vec3(0.62, 0.50, 0.38), uRise) * uExp, 0.62 * m);
  col *= uGain.w; vec3 o = fxFin(mix(vBk, col, vOn)) + wDust(gl_FragCoord.xy) / 255.0 * uFin; gl_FragColor = vec4(o, 1.0); return; }` })); e.name = 'sky'; set.group.add(e); }
  // -------------------------------------------------------------- a glass of water: each look through it followed out of the other side --
  const [gx, gy, gz, R0, R1, GH, GW, GB, WL] = M.glass, slope = (R1 - R0) / GH, G0 = [gx, gy + .0066, gz], lathe = (prof, seg) => { const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), seg); g.deleteAttribute('uv'); g.translate(...G0); return g; }, at = y => R0 + slope * y;
  const THRU = LIT + OUT.replace('uniform float uRise, uExp, uHaze, uUp;', 'uniform float uHaze, uUp;') + `
// the room as it is seen through water, from p along d, no sharper than s (a tangent): the linen, run on to the wall, the wall, the window in it
vec3 wOut(vec3 p, vec3 d, float s) {
  float n = -dot(d, NW), tw = clamp(dot(p - PW - NW * ${n1(WALL)}, NW) / max(n, 0.08), 0.0, 3.5), su, r = tw * s; vec3 h = p + d * tw - PW; float u = dot(h, UW), w = h.y;
  vec3 c = mix(uRoomC * 0.7 + uFilC * 0.05, vec3(0.50, 0.41, 0.29) * wLit(clamp((WAL * vec3(u, w, 1.0)).xy, WAR.xy + 0.01, WAR.zw - 0.01), vec3(1.0), vec3(1.3, 0.95, 0.7), su, 3.0) + uRoomC * 0.3, smoothstep(-0.05, 0.20, n));
  float in1 = wBox(u, ${n1(HW + .06)}, 0.03 + r) * wBox(w, ${n1(HH + .05)}, 0.03 + r) * smoothstep(0.04, 0.20, n);
  if (in1 > 0.0) { vec3 q = h + d * (${n1(WALL)} / max(n, 0.08)); u = dot(q, UW); w = q.y; float a = wBox(u, ${n1(HW - .03)}, 0.008 + r) * wBox(w, ${n1(HH - .03)}, 0.008 + r) * (1.0 - min(wBox(u, ${n1(BAR)}, 0.004 + r) + wBox(w, ${n1(BAR)}, 0.004 + r), 1.0)); c = mix(c, mix(uRevC * 0.9, wSky(PW + q, d, clamp(log2(max(s, 1e-3) * 650.0), 2.0, 6.0), 0.5), a), in1); }
  float tt = (${n1(TOP)} - p.y) / min(d.y, -0.004), e; vec3 b = p + d * min(tt, 4.0); e = 0.006 + min(tt, 4.0) * s; vec2 m = clamp((CLO * vec3(b.x, b.z, 1.0)).xy, vec2(${M.clothR.slice(0, 2).map(x => n1(x + .012)).join(', ')}), vec2(${M.clothR.slice(2).map(x => n1(x - .012)).join(', ')})); vec3 L = wLit(m, vec3(1.0), vec3(1.3, 0.95, 0.7), su, clamp(log2(max(tt * s * 900.0, 1.0)), 2.0, 6.0));
  vec3 f = mix(vec3(0.075, 0.036, 0.017), vec3(0.78, 0.73, 0.63), smoothstep(-0.488 - e, -0.488 + e, b.z) * smoothstep(0.32 + e, 0.32 - e, b.x));
  return mix(c, (L + uCU * su) * f, smoothstep(-0.5 - e, -0.5 + e, b.z) * smoothstep(0.55 + e, 0.5 - e, b.z) * step(d.y, -0.004));
}`;
  const water = (() => {
    const pr = [[.0005, .0004], [R0 - .003, .0004], [R0 - .0008, .0016], [at(.004), .004]]; for (let i = 1; i <= 10; i++) pr.push([at(.004 + (WL - .004) * i / 10), .004 + (WL - .004) * i / 10]); pr.push([at(WL) - GW, WL + .0012], [at(WL) - GW - .003, WL], [.0005, WL - .0004]); const g = lathe(pr, 56);
    const e = new THREE.Mesh(g, FX.solid(set, { geo: g, uniforms: Object.assign({}, uns, uSky), fhead: THRU, body: `{
  vec3 N = normalize(vN), o0 = ${g3(G0)}, p = vP - o0, d = -V, c = vec3(0.0); float r1 = length(p.xz), R1 = ${n1(R0)} + ${n1(slope)} * p.y; bool top = p.y > ${n1(WL - .003)} && N.y > 0.5; float nv = clamp(dot(N, V), 0.0, 1.0), e = 1.0 - nv, fr = 0.02 + 0.98 * e * e * e * e * e;
  // in: water behind a thin wall; then on until it leaves by the side, thrown back where it must be
  vec3 q = refract(d, top ? vec3(0.0, 1.0, 0.0) : N, 1.0 / 1.345), s = p, x = q, n = N; float left = 1.0, low = 0.0;
  for (int i = 0; i < 5; i++) {
    float A = q.x * q.x + q.z * q.z - ${n1(slope * slope)} * q.y * q.y, r0 = ${n1(R0 - .0015)} + ${n1(slope)} * s.y, B = s.x * q.x + s.z * q.z - ${n1(slope)} * q.y * r0, D = max(B * B - A * (s.x * s.x + s.z * s.z - r0 * r0), 0.0), t = (-B + sqrt(D)) / A; vec3 h = s + q * t; n = normalize(vec3(h.x, -${n1(slope)} * length(h.xz), h.z));
    if (h.y > ${n1(WL)}) { t = (${n1(WL)} - s.y) / q.y; h = s + q * t; n = vec3(0.0, 1.0, 0.0); } else if (h.y < 0.0) { t = -s.y / q.y; h = s + q * t; n = vec3(0.0, -1.0, 0.0); }
    x = refract(q, -n, 1.345); s = h; if (dot(x, x) > 0.5) break;
    low = max(low, step(n.y, -0.9)); x = q; q = reflect(q, -n); left *= 0.94; s -= n * 2e-4;
  }
  // (low: thrown back by the foot, which is not ground flat: a soft gleam, no picture)
  // how fast the way out turns from one pixel to the next: so soft is what is seen by it (no edge is sharper than the picture can draw)
  float so = max(clamp(0.7 * length(fwidth(x)), 0.006, 0.30), 0.22 * max(low, smoothstep(${n1(GB + .004)}, ${n1(GB - .002)}, p.y))); vec3 out1 = s + o0 + n * 1e-3;
  if (n.y < -0.9) { float su; vec3 L = wLit(clamp((CLO * vec3(out1.x, out1.z, 1.0)).xy, vec2(0.0), vec2(1.0)), vec3(1.0), vec3(1.3, 0.95, 0.7), su, 3.0); c = (L + uCU * su) * vec3(0.78, 0.73, 0.63) * 0.9 + uRevC * 0.03; } else c = wOut(out1, x, so); if (low > 0.5) { float su; vec3 L = wLit(clamp((CLO * vec3(vP.x, vP.z, 1.0)).xy, vec2(0.0), vec2(1.0)), vec3(1.0), vec3(1.3, 0.95, 0.7), su, 4.0); c = mix(vec3(dot(c, vec3(0.3333))), c, 0.35); c = mix(c, (L + uCU * su) * vec3(0.70, 0.67, 0.59), 0.55); }
  c *= mix(vec3(0.90, 0.94, 0.92), vec3(1.0), left);
  if (!top) {
    // the wall of the glass, seen along itself: dark just inside the rim, then a thin bright line, brighter on the window's side
    float side = 0.5 + 0.5 * dot(N, normalize(PW - vP)), w = 0.7 * fwidth(nv) + 0.002; c *= 1.0 - 0.52 * smoothstep(0.46, 0.16, nv); c += (uRevC * (0.18 + 0.75 * side) + uFilC * 0.05) * smoothstep(0.23 + w, 0.15, nv) * smoothstep(0.045 - w, 0.10 + w, nv);
    // the foot is solid glass: a paler slab, a bright line where the water stands on it, two or three soft glints of the window
    float fw = fwidth(p.y) + 0.0006, foot = smoothstep(${n1(GB)} + fw, ${n1(GB)} - fw, p.y); vec3 gl = wEnv(vP, normalize(refract(d, N, 0.66) * vec3(-1.0, 0.3, -1.0) + vec3(0.0, 0.5 + 22.0 * (p.y - ${n1(GB * .5)}), 0.0)), 0.42); gl = mix(gl, vec3(dot(gl, vec3(0.3333))), 0.65); c = mix(c, vec3(dot(c, vec3(0.3333))), 0.6 * foot); c = mix(c, mix(c, uRevC * 0.16 + c * 0.8, 0.5) + gl * 0.30, foot);
    float l = abs(p.y - ${n1(GB)} - 0.0016 * (1.0 - nv)); c += (c * 0.7 + uRevC * 0.10) * smoothstep(0.0016 + fw, 0.0002, l); c *= 1.0 - 0.35 * smoothstep(0.004, 0.0, p.y);
    // the meniscus: the water climbs the wall a little and gathers the light in a line under its edge
    l = ${n1(WL)} - p.y; c *= 1.0 - 0.38 * smoothstep(0.0062 + fw, 0.0030, l); c += (c * 0.9 + uRevC * 0.26) * smoothstep(0.0020 + fw, 0.0004, abs(l - 0.0010));
  } else { float rim = smoothstep(${n1(-GW - .0075)}, ${n1(-GW - .0005)}, r1 - R1); N = normalize(vec3(p.x, 0.0, p.z) / max(r1, 1e-4) * (-rim * rim * 1.1) + vec3(0.0, 1.0, 0.0)); nv = clamp(dot(N, V), 0.0, 1.0); fr = 0.02 + 0.98 * pow(1.0 - nv, 5.0); fr = min(fr, 0.30); c *= 1.0 - 0.18 * rim; c += uRevC * 0.30 * rim * rim; }
  c = mix(c, wEnv(vP, reflect(-V, N), 0.012 + 0.7 * length(fwidth(N))), max(fr, top ? 0.0 : 0.075));   // (both faces of the glass throw the window back)
  { float h = max(dot(N, normalize(V - SUN)), 0.0); c += uCU * 3.0 * pow(h, 700.0) * uRise; }
  c *= uGain.w; vec3 o = fxFin(mix(vBk, c, vOn)); if (uFin > 0.5) o += wDust(gl_FragCoord.xy) / 255.0; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(o, 1.0); return; }` })); e.name = 'water'; set.group.add(e); return e;
  })();
  const rim = (() => {   // the empty part above: nothing but its edges and what they catch
    const pr = [[at(WL) - .0002, WL - .001]]; for (let i = 1; i < 7; i++) pr.push([at(WL + (GH - .003 - WL) * i / 7), WL + (GH - .003 - WL) * i / 7]); pr.push([at(GH) - .0004, GH - .0012], [at(GH) - GW / 2, GH], [at(GH) - GW + .0004, GH - .0012]); for (let i = 6; i >= 0; i--) pr.push([at(WL + (GH - .003 - WL) * i / 7) - GW, WL + (GH - .003 - WL) * i / 7]); const g = lathe(pr, 56);
    const e = new THREE.Mesh(g, FX.glass(set, { geo: g, side: THREE.DoubleSide, uniforms: uns, fhead: LIT, body: `{
  vec3 N = normalize(vN); if (dot(N, V) < 0.0) N = -N; float nv = clamp(dot(N, V), 0.0, 1.0), e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e, y = (vP.y - ${n1(G0[1])}) / ${n1(GH)}, lip = smoothstep(0.975, 0.995, y);
  vec3 c = wEnv(vP, reflect(-V, N), 0.012 + 0.10 * lip) * (fr * (gl_FrontFacing ? 1.0 : 0.6) + 0.10 * lip) + uCU * uRise * 2.0 * pow(max(dot(N, normalize(V - SUN)), 0.0), 700.0); float a = 0.02 + 0.55 * smoothstep(0.30, 0.04, nv); c = mix(c, uRevC * 0.40 + uRoomC, 0.8 * lip); a = mix(a, 0.62, lip);
  c += (uRevC * 0.10 + uRoomC * 0.3) * smoothstep(0.30, 0.04, nv); c *= uGain.w; gl_FragColor = vec4(fxFin(c), clamp(a, 0.0, 1.0)) * vOn; return; }` })); e.name = 'rim'; e.frustumCulled = false; e.renderOrder = 56; set.group.add(e); return e;
  })();
  // -------------------------------------------------------------- smoke and steam --
  // Rows of points let go one after another and carried along; a sheet is drawn between them as wide as they have drifted apart, so much thinner, and brightest where you look along it.
  // a texture a kind: around the row, age, the row's time of leaving; its place, and beside it which way the sheet faces and how much smoke is left on a patch
  const SM = M.smoke, SE = M.steam || M.smoke, half = THREE.DataUtils.toHalfFloat, UP = [2, 1], RW = [2 * SM[0] - 1, SE[0]], rows = RW[0] + RW[1], NA = Math.max(SM[1], SE[1]), NU = Math.max(SM[2], SE[2]), puffs = [0, 1].map(() => new Uint16Array(NU * NA * rows * 4));
  [[SM, MODELS.meta('table').smoke ? 'smoke' : 'steam', 0], [SE, M.steam ? 'steam' : 'smoke', RW[0]]].forEach(([[R0_, A, U], key, base], kind) => {
    const q = MODELS.arr('table', key), up = UP[kind], R = RW[kind], P = new Float32Array(3 * NU * R * A), id = (r, a, u) => 3 * ((r * A + a) * NU + ((u % NU) + NU) % NU), row = new Float32Array(U);
    for (let c = 0; c < 3; c++) for (let a = 0; a < A; a++) for (let r = 0; r < R0_; r++) for (let u = 0; u < U; u++) P[id(r * up, a, u) + c] = q[((c * A + a) * R0_ + r) * U + u] / 4096 + (a > 1 ? 2 * P[id(r * up, a - 1, u) + c] - P[id(r * up, a - 2, u) + c] : a ? P[id(r * up, a - 1, u) + c] : 0);   // (40 cm: this scene's own unit)
    if (U < NU) for (let r = 0; r < R; r += up) for (let a = 0; a < A; a++) for (let c = 0; c < 3; c++) { for (let u = 0; u < U; u++) row[u] = P[id(r, a, u) + c]; for (let u = 0; u < NU; u++) { const x = u * U / NU, i = Math.floor(x), f = x - i, g = k => row[(i + k + U) % U], A0 = g(-1), B0 = g(0), C0 = g(1), D0 = g(2); P[id(r, a, u) + c] = .5 * (2 * B0 + (C0 - A0) * f + (2 * A0 - 5 * B0 + 4 * C0 - D0) * f * f + (3 * B0 - 3 * C0 + D0 - A0) * f * f * f); } }   // (both kinds with as many points a row)
    if (up > 1) for (let r = 1; r < R; r += 2) { const a0 = Math.max(0, r - 3), b0 = r - 1, c0 = r + 1, d0 = Math.min(R - 1, r + 3); for (let a = 0; a < A; a++) for (let u = 0; u < 3 * NU; u++) { const i = 3 * a * NU + u, n = 3 * A * NU; P[r * n + i] = .5625 * (P[b0 * n + i] + P[c0 * n + i]) - .0625 * (P[a0 * n + i] + P[d0 * n + i]); } }
    const w = [0, 0, 0], d = [0, 0, 0], at4 = (r, a, u) => 4 * ((a * rows + base + r) * NU + u);
    for (let r = 0; r < R; r++) for (let a = 0; a < A; a++) for (let u = 0; u < NU; u++) { const i = id(r, a, u), r0 = id(Math.max(0, r - 1), a, u), r1 = id(Math.min(R - 1, r + 1), a, u), u0 = id(r, a, u - 1), u1 = id(r, a, u + 1), sr = (Math.min(R - 1, r + 1) - Math.max(0, r - 1)) / up; for (let c = 0; c < 3; c++) { w[c] = (P[r1 + c] - P[r0 + c]) / sr; d[c] = (P[u1 + c] - P[u0 + c]) * NU / 40; } const n = cross(d, w), l = Math.hypot(...n) || 1e-9, o = at4(r, a, u); for (let c = 0; c < 3; c++) { puffs[0][o + c] = half(P[i + c]); puffs[1][o + c] = half(n[c] / l); } puffs[1][o + 3] = half(Math.min(6e4, 1e-5 / l)); }
    for (let r = 0; r < R; r++) for (let a = A; a < NA; a++) for (let u = 0; u < 4 * NU; u++) for (const t of puffs) t[at4(r, a, 0) + u] = t[at4(r, A - 1, 0) + u];
  });
  const puffT = puffs.map(d => { const t = new THREE.DataArrayTexture(d, NU, rows, NA); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return v(t); });
  // the sheets: 0 the candle's smoke; 1, 2 the coffee's steam, two that take turns; 3 the lemon's scent, 4 the crust's smoke, only while their molecules set out. uPa: where from, how large; uPb: its time, how much, how old it grows, its own turn
  const PN = 5, uPa = { value: Array.from({ length: PN }, () => new THREE.Vector4(0, 0, 0, 1)) }, uPb = { value: Array.from({ length: PN }, () => new THREE.Vector4()) }, uPc = { value: Array.from({ length: PN }, () => new THREE.Vector3(1, 1, 1)) };
  const smoke = (() => {
    const P = [], I = [], grid = [[2 * NU, 120, 0], [NU, 64, 1], [NU, 64, 2], [NU, 40, 3], [NU, 40, 4]]; for (const [nu, ns, k] of grid) { const o = P.length / 3; for (let j = 0; j <= ns; j++) for (let i = 0; i <= nu; i++) P.push(i / nu, j / ns, k); for (let j = 0; j < ns; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i; I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setIndex(I);
    const e = new THREE.Mesh(g, FX.glass(set, { geo: g, side: THREE.DoubleSide, uniforms: Object.assign({ uPuff: puffT[0], uPuffN: puffT[1], uPa, uPb, uPc }, uns), head: `varying vec4 vPu; flat varying vec3 vPc;
#ifdef attribute
uniform highp sampler2DArray uPuff, uPuffN; uniform vec4 uPa[${PN}], uPb[${PN}]; uniform vec3 uPc[${PN}];
vec4 pTex(highp sampler2DArray q, int u, int a, int r, int na, int nr, int base) { return texelFetch(q, ivec3((u + ${NU}) % ${NU}, base + clamp(r, 0, nr - 1), clamp(a, 0, na - 1)), 0); }
vec3 pAt(int u, float a, float r, int na, int nr, int base) { int i = int(floor(a)), j = int(floor(r)); float f = a - float(i), h = r - float(j); vec4 w = vec4(((2.0 - f) * f - 1.0) * f, (3.0 * f - 5.0) * f * f + 2.0, ((4.0 - 3.0 * f) * f + 1.0) * f, (f - 1.0) * f * f) * 0.5; vec3 s = vec3(0.0); for (int k = 0; k < 4; k++) s += w[k] * mix(pTex(uPuff, u, i + k - 1, j, na, nr, base).xyz, pTex(uPuff, u, i + k - 1, j + 1, na, nr, base).xyz, h); return s; }
vec4 pNo(int u, float a, float r, int na, int nr, int base) { int i = int(floor(a)), j = int(floor(r)); float f = a - float(i), h = r - float(j); return mix(mix(pTex(uPuffN, u, i, j, na, nr, base), pTex(uPuffN, u, i + 1, j, na, nr, base), f), mix(pTex(uPuffN, u, i, j + 1, na, nr, base), pTex(uPuffN, u, i + 1, j + 1, na, nr, base), f), h); }
#endif`, move: `{
  int k = int(position.z + 0.5); vec4 A = uPa[k], B = uPb[k]; bool st = k == 1 || k == 2; int na = st ? ${SE[1]} : ${SM[1]}, nr = st ? ${RW[1]} : ${RW[0]}, base = st ? ${RW[0]} : 0; float every = st ? ${n1(SE[3])} : ${n1(SM[3] / 2)}, out1 = st ? ${n1(SE[4])} : ${n1(SM[4])}, all = float(na - 1) * out1, last = float(nr - 1) * every;
  float age = position.y * min(B.z, all) * (st ? 0.80 : 1.0), s = B.x - age, a = age / out1, r = s / every, u = position.x * ${NU}.0; int ui = int(floor(u + 0.01)); bool mid = fract(u + 0.01) > 0.25;
  if (B.y <= 0.0) on = 0.0; vPu = vec4(0.0); vPc = uPc[k]; r = clamp(r, 0.0, float(nr - 1));
  if (on > 0.5) { p = pAt(ui, a, r, na, nr, base); vec4 q = pNo(ui, a, r, na, nr, base); if (mid) { p = 0.5625 * (p + pAt(ui + 1, a, r, na, nr, base)) - 0.0625 * (pAt(ui - 1, a, r, na, nr, base) + pAt(ui + 2, a, r, na, nr, base)); q = 0.5 * (q + pNo(ui + 1, a, r, na, nr, base)); }
    n = normalize(q.xyz + 1e-5); float cs = cos(B.w), sn = sin(B.w); p.xz = mat2(cs, sn, -sn, cs) * p.xz; n.xz = mat2(cs, sn, -sn, cs) * n.xz; p = A.xyz + p * A.w;
    float x = position.y, ends = smoothstep(0.0, 0.03, s) * smoothstep(0.0, 0.25, last - s); vPu = vec4(q.w, B.y * (1.0 - x) * (1.0 - x * x) * ends * (st ? smoothstep(0.05, 0.40, x) * smoothstep(0.030, 0.175, p.y - A.y) : smoothstep(0.0, 0.016, p.y - A.y + 0.001)), age, float(k)); vPc = uPc[k]; } }`,
    fhead: LIT, body: `{
  vec3 N = vN / max(length(vN), 1e-4); bool st = vPu.w > 0.5 && vPu.w < 2.5; float nv = abs(dot(N, V)), tau = clamp(vPu.x, 0.0, 1e4) * clamp(vPu.y, 0.0, 4.0) / (nv + (st ? 0.75 : 0.06)); float a = clamp(1.0 - exp(-min(tau, 20.0)), 0.0, 1.0); vec3 toW = normalize(PW - vP); float fw = max(dot(-V, toW), 0.0), h = dot(-V, -SUN) * 0.5 + 0.5;
  if (st) { float k = texture(uGrain, vec3(vP.xy * vec2(1.9, 1.1) + vec2(0.13 * vP.z + 0.31 * vPu.w, -0.055 * uT), 7.0)).z; a *= 1.45 * smoothstep(0.28, 0.78, k); }   // (steam comes in patches; a sheet of it has no edge)
  // smoke sends light on rather than back: brightest towards the window
  vec3 c = vPc * (uCD * (0.13 + 0.26 * fw * fw * fw) + uCS * 0.16 + uCU * 0.05 * h * h * h * h + uCC * 0.10 * exp(-3.0 * distance(vP, ${g3(M.wick)}))); if (vPu.w < 0.5) c += vec3(1.6, 0.42, 0.10) * uEmber * exp(-vPu.z * 34.0);
  c *= uGain.w; gl_FragColor = vec4(fxFin(c) * a, a * (st ? 0.10 : 0.75)) * vOn; return; }` })); e.name = 'smoke'; e.frustumCulled = false; e.renderOrder = 57; set.group.add(e); return e;
  })();
  // -------------------------------------------------------------- the flame, its glow, the wick's last spark, and dust in the sun --
  const FLM = [M.wick[0] + .003, M.wick[1] + .030, M.wick[2]], lamp = FX.glow(set, 4, { light: 1, order: 61, head: 'varying float vFl;', move: `vFl = gl_InstanceID == 0 ? 1.0 : 0.0; if (gl_InstanceID == 3) { vec3 e = (uSI * vec4(cameraPosition, 1.0)).xyz, D = ${g3(SD)}, q = ${g3(PW)} + ${g3(NW)} * 0.45 - e; float t = dot(q, ${g3(NW)}) / dot(D, ${g3(NW)}); P = e + D * t; vec3 h = e + D * (t + 0.45 / dot(D, ${g3(NW)}) * -1.0) - ${g3(PW)}; float u = dot(h, ${g3(UW)}); light *= smoothstep(${n1(HW + .02)}, ${n1(HW - .05)}, abs(u)) * smoothstep(${n1(HH + .02)}, ${n1(HH - .05)}, abs(h.y)) * smoothstep(0.2, 0.5, t) * (0.35 + 0.65 * smoothstep(0.0, 0.03, abs(u))); r *= t; }`, uniforms: { uFlm: v(0, 0) }, fhead: 'uniform vec2 uFlm;', body: `if (vFl > 0.5) {
  vec2 p = vQ; p.x -= uFlm.x * (p.y + 0.75) * (p.y + 0.75) * 0.35; float y = (p.y + 0.80) / 1.62; if (y < 0.0 || y > 1.0) discard; float w = 0.40 * sqrt(y) * pow(1.0 - y, 0.72) * 1.9 * uFlm.y, x = abs(p.x) / max(w, 1e-3), b = smoothstep(1.0, 0.55, x);
  vec3 body = mix(vec3(1.5, 0.62, 0.14), vec3(2.6, 1.75, 0.80), smoothstep(1.0, 0.35, x)) * smoothstep(0.10, 0.42, y), blue = vec3(0.05, 0.12, 0.42) * smoothstep(0.34, 0.0, y) * smoothstep(0.2, 0.9, x); float dark = smoothstep(0.55, 0.0, length(vec2(p.x * 3.6, (y - 0.17) * 4.4))); c = (body * (1.0 - 0.75 * dark) + blue) * b * dot(vC, vec3(0.3333)); }` }); lamp.name = 'flame'; set.group.add(lamp);
  const dotAt = (e, i, x, y, z, r, col, l) => { const p = e.at.iPos, c = e.at.iCol; p[4 * i] = x; p[4 * i + 1] = y; p[4 * i + 2] = z; p[4 * i + 3] = r; for (let k = 0; k < 3; k++) c[4 * i + k] = col[k]; c[4 * i + 3] = Math.max(0, Math.min(255, Math.round(255 * l))); }, by = h => FX.lin(h).map(x => Math.round(255 * Math.sqrt(x))), WARM = by('#ffb866'), WHITE = [255, 255, 255], RED = by('#ff6a22');
  const NM = 240, motes = FX.glow(set, NM, { light: 1, fall: 10, order: 58, uniforms: { uRise: uns.uRise }, head: '#ifdef attribute\nuniform float uRise;\n#endif', move: `{ vec4 q = iPos; float t = uT; vec3 h = fract(vec3(q.x + 0.004 * t * (0.4 + q.w), q.y - 0.006 * t * (0.3 + q.x), q.z + 0.010 * t)); vec2 w = (h.xy * 2.0 - 1.0) * vec2(${n1(HW - .01)}, ${n1(HH - .01)}); float bar = step(${n1(BAR)}, abs(w.x)) * step(${n1(BAR)}, abs(w.y));
  P = ${g3(PW)} + ${g3(UW)} * w.x + vec3(0.0, w.y, 0.0) + ${g3(SUN)} * (0.18 + 1.35 * h.z); P += 0.02 * vec3(sin(t * 0.31 + q.w * 40.0), sin(t * 0.23 + q.w * 70.0), sin(t * 0.27 + q.x * 60.0)); r = 0.0010 + 0.0013 * q.w * q.w; if (distance(P, fxSeat()) < 0.38) { P = vec3(0.0, 0.0, -3.0); r = 0.0; } light *= bar * uRise * smoothstep(0.0, 0.08, h.z) * smoothstep(1.0, 0.8, h.z) * smoothstep(0.0, 0.06, h.y) * smoothstep(1.0, 0.94, h.y) * smoothstep(0.36, 0.60, distance(P, fxSeat())) * step(${n1(TOP + .01)}, P.y) * (0.25 + 0.75 * pow(0.5 + 0.5 * sin(t * (0.5 + 1.3 * q.w) + 50.0 * q.x), 4.0)); }` });
  { const r = K.rng(11), c = by('#ffcf98'); for (let i = 0; i < NM; i++) dotAt(motes, i, r(), r(), r(), r(), c, .6 + .4 * r()); motes.sent(); motes.name = 'dust'; set.group.add(motes); }
  // -------------------------------------------------------------- the web in the window's upper corner, and the dew on it --
  const W = ORB({ spokes: 30, turns: 22, r0: .11, size: .86, hub: [0, .08, 0], sag: .13, bowl: .10, wild: 1, seed: 3 }), lines = W.curves({ w: .00042, col: '#dfe8f2', light: .8, reach: 1e-4 }), FRM = [0, 1].map(k => { const q = lines.filter((c, i) => i >= W.S && i < W.S + 35 && (i - W.S) % 5 === 0).flatMap(c => c.pts.map(p => p[k])), a = Math.min(...q), b = Math.max(...q); return { m: (a + b) / 2, h: (b - a) / 2 }; }), PANE = [[BAR + .012, HW - STILE - .012], [BAR + .012, HH - STILE - .012]], WS = PANE.map(([a, b], k) => (b - a) / 2 / FRM[k].h), WC = PANE.map(([a, b], k) => (a + b) / 2 - FRM[k].m * WS[k]),   // (its frame fills the pane, a finger's breadth from the wood)
    put3 = p => win(WC[0] + p[0] * WS[0], WC[1] + p[1] * WS[1], .017 + .10 * p[2]), web0 = put3([0, .08, 0]);
  const moors = [];
  for (let i = 0; i < 7; i++) {   // the moorings: from the frame's corners on until they meet wood
    const p = lines[W.S + 5 * i].pts[0], d = [p[0], p[1] - .08], a = [WC[0] + p[0] * WS[0], WC[1] + p[1] * WS[1]], e = [d[0] * WS[0], d[1] * WS[1]], x1 = e[0] > 0 ? HW - STILE + .0012 : BAR - .0012, y1 = e[1] > 0 ? HH - STILE + .0012 : BAR - .0012, t = Math.min(Math.abs(e[0]) > 1e-6 ? (x1 - a[0]) / e[0] : 9, Math.abs(e[1]) > 1e-6 ? (y1 - a[1]) / e[1] : 9), b = win(a[0] + e[0] * t, a[1] + e[1] * t, .006), s = put3(p); moors.push([s, b]);   // (where they meet the wood each is spun fast with a little pad)
  }
  const strands = lines.filter((c, i) => i < W.S || i >= W.S + 35 || (i - W.S) % 5 === 0).map(c => Object.assign({}, c, { pts: c.pts.map(put3) })); moors.forEach(([a, b], i) => strands.push({ pts: [0, .25, .5, .75, 1].map(q => [0, 1, 2].map(k => mix(a[k], b[k], q) - (k === 1 ? .004 * 4 * q * (1 - q) : 0))), w: .0006, col: '#dfe8f2', light: .9, free: 0, seed: i / 7 }, { pts: [.965, 1].map(q => a.map((x, k) => mix(x, b[k], q))), w: .0021, col: '#dfe8f2', light: .8, free: 0, seed: i / 7 }));
  const uWeb = v(0, 0, 0, 0), uWebL = v(0, 0, 0), SHAKE = `uniform vec4 uWeb; uniform vec3 uWebL;
// how the web gives: x how heavy with water, y the touch's strength, z its time
vec3 wGive(vec3 P) { vec3 q = P - ${g3(web0)}; float u = dot(q, ${g3(UW)}) / ${n1(WS[0])}, w = q.y / ${n1(WS[1])}, r = min(length(vec2(u, w)), 1.25), m = max(1.0 - r * r / 1.44, 0.0), a = uWeb.y * m * (sin(uWeb.z * 31.0 - r * 5.0) * exp(-uWeb.z * 1.25) + 0.45 * sin(uWeb.z * 47.0 + 3.0 * u - r * 7.0) * exp(-uWeb.z * 2.2)); float idle = 0.0012 * m * sin(uT * 1.7 + 2.0 * w); return ${g3(NW)} * (0.020 * a + idle) + vec3(0.0, -0.010 * uWeb.x * m + 0.006 * a, 0.0); }`;
  const web = FX.threads(set, strands, { light: 1, minPx: .55, order: 60, uniforms: { uWeb, uWebL }, head: '#ifdef attribute\n' + SHAKE + '\n#endif', move: `{ A += wGive(A); B += wGive(B); vec3 M0 = 0.5 * (A + B), E0 = normalize(fxEye() - M0), T0 = normalize(B - A), H0 = normalize(E0 + ${g3(SUN.map(x => -x))}); float g = abs(dot(T0, H0)), s = exp2(-g * g * 900.0); light *= (uWebL.x + uWebL.y * s * (0.4 + 0.6 * fract(iAux.z * 7.0))) * mix(smoothstep(1.45, 0.60, length(fxEye() - M0)), 1.0, uWeb.x); col *= mix(vec3(1.0), 0.7 + 0.6 * cos(6.2832 * (fract(iAux.z * 3.0) + vec3(0.0, 0.33, 0.67))), 0.30 * s); }` }); web.name = 'web'; set.group.add(web);
  // drops on the sticky thread: no two alike. Each takes up the water of its stretch of thread, so a large one hangs with bare thread either side, now and then two or three have run together, and between them sit tiny ones that nothing has reached yet. b: when each has begun to gather
  const drops = [], rd = K.rng(5), bell = () => Math.sqrt(-2 * Math.log(1 - rd())) * Math.cos(6.2832 * rd()), drop = (p, r, b) => drops.push([p, r, b]);
  for (let t = 0; t < W.T; t++) for (let k = 0; k < W.S; k++) {
    const a = put3(W.at(t, k / W.S + 1e-6)), b = put3(W.at(t, (k + 1) / W.S - 1e-6)), len = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), start = .06 + .56 * (1 - (t + k / W.S) / W.T) + .12 * rd(), fat = Math.exp(.22 * bell());
    let x = .0016 * rd(); while (x < len) {
      const q = x / len, run = rd() < .055, r = Math.min(.0030, .00092 * fat * Math.exp(.40 * bell()) * (.78 + .42 * Math.sin(Math.PI * Math.min(1, q))) * (run ? 1.75 : 1)), hang = Math.max(0, r - .0010) * .35, gap = r * (1.75 + 2.1 * rd() * rd() + (run ? 1.2 : 0)), y = x + r; if (y + .3 * r > len) break;
      const p = put3(W.at(t, (k + y / len) / W.S)); p[1] -= hang; drop(p, r, start + .08 * rd()); x = y + gap; if (gap > 2.0 * r && rd() < .45) drop(put3(W.at(t, (k + Math.min(.999, (x - .45 * gap + .3 * r) / len)) / W.S)), r * (.20 + .16 * rd()), start + .10 + .1 * rd());
    }
    if (rd() < .42) { const r = .0012 + .0012 * rd() * rd(); drop([a[0], a[1] - .3 * r, a[2]], r, start); }
  }
  for (const [i, c] of strands.entries()) { if (i >= W.S && c.free > 0) continue; const own = i < W.S ? .0080 : .0046; for (let j = 0; j + 1 < c.pts.length; j++) { const a = c.pts[j], b = c.pts[j + 1], len = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), n = Math.round(len / own + rd() - .5); for (let q = 0; q < n; q++) { const x = (q + .1 + .8 * rd()) / n; drop([0, 1, 2].map(k => mix(a[k], b[k], x)), (i < W.S ? .00062 : .00105) * Math.exp(.38 * bell()), .1 + .6 * rd()); } } }
  const NF = 16, ND = drops.length + NF; for (let i = 0; i < NF; i++) { const q = drops[Math.floor(rd() * drops.length * .75)]; drop(q[0], .0021 + .0007 * rd(), 2 + rd()); }   // (the last ones hang on until the web is touched, then fall)
  const dew = FX.beads(set, ND, { minPx: .55, uniforms: Object.assign({ uWeb, uWebL }, uns, uSky), head: 'varying vec4 vDr;\n#ifdef attribute\n' + SHAKE + '\n#endif', move: `{ float b = iCol.a * 4.0, g = uWeb.x; bool falls = b > 1.5; if (falls) { float t0 = 0.12 + 0.9 * (b - 2.0), t = max(uWeb.z - t0, 0.0); r *= smoothstep(0.25, 0.8, g); P += wGive(P) * exp(-t * 20.0); P.y -= 1.9 * t * t; if (P.y < ${n1(PW[1] - HH + .01)}) on = 0.0; } else { r *= pow(clamp((g - b * 0.8) / 0.22, 0.0, 1.0), 0.40); P += wGive(P); } if (g <= 0.0) on = 0.0; lit = 0.0; vDr = vec4(iAux.yz, r, min(r / fxWide(fxClip(P)), 40.0)); }`,
    fhead: LIT + OUT.replace('uniform float uRise, uExp, uHaze, uUp;', 'uniform float uHaze, uUp;'), body: `{
  // water, as the drops of the web of proteins have it (sets/web.js, WATER): a look that meets the drop q of the way out from its middle is bent twice towards the middle, by up to 82 degrees at the rim: the hillside and the sky, upside down, the bars of the window; at the rim a mirror of the dark room
  float rr = min(sqrt(q), 1.0), b = rr / 1.333, ct = sqrt(1.0 - b * b), c1 = z * ct + rr * b, s1 = rr * ct - z * b, px = max(vPxr, 1.0); vec3 side = normalize(N - V * dot(N, V) + V * 1e-4), o = normalize(-V * (c1 * c1 - s1 * s1) - side * (2.0 * s1 * c1)); float f = 0.02 + 0.98 * pow(1.0 - z, 5.0), m = -dot(o, NW); vec3 h = vP - PW; h += o * (max(dot(h, NW), 0.004) / max(m, 0.03));
  float wx = dot(h, UW), wy = h.y, in1 = m > 0.03 ? wBox(wx, ${n1(HW)}, 0.012) * wBox(wy, ${n1(HH)}, 0.012) * (1.0 - min(wBox(wx, ${n1(BAR)}, 0.006) + wBox(wy, ${n1(BAR)}, 0.006), 1.0)) : 0.0;
  vec3 sky = wSky(vP, o, clamp(log2(620.0 / px), 0.0, 6.0), 1.0); sky *= mix(1.15, 0.80, uRise); vec3 c = mix(uRoomC * 0.5 + uRevC * 0.05, sky, in1) * (1.0 - f) * (1.0 - 0.55 * smoothstep(0.72, 1.0, rr)) + wEnv(vP, reflect(-V, N), 0.03) * f * 0.8;
  c += uFilC * 0.45 * pow(max(dot(reflect(-V, N), -FN), 0.0), 90.0) + uCC * 0.02;
  { float s = dot(o, SD), w = 0.05 * f, k = clamp(1.1 / px, 0.03, 0.30); vec3 g = exp2((min(vec3(s - w, s, s + w), 1.0) - 1.0) * 1.6 / (k * k)); c += uCU * uUp * 2.6 * min(pow(0.10 / k, 1.7), 1.0) * (0.45 + 1.4 * vDr.y * vDr.y) * g; }   // (the sun in it, red bent a little less than blue; spread over a small drop it is as much fainter as it is wider)
  float tw = pow(0.5 + 0.5 * sin(vDr.x * 60.0 + dot(V, vec3(37.0, 53.0, 29.0))), 12.0); vec3 far = wSky(vP, normalize(-V + vec3(0.0, 0.06, 0.0)), 6.0, 1.0) * mix(0.75, 0.42 + 0.35 * vDr.y, uRise) + uRevC * 0.16 + uCU * uRise * 0.60 * tw * mix(vec3(1.0), 0.6 + 0.6 * cos(6.2832 * (vDr.y + vec3(0.0, 0.33, 0.67))), 0.45); c = mix(far, c, smoothstep(1.2, 3.2, vPxr));
  a *= smoothstep(0.0, 0.75, vDr.w); c *= uGain.w; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }` }); dew.name = 'dew';
  drops.forEach(([p, r, b], i) => { dew.at.iPos.set([p[0], p[1], p[2], r], 4 * i); dew.at.iCol.set([255, 255, 255, Math.round(255 * Math.min(1, b / 4))], 4 * i); dew.at.iAux.set([255, Math.floor(256 * rd()), Math.floor(256 * rd()), 0], 4 * i); }); dew.sent(); set.group.add(dew);
  // -------------------------------------------------------------- the three that rise --
  const H = ['caffeine', 'limonene', 'bap'].map(n => MOL.hero(K, set, n)), FROM = { caffeine: [M.cup[0] - .02, M.level + .004, M.cup[2] + .02], limonene: [M.lemon[0] + .02, M.lemon[1] + .02, M.lemon[2] + .10], bap: [M.burnt[0], M.burnt[1] + .008, M.burnt[2]] }, here = { caffeine: [0, 0, 0], limonene: [0, 0, 0], bap: [0, 0, 0] }, KEYS = ['table_caffeine', 'table_limonene', 'table_bap'];
  // the room's light on them: the window's, cool, from the upper left, the stove's, warm, from the right; as the room goes dark they come into the light the next scene shows them in
  const mu = H[0].mat.uniforms, usual = ['uKey', 'uKeyC', 'uShR', 'uShG', 'uShB', 'uGain'].map(k => [k, mu[k]]), own = {}, U4 = (x, y, z, w) => new THREE.Vector4(x, y, z, w); for (const [k, q] of usual) own[k] = { value: q.value.clone() }; for (const h of H) Object.assign(h.mat.uniforms, own);
  const toS = SUN.map(x => -x), DIM = { uKey: new THREE.Vector3(...unit([-.86, .42, .16])), uKeyC: new THREE.Vector3(.92, 1.22, 1.70), uShR: U4(.165, -.04, -.01, .112), uShG: U4(.046, .015, -.01, .076), uShB: U4(-.068, .045, -.02, .082), uGain: U4(1, 1, .30, 1) }, DAY = { uKey: new THREE.Vector3(...toS), uKeyC: new THREE.Vector3(1.25, .84, .50), uShR: U4(.06, .03, .02, .20), uShG: U4(.03, .04, .02, .17), uShB: U4(-.02, .06, .02, .16), uGain: U4(1, 1, .5, 1) };
  const lit = usual.map(([k, q]) => ({ o: own[k].value, q: q.value, a: DIM[k], b: DAY[k], gain: k === 'uGain', dir: k === 'uKey' })), light = (sun, w) => { for (let i = 0; i < lit.length; i++) { const l = lit[i]; l.o.copy(l.a).lerp(l.b, sun); if (l.gain) l.o.multiply(l.q); l.o.lerp(l.q, w); if (l.dir) l.o.normalize(); } };
  const low = {}, under = n => { const p = here[n], q = low[n] || (low[n] = [0, 0, 0]); q[0] = p[0]; q[1] = p[1] - J.three[n].r * .92; q[2] = p[2] + .05; return q; };
  const DAWN = [3.9, 4.5, 5.5], STOV = [1.55, .74, .30], SKYR = [2.35, 2.30, 2.30], SUNC = [2.35, 1.42, .66], BOUN = [2.7, 1.9, 1.15], CAND = [4.6, 2.35, .82], set3 = (u, c, k) => u.value.set(c[0] * k, c[1] * k, c[2] * k);
  return Object.assign(set, {
    params: { table_wick: 1, table_smoke: 0, table_caffeine: 0, table_limonene: 0, table_bap: 0, table_dim: 0, table_sun: 0, table_dew: 0, table_pluck: 0, table_glare: 0 },
    mood: { top: '#15110d', low: '#0d0a08', pool: '#33271b', size: 1.1, up: .05 },
    update(S, t) {
      const sun = S.table_sun, wk = S.table_wick, ex = 1 - .80 * S.table_dim, fl = wk > .001 ? wk * (1 + .05 * Math.sin(t * 9.1) + .04 * Math.sin(t * 14.7 + 1) + .03 * Math.sin(t * 5.3 + 2)) : 0;
      f.gain(1, 1, 1, 1); uns.uExp.value = ex; uns.uRise.value = sun; uSky.uHaze.value = 1 - .45 * sun;
      set3(uns.uCD, DAWN, (1 - sun) * TOPL.dawn * ex); set3(uns.uCS, SKYR, sun * TOPL.risesky * ex); set3(uns.uCB, BOUN, sun * TOPL.risesun * ex); set3(uns.uCU, SUNC, sun * TOPL.sun * ex); set3(uns.uCC, CAND, fl * TOPL.candle * ex); set3(uns.uCW, STOV, mix(1, .55, sun) * TOPL.stove * ex);
      uns.uWinC.value.set(mix(1.0, 2.4, sun) * ex, mix(1.35, 2.1, sun) * ex, mix(2.0, 1.75, sun) * ex); uns.uRevC.value.set(mix(.26, .62, sun) * ex, mix(.28, .52, sun) * ex, mix(.30, .38, sun) * ex); uns.uFilC.value.set(mix(1.3, 1.5, sun) * ex, mix(1.65, 1.6, sun) * ex, mix(2.2, 1.75, sun) * ex); uns.uRoomC.value.set((mix(.030, .075, sun) + .05 * fl) * ex, (mix(.029, .060, sun) + .026 * fl) * ex, (mix(.030, .045, sun) + .008 * fl) * ex);
      // the smoke: 6.4 seconds of it as it was worked out, over the param's even time; the ember goes with its first second
      const x = unease(S.table_smoke), sm = x * SMT, ember = wk > .5 ? 1 : S.table_smoke > 0 ? Math.exp(-sm * 1.1) : 0; uns.uEmber.value = ember * ex;
      uPa.value[0].set(M.wick[0], M.wick[1], M.wick[2], 1); uPb.value[0].set(sm, x > 0 && x < 1 ? .55 * ex : 0, AGE, 0); uPc.value[0].set(.92, .97, 1.06);
      const cy = (SE[0] - 1) * SE[3], age = (SE[1] - 1) * SE[4]; for (let k = 0; k < 2; k++) { const q = ((t * .8 + 40 + k * cy / 2) % cy + cy) % cy, w = st(q / (.3 * cy)) * st((cy - q) / (.3 * cy)); uPa.value[1 + k].set(M.cup[0], M.level + .002, M.cup[2], 1); uPb.value[1 + k].set(q, w * .30 * ex * (1 - .4 * S.table_caffeine), age, k * 2.1); uPc.value[1 + k].set(1, 1, 1.02); }
      for (let i = 0; i < 3; i++) {
        const h = H[i], e = S[KEYS[i]], a = FROM[h.name], b = J.three[h.name], up = Math.pow(e, .8), p = here[h.name]; p[0] = mix(a[0], b.at[0], e) + .05 * Math.sin(Math.PI * e) * (i - 1); p[1] = mix(a[1], b.at[1], up); p[2] = mix(a[2], b.at[2], e); h.put(p[0], p[1], p[2], b.r * mix(.035, 1, Math.pow(e, 1.6)), Math.min(1, e * 14)); h.tumble(t);
        if (i) { const w = 2 + i, on = e > 0 && e < 1 ? st(e / .10) * st((1 - e) / .6) : 0; uPa.value[w].set(a[0], a[1], a[2], i === 1 ? .55 : .75); uPb.value[w].set(1.2 + 3.1 * e, on * (i === 1 ? .22 : .6) * mix(1, ex, .6), 1.5, 2.2 * i); uPc.value[w].fromArray(WISP[i]); }
      }
      light(sun, st((S.table_dim - .5) / .5)); for (let i = 0; i < 3; i++) { const h = H[i], p = here[h.name]; uns.uMol.value[i].set(p[0], p[1], p[2], h.mesh.visible ? h.mesh.scale.x : 0); }
      smoke.visible = true;
      const gl = Math.max(S.table_glare, .20 * sun) * ex; uSky.uUp.value = Math.max(sun, Math.min(1, 1.6 * S.table_glare)); lamp.visible = wk > .001 || ember > .02 || gl > .001; if (lamp.visible) { dotAt(lamp, 0, FLM[0], FLM[1], FLM[2], wk > .5 ? .050 : 0, WHITE, .95 * st((wk - .5) / .3)); dotAt(lamp, 1, FLM[0], FLM[1], FLM[2], .30, WARM, .16 * fl * ex); dotAt(lamp, 2, M.wick[0], M.wick[1], M.wick[2], .022, RED, wk > .5 ? 0 : .5 * ember * ex); dotAt(lamp, 3, J.sun.at[0], J.sun.at[1], J.sun.at[2], gl > .001 ? .175 : 0, WARM, .80 * gl); lamp.sent(); lamp.material.uniforms.uFlm.value.set(.10 * Math.sin(t * 6.1) + .06 * Math.sin(t * 10.3) + 2.6 * (1 - st((wk - .5) / .5)), mix(.5, 1, st((wk - .5) / .5))); }
      motes.visible = sun > .01;
      const pl = unease(S.table_pluck) * 4; uWeb.value.set(S.table_dew, S.table_pluck > 0 ? 1 : 0, pl, 0); uWebL.value.set(mix(.035, .10, sun) * ex, mix(.55, 1.5, sun) * ex, 0); dew.visible = S.table_dew > .001;
    },
    // (in a headset: a view whose middle is near the wall sees it from a little further right, or the wall would stand through the panel; and before sunrise, with the molecules out in the room, from a good deal further off, or one would pass your chin)
    xrTurn(v, q) { const n = 1 - st(.12, .75, (v[3] - PW[0]) * NW[0] + (v[5] - PW[2]) * NW[2]); q[0] += 18 * n * q.a; q[2] *= 1 + n * q.a * (.18 + .47 * (1 - uns.uRise.value)); },
    anchors: { candle: () => M.wick, cup: () => FROM.caffeine, lemon: () => M.lemon, toast: () => M.burnt, web: () => web0, caffeine: () => here.caffeine, limonene: () => here.limonene, bap: () => here.bap, caffeineU: () => under('caffeine'), limoneneU: () => under('limonene'), bapU: () => under('bap') }, labels: [],   // (U: just under each, for its name)
    cam: SETS.table.views(),
    controls: [{ key: 'view', label: T('ctl.table.view'), options: [['default', T('ctl.table.all')], ['web', T('ctl.table.web')], ['food', T('ctl.table.food')], ['cup', T('ctl.table.cup')], ['smoke', T('ctl.table.candle')], ['pill', T('ctl.table.pill')]] }, { key: 'light', label: T('ctl.table.light'), options: [['sun', T('ctl.table.sun')], ['dawn', T('ctl.table.dawn')], ['lit', T('ctl.table.lit')]] }, { key: 'dew', label: T('ctl.table.dew'), options: [['wet', T('ctl.table.wet')], ['touch', T('ctl.table.touch')], ['dry', T('ctl.table.dry')]] }, { key: 'give', label: T('ctl.table.give'), options: [['none', T('ctl.table.none')], ['three', T('ctl.table.three')]] }],
    // the candle, out before sunrise, smokes again and again; the web, touched, comes to rest and is touched again
    explore(c) { const l = c.light, on = c.give === 'three' ? 1 : 0, puff = l === 'dawn' ? ((c.t || 0) % 15) / 11.5 : 0, tap = c.dew === 'touch' ? ((c.t || 0) % 6.5) / 4.5 : 0; return { table_wick: l === 'lit' ? 1 : 0, table_smoke: puff < 1 ? st(puff) : 0, table_sun: l === 'sun' ? 1 : 0, table_dew: c.dew === 'dry' ? 0 : 1, table_pluck: tap < 1 ? st(tap) : 0, table_caffeine: on, table_limonene: on, table_bap: on, table_dim: on * .5 }; },
  });
};
SETS.table.prep = ms => MODELS.prep('heroes table', ms);
SETS.table.views = () => { const J = EXPO.join; return { default: [4, 12, 3.2, 0, .04, 0], title: [-8, 10.5, 3.0, -.06, .05, 0], late: [3, 11, 3.0, -.02, .05, 0], smoke: [6, 6, 2.3, .42, .15, -.15], cup: [8, 19, 1.15, .47, -.10, .03], window: [5, 5, 1.55, -.62, .33, -.82], toast: [10, 30, 1.0, .05, -.25, .18], lemon: [-10, 17, .95, -.46, -.27, .22], food: [2, 21, 1.38, -.06, -.25, .16], breath: [-3, 9, 1.95, .22, .10, -.25], pill: [6, 30, .75, .41, -.35, .38], rise: [0, 11, 2.6, 0, .02, .1], three: J.three.view, back: [-9, 20, 1.9, .12, -.06, .02], web0: [-6, 3, 1.05, -.54, .50, -.87], web: [5, 0, .70, -.54, .53, -.88], drop: [2, 0, .27, -.55, .50, -.88], floor: [-16, 9, 4.4, 0, -.62, 0], sun: J.sun.view }; };
SETS.table.fit = (() => { const o = {}, V = SETS.table.views(), wide = { default: .20, title: .17, late: .17, floor: .10, rise: .16, back: .14, food: .32, breath: .16 }; for (const k in V) if (k !== 'three' && k !== 'sun') { const [az, , d] = V[k], a = az * Math.PI / 180, x = (k === 'food' ? -.075 : -.040) * d; o[k] = [0, 0, (wide[k] || .03) * d, x * Math.cos(a), 0, -x * Math.sin(a)]; } return o; })();
SETS.table.narrow = { default: 1.55, title: 1.5, late: 1.5, floor: 1.2, smoke: 1.35, cup: 1.25, window: 1.25, toast: 1.35, lemon: 1.35, food: 1.6, breath: 1.35, pill: 1.4, rise: 1.5, back: 1.4, web0: 1.25, web: 1.3, drop: 1.2 };
