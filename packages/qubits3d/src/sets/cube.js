// The cube: eight neighborhoods as bulbs of glass, joined by tubes as wide as the traffic between them (the coarse operator A_c, QW),
// with a glowing gas inside. How bright a bulb glows is the chance to find the walker there; for the wave, the colour is its phase, and
// the light in a tube is the wave between its two ends. The sparks in the tubes run with the flow, forwards and back. Nothing is
// animated by hand: every moment is looked up in a table worked out from the network (sets/core.js).
//   cube_grow  the tubes grow out of the bulbs        cube_t  the walk's time     cube_wave  1 the wave, 0 no walker
//   cube_two   the ordinary walker's cube stands at the left, the wave's at the right (0 to 1)
//   cube_edge  only the ways across one fold glow gold (0 to 1)
//   cube_parts the cube comes apart into its ten largest bricks, small cubes in a row (0 to 1); cube_pick  the brick held up (1 to 10)
//   cube_sum   the cube rebuilt from its first bricks (0: as it is; 1 to 10)      cube_keep  only what the quick toolbox holds (0 to 1)
//   cube_src   0 the whole map's wave, 1 the six gates' (its time: gates played), cube_looks  how many times it was looked at
//   cube_small small, above the chip (0 to 1)
//   cube_row   the bricks come back out of the rebuilt cube into their row (0 to 1); cube_tell  the slow ones lose their light, the
//   quick ones flash up (0 to 1); cube_drop  the slow ones fall away (0 to 1)
const CUBE_R = .168, CUBE_NB = 10, CUBE_ROUNDS = 12;
SETS.cube = function (K) {
  const { clamp, lerp } = K, set = K.newSet('cube'), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, WAYS = QW.WAYS, R = CUBE_R;
  let A = null, key = '', T = {}, M0 = null, bricks = [], sums = []; const off = Array.from({ length: 28 }, () => 0);
  // everything that hangs on the network, the starting corner and the bricks taken out
  function choose(k, start, out) {
    const id = k + ':' + start + ':' + out.join(); if (id === key) return; key = id; A = QW.net(k); M0 = QW.of(A);
    const M = out.length ? QW.of(A, QMATH.order(A.c).filter(b => !out.includes(b))) : M0; set.M = M;
    T = { wave: QW.walk(M, start), hop: QW.hop(M0, start), kept: QW.walk(A.keep, start), gates: QW.rounds(A.trotter.odd, start, CUBE_ROUNDS) };
    bricks = QMATH.order(A.c).slice(0, CUBE_NB).map(b => ({ b, name: QMATH.name(b, 3, { sub: true }), M: QW.of(A, [b]), c: A.c.re[b] }));
    const ord = QMATH.order(A.c); sums = []; for (let j = 0; j <= 12; j++) sums.push(QW.of(A, ord.slice(0, j)));
  }
  // what each cube shows: a row a cube, 8 corners (chance, phase, colour, glow) and 28 ways (radius, flow, light, colour)
  const NC = 2 + CUBE_NB, TW = 36, D = new Float32Array(4 * TW * NC), tex = new THREE.DataTexture(D, TW, NC, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const at = Array.from({ length: NC }, () => new THREE.Vector4(0, 0, 0, 0)), U = { uD: { value: tex }, uAt: { value: at } }, wide = m => (m < .0016 ? 0 : .0065 + .245 * Math.pow(m, .92));
  const HEAD = `uniform highp sampler2D uD; uniform vec4 uAt[${NC}]; vec4 dat(float i, float k) { return texelFetch(uD, ivec2(int(i + .5), int(k + .5)), 0); }
vec3 corner(float c) { int k = int(c + .5); return ${QW.SIDE} * vec3((k & 4) != 0 ? 1. : -1., (k & 1) != 0 ? 1. : -1., (k & 2) != 0 ? 1. : -1.); }
vec3 tone(float f, float mode) {   // a phase's colour, round and round: blue, violet, rose, amber. Else 1 warm white, 2 gold, 3 blue, 4 ash
  if (mode > 3.5) return vec3(.20, .22, .26); if (mode > 2.5) return vec3(.05, .28, 1.); if (mode > 1.5) return vec3(1., .46, .07); if (mode > .5) return vec3(1., .46, .10);
  vec4 w = max(cos(f - vec4(0., 1.5708, 3.14159, 4.71239)), 0.); w *= w; return w.x * vec3(.0, .50, 1.) + w.y * vec3(.26, .06, 1.) + w.z * vec3(1., .03, .22) + w.w * vec3(1., .36, .01); }
`;
  // ------------------------------------------------------------ the bulbs ----
  const ball = (a, b) => { const g = new THREE.SphereGeometry(1, a, b); return g; }, inst = (g0, arr, w = 2) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal); if (g0.attributes.uv) g.setAttribute('uv', g0.attributes.uv); g.setIndex(g0.index); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(arr), w)); g.instanceCount = arr.length / w; return g; };
  const cs = [], ms = []; for (let k = 0; k < NC; k++) for (let c = 0; c < 8; c++) (k < 2 ? cs : ms).push(c, k);
  const BULB_V = `attribute vec2 iC; uniform float uIn; ${HEAD}${LK.GLSL.EYE} varying vec3 vO, vN, vE, vC, vT; varying float vR, vI, vS;
void main() { vec4 a = uAt[int(iC.y + .5)], d = dat(iC.x, iC.y); float R = ${R}; vC = a.xyz + corner(iC.x) * a.w; vR = R * a.w * uIn; vN = normal; vO = vC + normal * vR; vE = eyeOf(modelViewMatrix); vT = tone(d.y, d.z); vI = d.x; vS = d.w; gl_Position = a.w <= .001 ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(vO, 1.); }`;
  // the gas: how much of it a ray crosses, thicker in the middle and where the chance is higher; a small bright core
  const GAS_F = `uniform float uA; uniform highp sampler3D uGr; uniform float uT; varying vec3 vO, vN, vE, vC, vT; varying float vR, vI, vS; ${LK.GLSL.FIN}
void main() {
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec3 V = normalize(vO - vE), o = (vE - vC) / vR; float b = dot(o, V), d2 = max(dot(o, o) - b * b, 0.), I = max(vI, 0.), L = sqrt(max(1. - d2, 0.)); vec3 q = o - V * b; float n = texture(uGr, q * .33 + vec3(0., uT * .015, uT * .011) + vC * .7).x;
  float q2 = sqrt(I), k = L * L * (.30 + .75 * n) * (.35 + .65 * L); vec3 c = vT * (k * q2 * (.04 + .95 * q2) + 2.6 * I * exp(-d2 * 6.)) + (vT * .5 + .5) * I * 1.6 * exp(-d2 * 22.); c = mix(vec3(.05, .07, .10) * .20 * L, c, smoothstep(0., .004, I)) + vS * vT * (.7 * L + 1.4 * exp(-d2 * 5.)); gl_FragColor = vec4(fin(c, 1.).rgb, 0.);
}`;
  const GLASS_F = `uniform float uA; varying vec3 vO, vN, vE, vT; varying float vI; ${LK.GLSL.FIN}${LK.GLSL.ENV}
void main() {
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec3 V = normalize(vE - vO), N = normalize(vN); float side = 1.; if (dot(N, V) < 0.) { N = -N; side = .45; }   // (the far wall, seen from inside; three.js turns gl_FrontFacing round for it)
  float nv = clamp(dot(N, V), 0., 1.), F = .045 + .955 * pow(1. - nv, 5.);
  float fw = length(fwidth(N)); vec3 e = env(normalize(reflect(-V, N) * 2.1 + vO * .75), clamp(.015 + fw * .7, 0., .6), 1.); e *= .12 + .88 * smoothstep(.12, .9, e.g); F = mix(F, .10, smoothstep(.25, 1.2, fw));   // (a rim finer than a pixel is its mean, not a row of dashes)
  vec3 c = e * F * side * (GL_K) + vec3(.075, .125, .175) * pow(1. - nv, 1.9) * side * GL_R + vT * vI * .5 * pow(1. - nv, 3.); float a = clamp(F * .9 + .30 * pow(1. - nv, 3.), 0., 1.) * side; gl_FragColor = vec4(fin(c, 1.).rgb, a);
}`;
  const GL_B = GLASS_F.replace('GL_K', '1.5').replace('GL_R', '.75');
  const lit = (m, src, dst) => { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = dst; return m; };
  const add = (name, g, v, f, uni, dst, order, side) => { const m = LK.show(set, new THREE.Mesh(g), () => { const M = LK.mat(set, v, f, Object.assign({}, U, uni), { side: side || THREE.FrontSide }); return dst ? lit(M, 0, dst) : M; }); m.name = name; m.renderOrder = order; return m; };
  const fine = inst(ball(40, 28), cs), rough = inst(ball(18, 12), ms), ADD = THREE.OneFactor, OVER = THREE.OneMinusSrcAlphaFactor;
  add('gas', fine, BULB_V, GAS_F, { uIn: { value: .955 } }, ADD, 1); add('small gas', rough, BULB_V, GAS_F, { uIn: { value: .955 } }, ADD, 1);
  add('bulbs, far side', fine, BULB_V, GL_B, { uIn: { value: 1 } }, OVER, 0, THREE.BackSide); add('bulbs', fine, BULB_V, GL_B, { uIn: { value: 1 } }, OVER, 4); add('small bulbs', rough, BULB_V, GL_B, { uIn: { value: 1 } }, OVER, 4);
  // ------------------------------------------------------------ the tubes ----
  const tubeGeo = (seg, sides) => { const p = [], n = [], ix = []; for (let j = 0; j <= seg; j++) for (let i = 0; i <= sides; i++) { const a = i / sides * 2 * Math.PI; p.push(Math.cos(a), Math.sin(a), j / seg); n.push(Math.cos(a), Math.sin(a), 0); } for (let j = 0; j < seg; j++) for (let i = 0; i < sides; i++) { const a = j * (sides + 1) + i, b = a + sides + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n), 3)); g.setIndex(ix); return g; };
  const wsB = [], wsS = []; for (let k = 0; k < NC; k++) WAYS.forEach(([a, b], w) => (k < 2 ? wsB : wsS).push(a, b, w, k));
  const TUBE_V = `attribute vec4 iC; uniform float uIn, uFl; ${HEAD}${LK.GLSL.EYE} varying vec3 vO, vN, vE, vT, vA, vX; varying float vR, vI, vS, vJ, vL, vW;
void main() {
  vec4 a = uAt[int(iC.w + .5)], d = dat(8. + iC.z, iC.w), pa = dat(iC.x, iC.w), pb = dat(iC.y, iC.w); vec3 A = corner(iC.x), B = corner(iC.y), X = normalize(B - A), Z = normalize(abs(X.y) < .9 ? cross(X, vec3(0., 1., 0.)) : cross(X, vec3(1., 0., 0.))), Y = cross(X, Z); float L = length(B - A), t = position.z, r = d.x * uIn;
  float s0 = (${R} - d.x * d.x / ${(2 * R).toFixed(3)} - .004) / L, s = mix(s0, 1. - s0, t), fl = uFl * .55 * d.x * (exp(-t * L / max(d.x, .001) * 1.1) + exp(-(1. - t) * L / max(d.x, .001) * 1.1)); r += fl; vec3 n = Z * position.x + Y * position.y; vO = a.xyz + (A + (B - A) * s + n * r) * a.w; vN = n; vA = a.xyz + A * a.w; vX = X; vR = r * a.w; vL = L * a.w; vW = ${R} * a.w;
  float ca = sqrt(max(pa.x, 0.)) * (1. - s), cb = sqrt(max(pb.x, 0.)) * s; vec2 w = vec2(cos(pa.y), sin(pa.y)) * ca + vec2(cos(pb.y), sin(pb.y)) * cb; float mode = max(pa.z, d.w); vT = tone(atan(w.y, w.x + 1e-6), mode); vI = mode > .5 && mode < 1.5 ? pow(ca + cb, 2.) : dot(w, w); vI = max(vI, 0.); vS = d.z; vJ = d.y; vE = eyeOf(modelViewMatrix); gl_Position = a.w <= .001 || d.x < .0008 ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(vO, 1.);
}`;
  const CUT = 'if (min(distance(vO, vA), distance(vO, vA + vX * vL)) < vW) discard;', FLOW_F = `uniform float uA; varying vec3 vO, vN, vE, vT, vA, vX; varying float vR, vI, vS, vJ, vL, vW; ${LK.GLSL.FIN}
void main() {
  ${CUT}
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec3 V = normalize(vE - vO), N = normalize(vN), W = normalize(V - vX * dot(V, vX) + 1e-5); float k = clamp(dot(N, W), 0., 1.), z = dot(vO - vA, vX) / vL;
  float f = z * 7. - vJ * 26., g = abs(fract(f) - .5) * 2., sp = exp(-pow((1. - g) * 5.5, 2.)); vec3 c = vT * (vI * (1.2 * k * k + .12) * 1.5) + (vT * 1.3 + .12) * sp * pow(k, 3.) * min(vS, 1.5) * (.10 + 1.6 * sqrt(vI)); c += vT * max(vS - 2., 0.) * (.35 * k + .9 * pow(k, 6.)); gl_FragColor = vec4(fin(c, 1.).rgb, 0.);
}`;
  const tFine = inst(tubeGeo(18, 18), wsB, 4), tRough = inst(tubeGeo(3, 8), wsS, 4), GL_T = GLASS_F.replace('varying vec3 vO, vN, vE, vT;', 'varying vec3 vO, vN, vE, vT, vA, vX;').replace('GL_K', '1.6 * smoothstep(.005, .042, vR)').replace('GL_R', '1.').replace('varying float vI;', 'varying float vI, vR, vL, vW;').replace('void main() {', 'void main() { ' + CUT);
  add('flow', tFine, TUBE_V, FLOW_F, { uIn: { value: .86 }, uFl: { value: 0 } }, ADD, 1); add('small flow', tRough, TUBE_V, FLOW_F, { uIn: { value: .9 }, uFl: { value: 0 } }, ADD, 1); add('tubes, far side', tFine, TUBE_V, GL_T, { uIn: { value: 1 }, uFl: { value: 1 } }, OVER, 0, THREE.BackSide); add('tubes', tFine, TUBE_V, GL_T, { uIn: { value: 1 }, uFl: { value: 1 } }, OVER, 4); add('small tubes', tRough, TUBE_V, GL_T, { uIn: { value: 1 }, uFl: { value: 0 } }, OVER, 4);
  // the page's lens blurs by depth, and glass leaves none: said at the end, by the same shapes without a colour (not in a headset)
  const deep = [[fine, BULB_V, 0], [rough, BULB_V, 0], [tFine, TUBE_V, 1], [tRough, TUBE_V, 1]].map(([g, v, t]) => { const m = LK.show(set, new THREE.Mesh(g), () => { const M = LK.mat(set, v, (t ? 'varying vec3 vO, vA, vX; varying float vL, vW; ' : '') + 'uniform float uA; float grid(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); } void main() { ' + (t ? CUT : '') + ' if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; gl_FragColor = vec4(0.); }', Object.assign({}, U, { uIn: { value: 1 }, uFl: { value: 1 } })); M.colorWrite = false; M.transparent = true; return M; }); m.renderOrder = 9; m.name = 'depths'; return m; });
  // ------------------------------------------------------------ the pearls ----
  // a thousand looks at the six gates' last moment, one after another: a pearl each, in the bulb of the corner that was found
  const NP = 1000, PR = .0142, end = QW.moment(); choose(QW.DEFAULT, QW.START, []); QW.at(T.gates, T.gates.n * T.gates.dt, end); const seen = QW.looks(end.p, NP, 9), cnt = new Array(8).fill(0), pos = new Float32Array(4 * NP), tint = new Float32Array(NP);
  const heap = (() => {   // places in a bulb, from the bottom up: each pearl is let fall at many spots and stays where it comes to lie lowest
    const o = [], q = QMATH.rng(3), S = R * .955 - PR, D2 = 4.04 * PR * PR, most = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map(c => seen.filter(x => x === c).length));
    while (o.length < most) { let bx = 0, by = 1e9, bz = 0; for (let t = 0; t < 70; t++) { const u = S * Math.sqrt(q()), a = q() * 6.28319, x = u * Math.cos(a), z = u * Math.sin(a); let y = -Math.sqrt(Math.max(0, S * S - u * u)); for (let i = 0; i < o.length && y < by; i++) { const h = (o[i][0] - x) ** 2 + (o[i][2] - z) ** 2; if (h < D2) y = Math.max(y, o[i][1] + Math.sqrt(D2 - h)); } if (y < by && x * x + y * y + z * z <= S * S * 1.001) { bx = x; by = y; bz = z; } } if (by > 1) by = 0; o.push([bx, by, bz]); } return o; })();
  for (let k = 0; k < NP; k++) { const c = seen[k], h = heap[Math.min(cnt[c]++, heap.length - 1)], o = QW.corner(c); pos.set([o[0] + h[0], o[1] + h[1], o[2] + h[2], k], 4 * k); tint[k] = QMATH.rng(k + 1)(); }
  const pg = new THREE.InstancedBufferGeometry(), pb = ball(14, 10); pg.setAttribute('position', pb.attributes.position); pg.setIndex(pb.index); pg.setAttribute('iP', new THREE.InstancedBufferAttribute(pos, 4)); pg.setAttribute('iT', new THREE.InstancedBufferAttribute(tint, 1)); pg.instanceCount = NP; const UP = { uLooks: { value: 0 } };
  const pearls = LK.show(set, new THREE.Mesh(pg), soft => LK.mat(set, `attribute vec4 iP; attribute float iT; uniform float uLooks; uniform vec4 uAt[${NC}]; varying vec3 vO, vN, vE; varying float vT, vH; ${LK.GLSL.EYE}
void main() { float g = clamp((uLooks - iP.w) / (iP.w < 4.5 ? .5 : 40.), 0., 1.); vec3 c = ${QW.SIDE} * sign(iP.xyz); float up = ${(R * .8).toFixed(3)}; vec3 p = iP.xyz; p.y = mix(c.y + up, iP.y, g * g); p.xz = mix(c.xz, iP.xz, smoothstep(0., .8, g)); vN = position; vO = uAt[1].xyz + (p + position * ${PR} * smoothstep(0., .12, g)) * uAt[1].w; vE = eyeOf(modelViewMatrix); vT = iT; vH = (iP.y - c.y) / ${R}; gl_Position = g <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(vO, 1.); }`,
  `uniform float uA; varying vec3 vO, vN, vE; varying float vT, vH; ${LK.GLSL.FIN}${LK.GLSL.ENV}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(vE - vO); float nv = max(dot(N, V), 0.); vec3 c = shade(mix(vec3(.80, .74, .66), vec3(.74, .70, .76), vT), 0., .12, N, V, .62 + .38 * N.y, .8, .9, vec3(0.), 0.); c += vec3(.24, .10, .16) * pow(1. - nv, 2.) * .5 + (.5 + .5 * cos(6.2832 * (nv * 1.15 + vT * .35 + vec3(0., .33, .67)))) * .13 * (1. - nv * .75); gl_FragColor = fin(c, 1.); }`, Object.assign({}, U, UP), { defines: soft ? { DISSOLVE: 1 } : {} })); pearls.name = 'pearls';
  // ---------------------------------------------------------------- a frame ----
  const mo = QW.moment(), mh = QW.moment(), put = (k, i, a, b, c, d) => { const o = 4 * (k * TW + i); D[o] = a; D[o + 1] = b; D[o + 2] = c; D[o + 3] = d; }, mv = new Float32Array(28), sg = new Float32Array(28), seenAs = p => p > 0 ? Math.min(1, 1.6 * p * Math.sqrt(p)) : 0, one = WAYS.map(([a, b]) => QW.folds(a, b) === 1), row = i => { const a = (i % 5 - 2) * .155; return [Math.sin(a) * 4.05, -.74 - .62 * Math.floor(i / 5), Math.cos(a) * 4.05 - 3.42]; };   // (two rows of five)
  let X = { net: QW.DEFAULT, start: QW.START, out: [] }, gone = new Array(CUBE_NB).fill(0);
  return Object.assign(set, {
    params: { cube_a: 0, cube_grow: 1, cube_t: 0, cube_wave: 0, cube_two: 0, cube_edge: 0, cube_parts: 0, cube_pick: 0, cube_sum: 0, cube_keep: 0, cube_src: 0, cube_looks: 0, cube_small: 0, cube_row: 0, cube_tell: 0, cube_drop: 0 }, page: 1.1, lens: .8,
    seen, cnt,
    update(S) {
      set.page = 1.10 + .30 * S.cube_two + .14 * S.cube_parts;   // (how much further back beside the page's panel: narrowK)
      choose(X.net, X.start, X.out); const g = sm(S.cube_grow), two = sm(S.cube_two), parts = sm(S.cube_parts), pick = S.cube_pick, sum = S.cube_sum, keep = sm(S.cube_keep), small = sm(S.cube_small), wv = S.cube_wave;
      at[1].set(lerp(0, 1.02, two), lerp(0, .62, small) + .30 * parts, lerp(0, -.12, small), lerp(1, .34, small) * lerp(1, .80, two) * lerp(1, .74, parts)); at[0].set(-1.02, 0, 0, two > .001 ? .80 * two : 0);
      // the ways of the large cube: as wide as the traffic, or as some of its bricks
      const i0 = Math.floor(clamp(pick, 0, CUBE_NB)), i1 = Math.min(CUBE_NB, i0 + 1), pf = sm(pick - i0), Pa = i0 > 0 ? bricks[i0 - 1].M : null, Pb = i1 > 0 ? bricks[i1 - 1].M : null, s0 = Math.floor(sum), sf = sm(sum - s0), lay = 1 - sm(sum * 3), held = clamp(pick, 0, 1) * lay, has = j => Math.abs(lerp(Pa ? Math.sign(Pa[j]) : 0, Pb ? Math.sign(Pb[j]) : 0, Pa ? pf : 1));   // (lay: the held one is laid down as the adding begins; has: how much of the held one, or of the one before it, is there)
      for (let w = 0; w < 28; w++) { const [a, b] = WAYS[w], j = a * 8 + b; let m = set.M[j]; if (sum > 0) m = lerp(sums[Math.min(12, s0)][j], sums[Math.min(12, s0 + 1)][j], sf); if (held > 0) m = lerp(m, lerp(Pa ? Pa[j] : 0, Pb[j], Pa ? pf : 1), held); if (keep > 0) m = lerp(m, A.keep[j], keep); mv[w] = Math.abs(m); sg[w] = m; }
      const src = S.cube_src > .5 ? T.gates : keep > .5 ? T.kept : T.wave; QW.at(src, S.cube_t, mo); if (two > 0) QW.at(T.hop, S.cube_t, mh); const L = S.cube_looks, lf = L % 1, slow = L < 4.6, dark = L <= 0 ? 1 : slow ? Math.max(Math.exp(-lf * 16), sm((lf - .66) / .30)) : 0, last = L > 0 && L < NP ? seen[Math.min(NP - 1, Math.floor(L))] : -1;
      for (let c = 0; c < 8; c++) { put(1, c, seenAs(mo.p[c]) * wv * dark, mo.f[c], 0, last === c && slow ? 1.5 * sm(lf / .12) * Math.exp(-Math.max(lf - .06, 0) * 5) : 0); put(0, c, seenAs(mh.p[c]), 0, 1, 0); }
      const gold = Math.max(S.cube_edge, held);
      for (let w = 0; w < 28; w++) { const e = one[w] ? 1 : 0, u = held > 0 ? has(WAYS[w][0] * 8 + WAYS[w][1]) : 0, bare = held > 0 && u < .12 && e, r = Math.max(wide(mv[w]), e * .0095 * held) * g, lit = held > 0 ? (bare ? 2.2 - .2 * u / .12 : u > 0 ? 2 + .9 * clamp((u - .12) / .88, 0, 1) : 0) : e * 2.75, glow = lit > 0 ? (gold < .35 ? gold * 2 / .35 : 2 + (lit - 2) * (gold - .35) / .65) : 0; put(1, 8 + w, r, S.cube_src > .5 || keep > .5 || wv > 0 ? mo.q[w] : 0, Math.max(glow, wv * dark * Math.min(1.5, Math.abs(mo.j[w]) * 14)), gold > 0 && lit > 0 ? (bare ? 4 : sg[w] < 0 ? 3 : 2) : 0); put(0, 8 + w, wide(Math.abs(M0[WAYS[w][0] * 8 + WAYS[w][1]])), mh.q[w], Math.min(1.5, Math.abs(mh.j[w]) * 20), 1); }
      // the bricks, small, in a row in front; the one held up larger and nearer to the middle; added up, each goes home into the large one
      for (let k = 0; k < CUBE_NB; k++) {
        const q = row(k), B = bricks[k], near = clamp(1 - Math.abs(pick - (k + 1)), 0, 1) * lay, slowB = !A.kept.includes(B.b), fall = slowB ? S.cube_drop : 0, off = gone[k] || (slowB && S.cube_tell > .5), dip = slowB ? Math.abs(2 * S.cube_tell - 1) : 1 + .35 * S.cube_tell, home = (sum > 0 ? sm(clamp(sum - (k + 1), 0, 1)) : 0) * (1 - sm(S.cube_row * 1.9 - .09 * k)), come = sm(parts * 1.9 - .09 * k), s = .27 * come * (1 + .18 * near) * (1 - home) * (1 - fall * .6); at[2 + k].set(lerp(lerp(0, q[0], come), 0, home), lerp(lerp(at[1].y, q[1] + .05 * near, come), at[1].y, home) - 2.6 * fall * fall, lerp(lerp(0, q[2], come), 0, home), s);
        for (let c = 0; c < 8; c++) { const d = B.M[c * 8 + c]; put(2 + k, c, 0, 0, off ? 4 : d < -.001 ? 3 : 2, d ? (off ? .25 : .55) * dip * (1 - fall) : 0); } for (let w = 0; w < 28; w++) { const m = B.M[WAYS[w][0] * 8 + WAYS[w][1]]; put(2 + k, 8 + w, m ? .085 : one[w] ? .032 : 0, 0, m ? 2 + (off ? .3 : .9) * dip * (1 - fall) : one[w] ? 2.12 : 0, off || !m ? 4 : m < 0 ? 3 : 2); }
      }
      if (held > 0) for (let c = 0; c < 8; c++) { const d = lerp(Pa ? Pa[c * 9] : 0, Pb[c * 9], Pa ? pf : 1); if (Math.abs(d) > 1e-6) put(1, c, 0, 0, d < 0 ? 3 : 2, .8 * held * has(c * 9)); }
      tex.needsUpdate = true; for (const m of deep) m.visible = LK.U.uFin.value < .5; pearls.visible = L > 0; UP.uLooks.value = L;
    },
    anchors: Object.fromEntries([...Array(8).keys()].map(c => ['c' + c, () => { const o = QW.corner(c), a = at[1]; return [a.x + o[0] * a.w, a.y + o[1] * a.w + (o[1] > 0 ? 1 : -1) * (CUBE_R + .07) * a.w, a.z + o[2] * a.w]; }]).concat([...Array(8).keys()].map(c => ['h' + c, () => { const o = QW.corner(c), a = at[0]; return [a.x + o[0] * a.w, a.y + o[1] * a.w + (o[1] > 0 ? 1 : -1) * (CUBE_R + .07) * a.w, a.z + o[2] * a.w]; }]), [...Array(CUBE_NB).keys()].map(k => ['b' + k, () => [at[2 + k].x, at[2 + k].y - .25, at[2 + k].z]]), [['middle', [0, 0, 0]], ['top', () => [at[1].x, at[1].y + 1.0 * at[1].w, 0]], ['topL', () => [at[0].x, 1.0 * at[0].w, 0]]])),
    cam: { default: [-28, 16, 3.9, 0, 0, 0], near: [-34, 14, 2.6, 0, .05, 0], two: [-10, 12, 4.7, 0, .02, 0], parts: [-10, 9, 5.7, 0, -.44, 0], side: [-52, 10, 3.6, 0, 0, 0], round: [20, 18, 3.8, 0, 0, 0], jar: [-20, 8, 2.6, .2, .1, .1] },
    controls: [{ key: 'show', label: 'Show', options: [['wave', 'The wave'], ['both', 'Both walkers'], ['keep', 'Only the quick moves']] }, { key: 'net', label: 'Network', options: [...QMATH.NETS].sort((a, b) => (b.key === QW.DEFAULT) - (a.key === QW.DEFAULT)).map(q => [q.key, q.name]) }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['side', 'From the side'], ['near', 'Near']] }],
    explore(c) { return { cube_grow: 1, cube_wave: 1, cube_two: +(c.show === 'both'), cube_keep: +(c.show === 'keep') }; },
    // explore mode's own choices: the network, the corner to start from, the bricks taken out (their places in the row); what a ray points at
    choose(n, s, o) { const B = QMATH.order(QW.net(n).c); X = { net: n, start: s, out: o.map(k => B[k]) }; gone.fill(0); for (const k of o) gone[k] = 1; },
    hit(rc) {
      const m = set.group.matrixWorld.clone().invert(), a = LK.V3([0, 0, 0]).copy(rc.ray.origin).applyMatrix4(m), b = LK.V3([0, 0, 0]).copy(rc.ray.direction).transformDirection(m), p = LK.V3([0, 0, 0]); let best = 1e9, o = null;
      const ball = (x, y, z, r, h) => { p.set(x, y, z).sub(a); const t = p.dot(b); if (t < .05 || t > best || p.addScaledVector(b, -t).length() > r) return; best = t; o = Object.assign(h, { at: [x, y + r, z] }); };
      for (let c = 0; c < 8; c++) { const q = QW.corner(c), u = at[1]; ball(u.x + q[0] * u.w, u.y + q[1] * u.w, u.z + q[2] * u.w, R * 1.25 * u.w, { kind: 'corner', i: c }); } for (let k = 0; k < CUBE_NB; k++) if (at[2 + k].w > .05) ball(at[2 + k].x, at[2 + k].y, at[2 + k].z, .19, { kind: 'brick', i: k }); return o;
    },
    api: () => ({ choose: set.choose, hit: set.hit, A: () => A, T: () => T, bricks: () => bricks, cnt, seen, end }),
  });
};
