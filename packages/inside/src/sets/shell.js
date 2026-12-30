// The two figures: unglazed porcelain, closed, opened and as glass (models/shell*.py makes them; notes/shell.md). Params: SPEC.md, section 3; where each stands: ROOT (world.js).
SETS.shell = function (K) {
  const { THREE } = K, set = K.newSet('shell'), L = TRIP.level(set, SETS.shell.world), fig = {}, v4 = () => ({ value: new THREE.Vector4() }), v3 = new THREE.Vector3();
  FX.of(set).gain(.92, .84, .6);
  const OPS = ['open', 'skull', 'head', 'arm'], NU = 192, NO = 17;
  // (sway: the forearm lifts as the arm opens, the head straightens as it is cut through its middle)
  // An opening has its whole outline from the first moment. A thin line draws itself on the figure (LINE of the way), then the piece inside it, cloth, skin and wall, comes loose as a lid, goes a hand's breadth forward and clears evenly.
  // Only the head goes by stages, along its middle plane. aStage: at each point of the skin when the trunk's, the skull's, the head's, the arm's opening takes it, 1 on the last line; vCut over nought: gone. uGo: which stand
  // open; uLid: how far a lid has come (metres) and which it is (1 trunk, 2 skull, 4 arm; 0: the figure itself), drawn by the same program over the few triangles inside its line. uInk: how far down each line is drawn, and how dark
  const HEAD = `uniform vec4 uTurn, uOpen, uGo, uLid, uInkY, uInk;
#ifdef attribute
attribute vec4 aKind, aStage; attribute vec2 aLift, aSoft; attribute float aHem;
#endif
varying vec4 vCut; varying float vFree, vHem, vLine;
`, SWAY = `uniform vec3 uEl, uHinge, uFore, uHeadC, uHeadV; uniform vec2 uHeadY, uMove;
vec3 fxRot(vec3 v, vec3 w) { float a = length(w); if (a < 1e-5) return v; vec3 k = w / a; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
void sway(inout vec3 p, inout vec3 n, float arm) {
  if (uMove.y > 0.0 && arm > 0.0) { vec3 r = uHinge * (arm * uMove.y * smoothstep(-0.04, 0.04, dot(p - uEl, uFore))); p = uEl + fxRot(p - uEl, r); n = fxRot(n, r); }
  if (uMove.x > 0.0) { vec3 r = uHeadV * (uMove.x * smoothstep(uHeadY.x, uHeadY.y, p.y)); p = uHeadC + fxRot(p - uHeadC, r); n = fxRot(n, r); } }
`, CUTAT = 'vHem = aHem * 0.065535 - (0.0165 + 0.0045 * sin(p.y * 13.0 + 1.0) + 0.0025 * sin(p.x * 31.0)); vCut = uOpen - aStage * 2.0 - 0.006; vLine = p.y; p += uLid.xyz; ', CUT = '{ vec4 q = mix(vec4(-1.0), vCut, uGo); float e = -max(max(q.x, q.y), max(q.z, q.w)); if (uLid.w > 0.5) e = uLid.w < 1.5 ? -vHem : uLid.w < 2.5 ? vCut.y : vCut.w; fxCov *= clamp(e / clamp(fwidth(e), 1e-6, 0.05) + 0.5, 0.0, 1.0); }',
    // (the line: a fine dark cut, a millimetre and a half or a pixel and a half)
    INK = `if (dot(uInk, vec4(1.0)) > 0.0) { vec4 a = vec4(vHem, vCut.y, 1.0, vCut.w), f = max(fwidth(a), vec4(1e-6)); a = clamp((max(vec4(0.0008, 0.0, 0.0, 0.0), 0.8 * f) - abs(a)) / f + 0.5, 0.0, 1.0) * step(uInkY, vec4(vLine)) * uInk; float ink = max(max(a.x, a.y), a.w); m.col *= 1.0 - 0.80 * ink; m.sun *= 1.0 - 0.5 * ink; }`;
  // how much of the key arrives at a figure turned: eight eighths of a turn were worked out, the two next to where it stands are mixed (aCol, aKind hold them; porcelain has one colour)
  const KEYED = `{ float a = uTurn.x * 8.0, i = floor(a), f = a - i; vec4 k0 = aCol, k1 = aKind / 255.0; int q = int(i); float s0 = q < 4 ? k0[q] : k1[q - 4]; int r = q == 7 ? 0 : q + 1; float s1 = r < 4 ? k0[r] : k1[r - 4]; vBake.y = mix(mix(s0, s1, f), aLift.y, uMove.y); vFree = mix(1.0, max(1.0, aLift.x * 3.0), uMove.y); vCol = vec4(uCol, uRM.x); }
// (a hem is thinner than a pixel from a few steps away: there it takes the cloth's own direction and light, or its sides would flicker)
if (aSoft.x > 0.0) { float px = length((modelViewMatrix * vec4(p, 1.0)).xyz) / (length(modelViewMatrix[0].xyz) * uPx * projectionMatrix[1][1]), f = smoothstep(0.0006, 0.0018, px); n = normalize(mix(n, fxOct((aSoft * 255.0 - 1.0) / 127.0 - 1.0), f)); vBake.x = mix(vBake.x, 0.97, f); }
sway(p, n, aBake.y);
`;
  // (the light's own wrap round an edge is red, as in flesh: on porcelain it was a brown smudge under every jaw, ear and arm. None of it here but in ears and fingers; no fold is darker than a quarter of the sky; and what looks down has the light of the pale, sunlit floor, which the studio's picture has not)
  // the fine cuts: how the sculptor's normal differs from the form's (signed square roots), and how open to the sky it lies there. Light sinks into the clay and comes out warmer: more of it in the folds
  // the cloth ends a finger's breadth before an opening, in a hem of its own: a step up, a flat turned-in edge, its seam; the skin before it lies in its shade. vHem: metres into the cloth
  const HEM = `if (uGo.x > 0.5 && uLid.w < 0.5 && vHem < 0.03 && cl > 0.0) { float he = vHem, fw = max(fwidth(he), 1e-5); vec3 hx = dFdx(vP), hy = dFdy(vP), hg = cross(hy, m.n) * dFdx(he) + cross(m.n, hx) * dFdy(he); hg *= sign(dot(hx, cross(hy, m.n))); float hl = length(hg), near = clamp(0.00014 / fw, 0.0, 1.0), wt = max(0.0007, 0.8 * fw), wu = max(0.0007, 2.0 * fw), ws = max(0.0026, 1.5 * fw); vec3 hd = hl > 1e-12 ? hg / hl : vec3(0.0);
    float in_ = clamp(he / fw + 0.5, 0.0, 1.0), up = exp(-max(he, 0.0) / wu) * in_, seam = exp(-pow((he - 0.0062) / wt, 2.0)); m.n = normalize(m.n - hd * near * (1.1 * up - 0.5 * seam * sign(he - 0.0062))); float sh = 0.72 * 0.0026 / ws * exp(min(he, 0.0) / ws) * (1.0 - in_); m.open *= (1.0 - sh) * (1.0 - 0.30 * seam * near); m.sun *= 1.0 - sh; cl *= in_; if (ct.r * ct.g > 0.5) fxCov *= in_; }`, BARE = 'if (uGo.x > 0.5 && uLid.w < 0.5 && vHem < 0.0) { e = vec3(0.0); t.a = mix(t.a, 1.0, 0.6); }';   // (BARE: the skin between the opening and the cloth keeps nothing of the folds and hems that lay on it)
  // (below the line where a head is opened the hair's relief runs out over some 25 mm: cut across, each lock would stand as a splinter under the rim)
  const BODY = `
{ vec3 gn = normalize(vN); gn *= sign(dot(gn, m.n)); vec4 t = texture2D(uSheet, vUv); vec3 e = t.rgb * 2.0 - 1.0; e *= abs(e); ${BARE} if (uGo.y > 0.5 && uLid.w < 0.5) { float q_ = 1.0 - smoothstep(0.0, 0.36, -vCut.y); e *= 1.0 - 0.92 * q_; t.a = mix(t.a, 1.0, 0.75 * q_); } m.n = normalize(m.n + uTurnM * e * uTurn.y); t.a = min(1.0, t.a * vFree); vec2 ct = texture2D(uCloth, vUv).rg; t.a = mix(t.a, clamp(vBake.x, 0.0, 1.0), step(0.5, ct.r * ct.g)); float ao = t.a / (1.0 - 0.56 * (1.0 - t.a)); m.open = min(1.0, ao * 1.04);
  float k = 1.0 - ao, tn, tn_ = ct.g; float cl = smoothstep(0.44, 0.56, ct.r); tn = ct.g * (1.0 - cl); ${HEM} vec3 bare = m.col; m.col = mix(m.col * mix(vec3(1.0), vec3(0.93, 0.84, 0.79), tn), uClothC * (1.0 - 0.10 * tn_), cl); m.rough = mix(m.rough + 0.14 * tn, 0.86, cl); float ed = 1.0 - max(dot(m.n, V), 0.0); m.emi += bare * vec3(1.0, 0.96, 0.92) * (ed * ed * ed * ed * 0.20 * m.open * (1.0 - 0.6 * cl)); m.col *= mix(vec3(1.0), vec3(0.93, 0.89, 0.85), k * 0.5); m.wrap = 0.10 * min(vBake.z, 0.3) * (1.0 - cl); m.thin = 0.30 * vBake.z * uMore.y * (1.0 - cl); m.open = max(m.open, 0.24); m.emi += m.col * uKeyC * (0.045 * m.open * smoothstep(0.25, -0.75, m.n.y + 0.35 * dot(m.n, uKey))); m.coat *= (1.0 - cl) * (1.0 - 0.7 * tn);
  // the hall in the glaze (the studio's picture has none of it): the tall windows on the sun's side, and the low sun itself, small and soft
  if (uGleam.w > 0.0 && m.coat > 0.01) { vec3 r_ = reflect(-V, normalize(gn + 0.4 * uTurnM * e * uTurn.y)); float s_ = max(dot(reflect(-V, m.n), uKey), 0.0), w_ = smoothstep(0.30, 0.85, dot(r_.xz, normalize(uKey.xz))) * smoothstep(-0.12, 0.18, r_.y) * (1.0 - smoothstep(0.70, 0.95, r_.y)); float f_ = 0.04 + 0.96 * ed * ed * ed * ed * ed; m.emi += uKeyC * (m.coat * uGleam.w * (min(f_, 0.35) * w_ * uGleam.x * min(1.0, m.open * 1.3) + min(f_, 0.06) * pow(s_, uGleam.z) * uGleam.y * m.sun)); } }   // (biscuit under a breath of glaze; cloth, lips and lids have none. The glaze fills the fine grain, gn: mirrored by every pore the window had a rim like fur)
${INK} ${CUT}
`;
  // (while one arrives at an organ all but that organ goes quiet: the same numbers as in sets/organs.js)
  const QUIET = 'm.col = mix(m.col, vec3(dot(m.col, vec3(0.35, 0.45, 0.20))) * vec3(1.06, 0.98, 0.96), 0.46 * uCalm) * (1.0 - 0.40 * uCalm);';
  // the inside of the skin, seen through an opening: a closed skin of its own, a finger's breadth further in
  const LINED = `vCut = uOpen - aStage * 2.0; vHem = 1.0; vLine = p.y; float mask = aBake.y; sway(p, n, mask); vCol = vec4(uCol, 0.35); vBake.y = 0.0; n = -n;  `, LINING = `m.open *= 0.5; ${QUIET} ${CUT}`;
  // glass: the far half of the same skin, solid and night blue, so that a figure brings its own dark into a bright hall; before it, with the organs between, one clear layer, a mirror at its edges
  const DARK = `vCol = vec4(uCol, uRM.x); vBake = vec4(0.7, 0.0, 0.0, 0.0); n = -n;`, CLEAR = `vCol = vec4(uCol, uRM.x); vBake = vec4(1.0, 1.0 - aHid, 0.0, 0.0);`;
  const DARKBODY = `{ float e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0); m.emi += vec3(0.020, 0.048, 0.090) * e * e * e; }`, FOOT = 'varying float vFt;\n#ifdef attribute\nuniform float uFoot;\n#endif\n', FOOTED = ' vFt = (p.y - uFoot) * 8.0;', FEET = 'fxCov *= clamp(vFt, 0.0, 1.0); ', CLEARHEAD = 'uniform float uFaded;\n#ifdef attribute\nattribute float aHid;\n#endif\n', CLEARBODY = `m.n = normalize(mix(V, m.n, m.sun)); m.sun = 1.0; { float e = 1.0 - abs(dot(m.n, V)); m.emi *= e * e; }`;
  const X = MODELS.meta('shell');
  // the brain's midline over that section (models/ns_head.py: its own colours and slopes, in the section's plane, cm): the head cut for the nose shows it, and the flu story's own head as it takes over (src/wings/nose.mjs), by the same words
  const MID = set.midline = { uniforms: { uMid: { value: MODELS.tex('ns_head', 'mid') }, uMids: { value: MODELS.tex('ns_head', 'mids') }, uMidB: { value: new THREE.Vector4(...MODELS.meta('ns_head').box) } }, head: 'uniform sampler2D uMid, uMids; uniform vec4 uMidB; ',
    body: at => `{ vec2 u = (${at} - uMidB.xy) / uMidB.zw, e = min(u, 1.0 - u) * uMidB.zw; float w = k > 4 && k < 11 ? smoothstep(0.0, 0.10, e.x) * smoothstep(0.0, u.y < 0.5 ? 0.7 : 0.05, e.y) : 0.0; vec3 c = texture2D(uMid, u).rgb; m.col = mix(m.col, c * c * (0.80 + 0.20 * c), w); s = mix(s, vec3(0.0, texture2D(uMids, u).gb * 2.0 - 1.0), w); }` };
  // the wall round an opening: a band along its line (ring: C, where the skin ends, and E, to the wall's inner edge; a row for each stage). aW: metres along E, then shares of the fat and of the muscle, then how far it stands out; aS: how it tilts there
  const WALL = `
attribute vec4 aW; attribute vec3 aS; uniform highp sampler2D uRing; uniform vec4 uAt, uTurn, uLid; uniform vec3 uMid; varying vec4 vS; varying vec3 vF, vT; varying float vL0;
vec4 rg(float i, float j, int q) { return texelFetch(uRing, ivec2(3 * int(mod(i, ${NU}.0)) + q, int(j)), 0); }
vec4 rat(float i, int q) { float a = uAt.x * ${NO - 1}.0, j = min(floor(a), ${NO - 2}.0); return mix(rg(i, j + uAt.y, q), rg(i, j + 1.0 + uAt.y, q), a - j); }
`, WALLED = `
{ float iu = p.x; vec4 c = rat(iu, 0), e = rat(iu, 1); vec3 tn = normalize(rat(iu + 1.0, 0).xyz - rat(iu - 1.0, 0).xyz), E = vec3(c.w, e.xy); float L = length(E); vec3 h = E / L, f = normalize(cross(tn, h)) * uAt.z, sk = -e.z * h + sqrt(max(0.0, 1.0 - e.z * e.z)) * f, tg = normalize(h - sk * dot(h, sk));
  float in0 = min(1.0, L / 0.012), rest = max(L - 0.0046 * in0, 0.0), fat = rest * e.w, mus = rest - fat, s = aW.x * in0 + aW.y * fat + aW.z * mus, big = min(1.0, L / 0.02);
  float stp = 0.0;
#if KIND == 1
  // (the head: the scalp is cut a step lower, the ring of bone stands out of it)
  if (aW.z > 0.05) { stp = aW.w > -0.003 ? 0.0062 : 0.0; if (aW.z < 0.2) s = aW.x * in0 + aW.y * fat + 0.02 * mus; }
#endif
  float mv = 1.0 - smoothstep(0.90, 0.995, uAt.x); p = aW.x < 0.0 && aW.y + aW.z == 0.0 ? c.xyz + (tg * aW.x * (0.3 + 0.7 * mv) + sk * mix(0.00015, aW.w, mv)) * in0 * step(uLid.w, 0.5) : c.xyz + h * s + f * (aW.w + stp) * big;
  n = aS.x < -1.5 ? sk : aS.x < -0.5 ? normalize(sk + f * 0.8) : normalize(f + h * aS.y); if (stp > 0.0 && aW.z < 0.2) n = normalize(f * 0.25 - h); vF = p; vT = tn; vS = vec4(s / in0, s - 0.0046 * in0, fat, mus); vL0 = aS.z; vec4 k4 = rat(iu, 2); float tk = clamp((uTurn.x > 0.5 ? uTurn.x - 1.0 : uTurn.x) * 8.0 - uAt.w, 0.0, 3.0), lit = tk < 1.0 ? mix(k4.x, k4.y, tk) : tk < 2.0 ? mix(k4.y, k4.z, tk - 1.0) : mix(k4.z, k4.w, tk - 2.0); vBake = vec4(aS.z, aW.x < 0.0 ? mix(lit, 1.0, 0.4) : lit, 0.0, 0.0); p += uMid; sway(p, n, KIND == 3 ? 1.0 : 0.0); if (uLid.w > 0.5) { n = -n; p += uLid.xyz; vBake.x = 0.8; } vCol = vec4(uCol, 0.5); }
`;
  const NECK = `uniform mat3 uHead; uniform vec4 uNeck; uniform vec2 uPipe;
#define NKIN(d) clamp(0.5 - (d) / pw, 0.0, 1.0)
float nkOval(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; float l = length(q); return (l - 1.0) * l / max(length(q / r), 1e-3); }
`;
  const CUTFACE = `
{ float s = vS.x, t = vS.y; vec3 at = vF + uMidF; float up = smoothstep(0.35, 0.65, abs(vT.y)); vec2 w1 = vec2(at.y, t + at.z * 0.3) * 20.0, w2 = vec2(at.x, t + at.z * 0.3) * 20.0; vec4 g = meat(w2, w1, up); float fat = vS.z, mus = vS.w, u = (t - fat) / max(mus, 1e-4), k;
  // fat: yellow lobes in thin pale walls, deeper in colour in their middles
  vec3 yl = mix(vec3(0.84, 0.58, 0.27), vec3(0.93, 0.70, 0.36), g.g); yl = mix(vec3(0.93, 0.79, 0.57), yl, smoothstep(0.04, 0.40, g.r)); yl = mix(yl, vec3(0.60, 0.20, 0.10), 0.35 * smoothstep(0.93, 0.99, g.g)); float hh = sqrt(g.r) * 0.0012;
  // muscle: bundles in dark red with pale films between them; at the belly three sheets, each with its white film
  vec3 rd = mix(vec3(0.33, 0.055, 0.040), vec3(0.47, 0.10, 0.070), g.a); rd = mix(vec3(0.62, 0.34, 0.27), rd, smoothstep(0.02, 0.30, g.b)); float wv = u + 0.10 * sin(at.y * 61.0 + at.x * 47.0) * sin(at.y * 23.0 - at.x * 31.0) + 0.05 * (g.b - 0.5), sh = abs(fract(wv * 2.6 + 0.35) - 0.5) / 2.6 * mus;
  vec4 rb = texture2D(uRibs, (at.xy - uBox.xy) / uBox.zw); float rd0 = (rb.r * 255.0 - 128.0) / 127.0 * 0.008, deep = rb.g * 0.04, chest = rb.a; vec3 white = vec3(0.80, 0.70, 0.62);
#if KIND == 0
  float tm = t - fat, belly = (1.0 - smoothstep(0.35, 0.65, chest)) * smoothstep(1.32, 1.26, at.y), mx = rb.b * 0.1;   // (WV: a wave along the line; where that turns from upright to level, one of y goes over into one of x, for a length mixed of the two would run a metre within the corner)
#define WV(a, b) mix(sin(at.x * a + b), sin(at.y * a + b), up)
  if (belly > 0.0) {   // the straight muscles in their white sheath, the line between them; to the sides three flat ones: the fibres of the first and the last cut across, of the middle one along
    float st = 1.0 - smoothstep(0.054, 0.062, mx), wh = max(1.0 - smoothstep(0.0025, 0.0050, mx), exp(-pow((mx - 0.060) / 0.0045, 2.0)) * 0.9), lay = u * 3.0 + 0.16 * WV(83.0, 0.0) + 0.10 * WV(211.0, 1.0), li = floor(lay), lf = abs(lay - floor(lay + 0.5)) / 3.0 * mus;
    vec4 al = meat(vec2(at.x * 7.0, tm * 85.0), vec2(at.y * 7.0, tm * 85.0), up); vec3 mid = mix(vec3(0.40, 0.085, 0.060), vec3(0.58, 0.19, 0.145), al.g) * (0.80 + 0.35 * smoothstep(0.05, 0.4, al.b)), sheets = li == 1.0 ? mid : rd * (li < 1.0 ? 1.12 : 0.86);
    sheets = mix(vec3(0.86, 0.72, 0.60), sheets, min(1.0, smoothstep(0.0003, 0.0009, lf) + step(2.5, lay) + step(lay, 0.3))); vec3 straight = rd * vec3(1.10, 1.05, 1.05); vec3 bl = mix(sheets, straight, st); float sheath = 1.0 - smoothstep(0.0006, 0.0011, min(tm, mus - tm)); bl = mix(bl, white, max(sheath * 0.9 * max(st, 0.6), wh)); rd = mix(rd, bl, belly); }
  if (belly < 1.0) {   // the chest: the great muscle before the ribs, a film, and between the ribs the short ones from one to the next, slanting
    vec4 sl = meat(vec2((at.x + tm * 0.8) * 60.0, (tm - at.x * 0.5) * 14.0), vec2((at.y + tm * 0.8) * 60.0, (tm - at.y * 0.5) * 14.0), up); vec3 bt = mix(vec3(0.36, 0.075, 0.055), vec3(0.62, 0.23, 0.18), sl.g) * (0.82 + 0.3 * smoothstep(0.04, 0.35, sl.b)); float f1 = abs(u - 0.36 - 0.03 * WV(97.0, 0.0)) * mus; vec3 ch = mix(rd * 1.05, bt, step(0.36 + 0.03 * WV(97.0, 0.0), u)); ch = mix(white, ch, smoothstep(0.0003, 0.0009, f1)); rd = mix(ch, rd, belly); }
  // (in the thick fat a thin skin of its own, and the lobes under it larger)
  { float fs = fat * (0.60 + 0.07 * WV(57.0, 0.0) + 0.04 * WV(131.0, 0.0)); yl = mix(yl, vec3(0.93, 0.80, 0.60), (1.0 - smoothstep(0.0002, 0.0007, abs(t - fs))) * smoothstep(0.009, 0.013, fat) * 0.85); }
#endif
  vec3 c = mix(yl, rd, smoothstep(-0.0004, 0.0004, t - fat + 0.0015 * (g.r - 0.5))); float hm = sqrt(g.b) * 0.0006; hh = mix(hh, hm, smoothstep(-0.0008, 0.0008, t - fat)); float ro = t < fat ? 0.52 : 0.46; vec3 low = vec3(0.0);
  c = mix(c, white * vec3(0.95, 0.75, 0.70), smoothstep(mus - 0.0014, mus - 0.0008, t - fat));
#if KIND == 0
  // a rib, cut across: a hard pale rim, inside it the red-brown sponge; near the breastbone gristle, glassy and bluish white
  { float br = 1.0 - smoothstep(0.018, 0.026, mx), vy = 0.5 + 0.5 * sin(floor(at.y * 36.0 + 0.5) * 2.4 + step(uMidF.x, at.x) * 1.3), half_ = min(0.44 * mus, mix(0.0030 + 0.0013 * vy, 0.0062, br)), mid = vS.z + mix(0.68, 0.56, br) * mus, dy = abs(t - mid + 0.0006 * WV(140.0, 0.0)), e = min(rd0, 0.0085), r2 = half_ * sqrt(clamp(1.0 - pow(1.0 - clamp(e / mix(0.0066, 0.0045, br), 0.0, 1.0), 2.0), 0.0, 1.0)), q = r2 - dy, fw = max(fwidth(q), 1e-5);
    float isB = clamp(q / fw + 0.5, 0.0, 1.0) * step(0.0001, rd0) * (1.0 - belly); if (isB > 0.0) { vec4 g2 = meat(w2 * 2.7 + 0.3, w1 * 2.7 + 0.3, up); vec3 sp = mix(vec3(0.48, 0.16, 0.095), vec3(0.88, 0.69, 0.52), smoothstep(0.86, 0.34, g2.r)), bn = mix(vec3(0.90, 0.83, 0.70), sp, smoothstep(0.0007, 0.0011, q + 0.0003 * (g2.g - 0.5))); float gs = rb.b * (1.0 - belly); bn = mix(bn, mix(vec3(0.80, 0.76, 0.68), vec3(0.66, 0.68, 0.64), smoothstep(0.0, 0.0025, q)), gs);
    c = mix(c, bn, isB); hh = mix(hh, 0.0005 * smoothstep(0.0, 0.001, q) - 0.0007 * smoothstep(0.34, 0.86, g2.r) * smoothstep(0.0007, 0.0011, q) * (1.0 - gs), isB); ro = mix(ro, mix(0.55, 0.38, gs), isB); } }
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
  k = uLid.w > 0.5 ? 1.0 : 1.0 - smoothstep(0.0025, 0.0027, s);   // (a lid's rim: porcelain through and through)
  c = mix(c, uCol0, k); ro = mix(ro, 0.62, k);
  hh *= 1.0 - k;
  { vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, m.n), r2 = cross(m.n, dx); float dt = dot(dx, r1); float px = length(fwidth(vP)), hx = clamp(dFdx(hh) * uScale, -px, px), hy = clamp(dFdy(hh) * uScale, -px, px); vec3 gd = sign(dt) * (hx * r1 + hy * r2); m.n = normalize(abs(dt) * m.n - gd * 0.45 * (1.0 - smoothstep(0.0004, 0.0016, px / uScale))); }
  m.col = c; m.rough = ro; m.metal = 0.0; m.wrap = 0.35; m.thin = 0.25 * (1.0 - k); m.open = vBake.x; m.sun = vBake.y; ${QUIET} }
`;
  // muscle, whole: fibres along it, a thin wet film over them
  const FIBRES = `
{ vec4 a = texture2D(uMeat, vec2(vUv.x * 7.1, vUv.y * 0.9)), b = texture2D(uMeat, vec2(vUv.x * 18.6 + 0.3, vUv.y * 2.1)); float red = smoothstep(0.42, 0.75, 1.0 - m.col.g / max(m.col.r, 1e-3)), f = 0.6 * a.b + 0.4 * b.b;
  m.col *= mix(1.0, 0.72 + 0.5 * f, red); m.col = mix(m.col, vec3(0.58, 0.36, 0.30), 0.28 * red * (1.0 - smoothstep(0.02, 0.22, a.b))); m.rough += 0.12 * (0.5 - f);
  if (uEnds > 0.0) { float k = mix(1.0, smoothstep(0.01, 0.20, vUv.y) * smoothstep(0.98, 0.72, vUv.y), uEnds); m.col *= k; m.coat *= k; m.emi += (1.0 - k) * vec3(0.012, 0.022, 0.040); fxCov *= clamp(k * 5.0, 0.0, 1.0); } }
`;
  // the head's section: the flu story's picture over it (its own head's: sets/head.js there), pale and dark in each tissue and its fine relief; lit as if the light came with the eye, for the half behind lies in its own shadow
  // (told apart from across the room, too: the brain's inner face as folds and furrows, not as grey and white; the tongue paler than what lies under it, the throat dark, the hollows of the nose deep. The same words stand in
  // src/wings/nose.mjs for the giver's own section, which takes over round the palate: change both)
  const CUTTINT = 'if (k == 6) s = vec3(min(s.r, 0.0) * 1.25 + max(s.r, 0.0) * 0.25, s.gb * 1.8); m.col *= k == 12 ? vec3(1.30, 1.38, 1.34) : k == 13 || k == 14 ? vec3(0.74, 0.66, 0.68) : k == 15 ? vec3(1.12, 1.16, 1.10) : k == 22 ? vec3(0.70, 0.60, 0.62) : k == 3 || k == 4 ? vec3(1.06) : k == 6 ? vec3(1.10, 0.98, 0.96) : vec3(1.0); if (k > 22 && k < 27) m.col *= mix(vec3(0.30, 0.17, 0.17), vec3(1.16, 1.10, 1.10), smoothstep(0.10, 0.72, m.open));';
  const SECTION = `
{ fxCov *= smoothstep(0.004, 0.014, abs(dot(m.n, V))); vec3 s = mix(vec3(0.5), texture2D(uCut, vUv).rgb, smoothstep(0.02, 0.26, vFlat)) * 2.0 - 1.0; int k = int(vK + 0.5); if (k == ${X.cut.hair}) { s = vec3(0.0); float q = vUv.x * 26.0 + vUv.y * 2.2 + 0.7 * sin(vUv.x * 9.0) + 0.25 * sin(vUv.x * 41.0 + vUv.y * 3.0), a = min(fract(q), 1.0 - fract(q)), w = fwidth(q); m.col *= mix(0.90, 0.80 + 0.20 * smoothstep(0.0, 0.40, a), smoothstep(0.7, 0.2, w)); m.coat = 0.0; }
  ${CUTTINT} m.col *= s.r > 0.0 ? mix(vec3(1.0), uPale[k], s.r) : mix(vec3(1.0), uDark[k], -s.r);
  ${MID.body('vUv * vec2(24.5, 38.0) - vec2(10.0, 20.0)')}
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
  // a lid's rim is the same wall, seen from its other side
  const rim = band.clone(); { const I = band.index.array.slice(); for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; } rim.setIndex(new THREE.BufferAttribute(I, 1)); }
  // (an opening's course, its number 0 to 1: LINE of it the line, the rest the lid; a lid's way: how far, metres, along its own middle direction, and how much of that upwards)
  const LINE = .27, sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, LIDS = { 0: { far: .12, up: .25 }, 1: { far: .10, up: .5 }, 3: { far: .07, up: .1 } };
  const GLEAM = { value: new THREE.Vector4(10, 90, 60, 0) };   // (the windows, the sun, how small it is, and how much of the hall's light there is)
  const CLOTH = { value: new THREE.Color('#87807a').convertSRGBToLinear() };   // (washed linen: darker and duller than the porcelain, and neither blue nor yellow, so that the organs stay the warmest thing)
  for (const w of ['w', 'm']) {
    const g = fig[w] = new THREE.Group(), front = { value: 0 }, foot = { value: -9 }, share = { value: 1 }, bare = { value: 1 }, meat = { value: 1 }, ends = { value: 0 }, go = v4(), inkY = v4(), ink = v4(), turn = v4(), turnM = { value: new THREE.Matrix3() }, open = v4(), calm = { value: 0 }, ball = v4(), x = X[w], col = w === 'w' ? '#ece2d6' : '#e8dfd4'; turn.value.y = 1;
    for (const i of [0, 1]) MODELS.geo('shell', w + ['', '_lining'][i]).setAttribute('aStage', new THREE.BufferAttribute(MODELS.arr('shell', w + '_stage' + i), 4, true));
    const near = MODELS.geo('shell', w), hollow = MODELS.geo('shell', w + '_lining'), V = a => ({ value: new THREE.Vector3(...a) }), hm = x.move.head, am = x.move.arm, move = { value: new THREE.Vector2() }, M = { uEl: V(am.slice(0, 3)), uHinge: V(am.slice(3, 6)), uFore: V(am.slice(6, 9)), uHeadC: V(hm.slice(0, 3)), uHeadV: V(hm.slice(3, 6)), uHeadY: { value: new THREE.Vector2(hm[6], hm[7]) }, uMove: move }, U = { uTurn: turn, uTurnM: turnM, uOpen: open, uGo: go, uInkY: inkY, uInk: ink, uLid: { value: new THREE.Vector4(0, 0, 0, 0) }, ...M }, VS = '#ifdef attribute\n' + SWAY + '#endif\n';
    const clay = (part, uLid) => FX.solid(set, { geo: near, hole: ball, col, rough: .58, coat: .22, thin: .35, wrap: .25, uv: true, near: 1, soft: true, part, grain: { tile: 2, scale: 62, bump: .34, col: .07, rough: .16 }, uniforms: Object.assign({ uSheet: { value: MODELS.tex('shell', w) }, uCloth: { value: MODELS.tex('shell', w + '_cloth') }, uClothC: CLOTH, uGleam: GLEAM }, U, { uLid }), head: HEAD + VS, fhead: 'uniform sampler2D uSheet, uCloth; uniform mat3 uTurnM; uniform vec3 uClothC; uniform vec4 uGleam; ', move: KEYED + CUTAT, body: BODY }), skin = clay(bare, U.uLid);
    const lining = cuts => FX.solid(set, { geo: hollow, ...cuts, col: '#a8564c', rough: .6, wrap: .3, part: bare, side: THREE.BackSide, uniforms: { ...U, uCalm: calm }, head: HEAD + VS, fhead: 'uniform float uCalm; ', move: LINED, body: LINING }), lined = lining({ hole: ball, near: 1, soft: true });
    const mesh = new THREE.Mesh(near, skin), inner = new THREE.Mesh(hollow, lined); inner.renderOrder = 1; /* (after the organs, which hide most of it) */ g.add(mesh); inner.visible = false; g.add(inner); inner.userData.skins = [lined, lining({})]; { const x = new THREE.Mesh(hollow, inner.userData.skins[1]); x.visible = false; x.name = 'lining ' + w + ', never cut'; g.add(x); }
    // (a mesh of its own over the same numbers)
    const part = (name, hid) => { const g0 = MODELS.geo('shell', w + name), q = new THREE.BufferGeometry(); if (hid !== undefined && !g0.attributes.aHid) g0.setAttribute('aHid', new THREE.BufferAttribute(MODELS.arr('shell', w + '_hid' + hid), 1, true)); for (const n in g0.attributes) q.setAttribute(n, g0.attributes[n]); q.setIndex(g0.index); q.userData = g0.userData; q.boundingBox = g0.boundingBox; q.boundingSphere = g0.boundingSphere; return q; };
    const G = { near: 1, part: share }, back = part('_night'), dark = new THREE.Mesh(back, FX.solid(set, { ...G, geo: back, col: '#080e1a', rough: .95, wrap: .2, soft: true, side: THREE.BackSide, uniforms: { uFoot: foot }, head: FOOT, move: DARK + FOOTED, body: FEET + DARKBODY })), forms = [dark]; dark.userData.form = -3; dark.userData.rows = x.rows.night; mesh.geometry = part(''); mesh.geometry.setAttribute('aStage', near.attributes.aStage); mesh.geometry.setAttribute('aHem', new THREE.BufferAttribute(MODELS.arr('shell', w + '_hem'), 1, true)); mesh.geometry.setAttribute('aLift', new THREE.BufferAttribute(MODELS.arr('shell', w + '_lift'), 2, true)); mesh.geometry.setAttribute('aSoft', new THREE.BufferAttribute(MODELS.arr('shell', w + '_soft'), 2, true));
    const low = { value: 1 };   // (how light the bones are: a third while an organ or the arm's muscle is what one looks at)
    // (the clear skin serves both; bones 0: the figure one goes to, 1: the two at home, a third of the triangles)
    // (bones are milky glass: first their depth alone, then of all that lies one behind the other only the foremost skin. As clear shells every wall of a skull shone through every other, and it was a heap of shards)
    const see = (a, f, order, o, rows) => { for (const first of f < 0 ? [0] : [1, 0]) { const e = new THREE.Mesh(a, FX.glass(set, { ...G, geo: a, ...o, ...(f < 0 ? { uniforms: { uFoot: foot, uFront: front, uAxis: { value: new THREE.Vector2(x.mid[0][0], x.mid[0][1]) } }, head: CLEARHEAD + FOOT + 'varying float vFold;\n#ifdef attribute\nuniform vec2 uAxis; uniform float uFront;\n#endif\n', move: CLEAR + FOOTED + ' vFold = 1.0 - uFront * smoothstep(0.01, 0.05, p.z) * smoothstep(0.17, 0.12, abs(p.x - uAxis.x)) * smoothstep(0.34, 0.26, abs(p.y - uAxis.y));', body: FEET + CLEARBODY.replace('m.emi *= e * e;', 'm.emi *= e * e * vFold;') } : { uniforms: { uFaded: low, uFoot: foot }, head: CLEARHEAD + FOOT, move: CLEAR.replace('1.0 - aHid, 0.0', '1.0, aHid') + FOOTED, last: 'gl_Position.z += projectionMatrix[3][2] * 0.012 * smoothstep(0.24, 0.14, aHid);', body: FEET + SETS.shell.milk.replace('MILK', 'vBake.z').replace(/LOW/g, 'uFaded') }) })); if (first) { e.material.colorWrite = false; e.material.depthWrite = true; } e.renderOrder = order - .5 * first; e.userData.form = f; e.userData.rows = rows; forms.push(e); } };
    for (const f of [-1, -2]) { const c = part('_clear', 0); if (f < -1) c.setIndex(new THREE.BufferAttribute(MODELS.arr('shell', w + '_clear1'), 1)); see(c, f, 31, { col: '#cfe2f6', rough: .30, cover: .03, edge: .40, shine: .2, emi: [.46, .66, .92] }, x.rows[f < -1 ? 'clear1' : 'clear']); }   // (coarser for the figure one is not at)
    for (const f of [0, 1]) see(part(f ? '_bones1' : '_bones', f + 1), f, 30, { col: '#c9d6e4', rough: .5, cover: .04, edge: .50, shine: 0, emi: [.40, .54, .70] }, x.rows[f ? 'bones1' : 'bones']);
    for (const a of forms) { a.visible = false; g.add(a); }
    // the rings as numbers a corner can read
    const r16 = MODELS.arr('shell', w + '_ring'), f = new Float32Array(r16.length); for (let i = 0; i < f.length; i++) { const c = i % 12; f[i] = r16[i] / 32767 * (c < 3 ? .5 : c < 6 ? .1 : 1); }
    const ring = new THREE.DataTexture(f, NU * 3, NO * 4, THREE.RGBAFormat, THREE.FloatType); ring.needsUpdate = true;
    const reach = [0, 0]; for (let i = 0; i < NU; i++) { const o = 12 * ((NO - 1) * NU + i); reach[0] = Math.max(reach[0], Math.abs(f[o] + x.mid[0][0]) + .02); reach[1] = Math.max(reach[1], f[o + 2] + x.mid[0][2] + .02); } g.userData.reach = reach;   // (how far the opened trunk's edge stands out: to the sides, to the front)
    const wall = (i, part, lid) => {
      const at = v4(); at.value.set(1, i * NO, (x.sign || [1, -1, -1, 1])[i], [-1, -2, -3, -1][i]); const made = cuts => FX.solid(set, { ...cuts, rough: .5, thin: .2, wrap: .35, part, uniforms: { uRing: { value: ring }, uAt: at, uTurn: turn, uMid: { value: new THREE.Vector3(...x.mid[i]) }, uMidF: { value: new THREE.Vector3(...x.mid[i]) }, uMeat: { value: MODELS.tex('shell', 'meat', { repeat: true }) }, uRibs: { value: MODELS.tex('shell', w + '_ribs') }, uBox: { value: new THREE.Vector4(...x.ribs) }, uCol0: { value: new THREE.Color(col).convertSRGBToLinear() }, uScale: { value: 1 }, uCalm: i ? { value: 0 } : calm, uLid: lid, ...(i === 2 ? { uHead: { value: new THREE.Matrix3().fromArray(x.axes) }, uNeck: { value: new THREE.Vector4(...x.neck) }, uPipe: { value: new THREE.Vector2(x.neck[4], x.neck[5]) } } : {}), ...M },
        defines: { KIND: i }, head: 'varying vec4 vS; varying vec3 vF, vT; varying float vL0;\n#ifdef attribute\n' + WALL.replace(/varying [^;]*; /g, '').replace(/varying float vL0;/, '') + SWAY + '#endif\n', fhead: 'uniform float uCalm; uniform sampler2D uMeat, uRibs; vec4 meat(vec2 a, vec2 b, float up) { if (up <= 0.0) return texture2D(uMeat, a); if (up >= 1.0) return texture2D(uMeat, b); return mix(texture2D(uMeat, a), texture2D(uMeat, b), up); } uniform vec4 uBox; uniform vec3 uMidF, uCol0; uniform float uScale; uniform vec4 uLid; ' + (i === 2 ? NECK : ''), move: WALLED, body: CUTFACE }), mat = made(i === 2 ? { near: 1, hole: ball } : { near: 1 });
      const a = new THREE.Mesh(lid.value.w ? rim : band, mat); a.frustumCulled = false; a.visible = false; a.userData.at = at; g.add(a); if (!i && !lid.value.w) { a.userData.skins = [mat, made({})]; const x = new THREE.Mesh(a.geometry, a.userData.skins[1]); x.visible = false; x.name = 'wall ' + w + ', never cut'; g.add(x); } /* (organs.js, CUTS) */ return a;
    }, walls = OPS.map((o, i) => wall(i, bare, U.uLid));
    // what lies in the opened head's middle, and under the arm's skin
    const cutGeo = MODELS.geo('shell', w + '_head'), plate = new THREE.Mesh(cutGeo, FX.solid(set, { geo: cutGeo, hole: ball, rough: .42, coat: .34, wrap: .26, uv: true, near: 1, part: bare, side: THREE.DoubleSide, uniforms: { ...M, ...MID.uniforms, uAcross: V(x.axes.slice(0, 3)), uCut: { value: MODELS.tex('shell', 'cut') }, uPale: { value: X.cut.pale.map(a => new THREE.Vector3(...a)) }, uDark: { value: X.cut.dark.map(a => new THREE.Vector3(...a)) } }, head: VS + '\n#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying float vK; varying float vFlat;\n#ifdef attribute\nuniform vec3 uAcross;\n#endif\n', fhead: `${MID.head}uniform sampler2D uCut; uniform vec3 uPale[${X.cut.pale.length}], uDark[${X.cut.pale.length}]; `, move: 'vK = aKind.x; vFlat = abs(dot(n, uAcross)); sway(p, n, 0.0);', body: SECTION }));
    const flesh = new THREE.Mesh(MODELS.geo('shell', w + '_arm'), FX.solid(set, { geo: MODELS.geo('shell', w + '_arm'), rough: .4, coat: .2, wrap: .35, uv: true, near: 1, soft: true, part: meat, uniforms: { ...M, uEnds: ends, uMeat: { value: MODELS.tex('shell', 'meat', { repeat: true }) } }, head: VS, fhead: 'uniform sampler2D uMeat; uniform float uEnds; ', move: 'sway(p, n, 1.0);', body: FIBRES }));
    const vault = !x.sign ? new THREE.Group() : new THREE.Mesh(MODELS.geo('shell', w + '_vault'), FX.solid(set, { geo: MODELS.geo('shell', w + '_vault'), coat: .2, wrap: .3, near: 1, soft: true, part: bare, uniforms: { ...M, uOpen: open }, head: VS + 'varying float vGo;\n', fhead: 'uniform vec4 uOpen; ', move: 'vGo = aBake.y * 2.0; vBake.y = 0.15; sway(p, n, 0.0);', body: 'fxCov *= fxEdge(vGo - uOpen.y);' }));
    // the lids: of the skin's triangles only those that reach inside the line (corners read once), each with its rim
    const stage = near.attributes.aStage.array, hem = mesh.geometry.attributes.aHem.array, at = near.attributes.position.array, bx = near.userData.box, Y = c => bx[0][1] + bx[1][1] * at[3 * c + 1] / 65535, lids = {};
    for (const i of [0, 1, 3]) {
      const I = near.index.array, T = [], q = v4(), part = { value: 1 }, far = LIDS[i], n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), P = (k, o) => o.set(...[0, 1, 2].map(j => bx[1][j] * at[3 * k + j] / 65535)), inside = k => (i ? stage[4 * k + i] < 33200 : hem[k] < 24500); let y0 = 9, y1 = -9;
      for (let k = 0; k < I.length; k += 3) if (inside(I[k]) || inside(I[k + 1]) || inside(I[k + 2])) { T.push(I[k], I[k + 1], I[k + 2]); for (let j = 0; j < 3; j++) { const y = Y(I[k + j]); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } P(I[k], a); P(I[k + 1], b); P(I[k + 2], c); n.add(b.sub(a).cross(c.sub(a))); }
      n.normalize(); if (i === 3) n.applyAxisAngle(M.uHinge.value.clone().normalize(), M.uHinge.value.length()); n.y += far.up; n.normalize(); q.value.w = i + 1;
      const geo = new THREE.BufferGeometry(); for (const k in mesh.geometry.attributes) geo.setAttribute(k, mesh.geometry.attributes[k]); geo.setIndex(new THREE.BufferAttribute(new (near.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(T), 1)); geo.userData = near.userData; geo.boundingSphere = near.boundingSphere;
      const top = new THREE.Mesh(geo, clay(part, q)), side = wall(i, part, q); top.visible = false; top.renderOrder = side.renderOrder = 41; top.name = 'lid ' + OPS[i] + ' ' + w; side.name = "lid's rim " + OPS[i] + ' ' + w; g.add(top); lids[i] = { top, side, part, q: q.value, n, far: far.far, y0, y1 };
    }
    for (const a of [plate, flesh, vault]) { a.visible = a.frustumCulled = false; g.add(a); }
    L.g.add(g); plate.name = 'plate ' + w; vault.name = 'vault ' + w; mesh.name = 'skin ' + w; walls.forEach((a, i) => { a.name = 'wall ' + OPS[i] + ' ' + w; }); Object.assign(g.userData, { share, bare, meat, low, front, foot, go, ink, inkY, lids, calm, ball, turn, turnM, mesh, forms, open, walls, inner, plate, flesh, ends, vault, move });
  }
  // on the way to the nose the flu story's own cut head comes in round the palate and grows over ours (src/wings/nose.mjs: its ball, the same numbers); where it stands, nothing of ours is drawn: one face, never two
  // (`opened`: how far each head's lid is off, which that wing reads: on the way to another part of the body its head draws in before the face is over it, and ours is whole again as it goes)
  const opened = set.opened = { w: 0, m: 0 }; let nosed = '';
  const noseBall = (w, g, b) => {
    if (TRIP.view.organ === 'nose') nosed = TRIP.view.who; const N = nosed === w && GL.sets['nose:head']; b.set(0, 0, 0, 0); if (!N || !N.level || !N.level.on) return;
    const cl = x => Math.max(0, Math.min(1, x)), W = WAYS.nose, e = cl((opened[w] - .80) / .18), o = cl((-.62 - L.lw) / .34); if (o < .02 || e < .02) return;
    v3.fromArray(FITS[w].site.nose).applyMatrix4(g.matrixWorld); b.set(v3.x, v3.y, v3.z, Math.max(0, (.041 * Math.pow(o * o * (3 - 2 * o) * e * e * (3 - 2 * e), .8) + .34 * e * cl((-1.142 - L.lw) / .12) ** 1.5) * ((W.size && W.size[w]) || 1) * .985 - .0008) * L.k)   /* (a breath smaller than theirs, and on its last way out two centimetres behind: both are the same cut there, so what lies double is not seen, but a slit between would be) */;
  };
  return Object.assign(set, {
    mood: { top: '#2a2d33', low: '#1c1e22', pool: '#5b6068', size: 1.4 }, params: Object.fromEntries(['w', 'm'].flatMap(w => ['open', 'glass', 'head', 'skull', 'arm'].map(k => [w + '_' + k, 0])).concat([['shell_a', 1]])),
    update(S) {
      if (!L.put(S)) return; GLEAM.value.w = hallLight.now || 0;
      for (const w of ['w', 'm']) {
        const g = fig[w], u = g.userData, r = ROOT[w], on = r.on; g.visible = on > 0; if (!g.visible) continue;
        figureAt(w, g); u.share.value = on; u.turn.value.x = (((r.turn / 360) % 1) + 1) % 1; g.updateMatrixWorld(); u.turnM.value.setFromMatrix4(g.matrix);
        const gl = Math.max(0, Math.min(1, S[w + '_glass'] || 0)); u.bare.value = on * (1 - sm(gl)); u.mesh.visible = gl < .999; if (u.clears !== gl > .001) { u.clears = gl > .001; for (const m of [u.mesh, u.inner, ...u.walls, u.plate, u.flesh, u.vault]) m.renderOrder = u.clears ? 40 : m === u.inner ? 1 : 0; }   // (the glass stands there whole, and the clay clears before it, evenly)
        const own = TRIP.view.who === w && L.lw < (u.near ? -.10 : -.16); u.near = own; { const q = TRIP.view.who === w && TRIP.view.organ ? Math.min(1, Math.max(0, (-.30 - L.lw) / .28)) : 0; u.calm.value = q * q * (3 - 2 * q); const o = TRIP.view.organ, head = o === 'brain' || o === 'nose'; u.low.value = 1 - (head ? 0 : .62) * u.calm.value; if (S.org_pick > 0 && (!TRIP.view.who || TRIP.view.who === w)) u.low.value = Math.min(u.low.value, 1 - .62 * (S.org_lift || 0)); }
        opened[w] = Math.max(0, Math.min(1, S[w + '_head'] || 0)); noseBall(w, g, u.ball.value); const hv = /^(nose|brain|)$/.test(TRIP.view.organ || '') ? opened[w] : Math.max(0, Math.min(1, (opened[w] - .35) / .5));   // (on the way to another part of the body the face is whole again before the view has turned: half a second, not one)
        // (what lies far below the picture is not sent: the forms are sorted from the crown down)
        const O_ = TRIP.view.organ, foot = u.foot.value = own ? SETS.shell.foot(w) : -9;
        for (const e of u.forms) { e.visible = gl > .001 && (e.userData.form < -2 || e.userData.form === (own ? 0 : 1) || e.userData.form === (own ? -1 : -2)); if (e.visible) { const q = e.userData.rows.find(q => q[0] < foot); e.geometry.setDrawRange(0, q ? 3 * q[2] : Infinity); } }
        // (in glass the arm one goes to holds its muscles, solid and red)
        { const e = L.g.matrix.elements, f = g.matrix.elements, z = e[2] * f[8] + e[6] * f[9] + e[10] * f[10], l = Math.hypot(e[0], e[1], e[2]) * Math.hypot(f[8], f[9], f[10]); u.front.value = .8 * sm(gl) * sm((z / Math.max(l, 1e-9) - .3) / .3); }   // (seen from the front the fold under a breast is no edge of the figure: its light stays low)
        const arm = own && O_ === 'muscle' ? sm(gl) * sm((-.20 - L.lw) / .22) : 0; u.meat.value = Math.max(u.bare.value, on * arm);
        OPS.forEach((o, i) => {   // (a figure all of glass is whole)
          const v = gl < .999 ? i === 2 ? hv : Math.max(0, Math.min(1, S[w + '_' + o] || 0)) : 0, W = u.walls[i], l = u.lids[i];
          if (!l) { const is = v > .004; u.go.value.setComponent(i, 1); u.open.value.setComponent(i, is ? v + .012 * Math.max(0, (v - .97) / .03) : -1); W.visible = is; if (W.userData.skins) { const clean = gl < .01 && u.bare.value > .999 && (SETS.shell.beyond(L, g, u.reach[0], u.reach[1]) || (S.org_pick > 0 && S.org_lift > 0)) ? 1 : 0; W.material = W.userData.skins[clean]; u.inner.material = u.inner.userData.skins[clean && !u.ball.value.w ? 1 : 0]; } W.userData.at.value.x = v; return; }
          const t = Math.max(0, (v - LINE) / (1 - LINE)), off = t > 0, k = sm(v / LINE), m = off && t < 1; W.visible = off; u.go.value.setComponent(i, off ? 1 : 0); u.open.value.setComponent(i, 1.012);
          u.ink.value.setComponent(i, v > .002 ? 1 - sm(t / .2) : 0); u.inkY.value.setComponent(i, v > .002 ? l.y1 + .01 - k * (l.y1 - l.y0 + .02) : 9);
          l.top.visible = l.side.visible = m; if (m) { const f = .0006 + sm(t) * l.far; l.q.x = l.n.x * f; l.q.y = l.n.y * f; l.q.z = l.n.z * f; l.part.value = u.bare.value * (1 - sm((t - .12) / .88)); }
        });
        const av = Math.max(0, Math.min(1, S[w + '_arm'] || 0)); u.inner.visible = u.walls[0].visible; u.plate.visible = hv > .004 && gl < .999; u.flesh.visible = u.walls[3].visible || arm > .001; if (arm > .001) u.flesh.renderOrder = 0; u.ends.value = arm; u.vault.visible = u.walls[1].visible; u.move.value.set(sm(hv * 2), sm(av * (1 - gl)));
      }
    },
    cam: SETS.shell.cams,
  });
};
// bone as milky glass, for the glass figures' skeletons here and in sets/organs.js. MILK: how milky, LOW: how light the whole is
// is a figure, or what is in it, wholly beyond the plane where things are cut away before the seat? (one view unit before it, the seat 2.8 before what one looks at.) Then it wears a skin that never leaves a pixel out, and what something
// hides is never worked out. x, z: how far it reaches to each side and to the front, metres of the figure
SETS.shell.beyond = (() => { let m = null; return (L, g, x, z) => { m = m || L.g.matrix.clone(); L.g.updateMatrix(); g.updateMatrix(); const e = m.multiplyMatrices(L.g.matrix, g.matrix).elements; return e[14] + Math.abs(x * e[2]) + Math.abs(z * e[10]) + 1.9 * Math.max(0, e[6]) < 1.74; }; })();
// how far down a glass figure is sent once one is close to one of its organs, metres over its soles: some sixty-five degrees below the eye it has faded out (what stands there cost a third of all the triangles). -9: all of it
SETS.shell.foot = w => { const V = TRIP.view, s = V.who === w && V.lw < -.6 && V.organ && FITS[w].site[V.organ]; return s ? Math.max(-9, s[1] - Math.pow(10, V.lw) * 6.0 - .18) : -9; };
SETS.shell.milk = `{ float e = 1.0 - abs(dot(m.n, V)), f = MILK * (0.80 + 0.35 * e), rim = e * e * e * min(1.0, 0.2 + 1.3 * f) * LOW; vec4 n1 = vec4(m.n, 1.0); vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0), c = m.col * f * (all * 0.62 + uKeyC * (0.05 + 0.34 * max(dot(m.n, uKey), 0.0))) + m.emi * rim * 0.62; float a = clamp(f + 0.30 * rim, 0.0, 0.92); gl_FragColor = vec4(fxFin(c * uGain.w * LOW), a * LOW) * vOn * fxCov; return; }`;
SETS.shell.prep = ms => MODELS.prep('shell ns_head', ms);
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
