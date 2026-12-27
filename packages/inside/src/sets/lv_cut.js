// The liver cut open, from its own skin down to our cell's neighbours: one unbroken cut, in plates one inside the other (plates.js; models/lv_cut.py: how they were made; notes/lv_cut.md: what they follow),
// and in the blood's channels near our cell the red cells, bodies of their own.
//   lvCutSet.prep(ms)      true when the file is there (packages/inside/data/lv_cut.bin)
//   lvCutSet.bits(K, o)    in pieces. o: { TRIP, world, ride: { uniforms, depth } } (src/wings/liver.js). Its frame: micrometres, 0 our cell, y out of the liver, z towards who looks
//   S.cut_wide             how much wider than true all is drawn just now (our cell with it);  S.cut_in  how much of it has come over the liver's skin, 0 to 1;  S.cut_own  1: our own cell is drawn by its own set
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
float x = max(d - uHaze.w, 0.0); c = mix(c, uHaze.rgb, 1.0 - exp2(-x * x * 0.020)); gl_FragColor = vec4(fxFin(c * uGain.w), uA);
}
`;
  const disc = () => { const p = [], n = 9; for (let i = 0; i < n; i++) { const a = Math.PI * (i / (n - 1) - .5), r = Math.cos(a), q = r * r; p.push(new THREE.Vector2(Math.max(r, 0), Math.sign(Math.sin(a)) * 2 * Math.sqrt(Math.max(1 - q, 0)) * (.0518 + .50065 * q - .2807 * q * q))); } p[4].y = 0; const g = new THREE.LatheGeometry(p, 14); g.computeVertexNormals(); return g; };
  function* bits(K, o) {
    const { THREE } = K, set = K.newSet('lv_cut'), L = o.TRIP.level(set, o.world), F = FILE.F, M = F.meta, LAST = M.plates.length - 1, v1 = v => ({ value: v }), Q = yield* PLATES.bits(K, set, L, F, { name: 'lv_cut', ride: o.ride, calm: 34, stacks: [[0, LAST, 4]], skin: { r: 85000, z: 800, top: 5950, w: 280000 } }), U = Q.U; U.uOwn.value.set(M.own[0], M.own[1], 0, 0);
    // the red cells
    const W = F.arr('ways'), nW = M.ways, G = new THREE.InstancedBufferGeometry(), d0 = disc(); G.setIndex(d0.index); G.setAttribute('position', d0.attributes.position); G.setAttribute('normal', d0.attributes.normal); G.instanceCount = nW; G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    { const A = [['iA', 0, 4, [.01, .01, .01, .001]], ['iB', 4, 4, [.01, .01, .01, .001]], ['iT', 8, 3, .001], ['iU', 11, 3, .001], ['iN', 14, 3, 1e-4], ['iM', 17, 3, 1e-4]]; for (const [name, at, n, k] of A) { const a = new Float32Array(nW * n); for (let i = 0; i < nW; i++) for (let q = 0; q < n; q++) a[i * n + q] = W[i * 20 + at + q] * (k.length ? k[q] : k); G.setAttribute(name, new THREE.InstancedBufferAttribute(a, n)); yield; } }
    const R = { uFlow: v1(0), uGrow: v1(1) }, red = new THREE.Mesh(G, FX.shader(set, 'lv-red', nigh(REDV, o), REDF, {}, Object.assign({}, R, U, o.ride && o.ride.uniforms))); red.frustumCulled = false; red.visible = false; red.name = 'lv red'; red.renderOrder = -2; L.g.add(red); yield;
    set.prime = [...Q.all.map(e => e.geometry), G];
    return Object.assign(set, { all: Q.all, anchors: {}, labels: [], U, place: (x, y, z, v) => v.set(x, y, z).applyMatrix4(L.g.matrixWorld),   // (a place of the cut in the world: for its names)
     
      // (its finest picture, for the skin of the cell that opens: src/wings/liver.js)
      skin: { map: Q.C[LAST], basis: Q.L3[LAST], w: M.plates[LAST].w },
      update(S, t) {
        L.put(S); const a = S.cut_in === undefined ? 1 : S.cut_in; L.g.visible = a > 0; if (a <= 0) return; const unit = Math.pow(10, L.lw + 6) / (S.cut_wide || 1);
        // (it opens in the liver's skin from the middle outwards. What lies round the cut is the same skin gone out of focus, wide enough to fill the picture, and it comes from the middle too, over the giver's
        // whole liver; not where the real room is to be seen: there that liver stays)
        const close = unit < 5000, s = sm(.45, 1, a), e = Q.skin; if (close) U.uSee.value.set(4e6, 1e6, 0, 0); else U.uSee.value.set(400 + 15100 * a, 1200 + 2800 * a, 5600, 0);
        e.visible = s > 0 && unit > 1300 && FX.u.uAR.value < .5; if (e.visible) { const u = e.material.uniforms; if (close) u.uSee.value.set(4e6, 1e6, 800, 0); else u.uSee.value.set(150000 * s, 12000 + 70000 * s, 800, 0); u.uLv.value.x = a < 1 ? 0 : close ? 29500 : 11000; u.uLv.value.y = close ? 0 : 5600; }
        { const own = S.cut_own || 0; U.uOwn.value.z = own ? M.own[2] * .975 : 0; U.uOwn.value.w = own ? M.own[3] * .975 : 0; }
        const [k, mix] = Q.update(unit, 1 - .65 * sm(260, 900, unit)), near = k >= LAST - 1 ? (k === LAST - 1 ? mix : 1) : 0; red.visible = near > .02; R.uGrow.value = near; { const T = (t === undefined ? K.U.uTime.value : t) / 1.9; R.uFlow.value = T - Math.floor(T); }
      },
    });
  }
  return { prep: () => FILE.prep(), bits };
})();
