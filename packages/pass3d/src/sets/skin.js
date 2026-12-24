// Skin from above: 3,214 cells side by side, a scratch, and the message that runs from cell to cell and closes it. Each cell is a low dome; where two domes meet the
// higher one hides the other, so the cells share out the ground between them by themselves, as cobblestones do. One unit is about 160 micrometres, a cell about 18 across.
//   skin_in     0 to 1: the lights come down out of the net before and go into the cells' nuclei
//   skin_cut    0 to 1: the scratch runs through, from left to right; the cells in its way come off
//   skin_h      hours since then: the message (the ERK wave: about 1.5 micrometres a minute, Hiratsuka 2015 eLife) runs from the edge into the skin, wave after wave; the cells creep in
//   skin_msg    how brightly it is shown
//   skin_stuck  0 to 1: one cell in which the switch is stuck, and its daughters: skin_mound 0 to 1 how far they have piled up; skin_cure 0 to 1: they fall silent
SETS.skin = function (K) {
  const { clamp } = K, set = K.newSet('skin'), HI = LK.hi(), N = 3214, A = .113, V3 = THREE.Vector3, sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)); let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // the cells' places: the 3,214 nearest to the middle of a loose honeycomb, then pushed a little apart
  const pts = []; { const h = A * Math.sqrt(3) / 2; for (let j = -45; j <= 45; j++) for (let i = -45; i <= 45; i++) { const x = (i + (j & 1) * .5) * A + (rnd() - .5) * A * .62, z = j * h + (rnd() - .5) * A * .62; pts.push([x, z, x * x + z * z]); } pts.sort((a, b) => a[2] - b[2]); pts.length = N; }
  { const G = 90, L = 9, c = L / G, cell = p => clamp(Math.floor((p[0] + L / 2) / c), 0, G - 1) + G * clamp(Math.floor((p[1] + L / 2) / c), 0, G - 1); for (let it = 0; it < 4; it++) { const B = Array.from({ length: G * G }, () => []); pts.forEach((p, i) => B[cell(p)].push(i)); const mv = pts.map(() => [0, 0]); pts.forEach((p, i) => { const q = cell(p), x = q % G, y = (q / G) | 0; for (let v = Math.max(0, y - 1); v <= Math.min(G - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(G - 1, x + 1); u++) for (const j of B[u + G * v]) { if (j === i) continue; const a = p[0] - pts[j][0], b = p[1] - pts[j][1], d = Math.hypot(a, b); if (d < A * .98 && d > 1e-6) { const k = (A * .98 - d) / d * .26; mv[i][0] += a * k; mv[i][1] += b * k; } } }); pts.forEach((p, i) => { p[0] += mv[i][0]; p[1] += mv[i][1]; }); } }
  const WW = .62, WV = x => .16 * Math.sin(x * 1.25 + .5) + .06 * Math.sin(x * 3.1 + 1.7), hill = (x, z) => .13 * Math.sin(x * .9 + .6) * Math.cos(z * .8) + .07 * Math.sin(x * 1.7 - z * 1.3 + 2.);
  const GL_ = `float wv(float x) { return .16 * sin(x * 1.25 + .5) + .06 * sin(x * 3.1 + 1.7); } float hill(vec2 p) { return .13 * sin(p.x * .9 + .6) * cos(p.y * .8) + .07 * sin(p.x * 1.7 - p.y * 1.3 + 2.); }
`;
  // the mound of the cells that never stop: places in a heap round SQ, the innermost first
  const SQ = [1.30, 1.02], NM = 520, heap = []; for (let i = 0; i < NM; i++) { const u = (i + .5) / NM, a = i * 2.39996, r = .62 * Math.cbrt(u), y = 1 - ((i * .7548777) % 1), q = Math.sqrt(1 - y * y); heap.push([r * q * Math.cos(a), r * y * .72, r * q * Math.sin(a), r]); }
  const NT = N + NM, iA = new Float32Array(4 * NT), iB = new Float32Array(4 * NT); let lost = 0;
  pts.forEach((p, i) => { const d = p[1] - WV(p[0]), off = Math.abs(d) < WW / 2 + (rnd() - .5) * .03; if (off) lost++; iA.set([p[0], p[1], d, off ? 1 : 0], 4 * i); iB.set([rnd(), rnd(), rnd(), 0], 4 * i); }); heap.forEach((p, i) => { iA.set([p[0], p[2], p[1], 2], 4 * (N + i)); iB.set([rnd(), rnd(), rnd(), p[3] / .62], 4 * (N + i)); });
  const rows = HI ? [.28, .52, .74, .90, 1] : [.45, .78, 1], sides = HI ? 20 : 11, dp = [0, 0, 0], di = []; rows.forEach((r, j) => { for (let k = 0; k < sides; k++) { const a = (k + (j & 1) * .5) / sides * 6.28318; dp.push(r * Math.cos(a), 0, r * Math.sin(a)); } const s = 1 + j * sides; for (let k = 0; k < sides; k++) { const n = (k + 1) % sides; if (!j) di.push(0, s + n, s + k); else { const o = s - sides; di.push(o + k, o + n, s + k, o + n, s + n, s + k); } } });
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); g.setIndex(di); g.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 4)); g.instanceCount = NT;
  const u = { uCut: { value: 0 }, uH: { value: 0 }, uMsg: { value: 0 }, uIn: { value: 1 }, uStuck: { value: 0 }, uMound: { value: 0 }, uCure: { value: 0 }, uSQ: { value: new THREE.Vector2(...SQ) }, uPt: { value: new THREE.Vector4(9, 9, 0, 0) } };
  // where a cell is and how awake: closing in, the message's waves (the first one sharp, those after it broader and weaker), and how far each has come
  const MOVE = `uniform float uCut, uH, uMsg, uIn, uStuck, uMound, uCure, uT; uniform vec2 uSQ; uniform vec4 uPt; ${GL_}
float shut(float h) { return smoothstep(.4, 7.6, h); }
float wave(float d, float h, float j) { float a = 0.; for (int k = 0; k < 4; k++) { float t = h - .05 - float(k) * 2.35, f = t * .56 - d + j * .11, on = smoothstep(0., .07, f) * exp(-max(f, 0.) * (k == 0 ? 3.0 : 3.8)); a = max(a, step(0., t) * on * (k == 0 ? 1. : .82) * exp(-d * .20)); } return a; }
`;
  // a soft noise: worked out on a computer, looked up in a small picture on a headset or a phone (the same noise, a sixth of the work)
  const NOISE = HI ? `float h1(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }` : 'uniform sampler2D uNs; float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return texture2D(uNs, (i + f + .5) / 128.).r; }';
  if (!HI) { const a = new Uint8Array(128 * 128).map(() => rnd() * 256), t = new THREE.DataTexture(a, 128, 128, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; u.uNs = { value: t }; }
  const VS = `attribute vec4 iA, iB; uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying vec4 vQ; varying vec4 vW; varying float vR; varying vec3 vT; ${MOVE}${LK.GLSL.ROUND}${LK.GLSL.HAZE}
void main() {
  float kind = iA.w, r = length(position.xz), e = 0., act = 0., bad = 0., s = 1., rad = .098; vec2 c = iA.xy, l = position.xz; vec3 q; float lift = 0., spin = 0.;
  if (kind < 1.5) {
    float d = abs(iA.z) - ${(WW / 2).toFixed(3)}, sg = sign(iA.z), cut = smoothstep(-3.6, 3.6, c.x) , gone = clamp((uCut * 1.3 - cut) * 5., 0., 1.);
    if (kind > .5) { lift = gone * (1. - .45 * gone) * (.10 + .34 * iB.x * iB.x); s = 1. - smoothstep(.30, .95, gone); spin = gone * (iB.y - .35) * 4.; c += gone * vec2(.35 + .5 * iB.z, sg * (.05 + .22 * iB.x)) * .8; if (s < .01) { gl_Position = vec4(2., 2., 2., 1.); return; } }
    else { float op = step(.5, gone), cl = shut(uH) * op, k = exp(-max(d, 0.) * 1.15); e = op * exp(-max(d, 0.) * 9.) * (1. - smoothstep(6.4, 7.8, uH)); c.y -= sg * cl * ${(WW / 2 + .012).toFixed(3)} * k; float st = 1. + .85 * cl * k; rad *= 1. + .30 * cl * k + .25 * e; l.y *= mix(1., st, .7); l.y -= sg * e * .30 * smoothstep(0., 1., -sg * position.z); act = wave(max(d, 0.), uH, iB.x) * op * uMsg; }
    float pd = length(iA.xy - uPt.xy); if (uPt.z > 0.) act = max(act, smoothstep(0., .07, uPt.z * .9 - pd + iB.x * .11) * exp(-max(uPt.z * .9 - pd, 0.) * 3.2) * exp(-pd * .35) * uPt.w);
    float sq = length(iA.xy - uSQ); bad = uStuck * smoothstep(.075, .045, sq); act = max(act, uStuck * (1. - uCure) * smoothstep(.0, .5, uStuck) * .35 * exp(-sq * 3.2) * (.6 + .4 * sin(uT * 2.2 + sq * 9.)));
    if (uMound > .01 && sq < .62 * uMound * .92) lift -= .03;
  } else { float on = smoothstep(iB.w - .06, iB.w + .03, uMound * 1.04) * step(.004, uMound); s = on * (.95 + .2 * iB.x); bad = uStuck; c = uSQ + iA.xy * (.90 + .10 * on); lift = iA.z * on - .02; rad = .088; if (s < .02) { gl_Position = vec4(2., 2., 2., 1.); return; } }
  { float rd = round_(vec3(c.x, hill(c) + lift, c.y), 1.); s *= rd; if (rd < .02) { gl_Position = vec4(2., 2., 2., 1.); return; } }
  float hh = .058 * (kind > 1.5 ? .80 + .5 * iB.y : .52 + 1.05 * iB.y * iB.y), a = kind > 1.5 ? 1.15 : .46; float bl = kind > 1.5 ? 1. - r * r : 1. - r * r * (.35 + .65 * r * r); vec2 of = l * rad * s; vec2 w = c + of; float y = hill(w) + lift + (hh * bl * a * 1.25 + .012 * act - .035 * r * r * r * r) * s - e * .034 * smoothstep(.2, 1., -sign(iA.z) * position.z);
  if (kind > 1.5) { vec3 o = normalize(vec3(iA.x, iA.z + .10, iA.y) + 1e-4), t1 = normalize(cross(o, vec3(.1, .2, 1.))), t2 = cross(o, t1); q = vec3(c.x, hill(c) + lift, c.y) + (t1 * position.x + t2 * position.z) * rad * s * 1.05 + o * (bl * .058) * s; vN = normalMatrix * normalize(o + (t1 * position.x + t2 * position.z) * .85); }
  else { float cs = cos(spin), sn = sin(spin); float sl = (.30 + 1.15 * r * r) * (.75 + .5 * iB.y); vec3 n = normalize(vec3(l.x * sl, 1., l.y * sl)); if (kind > .5) { q = vec3(c.x + of.x * cs, y + of.x * sn, c.y + of.y); n = vec3(n.x * cs - n.y * sn, n.x * sn + n.y * cs, n.z); } else q = vec3(w.x, y, w.y); float hx = hill(c + vec2(.05, 0.)) - hill(c - vec2(.05, 0.)), hz = hill(c + vec2(0., .05)) - hill(c - vec2(0., .05)); n = normalize(n - vec3(hx, 0., hz) * 10.); vN = normalMatrix * n; }
  vec4 mv = modelViewMatrix * vec4(q, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vQ = vec4(position.xz, iB.xy); vW = vec4(act, bad, e, kind); vR = iB.z; vT = normalize(-mv.xyz * mat3(modelViewMatrix));
}`;
  const FS = `uniform float uA, uT, uCure, uIn; uniform vec3 uCam; varying vec3 vN, vP, vK, vY; varying vec4 vQ; varying vec4 vW; varying float vR; varying vec3 vT; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
${NOISE}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 l = vQ.xy; float r = length(l), px = fwidth(r), fine = 1. - smoothstep(.02, .09, px); vec3 V = normalize(-vP), N = normalize(vN); vec2 sd = vQ.zw * 37.;
  // the skin of a cell: tiny short ridges, a labyrinth
  float w1 = ns(l * 2.6 + sd), w2 = ns(l * 5.1 - sd), rg = abs(ns(l * 19. + w2 * 2.4 + sd) * 2. - 1.) * 1.6, rn = fine * (1. - smoothstep(.75, 1., r)); vec2 gd = vec2(dFdx(rg), dFdy(rg)); N = normalize(N + (gd.x * normalize(dFdx(vP)) + gd.y * normalize(dFdy(vP))) * .10 * rn * smoothstep(.6, .05, length(gd)));
  float ao = 1. - .80 * smoothstep(.42, .80, r), act = vW.x, bad = vW.y, quiet = bad * uCure; vec3 base = mix(vec3(.205, .066, .070), vec3(.285, .108, .098), vR); base = mix(base, vec3(.15, .042, .066), .45 * w1); base *= .86 + .30 * smoothstep(.45, .8, ns(l * 15. - sd)) * fine; base = mix(base, base * vec3(1.35, 1.12, 1.10), smoothstep(.45, .85, r));
  // (its nucleus lies deep inside: it shifts against the skin as you move, and has no hard edge)
  float nz = ns(l * 9. + sd); vec3 T = normalize(vT); vec2 nc = l - (vQ.zw - .5) * .30 - T.xz / max(T.y, .42) * .26 * (1. - r * r) * step(vW.w, 1.5); nc *= mat2(.9, .35, -.35, .9); float nd = length(nc * vec2(1., 1.16 + .2 * vR)) + .05 * (w2 - .5), nu = 0.; vec3 alb = base; if (nd < .42) { float nl = smoothstep(.085, .035, length(nc - vec2(.07, .04))) + smoothstep(.06, .02, length(nc + vec2(.09, .03))); nu = smoothstep(.42, .13, nd); alb = mix(alb, vec3(.105, .040, .082) * (.75 + .7 * nz), nu * .62) * (1. - .35 * nl * fine); } alb *= .93 + .10 * rg * rn;
  alb = mix(alb, vec3(.26, .026, .024) * (.8 + .4 * w1), bad * .75 * (1. - uCure)); alb = mix(alb, vec3(.13, .12, .15), quiet * .8);
  vec3 c = lit(alb, N, V, vK, vY, ao, .5 + .5 * ao, .35 + .65 * ao, .35 * (1. - nu * .5) * (.35 + .65 * smoothstep(.3, .9, r)), .42);
  // the message: a warm light that fills the cell, brightest in its nucleus (where the signal ends)
  float in0 = smoothstep(.95, .2, r); c += (vec3(1.7, .56, .065) * (.22 * in0 + .85 * nu) + vec3(.9, .24, .02) * .20) * act * (.55 + .45 * ao) * 1.25; c += vec3(1.5, .13, .045) * (.55 * nu + .16 * in0) * bad * (1. - uCure) * (.75 + .25 * sin(uT * 3. + vQ.z * 20.)); c += vec3(1., .72, .42) * nu * (1. - uIn) * 1.2;
  gl_FragColor = fin(dusk(veil(c), uA), 1.);
}`;
  const cells = new THREE.Mesh(g); cells.name = 'cells'; cells.renderOrder = -2; LK.show(set, cells, soft => LK.mat(set, VS, FS, u, { side: THREE.DoubleSide, defines: soft ? { DISSOLVE: 1 } : {} }));
  // what lies under them: wet, red, with fibres every way
  const RB = pts.reduce((m, p) => Math.max(m, Math.hypot(p[0], p[1])), 0) - .04;   // (the layer below ends under the outermost cells)
  const bg = new THREE.PlaneGeometry(7.6, 7.6, 72, 72); bg.rotateX(-Math.PI / 2); const bed = new THREE.Mesh(bg); bed.name = 'the layer below'; bed.renderOrder = -1;
  LK.show(set, bed, soft => LK.mat(set, `uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying vec2 vO; ${GL_}${LK.GLSL.HAZE} void main() { vec3 p = position; float d = abs(p.z - wv(p.x)); p.y = hill(p.xz) - .045 - .055 * smoothstep(.36, .10, d); vO = p.xz; vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * vec3(0., 1., 0.); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); }`,
    `uniform float uA; varying vec3 vN, vP, vK, vY; varying vec2 vO; ${LK.GLSL.ROUND}${LK.GLSL.FIN}${LK.GLSL.LIGHT}
${NOISE}
float fb(vec2 p) { float a = 0.; vec2 q = p + .25 * vec2(ns(p * 3.), ns(p * 3. + 9.)); for (int i = 0; i < 4; i++) { float t = float(i) * 1.13 + .4; vec2 d = vec2(cos(t), sin(t)), e = vec2(-d.y, d.x); float v = ns(vec2(dot(q, d) * 5., dot(q, e) * 70.) + float(i) * 17.); a = max(a, smoothstep(.55, .95, v)); } return a; }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  if (length(vO) > ${RB.toFixed(3)} || length(vO - uRound.xz) > uRound.w * .93) discard;
  float f = fb(vO), n = ns(vO * 9.); vec3 N = normalize(vN + (dFdx(f) * normalize(dFdx(vP)) + dFdy(f) * normalize(dFdy(vP))) * -.5), V = normalize(-vP); vec3 alb = mix(vec3(.085, .008, .010), vec3(.30, .075, .060), f * .75) * (.7 + .6 * n); vec3 c = lit(alb, N, V, vK, vY, .55 + .45 * f, .7, .8, .1, .85); gl_FragColor = fin(dusk(veil(c), uA), 1.); }`, u, { defines: soft ? { DISSOLVE: 1 } : {} }));
  // ------------------------------------------------------------------------------------------------ the lights --
  const fly = DOTS.fly(set, { c0: '#ff9a5a', c1: '#ffd9a0', s0: .030, s1: .034, swirl: .30, seed: 23 }), T = fly.to; pts.forEach((p, i) => { T[3 * i] = p[0]; T[3 * i + 1] = hill(p[0], p[1]) + .06; T[3 * i + 2] = p[1]; }); let paired = false;
  const base = i => { const p = pts[i]; return [p[0], hill(p[0], p[1]) + .06, p[1]]; }, cellAt = (x, z) => { let b = -1, m = 1e9; for (let i = 0; i < N; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - z) ** 2; if (d < m) { m = d; b = i; } } return m < A * A ? b : -1; };
  set.uHz = set.uHz || { value: new THREE.Vector4(1e6, 0, 0, 0) }; set.uEdge.value.set(2.35, 3.6, .97); set.uMood.value.set(.92, .62);
  const PT = { x: 0, z: 0, t0: -99, on: false };
  return CTLS(Object.assign(set, { N, lost, pts, base, cellAt, hill, tap(x, z) { PT.x = x; PT.z = z; PT.t0 = -1; PT.on = true; }, groundAt(O, D) { let q = -O.y / D.y; if (!(q > 0)) return null; for (let i = 0; i < 3; i++) q = (hill(O.x + D.x * q, O.z + D.z * q) + .05 - O.y) / D.y; return [O.x + D.x * q, O.y + D.y * q, O.z + D.z * q]; },
    params: { skin_a: 0, skin_in: 1, skin_cut: 0, skin_h: 0, skin_msg: 1, skin_stuck: 0, skin_mound: 0, skin_cure: 0 },
    update(S, t) {
      if (PT.on && PT.t0 < 0) PT.t0 = t;
      u.uCut.value = clamp(S.skin_cut, 0, 1); u.uH.value = Math.max(0, S.skin_h); u.uMsg.value = clamp(S.skin_msg, 0, 1); u.uStuck.value = clamp(S.skin_stuck, 0, 1); u.uMound.value = clamp(S.skin_mound, 0, 1); u.uCure.value = clamp(S.skin_cure, 0, 1); const inn = clamp(S.skin_in, 0, 1); u.uIn.value = sm((inn - .7) / .3);
      if (inn < .999) { if (!paired) { paired = true; const W = GL.sets.world, F = fly.from, Q = new Float32Array(3 * N); for (let i = 0; i < N; i++) { const q = W.at(i, 1); Q[3 * i] = q[0]; Q[3 * i + 1] = q[1]; Q[3 * i + 2] = q[2]; } const w = DOTS.pair(Q, T); for (let j = 0; j < N; j++) for (let k = 0; k < 3; k++) F[3 * j + k] = Q[3 * w[j] + k]; fly.done(); } } else paired = false;
      fly.put(inn, inn < .999 ? 1 - sm((inn - .88) / .12) : 0); const p = PT.on && APP.mode === 'explore' ? t - PT.t0 : 99; u.uPt.value.set(PT.x, PT.z, p < 14 && p >= 0 ? p * .45 : 0, p < 14 ? 1 : 0); set.back = .6; set.lens = 1;
    },
    anchors: { mid: [0, .1, 0], edge: [.25, .15, .55], wound: [0, .05, WV(0)], far: [-.4, .1, 1.6], stuck: [SQ[0], .35, SQ[1]] },
    cam: { default: [16, 34, 4.3, 0, -.1, .2], over: [10, 62, 5.6, 0, 0, .1], edge: [62, 30, 2.35, .05, -.04, -.05], low: [40, 15, 2.6, 0, .05, .3], stuck: [30, 24, 2.3, 1.2, .16, .95], close: [18, 34, .9, .25, .05, .7] },
    explore(c) { const h = c.what === 'heal', s = c.what === 'stuck'; return { skin_in: 1, skin_cut: h ? clamp((c.t - .4) / .75, 0, 1) : 0, skin_h: h ? clamp((c.t - 1.4) * .46, 0, 8.4) : 0, skin_msg: 1, skin_stuck: s ? 1 : 0, skin_mound: s ? 1 : 0, skin_cure: s && c.cure === 'yes' ? 1 : 0 }; },
  }), 'skin', [['what', ['heal', 'calm', 'stuck'], { like: true }], ['cure', ['no', 'yes'], { when: c => c.what === 'stuck' }]]);
};
