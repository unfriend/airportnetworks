// The inside of a muscle fibre, from its cut end down to its threads (data/sarco.bin, src/models/sarco.mjs; what is measured and what is drawn: src/notes/sarco.md).
// sarco_in 0: the fibre the gap chapter leaves; to 1 we go along it to where it is cut: the outlines of a real micrograph made solid; one strand comes out; to 2 one of its stripes
// comes near, its lace is drawn aside like a curtain and its surface opens into threads. All of it is one model in micrometres (root), and one long zoom. sarco_near (0 to 1): to one thin thread,
// where the next scene takes over (MUSCLE_DATA.join.thread). The small round things (threads, heads, springs) are flat pieces that face you and work out in each pixel what is round.
SETS.sarco = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('sarco'), D = MUSCLE_DATA, J = D.join, C = D.colours, FB = J.fibre, TH = J.thread, M = MODELS.meta('sarco'), fx = FX.of(set), PI = Math.PI, TAU = 2 * PI, D2R = PI / 180, R = K.rng(23);
  const A = n => MODELS.arr('sarco', n), s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, seg = (a, b, x) => s01((x - a) / (b - a)), f = v => Number(v).toFixed(5), u1 = v => ({ value: v }), v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) }), col = h => `vec3(${FX.lin(h).map(f).join(', ')})`;
  const root = new THREE.Group(), fib = new THREE.Group(); set.group.add(root); root.add(fib); 
  const { S0, S1, SA, thick: LA, thin: LT, cut: CUT, tri: TX, a: LAT, bare: BARE, crown: CROWN } = M, AT = M.at;

  // ============================================================ what the shaders share ==
  // uG: x the sarcomere's length now, y how much wider all of it is, z how far the lace is drawn aside, w how far the strand's surface has sunk in among the threads
  // uN: how big the heads and the titin, the thick threads, the thin ones still are (they give way to the next scene's)
  // uH: haze: how far behind the middle it begins, how fast; how far to the left it begins, how fast. uW: heads awake, gold, the light on all but titin, time
  const FRONT = .215, HALF = .262, FD = (() => { const i = 4 * Math.round(FRONT * 64), q = A('sec'); return `vec2(${f(q[i + 2])}, ${f(q[i + 3])})`; })();   // (where round the strand the lace opens: a share of the way from straight up towards you; how far to either side)
  const uKey = v3(...FX.KEY), U = { uKey, uG: v4(S0, 1, 0, 0), uH: v4(9, 0, 9, 0), uW: v4(0, 0, 1, 0), uE: v4(0, 0, 0, 0), uN: v4(1, 1, 1, 0), uSec: { value: Array.from({ length: 64 }, (_, i) => new THREE.Vector4(...A('sec').subarray(4 * i, 4 * i + 4))) }, uFace: { value: MODELS.tex('sarco', 'face') }, uBand: { value: MODELS.tex('sarco', 'band', { repeat: true }) }, uSlope: { value: MODELS.tex('sarco', 'slope', { repeat: true }) }, uRope: { value: SETS.sarco.rope() } };
  const HEAD = `
uniform vec4 uG, uH, uW, uE, uN; const float S0 = ${f(S0)}, LA = ${f(LA)}, LT = ${f(LT)};
float hash1(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise2(vec2 p) { vec2 i = floor(p), g = p - i; g = g * g * (3.0 - 2.0 * g); return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), g.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), g.x), g.y); }
#ifdef attribute
uniform vec4 uSec[64];
// how much of the light reaches the eye from P: lost behind the middle, and to the left
float haze(vec3 P, vec3 eye) { float h = max(-dot(P, normalize(eye)) - uH.x, 0.0) * uH.y, l = max(-P.x - uH.z, 0.0) * uH.w; return exp2(-h * sqrt(h) - l * sqrt(l)); }
// a place along the strand at rest -> now: the dark band keeps its length, the light one gives way
float along(float X) { float k = floor(X / S0 + 0.5), u = X - S0 * k, a = abs(u); return k * uG.x + sign(u) * (min(a, LA) + max(a - LA, 0.0) * (uG.x * 0.5 - LA) / ${f(S0 / 2 - LA)}); }
// how far the lace is rolled back there (micrometres round the strand, to either side)
float rolled(float X) { return uG.z * ${f(M.round)} * ${f(HALF)} * smoothstep(-4.4, -1.2, X); }
vec4 section(float s) { float x = fract(s) * 64.0, i = floor(x); int a = int(i), b = a == 63 ? 0 : a + 1; return mix(uSec[a], uSec[b], x - i); }
#endif
`, HAZED = 'vOn = uA * haze(vP, eye);';
  const own = (o, more) => Object.assign({}, o, { uniforms: Object.assign({}, U, o.uniforms), head: HEAD + (o.head || ''), last: (o.last || '') + HAZED });
  const add = (g, o, to) => { const m = FX.solid(set, own(Object.assign({ geo: g }, o))), e = new THREE.Mesh(g, m); e.frustumCulled = false; (to || root).add(e); return e; };
  // a mesh of src/models/sarco.mjs: places in 16 bits, normals in 8, [rough, metal, open, sun], aM: four numbers more
  const mesh = (n, index = n) => { const g = new THREE.BufferGeometry(), a = (k, x, w) => g.setAttribute(k, new THREE.BufferAttribute(x, 4, w)); a('position', A(n + '_p'), true); a('normal', A(n + '_n'), true); a('aMat', A(n + '_b'), true); g.setIndex(new THREE.BufferAttribute(A(index + '_i'), 1)); let more = null; try { more = A(n + '_m'); } catch (e) { more = null; } if (more) a('aM', more, false); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); g.name = 'sarco/' + n; return g; };

  // the stripes: u from the M line, S the sarcomere, w a pixel: dark band, its lighter middle, the light band, the thin dark Z line
  const STRIPES = `
vec3 stripes(float u, float S, float w) {
  float h = max(S * 0.5 - LT, 0.0), a = 1.0 - smoothstep(LA - 0.02 - w, LA + 0.02 + w, u), m = 1.0 - smoothstep(h - 0.02 - w, h + 0.02 + w, u), z = smoothstep(S * 0.5 - 0.055 - w, S * 0.5 - 0.03, u) * min(1.0, 0.055 / max(w, 0.055));
  vec3 c = mix(${col('#74443e')}, mix(${col('#5c1f1b')}, ${col('#78372d')}, m), a); return mix(c, ${col('#2b0f0d')}, 0.85 * z);
}
`;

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
  { float lip = (1.0 - smoothstep(0.0, 0.5, vK.y)) * step(0.001, uE.w); m.col = mix(m.col, ${col('#a86a58')}, 0.65 * lip); }` }, fib);

  // ============================================================== the bundle ==
  // the fibre's inside: real outlines; the cut faces wear the micrograph they were taken from; the sides their stripes and the lace, a picture of the one on our strand
  // Two materials, for the sake of a headset: it may fill the view, so that nothing is worked out in a pixel that a picture can hold (two or three reads each, no noise). The faces: the picture times one
  // number, its light times one colour, and a colour of its own, all three from the corners. The sides: one sarcomere's surface with the lace on it, as src/models/sarco.mjs has painted it
  const SHADED = `{ vec2 e = vO.yz - vec2(${f(AT[0])}, ${f(AT[1])}), l = normalize(uKey.yz); float s = dot(e, l), c = abs(e.x * l.y - e.y * l.x), on = smoothstep(0.0, 1.2, uE.z); m.sun *= 1.0 - 0.85 * on * smoothstep(0.75, 0.40, c) * smoothstep(0.1, -0.35, s) * smoothstep(-0.9 * uE.z - 0.6, -0.4 * uE.z, s); m.open *= 1.0 - 0.45 * on * exp(-max(length(e) - 0.5, 0.0) * 2.2); }`;
  const gB = mesh('bundle'), bundle = add(gB, { rough: .60, wrap: .12, col: '#ffffff', grain: { tile: 5, scale: 2.2, bump: .36, col: .14, rough: .25 }, head: `varying vec3 vO, vX, vY; varying vec4 vF;
