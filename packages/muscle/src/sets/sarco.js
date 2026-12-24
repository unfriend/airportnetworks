// The inside of a muscle fibre, down to the threads that pull (data/sarco.bin, src/models/sarco.mjs; what is measured and what is drawn: src/notes/sarco.md).
// sarco_in 0: the fibre the gap chapter leaves; to 1 we go along it to its end: its skin rolls back like a sleeve and its strands part, every one striped, each with the outline it has in a real micrograph;
// to 1.5 the middle one comes near; to 2 one repeat of its stripes stands before us, its lace drawn aside like a curtain: the engine. All of it is one model in micrometres (root), and one long zoom.
// sarco_near (0 to 1): to one thin thread, where the next scene takes over (MUSCLE_DATA.join.thread). The threads, heads and springs are flat pieces that face you and work out in each pixel what is round.
// In the engine the threads are drawn FT times as thick as they are, and so FT * FT times fewer, on the same lattice; how long they are, and how far they slide, is to scale.
SETS.sarco = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('sarco'), D = MUSCLE_DATA, J = D.join, C = D.colours, FB = J.fibre, TH = J.thread, M = MODELS.meta('sarco'), fx = FX.of(set), PI = Math.PI, TAU = 2 * PI, D2R = PI / 180, R = K.rng(23);
  const A = n => MODELS.arr('sarco', n), s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, seg = (a, b, x) => s01((x - a) / (b - a)), f = v => Number(v).toFixed(5), u1 = v => ({ value: v }), v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) }), col = h => `vec3(${FX.lin(h).map(f).join(', ')})`;
  const root = new THREE.Group(), fib = new THREE.Group(); set.group.add(root); root.add(fib);
  const { S0, SA, thick: LA, thin: LT, tri: TX, bare: BARE } = M, AT = M.at, FAT = 1.2, SEC = A('sec').map((v, i) => (i % 4 < 2 ? v * FAT : v)), RP = A('ropes'), NR = RP.length / 20;
  // FT: see above. FAT: our strand is drawn that much thicker than the one it was measured on (0.99 micrometres across; they go up to 2). SR, SP: the engine at rest and pulled together. FREE: how far the strands stand out of the fibre at the most; SLIDE: from there to our engine's middle along its strand; FAR: to the strand's end
  const FT = 3, LAT = M.a * FT, CROWN = M.crown * FT * 1.5, SR = 2.7, SP = 2.05, FREE = 13, SLIDE = 8.45, FAR = 5.75, DISC = .09;
  const secAt = s => { const x = (((s % 1) + 1) % 1) * 64, i = Math.floor(x), k = x - i, q = j => SEC[4 * i + j] + (SEC[4 * ((i + 1) % 64) + j] - SEC[4 * i + j]) * k; return [q(0), q(1), q(2), q(3)]; };
  const reach = (y, z, dy, dz) => { let far = 0; for (let i = 0, j = 63; i < 64; j = i++) { const ay = SEC[4 * j] - y, az = SEC[4 * j + 1] - z, ey = SEC[4 * i] - SEC[4 * j], ez = SEC[4 * i + 1] - SEC[4 * j + 1], den = dy * ez - dz * ey; if (Math.abs(den) < 1e-9) continue; const t = (ay * ez - az * ey) / den, u = (ay * dz - az * dy) / den; if (t > 0 && u >= 0 && u <= 1) far = Math.max(far, t); } return far; };   // (from a place in the strand to its outline, that way)
  const inside = (y, z) => { let c = false; for (let i = 0, j = 63; i < 64; j = i++) { const y1 = SEC[4 * i], z1 = SEC[4 * i + 1], y2 = SEC[4 * j], z2 = SEC[4 * j + 1]; if ((z1 > z) !== (z2 > z) && y < (y2 - y1) * (z - z1) / (z2 - z1) + y1) c = !c; } return c; };

  // ============================================================ what the shaders share ==
  // uG: x the sarcomere's length now, y how much wider all of it is, z how far the lace is drawn aside, w how far the strands have parted
  // uN: how big the heads and the titin, the thick threads, the thin ones still are (they give way to the next scene's); w how far the other strands have drawn back
  // uH: haze: how far behind the middle it begins, how fast; how far to either side it begins, how fast. uW: heads awake, gold, one thick thread and its two thin ones before the rest, time
  // uL: the light on the discs, the thick threads, the thin ones, the strand's surface. uM: where a light runs along the strands, how strong; which repeat of our strand is lit, how strong. uT2: the signal's way in, the light on the other strands
  const FRONT = .222, HALF = .245, uKey = v3(...FX.KEY), U = { uKey, uG: v4(S0, 1, 0, 0), uN: v4(1, 1, 1, 0), uH: v4(9, 0, 9, 0), uW: v4(0, 0, 0, 0), uE: v4(0, 0, 0, 0), uL: v4(1, 1, 1, 1), uM: v4(-9, 0, -9, 0), uT2: v4(-1, 1, 0, 0), uAp: v4(0, 0, 0, 0),
    uSec: { value: Array.from({ length: 64 }, (_, i) => new THREE.Vector4(...SEC.subarray(4 * i, 4 * i + 4))) }, uFace: { value: MODELS.tex('sarco', 'face') }, uBare: { value: MODELS.tex('sarco', 'bare', { repeat: true }) }, uLean: { value: MODELS.tex('sarco', 'lean', { repeat: true }) }, uNet: { value: MODELS.tex('sarco', 'net', { repeat: true }) }, uRope: { value: SETS.sarco.rope() } };
  const HEAD = `
uniform vec4 uG, uH, uW, uE, uN, uL, uM, uT2, uAp; const float S0 = ${f(S0)}, LA = ${f(LA)}, LT = ${f(LT)};
float hash1(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise2(vec2 p) { vec2 i = floor(p), g = p - i; g = g * g * (3.0 - 2.0 * g); return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), g.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), g.x), g.y); }
#ifdef attribute
uniform vec4 uSec[64];
// how much of the light reaches the eye from P: lost behind the middle, and to both sides
float haze(vec3 P, vec3 eye) { float h = max(-dot(P, normalize(eye)) - uH.x, 0.0) * uH.y, l = max(abs(P.x) - uH.z, 0.0) * uH.w; return exp2(-h * sqrt(h) - l * sqrt(l)); }
// a place along the strand at rest (S0 from repeat to repeat, a dark band's middle at 0) -> now: the dark band keeps its length, the light one gives way
float along(float X) { float k = floor(X / S0 + 0.5), u = X - S0 * k, a = abs(u); return k * uG.x + sign(u) * (min(a, LA) + max(a - LA, 0.0) * (uG.x * 0.5 - LA) / ${f(S0 / 2 - LA)}); }
// the strand's outline: s once round it, from the line the lace opens along (towards you, a little up); place, way out
vec4 section(float s) { float x = fract(s + ${f(FRONT)}) * 64.0, i = floor(x); int a = int(i), b = a == 63 ? 0 : a + 1; return mix(uSec[a], uSec[b], x - i); }
// a strand's own relief: a ridge at the Z line, a waist on either side of it
float swell(float X) { float u = abs(X - S0 * floor(X / S0 + 0.5)), z = S0 * 0.5 - u; return 1.0 + 0.035 * exp(-z * z * 260.0) - 0.050 * smoothstep(LA - 0.05, LA + 0.18, u) * (1.0 - exp(-z * z * 60.0)); }
#endif
`, HAZED = 'vOn = uA * haze(vP, eye);';
  const own = (o, more) => Object.assign({}, o, { uniforms: Object.assign({}, U, o.uniforms), head: HEAD + (o.head || ''), last: (o.last || '') + (o.soft || HAZED) });
  const add = (g, o, to) => { const m = FX.solid(set, own(Object.assign({ geo: g }, o))), e = new THREE.Mesh(g, m); e.frustumCulled = false; (to || root).add(e); return e; };
  const ball = new THREE.Sphere(new THREE.Vector3(), 1e4), plain = (P, N, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.boundingSphere = ball; return g; };
  const copies = (g0, n, attrs) => { const g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.instanceCount = n; for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(attrs[k], attrs[k].length / n)); g.boundingSphere = ball; return g; };
  const cols = (L, at, w) => { const a = new Float32Array(L.length * w); L.forEach((e, i) => { for (let k = 0; k < w; k++) a[w * i + k] = e[at + k]; }); return a; };
  const lit = (L, n) => { const o = {}; for (let k = 0; k < n; k++) o['i' + 'ABCDEFG'[k]] = cols(L, 4 * k, 4); return o; }, IN = n => `
#ifdef attribute
attribute vec4 ${'ABCDEFG'.slice(0, n).split('').map(c => 'i' + c).join(', ')};
#endif
`;
  // a grid of points (rows along, n + 1 round), closed into triangles: P(j, i) its three numbers
  const grid = (rows, n, P) => { const p = [], q = [], I = []; for (let j = 0; j < rows; j++) for (let i = 0; i <= n; i++) { p.push(...P(j, i)); q.push(0, 0, 1); if (j && i) { const a = j * (n + 1) + i; I.push(a - n - 2, a - n - 1, a - 1, a - n - 1, a, a - 1); } } return plain(p, q, I); };
  // a mesh of src/models/sarco.mjs: places in 16 bits, normals in 8, [rough, metal, open, sun], aM: four numbers more
  const mesh = (n, index = n) => { const g = new THREE.BufferGeometry(), a = (k, x, w) => g.setAttribute(k, new THREE.BufferAttribute(x, 4, w)); a('position', A(n + '_p'), true); a('normal', A(n + '_n'), true); a('aMat', A(n + '_b'), true); g.setIndex(new THREE.BufferAttribute(A(index + '_i'), 1)); let more = null; try { more = A(n + '_m'); } catch (e) { more = null; } if (more) a('aM', more, false); g.boundingSphere = ball; g.name = 'sarco/' + n; return g; };

  // ================================================================ the skin ==
  // the gap chapter's own: the picture its sets/gap.js makes (SETS.gap.skin: stripes, fine lines, the mouths of the tubes), read and lit as there, so that nothing is seen of the change; its end is rolled back
  // like a sleeve (uE.x: where it is). uE.y: how far behind its place it is drawn, on the line from the eye (micrometres): behind all of the gap chapter's fibre until this set is mostly there, then before it
  const tile = SETS.gap && SETS.gap.skin ? SETS.gap.skin() : (() => { const t = new THREE.DataTexture(new Uint8Array([150, 50, 128, 40]), 1, 1); t.needsUpdate = true; return t; })();   // (one flat colour where that is not there)
  U.uSk = v4(.5, .38, 0, 0);
  const gS = mesh('skin'), skin = add(gS, { col: '#5b241b', rough: .46, coat: .70, side: THREE.DoubleSide, uniforms: { uTile: { value: tile } },
    head: `
varying vec3 vO, vK; varying vec4 vSk; uniform vec4 uSk;
#ifdef attribute
attribute vec4 aM;
#else
uniform sampler2D uTile;
#endif
`, move: `p *= ${f(M.box.skin)}; n = normalize(n); { float th = aM.y * 0.001, r = length(p.yz), t = aM.x * 0.001, e = uE.x + 0.55 * sin(th * 2.0 + 1.0) + 0.30 * sin(th * 5.0) + 0.14 * sin(th * 11.0 + 2.0); vec2 o = p.yz / r;
    if (t >= 0.0) { float g = t * 4.4, q = 0.20 + 0.05 * sin(th * 7.0); p.x = e + q * sin(g); r += q * (1.0 - cos(g)); n = vec3(-sin(g) , o * -cos(g)) * -1.0; } else p.x = min(p.x, e);
    p.yz = o * r; vK = vec3(t, e - p.x, aM.z * 0.001); vO = vec3(p.x + ${f(M.gx)}, p.yz); vec2 q = vec2(vO.x, (th > 3.14159265 ? th - 6.2831853 : th) * 8.0); vSk = vec4(q.x / 19.2, th * 8.0 / 12.5663706, 0.42 * (noise2(vec2(q.x * 0.25, q.y * 0.55)) - 0.5), noise2(vec2(q.x * 0.55, q.y * 0.9)) - 0.5); }`,
    last: 'vP += normalize(vP - eye) * (uE.y * length(W[1].xyz)); ',
    body: `
  if (!gl_FrontFacing) { if (vK.x >= 0.0) { m.col = ${col('#8a5347')}; m.coat *= 0.12; m.rough = 0.6; m.open *= 0.85; } else { m.col *= 0.42; m.coat *= 0.3; m.sun *= 0.4; m.open *= 0.6; } }
  else { vec4 s = texture(uTile, vSk.xy, uSk.x); m.coat *= s.a; m.col *= s.r * 1.6 * (1.0 + 0.30 * vSk.w); m.col = mix(m.col, ${col('#8d7387')} * 0.5, uSk.z * smoothstep(0.05, 0.5, vK.z)); m.n = normalize(m.n + normalize(vec3(0.0, -vO.z, vO.y)) * ((s.b - 0.5) * 0.9 * uSk.y + vSk.z)); }
  { float lip = (1.0 - smoothstep(0.0, 0.5, vK.y)) * smoothstep(0.0, -1.0, uE.x); m.col = mix(m.col, ${col("#a86a58")}, 0.65 * lip); } m.sun *= uT2.y; m.open *= uT2.y;` }, fib);
  skin.position.x = FREE;

  // ============================================================== the bundle ==
  // the fibre's inside where the strands leave it: real outlines; the cut faces wear the micrograph they were taken from; the outer strands go on under the skin. It may fill a headset's view, so that nothing is worked
  // out in a pixel that a picture can hold. The faces: the picture times one number, its light times one colour, and a colour of its own, all three from the corners
  const gB = mesh('bundle'), bundle = add(gB, { rough: .60, wrap: .12, col: '#ffffff', grain: { tile: 5, scale: 2.2, bump: .36, col: .14, rough: .25 }, head: `varying vec3 vO, vX, vY; varying vec4 vF;
#ifndef attribute
uniform sampler2D uFace;
#else
attribute vec4 aM;
#endif
`, move: `p *= ${f(M.box.bundle)}; n = normalize(n); vO = p; { float kd = aM.z * 0.001, sd = aM.w * 0.001; vF = vec4(vec2(p.z / 0.016 + ${f(M.pic[1])}, p.y / 0.016 + ${f(M.pic[2])}) / 1120.0, 0.0, 1.0); vX = vec3(0.0); vY = vec3(0.0);
    if (kd < 1.5) { vF.z = 0.62 * (0.86 + 0.28 * sd); vBake.x *= 0.85; } else if (kd < 2.5) vY = ${col('#4c2f3a')}; else if (kd < 3.5) vF.z = 0.9; else if (kd < 4.5) vY = ${col('#524058')}; else if (kd < 5.5) { vF.z = 0.40; vY = ${col('#4a3853')} * 0.35; } else { vF.z = 0.6; vF.w = 0.0; vBake.x *= 0.5; }
    { float q = length(p.yz - vec2(${f(AT[0])}, ${f(AT[1])})); vBake.xy *= uT2.y * mix(1.0, 0.45 + 0.055 * q, uG.w); } }`,
    body: `vec3 pic = texture2D(uFace, vF.xy).rgb; pic *= pic; m.col = (pic * vF.z + vX * dot(pic, vec3(0.333)) + vY * (0.6 + 0.8 * g.z)) * (0.93 + 0.14 * g.z); { float e = dot(m.n, normalize(vV)); m.rough = mix(1.0, m.rough, smoothstep(0.30, 0.75, e)); m.col *= 1.0 + 1.6 * smoothstep(0.65, 0.15, e); }` }, fib);
  // what a strand's surface looks like (two reads of a picture; w: how light this strand is, X in repeats, v round it)
  const BARE_ = `
#ifndef attribute
uniform sampler2D uBare, uLean, uNet, uFace;
void strandIs(inout Mat m, vec2 uv, float tone, vec3 T, vec3 S) { vec3 b = texture2D(uBare, uv).rgb, l = texture2D(uLean, uv).rgb; m.col = b * b * tone; vec2 e = (l.rg - 0.5) * 1.6; m.n = normalize(m.n + T * e.x + S * e.y); m.open *= 0.45 + 0.55 * l.b; m.rough += 0.18 * (0.5 - l.b); }
#endif
`;
  const strands = add(mesh('bundle', 'strands'), { rough: .44, wrap: .12, col: '#ffffff', head: `varying vec4 vM; varying vec3 vT;
#ifdef attribute
attribute vec4 aM;
#endif
` + BARE_, move: `p *= ${f(M.box.bundle)}; n = normalize(n); { vec4 q = aM * 0.001; vM = vec4((p.x - q.y + 1.95) / S0 + 0.5, (q.x + q.w * 3.0) / ${f(M.round * FAT)}, 0.80 + 0.40 * q.w, 0.0); vT = normalize(cross(n, vec3(1.0, 0.0, 0.0))); vBake.xy *= uT2.y; }`,
    body: `strandIs(m, vM.xy, vM.z, vec3(1.0, 0.0, 0.0), vT);` }, fib);

  // on the sides: mitochondria in the grooves, nuclei flat on top of the strands
  const bean = (a, b) => { const P = [], I = []; for (let j = 0; j <= b; j++) for (let i = 0; i < a; i++) { const v = PI * j / b, w = TAU * i / a; P.push(Math.cos(v), Math.sin(v) * Math.cos(w), Math.sin(v) * Math.sin(w)); } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const p = j * a + i, q = j * a + (i + 1) % a; if (j) I.push(p, p + a, q); if (j < b - 1) I.push(q, p + a, q + a); } return plain(P, P, I); };
  const SD = A('side'), ns = SD.length / 8, nn = M.nuclei.length, OUTR = a => { const n = M.outline.length; let u = a / TAU * n; u = ((u % n) + n) % n; const i = Math.floor(u); return lerp(M.outline[i], M.outline[(i + 1) % n], u - i); };
  let beans, nuclei; { const a = new Float32Array(4 * ns), b = new Float32Array(4 * ns); for (let i = 0; i < ns; i++) { const e = 8 * i, r = OUTR(SD[e + 2]) - SD[e + 3]; a.set([-.65 - S0 * SD[e] + SD[e + 1], r, SD[e + 2], SD[e + 7]], 4 * i); b.set([SD[e + 4], SD[e + 5], SD[e + 6], R()], 4 * i); }
    const c = new Float32Array(4 * nn), d = new Float32Array(4 * nn); M.nuclei.forEach((q, i) => { c.set([q[0], Math.min(OUTR(q[1] - .13), OUTR(q[1]), OUTR(q[1] + .13)) - .38, q[1], PI / 2], 4 * i); d.set([q[2], q[4], q[3], 2 + i], 4 * i); });
    const LUMP = { rough: .46, wrap: .3, grain: { tile: 5, scale: 3, bump: .35, col: .2, rough: .2 }, head: `varying vec4 vM; varying vec3 vO;
#ifdef attribute
attribute vec4 iB, iC;
#endif
`, move: `{ vec3 a = vec3(p.x * iC.x, p.y * iC.y, p.z * iC.z), e = n / iC.xyz; a.y += -0.10 * a.x * a.x / 8.0 * (1.0 - step(1.5, iC.w)); if (iC.w < 1.5) { a.yz *= 1.0 + 0.16 * sin(p.x * 5.0 + iC.w * 40.0); a.z += 0.35 * iC.z * sin(p.x * 2.6 + iC.w * 31.0); }
    float c = cos(iB.w), s = sin(iB.w); vec3 q1 = vec3(s * a.x - c * a.z, a.y, c * a.x + s * a.z), n1 = vec3(s * e.x - c * e.z, e.y, c * e.x + s * e.z);   // (x along the fibre, y outwards, z round it)
    float th = iB.z + q1.z / iB.y, ct = cos(th), st = sin(th); p = vec3(iB.x + q1.x, vec2(ct, st) * (iB.y + q1.y)); n = normalize(vec3(n1.x, vec2(ct, st) * n1.y + vec2(-st, ct) * n1.z)); vO = p; vM = vec4(iC.w, clamp(n1.y / length(n1) * 0.5 + 0.5, 0.0, 1.0), 0.0, 0.0); vBake.x = mix(0.25, 1.0, vM.y) * uT2.y; vBake.y = mix(0.35, 1.0, vM.y) * uT2.y; }`,
      body: `if (vM.x > 1.5) { vec2 w = vec2(vO.x, atan(vO.z, vO.y) * 8.0); float c = texture(uGrain, vec3(w * 0.11, 5.0)).z * 0.7 + 0.3 * g.z; m.col = mix(${col('#3a2a40')}, ${col('#66526d')}, smoothstep(0.34, 0.66, c)); } else m.col = mix(${col('#50303c')}, ${col('#7b525f')}, fract(vM.x * 7.0)) * (0.80 + 0.4 * g.z);` }; beans = add(copies(bean(6, 4), ns, { iB: a, iC: b }), LUMP, fib); nuclei = add(copies(bean(18, 12), nn, { iB: c, iC: d }), LUMP, fib); }

  // =============================================================== the ropes ==
  // every other strand of the cut goes on out of it as a rope of its own length: straight and close together while the skin holds them (uG.w 0), then bent away from ours, each its own way, some frayed at their ends.
  // iA: where it leaves the fibre, how long, chance; iB: which way it bends, how far (radians), where that begins, how far its stripes lag; iC: a second bend: which way, how far, from where, how thick the whole is; iD: its mean radius, its place in
  // the strand it is a part of, how deep it lay; iE, iF, iG: its outline's waves
  const OUTL = `
#ifdef attribute
// a rope's way out: s along it now (from the face it leaves), its frame: T on, N the way it bends, B across
vec3 way(vec4 a, vec4 b, vec4 c, float s, float len, out vec3 T, out vec3 N, out vec3 B) {
  float th = b.y * uG.w, u = max(s - b.z, 0.0), L = max(len - b.z, 0.5), q = u / L; vec2 d = vec2(cos(b.x), sin(b.x));
  float an = th * q, k = th / L, x = s, y = 0.0; if (abs(th) > 1e-3) { x = min(s, b.z) + sin(an) / k; y = (1.0 - cos(an)) / k; }
  T = vec3(cos(an), d * sin(an)); N = vec3(-sin(an), d * cos(an)); B = vec3(0.0, -d.y, d.x);
  vec2 e = vec2(cos(c.x), sin(c.x)); float v = max(s - c.z, 0.0), w = c.y * v * v * uG.w, dw = 2.0 * c.y * v * uG.w, h = a.w * 40.0, wob = 0.16 * uG.w * smoothstep(0.0, 3.0, s), ph = 0.35 * uW.w;
  vec2 o = e * w + wob * vec2(sin(s * 0.75 + h) + 0.3 * sin(ph + h), cos(s * 0.62 + h * 1.7) + 0.3 * sin(ph * 0.8 + h * 2.0)), t = e * dw + wob * vec2(0.75 * cos(s * 0.75 + h), -0.62 * sin(s * 0.62 + h * 1.7));
  vec3 P = vec3(x, a.xy * uG.y + d * y) + N * o.x + B * o.y; T = normalize(T + N * t.x + B * t.y); N = normalize(N - T * dot(N, T)); B = cross(T, N); return P;
}
#endif
`;
  const ropeL = [], few = []; {   // few: the near ones, with more corners
    const r = K.rng(41);
    for (let i = 1; i < NR; i++) {
      const e = 20 * i, y = RP[e], z = RP[e + 1], dy = y - AT[0], dz = z - AT[1], W = Array.from({ length: 12 }, (_, k) => RP[e + 8 + k]), seed = r(), q1 = r(), q2 = r(), q3 = r(), q4 = r();
      if (y > 1.6 + 1.6 * Math.sin(z * .55 + 1.0) + 1.3 * (q1 - .5)) continue;   // (the upper part is cut off clean: there one looks at the micrograph)
      // away from ours; those that would stand between it and us bend down, or up, out of the way; all of them hang a little
      const front = seg(.2, 1.4, dz) * (1 - seg(1.6 + .5 * dz, 3.6 + .5 * dz, Math.abs(dy))), up = dy > 1.1 ? 1 : -1, d = Math.hypot(dy, dz) || 1, py = dy / d * (.10 + .045 * d) - .07 + front * up * (.75 + .5 * q2), pz = dz / d * (.10 + .050 * d) + .10 * (q3 - .5) - front * .05, be = Math.atan2(pz, py + .16 * (q2 - .5)), th = Math.hypot(py, pz) * (.8 + .5 * q4);
      const len = front > .4 ? 5.5 + 3.5 * q1 : 7 + 6.2 * Math.pow(q1, .8), fray = q3 < .24 && len > 6, near = (dz > -.6 && RP[e + 4] < 3.2 || dz > 1.4) && (dy < 3 || front > .3);
      const row = (L, a2, amt, from, size, oa, ob, sd) => (near ? few : ropeL).push([y, z, L, sd, be, th, .5 + 1.4 * q2, RP[e + 3], a2, amt, from, size, RP[e + 2], oa, ob, RP[e + 4], ...W]);
      if (!fray && len > 5 && r() < .42) { const m = r(), at = be + (r() - .5) * 2.2, o = RP[e + 2] * .98 + .13, st = 1.2 + (len - 4.6) * r(); ropeL.push([y, z, len, seed, be, th, .5 + 1.4 * q2, st, q4 * TAU, .014 * q2, 1.5, 1, .135 + .06 * m, o * Math.cos(at), o * Math.sin(at), -1 - RP[e + 4], 1.6 + 1.7 * m, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); }
      if (!fray) row(len, q4 * TAU, .014 * q2, 1.5, .97, 0, 0, seed); else { const cut = len * (.50 + .14 * q4), n = 3 + Math.floor(3 * q2); row(cut, 0, 0, 2, .97, 0, 0, seed); for (let k = 0; k < n; k++) { const a = k / n * TAU + q4, o = RP[e + 2] * .50; row(len * (.80 + .35 * r()), a + .5 * r(), .015 + .05 * r(), cut - 1.1, .40 + .12 * r(), o * Math.cos(a), o * Math.sin(a), r()); } }
    }
  }
  const ropeGrid = (NS, n) => { const rows = []; for (let k = 0; k <= n; k++) rows.push([k / n, 0]); rows.push([1.1, 0], [1.2, 0], [99, 1], [99, 2]); return grid(rows.length, NS, (j, i) => [rows[j][0], rows[j][1], i / NS]); };
  // others of its kind beyond it while we stand at the engine: dark and soft, so that it does not hang in nothing (not in a room of one's own: there the room is what is beyond). iA: where, how thick, chance (their stripes stand in line with ours, all but a hair)
  const farL = []; for (let k = 0; k < 11; k++) farL.push([(k - 5) * .92 + .25 * Math.sin(k * 5.1), -4.2 - 1.3 * Math.sin(k * 2.3), .50 + .10 * Math.sin(k * 3.7), (k * .37) % 1]);
  const far = add(copies(grid(2, 12, (j, i) => [j, i / 12, 0]), farL.length, lit(farL, 1)), { rough: .6, wrap: .3, head: IN(1) + `varying vec4 vM; varying vec3 vT;
uniform float uFar;
` + BARE_, move: `{ float X = (p.x - 0.5) * 24.0, g = p.y * 6.2831853, c = cos(g), s = sin(g), lagg = (iA.w - 0.5) * 0.045 * S0; p = vec3(along(X), iA.xy + vec2(c, s) * iA.z * (1.0 + 0.05 * sin(3.0 * g + iA.w * 40.0))); n = vec3(0.0, c, s); vT = vec3(0.0, -s, c); vM = vec4((X + lagg) / S0 + 0.5, p.y, 0.0, 0.0); vM.y = g / 6.2831853; if (uFar < 0.01 || uAR > 0.5) on = 0.0; }`, last: '', soft: 'vOn = uA * 0.42 * uFar;',
    body: `{ vec3 b = texture2D(uBare, vM.xy, 3.0).rgb; m.col = b * b * 0.8; } m.open *= 0.45; m.sun *= 0.30;`, uniforms: { uFar: { value: 0 } } });
  const ROPES = { rough: .47, wrap: .14, col: '#ffffff', head: IN(7) + OUTL + `varying vec4 vM, vF; varying vec3 vT, vA;
` + BARE_, move: `{ float mi = step(iD.w, -0.5), lag = iB.w * (1.0 - mi), un = min(p.x, 1.0), s = mi > 0.5 ? iB.w + iE.x * un : p.x > 1.15 ? iA.z : p.x > 1.0 ? iA.z - 0.12 : mix(-0.25, iA.z - 0.32, p.x), end = p.x > 90.0 ? 1.0 : smoothstep(0.35, 0.0, iA.z - s), kind = p.y, ph = p.z * 6.2831853 - 1.5708, lx = -${f(SLIDE)} - lag, x0 = along(lx), sn = along(lx + s) - x0, ln = along(lx + iA.z) - x0, back = uN.w * (ln + 0.6);
    float r = 1.0, dr = 0.0; { vec2 e = vec2(cos(ph), sin(ph)), c = e; vec2 w[6]; w[0] = iE.xy; w[1] = iE.zw; w[2] = iF.xy; w[3] = iF.zw; w[4] = iG.xy; w[5] = iG.zw; if (mi < 0.5) for (int k = 0; k < 6; k++) { r += dot(w[k], c); dr += float(k + 1) * dot(w[k], vec2(-c.y, c.x)); c = vec2(c.x * e.x - c.y * e.y, c.y * e.x + c.x * e.y); } float ro = mix(1.0, 0.45, uG.w * smoothstep(0.2, 2.0, s)); r = 1.0 + (r - 1.0) * ro; dr *= ro; }
    vec2 er = vec2(cos(ph), sin(ph)), o = (er * r) * iD.x * iC.w, no = normalize(er * r - vec2(-er.y, er.x) * dr); float sw = swell(lx + s) * uG.y * mix(1.0, 0.86, end); if (kind > 0.5) { sw *= kind > 1.5 ? 0.0 : 0.80; sn += 0.05 * iC.w; } if (mi > 0.5) { sw = uG.y * pow(max(1.0 - pow(abs(2.0 * un - 1.0), 2.6), 0.0), 0.5) * (1.0 + 0.10 * sin(s * 6.0 + iA.w * 50.0)); kind = 0.0; no = normalize(no); } o = o * sw + iD.yz * (mi > 0.5 ? 1.0 : smoothstep(iC.z - 0.2, iC.z + 1.2, s));
    float mt = 0.0; vec3 T, N, B; vec3 P = way(iA, iB, iC, sn - back, ln, T, N, B); if (mi > 0.5) { float q = 2.0 * un - 1.0; mt = 0.75 * q * q * q; } vec2 d = vec2(cos(iB.x), sin(iB.x)); vec2 l = vec2(dot(o, d), dot(o, vec2(-d.y, d.x))), nl = vec2(dot(no, d), dot(no, vec2(-d.y, d.x))); p = P + N * l.x + B * l.y; p = vec3(p.x + along(-${f(SLIDE)}), p.yz - vec2(${f(AT[0])}, ${f(AT[1])}) * uG.y); n = normalize(N * nl.x + B * nl.y + T * mt); if (kind > 0.5) n = normalize(T + n * (kind > 1.5 ? 0.0 : 0.6)); vT = normalize(cross(n, T)); vA = T;
    if (sn - back < -0.3 && kind > 0.5) on = 0.0; if (uN.w > 0.985) on = 0.0; vM = vec4((lx + s) / S0 + 0.5, (ph + 1.5708) * iD.x * iC.w / ${f(M.round * FAT)} + iA.w, mi > 0.5 ? 3.0 : kind, 1.0); vF = vec4(vec2((iA.y + o.y) / 0.016 + ${f(M.pic[1])}, (iA.x + o.x) / 0.016 + ${f(M.pic[2])}) / 1120.0, 0.72 + 0.56 * fract(iA.w * 7.0), fract(iA.w * 13.0));
    float near = exp(-max(sn - back, 0.0) * 0.55), glow = uM.y * exp(-pow((sn - uM.x) / 1.1, 2.0)); vBake.x = mix(1.0, 0.30, near) * mix(0.55, 1.0, uG.w) * mix(1.0, 0.70, clamp(abs(iD.w) * 0.12, 0.0, 1.0)); vBake.y = mix(1.0, 0.35, near) * mix(1.0, 0.72, clamp(abs(iD.w) * 0.12, 0.0, 1.0)); { vec2 od = p.yz - vec2(0.8, -1.6); float o2 = dot(n.yz, od / max(length(od), 0.2)); vBake.x *= 0.50 + 0.50 * smoothstep(-0.7, 0.7, o2); vBake.y *= 0.25 + 0.75 * smoothstep(-0.6, 0.35, o2 + 0.25 * n.x); } vBake.xy *= uT2.y; vM.w = 1.0 + glow; }`,
    body: `if (vM.z > 2.5) { m.col = mix(${col('#4b3040')}, ${col('#80586c')}, vF.w); m.rough = 0.42; m.coat = 0.25; } else if (vM.z > 0.5) { vec3 pic = texture2D(uFace, vF.xy).rgb; m.col = pic * pic * (0.42 * vF.z); m.rough = 0.7; } else { strandIs(m, vM.xy, vF.z, vA, vT); m.col = mix(m.col, m.col * vec3(1.12, 0.92, 0.86), vF.w); } m.col *= vM.w;` }, ropes = add(copies(ropeGrid(6, 8), ropeL.length, lit(ropeL, 7)), ROPES), ropes2 = add(copies(ropeGrid(9, 15), few.length, lit(few, 7)), ROPES);

  // ============================================================== our strand ==
  // its surface, with the lace on it (a picture of its own: uNet); round our engine it opens in front and is rolled back up and down, like a stocking. position: where along (at rest), once round it, 1: of the part that opens
  const LACED = `
#ifndef attribute
void laced(inout Mat m, vec2 uv, vec3 T, vec3 S, float on) { vec3 t = texture2D(uNet, uv).rgb; float c = smoothstep(0.16, 0.42, t.b) * on, a = abs(fract(uv.x) - 0.5) * S0; vec2 e = (t.rg - 0.5) * 2.6; vec3 lace = mix(${col('#7d5a5f')}, ${col('#4f7280')}, smoothstep(0.034, 0.020, abs(a - ${f(TX)}))) * (0.42 + 0.75 * t.b); m.col = mix(m.col * (1.0 - 0.35 * on * smoothstep(0.02, 0.16, t.b)), lace, c); m.n = normalize(mix(m.n, normalize(vN + T * e.x + S * e.y), c)); m.rough = mix(m.rough, 0.42, c); }
#endif
`, ROLL = .030;
  const alongs = (k0, k1, U) => { const o = []; for (let k = k0; k <= k1; k++) for (const u of U) o.push(k * S0 + u); return o; };
  const tubeG = (() => { const U = [-1.16, -1.0, -.8, -.4, 0, .4, .8, 1.0, 1.16, 1.3], a = [-SLIDE - .4, -7.8, -7.0, -6.64, -6.5].concat(alongs(-2, -1, U)), b = [1.3].concat(alongs(1, 1, U), [2 * S0 - 1.16, 2 * S0 - .8, 2 * S0 - .3, FAR - .06]), P = [], N = [], I = [];
    const part = (X, n, w) => X.forEach((x, j) => { for (let i = 0; i <= n; i++) { P.push(x, w ? .5 - .5 * Math.cos(PI * i / n) : i / n, w); N.push(0, 0, 1); if (i && j) { const q = P.length / 3 - 1; I.push(q - n - 2, q - n - 1, q - 1, q - n - 1, q, q - 1); } } });
    part(a, 36, 0); part(b, 36, 0); { const q = P.length / 3; for (let i = 0; i <= 36; i++) { P.push(FAR, i / 36, 2); N.push(1, 0, 0); } P.push(FAR, 0, 3); N.push(1, 0, 0); for (let i = 0; i < 36; i++) I.push(q + i, q + i + 1, q + 37, q - 37 + i, q - 36 + i, q + i, q - 36 + i, q + i + 1, q + i); }
    const wide = []; for (let k = 0; k <= 22; k++) wide.push(-1.3 + 2.6 * k / 22); part(wide, 72, 1); return plain(P, N, I); })();
  const tube = add(tubeG, { rough: .46, wrap: .12, side: THREE.DoubleSide, head: `varying vec4 vM, vF; varying vec3 vT;
` + BARE_ + LACED, move: `{ float X = p.x, s = p.y, kd = p.z; vec4 q = section(s); vec2 at = q.xy, no = q.zw; float deepIn = 0.0;
    if (kd > 0.5 && kd < 1.5) { float sd = s < 0.5 ? 1.0 : -1.0, e = min(s, 1.0 - s) * ${f(M.round * FAT)}, O = uG.z * ${f(M.round * FAT * HALF)} * (1.0 + 0.035 * sin(X * 5.0 + sd * 1.7) + 0.02 * sin(X * 13.0)); if (e < O) { float g = min((O - e) / ${f(ROLL)}, 4.6); vec4 r = section(0.5 - sd * (0.5 - O / ${f(M.round * FAT)})); vec2 N2 = r.zw, T2 = sd * vec2(N2.y, -N2.x); at = r.xy + N2 * ${f(ROLL)} * (1.0 - cos(g)) + T2 * ${f(ROLL)} * sin(g); no = N2 * cos(g) - T2 * sin(g); } }
    float sw = swell(X) * uG.y; if (kd > 1.5) sw *= kd > 2.5 ? 0.0 : 0.82; p = vec3(along(X), at * sw); n = kd > 1.5 ? normalize(vec3(1.0, no * (kd > 2.5 ? 0.0 : 0.5))) : vec3(0.0, no); vT = vec3(0.0, -no.y, no.x);
    float k = floor(X / S0 + 0.5), seen = uM.w * exp(-pow((k - uM.z) * 1.7, 2.0)); vM = vec4(X / S0 + 0.5, s, kd, (1.0 + 1.5 * seen + uM.y * exp(-pow((X + ${f(SLIDE)} - uM.x) / 1.1, 2.0))) * mix(max(uL.w, 0.55 * uAR), 1.0, seen)); vF = vec4(vec2((q.y * sw + ${f(AT[1])}) / 0.016 + ${f(M.pic[1])}, (q.x * sw + ${f(AT[0])}) / 0.016 + ${f(M.pic[2])}) / 1120.0, 0.0, 0.0); float near = exp(-max(X + ${f(SLIDE)}, 0.0) * 0.6); vBake.x = mix(1.0, 0.4, near); vBake.y = mix(1.0, 0.4, near); }`,
    body: `if (vM.z > 1.5) { vec3 pic = texture2D(uFace, vF.xy).rgb; m.col = pic * pic * 0.9; m.rough = 0.6; } else { strandIs(m, vM.xy, 1.0, vec3(1.0, 0.0, 0.0), vT); laced(m, vM.xy, vec3(1.0, 0.0, 0.0), vT, 1.0); } if (!gl_FrontFacing) { m.col = mix(${col('#5a2228')}, m.col, 0.25); m.sun *= 0.5; m.open *= 0.8; m.rough = 0.8; m.n = normalize(mix(-normalize(vN), m.n, 0.35)); } m.col *= vM.w;` });

  // ---- the calcium's store: wide sacs either side of a tubule, round the strand where the dark band ends; two such rings a repeat, open in front where the lace is. iA: where along, how far off, how thick, 0 a sac or 1 a tubule; iB: whose repeat, chance, 1: opens
  const ringT = [0, .004, .010, .020, .036]; for (let k = 1; k < 40; k++) ringT.push(.036 + (1 - .072) * k / 40); [.964, .980, .990, .996, 1].forEach(e => ringT.push(e));
  const ringL = []; for (const k of [0, -1, 1]) for (const s of [-1, 1]) for (const e of [-1, 1, 0]) ringL.push([k * S0 + s * TX + e * .070, e ? .040 : .036, e ? .043 : .021, e ? 0 : 1, k, R(), k ? 0 : 1, s]);
  const rings = add(copies(grid(ringT.length, 8, (j, i) => [ringT[j], i / 8, 0]), ringL.length, lit(ringL, 2)), { rough: .66, wrap: .30, coat: .04, head: IN(2) + `varying vec4 vM;
`, move: `{ float gone = (1.0 - iB.z) * uG.z, O = iB.z * uG.z * 0.165 - 0.002 * iB.z, t = O + p.x * (1.0 - 2.0 * O), g = p.y * 6.2831853, L = min(p.x, 1.0 - p.x) * ${f(M.round * FAT)}, lump = iA.w > 0.5 ? 1.0 : 1.0 + mix(0.22, 0.09, iB.z) * sin(t * 43.9823 + iB.y * 30.0) + mix(0.14, 0.05, iB.z) * sin(t * 94.2478 + iB.y * 50.0), r = iA.z * lump, cap = iB.z * uG.z > 0.01 ? sqrt(clamp(L / iA.z * (2.0 - L / iA.z), 0.0, 1.0)) : 1.0; if (L > iA.z) cap = 1.0;
    vec4 q = section(t); float X = iA.x + 0.012 * sin(t * 25.1327 + iB.y * 9.0 + iB.x), c = cos(g), s = sin(g); vec3 o = vec3(c * r * 1.05, q.zw * (s * r * 0.80)) * cap * (1.0 - gone); p = vec3(along(X), q.xy * uG.y * swell(X) + q.zw * (iA.y + 0.004)) + o; n = normalize(vec3(c, q.zw * s) + vec3(0.0, -q.w, q.z) * 0.25 * cos(t * 94.2478 + iB.y * 50.0) * (1.0 - iA.w) + (cap < 1.0 ? vec3(0.0, -q.w, q.z) * (p.x < 0.5 ? -1.0 : 1.0) * (1.0 - cap) : vec3(0.0)));
    float back = 1.0 - abs(1.0 - 2.0 * t), u = 1.0 - min(t, 1.0 - t) * 2.0, w = (uT2.x * 1.75 - 0.35 - u) / 0.20 - 0.10 * iB.w; float sig = (exp(-w * w) + 0.25 * step(0.0, w)) * smoothstep(1.0, 0.75, uT2.x) * step(0.0, uT2.x); vM = vec4(iA.w, sig * step(-0.5, uT2.x), uE.w * (1.0 - iA.w) * iB.z, iB.z); vBake.x = 0.45 + 0.55 * (0.5 + 0.5 * s); vBake.y = mix(0.4, 1.0, 0.5 + 0.5 * s); if (gone > 0.97) on = 0.0; }`,
    body: `m.col = vM.x > 0.5 ? ${col('#4f7788')} : mix(${col('#84606c')}, ${col('#7d6aa6')}, 0.65 * vM.z); m.col *= mix(max(uL.w, 0.55 * uAR), 0.62 - 0.34 * uW.z, vM.w); float fr = 1.0 - clamp(dot(m.n, normalize(vV)), 0.0, 1.0); m.emi += vM.x > 0.5 ? ${col('#9fd2ff')} * (1.5 * vM.y) : ${col('#9fd2ff')} * ((0.03 + 0.5 * fr * fr) * vM.y) + ${col(C.calcium)} * (0.03 * vM.z);` });

  // ---- the rest of that store: a net of fine tubes round the strand, from sac to sac; where the lace is rolled back it stands along both edges, cut open, and the wide sacs are knots of it. iA: from (where along, where
  // round), to; iB: how thick at both ends, chance
  const netL = [[.176, 0], [.211, 1], [.248, 0], [.288, 1]], netN = []; { const r = K.rng(77), at = (o, i) => (o ? .133 * i : .133 * (i + .5)) + .075 * (r() - .5), node = netL.map(([s0, o]) => Array.from({ length: 22 }, (_, i) => [at(o, i - 11 + (o ? 0 : 0)), s0 + .018 * (r() - .5)])), fat = x => { const q = Math.abs(Math.abs(x) - TX); return q < .13 ? .025 : Math.abs(x) < .1 ? .019 : .0125 + .004 * r(); };
    for (const up of [0, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 22; i++) for (const d of [0, netL[j][1] ? -1 : 1]) { const A = node[j][i], B = node[j + 1][i + d]; if (!B || Math.abs(A[0]) > 1.27 || Math.abs(B[0]) > 1.27 || r() < (j ? .10 : .22)) continue; netN.push([A[0], up ? 1 - A[1] : A[1], B[0], up ? 1 - B[1] : B[1], fat(A[0]), fat(B[0]), r(), 0]); } }
  const net = add(copies(grid(3, 6, (j, i) => [j / 2, i / 6, 0]), netN.length, lit(netN, 2)), { rough: .62, wrap: .3, coat: .05, head: IN(2) + `varying vec2 vM;
#ifdef attribute
vec3 netAt(float X, float t) { vec4 q = section(t); return vec3(along(X), q.xy * (uG.y * swell(X)) + q.zw * 0.040); }
#endif
`, move: `{ float u = p.x, g = p.y * 6.2831853; vec2 e = iA.zw - iA.xy, a = iA.xy + e * u; vec3 c = netAt(a.x, a.y), T = normalize(netAt(a.x + 0.1 * e.x, a.y + 0.1 * e.y) - netAt(a.x - 0.1 * e.x, a.y - 0.1 * e.y)), N = vec3(0.0, section(a.y).zw), B = normalize(cross(T, N)); N = cross(B, T);
    float w = smoothstep(0.35, 1.0, uG.z), r = mix(iB.x, iB.y, u) * (1.0 - 0.28 * sin(3.14159265 * u)) * w; n = N * cos(g) + B * sin(g); p = c + (N * (0.75 * cos(g)) + B * sin(g)) * r; vM = vec2(iB.z, uE.w); vBake.x = 0.55 + 0.45 * cos(g); if (w < 0.02) on = 0.0; }`,
    body: `m.col = mix(${col('#84606c')}, ${col('#7d6aa6')}, 0.65 * vM.y) * ((0.50 + 0.25 * vM.x) * (1.0 - 0.6 * uW.z)); m.emi += ${col(C.calcium)} * (0.02 * vM.y);` });

  // ================================================================ the engine ==
  // its two end discs: a woven plate each, as wide as the strand; the threads of either side stand in it
  const DP = [[-.5, 0], [-.5, .35], [-.5, .7], [-.5, .98], [-.42, 1.05], [-.18, 1.085], [.18, 1.085], [.42, 1.05], [.5, .98], [.5, .7], [.5, .35], [.5, 0]];
  const discs = add(copies(grid(DP.length, 56, (j, i) => [DP[j][0], DP[j][1], i / 56]), 2, { iA: new Float32Array([-1, 0, 0, 0, 1, 0, 0, 0]) }), { rough: .55, wrap: .2, side: THREE.DoubleSide, head: `varying vec3 vO; varying float vR;
#ifdef attribute
attribute vec4 iA;
#endif
`, move: `{ vec4 q = section(p.z); float r = p.y * (1.0 + 0.010 * sin(p.z * 6.2831853 * 9.0) + 0.006 * sin(p.z * 6.2831853 * 23.0)) * mix(0.88, 1.0, smoothstep(0.0, 0.30, uG.z)); vO = vec3(p.x, q.xy * r); vR = p.y; n = abs(p.x) > 0.45 ? vec3(sign(p.x) * 1.0, q.zw * smoothstep(0.7, 1.0, p.y) * 0.5) : vec3(sign(p.x) * smoothstep(0.1, 0.45, abs(p.x)), q.zw); n = normalize(n); p = vec3(iA.x * uG.x * 0.5 + p.x * ${f(DISC)}, q.xy * r * uG.y); vBake.x = mix(0.62, 1.0, smoothstep(0.85, 1.05, vR)); }`,
    body: `{ vec2 q = mat2(0.976, 0.218, -0.218, 0.976) * vO.yz / 0.0215; float w = fwidth(q.x) + fwidth(q.y), on = (1.0 - smoothstep(0.5, 1.6, w)) * step(0.40, abs(vO.x)), a = sin(q.x), b = sin(q.y), ca = cos(q.x), cb = cos(q.y), over = step(0.0, a * b), h = mix(abs(a), abs(b), over); vec2 g = (mix(vec2(ca * sign(a), 0.0), vec2(0.0, cb * sign(b)), over)) * on; g = vec2(g.x * 0.976 + g.y * 0.218, -g.x * 0.218 + g.y * 0.976);
      m.n = normalize(m.n - vec3(0.0, g) * 0.55); m.col = mix(${col('#4d5148')}, ${col('#a7a890')}, mix(0.72, 0.25 + 0.9 * h, on)); m.open *= mix(1.0, 0.45 + 0.6 * h, on); m.col *= uL.x * (1.0 - 0.45 * uW.z * (1.0 - uW.y)); m.emi += ${col('#a7a890')} * (0.10 * max(uL.x - 1.0, 0.0)); }` });

  // a flat piece that faces you, two corners at each step along it; rodAt(c, t, r): c on its axis, t along it, r its half width: gives the piece its place and hands the pixel its frame: vSide across, vFace
  // towards you, vQ: across (-1 to 1), along (micrometres), a share of its true width where it would be thinner than a pixel
  const strip = steps => { const P = [], I = []; steps.forEach((s, i) => { P.push(-1, s, 0, 1, s, 0); if (i) { const a = 2 * i - 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }); return plain(P, P.map((v, i) => (i % 3 === 2 ? 1 : 0)), I); };
  const BENDS = `// no thread is quite straight: how far one that stands at a is from its place, X along the engine; they tremble a little
vec2 bend(vec2 a, float X) { float g = hash1(a.x * 7.13 + a.y * 3.31), h = hash1(a.x * 2.71 - a.y * 9.17 + 4.0), t = uW.w; return vec2(0.0095 * sin(X * 2.1 + g * 40.0) + 0.0045 * sin(X * 5.3 + h * 31.0) + 0.0022 * sin(t * 2.1 + g * 50.0 + X * 2.0), 0.0095 * sin(X * 1.8 + h * 47.0) + 0.0045 * sin(X * 4.7 + g * 23.0) + 0.0022 * sin(t * 2.6 + h * 50.0 + X * 2.4)); }
// where a thread's place is now: on the way into the next scene the others move apart above and below ours (uAp.x), then our thick one goes down (uAp.y)
vec2 seat(vec4 a, float thick) { vec2 o = a.xy * uG.y; float dy = a.x - ${f(LAT / Math.sqrt(3))}; if (a.w < 0.5) o.x += (dy < 0.0 ? -1.0 : 1.0) * uAp.x * (0.36 + 2.4 * abs(dy)); else o.x -= uAp.y * thick; return o; }
// one thick thread and its two thin ones come forward before the rest (uW.z)
vec2 fore(float hero) { return vec2(0.012, 0.085) * (hero * uW.z); }
`;
  const ROD = `
varying vec3 vSide, vFace, vTan; varying vec4 vQ, vZ;
#ifdef attribute
// the signal's light on what it passes: from above and below in towards the middle, where the tubules are
float wash(vec3 c) { float x = (abs(c.x) - ${f(TX)}) / 0.17, w = (uT2.x * 1.9 - 0.25 - (1.0 - min(abs(c.y) / 0.55, 1.0))) / 0.30; return uT2.x < -0.5 ? 0.0 : exp(-x * x) * exp(-w * w); }
void rodAt(mat4 W, vec3 eye, vec3 c, vec3 t, float r, float side, out vec3 P, out vec3 E) {
  P = (W * vec4(c, 1.0)).xyz; vTan = normalize(mat3(W) * t); E = eye - P; vSide = normalize(cross(E, vTan)); vFace = normalize(cross(vTan, vSide)); if (dot(vFace, E) < 0.0) vFace = -vFace;
  float k = length(W[1].xyz), px = fxWide(fxClip(P)), big = max(r * k, 0.75 * px); vQ.x = side; vQ.z = r * k / big; vQ.w = wash(c); P += vSide * (big * side); E = eye - P;
}
${BENDS}#endif
`;
  const RODEND = 'vV = eye - vP; vBk = fxBack(normalize(mat3(uS) * -vV));';
  // what a pixel covers of the piece (cov) goes out as alpha, which the picture's samples take as their share
  // and their light is a plain one, without the studio's mirror: they may fill a headset's view two or three deep
  const MATT = `
#ifndef attribute
vec3 matt(Mat m, vec3 V) {
  m.emi += (m.col * 1.6 + 0.05) * ${col('#cfe9ff')} * max(vQ.w, 0.0) * step(-0.5, uT2.x);
  float nk = dot(m.n, uKey), w = m.wrap, e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0), s = max(dot(m.n, normalize(V + uKey)), 0.0); s *= s; s *= s; s *= s; s *= s;
  vec4 n1 = vec4(m.n, 1.0); vec3 k3 = clamp((vec3(nk) + w * vec3(1.0, 0.45, 0.3)) / (1.0 + w * vec3(1.0, 0.45, 0.3)), 0.0, 1.0), all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0);
  return (m.col * (uKeyC * k3 * (m.sun * uGain.x) + all * (m.open * uGain.y)) + uKeyC * ((0.10 + m.coat) * s * m.sun * uGain.x) + all * (0.10 * e * e * e * m.open) + m.emi) * uGain.w;
}
// deep in the engine less light: x how far in (micrometres), hero: one of the three that come forward; the rest grow quiet as they do
void dim(inout Mat m, float deep, float hero, float light) { float d = deep * (1.0 - hero * uW.z), q = max(uW.z, uW.y), quiet = mix(1.0, mix(0.10, 0.13, uW.y), q * (1.0 - hero)); m.open *= (0.10 + 0.90 * exp(-d * 7.0)) * quiet * light; m.sun *= exp(-d * 8.0) * quiet * light; }
#endif
`;
  const round = (g, o) => { const e = add(g, Object.assign({ rough: .55 }, o, { head: ROD + MATT + (o.head || ''), body: 'float cov = vQ.z; ' + o.body + ' if (cov < 0.03) discard;' })), m = e.material; m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = uAR[^;]*;/, 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) * cov : vec4(fxFin(mix(vBk, c, vOn)), cov);').replace('vec3 c = fxLight(m, V);', 'vec3 c = matt(m, V);'); if (!/, cov\);/.test(m.fragmentShader) || !/= matt\(/.test(m.fragmentShader)) throw new Error('sarco: the end of FX.solid has changed'); m.alphaToCoverage = true; return e; };

  // ---- the lattice: thick threads in threes, LAT apart, rows along z; a thin one in the middle of every three, one of them right above our thick one (as in the next scene)
  const LIGHTWAY = [.34, .94], TK = [], TN = [], RY = LAT * Math.sqrt(3) / 2, Z0 = reach(0, 0, 0, 1) - .062, rim = (y, z) => { let m = 9; for (let k = 0; k < 16; k++) m = Math.min(m, reach(y, z, Math.cos(k * PI / 8), Math.sin(k * PI / 8))); return m; };
  for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const y = j * RY, z = Z0 + (i + (j & 1 ? .5 : 0)) * LAT, own0 = !j && !i; if (own0 || (inside(y, z) && rim(y, z) > .040)) TK.push([y, z, own0 ? 0 : reach(y, z, ...LIGHTWAY), own0 ? 1 : 0]); for (const s of [1, -1]) { const y2 = y + s * LAT / Math.sqrt(3), h = own0 && s > 0; if (h || (inside(y2, z) && rim(y2, z) > .022 && !TN.some(t => Math.hypot(t[0] - y2, t[1] - z) < .01))) TN.push([y2, z, h ? 0 : reach(y2, z, ...LIGHTWAY), h ? 1 : 0]); } }
  { const near = t => TK.filter(k => Math.hypot(k[0] - t[0], k[1] - t[1]) < LAT * .62).length; for (let i = TN.length - 1; i >= 0; i--) if (!TN[i][3] && near(TN[i]) < 2) TN.splice(i, 1); }
  const HK = TK.find(e => e[3]), HN = TN.find(e => e[3]);

  // ---- thin: two strands of beads round each other, a cord in each groove. iA: its place, how deep, 1: ours; iB: which disc, chance
  const thinL = []; for (const d of [-1, 1]) for (const e of TN) thinL.push([...e, d, R(), 0, 0]); thinL.sort((a, b) => b[3] - a[3] || a[2] - b[2]);
  const THIN = `
#ifdef attribute
vec3 thinAt(vec4 a, float d, float s) { float X = d * (uG.x * 0.5 - s), free = smoothstep(0.0, 0.5, s); return vec3(X, seat(a, 0.0) + bend(a.xy + d * 0.37, s * d) * free * (1.0 - 0.6 * a.w) + fore(a.w) * smoothstep(0.0, 0.30, s)); }
#endif
`;
  const thin = round(copies(strip([0, .08, .17, .28, .45, .62, .80, .92, LT]), thinL.length, lit(thinL, 2)), { head: IN(2) + THIN + `
#ifndef attribute
uniform sampler2D uRope;
#endif
`, last: `{ float s = position.y, d = iB.x; vec3 c = thinAt(iA, d, s), t = thinAt(iA, d, s + 0.02) - c; vec3 E; rodAt(W, eye, c, t, ${f(.0062 * FT)} * uN.z * (1.0 + 0.10 * iA.w * uW.z), position.x, vP, E); if (uN.z < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; ${RODEND} vQ.y = s * ${f(12.98701 / FT)} + iB.y * 3.9; vZ = vec4(iA.z, iA.w, s, iB.y); }`,
    body: `{ vec4 r = texture2D(uRope, vec2(vQ.y, vQ.x * 0.5 + 0.5)); vec2 e = r.rg * 2.0 - 1.0; cov *= r.a; m.n = vSide * e.x + vTan * e.y + vFace * sqrt(max(1.0 - dot(e, e), 0.04)); m.col = mix(${col('#2c4a63')}, ${col('#86aeca')}, r.b); m.col *= 0.86 + 0.28 * vZ.w; float ca = smoothstep(0.55, 1.0, uE.w); m.col = mix(m.col, ${col('#a9c6e6')}, 0.30 * ca * r.b); m.open *= 0.55 + 0.45 * r.b; dim(m, vZ.x, vZ.y, uL.z * (1.0 + 0.35 * vZ.y * uW.z)); m.wrap = 0.2; m.coat = 0.12; }` });

  // ---- thick: a rod of twisted tails, thinner towards its ends, bare in the middle. iA: as above; iB: chance
  const thickL = TK.map(e => [...e, R(), 0, 0, 0]).sort((a, b) => b[3] - a[3] || a[2] - b[2]);
  const THICK = `
#ifdef attribute
vec3 thickAt(vec4 a, float X) { return vec3(X, seat(a, 1.0) + bend(a.xy, X) * (1.0 - 0.6 * a.w) + fore(a.w)); }
#endif
`;
  const thickRods = round(copies(strip([-LA, -.785, -.74, -.62, -.4, -.2, 0, .2, .4, .62, .74, .785, LA]), thickL.length, lit(thickL, 2)), { head: IN(2) + THICK, rough: .6, last: `{ float X = position.y, q = abs(X), r = uN.y * ${f(.0086 * FT)} * mix(1.0, 0.45, smoothstep(${f(LA - .10)}, ${f(LA)}, q)) * mix(1.0, 0.86, 1.0 - smoothstep(0.07, 0.12, q)); vec3 c = thickAt(iA, X), t = thickAt(iA, X + 0.02) - c, E; rodAt(W, eye, c, t, r, position.x, vP, E); ${RODEND} vQ.y = X * ${f(1000 / FT)}; if (uN.y < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; vZ = vec4(iA.z, iA.w, iB.x, 0.0); }`,
    body: `{ float q = vQ.x, z = sqrt(max(1.0 - q * q, 0.0)), a = vQ.y, w = fwidth(a), th = asin(clamp(q, -1.0, 1.0)), g = (1.0 - smoothstep(4.0, 11.0, w)) * sin(th * 5.0 + a * 0.21 + vZ.z * 40.0); m.n = normalize(vSide * (q + 0.38 * g * z) + vFace * z); m.col = mix(${col('#6d2720')}, ${col('#8d4034')}, 0.5 + 0.5 * g); m.open *= 0.75 + 0.25 * g; dim(m, vZ.x, vZ.y, uL.y * (1.0 + 0.25 * vZ.y * uW.z)); m.wrap = 0.15; }` });

  // ---- the heads: one triangle each, an egg worked out in the pixel, on a neck (a second, thinner one). iA: the thread's place, how deep, 1: ours; iB: how far from the middle (which way), where its foot is round the
  // thread, where the thin thread it reaches for, chance; iC: which of the pair, 0 a head or 1 its neck
  const headL = []; for (const e of TK) { const NC = Math.floor((LA - BARE - .045) / CROWN); for (const dir of [-1, 1]) for (let k = 0; k <= NC; k++) { for (let j = 0; j < 3; j++) { const al = j * TAU / 3 + dir * k * 40 * D2R + (e[3] ? .5 : (e[0] * 31 + e[1] * 17)), ch = R(); if (Math.sin(al) < -.75 && !e[3]) continue; for (let h = 0; h < 2; h++) { const be = Math.round((al + (h ? .5 : -.5)) / (PI / 3)) * PI / 3, x0 = dir * (BARE + .022 + CROWN * k) + (R() - .5) * .006; for (const kind of e[2] < .30 ? [0, 1] : [0]) headL.push([...e, x0, al + (R() - .5) * .18, be, (ch + h * .13) % 1, h, kind, 0, 0]); } } } } headL.sort((a, b) => b[3] - a[3] || a[2] - b[2]);
  const disc3 = plain([0, 2, 0, -1.7320508, -1, 0, 1.7320508, -1, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2]);   // (round it, a triangle)
  const heads = round(copies(disc3, headL.length, lit(headL, 3)), { rough: .55, head: IN(3) + THICK + `
varying vec3 vN1, vN2, vN3;
`, last: `{ float dir = sign(iB.x), h = iC.x, t = uW.w, awake = uW.x, ch = iB.w, ph = fract(t * (0.42 + 0.20 * ch) + ch * 37.0), wake = smoothstep(0.0, 1.0, clamp(awake * 1.6 - 0.6 * fract(ch * 53.0), 0.0, 1.0)), F = ${f(FT)}, foot = 0.0076 * F * uG.y;
    float hold = smoothstep(0.02, 0.10, ph) * (1.0 - smoothstep(0.40, 0.48, ph)), swing = smoothstep(0.10, 0.30, ph) * (1.0 - smoothstep(0.52, 0.85, ph));
    float reach = F * mix(0.0150, 0.0186, hold) + 0.0010 * F * sin(t * 2.6 + ch * 60.0), dx = dir * F * mix(0.0080, -0.0040, swing);
    vec2 a0 = vec2(cos(iB.y), sin(iB.y)), a1 = vec2(cos(iB.z), sin(iB.z)); float rest = iB.y + (h - 0.5) * 0.95; vec2 ar = vec2(cos(rest), sin(rest)), mid = normalize(a0 + a1 * 1.4 + ar * 0.3);
    vec3 F0 = vec3(iB.x + dir * 0.004 * F, a0 * foot), tipR = vec3(iB.x - dir * (0.0125 - 0.004 * h) * F, ar * 0.0118 * F), tipW = vec3(iB.x + dx, mid * reach * uG.y), midR = vec3(iB.x - dir * (0.0040 - 0.004 * h) * F, ar * 0.0112 * F), midW = mix(F0, tipW, 0.68);
    vec3 cc = mix(midR, midW, wake), ax = normalize(mix(tipR - midR, tipW - F0, wake)); float L = 0.0066 * F * uN.x, Rr = 0.0038 * F * uN.x; if (iC.y > 0.5) { vec3 e1 = cc - ax * L * 0.7; ax = e1 - F0 * vec3(1.0, 0.75, 0.75); cc = 0.5 * (e1 + F0 * vec3(1.0, 0.75, 0.75)); L = max(0.62 * length(ax), 0.002 * F) * uN.x; Rr = 0.0019 * F * uN.x; ax = normalize(ax); }
    vec3 c = thickAt(iA, 0.0); c = vec3(cc.x, thickAt(iA, cc.x).yz + cc.yz) + 0.0005 * F * vec3(sin(t * 3.1 + ch * 40.0), sin(t * 3.7 + ch * 70.0), sin(t * 3.3 + ch * 90.0));
    float k = length(W[1].xyz); L *= k; Rr *= k; vec3 P = (W * vec4(c, 1.0)).xyz, Av = normalize(mat3(W) * ax), Fv = normalize(eye - P); float px = fxWide(fxClip(P)), least = 0.7 * px, cv = min(1.0, Rr / least); Rr = max(Rr, least); L = max(L, least * 1.2);
    vec3 n1 = normalize(cross(Av, Fv) + vec3(1e-6, 0.0, 0.0)), u1 = cross(Fv, n1), mm = cross(Av, n1); float af = dot(Av, Fv), Lp = sqrt(L * L * (1.0 - af * af) + Rr * Rr * af * af); if (dot(u1, Av) < 0.0) { u1 = -u1; n1 = -n1; mm = -mm; }
    vec3 fh = normalize(vec3(af / L, 0.0, dot(mm, Fv) / Rr)), e2 = vec3(0.0, 1.0, 0.0), e1 = cross(e2, fh); if (dot(Av * e1.x * L + mm * e1.z * Rr, u1) < 0.0) e1 = -e1;
    vN1 = Av * e1.x / L + mm * e1.z / Rr; vN2 = n1 / Rr; vN3 = Av * fh.x / L + mm * fh.z / Rr; vQ = vec4(position.xy, cv, wake * hold); vSide = Av; vTan = vec3(0.0, normalize(mat3(W) * vec3(0.0, cc.yz)).yz); vFace = Fv; vP = P + u1 * position.y * Lp + n1 * position.x * Rr; ${RODEND} vZ = vec4(iA.z, iA.w, iC.y, ch); if (uN.x < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; }`,
    body: `{ float q = dot(vQ.xy, vQ.xy), w = fwidth(length(vQ.xy)); cov *= clamp((1.0 - sqrt(q)) / max(w, 1e-3) + 0.5, 0.0, 1.0); m.n = normalize(vN1 * vQ.y + vN2 * vQ.x + vN3 * sqrt(max(1.0 - q, 0.0))); float tip = 0.5 + 0.5 * vQ.y; m.col = vZ.z > 0.5 ? ${col('#8a3a2f')} : mix(${col('#98402f')}, ${col('#d0704f')}, 0.30 * vZ.w + 0.70 * tip); m.col = mix(m.col, ${col('#e8946c')}, 0.45 * vQ.w * (1.0 - vZ.z)); m.open *= mix(0.45, 1.0, 0.5 + 0.5 * dot(m.n, vTan)); dim(m, vZ.x, vZ.y, uL.y * (1.0 + 0.25 * vZ.y * uW.z)); m.wrap = 0.25; m.coat = 0.08; }` });

  // ---- what holds the thick threads' middles together (the M line). iA, iB: the two threads; iC: how far off the middle
  const tieL = []; for (let i = 0; i < TK.length; i++) for (let j = i + 1; j < TK.length; j++) if (Math.hypot(TK[i][0] - TK[j][0], TK[i][1] - TK[j][1]) < LAT * 1.1 && !TK[i][3] && !TK[j][3]) for (const x of [-.045, 0, .045]) tieL.push([...TK[i], ...TK[j], x, R(), 0, 0]);
  const ties = round(copies(strip([0, 1]), tieL.length, lit(tieL, 3)), { rough: .6, head: IN(3) + THICK, last: `{ float k = position.y; vec3 a = thickAt(iA, iC.x), b = thickAt(iB, iC.x), c = mix(a, b, k); vec3 E; rodAt(W, eye, c, b - a, ${f(.0021 * FT)} * uN.y * (1.0 - smoothstep(0.0, 0.30, uAp.x)), position.x, vP, E); ${RODEND} vZ = vec4(0.5 * (iA.z + iB.z), 0.0, 0.0, 0.0); if (uN.y < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; }`,
    body: `{ m.n = normalize(vSide * vQ.x + vFace * sqrt(max(1.0 - vQ.x * vQ.x, 0.0))); m.col = ${col('#6b3c30')}; dim(m, vZ.x, 0.0, uL.y); }` });

  // ================================================================== titin ==
  // from the disc to the thick thread's end a spring on that thread's own axis (its length never changes: the closer its ends, the closer and wider its turns), then along the thick thread to its middle. u: 0 at the disc, 1 where the thick
  // thread begins, 2 at the middle. a: the thread's place; d: which half; w: chance
  const TURNS = 5, LONG_ = .80, TITIN = `
#ifdef attribute
vec3 titinAt(vec4 a, float d, float w, float u, out vec3 way) {
  float X1 = d * ${f(LA - .012)}, X0 = d * (uG.x * 0.5 - ${f(DISC * .5 - .008)}), Li = abs(X0 - X1), rho = sqrt(max(${f(LONG_ * LONG_)} - Li * Li, 0.0004)) / ${f(TAU * TURNS)}; vec3 e = thickAt(a, X1); float up = 1.20 + 0.25 * sin(w * 30.0);   // (the side of the thick thread that looks at you, a little up)
  if (u < 1.0) { float g = u * ${f(TAU * TURNS)} + w * 6.28 * (1.0 - a.w), env = smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.90, u); vec2 o = vec2(cos(g), sin(g)); way = vec3(0.0, o); vec2 y0 = seat(a, 1.0) + fore(a.w) * smoothstep(0.0, 0.5, u), at = mix(y0, e.yz, smoothstep(0.0, 1.0, u)), end = vec2(cos(up), sin(up)) * ${f(.0100 * FT)} * smoothstep(0.86, 1.0, u); return vec3(mix(X0, X1, u), at + o * (rho * env) + end); }
  float k = u - 1.0, X = mix(X1, 0.0, k); up += 0.30 * sin(X * 9.0 + w * 20.0) * (1.0 - a.w * 0.6); way = vec3(0.0, cos(up), sin(up)); vec3 c = thickAt(a, X); return vec3(X, c.yz + way.yz * (${f(.0100 * FT)} + ${f(.0030 * FT)} * a.w * uW.y));
}
#endif
`;
  // ours, on the left half of our thick thread: a chain of small balls, one of them for every part of it that is folded up for itself
  const GN = 520, GW = 6, golden = add(grid(GN + 1, GW, (j, i) => [2 * j / GN, i / GW, 0]), { rough: .34, wrap: .25, coat: .35, head: ROD + THICK + TITIN + `varying vec4 vG;
`, last: `{ vec4 a = vec4(${f(HK[0])}, ${f(HK[1])}, 0.0, 1.0); float u = position.x, g = position.y * 6.2831853; vec3 w0, w1, c = titinAt(a, -1.0, 0.0, u, w0), c1 = titinAt(a, -1.0, 0.0, u + 0.004, w1), T = normalize(c1 - c), N = normalize(w0 - T * dot(T, w0)), B = cross(T, N); float arc = u < 1.0 ? u * ${f(LONG_)} : ${f(LONG_)} + (u - 1.0) * ${f(LA)}, b = fract(arc / 0.0262) - 0.5, r = uN.x * mix(0.0045, 0.0082, uW.y) * (0.50 + 0.75 * sqrt(max(1.0 - 4.0 * b * b, 0.0))); vec3 no = N * cos(g) + B * sin(g); vP = (W * vec4(c + no * r, 1.0)).xyz; vN = normalize(mat3(W) * normalize(no + T * b * 1.6)); vV = eye - vP; vBk = fxBack(normalize(mat3(uS) * -vV)); vG = vec4(u, b, 0.0, 0.0); if (uN.x < 0.03) on = 0.0; }`,
    body: `{ m.col = mix(${col('#6e4f2c')}, ${col(C.titin)} * vec3(1.0, 0.86, 0.60), smoothstep(0.0, 0.7, uW.y)); m.open *= 0.6 + 0.4 * sqrt(max(1.0 - 4.0 * vG.y * vG.y, 0.0)); float q = max(uW.z * (1.0 - uW.y) * 0.75, 0.0), s = mix(0.45, 1.0, uW.y) * (1.0 - q) * uL.y; m.open *= s; m.sun *= s; m.emi += ${col(C.titin)} * (0.30 * uW.y); }` });
  // the others: one to a thick thread's end, plain and quiet
  const titL = []; for (const e of TK) for (const d of [-1, 1]) if (e[2] < .40 && !(e[3] && d < 0)) titL.push([...e, d, R(), 0, 0]); titL.sort((a, b) => a[2] - b[2]);
  const titin = round(copies(strip(Array.from({ length: 49 }, (_, k) => k / 48).concat([1.03, 1.3, 1.6, 1.98])), titL.length, lit(titL, 2)), { rough: .5, head: IN(2) + THICK + TITIN, last: `{ vec4 a = iA; a.w = iA.w; float u = position.y; vec3 w0, w1, c = titinAt(a, iB.x, iB.y, u, w0), c1 = titinAt(a, iB.x, iB.y, u + 0.01, w1), E; rodAt(W, eye, c, c1 - c, ${f(.0017 * FT)} * uN.x, position.x, vP, E); ${RODEND} vZ = vec4(iA.z, iA.w, iB.y, 0.0); if (uN.x < 0.12 || uAp.x > 0.98) on = 0.0; }`,
    body: `{ m.n = normalize(vSide * vQ.x + vFace * sqrt(max(1.0 - vQ.x * vQ.x, 0.0))); m.col = ${col('#6e4f2c')}; dim(m, vZ.x, 0.0, uL.y * 0.75); }` });

  // ---- small balls that mark an end: where a thin thread stops, where a thick one does, what holds the golden one. iA: the thread's place, how deep, 1: ours; iB: 0 a thin one's tip, 1 a thick one's end, 2 titin in the disc, 3 titin at the middle; which half; how large
  const dotL = []; for (const e of TN) for (const d of [-1, 1]) if (e[2] < .5) dotL.push([...e, 0, d, e[3] ? .0250 : .0205, 0]); for (const e of TK) if (e[3]) for (const d of [-1, 1]) dotL.push([...e, 1, d, .0205, 0]); dotL.push([HK[0], HK[1], 0, 1, 2, -1, .030, 0], [HK[0], HK[1], 0, 1, 3, -1, .022, 0]); dotL.sort((a, b) => b[3] - a[3] || a[2] - b[2]);
  const dots = round(copies(disc3, dotL.length, lit(dotL, 2)), { rough: .4, head: IN(2) + THIN + THICK + TITIN + `varying vec4 vG;
`, last: `{ float kd = iB.x, d = iB.y, sz = kd < 0.5 ? uN.z : uN.x; vec3 c, w0; if (kd < 0.5) c = thinAt(iA, d, LT); else if (kd < 1.5) c = thickAt(iA, d * LA); else c = titinAt(iA, d, 0.0, kd < 2.5 ? 0.0 : 2.0, w0); float g = kd > 1.5 ? uW.y : 1.0, k = length(W[1].xyz); vec3 P = (W * vec4(c, 1.0)).xyz; vFace = normalize(eye - P); vSide = normalize(cross(vec3(0.0, 1.0, 0.0), vFace)); vTan = cross(vFace, vSide); float px = fxWide(fxClip(P)), r = iB.z * k * sz * g, big = max(r, 0.75 * px); vQ = vec4(position.xy, r / big, 0.0); vP = P + (vSide * position.x + vTan * position.y) * big; ${RODEND} vZ = vec4(iA.z, iA.w, 0.0, 0.0); vG = vec4(kd, 0.0, 0.0, 0.0); if (sz * g < 0.12 || (uAp.x > 0.98 && iA.w < 0.5)) on = 0.0; }`,
    body: `{ float q = dot(vQ.xy, vQ.xy); cov *= clamp((1.0 - sqrt(q)) / max(fwidth(length(vQ.xy)), 1e-3) + 0.5, 0.0, 1.0); m.n = normalize(vSide * vQ.x + vTan * vQ.y + vFace * sqrt(max(1.0 - q, 0.0))); vec3 e = vG.x < 0.5 ? ${col('#bfe0f2')} : vG.x < 1.5 ? ${col('#e07a52')} : ${col(C.titin)} * vec3(1.0, 0.88, 0.62); m.col = e; dim(m, vZ.x, vZ.y, vG.x < 0.5 ? uL.z : 1.0); m.emi += e * (vG.x > 1.5 ? 0.35 * uW.y : vZ.y * uW.z * 0.30); }` });

  // ================================================================ at rest ==
  // where the two discs stood before the threads slid: two fine hoops, which stay where they are (uE.z: how much of them is there)
  const GAP = .125, TOP = (() => { let y = -9, z = 0; for (let k = 0; k < 64; k++) { const q = secAt(k / 64); if (q[0] + q[2] * GAP > y) { y = q[0] + q[2] * GAP; z = q[1] + q[3] * GAP; } } return [y, z]; })(), TOPS = Math.atan2(TOP[1], TOP[0]) / TAU;
  const restG = (() => { const P = [], N = [], I = [], piece = (rows, n, fn) => { const o = P.length / 3; for (let j = 0; j < rows; j++) for (let i = 0; i <= n; i++) { P.push(...fn(j / (rows - 1), i / n)); N.push(0, 0, 1); if (j && i) { const a = o + j * (n + 1) + i; I.push(a - n - 2, a - n - 1, a - 1, a - n - 1, a, a - 1); } } }; for (const d of [-1, 1]) piece(97, 6, (u, v) => [d, u, v]); return plain(P, N, I); })();
  const rest = add(restG, { rough: .5, wrap: .4, col: '#b9a98f', move: `{ float g = p.z * 6.2831853, r = 0.0052; vec2 a = vec2(cos(g), sin(g)); { float w = uE.z, s = (p.y - 0.5) * w; vec4 q = section(s + uTopp.x); p = vec3(p.x * ${f(SR / 2)} + a.x * r, q.xy + q.zw * (${f(GAP)} + a.y * r)); n = vec3(a.x, q.zw * a.y); } if (uE.z < 0.01) on = 0.0; }`, head: `uniform vec4 uTopp;
`, uniforms: { uTopp: v4(0, TOP[0], TOP[1], 0) }, body: `m.emi += m.col * 0.05;` });
  { let best = 0, d = 9; for (let k = 0; k < 256; k++) { const q = secAt(k / 256 + FRONT), e = Math.hypot(q[0] + q[2] * GAP - TOP[0], q[1] + q[3] * GAP - TOP[1]); if (e < d) { d = e; best = k / 256; } } rest.material.uniforms.uTopp.value.x = best; }

  // what is nearest is drawn first, so that what it hides costs nothing: the threads from the outside in, the discs and the strand's surface behind them, the fibre last
  [[dots, 1], [golden, 2], [heads, 3], [thin, 4], [thickRods, 5], [titin, 6], [ties, 7], [rest, 7], [rings, 8], [net, 8], [discs, 8], [tube, 9], [ropes2, 9], [ropes, 9], [bundle, 10], [far, 12], [strands, 10], [beans, 10], [nuclei, 10], [skin, 11]].forEach(([e, o]) => { e.renderOrder = o; });

  // ================================================================ fine lines ==
  // along each of the three threads that come forward a rule as long as the thread, a stroke every .2 micrometres: it goes along with its thread, and stays as long as it is (sarco_rest, its first half); and from
  // each name a line to the thread it names, in that thread's colour
  const NL = 10 + 14 + 4, lines = FX.links(set, NL, { minPx: 1.3, maxPx: 4, light: 1, hot: .15, order: 61 }); root.add(lines); { const c = ['#ff8a58', '#a9d6f5'].map(h => FX.lin(h).map(v => Math.round(255 * Math.sqrt(v)))); for (let i = 0; i < NL; i++) lines.at.iCol.set([...c[i < 10 || i === 24 || i === 25 ? 0 : 1], 0], 4 * i); }
  const line = (i, x0, y0, z0, x1, y1, z1, w, light) => { const P = lines.at.iA, Q = lines.at.iB, e = 4 * i; P[e] = x0; P[e + 1] = y0; P[e + 2] = z0; Q[e] = x1; Q[e + 1] = y1; Q[e + 2] = z1; P[e + 3] = Q[e + 3] = w; lines.at.iCol[e + 3] = 255 * clamp(light, 0, 1); };
  const nameThick = S => s01(4 * S.sarco_in - 7) * (1 - s01(2 * S.sarco_hero)) * (1 - s01(1.6 * S.sarco_ca)) * (1 - S.sarco_gold) * (S.sarco_disc > .02 ? S.sarco_thick : 1), nameThin = S => s01(4 * S.sarco_in - 7) * (1 - s01(2 * S.sarco_hero)) * (1 - s01(1.6 * S.sarco_ca)) * (1 - S.sarco_gold) * (S.sarco_disc > .02 ? S.sarco_thin : 1);
  function drawLines(S, Sn, wide, near, inner) {
    const rule = seg(0, .5, S.sarco_rest) * (1 - S.sarco_gold) * (1 - near), on = inner ? Math.min(1, 3 * rule) : 0, na = inner ? nameThick(S) : 0, nb = inner ? nameThin(S) : 0; lines.visible = on > .003 || na > .003 || nb > .003; if (!lines.visible) return;
    const h = S.sarco_hero, zk = HK[1] * wide + .085 * h + .045, zn = HN[1] * wide + .085 * h + .045, yk = HK[0] * wide + .012 * h, yn = HN[0] * wide + .012 * h, a = yk - .070, b = yn + .052, L = LA * rule;
    line(0, -L, a, zk, L, a, zk, .0046, on); for (let i = 0; i < 9; i++) { const X = -LA + .2 * i, end = i === 0 || i === 8, q = on * (Math.abs(X) <= L + 1e-4 ? 1 : 0); line(1 + i, X, a - (end ? .021 : .010), zk, X, a + (end ? .021 : .010), zk, end ? .0050 : .0036, q); }
    for (let d = 0; d < 2; d++) { const g = d ? 1 : -1, o = 10 + 7 * d, x0 = g * Sn / 2, l = LT * rule; line(o, x0, b, zn, x0 - g * l, b, zn, .0046, on); for (let i = 0; i < 6; i++) { const s = i === 5 ? LT : .2 * i, end = i === 0 || i === 5; line(o + 1 + i, x0 - g * s, b - (end ? .021 : .010), zn, x0 - g * s, b + (end ? .021 : .010), zn, end ? .0050 : .0036, s <= l + 1e-4 ? on : 0); } }
    // (the names: a small stroke beside the word, a line down to the thread)
    const y = .66 * wide, z = Z0 + .10, xa = .30, xb = -.5 * Sn + .30; line(24, xa, y - .028, z, xa, y + .028, z, .0042, na); line(25, xa, y - .028, z, xa - .06, yk + .012, zk, .0030, na); line(26, xb, y - .028, z, xb, y + .028, z, .0042, nb); line(27, xb, y - .028, z, xb + .06, yn + .004, zn, .0030, nb); lines.sent();
  }

  // =============================================================== calcium ==
  // it lies in the wide sacs beside the tubules; set free, it pours in front of the threads and in among them, a cloud, and settles on the thin threads, each bead at its own place along one, and goes along with it. iF: where in the sacs (which one, round it), chance;
  // iT: on which thin thread, how far along, which half; 1: it stays loose
  const NCA = 1500, CA = FX.beads(set, NCA, { rough: .4, glow: 1.0, minPx: .9, uniforms: U, head: HEAD + `
#ifdef attribute
attribute vec4 iF, iT, iV;
` + BENDS + THIN.replace('#ifdef attribute', '').replace('#endif', '') + `
#endif
`, move: `{ float ca = uE.w, t = uW.w, h = iF.w, e = clamp(ca * 1.5 - 0.5 * h, 0.0, 1.0), O = uG.z * ${f(HALF)}, sd = iF.z; vec4 q = section(sd * (O + iF.y * 0.10)); vec3 a = vec3(along(iF.x), q.xy * uG.y + q.zw * 0.04), b = thinAt(iV, iT.x, iT.y) + vec3(0.0, iT.zw * ${f(.0076 * FT)});
    float k = e * e * (3.0 - 2.0 * e), arc = 4.0 * k * (1.0 - k); vec3 w1 = vec3(sin(h * 91.0 + t * 0.7), sin(h * 57.0 + t * 0.9), cos(h * 73.0 + t * 0.8)), w2 = vec3(sin(h * 311.0), sin(h * 173.0), cos(h * 251.0)); P = mix(a, b, k) + arc * (vec3(0.0, 0.02, 0.13 + 0.10 * h) + w1 * 0.045 + w2 * vec3(0.13, 0.07, 0.05)); r = ${f(.0100)} * (0.75 + 0.5 * fract(h * 17.0)) * smoothstep(0.0, 0.06, e) * uN.z * (1.0 - min(uAp.y * 1.5, 1.0)); { float qt = max(uW.y, 0.8 * uW.z * (1.0 - 0.8 * arc)); r *= mix(1.0, iV.w > 0.5 ? 0.7 : 0.30, qt); lit = (0.55 + 0.45 * arc) * mix(1.0, iV.w > 0.5 ? 0.8 : 0.03, qt); } if (e < 0.003 || uN.z < 0.12 || (uAp.x > 0.55 && iV.w < 0.5)) on = 0.0; r *= iV.w > 0.5 ? 1.0 : 1.0 - smoothstep(0.15, 0.5, uAp.x); }`, last: 'vOn = uA * haze(vP, eye);' }); CA.at.iPos.fill(1); { const c = FX.lin(C.calcium).map(x => Math.round(255 * Math.sqrt(x))), a = new Float32Array(4 * NCA), b = new Float32Array(4 * NCA), v = new Float32Array(4 * NCA), front = TN.filter(e => e[2] < .34); for (let i = 0; i < NCA; i++) { CA.at.iCol.set([...c, 200], 4 * i); const ours = i % 11 === 0, e = ours ? HN : front[Math.floor(R() * front.length)], d = R() < .5 ? -1 : 1, s = .10 + (LT - .13) * Math.floor(R() * 14 + .5) / 14, an = R() * TAU, X = d * (SR / 2 - s), sac = (X < 0 ? -1 : 1) * TX + (R() < .5 ? .07 : -.07); a.set([sac + (R() - .5) * .04, R(), R() < .62 ? 1 : -1, (i * .6180339) % 1], 4 * i); b.set([d, s, Math.cos(an), Math.sin(an)], 4 * i); v.set(e, 4 * i); } CA.geometry.setAttribute('iF', new THREE.InstancedBufferAttribute(a, 4)); CA.geometry.setAttribute('iT', new THREE.InstancedBufferAttribute(b, 4)); CA.geometry.setAttribute('iV', new THREE.InstancedBufferAttribute(v, 4)); }
  root.add(CA); CA.sent();

  // ================================================================ the way in ==
  // how large a micrometre is: K0 as the gap chapter has it, U1 with the parted strands before us, U2 with our strand near, U3 at the engine, U4 at the thin thread. F0, F1: what stays in the middle on the way there (root), G0, G1: where that is seen
  const K0 = FB.r / 8, U1 = .068, U2 = .36, U3 = .80, U4 = TH.r / (.0046 * FT), face0 = -3 * SA - (SLIDE - 3 * S0), F1 = [-1.2, 1.2, 0];
  const W0 = [.02 + K0 * (M.gx - face0 - FREE * SA / S0), FB.at[1] + K0 * AT[0], FB.at[2] + K0 * AT[1]], Q = [-.40, HN[0], HN[1]];
  // (there our thread stands a little nearer than the next scene's, on the line from the eye and as much smaller: in front of what is still dark, until its own things have shrunk away)
  const FWD = .14, TE = (() => { const [az, el, d, x, y, z] = TH.view, a = az * D2R, e = el * D2R, c = [x + d * Math.sin(a) * Math.cos(e), y + d * Math.sin(e), z + d * Math.cos(a) * Math.cos(e)]; return TH.at.map((v, i) => lerp(v, c[i], FWD)); })();
  const light = new THREE.Vector3(), KA = new THREE.Vector3(...FX.KEY), KB = new THREE.Vector3(...M.key).normalize(), AN = {}, G = U.uG.value, H = U.uH.value, WK = U.uW.value, E = U.uE.value, NN = U.uN.value, L = U.uL.value, MM = U.uM.value, T2 = U.uT2.value; for (const k of ['fibre', 'fibril', 'lattice', 'titin', 'thick', 'thin', 'disc']) AN[k] = [0, 0, 0];
  const alongNow = (X, Sn) => { const k = Math.floor(X / S0 + .5), u = X - S0 * k, a = Math.abs(u); return k * Sn + Math.sign(u) * (Math.min(a, LA) + Math.max(a - LA, 0) * (Sn / 2 - LA) / (S0 / 2 - LA)); };
  const OURS = [[thin, thinL], [thickRods, thickL], [heads, headL], [dots, dotL]].map(([e, l]) => [e.geometry, l.filter(q => q[3] === 1).length, l.length]);
  function update(S, t) {
    const v = clamp(S.sarco_in, 0, 2), a = S.sarco_a === undefined ? 1 : S.sarco_a, v1 = clamp(v, 0, 1), v2 = clamp(2 * v - 2, 0, 1), v3_ = clamp(2 * v - 3, 0, 1), pull = S.sarco_pull, gold = S.sarco_gold, next = S.head_a || 0, near = v < 1.9 ? 0 : Math.max(s01(S.sarco_near || 0), s01(next * 1.4));
    const Sr = lerp(lerp(SA, S0, seg(.1, .9, v1)), SR, s01(v3_)), Sn = Sr * (1 - (1 - SP / SR) * pull), wide = Math.sqrt(Sr / Sn), e1 = s01(v1), e2 = s01(v2), e3 = s01(v3_);
    let k = Math.exp(lerp(lerp(lerp(Math.log(K0), Math.log(U1), seg(.10, 1, v1)), Math.log(U2), e2), Math.log(U3), e3)), x, y, z; const faceX = alongNow(-SLIDE, Sn);
    { const go = seg(0, .80, v1), q0 = faceX + FREE * SA / S0 - 1.5, fx0 = lerp(q0, F1[0], go), fy0 = lerp(-AT[0], F1[1], go), fz0 = lerp(-AT[1], F1[2], go), wx0 = W0[0] + K0 * (face0 + FREE * SA / S0 - 1.5), wy0 = W0[1] - K0 * AT[0], wz0 = W0[2] - K0 * AT[1];
      const Fx = lerp(fx0, 0, e2), Fy = lerp(fy0, 0, e2), Fz = lerp(fz0, 0, e2); x = lerp(lerp(wx0, 0, go), 0, e2) - k * Fx; y = lerp(wy0, 0, go) - k * Fy; z = lerp(wz0, 0, go) - k * Fz; }
    if (near > 0) { const kn = Math.exp(lerp(Math.log(k), Math.log(U4 * (1 - FWD)), near)), qx = Q[0] + (SR - Sn) / 2, qy = Q[1] * wide + .012, qz = Q[2] * wide + .085; x = lerp(k * qx, TE[0], near) - kn * qx; y = lerp(k * qy, TE[1], near) - kn * qy; z = lerp(k * qz, TE[2], near) - kn * qz; k = kn; }
    root.scale.setScalar(k); root.position.set(x, y, z);
    const open = seg(.05, .80, v3_), part = seg(.30, 1, v1), back = seg(.10, .95, v2), edge = -17.6 * seg(.06, .80, v1), behind = lerp(5, -.35, s01((a - .62) / .33)); { const q = seg(.2, .8, v1); U.uSk.value.set(.5 - 1.1 * q, .38 + .62 * q, .35 * seg(0, .25, v1), 0); }
    G.set(Sn, wide, open, part); NN.set(1 - seg(.62, .92, next), 1 - seg(.62, .92, next), 1 - seg(.38, .80, next), back);
    fib.scale.set(Sn / S0, wide, wide); fib.position.set(faceX, -AT[0] * wide, -AT[1] * wide); skin.scale.x = S0 / SA; E.set(edge, v < .05 ? behind : 0, seg(.55, 1, S.sarco_rest), S.sarco_ca);
    const dark = 1 - .94 * seg(0, .75, v2); T2.set(S.sarco_sig > 0 && S.sarco_sig < 1 ? S.sarco_sig : -1, dark, 0, 0);
    H.set(lerp(lerp(9, 1.5, e1), lerp(.8, .55, e3), e2), lerp(.35, 1.5, e2), lerp(lerp(9, 1.6, e2), lerp(1.24, 1.0, near), e3), lerp(.6, 3.2, e3));
    { const q = seg(.15, .7, v1); fx.gain(lerp(1.0, 1.62, q), lerp(.95, .50, q), lerp(1, .55, q), lerp(1.05, 1, q)); } WK.set(S.sarco_ca, gold, S.sarco_hero, t); light.copy(KA).lerp(KB, seg(.12, .8, v1) * (1 - near)).normalize(); uKey.value.copy(light);
    // (which part of the engine has the light: a word may bring one kind of thread forward, and the others step back)
    { const d = S.sarco_disc, tk = S.sarco_thick, tn = S.sarco_thin, some = Math.max(d, tk, tn) * (1 - Math.min(d, tk, tn)); L.set(lerp(1, .55 + 1.05 * d, some), lerp(1, .22 + 1.13 * tk, some), lerp(1, .22 + 1.13 * tn, some), lerp(1, .15, e3)); }
    { const q = S.sarco_sweep; MM.set(lerp(-3, 16, q), 1.5 * s01(4 * q) * s01(4 * (1 - q)), 0, 0); const p = S.sarco_beat; if (p > 0 && p < 3) { const w = p - Math.floor(p); MM.z = Math.floor(p) - 1; MM.w = s01(w * 4) * s01((1 - w) * 3); } else MM.w = 0; }
    { const q = seg(.55, 1, v3_) * (1 - seg(.2, .8, near)); far.material.uniforms.uFar.value = q; far.visible = q > .01; } const inner = v > 1.52, share = 1 - near, wasIn = NN; fib.visible = v < 1.42; strands.visible = beans.visible = v > .002; bundle.visible = nuclei.visible = v > .002 || a > .999; ropes.visible = ropes2.visible = v > .02 && back < .99; tube.visible = v > .02 && near < .97; rings.visible = v > .3 && near < .97; net.visible = v > 1.6 && near < .5; discs.visible = inner && near < .97;
    thin.visible = inner && wasIn.z > .03; thickRods.visible = inner && wasIn.y > .03; ties.visible = thickRods.visible && share > .03 && WK.z < .98; heads.visible = golden.visible = titin.visible = inner && wasIn.x > .03; dots.visible = inner && wasIn.z > .03; CA.visible = v > 1.8 && S.sarco_ca > .003 && wasIn.z > .03; rest.visible = S.sarco_rest > .56 && v > 1.9 && near < .5; U.uAp.value.set(seg(.50, 1, near), .18 * seg(.25, 1, near) + .58 * seg(0, 1, next), 0, 0);
    { const alone = U.uAp.value.x > .98; for (let i = 0; i < OURS.length; i++) { const q = OURS[i]; q[0].instanceCount = alone ? q[1] : q[2]; } if (alone) titin.visible = ties.visible = false; }   // (ours stand first in each list)
    const at = (o, X, Y, Z) => { o[0] = x + k * X; o[1] = y + k * Y; o[2] = z + k * Z; }; if (v < .5) { AN.fibre[0] = FB.at[0]; AN.fibre[1] = FB.at[1]; AN.fibre[2] = FB.at[2]; } else at(AN.fibre, 0, .62, .1);
    at(AN.fibril, 4.6, -1.0, .4); at(AN.lattice, 0, .2, .3); at(AN.titin, -.5 * Sn + .20, HK[0] - .085, HK[1] + .09); at(AN.thick, .30, .66 * wide, Z0 + .10); at(AN.thin, -.5 * Sn + .30, .66 * wide, Z0 + .10); drawLines(S, Sn, wide, near, inner); at(AN.disc, .5 * Sn, .60 * wide, 0);
  }

  return Object.assign(set, {
    params: { sarco_in: 0, sarco_ca: 0, sarco_pull: 0, sarco_gold: 0, sarco_near: 0, sarco_hero: 0, sarco_disc: 0, sarco_thick: 0, sarco_thin: 0, sarco_rest: 0, sarco_sig: 0, sarco_sweep: 0, sarco_beat: 0 }, mood: { top: '#120a0f', low: '#080406', pool: '#33171d', size: 1.0, up: .04 }, update,
    cam: { default: [26, 12, 2.7, 0, 0, 0], fibre: FB.view, fibril: [34, 13, 2.8, 0, 0, 0], bundle: [26, 9, 2.5, .06, -.04, 0], strand: [25, 9, 3.0, -.30, 0, 0], rope: [24, 10, 2.9, 0, 0, 0], lattice: [60, 13, 1.5, 1.42, 0, 0], stripe: [36, 13, 3.0, -.05, 0, 0], stripe2: [19, 9, 3.05, -.07, 0, 0], threads: [2, 6, 3.0, -.15, .03, 0], titin: [-4, 8, 1.8, -.60, .02, .25], titin2: [-10, 6, 1.62, -.60, .02, .25], thread: TH.view },
    anchors: { fibre: () => AN.fibre, fibril: () => AN.fibril, lattice: () => AN.lattice, titin: () => AN.titin, thick: () => AN.thick, thin: () => AN.thin, disc: () => AN.disc },
    labels: [{ text: () => [T('lbl.fibril'), ''], at: 'fibril', alpha: S => s01(3 * S.sarco_in - 2) * (1 - s01(3 * S.sarco_in - 3)) }, { text: () => [T('lbl.thick'), ''], at: 'thick', alpha: nameThick }, { text: () => [T('lbl.thin'), ''], at: 'thin', cls: 'cyn', alpha: nameThin }, { text: () => [T('lbl.titin'), ''], at: 'titin', cls: 'amb', alpha: S => S.sarco_gold * (1 - s01(2 * (S.sarco_near || 0))) }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['fibre', T('ctl.sarco.fibre')], ['fibril', T('ctl.sarco.fibril')], ['stripe', T('ctl.sarco.stripe')], ['titin', T('ctl.sarco.titin')]] }, { key: 'pull', label: T('ctl.sarco.pull'), options: [['work', T('ctl.sarco.work')], ['long', T('ctl.sarco.long')], ['short', T('ctl.sarco.short')]] }],
    explore(c) { const p = (c.t % 7) / 7, w = c.pull === 'work', ti = c.view === 'titin', eng = c.view === 'stripe' || ti; return { sarco_in: c.view === 'fibre' ? 0 : c.view === 'fibril' ? 1 : 2, sarco_pull: w ? s01((p - .04) / .40) * (1 - s01((p - .54) / .34)) : c.pull === 'short' ? 1 : 0, sarco_ca: w ? s01(p / .14) * (1 - s01((p - .46) / .16)) : c.pull === 'short' ? 1 : 0, sarco_gold: ti ? 1 : 0, sarco_hero: eng && !ti ? .5 : 0, sarco_rest: eng && !ti ? 1 : 0 }; },
  });
};
SETS.sarco.fit = { fibril: [0, 0, .5, 0, 0, 0], bundle: [0, 0, .5, 0, 0, 0], strand: [0, 0, .5, 0, 0, 0], rope: [0, 0, .9, 0, 0, 0], stripe: [0, 0, 1.45, 0, 0, 0], stripe2: [0, 0, 1.45, 0, 0, 0], threads: [0, 0, 1.45, 0, 0, 0], titin: [0, 0, .25, 0, 0, 0], titin2: [0, 0, .25, 0, 0, 0] };
SETS.sarco.narrow = { stripe: 1.3, stripe2: 1.3, threads: 1.3 };
// ---- the thin thread as a picture (src/models/sarco.mjs, rope): bytes, for its slopes must be exact
{
  let made = null; SETS.sarco.rope = () => { if (!made) { const [W, H] = MODELS.meta('sarco').rope; made = new THREE.DataTexture(new Uint8Array(MODELS.arr('sarco', 'rope')), W, H, THREE.RGBAFormat, THREE.UnsignedByteType); made.wrapS = THREE.RepeatWrapping; made.wrapT = THREE.ClampToEdgeWrapping; made.minFilter = THREE.LinearMipmapLinearFilter; made.magFilter = THREE.LinearFilter; made.generateMipmaps = true; made.anisotropy = 4; made.needsUpdate = true; made.name = 'sarco/rope'; } return made; };
  SETS.sarco.prep = ms => MODELS.prep('sarco', ms) && !!(!SETS.gap || !SETS.gap.skin || SETS.gap.skin(Math.max(4, ms || 8))); SETS.sarco.pics = true;
}
