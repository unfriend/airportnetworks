// The liver cut open, from its own skin down to our cell and its nucleus: one even, unbroken cut, in plates one inside the other (plates.js; models/lv_cut.py: how they were made; notes/lv_cut.md: what they follow;
// the last four, the nucleus's, are another file and set: mol_nuc.js), and in the blood's channels near our cell the red cells, bodies of their own.
//   lvCutSet.prep(ms)      true when the file is there (packages/inside/data/lv_cut.bin)
//   lvCutSet.bits(K, o)    in pieces. o: { TRIP, world, ride: { uniforms, depth }, finer } (src/wings/liver.js; finer: as plates.js has it). Its frame: micrometres, 0 the gene that is copied, y out of the liver, z towards who looks
//   S.cut_in               0, 1: its pictures are lent to the figure's own liver (VIEW.slab; sets/organs.js, SLAB), which a knife has laid open as far as this cut's plane: what one sees from a hand's breadth is that liver, with these
//                          pictures on the knife's face
//   S.cut_wide             how wide a round place in the middle the plates themselves take over from it, micrometres (over 9e4: all of it, that liver is gone): the same picture, so nothing is seen of it
const lvCutSet = (() => {
  const FILE = PLATES.file('lv_cut', "the liver's cut"), { nigh, sm } = PLATES;
  // the red cells near our cell, bodies of their own: each goes from its place in the row to the next one's (models/lv_cut.py, ways)
  const REDV = `
attribute highp vec4 iA, iB; attribute highp vec3 iT, iU; attribute vec3 iN, iM; uniform highp float uFlow, uGrow; varying vec3 vN; varying highp vec3 vV; varying vec2 vC;
FX_HEAD
void main() {
highp float t = uFlow, t2 = t * t, t3 = t2 * t, k = 3.0 * t2 - 2.0 * t3; highp vec3 c = mix(iA.xyz, iB.xyz, k) + iT * (t3 - 2.0 * t2 + t) + iU * (t3 - t2), way = normalize(mix(iT, iU, t)), a = normalize(mix(iN, iM, t)), b = normalize(cross(a, way)), e = cross(b, a);
vec3 q = position; float r2 = dot(q.xz, q.xz); q.y += 0.16 * r2; q.x *= 0.95; highp float size = 3.75 * mix(iA.w, iB.w, k) * uGrow;
highp vec3 P = c + (b * q.x + a * q.y + e * q.z) * size; mat4 W = uSI * modelMatrix; mat3 T = mat3(W); vec3 n = normal - vec3(q.x, 0.0, q.z) * 0.30 * sign(normal.y) * 0.0;
vN = normalize(T * (b * n.x + a * n.y + e * n.z)); P = (W * vec4(P, 1.0)).xyz; vV = fxEye() - P; vC = vec2(sqrt(r2), iA.w);
vec4 c1 = fxClip(P); CUT_NIGH gl_Position = c1;
}
`, REDF = `
uniform vec4 uHaze; varying vec3 vN; varying highp vec3 vV; varying vec2 vC;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d, N = normalize(vN); float l = clamp(dot(N, uKey) * 0.62 + 0.38, 0.0, 1.0), up = 0.5 + 0.5 * N.y, thin = 1.0 - smoothstep(0.1, 0.75, vC.x), nv = clamp(dot(N, V), 0.0, 1.0);
vec3 c = vec3(0.235, 0.0085, 0.009) * (1.0 + 0.35 * thin) * (vec3(1.75, 1.35, 1.2) * l * l + vec3(0.36, 0.26, 0.25) * up) + vec3(0.10, 0.006, 0.006) * (1.0 - nv) * (1.0 - nv);
float s = clamp(dot(N, normalize(uKey + V)), 0.0, 1.0); c += uKeyC * (pow(s, 48.0) * 0.050 + pow(s, 9.0) * 0.012);
float x = max(d - uHaze.w, 0.0); c = mix(c, uHaze.rgb, 1.0 - exp2(-x * x * 0.020)); gl_FragColor = vec4(fxFin(c * uGain.w), uA); if (uAR > 0.5) gl_FragColor *= 1.0 - smoothstep(0.40, 0.96, 1.0 - exp2(-x * x * 0.020));
}
`;
  const disc = () => { const p = [], n = 11; for (let i = 0; i < n; i++) { const a = Math.PI * (i / (n - 1) - .5), r = Math.cos(a), q = r * r; p.push(new THREE.Vector2(Math.max(r, 0), Math.sign(Math.sin(a)) * 2 * Math.sqrt(Math.max(1 - q, 0)) * (.0518 + .50065 * q - .2807 * q * q))); } p[n >> 1].y = 0; const g = new THREE.LatheGeometry(p, 26); g.computeVertexNormals(); return g; };
  // the round place: what is beyond its edge is drawn in to the edge (no triangle is left there, so nothing need be thrown away), and towards it the plates lose their heights and sink a little under the face they lie in, which has none: a vein across that edge was broken there for two eyes (slab9: how that goes on to the sides in the pictures' own heights, models/lv_cut.py, CREASE). It keeps away from the edge of the cut itself (e9, f9, the same numbers in organs.js) until that is out of the picture, and then spreads over all of it: what a headset's wider view still sees of it
  const ROUND = { vhead: `uniform highp float uWide;
highp float slab9(highp vec2 p) { highp vec4 q = vec4(0.80 * (dot(p, vec2(-0.22, -0.9755)) - 21000.0), 0.62 * (dot(p, vec2(0.97, 0.2431)) - 31000.0), 0.60 * (dot(p, vec2(-0.98, 0.199)) - 38000.0), 0.70 * (dot(p, vec2(-0.60, 0.80)) - 43000.0)) * 0.001, w = vec4(dot(p, vec2(-0.9755, 0.22)), dot(p, vec2(0.2431, -0.97)), dot(p, vec2(0.199, 0.98)), dot(p, vec2(0.80, 0.60))) * 0.001, r; q += vec4(0.0056, 0.00372, 0.0024, 0.0028) * w * w; r = q * q; return 1000.0 * length(max(0.5 * (q + sqrt(r + 4.0)) - inversesqrt(r + 16.0), 0.0)); }`,
    head: 'uniform vec3 uTone;', last: 'c *= uTone;',   // (the face a little deeper from far off, as red as the liver it lies in)
    start: 'if (uWide < 9e4) { highp float r9 = length(T.xz); highp vec2 u9 = T.xz / max(r9, 1.0); highp vec4 e9 = vec4(13500.0, 25000.0, 27000.0, 23000.0) / max(vec4(dot(u9, vec2(-0.16, -0.987)), dot(u9, vec2(0.97, 0.2431)), dot(u9, vec2(-0.98, 0.199)), dot(u9, vec2(0.30, 0.954))), 1e-3); highp vec3 f9 = vec3(22000.0, 19000.0, 20000.0) / max(vec3(dot(u9, vec2(-0.40, 0.9165)), dot(u9, vec2(0.6, -0.8)), dot(u9, vec2(-0.6, -0.8))), 1e-3); highp float w9 = min(uWide, min(min(min(e9.x, e9.y), min(e9.z, e9.w)), min(f9.x, min(f9.y, f9.z))) + 2.0 * max(uWide - 44000.0, 0.0)); if (r9 > w9 - 6000.0) { T.xz *= min(w9 / r9, 1.0); T.y = mix(T.y, slab9(T.xz) - 400.0, smoothstep(w9 - 6000.0, w9 - 400.0, r9)); highp vec3 b9 = T * uBk; vUv = vec2(b9.x / uK.x + 0.5, 0.5 - b9.y / uK.x); } }' };
  // wet, from a lens's width outward: hard points and short streaks, one in each small field, where the lamp comes back from the face as a whole (drop9 as in sets/organs.js); the relief's own light, drawn as it comes, was a grey veil there, in the steps of the picture's eight bits. uDrop: how wide a field is, um (fields of two widths, each
  // twice the next, hand over as one comes nearer), how many of each stand, and how much of all this there is
  ROUND.head += `uniform highp vec4 uDrop; float drop9(highp vec2 p, vec2 t, float much, float px) { highp vec2 i = floor(p); float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), b = fract(a * 57.31), c = fract(a * 311.7), e = fract(a * 913.3); vec2 d = p - i - 0.5 - (vec2(b, c) - 0.5) * 0.5; float r = mix(0.045, 0.13, e * e * e), w = max(r, px); d = vec2(dot(d, t) / (1.0 + 4.0 * b), dot(d, vec2(-t.y, t.x))) / w; return exp2(-1.5 * dot(d, d)) * (r * r) / (w * w) * smoothstep(a, a + 0.12, much); }
float drops(vec3 n, vec3 N, vec3 H, float s) { highp vec2 p = vT.xz / uDrop.x; vec2 t = normalize(vec2(-n.z, n.x) + 1e-3); float px = 0.6 * max(length(dFdx(p)), length(dFdy(p))), q = dot(normalize(mix(uTurn[1], N, 1.3)), H) - 1.0, m = 0.20 * exp2(190.0 * q); return 0.13 * pow(s, 900.0) + 0.012 * exp2(150.0 * q) + 0.8 * (drop9(p, t, m * uDrop.y, px) + drop9(p * 0.5 + 31.5, t, m, 0.5 * px) + drop9(p * 0.25 + 71.5, t, m * uDrop.z, 0.25 * px)); }
`;
  function* bits(K, o) {
    const DROP = new K.THREE.Vector4(1000, 1, 0, 0), drop = unit => { const k = Math.log2(unit * .048), i = Math.floor(k), f = k - i; return DROP.set(Math.pow(2, i), 1 - f, f, sm(1300, 3200, unit)); };
    const { THREE } = K, set = K.newSet('lv_cut'), L = o.TRIP.level(set, o.world), F = FILE.F, M = F.meta, LAST = M.plates.length - 1, ROW = M.plates.findIndex(p => p.w < 200), v1 = v => ({ value: v }), WIDE = v1(1e5), TONE = new THREE.Vector3(1, 1, 1), tone = unit => { const k = sm(-3.08, -2.6, Math.log10(unit) - 6), f = sm(11000, 44000, unit); return TONE.set((1 - .47 * k) * (1 - .45 * f), (1 - .56 * k) * (1 - .37 * f), (1 - .55 * k) * (1 - .26 * f)); };   // (f: from a hand's breadth a cut liver is dark and red-brown; the colour its blocks have under a lens was a brick there. k: down to where single cells are told apart it stays one stuff, then it eases into the light of the finer plates, before the stop)
    const Q = yield* PLATES.bits(K, set, L, F, { name: 'lv_cut', glint: '(uDrop.w < 0.999 ? (1.0 - uDrop.w) * (pow(s, 180.0) * 0.55 + pow(s, 24.0) * 0.06) : 0.0) + (uDrop.w > 0.001 ? uDrop.w * drops(n, N, H, s) : 0.0)', ride: o.ride, melt: true, calm: 34, clear: [], holes: true, fade: .62, stacks: [[0, LAST, 4]], reach: 40, small: 1.7, finer: o.finer, open: { uniforms: { uWide: WIDE, uDrop: v1(DROP), uTone: v1(TONE) }, ...ROUND } }), U = Q.U, RED = new THREE.Vector4().copy(U.uHaze.value), DUSK = new THREE.Vector4();
    Q.all.forEach((m, i) => { m.renderOrder = -2 - i * .1; });   // (before that liver, so nothing of it is worked out under them)
    // the red cells
    const W = F.arr('ways'), nW = M.ways, G = new THREE.InstancedBufferGeometry(), d0 = disc(); G.setIndex(d0.index); G.setAttribute('position', d0.attributes.position); G.setAttribute('normal', d0.attributes.normal); G.instanceCount = nW; G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    { const A = [['iA', 0, 4, [.01, .01, .01, .001]], ['iB', 4, 4, [.01, .01, .01, .001]], ['iT', 8, 3, .001], ['iU', 11, 3, .001], ['iN', 14, 3, 1e-4], ['iM', 17, 3, 1e-4]]; for (const [name, at, n, k] of A) { const a = new Float32Array(nW * n); for (let i = 0; i < nW; i++) { for (let q = 0; q < n; q++) a[i * n + q] = W[i * 20 + at + q] * (k.length ? k[q] : k); if (i % 4096 === 4095) yield; } G.setAttribute(name, new THREE.InstancedBufferAttribute(a, n)); yield; } }
    const R = { uFlow: v1(0), uGrow: v1(1) }, red = new THREE.Mesh(G, FX.shader(set, 'lv-red', nigh(REDV, o), REDF, {}, Object.assign({}, R, U, o.ride && o.ride.uniforms))); red.frustumCulled = false; red.visible = false; red.name = 'lv red'; red.renderOrder = -3; L.g.add(red); yield;
    set.prime = [...Q.all.map(e => e.geometry), G];
    return Object.assign(set, { all: Q.all, anchors: {}, labels: [], U, place: (x, y, z, v) => v.set(x, y, z).applyMatrix4(L.g.matrixWorld),   // (a place of the cut in the world: for its names)
      spot: (k, v) => { const p = M.names[k]; return p ? v.set(p[0], p[1], p[2]).applyMatrix4(L.g.matrixWorld) : null; },
      names: M.names, slab: { col: Q.C.slice(0, 3), nor: Q.N.slice(0, 3), part: (i, lw) => sm(1.15, 1.75, M.plates[i].w / Math.pow(10, lw + 6)), tone: lw => tone(Math.pow(10, lw + 6)) },   // (lent to the figure's own liver: S.cut_in)
      last: { p: M.plates[LAST], col: Q.C[LAST], nor: Q.N[LAST] },   // (its finest plate, for the nucleus's, which come in over it)
      dusk(c, k) { DUSK.set(c.r, c.g, c.b, RED.w); U.uHaze.value.copy(RED).lerp(DUSK, k); },   // (what all goes over into far off: the warm dark of the tissue, then that of the nucleus)
      update(S, t) {
        L.put(S); const unit = Math.pow(10, L.lw + 6), wide = S.cut_wide === undefined ? 1e5 : S.cut_wide; L.g.visible = wide > 300; if (!L.g.visible) return; WIDE.value = wide; drop(unit); tone(unit); U.uSee.value.set(4e6, 1e6, 0, 0);
        const [k, mix] = Q.update(unit, 1 - .5 * sm(260, 900, unit), 9, unit > 3600, wide < 9e4), near = (k > ROW ? 1 : k === ROW ? mix : 0) * sm(2.2, 3.4, unit); red.visible = near > .02; R.uGrow.value = near; { const T = (t === undefined ? K.U.uTime.value : t) / 1.9; R.uFlow.value = T - Math.floor(T); }
      },
    });
  }
  return { prep: () => FILE.prep(), bits };
})();
