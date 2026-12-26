// The way through the heart's front wall (models/ht_pit.py, notes/ht_pit.md): a bowl torn into it, bundle by bundle, whose layers turn smoothly from the skin's way to the cells' at the bottom. It takes the place of the giver's four flat sheets
// (packages/muscle, heart.js: `pit`), of which only the floor stays, the picture of the net of cells.
//   HT.pit(set, hrt, o)   adds it to the giver's heart; o: { al, ac, ou, F, FP, go, G, into }: the wall's own frame, how the beat carries a place of it, and the group it hangs in (the branch, mm). Gives { put(lw, at, q) }: every frame, after the giver's update
HT.pit = (set, hrt, o) => {
  const file = FLESH.file('ht_pit'), g = HT.pit.shape(), uTile = { value: FLESH.tile() }, old = hrt.children.find(e => e.geometry && e.geometry.attributes.aHa && e.geometry === o.G.pit);
  { const a = old.geometry.attributes.aBk, ix = old.geometry.index.array, k = a.normalized ? 255 : 1, I = []; for (let i = 0; i < ix.length; i += 3) if (a.array[a.itemSize * ix[i] + 3] / k < .6) I.push(ix[i], ix[i + 1], ix[i + 2]); old.geometry.setIndex(I); }
  const m = FX.solid(set, { geo: g, uv: true, rough: .40, coat: .28, wrap: .14, thin: .4, uniforms: { uTile }, head: '#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying vec4 vKn; varying float vFray;\n', fhead: 'uniform sampler2D uTile;\n', move: 'vKn = aKind; vFray = aKind.z / 255.0;', body: `
vec3 N = normalize(vN), T = normalize(cross(N, vec3(0.31, 0.24, 0.92)) + 1e-4), Bn = cross(N, T); float w = 0.371 * pow(0.124, vKn.w / 255.0),  chance = vKn.y / 255.0, near9 = 1.0 - smoothstep(0.10, 0.34, fwidth(vUv.y));
if (vKn.x < 0.5) {
  vec2 q = vec2(vUv.x * 16.0 / (w * 26.0), vUv.y * 0.34 + chance * 3.0); vec4 a = texture2D(uTile, q), b = texture2D(uTile, q * vec2(0.37, 0.21) + 0.3), c = texture2D(uTile, q * vec2(3.1, 1.0) + 0.6); float st = 0.6 * a.b + 0.4 * b.b, film = smoothstep(0.52, 0.70, c.a) * (1.0 - chance) * 0.6;
  m.col = mix(vec3(0.150, 0.011, 0.011), vec3(0.390, 0.050, 0.038), 0.42 * chance + 0.58 * smoothstep(0.25, 0.75, st)); m.col = mix(m.col, vec3(0.560, 0.300, 0.250), film * (0.25 + 0.4 * smoothstep(0.4, 0.7, a.b))); m.col = mix(m.col, vec3(0.560, 0.190, 0.140), vFray * (0.10 + 0.22 * st));
  m.n = normalize(m.n + near9 * (T * (a.b - 0.5) * 0.9 + Bn * (c.a - 0.5) * 0.35)); m.rough = 0.32 + 0.14 * c.a; m.coat *= 0.7 + 0.5 * film;
} else if (vKn.x < 1.5) m.col = mix(vec3(0.420, 0.070, 0.050), vec3(0.600, 0.210, 0.160), chance);
else if (vKn.x < 2.5) m.col = mix(vec3(0.120, 0.010, 0.020), vec3(0.230, 0.030, 0.050), chance);
else { vec4 a = texture2D(uTile, vec2(vUv.x * 32.0 / (w * 26.0), vUv.y * 32.0 / w * 0.34)), b = texture2D(uTile, vec2(vUv.x * 32.0 / (w * 60.0), vUv.y * 32.0 / w * 0.11) + 0.3); float st = 0.55 * a.b + 0.45 * b.b; m.col = mix(vec3(0.045, 0.004, 0.004), vec3(0.230, 0.024, 0.019), smoothstep(0.30, 0.80, st)); m.coat = 0.0; m.rough = 1.0; }
m.coat *= smoothstep(0.10, 0.60, m.open) * (0.25 + 0.75 * near9); m.rough = mix(0.62, m.rough, near9);     // (finer than a pixel: no sparks)
` });
  const e = new THREE.Mesh(g, m), w = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), FA = o.FP.clone().addScaledVector(o.al, 2), FC = o.FP.clone().addScaledVector(o.ac, 2), deep = file.meta.deep, B9 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1); e.frustumCulled = false; e.matrixAutoUpdate = false; e.name = 'ht_pit'; o.into.add(e);
  // at, q: where the wall's place at the bottom of the way lies in the branch (mm), and how the heart is turned there. It hangs in the branch, not in the giver's heart, so that it is still there when the giver has changed its wall for its net
  return { mesh: e, put(lw, at, q) {
    e.visible = lw > -3.68; if (!e.visible) return; o.go(w, o.FP, o.G.at); o.go(x, FA, o.G.atA).sub(w).multiplyScalar(.5); o.go(y, FC, o.G.atC).sub(w).multiplyScalar(.5); o.go(z, o.F, o.G.atF).sub(w).multiplyScalar(1 / deep); w.copy(z).multiplyScalar(deep);
    e.matrix.compose(at, q, one).multiply(B9.makeBasis(x, y, z).setPosition(w)); e.matrixWorldNeedsUpdate = true;
  } };
};
// the bowl laid into the giver's own wall: how high its skin really lies round the place, a point a millimetre, in the place of the parabola the model was made with (the nearer to the rim the more of it)
HT.pit.shape = (() => {
  const M = FLESH.file('ht_pit'), make = FLESH.beside('heart/pit', function* () {
    const D = MODELS.meta('heart'), E = SETS.heart.got.ext, F = D.focus, g = M.geo('pit'), [lo, size] = g.userData.box, { bend: b, top } = M.meta, N = 41, C = 20, H = new Float32Array(N * N).fill(-99), nrm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const ou = nrm(F.out), a0 = nrm(F.along), q = dot(a0, ou), al = nrm(a0.map((x, i) => x - q * ou[i])), ac = [ou[1] * al[2] - ou[2] * al[1], ou[2] * al[0] - ou[0] * al[2], ou[0] * al[1] - ou[1] * al[0]], bend = (x, y) => b[0] * x * x + b[1] * x * y + b[2] * y * y + b[3] * x + b[4] * y;
    const p = E.attributes.position, st = p.itemSize, P = p.array, n = p.count, W = new Float32Array(3 * n), ix = E.index.array; for (let i = 0; i < n; i++) { const d = [0, 1, 2].map(k => P[st * i + k] * D.q + D.p0[k] - F.at[k]); W[3 * i] = dot(d, al); W[3 * i + 1] = dot(d, ac); W[3 * i + 2] = dot(d, ou); if ((i & 8191) === 8191) yield; }
    for (let t = 0; t < ix.length; t += 3) {
      if (t % 30000 === 0) yield; const [a, c, d] = [3 * ix[t], 3 * ix[t + 1], 3 * ix[t + 2]]; if (Math.abs(W[a]) > 26 || Math.abs(W[a + 1]) > 26 || Math.abs(W[a + 2]) > 14) continue; const k = (W[c] - W[a]) * (W[d + 1] - W[a + 1]) - (W[d] - W[a]) * (W[c + 1] - W[a + 1]); if (k < 1e-6) continue;
      const from = m => Math.max(0, Math.ceil(Math.min(W[a + m], W[c + m], W[d + m]) + C)), to = m => Math.min(N - 1, Math.floor(Math.max(W[a + m], W[c + m], W[d + m]) + C));
      for (let j = from(1); j <= to(1); j++) for (let i = from(0); i <= to(0); i++) { const x = i - C - W[a], y = j - C - W[a + 1], u = (x * (W[d + 1] - W[a + 1]) - (W[d] - W[a]) * y) / k, v = ((W[c] - W[a]) * y - x * (W[c + 1] - W[a + 1])) / k; if (u >= 0 && v >= 0 && u + v <= 1) H[j * N + i] = Math.max(H[j * N + i], W[a + 2] + u * (W[c + 2] - W[a + 2]) + v * (W[d + 2] - W[a + 2])); } }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = H[j * N + i] < -50 ? 0 : H[j * N + i] - bend(i - C, j - C); yield;
    const A = g.attributes.position.array, s = g.attributes.position.itemSize; for (let i = 0; i < A.length; i += s) { const x = lo[0] + A[i] / 65535 * size[0], y = lo[1] + A[i + 1] / 65535 * size[1], r = Math.hypot(x, y) / top, f = Math.min(1, Math.max(0, (r - .35) / .55)), u = Math.min(N - 1.001, Math.max(0, x + C)), v = Math.min(N - 1.001, Math.max(0, y + C)), c = Math.floor(u), d = Math.floor(v), e = u - c, h = v - d, at = (c, d) => H[d * N + c];
      if (f > 0) A[i + 2] = Math.min(65535, Math.max(0, A[i + 2] + 65535 / size[2] * f * f * (3 - 2 * f) * ((at(c, d) * (1 - e) + at(c + 1, d) * e) * (1 - h) + (at(c, d + 1) * (1 - e) + at(c + 1, d + 1) * e) * h))); if (i % 60000 === 0) yield; }
    return Array.from({ length: 1 }, () => A);
  });
  let g = null; return ms => { if (g) return g; if (!M.prep()) return null; const r = make(ms); if (!r) return null; g = M.geo('pit'); g.attributes.position.array.set(r[0]); g.attributes.position.needsUpdate = true; return g; };
})();
