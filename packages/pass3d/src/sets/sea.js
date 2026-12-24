// The sea: a school of 3,214 sardines off South Africa (sets/school.js swims it, sets/fish.js draws a fish, sets/water.js the light) and a copper shark. One unit is a metre.
//   sea_k       how many neighbours each fish watches (1 to 12)
//   sea_shark   how far along its way the shark is, in metres (the story's); sea_steer 1: it swims where sea_x, sea_y, sea_z say (explore mode)
//   sea_rate    how fast time runs (1: as in life; .2: five times slower); sea_warn: each whole number passed, a warning starts at the school's edge
//   sea_foc     0 to 1: the lens looks at the shark, not at what the camera is aimed at
//   sea_links   0 to 1: the lines of sight, from each fish to the ones it watches; sea_show: the warning painted; sea_dim: the water's light
// A live simulation: what one sees depends on what came before. A jump in time finds the school at rest, or as it was when the story last passed there (SNAP).
SETS.sea = function (K) {
  const { clamp } = K, set = K.newSet('sea'), S = SCHOOL, N = S.N, V3 = THREE.Vector3, U = WATER.U, HI = LK.hi(), XRON = () => typeof XR !== 'undefined' && XR.on;
  const dome = WATER.dome(set), fish = FISH.make(set, N), cam = new V3(), loc = new V3(), dir = new V3(), inv = new THREE.Matrix4();
  S.reset(41); for (let i = 0; i < 260; i++) S.step(1 / 30);
  // ------------------------------------------------------------------------------------------------ the shark --
  const LEN = 2.6, SV = `attribute vec4 aP, aN, aCol, aLit; uniform float uS, uPh, uBend, uAm; uniform mat3 uR; uniform vec3 uP; varying vec3 vN, vW, vC, vO; varying vec4 vL;
void main() { vec3 p = aP.xyz * uS, n = aN.xyz; vO = p; float s = .5 - p.x, k = 5.2, am = uAm * (.012 + .10 * s * s), w = k * s - uPh, off = am * sin(w) + uBend * (s - .28) * (s - .28), sl = -(am * k * cos(w) + uAm * .2 * s * sin(w) + 2. * uBend * (s - .28)); p.z += off; n = normalize(vec3(n.x + n.z * sl, n.y, n.z - n.x * sl)); vec3 q = uR * (p * ${LEN.toFixed(2)}) + uP; vW = (modelMatrix * vec4(q, 1.)).xyz; vN = mat3(modelMatrix) * (uR * n); vC = aCol.rgb * aCol.rgb; vL = vec4(aLit.xy, aCol.a, aLit.w); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
  const SF = `uniform float uA, uT; uniform vec3 uCam; uniform mat4 modelMatrix; varying vec3 vN, vW, vC, vO; varying vec4 vL; ${LK.GLSL.FIN}${WATER.GLSL}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = uCam - vW; float l = length(V); V /= l; vec3 N = normalize(vN); float ao = vL.x, eye = step(.9, vL.w), s = .5 - vO.x; vec3 alb = vC;
  // finer than the mesh: five gill slits with the skin that folds over them, the mouth with a row of teeth, the nostrils, the eye's gold and its upright pupil
  if (s < .25) {
    float px = length(fwidth(vO)) * .7, y = vO.y - .004 + .010 * smoothstep(.18, 0., s), az = abs(vO.z), q = (s - .164 - 3.3 * (y + .004) * (y + .004) - .06 * y) / .0126, i = floor(q);
    if (i >= 0. && i < 5.) { float d = (fract(q) - .5) * .0126, L = smoothstep(.0245 - .0016 * i, .017 - .0016 * i, abs(y + .002)), k = .0016 / (.0016 + px); alb *= 1. - .80 * k * L * smoothstep(.0013 + px, .0002, abs(d)); alb *= 1. + .30 * k * L * smoothstep(.0030 + px, .0008, abs(d - .0028)); ao *= 1. - .35 * L * smoothstep(.0045, .0, abs(d + .0010)); }
    if (y < -.002) {
      vec2 a = vec2((s - .107) / .041, vO.z / .0440); float r = length(a), e = px / .042, fr = clamp(-a.x, 0., 1.), gap = mix(.030, .105, fr), in_ = step(a.x, .02) * smoothstep(1. + e, 1. - e, r) * smoothstep(1. - gap - e, 1. - gap + e, r);
      float tt = abs(fract(atan(a.y, -a.x) * 11.) * 2. - 1.), to = in_ * smoothstep(-e, e, r - 1. + gap * .62 * (1. - tt)) * smoothstep(.10, .35, fr);
      alb = mix(alb, mix(vec3(.050, .016, .016), vec3(.80, .80, .74), to), in_); ao *= 1. - .55 * (1. - in_) * step(a.x, .1) * smoothstep(.10, .0, abs(r - 1. + gap * .5) - gap * .5);
      alb *= 1. - .85 * smoothstep(.0034 + px, .0014, length(vec2((s - .041 + (az - .0215) * .5) * .62, (az - .0215) * 1.5)));
    }
    if (eye > .5) { vec2 b = vec2(s - .0745, y - .004); alb = mix(vec3(.30, .25, .12), vec3(.006), max(smoothstep(.0009 + px, .0, length(b * vec2(1., .42)) - .0013), smoothstep(.0046, .0060, length(b)))); }
  }
  float cs = caust(vW.xz * 1.15 - uSun.xz / uSun.y * vW.y, uT) * smoothstep(.05, .75, N.y) * uSea; float dn = .5 + .5 * N.y;
  vec3 am = mix(vec3(.010, .058, .105), vec3(.10, .40, .54), dn * dn) * (.35 + .65 * ao) + vec3(.95, 1.02, .92) * max(dot(N, uSun), 0.) * (.42 + cs * 1.25) * vL.y; vec3 c = alb * am * 1.25; float gr = vn(vO.xy * vec2(260., 420.)) * .5 + vn(vO.xz * 330.) * .5; c *= .90 + .20 * gr;
  float f = pow(1. - max(dot(N, V), 0.), 5.); c += sea(reflect(-V, N)) * (.030 + .42 * f) * (.4 + .6 * vL.w) * ao; c += eye * sea(reflect(-V, N)) * .12;
  gl_FragColor = fin(dusk(fog(c * uDim, l / length(modelMatrix[0].xyz), -V), uA), 1.);
}`;
  const sg = LK.geo('sea', 'shark'), su = { uS: { value: sg.userData.s }, uPh: { value: 0 }, uBend: { value: 0 }, uAm: { value: 1 }, uR: { value: new THREE.Matrix3() }, uP: { value: new V3() }, uCam: fish.u.uCam, ...U };
  // (kit.py centres a mesh: its middle goes back in)
  { const a = sg.attributes.aP, c = sg.userData.c, s = sg.userData.s; for (let i = 0; i < a.count; i++) for (let k = 0; k < 3; k++) a.array[4 * i + k] = clamp(Math.round((a.array[4 * i + k] / 32767 * s + c[k]) / 1.1 * 32767), -32767, 32767); su.uS.value = 1.1; }
  const shark = new THREE.Mesh(sg); shark.name = 'shark'; LK.show(set, shark, soft => LK.mat(set, SV, SF, su, { defines: soft ? { DISSOLVE: 1 } : {} }));
  // its way in the story: in from the dark, past us and round, then into the school, out towards us and away
  // (written as seen by the story's camera, which stands at 30 degrees: how far right, how high, how near)
  const WAY = new THREE.CatmullRomCurve3([[-17, -3.0, -7], [-11, -2.0, -1], [-6.5, -1.3, 2.2], [-2.2, -.85, 3.4], [1.6, -.55, 3.5], [4.8, -.25, 2.6], [6.9, 0, .7], [6.6, .1, -.9], [5.0, .1, -1.0], [3.2, .05, -.6], [1.4, 0, -.1], [-.1, -.1, .8], [-.6, -.25, 2.1], [.3, -.45, 3.3], [2.4, -.75, 3.8], [5.6, -1.2, 3.0], [9.5, -2.0, 0], [14, -3.2, -6]].map(a => new V3(.866 * a[0] + .5 * a[2], a[1], .866 * a[2] - .5 * a[0])), false, 'centripetal'), WL = WAY.getLength();
  const K3 = { p: new V3(-17, -3.5, -12), d: new V3(1, 0, 0), v: 0, ph: 0, bend: 0, on: false }, tg = new V3(), t0 = new V3(), t1 = new V3(), right = new V3(), up = new V3(), Y = new V3(0, 1, 0), m4 = new THREE.Matrix4();
  function swim(P, dt) {
    const steer = P.sea_steer > .5, on = steer || (P.sea_shark > .01 && P.sea_shark < WL - .01); shark.visible = on; S.shark.on = on ? 1 : 0; if (!on) { K3.on = false; return; }
    t0.copy(K3.p); t1.copy(K3.d);
    if (steer) {   // (it swims after the point; near it it circles)
      if (!K3.on) { K3.p.set(-9, -1.5, 3); K3.d.set(1, 0, -.2).normalize(); K3.v = 1; }
      tg.set(P.sea_x, P.sea_y, P.sea_z).sub(K3.p); const l = tg.length(); tg.multiplyScalar(1 / Math.max(l, 1e-3)); const go = clamp(l * 1.7, .9, 5); K3.v += (go - K3.v) * Math.min(1, 2.5 * dt); if (l < .7) tg.set(-K3.d.z, 0, K3.d.x); if (S.eye) { t0.set(K3.p.x - EY[0], (K3.p.y - EY[1]) * .4, K3.p.z - EY[2]); const e = t0.length(); if (e < 2.4) tg.addScaledVector(t0, (2.4 - e) * 1.6 / Math.max(e, .1)); t0.copy(K3.p); } tg.y = clamp(tg.y, -.6, .6); K3.d.lerp(tg, Math.min(1, (1.1 + .5 * K3.v) * dt)).normalize(); K3.p.addScaledVector(K3.d, K3.v * dt);
    } else { const u = clamp(P.sea_shark / WL, 0, 1); WAY.getPointAt(u, K3.p); WAY.getTangentAt(u, K3.d); K3.v = dt > 0 && K3.on ? K3.v + (Math.min(8, t0.distanceTo(K3.p) / dt) - K3.v) * Math.min(1, 6 * dt) : 1.5; }
    const side = K3.on && dt > 0 ? clamp((t1.x * K3.d.z - t1.z * K3.d.x) / dt, -2, 2) : 0; K3.bend += (side - K3.bend) * Math.min(1, 4 * dt); K3.ph += (2.2 + 2.1 * K3.v) * dt; K3.on = true;
    right.crossVectors(K3.d, Y).normalize(); up.crossVectors(right, K3.d); const rl = -.32 * K3.bend, c = Math.cos(rl), z = Math.sin(rl); tg.copy(right).multiplyScalar(c).addScaledVector(up, z); up.multiplyScalar(c).addScaledVector(right, -z); m4.makeBasis(K3.d, up, tg); su.uR.value.setFromMatrix4(m4); su.uP.value.copy(K3.p); su.uPh.value = K3.ph; su.uBend.value = K3.bend * .16; su.uAm.value = .8 + .12 * K3.v;
    for (let k = 0; k < 3; k++) { S.shark.p[k] = K3.p.getComponent(k); S.shark.d[k] = K3.d.getComponent(k); }
  }
  // --------------------------------------------------------------------------------------- the lines of sight --
  const LW = 64, LH = Math.ceil(N / LW), pos = new THREE.DataTexture(new Float32Array(4 * LW * LH), LW, LH, THREE.RGBAFormat, THREE.FloatType), nbT = new THREE.DataTexture(new Float32Array(LW * LH * S.KM), LW, LH * S.KM, THREE.RedFormat, THREE.FloatType);
  const LV = `attribute vec2 iL; uniform sampler2D uPos, uNb; uniform float uHalf, uMin, uW, uLk, uOne, uPick, uK; varying vec2 vQ; varying vec3 vC; varying float vB, vS; ${LK.GLSL.ROUND}
