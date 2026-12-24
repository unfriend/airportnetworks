// One motor of the muscle at work, then many (data/head.bin, src/models/head.mjs, src/notes/head.md). Measured proteins: a thin thread (actin, with tropomyosin and
// troponin) runs across, below it the thick one (myosin tails, titin, C-protein); one myosin head reaches up from it on its neck, grips, swings, lets go and reaches
// for the next hold (head_turns, a cycle a turn). Fine lines keep the places its lever has been; head_mark sets two marks on the thin thread, a swing apart. head_all, 0 to 1: the
// others wake and work, near and far, each by its own clock. head_far, 0 to 1: we draw back, 1100 times as far, until each motor is a point of light and the points are one muscle
// fibre. head_round 1 also draws the fibre's far side (explore mode). Everything stands in nanometres in one group (root), U set units a nanometre.
SETS.head = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('head'), D = MUSCLE_DATA, J = D.join, TH = J.thread, M = MODELS.meta('head'), fx = FX.of(set), R = K.rng(41), PI = Math.PI, TAU = 2 * PI, D2R = PI / 180;
  const arr = n => MODELS.arr('head', n), geo = (n, l) => MODELS.geo('head', n, l), s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, step = (a, b, x) => s01((x - a) / (b - a));
  const root = new THREE.Group(); set.group.add(root); fx.gain(1.56, .76, .42, 1.02);
  const U1 = .042, TY = TH.at[1], TW = M.tw * D2R, RISE = M.rise, PER = 13 * RISE, LAT = 26, SWING = 8.4;

  // ================================================ turns and shifts, seven numbers each (x y z w, x y z) ==
  const T7 = () => { const t = new Float64Array(7); t[3] = 1; return t; }, from = a => Float64Array.from(a);
  const V = new Float64Array(3), W = new Float64Array(3);
  const rot = (q, x, y, z, o) => { const a = q[0], b = q[1], c = q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; };
  const at = (T, x, y, z, o) => { rot(T, x, y, z, o); o[0] += T[4]; o[1] += T[5]; o[2] += T[6]; return o; };
  const comp = (B, A, o) => { const x = B[0] * A[3] + B[3] * A[0] + B[1] * A[2] - B[2] * A[1], y = B[1] * A[3] + B[3] * A[1] + B[2] * A[0] - B[0] * A[2], z = B[2] * A[3] + B[3] * A[2] + B[0] * A[1] - B[1] * A[0], w = B[3] * A[3] - B[0] * A[0] - B[1] * A[1] - B[2] * A[2]; at(B, A[4], A[5], A[6], W); o[0] = x; o[1] = y; o[2] = z; o[3] = w; o[4] = W[0]; o[5] = W[1]; o[6] = W[2]; return o; };
  const inv = (A, o) => { const x = -A[0], y = -A[1], z = -A[2], w = A[3], p = A[4], q = A[5], r = A[6]; o[0] = x; o[1] = y; o[2] = z; o[3] = w; rot(o, p, q, r, W); o[4] = -W[0]; o[5] = -W[1]; o[6] = -W[2]; return o; };
  // from A to B, a point h of the thing going straight, the turn the short way
  const between = (A, B, k, h, o) => { const s = A[0] * B[0] + A[1] * B[1] + A[2] * B[2] + A[3] * B[3] < 0 ? -k : k; at(A, h[0], h[1], h[2], V); const ax = V[0], ay = V[1], az = V[2]; at(B, h[0], h[1], h[2], V); const bx = V[0], by = V[1], bz = V[2]; let l = 0; for (let i = 0; i < 4; i++) { o[i] = A[i] * (1 - k) + B[i] * s; l += o[i] * o[i]; } l = 1 / Math.sqrt(l); for (let i = 0; i < 4; i++) o[i] *= l; rot(o, h[0], h[1], h[2], V); o[4] = ax + (bx - ax) * k - V[0]; o[5] = ay + (by - ay) * k - V[1]; o[6] = az + (bz - az) * k - V[2]; return o; };
  const wave = (a, b, t) => Math.sin(a + 1.7 * t) * .5 + Math.sin(b + 2.9 * t) * .3 + Math.sin(a * 1.7 + b + 4.7 * t) * .2;

  // ============================================================ the light on proteins ==
  // What the model file gives is a protein's own shade: how open a point is, and what of a light from any side comes through to it (dir). What moves is worked out here, a corner at a
  // time: the threads are long rods (uRod: y, z, radius), the motor three balls (uBall), and each darkens and shades what is near it
  const NR = 2, NB = 5, v4 = n => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 1)), uRoot = { value: new THREE.Vector4(0, 0, 0, 1) }, uRod = { value: v4(NR) }, uBall = { value: v4(NB) }, uT = { value: 0 }, uHaze = { value: new THREE.Vector4(.14, 2.5, 1.0, 1.5) }, uLit = { value: 1 }, uFat = { value: 1 }, uSpot = { value: new THREE.Vector4(0, -10, 0, .05) }, uSpotR = { value: new THREE.Vector4(.03, .03, .05, 1) }, uPt = { value: v4(2) }, uPtC = { value: [0, 1].map(() => new THREE.Vector3()) }, LIGHTS = { uPt, uPtC, uSpot, uSpotR, uFat };
  const uRim = { value: new THREE.Vector4(.80, .30, -.52, 1.1) }, room = k => { const { pitch, parts } = M.atlas, size = [M.atlas.size[0], M.atlas.size[1], SETS.head.deep()], r = parts[k]; return r.axes.map((e, i) => new THREE.Vector4(e[0] / pitch / size[i], e[1] / pitch / size[i], e[2] / pitch / size[i], (-r.lo[i] / pitch + 1 + r.at[i]) / size[i])); };
  const uSkin = { uAtoms: { value: SETS.head.atoms() }, uAtomN: { value: new THREE.Vector3(M.atlas.size[0], M.atlas.size[1], SETS.head.deep()) }, uTile: { value: SETS.head.tile() }, uRim };
  const COMMON = `
varying vec3 vTx; varying vec4 vQt; varying float vFine, vSpot, vHot;
vec3 turnBy(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec4 qMul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
#ifdef attribute
attribute vec4 aDir; uniform vec4 uRod[${NR}], uBall[${NB}], uHaze, uRoot; uniform float uT8, uLit; uniform float uFat; uniform vec4 uSpot, uSpotR;
// the pool of light round the motor we watch: what stands outside it is hardly lit
float spotAt(vec3 p) { vec3 d = (p - uSpot.xyz) * uSpotR.xyz; return mix(uSpot.w, 1.0, exp2(-dot(d, d))); }
vec4 qX(float a) { return vec4(sin(a * 0.5), 0.0, 0.0, cos(a * 0.5)); }
vec3 roomAt(vec4 r[3], vec3 p) { vec4 q = vec4(p, 1.0); return vec3(dot(r[0], q), dot(r[1], q), dot(r[2], q)); }
// what a thread does as a whole: it swings a little, the same for all that sits on it
vec2 sway(float x, float f) { return vec2(0.22 * sin(x * 0.045 + uT8 * 1.9 + f * 2.1) + 0.10 * sin(x * 0.13 - uT8 * 3.1 + f * 5.3), 0.20 * sin(x * 0.05 - uT8 * 1.6 + f * 3.7) + 0.09 * sin(x * 0.12 + uT8 * 2.7 + f * 1.3)); }
// how far p lies from the nearest thick thread's middle
float fromThick(vec2 yz) { vec2 u = vec2((yz.x + 26.0) / 78.0, yz.y / 45.0), a = (u - floor(u + 0.5)) * vec2(78.0, 45.0), b = (u - floor(u) - 0.5) * vec2(78.0, 45.0); return sqrt(min(dot(a, a), dot(b, b))); }
vec2 about(vec3 p, vec3 n, float ownRod, float ownBall) {   // x: how open to the light all round; y: how much of the key light comes past
  float open = 1.0, sun = 1.0; vec2 L2 = normalize(uKey.yz); float kl = length(uKey.yz);
  for (int i = 0; i < ${NR}; i++) { vec4 r = uRod[i]; if (r.z <= 0.0 || abs(float(i) - ownRod) < 0.5) continue; vec2 d = r.xy - p.yz; float l = length(d), h = max(l / r.z, 1.0), c = dot(n.yz, d) / max(l, 1e-3); open *= 1.0 - 0.62 * clamp(c * 0.75 + 0.25, 0.0, 1.0) / (h * h);
    float t = dot(d, L2), m = abs(d.x * L2.y - d.y * L2.x), s = 0.7 + 0.16 * max(t, 0.0); sun *= mix(1.0, 0.42 + 0.58 * smoothstep(r.z * 0.86 - s, r.z * 0.86 + s, m), smoothstep(-0.2 * r.z, 0.7 * r.z, t) * r.w); }
  if (ownBall < 0.5) for (int i = 0; i < ${NB}; i++) { vec4 b = uBall[i]; if (b.w <= 0.0) continue; vec3 d = b.xyz - p; float l = length(d), h = max(l / b.w, 1.0), c = dot(n, d) / max(l, 1e-3); open *= 1.0 - 0.80 * clamp(c * 0.8 + 0.2, 0.0, 1.0) / (h * h);
    float t = dot(d, uKey), m = length(d - uKey * t), s = 0.6 + 0.14 * max(t, 0.0); sun *= mix(1.0, 0.25 + 0.75 * smoothstep(b.w * 0.85 - s, b.w * 0.85 + s, m), smoothstep(-0.2 * b.w, 0.7 * b.w, t)); }
  return vec2(open, sun);
}
// lost in the ink behind, and at the sides: measured from the scene's middle along your line of sight, so that from further off nothing is swallowed.
float hazed(vec3 P, vec3 eye) { float l = length(eye); vec3 f = -eye / l; float d = dot(P, f), s = length((P - f * d) * vec3(0.92, 1.0, 0.92)); return uAR > 0.5 ? 1.0 : exp2(-pow(max(d - uHaze.x, 0.0) * uHaze.y, 1.25)) * (1.0 - smoothstep(uHaze.z, uHaze.w, s)); }
// over a room nothing fades (a solid thing is never see-through): a thread runs out to a point, a motor is there or not. By the place alone, never by your head
float stays(vec3 p) { if (uAR < 0.5) return uFat; vec3 P = uRoot.xyz + uRoot.w * p; float e = uHaze.w / 1.4; return (1.0 - smoothstep(1.02 * e, 1.22 * e, length(P.xy * vec2(0.92, 1.0)))) * (1.0 - smoothstep(0.46, 0.70, uRoot.z - P.z)); }
#endif
`;
  // the skin: soft atoms as they lie; over them the nearest atom's middle, read from a picture in space (SETS.head.atoms), turns the surface into that atom's ball
  const SKIN = `{ bool tl = vFine > 1.5; float px = length(fwidth(vTx * (tl ? vec3(uTile.w) : uAtomN))), w0 = (1.0 - smoothstep(1.2, 3.4, px)) * min(vFine, 1.0); vec4 b = vec4(0.5, 0.5, 0.5, 1.0); if (w0 > 0.0) b = textureLod(uAtoms, tl ? (uTile.xyz + fract(vTx) * uTile.w) / uAtomN : vTx, 0.0); vec4 qt = normalize(vQt); vec3 nl = normalize(m.n), d = b.xyz * 2.0 - 1.0;
    m.col = max(m.col, vec3(0.0)); m.open = clamp(m.open, 0.0, 1.0); m.sun = clamp(m.sun, 0.0, 1.0); m.thin = max(m.thin, 0.0);
    float l = length(d), w = smoothstep(0.12, 0.34, l) * w0; vec3 dw = turnBy(qt, d / max(l, 1e-3)); if (tl) { dw = turnBy(qt, d); dw = normalize(dw - nl * dot(dw, nl) + nl * 0.46); w = w0; } d = mix(nl, nl + (dw - nl) * mix(0.56, 0.80, smoothstep(0.12, 0.40, px)), w); float up = dot(normalize(d), nl); if (up < 0.05 && w > 0.0) d += nl * (0.05 - up); m.n = normalize(d);
    float c = mix(1.0, mix(tl ? 0.84 : 0.44, 1.0, b.a), w); m.open = (0.10 + 0.90 * m.open) * c; m.sun *= mix(1.0, c, 0.6); m.col *= mix(1.0, 0.72 + 0.28 * b.a, w);
    float nv = dot(m.n, V); if (nv < 0.08) { m.n = normalize(m.n + V * (0.08 - nv)); nv = 0.08; } m.rough = mix(0.92, m.rough, smoothstep(0.12, 0.55, nv)); float e = 1.0 - nv; m.emi += (m.col * 0.8 + 0.02) * vec3(0.55, 0.78, 1.0) * (uRim.w * vSpot * e * e * clamp(dot(m.n, uRim.xyz) * 1.3 - 0.1, 0.0, 1.0) * (0.2 + 0.8 * m.open)); m.open *= vSpot; m.sun *= vSpot; m.emi += vec3(1.0, 0.33, 0.15) * (vHot * (0.25 + 0.75 * nv * nv));
    for (int i = 0; i < 2; i++) { vec3 d = uPt[i].xyz - vP; float q = dot(d, d); m.emi += (m.col + 0.03) * uPtC[i] * (exp2(-q * uPt[i].w) * (0.35 + 0.65 * max(dot(m.n, d) * inversesqrt(max(q, 1e-8)), 0.0))); } }`;
  // o: head (the vertex shader's own names), place (p, n and q, whose thread it is: rod, own; litBy: its light), pal: the colours by the first number of aKind, at most six
  function protein(g, o) {
    const n = o.pal.length, uPal = { value: o.pal.map(c => new THREE.Vector3(...FX.lin(c).map(x => 2 * x))) };
    const m = FX.solid(set, { geo: g, wrap: o.wrap || .30, thin: .10, rough: o.rough || .7, uniforms: Object.assign({ uRod, uBall, uT8: uT, uHaze, uRoot, uLit, uPal }, LIGHTS, uSkin, o.uniforms), head: COMMON + `#ifdef attribute\n${o.kinds ? 'attribute vec4 aKind;' : ''} uniform vec3 uPal[${n}];\n${o.head || ''}\n#endif\n`, fhead: 'uniform highp sampler3D uAtoms; uniform vec3 uAtomN, uPtC[2]; uniform vec4 uRim, uTile, uPt[2];',
      move: `float rod = -1.0, own = 0.0, litBy = 1.0, sh = 1.0; int pal = ${o.kinds ? 'int(aKind.x + 0.5)' : '0'}; vec3 pal3 = vec3(1.0); vHot = 0.0; q = vec4(0.0, 0.0, 0.0, 1.0); vFine = 0.0; vTx = vec3(0.0); ${o.place} vQt = q; tint.rgb = uPal[pal] * pal3; { vec4 dq = vec4(-q.xyz, q.w); vec3 kl = turnBy(dq, uKey); float s = clamp((aDir.x + dot(aDir.yzw, kl)) * 1.6, 0.0, 1.0); vec2 ab = about(p, n, rod, own); vBake.x *= mix(1.0, ab.x, sh); vBake.y = s * mix(1.0, ab.y, sh); vSpot = spotAt(p); }`,
      last: 'vOn = uA * hazed(vP, eye) * litBy * uLit; if (vOn < 0.004 && uAR < 0.5) vOn = 0.0;', body: SKIN });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; root.add(e); return e;
  }
  // a packed mesh with its dir beside it; copies: attributes a copy, [name, numbers, kind of array]
  const model = (name, l) => { const g = geo(name, l), o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setAttribute('aDir', new THREE.BufferAttribute(arr(`dir_${name}_${l}`), 4, true)); o.setIndex(g.index); o.userData = g.userData; return o; };
  const copies = (name, l, n, attrs) => { const g = model(name, l), o = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); o.userData = g.userData; o.instanceCount = n; for (const [k, w, A] of attrs) { const a = new THREE.InstancedBufferAttribute(A || new Float32Array(n * w), w, A instanceof Uint8Array); if (!A) a.setUsage(THREE.DynamicDrawUsage); o.setAttribute(k, a); } return o; };

  // =========================================================== the lattice ==
  // Thick threads 45 nm apart in triangles, a thin one in the middle of every three (26 nm from each): the plane of the ones we watch (z = 0) and those behind it; what would stand
  // before them is left out, a cut. thick(a, b): row a up, b back. The middle of the sarcomere (MID) lies to the right; the thin threads run from its ends to 100 nm from it
  const ROW = 39, GAP = 22.5, thick = (a, b) => [-LAT + ROW * a, -GAP * b], MID = 450, SARC = 2200;
  const INK = { act: ['#5f7086', '#74859a'], tm: ['#46586f', '#3f5167'], tn: ['#54657c', '#4d5f78', '#5c6c82'], head: ['#a25a4c', '#b88a66', '#a5988a', '#80636f'], hero: ['#c66248', '#e3a26e', '#dcc0a4', '#c08483'], tail: '#5f3532', titin: '#c68c3c', bpc: '#6b4438', neck: ['#a06a56', '#8c5749'] };

  // ---- the thin thread we watch: its proteins one by one (uFil: y, z, how far it has slid; uFil2: which protein stands first, its number in all, the number of the one with the mark, how much it is lit)
  const uFil = { value: new THREE.Vector4() }, uFil2 = { value: new THREE.Vector4() }, FIL = 'uniform vec4 uFil, uFil2, uRoom[3]; attribute float iA;', TWs = TW.toFixed(8), A0 = 2 * TW - TAU, B0 = -(SWING - 2 * RISE), A0s = A0.toFixed(8);
  const actin = (l, n) => protein(copies('actin', l, n, [['iA', 1]]), { pal: INK.act, uniforms: { uFil, uFil2, uRoom: { value: room('actin') } }, head: FIL, place: `rod = 0.0; { float i = iA, id = uFil2.y + iA - uFil2.x, ours = 1.0 - min(abs(id - uFil2.z), 1.0); vTx = roomAt(uRoom, p); vFine = 1.0; pal = int(mod(id, 2.0) + 0.5); vec3 h = fract(vec3(0.1031, 0.1130, 0.1377) * (id + 113.0)); h = fract(h * (h.yzx + 33.33) * 17.7); pal3 = vec3(0.93 + 0.14 * h.x) * (1.0 + 0.05 * (h.yzx - 0.5)) * mix(vec3(1.0), vec3(3.6, 3.3, 2.9), ours * uFil2.w); vec3 j = 0.045 * sin(h * 40.0 + uT8 * (2.2 + 2.0 * h.zxy)); q = qMul(vec4(j.yzx * 0.5, 1.0), qX(${TWs} * i + ${A0s})); q /= length(q); float x = uFil.z + ${RISE} * i, st = stays(vec3(x, uFil.xy)); if (st < 0.02) on = 0.0; p = turnBy(q, p) * st + vec3(x, uFil.xy + sway(x, 0.0)) + j; n = turnBy(q, n); }` });
  const NEAR = 10, actA = actin(0, NEAR), actB = actin(1, 60);
  // tropomyosin and troponin, a side of the thread each, every 14 proteins
  const cordOf = (l, n) => protein(copies('cord', l, n, [['iA', 1]]), { pal: [...INK.tm, ...INK.tn], kinds: true, uniforms: { uFil, uFil2, uRoom: { value: room('tn') } }, head: FIL, place: `rod = 0.0; { vFine = pal > 1 ? 1.0 : 2.0; vTx = pal > 1 ? roomAt(uRoom, p) : p * 0.25; q = qX(${TWs} * iA + ${A0s}); p = turnBy(q, p); p.x += uFil.z + ${RISE} * iA; float st = stays(vec3(p.x, uFil.xy)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + uFil.xy + sway(p.x, 0.0); n = turnBy(q, n); }` });
  const cordA = cordOf(0, 2), cordB = cordOf(1, 10);

  // ---- bodies that stand as they are, along x (iB: x, turn, y, z; iB2: light, colour, its own swing or none, which rod it is). The thick thread by thirds of a turn, 43 nm long;
  // further off whole rings of it, and fourteen proteins at a time of the thin ones
  const RIG = [['iB', 4], ['iB2', 4]], rigid = (name, l, n, pal, rough) => { const g = copies(name, l, n, RIG), e = protein(g, { pal, kinds: true, rough, head: 'attribute vec4 iB, iB2;', place: 'rod = iB2.w; litBy = iB2.x; pal3 = vec3(iB2.y); vFine = 2.0; vTx = p * 0.25; q = qX(iB.y); p = turnBy(q, p); p.x += iB.x; float st = stays(vec3(p.x, iB.zw)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + iB.zw + sway(p.x, iB.z * 0.31 + iB.w * 0.17) * iB2.z; n = turnBy(q, n);' }); e.at = RIG.map(([k]) => g.attributes[k]); e.max = n; e.n = 0; return e; };
  const PT = [INK.tail, INK.titin, INK.bpc], PF = [INK.act[0], INK.act[1], INK.tm[0], INK.tn[0]];
  const threads14 = (l, n) => { const g = copies('thread', l, n, RIG), e = protein(g, { pal: PF, kinds: true, rough: .7, head: 'attribute vec4 iB, iB2;',
    place: `rod = iB2.w; litBy = iB2.x; { int k = pal; float i = aKind.y; vFine = 2.0; vTx = p * 0.25; pal = k == 0 ? int(mod(i, 2.0) + 0.5) : k + 1; vec2 h = fract(vec2(0.1031, 0.1130) * (i * 7.0 + 131.0 * iB.y + iB.z)); pal3 = vec3(iB2.y * (k == 0 ? 0.92 + 0.16 * fract((h.x + h.y) * 17.7) : 1.0)); } q = qX(iB.y); p = turnBy(q, p); p.x += iB.x; float st = stays(vec3(p.x, iB.zw)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + iB.zw + sway(p.x, iB.z * 0.31 + iB.w * 0.17) * iB2.z; n = turnBy(q, n);` }); e.at = RIG.map(([k]) => g.attributes[k]); e.max = n; e.n = 0; return e; };
  // the thick thread from further off: a ring that wears a picture of its back (one third by 43 nm, src/models/head.mjs)
  const WRAPS = (() => { const { w, h } = M.wrap, pic = k => { const t = new THREE.DataTexture(arr('wrap_' + k), w, h, THREE.RGBAFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return { value: t }; }; return { uWrapA: pic('a'), uWrapB: pic('b'), uTint: { value: PT.map(c => new THREE.Vector3(...FX.lin(c).map(v => 2 * v))) } }; })();
  const trunks = n => {
    const { r0, r1 } = M.wrap, NX = 9, NA = 15, P = [], S = [], I = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++) { P.push(i / NX, TAU * j / NA, 0); S.push(0, 0, 1); if (i < NX && j < NA) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S, 3)); g.setIndex(I); for (const [k, c] of RIG) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * c), c); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    const m = FX.solid(set, { geo: g, rough: .74, wrap: .3, uniforms: Object.assign({ uHaze, uRoot, uLit, uRod, uBall, uT8: uT, uRim }, LIGHTS, WRAPS, uSkin), head: 'varying vec4 vR; uniform sampler2D uWrapA, uWrapB;\n' + COMMON + '#ifdef attribute\nattribute vec4 iB, iB2;\n#endif\n', fhead: 'uniform vec3 uTint[3]; uniform highp sampler3D uAtoms; uniform vec3 uAtomN, uPtC[2]; uniform vec4 uRim, uTile, uPt[2];\n',
      move: `{ float th = p.y; vec2 uv = vec2(p.x, th * ${(3 / TAU).toFixed(6)}); vec4 a = textureLod(uWrapA, uv, 3.0); float r = ${r0.toFixed(1)} + ${(r1 - r0).toFixed(1)} * a.z; vR = vec4(uv, th + iB.y, iB2.y); p = vec3(-20.5 + ${M.period.toFixed(1)} * p.x, r * cos(th + iB.y), r * sin(th + iB.y)); n = vec3(0.0, cos(th + iB.y), sin(th + iB.y)); p.x += iB.x; float st = stays(vec3(p.x, iB.zw)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + iB.zw; vec2 ab = about(p, n, iB2.w, 0.0); vBake.xy = ab; vSpot = spotAt(p); tint.rgb = vec3(1.0); on *= step(0.004, iB2.x); vTx = vec3(p.x - iB.x, r * cos(th), r * sin(th)) * 0.25; vQt = qX(iB.y); vFine = 2.0; vHot = 0.0; }`,
      last: 'vOn = uA * hazed(vP, eye) * uLit; if (vOn < 0.004 && uAR < 0.5) vOn = 0.0;',
      body: `{ vec4 a = texture2D(uWrapA, vR.xy), b = texture2D(uWrapB, vR.xy); vec2 t = a.xy * 2.0 - 1.0; vec3 er = vec3(0.0, cos(vR.z), sin(vR.z)), et = vec3(0.0, -er.z, er.y); float k = sqrt(max(1.0 - dot(t, t), 0.05)); m.n = normalize(vec3(1.0, 0.0, 0.0) * t.x + et * t.y + er * k); float nv = dot(m.n, V); if (nv < 0.08) m.n = normalize(m.n + V * (0.08 - nv)); m.col = mix(mix(uTint[0], uTint[1], b.x), uTint[2], b.y) * b.z * b.z * vR.w; m.open = clamp(vBake.x, 0.0, 1.0) * a.w; m.sun = clamp(vBake.y, 0.0, 1.0) * smoothstep(0.06, 0.45, a.w); }
${SKIN}` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; root.add(e); e.at = RIG.map(([k]) => g.attributes[k]); e.max = n; e.n = 0; return e;
  };
  const backA = rigid('back', 0, 2, PT, .72), backB = rigid('back', 1, 9, PT, .72), thrA = threads14(0, 40), thrB = threads14(1, 80), truA = trunks(60), RIGID = [backA, backB, thrA, thrB, truA];
  const lay = (e, x, turn, y, z, light, tone, swing, rod) => { if (e.n >= e.max) return; const i = 4 * e.n++, A = e.at[0].array, B = e.at[1].array; A[i] = x; A[i + 1] = turn; A[i + 2] = y; A[i + 3] = z; B[i] = light; B[i + 1] = tone; B[i + 2] = swing; B[i + 3] = rod; };
  const upto = (e, n) => { e.geometry.instanceCount = n; e.visible = n > 0; };
  const XK = 3.4, SPIN = 6 * D2R;   // (how the thick thread we watch is turned, so that the neck of the motor's molecule comes off it upwards)
  // the threads that are drawn as molecules: y, z, turn, x, how near (0: the ones we watch, 1: fine, 2: coarse)
  const THICKS = [[0, 0], [1, 1], [-1, 1], [0, 2], [2, 0], [2, 2], [1, 3], [-1, 3], [-2, 2]].map(([a, b], i) => { const [y, z] = thick(a, b), h = Math.sin(a * 12.9 + b * 78.2) * 43758.5; return { y, z, turn: i ? TAU * (h - Math.floor(h)) : SPIN, x: i ? XK + M.period * ((h * 7.7) - Math.floor(h * 7.7)) : XK, lev: i ? (b < 2 ? 1 : 2) : 0 }; });
  const THINS = []; { const seen = {}; for (const [a, b] of [[0, 0], [1, 1], [-1, 1], [0, 2], [2, 0], [2, 2], [1, 3], [-1, 3], [-2, 2], [-2, 0], [3, 1]]) { const [y, z] = thick(a, b); for (const [dy, dz] of [[LAT, 0], [LAT / 2, GAP], [LAT / 2, -GAP], [-LAT / 2, GAP], [-LAT / 2, -GAP], [-LAT, 0]]) { const Y = y + dy, Z = z + dz, k = Math.round(Y) + ',' + Math.round(Z); if (seen[k] || Z > 1 || Z < -92 || Math.abs(Y) > 93) continue; seen[k] = 1; const h = Math.sin(Y * 3.17 + Z * 1.31) * 9341.7, f = h - Math.floor(h); THINS.push({ y: Y, z: Z, turn: Y * Y + Z * Z < 1 ? A0 : TAU * f, x: Y * Y + Z * Z < 1 ? B0 : 36 * ((f * 13.7) % 1), lev: Z > -23 ? 1 : 2, f: Y * .31 + Z * .17 }); } } THINS.sort((p, q) => q.z - p.z || Math.abs(p.y) - Math.abs(q.y)); }

  // ============================================================= the motors ==
  const SEAT = ['primed', 'adp', 'rigor'].map(s => M.pose[s].map(from)), HG = M.hinge, C0 = [-2.0, -6.8, -.3], TIP = HG.tip;   // (C0: the motor's middle as it hangs on the thread)
  // the lever on the hinge, the lever's end on the lever, in each state
  const REL = SEAT.map(s => [comp(inv(s[3], T7()), s[4], T7()), comp(inv(s[4], T7()), s[5], T7())]);
  // the six bones at l (0 primed, 1 phosphate gone and swung, 2 ADP gone too) and c (0 the cleft open, 1 closed), on protein 0 of the thread
  const _a = T7(), _b = T7(), O3 = [0, 0, 0];
  function bones(l, c, B) {
    const i = l < 1 ? 0 : 1, k = l - i, A = SEAT[i], E = SEAT[i + 1];
    between(A[0], E[0], k, HG.n, B[0]); between(SEAT[0][1], SEAT[2][1], c, O3, B[1]); between(A[2], E[2], k, C0, B[2]); between(A[3], E[3], k, HG.conv, B[3]);
    between(REL[i][0], REL[i + 1][0], k, HG.lev, _a); comp(B[3], _a, B[4]); between(REL[i][1], REL[i + 1][1], k, HG.end, _b); comp(B[4], _b, B[5]);
  }
  // (for the others: the lever, its end and its tip on the motor, in 65 steps of the swing)
  const LT = Array.from({ length: 65 }, (_, i) => { const B = Array.from({ length: 6 }, T7); bones(i / 32, 1, B); const p = new Float64Array(3); at(B[5], TIP[0], TIP[1], TIP[2], p); return { lev: B[4], end: B[5], tip: p }; });
  // ---- the one we watch: every atom's surface, six bones
  const uBone = { value: v4(12) }, HB = Array.from({ length: 6 }, T7), HW = Array.from({ length: 6 }, T7), hero = protein(model('head', 0), { pal: INK.hero, kinds: true, wrap: .36, uniforms: { uBone, uRoomM: { value: room('motor') }, uRoomL: { value: room('lever') } }, head: 'uniform vec4 uBone[12], uRoomM[3], uRoomL[3];',
    place: 'own = 1.0; vFine = 1.0; vTx = pal == 0 ? roomAt(uRoomM, p) : roomAt(uRoomL, p); { int a = int(aKind.y + 0.5), b = int(aKind.z + 0.5); float w = aKind.w / 255.0; vec4 qa = uBone[2 * a], qb = uBone[2 * b]; if (dot(qa, qb) < 0.0) qb = -qb; vec3 pa = uBone[2 * a + 1].xyz + turnBy(qa, p), pb = uBone[2 * b + 1].xyz + turnBy(qb, p); q = normalize(mix(qa, qb, w)); p = mix(pa, pb, w); n = turnBy(q, n); }' });
  // ---- all others: three bones a head (the motor, the lever, the lever's end), a mesh of fewer triangles. As we draw away they shrink into the thread they stand on (uPatch: how far
  // out along x they still stand)
  // uPatch: from the middle out to where rods have taken their place, nm (each molecule up to SPREAD further, by its chance number); how uneven their far edge is
  const SPREAD = 75, uPatch = { value: new THREE.Vector2(-1e3, 0) }, uGlowH = { value: 0 }, BONES3 = [['iQ0', 4], ['iP0', 4], ['iQ1', 4], ['iP1', 4], ['iQ2', 4], ['iP2', 4]], heads = (l, n) => { const g = copies('head', l, n, BONES3), e = protein(g, { pal: INK.head, kinds: true, wrap: .34, uniforms: { uPatch, uGlowH, uRoomM: { value: room('motor') }, uRoomL: { value: room('lever') }, uSoft: { value: l > 2 ? 1 : 0 } }, head: 'uniform float uSoft, uGlowH; attribute vec4 iQ0, iP0, iQ1, iP1, iQ2, iP2; uniform vec4 uRoomM[3], uRoomL[3]; uniform vec2 uPatch;',
    place: `rod = 1.0; litBy = iP0.w; pal3 = vec3(iP1.w) * mix(vec3(1.0), vec3(0.80, 0.94, 1.0), iP2.w); vFine = 1.0 + uSoft; vTx = uSoft > 0.5 ? p * 0.25 : pal == 0 ? roomAt(uRoomM, p) : roomAt(uRoomL, p); { float b = aKind.y < 2.5 ? 0.0 : aKind.y < 4.5 ? 1.0 : 2.0, c = aKind.z < 2.5 ? 0.0 : aKind.z < 4.5 ? 1.0 : 2.0; float w = aKind.w / 255.0; vec4 qa = b < 0.5 ? iQ0 : b < 1.5 ? iQ1 : iQ2, qb = c < 0.5 ? iQ0 : c < 1.5 ? iQ1 : iQ2; if (dot(qa, qb) < 0.0) qb = -qb; vec3 pa = (b < 0.5 ? iP0 : b < 1.5 ? iP1 : iP2).xyz + turnBy(qa, p), pb = (c < 0.5 ? iP0 : c < 1.5 ? iP1 : iP2).xyz + turnBy(qb, p); q = normalize(mix(qa, qb, w)); p = mix(pa, pb, w); n = turnBy(q, n);
      vec3 J = iP2.xyz + turnBy(iQ2, vec3(${TIP.map(v => v.toFixed(2)).join(', ')})); p += 0.05 * sin(uT8 * vec3(5.1, 4.3, 6.2) + J.yzx * 3.0 + J.x); float s = smoothstep(uPatch.x + ${SPREAD}.0 * iP2.w - 6.0, uPatch.x + ${SPREAD}.0 * iP2.w + 14.0, abs(J.x)) * (1.0 - smoothstep(110.0 - 50.0 * iP2.w * uPatch.y, 122.0 - 50.0 * iP2.w * uPatch.y, abs(J.x))) * stays(J); if (uAR > 0.5) { s *= litBy; litBy = 1.0; } if (s < 0.02) on = 0.0; p = J + (p - J) * s; if (s < 0.01) litBy = 0.0; vHot = pal == 0 ? uGlowH * (0.35 + 0.65 * iP2.w) * litBy : 0.0; vBake.x *= mix(0.42, 1.0, smoothstep(7.0, 17.0, fromThick(p.yz))); }` }); e.at = BONES3.map(([k]) => g.attributes[k]); e.max = n; return e; };
  const CAP = [[1, 10], [2, 34], [3, 130], [4, 260]], HEADS = CAP.map(([l, n]) => heads(l, n));
  const setHead = (e, i, a, b, c, light, tone, warm) => { for (let k = 0; k < 3; k++) { const Q = e.at[2 * k].array, P = e.at[2 * k + 1].array, T = k === 0 ? a : k === 1 ? b : c; for (let j = 0; j < 4; j++) Q[4 * i + j] = T[j]; for (let j = 0; j < 3; j++) P[4 * i + j] = T[4 + j]; } e.at[1].array[4 * i + 3] = light; e.at[3].array[4 * i + 3] = tone; e.at[5].array[4 * i + 3] = warm; };
  // ---- the necks: a coil of two laid along five places
  const NK = [['iN0', 4], ['iN1', 4], ['iN2', 4], ['iN3', 4], ['iN4', 4]], LONG = M.neck.long, necks = (l, n) => { const g = copies('neck', l, n, NK), e = protein(g, { pal: INK.neck, kinds: true, head: 'attribute vec4 iN0, iN1, iN2, iN3, iN4;',
    place: `litBy = iN0.w; rod = iN1.w; pal3 = vec3(iN2.w); vFine = 2.0; vTx = p * 0.25; { vec3 P[7]; P[1] = iN0.xyz; P[2] = iN1.xyz; P[3] = iN2.xyz; P[4] = iN3.xyz; P[5] = iN4.xyz; P[0] = 2.0 * P[1] - P[2]; P[6] = 2.0 * P[5] - P[4]; float s = clamp(p.x / ${LONG.toFixed(3)}, -0.04, 1.04) * 4.0, e = floor(clamp(s, 0.0, 3.0)), t = s - e; int i = int(e); vec3 a = P[i], b = P[i + 1], c = P[i + 2], d = P[i + 3], c1 = 0.5 * (c - a), c2 = a - 2.5 * b + 2.0 * c - 0.5 * d, c3 = 0.5 * (d - a) + 1.5 * (b - c), g = b + t * (c1 + t * (c2 + t * c3)), T = normalize(c1 + t * (2.0 * c2 + 3.0 * t * c3)), u = vec3(0.0, g.yz - vec2(iN3.w, iN4.w)); u = normalize(u - T * dot(u, T)); vec3 w = cross(T, u); vec2 y = p.yz * stays(g); if (uAR > 0.5) { y *= litBy; litBy = 1.0; } if (dot(y, y) < 1e-5) on = 0.0; p = g + u * y.x + w * y.y; n = normalize(T * n.x + u * n.y + w * n.z); }` }); e.at = NK.map(([k]) => g.attributes[k]); e.max = n; return e; };
  const neckA = necks(0, 1), neckB = necks(1, 24), neckC = necks(2, 200);
  const setNeck = (e, i, P, light, K0, tone) => { for (let k = 0; k < 5; k++) { const a = e.at[k].array; a[4 * i] = P[k][0]; a[4 * i + 1] = P[k][1]; a[4 * i + 2] = P[k][2]; } e.at[0].array[4 * i + 3] = light; e.at[1].array[4 * i + 3] = K0.lev === 0 ? 1 : -1; e.at[2].array[4 * i + 3] = tone; e.at[3].array[4 * i + 3] = K0.y; e.at[4].array[4 * i + 3] = K0.z; };

  // ---- the molecules: two heads on a neck. Each has a thin thread it faces, a protein of it that comes round to it every 13 (36 nm of sliding), its own place to rest and two ways to lean
  const MOLS = [], F1 = [1, .60, .26, .07, 0];
  THICKS.forEach((k0, ki) => { const nx = 3; for (let n = -nx; n <= nx; n++) for (let j = 0; j < 3; j++) { const T = T7(), a = k0.turn + j * TAU / 3; T[0] = Math.sin(a / 2); T[3] = Math.cos(a / 2); T[4] = k0.x + n * M.period; T[5] = k0.y; T[6] = k0.z; for (let p = 0; p < 3; p++) {
    const kn = M.neck.rest[p][0], x = T[4] + kn[0]; if (Math.abs(x) > 104) continue; const o = new Float64Array(3); at(T, kn[0], kn[1], kn[2], o); const az = Math.atan2(o[2] - k0.z, o[1] - k0.y); if (ki && (Math.sin(az) < -.5 || (k0.z < -40 && Math.cos(az) < -.3))) continue;   // (those on the far side of the threads behind, which no one sees)
    const m = { K: k0, ki, x, az, ours: !ki && !n && !j && p === 1, neck: M.neck.rest[p].map(v => { const q = new Float64Array(3); at(T, v[0], v[1], v[2], q); return q; }), fold: M.folded[p].map(h => h.bones.map(b => comp(T, from(b), T7()))), r: [R(), R(), R(), R(), R(), R()], th: null, i0: 0, X0: 0, aS: 0, dir: az };
    // the thread it faces (within 40 degrees), and which protein of it
    let best = .72; for (const f of THINS) { const dy = f.y - k0.y, dz = f.z - k0.z; if (Math.abs(Math.hypot(dy, dz) - LAT) > 1.5) continue; let d = Math.atan2(dz, dy) - az; d -= TAU * Math.round(d / TAU); if (Math.abs(d) < best) { best = Math.abs(d); m.th = f; m.dir = Math.atan2(dz, dy); } }
    if (m.th) { let e = 9; for (let i = 0; i < 13; i++) { let d = TW * i + m.th.turn - m.dir; d -= TAU * Math.round(d / TAU); if (Math.abs(d) < e) { e = Math.abs(d); m.i0 = i; } } m.aS = TW * m.i0 + m.th.turn; m.X0 = x - 4 - m.th.x - RISE * m.i0; }
    const rr = 12.4, mid = az + (m.dir - az - TAU * Math.round((m.dir - az) / TAU)) * .5; m.rest = [x, k0.y + rr * Math.cos(mid), k0.z + rr * Math.sin(mid)]; m.idle = m.r[5] < .16 && !m.ours; m.w0 = .55 * m.r[4]; m.d = Math.hypot(x * .7, m.rest[1] + 13, m.rest[2] * 1.9) + (m.rest[2] < k0.z - 3 ? 14 : 0); if (m.ours) m.d = -1; MOLS.push(m);
  } } }); MOLS.sort((p, q) => p.d - q.d);
  const OURS = MOLS[0];

  // ================================================= what comes and goes: ATP and what is left of it ==
  // groups of balls, each stiff: 0, 1 the ADP and phosphate of the last cycle, 2, 3 those of the ATP that comes; then whole ATPs adrift
  const SM = M.small, FREE = 0, NG = 4 + 2 * FREE, uGp = { value: v4(NG) }, uGq = { value: v4(NG) }, mid3 = L => [0, 1, 2].map(k => L.reduce((q, a) => q + a[k], 0) / L.length), CA = mid3(SM.adp), CP = SM.pi.find(a => a[3] === 3), PB = SM.adp.filter(a => a[3] === 3).sort((a, b) => Math.hypot(a[0] - CP[0], a[1] - CP[1], a[2] - CP[2]) - Math.hypot(b[0] - CP[0], b[1] - CP[1], b[2] - CP[2]))[0], TOW = (() => { const d = [0, 1, 2].map(k => PB[k] - CP[k]), l = Math.hypot(...d); return d.map(v => v * (1 - .30 / l)); })();   // (TOW: how much nearer the third phosphate sits while it is still one molecule)
  const EL = ['#c9bda2', '#6f8fbd', '#c65a40', '#f5a53a', '#8ab07a'].map(FX.hex), ER = [.17, .165, .16, .215, .16], NS = (SM.adp.length + SM.pi.length) * (2 + FREE), small = FX.beads(set, NS, { split: false, rough: .5, wrap: .3, minPx: .5, uniforms: { uGp, uGq, uHaze, uLit }, head: `uniform vec4 uGp[${NG}], uGq[${NG}], uHaze; uniform float uLit;`,
    move: 'int g = int(iAux.z * 255.0 + 0.5); vec4 gp = uGp[g]; P = gp.xyz + fxTurn(uGq[g], P * gp.w); r *= gp.w; if (r < 0.01) on = 0.0;', last: '{ float l = length(eye); vec3 f = -eye / l; float d = dot(vP, f), s = length((vP - f * d) * vec3(0.92, 1.0, 0.92)); vOn = uLit * uA * (uAR > 0.5 ? 1.0 - step(1.0, s) : exp2(-pow(max(d - uHaze.x, 0.0) * uHaze.y, 1.25)) * (1.0 - smoothstep(uHaze.z, uHaze.w, s))); }' }); root.add(small);
  { const A = small.at; let i = 0; const add = (L, c, g, by) => { for (const [x, y, z, e] of L) { A.iPos.set([x - c[0], y - c[1], z - c[2], 1.28 * ER[e]], 4 * i); A.iCol.set([...EL[e].map(v => Math.round(255 * v)), e === 3 ? 130 : 26], 4 * i); A.iAux.set([245, 235, g, 0], 4 * i); i++; } void by; }; for (let g = 0; g < 2 + FREE; g++) { add(SM.adp, CA, 2 * g); add(SM.pi, CP, 2 * g + 1); } small.sent(); }
  const G7 = T7(), putG = (g, T, c, size) => { at(T, c[0], c[1], c[2], V); uGp.value[g].set(V[0], V[1], V[2], size); uGq.value[g].set(T[0], T[1], T[2], T[3]); };

  // ============================================================= the motion ==
  // how far the thin thread has slid: three cycles make 13 of its proteins, a whole turn of it; each swing 8.4 nm, a little past and back, and nothing else moves it; what is left over (11 nm in
  // the third) the others pull while ours has let go. Each time the next hold is two proteins on, a little further round the thread: a little towards you, straight below, a little away.
  // With the others at work (all 1) it glides evenly
  const REST = PER - 3 * SWING, spring = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.2 * x) * (Math.cos(6.2 * x) + .55 * Math.sin(6.2 * x)) * (1 - s01(3 * x - 2)));
  const slid = turns => { const m = Math.floor(turns / 3), c = turns - 3 * m; return PER * m + SWING * (spring((c - .25) / .3) + spring((c - 1.25) / .3) + spring((c - 2.25) / .3)) + REST * step(2.55, 2.97, c); };
  const G = T7(), _g = T7(), _h = T7(), Jp = new Float64Array(3), Js = new Float64Array(3), NECK = Array.from({ length: 5 }, () => new Float64Array(3)), NECK0 = NECK.map(v => v.slice()), ANCH = { head: [0, 0, 0], thin: [0, 0, 0], thick: [0, 0, 0], fuel: [0, 0, 0], step: [0, 0, 0], stars: [-.16, .50, -.1] };
  const swayY = (x, f, t) => .22 * Math.sin(x * .045 + t * 1.9 + f * 2.1) + .10 * Math.sin(x * .13 - t * 3.1 + f * 5.3), swayZ = (x, f, t) => .20 * Math.sin(x * .05 - t * 1.6 + f * 3.7) + .09 * Math.sin(x * .12 + t * 2.7 + f * 1.3);
  const turnX = (a, o) => { o[0] = Math.sin(a / 2); o[1] = o[2] = 0; o[3] = Math.cos(a / 2); return o; };
  // a motor's place while it holds a protein of the thread
  const onSite = (i, x, t, o) => { turnX(TW * i + A0, o); o[4] = x + RISE * i; o[5] = swayY(o[4], 0, t); o[6] = swayZ(o[4], 0, t); return o; };
  // a motor that has let go: turned a about x, leaning y and z, its lever's tip p (as made) at J
  const adrift = (a, y, z, p, J, o) => { turnX(a, o); const q = 1 / Math.sqrt(1 + .25 * (y * y + z * z)); _g[0] = 0; _g[1] = .5 * y * q; _g[2] = .5 * z * q; _g[3] = q; _g[4] = _g[5] = _g[6] = 0; o[4] = o[5] = o[6] = 0; comp(o, _g, o); rot(o, p[0], p[1], p[2], V); o[4] = J[0] - V[0]; o[5] = J[1] - V[1]; o[6] = J[2] - V[2]; return o; };
  const HA = T7(), HC = T7(), HF = T7(), JA = new Float64Array(3), JC = new Float64Array(3), JF = new Float64Array(3), Bt = Array.from({ length: 6 }, T7), POCK = T7();
  const state = { X: 0, x: 0, w: 0, p: 0, site: 0, tip: Jp };
  function run(turns, t, all, mark) {
    const n = Math.floor(turns), p = turns - n, m = Math.floor(n / 3), odd = n - 3 * m, last = odd > 1, X = lerp(slid(turns), PER / 3 * turns, all), c = p + odd;
    // the thread; the numbers are kept small: 13 proteins on it is itself again
    const w = Math.floor(X / PER), x = X - PER * w + B0; state.X = X; state.x = x; state.w = w; state.p = p;
    // its hold: protein -13 m of the thread in the first cycle of three, two and four further on in the others: in the small numbers. Among the others it passes those by
    const site = -13 * m - 2 * odd + 13 * w, next = last ? -13 * (m + 1) + 13 * w : site - 2, idle = all * step(.58, .95, c) * (1 - step(2.62, 3, c)); state.site = site;
    const free = step(.50, .60, p) * (1 - step(.90, 1, p)), l0 = p < .47 ? spring((p - .25) / .3) + step(.38, .46, p) : 2 * (1 - step(.60, .82, p)), l1 = p < .55 ? 2 * step(.02, .5, p) : l0, l = lerp(l0, odd ? 0 : l1, all), cleft = p < .5 ? 1 - all * (odd ? 1 : 0) : 1 - step(.47, .55, p) + (1 - all * (last ? 0 : 1)) * step(.985, 1, p);
    const trem = lerp(.045, .012, step(0, .1, p)) + .05 * free, L = clamp(l + trem * wave(1.3, 4.1, 2.3 * t), 0, 2); bones(L, clamp(cleft, 0, 1), HB); at(HB[5], TIP[0], TIP[1], TIP[2], Js);
    if (p < .5) onSite(site, x, t, G);
    else {
      // off the thread: from where it let go to where it will hold next, the lever's tip going the short way between; it leans out towards you, past the thread, and feels about
      const k = step(.52, .985, p); onSite(site, x, t, HA); onSite(next, x, t, HC); at(HA, LT[64].tip[0], LT[64].tip[1], LT[64].tip[2], JA); at(HC, LT[0].tip[0], LT[0].tip[1], LT[0].tip[2], JC);
      const a0 = TW * site + A0, d = TW * (next - site), dd = d - TAU * Math.round(d / TAU), lean = -.66 * free * (1 - .25 * k);
      for (let e = 0; e < 3; e++) Jp[e] = lerp(JA[e], JC[e], k) + (e === 1 ? -3.0 : e === 0 ? .4 : .9) * free * (1 + .35 * wave(e * 2.1 + 1, e * 1.3 + 4, 1.1 * t));
      adrift(a0 + dd * k + lean + .10 * free * wave(.4, 2.2, .9 * t), .16 * free * wave(2.1, .7, .8 * t), free * (.10 * wave(5.1, 3.3, .7 * t) + .12), Js, Jp, G);
    }
    if (idle > 0) { for (let e = 0; e < 3; e++) JF[e] = OURS.rest[e] + (e ? .5 : 1.2) * wave(e * 2 + 1, e + 5, .9 * t); adrift(-.62 + .22 * wave(.4, 2.2, .8 * t), .25 * wave(2.1, .7, .7 * t), -.18 + .2 * wave(5.1, 3.3, .6 * t), Js, JF, HF); between(G, HF, idle, Js, _h); G.set(_h); }
    for (let b = 0; b < 6; b++) comp(G, HB[b], HW[b]);
    at(HW[5], TIP[0], TIP[1], TIP[2], Jp);
    // what comes and goes, in the pocket's frame (the N part of the motor; its mouth looks at you): phosphate out through the cleft, ADP and ATP through the mouth
    { const T = HW[0], pi = step(.235, .36, p), ad = step(.31, .445, p), come = 1 - step(.375, .50, p), split = step(.70, .735, p), away = (g, L, C, dx, dy, dz, k, spin, size, tow) => { const e = k * k * (1.4 - .4 * k); POCK.set(T); POCK[4] = POCK[5] = POCK[6] = 0; turnX(spin * e, _g); _g[4] = _g[5] = _g[6] = 0; comp(_g, POCK, G7); at(T, C[0] + tow * TOW[0], C[1] + tow * TOW[1], C[2] + tow * TOW[2], V); G7[4] = V[0] + e * dx + .5 * k * wave(g + 1, 2, 1.3 * t); G7[5] = V[1] + e * dy + .5 * k * wave(g + 3, 1, 1.2 * t); G7[6] = V[2] + e * dz; putG(g, G7, O3, size * (1 + .45 * s01(3 * k))); };
      away(0, SM.adp, CA, -.6, -.8, 1.3, ad, .3, p < .39 ? 1 - .999 * step(.31, .39, p) : 0, 0); away(1, SM.pi, CP, -1.2, .5, .8, pi, .3, p < .31 ? 1 - .999 * step(.24, .31, p) : 0, 0);   // (what is left of the last fuel goes without a journey of its own: nobody says a word about it)
      away(2, SM.adp, CA, 9, -9, 7, come, -2.6, step(.32, .365, p) * (1 - mark), 0); const tow = 1 - split; if (come > 0) { G7[4] = G7[5] = G7[6] = 0; const s = uGp.value[2].w; rot(G7, s * (CP[0] + TOW[0] - CA[0]), s * (CP[1] + TOW[1] - CA[1]), s * (CP[2] + TOW[2] - CA[2]), V); const P2 = uGp.value[2]; uGp.value[3].set(P2.x + V[0], P2.y + V[1], P2.z + V[2], s); uGq.value[3].copy(uGq.value[2]); } else away(3, SM.pi, CP, 0, 0, 0, 0, 0, p > .33 ? 1 : 0, tow); }
    for (let b = 0; b < 6; b++) { const T = HW[b]; uBone.value[2 * b].set(T[0], T[1], T[2], T[3]); uBone.value[2 * b + 1].set(T[4], T[5], T[6], 0); }
    // what throws its shade: the motor's body, its hinge, the two light chains
    at(HW[2], -2.6, -6.2, .6, V); uBall.value[0].set(V[0], V[1], V[2], 2.9); at(HW[0], -1.6, -8.2, -1.0, V); uBall.value[1].set(V[0], V[1], V[2], 2.2); at(HW[4], -6.4, -11, -3, V); uBall.value[2].set(V[0], V[1], V[2], 1.7); at(HW[5], -9, -14, -3, V); uBall.value[3].set(V[0], V[1], V[2], 1.8); uBall.value[4].w = 0;
  }
  // ---- one of the others at slide X: which = 0, 1 its heads, they take turns; w: awake. Writes the bones into HO, the tip of its levers into JF
  const HO = [0, 1].map(() => [T7(), T7(), T7()]), GS = T7(), FR = T7(), GB = [T7(), T7()];
  function work(m, X, t, w) {
    const r = m.r, sl = .7 + .6 * r[3]; let turn = 0, f = 25, kb = 0, ka = 0; const th = m.th && !m.idle ? m.th : null;
    if (th) { const u = (X - m.X0) / PER, n = Math.floor(u); f = (u - n) * PER; turn = n - 2 * Math.floor(n / 2); kb = 1 - step(12.5, 19, f); ka = step(28, PER, f); }
    for (let e = 0; e < 3; e++) JF[e] = m.rest[e] + (e ? .7 : 1.3) * wave(6 * r[e] + e, 5 * r[e + 1], sl * t);
    const lb = f < 14 ? 2 * step(0, 12, f) : 2 * (1 - step(16, 25, f)), sw = th ? th.y + swayY(m.x, th.f, t) : 0, sz = th ? th.z + swayZ(m.x, th.f, t) : 0;
    // the head whose turn it is (or was), then the other, which will be next
    for (let e = 0; e < 2; e++) {
      const h = e ? 1 - turn : turn, k = e ? ka : kb, l = e ? 0 : lb, S = LT[Math.round(32 * clamp(l + .03 * wave(r[0] * 9 + h, 2, 2 * t), 0, 2))], side = (h ? -1 : 1) * (r[1] < .5 ? 1 : -1), o = GB[h];
      if (th) { turnX(m.aS, GS); GS[4] = m.x - 4 + f - (e ? PER : 0); GS[5] = sw; GS[6] = sz; if (k > 0) { at(GS, S.tip[0], S.tip[1], S.tip[2], JA); for (let c = 0; c < 3; c++) JF[c] = lerp(JF[c], JA[c], k * (e ? 1 - kb : 1)); } }
      adrift(m.dir + side * (.50 + .62 * r[2]) + .22 * wave(7 * r[1] + h, 3 * r[2], sl * t), (r[3] - .5) * 1.3 + .25 * wave(r[4] * 8, h + 2, .8 * sl * t), side * .35 * (r[0] - .3) + .2 * wave(r[2] * 7, h * 3, .7 * sl * t), S.tip, JF, FR);
      if (k > 0) between(FR, GS, k, S.tip, o); else o.set(FR);
      const B = HO[h]; B[0].set(o); comp(o, S.lev, B[1]); comp(o, S.end, B[2]);
    }
    if (w < 1) for (let h = 0; h < 2; h++) { const B = HO[h], D0 = m.fold[h]; for (let b = 0; b < 3; b++) { between(D0[b], B[b], w, b === 0 ? C0 : b === 1 ? HG.lev : TIP, _h); B[b].set(_h); } }
    if (w < 1) for (let c = 0; c < 3; c++) JF[c] = lerp(m.neck[0][c], JF[c], w);
  }

  // ==================================================== drawn back: rods, strands, lights ==
  // Every motor is a light. The nearest ones light up as they are (uGlowH, in their own shader); further off a light sits where a motor stands: six to a crown, crowns 14.3 nm apart along the
  // thick thread, in the bands where thick threads are; row by row, strand by strand (each 1000 nm thick), 142 of them round one fibre 50 micrometres thick. SETS.head.lights works them out.
  const uZoom = { value: new THREE.Vector4(0, 0, 0, 0) }, uFar = { value: new THREE.Vector4(0, 0, 0, 1) };   // (uZoom: x how far out along x molecules are drawn; y under -.5, -1.5: rows left out; z the light on the rods; w on the strands. uFar: x how far the cut face of our strand has rounded; y the fibre's bend; z the lights; w how thick the rods still are)
  const FB = SETS.head.FB, BEND = `
vec2 bendOf(float x) { return vec2(${FB.bend[0].toFixed(1)} * (cos(x / ${FB.bend[1].toFixed(1)} + 0.75) - 0.7317), ${FB.bend[2].toFixed(1)} * (cos(x / ${FB.bend[3].toFixed(1)} - 0.4) - 0.9211)); }
float ends(float x) { return x < 0.0 ? 1.0 - smoothstep(0.75, 1.0, x / ${FB.from.toFixed(1)}) : 1.0 - smoothstep(0.10, 0.85, x / ${FB.to.toFixed(1)}); }
float roundOff(float y) { float d = min(abs(y + ${LAT}.0), 490.0); return 500.0 - sqrt(250000.0 - d * d); }`;
  // the rods: whole threads. Where there are molecules they lie outside those (from 2) and grow under them from the middle out (3; uZoom.x is how far, each a little further by its
  // chance number). iR: x from, x to, y, z; iR2: thick or thin, its chance number.
  // (the thin threads of the third row back, half lost in the haze, are always rods)
  const chance = (y, z) => { const h = Math.sin(Math.round(y) * 3.17 + Math.round(z) * 1.31) * 9341.7; return Math.floor(64 * (h - Math.floor(h))) / 64; }, spread = (y, z) => SPREAD * (chance(y, z) * 41 % 1);
  const rods = (() => {
    const N = 8, P = [], S = [], I = []; for (let i = 0; i < 6; i++) for (let j = 0; j < N; j++) { const a = TAU * j / N; P.push(i, Math.cos(a), Math.sin(a)); S.push(0, Math.cos(a), Math.sin(a)); if (i < 5) { const b = i * N + j, c = i * N + (j + 1) % N; I.push(b, c, b + N, c, c + N, b + N); } }
    const L = []; for (let b = 0; b < 2; b++) for (let a = -13; a <= 13; a++) { if ((a + b) % 2) continue; const [y, z] = thick(a, b), here = THICKS.some(k => Math.hypot(k.y - y, k.z - z) < 1); for (const s of [0, -1]) { const x0 = MID + SARC * s; if (s) L.push([x0 - 800, x0 + 800, y, z, 0]); else if (here) L.push([x0 - 800, -2, y, z, 0], [-3, 3, y, z, 0], [2, x0 + 800, y, z, 0]); else L.push([x0 - 800, x0 + 800, y, z, 0]); } for (const [dy, dz] of [[LAT / 2, -GAP], [-LAT / 2, -GAP], ...(b ? [] : [[LAT, 0], [-LAT, 0]])]) { const Y = y + dy, Z = z + dz + (b ? 0 : 0); if (dz && (a + b) % 2) continue; const is = THINS.some(k => Math.hypot(k.y - Y, k.z - Z) < 1); if (is) L.push([MID - SARC / 2, -2, Y, Z, 1], [-3, 3, Y, Z, 1], [2, MID - 100, Y, Z, 1]); else L.push([MID - SARC / 2, MID - 100, Y, Z, 1]); L.push([MID + 100, MID + SARC / 2, Y, Z, 1], [MID - SARC + 100, MID - SARC / 2, Y, Z, 1]); } }
    const back = l => (l[3] < -40 && Math.abs(l[2]) < 96 ? 0 : 1); L.sort((p, q) => back(p) - back(q) || Math.abs(p[2] + LAT) - Math.abs(q[2] + LAT)); const n = L.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S, 3)); g.setIndex(I); g.instanceCount = n; g.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(0, 4))), 4)); g.setAttribute('iR2', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => [l[4], chance(l[2], l[3])])), 2));
    const m = FX.solid(set, { geo: g, rough: .74, wrap: .3, uniforms: Object.assign({ uZoom, uHaze, uRoot, uFar }, LIGHTS, WRAPS), head: 'varying vec4 vR; varying float vSpot; uniform vec4 uZoom, uHaze, uRoot, uFar; uniform sampler2D uWrapA, uWrapB;\n#ifdef attribute\nattribute vec4 iR; attribute vec2 iR2; uniform vec4 uSpot, uSpotR;\n#endif\n' + BEND, fhead: 'uniform vec3 uTint[3];\nfloat hash1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }\n',
      move: `{ float a = iR.x, b = iR.y, e = p.x, end0 = 104.0 - 45.0 * fract(iR2.y * 23.0), half0 = iR.w < -40.0 ? end0 + 1.0 : min(uZoom.x + ${SPREAD}.0 * fract(iR2.y * 41.0), end0 + 1.0), joined = smoothstep(end0 - 16.0, end0, half0); bool ina = abs(a) < 3.5, inb = abs(b) < 3.5, mids = ina && inb; if (mids) { a = -half0; b = half0; } else if (ina) a = end0; else if (inb) b = -end0; // (two rings where the light ends, to its sides: a rod's far ends lie in the dark, and light is worked out at the rings)
        float mid = -uRoot.x / uRoot.w, wide = 2.7 / uRoot.w, lit = 0.85 / uRoot.w; bool past = a > mid + wide || b < mid - wide; a = max(a, mid - wide); b = min(b, mid + wide); float len = b - a, r = (iR2.x < 0.5 ? 11.0 : 4.4) * uFar.w, a1 = min(a + 14.0, a + 0.5 * len), b1 = max(b - 14.0, a + 0.5 * len), x = e < 0.5 ? a : e < 1.5 ? a1 : e < 2.5 ? clamp(mid - lit, a1, b1) : e < 3.5 ? clamp(mid + lit, a1, b1) : e < 4.5 ? b1 : b; bool inner = e < 0.5 ? ina : inb; float k = e < 0.5 || e > 4.5 ? (inner ? mix(0.25, 1.0, joined) : 0.25) : 1.0; vR = vec4(x, iR2.x, iR2.y, atan(p.z, p.y)); p = vec3(x, iR.z + r * k * p.y, iR.w + r * k * p.z - uFar.x * roundOff(iR.z)); { vec3 ds = (vec3(x, iR.zw) - uSpot.xyz) * uSpotR.xyz; vSpot = mix(uSpot.w, 1.0, exp2(-dot(ds, ds))); } n = normalize(vec3(e < 0.5 ? -0.6 : e > 4.5 ? 0.6 : 0.0, n.yz)); vBake.x = 0.5 + 0.5 * clamp(0.5 + 0.5 * n.z + 0.2 * n.y, 0.0, 1.0); vBake.y = clamp(0.35 + n.z + 0.5 * n.y, 0.1, 1.0); if (len < 8.0 || past || (uZoom.y < -0.5 && iR.w > -10.0 && iR.z > 14.0) || (uZoom.y < -1.5 && iR.w > -40.0)) on = 0.0; if (uAR > 0.5) { float w = 1.25 / uRoot.w, c = -uRoot.x / uRoot.w; p.x = clamp(p.x, c - w, c + w); vR.x = p.x; if (abs(uRoot.y + uRoot.w * iR.z) > 1.1 || (iR.x > c + w && iR.x > 2.0) || (iR.y < c - w && iR.y < -2.0)) on = 0.0; } }`,
      last: '{ float l = length(eye); vec3 f = -eye / l; float d = dot(vP, f), s = length((vP - f * d) * vec3(0.92, 1.0, 0.92)); vOn = uA * uZoom.z * (uAR > 0.5 ? 1.0 : exp2(-pow(max(d - uHaze.x, 0.0) * uHaze.y, 1.25)) * (1.0 - smoothstep(uHaze.z, uHaze.w, s))); }',
      body: `{ float X = abs(vR.x - ${MID}.0), px = fwidth(vR.x), w = atan(m.n.z, m.n.y), id = floor(vR.z * 64.0 + 0.5) * 1.37; vec3 e1 = vec3(0.0, -m.n.z, m.n.y), n0 = m.n; bool fat = vR.y < 0.5;
        // the thick one: six heads a crown, crowns 14.3 nm apart and each turned on; the thin one: two strings of balls, and a knob every 39 nm
        vec2 g = fat ? vec2(7.15, 0.8976) : vec2(5.58, 3.1416), r2 = vec2(1.0, fat ? 12.5 : 4.4); float row = floor(vR.x / g.x), best = 9.0; vec2 to = vec2(0.0); float who = 0.0;
        for (int k = -1; k <= 1; k++) { float R0 = row + float(k), a0 = fat ? R0 * 0.349 : R0 * 0.48, c = (w - a0) / g.y, j = floor(c); for (int e = 0; e < 2; e++) { float J = j + float(e), h = hash1(R0 * 3.7 + J * 17.3 + id), h2 = hash1(R0 * 9.1 + J * 5.3 + id); vec2 at = vec2((R0 + 0.5 + (fat ? (h - 0.5) * 0.7 : 0.25 * (mod(J, 2.0) * 2.0 - 1.0))) * g.x, (J + 0.5 + (fat ? (h2 - 0.5) * 0.5 : 0.0)) * g.y + a0), d = (vec2(vR.x, w + 0.5 * g.y) - at) * r2; float l = length(d) * (fat ? 0.9 + 0.35 * h2 : 1.0); if (l < best) { best = l; to = d; who = h; } } }
        float R1 = fat ? 4.5 : 3.8, near = 1.0 - smoothstep(0.25 * g.x, 0.62 * g.x, px), bare = fat ? 1.0 - smoothstep(66.0, 86.0, X) : 0.0, u = clamp(best / R1, 0.0, 1.0), knob = (1.0 - bare) * near * (1.0 - smoothstep(0.92, 1.0, u));
        vec3 thinC = mix(vec3(${FX.lin('#64748a').map(v => v.toFixed(4)).join(',')}), vec3(${FX.lin('#64748a').map(v => v.toFixed(4)).join(',')}), 0.0), headC = mix(vec3(${FX.lin('#a25a4c').map(v => v.toFixed(4)).join(',')}), who > 0.66 ? vec3(${FX.lin('#a5988a').map(v => v.toFixed(4)).join(',')}) : vec3(${FX.lin('#80636f').map(v => v.toFixed(4)).join(',')}), step(0.55, who) * 0.55) * (0.42 + 0.26 * fract(who * 5.7)), tailC = vec3(${FX.lin('#5f3532').map(v => v.toFixed(4)).join(',')}), meanC = mix(vec3(${FX.lin('#9c4b40').map(v => v.toFixed(4)).join(',')}), tailC * 1.4, bare);
        float full = fat ? step(0.30, fract(who * 7.31)) : 1.0; knob *= full; vec2 uv = vec2((vR.x + 20.5) / 43.0, (w + 3.1416) * 0.477465 + vR.z); vec4 ta = texture2D(uWrapA, uv), tb = texture2D(uWrapB, uv); vec3 backC = mix(mix(uTint[0], uTint[1], tb.x), uTint[2], tb.y) * tb.z * tb.z; vec2 tn = (ta.xy * 2.0 - 1.0) * (fat ? 1.0 - knob : 0.0);
        float cord = fat ? 0.0 : near * smoothstep(0.80, 0.93, cos(w - vR.x * 0.0866 + id)); vec3 thinNow = mix(thinC * mix(1.0, 0.80 + 0.26 * who, near), thinC * 0.45, cord);
        m.col = fat ? mix(meanC, mix(backC, headC, knob), near) : thinNow; m.col *= 0.84 + 0.2 * vR.z; m.n = normalize(n0 + near * (vec3(1.0, 0.0, 0.0) * tn.x + e1 * tn.y) + knob * u * 1.25 * (vec3(1.0, 0.0, 0.0) * to.x + e1 * to.y) / max(best, 0.2)); m.open *= mix(fat ? 0.8 : 1.0, fat ? mix(ta.w, 1.0 - 0.35 * u * u, knob) : 1.0 - 0.5 * u * u, near); m.sun *= mix(1.0, fat ? mix(smoothstep(0.12, 0.6, ta.w), 1.0, knob) : 1.0, near); m.open *= vSpot; m.sun *= vSpot; }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; root.add(e); e.rows = L.map(l => Math.abs(l[2] + LAT)); e.back = L.filter(l => !back(l)).length; return e;
  })();
  const vec = c => `vec3(${(typeof c === 'string' ? FX.lin(c) : c).map(v => v.toFixed(4)).join(', ')})`;
  // the strands: each a tube of which you see the front, with its stripes; dark, but for what of its lights cannot be told apart
  const NSTR = 2 * FB.J + 1, uLen = { value: new THREE.Vector4(1, 1, 0, 0) }, strands = (() => {   // (uLen: how far they reach to either side, nm; how bright they burn; how wide the light falls along x)
    const NX = 56, NA = 5, P = [], N = [], I = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++) { P.push(2 * i / NX - 1, 2 * j / NA - 1, 0); N.push(0, 0, 1); if (i < NX && j < NA) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new THREE.InstancedBufferGeometry(), A = [], C = []; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
    for (let k = 0; k < NSTR; k++) { const s = FB.strand((k + 1 >> 1) * (k % 2 ? 1 : -1)); A.push(s.y, s.z, s.j ? s.r : 440, s.h); C.push(s.a, s.j ? 1 : 0); } g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iS2', new THREE.InstancedBufferAttribute(new Float32Array(C), 2)); g.instanceCount = NSTR;
    const m = FX.solid(set, { geo: g, rough: .62, wrap: .3, uniforms: { uZoom, uFar, uLen }, head: 'varying vec4 vR; varying vec3 vE; uniform vec4 uZoom, uFar, uLen;\n#ifdef attribute\nattribute vec4 iS; attribute vec2 iS2;\n#endif\n' + BEND + FB.glsl,
      move: `{ float t = p.x, e = pow(abs(t), mix(1.7, 1.25, uFar.y)), x = t < 0.0 ? -uLen.x * e : uLen.y * e, a = iS2.x + p.y * 1.75, r = iS.z * (1.0 - smoothstep(0.93, 1.0, e)); vec2 c = iS.xy + iS2.y * wobble(x, iS.w); vec3 nr = vec3(0.0, sin(a), cos(a)); vR = vec4(x, r * p.y * 1.75, iS.w, iS2.x); p = vec3(x, c + r * nr.yz) ; p.yz += uFar.y * bendOf(x); n = nr;
        float up = cos(p.y * 0.0 + a - iS2.x), lit = clouds(x, iS2.x, 0.0); vE = vec3(lit, up, ends(x)); vBake.x = 0.18 + 0.82 * smoothstep(0.1, 1.0, up); vBake.y = smoothstep(0.25, 0.95, up); }`,
      last: 'vOn = uA * uZoom.w * mix(1.0, vE.z, uFar.y * (1.0 - uAR));',
      body: `{ float px = max(fwidth(vR.x), 1.0), X = abs(mod(vR.x - ${MID}.0 + 1100.0 + 260.0 * (vR.z - 0.5), 2200.0) - 1100.0), far = smoothstep(500.0, 1500.0, px), A = mix(1.0 - smoothstep(800.0 - px, 800.0 + px, X), 0.72, max(far, 0.62 * uFar.y)), bare = (1.0 - smoothstep(80.0 - px, 90.0 + px, X)) * (1.0 - far), z = smoothstep(1070.0 - px, 1090.0, X) * (1.0 - far);
        float ln = vR.y / 39.0 + 0.5, lw = max(fwidth(ln), 1e-3), near = 1.0 - smoothstep(0.25, 0.7, lw), f = fract(ln) - 0.5; vec3 et = normalize(cross(vec3(1.0, 0.0, 0.0), m.n));
        m.col = mix(${vec('#33272f')}, ${vec('#4a1d18')}, mix(A, 0.6 + 0.4 * A, far)) * (1.0 - 0.45 * bare) * (1.0 - 0.6 * z) * (0.75 + 0.5 * vR.z) * mix(1.0, 0.45 + 0.75 * cos(3.1416 * f), near); m.n = normalize(m.n + et * (f * -1.1 * near)); m.open *= uLen.w; m.sun *= uLen.w;
        { float g = uLen.z; m.col *= 1.0 - 1.6 * g; m.emi = mix(vec3(1.0, 0.20, 0.10), vec3(1.0, 0.60, 0.43), min(vE.x, 1.0)) * (g * mix(1.0, A, 0.55) * (1.0 - 0.4 * bare) * vE.x * vE.x * (0.45 + 0.55 * smoothstep(0.15, 0.9, vE.y)) * vE.z); } }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; root.add(e); return e;
  })();
  // the lights: points in one buffer, those that stay to the end first, then by when they go: as we draw away the many of one place become few, and none ever comes up out of nothing
  const uLt = { value: new THREE.Vector4(0, 6, 1, 1) }, lights = (() => {   // (uLt: ln of the scale; a head's size in nm; the least size in pixels; brightness)
    const L = SETS.head.lights(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(L.p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(L.s, 4, true)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    const m = FX.add(FX.solid(set, { geo: g, uniforms: { uFar, uLt } })), v = m.vertexShader; m.name = 'fx-glow';
    m.vertexShader = v.slice(0, v.indexOf('varying vec3 vP')) + `attribute vec4 aS; varying vec4 vC; uniform vec4 uFar, uLt;\n` + BEND + `
void main() {
  vec3 p = position; float ours = step(abs(p.y + ${LAT}.0), 515.0); p.z -= ours * uFar.x * roundOff(p.y); p.yz += uFar.y * bendOf(p.x);
  mat4 M = uSI * modelMatrix; vec3 P = (M * vec4(p, 1.0)).xyz, eye = fxEye(), E = eye - P; float d = length(E); P += E * (0.004 / d); vec4 c = fxClip(P); float px = fxWide(c), s = length(M[0].xyz), off = aS.x <= 0.0 ? ${Math.log(FB.END).toFixed(4)} : ${FB.lo.toFixed(4)} + aS.x * ${FB.span.toFixed(4)};
  float on = (aS.x <= 0.0 ? 1.0 : smoothstep(off - 0.12, off + 0.22, uLt.x)) * (1.0 - smoothstep(1.55, 1.95, min(uLt.x, ${FB.full.toFixed(4)}) - off)), k = aS.z, star = pow(k, mix(26.0, 120.0, uFar.y)), m = k * k * k, want = max(uLt.y * s * (0.75 + 0.5 * k), 0.00064 * d * uLt.z * (0.85 + 0.35 * m + 1.9 * star)), r = max(want, 0.8 * px);   // (as large on every screen as on a page 900 pixels high; where that is less than a pixel it is fainter instead)
  float tw = sin(uT * (1.1 + 2.6 * aS.w) + 40.0 * aS.w + 17.0 * k), b = on * uA * uLt.w * (want * want) / (r * r) * (mix(0.20 + 0.55 * m, 0.17 + 0.50 * m * m, uFar.y) + 3.4 * star) * (0.45 + 0.75 * aS.y) * (0.72 + 0.28 * tw) * mix(1.0, ends(p.x) * pow(min(3.2 / d, 1.0), 1.5), uFar.y); vec3 hot = mix(vec3(1.0, 0.26, 0.10), vec3(1.0, 0.70, 0.46), smoothstep(0.15, 1.05, 0.45 * k + 0.6 * aS.y)); hot = mix(hot, vec3(0.86, 0.92, 1.0), smoothstep(0.80, 1.0, fract(aS.w * 7.0)) * 0.85);
  vC = vec4(hot * b * uGain.w, 5.0 + 5.0 * star); gl_PointSize = 2.0 * r / px * (2.0 + star); gl_Position = b > 0.003 ? c : vec4(2.0, 2.0, 2.0, 1.0);
}`;
    m.fragmentShader = `uniform highp float uFin, uAR; varying vec4 vC;
vec3 fin(vec3 c) { vec3 q = 6.2 * c; return uFin > 0.5 ? c * (q + 0.5) / (c * (q + 1.7) + 0.06) : c; }
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; float e = 1.0 - r; vec3 o = fin(vC.rgb * (e * e * (0.07 + 1.3 * exp2(-r * vC.w)))); gl_FragColor = vec4(o, uAR * 0.6 * max(o.r, max(o.g, o.b))); }`;
    const e = new THREE.Points(g, m); e.frustumCulled = false; e.renderOrder = 63; e.name = 'lights'; root.add(e); e.go = L.go; e.stay = L.stay; e.back = L.back; return e;
  })();

  // how many motors one light stands for at the end, in millions: a fibre 50 um thick, four fifths of it threads, 570 thick ones a square um with 600 heads each every 2.2 um, shared out among the lights
  const LIGHT = Math.PI * FB.R * FB.R * 1e-6 * .8 * 570 * 600 / 2200 * (FB.to - FB.from) / (lights.stay - lights.back) / 2 / 1e6;
  // the light they shed on the dark round them
  const NAIR = 9, air = FX.glow(set, NAIR, { light: 1, fall: 2.2, order: 58 }); root.add(air); for (let i = 0; i < NAIR; i++) { const x = FB.from * .5 + (FB.to * .62 - FB.from * .5) * Math.pow(i / (NAIR - 1), 1.35), y = FB.bend[0] * (Math.cos(x / FB.bend[1] + .75) - .7317), z = FB.bend[2] * (Math.cos(x / FB.bend[3] - .4) - .9211); air.at.iPos.set([x, y, z - FB.R - 6000, 58000], 4 * i); air.at.iCol.set([255, 150, 105, 255], 4 * i); } air.sent();
  // the light where it holds the thread
  const spark = FX.glow(set, 1, { light: .34, fall: 5, order: 60 }); root.add(spark); spark.at.iCol.set([255, 196, 140, 0], 0);
  // ============================================================ fine lines ==
  // the lever where it was: nine of its places in the swing, and the way its end went; and a mark on the thin thread: where one protein of it was, where it is, how far that is (head_mark)
  const NGH = 9, GH = Array.from({ length: NGH }, (_, k) => { const B = Array.from({ length: 6 }, T7), p = [0, 1, 2, 3].map(() => new Float64Array(3)); bones(k / (NGH - 1), 1, B); at(B[3], HG.conv[0], HG.conv[1], HG.conv[2], p[0]); at(B[4], HG.end[0], HG.end[1], HG.end[2], p[1]); at(B[5], TIP[0], TIP[1], TIP[2], p[2]); p[3].set([-1.0, -4.2, 1.6]); return p; }), NLINE = 4 * NGH + 7, HOLD = [-1.0, -3.6, 1.6];
  const lines = FX.links(set, NLINE, { minPx: .55, maxPx: 3, light: .8, hot: .2, order: 61 }); root.add(lines); { const c = [[1, .62, .42], [.80, .92, 1]].map(e => e.map(v => Math.round(255 * Math.sqrt(v)))); for (let i = 0; i < NLINE; i++) lines.at.iCol.set([...c[i < 4 * NGH ? 0 : 1], 0], 4 * i); }
  const line = (i, a, b, w, light) => { const A = lines.at.iA, E = lines.at.iB, k = 4 * i; A[k] = a[0]; A[k + 1] = a[1]; A[k + 2] = a[2]; E[k] = b[0]; E[k + 1] = b[1]; E[k + 2] = b[2]; A[k + 3] = E[k + 3] = w; lines.at.iCol[k + 3] = 255 * clamp(light, 0, 1); };
  const GP = [0, 1].map(() => [0, 1, 2, 3].map(() => new Float64Array(3))), LA = new Float64Array(3), LB = new Float64Array(3), MARK = 3, HZ = 6.6;
  function drawLines(t, all, mark, hold) {
    const p = state.p, s = spring((p - .25) / .3), trail = step(.25, .28, p) * (1 - step(.54, .72, p)) * (1 - all), quiet = step(.06, .20, p) * (1 - step(.60, .74, p)) * (1 - all), m = Math.max(mark * hold, 0), x0 = state.x - SWING * s + RISE * (state.site + MARK); let any = trail > .003 || quiet > .003 || m > .003; lines.visible = any; if (!any) return 0;
    for (let k = 0; k < NGH; k++) {
      const u = k / (NGH - 1), on = trail * step(u - .02, u + .06, s) * (k ? .30 + .30 * u : .95), P = GP[k % 2], O = GP[1 - k % 2]; if (on < .003) { for (let e = 0; e < 4; e++) line(4 * k + e, LA, LA, 0, 0); if (trail < .003) continue; }
      onSite(state.site, state.x - SWING * (s - u), t, _h); for (let e = 0; e < 4; e++) at(_h, GH[k][e][0], GH[k][e][1], GH[k][e][2], P[e]); if (on < .003) continue; line(4 * k, P[0], P[1], .11, on); line(4 * k + 1, P[1], P[2], .11, on); if (k) line(4 * k + 2, O[2], P[2], .15, on * 1.4);
    }
    // (the mark: a fine line across the thread where the protein stood, and one that goes with it)
    const e0 = 4 * NGH, far = x0 + SWING * s, low = lerp(-8.4, -11.2, mark), q = Math.max(quiet * .8, m); LA[0] = LB[0] = x0; LA[1] = lerp(-4.7, 2.0, mark); LB[1] = low; LA[2] = LB[2] = HZ; line(e0, LA, LB, .07, q); LA[0] = LB[0] = far; line(e0 + 1, LA, LB, .07, q * step(.02, .2, s));
    const wide = m * step(.55, .95, s); LA[0] = x0; LB[0] = far; LA[1] = LB[1] = low + 1.1; line(e0 + 2, LA, LB, .10, wide); for (let e = 0; e < 4; e++) { LA[0] = e > 1 ? far : x0; LA[1] = low + 1.1; LB[0] = LA[0] + (e > 1 ? -1 : 1); LB[1] = low + 1.1 + (e % 2 ? .5 : -.5); line(e0 + 3 + e, LA, LB, .09, wide); } lines.sent(); return .75 * Math.max(quiet, m);
  }

  uRod.value[0].set(0, 0, 4.3, 1); uRod.value[1].set(-LAT, 0, 8.2, 1);
  // how far we draw back: from the motor 40 cm tall to the fibre, 1100 times as far, at an even pace but for its first and last quarter (go: head_far, itself eased by its ramp)
  const MANY = .37, UN = FB.END, RANGE = Math.log(U1 * MANY / UN), even = y => .5 - Math.sin(Math.asin(1 - 2 * clamp(y, 0, 1)) / 3), zoomed = far => { const x = even(far), a = .26, b = .30, v = 1 / (1 - .5 * a - .5 * b); return x < a ? v * x * x / (2 * a) : x < 1 - b ? v * (x - .5 * a) : 1 - v * (1 - x) * (1 - x) / (2 * b); };
  const NONE = [0, 0, 0, 0], HOME = new THREE.Vector3(TH.at[0], TY, TH.at[2]), SOME = new THREE.Vector3(0, .16, 0), LAST = new THREE.Vector3(...FB.place), TURN = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, FB.yaw * D2R, FB.roll * D2R, 'ZYX')), STRAIGHT = new THREE.Quaternion(), ln = Math.log, FOCUS = new THREE.Vector3();
  const upTo = v => { let i = lights.stay, j = lights.go.length; while (i < j) { const k = i + j >> 1; if (lights.go[k] < v) i = k + 1; else j = k; } return i; };
  function update(S, t) {
    const a = S.head_a === undefined ? 1 : S.head_a, all = clamp(S.head_all, 0, 1), far0 = clamp(S.head_far, 0, 1), far = zoomed(far0), wide = far > 0, grown = s01(a), mark = clamp(S.head_mark, 0, 1); uT.value = t;
    const U = U1 * Math.exp(ln(.60) * (1 - grown) + ln(MANY) * s01(all) - RANGE * far), lu = ln(U), rp = root.position, turned = s01((far - .52) / .46);
    rp.copy(HOME).lerp(SOME, s01(all)).lerp(LAST, s01(far * 1.15)); root.scale.setScalar(U); root.quaternion.copy(STRAIGHT).slerp(TURN, turned); uRoot.value.set(rp.x, rp.y, rp.z, U);
    fx.gain(lerp(2.1, 1.0, far), lerp(.42, .8, far), lerp(.42, .5, far), 1.02);
    // the pool of light round the motor: wide as we come in, then narrow; and as wide in the picture when more of them wake
    { const w = lerp(3.2, 1, s01((a - .35) / .6)) * lerp(1, 1.5, s01(all)) * Math.min(U1 / U, 400); uSpot.value.set(2 * (1 - all), -10 * (1 - all), 3, lerp(.05, .16, s01(all))); uSpotR.value.set(1 / (24 * w), 1 / (20 * w), 1 / (15 * w), 1); uFat.value = lerp(.35, 1, s01((a - .15) / .7)); }
    // how far to the sides there is light: as far as things are drawn
    const k5 = s01(far0 * 5); uHaze.value.w = lerp(Math.min(1.7, 92 * Math.max(U, .0155)), 3.2, k5); uHaze.value.z = lerp(uHaze.value.w * .62, 2.1, k5);
    // the molecules give way to rods from the middle outwards, each at its own moment (inner: how far that has come, nm); the rods to strands, the strands to a fibre; and the motors to lights
    const inner = wide ? lerp(-SPREAD, 118, clamp((ln(.0140) - lu) / ln(.0140 / .0052), 0, 1)) : -1e3, mols = inner < 116, patch = 104; uPatch.value.set(inner, wide ? s01(far0 * 6) : 0); uGlowH.value = 1.5 * s01((ln(.030) - lu) / 1.3);
    uZoom.value.set(inner, wide ? 0 : -2, (wide ? s01((ln(.0155) - lu) / .25) : 1) * lerp(1, .34, s01((ln(.006) - lu) / 1.6)), s01((ln(.0058) - lu) / .9)); uFar.value.set(s01((ln(.0050) - lu) / 1.3), s01((ln(.00045) - lu) / 2.2), 1, 1 - s01((ln(.00095) - lu) / .6));
    rods.visible = wide && lu < ln(.0155) && uFar.value.w > .01; if (rods.visible) { let n = rods.back; const top = 1.9 / U; while (n < rods.rows.length && rods.rows[n] < top) n++; rods.geometry.instanceCount = n; } else if (!wide && 45 * U < lerp(.90, 1.22, clamp((U - .034) / .007, 0, 1)) && all > .02) { rods.visible = true; rods.geometry.instanceCount = rods.back; }
    strands.visible = uZoom.value.w > 0; if (strands.visible) { strands.geometry.instanceCount = Math.min(S.head_round > .5 ? NSTR : 73, 2 * Math.ceil(2.1 / U / 1080) + 3); uLen.value.set(Math.min(4 / U, -FB.from), lerp(Math.min(4 / U, FB.to), FB.to, uFar.value.y), .25 * s01((ln(.00012) - lu) / 2.0), lerp(.6, .34, far)); }
    lights.visible = lu < ln(.0125); if (lights.visible) { uLt.value.set(lu, 3.2, 1 + .5 * s01((ln(.004) - lu) / 1.2) * (1 - .30 * uFar.value.y), lerp(.42, 2.45, s01((ln(.004) - lu) / 3.6)) * s01((ln(.0125) - lu) / 1.3)); const i = upTo(lu + .12), low = Math.min(lu, FB.full) - 1.95; const i0 = low > ln(UN) ? upTo(low) : S.head_round > .5 ? 0 : lights.back;   // (of the lights only those about as far apart as we see them now: of the wider spread ones hardly one in fifty stands in the picture)
      lights.geometry.setDrawRange(i0, i - i0); }
    air.visible = far > .7; if (air.visible) air.material.uniforms.uLine.value.x = .050 * s01((far - .7) / .3);
    const fine = U > .0335 || a < .999, deep = lerp(.90, 1.22, clamp((U - .034) / .007, 0, 1)); run(S.head_turns, t, all, mark); at(HW[1], C0[0] + 6.4, C0[1] + 1.6, C0[2] + 1.5, V);
    const lit = drawLines(t, all, mark, 1 - s01((far0 - .22) / .2)); hero.visible = mols && fine; small.visible = mols && U > .0125; uFil2.value.w = 0;
    ANCH.head[0] = rp.x + U * V[0]; ANCH.head[1] = rp.y + U * V[1]; ANCH.head[2] = rp.z + U * V[2]; ANCH.thin[0] = rp.x + U * 13; ANCH.thin[1] = rp.y + U * 5; ANCH.thin[2] = rp.z; ANCH.thick[0] = rp.x + U * 21; ANCH.thick[1] = rp.y - U * 21.5; ANCH.thick[2] = rp.z + U * 4;
    { const g = uGp.value[2]; ANCH.fuel[0] = rp.x + U * (g.x + 4.4); ANCH.fuel[1] = rp.y + U * (g.y - 1.2); ANCH.fuel[2] = rp.z + U * g.z; const x1 = state.x - SWING * spring((state.p - .25) / .3) + RISE * (state.site + MARK) + .16 * SWING; ANCH.step[0] = rp.x + U * x1; ANCH.step[1] = rp.y - U * 8.5; ANCH.step[2] = rp.z + U * HZ; }
    FOCUS.set(ANCH.head[0] - U * 6, ANCH.head[1], ANCH.head[2] + U * lerp(3, 5.5, mark)).lerp(rp, s01(far0 * 6)); set.stop = lerp(lerp(1.9, 1.2, mark), .2, s01(far0 * 7 + all * .3));
    // the two small lights: where the motor holds the thread, and in its pocket as the fuel goes in
    { const p = state.p, grip = Math.max(step(.90, 1, p), 1 - step(.0, .16, p) * .72) * (p < .5 ? 1 - step(.44, .56, p) : 1) * (p > .5 ? step(.94, 1, p) : 1) * (1 - all), dock = step(.44, .50, p) * (1 - step(.56, .74, p)) * (1 - all); V[0] = 0; V[1] = 0; V[2] = 0; at(G, HOLD[0], HOLD[1], HOLD[2], V); uPt.value[0].set(rp.x + U * V[0], rp.y + U * V[1], rp.z + U * V[2], 1 / (1.9 * 1.9 * U * U)); uPtC.value[0].set(4.6 * grip, 2.7 * grip, 1.4 * grip); spark.visible = grip > .01; if (spark.visible) { spark.at.iPos[0] = V[0]; spark.at.iPos[1] = V[1] + .8; spark.at.iPos[2] = V[2] + 2.2; spark.at.iPos[3] = 4.6; spark.at.iCol[3] = 255 * Math.min(1, grip); spark.sent(); } const g = uGp.value[2]; uPt.value[1].set(rp.x + U * g.x, rp.y + U * g.y, rp.z + U * g.z, 1 / (1.5 * 1.5 * U * U)); uPtC.value[1].set(3.0 * dock, 1.9 * dock, .8 * dock); }
    if (!mols) { actA.visible = actB.visible = cordA.visible = cordB.visible = neckA.visible = neckB.visible = neckC.visible = false; for (const e of RIGID) e.visible = false; for (const e of HEADS) e.visible = false; return; }
    // ---- the thin thread we watch: ten proteins fine, the rest of three lengths of 14 less so, further out in lengths of 14
    const x = state.x, w = state.w, seg = 14 * RISE, k0 = Math.round((-x + RISE * 13 * 0) / seg - .5), base = 14 * (k0 - 1), i0 = Math.round(-x / RISE) - NEAR / 2; uFil.value.set(0, 0, x, 0); uFil2.value.set(base, ((base - 13 * w) % 4096 + 4096) % 4096, 0, 0); uFil2.value.z = uFil2.value.y + state.site + MARK - base; uFil2.value.w = lit;
    // (the cords go with the thread itself, not with the numbers: which of the small numbers carries one shifts with every turn taken off)
    const cs = ((13 * w) % 14 + 14) % 14, c0 = Math.round((-x / RISE - cs) / 14 - .5) * 14 + cs;
    const mine = spread(0, 0); { let na = 0, nb = 0; const A = actA.geometry.attributes.iA, B = actB.geometry.attributes.iA; const L0 = fine ? 1 : 0; for (let i = c0 - 14 * L0; i < c0 + 14 + 14 * L0; i++) { if (Math.abs(x + RISE * i) > patch || Math.abs(x + RISE * i) < inner + mine - 4) continue; if (fine && i >= i0 && i < i0 + NEAR) A.array[na++] = i; else B.array[nb++] = i; } A.needsUpdate = B.needsUpdate = true; upto(actA, na); upto(actB, nb);
      let ca = 0, cb = 0; const C = cordA.geometry.attributes.iA, E = cordB.geometry.attributes.iA; for (let k = -L0; k <= L0; k++) for (let j = 0; j < 2; j++) if (fine && !k) C.array[ca++] = c0 + j; else E.array[cb++] = c0 + 14 * k + j; C.needsUpdate = E.needsUpdate = true; upto(cordA, ca); upto(cordB, cb); }
    // ---- what stands as it is
    const calm = lerp(.26, 1, s01(all * 1.3)), late = s01((a - .45) / .5);   // (late: as we come in, our own two threads and our motor are there first, the rest a little after)
    for (const e of RIGID) e.n = 0; const wideX = Math.min(patch, uHaze.value.w / U) + 21, X = state.X, big = U / .0155, near = 42 * big * big;   // (near: how far from the middle, nm, a thread has its better shape; it draws in as they get smaller, so they change one by one)
    for (const f of THINS) { if (Math.abs(f.y) * U > uHaze.value.w || -f.z * U > deep || f.z < -40 && !fine) continue; const own = inner + spread(f.y, f.z); const ours = f.f === 0, X1 = ours ? x + RISE * c0 : f.x + X, k1 = ours ? 0 : Math.round(-X1 / seg - .5); for (let k = -4; k <= 4; k++) { if (ours && Math.abs(k) <= (fine ? 1 : 0)) continue; const xx = X1 + seg * (k + k1); if (Math.abs(xx + seg / 2) > wideX || Math.abs(xx + seg / 2) + 19 < own) continue; lay((ours && Math.abs(k) < 2) || (Math.hypot(xx + 20, 1.6 * f.y, 1.6 * f.z) < near && -f.z * U < .62 && thrA.n < 26) || fine ? thrA : thrB, xx, ours ? TW * (c0 + 14 * k) + A0 : f.turn + TW * 14 * (k + k1), f.y, f.z, ours ? 1 : late, .84 + .2 * ((f.y * .37 + 9) % 1), 1, ours ? 0 : -1); } }
    for (const k of THICKS) { if (Math.abs(k.y) * U > uHaze.value.w + 12 * U || -k.z * U > deep) continue; const own = inner + spread(k.y, k.z); for (let n = -3; n <= 3; n++) { const xx = k.x + M.period * n; if (Math.abs(xx + 1) > wideX || Math.abs(xx + 1) + 21 < own) continue; if (!k.lev && fine && Math.abs(n) < 2) for (let j = 0; j < 3; j++) lay(U > .038 && !n && j !== 1 ? backA : backB, xx, k.turn + j * TAU / 3, k.y, k.z, 1, calm, 0, 1); else lay(truA, xx, k.turn, k.y, k.z, late, (all < 1 ? lerp(.7, 1, all) : 1) * .8 + .3 * ((k.turn * 3.1) % 1), 0, k.lev ? -1 : 1); } }
    for (const e of RIGID) { for (const b of e.at) b.needsUpdate = true; upto(e, e.n); }
    // ---- the motors and their necks (over a room those of a thread further back come and go with it)
    const room3 = FX.u.uAR.value > .5;
    let ih = 0, il = 0, nb = 0, nc = 0; for (const e of HEADS) e.n = 0; const most = a < .1 ? NONE : fine ? [0, 15, 6, 0] : [Math.round(3 * s01((big - .55) / .4)), Math.round(clamp(10 * big, 0, 16)), Math.round(clamp(32 * big, 0, 60)), 130], reach = uHaze.value.w / U + 4;
    for (let i = 0; i < MOLS.length; i++) {
      const m = MOLS[i], off0 = Math.abs(m.x) + 12 < inner + SPREAD * m.r[0], off1 = Math.abs(m.x) + 12 < inner + SPREAD * m.r[1]; if (off0 && off1 || Math.abs(m.x) > Math.min(reach, patch + 8) || Math.abs(m.x) > 126 - 50 * uPatch.value.y * Math.min(m.r[0], m.r[1]) || Math.abs(m.rest[1]) * U > uHaze.value.w + .1 || -m.K.z * U > deep) continue;
      const seen = (room3 ? 1 - step(.44, .66, -m.K.z * U) : 1) * (m.ki ? s01(all * 2.5) : 1); if (seen <= 0) continue; const wake = m.ours ? 1 : m.idle ? 0 : s01((all - m.w0) / .45), tone = m.ours ? lerp(.26, .72, all) : lerp(.15, .60, all) * (1 + .3 * (m.r[3] - .5));
      if (wake > 0) work(m, state.X, t, wake); const P = m.neck;
      if (m.ours) { for (let c = 0; c < 3; c++) JF[c] = Jp[c] + (c === 2 ? -1.6 : c === 0 ? .8 : 0); const S0 = LT[Math.round(2 + 2 * wave(1, 2, t))]; adrift(-2.0 + .14 * wave(3, 1, .8 * t), .5 + .16 * wave(2, 4, .7 * t), .35 + .16 * wave(1, 6, .9 * t), S0.tip, JF, FR); HO[1][0].set(FR); comp(FR, S0.lev, HO[1][1]); comp(FR, S0.end, HO[1][2]); }
      if ((il === 3 || fine && il === 2) && ih >= most[il]) continue; while (il < 3 && ih >= most[il]) { ih = 0; il++; }
      if (m.ours && !fine) { const e = HEADS[0]; setHead(e, e.n++, HW[2], HW[4], HW[5], 1, 1.06, 0); }
      for (let h = m.ours ? 1 : 0; h < (il === 3 && m.K.z < -40 ? 1 : 2); h++) { const B = wake > 0 ? HO[h] : m.fold[h], e = HEADS[il]; if (e.n < e.max && !(h ? off1 : off0)) setHead(e, e.n++, B[0], B[1], B[2], seen, tone, m.r[h]); } ih++;
      if (m.ours) { for (let k = 0; k < 5; k++) for (let c = 0; c < 3; c++) NECK[k][c] = P[k][c] + (Jp[c] - P[0][c]) * F1[k]; setNeck(neckA, 0, NECK, 1, m.K, 1); for (let k = 0; k < 5; k++) NECK0[k].set(NECK[k]); }
      else { let Q = P; if (wake > 0) { for (let k = 0; k < 5; k++) for (let c = 0; c < 3; c++) NECK[k][c] = P[k][c] + (JF[c] - P[0][c]) * F1[k]; Q = NECK; } if (m.ki === 0 && nb < (fine ? 20 : 8)) setNeck(neckB, nb++, Q, seen, m.K, tone); else if (!fine && nc < neckC.max && m.K.z > -23) setNeck(neckC, nc++, Q, seen, m.K, tone); }
    }
    for (const e of HEADS) { upto(e, e.n); if (e.n) for (const b of e.at) b.needsUpdate = true; } upto(neckA, fine ? 1 : 0); if (!fine) setNeck(neckB, nb++, NECK0, 1, OURS.K, 1); upto(neckB, nb); upto(neckC, nc); for (const e of [neckA, neckB, neckC]) for (const b of e.at) b.needsUpdate = true;
  }
  return Object.assign(set, {
    params: { head_turns: 0, head_all: 0, head_far: 0, head_mark: 0, head_round: 0 }, mood: { top: '#080c12', low: '#040609', pool: '#111b25', size: .8, up: .02 }, update, stop: 1.9,
    focus(eye, at) { at.copy(FOCUS); },
    cam: { default: TH.view, one: TH.view, hero: [4, 3, 1.82, .17, -.02, 0], swing: [-8, 3, 1.95, .15, -.03, 0], step: [3, 4, 1.85, .12, -.02, 0], near: [-12, 6, 2.1, 0, 0.0, 0], many: [10, 10, 2.7, 0, 0, 0], stars: [0, 9, 3.0, 0, 0, 0], back: [0, 9, 3.0, 0, 0, 0] },
    anchors: { head: () => ANCH.head, thin: () => ANCH.thin, thick: () => ANCH.thick, fuel: () => ANCH.fuel, step: () => ANCH.step, stars: () => ANCH.stars },
    labels: [{ text: () => [T('lbl.head'), ''], at: 'head', alpha: S => (1 - s01(5 * S.head_all)) * (1 - S.head_mark) }, { text: () => [T('lbl.thin'), ''], at: 'thin', alpha: S => (1 - s01(5 * S.head_all)) * (1 - S.head_mark), minor: true }, { text: () => [T('lbl.thick'), ''], at: 'thick', alpha: S => 1 - s01(5 * S.head_all), minor: true },
      { text: () => [T('lbl.fuel'), ''], at: 'fuel', cls: 'amb', alpha: S => { const p = S.head_turns - Math.floor(S.head_turns); return step(.36, .42, p) * (1 - step(.56, .66, p)) * (1 - s01(60 * S.head_all)) * (1 - S.head_mark); } }, { text: () => [T('lbl.step'), ''], at: 'step', alpha: S => S.head_mark * step(.36, .44, S.head_turns - Math.floor(S.head_turns)) },
      { text: () => [T('lbl.stars', LIGHT.toFixed(0)), ''], at: 'stars', alpha: S => s01(12 * S.head_far - 11) }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['one', T('ctl.head.one')], ['near', T('ctl.head.near')], ['many', T('ctl.head.many')], ['back', T('ctl.head.back')]] }, { key: 'pace', label: T('ctl.head.pace'), options: [['slow', T('ctl.head.slow')], ['quick', T('ctl.head.quick')], ['still', T('ctl.head.still')]] }],
    explore(c) { return { head_turns: c.pace === 'still' ? 0.1 : c.t * (c.pace === 'quick' ? 0.8 : 0.22), head_all: c.view === 'back' || c.view === 'many' ? 1 : 0, head_far: c.view === 'back' ? 1 : 0, head_mark: 0, head_round: 1 }; },
  });
};
SETS.head.fit = { near: [0, 0, 0.25, 0.17, 0, 0], many: [0, 0, 0.1, 0, 0, 0] };
SETS.head.narrow = { one: 1.3, hero: 1.4, swing: 1.35, step: 1.5, near: 1.35, many: 1.15 };
{
  // ---- the atoms: in one box of points (meta.atlas) a picture of each part: at every point the way from the nearest outer atom's middle (rgb, of REACH nm) and how near the
  // seam to the next atom's ball is (a: 0 at it)
  const REACH = .36, TILE = 32, atomsOf = function* () {
    const { pitch, size: [W, H, D0], parts } = MODELS.meta('head').atlas, D = D0 + TILE + 2, n3 = W * H * D, r = Math.ceil(REACH / pitch), r0 = r, out = new Uint8Array(4 * n3); for (let i = 0; i < n3; i++) { out[4 * i] = out[4 * i + 1] = out[4 * i + 2] = 128; if (i % 400000 === 0) yield 0; } const one = new Float32Array(n3).fill(9); yield 0; const two = new Float32Array(n3).fill(9); yield 0;
    for (const g in parts) {
      const { axes: E, lo, at, n } = parts[g], S = MODELS.arr('head', 'skin_' + g); let x = 0, y = 0, z = 0;
      for (let i = 0; i < S.length; i += 3) {
        x += S[i] / 100; y += S[i + 1] / 100; z += S[i + 2] / 100; const c = [0, 1, 2].map(k => (E[k][0] * x + E[k][1] * y + E[k][2] * z - lo[k]) / pitch + 1), a = c.map(v => Math.ceil(v - r - .5)), b = c.map(v => Math.floor(v + r - .5));
        for (let k = Math.max(0, a[2]); k <= Math.min(n[2] - 1, b[2]); k++) for (let j = Math.max(0, a[1]); j <= Math.min(n[1] - 1, b[1]); j++) for (let e = Math.max(0, a[0]); e <= Math.min(n[0] - 1, b[0]); e++) {
          const u = (e + .5 - c[0]) * pitch, v = (j + .5 - c[1]) * pitch, w = (k + .5 - c[2]) * pitch, d = Math.sqrt(u * u + v * v + w * w); if (d > REACH) continue; const o = at[0] + e + W * (at[1] + j + H * (at[2] + k)); if (d < one[o]) { two[o] = one[o]; one[o] = d; const q = 4 * o, s = 127 / REACH; out[q] = 128 + s * (E[0][0] * u + E[1][0] * v + E[2][0] * w); out[q + 1] = 128 + s * (E[0][1] * u + E[1][1] * v + E[2][1] * w); out[q + 2] = 128 + s * (E[0][2] * u + E[1][2] * v + E[2][2] * w); } else if (d < two[o]) two[o] = d;
        }
        if (i % 180 === 0) yield 0;
      }
    }
    // and one of no protein in particular, that repeats every TILE points, for the threads: balls as close as a protein's atoms lie, none nearer to another than .29 nm
    { const L = TILE * pitch, C = 13, cell = Array.from({ length: C * C * C }, () => []), q = L / C; let s = 91, n = 0; const r = () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      for (let k = 0; k < 26000 && n < 1500; k++) { const p = [r() * L, r() * L, r() * L], c = p.map(v => Math.min(C - 1, Math.floor(v / q))); let ok = true; for (let e = 0; ok && e < 27; e++) { const w = [e % 3 - 1, (e / 3 | 0) % 3 - 1, (e / 9 | 0) - 1].map((v, i) => (c[i] + v + C) % C); for (const o of cell[w[0] + C * (w[1] + C * w[2])]) { let d = 0; for (let i = 0; i < 3; i++) { let u = Math.abs(o[i] - p[i]); u = Math.min(u, L - u); d += u * u; } if (d < .29 * .29) { ok = false; break; } } } if (ok) { cell[c[0] + C * (c[1] + C * c[2])].push(p); n++; } if (k % 800 === 0) yield 0; }
      const all = cell.flat(), z0 = D0; yield 0; let nth = 0; for (const p of all) { if (++nth % 50 === 0) yield 0; for (let e = 0; e < 27; e++) { const c = p.map((v, i) => (v + L * ([e % 3, (e / 3 | 0) % 3, e / 9 | 0][i] - 1)) / pitch + 1); if (c.some(v => v < -r0 || v > TILE + 2 + r0)) continue; const a = c.map(v => Math.max(0, Math.ceil(v - r0 - .5))), b = c.map(v => Math.min(TILE + 1, Math.floor(v + r0 - .5))); for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) { const u = (i + .5 - c[0]) * pitch, v = (j + .5 - c[1]) * pitch, w = (k + .5 - c[2]) * pitch, d = Math.sqrt(u * u + v * v + w * w); if (d > REACH) continue; const o = i + W * (j + H * (z0 + k)); if (d < one[o]) { two[o] = one[o]; one[o] = d; const g = 4 * o, s = 127 / REACH; out[g] = 128 + s * u; out[g + 1] = 128 + s * v; out[g + 2] = 128 + s * w; } else if (d < two[o]) two[o] = d; } } }
      yield 0; }
    for (let i = 0; i < one.length; i++) { out[4 * i + 3] = 255 * Math.min(1, (two[i] - one[i]) / .20); if (i % 200000 === 0) yield 0; }
    const t = new THREE.Data3DTexture(out, W, H, D); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; t.name = 'head atoms'; return t;
  };
  // ---- the lights of the motors: SETS.head.FB, the fibre they lie in; lights(), their places (nm from the motor we watch, x along the threads) and each one's scale at which it goes, brightness, chance
  SETS.head.FB = (() => {
    const R = 25000, STEP = 1080, J = 71, f = x => x - Math.floor(x), h = j => f(Math.sin(j * 12.9898 + 4.1) * 43758.5453), lo = Math.log(9e-6), span = Math.log(.0145) - lo;
    // strand j: its middle, thickness, a chance number; a: where on the round it lies. The one our motor works in (0) comes straight at you
    const strand = j => { const a = j * STEP / (R - 500), q = h(j), r = j ? 535 + 40 * q : 500, c = R - 500 - (j ? 90 * h(j + 71) : 0); return { j, a, h: q, r, y: -26 + c * Math.sin(a), z: c * Math.cos(a) - R }; };
    // how the lights lie along the fibre and round it: clouds and dark lanes, drawn; and how a strand strays
    const clouds = (x, a) => { const u = x / 1000, p = u * .041 + 3.1 * a + 1.3 * Math.sin(u * .017 + 5.1 * a) + .9, q = u * .113 - 7.3 * a + 1.9 * Math.sin(u * .031 + .6), r = u * .29 + 13.7 * a + 1.7 * Math.sin(q), v = u * .71 - 29 * a + 1.9 * Math.sin(r), k = .50 + .30 * Math.sin(p) + .22 * Math.sin(q) + .15 * Math.sin(r) + .09 * Math.sin(v), w = (a - .06 - .16 * Math.sin(u * .021 + .8) - .035 * Math.sin(r)) / .085; return Math.max(.04, k) * (.62 + .90 * Math.exp(-(u - 85) * (u - 85) / 7000)) * (1 - .80 * Math.exp(-w * w) * (.62 + .38 * Math.sin(u * .05 + 2 + .8 * Math.sin(v)))); };
    const wobble = (x, q, o) => { o[0] = 100 * (Math.sin(x / 9000 + 6.283 * q) - Math.sin(6.283 * q)) + 36 * Math.sin(x / 3100 + 17 * q); o[1] = 120 * Math.sin(x / 7000 + 11 * q); return o; };
    const glsl = `
float clouds(float x, float a, float f) { float u = x / 1000.0, p = u * 0.041 + 3.1 * a + 1.3 * sin(u * 0.017 + 5.1 * a) + 0.9, q = u * 0.113 - 7.3 * a + 1.9 * sin(u * 0.031 + 0.6), r = u * 0.29 + 13.7 * a + 1.7 * sin(q), v = u * 0.71 - 29.0 * a + 1.9 * sin(r), k = 0.50 + 0.30 * sin(p) + 0.22 * sin(q) + f * (0.15 * sin(r) + 0.09 * sin(v)), w = (a - 0.06 - 0.16 * sin(u * 0.021 + 0.8) - f * 0.035 * sin(r)) / 0.085; return max(0.04, k) * (0.62 + 0.90 * exp(-(u - 85.0) * (u - 85.0) / 7000.0)) * (1.0 - 0.80 * exp(-w * w) * (0.62 + 0.38 * sin(u * 0.05 + 2.0 + 0.8 * f * sin(v)))); }
vec2 wobble(float x, float q) { return vec2(100.0 * (sin(x / 9000.0 + 6.283 * q) - sin(6.283 * q)) + 36.0 * sin(x / 3100.0 + 17.0 * q), 120.0 * sin(x / 7000.0 + 11.0 * q)); }
`;
    return { R, J, strand, clouds, wobble, glsl, lo, span, bend: [26000, 300000, 9000, 250000], from: -150000, to: 900000, END: 1.45e-5, place: [-.10, -.20, 0], yaw: 57, roll: 13, stay: 80000, full: Math.log(.00102) };
  })();
  const lightsOf = function* () {
    const F = SETS.head.FB, rnd = (() => { let s = 77; return () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; }; })(), P = [], G = [], Q = [], o = [0, 0], ST = {}; const strand = j => ST[j] || (ST[j] = F.strand(j));
    // a motor somewhere near x, s (s: nm round the fibre from ours): the thick thread there, the crown, the side it leans to
    const put = (x0, s0, off, calm) => {
      const k = Math.round((x0 - 450) / 2200), u = rnd(), X = (80 + 720 * u) * (rnd() < .5 ? -1 : 1), j = Math.round(s0 / 1080), S = strand(Math.max(-F.J, Math.min(F.J, j))); let x = 450 + 2200 * k + 14.3 * Math.round(X / 14.3), y, z; if (!calm && rnd() > F.clouds(x, S.a) * 1.15) return;
      const t = (s0 / 1080 - j) * 2, lean = (rnd() - .5) * 2.2; if (!j) { const r = Math.round(t * 12.4); y = -26 + 39 * r + 17 * Math.sin(lean); z = 15 * Math.cos(lean); } else { const a = S.a + Math.round(t * 1.45 / .078) * .078, w = F.wobble(x, S.h, o); y = S.y + w[0] + (S.r + 12) * Math.sin(a) + 14 * Math.sin(lean); z = S.z + w[1] + (S.r + 12) * Math.cos(a); }
      P.push(x, y, z); const m = rnd(), c = rnd(); G.push(off); Q.push(m, c, Math.min(1, F.clouds(x, S.a)));
    };
    // how many a square unit of the picture may hold at scale U, and so how many a square nanometre
    const lat = 3 / (14.3 * 39), most = U => 5200 + 13000 * Math.pow(Math.max(0, Math.log(2.4e-4 / U)) / Math.log(2.4e-4 / F.END), 2), dens = U => Math.min(lat, most(U) * U * U), goes = d => { let a = Math.log(F.END), b = Math.log(.0145); if (d <= dens(F.END)) return 0; if (d >= lat * .999) return b; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (dens(Math.exp(m)) > d) b = m; else a = m; } return b; };
    // those that stay to the end: all along the fibre, thinner far away
    for (let i = 0, n = 0; n < 4 * F.stay && i < F.stay; n++) { const x = F.from + (F.to - F.from) * Math.pow(rnd(), 1.45), s = Math.asin(2 * rnd() - 1) * 24500 * .97, a = P.length; put(x, s, 0, false); if (P.length > a) i++; if (n % 500 === 0) yield 0; }
    // (and those round the back, for explore mode, where you may turn it: head_round)
    const front = G.length; for (let n = 0; n < .8 * F.stay; n++) { put(F.from + (F.to - F.from) * Math.pow(rnd(), 1.45), (rnd() < .5 ? -1 : 1) * 24500 * (Math.PI - Math.asin(rnd()) * .97), 0, false); if (n % 500 === 0) yield 0; } const back = G.length - front, rank = e => (e >= front && e < front + back ? -200 : G[e] || -99);
    // and, from the middle out, those of each scale on the way
    let X0 = 0, S0 = 0; for (let U = .0135; U > F.END; U *= .9) { const X1 = 2.0 / U, S1 = Math.min(1.05 / U, 36000), d = dens(U), n = Math.round(4 * (X1 * S1 - X0 * S0) * d); for (let i = 0; i < n; i++) { let x = 0, s = 0; for (let e = 0; e < 40; e++) { x = (2 * rnd() - 1) * X1; s = (2 * rnd() - 1) * S1; if (Math.abs(x) > X0 || Math.abs(s) > S0) break; } const q = goes(rnd() * d); if (q) put(x, s, q, Math.abs(x) < 6000 && Math.abs(s) < 2500); if (i % 500 === 0) yield 0; } X0 = X1; S0 = S1; }
    const N = G.length, ix = Array.from({ length: N }, (_, i) => i).sort((a, b) => rank(a) - rank(b)); yield 0; const p = new Float32Array(3 * N), s = new Uint8Array(4 * N), go = new Float32Array(N); let stay = 0;
    for (let i = 0; i < N; i++) { const e = ix[i]; p[3 * i] = P[3 * e]; p[3 * i + 1] = P[3 * e + 1]; p[3 * i + 2] = P[3 * e + 2]; if (!G[e]) stay++; s[4 * i] = G[e] ? Math.max(1, Math.min(255, Math.round(255 * (G[e] - F.lo) / F.span))) : 0; s[4 * i + 1] = 255 * Q[3 * e + 2]; s[4 * i + 2] = 255 * Q[3 * e]; s[4 * i + 3] = 255 * Q[3 * e + 1]; go[i] = rank(e); if (i % 4000 === 0) yield 0; }
    return { p, s, go, stay, back };
  }, litJob = MODELS.away('head/lights', lightsOf);
  // (both are made beside the page's own thread, in the twin: engine/e2_scene.js)
  const atomJob = MODELS.away('head/atoms', atomsOf), got = {}, jobs = {}, made = (k, make, ms) => { if (got[k]) return got[k]; jobs[k] = jobs[k] || make(); const t0 = performance.now(); while (performance.now() - t0 < ms) { const r = jobs[k].next(); if (r.done) { got[k] = r.value; return got[k]; } } return null; };
  SETS.head.atoms = () => { let r; while (!(r = made('atoms', atomJob, 50))); return r; }; SETS.head.lights = () => { let r; while (!(r = made('lights', litJob, 50))); return r; }; SETS.head.heavy = true;
  SETS.head.deep = () => MODELS.meta('head').atlas.size[2] + TILE + 2; SETS.head.tile = () => new THREE.Vector4(1, 1, MODELS.meta('head').atlas.size[2] + 1, TILE);
  SETS.head.prep = ms => MODELS.prep('head', ms) && !!made('lights', litJob, Math.max(4, ms || 8)) && !!made('atoms', atomJob, Math.max(4, ms || 8));
}