#ifndef attribute
uniform sampler2D uFace;
#else
attribute vec4 aM;
#endif
` + STRIPES, move: `p *= ${f(M.box.bundle)}; n = normalize(n); vO = p; { float kd = aM.z * 0.001, sd = aM.w * 0.001, u = abs(fract((p.x - aM.y * 0.001 + 1.95 + 0.30 * (noise2(p.yz * 1.3 + 3.0) - 0.5)) / S0 + 0.5) - 0.5) * S0; vF = vec4(vec2(p.z / 0.016 + ${f(M.pic[1])}, p.y / 0.016 + ${f(M.pic[2])}) / 1120.0, 0.0, 1.0); vX = vec3(0.0); vY = vec3(0.0);
    if (kd < 1.5) { vF.z = 0.18 * (0.86 + 0.28 * sd); vX = stripes(u, S0, 0.10) * 3.9 * (0.86 + 0.28 * sd); } else if (kd < 2.5) vY = ${col('#4c2f3a')}; else if (kd < 3.5) vF.z = 0.9; else if (kd < 4.5) vY = ${col('#524058')}; else if (kd < 5.5) { vF.z = 0.40; vY = ${col('#4a3853')} * 0.35; } else { vF.z = 0.85; vF.w = 0.0; vBake.x *= 0.6; } }`,
    body: `vec3 pic = texture2D(uFace, vF.xy).rgb; pic *= pic; m.col = (pic * vF.z + vX * dot(pic, vec3(0.333)) + vY * (0.6 + 0.8 * g.z)) * (0.93 + 0.14 * g.z); if (vF.w < 0.5) m.col *= smoothstep(0.30, 0.62, length(vO.yz - vec2(${f(AT[0])}, ${f(AT[1])}))); ${SHADED} { float e = dot(m.n, normalize(vV)); m.rough = mix(1.0, m.rough, smoothstep(0.30, 0.75, e)); m.col *= 1.0 + 1.6 * smoothstep(0.65, 0.15, e); }` }, fib);
  const strands = add(mesh('bundle', 'strands'), { rough: .44, wrap: .12, col: '#ffffff', head: `varying vec4 vM; varying vec3 vT;
#ifndef attribute
uniform sampler2D uBand, uSlope;
#else
attribute vec4 aM;
#endif
`, move: `p *= ${f(M.box.bundle)}; n = normalize(n); { vec4 q = aM * 0.001; vM = vec4((p.x - q.y + 1.95) / S0 + 0.5, (q.x + q.w * 3.0) / ${f(M.round)}, 0.80 + 0.40 * q.w, 0.0); vT = normalize(cross(n, vec3(1.0, 0.0, 0.0))); }`,
    body: `vec3 b = texture2D(uBand, vM.xy).rgb; vec2 l = texture2D(uSlope, vM.xy).rg - 0.5; m.col = b * b * vM.z; m.n = normalize(m.n + vec3(1.0, 0.0, 0.0) * (l.x * 1.5) + vT * (l.y * 1.5));` }, fib);

  // on the sides: mitochondria in the grooves, nuclei flat on top of the strands
  const bean = (a, b) => { const P = [], I = []; for (let j = 0; j <= b; j++) for (let i = 0; i < a; i++) { const v = PI * j / b, w = TAU * i / a; P.push(Math.cos(v), Math.sin(v) * Math.cos(w), Math.sin(v) * Math.sin(w)); } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const p = j * a + i, q = j * a + (i + 1) % a; if (j) I.push(p, p + a, q); if (j < b - 1) I.push(q, p + a, q + a); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
  const SD = A('side'), ns = SD.length / 8, nn = M.nuclei.length, OUTR = a => { const n = M.outline.length; let u = a / TAU * n; u = ((u % n) + n) % n; const i = Math.floor(u); return lerp(M.outline[i], M.outline[(i + 1) % n], u - i); };
  const copies = (g0, n, attrs) => { const g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.instanceCount = n; for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(attrs[k], attrs[k].length / n)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
  let beans, nuclei; { const a = new Float32Array(4 * ns), b = new Float32Array(4 * ns); for (let i = 0; i < ns; i++) { const e = 8 * i, r = OUTR(SD[e + 2]) - SD[e + 3]; a.set([-(CUT - S0 / 2) - S0 * SD[e] + SD[e + 1], r, SD[e + 2], SD[e + 7]], 4 * i); b.set([SD[e + 4], SD[e + 5], SD[e + 6], R()], 4 * i); }
    const c = new Float32Array(4 * nn), d = new Float32Array(4 * nn); M.nuclei.forEach((q, i) => { c.set([q[0], Math.min(OUTR(q[1] - .13), OUTR(q[1]), OUTR(q[1] + .13)) - .38, q[1], PI / 2], 4 * i); d.set([q[2], q[4], q[3], 2 + i], 4 * i); });
    const LUMP = { rough: .46, wrap: .3, grain: { tile: 5, scale: 3, bump: .35, col: .2, rough: .2 }, head: `varying vec4 vM; varying vec3 vO;
#ifdef attribute
attribute vec4 iB, iC;
#endif
`, move: `{ vec3 a = vec3(p.x * iC.x, p.y * iC.y, p.z * iC.z), e = n / iC.xyz; a.y += -0.10 * a.x * a.x / 8.0 * (1.0 - step(1.5, iC.w)); if (iC.w < 1.5) { a.yz *= 1.0 + 0.16 * sin(p.x * 5.0 + iC.w * 40.0); a.z += 0.35 * iC.z * sin(p.x * 2.6 + iC.w * 31.0); }
    float c = cos(iB.w), s = sin(iB.w); vec3 q1 = vec3(s * a.x - c * a.z, a.y, c * a.x + s * a.z), n1 = vec3(s * e.x - c * e.z, e.y, c * e.x + s * e.z);   // (x along the fibre, y outwards, z round it)
    float th = iB.z + q1.z / iB.y, ct = cos(th), st = sin(th); p = vec3(iB.x + q1.x, vec2(ct, st) * (iB.y + q1.y)); n = normalize(vec3(n1.x, vec2(ct, st) * n1.y + vec2(-st, ct) * n1.z)); vO = p; if (iB.x < uE.x - 1.2 && iC.w < 1.5) on = 0.0; vM = vec4(iC.w, clamp(n1.y / length(n1) * 0.5 + 0.5, 0.0, 1.0), 0.0, 0.0); vBake.x = mix(0.25, 1.0, vM.y); vBake.y = mix(0.35, 1.0, vM.y); }`,
      body: `if (vM.x > 1.5) { vec2 w = vec2(vO.x, atan(vO.z, vO.y) * 8.0); float c = texture(uGrain, vec3(w * 0.11, 5.0)).z * 0.7 + 0.3 * g.z; m.col = mix(${col('#3a2a40')}, ${col('#66526d')}, smoothstep(0.34, 0.66, c)); } else m.col = mix(${col('#50303c')}, ${col('#7b525f')}, fract(vM.x * 7.0)) * (0.80 + 0.4 * g.z);` }; beans = add(copies(bean(6, 5), ns, { iB: a, iC: b }), LUMP, fib); nuclei = add(copies(bean(18, 12), nn, { iB: c, iC: d }), LUMP, fib); }

  // ============================================================== our strand ==
  // its surface: a tube with the strand's own outline; as the stripe opens it sinks in among the threads and stays there, dark, behind them
  const XS = []; for (let k = -6; k <= 0; k++) for (const u of [-1.3, -1.2, -.8, -.4, 0, .4, .8, 1.2]) XS.push(k * S0 + u); XS.push(1.3, 1.4, 1.8, CUT - .035);
  const gT = (() => { const P = [], I = [], n = 64, m = XS.length; for (const x of XS) for (let i = 0; i <= n; i++) P.push(x, i / n, 1); for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } const e = P.length / 3; for (const [x, r] of [[CUT - .035, 1], [CUT, .94]]) for (let i = 0; i <= n; i++) P.push(x, i / n, r); for (let i = 0; i < n; i++) I.push(e + i, e + i + 1, e + n + 1 + i, e + i + 1, e + n + 2 + i, e + n + 1 + i); const c = P.length / 3; P.push(CUT, 0, 0); for (let i = 0; i <= n; i++) P.push(CUT, i / n, .94); for (let i = 0; i < n; i++) I.push(c, c + 1 + i, c + 2 + i);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => (i % 3 === 0 && i / 3 >= c ? 1 : 0)), 3)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; })();
  const body = add(gT, { rough: .46, wrap: .12, head: `varying vec4 vM, vF;