vec4 at(float i) { return texelFetch(uPos, ivec2(int(mod(i, ${LW}.)), int(i / ${LW}.)), 0); }
void main() { vec4 a = at(iL.x); float o = texelFetch(uNb, ivec2(int(mod(iL.x, ${LW}.)), int(iL.x / ${LW}.) + ${LH} * int(iL.y)), 0).r; vec4 b = o < 0. ? a : at(o); float mine = step(abs(iL.x - uOne), .5), seen = o < 0. ? 0. : max(smoothstep(0., 1., uLk * 1.6 - .6 * fract(iL.x * .618034)), mine * smoothstep(0., 1., uPick * 2.4 - .22 * iL.y));
  seen *= round_(a.xyz, 1.1) * round_(b.xyz, 1.1); float gr = smoothstep(0., 1., clamp(seen * 1.5, 0., 1.)); vec3 p = mix(a.xyz, mix(a.xyz, b.xyz, gr), position.x); vec4 c = modelViewMatrix * vec4(p, 1.), d = modelViewMatrix * vec4(b.xyz - a.xyz, 0.); vec3 s = normalize(cross(d.xyz + vec3(1e-5), c.xyz)); float sc = length(modelViewMatrix[0].xyz), w = uW * (1. - .25 * mine) * sc, px = w * projectionMatrix[1][1] * uHalf / max(-c.z, 1e-3), k = max(1., uMin / max(px, 1e-3)); c.xyz += s * position.y * w * k; gl_Position = projectionMatrix * c; vQ = position.xy;
  float al = max(a.w * (1. - position.x), b.w); float l = -c.z / sc, far = exp(-max(0., l - 1.8) * .42) * smoothstep(.3, 1.2, l) * mix(1., .5, step(1.5, uK)); far = max(far, .10 + .55 * step(.02, al)); vC = mix(vec3(.075, .34, .42) * mix(1., .45, uPick), vec3(1.6, .55, .07), clamp(al * 1.4, 0., 1.)) * (1. + 1.6 * al) * far; vC = mix(vC, vec3(2.4, 1.5, .35), mine); vB = seen / k * (1. + 1.6 * mine); vS = mine; if (seen < .004) gl_Position = vec4(2., 2., 2., 1.); }`;
  const LF = `uniform float uA; varying vec2 vQ; varying vec3 vC; varying float vB, vS; ${LK.GLSL.FIN} void main() { float w = 1. - vQ.y * vQ.y; vec3 c = vC * w * vB * uA; gl_FragColor = vec4(uFin > .5 ? c / (1. + max(c.b, c.r) * .5) : c, uFin > .5 ? 0. : vS * clamp(c.r * 1.2, 0., 1.)); }`;
  const nl = HI ? 3 : 2, lg = new THREE.InstancedBufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3)); lg.setIndex([0, 1, 2, 1, 3, 2]); { const a = new Float32Array(2 * N * S.KM); let q = 0; for (let j = 0; j < S.KM; j++) for (let i = 0; i < N; i++) { a[q++] = i; a[q++] = j; } lg.setAttribute('iL', new THREE.InstancedBufferAttribute(a, 2)); } lg.instanceCount = N;
  const lu = { uPos: { value: pos }, uNb: { value: nbT }, uMin: { value: .55 }, uW: { value: .0024 }, uLk: { value: 0 }, uK: { value: 7 }, uOne: { value: -1 }, uPick: { value: 0 } }, links = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: LK.uni(set, lu), vertexShader: LV, fragmentShader: LF, ...LK.OVER, side: THREE.DoubleSide })); links.frustumCulled = false; links.renderOrder = 6; links.name = 'lines of sight'; links.visible = false; set.group.add(links);
  // ------------------------------------------------------------------------------- what drifts in the water --
  const SN = HI ? 1500 : 700, sp = new Float32Array(3 * SN); { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 3 * SN; i++) sp[i] = r(); }
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const nu = { uEyeL: { value: loc }, uTs: { value: 0 }, ...U };
  const snow = new THREE.Points(ng, new THREE.ShaderMaterial({ uniforms: LK.uni(set, nu), vertexShader: `uniform float uHalf, uTs; uniform vec3 uEyeL; varying float vB; void main() { vec3 q = position + vec3(uTs * .006 + .012 * sin(uTs * .3 + position.y * 40.), -uTs * .004, uTs * .003), e = uEyeL / 9.; vec3 p = (fract(q - e) - .5 + e) * 9.; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float sc = length(modelViewMatrix[0].xyz), l = length(mv.xyz) / sc, px = (.0022 + .0035 * fract(position.x * 91.)) * projectionMatrix[1][1] * uHalf * sc / max(-mv.z, 1e-3); gl_PointSize = clamp(px * 2., 1.5, 14.); vB = min(1., px * px * 1.2) * smoothstep(4.5, 2.2, l) * smoothstep(.12, .5, l) * (.35 + .65 * fract(position.z * 57.)); }`, fragmentShader: `uniform float uA; varying float vB; ${LK.GLSL.FIN}${WATER.GLSL} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float w = (1. - d); vec3 q = vec3(.20, .42, .44) * w * w * vB * uA * uDim * uSea * .8; gl_FragColor = vec4(q, 0.); }`, ...LK.ADD })); snow.frustumCulled = false; snow.renderOrder = 5; snow.name = 'snow'; set.group.add(snow);
  // -------------------------------------------------------------------------------------------------- a frame --
  const SNAP = []; let last = -1, warned = 0, lastWarn = 0, was = 0, rest = null;
  const pack = t => ({ t, P: S.P.slice(), D: S.D.slice(), sp: S.sp.slice(), al: S.al.slice(), st: S.st.slice(), roll: S.roll.slice(), bend: S.bend.slice(), time: S.time, k: S.k }), unpack = q => { S.P.set(q.P); S.D.set(q.D); S.sp.set(q.sp); S.al.set(q.al); S.st.set(q.st); S.roll.set(q.roll); S.bend.set(q.bend); S.time = q.time; };
  rest = pack(-1);
  function run(dt, P) { if (dt <= 0) return; let n = Math.min(5, Math.max(1, Math.ceil(dt * 72 * .999 / 1.35))); const h = dt / n; while (n--) S.step(h); }
  function eyes() { const c = GL.camera; if (XRON() && GL.renderer.xr.isPresenting) c.getWorldPosition(cam); else cam.setFromMatrixPosition(c.matrixWorld); set.group.updateWorldMatrix(true, false); inv.copy(set.group.matrixWorld).invert(); loc.copy(cam).applyMatrix4(inv); dir.set(0, 0, -1).transformDirection(c.matrixWorld).transformDirection(inv); }
  // who is drawn how: the near ones finely, the far ones plainly, those behind the eye not at all
  // (the nearest first, in shells of a quarter of a metre: then a fish behind another costs nothing)
  const SH = 72, shell = new Uint8Array(N), first = new Uint16Array(SH + 1), turn = new Uint16Array(N);
  function draw() {
    const A = fish.near.a, B = fish.far.a, P = S.P, D = S.D, xr = XRON(), fine = HI && !xr, lim = fine ? 5.2 : 1.9, most = fine ? 1400 : 260, ex = loc.x, ey = loc.y, ez = loc.z, dx = dir.x, dy = dir.y, dz = dir.z, cone = xr ? -.05 : .25; let a = 0, b = 0; first.fill(0);
    for (let i = 0, j = 0; i < N; i++, j += 3) { const x = P[j] - ex, y = P[j + 1] - ey, z = P[j + 2] - ez, l = Math.sqrt(x * x + y * y + z * z); if (l > .55 && x * dx + y * dy + z * dz < cone * l) { shell[i] = 255; continue; } const q = Math.min(SH - 1, l * 4 | 0); shell[i] = q; first[q + 1]++; }
    for (let q = 0; q < SH; q++) first[q + 1] += first[q]; const all = first[SH]; for (let i = N - 1; i >= 0; i--) if (shell[i] < 255) turn[--first[shell[i] + 1]] = i;
    for (let k = 0; k < all; k++) {
      const i = turn[k], j = 3 * i, T = shell[i] < lim * 4 && a < most ? A : B, o = 12 * (T === A ? a++ : b++), al = S.al[i]; T[o] = P[j]; T[o + 1] = P[j + 1]; T[o + 2] = P[j + 2]; T[o + 3] = S.roll[i]; T[o + 4] = D[j]; T[o + 5] = D[j + 1]; T[o + 6] = D[j + 2]; T[o + 7] = S.bend[i]; T[o + 8] = al < 1.4 ? S.st[i] * Math.min(1, al / .03) * Math.exp(-al * 5.2) : 0; if (one >= 0 && (i === one || S.kin(i))) T[o + 8] = -lu.uPick.value * (i === one ? 1 : .8); T[o + 9] = S.ph[i] % 6.2831853; T[o + 10] = S.size[i]; T[o + 11] = S.seed[i] * .999 + (S.sp[i] > 1.3 ? 1 : 0);
    }
    for (const [q, n] of [[fish.near, a], [fish.far, b]]) { q.g.instanceCount = n; q.m.visible = n > 0; q.ib.clearUpdateRanges(); if (n) { q.ib.addUpdateRange(0, 12 * n); q.ib.needsUpdate = true; } }
  }
  function lines(P) {
    const v = clamp(P.sea_links, 0, 1), o1 = clamp(P.sea_one, 0, 1); lu.uLk.value = v; lu.uK.value = S.k; if (o1 > .003 && one < 0) { let b = 0, m = 1e9; for (let i = 0; i < N; i++) { const x = S.P[3 * i] - loc.x - dir.x * 2.3, y = S.P[3 * i + 1] - loc.y - dir.y * 2.3, z = S.P[3 * i + 2] - loc.z - dir.z * 2.3, d = x * x + y * y + z * z; if (d < m) { m = d; b = i; } } one = b; } else if (o1 <= .003) one = -1; if (one < 0) S.look = null; else { S.look = LK3; LK3[0] = loc.x; LK3[1] = loc.y; LK3[2] = loc.z; LK3[3] = S.P[3 * one]; LK3[4] = S.P[3 * one + 1]; LK3[5] = S.P[3 * one + 2]; LK3[6] = one; } fish.u.uPick.value = o1; lu.uOne.value = one; lu.uPick.value = o1; links.visible = v > .003 || o1 > .003; if (!links.visible) return; const a = pos.image.data, b = nbT.image.data, k = S.k; for (let i = 0; i < N; i++) { const al = S.al[i]; a[4 * i] = S.P[3 * i]; a[4 * i + 1] = S.P[3 * i + 1]; a[4 * i + 2] = S.P[3 * i + 2]; a[4 * i + 3] = al < 1.4 ? S.st[i] * Math.min(1, al / .03) * Math.exp(-al * 3.1) : 0; for (let j = 0; j < k; j++) b[j * LW * LH + i] = j < S.nk[i] ? S.nb[S.KM * i + j] : -1; }
    lg.instanceCount = N * Math.min(k, XRON() ? nl + 1 : 7); pos.needsUpdate = nbT.needsUpdate = true;
  }
  // the fish a ray (in the set's own space) goes nearest to
  function fishAt(O, D) { let b = -1, m = .30; const P = S.P; for (let i = 0; i < N; i++) { const x = P[3 * i] - O.x, y = P[3 * i + 1] - O.y, z = P[3 * i + 2] - O.z, u = x * D.x + y * D.y + z * D.z; if (u < .2) continue; const d = Math.sqrt(Math.max(0, x * x + y * y + z * z - u * u)) + .02 * u; if (d < m) { m = d; b = i; } } return b; }
  const EY = [0, 0, 0], LK3 = [0, 0, 0, 0, 0, 0, -1]; let one = -1, told = 0, sought = 14; const edgeFish = () => { let b = 0, m = -1e9; const s = S.shark; for (let i = 0; i < N; i++) { const q = s.on ? -((S.P[3 * i] - s.p[0]) ** 2 + (S.P[3 * i + 1] - s.p[1]) ** 2 + (S.P[3 * i + 2] - s.p[2]) ** 2) : S.P[3 * i] + S.P[3 * i + 2] * .12; if (q > m) { m = q; b = i; } } return b; };
  // the fish for a warning that gets stuck: one right in front of you that some few others watch, one behind the other
  function nearFish() { const kid = Array.from({ length: N }, () => []); for (let i = 0; i < N; i++) kid[S.nb[S.KM * i]].push(i); let b = 0, m = -1e9; const rx = -dir.z, rz = dir.x, rl = Math.hypot(rx, rz) || 1;
    for (let i = 0; i < N; i++) { const x = S.P[3 * i] - loc.x - dir.x * 2.1 - rx / rl * .35, y = S.P[3 * i + 1] - loc.y - dir.y * 2.1, z = S.P[3 * i + 2] - loc.z - dir.z * 2.1, d = Math.sqrt(x * x + y * y + z * z); if (d > .75) continue; const seen = new Set([i]); for (const j of seen) for (const c of kid[j]) seen.add(c); const q = Math.min(seen.size, 9) - 4 * d; if (q > m) { m = q; b = i; } } return m < -1e8 ? edgeFish() : b; }
  return CTLS(Object.assign(set, { school: S, sharp: [3, 0], fishAt, scare(i) { S.warn(told = i < 0 ? edgeFish() : i, 1); }, at: i => [S.P[3 * i], S.P[3 * i + 1] + .1, S.P[3 * i + 2]], fish, WL, links: lu,
    params: { sea_a: 0, sea_k: 7, sea_shark: 0, sea_steer: 0, sea_x: 0, sea_y: 0, sea_z: 0, sea_rate: 1, sea_warn: 0, sea_links: 0, sea_one: 0, sea_show: 0, sea_dim: 1, sea_foc: 0 },
    update(P, t) {
      S.k = clamp(Math.round(P.sea_k), 1, S.KM); const story = APP.mode === 'story', now = t, d = last < 0 ? 0 : now - last; last = now;
      if (d < -.02 || d > .6) { let q = rest; if (story) for (const s of SNAP) if (s.t <= now && s.t > now - 6 && (q === rest || s.t > q.t)) q = s; unpack(q); sought = 6; K3.on = false; warned = Math.floor(P.sea_warn + 1e-6); swim(P, 0); if (q !== rest) run(Math.min(.06, now - q.t), P); }
      else if (d > 0) { const dt = d * clamp(P.sea_rate, 0, 1); swim(P, dt); run(dt, P); if (story && (!SNAP.length || now - was > 4 || now < was)) { was = now; const i = SNAP.findIndex(s => Math.abs(s.t - now) < 2); if (i >= 0) SNAP[i] = pack(now); else if (SNAP.length < 40) SNAP.push(pack(now)); } }
      else swim(P, 0);
      const w = Math.floor(P.sea_warn + 1e-6); if (w > warned) S.warn(told = S.k < 3 ? nearFish() : edgeFish(), 1); warned = w;
      eyes(); fish.u.uCam.value.copy(cam); fish.u.uShow.value = clamp(P.sea_show, 0, 1); dome.u.uEye.value.copy(loc); S.eye = EY; EY[0] = loc.x; EY[1] = loc.y; EY[2] = loc.z; const ar = XRON() && !XR.clear; U.uSea.value = ar ? 0 : 1; U.uDim.value = P.sea_dim; U.uT.value = S.time % 4096; nu.uTs.value = U.uT.value; dome.m.visible = !ar; snow.visible = !ar; lines(P); if (sought > 0) { sought--; if (P.sea_one > .003) { one = -1; lines(P); } S.part(1); lines(P); } /* (after a jump: the camera arrives a frame later; then the fish to be shown is chosen again and the way to it cleared at once) */ draw(); set.back = 0; { const o1 = one < 0 ? 0 : lu.uPick.value, f = P.sea_foc > .001 && shark.visible ? clamp(P.sea_foc, 0, 1) : 0; set.sharp[1] = Math.max(o1, f); if (f > o1) set.sharp[0] = tg.copy(K3.p).sub(loc).dot(dir) - .2; else if (o1 > 0) set.sharp[0] = tg.set(S.P[3 * one], S.P[3 * one + 1], S.P[3 * one + 2]).sub(loc).dot(dir); } set.lens = .4 * (1 - .8 * lu.uLk.value);
    },
    anchors: { mid: [0, 0, 0], told: () => [S.P[3 * told], S.P[3 * told + 1] + .12, S.P[3 * told + 2]], one: () => (one < 0 ? [0, 0, 0] : [S.P[3 * one], S.P[3 * one + 1] + .1, S.P[3 * one + 2]]), shark: () => [K3.p.x, K3.p.y, K3.p.z] },
    cam: { default: [28, -6, 7.4, 0, .1, 0], wide: [50, -14, 10.5, 0, .4, 0], low: [18, -34, 6.6, 0, .4, 0], under: [20, -60, 6.2, 0, .4, 0], near: [70, -3, 3.6, .9, .2, .5], in: [60, -8, 2.0, .4, .2, .3], hunt: [30, -9, 9.2, .87, -.2, -.5], meet: [30, -5, 7.6, 1.65, .05, -.95], race: [32, -6, 8.8, .75, .05, -.45], out: [30, -13, 8.6, .55, -.15, -.3], front: [30, -5, 7.6, .2, .05, .4], edge: [30, -5, 5.0, 1.3, .1, -.4], far: [34, -7, 4.6, -.9, .1, .9] },
    explore(c) { return { sea_k: +c.k, sea_steer: c.shark === 'no' ? 0 : 1, sea_show: c.show === 'off' ? 0 : 1, sea_links: c.links === 'on' ? 1 : 0, sea_rate: c.rate === 'slow' ? .14 : 1, sea_shark: 0, sea_warn: 0, sea_one: 0, sea_dim: 1, sea_foc: 0 }; },
  }), 'sea', [['shark', ['me', 'own', 'no']], ['k', ['7', '5', '3', '2', '1']], ['show', ['on', 'off']], ['links', ['off', 'on']], ['rate', ['1', 'slow']]]);
};
SETS.sea.prep = () => LK.need('sea');
