// The liver cut open, from its own skin down to our cell and its nucleus: one even, unbroken cut, in plates one inside the other (plates.js; models/lv_cut.py: how they were made; notes/lv_cut.md: what they follow;
// the last four, the nucleus's, are another file and set: mol_nuc.js), and in the blood's channels near our cell the red cells, bodies of their own.
//   lvCutSet.prep(ms)      true when the file is there (packages/inside/data/lv_cut.bin)
//   lvCutSet.bits(K, o)    in pieces. o: { TRIP, world, ride: { uniforms, depth }, finer } (src/wings/liver.js; finer: as plates.js has it). Its frame: micrometres, 0 the gene that is copied, y out of the liver, z towards who looks
//   S.cut_in               how far the window has opened in the organs' own liver, 0 to 1: it grows from its middle, its edge clean, its floor sinks as it widens (WINDOW). S.cut_lid 1: that liver stands round it, and
//                          is hidden in the window by a lid that only writes its depth;  S.cut_his 0 her liver, 1 his: the window's edge lies on each one's own skin (models/lv_cut.py, lies)
//                          (S.cut_xr: in a headset)
//   S.cut_out              0 to 1: that liver is on its way out: our own skin goes on beyond the edge, and round the outermost plate as a ball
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
  // the window: what is beyond its edge is drawn in to the edge (no triangle is left there, so nothing need be thrown away), and it is nowhere deeper than its edge is far. uRim: how wide it stands (1: as it was
  // cut, more: skin beyond it), how steep the way down is, how much of the edge's own look, 1: only the lid; vRim: how far inside the edge, micrometres
  const WINDOW = { vhead: `uniform highp vec4 uRim, uLie[3]; varying highp float vRim;
highp float cutBow(highp vec2 p) { return SKIN9 - dot(p, p) / 170000.0 + 60.0 * sin(p.x / 5200.0 + 1.0) * sin(p.y / 6100.0); }
highp float cutLie(highp vec2 p) { p /= 20000.0; highp vec2 q = p * p; return dot(uLie[0], vec4(1.0, p, q.x)) + dot(uLie[1], vec4(p.x * p.y, q.y, q.x * p.x, q.x * p.y)) + dot(uLie[2].xy, vec2(p.x * q.y, q.y * p.y)); }`,
    start: `vRim = 1e5; if (uRim.x < 90.0) { highp vec2 a9 = pow(abs(T.xz) / OUT9.xy, vec2(OUT9.z)); highp float w9 = atan(T.z / OUT9.y, T.x / OUT9.x + 1e-5), r9 = pow(a9.x + a9.y, 1.0 / OUT9.z) * (1.0 + 0.045 * sin(2.0 * w9 + 0.7) + 0.034 * sin(3.0 * w9 - 1.1) + 0.012 * sin(5.0 * w9 + 2.0)); if (r9 > uRim.x) { T.xz *= uRim.x / r9; T.y = cutBow(T.xz); b9 = T * uBk; vUv = vec2(b9.x / uK.x + 0.5, 0.5 - b9.y / uK.x); vRim = 0.0; } else { highp float t9 = cutBow(T.xz); vRim = (uRim.x - r9) * OUT9.y; T.y = max(T.y, t9 - vRim * uRim.y); if (uRim.w > 0.5) T.y = t9; } }
T.y += cutLie(T.xz) * smoothstep(0.0, SKIN9, T.y);`,
    clip: 'if (uRim.w > 1.5) c1.z = c1.w * 0.999999; else if (uRim.w > 0.5) c1 = fxClip(P + vV * 0.3);',
    head: 'uniform highp vec4 uRim, uTone; varying highp float vRim;',
    // (while it opens: its sides dark, darkest under the edge the lamp stands behind, and round it the cut skin's pale line, two points wide from however far; uTone: the whole face a little deeper from far off, as red as the liver it lies in)
    last: 'if (uRim.z > 0.0) { float r9 = vRim * 0.001; vec2 q9 = vT.xz / (length(vT.xz) + 1.0); float s9 = 1.0 - smoothstep(0.0, 6.0, r9); c *= 1.0 - uRim.z * s9 * (0.52 + 0.36 * dot(q9, vec2(-0.45, -0.89))); c = mix(c, vec3(0.46, 0.25, 0.175), uRim.z * smoothstep(uTone.w, uTone.w * 0.45, r9)); } c *= uTone.rgb;' };
  function* bits(K, o) {
    const { THREE } = K, set = K.newSet('lv_cut'), L = o.TRIP.level(set, o.world), F = FILE.F, M = F.meta, LAST = M.plates.length - 1, ROW = M.plates.findIndex(p => p.w < 200), v1 = v => ({ value: v }), RIM = new THREE.Vector4(99, 60, 0, 0), LIE = M.lie.map(a => [0, 4, 8].map(k => new THREE.Vector4(...a.slice(k, k + 4))));
    const num = t => t.replace(/SKIN9/g, M.out[3].toFixed(1)).replace(/OUT9/g, `vec3(${M.out[0].toFixed(1)}, ${M.out[1].toFixed(1)}, ${M.out[2].toFixed(3)})`).replace('highp vec2 a9', 'highp vec3 b9; highp vec2 a9'), TONE = new THREE.Vector4(1, 1, 1, .2), W9 = { uRim: v1(RIM), uLie: v1(LIE[0]), uTone: v1(TONE) };
    const Q = yield* PLATES.bits(K, set, L, F, { name: 'lv_cut', ride: o.ride, melt: true, calm: 34, clear: [], holes: true, fade: .62, stacks: [[0, LAST, 4]], reach: 40, small: 1.7, finer: o.finer, skin: { r: 85000, z: 0, top: M.out[3], w: 280000, open: M.out[0] * 1.02, col: M.skin }, open: { uniforms: W9, vhead: num(WINDOW.vhead), start: num(WINDOW.start), clip: WINDOW.clip, head: WINDOW.head, last: WINDOW.last } }), U = Q.U, RED = new THREE.Vector4().copy(U.uHaze.value), DUSK = new THREE.Vector4();
    // (the lid: the window's own outline on the liver's skin. In a headset it comes after the cut and before that liver, well nearer to the eye (one looks along the skin there, which lies a hair off the window here and there), so that nothing of the liver is worked out under it; on a page it comes
    // after the liver and before the cut, and is as far off as can be: the page's lens goes by the depths it finds, and they are to be the cut's)
    const lid = (() => { const a = Q.all[0], g = new THREE.BufferGeometry(); for (const k in a.geometry.attributes) g.setAttribute(k, a.geometry.attributes[k]); g.setIndex(Q.nets[2]); g.boundingSphere = a.geometry.boundingSphere; const n = a.material, m = new THREE.ShaderMaterial({ name: n.name, defines: n.defines, uniforms: Object.assign({}, n.uniforms, { uRim: v1(new THREE.Vector4(99, 0, 0, 1)) }), vertexShader: n.vertexShader, fragmentShader: n.fragmentShader }); m.toneMapped = false; set.mats.push(m); m.side = THREE.DoubleSide; m.blending = THREE.NormalBlending; m.transparent = false; m.colorWrite = false; m.depthWrite = true; m.depthFunc = THREE.AlwaysDepth; const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.visible = false; e.name = 'lv lid'; L.g.add(e); return e; })(); yield;
     Q.skin.material.uniforms.uRim = v1(new THREE.Vector4(99, 0, 0, 0));
    // the red cells
    const W = F.arr('ways'), nW = M.ways, G = new THREE.InstancedBufferGeometry(), d0 = disc(); G.setIndex(d0.index); G.setAttribute('position', d0.attributes.position); G.setAttribute('normal', d0.attributes.normal); G.instanceCount = nW; G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    { const A = [['iA', 0, 4, [.01, .01, .01, .001]], ['iB', 4, 4, [.01, .01, .01, .001]], ['iT', 8, 3, .001], ['iU', 11, 3, .001], ['iN', 14, 3, 1e-4], ['iM', 17, 3, 1e-4]]; for (const [name, at, n, k] of A) { const a = new Float32Array(nW * n); for (let i = 0; i < nW; i++) { for (let q = 0; q < n; q++) a[i * n + q] = W[i * 20 + at + q] * (k.length ? k[q] : k); if (i % 4096 === 4095) yield; } G.setAttribute(name, new THREE.InstancedBufferAttribute(a, n)); yield; } }
    const R = { uFlow: v1(0), uGrow: v1(1) }, red = new THREE.Mesh(G, FX.shader(set, 'lv-red', nigh(REDV, o), REDF, {}, Object.assign({}, R, U, o.ride && o.ride.uniforms))); red.frustumCulled = false; red.visible = false; red.name = 'lv red'; red.renderOrder = -3; L.g.add(red); yield;
    set.prime = [...Q.all.map(e => e.geometry), G];
    return Object.assign(set, { all: Q.all, anchors: {}, labels: [], U, place: (x, y, z, v) => v.set(x, y, z).applyMatrix4(L.g.matrixWorld),   // (a place of the cut in the world: for its names)
      spot: (k, v) => { const p = M.names[k]; return p ? v.set(p[0], p[1], p[2]).applyMatrix4(L.g.matrixWorld) : null; },
      names: M.names, last: { p: M.plates[LAST], col: Q.C[LAST], nor: Q.N[LAST] },   // (its finest plate, for the nucleus's, which come in over it)
      dusk(c, k) { DUSK.set(c.r, c.g, c.b, RED.w); U.uHaze.value.copy(RED).lerp(DUSK, k); },   // (what all goes over into far off: the warm dark of the tissue, then that of the nucleus)
      update(S, t) {
        L.put(S); const a = S.cut_in === undefined ? 1 : S.cut_in; L.g.visible = a > 0; if (a <= 0) return; const unit = Math.pow(10, L.lw + 6);
        // (how the window stands: it widens by ever smaller steps, its sides slope while it does; then, as that liver goes, skin beyond it)
        const x = S.cut_out || 0, wide = a < 1 ? Math.sqrt(a) * (1.5 - .5 * a) : 1 + x * x * 2, l = lid.material.uniforms.uRim.value, e = Q.skin; W9.uLie.value = lid.material.uniforms.uLie.value = e.material.uniforms.uLie.value = LIE[S.cut_his ? 1 : 0];
        // (that liver fades out in the see-through pass: on a page the cut is drawn there too, after it)
        { const k = sm(1500, 22000, unit); TONE.set(1 - .26 * k, 1 - .42 * k, 1 - .45 * k, Math.max(.26, .0085 * unit * .001)); }
        if (unit > 2000) RIM.set(wide, 1.3 + 60 * sm(.80, 1, a) ** 3, 1 - sm(.86, 1, a), 0); else RIM.x = 99; l.x = RIM.x; lid.visible = !!S.cut_lid && unit > 2000; { const xr = !!S.cut_xr, o = xr || !lid.visible ? -2 : 1; l.w = xr ? 1 : 2; lid.renderOrder = xr ? -1 : .4; lid.material.transparent = !xr; Q.all.forEach((m, i) => { m.renderOrder = o - i * .1 * (xr ? 1 : .05); m.material.transparent = !xr && lid.visible; }); } U.uSee.value.set(4e6, 1e6, 0, 0);
        e.visible = x > 0 && unit > 1300 && FX.u.uAR.value < .5; if (e.visible) e.material.uniforms.uSee.value.set(24000 + 126000 * x, 9000 + 73000 * x, 0, 0);
        const [k, mix] = Q.update(unit, 1 - .5 * sm(260, 900, unit), 9, unit > 3600), near = (k > ROW ? 1 : k === ROW ? mix : 0) * sm(2.2, 3.4, unit); red.visible = near > .02; R.uGrow.value = near; { const T = (t === undefined ? K.U.uTime.value : t) / 1.9; R.uFlow.value = T - Math.floor(T); }
      },
    });
  }
  return { prep: () => FILE.prep(), bits };
})();
