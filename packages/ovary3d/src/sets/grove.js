// The wood that votes (a random forest told as a wood): at night, in low mist, trees of five builds stand round you, bark below and glass above, the far ones a picture of
// the place (sets/place.js), the near ones real (src/models/place/wood.py grows and lights them). One square of the stained page is there from the first (grove_in 0: where the
// page's one square stood, sets/page.js, page_one, the same picture; so back again); its long list of numbers comes out of it, a ribbon of small figures, row by row, and parts to
// the foot of every tree. Then the near trees are followed, one of them at the height of your eyes: a light goes along its branches, at every fork both ways light up, one is taken,
// on the word: left, right, left, to one end, which opens in the color of a kind. Then the whole wood answers at once, near and far, and every tree's one vote falls, a colored
// light, onto a heap of its kind on the ground before you; the biggest heap glows, and the square takes its color. The trees are an illustration; no number of trees is said.
//   grove_in     0 the page's one square, 1 it hangs among the trees          grove_beads  0 .. 1  its numbers go to the foot of every tree
//   grove_path   0 .. 4  the near trees: at 1, 2, 3 their light stands at a fork and both ways are lit; 4 the end that opens
//   grove_climb  0 .. 1  all the others answer        grove_vote   0 .. 1  the votes fall (0 to .72), the biggest heap glows (.66 to .78), the square takes the color (.97)
//   grove_kind   which kind wins (0 to 3: vessels, macrophages, corpora albicantia, follicles; a STEP param)
SETS.grove = function (K) {
  const { THREE, clamp, smooth, lerp } = K, set = K.newSet('grove'), I = MODELS.meta('grove'), NT = I.trees.length, NF = I.crowns.length, NV = NT + NF, fx = FX.of(set);
  fx.gain(.5, .8, 1, 1).fog(3, 0);
  const v4 = (a, b, c, d) => ({ value: new THREE.Vector4(a, b, c, d) }), c3 = (r, g, b) => ({ value: new THREE.Vector3(r, g, b) });
  const NIGHT = OVARY3D_DATA.place.night, SQ = [-.36, 1.52, -2.0], EYE = 1.35, BACK = 2;   // (metres, the ground at 0; the group hangs EYE lower, your eyes at its middle, and that is BACK behind the middle of the scenes before and after: so those are before you as one hands over to the other, never round your head)
  // ================================================================ the air, the same lines as in the painted wood behind (src/models/place/wood.py: sky, air): what stands near goes into the same mist
  const AIR = { uLampA: v4(0, -9, 0, 1), uLampC: c3(0, 0, 0), uLampB: v4(SQ[0], SQ[1], SQ[2], 1), uLampD: c3(0, 0, 0) };
  const AIRG = `
uniform vec4 uLampA, uLampB; uniform vec3 uLampC, uLampD;
vec3 gSky(vec3 d) { float y = d.y, c = dot(d, vec3(-0.1601, 0.1301, -0.9785)) - 1.0, h = 0.10 + 0.90 * exp(y < 0.0 ? 3.0 * y : -3.4 * y);
  return ${NIGHT.toFixed(3)} * (vec3(0.026, 0.062, 0.072) * (0.30 + 0.75 * exp(c * 2.0)) + vec3(0.16, 0.335, 0.345) * exp(c * 5.5) + vec3(0.40, 0.62, 0.56) * exp(c * 34.0) + vec3(0.022, 0.046, 0.062) * exp((dot(d, vec3(0.6191, 0.1598, 0.7689)) - 1.0) * 6.0)) * h + ${NIGHT.toFixed(3)} * vec3(0.0045, 0.0095, 0.0150) * (0.5 + 0.5 * max(y, 0.0)); }
// from the eye e to p: what the mist gives (rgb) and leaves (a)
vec4 gAir(vec3 e, vec3 p) { vec3 v = p - e; float d = length(v), ya = max(e.y, 0.0), yb = max(p.y, 0.0), dy = yb - ya, low = abs(dy) > 1e-3 ? 0.55 * (exp(-ya / 0.55) - exp(-yb / 0.55)) / dy : exp(-ya / 0.55), T = exp(-max(d - 0.8, 0.0) * (0.052 + 0.20 * low)); v /= d; if (v.y < 0.0) v.y *= 0.25; return uAR > 0.5 ? vec4(0.0, 0.0, 0.0, 1.0) : vec4(gSky(v) * (1.0 - T), T); }
`;
  // the kinds' colours as light: the story's own, brought up to a lamp's brightness
  const KEYS = OVARY3D_DATA.KEYS, kindC = KEYS.map(k => { const l = FX.lin(OVARY3D_DATA.col[k]), m = Math.max(...l); return l.map(v => Math.pow(v / m, k === 'albicans' ? 1.1 : 1.45)); });
  // per tree, brought up to date each frame: uJ: the end it chose, how far from the foot its light has come, from where on its light is the kind's, how both ways light up at a fork; uJC: the kind's colour, how bright
  const uJ = { value: Array.from({ length: NT }, () => new THREE.Vector4(-1, 0, 99, 0)) }, uJC = { value: Array.from({ length: NT }, () => new THREE.Vector4(1, 1, 1, 1)) };
  let trees = null, far = null, half = null, front = Infinity;   // (front: how much of the list stands before the seat)
  // ================================================================ the near trees: one mesh, the night's light worked out once and for all; here only the bark's furrows, the glass, the lamps and the light of the way
  { const g = new THREE.BufferGeometry(), at = new THREE.InterleavedBuffer(MODELS.arr('grove', 'at'), 4), nor = new THREE.InterleavedBuffer(MODELS.arr('grove', 'nor'), 4);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(at, 3, 0)); g.setAttribute('aS', new THREE.InterleavedBufferAttribute(at, 1, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nor, 3, 0, true)); g.setAttribute('aG', new THREE.InterleavedBufferAttribute(nor, 1, 3, true));
    g.setAttribute('aB', new THREE.BufferAttribute(MODELS.arr('grove', 'uv'), 2)); g.setAttribute('aC', new THREE.BufferAttribute(MODELS.arr('grove', 'col'), 4, true)); g.setAttribute('aW', new THREE.BufferAttribute(MODELS.arr('grove', 'way'), 4)); g.setAttribute('aP', new THREE.BufferAttribute(MODELS.arr('grove', 'up'), 4)); g.setIndex(new THREE.BufferAttribute(MODELS.arr('grove', 'idx'), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    { const W = MODELS.arr('grove', 'way'), X = g.index.array, n = I.trees.findIndex(t => t.z > -1.3); front = 0; while (front < X.length && W[4 * X[front]] < n) front += 3; }
    const bark = fade => { const m = FX.solid(set, { geo: g, side: THREE.DoubleSide, uniforms: Object.assign({ uJ, uJC, uFade: { value: fade }, uBark: { value: MODELS.tex('grove', 'bark', { repeat: true }) } }, AIR), head: `GROVE_V
${AIRG}
varying vec2 vB, vF; varying vec4 vW, vAir; varying vec3 vLit; flat varying vec4 vJ, vJC;
`, move: `
  { p = position * 0.0004; n = normalize(normal); vec4 J = uJ[int(aW.x + 0.5)]; float way = J.x > aW.y - 0.5 && J.x < aW.z - 0.5 ? 1.0 : J.x > aP.x - 0.5 && J.x < aP.y - 0.5 ? 0.5 : 0.0;
    vJ = vec4(way, J.yzw); vJC = uJC[int(aW.x + 0.5)]; vB = aB * 0.001; vF = vec2(aP.z / 255.0, aP.w * 0.002); vW = vec4(aS * 0.001, max(aG, 0.0), aC.a, aW.w * 0.001); vLit = aC.rgb * aC.rgb * ${(I.top * NIGHT).toFixed(5)}; if (uAR > 0.5) vLit = vLit * 16.0 + vec3(0.012, 0.011, 0.009) * aC.g; }`, last: 'vAir = gAir(eye, vP);', fhead: 'uniform sampler2D uBark; uniform float uFade;', body: `{
  vec3 N = m.n, q0 = dFdx(vP), q1 = dFdy(vP), b = texture2D(uBark, vB).rgb; vec2 t0 = dFdx(vB), t1 = dFdy(vB); vec3 S = q0 * t1.y - q1 * t0.y, T = q1 * t0.x - q0 * t1.x; float gl = vW.y, k = vF.x * (1.0 - gl) * (1.0 - 0.5 * vW.z), sg = sign(t0.x * t1.y - t1.x * t0.y);
  vec2 sl = (b.rg - 0.5) * 2.0; vec3 N2 = normalize(N - (S * (sl.x / (length(S) + 1e-9)) + T * (sl.y / (length(T) + 1e-9))) * (sg * k * 0.95)); const vec3 M = vec3(-0.1601, 0.1301, -0.9785);
  float l0 = 0.30 + max(dot(N, M) * 0.62 + 0.38, 0.0), l1 = 0.30 + max(dot(N2, M) * 0.62 + 0.38, 0.0), fur = b.b * k, tone = 0.72 + 0.56 * texture2D(uBark, vB * 0.17 + 0.3).b; vec3 c = vLit * (l1 / l0) * (1.0 - 0.80 * fur) * mix(1.0, tone, 1.0 - gl);
  float nv = clamp(dot(N2, V), 0.0, 1.0), e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e; vec3 R = reflect(-V, N2);
  // the glass the thin ones are: the night bent through it, its edge a mirror, a thin line of the moon along it
  if (gl > 0.0) { vec3 th = refract(-V, N, 0.70), sk = uAR > 0.5 ? vec3(0.0) : gSky(normalize(th - 0.35 * N)); float sp = pow(max(dot(R, M), 0.0), 26.0); c = mix(c, vLit * 0.5 + sk * (0.22 + 0.60 * nv * nv) + gSky(R) * fr * 1.2 + vec3(0.55, 0.85, 0.85) * sp * 0.24, gl); }
  bool leaf = vW.w < 0.0016 && gl > 0.9; float rib = leaf ? exp2(-abs(vB.x) * 90.0) : 0.0;
  if (leaf) { vec3 th = uAR > 0.5 ? vec3(0.20, 0.27, 0.25) : gSky(-V); c = (th * 0.75 + vLit * 1.2) * mix(vec3(0.30, 0.86, 0.62), vec3(0.75, 1.0, 0.92), rib) + gSky(R) * fr * 1.6 + vec3(0.55, 0.85, 0.85) * pow(max(dot(R, M), 0.0), 40.0) * 0.5; }
  c += gSky(R) * (fr * 0.35 * (1.0 - gl) * (1.0 - fur));
  // two lamps: the small square on its way, the large one
  { vec3 al = mix(mix(vec3(0.17, 0.14, 0.11) * (1.0 - 0.75 * fur), vec3(0.05, 0.11, 0.05), vW.z), vec3(0.10), gl), l = uLampA.xyz - vP; float d2 = dot(l, l), i = 1.0 / (d2 + 0.004), nl; l *= inversesqrt(d2); nl = max(dot(N2, l), 0.0) * 0.85 + 0.15 * max(dot(N, l) * 0.5 + 0.5, 0.0); c += uLampC * i * (al * nl + (0.02 + 0.5 * gl) * pow(max(dot(R, l), 0.0), 24.0));
    l = uLampB.xyz - vP; d2 = dot(l, l); i = 1.0 / (d2 + 0.03); l *= inversesqrt(d2); c += uLampD * i * (al * max(dot(N2, l) * 0.8 + 0.2, 0.0) + (0.02 + 0.4 * gl) * pow(max(dot(R, l), 0.0), 18.0)); }
  // the light of the way: out of the bark's furrows, and as a thread in the clear glass; both ways a little at a fork, then one
  if (vJ.x > 0.25) { float s = vW.x, back = vJ.y - s, on = smoothstep(-0.03, 0.01, back), lit = vJ.x > 0.75 ? on * (0.34 + 1.7 * exp(-max(back, 0.0) * 2.4)) : 0.0; lit += vJ.w * exp(-max(-back, 0.0) / 0.26) * step(back, 0.02) * 2.2; vec3 hue = mix(vec3(1.0, 0.60, 0.24), vJC.rgb, smoothstep(-0.12, 0.12, s - vJ.z));
    float cr = smoothstep(0.30, 0.95, b.b) * mix(1.0, 1.5, vF.x), em = mix(cr * 1.8 + 0.012, leaf ? 0.55 + 1.1 * rib + 0.9 * e * e : pow(nv, 2.5) * 0.62 + 0.34 * e * e + 0.10, gl) * smoothstep(-0.03, 0.16, vP.y); c += mix(hue, vec3(1.0, 0.9, 0.75), 0.10 * gl) * (em * lit * vJC.a); }
  if (uAR > 0.5) { float lo = smoothstep(0.02, 0.38, vP.y + 0.025 * sin(vP.x * 9.0 + vP.z * 6.0)); gl_FragColor = vec4(fxFin(c) * lo + vec3(0.075, 0.125, 0.115) * (1.0 - lo) * (0.08 + 1.1 * lo), lo) * uA; return; }   // (in a room: the foot goes down into a little lit mist, nothing dark stands on the floor)
  gl_FragColor = vec4(fxFin(c * vAir.a + vAir.rgb), 1.0) * mix(1.0, uA, uFade); return; }` });
    m.vertexShader = m.vertexShader.replace('GROVE_V', `uniform vec4 uJ[${NT}], uJC[${NT}]; attribute float aS, aG; attribute vec2 aB; attribute vec4 aC, aW, aP;`); m.fragmentShader = m.fragmentShader.replace('GROVE_V', ''); return m; };
    // while they come and go they are laid over the place behind, which has a picture of its own (a trunk in that place's mean color would stand before it like a cut-out): first how far off each point is, then the nearest alone
    const add = (m, order) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = order; set.group.add(e); return e; };
    trees = add(bark(0), 1); far = add(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }), -87); far.scale.setScalar(.0004); half = add(FX.over(bark(1)), -86); }
  // ================================================================ who votes for what, for every kind that may win; the way there
  const VOTE = []; { const r = K.rng(5); for (let k = 0; k < 4; k++) { const v = new Uint8Array(NV).fill(k); let left = Math.round(NV * .33); const others = [0, 1, 2, 3].filter(x => x !== k), share = [.45, .33, .22], free = Array.from({ length: NV }, (_, i) => i).filter(i => i).sort(() => r() - .5); let j = 0; others.forEach((o, q) => { for (let m = Math.round(left * share[q]); m > 0; m--) v[free[j++]] = o; }); VOTE.push(v); } }
  const PC = new Float32Array(3);
  function onWay(w, s) { const S = w.s; let i = 0; while (i < S.length - 2 && s > S[i + 1]) i++; const q = clamp((s - S[i]) / (S[i + 1] - S[i] + 1e-6), 0, 1), a = w.p[i], b = w.p[i + 1]; for (let c = 0; c < 3; c++) PC[c] = a[c] + (b[c] - a[c]) * q; return PC; }   // the place on a way, s metres from its foot
  const totOf = w => w.s[w.s.length - 1], AIRL = '{ vec4 A = gAir(eye, vP); vOn = A.a * uA; vBk = A.rgb / max(1.0 - A.a, 0.02); }';
  // ================================================================ the buds that open: six petals of thin glass, their light the kind's
  { const P = [], N = [], Aa = [], Ix = [], rows = 5, cols = 2; for (let w = 0; w < 2; w++) for (let q = 0; q < (w ? 5 : 6); q++) for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { P.push(2 * i / cols - 1, j / rows, w); N.push(0, 0, 1); Aa.push((q + w * .5) / (w ? 5 : 6) * Math.PI * 2 + w * .2); if (j < rows && i < cols) { const a = P.length / 3 - 1, d = a + cols + 1; Ix.push(a, a + 1, d, d, a + 1, d + 1); } }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(Aa, 1)); g.setIndex(Ix); g.instanceCount = NT;
    const F = SETS.grove.flower = { at: new THREE.InstancedBufferAttribute(new Float32Array(4 * NT), 4), dir: new THREE.InstancedBufferAttribute(new Float32Array(4 * NT), 4), col: new THREE.InstancedBufferAttribute(new Float32Array(4 * NT), 4) }; g.setAttribute('iP', F.at); g.setAttribute('iD', F.dir); g.setAttribute('iC', F.col);
    const m = FX.solid(set, { geo: g, side: THREE.DoubleSide, uniforms: AIR, head: AIRG + 'FLOWER_V\nvarying vec4 vF; varying vec3 vAir; flat varying vec3 vKC;', move: `
  { vec3 Y = normalize(iD.xyz), X = normalize(cross(Y, vec3(0.31, 0.1, 0.94))), Z = cross(X, Y); float op = iC.w, in1 = position.z, y = position.y, x = position.x, al = aA + iD.w;
  float wd = 0.40 * pow(max(sin(3.14159 * pow(y, 0.72)), 0.0), 0.7) + 0.02, bend = mix(0.10, mix(1.05, 0.55, in1), op), len = iP.w * mix(1.0, 0.74, in1), an = bend * (1.25 - 0.45 * y);
  float ry = len * y * cos(an * 0.8), rx = len * (0.10 + 0.28 * sin(3.14159 * y) * (1.0 - op) + y * sin(an)), cw = wd * len * mix(0.75, 1.0, op) * x;
  vec3 o = X * cos(al) + Z * sin(al), s = Z * cos(al) - X * sin(al); p = iP.xyz + Y * (ry + 0.16 * len * x * x * wd) + o * rx + s * cw; n = normalize(o * -cos(an) + Y * sin(an) + s * x * 0.5);
  vF = vec4(x, y, op, in1); vKC = iC.rgb; if (op <= 0.001) on = 0.0; }`, last: '{ vec4 A = gAir(eye, vP); vOn = A.a; vAir = A.rgb; }', body: `{
  float e = abs(vF.x), rim = smoothstep(0.55, 1.0, e), vein = exp(-e * e * 60.0) * (1.0 - vF.y), f = 1.0 - abs(dot(m.n, V)); vec3 hot = mix(vKC, vec3(1.0), 0.45);
  vec3 c = vKC * (0.10 + 0.34 * (1.0 - vF.y) + 0.45 * f * f) * (0.45 + 0.75 * vF.z) + hot * (rim * 0.42 + vein * 0.55 + exp(-vF.y * 7.0) * 1.8);   // (thin glass: its edges and veins carry the light)
  if (uAR > 0.5) { gl_FragColor = vec4(fxFin(c) * uA, uA); return; }
  gl_FragColor = vec4(fxFin(mix(vBk, c * vOn + vAir, uA)), 1.0); return; }` });
    m.vertexShader = m.vertexShader.replace('FLOWER_V', 'attribute vec4 iP, iD, iC; attribute float aA;'); m.fragmentShader = m.fragmentShader.replace('FLOWER_V', '');
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 4; set.group.add(e); F.mesh = e; }
  const FL = SETS.grove.flower;
  // ================================================================ the numbers: the square's long list, small figures of light in rows, one row for a tree (three for the one that is followed): side by side a ribbon out of the square's face, then each to its tree's foot
  const NR = NT + 2, LONG = 96, GAPF = .030, WHOLE = 1.35, ROW = [10, 6, 2, 8, 4, 0, 0, 0, 9, 3, 1, 7, 5], uStr = v4(0, 0, 0, 0), OUT = [SQ[0] - .29, SQ[1], SQ[2] + .10], PART = [OUT[0] + WHOLE, OUT[1] - .04, OUT[2] + .20];
  // (its way: straight out of the square's face to the right for WHOLE metres, a little wave in it, then low round before you to the tree; uFoot: where that is, and how long the way there)
  const far4 = (D, r) => { const b = [PART[0] + .75 - .032 * r, PART[1] - .02, PART[2] + .10], c = [lerp(PART[0], D[0], .45), .95 - .04 * r, lerp(-1.3, D[2], .25)]; let l = 0, p = PART; for (let i = 1; i <= 24; i++) { const t = i / 24, v = 1 - t, q = PART.map((a, k) => v * v * v * a + 3 * v * v * t * b[k] + 3 * v * t * t * c[k] + t * t * t * D[k]); l += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p = q; } return l; };
  const uFoot = { value: ROW.map((i, k) => { const T = I.trees[i], D = [T.x + (k - 6) * (i ? 0 : .05), T.y + .10, T.z + (i ? 0 : T.r)]; return new THREE.Vector4(D[0], D[1], D[2], far4(D, k)); }) }, STREAM = WHOLE + Math.max(...uFoot.value.map(v => v.w)) + LONG * GAPF;
  const FIG = (() => { const cv = document.createElement('canvas'), x = cv.getContext('2d'), W = 40, H = 64; cv.width = 12 * W; cv.height = H; x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, H); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round';
    ['M30 6C10 6 6 28 6 50C6 72 10 94 30 94C50 94 54 72 54 50C54 28 50 6 30 6Z', 'M14 22L34 6L34 94', 'M8 29C8 -1 52 -1 52 28C52 50 8 70 8 94L54 94', 'M9 17C16 2 50 0 50 27C50 43 36 48 25 48C40 48 54 54 54 71C54 98 14 101 7 80', 'M43 94L43 6L6 67L56 67', 'M50 6L16 6L12 45C24 33 54 36 54 64C54 98 16 101 7 82', 'M46 8C22 14 7 42 7 66C7 84 17 94 31 94C45 94 54 84 54 68C54 38 14 40 7 64', 'M7 6L54 6L24 94', 'M30 48C10 44 10 7 30 6C50 7 50 44 30 48C4 54 4 94 30 94C56 94 56 54 30 48Z', 'M14 92C38 86 53 58 53 34C53 16 43 6 29 6C15 6 6 16 6 32C6 62 46 60 53 36', 'M30 90L30 92'].forEach((d, i) => { x.save(); x.translate(i * W + 6, 7); x.scale(.47, .50); x.stroke(new Path2D(d)); x.restore(); });
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t; })();
  // ================================================================ lights: the climbing ones, the open ends, the far trees' answers, the votes on their way to the square, both ways at a fork, the two squares' own
  const gA = 0, gO = NT, gFar = 2 * NT, gV = gFar + NF, gQ = gV + NV, gH = gQ + 5, gU = gH + 4, NG = gU + 1, glow = FX.glow(set, NG, { light: 1, fall: 11, uniforms: AIR, head: AIRG + 'varying float vCore;', move: 'vCore = r > 0.33 ? 0.0 : 1.0; light *= gAir(fxEye(), P).a * (uFin < 0.5 ? smoothstep(1.5, 3.0, distance(fxEye(), P)) : 1.0); P += normalize(fxEye() - P) * min(r, 0.12) * 0.7;', body: 'c += vC * (smoothstep(0.022, 0.006, q) * 1.6 * vCore);' }), gP = glow.at.iPos, gC = glow.at.iCol; set.group.add(glow);   // (a wide one is a pool and has no flame in it)
  // round beads for the votes' heaps, and the numbers: a bead with a figure in it instead (solid too, so that the page's lens finds it and it can be read before a bright wall)
  const BEAD = { rough: .22, coat: .7, glow: 1.5, minPx: 1, split: false, last: AIRL, uniforms: Object.assign({ uStr, uFoot, uFig: { value: FIG } }, AIR), head: AIRG + `varying vec4 vDg; uniform vec4 uStr, uFoot[${NR}];`, fhead: 'uniform sampler2D uFig;', move: `
  vDg = vec4(1.0, 0.0, 0.0, 0.0); if (uFin < 0.5 && r > 0.0) r *= smoothstep(1.5, 3.0, distance(fxEye(), P));   // (a vote does not sail past the page's camera)
  if (r < 0.0) {   // a figure: which row, how far down it, which figure
    float k = P.x, s = uStr.x - P.y * ${GAPF}; vec4 F = uFoot[int(k + 0.5)]; vec3 lane = vec3(0.0, (6.0 - k) * 0.049, 0.0), T;
    float t = (s - ${WHOLE.toFixed(3)}) / F.w, v = 1.0 - t; const vec3 G = vec3(${PART.map(v => v.toFixed(4)).join(', ')});
    if (t <= 0.0) { P = vec3(${OUT.map(v => v.toFixed(4)).join(', ')}) + vec3(s, -0.04 * s * s / 1.8225 + 0.045 * sin(s * 5.0 - uT * 1.6) * clamp(s * 1.5 - 0.7, 0.0, 1.0), 0.20 * s / ${WHOLE.toFixed(3)}) + lane; T = vec3(1.0, 0.15 * cos(s * 5.0 - uT * 1.6) * clamp(s * 1.5 - 0.7, 0.0, 1.0), 0.1); }
    else { vec3 B = G + vec3(0.75 - 0.032 * k, -0.02, 0.10), C = vec3(mix(G.x, F.x, 0.45), 0.95 - 0.04 * k, mix(-1.3, F.z, 0.25)); P = v * v * v * G + 3.0 * v * v * t * B + 3.0 * v * t * t * C + t * t * t * F.xyz + lane * (1.0 - smoothstep(0.0, 0.8, t)); P.y += 0.045 * sin(s * 5.0 - uT * 1.6) * v * v; T = v * v * (B - G) + 2.0 * v * t * (C - B) + t * t * (F.xyz - C); }
    vec3 hd = vec3(0.0, 1.35, 0.0), w = P - hd; float hl = length(w); P = hd + w * (sqrt(hl * hl + 0.9 * smoothstep(1.9, 0.6, hl)) / max(hl, 1e-3));
    vec3 e = normalize(fxEye() - P), X = normalize(cross(vec3(0.0, 1.0, 0.0), e)), Y = cross(e, X); vec2 q = normalize(vec2(dot(T, X), dot(T, Y)) + vec2(1e-4, 0.0)); vDg = vec4(normalize(vec2(1.0, 1.6 * q.x * q.y)), iPos.z, 1.0);   // (it leans with its row, and never lies on its back)
    if (s <= 0.0 || t >= 1.0) on = 0.0; r = -r * smoothstep(0.0, 0.10, s) * (1.0 - smoothstep(0.93, 1.0, t)); }`, body: `
  if (vDg.w > 0.5) { vec2 h = vec2(dot(vQ, vDg.xy), dot(vQ, vec2(-vDg.y, vDg.x))); a = abs(h.x) < 0.60 ? smoothstep(0.14, 0.46, texture2D(uFig, vec2((vDg.z + 0.5 + h.x * 0.8) / 12.0, 0.5 + 0.5 * h.y)).r) : 0.0; if (a < 0.1) discard; vec3 li = vCol.rgb * (0.35 + 0.75 * vCol.a); gl_FragColor = uAR > 0.5 ? vec4(fxFin(li), vOn * a) : vec4(fxFin(mix(vBk, li, vOn)), a); return; }` };
  const figs = FX.beads(set, NR * LONG, BEAD); { const r = K.rng(12), tints = ['#f3b9dd', '#d9b6f2', '#f7e2d2', '#e79ccb', '#c3b4f5'].map(h => FX.lin(h)); for (let k = 0; k < NR; k++) { const q = [10, 0, 11].slice(Math.floor(3 * r())); while (q.length < LONG) { q.push(Math.floor(10 * r()), Math.floor(10 * r())); if (r() < .4) q.push(Math.floor(10 * r())); q.push(10, r() < .8 ? 0 : 1, 11); } for (let i = 0; i < LONG; i++) { figs.at.iPos.set([k, i, q[i], -.0265], 4 * (k * LONG + i)); const c = tints[Math.floor(tints.length * r())]; figs.at.iCol.set([...c.map(v => 255 * Math.sqrt(v)), 120 + 135 * r()], 4 * (k * LONG + i)); } } figs.sent(); figs.renderOrder = 5; set.group.add(figs); }
  const put = (A, i, x, y, z, r) => { A[4 * i] = x; A[4 * i + 1] = y; A[4 * i + 2] = z; A[4 * i + 3] = r; }, tint = (A, i, c, l) => { A[4 * i] = 255 * Math.sqrt(Math.min(1, c[0])); A[4 * i + 1] = 255 * Math.sqrt(Math.min(1, c[1])); A[4 * i + 2] = 255 * Math.sqrt(Math.min(1, c[2])); A[4 * i + 3] = 255 * clamp(l, 0, 1); }, none = i => put(gP, i, 0, -9, 0, 0);
  // ================================================================ the votes' heaps: one a kind, on the ground before you, a bead for every tree, round ones lying as marbles lie; the first to land lie at the bottom
  const BR = .034, HEAP = [-22, 17.5, -8, 6].map(a => [2.4 * Math.sin(a * Math.PI / 180), -.004, -2.4 * Math.cos(a * Math.PI / 180)]), PILE = [[], [], [], []], NEAR = I.trees.map((T, i) => i > 0 && T.z < -1), START = new Float32Array(NV), SLOT = [];
  PILE.forEach((A, h) => { const r = K.rng(8 + h), ca = Math.cos(h * 1.3 + .4), sa = Math.sin(h * 1.3 + .4); for (let l = 0; l < 7; l++) for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const x = 2.04 * (a + .5 * b) + (l % 3) * 1.03 + .42 * (r() - .5) + .3 * Math.sin(b * 1.9 + h), z = 2.04 * .866 * b + (l % 3) * .595 + .42 * (r() - .5) + .3 * Math.sin(a * 2.3 + h), y = .96 + (1.60 + .06 * r()) * l + .22 * (r() - .5) * Math.min(l, 1); A.push([ca * x - sa * z, y, sa * x + ca * z, Math.hypot(x, z) * .60 + y + 1.1 * r()]); } A.sort((a, b) => a[3] - b[3]); });
  { let n = 0; for (let i = 0; i < NV; i++) START[i] = i === 0 ? 0 : NEAR[i] ? .05 + .026 * n++ : .20 + .26 * ((i * .6180339) % 1);
    const by = Array.from({ length: NV }, (_, i) => i).sort((a, b) => START[a] - START[b]); for (let k = 0; k < 4; k++) { const at = new Uint8Array(NV), n4 = [0, 0, 0, 0]; for (const i of by) at[i] = n4[VOTE[k][i]]++; SLOT.push(at); } }
  const heap = FX.beads(set, NV, BEAD); heap.renderOrder = 5; set.group.add(heap);
  // ================================================================ the square: a pane of clear glass, the piece of stained page inside it, lit from behind; the vote fills it with the color most trees gave
  const sq = new THREE.Group(); set.group.add(sq); let tile = null;   // (tile: the same once more, small: the one that is judged goes along the branches)
  const uSq = v4(0, 0, 0, 0), uSqC = { value: new THREE.Vector3(1, 1, 1) }, uSqG = { value: new THREE.Vector3(1, 1, 1) }, pageC = KEYS.map(k => FX.lin(OVARY3D_DATA.col[k])), ONE = OVARY3D_DATA.place.square, XRO = { unit: 1, seat: 'seat', in: 1, at: ONE.xr.at, big: ONE.xr.big, most: ONE.xr.most };
  { const w = .35, d = .011, g = new THREE.BoxGeometry(2 * w, 2 * w, 2 * d), uv = [], Pp = g.attributes.position; for (let i = 0; i < Pp.count; i++) uv.push(Pp.getX(i) / w * .5 + .5, .5 - Pp.getY(i) / w * .5); g.setAttribute('aUv', new THREE.Float32BufferAttribute(uv, 2));
    const m = FX.solid(set, { geo: g, map: MODELS.tex('grove', 'square'), rough: .1, uniforms: Object.assign({ uSq, uSqC, uSqG, uSqM: { value: MODELS.tex('grove', 'square-mask') } }, AIR), head: 'uniform sampler2D uSqM; uniform vec4 uSq; uniform vec3 uSqC, uSqG; varying float vEd;\n' + AIRG, move: 'vEd = abs(normal.z) < 0.5 ? 1.0 : 0.0;', body: `{
  vec2 q = abs(vUv - 0.5) * 2.0; float ed = max(q.x, q.y), px = fwidth(ed) + 1e-4, inn = smoothstep(0.905 + px, 0.905 - px, ed), rim = smoothstep(0.970 - px, 0.985, ed);
  // the page in it, from the middle outwards: its light, then the color of the vote over it, the drawing still to be read; the thing itself (uSqM) keeps most of the light
  vec2 at2 = (clamp((vUv - 0.5) / 0.905 + 0.5, 0.008, 0.992) + uSq.zw) * 0.5; float mk = smoothstep(0.15, 0.85, texture2D(uSqM, at2).r); vec3 t = texture2D(uMap, at2).rgb, own = pow(t, vec3(2.2)) * 1.04; t *= t; t = mix(vec3(dot(t, vec3(0.3, 0.55, 0.15))), t, 0.80); float back = 0.62 + 0.30 * exp2(-dot(q, q) * 1.1), k = uSq.y, lum = dot(t, vec3(0.25, 0.6, 0.15));
  float thru = smoothstep(0.05, 0.62, lum); vec3 dyed = (uSqC * (0.030 + 0.78 * thru + 0.66 * thru * thru) + t * (0.10 + 0.08 * thru)) * (0.62 + 0.62 * exp2(-dot(q, q) * 1.5)) * mix(0.50, 1.0, mk), page = mix(t * back, dyed, k);
  // as the page shows it, while it has only just left it (uSq.x): the same light on the screen
  own = mix(own, mix(vec3(dot(own, vec3(0.3, 0.5, 0.2))) * uSqG * 1.5, uSqG * 1.04, 0.35), 0.90 * k) * 0.80; own = min(pow(own, vec3(0.4545)), vec3(0.985)); { vec3 a = 6.2 * (1.0 - own), b = 0.5 - 1.7 * own; own = (sqrt(b * b + 0.24 * a * own) - b) / (2.0 * a); } page = mix(page, own, uSq.x);
  // the glass round it: what is behind, a little darker, a line of light where the page ends, its ground edge full of light
  vec3 clear = gSky(refract(-V, m.n, 0.75)) * 0.62 + mix(vec3(0.020, 0.042, 0.046), uSqC * 0.16, k); clear += mix(vec3(0.16, 0.24, 0.24), uSqC * 0.8, k) * exp2(-abs(ed - 0.918) * 60.0) * 0.5;
  vec3 gl = mix(vec3(0.42, 0.66, 0.66) * (0.35 + 0.45 * vUv.x + 0.35 * (1.0 - vUv.y)), uSqC * 1.5, k); vec3 c = mix(mix(clear, page, inn), gl, max(rim * 0.55, vEd));
  { float f = 1.0 - max(dot(m.n, V), 0.0); f = 0.04 + 0.96 * f * f * f * f * f; c += gSky(reflect(-V, m.n)) * f * 1.4; }
  { float grown = 1.0 - uSq.x; if (grown < 0.999 && (vEd > 0.5 || ed > mix(0.905, 1.0, grown))) discard; }   // (the glass grows out round the picture)
  float al = max(uA, step(0.001, uSq.x)); if (uAR > 0.5) { gl_FragColor = vec4(fxFin(c) * al, al); return; } vec4 A = mix(gAir(vV + vP, vP), vec4(0.0, 0.0, 0.0, 1.0), uSq.x); gl_FragColor = vec4(fxFin(mix(vBk, c * A.a + A.rgb, al)), 1.0); return; }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 7; sq.add(e);
    tile = new THREE.Mesh(g, m); tile.frustumCulled = false; tile.renderOrder = 7; set.group.add(tile); }

  // ================================================================ a frame
  const LATE = Float32Array.from({ length: NV }, (_, i) => (i * .6180339) % 1), LANDED = [0, 0, 0, 0], WARM = [1, .62, .28], MIXC = [0, 0, 0], ROSE = [.86, .46, .82], HERO = I.trees[0]; let shown = -1;
  // a vote on its way: from the end it opened at down to its place on its heap, round your head, never past it
  function fall(x, y, z, T, S, u) { const a = u * (1.35 - .35 * u); PC[0] = lerp(x, T[0] + S[0] * BR, a); PC[1] = lerp(y, T[1] + S[1] * BR, u * u) + .16 * Math.sin(Math.PI * u); PC[2] = lerp(z, T[2] + S[2] * BR, a); if (u >= 1) return PC;
    const dy = PC[1] - EYE, l = Math.hypot(PC[0], dy, PC[2]), k = 1 - smooth(clamp((l - .6) / 1.3, 0, 1)), m = Math.sqrt(l * l + .9 * k) / Math.max(l, 1e-3); PC[0] *= m; PC[1] = EYE + dy * m; PC[2] *= m; return PC; }
  // how far along its way a tree's light is at a beat: its first three forks on the beat, the rest of the way in the last one
  const beat = (W, i, tot) => (i < 1 ? 0 : i > 3 || i > W.forks.length ? tot : W.forks[i - 1]), wayAt = (W, x, tot) => { const i = Math.min(3, Math.floor(x)); return lerp(beat(W, i, tot), beat(W, i + 1, tot), smooth(x - i)); }, askAt = (x, q) => 1 - smooth(clamp((Math.abs(x - q) - .04) / .20, 0, 1));
  // your own floor: in a headset the ground lies at your real one, whatever your height
  const down = () => (typeof XR !== 'undefined' && XR.on && GL.world && GL.rig ? clamp(GL.rig.position.y / Math.max(.2, GL.world.scale.y), .8, 2) : EYE);
  function update(S, t) {
    set.group.position.set(0, -down(), BACK); { const on = S.grove_a === undefined || S.grove_a > .999; trees.visible = on; far.visible = half.visible = !on; trees.geometry.setDrawRange(0, set.tall ? front : Infinity); }   // (a phone held upright looks from further back, from among the trees beside and behind the seat: they would stand before it all)
    const come = clamp(S.grove_in, 0, 1), beads = clamp(S.grove_beads, 0, 1), path = clamp(S.grove_path, 0, 4), climb = clamp(S.grove_climb, 0, 1), vote = clamp(S.grove_vote, 0, 1), win = smooth(clamp((vote - .66) / .12, 0, 1)), kind = clamp(Math.round(S.grove_kind), 0, 3), V = VOTE[kind];
    // the square: it comes from where the page's one square stood, grows and stays, swaying a very little; the way back is the same
    const taken = smooth(clamp((vote - .86) / .11, 0, 1));
    { const q = smooth(come), w = q * q, k = kind, z0 = ONE.at[2] - BACK + .006; sq.position.set(lerp(ONE.at[0], SQ[0], q), lerp(ONE.at[1] + down(), SQ[1], q) + .34 * Math.sin(3.1416 * q) * (1 - q) + w * .012 * Math.sin(t * .8), lerp(z0, SQ[2], q)); sq.rotation.set(w * (.02 * Math.sin(t * .6) - .03) - .30 * Math.sin(3.1416 * q), w * (.20 + .05 * Math.sin(t * .45)) + .22 * Math.sin(3.1416 * q), w * .012 * Math.sin(t * .7)); sq.scale.setScalar(lerp(ONE.at[3] / (.7 * .905), 1.12, q)); sq.visible = true;
      const j = 1 - smooth(clamp(come / .8, 0, 1)); uSq.value.set(j, taken, k % 2, kind >> 1); uSqC.value.fromArray(kindC[k]); uSqG.value.fromArray(pageC[k]); XRO.in = q; const o = AIR.uLampD.value, c = kindC[k], b = .55 * w * (1 + .8 * taken); o.set(lerp(ROSE[0], c[0], taken) * b, lerp(ROSE[1], c[1], taken) * b, lerp(ROSE[2], c[2], taken) * b); AIR.uLampB.value.set(sq.position.x, sq.position.y, sq.position.z + .10, 1); }
    // (a ramp eases in and out: the numbers run evenly)
    uStr.value.x = (.5 - Math.sin(Math.asin(clamp(1 - 2 * beads, -1, 1)) / 3)) * STREAM; figs.visible = beads > 0 && beads < 1;
    // the tree that is followed
    { const W = HERO.ways[kind], tot = totOf(W), s = wayAt(W, path, tot), near = Math.round(path), ask = near >= 1 && near <= 3 ? askAt(path, near) : 0, open = smooth(clamp((path - 3.86) / .14, 0, 1)), J = uJ.value[0], C = uJC.value[0], col = kindC[kind], go = smooth(clamp(path / .12, 0, 1)) * (1 - open);
      J.set(path > 0 ? W.end : -1, s, path > 3.8 ? tot - .55 * open : 99, ask); C.set(col[0], col[1], col[2], 1 - .45 * smooth(clamp(vote * 4, 0, 1))); onWay(W, Math.max(s, .02)); const px = PC[0], py = PC[1], pz = PC[2], sway = .5 + .5 * Math.sin(t * 2.1);
      tile.visible = go > .002; tile.position.set(px - px * .03, py + .115 + .006 * sway, pz + .10); tile.rotation.set(-.12, -.32 * px, .10 * Math.sin(t * 1.3)); tile.scale.setScalar(.215 * go);
      AIR.uLampA.value.set(tile.position.x, tile.position.y - .01, tile.position.z + .02, 1); AIR.uLampC.value.set(ROSE[0], ROSE[1], ROSE[2]).multiplyScalar(.050 * go * (1 + .4 * ask));
      if (go > 0) { put(gP, gQ, tile.position.x, tile.position.y, tile.position.z - .03, .26); tint(gC, gQ, ROSE, .10 * go); put(gP, gA, px, py, pz, .10); tint(gC, gA, WARM, .34 * go); } else { none(gQ); none(gA); }
      // (the fork itself lights up while the question is asked)
      for (let q = 0; q < 3; q++) { const a = askAt(path, q + 1); if (a > .003) { onWay(W, W.forks[q]); put(gP, gQ + 2 + q, PC[0], PC[1], PC[2] + .04, .17); tint(gC, gQ + 2 + q, WARM, .34 * a); } else none(gQ + 2 + q); }
      { const g = come * (.10 + .24 * taken); put(gP, gQ + 1, sq.position.x, sq.position.y, sq.position.z - .34, .56); MIXC[0] = lerp(ROSE[0], col[0], taken); MIXC[1] = lerp(ROSE[1], col[1], taken); MIXC[2] = lerp(ROSE[2], col[2], taken); tint(gC, gQ + 1, MIXC, smooth(clamp((come - .5) * 2, 0, 1)) * g); } }
    const A = FL.col.array;
    for (let i = 0; i < NT; i++) {
      const T = I.trees[i], k = V[i], W = T.ways[k], tot = totOf(W), e = T.ends[W.end], col = kindC[k], late = LATE[i], nr = NEAR[i], u = i && !nr ? clamp((climb - .34 * late) / .60, 0, 1) : path / 4, open = i && !nr ? smooth(clamp((climb - .34 * late - .54) / .10, 0, 1)) : smooth(clamp((path - 3.86) / .14, 0, 1)), left = 1 - .62 * smooth(clamp((vote - START[i]) / .10, 0, 1));   // (left: the bud's light when its vote has gone)
      if (i) { const s = nr ? wayAt(W, path, tot) : tot * (u * u * (3 - 2 * u) * .4 + .6 * u), q = Math.round(path), J = uJ.value[i], C = uJC.value[i]; J.set(u > 0 ? W.end : -1, s, open > 0 ? tot - 1.1 * open : 99, nr && q > 0 && q < 4 ? askAt(path, q) : 0); C.set(col[0], col[1], col[2], 1.15 * (.4 + .6 * left));
        if (u > 0 && u < 1) { onWay(W, s); put(gP, gA + i, PC[0], PC[1], PC[2], .15); tint(gC, gA + i, WARM, .8); } else none(gA + i); }
      { const q = clamp(.034 + .008 * Math.hypot(T.x, T.z), .045, .085); put(FL.at.array, i, e[0], e[1], e[2], q); put(FL.dir.array, i, e[3], e[4] + .15, e[5], i * 1.7); A[4 * i] = col[0]; A[4 * i + 1] = col[1]; A[4 * i + 2] = col[2]; A[4 * i + 3] = open; if (open > .003) { put(gP, gO + i, e[0], e[1], e[2], 4.2 * q); tint(gC, gO + i, col, .46 * left * open); } else none(gO + i); }
    }
    // the far ones: a light up the stem, and one that stays in the crown
    for (let j = 0; j < NF; j++) { const c = I.crowns[j], i = NT + j, col = kindC[V[i]], u = clamp((climb - .34 * LATE[i]) / .60, 0, 1), d = Math.hypot(c[0], c[2]); if (u <= 0) { none(gFar + j); continue; }
      const q = smooth(clamp(u / .92, 0, 1)), h = Math.min(1, q * 1.25), open = smooth(clamp((u - .86) / .14, 0, 1)); put(gP, gFar + j, lerp(c[3], c[0], h * h), lerp(.1, c[1], q), lerp(c[4], c[2], h * h), .024 * d * (1 + 1.1 * open)); MIXC[0] = lerp(WARM[0], col[0], open); MIXC[1] = lerp(WARM[1], col[1], open); MIXC[2] = lerp(WARM[2], col[2], open); tint(gC, gFar + j, MIXC, (.95 - .60 * smooth(clamp((vote - START[i]) / .10, 0, 1))) * smooth(clamp(u * 12, 0, 1))); }
    // the votes: each a colored light that falls onto the heap of its kind and lies there, a bead; then the biggest heap glows, and its light goes up into the square
    heap.visible = vote > 0; LANDED.fill(0); { const at = SLOT[kind], bP = heap.at.iPos, bC = heap.at.iCol, rest = smooth(clamp((come - .74) / .22, 0, 1)), fresh = shown !== kind; shown = kind;
      for (let i = 0; i < NV; i++) { const u = clamp((vote - START[i]) / .26, 0, 1), k = V[i], j = at[i], S = PILE[k][j], col = kindC[k]; if (fresh) heap.at.iAux[4 * i] = 255 * clamp(.30 + .12 * (S[3] - 1) * (k === kind ? .55 : 1.1), .3, 1); if (u <= 0) { none(gV + i); put(bP, i, 0, -9, 0, 0); continue; }
        if (i < NT) { const T = I.trees[i], e = T.ends[T.ways[k].end]; fall(e[0], e[1], e[2], HEAP[k], S, u); } else { const c = I.crowns[i - NT]; fall(c[0], c[1], c[2], HEAP[k], S, u); }
        const on = 1 - smooth(clamp((vote - START[i] - .26) / .07, 0, 1)); put(bP, i, PC[0], PC[1], PC[2], BR * (.95 + .1 * ((j * .618) % 1)) * smooth(clamp(u * 5, 0, 1)) * rest); tint(bC, i, col, .30 + .30 * on + (k === kind ? .40 * win : -.12 * win)); LANDED[k] += u >= 1 ? 1 : 0;
        if (on > 0) { put(gP, gV + i, PC[0], PC[1], PC[2], lerp(.115, .085, u)); tint(gC, gV + i, col, .95 * smooth(clamp(u * 10, 0, 1)) * on); } else none(gV + i); }
      for (let h = 0; h < 4; h++) { const q = Math.sqrt(LANDED[h] / 72), w = h === kind ? win : 0, l = (.13 * q * (1 - .5 * (h === kind ? 0 : win)) + .34 * w) * rest * (1 + .05 * w * Math.sin(t * 2.4)); if (l > .002) { put(gP, gH + h, HEAP[h][0], .10 + .04 * w, HEAP[h][2], (.34 + .22 * q) * (1 + .30 * w)); tint(gC, gH + h, kindC[h], l); } else none(gH + h); }
      if (heap.visible) heap.sent(); const up = clamp((vote - .76) / .13, 0, 1), H = HEAP[kind]; if (up > 0 && up < 1) { const q = smooth(up); put(gP, gU, lerp(H[0], sq.position.x, q), lerp(.30, sq.position.y, q), lerp(H[2], sq.position.z + .06, q) + .22 * Math.sin(Math.PI * q), .20 + .10 * q); tint(gC, gU, kindC[kind], .9 * smooth(clamp(Math.min(up, 1 - up) * 6, 0, 1))); } else none(gU); }
    FL.at.needsUpdate = FL.dir.needsUpdate = FL.col.needsUpdate = true; glow.sent();
  }

  return Object.assign(set, {
    mood: { top: '#03070d', low: '#030606', pool: '#1c3d47', size: 2, up: 0 },
    params: { grove_in: 0, grove_beads: 0, grove_path: 0, grove_climb: 0, grove_vote: 0, grove_kind: 3 },
    update,
    anchors: { center: [0, EYE, -2.1], square: [SQ[0], SQ[1] + .34, SQ[2]], tree: [I.spots[0][0] + .20, I.spots[0][1] - .22, I.spots[0][2]], pool: [HEAP[3][0], .66, HEAP[3][2]], numbers: [.42, 2.02, -1.9] },
    labels: [],
    // (first: the page's `one`; seat: where you sit in a headset, between the trunks; one unit is one metre. The page stands a step behind the seat)
    cam: { default: [-6, 3, 3.3, -.10, .14, -.15], square: [-5, 8, 4.7, .05, -.42, -.50], first: OVARY3D_DATA.place.view.one, way: [-5, 1, 2.95, -.10, .02, -.15], end: [-2, -3, 2.6, .02, .30, -.10], wide: [-5, 7, 5.0, -.05, -.30, -.50], vote: [-3, 9, 4.7, .0, -.46, -.50], seat: [0, 0, .1, 0, 0, 1.9] },
    xr: XRO,
    controls: [],
    explore: () => ({ grove_in: 1, grove_beads: 1, grove_path: 4, grove_climb: 1, grove_vote: 1 }),
    api: () => ({ kinds: KEYS, heaps: HEAP, votes: k => VOTE[k].reduce((n, v) => { n[v]++; return n; }, [0, 0, 0, 0]) }),
  });
};
SETS.grove.prep = ms => MODELS.prep('grove', ms);
