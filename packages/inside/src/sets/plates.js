// Tissue cut open, as plates one inside the other: what the liver's cut (lv_cut.js) and the nose's (ns_cut.js) are drawn with. A file of helpers, not a set. Each plate is a net of corners that lies as the
// cut lies (its heights along the way your eyes look at it), with a picture of its colour and light and one of the way its skin faces (models/lv_cut.py, packed). Of a stack of them some are on show: the
// finest that fits the view, the one or two round it; the finer comes in over the coarser, whose picture it was drawn from. The wet gleam alone is worked out live.
//   PLATES.file(name, say)     { prep(ms), F }: data/<name>.bin, fetched and opened by itself; F: its numbers (meta, arr(name)) and pictures; say: what to call it where it cannot be read
//   PLATES.bits(K, set, L, F, o)   in pieces: { all, U, C, N, L3, update(unit, a) }. o: { name, ride: { uniforms, depth }, stacks: [[first, last, how many round it, 1 = never with all its corners], ..], clear: [..] (the plates that open softly), haze, mask: how little gleam says that a place is not this stack's, wall: true, a far wall of nothing but haze behind them, calm: how wide one row of a fine pattern is, micrometres: it sinks into its mean where it is too fine to stand still }; a stack's fifth number: closer than so many micrometres a view unit it is not drawn; fade: from how far out on a plate its picture goes over into the coarser one's, 0 to 1
//                              glint: how the lamp comes back from what is wet, in s, the cosine between the surface and half the way to the lamp (a sharp point in a broader sheen)
//                              open: { uniforms, head, first, last, see, vhead, start, move, clip }: words of a stack's own for its shader (how it opens, or gives way to what stands behind it): before the pictures are read, and before the light; for its corners, before and after their places in the pictures are known, and once they are on the picture's own plane (c1); see: a number of its shader, how much of it is seen (a plate that opens softly)
//                              holes: true: where the finer plate lies a coarser one has no triangles, and dips under its border (no place of the picture is thrown away in the shader: a headset's graphics chip then skips all that is hidden)
//                              skin: { r, z, w }: the smooth skin round the outermost plate goes on, out of focus, w micrometres wide, as a ball of the radius r whose top lies at z; open: no part of it within so many micrometres of the middle; col: its one colour: { all .. skin }, a mesh whose uSee is its own
//                              small: a plate narrower than so many view units has half its lines (keen: but for the last one)
//                              coarser: { p, col, nor }: the last plate of another set's stack, which this one's first comes in over;  finer: { w, on(unit) }: the first of another's that comes in over this one's last;  reach: how many view units out a plate is still wanted
//   update(unit, glint, few)   unit: micrometres a view unit; glint: how strongly the lamp shines back, 0 to 1; few: at most so many of the coarser round the finest; thrift: while a finer one comes in, it has half its lines; coarse: all of them have a quarter. (The finest plate is drawn with half its lines once one stands so near that most of it lies beside the picture: o.lean, 8 pictures wide.)
//   U.uAir                     0 to 1: how far the haze is no even colour but the hollow the cut lies in, out of focus (air(), the nose's passage);  U.uOwn: a cell of ours (middle, half its size) that another set draws: the plate sinks away under it
const PLATES = (() => {
  const TYPE = { u8: Uint8Array, s8: Int8Array, s16: Int16Array, i16: Int16Array, u16: Uint16Array };
  function open(file, say) { const f = PORTER.read(HOST.pkgUrl('inside', 'data/' + file + '.bin'), say, true); Object.defineProperty(f, 'meta', { get: () => f.head.meta }); f.arr = k => { const [o, len, t] = f.head.arrays[k]; return new TYPE[t](f.ab, f.base + o, len); }; return f; }
  const VERT = `
uniform highp mat3 uBk, uBp, uBc; uniform highp vec4 uK, uOwn, uLv; uniform highp vec2 uHi; uniform highp float uWc; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV, vT; varying float vPit;
FX_HEAD
void main() {
highp vec3 q = vec3((position.x - 0.5) * uK.x, (0.5 - position.y) * uK.x, uHi.x + uHi.y * position.z), T = uBk * q; vUv = position.xy; vPit = 0.0;
if (uOwn.z > 0.0) { highp vec2 o = (T.xz - uOwn.xy) / uOwn.zw; vPit = 1.0 - smoothstep(0.80, 1.10, dot(o, o)); T.y -= 34.0 * vPit; }   // (our own cell, once that opens, is another set's: here is the hollow it stands in)
CUT_START
vT = T;
highp vec3 b = T * uBp; vUp = vec2(b.x / uK.y + 0.5, 0.5 - b.y / uK.y); b = T * uBc; vUc = vec2(b.x, b.y) / uWc; CUT_UNDER
CUT_MOVE
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P;
vec4 c1 = fxClip(P); CUT_NIGH gl_Position = c1;
}
`;
  const FRAG = `
uniform sampler2D uCk, uCp, uNk, uNp; uniform highp mat3 uBk, uBp, uTurn; uniform highp vec4 uK, uLv, uSee; uniform vec4 uHaze; uniform highp vec3 uCalm; uniform float uAir; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV, vT; varying float vPit;
FX_HEAD
CUT_HEAD
// (a pattern too fine to stand still sinks into its own mean: the smaller copy l of the picture, k of it; what differs much from that mean, a vessel or its white sleeve, keeps its edge)
vec3 soft(sampler2D s, highp vec2 uv, vec3 a, float l, float k) { vec3 m = textureLod(s, uv, l).rgb; return mix(a, m, k * (1.0 - smoothstep(0.17, 0.32, distance(a, m)))); }
// (what all goes over into far off. In the nose it is the passage itself, out of focus: a gap that grows lighter towards the lawn's horizon, the middle fold's belly over it, a nearer one, and from the nostril's side, the left, the day)
vec3 air(vec3 V) {
if (uAir < 0.001) return uHaze.rgb;
vec3 l = -(V * uTurn); float a = l.y + 0.12 * l.x + 0.045 * sin(l.x * 3.4 + 0.6), b = l.y - 0.30 * l.x - 0.02 + 0.05 * sin(l.x * 2.3 + 2.4), q = smoothstep(0.42, 0.86, b), r = (a - 0.30) / 0.11, s = l.x + 0.8, t = l.y - 0.10;
vec3 c = mix(vec3(0.300, 0.120, 0.089), vec3(0.128, 0.040, 0.034), smoothstep(0.10, 0.34, a)) + vec3(0.060, 0.022, 0.017) * exp(-r * r);
c = mix(c, vec3(0.062, 0.018, 0.016), q) + vec3(0.29, 0.155, 0.108) * (exp(-2.6 * s * s - 9.0 * t * t) * (1.0 - 0.6 * q));
return mix(uHaze.rgb, c * (0.985 + 0.03 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))))), uAir);   // (a grain finer than one sees: no bands)
}
vec3 nor(vec3 t) { vec2 n = t.xy * 2.0 - 1.0; return vec3(n, sqrt(max(1.0 - dot(n, n), 0.03))); }
void main() {
CUT_OPEN
vec2 u = abs(vUv - 0.5) * 2.0;
CUT_HOLES
float e = max(u.x, u.y) + 0.018 * sin(vUv.x * 61.0 + 2.0 * sin(vUv.y * 37.0)) * sin(vUv.y * 53.0), w = uLv.z > 0.5 ? 1.0 : (1.0 - smoothstep(CUT_FADE, 0.975, e)) * uK.z;
highp float d = length(vV); vec3 V = vV / d; float calm = 0.0; if (uCalm.z > 0.0) calm = 0.65 * (1.0 - smoothstep(8.0, 24.0, uCalm.z / d * max(0.2, abs(dot(V, normalize(uTurn * uBk[2]))))));   // (how many points one row takes up there, by where it lies: the eye's own sharpness, foveated, says nothing of it)
vec3 c = vec3(0.0), n = vec3(0.0); float g = 0.0;
if (uLv.z > 0.5) {   // (the skin that goes on: the outermost plate's own, mirrored at its edges, in ever smaller copies: no line of it is sharp)
vec2 o = max(abs(vUp - 0.5) - 0.5, 0.0); float l = 4.5 + 6.0 * max(o.x, o.y); c = CUT_PLAIN; g = 0.8 * textureLod(uNp, vUp, l).b; n = vec3(vT.x, uLv.z, vT.z - uSee.z);
} else if (w > 0.002) { vec3 a = texture2D(uCk, vUv).rgb, t = texture2D(uNk, vUv).rgb; if (calm > 0.01 && uCalm.x > 0.0) { a = soft(uCk, vUv, a, uCalm.x, calm); t = mix(t, textureLod(uNk, vUv, uCalm.x).rgb, calm); } c = a * w; n = (uBk * nor(t)) * w; g = t.b * w; }
if (w < 0.998) { vec3 a = texture2D(uCp, vUp).rgb, t = texture2D(uNp, vUp).rgb; if (calm > 0.01 && uCalm.y > 0.0) { a = soft(uCp, vUp, a, uCalm.y, calm); t = mix(t, textureLod(uNp, vUp, uCalm.y).rgb, calm); } c += a * (1.0 - w); n += (uBp * nor(t)) * (1.0 - w); g += t.b * (1.0 - w); }
CUT_MASK   // (not ours: another stack has it)
vec3 N = normalize(uTurn * n); c *= c * 1.55; if (vPit > 0.0) { c = mix(c, mix(vec3(0.150, 0.042, 0.026), vec3(0.030, 0.0062, 0.0048), smoothstep(0.05, 0.85, vPit)), smoothstep(0.0, 0.08, vPit)); g *= 1.0 - vPit; }
CUT_LIP
float nv = clamp(dot(N, V), 0.0, 1.0), f = 0.03 + 0.5 * exp2(-9.28 * nv); vec3 H = normalize(uKey + V), R = 2.0 * dot(N, V) * N - V; float s = clamp(dot(N, H), 0.0, 1.0), wet = g * g;
// (wet: the lamp's glint, sharp in a broader sheen, and what lies about, warm and dark, a little brighter where the opening is)
vec3 sh = uKeyC * (wet * uLv.w * (CUT_GLINT)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, R.y)));
c = c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g));
float x = max(d - uHaze.w, 0.0), far = 1.0 - exp2(-x * x * 0.020); c = mix(c, air(V), far);
gl_FragColor = vec4(fxFin(c * uGain.w), uA * smoothstep(uSee.x, uSee.x - uSee.y, length((uSee.w > 0.5 ? vT.xy : vT.xz) - vec2(0.0, uSee.z)) * (1.0 + 0.05 * sin(vT.x * 0.0007 + 2.0 * sin(vT.z * 0.0005)))) CUT_SEE); CUT_MELT
}
`;
  const HOLES = `if (uLv.z > 0.5) { if (length(vT.xz - vec2(0.0, uLv.y)) < uLv.x) discard; }   // (the skin that goes on: open where the plates lie)
else if ((uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.465) || (uLv.y > 0.5 && max(u.x, u.y) > 0.93)) discard;   // (there lies the finer one)`;
  const frag = o => { const e = o.open || {}; return FRAG.replace('CUT_GLINT', o.glint || 'pow(s, 180.0) * 0.55 + pow(s, 24.0) * 0.06').replace('CUT_HOLES', () => (o.holes ? '' : HOLES)).replace('CUT_FADE', (o.fade || .84).toFixed(2)).replace('CUT_PLAIN', () => (o.skin && o.skin.col ? `vec3(${o.skin.col.map(x => x.toFixed(4)).join(', ')})` : 'textureLod(uCp, vUp, l).rgb')).replace('CUT_MASK', o.mask ? `if (g < ${o.mask.toFixed(2)}) discard;` : '').replace('CUT_HEAD', () => e.head || '').replace('CUT_OPEN', () => e.first || '').replace('CUT_LIP', () => e.last || '').replace('CUT_SEE', () => (e.see ? '* ' + e.see : '')).replace('CUT_MELT', o.melt ? 'if (uAR > 0.5) gl_FragColor *= 1.0 - smoothstep(0.40, 0.96, far);   // (in a room: there it goes over into the room, not into the dark. Nothing is blended: the plates are solid ones)' : ''); };
  const nigh = (t, o) => t.replace('CUT_NIGH', ((o.open && o.open.clip) || '') + (o.ride ? o.ride.depth : '')).replace('CUT_UNDER', o.holes ? 'if (uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.487) T -= uBk[2] * (0.008 * uWc);' : '').replace('CUT_START', () => (o.open && o.open.start) || '').replace('CUT_MOVE', () => (o.open && o.open.move) || '').replace('FX_HEAD', () => 'FX_HEAD\n' + (o.ride ? 'uniform highp float uNigh;' : '') + ((o.open && o.open.vhead) || '')), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function* bits(K, set, L, F, o) {
    const { THREE } = K, M = F.meta, P = M.plates, NN = M.net, v1 = v => ({ value: v }), D = Math.PI / 180, stacks = o.stacks || [[0, P.length - 1, 3]], FLAT = new THREE.Matrix3().set(1, 0, 0, 0, 0, 1, 0, -1, 0), UP = o.coarser || null, KID = o.finer || null, reach = o.reach || 1e9, clear = new Set(o.clear || [0, 1]);
    const tex = k => { const t = new THREE.Texture(F.pics[k]); t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.name = o.name + '/' + k; if (set.own) set.own(t); return t; };
    // (which corners make the net: all of them, every second one, every fourth)
    const net = function* (step) { const m = (NN - 1) / step, I = new Uint32Array(m * m * 6); let i = 0; for (let y = 0; y < m; y++) { for (let x = 0; x < m; x++) { const a = (y * NN + x) * step, b = a + step, c = a + NN * step, d = c + step; I[i++] = a; I[i++] = c; I[i++] = b; I[i++] = b; I[i++] = c; I[i++] = d; } if (y % 48 === 47) yield; } return new THREE.BufferAttribute(I, 1); };
    const full = yield* net(1); yield; const half = yield* net(2); yield; const wide = yield* net(4); yield; const L3 = P.map(p => { const e = p.tilt * D, a = (p.round || 0) * D, c = Math.cos(e), s = Math.sin(e), g = Math.cos(a), h = Math.sin(a); return new THREE.Matrix3().set(g, -s * h, c * h, 0, c, s, -h, -s * g, c * g); }), U = { uTurn: v1(new THREE.Matrix3()), uHaze: v1(new THREE.Vector4(...(o.haze || [.034, .0085, .0065, 3.3]))), uSee: v1(new THREE.Vector4(4e6, 1e6, 0, 0)), uOwn: v1(new THREE.Vector4(0, 0, 0, 0)), uAir: v1(0) };
    const C = [], N = []; for (const p of P) { C.push(tex('c' + p.k)); yield; N.push(tex('n' + p.k)); yield; }
    const lod = i => (o.calm ? Math.max(0, Math.log2(1.4 * o.calm * C[i].image.width / P[i].w)) : 0);   // (which smaller copy holds the mean of one row and its neighbour)
    // (the corners' lists of plate i without the squares that lie wholly under plate j)
    const holed = function* (i, q, l3, pos) {
      const p = P[i], e = L3[i].elements, f = l3.elements, m = NN * NN, In = new Uint8Array(m), hi = (p.hi - p.lo) / 65535; yield;
      for (let n = 0; n < m; n++) { const a = (pos[4 * n] / 65535 - .5) * p.w, b = (.5 - pos[4 * n + 1] / 65535) * p.w, c = p.lo + hi * pos[4 * n + 2], x = e[0] * a + e[3] * b + e[6] * c, y = e[1] * a + e[4] * b + e[7] * c, z = e[2] * a + e[5] * b + e[8] * c; In[n] = Math.abs(f[0] * x + f[1] * y + f[2] * z) < .462 * q.w && Math.abs(f[3] * x + f[4] * y + f[5] * z) < .462 * q.w ? 1 : 0; if (n % 3000 === 2999) yield; }
      const L = []; for (const step of [1, 2, 4]) { const I = new Uint16Array(((NN - 1) / step) ** 2 * 6); let k = 0; for (let y = 0; y < NN - 1; y += step) { for (let x = 0; x < NN - 1; x += step) { const a = y * NN + x, b = a + step, c = a + NN * step, d = c + step; if (In[a] & In[b] & In[c] & In[d]) continue; I[k++] = a; I[k++] = c; I[k++] = b; I[k++] = b; I[k++] = c; I[k++] = d; } if (y % 64 === 63) yield; } L.push(new THREE.BufferAttribute(I.slice(0, k), 1)); yield; }
      return L;
    }, lists = [];
    const all = []; for (const [first, last] of stacks) for (let i = first; i <= last; i++) {
      const p = P[i], j = Math.max(i - 1, first), up = i === first && UP, kid = i === last && KID ? KID : P[Math.min(i + 1, last)], kidL = i === last && KID ? FLAT : L3[Math.min(i + 1, last)], g = new THREE.BufferGeometry(), h = F.arr('h' + p.k), pos = new Uint16Array(NN * NN * 4); yield;
      // (the heights are kept as steps from corner to corner: next to nothing where the cut is even)
      for (let y = 0, j = 0; y < NN; y++) { let run = 0; for (let x = 0; x < NN; x++, j++) { run = (run + h[j]) & 65535; const up = y ? pos[4 * (j - NN) + 2] : 0, v = (run + up) & 65535; pos[4 * j] = Math.round(65535 * x / (NN - 1)); pos[4 * j + 1] = Math.round(65535 * y / (NN - 1)); pos[4 * j + 2] = v; } if (y % 32 === 31) yield; } yield;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 4, true)); if (o.holes && (i < last || KID)) g.userData.lists = lists[i] = yield* holed(i, kid, kidL, pos); g.setIndex(i & 1 ? half : full); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
      const u = Object.assign({ uCk: v1(C[i]), uNk: v1(N[i]), uCp: v1(up ? up.col : C[j]), uNp: v1(up ? up.nor : N[j]), uBk: v1(L3[i]), uBp: v1(up ? FLAT : L3[j]), uBc: v1(kidL), uWc: v1(kid.w), uK: v1(new THREE.Vector4(p.w, up ? up.p.w : P[j].w, 1, 0)), uHi: v1(new THREE.Vector2(p.lo, p.hi - p.lo)), uLv: v1(new THREE.Vector4(0, 0, 0, 1)), uCalm: v1(new THREE.Vector3(lod(i), up ? 0 : lod(j), 0)) }, U, o.open && o.open.uniforms, o.ride && o.ride.uniforms);
      const m = FX.shader(set, 'cut', nigh(VERT, o), frag(o), {}, u); m.side = THREE.DoubleSide; m.blending = THREE.NormalBlending; m.transparent = clear.has(i); m.depthWrite = true;
      const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.visible = false; e.name = o.name + ' ' + p.k; e.renderOrder = clear.has(i) ? 1 - i * .1 : -i * .1; L.g.add(e); all[i] = e; yield;
    }
    // (what stands behind all of it: one square in the plates' own shader, so far off that it is haze alone)
    let wall = null; if (o.wall) {
      const t = new THREE.DataTexture(new Uint8Array([90, 60, 55, 255]), 1, 1), q = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); for (const e of [t, q]) { e.needsUpdate = true; if (set.own) set.own(e); } const g = new THREE.BufferGeometry(), I3 = new THREE.Matrix3(); g.setAttribute('position', new THREE.BufferAttribute(new Uint16Array([0, 0, 0, 0, 65535, 0, 0, 0, 0, 65535, 0, 0, 65535, 65535, 0, 0]), 4, true)); g.setIndex([0, 2, 1, 1, 2, 3]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
      const u = Object.assign({ uCk: v1(t), uNk: v1(q), uCp: v1(t), uNp: v1(q), uBk: v1(I3), uBp: v1(I3), uBc: v1(I3), uWc: v1(1), uK: v1(new THREE.Vector4(1, 1, 1, 0)), uHi: v1(new THREE.Vector2(0, 0)), uLv: v1(new THREE.Vector4(0, 0, 0, 0)), uCalm: v1(new THREE.Vector3(0, 0, 0)) }, U, o.open && o.open.uniforms, o.ride && o.ride.uniforms), m = FX.shader(set, 'cut', nigh(VERT, o), frag(o), {}, u); m.side = THREE.DoubleSide; m.blending = THREE.NormalBlending; m.transparent = false; m.depthWrite = true;
      wall = new THREE.Mesh(g, m); wall.frustumCulled = false; wall.visible = false; wall.name = o.name + ' wall'; wall.renderOrder = 6; L.g.add(wall); yield;
    }
    // (the skin that goes on round the outermost plate: a coarse net on the ball's own shape, straight on where that would bend out of sight; drawn before the plates and leaving no depth: all of them lie over it)
    let skin = null; if (o.skin) {
      const n = 41, w = o.skin.w, R = o.skin.r, r0 = .25 * R, pos = new Uint16Array(n * n * 4), I = new Uint16Array((n - 1) * (n - 1) * 6), g = new THREE.BufferGeometry(), lo = -w; let i = 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x / (n - 1) - .5) * w, Z = (y / (n - 1) - .5) * w - o.skin.z, r = Math.hypot(X, Z), h = r < r0 ? r * r / (2 * R) : r0 * r0 / (2 * R) + (r - r0) * r0 / R, j = 4 * (y * n + x); pos[j] = Math.round(65535 * x / (n - 1)); pos[j + 1] = Math.round(65535 * y / (n - 1)); pos[j + 2] = Math.round(65535 * (o.skin.top - h - lo) / (o.skin.top - lo)); if (x < n - 1 && y < n - 1 && !(Math.max(Math.abs(X), Math.abs(X + w / (n - 1))) < (o.skin.open || 0) && Math.max(Math.abs(Z), Math.abs(Z + w / (n - 1))) < (o.skin.open || 0))) { const a = y * n + x; I[i++] = a; I[i++] = a + n; I[i++] = a + 1; I[i++] = a + 1; I[i++] = a + n; I[i++] = a + n + 1; } }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 4, true)); g.setIndex(new THREE.BufferAttribute(I.slice(0, i), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); if (!o.skin.col) for (const t of [C[0], N[0]]) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; yield;
      const up = new THREE.Matrix3().set(1, 0, 0, 0, 0, 1, 0, -1, 0), u = Object.assign({ uCk: v1(C[0]), uNk: v1(N[0]), uCp: v1(C[0]), uNp: v1(N[0]), uBk: v1(up), uBp: v1(L3[0]), uBc: v1(up), uWc: v1(1), uK: v1(new THREE.Vector4(w, P[0].w, 1, 0)), uHi: v1(new THREE.Vector2(lo, o.skin.top - lo)), uLv: v1(new THREE.Vector4(0, 0, R, .5)), uCalm: v1(new THREE.Vector3(0, 0, 0)) }, U, o.open && o.open.uniforms, o.ride && o.ride.uniforms, { uSee: v1(new THREE.Vector4(4e6, 1e6, o.skin.z, 0)) });
      const m = FX.shader(set, 'cut', nigh(VERT, o), frag(o), {}, u); m.side = THREE.DoubleSide; m.blending = THREE.NormalBlending; m.transparent = true; m.depthWrite = false;
      skin = new THREE.Mesh(g, m); skin.frustumCulled = false; skin.visible = false; skin.name = o.name + ' skin'; skin.renderOrder = .2; L.g.add(skin); yield;
    }
    const m4 = new THREE.Matrix4(), on = []; let at = 0, mixed = 1;
    return { all, U, C, N, L3, on, skin, nets: [full, half, wide],
      wall, update(unit, glint = 1, few = 9, thrift = false, coarse = false) {
        if (wall) { const w = wall.material.uniforms; w.uK.value.x = 300 * unit; w.uHi.value.x = -26 * unit; }
        for (const [first, last, round, calm, least] of stacks) {
          let k = first; while (k < last && P[k + 1].w > unit * 1.15) k++;   // (the finest that is wide enough)
          const mix = k > first || UP ? sm(1.15, 1.75, P[k].w / unit) : 1, kidOn = !!KID && k === last && KID.w > unit * 1.15 && KID.on(unit); if (first === 0) { at = k; mixed = mix; }
          for (let i = first; i <= last; i++) { const e = all[i]; e.visible = i <= k && i >= k - Math.min(round, few) && !(unit < least) && mix > 0 && !((i < k || kidOn) && (i < last ? P[i + 1].w : KID.w) > reach * unit); if (!e.visible) continue; const u = e.material.uniforms; u.uLv.value.w = glint; if (o.calm) u.uCalm.value.z = 1092 * o.calm / unit; u.uK.value.z = i === k ? mix : 1; u.uLv.value.x = i < k || kidOn ? 1 : 0; u.uLv.value.y = i === k && k > first && clear.has(i) && unit >= 5000 ? 1 : 0; const few9 = coarse ? 2 : calm || (i === k && (P[k].w > (o.lean || 8) * unit || (thrift && mix < 1))) || (P[i].w < (o.small || 0) * unit && !(o.keen && i === last)) ? 1 : i === k || (i === k - 1 && mix < 1) ? 0 : i < k - 2 ? 2 : 1; e.geometry.setIndex(o.holes && (i < k || kidOn) ? lists[i][few9] : [full, half, wide][few9]); }
        }
        L.g.updateMatrixWorld(true); m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld); U.uTurn.value.setFromMatrix4(m4); { const t = U.uTurn.value.elements, s = Math.hypot(t[0], t[1], t[2]) || 1; for (let i = 0; i < 9; i++) t[i] /= s; }
        return [at, mixed];
      },
    };
  }
  return { bits, nigh, sm, file: (name, say) => { let F = null; return { get F() { return F; }, prep() { F = F || open(name, say); if (F.error) throw F.error; return F.ready; } }; } };
})();
