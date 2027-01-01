// What every network of the switch is drawn with, over the film layer's light (FX), so that a network stands in the light of the place it lies on: threads of silk and small pearls. Never light laid on light:
// a thread covers what is behind it, has a lit and a shaded side and a sheen that runs along it as it bends (Kajiya and Kay's hair, SIGGRAPH 1989), so a cord of them reads as fibre and not as neon.
// A file of helpers, not a set. A set of ours may be made in a giver's scope as well (src/SPEC.md, section 9): all it takes from there is K, FX, THREE and, for a place that is drawn bent, that place's own text.
//   NETKIT.uni()                  a network's numbers, one object for all its materials: uNet: x the nodes' coming in, y the links', z how much is left of what is not chosen, w 1 while something is chosen;
//                                 uNetB: x how wide the cords are drawn, y how far they arch (both 1: as made), z the least width of a thread in pixels, w its light
//   NETKIT.silk(set, n, U, o)     n pieces of thread, each a bend of o.sub straight parts (1). at: iA, iB (ends, half width), iTa, iTb (the way it runs there; w: how its arch rises), iOa, iOb (the strand's place in its cord; w: its share of the arch),
//                                 iCol (bytes: square-root colour, own light), iAux (bytes: where on the thread the piece begins and ends, when it comes, a seed), iSee (byte, live: chosen), iMid (bytes, with o.ride or o.mid)
//   NETKIT.pearls(set, n, U, o)   n pearls, a triangle each. at: iPos (place, radius), iCol (square-root colour, own light), iAux (bytes: when it comes, chosen (live), iMid's two)
//     o: move (GLSL: may change P, r / A, B, Ta, Tb, wa, wb, col, light, more: how much of it is there, much: how many hairs one stands for where it is finer than a pixel), head (its functions), ride: { head, uniforms, depth (a giver that writes its depth its own way: GLSL that turns c1.z into it) } a place that is drawn bent, clump (pearls: knobbly as a folded protein is), dash (threads with a seed over .5 are broken into pieces with soft pointed ends, 8 dash (2 seed - 1) of them; phase, for move, shifts them), uniforms, order, sheen, lit
//   NETKIT.names(set, n, U, o)    n names beside their nodes, one drawing for all, never hidden by what stands before them. .say([[name, [x, y, z], radius, side (-1 left of it, 1 right, 2 above, -2 below), light, iMid's two], ...]) writes them.
//                                 o.lines: so many fine lines, dots and rings in the same one drawing, under the names, each with a dark rim of its own (so that they read on porcelain as in the dark): .line(i, a, b, half width, colour, share),
//                                 .dot(i, at, radius, colour (linear), share, half the width of its line: a ring; none: a full one), .none(from) no more of them; the names' own places in .at begin at .base
//                                 o.ground: each on a dark ground of its own;  o.two: 'name\nwhat it does', two lines on a plate (sets/net_say.js; .long: each plate's share of its room);  o: ride, move (as the pearls'), high: how high a line is (NETKIT.degrees(1.5): letters of 1.5 degrees), cols: how many beside one another in its picture (4; 2: words of up to twenty letters), order
//   NETKIT.apart(y, gap)          heights in order, from the lowest: moved as little as it takes until each has its room (gap)
//   NETKIT.lay(e, i, c)           writes one thread into pieces i ..: c: { pts, off, lift, w, col, light, when, seed, mid }; gives the next free piece
const NETKIT = (() => {
  const v4 = (...a) => ({ value: new THREE.Vector4(...a) }), sq = c => (typeof c === 'string' ? FX.lin(c) : c).map(Math.sqrt), b8 = v => Math.max(0, Math.min(255, Math.round(255 * v))), cuts = typeof FXMELT === 'undefined' ? null : FXMELT, share = cuts ? cuts.share : '';
  const HEAD = 'uniform vec4 uNet, uNetB;\n';
  // what the page's lens sharpens by: a drawing's depth alone, drawn last and never in a headset (by this name the loader does not even make its program there)
  const depthOnly = (set, m, more) => { const q = new THREE.ShaderMaterial(Object.assign({ name: 'fx-threads-depth', defines: Object.assign({ NET_CORE: 1 }, m.defines), uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, transparent: true, depthWrite: true, colorWrite: false, toneMapped: false }, more)); set.mats.push(q); return q; };
  const behind = (e, g, q) => { const w = new THREE.Mesh(g, q); w.frustumCulled = false; w.renderOrder = 900; Object.defineProperty(w, 'visible', { configurable: true, get: () => FX.u.uFin.value < .5, set() {} }); e.add(w); return e; };
  // the seat's room: nothing of a network nearer to where you sat than .35 m (.78 of a view unit), and gone softly before that
  const SEAT = 'float fxRoom(vec3 P) { return smoothstep(0.80, 1.05, length(fxSeat() - P)); }\n';
  const VSILK = `
attribute vec4 iA, iB, iTa, iTb, iOa, iOb, iCol, iAux; attribute float iSee;
#ifdef NET_MID
attribute vec4 iMid;
#endif
varying vec3 vC, vL; varying vec4 vX; varying vec4 vS;
${HEAD}${SEAT}FX_HEAD
void main() {
float k = position.x, wa = iA.w, wb = iB.w, light = iCol.a, s0 = iAux.x, s1 = max(iAux.y, iAux.x + 1e-4); vec3 col = iCol.rgb * iCol.rgb, up = vec3(0.0, 0.0, 1.0); float more = 1.0, phase = 0.0, much = 1.0;
vec3 A = iA.xyz + iOa.xyz * uNetB.x + up * (iOa.w * uNetB.y), B = iB.xyz + iOb.xyz * uNetB.x + up * (iOb.w * uNetB.y), Ta = iTa.xyz + up * (iTa.w * uNetB.y), Tb = iTb.xyz + up * (iTb.w * uNetB.y);
FX_MOVE
float grow = clamp(uNet.y * 1.75 - iAux.z, 0.0, 0.75) / 0.75; grow = grow * grow * (3.0 - 2.0 * grow);
float e = clamp((grow * 1.0002 - s0) / (s1 - s0), 0.0, 1.0); k *= e;
// (a piece is a bend of its own, from A along Ta to B along Tb: Hermite's)
mat4 W = uSI * modelMatrix; float sc = length(W[0].xyz), s = mix(s0, s1, k), w = mix(wa, wb, k) * uNetB.x * sc, l = distance(A, B), k2 = k * k, k3 = k2 * k;
vec3 P = (2.0 * k3 - 3.0 * k2 + 1.0) * A + (k3 - 2.0 * k2 + k) * l * Ta + (3.0 * k2 - 2.0 * k3) * B + (k3 - k2) * l * Tb, T = 6.0 * (k2 - k) * (A - B) + l * ((3.0 * k2 - 4.0 * k + 1.0) * Ta + (3.0 * k2 - 2.0 * k) * Tb);
P = (W * vec4(P, 1.0)).xyz; T = normalize(mat3(W) * T + vec3(1e-9)); vec3 E = fxEye() - P; float d = length(E); vec3 V = E / max(d, 1e-4);
float px = fxWide(fxClip(P)), wide = max(w, uNetB.z * px); vec3 D = P; vec3 side = cross(V, T); side /= max(length(side), 1e-4); vec3 F = normalize(cross(T, side));
float see = mix(uNet.z, 1.0, max(iSee, 1.0 - uNet.w)), on = uA${share} * fxFog(d) * fxRoom(P) * min(w * much / wide, 1.0) * see * min(more, 1.0) * step(1e-5, e);
FX_LAST
P += side * (wide * position.y);
float tl = dot(T, uKey), tv = dot(T, V), sl = sqrt(max(1.0 - tl * tl, 0.0)), sv = sqrt(max(1.0 - tv * tv, 0.0)), sp = max(sl * sv - tl * tv, 0.0); sp *= sp; sp *= sp; sp *= sp; sp *= sp;
vL = vec3(dot(side, uKey), dot(F, uKey), sp * (0.35 + 0.65 * sl)); vC = col; vX = vec4(position.y, s, wide / px, iAux.w); vS = vec4(on, light, see, phase);
vec4 c1 = fxClip(P), c2 = fxClip(D); c1.z = c2.z / c2.w * c1.w; NET_NIGH gl_Position = on > 0.003 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FSILK = `
varying vec3 vC, vL; varying vec4 vX; varying vec4 vS; uniform vec4 uSilk;
${HEAD}FX_HEAD
void main() {
float y = vX.x, r = 1.0 - y * y, z = sqrt(max(r, 0.0)), a = clamp((1.0 - abs(y)) * vX.z + 0.18, 0.0, 1.0) * vS.x;
#ifdef NET_DASH
if (vX.w > 0.5) { float q = fract(vX.y * uSilk.w * (vX.w * 2.0 - 1.0) * 8.0 + vS.w) / 0.70, e = q < 1.0 ? min(1.0, 2.6 * min(q, 1.0 - q)) : 0.0; e *= 2.0 - e; a *= e * clamp((e - abs(y)) * max(vX.z, 1.0) + 0.6, 0.0, 1.0); }
#endif
FX_BODY
#ifdef NET_CORE
if (a < 0.5 || abs(y) > 0.8) discard;
#endif
if (a < 0.004) discard;
float k = clamp((vL.x * y + vL.y * z + 0.30) / 1.30, 0.0, 1.0); vec3 c = vC * (uSilk.x + (1.0 - uSilk.x) * 1.35 * k) + (vC * 0.45 + vec3(0.42, 0.40, 0.37)) * (vL.z * z * uSilk.y) + vC * (vS.y * uSilk.z * z);
c *= uGain.w * uNetB.w; vec3 o = fxFin(c); gl_FragColor = vec4(o * a, a);
}
`;
  const over = m => { FX.over(m); return m; };
  const flat = n => { const g = new THREE.InstancedBufferGeometry(); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
  const put = (g, k, w, T, n, live) => { const a = new THREE.InstancedBufferAttribute(new T(n * w), w, T !== Float32Array); if (live) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a.array; };
  const uni = () => ({ uNet: v4(1, 1, .2, 0), uNetB: v4(1, 1, .75, 1) });
  const extra = (m, o) => { if (o.ride || o.mid) m.defines.NET_MID = 1; if (o.dash) m.defines.NET_DASH = 1; return m; };
  // (what only the vertex half may hold, a place's own functions: put in after the maker has given its head to both)
  const vertexOnly = (m, o) => { const R = o.ride || {}; m.vertexShader = m.vertexShader.replace('NET_RIDE', R.head || '').replace('NET_NIGH', R.depth || ''); m.fragmentShader = m.fragmentShader.replace('NET_RIDE', ''); return m; };
  const asked = o => ({ head: (o.ride ? 'NET_RIDE' : '') + (o.head || ''), move: o.move, last: o.last, body: o.body, part: o.part });
  function mesh(g, m, order) { const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = order; e.at = {}; for (const k in g.attributes) if (k !== 'position') e.at[k] = g.attributes[k].array; e.sent = (...ks) => { for (const k of ks.length ? ks : Object.keys(e.at)) g.attributes[k].needsUpdate = true; return e; }; return e; }
  function silk(set, n, U, o = {}) {
    const sub = o.sub || 1, strip = { a: [], ix: [] }; for (let j = 0; j <= sub; j++) { strip.a.push(j / sub, -1, 0, j / sub, 1, 0); if (j) { const q = 2 * j; strip.ix.push(q - 2, q, q - 1, q - 1, q, q + 1); } }
    const g = flat(n); g.setAttribute('position', new THREE.Float32BufferAttribute(strip.a, 3)); g.setIndex(strip.ix);
    for (const k of ['iA', 'iB', 'iTa', 'iTb', 'iOa', 'iOb']) put(g, k, 4, Float32Array, n); for (const k of ['iCol', 'iAux']) put(g, k, 4, Uint8Array, n); put(g, 'iSee', 1, Uint8Array, n, true); if (o.ride || o.mid) put(g, 'iMid', 4, Uint8Array, n);
    const own = Object.assign({ uSilk: v4(o.base === undefined ? .34 : o.base, o.sheen === undefined ? .9 : o.sheen, o.lit === undefined ? .55 : o.lit, o.dash || 0) }, U, o.uniforms, o.ride && o.ride.uniforms);
    const m = over(vertexOnly(extra(FX.shader(set, 'net-silk', VSILK, FSILK, asked(o), own), o), o)), e = mesh(g, m, o.order === undefined ? 46 : o.order); e.name = 'net-silk';
    // (what covers by a share leaves no depth, so a page's lens would blur it as the wall behind it: its middle is drawn once more, depth alone)
    return behind(e, g, depthOnly(set, m));
  }
  const VPEARL = `
attribute vec4 iPos, iCol, iAux; varying vec3 vC, vK, vBk; varying vec2 vQ; varying vec4 vS;
${HEAD}${SEAT}FX_HEAD
void main() {
vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, lit = iCol.a, see = mix(uNet.z, 1.0, max(iAux.y, 1.0 - uNet.w)), more = 1.0;
FX_MOVE
float u = clamp(uNet.x * 1.4 - iAux.x, 0.0, 0.4) / 0.4; r *= u * u * (3.0 - 2.0 * u);
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
vec3 E = fxEye() - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
vec4 c0 = fxClip(P); float px = fxWide(c0), big = max(r, 0.75 * px), grow = 1.0 + 0.6 * px / big, on = uA${share} * fxFog(d) * fxRoom(P) * mix(min(r / big, 1.0), 1.0, 0.4 * lit) * see * more;
vQ = position.xy * grow; vec3 Q = P + (X * vQ.x + Y * vQ.y) * big, D = P + F * r;
vec4 n1 = vec4(F, 1.0); vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0);
vC = col; vK = vec3(dot(X, uKey), dot(Y, uKey), dot(F, uKey)); vS = vec4(on, lit, big / px, fract(dot(iPos.xyz, vec3(0.0137, 0.0291, 0.0173)))); vBk = col * all * uGain.y;
FX_LAST
vec4 c1 = fxClip(Q), c2 = fxClip(D); c1.z = c2.z / c2.w * c1.w; NET_NIGH
gl_Position = on > 0.003 && r > 0.0 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FPEARL = `
varying vec3 vC, vK, vBk; varying vec2 vQ; varying vec4 vS; uniform vec4 uPearl;
${HEAD}FX_HEAD
NET_CLUMP
void main() {
float q = dot(vQ, vQ); NET_EDGE float a = clamp((1.0 - sqrt(q)) * vS.z + 0.5, 0.0, 1.0) * vS.x; if (a < 0.02) discard;
float z = sqrt(max(1.0 - q, 0.0)), nk = dot(vec3(vQ, z), vK), sh = 1.0; NET_FACE float k = clamp((nk + 0.25) / 1.25, 0.0, 1.0), h = clamp(2.0 * nk * z - vK.z, 0.0, 1.0); h *= h; h *= h; h *= h; h *= h;
vec3 c = vBk * ((0.45 + 0.55 * z) * sh) + vC * uKeyC * (k * uPearl.x * uGain.x) + (vC * 0.4 + vec3(0.5)) * (h * uPearl.y) + vC * (vS.y * uPearl.z * (0.35 + 0.65 * z) * sh) + vC * ((1.0 - z) * (1.0 - z) * 0.6);
FX_BODY
c *= uGain.w * uNetB.w; gl_FragColor = vec4(fxFin(c) * a, a);
}
`;
  // (o.clump: seen from near not a ball but a folded chain: knobs in its outline and on its face, another for each; two waves in each other, asked twice, the second time a step towards the lamp)
  const CLUMP = { NET_CLUMP: 'float cl9(vec3 p, float s) { vec3 v = vec3(1.0, 2.3, 3.7) * (6.283 * s); return dot(sin(p * 5.1 + v + 1.5 * sin(p.yzx * 3.3 + v.zxy)), vec3(0.3333)); }', NET_EDGE: 'float cs = smoothstep(4.0, 11.0, vS.z), c1 = cl9(vec3(vQ, sqrt(max(1.0 - q, 0.0))), vS.w); { float R9 = 1.0 - cs * 0.17 * (0.5 - 0.5 * c1); q /= R9 * R9; }',
    NET_FACE: '{ float c2 = cl9(vec3(vQ, z) + 0.16 * normalize(vK + 1e-4), vS.w); nk += cs * 1.15 * (c1 - c2); sh = mix(1.0, 0.62 + 0.55 * smoothstep(-0.7, 0.6, c1), cs); }' };
  const C30 = Math.sqrt(3);
  function pearls(set, n, U, o = {}) {
    const g = flat(n); g.setAttribute('position', new THREE.Float32BufferAttribute([-C30, -1, 0, C30, -1, 0, 0, 2, 0], 3)); g.setIndex([0, 1, 2]);   // (one triangle round each: half of two)
    put(g, 'iPos', 4, Float32Array, n); put(g, 'iCol', 4, Uint8Array, n); put(g, 'iAux', 4, Uint8Array, n, true);
    const own = Object.assign({ uPearl: v4(o.key === undefined ? .9 : o.key, o.shine === undefined ? .55 : o.shine, o.lit === undefined ? 1.1 : o.lit, 0) }, U, o.uniforms, o.ride && o.ride.uniforms);
    const m = over(vertexOnly(extra(FX.shader(set, o.clump ? 'net-clumps' : 'net-pearls', VPEARL, FPEARL.replace(/NET_(CLUMP|EDGE|FACE)/g, k => (o.clump ? CLUMP[k] : '')), asked(o), own), o), o)); m.depthWrite = true;
    const e = mesh(g, m, o.order === undefined ? 47 : o.order); e.name = 'net-pearls'; return e;
  }
  // ---- names
  const VNAME = `
attribute vec4 iPos, iAux; attribute float iNo; varying vec2 vUv1; varying float vA1; uniform vec4 uName;
#ifdef NET_LINES
attribute vec4 iTo, iCol; varying vec4 vLn; varying vec3 vCl;
#endif
${HEAD}${SEAT}FX_HEAD
void main() {
vec3 P = iPos.xyz, col = vec3(1.0); float r = iPos.w, lit = 1.0, more = 1.0;
FX_MOVE
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
bool named = true;
#ifdef NET_LINES
vLn = vec4(0.0); vCl = iCol.rgb * iCol.rgb; named = iTo.w == 0.0;
if (!named) {
// (a line from iPos to iTo, or a round one facing you: the inner half of it is the light, the outer its dark rim)
vec2 q1 = position.xy * 2.0 - 1.0; vec3 A = P, E1 = fxEye() - A; float px = fxWide(fxClip(A)), h1 = max(abs(iTo.w) * length(W[0].xyz), 0.55 * px) * 2.0 + 0.5 * px; vUv1 = q1;
if (iTo.w > 0.0) { vec3 B = (W * vec4(iTo.xyz, 1.0)).xyz, T = B - A; P = mix(A, B, position.x) + normalize(cross(E1, T) + vec3(1e-7, 0.0, 0.0)) * (h1 * q1.y); vLn = vec4(1.0, h1 / px, 0.0, 0.0); }
else { vec3 F1 = normalize(E1), X1 = normalize(cross(vec3(0.0, 1.0, 0.0), F1) + vec3(1e-5, 0.0, 0.0)); P = A + (X1 * q1.x + cross(F1, X1) * q1.y) * h1; vLn = vec4(2.0, h1 / px, iTo.x, 0.0); }
more = iCol.a; }
#endif
// (one way through, and one place at the end: a phone's or a headset's driver may stumble over a way out in the middle)
if (named) {
vec3 E = fxEye() - P; float d = length(E), m4 = floor(iAux.x * 3.0 + 0.5), side = m4 < 0.5 ? -1.0 : m4 < 1.5 ? 1.0 : 0.0, up = m4 > 2.5 ? -1.0 : m4 > 1.5 ? 1.0 : 0.0; vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
float h = uName.x * mix(0.72, 1.0, iAux.y) * clamp(d / 3.6, 0.35, 1.2), w = h * 18.2857 / uName.w; vec2 q = position.xy; vUv1 = vec2((mod(iNo, uName.w) + q.x) / uName.w, 1.0 - (floor(iNo / uName.w) + 1.0 - q.y) / uName.y);
P += X * (side * (r + h * 0.20) + (q.x - 0.5 + 0.5 * side) * w) + Y * ((q.y - 0.5) * h + up * (r + h * 0.42)); more *= iAux.y; }
vA1 = uA${share} * fxRoom(P) * more * smoothstep(0.55, 1.0, uNet.x) * uName.z; gl_Position = vA1 > 0.01 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FNAME = `
varying vec2 vUv1; varying float vA1; uniform sampler2D uSay;
#ifdef NET_LINES
varying vec4 vLn; varying vec3 vCl;
#endif
${HEAD}FX_HEAD
void main() { vec4 t = texture2D(uSay, vUv1); float a = t.a, k = t.r; vec3 c = vec3(1.0, 0.96, 0.89) * 1.25;
#ifdef NET_LINES
if (vLn.x > 0.5) {
float e = vLn.x < 1.5 ? abs(vUv1.y) : length(vUv1), n = vLn.y, core, rim = clamp((1.0 - e) * n, 0.0, 1.0);
// (its dark rim a hairline of a pixel and a half: as wide as the ring was high, it lay over the neighbours' balls and cut the leaders short of theirs)
if (vLn.z > 0.0) { float g = abs(e - 0.75); core = clamp((0.25 * vLn.z - g) * n + 0.5, 0.0, 1.0); rim = clamp((0.25 * vLn.z - g) * n + 2.0, 0.0, 1.0); } else core = clamp((0.5 - e) * n + 0.5, 0.0, 1.0);
a = core + (1.0 - core) * 0.62 * rim; k = core; c = vCl * 1.25; }
#endif
a *= vA1;
#ifdef NET_CORE
if (a < 0.35) discard;
#else
if (a < 0.01) discard;
#endif
FX_BODY
gl_FragColor = vec4(fxFin(c) * k * vA1, a); }
`;
  // (how high a line must be, uName.x, for letters of so many degrees: in a headset's 1.26 m and on the page alike)
  const degrees = d => .0838 * d;
  // (and on a page never smaller than so many of its pixels, for a name in the middle of the picture: a phone's whole width is a hand's)
  const pixels = p => { const d = seat(); return p * d / (.75 * Math.max(.35, Math.min(1.2, d / 3.6)) * GL.camera.projectionMatrix.elements[5] * Math.max(200, innerHeight) / 2); };
  function names(set, n, U, o = {}) {
    const COLS = o.cols || 4, WIDE = o.two ? 1536 : 1024, CW = WIDE / COLS, CH = WIDE * 7 / 128, rowsN = Math.ceil(n / COLS), cv = document.createElement('canvas'), g = flat(0), c = cv.getContext('2d'), NL = o.lines || 0, all = NL + n; let told = ''; cv.width = WIDE; cv.height = CH * rowsN; const tx = new THREE.CanvasTexture(cv); tx.premultiplyAlpha = true; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 4;
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); put(g, 'iPos', 4, Float32Array, all, true); put(g, 'iAux', 4, Uint8Array, all, true); put(g, 'iNo', 1, Float32Array, all); if (NL) { put(g, 'iTo', 4, Float32Array, all, true); put(g, 'iCol', 4, Uint8Array, all, true).fill(255); }
    const uName = v4(o.high || .05, rowsN, 1, COLS), m = over(vertexOnly(extra(FX.shader(set, 'net-names', VNAME, FNAME, asked(o), Object.assign({ uName, uSay: { value: tx } }, U, o.uniforms, o.ride && o.ride.uniforms)), o), o)); if (NL) m.defines.NET_LINES = 1; m.depthTest = false; m.depthWrite = false; m.side = THREE.DoubleSide;
    const e = mesh(g, m, o.order === undefined ? 49 : o.order); e.name = 'net-names'; for (let i = 0; i < n; i++) e.at.iNo[NL + i] = i; e.base = NL; e.uName = uName.value; behind(e, g, depthOnly(set, m, { side: THREE.DoubleSide, depthFunc: THREE.AlwaysDepth }));      // (a name has the sky behind it as often as not: without a depth of its own the lens would smear it)
    if (NL) {
      const A = e.at, tint = (i, col, a) => { const j = 4 * i; A.iCol[j] = b8(Math.sqrt(col[0])); A.iCol[j + 1] = b8(Math.sqrt(col[1])); A.iCol[j + 2] = b8(Math.sqrt(col[2])); A.iCol[j + 3] = b8(a); };
      e.line = (i, a, b, h, col, s) => { const j = 4 * i; A.iPos[j] = a[0]; A.iPos[j + 1] = a[1]; A.iPos[j + 2] = a[2]; A.iTo[j] = b[0]; A.iTo[j + 1] = b[1]; A.iTo[j + 2] = b[2]; A.iTo[j + 3] = h; tint(i, col, s); };
      e.dot = (i, c, r, col, s, ring) => { const j = 4 * i; A.iPos[j] = c[0]; A.iPos[j + 1] = c[1]; A.iPos[j + 2] = c[2]; A.iTo[j] = ring ? 3 * ring / r : 0; A.iTo[j + 1] = A.iTo[j + 2] = 0; A.iTo[j + 3] = ring ? -r / 1.5 : -r; tint(i, col, s); };
      e.none = i => { for (; i < NL; i++) { A.iTo[4 * i + 3] = 1e-9; A.iCol[4 * i + 3] = 0; } }; e.none(0);
    }
    e.say = L => {
      // (written anew only when a word or its side changed: else only the places are)
      const now = L.map(q => q[3] + q[0]).join('|'), same = now === told; told = now; if (same) { for (let i = 0; i < Math.min(n, L.length); i++) { const [, p, r, side, light = 1, a = 0, b = 0] = L[i], j = 4 * (NL + i); e.at.iPos.set([p[0], p[1], p[2], r], j); e.at.iAux.set([side === 1 ? 85 : side === -1 ? 0 : side > 0 ? 170 : 255, b8(light), a, b], j); } e.visible = L.length > 0; e.sent('iPos', 'iAux'); return e; }
      c.clearRect(0, 0, cv.width, cv.height); c.font = '600 42px B612, sans-serif'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const m = Math.min(n, L.length); if (o.two) return plates(L, m);
      for (let i = 0; i < m; i++) { const [s, p, r, side, light = 1, a = 0, b = 0] = L[i], in1 = o.ground ? 13 : 8, x = CW * (i % COLS) + (side === 1 ? in1 : side === -1 ? CW - in1 : CW / 2), y = CH * Math.floor(i / COLS) + CH / 2 + 1; c.textAlign = side === 1 ? 'left' : side === -1 ? 'right' : 'center'; if (o.ground) { const w = Math.min(CW - 4, c.measureText(s).width + 26), a = side === 1 ? 0 : side === -1 ? CW - w : (CW - w) / 2; c.fillStyle = 'rgba(6,12,22,.74)'; c.beginPath(); c.roundRect(CW * (i % COLS) + a, y - 27, w, 52, 17); c.fill(); } c.strokeStyle = 'rgba(0,0,0,.80)'; c.lineWidth = 11; c.strokeText(s, x, y, CW - 18); c.fillStyle = '#fff'; c.fillText(s, x, y, CW - 18); e.at.iPos.set([p[0], p[1], p[2], r], 4 * (NL + i)); e.at.iAux.set([side === 1 ? 85 : side === -1 ? 0 : side > 0 ? 170 : 255, b8(light), a, b], 4 * (NL + i)); }
      g.instanceCount = NL + m; e.visible = m > 0; tx.needsUpdate = true; e.sent('iPos', 'iAux'); return e;
    };
    // (two lines on a plate of its own: the name, and smaller what it does; long: how much of its room in the picture each plate takes)
    e.long = new Float32Array(n); const F1 = '700 34px B612, sans-serif', F2 = '400 33px B612, sans-serif';
    function plates(L, m) {
      for (let i = 0; i < m; i++) {
        const [s, p, r, side, light = 1] = L[i], [a, b] = s.split('\n'), x0 = CW * (i % COLS), y0 = CH * Math.floor(i / COLS); c.font = F1; let w = c.measureText(a).width; if (b) { c.font = F2; w = Math.max(w, c.measureText(b).width); } w = Math.min(CW - 4, Math.ceil(w) + 30); e.long[i] = w / CW; const h = b ? 82 : 48, x = x0 + (side === 1 ? 1 : side === -1 ? CW - w - 1 : (CW - w) / 2), y = y0 + (CH - h) / 2;
        c.fillStyle = 'rgba(5,10,19,.86)'; c.beginPath(); c.roundRect(x, y, w, h, 13); c.fill(); c.textAlign = 'left'; c.font = F1; c.fillStyle = '#fff'; c.fillText(a, x + 15, y + 25, w - 28); if (b) { c.font = F2; c.fillStyle = '#f1f1f1'; c.fillText(b, x + 15, y + 59, w - 28); }
        e.at.iPos.set([p[0], p[1], p[2], r], 4 * (NL + i)); e.at.iAux.set([side === 1 ? 85 : side === -1 ? 0 : side > 0 ? 170 : 255, b8(light), 0, 0], 4 * (NL + i));
      }
      g.instanceCount = NL + m; e.visible = m > 0; tx.needsUpdate = true; e.sent('iPos', 'iAux'); return e;
    }
    e.visible = false; return e;
  }
  // (exactly, in one pass: those that would touch stand as one block round the middle of where they want to be, and blocks that touch become one)
  const AM = new Float64Array(64), AN = new Int32Array(64);
  function apart(y, gap) { let b = 0; for (let k = 0; k < y.length; k++) { AM[b] = y[k] - k * gap; AN[b] = 1; while (b && AM[b - 1] > AM[b]) { AM[b - 1] = (AM[b - 1] * AN[b - 1] + AM[b] * AN[b]) / (AN[b - 1] + AN[b]); AN[b - 1] += AN[b]; b--; } b++; } for (let c = 0, k = 0; c < b; c++) for (let i = 0; i < AN[c]; i++, k++) y[k] = AM[c] + k * gap; return y; }
  // (how far before the middle of the picture one sits, view units: src/SPEC.md, 5)
  const seat = () => (TRIP.view.xr ? 2.8 : Math.max(3.6, GL.camera.position.length()));   // (a narrow page's camera stands farther off)
  // (how much room a name of uName.x asks for, from the middle of one line to the next, so far from the eye: the letters are three quarters of a line)
  const room = (high, far, air = 1.12) => air * high * Math.max(.35, Math.min(1.2, far / 3.6));
  // ---- threads into pieces
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), Z = [0, 0, 0];
  function lay(e, i, c) {
    const P = c.pts, m = P.length, L = [0]; for (let k = 1; k < m; k++) L.push(L[k - 1] + len(sub(P[k], P[k - 1]))); const all = L[m - 1] || 1, at = e.at, col = sq(c.col), wa = Array.isArray(c.w) ? c.w[0] : c.w, wb = Array.isArray(c.w) ? c.w[1] : c.w, wm = Array.isArray(c.w) && c.w.length > 2 ? c.w[2] : null;
    const O = k => (c.off ? c.off[k] : Z), Y = k => (c.lift ? c.lift[k] : 0), W = s => (wm === null ? wa + (wb - wa) * s : s < .5 ? wa + (wm - wa) * Math.sin(Math.PI * s) : wb + (wm - wb) * Math.sin(Math.PI * s));
    const T = k => { const a = Math.max(0, k - 1), b = Math.min(m - 1, k + 1), l = L[b] - L[a] || 1, p = P[a], q = P[b], x = O(a), y = O(b); return [(q[0] + y[0] - p[0] - x[0]) / l, (q[1] + y[1] - p[1] - x[1]) / l, (q[2] + y[2] - p[2] - x[2]) / l, (Y(b) - Y(a)) / l]; };
    let t = T(0); for (let k = 0; k < m - 1; k++, i++) {
      const u = T(k + 1), s0 = L[k] / all, s1 = L[k + 1] / all, a = P[k], b = P[k + 1], x = O(k), y = O(k + 1), j = 4 * i;
      at.iA[j] = a[0]; at.iA[j + 1] = a[1]; at.iA[j + 2] = a[2]; at.iA[j + 3] = W(s0); at.iB[j] = b[0]; at.iB[j + 1] = b[1]; at.iB[j + 2] = b[2]; at.iB[j + 3] = W(s1); at.iTa.set(t, j); at.iTb.set(u, j);
      at.iOa[j] = x[0]; at.iOa[j + 1] = x[1]; at.iOa[j + 2] = x[2]; at.iOa[j + 3] = Y(k); at.iOb[j] = y[0]; at.iOb[j + 1] = y[1]; at.iOb[j + 2] = y[2]; at.iOb[j + 3] = Y(k + 1);
      at.iCol[j] = b8(col[0]); at.iCol[j + 1] = b8(col[1]); at.iCol[j + 2] = b8(col[2]); at.iCol[j + 3] = b8(c.light === undefined ? .5 : c.light); at.iAux[j] = b8(s0); at.iAux[j + 1] = b8(s1); at.iAux[j + 2] = b8(c.when || 0); at.iAux[j + 3] = b8(c.seed || 0); at.iSee[i] = 255; if (at.iMid && c.mid) at.iMid.set(c.mid, j); t = u;
    }
    return i;
  }
  const pearl = (e, i, p, r, col, light, when, a = 0, b = 0) => { const j = 4 * i, c = sq(col), at = e.at; at.iPos[j] = p[0]; at.iPos[j + 1] = p[1]; at.iPos[j + 2] = p[2]; at.iPos[j + 3] = r; at.iCol[j] = b8(c[0]); at.iCol[j + 1] = b8(c[1]); at.iCol[j + 2] = b8(c[2]); at.iCol[j + 3] = b8(light); at.iAux[j] = b8(when); at.iAux[j + 1] = 255; at.iAux[j + 2] = a; at.iAux[j + 3] = b; };
  // a smooth line through a few places: n + 1 of them, evenly along it (Catmull and Rom's)
  function through(P, n) {
    const m = P.length - 1, at = u => { const i = Math.min(m - 1, Math.floor(u)), t = u - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(m, i + 2)]; return [0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); };
    const F = [], L = [0]; for (let i = 0; i <= 8 * m; i++) { F.push(at(i / 8)); if (i) L.push(L[i - 1] + len(sub(F[i], F[i - 1]))); } const out = []; let j = 0; for (let i = 0; i <= n; i++) { const s = L[8 * m] * i / n; while (j < 8 * m - 1 && L[j + 1] < s) j++; const u = (s - L[j]) / (L[j + 1] - L[j] || 1), a = F[j], b = F[j + 1]; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); } return out;
  }
  // what is chosen, handed to the card: ids of the pearls and of the threads' links that stay
  function choose(U, pe, th, nodes, links) { U.uNet.value.w = nodes ? 1 : 0; if (pe) { const a = pe.at.iAux; for (let i = 0; i < a.length / 4; i++) a[4 * i + 1] = !nodes || nodes(i) ? 255 : 0; pe.sent('iAux'); } if (th) { const a = th.at.iSee; for (let i = 0; i < a.length; i++) a[i] = !links || links(i) ? 255 : 0; th.sent('iSee'); } }
  const dice = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { uni, silk, pearls, names, degrees, pixels, apart, room, seat, lay, pearl, through, choose, dice, sq, b8, say: NETSAY };
})();