#ifndef attribute
uniform sampler2D uFace, uSlope;
#endif
` + STRIPES, move: `{ vec4 q = section(p.y); float X = p.x, lid = n.x, sink = uG.w * smoothstep(-1.9, -1.5, X), r = p.z * mix(1.0, 0.60, sink); vM = vec4(p.y * ${f(M.round)}, X, lid, sink); vF = vec4(vec2((q.y * p.z + ${f(AT[1])}) / 0.016 + ${f(M.pic[1])}, (q.x * p.z + ${f(AT[0])}) / 0.016 + ${f(M.pic[2])}) / 1120.0, -q.w, q.z); X -= 0.06 * sink * step(${f(CUT - .1)}, X); p = vec3(along(X), q.xy * r * uG.y); n = lid > 0.5 ? vec3(1.0, 0.0, 0.0) : vec3(p.z < 0.97 && X > 1.9 ? 0.6 : 0.0, q.zw); }`,
    body: `if (vM.w > 0.99) { m.col = vec3(0.022, 0.006, 0.006); m.open = 0.35; m.sun = 0.2; }
  else { if (vM.z > 0.5) { vec3 pic = texture2D(uFace, vF.xy).rgb; m.col = pic * pic * 0.85; }
    else { float q = vM.y / S0 + 0.5, u = abs(fract(q) - 0.5) * S0, ln = vM.x / 0.0382, fine = 1.0 - smoothstep(0.25, 0.7, fwidth(ln)), sn = sin(6.28318 * ln); u = u < LA ? u : LA + (u - LA) * (uG.x * 0.5 - LA) / ${f(S0 / 2 - LA)}; vec3 l = texture2D(uSlope, vec2(q - 0.008, (vM.x + 0.03) / ${f(M.round)})).rgb;
      m.col = stripes(u, uG.x, 0.5 * fwidth(vM.y)) * (1.0 + 0.30 * fine * sn) * (1.0 - 0.60 * l.b * (1.0 - vM.w)); m.n = normalize(m.n + vec3(0.0, vF.zw) * (fine * 0.8 * sn)); }
    m.col *= mix(1.0, 0.10, vM.w); m.open *= mix(1.0, 0.35, vM.w); m.sun *= mix(1.0, 0.2, vM.w); }` });

  // =============================================================== the threads ==
  // a flat piece that faces you, two corners at each step along it; rod(c, t, r): c on its axis, t along it, r its half width: gives the piece its place and hands the pixel its frame: vSide across, vFace
  // towards you, vQ: across (-1 to 1), along (micrometres), a share of its true width where it would be thinner than a pixel
  const tent = steps => { const P = [], I = []; steps.forEach((s, i) => { P.push(-1, s, 0, 0, s, 0, 1, s, 0); if (i) { const a = 3 * i - 3; for (const b of [a, a + 1]) I.push(b, b + 3, b + 1, b + 1, b + 3, b + 4); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); return g; };   // (the same with a ridge towards you: where such pieces meet, each stops where the other begins)
  const strip = steps => { const P = [], I = []; steps.forEach((s, i) => { P.push(-1, s, 0, 1, s, 0); if (i) { const a = 2 * i - 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); return g; };
  const ROD = `
varying vec3 vSide, vFace, vTan; varying vec4 vQ, vZ;
#ifdef attribute
void rodAt(mat4 W, vec3 eye, vec3 c, vec3 t, float r, float side, out vec3 P, out vec3 E) {
  P = (W * vec4(c, 1.0)).xyz; vTan = normalize(mat3(W) * t); E = eye - P; vSide = normalize(cross(E, vTan)); vFace = normalize(cross(vTan, vSide)); if (dot(vFace, E) < 0.0) vFace = -vFace;
  float k = length(W[1].xyz), px = fxWide(fxClip(P)), big = max(r * k, 0.75 * px); vQ.x = side; vQ.z = r * k / big; vQ.w = big / k; P += vSide * (big * side); E = eye - P;
}
// on the strand's far side, where nobody sees it
bool turned(mat4 W, vec3 eye, vec3 P, vec2 o) { return dot(normalize(mat3(W) * vec3(0.0, o)), normalize(eye - P)) < -0.42; }
vec3 shiver(vec3 c, float n) { float t = uW.w; return 0.0010 * vec3(0.4 * sin(t * 2.3 + n * 17.0), sin(t * 3.1 + n * 23.0 + c.x * 3.0), sin(t * 2.7 + n * 31.0 + c.x * 2.6)); }
#endif
`;
  const RODEND = 'vV = eye - vP; vBk = fxBack(normalize(mat3(uS) * -vV));';
  // what a pixel covers of the piece (cov) goes out as alpha, which the picture's samples take as their share
  // and their light is a plain one, without the studio's mirror: they may fill a headset's view two or three deep
  const MATT = `
#ifndef attribute
vec3 matt(Mat m, vec3 V) {
  float nk = dot(m.n, uKey), w = m.wrap, e = 1.0 - clamp(dot(m.n, V), 0.0, 1.0), s = max(dot(m.n, normalize(V + uKey)), 0.0); s *= s; s *= s; s *= s; s *= s;
  vec4 n1 = vec4(m.n, 1.0); vec3 k3 = clamp((vec3(nk) + w * vec3(1.0, 0.45, 0.3)) / (1.0 + w * vec3(1.0, 0.45, 0.3)), 0.0, 1.0), all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0);
  return (m.col * (uKeyC * k3 * (m.sun * uGain.x) + all * (m.open * uGain.y)) + uKeyC * ((0.10 + m.coat) * s * m.sun * uGain.x) + all * (0.10 * e * e * e * m.open) + m.emi) * uGain.w;
}
#endif
`;
  const round = (g, o) => { const e = add(g, Object.assign({ rough: .55 }, o, { head: ROD + MATT + (o.head || ''), body: 'float cov = vQ.z; ' + o.body + ' if (cov < 0.03) discard;' })), m = e.material; m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = uAR[^;]*;/, 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) * cov : vec4(fxFin(mix(vBk, c, vOn)), cov);').replace('vec3 c = fxLight(m, V);', 'vec3 c = matt(m, V);'); if (!/, cov\);/.test(m.fragmentShader) || !/= matt\(/.test(m.fragmentShader)) throw new Error('sarco: the end of FX.solid has changed'); m.alphaToCoverage = true; return e; };
  // deep in the bundle less light: x how far in (micrometres), n against the way out
  const DIM = `
#ifndef attribute
void dim(inout Mat m, float deep, vec2 out2) { float o = dot(m.n.yz, out2), l = smoothstep(-0.30, 0.35, dot(out2, ${FD})); m.open *= exp(-deep * 13.0) * (0.58 + 0.42 * o) * mix(0.55, 1.0, l); m.sun *= exp(-deep * 20.0) * smoothstep(-0.55, 0.45, o + 0.25) * mix(0.30, 1.0, l); }
#endif
`;
  const TK = A('thick'), TN = A('thin'), nk = TK.length / 4, nt = TN.length / 8, NEARLY = .085, SEEN = .20;

  // ---- thin: two strands of beads round each other, a cord in each groove. aH: place among the thick ones, place in the Z disc; aZ: its Z disc (in sarcomeres), which way it goes, how deep, from where; aY: to where, chance, outwards
  const thinL = []; const OUTT = i => TN[8 * i + 7];
  const thinAt = (i, z, d, from, to) => { const e = 8 * i, sq = d < 0 ? 2 : 4; thinL.push([TN[e], TN[e + 1], TN[e + sq], TN[e + sq + 1], z, d, TN[e + 6], from, to, (i * .6180339 + z * .37 + d * .21) % 1, Math.cos(OUTT(i)), Math.sin(OUTT(i))]); };
  for (let i = 0; i < nt; i++) { const deep = TN[8 * i + 6]; if (deep < SEEN - .03) { thinAt(i, -.5, 1, -.045, LT); thinAt(i, .5, -1, -.045, LT); thinAt(i, .5, 1, -.045, CUT - S0 / 2 + .012 * ((i * .37) % 1)); if (deep < .09) thinAt(i, -.5, -1, -.045, LT); } else thinAt(i, .5, 1, .25, CUT - S0 / 2 + .012 * ((i * .37) % 1)); }
  const first = (L, d, near) => { const by = (p, q) => p[d] - q[d], a = L.filter(near).sort(by), b = L.filter(e => !near(e)).sort(by), n = a.length; L.forEach((e, i) => { L[i] = i < n ? a[i] : b[i - n]; }); return n; };   // (those the last close view needs stand first, and the outer ones before the inner)
  const n1 = first(thinL, 6, e => e[4] === -.5 && e[5] === 1 && e[6] < .15);
  const cols = (L, at, w) => { const a = new Float32Array(L.length * w); L.forEach((e, i) => { for (let k = 0; k < w; k++) a[w * i + k] = e[at + k]; }); return a; };
  const lit4 = L => ({ iA: cols(L, 0, 4), iB: cols(L, 4, 4), iC: cols(L, 8, 4) }), IN4 = `
