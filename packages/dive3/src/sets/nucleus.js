// All the way in 3, the nucleus (Z -4.4 to -7.5): the envelope with its pores, opened from the top by the plane, and in it the
// chromosomes, each a cloud folded out of one lumpy fibre, number 4 the gold one. Models: models/nucleus.mjs (a unit the
// nucleus's radius, from the focus). Look: 04-cell.md, 4 and 7; notes/S8.md.
// Only the envelope's wall has the cut's material, and of it only the band the plane is in; all else is one plain material (the
// same with a sieve for the nearest pores and while number 4's skin opens). A rope is never cut: under the plane it ends in a round
// head. A pore's arms are cut in the vertex shader. What lies deep under the plane is dark and not drawn.
const NUC_R = 4e-6, NUC_NM = 1 / 4000, nucBand = xr => (xr ? .07 : .15), nucDeep = h => Math.min(.5, .19 + 1.6 * h);   // (how far under the plane the wall needs the cut's material: a line of sight that enters between its skins has left them by then, sooner round you than on a page, whose camera looks down more steeply; and how far under it anything is drawn)
const nucH = Z => Math.min(.4 * Math.pow(10, Z) / 2, 2.27e-6) / NUC_R;   // (the plane over the focus, model units: PL.slab's cut)
// uH: that height; uMelt: how far number 4 has given way near the focus (0 to 1), the radii between which that ends (and w: how much its
// colour holds in the dark); uDeep: how fast it gets dark under the plane; uDusk: how far the ropes have gone into
// blue shade, once the beads are what you look at; uFine: how fine a pixel is
const NUC_U = { uH: { value: 1 }, uDeep: { value: .07 }, uDusk: { value: 0 }, uGone: { value: 1e4 }, uFine: { value: 1e-3 }, uMid: { value: new THREE.Vector3() } };
const NUC_MOVE = `attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uDusk; uniform vec4 uMelt; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float W = max(uBox1.x, max(uBox1.y, uBox1.z)), R = aCut.x * W * at.w, w = vKind.x; vBake.zw = vec2(1.0, 0.0);
  if (w < 0.5) {
    // a fibre: where it would pass the plane it ends in a round head, half a ball about the place of its own axis that lies R under
    // the plane. s: how far along the rope a ring lies from there (a rope that lies is taken a little steeper: it grows thin as it
    // sinks); the rings beyond close up in the head's tip. The grain is let go where they close (vBake.z).
    // Number 4's cloud at the focus (known by its tiny R) sinks into itself, from the focus out, until the beads that lie in it stand
    // out of it and it is gone behind them (vBake.w: the body's sieve, for the last thin rest)
    vec3 c = d3Place(aFrom); bool skin = R < 4e-4; float tall = max(sqrt(clamp(aCut.y * W * 2.5, 0.0, 1.0)), 0.35), o = (c.y - uH) / R + 1.0, s = clamp(o / tall, 0.0, 1.0), k = sqrt(1.0 - s * s), l = length(c);
    float m = skin ? clamp(1.8 * uMelt.x - 0.8 * l / uMelt.y, 0.0, 1.0) * (1.0 - smoothstep(uMelt.y, uMelt.z, l)) : 0.0, g = skin ? 1.0 : 1.0 - smoothstep(0.42, 0.80, s);
    vBake.w = 1.12 * smoothstep(0.85, 1.0, m); vBake.z = g * min(floor(vKind.z / 32.0 + 1e-3) * 0.25, 1.0); if (skin) k = 1.0; p = c + (p - c) * k - n * (0.0062 * m); at.y -= R * (0.04 + max(o - (skin ? 1.0 : tall), 0.0));
    n = normalize(n * k + vec3(0.0, s, 0.0)); vKind.z -= 32.0 * floor(6.99 * (1.0 - g) * step(223.5, vKind.z)); vCol.rgb *= (0.75 + 0.25 * k) * (1.0 - 0.45 * m) * mix(vec3(1.0), vec3(0.30, 0.25, 0.42), uDusk); vBake.xy *= 1.0 - 0.35 * uDusk;
  } else if (w > 6.5) {
    // a nucleolus sinks flatter, always whole and round
    vec3 c = d3Place(aFrom); float s = clamp((uH - c.y) / (aCut.y * W), 0.10, 1.0); if (p.y > c.y) { p.y = c.y + (p.y - c.y) * s; n = normalize(vec3(n.x, n.y / s, n.z)); }
  } else if (w < 4.5) {
    // a pore's arm or a ribosome is cut: what stands over the plane slides down along the arm onto it, and what lies further along
    // goes with it to its middle: a true section, the colour of the wall's
    vec3 c = d3Place(aFrom), C = at.xyz + d3Turn(q, c) * at.w, P = at.xyz + d3Turn(q, p) * at.w, T = d3Turn(q, d3Tan(d3Oct(aN), aBake.w)); float ty = abs(T.y), v = smoothstep(0.45, 0.80, ty); T = mix(vec3(0.0, 1.0, 0.0), T / (T.y < 0.0 ? min(T.y, -0.4) : max(T.y, 0.4)), v);
    float h = uH + aCut.y * W, up = C.y - R * sqrt(max(1.0 - ty * ty, 0.0)) - h, l = mix(0.0006, ${(14 / 4000).toFixed(6)}, v), k = 1.0 - smoothstep(l, l * 1.5, up); vBake.w = 9.0 * smoothstep(${(19 / 4000).toFixed(6)}, ${(25 / 4000).toFixed(6)}, up);
    P = mix(C, P, k); if (P.y > h) { P += T * max(h - P.y, ${(-20 / 4000).toFixed(6)}); P.y = h; n = d3Turn(vec4(-q.xyz, q.w), vec3(0.0, 1.0, 0.0)); vBake.xy = max(vBake.xy, vec2(0.9, 1.0)); vCol.rgb *= 0.72; }
    p = d3Turn(vec4(-q.xyz, q.w), P - at.xyz) / at.w;
  }
  if (w > 5.5 && w < 6.5 && (iTint.a < 0.9 || at.y > uH - 0.004)) p = vec3(0.0);
  vec3 P = at.xyz + d3Turn(q, p) * at.w; bool in_ = w > 1.5 && w < 2.5;
  if (w > 4.5 && w < 5.5) { if (at.y > uH - 0.02) p = vec3(0.0); in_ = dot(d3Turn(q, vec3(0.0, 1.0, 0.0)), at.xyz + uMid) < 0.0; } else if (w > 2.5 && w < 6.5) vCol.rgb /= max(vec3(0.02), iTint.rgb * iTint.rgb);
  // what lies deep is dark and blue, but never nothing: the bowl is full
  float e = max(exp2(-max(uH - P.y, 0.0) / uDeep), uMelt.w), f = w < 0.5 || w > 6.5 ? 0.16 : in_ ? 0.45 : 1.0;
  vBake.xy *= mix(f, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(max(0.25 + 0.75 * e, smoothstep(0.2, 0.7, f)), step(0.01, uMelt.w)));
}`;
const NUC_BODY = 'void d3Body(inout Surf s, vec3 L) { s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; }', NUC_SIEVE = 'void d3Body(inout Surf s, vec3 L) { if (d3G.z < vBake.w) discard; s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; }';
// the wall's own inside test. A place on the cut lies in the plane, so all is asked in the plane's own two directions, from the
// nucleus's middle: n, its height over the middle of the wall; q, its distance to the axis of its pore, squared. (A face
// seen through a hole belongs to another pore: the two holes in the plane nearest your eyes are asked too.) nucD: how far it is
// from the middle of the space between the membranes, squared (models/nucleus.mjs, WALL). vW.w: the wall is no true ball (wav): how
// far out it stands here
const NUC_CUTMOVE = `attribute vec3 aFrom; varying vec4 vQ, vW; uniform float uH, uDeep, uInv, uFine; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec3 o = d3Place(aFrom), P = p + uMid; float y = uH - o.y, h = uH + uMid.y, w = length(P) + (vKind.x > 1.5 ? ${(23.5 / 4000).toFixed(6)} : ${(-23.5 / 4000).toFixed(6)}) * smoothstep(0.80, 1.0, abs(dot(n, P)) / length(P)); w = distance(p, o) < 0.021 ? 1.0 : w; w = 1.0 / (w * w); o += uMid;
  float f = 385.0 / (uFine * length(p / uInv - uSeat)); vQ = vec4(P.x, P.z, f, min(0.5, 1.2e-5 * f - 0.45) - 1.71e-5 * f); vW = vec4(-2.0 * o.x, -2.0 * o.z, o.x * o.x + o.z * o.z + y * y, 0.5 * w * h * h - 0.5 + 0.5 * (w - 1.0) * dot(P.xz, P.xz)); vCol.rgb *= 1.5;
  if (vKind.x > 1.5) { float e = exp2(-max(uH - p.y, 0.0) / uDeep); vBake.xy *= mix(0.45, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, 0.62)); }
}`;
const NUC_IN = `varying vec4 vQ, vW; uniform vec3 uHoleA, uHoleB; uniform float uInv; float nucD;
float d3In(vec3 d, vec3 N) {
  vec2 p = vQ.xy + d.xz * uInv; float r = dot(p, p), n = 0.5 * r + vW.w;
  float m = max(0.019 - sqrt(r + min(min(dot(p, vW.xy) + vW.z, dot(p, uHoleA.xy) + uHoleA.z), dot(p, uHoleB.xy) + uHoleB.z)), 0.0);
  nucD = n * n + m * m; return step(nucD, 3.45e-5);
}`;
// (on the cut: two thin membranes, a step lighter than the skin, and the violet space between them, darkest in its middle; far off,
// where a membrane is finer than a pixel, they are let go into it: no dashes along the rim)
const NUC_CUTBODY = `void d3Body(inout Surf s, vec3 L) {
  if (d3Cut > 0.5) { float k = max(4e3 * nucD + 0.05, min(nucD * vQ.z + vQ.w, 0.80)); s.alb = vec3(k * vec2(0.54, 0.40), k); s.wet = 0.0; }
  else s.alb *= d3G.w;
}`;
// the grain of all things in here: the look's own tiles, but number 5 the beads of a chromosome's skin, 3 the felt inside the wall, 4 a pore
// from above; w: how light a place is (2/3: as painted), z: how open
function nucGrain() {
  const G = D3.u.uGrain.value; if (!G.isDataArrayTexture) return G;
  const N = G.image.width, one = 4 * N * N, d = new Uint8Array(G.image.data), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  for (const [k, name] of [[4, 'nuc.dot.nrm'], [5, 'nuc.beads.nrm'], [3, 'nuc.felt.nrm']]) {
    x.drawImage(FORMS.tex(name).image, 0, 0, N, N); const p = x.getImageData(0, 0, N, N).data, o = k * one;
    for (let i = 0; i < one; i += 4) { d[o + i] = 255 - p[i]; d[o + i + 1] = p[i + 1]; const b = p[i + 2]; d[o + i + 2] = k === 4 ? 255 : b; d[o + i + 3] = k === 4 ? b : k === 3 ? Math.round((.62 * 255 + .70 * b) / 1.5) : Math.round(255 * (.46 + .78 * Math.min(1, Math.max(0, (b / 255 - .25) / .65))) / 1.5); }
  }
  for (const k of [6, 7]) for (let i = k * one; i < (k + 1) * one; i += 4) { d[i + 3] = Math.round((.8 * 255 + .4 * d[i + 2]) / 1.5); d[i + 2] = 255; }
  const t = new THREE.DataArrayTexture(d, N, N, G.image.depth); for (const k of ['format', 'type', 'wrapS', 'wrapT', 'minFilter', 'magFilter', 'generateMipmaps']) t[k] = G[k]; t.anisotropy = 4; t.name = 'nucleus grain'; t.needsUpdate = true; return t;
}
// where your eyes are, model units from the focus (u: a view unit): round you the seat, on a page the camera with its slow turn
const nucEye = (xr, Z, u, out) => { const a = -diveAz(Z) * Math.PI / 180, c = 3.5 * Math.cos(55 * Math.PI / 180); out[0] = xr ? 0 : c * Math.sin(a) * u; out[1] = (xr ? DNA_SEAT[1] : 3.5 * Math.sin(55 * Math.PI / 180)) * u; out[2] = (xr ? DNA_SEAT[2] : c * Math.cos(a)) * u; return out; };
// a few copies out of many: the card is given only those there now. For every step of the fall (NUC_STEP decades) their list is
// made at the load, all lists one behind the other in the same arrays, and a step's geometry reads its own part: nothing is
// written again on the way
const NUC_STEP = .12;
function nucRun(name, src, items, at, mat, order) {
  const n = items.length, tris = src.userData.tris, L = [], G = []; if (!n) return null; let top = -99, end = 99; for (const e of items) { top = Math.max(top, e[1]); end = Math.min(end, e[2]); }
  const N = Math.ceil((top - end) / NUC_STEP), from = []; for (let b = 0; b < N; b++) { const m = top - (b + .5) * NUC_STEP; from.push(L.length); for (const e of items) if (e[1] >= m && e[2] <= m) L.push(e); } from.push(L.length); if (!L.length) return null;
  const A = {}; for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * L.length); L.forEach((e, j) => a.set(fn(e[0], e), w * j)); A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
  for (let b = 0; b < N; b++) { const g = new THREE.InstancedBufferGeometry(); g.name = `${name} ${b}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], from[b] * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = from[b + 1] - from[b]; G.push(g); }
  const q = new THREE.Mesh(G[0], mat(G[0])); q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  return { q, G, n, tris, has: (i, Z) => { const b = Math.floor((top - Z) / NUC_STEP); return b >= 0 && b < N && L.slice(from[b], from[b + 1]).some(e => e[0] === i); }, mid: Z => top - (Math.floor((top - Z) / NUC_STEP) + .5) * NUC_STEP, at(Z) { const b = Math.floor((top - Z) / NUC_STEP); q.visible = b >= 0 && b < N && G[b].instanceCount > 0; if (q.visible) q.geometry = G[b]; } };
}
const NUC_LOAD = {
  cut: Object.assign([[0, .02, .03, .07, .11, .18, .27, .36, .38, .37, .36, .33, .30, .28, .26, .24, .24, .26, .25, .26, .28, .20, .12, .09, .04, 0, 0], [0, .03, .05, .13, .27, .38, .45, .56, .57, .62, .66, .46, .33, .28, .33, .33, .36, .26, .25, .26, .28, .23, .18, .14, .14, 0, 0]], { z: -5.1 }),
  rest: Object.assign([[0, .01, .01, .02, .02, .03, .04, .07, .11, .18, .28, .32, .34, .37, .39, .40, .40, .38, .46, .49, .53, .53, .55, .56, .58, .57, .55, .45, .30, .13, .07, .05, 0], [.01, .01, .01, .02, .02, .03, .05, .08, .14, .22, .32, .36, .38, .41, .43, .44, .44, .41, .51, .54, .59, .59, .60, .60, .61, .60, .60, .48, .32, .15, .07, .06, 0]], { z: -4.5 }),
};
SETS.nucleus = function (K) {
  const set = K.newSet('nucleus'), Lkey = DIVE_LKEY.nucleus, L = ZL(Lkey), MELT = { value: new THREE.Vector4(0, .05, .1, 0) }, NONE = { value: new THREE.Vector4(0, 0, 1, 0) }, INV = { value: 1 };
  let P = [], cutM = null;
  // a mesh of the file as a crowd of one, so that all share one program; its patches of 32 lie from the top down: lo, hi, their
  // lowest and highest corner (of the part each belongs to)
  const one = g => { const o = new THREE.InstancedBufferGeometry(); o.index = g.index; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); const put = (k, a, w, n) => o.setAttribute(k, new THREE.InstancedBufferAttribute(a, w, n)); put('iPos', new Float32Array([0, 0, 0, 1]), 4); put('iQuat', new Int16Array([0, 0, 0, 32767]), 4, true); put('iTint', new Uint8Array([255, 255, 255, 255]), 4, true); put('iWin', new Float32Array([99, -99]), 2); o.instanceCount = 1; o.userData = Object.assign({}, g.userData); o.boundingSphere = g.boundingSphere; return o; };
  // where its patches of 32 triangles lie: from the top down, as the file has them (lo, hi: the lowest and the highest corner, of the
  // part each belongs to; both only fall), and a second list of the same ones from the focus out (near: how far each begins)
  const heights = g => {
    const I = g.index.array, A = g.attributes, [b0, b1] = g.userData.box, W = Math.max(...b1), at = (a, i, k) => { const v = a.array[3 * i + k]; return b0[k] + (a.normalized ? v / 65535 : v) * b1[k]; }, n = Math.ceil(I.length / 96), lo = new Float32Array(n), hi = new Float32Array(n), d = new Float32Array(n), far = new Float32Array(n), own = new Float32Array(3 * n);
    for (let c = 0; c < n; c++) { let a = 9, b = -9, e = 9, x = 0; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) { const v = I[i], R = A.aCut ? A.aCut.array[2 * v] / 32767 * W : 0, m = at(R > 0 ? A.aFrom : A.position, v, 1); a = Math.min(a, m - R); b = Math.max(b, m + R); const q = Math.hypot(at(A.position, v, 0), at(A.position, v, 1), at(A.position, v, 2)); e = Math.min(e, q); x = Math.max(x, q); } far[c] = x; lo[c] = own[3 * c] = a; hi[c] = own[3 * c + 1] = b; d[c] = own[3 * c + 2] = e; }
    for (let c = 1; c < n; c++) lo[c] = Math.min(lo[c], lo[c - 1]); for (let c = n - 2; c >= 0; c--) hi[c] = Math.max(hi[c], hi[c + 1]);
    const gone = c => far[c] < .054, O = Array.from({ length: n - 1 }, (_, i) => i).sort((p, q) => gone(q) - gone(p) || d[p] - d[q]), past = O.filter(gone).length, J = new I.constructor(96 * (n - 1)), near = Float32Array.from(O, (i, k) => (k < past ? 0 : d[i])); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k));   // (the last patch, a short one and the lowest of all, is left out)
    return { n, lo, hi, own, all: I.length, near, past, index: new THREE.BufferAttribute(J, 1) };
  };
  const first = (a, n, h) => { let l = 0, r = n; while (l < r) { const m = (l + r) >> 1; if (a[m] < h) r = m; else l = m + 1; } return l; };   // (of a falling list, the first under h)
  const within = (a, r) => { let l = 0, q = a.length; while (l < q) { const m = (l + q) >> 1; if (a[m] <= r) l = m + 1; else q = m; } return l; };
  const outward = (g, H) => { const o = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(H.index); o.instanceCount = 1; o.userData = g.userData; o.boundingSphere = g.boundingSphere; return o; };
  const mesh = (name, geo, mat, order) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; m.visible = false; m.renderOrder = order; set.group.add(m); set.mats.push(m.material); set.prime.push(geo); return m; };
  // the one plain material (its two uniforms by thing: how large its grain is, how deep)
  let grain = null; const plain = (geo, k, deep, melt, sieve) => D3.mat('dry', { geo, gloss: true, crowd: true, morph: false, grain: true, grainUv: true, leave: true, move: NUC_MOVE, body: sieve ? NUC_SIEVE : NUC_BODY, uniforms: { ...NUC_U, uMelt: melt || NONE, uGrain: { value: grain }, uGrainK: { value: k }, uGrainA: { value: deep } } });
  const range = (m, a, b) => { m.visible = b > a; if (b > a) m.geometry.setDrawRange(a, b - a); };
  // what is drawn: between the plane and the dark (from the top down), or all this side of the haze (from the focus out),
  // whichever is less
  const HAZE = 14.2, reach = Z => HAZE * Math.pow(10, Z) / 2 / NUC_R;
  const rope = (name, on, melt, order) => {
    const g = one(FORMS.geo(name)), H = heights(g), g2 = outward(g, H), m = mesh(name, g, plain(g, 128, .62, melt), order), whole = m.material, sieve = melt && plain(g, 128, .62, melt, true); set.prime.push(g2); if (sieve) set.mats.push(sieve); let live = 0;   // (the sieve only while it is needed: a pixel that may be left out costs more)
    return { name, m, at(Z, h) { if (!on(Z)) { m.visible = false; live = 0; return; } const a = 96 * first(H.lo, H.n, h), b = Math.min(H.all, 96 * first(H.hi, H.n, h - nucDeep(h))), c = 96 * within(H.near, reach(Z)), d = melt && Z < -6.67 ? 96 * H.past : 0, out = c - d < b - a; m.geometry = out ? g2 : g; if (sieve) m.material = melt.value.x > .4 ? sieve : whole; range(m, out ? d : a, out ? c : b); live = m.visible ? (out ? c - d : b - a) / 3 : 0; }, counts: () => ({ draws: live ? 1 : 0, tris: live }), hide() { m.visible = false; live = 0; } };
  };
  // the wall's patches once few of them are left: a list for every .08 decades, first those the plane is in (or nearly), then those
  // wholly under it; none that lies over it or behind the haze. All lists in one index: only the range drawn moves
  const steps = (u, H) => {
    const I = u.index.array, D = .08, top = -5.9, L = [], at = [[], []]; for (const xr of [1, 0]) for (let Z = top; Z > -7.7; Z -= D) { const h0 = nucH(Z), h1 = nucH(Z - D), r = reach(Z), A = [], B = []; for (let c = 0; c < H.n; c++) if (H.own[3 * c] < h0 && H.own[3 * c + 2] < r) (H.own[3 * c + 1] > h1 - nucBand(xr) ? A : B).push(c); const q = [L.length * 96]; L.push(...A); q.push(L.length * 96); L.push(...B); q.push(L.length * 96); at[xr].push(q); }
    const J = new I.constructor(96 * L.length); L.forEach((c, k) => J.set(I.subarray(96 * c, Math.min(I.length, 96 * c + 96)), 96 * k)); H = Object.assign({}, H, { index: new THREE.BufferAttribute(J, 1) });
    return { top, g: outward(u, H), w: outward(u, H), at: Z => at[DIVE.xr ? 1 : 0][Math.min(at[0].length - 1, Math.max(0, Math.floor((top - Z) / D)))] };
  };
  const wall = () => {
    const src = FORMS.geo('nuc.shell'), H = heights(src), g = one(src), u = one(src), W = steps(u, H), whole = mesh('nuc.shell', g, plain(g, 88, .34), 3), F = set.F; let live = [0, 0]; set.prime.push(W.g, W.w);
    const HOLES = [0, 1].map(() => new THREE.Vector3()), best = new Float64Array(2), A = FORMS.anchor('nuc.holes'), E = [0, 0, 0], hole = (Z, h) => {
      nucEye(!!DIVE.xr, Z, Math.pow(10, Z) / 2 / NUC_R, E); best.fill(1e9); for (const v of HOLES) v.set(0, 0, 9);
      for (let i = 0; i < A.length; i += 3) if (Math.abs(A[i + 1] - h) < .019) { const d = (A[i] - E[0]) ** 2 + (A[i + 1] - E[1]) ** 2 + (A[i + 2] - E[2]) ** 2; for (let k = 0; k < 2; k++) if (d < best[k]) { for (let j = 1; j > k; j--) { best[j] = best[j - 1]; HOLES[j].copy(HOLES[j - 1]); } best[k] = d; const x = A[i] + F[0], z = A[i + 2] + F[2]; HOLES[k].set(-2 * x, -2 * z, x * x + z * z + (h - A[i + 1]) ** 2); break; } }
    };
    cutM = D3.mat('dry', { geo: u, gloss: true, morph: false, crowd: true, grain: true, grainUv: true, leave: true, cut: 'cap', inside: NUC_IN, move: NUC_CUTMOVE, body: NUC_CUTBODY, uniforms: { ...NUC_U, uInv: INV, uHoleA: { value: HOLES[0] }, uHoleB: { value: HOLES[1] }, uHollow: { value: new THREE.Vector2(1, 1) }, uGrain: { value: grain }, uGrainK: { value: 88 }, uGrainA: { value: .34 } } });
    const cut = mesh('nuc.shell cut', u, cutM, 4);
    return {
      at(Z, h) {
        hole(Z, h); const a = 96 * first(H.lo, H.n, h), b = Math.max(a, 96 * first(H.hi, H.n, h - nucBand(DIVE.xr)));
        if (H.hi[0] < h) { whole.geometry = g; range(cut, 0, 0); range(whole, 0, H.all); live = [0, H.all / 3]; } else if (Z < W.top) { const q = W.at(Z); cut.geometry = W.g; whole.geometry = W.w; range(cut, q[0], q[1]); range(whole, q[1], q[2]); live = [(q[1] - q[0]) / 3, (q[2] - q[1]) / 3]; } else { cut.geometry = u; whole.geometry = g; range(cut, a, b); range(whole, b, H.all); live = [(b - a) / 3, (H.all - b) / 3]; }
      },
      counts: () => ({ draws: (live[0] > 0) + (live[1] > 0), tris: live[0] + live[1] }), hide() { cut.visible = whole.visible = false; live = [0, 0]; },
    };
  };
  // pores and ribosomes: each copy at the level its width on the screen asks for (dnaRun, dnaFrom: sets/chromatin.js), while it
  // is over the haze; of the pores also a dot on the inner face
  const many = (name, size, px, inner) => {
    const c = FORMS.crowd(name), R = [], q = new THREE.Quaternion(), X = new THREE.Quaternion(1, 0, 0, 0);
    // for each of the two ways of looking (round you; a page's slow turn): per level the first and the last Z it is that wide, not
    // yet passed by the plane, this side of the haze and turned your way; dots and rings also on the inner face
    const SIZE = size / 4000, E = [0, 0, 0];
    // I[level]: [[copy (+ c.n: its inner side), from, to], ..]
    const runs = xr => {
      const I = px.map(() => []), last = new Map(), D = NUC_STEP, put = (l, id, Z) => { const k = 65536 * l + id, r = last.get(k), a = px[l] < 5 ? D * .75 : D / 2; if (r && r[2] < Z + D) r[2] = Z - a; else { const e = [id, Z + a, Z - a]; last.set(k, e); I[l].push(e); } }, F = set.F, IN = [.7, .8, 1.15, 1, 4];
      for (let Z = -4.3; Z > -7.5; Z -= D) {
        const u = Math.pow(10, Z) / 2 / NUC_R, h = nucH(Z), e = nucEye(xr, Z, u, E), reach = 12.5 * u, wide = SIZE * 370 * (xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5);
        for (let i = 0; i < c.n; i++) {
          const x = c.pos[4 * i], y = c.pos[4 * i + 1], z = c.pos[4 * i + 2]; if (y - SIZE / 2 > h || x * x + y * y + z * z > reach * reach) continue;
          const d0 = e[0] - x, d1 = e[1] - y, d2 = e[2] - z, P = wide / Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2), f = (x + F[0]) * d0 + (y + F[1]) * d1 + (z + F[2]) * d2;
          let a = 9; if (f > -.008) { a = px.findIndex(t => P >= t); if (a < 0) a = 9; } let b = 9; if (inner && f < .008) { b = px.findIndex((t, j) => P >= t * IN[j]); if (b < 0) b = 9; }
          if (Math.min(a, b) < 2) put(Math.min(a, b), i, Z); else { if (a < 9) put(a, i, Z); if (b < 9) put(b, i + c.n, Z); }
        }
      } return I;
    };
    const turned = i => q.set(c.quat[4 * i], c.quat[4 * i + 1], c.quat[4 * i + 2], c.quat[4 * i + 3]).normalize(), wide = !(c.quat instanceof Float32Array) ? 32767 : 1;
    const arrays = { iPos: [4, i => (i < c.n ? c.pos.subarray(4 * i, 4 * i + 4) : [c.pos[4 * (i - c.n)], c.pos[4 * (i - c.n) + 1], c.pos[4 * (i - c.n) + 2], 1])], iQuat: [4, i => (i < c.n ? c.quat.subarray(4 * i, 4 * i + 4) : turned(i - c.n).multiply(X).toArray().map(x => Math.round(x * wide))), c.quat.constructor, wide > 1], iTint: [4, i => { const t = c.tint.subarray(4 * (i % c.n), 4 * (i % c.n) + 4); return i < c.n ? t : [t[0] * .90, t[1] * .90, t[2] * .92, t[3]]; }, c.tint.constructor, true], iWin: [2, (i, e) => (e[3] ? [99, -99] : [e[1], e[2]])] };
    for (const xr of [true, false]) {
      const J = runs(xr);
      px.forEach((w, l) => {
        const few = w >= 5; for (const [I, src, tag] of inner && l === 2 ? [[J[l].filter(e => e[0] < c.n), FORMS.geo(c.of, l), ''], [J[l].filter(e => e[0] >= c.n), FORMS.geo(c.of + '.in'), ' in']] : [[J[l], FORMS.geo(c.of, l), '']]) {
          if (few) for (const e of I) e.push(1);   // (nucRun gives out only what is there: nothing to grow in)
          const r = (few ? nucRun : (...a) => stAll(dnaRun(...a)))(`${name} ${l}${tag}${xr ? '' : ' page'}`, src, I, arrays, g => plain(g, w < 20 ? 1 : 128, w < 20 ? 1 : .3, null, w > 200), 1); if (r) { r.xr = xr; r.l = l; r.tag = tag; R.push(r); set.group.add(r.q); set.mats.push(r.q.material); set.prime.push(...r.G); }
        }
      });
    }
    // for the tests: the copy nearest the way down, at its width in the middle of the step its level was chosen for (each copy has a
    // level of its own, by the side of it that is seen)
    let hero = 0; for (let i = 1, d = 9; i < c.n; i++) { const e = Math.hypot(c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]); if (e < d) { d = e; hero = i; } }
    const models = Z => {
      const now = R.filter(r => r.xr === !!DIVE.xr && px[r.l] >= 5 && !r.tag), on = now.find(r => r.has(hero, Z)); if (!on) return [];
      const z = on.mid(Z), e = nucEye(!!DIVE.xr, z, Math.pow(10, z) / 2 / NUC_R, E), P = SIZE * 370 * (DIVE.xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5) / Math.hypot(e[0] - c.pos[4 * hero], e[1] - c.pos[4 * hero + 1], e[2] - c.pos[4 * hero + 2]);
      return [{ name: c.of, px: P, level: on.l, levels: px.map((w, l) => ({ px: w, tris: FORMS.geo(c.of, l).userData.tris })), here: true }];
    };
    return { at(Z) { for (const r of R) if (r.xr === !!DIVE.xr) r.at(Z); else r.q.visible = false; }, counts: () => Object.assign(dnaSum(R), { models }) , hide() { for (const r of R) r.q.visible = false; }, R };
  };
  const OFF = -6.75, FROM = -4.2, ease = (Z, a, b) => { const x = Math.min(1, Math.max(0, (a - Z) / (a - b))); return x * x * (3 - 2 * x); };
  return Object.assign(set, {
    L, Lkey, child: diveChild('nucleus'), files: ['nucleus'], far: null, prime: [], labels: [], mats: [],
    build() {   // (a thing a step: the lists of copies take a moment each)
      if (!grain) { grain = nucGrain(); NUC_U.uMid.value.set(...set.F); return true; }
      const make = [// (none before the opening in the wall shows it; on a page the others are out of the picture from -5.95)
        () => rope('nuc.four', Z => DIVE.xr && Z < -5.38 && Z > OFF, MELT, 1), () => rope('nuc.four.page', Z => !DIVE.xr && Z < -5.12 && Z > OFF, MELT, 1), () => rope('nuc.terr', Z => Z < -5.1 && (DIVE.xr || Z > -5.95), null, 2), wall, () => many('nuc.pores', 105, [520, 260, 62, 13, 1.5], true), () => many('nuc.ribos', 28, [23])];
      P.push(make[P.length]()); return P.length < make.length;
    },
    update(S) {
      const Z = S.dz, h = nucH(Z), s = Math.pow(10, L - Z);
      NUC_U.uH.value = h; NUC_U.uDusk.value = ease(Z, -6.32, -6.95); NUC_U.uGone.value = D3.leave(Z, -5.9, -6.35, 24, 4) * Math.pow(.2, Math.max(0, -6.35 - Z) / .4);   // (all of it is let go from outside in, at an even pace once it is near: nothing stands before the DNA)
      NUC_U.uDeep.value = .06 + .3 * h; INV.value = 1 / s; NUC_U.uFine.value = 1.2 / (370 * s);
      MELT.value.set(Math.min(1, Math.max(0, (-6.02 - Z) / .64)), .055, .10, .5 * ease(Z, -4.6, -5.0));
      for (const p of P) if (Z > FROM || Z <= OFF) p.hide(); else p.at(Z, h);
    },
    // round you, all counted in pictures of 150 x 157 at every .1 decades: the wall's cut band (every triangle, hidden ones too: a
    // cut thing hides nothing early) and the rest as the depth lets it through; what shows of each, and how often it is drawn
    load(Z) {
      const at = (T, k) => { const x = Math.min(T[0].length - 1.001, Math.max(0, (T.z - Z) * 10)), i = Math.floor(x); return T[k][i] + (T[k][i + 1] - T[k][i]) * (x - i); };
      return [['cap', NUC_LOAD.cut], ['none', NUC_LOAD.rest]].map(([cut, T], i) => { const m = i ? P[0].m.material : cutM, share = Math.max(0, at(T, 0)), all = Math.max(0, at(T, 1)); return Object.assign({ family: 'dry', name: i ? 'nucleus' : 'nuc.shell cut', share, over: share > 1e-3 ? all / share : 1, ops: D3.ops(m).f }, i ? null : { cut }); }).filter(r => r.share > 0);
    },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of P) { const q = p.counts(); c.draws += q.draws; c.tris += q.tris; if (q.models) c.models.push(...q.models(Z)); } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.nucleus, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
