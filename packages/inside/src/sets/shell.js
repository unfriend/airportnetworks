// The two figures: unglazed porcelain, closed, opened and as glass (models/shell*.py makes them; notes/shell.md). Params: SPEC.md, section 3; where each stands: ROOT (world.js).
SETS.shell = function (K) {
  const { THREE } = K, set = K.newSet('shell'), L = TRIP.level(set, SETS.shell.world), fig = {}, v4 = () => ({ value: new THREE.Vector4() }), v3 = new THREE.Vector3();
  FX.of(set).gain(.92, .84, .6);
  const OPS = ['open', 'skull', 'head', 'arm'], NU = 192, NO = 17;
  // (sway: the forearm lifts as the arm opens, the head straightens as it is cut through its middle)
  // each point of the skin has its stage (aStage: when the trunk's, the skull's, the head's, the arm's opening takes it: 0 at the slit, 1 on the last line); uOpen: how far each stands open. vCut over nought: gone
  const HEAD = `uniform vec4 uTurn, uOpen;
#ifdef attribute
attribute vec4 aKind, aStage; attribute vec2 aLift; attribute float aHem;
#endif
varying vec4 vCut; varying float vFree, vHem;
// (glass: from the crown down to the soles the clay turns clear along a line; uLine: how high it lies)
uniform float uLine; varying float vLine;
`, SWAY = `uniform vec3 uEl, uHinge, uFore, uHeadC, uHeadV; uniform vec2 uHeadY, uMove;
vec3 fxRot(vec3 v, vec3 w) { float a = length(w); if (a < 1e-5) return v; vec3 k = w / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
void sway(inout vec3 p, inout vec3 n, float arm) {
  if (uMove.y > 0.0 && arm > 0.0) { vec3 r = uHinge * (arm * uMove.y * smoothstep(-0.04, 0.04, dot(p - uEl, uFore))); p = uEl + fxRot(p - uEl, r); n = fxRot(n, r); }
  if (uMove.x > 0.0) { vec3 r = uHeadV * (uMove.x * smoothstep(uHeadY.x, uHeadY.y, p.y)); p = uHeadC + fxRot(p - uHeadC, r); n = fxRot(n, r); } }
`, CUTAT = 'vHem = uOpen.x < 0.0 ? 1.0 : mix((aStage.x * 2.0 - uOpen.x) * 0.11, aHem * 0.065535, smoothstep(0.55, 1.0, uOpen.x)) - smoothstep(0.0, 0.25, uOpen.x) * (0.0165 + 0.0045 * sin(p.y * 13.0 + 1.0) + 0.0025 * sin(p.x * 31.0)); vCut = uOpen - aStage * 2.0 - 0.006; vLine = p.y + 0.010 * sin(p.x * 23.0 + p.z * 11.0); ', CUT = '{ float e = -max(max(vCut.x, vCut.y), max(vCut.z, vCut.w)); fxCov *= clamp(e / clamp(fwidth(e), 1e-6, 0.05) + 0.5, 0.0, 1.0); fxCov *= fxEdge(uLine - vLine); }';
  // how much of the key arrives at a figure turned: eight eighths of a turn were worked out, the two next to where it stands are mixed (aCol, aKind hold them; porcelain has one colour)
  const KEYED = `{ float a = uTurn.x * 8.0, i = floor(a), f = a - i; vec4 k0 = aCol, k1 = aKind / 255.0; int q = int(i); float s0 = q < 4 ? k0[q] : k1[q - 4]; int r = q == 7 ? 0 : q + 1; float s1 = r < 4 ? k0[r] : k1[r - 4]; vBake.y = mix(mix(s0, s1, f), aLift.y, uMove.y); vFree = mix(1.0, max(1.0, aLift.x * 3.0), uMove.y); vCol = vec4(uCol, uRM.x); }
sway(p, n, aBake.y);
`;
  // the fine cuts: how the sculptor's normal differs from the form's (signed square roots), and how open to the sky it lies there. Light sinks into the clay and comes out warmer: more of it in the folds
  // the cloth ends a finger's breadth before an opening, in a hem of its own: a step up, a flat turned-in edge, its seam; the skin before it lies in its shade. vHem: metres into the cloth
  const HEM = `if (vHem < 0.03 && cl > 0.0) { float he = vHem, fw = max(fwidth(he), 1e-5); vec3 hx = dFdx(vP), hy = dFdy(vP), hg = cross(hy, m.n) * dFdx(he) + cross(m.n, hx) * dFdy(he); hg *= sign(dot(hx, cross(hy, m.n))); float hl = length(hg), near = clamp(0.0007 / fw, 0.0, 1.0), wu = max(0.0007, fw), ws = max(0.0026, 1.5 * fw); vec3 hd = hl > 1e-12 ? hg / hl : vec3(0.0);
    float in_ = clamp(he / fw + 0.5, 0.0, 1.0), up = exp(-max(he, 0.0) / wu) * in_, seam = exp(-pow((he - 0.0062) / 0.0007, 2.0)); m.n = normalize(m.n - hd * near * (1.1 * up - 0.5 * seam * sign(he - 0.0062))); float sh = he < 0.0 ? 0.72 * 0.0026 / ws * exp(he / ws) : 0.0; m.open *= (1.0 - sh) * (1.0 - 0.30 * seam * near); m.sun *= 1.0 - sh; cl *= in_; }`;
  const BODY = `
{ vec4 t = texture2D(uSheet, vUv); vec3 e = t.rgb * 2.0 - 1.0; e *= abs(e); m.n = normalize(m.n + uTurnM * e * uTurn.y); t.a = min(1.0, t.a * vFree); float ao = t.a / (1.0 - 0.56 * (1.0 - t.a)); m.open = min(1.0, ao * 1.04);
  float k = 1.0 - ao, tn; vec2 ct = texture2D(uCloth, vUv).rg; float cl = smoothstep(0.44, 0.56, ct.r); ${HEM} tn = ct.g * (1.0 - cl); vec3 bare = m.col; m.col = mix(m.col * mix(vec3(1.0), vec3(0.90, 0.74, 0.67), tn), uClothC, cl); m.rough = mix(m.rough + 0.14 * tn, 0.86, cl); float ed = 1.0 - max(dot(m.n, V), 0.0); m.emi += bare * vec3(1.0, 0.96, 0.92) * (ed * ed * ed * ed * 0.20 * m.open * (1.0 - 0.6 * cl)); m.col *= mix(vec3(1.0), vec3(0.93, 0.83, 0.74), k * 0.5); m.wrap = 0.10 + 0.5 * vBake.z * (1.0 - 0.9 * cl); m.thin = vBake.z * uMore.y * (1.0 - cl); m.coat *= (1.0 - cl) * (1.0 - 0.7 * tn); }   // (biscuit under a breath of glaze; cloth, lips and lids have none)
${CUT}
`;
  // (while one arrives at an organ all but that organ goes quiet: the same numbers as in sets/organs.js)
  const QUIET = 'm.col = mix(m.col, vec3(dot(m.col, vec3(0.35, 0.45, 0.20))) * vec3(1.06, 0.98, 0.96), 0.46 * uCalm) * (1.0 - 0.40 * uCalm);';
  // the inside of the skin, seen through an opening: a closed skin of its own, a finger's breadth further in
  const LINED = `vCut = uOpen - aStage * 2.0; vLine = p.y; float mask = aBake.y; sway(p, n, mask); vCol = vec4(uCol, 0.35); vBake.y = 0.0; n = -n;  `, LINING = `m.open *= 0.5; ${QUIET} ${CUT}`;
  // glass: the far half of the same skin, solid and night blue, so that a figure brings its own dark into a bright hall; before it, with the organs between, one clear layer, a mirror at its edges
  const GLASSHEAD = 'uniform float uLine; varying float vLine;\n', DARK = `vLine = p.y + 0.010 * sin(p.x * 23.0 + p.z * 11.0); vCol = vec4(uCol, uRM.x); vBake = vec4(0.7, 0.0, 0.0, 0.0); n = -n;`, CLEAR = `vLine = p.y + 0.010 * sin(p.x * 23.0 + p.z * 11.0); vCol = vec4(uCol, uRM.x); vBake = vec4(1.0, 1.0 - aHid, 0.0, 0.0);`;
  const DARKBODY = `fxCov *= fxEdge(vLine - uLine); { float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0); m.emi += vec3(0.020, 0.048, 0.090) * e * e * e; m.emi += vec3(0.75, 0.80, 0.82) * exp(-max(vLine - uLine, 0.0) * 260.0); }`, CLEARHEAD = GLASSHEAD + '#ifdef attribute\nattribute float aHid;\n#endif\n', CLEARBODY = `fxCov *= fxEdge(vLine - uLine) * m.sun; m.sun = 1.0; { float e = 1.0 - abs(dot(m.n, V)); m.emi *= e * e; } m.emi += vec3(0.55, 0.62, 0.66) * exp(-max(vLine - uLine, 0.0) * 180.0) * step(uLine, 2.4);`;
  const X = MODELS.meta('shell');
  // the wall round an opening: a band along its line (ring: C, where the skin ends, and E, to the wall's inner edge; a row for each stage). aW: metres along E, then shares of the fat and of the muscle, then how far it stands out; aS: how it tilts there
  const WALL = `
attribute vec4 aW; attribute vec3 aS; uniform highp sampler2D uRing; uniform vec4 uAt, uTurn; uniform vec3 uMid; varying vec4 vS; varying vec3 vF, vT; varying float vL0;
vec4 rg(float i, float j, int q) { return texelFetch(uRing, ivec2(3 * int(mod(i, ${NU}.0)) + q, int(j)), 0); }
vec4 rat(float i, int q) { float a = uAt.x * ${NO - 1}.0, j = min(floor(a), ${NO - 2}.0); return mix(rg(i, j + uAt.y, q), rg(i, j + 1.0 + uAt.y, q), a - j); }
`, WALLED = `
{ float iu = p.x; vec4 c = rat(iu, 0), e = rat(iu, 1); vec3 tn = normalize(rat(iu + 1.0, 0).xyz - rat(iu - 1.0, 0).xyz), E = vec3(c.w, e.xy); float L = length(E); vec3 h = E / L, f = normalize(cross(tn, h)) * uAt.z, sk = -e.z * h + sqrt(max(0.0, 1.0 - e.z * e.z)) * f, tg = normalize(h - sk * dot(h, sk));
  float in0 = min(1.0, L / 0.012), rest = max(L - 0.0046 * in0, 0.0), fat = rest * e.w, mus = rest - fat, s = aW.x * in0 + aW.y * fat + aW.z * mus, big = min(1.0, L / 0.02);
  float mv = 1.0 - smoothstep(0.90, 0.995, uAt.x); p = aW.x < 0.0 && aW.y + aW.z == 0.0 ? c.xyz + (tg * aW.x * (0.3 + 0.7 * mv) + sk * mix(0.00015, aW.w, mv)) * in0 : c.xyz + h * s + f * aW.w * big;
  n = aS.x < -1.5 ? sk : aS.x < -0.5 ? normalize(sk + f * 0.8) : normalize(f + h * aS.y); vF = p; vT = tn; vS = vec4(s / in0, s - 0.0046 * in0, fat, mus); vL0 = aS.z; vec4 k4 = rat(iu, 2); float tk = clamp((uTurn.x > 0.5 ? uTurn.x - 1.0 : uTurn.x) * 8.0 - uAt.w, 0.0, 3.0), lit = tk < 1.0 ? mix(k4.x, k4.y, tk) : tk < 2.0 ? mix(k4.y, k4.z, tk - 1.0) : mix(k4.z, k4.w, tk - 2.0); vBake = vec4(aS.z, aW.x < 0.0 ? mix(lit, 1.0, 0.4) : lit, 0.0, 0.0); p += uMid; sway(p, n, KIND == 3 ? 1.0 : 0.0); vCol = vec4(uCol, 0.5); }
`;
  const NECK = `uniform mat3 uHead; uniform vec4 uNeck; uniform vec2 uPipe;
#define NKIN(d) clamp(0.5 - (d) / pw, 0.0, 1.0)
float nkOval(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; float l = length(q); return (l - 1.0) * l / max(length(q / r), 1e-3); }
`;
  const CUTFACE = `
{ float s = vS.x, t = vS.y; vec3 at = vF + uMidF; float up = smoothstep(0.35, 0.65, abs(vT.y)); vec2 w1 = vec2(at.y, t + at.z * 0.3) * 20.0, w2 = vec2(at.x, t + at.z * 0.3) * 20.0; vec4 g = mix(texture2D(uMeat, w2), texture2D(uMeat, w1), up); float fat = vS.z, mus = vS.w, u = (t - fat) / max(mus, 1e-4), k;
  // fat: yellow lobes in thin pale walls, deeper in colour in their middles
  vec3 yl = mix(vec3(0.84, 0.58, 0.27), vec3(0.93, 0.70, 0.36), g.g); yl = mix(vec3(0.93, 0.79, 0.57), yl, smoothstep(0.04, 0.40, g.r)); yl = mix(yl, vec3(0.60, 0.20, 0.10), 0.35 * smoothstep(0.93, 0.99, g.g)); float hh = sqrt(g.r) * 0.0012;
  // muscle: bundles in dark red with pale films between them; at the belly three sheets, each with its white film
  vec3 rd = mix(vec3(0.33, 0.055, 0.040), vec3(0.47, 0.10, 0.070), g.a); rd = mix(vec3(0.62, 0.34, 0.27), rd, smoothstep(0.02, 0.30, g.b)); float wv = u + 0.10 * sin(at.y * 61.0 + at.x * 47.0) * sin(at.y * 23.0 - at.x * 31.0) + 0.05 * (g.b - 0.5), sh = abs(fract(wv * 2.6 + 0.35) - 0.5) / 2.6 * mus;
  vec4 rb = texture2D(uRibs, (at.xy - uBox.xy) / uBox.zw); float rd0 = (rb.r * 255.0 - 128.0) / 127.0 * 0.008, deep = rb.g * 0.04, chest = rb.a; vec3 white = vec3(0.80, 0.70, 0.62);
#if KIND == 0
  float tm = t - fat, belly = (1.0 - smoothstep(0.35, 0.65, chest)) * smoothstep(1.32, 1.26, at.y), mx = rb.b * 0.1, k0, ax = mix(at.x, at.y, up);
  if (belly > 0.0) {   // the straight muscles in their white sheath, the line between them; to the sides three flat ones: the fibres of the first and the last cut across, of the middle one along
    float st = 1.0 - smoothstep(0.054, 0.062, mx), wh = max(1.0 - smoothstep(0.0025, 0.0050, mx), exp(-pow((mx - 0.060) / 0.0045, 2.0)) * 0.9), lay = u * 3.0 + 0.16 * sin(ax * 83.0) + 0.10 * sin(ax * 211.0 + 1.0), li = floor(lay), lf = abs(lay - floor(lay + 0.5)) / 3.0 * mus;
    vec4 al = texture2D(uMeat, vec2(ax * 7.0, tm * 85.0)); vec3 mid = mix(vec3(0.40, 0.085, 0.060), vec3(0.58, 0.19, 0.145), al.g) * (0.80 + 0.35 * smoothstep(0.05, 0.4, al.b)), sheets = li == 1.0 ? mid : rd * (li < 1.0 ? 1.12 : 0.86);
    sheets = mix(vec3(0.86, 0.72, 0.60), sheets, smoothstep(0.0003, 0.0009, lf) + step(2.5, lay) + step(lay, 0.3)); vec3 straight = rd * vec3(1.10, 1.05, 1.05); vec3 bl = mix(sheets, straight, st); float sheath = 1.0 - smoothstep(0.0006, 0.0011, min(tm, mus - tm)); bl = mix(bl, white, max(sheath * 0.9 * max(st, 0.6), wh)); rd = mix(rd, bl, belly); }
  if (belly < 1.0) {   // the chest: the great muscle before the ribs, a film, and between the ribs the short ones from one to the next, slanting
    vec4 sl = texture2D(uMeat, vec2((ax + tm * 0.8) * 60.0, (tm - ax * 0.5) * 14.0)); vec3 bt = mix(vec3(0.36, 0.075, 0.055), vec3(0.62, 0.23, 0.18), sl.g) * (0.82 + 0.3 * smoothstep(0.04, 0.35, sl.b)); float f1 = abs(u - 0.36 - 0.03 * sin(ax * 97.0)) * mus; vec3 ch = mix(rd * 1.05, bt, step(0.36 + 0.03 * sin(ax * 97.0), u)); ch = mix(white, ch, smoothstep(0.0003, 0.0009, f1)); rd = mix(ch, rd, belly); }
  // (in the thick fat a thin skin of its own, and the lobes under it larger)
  { float fs = fat * (0.60 + 0.07 * sin(ax * 57.0) + 0.04 * sin(ax * 131.0)); yl = mix(yl, vec3(0.93, 0.80, 0.60), (1.0 - smoothstep(0.0002, 0.0007, abs(t - fs))) * smoothstep(0.009, 0.013, fat) * 0.85); }
#endif
  vec3 c = mix(yl, rd, smoothstep(-0.0004, 0.0004, t - fat + 0.0015 * (g.r - 0.5))); float hm = sqrt(g.b) * 0.0006; hh = mix(hh, hm, smoothstep(-0.0008, 0.0008, t - fat)); float ro = t < fat ? 0.52 : 0.46; vec3 low = vec3(0.0);
  c = mix(c, white * vec3(0.95, 0.75, 0.70), smoothstep(mus - 0.0014, mus - 0.0008, t - fat));
#if KIND == 0
  // a rib, cut across: a hard pale rim, inside it the red-brown sponge; near the breastbone gristle, glassy and bluish white
  { float br = 1.0 - smoothstep(0.018, 0.026, mx), vy = 0.5 + 0.5 * sin(floor(at.y * 36.0 + 0.5) * 2.4 + step(uMidF.x, at.x) * 1.3), half_ = min(0.44 * mus, mix(0.0030 + 0.0013 * vy, 0.0062, br)), mid = vS.z + mix(0.68, 0.56, br) * mus, dy = abs(t - mid + 0.0006 * sin(ax * 140.0)), e = min(rd0, 0.0085), r2 = half_ * sqrt(clamp(1.0 - pow(1.0 - clamp(e / mix(0.0066, 0.0045, br), 0.0, 1.0), 2.0), 0.0, 1.0)), q = r2 - dy, fw = max(fwidth(q), 1e-5);
    float isB = clamp(q / fw + 0.5, 0.0, 1.0) * step(0.0001, rd0) * (1.0 - belly); vec4 g2 = mix(texture2D(uMeat, w2 * 2.7 + 0.3), texture2D(uMeat, w1 * 2.7 + 0.3), up); vec3 sp = mix(vec3(0.48, 0.16, 0.095), vec3(0.88, 0.69, 0.52), smoothstep(0.86, 0.34, g2.r)), bn = mix(vec3(0.90, 0.83, 0.70), sp, smoothstep(0.0007, 0.0011, q + 0.0003 * (g2.g - 0.5))); float gs = rb.b * (1.0 - belly); bn = mix(bn, mix(vec3(0.80, 0.76, 0.68), vec3(0.66, 0.68, 0.64), smoothstep(0.0, 0.0025, q)), gs);
    c = mix(c, bn, isB); hh = mix(hh, 0.0005 * smoothstep(0.0, 0.001, q) - 0.0007 * smoothstep(0.34, 0.86, g2.r) * smoothstep(0.0007, 0.0011, q) * (1.0 - gs), isB); ro = mix(ro, mix(0.55, 0.38, gs), isB); }
#endif
#if KIND == 1 || KIND == 2
#if KIND == 2
  if (dot(vF, uHead[1]) > 0.042 + (dot(vF, uHead[2]) - 0.09) * 0.36)
#endif
  { float b = t - fat, rim = min(b, mus - 0.0006 - b); vec3 bn = mix(vec3(0.92, 0.85, 0.72), mix(vec3(0.52, 0.22, 0.14), vec3(0.88, 0.71, 0.54), smoothstep(0.86, 0.34, g.b)), smoothstep(0.0013, 0.0018, rim)); vec3 sc = mix(vec3(0.70, 0.36, 0.26), vec3(0.84, 0.60, 0.38), smoothstep(0.1, 0.5, g.r)); c = mix(sc, bn, smoothstep(-0.0003, 0.0003, b)); c = mix(c, vec3(0.70, 0.56, 0.52), smoothstep(mus - 0.0009, mus - 0.0005, b)); hh = mix(hh * 0.5, 0.0006 * g.b * smoothstep(0.0011, 0.0017, rim), smoothstep(-0.0008, 0.0008, b)); ro = 0.5; }
#endif
#if KIND == 2
  // the neck, cut across under the cut head: muscles in their films, the great vessels, windpipe and gullet, a vertebra with the cord behind it. h: metres from the head's middle plane, and to the front
  if (dot(vF, uHead[1]) < -0.080) { vec2 h = vec2(dot(vF, uHead[0]), dot(vF, uHead[2])); float pw = max(length(fwidth(h)), 1e-5), zv = uNeck.x, hv = uNeck.y, zc = uNeck.z, hc = uNeck.w, d, e; vec3 film = white * vec3(1.0, 0.92, 0.84), sp = mix(vec3(0.52, 0.22, 0.14), vec3(0.88, 0.71, 0.54), smoothstep(0.86, 0.34, g.b)), rim = vec3(0.92, 0.85, 0.72), nk = mix(rd * 0.8, film, 0.16);
    d = min(min(nkOval(h, vec2(0.036, zv + 0.011), vec2(0.0095, 0.017)), nkOval(h, vec2(0.0215, zv + 0.001), vec2(0.0068, 0.0085))), min(nkOval(h, vec2(0.0150, zc - hc - 0.013), vec2(0.0120, 0.0110)), min(nkOval(h, vec2(0.0340, zc - 0.010), vec2(0.0110, 0.0165)), nkOval(h, vec2(0.0165, zc - hc - 0.034), vec2(0.0170, 0.0080)))));
    nk = mix(nk, film, NKIN(d - 0.0004) * 0.75); nk = mix(nk, rd * (0.92 + 0.3 * g.a), NKIN(d + 0.0003));
    e = nkOval(h, vec2(0.0165, uPipe.x - 0.003), vec2(0.0058, 0.0105)); nk = mix(nk, mix(film, vec3(0.42, 0.115, 0.075) * (0.85 + 0.3 * g.g), NKIN(e + 0.0004)), NKIN(e));
    e = length(h - vec2(0.0205, zv + hv + 0.0045)) - 0.0040; nk = mix(nk, mix(vec3(0.80, 0.42, 0.34), vec3(0.20, 0.012, 0.010), NKIN(e + 0.0010)), NKIN(e)); e = nkOval(h, vec2(0.0290, zv + hv + 0.0030), vec2(0.0052, 0.0066)); nk = mix(nk, mix(vec3(0.36, 0.33, 0.44), vec3(0.075, 0.012, 0.030), NKIN(e + 0.0006)), NKIN(e));
    e = length(max(abs(h - vec2(0.0, zv)) - vec2(0.0070, hv - 0.0030), 0.0)) - 0.0030; d = length(h - vec2(0.0165, zv - 0.0045)) - 0.0052; e = min(e, d); nk = mix(nk, mix(rim, sp, smoothstep(0.0008, 0.0013, -e)), NKIN(e)); e = d + 0.0032; nk = mix(nk, vec3(0.20, 0.012, 0.010), NKIN(e));
    e = nkOval(h, vec2(0.0, zc), vec2(0.0088, hc)); d = min(e - 0.0030, length(max(abs(h - vec2(0.0, zc - hc - 0.0085)) - vec2(0.0012, 0.0070), 0.0)) - 0.0014); nk = mix(nk, mix(rim, sp, smoothstep(0.0008, 0.0013, -d)), NKIN(d)); nk = mix(nk, vec3(0.80, 0.62, 0.42), NKIN(e)); e = nkOval(h, vec2(0.0, zc), vec2(0.0062, hc * 0.66)); nk = mix(nk, vec3(0.86, 0.80, 0.72), NKIN(e)); e = nkOval(h, vec2(0.0024, zc), vec2(0.0016, hc * 0.36)); nk = mix(nk, vec3(0.62, 0.50, 0.46), NKIN(e) * 0.8);
    e = nkOval(h, vec2(0.0, uPipe.x - uPipe.y - 0.0032), vec2(0.0082, 0.0026)); nk = mix(nk, mix(vec3(0.62, 0.25, 0.20), vec3(0.34, 0.06, 0.05), NKIN(e + 0.0014)), NKIN(e));
    e = length(h - vec2(0.0, uPipe.x)) - uPipe.y; nk = mix(nk, mix(vec3(0.74, 0.70, 0.62), vec3(0.62, 0.22, 0.18), NKIN(e + 0.0018)), NKIN(e)); e += 0.0030; d = NKIN(e); nk = mix(nk, vec3(0.10, 0.018, 0.014), d);
    k = smoothstep(fat, fat + 0.0010, t); c = mix(c, nk, k); hh = mix(hh, 0.0003 * g.b, k); ro = mix(ro, 0.48, k); }
#elif KIND == 3
  c = mix(yl, vec3(0.80, 0.66, 0.60), smoothstep(-0.0002, 0.0003, t - fat));
#endif
  vec3 skn = mix(vec3(0.82, 0.55, 0.44), vec3(0.90, 0.70, 0.60), smoothstep(0.0027, 0.0036, s)); k = 1.0 - smoothstep(0.0042, 0.0048, s + 0.0010 * (g.r - 0.5)); c = mix(c, skn, k); hh = mix(hh, 0.0, k); ro = mix(ro, 0.5, k);
  k = 1.0 - smoothstep(0.0025, 0.0027, s);
  c = mix(c, uCol0, k); ro = mix(ro, 0.62, k);
  hh *= 1.0 - k;
  { vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, m.n), r2 = cross(m.n, dx); float dt = dot(dx, r1); float px = length(fwidth(vP)), hx = clamp(dFdx(hh) * uScale, -px, px), hy = clamp(dFdy(hh) * uScale, -px, px); vec3 gd = sign(dt) * (hx * r1 + hy * r2); m.n = normalize(abs(dt) * m.n - gd * 0.45 * (1.0 - smoothstep(0.0004, 0.0016, px / uScale))); }
  m.col = c; m.rough = ro; m.metal = 0.0; m.wrap = 0.35; m.coat = 0.0 * (1.0 - k); m.thin = 0.25 * (1.0 - k); m.open = vBake.x; m.sun = vBake.y; ${QUIET} fxCov *= fxEdge(uLine - at.y); }
`;
  // muscle, whole: fibres along it, a thin wet film over them
  const FIBRES = `
{ vec4 a = texture2D(uMeat, vec2(vUv.x * 7.1, vUv.y * 0.9)), b = texture2D(uMeat, vec2(vUv.x * 18.6 + 0.3, vUv.y * 2.1)); float red = smoothstep(0.42, 0.75, 1.0 - m.col.g / max(m.col.r, 1e-3)), f = 0.6 * a.b + 0.4 * b.b;
  m.col *= mix(1.0, 0.72 + 0.5 * f, red); m.col = mix(m.col, vec3(0.58, 0.36, 0.30), 0.28 * red * (1.0 - smoothstep(0.02, 0.22, a.b))); m.rough += 0.12 * (0.5 - f); }
`;
  // the head's section: the flu story's picture over it (its own head's: sets/head.js there), pale and dark in each tissue and its fine relief; lit as if the light came with the eye, for the half behind lies in its own shadow
  // (told apart from across the room, too: the brain's inner face as folds and furrows, not as grey and white; the tongue paler than what lies under it, the throat dark, the hollows of the nose deep. The same words stand in
  // src/wings/nose.mjs for the giver's own section, which takes over round the palate: change both)
  const CUTTINT = 'if (k == 6) s = vec3(min(s.r, 0.0) * 1.25 + max(s.r, 0.0) * 0.25, s.gb * 1.8); m.col *= k == 12 ? vec3(1.30, 1.38, 1.34) : k == 13 || k == 14 ? vec3(0.74, 0.66, 0.68) : k == 15 ? vec3(1.12, 1.16, 1.10) : k == 22 ? vec3(0.70, 0.60, 0.62) : k == 3 || k == 4 ? vec3(1.06) : k == 6 ? vec3(1.10, 0.98, 0.96) : vec3(1.0); if (k > 22 && k < 27) m.col *= mix(vec3(0.30, 0.17, 0.17), vec3(1.16, 1.10, 1.10), smoothstep(0.10, 0.72, m.open));';
  const SECTION = `
{ fxCov *= smoothstep(0.004, 0.014, abs(dot(m.n, V))); vec3 s = mix(vec3(0.5), texture2D(uCut, vUv).rgb, smoothstep(0.02, 0.26, vFlat)) * 2.0 - 1.0; int k = int(vK + 0.5); if (k == ${X.cut.hair}) { s = vec3(0.0); float q = vUv.x * 26.0 + vUv.y * 2.2 + 0.7 * sin(vUv.x * 9.0) + 0.25 * sin(vUv.x * 41.0 + vUv.y * 3.0), a = min(fract(q), 1.0 - fract(q)), w = fwidth(q); m.col *= mix(0.90, 0.80 + 0.20 * smoothstep(0.0, 0.40, a), smoothstep(0.7, 0.2, w)); m.coat = 0.0; }
  ${CUTTINT} m.col *= s.r > 0.0 ? mix(vec3(1.0), uPale[k], s.r) : mix(vec3(1.0), uDark[k], -s.r);
  vec3 q1 = dFdx(vP), q2 = dFdy(vP), a = cross(q2, m.n), b = cross(m.n, q1); vec2 u1 = dFdx(vUv), u2 = dFdy(vUv); vec3 tu = a * u1.x + b * u2.x, tv = a * u1.y + b * u2.y; float iv = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-20)); m.n = normalize(m.n - (tu * s.g + tv * s.b) * iv * 0.42); m.rough = clamp(m.rough * (1.0 - 0.18 * s.r), 0.08, 1.0);
  float fc = max(dot(m.n, V), 0.0), look = smoothstep(0.30, 0.92, fc); m.open = max(m.open, 0.46 + 0.42 * fc); m.sun = max(m.sun, 0.34 * fc * fc); m.emi += m.col * 0.09; m.coat *= smoothstep(0.32, 0.85, fc); m.rough = mix(max(m.rough, 0.95), m.rough, look); }
`;
  // a wall's profile: [metres, share of the fat, share of the muscle, stands out, kind (-2 on the skin, -1 its rounded edge), open to the sky]
  const PROF = [[-.0038, 0, 0, -.0016, -2, 1], [-.0012, 0, 0, .0002, -2, 1], [-.0004, 0, 0, .0005, -2, 1], [.0002, 0, 0, .0002, -1, 1], [.0007, 0, 0, 0, 0, 1], [.0026, 0, 0, 0, 0, .95], [.0027, 0, 0, -.0005, 0, .8], [.0046, 0, 0, -.0004, 0, .85], [.0046, .04, 0, .0004, 0, .9], [.0046, .25, 0, .0018, 0, 1], [.0046, .55, 0, .0021, 0, 1], [.0046, .85, 0, .0014, 0, .9], [.0046, 1, 0, 0, 0, .7], [.0046, 1, .1, -.0004, 0, .7], [.0046, 1, .35, .0004, 0, .8], [.0046, 1, .7, .0005, 0, .75], [.0046, 1, .95, 0, 0, .6], [.0046, 1, 1, -.0012, 0, .5], [.0046, 1, .99, -.005, 0, .3], [.0046, 1, .96, -.011, 0, .1]];
  const band = (() => {
    const R = PROF.length, n = (NU + 1) * R, P = new Float32Array(3 * n), N = new Float32Array(3 * n), W = new Float32Array(4 * n), A = new Float32Array(3 * n), I = [], at = q => q[0] + q[1] * .014 + q[2] * .012;
    for (let i = 0; i <= NU; i++) for (let r = 0; r < R; r++) { const q = PROF[r], a = PROF[Math.max(0, r - 1)], b = PROF[Math.min(R - 1, r + 1)], k = i * R + r, d = Math.max(at(b) - at(a), 2e-4); P[3 * k] = i; N[3 * k + 2] = 1; W.set(q.slice(0, 4), 4 * k); A.set([q[4], r > R - 4 ? (r - R + 4) * 1.2 : Math.max(-1.6, Math.min(1.6, -(b[3] - a[3]) / d)), q[5]], 3 * k); if (i < NU && r < R - 1) I.push(k, k + 1, k + R, k + 1, k + R + 1, k + R); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aW', new THREE.BufferAttribute(W, 4)); g.setAttribute('aS', new THREE.BufferAttribute(A, 3)); g.setIndex(I); return g;
  })();
  // what a line at height y has not passed yet, and what it has
  const below = (g, y) => { const R = g.userData.rows; let i = 0; while (i < R.length - 1 && R[i][1] > y + .03) i++; g.setDrawRange(3 * R[i][2], Infinity); }, above = (g, y) => { const R = g.userData.rows; let i = R.length; while (i > 1 && R[i - 1][0] < y - .03) i--; g.setDrawRange(0, i < R.length ? 3 * R[i][2] : Infinity); };
  const CLOTH = { value: new THREE.Color('#c9cbcd').convertSRGBToLinear() };
  for (const w of ['w', 'm']) {
    const g = fig[w] = new THREE.Group(), share = { value: 1 }, turn = v4(), turnM = { value: new THREE.Matrix3() }, open = v4(), line = { value: 9 }, calm = { value: 0 }, ball = v4(), x = X[w], col = w === 'w' ? '#ece2d6' : '#e8dfd4'; turn.value.y = 1;
    for (const i of [0, 1]) MODELS.geo('shell', w + ['', '_lining'][i]).setAttribute('aStage', new THREE.BufferAttribute(MODELS.arr('shell', w + '_stage' + i), 4, true));
    const near = MODELS.geo('shell', w), hollow = MODELS.geo('shell', w + '_lining'), V = a => ({ value: new THREE.Vector3(...a) }), hm = x.move.head, am = x.move.arm, move = { value: new THREE.Vector2() }, M = { uEl: V(am.slice(0, 3)), uHinge: V(am.slice(3, 6)), uFore: V(am.slice(6, 9)), uHeadC: V(hm.slice(0, 3)), uHeadV: V(hm.slice(3, 6)), uHeadY: { value: new THREE.Vector2(hm[6], hm[7]) }, uMove: move }, U = { uTurn: turn, uTurnM: turnM, uOpen: open, uLine: line, ...M }, VS = '#ifdef attribute\n' + SWAY + '#endif\n';
    const skin = FX.solid(set, { geo: near, hole: ball, col, rough: .58, coat: .30, thin: .35, wrap: .25, uv: true, near: 1, soft: true, part: share, grain: { tile: 2, scale: 62, bump: .34, col: .07, rough: .16 }, uniforms: Object.assign({ uSheet: { value: MODELS.tex('shell', w) }, uCloth: { value: MODELS.tex('shell', w + '_cloth') }, uClothC: CLOTH }, U), head: HEAD + VS, fhead: 'uniform sampler2D uSheet, uCloth; uniform mat3 uTurnM; uniform vec3 uClothC; ', move: KEYED + CUTAT, body: BODY });
    const lined = FX.solid(set, { geo: hollow, hole: ball, col: '#a8564c', rough: .6, wrap: .3, near: 1, soft: true, part: share, side: THREE.BackSide, uniforms: { ...U, uCalm: calm }, head: HEAD + VS, fhead: 'uniform float uCalm; ', move: LINED, body: LINING });
    const mesh = new THREE.Mesh(near, skin), inner = new THREE.Mesh(hollow, lined); g.add(mesh); inner.visible = false; g.add(inner);
    // (each mesh's triangles lie in rows from the crown down; a mesh of its own over the same numbers, so that each draws only the rows on its side of the line)
    const part = (name, hid) => { const g0 = MODELS.geo('shell', w + name), q = new THREE.BufferGeometry(); if (hid !== undefined && !g0.attributes.aHid) g0.setAttribute('aHid', new THREE.BufferAttribute(MODELS.arr('shell', w + '_hid' + hid), 1, true)); for (const n in g0.attributes) q.setAttribute(n, g0.attributes[n]); q.setIndex(g0.index); q.userData = Object.assign({ rows: x.rows[name.slice(1)] }, g0.userData); q.boundingBox = g0.boundingBox; q.boundingSphere = g0.boundingSphere; return q; };
    const G = { near: 1, part: share, uniforms: { uLine: line } }, back = part('_night'), dark = new THREE.Mesh(back, FX.solid(set, { ...G, geo: back, col: '#080e1a', rough: .95, wrap: .2, soft: true, side: THREE.BackSide, head: GLASSHEAD, move: DARK, body: DARKBODY })), forms = [dark]; dark.userData.form = -1; mesh.geometry = part(''); mesh.geometry.setAttribute('aStage', near.attributes.aStage); mesh.geometry.setAttribute('aHem', new THREE.BufferAttribute(MODELS.arr('shell', w + '_hem'), 1, true)); mesh.geometry.setAttribute('aLift', new THREE.BufferAttribute(MODELS.arr('shell', w + '_lift'), 2, true));
    // (0: the figure one goes to; 1: the two at home, a third of the triangles)
    for (const [f, sk, bo, h] of [[0, '', '_bones', 0], [1, '_far', '_bones1', 2]]) {
      const a = part(sk, h), b = part(bo, h + 1), clear = new THREE.Mesh(a, FX.glass(set, { ...G, geo: a, col: '#cfe2f6', rough: .30, cover: .03, edge: .40, shine: .2, emi: [.46, .66, .92], head: CLEARHEAD, move: CLEAR, body: CLEARBODY })), bones = new THREE.Mesh(b, FX.glass(set, { ...G, geo: b, col: '#c3d6ea', rough: .5, cover: .05, edge: .62, shine: .12, emi: [.34, .46, .60], head: CLEARHEAD, move: CLEAR, body: CLEARBODY }));
      bones.renderOrder = 30; clear.renderOrder = 31; for (const e of [bones, clear]) { e.userData.form = f; forms.push(e); }
    }
    for (const a of forms) { a.visible = false; g.add(a); }
    // the rings as numbers a corner can read
    const r16 = MODELS.arr('shell', w + '_ring'), f = new Float32Array(r16.length); for (let i = 0; i < f.length; i++) { const c = i % 12; f[i] = r16[i] / 32767 * (c < 3 ? .5 : c < 6 ? .1 : 1); }
    const ring = new THREE.DataTexture(f, NU * 3, NO * 4, THREE.RGBAFormat, THREE.FloatType); ring.needsUpdate = true;
    const walls = OPS.map((o, i) => {
      const at = v4(); at.value.set(0, i * NO, (x.sign || [1, -1, -1, 1])[i], [-1, -2, -3, -1][i]); const mat = FX.solid(set, { ...(i === 2 ? { hole: ball } : {}), rough: .5, coat: .25, thin: .2, wrap: .35, near: 1, part: share, uniforms: { uRing: { value: ring }, uAt: at, uTurn: turn, uMid: { value: new THREE.Vector3(...x.mid[i]) }, uMidF: { value: new THREE.Vector3(...x.mid[i]) }, uMeat: { value: MODELS.tex('shell', 'meat', { repeat: true }) }, uRibs: { value: MODELS.tex('shell', w + '_ribs') }, uBox: { value: new THREE.Vector4(...x.ribs) }, uCol0: { value: new THREE.Color(col).convertSRGBToLinear() }, uScale: { value: 1 }, uCalm: i ? { value: 0 } : calm, uLine: line, ...(i === 2 ? { uHead: { value: new THREE.Matrix3().fromArray(x.axes) }, uNeck: { value: new THREE.Vector4(...x.neck) }, uPipe: { value: new THREE.Vector2(x.neck[4], x.neck[5]) } } : {}), ...M },
        defines: { KIND: i }, head: 'varying vec4 vS; varying vec3 vF, vT; varying float vL0;\n#ifdef attribute\n' + WALL.replace(/varying [^;]*; /g, '').replace(/varying float vL0;/, '') + SWAY + '#endif\n', fhead: 'uniform float uCalm; uniform sampler2D uMeat, uRibs; uniform vec4 uBox; uniform vec3 uMidF, uCol0; uniform float uScale, uLine; ' + (i === 2 ? NECK : ''), move: WALLED, body: CUTFACE });
      const a = new THREE.Mesh(band, mat); a.frustumCulled = false; a.visible = false; a.userData.at = at; g.add(a); return a;
    });
    // what lies in the opened head's middle, and under the arm's skin
    const cutGeo = MODELS.geo('shell', w + '_head'), plate = new THREE.Mesh(cutGeo, FX.solid(set, { geo: cutGeo, hole: ball, rough: .42, coat: .34, wrap: .26, uv: true, near: 1, part: share, side: THREE.DoubleSide, uniforms: { ...M, uAcross: V(x.axes.slice(0, 3)), uCut: { value: MODELS.tex('shell', 'cut') }, uPale: { value: X.cut.pale.map(a => new THREE.Vector3(...a)) }, uDark: { value: X.cut.dark.map(a => new THREE.Vector3(...a)) } }, head: VS + '\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying float vK; varying float vFlat;\n#ifdef attribute\nuniform vec3 uAcross;\n#endif\n', fhead: `uniform sampler2D uCut; uniform vec3 uPale[${X.cut.pale.length}], uDark[${X.cut.pale.length}]; `, move: 'vK = aKind.x; vFlat = abs(dot(n, uAcross)); sway(p, n, 0.0);', body: SECTION }));
    const flesh = new THREE.Mesh(MODELS.geo('shell', w + '_arm'), FX.solid(set, { geo: MODELS.geo('shell', w + '_arm'), rough: .4, coat: .2, wrap: .35, uv: true, near: 1, part: share, uniforms: { ...M, uMeat: { value: MODELS.tex('shell', 'meat', { repeat: true }) } }, head: VS, fhead: 'uniform sampler2D uMeat; ', move: 'sway(p, n, 1.0);', body: FIBRES }));
    const vault = !x.sign ? new THREE.Group() : new THREE.Mesh(MODELS.geo('shell', w + '_vault'), FX.solid(set, { geo: MODELS.geo('shell', w + '_vault'), coat: .2, wrap: .3, near: 1, soft: true, part: share, uniforms: { ...M, uOpen: open }, head: VS + 'varying float vGo;\n', fhead: 'uniform vec4 uOpen; ', move: 'vGo = aBake.y * 2.0; vBake.y = 0.15; sway(p, n, 0.0);', body: 'fxCov *= fxEdge(vGo - uOpen.y);' }));
    for (const a of [plate, flesh, vault]) { a.visible = a.frustumCulled = false; g.add(a); }
    L.g.add(g); plate.name = 'plate ' + w; vault.name = 'vault ' + w; mesh.name = 'skin ' + w; walls.forEach((a, i) => { a.name = 'wall ' + OPS[i] + ' ' + w; }); Object.assign(g.userData, { share, calm, ball, turn, turnM, mesh, forms, line, top: near.boundingBox.max.y, open, walls, inner, plate, flesh, vault, move });
  }
  // on the way to the nose the flu story's own cut head comes in round the palate and grows over ours (src/wings/nose.mjs: its ball, the same numbers); where it stands, nothing of ours is drawn: one face, never two
  const noseBall = (w, g, b) => {
    const N = TRIP.view.who === w && TRIP.view.organ === 'nose' && GL.sets['nose:head']; b.set(0, 0, 0, 0); if (!N || !N.level || !N.level.on) return;
    const cl = x => Math.max(0, Math.min(1, x)), o = cl((-.62 - L.lw) / .34), W = WAYS.nose; if (o < .02) return;
    v3.fromArray(FITS[w].site.nose).applyMatrix4(g.matrixWorld); b.set(v3.x, v3.y, v3.z, Math.max(0, (.041 * Math.pow(o * o * (3 - 2 * o), .8) + .34 * cl((-1.2 - L.lw) / .3) ** 2) * ((W.size && W.size[w]) || 1) * .985 - .0008) * L.k)   /* (a breath smaller than theirs: no slit between) */;
  };
  return Object.assign(set, {
    mood: { top: '#2a2d33', low: '#1c1e22', pool: '#5b6068', size: 1.4 }, params: Object.fromEntries(['w', 'm'].flatMap(w => ['open', 'glass', 'head', 'skull', 'arm'].map(k => [w + '_' + k, 0])).concat([['shell_a', 1]])),
    update(S) {
      if (!L.put(S)) return;
      for (const w of ['w', 'm']) {
        const g = fig[w], u = g.userData, r = ROOT[w], on = r.on; g.visible = on > 0; if (!g.visible) continue;
        figureAt(w, g); u.share.value = on; u.turn.value.x = (((r.turn / 360) % 1) + 1) % 1; g.updateMatrixWorld(); u.turnM.value.setFromMatrix4(g.matrix);
        const gl = Math.max(0, Math.min(1, S[w + '_glass'] || 0)); u.line.value = gl > .001 ? u.top + .05 - gl * (u.top + .12) : 9; u.mesh.visible = gl < .999; const own = TRIP.view.who === w && L.lw < (u.near ? -.10 : -.16); u.near = own; { const q = TRIP.view.who === w && TRIP.view.organ ? Math.min(1, Math.max(0, (-.30 - L.lw) / .28)) : 0; u.calm.value = q * q * (3 - 2 * q); }
        noseBall(w, g, u.ball.value);
        below(u.mesh.geometry, u.line.value); for (const e of u.forms) { e.visible = gl > .001 && (e.userData.form < 0 || e.userData.form === (own ? 0 : 1)); if (e.visible) above(e.geometry, u.line.value); }
        let any = 0; OPS.forEach((o, i) => { const v = gl < .999 ? Math.max(0, Math.min(1, S[w + '_' + o] || 0)) : 0, W = u.walls[i], is = v > .004;   // (a figure all of glass is whole)
          u.open.value.setComponent(i, is ? v + .012 * Math.max(0, (v - .97) / .03) : -1); W.visible = is; W.userData.at.value.x = v; any = Math.max(any, is ? v : 0); }); u.inner.visible = u.walls[0].visible; const hv = Math.max(0, Math.min(1, S[w + '_head'] || 0)), av = Math.max(0, Math.min(1, S[w + '_arm'] || 0)), e = x => x * x * (3 - 2 * x); u.plate.visible = hv > .004 && gl < .5; u.flesh.visible = av > .004 && gl < .5; u.vault.visible = u.walls[1].visible && gl < .5; u.move.value.set(e(Math.min(1, hv * 2)), e(av));
      }
    },
    cam: SETS.shell.cams,
  });
};
SETS.shell.prep = ms => MODELS.prep('shell', ms);
SETS.shell.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -1.35, -1.6] };
// (the set alone, tools/engine/shot.mjs: from the front, three quarters, behind; faces and hands close by. Metres of the hall, as the view has them at lw .02)
SETS.shell.cams = (() => {
  const k = 1.0471, c = (az, el, d, x, y, z = 0) => [az, el, d / k, x / k, (y - .93) / k, z / k], o = { default: c(0, 3, 3.6, 0, .93) };
  // (close views from as far away, through a longer lens, --fov: what is nearer than .35 m to a headset's seat is cut away: 32 a figure, 13 trunk, 6 face, 3 an eye)
  for (const [n, x, top] of [['w', -.55, 1.55], ['m', .55, 1.70]]) for (const [a, az] of [['', 0], ['q', 35], ['r', -40], ['s', 90], ['b', 180]]) Object.assign(o, { [n + a]: c(az, 3, 3.1, x, .92), [n + 'f' + a]: c(az, 1, 3.1, x, top, .03), [n + 't' + a]: c(az, 3, 3.1, x, top - .47) });
  Object.assign(o, { we: c(-14, 0, 3.1, -.55, 1.57, .08), me: c(-14, 0, 3.1, .55, 1.725, .08), wo: c(-20, 0, 3.1, -.68, 1.12, .05), wo2: c(20, 0, 3.1, -.43, 1.12, .05), wo3: c(0, 8, 3.1, -.55, .84, .08), wh: c(-60, 0, 3.1, -.76, .82, .05), mh: c(60, 0, 3.1, .80, .9, .05), wk: c(20, 10, 3.1, -.55, .15, .05), mk: c(-20, 10, 3.1, .55, .15, .05) });
  for (const [n, x, y] of [['w', -.55, 1.44], ['m', .55, 1.56]]) for (const [b, az, el] of [['', 35, 14], ['s', 88, 4], ['r', -35, 6], ['b', 140, 14]]) o[n + 'n' + b] = c(az, el, 3.1, x, y, .02);
  return o;
})();