#ifdef attribute
attribute vec4 iA, iB, iC;
#endif
`;
  const thin = round(copies(strip([-.045, .03, .09, .15, .24, .6, LT]), thinL.length, lit4(thinL)), { head: IN4 + DIM + `
#ifndef attribute
uniform sampler2D uRope;
#endif
`, last: `{ float s = clamp(position.y, iB.w, iC.x), e = smoothstep(0.04, 0.25, s), e2 = smoothstep(0.04, 0.25, s + 0.02), side = position.x; vec2 a = mix(iA.zw, iA.xy, e) * uG.y, b = mix(iA.zw, iA.xy, e2) * uG.y;
    vec3 c = vec3(iB.x * uG.x + iB.y * s, a), t = vec3(iB.y * 0.02, b - a); c += shiver(c, iC.y) * smoothstep(0.0, 0.3, s); float cut = iB.x * iB.y > 0.0 ? iC.x - s : 9.0; vec3 E; rodAt(W, eye, c, t, 0.0062 * uN.z, side, vP, E); if (uN.z < 0.02 || (cut > 8.0 && turned(W, eye, vP, iC.zw))) on = 0.0; ${RODEND} vQ.y = s * 12.98701 + iC.y * 3.9; vZ = vec4(min(iB.z, 0.30 * cut), iC.zw * (1.0 - exp(-6.0 * cut)), s); }   // (by the cut the light comes in from the end)
`,
    body: `{ vec4 r = texture2D(uRope, vec2(vQ.y, vQ.x * 0.5 + 0.5)); vec2 e = r.rg * 2.0 - 1.0; cov *= r.a; m.n = vSide * e.x + vTan * e.y + vFace * sqrt(max(1.0 - dot(e, e), 0.04)); m.col = mix(${col('#36465c')}, ${col('#8c9cab')}, r.b); m.open *= 0.55 + 0.45 * r.b; dim(m, vZ.x, vZ.yz); m.col *= uW.z; }` });

  // ---- the lace round our strand: round tubes, one sarcomere's net over and over; it opens in front and is rolled back to both sides, like a stocking. iA: its start, its end (along, round); iB: its middle, how thick
  // at both ends; iC: kind (0 net, 1 sac, 2 tubule), which sarcomere, how thick in the middle, chance
  const TB = A('tubes'), laceL = [], laceN = []; for (const k of [0, 1, -1, -2, -3]) { for (let i = 0; i < TB.length; i += 12) if (k * S0 + Math.min(TB[i], TB[i + 4]) < CUT - .02) laceL.push([TB[i], TB[i + 1], TB[i + 4], TB[i + 5], TB[i + 2], TB[i + 3], TB[i + 6], TB[i + 8], TB[i + 9], k, TB[i + 7], TB[i + 10]]); laceN.push(laceL.length); }
  const LAID = `
varying vec3 vOut;
#ifdef attribute
// a place on the net (along, round) in the sarcomere k -> where it is now, o its way out, inside: how deep in the roll
vec3 laid(vec2 a, float kind, float k, out vec3 o, out float inside) {
  float s = clamp(a.y / ${f(M.round)}, 0.0002, 0.9998), X = min(k * S0 + a.x, ${f(CUT - .02)}), O = rolled(X), sd = s < 0.5 ? 1.0 : -1.0, e = min(s, 1.0 - s) * ${f(M.round)}, h = 0.040 + (kind < 0.5 ? 0.007 * sin(a.x * 23.0 + a.y * 17.0) : 0.004), th = 0.0, r0 = 0.0, r1 = 0.0; inside = 0.0;
  if (e < O) { r0 = sqrt(0.0009 + O * ${f(.07 / PI)}); r1 = sqrt(max(r0 * r0 - (O - e) * ${f(.07 / PI)}, 0.0)); th = (r0 - r1) * ${f(TAU / .07)}; s = 0.5 - sd * (0.5 - O / ${f(M.round)}); inside = smoothstep(0.0, 0.8, th) * (1.0 - 0.7 * r1 / r0); }
  vec4 q = section(${f(FRONT)} + s); vec2 N2 = q.zw, T2 = vec2(-N2.y, N2.x), Nr = N2 * cos(th) + sd * T2 * sin(th); o = vec3(0.0, Nr); return vec3(along(X), q.xy * uG.y + (e < O ? N2 * r0 - Nr * (r1 - h) : N2 * h));
}
#endif
`, LACY = `float o = 0.5 + 0.5 * dot(m.n, vOut); m.col = (vZ.x > 1.5 ? ${col('#5f818d')} : vZ.x > 0.5 ? ${col('#947477')} : ${col('#87696c')}) * (0.88 + 0.24 * vZ.z); m.open *= mix(0.25, 1.0, o) * (1.0 - 0.6 * vZ.y); m.sun *= mix(0.35, 1.0, smoothstep(0.1, 0.7, o)) * (1.0 - 0.75 * vZ.y); m.wrap = 0.35; m.coat = 0.16; m.col *= mix(1.0, uW.z, 0.5); }`;
  const lace = round(copies(tent([0, .5, 1]), laceL.length, lit4(laceL)), { head: IN4 + LAID + `
