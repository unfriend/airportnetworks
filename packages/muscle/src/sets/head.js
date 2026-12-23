// One motor of the muscle at work, then many (data/head.bin, src/models/head.mjs, src/notes/head.md). Measured proteins: a thin thread (actin, with tropomyosin and
// troponin) runs across, below it the thick one (myosin tails, titin, C-protein); one myosin head reaches up from it on its neck, grips, swings, lets go and reaches
// for the next hold (head_turns, a cycle a turn). head_all, 0 to 1: the others wake and work, near and far, each by its own clock; 1 to 2: we draw away until
// the threads run together into stripes. Everything stands in nanometres in one group (root), U set units a nanometre.
SETS.head = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('head'), D = MUSCLE_DATA, J = D.join, TH = J.thread, ST = J.stripes, M = MODELS.meta('head'), fx = FX.of(set), R = K.rng(41), PI = Math.PI, TAU = 2 * PI, D2R = PI / 180;
  const arr = n => MODELS.arr('head', n), geo = (n, l) => MODELS.geo('head', n, l), s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, step = (a, b, x) => s01((x - a) / (b - a));
  const root = new THREE.Group(); set.group.add(root); fx.gain(1.56, .76, .42, 1.02);
  const U1 = .042, TY = TH.at[1], TW = M.tw * D2R, RISE = M.rise, PER = 13 * RISE, LAT = 26;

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
  const NR = 2, NB = 5, v4 = n => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 1)), uRoot = { value: new THREE.Vector4(0, 0, 0, 1) }, uRod = { value: v4(NR) }, uBall = { value: v4(NB) }, uT = { value: 0 }, uHaze = { value: new THREE.Vector4(.14, 2.5, 1.0, 1.5) }, uLit = { value: 1 };
  const uRim = { value: new THREE.Vector4(.80, .30, -.52, 1.1) }, room = k => { const { pitch, parts } = M.atlas, size = [M.atlas.size[0], M.atlas.size[1], SETS.head.deep()], r = parts[k]; return r.axes.map((e, i) => new THREE.Vector4(e[0] / pitch / size[i], e[1] / pitch / size[i], e[2] / pitch / size[i], (-r.lo[i] / pitch + 1 + r.at[i]) / size[i])); };
  const uSkin = { uAtoms: { value: SETS.head.atoms() }, uAtomN: { value: new THREE.Vector3(M.atlas.size[0], M.atlas.size[1], SETS.head.deep()) }, uTile: { value: SETS.head.tile() }, uRim };
  const COMMON = `
varying vec3 vTx; varying vec4 vQt; varying float vFine;
vec3 turnBy(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec4 qMul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
#ifdef attribute
attribute vec4 aDir; uniform vec4 uRod[${NR}], uBall[${NB}], uHaze, uRoot; uniform float uT8, uLit;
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
float stays(vec3 p) { if (uAR < 0.5) return 1.0; vec3 P = uRoot.xyz + uRoot.w * p; float e = uHaze.w / 1.4; return (1.0 - smoothstep(1.02 * e, 1.22 * e, length(P.xy * vec2(0.92, 1.0)))) * (1.0 - smoothstep(0.46, 0.70, uRoot.z - P.z)); }
#endif
`;
  // the skin: soft atoms as they lie; over them the nearest atom's middle, read from a picture in space (SETS.head.atoms), turns the surface into that atom's ball
  const SKIN = `{ bool tl = vFine > 1.5; float px = length(fwidth(vTx * (tl ? vec3(uTile.w) : uAtomN))), w0 = (1.0 - smoothstep(1.2, 3.4, px)) * min(vFine, 1.0); vec4 b = vec4(0.5, 0.5, 0.5, 1.0); if (w0 > 0.0) b = textureLod(uAtoms, tl ? (uTile.xyz + fract(vTx) * uTile.w) / uAtomN : vTx, 0.0); vec4 qt = normalize(vQt); vec3 nl = normalize(m.n), d = b.xyz * 2.0 - 1.0;
    m.col = max(m.col, vec3(0.0)); m.open = clamp(m.open, 0.0, 1.0); m.sun = clamp(m.sun, 0.0, 1.0); m.thin = max(m.thin, 0.0);
    float l = length(d), w = smoothstep(0.12, 0.34, l) * w0; vec3 dw = turnBy(qt, d / max(l, 1e-3)); if (tl) { dw = turnBy(qt, d); dw = normalize(dw - nl * dot(dw, nl) + nl * 0.46); w = w0; } d = mix(nl, nl + (dw - nl) * mix(1.10, 1.42, smoothstep(0.12, 0.40, px)), w); float up = dot(normalize(d), nl); if (up < 0.05 && w > 0.0) d += nl * (0.05 - up); m.n = normalize(d);
    float c = mix(1.0, mix(tl ? 0.84 : 0.44, 1.0, b.a), w); m.open = (0.10 + 0.90 * m.open) * c; m.sun *= mix(1.0, c, 0.6); m.col *= mix(1.0, 0.72 + 0.28 * b.a, w);
    float nv = dot(m.n, V); if (nv < 0.08) { m.n = normalize(m.n + V * (0.08 - nv)); nv = 0.08; } m.rough = mix(0.92, m.rough, smoothstep(0.12, 0.55, nv)); float e = 1.0 - nv; m.emi += (m.col * 0.8 + 0.02) * vec3(0.55, 0.78, 1.0) * (uRim.w * e * e * clamp(dot(m.n, uRim.xyz) * 1.3 - 0.1, 0.0, 1.0) * (0.2 + 0.8 * m.open)); }`;
  // o: head (the vertex shader's own names), place (p, n and q, whose thread it is: rod, own; litBy: its light), pal: the colours by the first number of aKind, at most six
  function protein(g, o) {
    const n = o.pal.length, uPal = { value: o.pal.map(c => new THREE.Vector3(...FX.lin(c).map(x => 2 * x))) };
    const m = FX.solid(set, { geo: g, wrap: o.wrap || .30, thin: .10, rough: o.rough || .7, uniforms: Object.assign({ uRod, uBall, uT8: uT, uHaze, uRoot, uLit, uPal }, uSkin, o.uniforms), head: COMMON + `#ifdef attribute\n${o.kinds ? 'attribute vec4 aKind;' : ''} uniform vec3 uPal[${n}];\n${o.head || ''}\n#endif\n`, fhead: 'uniform highp sampler3D uAtoms; uniform vec3 uAtomN; uniform vec4 uRim, uTile;',
      move: `float rod = -1.0, own = 0.0, litBy = 1.0, sh = 1.0; int pal = ${o.kinds ? 'int(aKind.x + 0.5)' : '0'}; vec3 pal3 = vec3(1.0); q = vec4(0.0, 0.0, 0.0, 1.0); vFine = 0.0; vTx = vec3(0.0); ${o.place} vQt = q; tint.rgb = uPal[pal] * pal3; { vec4 dq = vec4(-q.xyz, q.w); vec3 kl = turnBy(dq, uKey); float s = clamp((aDir.x + dot(aDir.yzw, kl)) * 1.6, 0.0, 1.0); vec2 ab = about(p, n, rod, own); vBake.x *= mix(1.0, ab.x, sh); vBake.y = s * mix(1.0, ab.y, sh); }`,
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
  const INK = { act: ['#728498', '#8393a4'], tm: ['#46586f', '#3f5167'], tn: ['#5f6d6e', '#586873', '#6b7270'], head: ['#a25a4c', '#b88a66', '#a5988a', '#80636f'], tail: '#5f3532', titin: '#c68c3c', bpc: '#746a62', neck: ['#a06a56', '#8c5749'] };

  // ---- the thin thread we watch: its proteins one by one (uFil: y, z, how far it has slid; uFil2: which protein stands first, its number in all, -, the first of the cords)
  const uFil = { value: new THREE.Vector4() }, uFil2 = { value: new THREE.Vector4() }, FIL = 'uniform vec4 uFil, uFil2, uRoom[3]; attribute float iA;', TWs = TW.toFixed(8);
  const actin = (l, n) => protein(copies('actin', l, n, [['iA', 1]]), { pal: INK.act, uniforms: { uFil, uFil2, uRoom: { value: room('actin') } }, head: FIL, place: `rod = 0.0; { float i = iA, id = uFil2.y + iA - uFil2.x; vTx = roomAt(uRoom, p); vFine = 1.0; pal = int(mod(id, 2.0) + 0.5); vec3 h = fract(vec3(0.1031, 0.1130, 0.1377) * (id + 113.0)); h = fract(h * (h.yzx + 33.33) * 17.7); pal3 = vec3(0.93 + 0.14 * h.x) * (1.0 + 0.05 * (h.yzx - 0.5)); vec3 j = 0.045 * sin(h * 40.0 + uT8 * (2.2 + 2.0 * h.zxy)); q = qMul(vec4(j.yzx * 0.5, 1.0), qX(${TWs} * i)); q /= length(q); float x = uFil.z + ${RISE} * i, st = stays(vec3(x, uFil.xy)); if (st < 0.02) on = 0.0; p = turnBy(q, p) * st + vec3(x, uFil.xy + sway(x, 0.0)) + j; n = turnBy(q, n); }` });
  const NEAR = 10, actA = actin(0, NEAR), actB = actin(1, 60);
  // tropomyosin and troponin, a side of the thread each, every 14 proteins
  const cordOf = (l, n) => protein(copies('cord', l, n, [['iA', 1]]), { pal: [...INK.tm, ...INK.tn], kinds: true, uniforms: { uFil, uFil2, uRoom: { value: room('tn') } }, head: FIL, place: `rod = 0.0; { vFine = pal > 1 ? 1.0 : 2.0; vTx = pal > 1 ? roomAt(uRoom, p) : p * 0.25; q = qX(${TWs} * iA); p = turnBy(q, p); p.x += uFil.z + ${RISE} * iA; float st = stays(vec3(p.x, uFil.xy)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + uFil.xy + sway(p.x, 0.0); n = turnBy(q, n); }` });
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
    const m = FX.solid(set, { geo: g, rough: .74, wrap: .3, uniforms: Object.assign({ uHaze, uRoot, uLit, uRod, uBall, uT8: uT, uRim }, WRAPS, uSkin), head: 'varying vec4 vR; uniform sampler2D uWrapA, uWrapB;\n' + COMMON + '#ifdef attribute\nattribute vec4 iB, iB2;\n#endif\n', fhead: 'uniform vec3 uTint[3]; uniform highp sampler3D uAtoms; uniform vec3 uAtomN; uniform vec4 uRim, uTile;\n',
      move: `{ float th = p.y; vec2 uv = vec2(p.x, th * ${(3 / TAU).toFixed(6)}); vec4 a = textureLod(uWrapA, uv, 3.0); float r = ${r0.toFixed(1)} + ${(r1 - r0).toFixed(1)} * a.z; vR = vec4(uv, th + iB.y, iB2.y); p = vec3(-20.5 + ${M.period.toFixed(1)} * p.x, r * cos(th + iB.y), r * sin(th + iB.y)); n = vec3(0.0, cos(th + iB.y), sin(th + iB.y)); p.x += iB.x; float st = stays(vec3(p.x, iB.zw)); if (st < 0.02) on = 0.0; p.yz = p.yz * st + iB.zw; vec2 ab = about(p, n, iB2.w, 0.0); vBake.xy = ab; tint.rgb = vec3(1.0); on *= step(0.004, iB2.x); vTx = vec3(p.x - iB.x, r * cos(th), r * sin(th)) * 0.25; vQt = qX(iB.y); vFine = 2.0; }`,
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
  const THINS = []; { const seen = {}; for (const [a, b] of [[0, 0], [1, 1], [-1, 1], [0, 2], [2, 0], [2, 2], [1, 3], [-1, 3], [-2, 2], [-2, 0], [3, 1]]) { const [y, z] = thick(a, b); for (const [dy, dz] of [[LAT, 0], [LAT / 2, GAP], [LAT / 2, -GAP], [-LAT / 2, GAP], [-LAT / 2, -GAP], [-LAT, 0]]) { const Y = y + dy, Z = z + dz, k = Math.round(Y) + ',' + Math.round(Z); if (seen[k] || Z > 1 || Z < -92 || Math.abs(Y) > 93) continue; seen[k] = 1; const h = Math.sin(Y * 3.17 + Z * 1.31) * 9341.7, f = h - Math.floor(h); THINS.push({ y: Y, z: Z, turn: Y * Y + Z * Z < 1 ? 0 : TAU * f, x: Y * Y + Z * Z < 1 ? 0 : 36 * ((f * 13.7) % 1), lev: Z > -23 ? 1 : 2, f: Y * .31 + Z * .17 }); } } THINS.sort((p, q) => q.z - p.z || Math.abs(p.y) - Math.abs(q.y)); }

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
  const uBone = { value: v4(12) }, HB = Array.from({ length: 6 }, T7), HW = Array.from({ length: 6 }, T7), hero = protein(model('head', 0), { pal: INK.head, kinds: true, wrap: .36, uniforms: { uBone, uRoomM: { value: room('motor') }, uRoomL: { value: room('lever') } }, head: 'uniform vec4 uBone[12], uRoomM[3], uRoomL[3];',
    place: 'own = 1.0; vFine = 1.0; vTx = pal == 0 ? roomAt(uRoomM, p) : roomAt(uRoomL, p); { int a = int(aKind.y + 0.5), b = int(aKind.z + 0.5); float w = aKind.w / 255.0; vec4 qa = uBone[2 * a], qb = uBone[2 * b]; if (dot(qa, qb) < 0.0) qb = -qb; vec3 pa = uBone[2 * a + 1].xyz + turnBy(qa, p), pb = uBone[2 * b + 1].xyz + turnBy(qb, p); q = normalize(mix(qa, qb, w)); p = mix(pa, pb, w); n = turnBy(q, n); }' });
  // ---- all others: three bones a head (the motor, the lever, the lever's end), a mesh of fewer triangles. As we draw away they shrink into the thread they stand on (uPatch: how far
  // out along x they still stand)
  const uPatch = { value: 1e4 }, BONES3 = [['iQ0', 4], ['iP0', 4], ['iQ1', 4], ['iP1', 4], ['iQ2', 4], ['iP2', 4]], heads = (l, n) => { const g = copies('head', l, n, BONES3), e = protein(g, { pal: INK.head, kinds: true, wrap: .34, uniforms: { uPatch, uRoomM: { value: room('motor') }, uRoomL: { value: room('lever') }, uSoft: { value: l > 2 ? 1 : 0 } }, head: 'uniform float uSoft; attribute vec4 iQ0, iP0, iQ1, iP1, iQ2, iP2; uniform vec4 uRoomM[3], uRoomL[3]; uniform float uPatch;',
    place: `rod = 1.0; litBy = iP0.w; pal3 = vec3(iP1.w) * mix(vec3(1.0), vec3(0.80, 0.94, 1.0), iP2.w); vFine = 1.0 + uSoft; vTx = uSoft > 0.5 ? p * 0.25 : pal == 0 ? roomAt(uRoomM, p) : roomAt(uRoomL, p); { float b = aKind.y < 2.5 ? 0.0 : aKind.y < 4.5 ? 1.0 : 2.0, c = aKind.z < 2.5 ? 0.0 : aKind.z < 4.5 ? 1.0 : 2.0; float w = aKind.w / 255.0; vec4 qa = b < 0.5 ? iQ0 : b < 1.5 ? iQ1 : iQ2, qb = c < 0.5 ? iQ0 : c < 1.5 ? iQ1 : iQ2; if (dot(qa, qb) < 0.0) qb = -qb; vec3 pa = (b < 0.5 ? iP0 : b < 1.5 ? iP1 : iP2).xyz + turnBy(qa, p), pb = (c < 0.5 ? iP0 : c < 1.5 ? iP1 : iP2).xyz + turnBy(qb, p); q = normalize(mix(qa, qb, w)); p = mix(pa, pb, w); n = turnBy(q, n);
      vec3 J = iP2.xyz + turnBy(iQ2, vec3(${TIP.map(v => v.toFixed(2)).join(', ')})); p += 0.05 * sin(uT8 * vec3(5.1, 4.3, 6.2) + J.yzx * 3.0 + J.x); float s = (1.0 - smoothstep(uPatch - 24.0, uPatch, abs(J.x))) * stays(J); if (uAR > 0.5) { s *= litBy; litBy = 1.0; } if (s < 0.02) on = 0.0; p = J + (p - J) * s; if (s < 0.01) litBy = 0.0; vBake.x *= mix(0.42, 1.0, smoothstep(7.0, 17.0, fromThick(p.yz))); }` }); e.at = BONES3.map(([k]) => g.attributes[k]); e.max = n; return e; };
  const CAP = [[1, 10], [2, 34], [3, 130], [4, 260]], HEADS = CAP.map(([l, n]) => heads(l, n));
  const setHead = (e, i, a, b, c, light, tone, warm) => { for (let k = 0; k < 3; k++) { const Q = e.at[2 * k].array, P = e.at[2 * k + 1].array, T = k === 0 ? a : k === 1 ? b : c; for (let j = 0; j < 4; j++) Q[4 * i + j] = T[j]; for (let j = 0; j < 3; j++) P[4 * i + j] = T[4 + j]; } e.at[1].array[4 * i + 3] = light; e.at[3].array[4 * i + 3] = tone; e.at[5].array[4 * i + 3] = warm; };
  // ---- the necks: a coil of two laid along five places
  const NK = [['iN0', 4], ['iN1', 4], ['iN2', 4], ['iN3', 4], ['iN4', 4]], LONG = M.neck.long, necks = (l, n) => { const g = copies('neck', l, n, NK), e = protein(g, { pal: INK.neck, kinds: true, uniforms: { uPatch }, head: 'attribute vec4 iN0, iN1, iN2, iN3, iN4; uniform float uPatch;',
    place: `litBy = iN0.w * (1.0 - step(uPatch - 6.0, abs(iN0.x))); rod = iN1.w; pal3 = vec3(iN2.w); vFine = 2.0; vTx = p * 0.25; { vec3 P[7]; P[1] = iN0.xyz; P[2] = iN1.xyz; P[3] = iN2.xyz; P[4] = iN3.xyz; P[5] = iN4.xyz; P[0] = 2.0 * P[1] - P[2]; P[6] = 2.0 * P[5] - P[4]; float s = clamp(p.x / ${LONG.toFixed(3)}, -0.04, 1.04) * 4.0, e = floor(clamp(s, 0.0, 3.0)), t = s - e; int i = int(e); vec3 a = P[i], b = P[i + 1], c = P[i + 2], d = P[i + 3], c1 = 0.5 * (c - a), c2 = a - 2.5 * b + 2.0 * c - 0.5 * d, c3 = 0.5 * (d - a) + 1.5 * (b - c), g = b + t * (c1 + t * (c2 + t * c3)), T = normalize(c1 + t * (2.0 * c2 + 3.0 * t * c3)), u = vec3(0.0, g.yz - vec2(iN3.w, iN4.w)); u = normalize(u - T * dot(u, T)); vec3 w = cross(T, u); vec2 y = p.yz * stays(g); if (uAR > 0.5) { y *= litBy; litBy = 1.0; } if (dot(y, y) < 1e-5) on = 0.0; p = g + u * y.x + w * y.y; n = normalize(T * n.x + u * n.y + w * n.z); }` }); e.at = NK.map(([k]) => g.attributes[k]); e.max = n; return e; };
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
  const SM = M.small, FREE = 9, NG = 4 + 2 * FREE, uGp = { value: v4(NG) }, uGq = { value: v4(NG) }, mid3 = L => [0, 1, 2].map(k => L.reduce((q, a) => q + a[k], 0) / L.length), CA = mid3(SM.adp), CP = SM.pi.find(a => a[3] === 3), PB = SM.adp.filter(a => a[3] === 3).sort((a, b) => Math.hypot(a[0] - CP[0], a[1] - CP[1], a[2] - CP[2]) - Math.hypot(b[0] - CP[0], b[1] - CP[1], b[2] - CP[2]))[0], TOW = (() => { const d = [0, 1, 2].map(k => PB[k] - CP[k]), l = Math.hypot(...d); return d.map(v => v * (1 - .30 / l)); })();   // (TOW: how much nearer the third phosphate sits while it is still one molecule)
  const EL = ['#c9bda2', '#6f8fbd', '#c65a40', '#f5a53a', '#8ab07a'].map(FX.hex), ER = [.17, .165, .16, .215, .16], NS = (SM.adp.length + SM.pi.length) * (2 + FREE), small = FX.beads(set, NS, { split: false, rough: .5, wrap: .3, minPx: .5, uniforms: { uGp, uGq, uHaze, uLit }, head: `uniform vec4 uGp[${NG}], uGq[${NG}], uHaze; uniform float uLit;`,
    move: 'int g = int(iAux.z * 255.0 + 0.5); vec4 gp = uGp[g]; P = gp.xyz + fxTurn(uGq[g], P * gp.w); r *= gp.w; if (r < 0.01) on = 0.0;', last: '{ float l = length(eye); vec3 f = -eye / l; float d = dot(vP, f), s = length((vP - f * d) * vec3(0.92, 1.0, 0.92)); vOn = uLit * uA * (uAR > 0.5 ? 1.0 - step(1.0, s) : exp2(-pow(max(d - uHaze.x, 0.0) * uHaze.y, 1.25)) * (1.0 - smoothstep(uHaze.z, uHaze.w, s))); }' }); root.add(small);
  { const A = small.at; let i = 0; const add = (L, c, g, by) => { for (const [x, y, z, e] of L) { A.iPos.set([x - c[0], y - c[1], z - c[2], 1.28 * ER[e]], 4 * i); A.iCol.set([...EL[e].map(v => Math.round(255 * v)), e === 3 ? 130 : 26], 4 * i); A.iAux.set([245, 235, g, 0], 4 * i); i++; } void by; }; for (let g = 0; g < 2 + FREE; g++) { add(SM.adp, CA, 2 * g); add(SM.pi, CP, 2 * g + 1); } small.sent(); }
  const G7 = T7(), putG = (g, T, c, size) => { at(T, c[0], c[1], c[2], V); uGp.value[g].set(V[0], V[1], V[2], size); uGq.value[g].set(T[0], T[1], T[2], T[3]); };

  // ============================================================= the motion ==
  // how far the thin thread has slid: two cycles make 13 of its proteins, a whole turn of it; each swing 8.4 nm, a little past and back; what is left over the others pull while ours has let go.
  // With the others at work (all 1) it glides evenly
  const SWING = 8.4, REST = PER - 2 * SWING, spring = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.2 * x) * (Math.cos(6.2 * x) + .55 * Math.sin(6.2 * x)) * (1 - s01(3 * x - 2)));
  const slid = turns => { const m = Math.floor(turns / 2), c = turns - 2 * m; return PER * m + SWING * (spring((c - .25) / .3) + spring((c - 1.25) / .3)) + REST * step(1.5, 1.97, c); };
  const G = T7(), _g = T7(), _h = T7(), Jp = new Float64Array(3), Js = new Float64Array(3), NECK = Array.from({ length: 5 }, () => new Float64Array(3)), NECK0 = NECK.map(v => v.slice()), ANCH = { head: [0, 0, 0], thin: [0, 0, 0], thick: [0, 0, 0] };
  const swayY = (x, f, t) => .22 * Math.sin(x * .045 + t * 1.9 + f * 2.1) + .10 * Math.sin(x * .13 - t * 3.1 + f * 5.3), swayZ = (x, f, t) => .20 * Math.sin(x * .05 - t * 1.6 + f * 3.7) + .09 * Math.sin(x * .12 + t * 2.7 + f * 1.3);
  const turnX = (a, o) => { o[0] = Math.sin(a / 2); o[1] = o[2] = 0; o[3] = Math.cos(a / 2); return o; };
  // a motor's place while it holds a protein of the thread
  const onSite = (i, x, t, o) => { turnX(TW * i, o); o[4] = x + RISE * i; o[5] = swayY(o[4], 0, t); o[6] = swayZ(o[4], 0, t); return o; };
  // a motor that has let go: turned a about x, leaning y and z, its lever's tip p (as made) at J
  const adrift = (a, y, z, p, J, o) => { turnX(a, o); const q = 1 / Math.sqrt(1 + .25 * (y * y + z * z)); _g[0] = 0; _g[1] = .5 * y * q; _g[2] = .5 * z * q; _g[3] = q; _g[4] = _g[5] = _g[6] = 0; o[4] = o[5] = o[6] = 0; comp(o, _g, o); rot(o, p[0], p[1], p[2], V); o[4] = J[0] - V[0]; o[5] = J[1] - V[1]; o[6] = J[2] - V[2]; return o; };
  const HA = T7(), HC = T7(), HF = T7(), JA = new Float64Array(3), JC = new Float64Array(3), JF = new Float64Array(3), Bt = Array.from({ length: 6 }, T7), POCK = T7();
  const state = { X: 0, x: 0, w: 0, tip: Jp };
  function run(turns, t, all) {
    const n = Math.floor(turns), p = turns - n, odd = n - 2 * Math.floor(n / 2), m = (n - odd) / 2, X = lerp(slid(turns), .5 * PER * turns, all), c = p + odd;
    // the thread; the numbers are kept small: 13 proteins on it is itself again
    const w = Math.floor(X / PER), x = X - PER * w; state.X = X; state.x = x; state.w = w;
    // its hold: protein -13 m of the thread in the even cycles, two further on in the odd ones: in the small numbers. Among the others it passes the odd ones by
    const site = -13 * m - 2 * odd + 13 * w, next = -13 * (m + odd) - 2 * (1 - odd) + 13 * w, idle = all * step(.58, .95, c) * (1 - step(1.62, 2, c));
    const free = step(.50, .60, p) * (1 - step(.90, 1, p)), l0 = p < .47 ? spring((p - .25) / .3) + step(.38, .46, p) : 2 * (1 - step(.60, .82, p)), l1 = p < .55 ? 2 * step(.02, .5, p) : l0, l = lerp(l0, odd ? 0 : l1, all), cleft = p < .5 ? 1 - all * odd : 1 - step(.47, .55, p) + (1 - all * (1 - odd)) * step(.985, 1, p);
    const trem = lerp(.045, .012, step(0, .1, p)) + .05 * free, L = clamp(l + trem * wave(1.3, 4.1, 2.3 * t), 0, 2); bones(L, clamp(cleft, 0, 1), HB); at(HB[5], TIP[0], TIP[1], TIP[2], Js);
    if (p < .5) onSite(site, x, t, G);
    else {
      // off the thread: from where it let go to where it will hold next, the lever's tip going the short way between; it leans out towards you, past the thread, and feels about
      const k = step(.52, .985, p); onSite(site, x, t, HA); onSite(next, x, t, HC); at(HA, LT[64].tip[0], LT[64].tip[1], LT[64].tip[2], JA); at(HC, LT[0].tip[0], LT[0].tip[1], LT[0].tip[2], JC);
      const a0 = TW * site, d = TW * (next - site), dd = d - TAU * Math.round(d / TAU), lean = -.66 * free * (1 - .25 * k);
      for (let e = 0; e < 3; e++) Jp[e] = lerp(JA[e], JC[e], k) + (e === 1 ? -.9 : e === 0 ? .4 : .5) * free * (1 + .8 * wave(e * 2.1 + 1, e * 1.3 + 4, 1.1 * t));
      adrift(a0 + dd * k + lean + .10 * free * wave(.4, 2.2, .9 * t), .16 * free * wave(2.1, .7, .8 * t), free * (.10 * wave(5.1, 3.3, .7 * t) + .12), Js, Jp, G);
    }
    if (idle > 0) { for (let e = 0; e < 3; e++) JF[e] = OURS.rest[e] + (e ? .5 : 1.2) * wave(e * 2 + 1, e + 5, .9 * t); adrift(-.62 + .22 * wave(.4, 2.2, .8 * t), .25 * wave(2.1, .7, .7 * t), -.18 + .2 * wave(5.1, 3.3, .6 * t), Js, JF, HF); between(G, HF, idle, Js, _h); G.set(_h); }
    for (let b = 0; b < 6; b++) comp(G, HB[b], HW[b]);
    at(HW[5], TIP[0], TIP[1], TIP[2], Jp);
    // what comes and goes, in the pocket's frame (the N part of the motor; its mouth looks at you): phosphate out through the cleft, ADP and ATP through the mouth
    { const T = HW[0], pi = step(.235, .36, p), ad = step(.31, .445, p), come = 1 - step(.375, .50, p), split = step(.70, .735, p), away = (g, L, C, dx, dy, dz, k, spin, size, tow) => { const e = k * k * (1.4 - .4 * k); POCK.set(T); POCK[4] = POCK[5] = POCK[6] = 0; turnX(spin * e, _g); _g[4] = _g[5] = _g[6] = 0; comp(_g, POCK, G7); at(T, C[0] + tow * TOW[0], C[1] + tow * TOW[1], C[2] + tow * TOW[2], V); G7[4] = V[0] + e * dx + .5 * k * wave(g + 1, 2, 1.3 * t); G7[5] = V[1] + e * dy + .5 * k * wave(g + 3, 1, 1.2 * t); G7[6] = V[2] + e * dz; putG(g, G7, O3, size * (1 + .75 * s01(3 * k))); };
      away(0, SM.adp, CA, -7, -9, 15, ad, 2.2, p < .445 ? 1 - .999 * step(.40, .445, p) : 0, 0); away(1, SM.pi, CP, -13, 5, 9, pi, 1.2, p < .36 ? 1 - .999 * step(.30, .36, p) : 0, 0);
      away(2, SM.adp, CA, -9, 7, 17, come, -2.6, step(.32, .365, p), 0); { const e = come * come * (1.4 - .4 * come); void e; } const tow = 1 - split; if (come > 0) { G7[4] = G7[5] = G7[6] = 0; const s = uGp.value[2].w; rot(G7, s * (CP[0] + TOW[0] - CA[0]), s * (CP[1] + TOW[1] - CA[1]), s * (CP[2] + TOW[2] - CA[2]), V); const P2 = uGp.value[2]; uGp.value[3].set(P2.x + V[0], P2.y + V[1], P2.z + V[2], s); uGq.value[3].copy(uGq.value[2]); } else away(3, SM.pi, CP, 0, 0, 0, 0, 0, p > .33 ? 1 : 0, tow); }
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

  // ==================================================== drawn back: rods, then stripes ==
  const uZoom = { value: new THREE.Vector4(0, 0, 0, 0) };   // (x: how far out along x molecules are drawn; y: how far the thin threads' grey has gone over to the stripe's light colour; z: the light on the rods; w: on the body)
  const BANDS = `
float hash1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
// the thread at x and row s (in rows of thick threads, 39 nm): colour and how its surface is turned in s; soft: how many rows a pixel spans
vec4 threads(float x, float s, float soft, float pale, out float ny, out float gap) {
  float X = abs(mod(x - ${MID}.0 + 1100.0, 2200.0) - 1100.0), px = max(fwidth(x), 0.5); float dark = 1.0 - smoothstep(800.0 - px, 800.0 + px, X), bare = 1.0 - smoothstep(70.0 - px, 90.0 + px, X), thinA = smoothstep(100.0 - px, 100.0 + px, X), zed = 1.0 - smoothstep(14.0, 22.0 + px, 1100.0 - X), mline = 1.0 - smoothstep(10.0, 20.0 + px, X);
  vec3 thickC = mix(vec3(${FX.lin('#94392f').map(v => v.toFixed(4)).join(',')}), vec3(${FX.lin('#74352f').map(v => v.toFixed(4)).join(',')}), bare), thinC = mix(vec3(${FX.lin('#8494a3').map(v => v.toFixed(4)).join(',')}), vec3(${FX.lin('#cd8f7e').map(v => v.toFixed(4)).join(',')}), pale);
  float f = fract(s) - 0.5, wT = mix(0.33, 0.22, bare) * dark, wt = 0.115, near = 1.0 - smoothstep(0.13, 0.34, soft);
  // one thick thread a row, the thin ones a third of a row to its sides
  float a = abs(f), inT = dark * (1.0 - smoothstep(wT - 0.5 * soft, wT + 0.5 * soft + 0.02, a)), g = a - 0.333, inA = thinA * (1.0 - smoothstep(wt - 0.5 * soft, wt + 0.5 * soft + 0.02, abs(g)));
  float mean = dark * 0.62; vec3 c = mix(thinC, thickC, inT); float cover = max(inT, inA); vec3 flatC = mix(thinC * mix(0.55, 1.0, thinA), thickC, dark * 0.86) ; flatC = mix(flatC, thinC * 0.42, zed * 0.85); flatC = mix(flatC, flatC * 0.72, mline); void_(mean);
  ny = near * mix(inA * clamp(g / wt, -1.0, 1.0) * sign(f), clamp(f / max(wT, 0.01), -1.0, 1.0), inT); gap = mix(1.0, mix(0.22, 1.0, cover), near);
  return vec4(mix(flatC, mix(c, thinC * 0.42, zed), near), 1.0);
}`.replace('void_(mean);', '');
  // the rods: whole threads, from where the molecules end (uZoom.x) outwards. iR: x from, x to, y, z; iR2: thick or thin, its chance number
  const rods = (() => {
    const N = 8, P = [], S = [], I = []; for (let i = 0; i < 6; i++) for (let j = 0; j < N; j++) { const a = TAU * j / N; P.push(i, Math.cos(a), Math.sin(a)); S.push(0, Math.cos(a), Math.sin(a)); if (i < 5) { const b = i * N + j, c = i * N + (j + 1) % N; I.push(b, c, b + N, c, c + N, b + N); } }
    const L = []; for (let b = 0; b < 2; b++) for (let a = -13; a <= 13; a++) { if ((a + b) % 2) continue; const [y, z] = thick(a, b), here = THICKS.some(k => Math.hypot(k.y - y, k.z - z) < 1); for (const s of [0, -1]) { const x0 = MID + SARC * s; if (s) L.push([x0 - 800, x0 + 800, y, z, 0]); else if (here) L.push([x0 - 800, -1, y, z, 0], [1, x0 + 800, y, z, 0]); else L.push([x0 - 800, x0 + 800, y, z, 0]); } for (const [dy, dz] of [[LAT / 2, -GAP], [-LAT / 2, -GAP], ...(b ? [] : [[LAT, 0], [-LAT, 0]])]) { const Y = y + dy, Z = z + dz + (b ? 0 : 0); if (dz && (a + b) % 2) continue; const is = THINS.some(k => Math.hypot(k.y - Y, k.z - Z) < 1); if (is) L.push([MID - SARC / 2, -1, Y, Z, 1], [1, MID - 100, Y, Z, 1]); else L.push([MID - SARC / 2, MID - 100, Y, Z, 1]); L.push([MID + 100, MID + SARC / 2, Y, Z, 1], [MID - SARC + 100, MID - SARC / 2, Y, Z, 1]); } }
    L.sort((p, q) => Math.abs(p[2] + LAT) - Math.abs(q[2] + LAT)); const n = L.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S, 3)); g.setIndex(I); g.instanceCount = n; g.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(0, 4))), 4)); g.setAttribute('iR2', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => [l[4], Math.floor(64 * R()) / 64])), 2));
    const m = FX.solid(set, { geo: g, rough: .74, wrap: .3, uniforms: Object.assign({ uZoom, uHaze, uRoot }, WRAPS), head: 'varying vec4 vR; uniform vec4 uZoom, uHaze, uRoot; uniform sampler2D uWrapA, uWrapB;\n#ifdef attribute\nattribute vec4 iR; attribute vec2 iR2;\n#endif\n', fhead: 'uniform vec3 uTint[3];\n' + BANDS,
      move: `{ float a = iR.x, b = iR.y, e = p.x; float back = fract(iR2.y * 23.0) * min(34.0, 0.6 * uZoom.x); if (abs(b) < 1.5) b = b < 0.0 ? back - uZoom.x : 0.0; if (abs(a) < 1.5) a = a > 0.0 ? max(uZoom.x - back, 0.0) - 0.5 : 0.0; // (two rings where the light ends, to its sides: a rod's far ends lie in the dark, and light is worked out at the rings)
        float mid = -uRoot.x / uRoot.w, wide = 2.7 / uRoot.w, lit = 0.85 / uRoot.w; bool past = a > mid + wide || b < mid - wide; a = max(a, mid - wide); b = min(b, mid + wide); float len = b - a, r = iR2.x < 0.5 ? 11.0 : 4.4, a1 = min(a + 14.0, a + 0.5 * len), b1 = max(b - 14.0, a + 0.5 * len), x = e < 0.5 ? a : e < 1.5 ? a1 : e < 2.5 ? clamp(mid - lit, a1, b1) : e < 3.5 ? clamp(mid + lit, a1, b1) : e < 4.5 ? b1 : b; bool inner = e < 0.5 ? iR.x > 0.5 && iR.x < 1.5 : iR.y > -1.5 && iR.y < -0.5; float k = e < 0.5 || e > 4.5 ? (inner ? mix(1.0, 0.25, smoothstep(0.0, 16.0, uZoom.x)) : 0.25) : 1.0; vR = vec4(x, iR2.x, iR2.y, atan(p.z, p.y)); p = vec3(x, iR.z + r * k * p.y, iR.w + r * k * p.z); n = normalize(vec3(e < 0.5 ? -0.6 : e > 4.5 ? 0.6 : 0.0, n.yz)); vBake.x = 0.5 + 0.5 * clamp(0.5 + 0.5 * n.z + 0.2 * n.y, 0.0, 1.0); vBake.y = clamp(0.35 + n.z + 0.5 * n.y, 0.1, 1.0); if (len < 1.0 || past) on = 0.0; if (uAR > 0.5) { float w = 1.25 / uRoot.w, c = -uRoot.x / uRoot.w; p.x = clamp(p.x, c - w, c + w); vR.x = p.x; if (abs(uRoot.y + uRoot.w * iR.z) > 1.1 || (iR.x > c + w && iR.x > 2.0) || (iR.y < c - w && iR.y < -2.0)) on = 0.0; } }`,
      last: '{ float l = length(eye); vec3 f = -eye / l; float d = dot(vP, f), s = length((vP - f * d) * vec3(0.92, 1.0, 0.92)); vOn = uA * uZoom.z * (uAR > 0.5 ? 1.0 : exp2(-pow(max(d - uHaze.x, 0.0) * uHaze.y, 1.25)) * (1.0 - smoothstep(uHaze.z, uHaze.w, s))); }',
      body: `{ float X = abs(vR.x - ${MID}.0), px = fwidth(vR.x), w = atan(m.n.z, m.n.y), id = floor(vR.z * 64.0 + 0.5) * 1.37; vec3 e1 = vec3(0.0, -m.n.z, m.n.y), n0 = m.n; bool fat = vR.y < 0.5;
        // the thick one: six heads a crown, crowns 14.3 nm apart and each turned on; the thin one: two strings of balls, and a knob every 39 nm
        vec2 g = fat ? vec2(7.15, 0.8976) : vec2(5.58, 3.1416), r2 = vec2(1.0, fat ? 12.5 : 4.4); float row = floor(vR.x / g.x), best = 9.0; vec2 to = vec2(0.0); float who = 0.0;
        for (int k = -1; k <= 1; k++) { float R0 = row + float(k), a0 = fat ? R0 * 0.349 : R0 * 0.48, c = (w - a0) / g.y, j = floor(c); for (int e = 0; e < 2; e++) { float J = j + float(e), h = hash1(R0 * 3.7 + J * 17.3 + id), h2 = hash1(R0 * 9.1 + J * 5.3 + id); vec2 at = vec2((R0 + 0.5 + (fat ? (h - 0.5) * 0.7 : 0.25 * (mod(J, 2.0) * 2.0 - 1.0))) * g.x, (J + 0.5 + (fat ? (h2 - 0.5) * 0.5 : 0.0)) * g.y + a0), d = (vec2(vR.x, w + 0.5 * g.y) - at) * r2; float l = length(d) * (fat ? 0.9 + 0.35 * h2 : 1.0); if (l < best) { best = l; to = d; who = h; } } }
        float R1 = fat ? 4.5 : 3.8, near = 1.0 - smoothstep(0.25 * g.x, 0.62 * g.x, px), bare = fat ? 1.0 - smoothstep(66.0, 86.0, X) : 0.0, u = clamp(best / R1, 0.0, 1.0), knob = (1.0 - bare) * near * (1.0 - smoothstep(0.92, 1.0, u));
        vec3 thinC = mix(vec3(${FX.lin('#64748a').map(v => v.toFixed(4)).join(',')}), vec3(${FX.lin('#cd8f7e').map(v => v.toFixed(4)).join(',')}), uZoom.y), headC = mix(vec3(${FX.lin('#a25a4c').map(v => v.toFixed(4)).join(',')}), who > 0.66 ? vec3(${FX.lin('#a5988a').map(v => v.toFixed(4)).join(',')}) : vec3(${FX.lin('#80636f').map(v => v.toFixed(4)).join(',')}), step(0.55, who) * 0.55) * (0.42 + 0.26 * fract(who * 5.7)), tailC = vec3(${FX.lin('#5f3532').map(v => v.toFixed(4)).join(',')}), meanC = mix(vec3(${FX.lin('#9c4b40').map(v => v.toFixed(4)).join(',')}), tailC * 1.4, bare);
        float full = fat ? step(0.30, fract(who * 7.31)) : 1.0; knob *= full; vec2 uv = vec2((vR.x + 20.5) / 43.0, (w + 3.1416) * 0.477465 + vR.z); vec4 ta = texture2D(uWrapA, uv), tb = texture2D(uWrapB, uv); vec3 backC = mix(mix(uTint[0], uTint[1], tb.x), uTint[2], tb.y) * tb.z * tb.z; vec2 tn = (ta.xy * 2.0 - 1.0) * (fat ? 1.0 - knob : 0.0);
        float cord = fat ? 0.0 : near * smoothstep(0.80, 0.93, cos(w - vR.x * 0.0866 + id)); vec3 thinNow = mix(thinC * mix(1.0, 0.80 + 0.26 * who, near), thinC * 0.45, cord);
        m.col = fat ? mix(meanC, mix(backC, headC, knob), near) : thinNow; m.col *= 0.84 + 0.2 * vR.z; m.n = normalize(n0 + near * (vec3(1.0, 0.0, 0.0) * tn.x + e1 * tn.y) + knob * u * 1.25 * (vec3(1.0, 0.0, 0.0) * to.x + e1 * to.y) / max(best, 0.2)); m.open *= mix(fat ? 0.8 : 1.0, fat ? mix(ta.w, 1.0 - 0.35 * u * u, knob) : 1.0 - 0.5 * u * u, near); m.sun *= mix(1.0, fat ? mix(smoothstep(0.12, 0.6, ta.w), 1.0, knob) : 1.0, near); }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; root.add(e); e.rows = L.map(l => Math.abs(l[2] + LAT)); return e;
  })();
  // the body: so many threads that they are a surface: a round bundle whose front lies where our threads lie, striped where thick threads and thin ones lie side by side
  const BR = ST.r, UE = ST.pitch / SARC, bodyG = (() => { const N = 96, L = 48, P = [], S = [], I = []; for (let i = 0; i <= L; i++) for (let j = 0; j < N; j++) { const u = 2 * j / N - 1, a = PI * (Math.sign(u) * Math.pow(Math.abs(u), 1.6)); P.push(2 * i / L - 1, a, 0); S.push(0, Math.sin(a), Math.cos(a)); if (i < L) { const b = i * N + j, c = i * N + (j + 1) % N; I.push(b, b + N, c, c, b + N, c + N); } } for (const e of [-1, 1]) { const o = P.length / 3; for (let j = 0; j <= N; j++) { P.push(e * .955, j < N ? TAU * j / N : 0, j < N ? 0 : 1); S.push(e, 0, 0); if (j < N) { const a = o + j, b = o + (j + 1) % N; I.push(o + N, e > 0 ? b : a, e > 0 ? a : b); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S, 3)); g.setIndex(I); return g; })();
  const uBody = { value: new THREE.Vector4(1, 1, 0, 0) }, body = (() => {   // (uBody: set units a nm; its half length, set units; its front's z, nm; -)
    const m = FX.solid(set, { geo: bodyG, rough: .72, wrap: .3, side: THREE.DoubleSide, uniforms: { uZoom, uBody, uHaze }, head: 'varying vec4 vR; uniform vec4 uZoom, uBody, uHaze;\n', fhead: BANDS,
      move: `{ float r = ${(BR / UE).toFixed(1)}, a = p.y, e = (1.0 - pow(abs(p.x), 14.0) * 0.12) * (1.0 - p.z); bool end = abs(n.x) > 0.5; vR = end ? vec4(r * e * sin(a), r * e * cos(a), 0.0, 5.0) : vec4(${MID}.0 + p.x * uBody.y / uBody.x, (a * r + ${LAT}.0) / ${ROW}.0 + 0.5, a, p.x); p = vec3(${MID}.0 + p.x * uBody.y / uBody.x, ${-LAT}.0 + r * e * sin(a), uBody.z - r + r * e * cos(a)); if (!end) n = vec3(0.0, sin(a), cos(a)); }`,
      last: `{ float s = length(vP.xy), l = length(eye), d = dot(vP, -eye / l) - ${ST.r.toFixed(2)}; vOn = uA * uZoom.w * (uAR > 0.5 ? 1.0 : exp2(-pow(max(-uBody.z * uBody.x - 0.05, 0.0) * 4.0, 1.25)) * (1.0 - smoothstep(1.7, 2.6, s))); }`,
      body: `if (vR.w > 2.0) {   // the bundle's ends: the strands seen end on
        vec2 q = vR.xy / 1050.0, c0 = floor(q); float one = 9.0, two = 9.0, who = 0.0; vec2 to = vec2(0.0); for (int k = 0; k < 9; k++) { vec2 c = c0 + vec2(float(k % 3) - 1.0, float(k / 3) - 1.0); float h = hash1(c.x * 7.1 + c.y * 31.7), h2 = hash1(c.x * 13.3 - c.y * 5.9); vec2 d = q - c - 0.5 - 0.32 * vec2(h - 0.5, h2 - 0.5); float l = length(d); if (l < one) { two = one; one = l; who = h; to = d; } else two = min(two, l); }
        float gap = smoothstep(0.03, 0.12, two - one); m.col = mix(vec3(0.050, 0.016, 0.016), vec3(${FX.lin('#94392f').map(v => v.toFixed(4)).join(',')}) * (0.55 + 0.35 * who), gap); m.n = normalize(m.n + vec3(0.0, to) * 0.7); m.open = 0.35 + 0.65 * gap; m.sun = gap;
      } else { if (uAR > 0.5 && (abs(vP.y) > 1.1 || abs(vP.x) > 1.25)) discard;
        float s = vR.y, soft = fwidth(s), bun0 = s * ${ROW}.0 / 1050.0, bun = bun0 + 0.16 * sin(bun0 * 2.3 + 0.7) + 0.035 * sin(vR.x * 0.0011 + bun0 * 1.9) * uZoom.y, bid = floor(bun), bf = fract(bun) - 0.5, bs = fwidth(bun), bn = 1.0 - smoothstep(0.25, 0.7, bs), open = smoothstep(0.12, 0.85, uZoom.y), ny, gap;
        if (abs(vR.w) > 1.0 - 0.045 * hash1(bid + 9.0) * uZoom.y) discard;   // (the strands end in steps)
        float sh = (hash1(bid) - 0.5) * 170.0 * uZoom.y, wav = 45.0 * sin(vR.x * 0.0011 + bid * 1.7) * uZoom.y; vec4 c = threads(vR.x + sh + wav, s, soft, uZoom.y, ny, gap);
        // grain along the threads, finer and then broader, so that a strand is never one flat colour
        float gx = vR.x / 21.5, fine = 1.0 - smoothstep(0.3, 1.2, fwidth(gx)), g2 = s * 0.31 + 0.35 * sin(vR.x * 0.0009 + s * 0.05), gs = 1.0 - smoothstep(0.3, 0.9, fwidth(g2)), gf = floor(g2), str = mix(hash1(gf + 0.5), hash1(gf + 1.5), smoothstep(0.1, 0.9, fract(g2))) - 0.5;
        m.col = c.rgb * (1.0 + fine * 0.34 * (mix(hash1(floor(gx) + 31.0 * floor(s * 3.0)), hash1(floor(gx) + 1.0 + 31.0 * floor(s * 3.0)), smoothstep(0.2, 0.8, fract(gx))) - 0.5)) * (0.94 + 0.12 * hash1(floor(s) + 7.0)) * (0.90 + 0.20 * hash1(bid + 3.0)) * (1.0 + 0.32 * str * gs * uZoom.y) * 0.72;
        // a lane between two strands: a row of mitochondria, one to a stripe or so, each its own length
        vec3 up = vec3(0.0, cos(vR.z), -sin(vR.z)), ax = vec3(1.0, 0.0, 0.0); float lane = floor(bun + 0.5), q = bun - lane, wid = (0.105 + 0.04 * sin(vR.x * 0.0017 + lane * 5.0) + 0.02 * sin(vR.x * 0.0041 + lane * 2.0)) * open * (0.7 + 0.6 * hash1(lane + 4.0)), k = 1.0 - smoothstep(wid - 0.012 - bs, wid + 0.012, abs(q)) * step(0.0, wid), mx = vR.x / 1500.0 + 7.0 * hash1(lane + 1.0), mi = floor(mx), mh = hash1(mi * 3.1 + lane * 7.7); vec2 d = vec2((fract(mx) - 0.5 - 0.10 * (mh - 0.5)) / (0.34 + 0.10 * mh), q / max(wid * (0.78 + 0.22 * fract(mh * 9.0)), 0.001)); float l = length(d), mt = 1.0 - smoothstep(0.88, 1.0, l); k *= bn * smoothstep(0.0, 0.02, open);
        float edge = smoothstep(0.30, 0.5 - wid * 0.6, abs(bf)) * bn * open; m.n = normalize(m.n + up * (ny * 0.8 + bf * 1.1 * bn * open * (1.0 - k)) * (1.0 - k) + (ax * d.x * abs(d.x) * 0.8 + up * d.y * 0.95) * mt);
        m.col = mix(m.col, mix(vec3(0.050, 0.016, 0.016) + m.col * 0.12, vec3(${FX.lin('#7d5146').map(v => v.toFixed(4)).join(',')}) * (0.75 + 0.5 * mh), mt), k); m.open = mix((0.35 + 0.65 * gap) * (1.0 - 0.30 * edge), mix(0.55, 1.0 - 0.45 * l * l, mt), k) * (0.62 + 0.38 * clamp(m.n.y * 0.5 + 0.8, 0.0, 1.0)); m.sun = mix(mix(0.5, 1.0, gap) * (1.0 - 0.3 * edge), 0.75 * mt, k); }` });
    const e = new THREE.Mesh(bodyG, m); e.frustumCulled = false; root.add(e); return e;
  })();

  uRod.value[0].set(0, 0, 4.3, 1); uRod.value[1].set(-LAT, 0, 8.2, 1);
  const MANY = .37, U2 = U1 * MANY, BACKTO = Math.log(U2 / UE); 
  function update(S, t) {
    const a = S.head_a === undefined ? 1 : S.head_a, all = clamp(S.head_all, 0, 1), away = clamp(S.head_all - 1, 0, 1), grown = s01(a), past = s01((away - .45) / .55), U = U1 * Math.exp(lerp(Math.log(TH.r / (4.6 * U1)), -.15, past) * (1 - grown) + Math.log(MANY) * s01(all) - BACKTO * away), wide = away > 0; uT.value = t;
    root.scale.setScalar(U); root.position.set(TH.at[0] * (1 - past) - UE * MID * past, lerp(lerp(TY, .16, s01(all)), UE * LAT, s01(away)), TH.at[2] * (1 - past) + ST.r * past * Math.exp(-.15 * (1 - grown))); uRoot.value.set(root.position.x, root.position.y, root.position.z, U);
    // how far to the sides there is light: as far as things are drawn
    uHaze.value.w = Math.min(1.4, 92 * (wide ? Math.max(U, .0155) : U)); uHaze.value.z = uHaze.value.w * .62; if (wide) { const k = s01(away * 5); uHaze.value.z = lerp(uHaze.value.z, 1.7, k); uHaze.value.w = lerp(uHaze.value.w, 2.6, k); }
    // molecules out to patch nm from the middle, rods beyond; then the bundle's front comes up through the rods
    const lu = Math.log(U / UE), patch = wide ? 104 * clamp((lu - Math.log(.0042 / UE)) / (BACKTO - Math.log(.0042 / UE)), 0, 1) : 104, mols = patch > 1; uPatch.value = wide ? patch : 1e4; uZoom.value.x = Math.max(patch, 0); uZoom.value.y = s01((Math.log(.0040 / UE) - lu) / 2.6); uZoom.value.z = wide ? s01((away - .02) * 11) : 0; uZoom.value.w = wide ? s01((Math.log(.0090 / UE) - lu) / 1.0) : 0;
    rods.visible = away > .02 && lu > Math.log(.00122 / UE); if (rods.visible) { let n = 0; const top = 1.9 / U; while (n < rods.rows.length && rods.rows[n] < top) n++; rods.geometry.instanceCount = n; } body.visible = wide && uZoom.value.w > 0; uBody.value.set(U, ST.half * (1 - .14 * past * (1 - grown)) + (1 - past) * (1.6 + MID * U), lerp(-70, 14, s01((Math.log(.0030 / UE) - lu) / .85)), 0);
    const fine = U > .0335; run(S.head_turns, t, all); at(HW[1], C0[0] + 6.4, C0[1] + 1.6, C0[2] + 1.5, V); const rp = root.position;
    ANCH.head[0] = rp.x + U * V[0]; ANCH.head[1] = rp.y + U * V[1]; ANCH.head[2] = rp.z + U * V[2]; ANCH.thin[0] = rp.x + U * 13; ANCH.thin[1] = rp.y + U * 5; ANCH.thin[2] = rp.z; ANCH.thick[0] = rp.x + U * 21; ANCH.thick[1] = rp.y - U * 21.5; ANCH.thick[2] = rp.z + U * 4;
    hero.visible = mols && fine; small.visible = mols && U > .0075;
    if (!mols) { actA.visible = actB.visible = cordA.visible = cordB.visible = neckA.visible = neckB.visible = neckC.visible = false; for (const e of RIGID) e.visible = false; for (const e of HEADS) e.visible = false; return; }
    // ---- the thin thread we watch: ten proteins fine, the rest of three lengths of 14 less so, further out in lengths of 14
    const x = state.x, w = state.w, seg = 14 * RISE, k0 = Math.round((-x + RISE * 13 * 0) / seg - .5), base = 14 * (k0 - 1), i0 = Math.round(-x / RISE) - NEAR / 2; uFil.value.set(0, 0, x, 0); uFil2.value.set(base, ((base - 13 * w) % 4096 + 4096) % 4096, 0, 0);
    // (the cords go with the thread itself, not with the numbers: which of the small numbers carries one shifts with every turn taken off)
    const cs = ((13 * w) % 14 + 14) % 14, c0 = Math.round((-x / RISE - cs) / 14 - .5) * 14 + cs;
    { let na = 0, nb = 0; const A = actA.geometry.attributes.iA, B = actB.geometry.attributes.iA; const L0 = fine ? 1 : 0; for (let i = c0 - 14 * L0; i < c0 + 14 + 14 * L0; i++) { if (Math.abs(x + RISE * i) > patch) continue; if (fine && i >= i0 && i < i0 + NEAR) A.array[na++] = i; else B.array[nb++] = i; } A.needsUpdate = B.needsUpdate = true; upto(actA, na); upto(actB, nb);
      let ca = 0, cb = 0; const C = cordA.geometry.attributes.iA, E = cordB.geometry.attributes.iA; for (let k = -L0; k <= L0; k++) for (let j = 0; j < 2; j++) if (fine && !k) C.array[ca++] = c0 + j; else E.array[cb++] = c0 + 14 * k + j; C.needsUpdate = E.needsUpdate = true; upto(cordA, ca); upto(cordB, cb); }
    // ---- what stands as it is
    for (const e of RIGID) e.n = 0; const far = Math.min(patch, uHaze.value.w / U) + 21, X = state.X, big = U / .0155, near = 42 * big * big, deep = lerp(.90, 1.22, clamp((U - .034) / .007, 0, 1));   // (near: how far from the middle, nm, a thread has its better shape; it draws in as they get smaller, so they change one by one)
    for (const f of THINS) { if (Math.abs(f.y) * U > uHaze.value.w || -f.z * U > deep) continue; const ours = f.f === 0, X1 = ours ? x + RISE * c0 : f.x + X, k1 = ours ? 0 : Math.round(-X1 / seg - .5); for (let k = -4; k <= 4; k++) { if (ours && Math.abs(k) <= (fine ? 1 : 0)) continue; const xx = X1 + seg * (k + k1); if (Math.abs(xx + seg / 2) > far) continue; lay((ours && Math.abs(k) < 2) || (Math.hypot(xx + 20, 1.6 * f.y, 1.6 * f.z) < near && -f.z * U < .62 && thrA.n < 26) || fine ? thrA : thrB, xx, ours ? TW * (c0 + 14 * k) : f.turn + TW * 14 * (k + k1), f.y, f.z, 1, .84 + .2 * ((f.y * .37 + 9) % 1), 1, ours ? 0 : -1); } }
    for (const k of THICKS) { if (Math.abs(k.y) * U > uHaze.value.w + 12 * U || -k.z * U > deep) continue; for (let n = -3; n <= 3; n++) { const xx = k.x + M.period * n; if (Math.abs(xx + 1) > far) continue; if (!k.lev && fine && Math.abs(n) < 2) for (let j = 0; j < 3; j++) lay(U > .038 && !n && j !== 1 ? backA : backB, xx, k.turn + j * TAU / 3, k.y, k.z, 1, 1, 0, 1); else lay(truA, xx, k.turn, k.y, k.z, 1, .8 + .3 * ((k.turn * 3.1) % 1), 0, k.lev ? -1 : 1); } }
    for (const e of RIGID) { for (const b of e.at) b.needsUpdate = true; upto(e, e.n); }
    // ---- the motors and their necks (over a room those of a thread further back come and go with it)
    const room3 = FX.u.uAR.value > .5;
    let ih = 0, il = 0, nb = 0, nc = 0; for (const e of HEADS) e.n = 0; const most = fine ? [3, 8, 12, 0] : [Math.round(3 * clamp((U - .021) / .008, 0, 1)), Math.round(clamp(10 * big, 0, 16)), Math.round(clamp(30 * big, 0, 60)), 130 - 2600 * Math.min(away, .028)], reach = uHaze.value.w / U + 4;
    for (let i = 0; i < MOLS.length; i++) {
      const m = MOLS[i]; if (Math.abs(m.x) > Math.min(reach, patch + 8) || Math.abs(m.rest[1]) * U > uHaze.value.w + .1 || -m.K.z * U > deep) continue;
      const seen = room3 ? 1 - step(.44, .66, -m.K.z * U) : 1; if (seen <= 0) continue; const wake = m.ours ? 1 : m.idle ? 0 : s01((all - m.w0) / .45), tone = m.ours ? lerp(.62, .72, all) : lerp(.44, .60, all) + .14 * (m.r[3] - .5);
      if (wake > 0) work(m, state.X, t, wake); const P = m.neck;
      if (m.ours) { for (let c = 0; c < 3; c++) JF[c] = Jp[c] + (c === 2 ? -1.6 : c === 0 ? .8 : 0); const S0 = LT[Math.round(2 + 2 * wave(1, 2, t))]; adrift(-2.0 + .14 * wave(3, 1, .8 * t), .5 + .16 * wave(2, 4, .7 * t), .35 + .16 * wave(1, 6, .9 * t), S0.tip, JF, FR); HO[1][0].set(FR); comp(FR, S0.lev, HO[1][1]); comp(FR, S0.end, HO[1][2]); }
      if ((il === 3 || fine && il === 2) && ih >= most[il]) continue; while (il < 3 && ih >= most[il]) { ih = 0; il++; }
      if (m.ours && !fine) { const e = HEADS[0]; setHead(e, e.n++, HW[2], HW[4], HW[5], 1, 1.06, 0); }
      for (let h = m.ours ? 1 : 0; h < 2; h++) { const B = wake > 0 ? HO[h] : m.fold[h], e = HEADS[il]; if (e.n < e.max) setHead(e, e.n++, B[0], B[1], B[2], seen, tone, m.r[h]); } ih++;
      if (m.ours) { for (let k = 0; k < 5; k++) for (let c = 0; c < 3; c++) NECK[k][c] = P[k][c] + (Jp[c] - P[0][c]) * F1[k]; setNeck(neckA, 0, NECK, 1, m.K, 1); for (let k = 0; k < 5; k++) NECK0[k].set(NECK[k]); }
      else { let Q = P; if (wake > 0) { for (let k = 0; k < 5; k++) for (let c = 0; c < 3; c++) NECK[k][c] = P[k][c] + (JF[c] - P[0][c]) * F1[k]; Q = NECK; } if (m.ki === 0 && nb < (fine ? 20 : 8)) setNeck(neckB, nb++, Q, seen, m.K, tone); else if (!fine && nc < neckC.max && m.K.z > -23) setNeck(neckC, nc++, Q, seen, m.K, tone); }
    }
    for (const e of HEADS) { upto(e, e.n); if (e.n) for (const b of e.at) b.needsUpdate = true; } upto(neckA, fine ? 1 : 0); if (!fine) setNeck(neckB, nb++, NECK0, 1, OURS.K, 1); upto(neckB, nb); upto(neckC, nc); for (const e of [neckA, neckB, neckC]) for (const b of e.at) b.needsUpdate = true;
    // ---- ATP adrift among them: each on its own slow way round
    for (let k = 0; k < FREE; k++) { const g = 4 + 2 * k, h = k * 2.399, s = .16 + .05 * Math.sin(h * 3), px = 26 * Math.sin(h * 5.1 + s * t * .7) + 7 * Math.sin(t * .9 * s + h), py = -9 + 13 * Math.sin(h * 2.3 + s * t) + (k % 3 === 0 ? 18 : 0), pz = -9 + 13 * Math.cos(h * 1.7 + s * t * 1.1); turnX(h + t * .7, HA); _g[0] = _g[1] = 0; _g[2] = Math.sin(.35 * t + h); _g[3] = Math.cos(.35 * t + h); _g[4] = _g[5] = _g[6] = 0; HA[4] = HA[5] = HA[6] = 0; comp(HA, _g, G7); uGp.value[g].set(px, py, pz, 1.45); uGq.value[g].set(G7[0], G7[1], G7[2], G7[3]); rot(G7, 1.45 * (CP[0] + TOW[0] - CA[0]), 1.45 * (CP[1] + TOW[1] - CA[1]), 1.45 * (CP[2] + TOW[2] - CA[2]), V); uGp.value[g + 1].set(px + V[0], py + V[1], pz + V[2], 1.45); uGq.value[g + 1].copy(uGq.value[g]); }
  }
  return Object.assign(set, {
    params: { head_turns: 0, head_all: 0 }, mood: { top: '#0c1622', low: '#070b12', pool: '#23415c', size: .85, up: .06 }, update,
    cam: { default: TH.view, one: TH.view, near: [-12, 6, 2.1, 0, 0.0, 0], many: [10, 10, 2.7, 0, 0, 0], back: ST.view },
    anchors: { head: () => ANCH.head, thin: () => ANCH.thin, thick: () => ANCH.thick },
    labels: [{ text: () => [T('lbl.head'), ''], at: 'head', alpha: S => 1 - s01(5 * S.head_all) }, { text: () => [T('lbl.thin'), ''], at: 'thin', alpha: S => 1 - s01(5 * S.head_all), minor: true }, { text: () => [T('lbl.thick'), ''], at: 'thick', alpha: S => 1 - s01(5 * S.head_all), minor: true }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['one', T('ctl.head.one')], ['near', T('ctl.head.near')], ['back', T('ctl.head.back')]] }, { key: 'pace', label: T('ctl.head.pace'), options: [['slow', T('ctl.head.slow')], ['quick', T('ctl.head.quick')], ['still', T('ctl.head.still')]] }],
    explore(c) { return { head_turns: c.pace === 'still' ? 0.1 : c.t * (c.pace === 'quick' ? 0.8 : 0.22), head_all: c.view === 'back' ? 1 : 0 }; },
  });
};
SETS.head.fit = { near: [0, 0, 0.25, 0.17, 0, 0], many: [0, 0, 0.1, 0, 0, 0] };
SETS.head.narrow = { one: 1.3, near: 1.35, many: 1.15 };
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
  let job = null, pic = null; const atoms = ms => { if (pic) return pic; job = job || atomsOf(); const t0 = performance.now(); while (performance.now() - t0 < ms) { const r = job.next(); if (r.done) { pic = r.value; job = null; return pic; } } return null; };
  SETS.head.atoms = () => { let r; while (!(r = atoms(50))); return r; };
  SETS.head.deep = () => MODELS.meta('head').atlas.size[2] + TILE + 2; SETS.head.tile = () => new THREE.Vector4(1, 1, MODELS.meta('head').atlas.size[2] + 1, TILE);
  SETS.head.prep = ms => MODELS.prep('head', ms) && !!atoms(Math.max(4, ms || 8));
}
