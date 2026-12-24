// The egg: one human egg cell in its clear shell (zona pellucida), the corona standing on it, the cloud (cumulus) round that, its jelly as
// fine silk. Lit from behind against near black, as a planet with its air. sets/eggk.js works the ball and the cells out in every pixel;
// models/egg.mjs says where each cell sits. One unit is about 105 micrometers: the cell's radius .5, the shell's outside .70.
//   egg_near   0 only its rim is lit, from behind, a small thing in the dark .. 1 fully seen
//   egg_cloud  0 the bare egg .. 1 the corona and the whole cloud (they come from the shell outwards, and leave the other way round)
//   egg_nest   0 the egg alone .. 1 round it, as a thin shell of light, the small ovary it was made in .. 2 round that the child not yet born, a pale round .. 3 round that the
//              womb of the child's mother. Only edges and a breath of vessels; in a headset the outer one goes round behind you. On the way to egg_far 1 one goes back in through
//              them: the outer two pass, the ovary's shell takes the size and place of the ovary that comes
//   egg_last   1 the story's last picture: egg_far 1 is then the ovary's one white scar (the organ's anchor `one`), and from 1 to 0 the light comes out of it to a place far up and
//              before the ovary (view `end`; END is chosen so that the old ovary stays whole in the page's picture beside it), where it opens into the egg and stays in it: lit as at 6 to 12 s, a breath of
//              gold in its middle (uHeart), and the ovary's grains of light now a few gold motes round it
//   egg_far    0 here .. 1 a point of light at the place it has inside the ovary (OVARY3D_DATA.place.egg, the organ's own frame)
SETS.egg = calmParts(function* (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('egg'), M = MODELS.meta('egg'), n = M.n, G = new THREE.Group(), fx = FX.of(set), v3 = a => ({ value: new THREE.Vector3(...a) }), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  fx.fog(4.2, .13); set.group.add(G);
  const uCloud = { value: 1 }, uFar = { value: 0 }, uBud = { value: 0 };   // (uBud: 1 while the last picture's light has not opened yet, its cells not there; they grow out of it in full light)
  // the cloud swims, its strings as one; and it comes and goes from the shell outwards, each cell in its own time
  const SWIM = `uniform float uCloud, uFar;
vec3 swim(vec3 P, float rn) { vec3 u = normalize(P), w = sin(P.yzx * vec3(2.1, 1.7, 1.9) + uT * vec3(0.23, 0.19, 0.17) + vec3(0.0, 2.0, 4.0)); return P + (w - u * (dot(w, u) * 0.6)) * (0.055 * rn * rn + 0.002); }
float here(float rn, float j) { float a = sqrt(rn) * 0.74 + 0.10 * j; return smoothstep(a, a + 0.16, uCloud); }
`, HEAD = '#ifdef attribute\n' + SWIM + '#endif\n', RN = 'clamp((length(P) - 0.74) / 1.15, 0.0, 1.0)';
  const ball = EGGK.ball(set), U = ball.material.uniforms; const uBall = U.uA = { value: 1 }; G.add(ball); U.uLitC.value.set(1, .83, .60);
  const uLit = { value: U.uLit.value.clone() }, cells = EGGK.cells(set, n, { uniforms: { uLit, uLitC: v3([1, .86, .68]), uFront: v3([0, 0, 0]), uCloud, uFar, uBud, uHeart: U.uHeart }, head: HEAD + 'uniform float uBud, uHeart;\n', dense: .86, bump: .26, move: `
  { float rn = ${RN}, k = here(rn, S.w); vec3 u = normalize(P); S.y = min(S.y + uHeart * 0.55 * exp((0.7 - length(P)) * 3.0), 1.5); P = swim(P, rn) + u * ((1.0 - k) * (0.10 + 0.40 * S.w)); k *= smoothstep(0.1, 0.9, uA); { float bu = smoothstep(uBud - 0.25, uBud + 0.25, (1.0 - rn) * 0.5 + 0.25); k *= mix(1.0, bu, step(0.001, uBud)); P *= mix(1.0, 0.72 + 0.28 * bu, step(0.001, uBud)); } ra *= k; rb *= k; on = max(smoothstep(0.02, 0.35, k), step(0.001, uBud)) * (1.0 - uFar); }`, body: 'c += vCol * uFront * (vS.y * (0.6 + 2.0 * nv) * (0.4 + 0.6 * side));' }), CU = cells.material.uniforms;
  { const p = MODELS.arr('egg', 'pos'), q = MODELS.arr('egg', 'ax'), P = cells.at.iP, A = cells.at.iQ, s0 = MODELS.arr('egg', 's'), c0 = MODELS.arr('egg', 'col');
    // (the ones nearest to you are drawn first, so that the many behind them cost nothing: they sway, but keep their places as they are seen from every view of this set)
    const far = i => .21 * p[4 * i] - .17 * p[4 * i + 1] - .96 * p[4 * i + 2], fa = Float32Array.from({ length: n }, (_, i) => far(i)); yield; const row = Array.from({ length: n }, (_, i) => i).sort((i, j) => fa[i] - fa[j]); yield;
    for (const [j, i] of row.entries()) { if (!(j & 2047)) yield; for (let k = 0; k < 4; k++) { P[4 * j + k] = p[4 * i + k] * (k > 2 ? M.sw : M.sp); A[4 * j + k] = q[4 * i + k] * (k > 2 ? M.sw : 1 / 32767); cells.at.iS[4 * j + k] = s0[4 * i + k]; cells.at.iC[4 * j + k] = c0[4 * i + k]; } } } G.add(cells);
  yield;
  // the jelly between the cells: threads of silk, a slow shimmer running along them
  let silk;
  { yield; const tn = MODELS.arr('egg', 'tn'), tp = MODELS.arr('egg', 'tp'), tw = MODELS.arr('egg', 'tw'), C = []; for (let i = 0, o = 0; i < tn.length; i++) { const pts = []; for (let k = 0; k < tn[i]; k++, o += 3) pts.push([tp[o] * M.sp, tp[o + 1] * M.sp, tp[o + 2] * M.sp]); C.push({ pts, w: tw[2 * i], light: tw[2 * i + 1], col: i % 3 ? '#e6d6c4' : '#c9d2e6' }); if (!(i & 63)) yield; }
    silk = FX.threads(set, C, { light: .15, minPx: .6, maxPx: 2.5, order: 40, uniforms: { uCloud, uFar }, head: HEAD, move: `{ vec3 P = A; float ra = ${RN}; P = B; float rb = ${RN}, k = here(min(ra + 0.05, 1.0), 0.5); A = swim(A, ra); B = swim(B, rb); light *= k * (1.0 - uFar) * (1.0 - 0.75 * smoothstep(0.25, 0.7, rb)); }`, body: 'c *= smoothstep(0.0, 0.32, vX.y) * smoothstep(1.0, 0.55, vX.y) * (0.42 + 1.9 * pow(0.5 + 0.5 * sin(vX.y * 6.5 + vX.z * 6.2832 - uT * 0.42), 6.0));' }); G.add(silk); }
  yield;
  // the light behind it, in the haze: what makes the dark round it air and not nothing. The last one is the egg as a point of light
  const NE = 420, nest = { uC0: v3([0, 0, 0]), uR0: v3([1, 1, 1]), uC1: v3([0, 0, 0]), uR1: v3([1, 1, 1]), uC2: v3([0, 0, 0]), uR2: v3([1, 1, 1]), uOnN: v3([0, 0, 0]), uTilt: { value: new THREE.Vector4(1, 0, 1, 0) }, uStar: { value: 0 } };
  const air = FX.glow(set, 4 + NE, { light: 1, fall: 3.6, order: 20, uniforms: nest, head: 'varying float vStar;\n#ifdef attribute\nuniform vec3 uC0, uR0, uOnN; uniform vec4 uTilt; uniform float uStar;\n#endif\n', body: 'if (vStar > 0.5) c = vC * (e * e) * (1.9 * exp2(-q * 210.0) * vec3(1.0, 1.95, 4.6) + 0.60 * exp2(-q * 34.0) * vec3(1.0, 1.25, 1.7) + 0.15 * exp2(-q * 7.0));   // (the last picture\'s light and the scar\'s: a hot heart in a soft halo)\n', move: `vStar = gl_InstanceID == 2 || gl_InstanceID == 3 ? uStar : 0.0; if (r < 0.0 && uStar > 0.5) {   // (in the last picture they are what the light left behind: a few gold motes that drift round the egg)
    vec3 h = fract(P.yzx * vec3(17.3, 23.9, 31.7) + P.zxy * 5.1), w = sin(uT * vec3(0.11, 0.14, 0.09) + h * 6.283); P = uC0 + P * uR0 * (0.55 + 1.15 * h.x) + 0.22 * w; r = -r * (0.25 + 0.45 * h.y); light *= uOnN.x * 1.5 * smoothstep(0.62, 0.86, h.z) * (0.55 + 0.45 * sin(uT * (0.4 + 0.5 * h.y) + h.x * 40.0));
  } else if (r < 0.0) {   // (one of the eggs that ovary holds: a grain of light under its skin)
    float a = fract(P.x * 7.13 + P.y * 3.7) * 6.283; P *= uR0; P = uC0 + vec3(P.x * uTilt.x - P.y * uTilt.y, P.x * uTilt.y + P.y * uTilt.x, P.z); r = -r * uR0.y; light *= uOnN.x * (0.72 + 0.28 * sin(uT * 0.7 + a)); }` }), AIR = [[-.30, .36, -1.0, 1.9, 255, 200, 140, 14], [-.10, .12, -1.2, 2.7, 118, 150, 222, 9]]; AIR.forEach((a, i) => air.at.iCol.set(a.slice(4), 4 * i)); air.at.iCol.set([255, 226, 176, 0, 255, 196, 120, 0], 8); set.group.add(air);
  yield;
  { let sd = 91; const rr = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; }; for (let i = 0; i < NE; i++) { const z = 2 * rr() - 1, a = 6.2832 * rr(), c = Math.sqrt(1 - z * z), d = .70 + .22 * Math.sqrt(rr()), w = rr(), o = 4 * (4 + i); air.at.iPos.set([d * c * Math.cos(a), d * z, d * c * Math.sin(a), -(.022 + .030 * w * w)], o); air.at.iCol.set([255, 158 + 30 * rr(), 88 + 40 * rr(), 74 + 124 * w * w], o); } }
  yield;
  // the three shells: one dome round everything, each of its pixels looks along its line of sight at all three. A shell shows where one looks along it, and where its vessels run
  const shells = (() => {
    const m = FX.add(new THREE.ShaderMaterial({ name: 'egg-nest', side: THREE.BackSide, uniforms: FX.own(set, Object.assign({ uVol: { value: EGGK.tex } }, nest)), vertexShader: FX.code.shared + FX.code.vshared + `varying vec3 vD; void main() { vec3 p = position * 60.0 + fxEye(); vD = position; vec4 c = fxClip(p); gl_Position = vec4(c.xy, c.w * 0.99999, c.w); }`,
      fragmentShader: FX.code.shared + `precision highp sampler3D; varying vec3 vD; uniform sampler3D uVol; uniform vec3 uEyeN, uC0, uR0, uC1, uR1, uC2, uR2, uOnN; uniform vec4 uTilt;
// how much light a shell sends along this line: x its edge, y its broad breath, z its vessels. No two are quite round (form: a bean's bend, a pear's taper, how uneven),
// and each is lit from behind, above and to the left, so that its edge comes and goes
vec3 shell(vec3 c, vec3 R, vec2 q, float thin, float k, vec3 sd, vec3 form) {
  vec3 o = uEyeN - c, d = vD; o.xy = vec2(o.x * q.x + o.y * q.y, o.y * q.x - o.x * q.y); d.xy = vec2(d.x * q.x + d.y * q.y, d.y * q.x - d.x * q.y); o /= R; d /= R;
  float A = dot(d, d), b = dot(o, d); vec3 e = o - d * min(b / A, 0.0); { float l = length(e); e /= max(l, 1.0); } vec4 w0 = textureLod(uVol, normalize(e) * 0.115 + sd, 0.0), w1 = textureLod(uVol, normalize(e) * 0.31 + sd.yzx, 0.0);
  float g = 1.0 + form.x * (0.6 - e.x * e.x) * e.y + form.y * e.y + form.z * ((w0.b - 0.5) * 1.5 + (w1.b - 0.5) * 0.5); o /= g; d /= g; A /= g * g; b /= g * g;
  float m2 = dot(o, o) - b * b / A; vec3 lit = normalize(vec3(-0.50, 0.72, -0.30)); float li = 0.5 + 0.5 * dot(normalize(e * R), lit); li = 0.10 + 1.15 * li * li; vec3 s = vec3(0.0);
  if (m2 > 1.0) { if (b > 0.0) return s; float x = (sqrt(m2) - 1.0) / thin; return vec3(exp(-x * x * 14.0) * 0.55, exp(-x * 2.0) * 0.45, 0.0) * (li * smoothstep(0.02, 0.30, -b / A * 0.05)); }
  float h = sqrt((1.0 - m2) / A), dl = 1.0 / length(d * R); for (int i = 0; i < 2; i++) { float t = -b / A + (i == 0 ? -h : h); if (t < 0.0) continue; vec3 p = o + d * t, n = normalize(p / R); vec4 w = textureLod(uVol, p * k * 0.45 + sd, 0.0), v = textureLod(uVol, p * k + sd.zxy + 0.16 * (w.rgb - 0.5), 0.0), u = textureLod(uVol, p * k * 2.3 + sd.yxz + 0.10 * (w.rgb - 0.5), 0.0);
    float f = 1.0 - abs(dot(n, d * R)) * dl, f2 = f * f, near = smoothstep(0.02, 0.30, t * dl * 0.05), ve = max(smoothstep(0.62, 0.98, v.a), 0.55 * smoothstep(0.66, 0.98, u.a)) * (0.16 + 0.84 * f) * smoothstep(0.36, 0.62, w.b); s += vec3(f2 * f2 * f2 * 0.55, (f2 * 0.62 + 0.05) * (0.55 + 0.9 * w.b), ve) * (li * near * (i == 0 ? 1.0 : 0.75)); }
  return s; }
void main() {
  vec3 c = vec3(0.0), s;
  if (uOnN.x > 0.0) { s = shell(uC0, uR0, uTilt.xy, 0.12, 0.34, vec3(0.13, 0.41, 0.72), vec3(0.17, 0.0, 0.17)); c += uOnN.x * (vec3(1.0, 0.40, 0.26) * (s.x * 0.62) + vec3(0.60, 0.085, 0.075) * (s.y * 0.80) + vec3(0.95, 0.15, 0.10) * (s.z * 0.62)); }
  if (uOnN.y > 0.0) { s = shell(uC1, uR1, uTilt.xy, 0.09, 0.26, vec3(0.57, 0.21, 0.32), vec3(0.0, 0.05, 0.12)); c += uOnN.y * (vec3(1.0, 0.72, 0.54) * (s.x * 0.34) + vec3(0.40, 0.21, 0.17) * (s.y * 0.40) + vec3(0.72, 0.30, 0.22) * (s.z * 0.16)); }
  if (uOnN.z > 0.0) { s = shell(uC2, uR2, uTilt.zw, 0.18, 0.30, vec3(0.83, 0.61, 0.17), vec3(0.0, 0.13, 0.14)); c += uOnN.z * (vec3(0.92, 0.30, 0.20) * (s.x * 0.36) + vec3(0.42, 0.062, 0.066) * (s.y * 0.72) + vec3(0.72, 0.095, 0.080) * (s.z * 0.46)); }
  vec3 o = fxFin(c * (uA * uGain.w)); gl_FragColor = vec4(o, uAR * 0.6 * max(o.r, max(o.g, o.b))); }` })); m.toneMapped = false; m.uniforms.uEyeN = { value: new THREE.Vector3() }; set.mats.push(m);
    m.vertexShader = m.vertexShader.replace('varying vec3 vD;', 'varying vec3 vD; varying vec3 vE;').replace('vD = position;', 'vD = position; vE = fxEye();'); m.fragmentShader = m.fragmentShader.replace('varying vec3 vD;', 'varying vec3 vD, vE;').replace('uniform vec3 uEyeN, uC0', '\n#define uEyeN vE\nuniform vec3 uC0'); delete m.uniforms.uEyeN;
    const e = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), m); e.frustumCulled = false; e.renderOrder = 19; e.visible = false; set.group.add(e); return e; })();
  yield;
  // where each stands, in the egg's units with the egg at the middle: its middle, its half axes; and the ovary the first becomes, in the ovary's own (sets/organ.js, closed)
  const SH = [[-.85, .16, -.50, 3.15, 2.10, 1.90], [-.35, .10, -.6, 5.3, 3.75, 4.4], [.1, -.35, -.4, 8.2, 5.7, 7.2]], OV = [.06, .0, .0, .95, .57, .47], seated = () => (typeof XR !== 'undefined' && XR.on) || (typeof GL !== 'undefined' && !!GL.seat);
  const END = [-6.38, 5.31, 10.95], F0 = [0, 0, 0], O0 = [0, 0, 0]; let og;
  // where the light comes from in the last picture: the scar that stays lit in the old ovary, wherever that set says it is now (without the organ's `one`: the cut one's scar)
  const scar = () => { if (og === undefined && typeof GL !== 'undefined' && GL.sets) og = [GL.sets.organ, GL.sets.mark].find(q => q && (q.anchors.one || q === GL.sets.mark)) || null; const a = og && (og.anchors.one || og.anchors.scar), p = typeof a === 'function' ? a() : a; return p || F0; };
  // (the old ovary stands far off in that picture with its own dusk; so that the two together are the first picture's dark, the egg's share leaves the ovary's out)
  const MOOD = { top: '#080a12', low: '#060506', pool: '#10131f', size: .9, up: .2 }, LEAN = { top: '#040a12', low: '#060502', pool: '#000916', size: .95, up: .35 }, LASTM = Array.from({ length: 13 }, (_, i) => { const o = { size: lerp(MOOD.size, LEAN.size, i / 12), up: lerp(MOOD.up, LEAN.up, i / 12) }; for (const k of ['top', 'low', 'pool']) o[k] = '#' + [1, 3, 5].map(j => Math.round(lerp(parseInt(MOOD[k].slice(j, j + 2), 16), parseInt(LEAN[k].slice(j, j + 2), 16), i / 12)).toString(16).padStart(2, '0')).join(''); return o; });
  const E = OVARY3D_DATA.place.egg, q = new THREE.Quaternion(), ax = new THREE.Vector3(.2, 1, .1).normalize(), L1 = new THREE.Vector3(...M.lit), L0 = new THREE.Vector3(-.20, .26, -.95).normalize(), L = new THREE.Vector3();
  // (in a headset the last picture is one place for the ovary and the egg, engine/e5_xr.js: the ovary's, large and near, till the light has left it; then the story's own, for the egg is as large as the ovary)
  const XRL = { at: [0, 0, 0], big: 1, most: 1, last: true }, homeOf = q => { const a = GL.sets.organ.xr, b = OVARY3D_DATA.place.xr; for (let i = 0; i < 3; i++) XRL.at[i] = lerp(a.at[i], b.at[i], q); XRL.big = lerp(a.big, b.big, q); XRL.most = lerp(a.most, b.most, q); return XRL; };
  return Object.assign(set, { mood: MOOD, params: { egg_near: 1, egg_cloud: 1, egg_far: 0, egg_nest: 0, egg_last: 0 },
    update(S, t) {
      const f = st(0, 1, S.egg_far), nr = Math.max(clamp(S.egg_near, 0, 1), .72 * FX.u.uAR.value), la = S.egg_last > .5, tm = t, sk = la && seated() ? 1 - f : 0, s = lerp(1, .75, sk) * Math.pow(.012, f) * (1 + .005 * Math.sin(tm * .7)); set.xr = la && GL.sets.organ ? homeOf(st(.98, .60, S.egg_far)) : undefined; G.scale.setScalar(s);
      const A = la ? scar() : E, B = la ? END : O0, fp = la ? lerp(f, S.egg_far, .75) : f; const f0 = la ? .42 : .72, f1 = la ? .56 : .90; uBall.value = set.uA.value * (1 - st(f0, f1, f)); cells.visible = silk.visible = S.egg_cloud > .003 && f < (la ? .60 : .85); ball.visible = f < f1; ball.material.depthWrite = uBall.value > .98; const li = la ? st(1, .95, f) * f : 0; G.position.set(lerp(B[0], A[0], fp) - .30 * sk, lerp(B[1], A[1], fp) + .34 * li + .30 * sk, lerp(B[2], A[2], fp) + (la ? .13 * f : 0) + .22 * li); set.mood = la ? LASTM[Math.round(12 * st(1, .2, f))] : MOOD;
      uCloud.value = S.egg_cloud; uFar.value = S.egg_last > .5 ? 0 : st(.64, .84, f); uBud.value = S.egg_last > .5 ? st(.18, .60, f) : 0;
      // from the rim alone to the whole egg: the light comes round from right behind it, the cell lets more of it through (in AR never the rim alone: against a lit room that is a ghost)
      const w = st(0, 1, nr); const nn = st(.4, 2.6, S.egg_nest) * (1 - f); L.copy(L0).lerp(L1, w).normalize(); U.uLit.value.set(L.x, L.y, L.z, lerp(1.05, 1.35, w) * (1 + .9 * nn)); uLit.value.set(L.x, L.y, L.z, lerp(1.0, 2.35, w) * (1 + .5 * nn)); U.uDense.value = lerp(9, 1, w); U.uSheen.value = w; U.uSolid.value = CU.uSolid.value = w; CU.uCell.value.z = lerp(9, .86, w); CU.uCell.value.w = w;
      U.uHeart.value = la ? (.21 + .05 * Math.sin(t * .85)) * st(.62, .30, f) + 2.6 * st(.04, .44, f) : 0; U.uFront.value.set(.026 * w, .025 * w, .040 * w); CU.uFront.value.set(.046 * w, .036 * w, .040 * w);
      q.setFromAxisAngle(ax, .35 * Math.sin(tm * .045)); U.uTurn.value.set(q.x, q.y, q.z, q.w);
      const h = air.at, g = lerp(.55, 1, w) * (1 - st(.3, .9, f)), k = Math.pow(s, .7); for (let i = 0; i < 2; i++) { const a = AIR[i], o = 4 * i; h.iPos[o] = G.position.x + a[0] * s; h.iPos[o + 1] = G.position.y + a[1] * s; h.iPos[o + 2] = G.position.z + a[2] * s; h.iPos[o + 3] = a[3] * k; h.iCol[o + 3] = a[7] * g; }
      h.iPos[8] = G.position.x; h.iPos[9] = G.position.y; h.iPos[10] = G.position.z; h.iPos[11] = f > .45 ? lerp(.10, .034, st(.6, 1, f)) : nn > .01 ? 1.5 : 0; h.iCol[11] = f > .45 ? 255 * st(.55, .86, f) : 26 * nn; h.iPos[12] = h.iPos[8]; h.iPos[13] = h.iPos[9]; h.iPos[14] = h.iPos[10]; h.iPos[15] = f > .45 ? lerp(.6, .34, st(.4, 1, f)) : nn > .01 ? 3.4 : 0; h.iCol[15] = f > .45 ? 9 * st(.45, .95, f) : 14 * nn;
      // (the light of the last picture grows as it comes and is gone as the egg opens; the wide one stays behind as the glow of the scar, small and far)
      const c = h.iCol; nest.uStar.value = la ? 1 : 0; c[9] = la ? 170 : 226; c[10] = la ? 90 : 176; c[13] = la ? 138 : 196; c[14] = la ? 66 : 120;
      if (la) { const m = st(.10, .46, f), p = scar(), k3 = lerp(1.05, .42, st(.3, 1, f));   // (in a headset one is nearer to it: the egg stands a little smaller, up and to the left, so that the old ovary is seen beside it)
        h.iPos[11] = lerp(2.5, .30, st(.36, 1, f)); c[11] = 255 * Math.max(m, (.13 + .025 * Math.sin(t * .85)) * st(.62, .30, f)); h.iPos[12] = p[0] - .02; h.iPos[13] = p[1] + .03; h.iPos[14] = p[2] + .22; h.iPos[15] = k3; c[15] = lerp(255, 150, st(0, .5, f)) * st(1, .5, f); const lit = 1 - .70 * FX.u.uAR.value; c[11] *= lit; c[15] *= lit; }   // (over a lit room a light adds up to white)
      // the shells: each is lit in its turn, slowly, and stands a little way in and out as if it breathed. On the way in the outer ones go by you, the ovary's shell takes the coming ovary's place
      const ne = clamp(S.egg_nest, 0, 3), wide = seated() ? 2.1 : 1; shells.visible = ne > .002 && f < .985; nest.uOnN.value.set(st(0, 1, ne) * (1 - st(.84, 1, f)), st(1, 2, ne) * (1 - st(.05, .50, f)), st(2, 3, ne) * (1 - st(.02, .36, f)) * (wide > 1 ? 1.9 : 1)); if (la) { nest.uOnN.value.x = .9 * st(.42, .05, f); nest.uC0.value.copy(G.position); nest.uR0.value.set(2.6, 1.9, seated() ? 1.2 : 2.0); }
      if (shells.visible) { const br = 1 + .010 * Math.sin(t * .5), g1 = st(0, 1, f), k0 = Math.exp(lerp(0, Math.log(OV[3] / SH[0][3]), g1)), a = lerp(.30, .10, g1); nest.uTilt.value.set(Math.cos(a), Math.sin(a), 1, 0);
        nest.uC0.value.set(lerp(SH[0][0] * k0 + E[0] * f, OV[0], g1), lerp(SH[0][1] * k0 + E[1] * f, OV[1], g1), lerp(SH[0][2] * k0 + E[2] * f, OV[2], g1)); nest.uR0.value.set(k0 * SH[0][3], lerp(SH[0][4] * k0, OV[4], g1), lerp(SH[0][5] * k0, OV[5], g1)).multiplyScalar(br);
        const k1 = 1 + 1.1 * g1, k2 = (1 + 1.6 * g1) * wide; nest.uC1.value.set(SH[1][0], SH[1][1], SH[1][2]); nest.uR1.value.set(SH[1][3], SH[1][4], SH[1][5]).multiplyScalar(k1 * (wide > 1 ? 1.15 : 1) * (1 + .008 * Math.sin(t * .37 + 1))); nest.uC2.value.set(SH[2][0], SH[2][1], SH[2][2]); nest.uR2.value.set(SH[2][3], SH[2][4], SH[2][5]).multiplyScalar(k2 * (1 + .007 * Math.sin(t * .29 + 2))); }
      shells.material.depthTest = air.material.depthTest = la || f < .62;   // (the ovary that comes in dark under them does not cut them out: they fade as light on it, and the egg stays a point of light in it)
      air.sent();
    },
    anchors: { cell: [0, 0, .50], zona: [.50, .36, .20], polar: [.27, .39, .26], corona: [.80, -.50, .20], light: E, center: [0, 0, 0] }, labels: [],
    // (far: the join with the ovary, its view `whole`: the same six numbers; end: the first picture as it stands at 2.2 s, at the place where the last one is)
    cam: { default: [-18, 9, 4.4, 0, 0, 0], all: [-18, 9, 5.5, 0, 0, 0], small: [-30, 6, 7.0, 0, 0, 0], end: [-4, 8, 6.3, END[0], END[1], END[2]], near: [-12, 10, 2.6, 0, 0, 0], nest: [-14, 7, 16, -.2, 0, 0], far: (OVARY3D_DATA.place.view || {}).whole || [-14, 8, 5.0, .12, .12, 0] },
    controls: [], explore: () => ({ egg_near: 1, egg_cloud: 1, egg_far: 0, egg_nest: 0, egg_last: 0 }), api: () => ({ cells: n }) });
});
SETS.egg.prep = ms => EGGK.prep(ms) && MODELS.prep('egg', ms);