#ifdef attribute
vec2 onIt(float k) { return iA.xy * (1.0 - k) * (1.0 - 2.0 * k) + iB.xy * 4.0 * k * (1.0 - k) + iA.zw * k * (2.0 * k - 1.0); }
#endif
`, last: `{ float k = position.y, ka = min(k, 0.94), i0, i1; vec3 o0, o1, c = laid(onIt(ka), iC.x, iC.y, o0, i0), d = laid(onIt(ka + 0.06), iC.x, iC.y, o1, i1), E; float r = mix(iB.z, iB.w, k) + (iC.z - 0.5 * (iB.z + iB.w)) * 4.0 * k * (1.0 - k); vec3 t = d - c; if (k > 0.94) c = d; rodAt(W, eye, c, t, r, position.x, vP, E); vP += vFace * ((1.0 - abs(position.x)) * vQ.w * length(W[1].xyz)); ${RODEND} vOut = normalize(mat3(W) * (k > 0.94 ? o1 : o0)); vZ = vec4(iC.x, i0, iC.w, 0.0); }`,
    body: `{ m.n = normalize(vSide * vQ.x + vFace * sqrt(max(1.0 - vQ.x * vQ.x, 0.0))); ` + LACY });
  // and at every knot a ball, half behind the tubes that meet there: it rounds the corners between them. iA: where (along, round), how thick, kind; iB: which sarcomere, chance
  const knotL = [], knotN = []; { const seen = new Map(); let q = 0; laceL.forEach((e, i) => { for (const [x, y, r] of [[e[0], e[1], e[6]], [e[2], e[3], e[7]]]) { const k = e[9] + ',' + Math.round(((x + 1.5 * S0) % S0) * 250) + ',' + Math.round(y * 250) + ',' + e[8]; if (!seen.has(k)) { seen.set(k, 1); knotL.push([x, y, r, e[8], e[9], e[11], 0, 0]); } } if (i + 1 === laceN[q]) { knotN.push(knotL.length); q++; } }); }
  const disc = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 2, 0, -1.7320508, -1, 0, 1.7320508, -1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2]); return g; };   // (round it, a triangle)
  const knots = round(copies(disc(), knotL.length, { iA: cols(knotL, 0, 4), iB: cols(knotL, 4, 4) }), { head: '\n#ifdef attribute\nattribute vec4 iA, iB;\n#endif\n' + LAID, last: `{ vec3 o0; float i0, k = length(W[1].xyz); vec3 P = (W * vec4(laid(iA.xy, iA.w, iB.x, o0, i0), 1.0)).xyz; vFace = normalize(eye - P); vSide = normalize(cross(vec3(0.0, 1.0, 0.0), vFace)); vTan = cross(vFace, vSide); float px = fxWide(fxClip(P)), big = max(iA.z * k, 0.75 * px); vQ = vec4(position.xy, iA.z * k / big, 0.0); vP = P + (vSide * position.x + vTan * position.y) * big; ${RODEND} vOut = normalize(mat3(W) * o0); vZ = vec4(iA.w, i0, iB.y, 0.0); }`,
    body: `{ float q = dot(vQ.xy, vQ.xy); cov *= clamp((1.0 - sqrt(q)) / max(fwidth(length(vQ.xy)), 1e-3) + 0.5, 0.0, 1.0); m.n = normalize(vSide * vQ.x + vTan * vQ.y + vFace * sqrt(max(1.0 - q, 0.0))); ` + LACY });

  // ---- thick: a rod of tails, thinner towards its ends, bare in the middle; those deep inside wear their heads as a picture. aH: place, how deep, outwards; aZ: its M line, from, to, chance
  const thickL = []; for (let i = 0; i < nk; i++) { const e = 4 * i, d = TK[e + 2], w = TK[e + 3], at = (m, a, b) => thickL.push([TK[e], TK[e + 1], d, d < NEARLY ? 1 : 0, m, a, b, (i * .6180339 + m * .3) % 1, Math.cos(w), Math.sin(w), 0, 0]); if (d < SEEN) { at(0, -LA, LA); at(1, -LA, CUT - S0 - .010 * ((i * .73) % 1)); if (d < .09) at(-1, 0, LA); } else at(1, CUT - S0 - .30, CUT - S0 - .010 * ((i * .73) % 1)); }
  const n2 = first(thickL, 2, e => e[4] === 0 && e[2] < .15);
  const thickRods = round(copies(strip([-LA, -.76, -.70, -.5, 0, .5, .70, .76, LA]), thickL.length, lit4(thickL)), { head: IN4 + DIM, rough: .6, last: `{ float s = clamp(position.y, iB.y, iB.z), q = abs(s), cut = iB.x > 0.5 ? iB.z - s : 9.0, r = uN.y * mix(0.0150, 0.0092, iA.w) * (1.0 - 0.55 * smoothstep(0.66, 0.80, q)) * mix(1.0, 0.80, 1.0 - smoothstep(0.07, 0.10, q)); vec3 c = vec3(iB.x * uG.x + s, iA.xy * uG.y); c += shiver(c, iB.w) * 0.8; vec3 E; rodAt(W, eye, c, vec3(1.0, 0.0, 0.0), r, position.x, vP, E); ${RODEND} vQ.y = s * 1000.0; if (uN.y < 0.02 || (cut > 8.0 && turned(W, eye, vP, iC.xy))) on = 0.0; vZ = vec4(min(iA.z, 0.30 * cut), iC.xy * (1.0 - exp(-6.0 * cut)), iA.w + iB.w * 0.5); }`,
    body: `{ float q = vQ.x, z = sqrt(max(1.0 - q * q, 0.0)), a = vQ.y, w = fwidth(a), bareZ = 1.0 - smoothstep(66.0, 86.0, abs(a)), g = (1.0 - smoothstep(3.0, 8.0, w)) * sin(q * 6.0 + a * 0.146 * sign(a) + vZ.w * 40.0), wc = (1.0 - bareZ) * (1.0 - smoothstep(5.0, 11.0, w)), far = step(vZ.w, 0.75);
    m.n = normalize(vSide * (q + 0.35 * g) + vFace * z); m.col = mix(${col('#5a211d')}, ${col('#74352f')}, bareZ) * (1.0 + 0.25 * g); m.col = mix(m.col, ${col('#8f4334')}, 0.55 * far * (1.0 - bareZ)); m.open *= mix(mix(0.5, 0.75, bareZ), mix(1.0, 0.55 + 0.55 * (0.5 + 0.5 * cos(0.43939 * (abs(a) - 87.0))), wc), far);
    dim(m, vZ.x, vZ.yz); m.col *= uW.z; }` });

  // ---- the heads: one triangle each, an egg worked out in the pixel. iA: the thread's place, how far from the M line (which way), its M line; iB: where its foot is round the thread, where the thin thread it
  // reaches for, chance, how deep; iC: which of the pair, outwards
  const headL = []; for (let i = 0; i < nk; i++) {
    const e = 4 * i, d = TK[e + 2]; if (d > NEARLY) continue; const w = TK[e + 3];
    const ring = (m, dir, k) => { const x0 = dir * (BARE + .007 + CROWN * k); for (let j = 0; j < 3; j++) { const al = j * TAU / 3 + dir * k * 40 * D2R + i * 1.1; if (Math.cos(al - w) < (d < .045 ? -.25 : .35)) continue; for (let h = 0; h < 2; h++) { const want = al + (h ? .5 : -.5), be = Math.round(want / (PI / 3)) * PI / 3; headL.push([TK[e], TK[e + 1], x0, m, al, be, R(), d, h, Math.cos(w), Math.sin(w), 0]); } } };
    for (let k = 0; k < 50; k++) { ring(0, 1, k); ring(0, -1, k); if (S0 - BARE - .007 - CROWN * k < CUT - .008) ring(1, -1, k); if (k > 28 && d < .05) ring(-1, 1, k); }
  }
  const n3 = first(headL, 7, e => e[3] === 0 && Math.abs(e[2] + .45) < .36);
  const heads = round(copies(disc(), headL.length, lit4(headL)), { rough: .55, head: IN4 + DIM + `
varying vec3 vN1, vN2, vN3;
`, last: `{ float dir = sign(iA.z), h = iC.x, t = uW.w, awake = uW.x, ch = iB.z, ph = fract(t * (0.75 + 0.5 * ch) + ch * 37.0 + h * 0.43), wake = smoothstep(0.0, 1.0, clamp(awake * 1.6 - 0.6 * fract(ch * 53.0), 0.0, 1.0)), foot = 0.0086 * uG.y;
    float hold = smoothstep(0.02, 0.10, ph) * (1.0 - smoothstep(0.40, 0.48, ph)), swing = smoothstep(0.10, 0.26, ph) * (1.0 - smoothstep(0.52, 0.85, ph));
    float reach = mix(0.0150, 0.0195, hold) + 0.0010 * sin(t * 5.0 + ch * 60.0), dx = dir * mix(0.0085, -0.0030, swing);
    vec2 a0 = vec2(cos(iB.x), sin(iB.x)), a1 = vec2(cos(iB.y), sin(iB.y)); float rest = iB.x + (h - 0.5) * 0.95; vec2 ar = vec2(cos(rest), sin(rest));
    vec3 F0 = vec3(iB.w * 0.0 + iA.z, a0 * foot), tipR = vec3(iA.z - dir * (0.0125 - 0.004 * h), ar * 0.0128), tipW = vec3(iA.z + dx, a1 * reach * uG.y), midR = vec3(iA.z - dir * (0.0045 - 0.004 * h), ar * 0.0122), midW = mix(F0, tipW, 0.62);
    vec3 cc = mix(midR, midW, wake), ax = normalize(mix(tipR - midR, tipW - F0, wake)); vec3 c = vec3(iA.w * uG.x, iA.xy * uG.y) + cc; c += shiver(c, fract(iA.x * 91.0 + iA.y * 57.0)) * 0.8 + 0.0006 * vec3(sin(t * 4.1 + ch * 40.0), sin(t * 5.3 + ch * 70.0), sin(t * 4.7 + ch * 90.0));
    float k = length(W[1].xyz), L = 0.0078 * k * uN.x, Rr = 0.0040 * k * uN.x; vec3 P = (W * vec4(c, 1.0)).xyz, Av = normalize(mat3(W) * ax), F = normalize(eye - P); float px = fxWide(fxClip(P)), least = 0.7 * px, cv = min(1.0, Rr / least); Rr = max(Rr, least); L = max(L, least * 1.2);
    vec3 n1 = normalize(cross(Av, F) + vec3(1e-6, 0.0, 0.0)), u1 = cross(F, n1), mm = cross(Av, n1); float af = dot(Av, F), Lp = sqrt(L * L * (1.0 - af * af) + Rr * Rr * af * af); if (dot(u1, Av) < 0.0) { u1 = -u1; n1 = -n1; mm = -mm; }
    vec3 fh = normalize(vec3(af / L, 0.0, dot(mm, F) / Rr)), e2 = vec3(0.0, 1.0, 0.0), e1 = cross(e2, fh); if (dot(Av * e1.x * L + mm * e1.z * Rr, u1) < 0.0) e1 = -e1;
    if (turned(W, eye, P, iC.yz) && iA.w < 0.5) on = 0.0; vN1 = Av * e1.x / L + mm * e1.z / Rr; vN2 = n1 / Rr; vN3 = Av * fh.x / L + mm * fh.z / Rr; vQ = vec4(position.xy, cv, wake * hold); vSide = Av; vTan = vec3(0.0, normalize(mat3(W) * vec3(0.0, cc.yz)).yz); vFace = F; vP = P + u1 * position.y * Lp + n1 * position.x * Rr; ${RODEND} vZ = vec4(max(iB.w - 0.012, 0.0), iC.yz, ch); if (uN.x < 0.02) on = 0.0; }`,
    body: `{ float q = dot(vQ.xy, vQ.xy), w = fwidth(length(vQ.xy)); cov *= clamp((1.0 - sqrt(q)) / max(w, 1e-3) + 0.5, 0.0, 1.0); m.n = normalize(vN1 * vQ.y + vN2 * vQ.x + vN3 * sqrt(max(1.0 - q, 0.0))); float tip = 0.5 + 0.5 * vQ.y; m.col = mix(${col('#743029')}, ${col('#aa4b3b')}, 0.35 * vZ.w + 0.65 * tip); m.col = mix(m.col, ${col('#d77e5f')}, 0.45 * vQ.w); m.open *= mix(0.45, 1.0, 0.5 + 0.5 * dot(m.n, vTan)); dim(m, vZ.x, vZ.yz); m.col *= uW.z; m.wrap = 0.25; }` });

  // ---- the ties: what holds the thin threads' ends together in the Z disc (a woven net), and the thick ones' middles at the M line. iA: from, to; iB: whose middle (sarcomeres), how far off, half its slant, half width; iC: how deep, which kind, outwards
  const tieL = [], TI = A('ties'), MB = A('mb'), QN = i => 8 * i;
  for (let k = 0; k < TI.length; k += 4) { const i = QN(TI[k]), j = QN(TI[k + 1]), d = TI[k + 2] * .25; if (d > .05) continue; const o = OUTT(TI[k]); for (const z of [-.5, .5]) for (let l = 0; l < 4; l++) if ((l + TI[k + 3]) % 2 === 0) tieL.push([TN[i + 2], TN[i + 3], TN[j + 4], TN[j + 5], z, -.0345 + .023 * l, .006, .0021, d, 0, Math.cos(o), Math.sin(o)]); }
  for (let k = 0; k < MB.length; k += 2) { const i = 4 * MB[k], j = 4 * MB[k + 1], d = Math.min(TK[i + 2], TK[j + 2]); if (d > .07) continue; for (const x of [-.044, -.022, 0, .022, .044]) if (Math.abs(x) < .03 || (k & 2)) tieL.push([TK[i], TK[i + 1], TK[j], TK[j + 1], 0, x, 0, .0020, d, 1, Math.cos(TK[i + 3]), Math.sin(TK[i + 3])]); }
  const ties = round(copies(strip([0, 1]), tieL.length, lit4(tieL)), { rough: .6, head: IN4 + DIM, last: `{ float k = position.y; vec3 a = vec3(iB.x * uG.x + iB.y - iB.z, iA.xy * uG.y), b = vec3(iB.x * uG.x + iB.y + iB.z, iA.zw * uG.y), c = mix(a, b, k); vec3 E; rodAt(W, eye, c, b - a, iB.w * (1.0 + 0.5 * (1.0 - 4.0 * k * (1.0 - k))), position.x, vP, E); ${RODEND} vZ = vec4(iC.x, iC.zw, iC.y); }`,
    body: `{ m.n = normalize(vSide * vQ.x + vFace * sqrt(max(1.0 - vQ.x * vQ.x, 0.0))); m.col = mix(${col('#8d977c')}, ${col('#9c7d68')}, vZ.w); m.open *= 0.8; dim(m, vZ.x, vZ.yz); m.col *= uW.z; }` });

  // ---- titin: from the Z disc to the thick thread's end a spring (its own length never changes: the closer the ends, the wider its turns), from there along the thick thread to the middle. iA: the thread's place, where round it, how deep;
  // iB: its M line, which way, chance, spring (0) or lying (1); iC: outwards
  const titL = []; for (let i = 0; i < nk; i++) { const e = 4 * i, d = TK[e + 2], w = TK[e + 3]; if (d > .062) continue; for (let j = 0; j < 6; j++) { const an = (j + .5) * PI / 3; if (Math.cos(an - w) < (d < .04 ? -.05 : .45)) continue; for (const [m, s] of [[0, 1], [0, -1], [1, -1]]) for (const kind of m ? [0] : [0, 1]) titL.push([TK[e], TK[e + 1], an, d, m, s, R(), kind, Math.cos(w), Math.sin(w), 0, 0]); } }
  const titin = round(copies(strip([0, .5, 1]), titL.length, lit4(titL)), { rough: .38, head: IN4 + DIM + `varying vec4 vS;
`, last: `{ float k = position.y, kind = iB.w, Li = uG.x * 0.5 - 0.03 - LA, rho = sqrt(max(0.262 - Li * Li, 0.00002)) / 44.0, rr = (0.0019 + 0.0007 * uW.y) * uN.x; vec2 a = vec2(cos(iA.z), sin(iA.z)); vec3 c, t = vec3(kind < 0.5 ? iB.y : -iB.y, 0.0, 0.0);
    if (kind < 0.5) { c = vec3(iB.x * uG.x + iB.y * (LA + Li * k), (iA.xy + a * (0.0065 + 0.0055 * k)) * uG.y); vS = vec4(k, rho * 1000.0, iB.z, Li * 1000.0); } else { c = vec3(iB.x * uG.x + iB.y * mix(LA, 0.05, k), (iA.xy + a * mix(0.0065, 0.0108, smoothstep(0.0, 0.15, k))) * uG.y); vS = vec4(k, 0.0, iB.z, 0.0); }
    c += shiver(c, iB.z); vec3 E; rodAt(W, eye, c, t, kind < 0.5 ? rho + rr * 1.3 : rr, position.x, vP, E); ${RODEND} vZ = vec4(iA.w, iC.xy, rr * 1000.0); if (uN.x < 0.02) on = 0.0; }`,
    body: `{ float y = vQ.x * vQ.w * 1000.0, w = max(fwidth(y), 0.05), r = max(vZ.w, 0.8 * w), n1 = 0.0, z = 1.0; if (vS.w > 0.5) { cov = 1.0; float kx = 43.98 * vS.x + vS.z * 6.28 + 0.9 * sin(vS.x * 9.0 + vS.z * 20.0), env = smoothstep(0.0, 0.05, vS.x) * smoothstep(1.0, 0.95, vS.x), A1 = vS.y * env, sl = A1 * 43.98 / vS.w * cos(kx), d = (y - A1 * sin(kx)) / sqrt(1.0 + sl * sl); cov = clamp((r - abs(d)) / w + 0.5, 0.0, 1.0) * min(1.0, vZ.w / r); n1 = clamp(d / r, -1.0, 1.0); z = 0.62 + 0.38 * cos(kx); vec3 tn = normalize(vec3(0.0) + vTan + vSide * sl); m.n = normalize(cross(tn, vFace) * -n1 + vFace * sqrt(max(1.0 - n1 * n1, 0.0))); } else { n1 = vQ.x; m.n = normalize(vSide * n1 + vFace * sqrt(max(1.0 - n1 * n1, 0.0))); }
    m.col = ${col(C.titin)} * vec3(1.0, 0.88, 0.62) * (0.70 + 0.30 * z); dim(m, vZ.x * 0.6, vZ.yz); m.open *= z; m.col *= mix(vS.w > 0.5 ? 0.72 : 0.30, 1.0, uW.y); m.emi += ${col(C.titin)} * (0.42 * uW.y * z); }` });

  // ---- where the strand is cut across, every thread's end: a small round face that looks along the strand
  const endL = []; for (let i = 0; i < nk; i++) endL.push([TK[4 * i], TK[4 * i + 1], 1, CUT - S0 - .010 * ((i * .73) % 1), .0098, 0, R(), 0]); for (let i = 0; i < nt; i++) endL.push([TN[8 * i], TN[8 * i + 1], .5, CUT - S0 / 2 + .012 * ((i * .37) % 1), .0047, 1, R(), 0]);
  const gQ = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); return g; })();
  const ends = round(copies(gQ, endL.length, { iA: cols(endL, 0, 4), iB: cols(endL, 4, 4) }), { rough: .55, head: `
#ifdef attribute
attribute vec4 iA, iB;
#endif
`, last: `{ vec3 c = vec3(iA.z * uG.x + iA.w + 0.0004, iA.xy * uG.y); float ch = iB.y < 0.5 ? fract(iB.z) : fract(iB.z); c += shiver(c, ch) * 0.0; vP = (W * vec4(c + vec3(0.0, position.yz * iB.x), 1.0)).xyz; vN = vec3(1.0, 0.0, 0.0); ${RODEND} vQ = vec4(position.yz, 1.0, iB.x); vZ = vec4(iB.y, iB.z, 0.0, 0.0); }`,
    body: `{ float q = length(vQ.xy), w = max(fwidth(q), 1e-3); if (vZ.x < 0.5) { cov = clamp((1.0 - q) / w + 0.5, 0.0, 1.0); float a = atan(vQ.y, vQ.x), wd = 1.0 - smoothstep(0.10, 0.35, w), dots = smoothstep(0.55, 0.2, length(vec2((q - 0.72) / 0.24, (fract(a * 1.9099 + vZ.y) - 0.5) * 1.6))) + smoothstep(0.45, 0.2, length(vec2((q - 0.30) / 0.20, (fract(a * 0.9549) - 0.5) * 1.2))); m.col = mix(${col('#6b2621')}, ${col('#c06a52')}, mix(0.45, dots, wd)) ; }
    else { float g = vZ.y * 6.283; vec2 c = vec2(cos(g), sin(g)) * 0.42; float d = min(length(vQ.xy - c), length(vQ.xy + c)); cov = clamp((0.58 - d) / w + 0.5, 0.0, 1.0); m.col = ${col('#a9b6c0')} * (1.0 - 0.35 * smoothstep(0.2, 0.55, d)); } m.n = vec3(1.0, 0.0, 0.0); m.open = 0.9; m.col *= uW.z; }` });

  // what is nearest is drawn first, so that what it hides costs nothing: the lace, then the threads from the outside in, the dark core behind them, the bundle and its skin last
  [[lace, 1], [knots, 1], [ends, 2], [heads, 3], [titin, 4], [thin, 5], [thickRods, 6], [ties, 7], [body, 8], [bundle, 9], [strands, 9], [beans, 9], [nuclei, 9], [skin, 10]].forEach(([e, o]) => { e.renderOrder = o; });

  // =============================================================== calcium ==
  // it lies in the wide sacs beside the T tubules; set free, it drifts in among the threads, each bead by its own way and in its own time; and back. iF: where in the sacs (along, round, which sarcomere), chance; iT: where among the threads
  const NC = 1500, CA = FX.beads(set, NC, { rough: .4, glow: 1.0, minPx: .9, uniforms: U, head: HEAD + `
#ifdef attribute
attribute vec4 iF, iT;
#endif
`, move: `{ float ca = uE.w, t = uW.w, h = iF.w, e = clamp((ca * 1.45 - 0.45 * h) , 0.0, 1.0), o = rolled(iF.z * S0) / ${f(M.round)}; vec4 q = section(${f(FRONT)} + o + iF.y * (1.0 - 2.0 * o)); vec3 a = vec3(along(iF.z * S0 + iF.x), q.xy * uG.y + q.zw * 0.045), b = vec3(iT.x < 0.0 ? -uG.x * 0.5 - iT.x : uG.x * 0.5 - iT.x, iT.yz * uG.y); if (iF.z > 0.5) b.x = uG.x * 0.5 - iT.x;
    float k = e * e * (3.0 - 2.0 * e); vec3 w1 = vec3(sin(h * 91.0 + t * 0.9), sin(h * 57.0 + t * 1.3), cos(h * 73.0 + t * 1.1)); vec2 outw = q.zw * 0.16 * (0.4 + h); P = mix(a, b, k) + vec3(0.0, outw) * (4.0 * k * (1.0 - k)) + w1 * (0.004 + 0.05 * 4.0 * k * (1.0 - k)) + 0.006 * vec3(sin(t * 3.1 + h * 400.0), sin(t * 3.7 + h * 300.0), sin(t * 2.9 + h * 200.0)) * k; r = 0.0053 * (0.8 + 0.4 * fract(h * 17.0)) * uH.w; lit = 0.18 + 0.72 * k; if (uE.w < -0.5) on = 0.0; }`, last: 'vOn = uA * haze(vP, eye);' }); CA.at.iPos.fill(1); { const c = FX.lin(C.calcium).map(x => Math.round(255 * Math.sqrt(Math.pow(x, 1.6)))), a = new Float32Array(4 * NC), b = new Float32Array(4 * NC); for (let i = 0; i < NC; i++) { CA.at.iCol.set([...c, 200], 4 * i); const right = i % 6 === 5, s = right ? -1 : R() < .5 ? -1 : 1; a.set([s * (TX + (R() < .5 ? .062 : -.062)) + (R() - .5) * .03, R(), right ? 1 : 0, (i * .6180339) % 1], 4 * i); let k = 0; do k = Math.floor(R() * nt); while (TN[8 * k + 6] > .10); const an = R() * TAU, d = .35 + R() * .65; b.set([(right ? 1 : s < 0 ? -1 : 1) * d, TN[8 * k] + .009 * Math.cos(an), TN[8 * k + 1] + .009 * Math.sin(an), 0], 4 * i); if (right) b[4 * i] = -(.18 + .40 * R()); } CA.geometry.setAttribute('iF', new THREE.InstancedBufferAttribute(a, 4)); CA.geometry.setAttribute('iT', new THREE.InstancedBufferAttribute(b, 4)); }
  root.add(CA); CA.sent();

  // ================================================================ the way in ==
  // K0: a micrometre as the gap chapter has it, U1: with the cut end before us, U2: at the stripe, U3: at the thin thread. The strand's stripe (the M line at x = 0 of root) is what we go towards
  const K0 = FB.r / 8, U1 = .092, U2 = .80, U3 = TH.r / .0046, SLIDE = 9.4, W0 = [K0 * M.gx + .02 - K0 * (CUT * SA / S0), FB.at[1] + K0 * AT[0], FB.at[2] + K0 * AT[1]], FACE = [-.36, .06, 0], W1 = [FACE[0] + U1 * (SLIDE - CUT), FACE[1] + U1 * AT[0], U1 * AT[1]];
  // the thin thread the next scene shows: from the left end, in front, with a thick one right below it
  let best = 0, bw = -1e9; for (let i = 0; i < nt; i++) { const y = TN[8 * i], z = TN[8 * i + 1]; let below = 0; for (let k = 0; k < nk; k++) if (Math.hypot(TK[4 * k] - (y - LAT / Math.sqrt(3)), TK[4 * k + 1] - z) < .003) below = 1; const w = z + .35 * y + (below ? 0 : -1); if (w > bw) { bw = w; best = i; } } const Q = [-.45, TN[8 * best], TN[8 * best + 1]];
  // (there it stands a little nearer than the next scene's thread, on the line from the eye and as much smaller: in front of what is still dark, until its own things have shrunk away)
  const FWD = .14, TE = (() => { const [az, el, d, x, y, z] = TH.view, a = az * D2R, e = el * D2R, c = [x + d * Math.sin(a) * Math.cos(e), y + d * Math.sin(e), z + d * Math.cos(a) * Math.cos(e)]; return TH.at.map((v, i) => lerp(v, c[i], FWD)); })();
  const lit = new THREE.Vector3(), KA = new THREE.Vector3(...FX.KEY), KB = new THREE.Vector3(...M.key).normalize(), AN = { fibre: [0, 0, 0], lattice: [0, 0, 0], titin: [0, 0, 0], thick: [0, 0, 0], thin: [0, 0, 0] }, G = U.uG.value, H = U.uH.value, WK = U.uW.value, E = U.uE.value;
  function update(S, t) {
    const v = clamp(S.sarco_in, 0, 2), a = S.sarco_a === undefined ? 1 : S.sarco_a, e1 = s01(v), v2 = clamp(v - 1, 0, 1), e2 = s01(v2), pull = S.sarco_pull, gold = S.sarco_gold, next = S.head_a || 0, near = v < 1.9 ? 0 : Math.max(s01(S.sarco_near || 0), s01(next * 1.4)), Sr = lerp(SA, S0, seg(.1, .9, v)), Sn = Sr * (1 - (1 - S1 / S0) * pull), wide = Math.sqrt(Sr / Sn);
    let k = Math.exp(lerp(lerp(Math.log(K0), Math.log(U1), e1), Math.log(U2), e2)), x = lerp(lerp(W0[0], W1[0], e1), 0, e2), y = lerp(lerp(W0[1], W1[1], e1), 0, e2), z = lerp(lerp(W0[2], W1[2], e1), 0, e2);
    if (near > 0) { const kn = Math.exp(lerp(Math.log(k), Math.log(U3 * (1 - FWD)) + Math.log(.042 * 1000 / U3) * s01(next), near)), qx = Q[0] + (S0 - Sn) / 2, qy = Q[1] * wide, qz = Q[2] * wide; x = lerp(k * qx, TE[0], near) - kn * qx; y = lerp(k * qy, TE[1], near) - kn * qy; z = lerp(k * qz, TE[2], near) - kn * qz; k = kn; }
    root.scale.setScalar(k); root.position.set(x, y, z);
    const open = seg(.30, .85, v2), sink = seg(.46, .80, v2), slide = SLIDE * seg(.52, 1, v), edge = -16.6 * seg(.24, .86, v), behind = lerp(5, -.35, s01((a - .62) / .33)); { const q = seg(.2, .8, v); U.uSk.value.set(.5 - 1.1 * q, .38 + .62 * q, .35 * seg(0, .25, v), 0); }
    G.set(Sn, wide, open, sink); fib.scale.set(Sn / S0, wide, wide); const cutNow = Sn - (S0 - CUT); fib.position.set(cutNow - slide, -AT[0] * wide, -AT[1] * wide); fib.visible = v < 1.46; strands.visible = beans.visible = v > .002; bundle.visible = nuclei.visible = v > .002 || a > .999; skin.scale.x = S0 / Sr * Sr / SA; E.set(edge, v < .05 ? behind : 0, slide, v > .2 ? 1 : 0);
    const far = lerp(9, .95, e1); H.set(lerp(far, .42 + .25 * (1 - e2), e2), lerp(.5, 1.0 + .9 * e2, e2), 1 / lerp(lerp(1 / 9, 1 / .7, seg(.12, .44, v2)), 1 / 1.08, seg(.5, 1, v2)), lerp(2.7, 1.55, seg(.5, 1, v2))); if (near > 0) { H.x = lerp(H.x, .10, near); H.y = lerp(H.y, 2.0, near); H.z = lerp(H.z, 3, near); }
    { const q = seg(.15, .7, v); fx.gain(lerp(1.0, 1.75, q), lerp(.95, .62, q), lerp(1, .55, q), lerp(1.05, 1, q)); } U.uN.value.set(1 - seg(.22, .70, next), 1 - seg(.28, .76, next), 1 - seg(.38, .86, next), 0); WK.set(S.sarco_ca, gold, 1 - .58 * gold, t); lit.copy(KA).lerp(KB, seg(.12, .8, v) * (1 - near)).normalize(); uKey.value.copy(lit);
    const inner = v2 > .46, last = near > .97; thin.visible = thickRods.visible = heads.visible = ties.visible = titin.visible = ends.visible = inner; if (last) ties.visible = ends.visible = false; thin.geometry.instanceCount = last ? n1 : thinL.length; thickRods.geometry.instanceCount = last ? n2 : thickL.length; heads.geometry.instanceCount = last ? n3 : headL.length; body.visible = lace.visible = v > .35 && near < .97; knots.visible = lace.visible; { const q = v < 1.5 ? 4 : 3; lace.geometry.instanceCount = laceN[q]; knots.geometry.instanceCount = knotN[q]; } CA.visible = v2 > .5 && near < .5; E.w = CA.visible ? S.sarco_ca : E.w;
    const at = (o, X, Y, Z) => { o[0] = x + k * X; o[1] = y + k * Y; o[2] = z + k * Z; }; if (v < .5) { AN.fibre[0] = FB.at[0]; AN.fibre[1] = FB.at[1]; AN.fibre[2] = FB.at[2]; } else at(AN.fibre, cutNow - .3, .62, .1); at(AN.lattice, .25 * Sn, .2, .3); at(AN.titin, .5 * Sn - .22, .30, .36); at(AN.thick, 0, .56 * wide, .1); at(AN.thin, -.5 * Sn + .25, .56 * wide, .1);
  }
  
  return Object.assign(set, {
    params: { sarco_in: 0, sarco_ca: 0, sarco_pull: 0, sarco_gold: 0, sarco_near: 0 }, mood: { top: '#150a0d', low: '#0a0506', pool: '#3a1a20', size: 1.0, up: .04 }, update,
    cam: { default: [26, 12, 2.7, 0, 0, 0], fibre: FB.view, fibril: [40, 13, 2.7, .12, 0, 0], lattice: [60, 13, 1.5, 1.42, 0, 0], stripe: [36, 14, 3.3, .22, 0, 0], threads: [32, 16, 1.3, -.08, .08, .10], titin: [18, 12, .95, .82, .15, .25], thread: TH.view },
    anchors: { fibre: () => AN.fibre, lattice: () => AN.lattice, titin: () => AN.titin, thick: () => AN.thick, thin: () => AN.thin },
    labels: [{ text: () => [T('lbl.fibril'), ''], at: 'fibre', alpha: S => s01(3 * S.sarco_in - 2) * (1 - s01(3 * S.sarco_in - 3)) }, { text: () => [T('lbl.thick'), ''], at: 'thick', alpha: S => s01(3 * S.sarco_in - 5) * (1 - S.sarco_ca) * (1 - S.sarco_gold) }, { text: () => [T('lbl.thin'), ''], at: 'thin', alpha: S => s01(3 * S.sarco_in - 5) * (1 - S.sarco_ca) * (1 - S.sarco_gold) }, { text: () => [T('lbl.titin'), ''], at: 'titin', cls: 'amb', alpha: S => S.sarco_gold * (1 - s01(2 * (S.sarco_near || 0))) }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['fibre', T('ctl.sarco.fibre')], ['fibril', T('ctl.sarco.fibril')], ['stripe', T('ctl.sarco.stripe')], ['titin', T('ctl.sarco.titin')]] }, { key: 'pull', label: T('ctl.sarco.pull'), options: [['work', T('ctl.sarco.work')], ['long', T('ctl.sarco.long')], ['short', T('ctl.sarco.short')]] }],
    explore(c) { const p = (c.t % 6) / 6, w = c.pull === 'work'; return { sarco_in: c.view === 'fibre' ? 0 : c.view === 'fibril' ? 1 : 2, sarco_pull: w ? s01(p / 0.35) * (1 - s01((p - 0.5) / 0.35)) : c.pull === 'short' ? 1 : 0, sarco_ca: w ? s01(p / 0.12) * (1 - s01((p - 0.4) / 0.15)) : c.pull === 'short' ? 1 : 0, sarco_gold: c.view === 'titin' ? 1 : 0 }; },
  });
};
SETS.sarco.fit = { stripe: [0, 0, 0.7, 0, 0, 0], threads: [0, 0, 0.7, 0, 0, 0] };
SETS.sarco.narrow = { stripe: 1.3, threads: 1.3 };
// ---- the thin thread as a picture (src/models/sarco.mjs, rope): bytes, for its slopes must be exact
{
  let made = null; SETS.sarco.rope = () => { if (!made) { const [W, H] = MODELS.meta('sarco').rope; made = new THREE.DataTexture(new Uint8Array(MODELS.arr('sarco', 'rope')), W, H, THREE.RGBAFormat, THREE.UnsignedByteType); made.wrapS = THREE.RepeatWrapping; made.wrapT = THREE.ClampToEdgeWrapping; made.minFilter = THREE.LinearMipmapLinearFilter; made.magFilter = THREE.LinearFilter; made.generateMipmaps = true; made.anisotropy = 4; made.needsUpdate = true; made.name = 'sarco/rope'; } return made; };
  SETS.sarco.prep = ms => MODELS.prep('sarco', ms) && !!(!SETS.gap || !SETS.gap.skin || SETS.gap.skin(Math.max(4, ms || 8))); SETS.sarco.pics = true;
}
