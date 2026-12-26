// The way through the heart's front wall (models/ht_pit.py, notes/ht_pit.md): a window cut into it in five clean steps, skin, fat, and four layers of muscle whose bundles run another way in each; the floor lies on the cells' own way. It takes the
// place of the giver's four flat sheets (packages/muscle, heart.js: `pit`), of which only the floor stays, the picture of the net of cells: as one comes near, the last floor's bundles part, from the middle outwards, into those cells.
//   HT.pit(set, hrt, o)   adds it to the giver's heart; o: { al, ac, ou, F, FP, go, G, into }: the wall's own frame, how the beat carries a place of it, and the group it hangs in (the branch, mm). Gives { put(lw, at, q) }: every frame, after the giver's update
HT.pit = (set, hrt, o) => {
  const file = FLESH.file('ht_pit'), g = HT.pit.shape(), uTile = { value: FLESH.tile() }, uFur = { value: FLESH.fur() }, uParted = { value: 0 }, old = hrt.children.find(e => e.geometry && e.geometry.attributes.aHa && e.geometry === o.G.pit);
  { const a = old.geometry.attributes.aBk, ix = old.geometry.index.array, k = a.normalized ? 255 : 1, I = []; for (let i = 0; i < ix.length; i += 3) if (a.array[a.itemSize * ix[i] + 3] / k < .6) I.push(ix[i], ix[i + 1], ix[i + 2]); old.geometry.setIndex(I); }
  // aKind: its colour (the root of it), and how much of a cut face it is (up to a half; 1: the last floor); uv: along and across the bundles there, mm (from -16 to 16)
  const m = FX.solid(set, { geo: g, uv: true, rough: .40, coat: .34, wrap: .16, thin: .4, uniforms: { uTile, uFur, uParted }, head: '#ifdef attribute\nattribute vec4 aKind;\n#endif\nvarying vec4 vKn;\n', fhead: 'uniform sampler2D uTile, uFur; uniform float uParted;\n' + FLESH.FUR, move: 'vKn = aKind / 255.0;', body: `
vec3 N = normalize(vN); vec2 q = (vUv - 0.5) * 32.0; float last = step(0.75, vKn.w), end = clamp(vKn.w * 2.0, 0.0, 1.0) * (1.0 - last);
if (last > 0.5 && uParted > 0.0 && length(q * vec2(0.80, 1.0)) < uParted * (0.72 + 0.56 * texture2D(uTile, vec2(q.x * 0.06, q.y * 0.55)).b)) discard;     // (the bundles part, and under them lie the cells)
vec3 pX = dFdx(vP), pY = dFdy(vP); vec2 uX = dFdx(q), uY = dFdy(q); float det = uX.x * uY.y - uY.x * uX.y < 0.0 ? -1.0 : 1.0, px = max(length(vec2(uX.y, uY.y)), 0.07 * length(vec2(uX.x, uY.x))); vec3 Tu = normalize((pX * uY.y - pY * uX.y) * det + vec3(1e-7, 0.0, 0.0)), Tv = normalize((pY * uX.x - pX * uY.x) * det + vec3(0.0, 1e-7, 0.0));
vec4 f = flFur(uFur, vec2(q.x * 0.065, q.y), px), t = texture2D(uTile, vec2(q.x * 0.10, q.y * 0.80)), h = flFur(uFur, q, px);     // (the finest threads one can see at any width, along a bundle; and their ends, in a cut)
float st = mix(0.6 * f.b + 0.4 * t.b, h.b, end); m.col = vKn.rgb * vKn.rgb * (0.62 + 0.62 * st) * (0.88 + 0.24 * t.a); m.n = normalize(N + mix(Tv * (f.g - 0.5) * 0.95 + Tu * (f.r - 0.5) * 0.12, (Tu * (h.r - 0.5) + Tv * (h.g - 0.5)) * 0.75, end));
m.rough = 0.34 + 0.20 * t.a; m.coat *= (0.35 + 0.65 * t.a) * smoothstep(0.15, 0.65, m.open);
` });
  const e = new THREE.Mesh(g, m), w = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), FA = o.FP.clone().addScaledVector(o.al, 2), FC = o.FP.clone().addScaledVector(o.ac, 2), deep = file.meta.deep, B9 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1); e.frustumCulled = false; e.matrixAutoUpdate = false; e.name = 'ht_pit'; o.into.add(e);
  // at, q: where the wall's place at the bottom of the way lies in the branch (mm), and how the heart is turned there. It hangs in the branch, not in the giver's heart, so that it is still there when the giver has changed its wall for its net
  return { mesh: e, put(lw, at, q) {
    e.visible = lw > -3.36; if (!e.visible) return; uParted.value = lw > -2.62 ? 0 : lw > -3 ? .80 * FLESH.smooth((-2.62 - lw) / .38) : .80 + 1.5 * FLESH.smooth((-3 - lw) / .34); o.go(w, o.FP, o.G.at); o.go(x, FA, o.G.atA).sub(w).multiplyScalar(.5); o.go(y, FC, o.G.atC).sub(w).multiplyScalar(.5); o.go(z, o.F, o.G.atF).sub(w).multiplyScalar(1 / deep); w.copy(z).multiplyScalar(deep);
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
