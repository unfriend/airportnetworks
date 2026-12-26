// The way through the heart's front wall (models/ht_pit.py, notes/ht_pit.md): a bowl torn into it, bundle by bundle, whose layers turn smoothly from the skin's way to the cells' at the bottom. It takes the place of the giver's four flat sheets
// (packages/muscle, heart.js: `pit`), of which only the floor stays, the picture of the net of cells.
//   HT.pit(set, hrt, o)   adds it to the giver's heart; o: { al, ac, ou, F, FP, go, G }: the wall's own frame and how the beat carries a place of it. Gives { put() }: every frame, after the giver's update
HT.pit = (set, hrt, o) => {
  const file = FLESH.file('ht_pit'), g = file.geo('pit'), uTile = { value: FLESH.tile() }, old = hrt.children.find(e => e.geometry && e.geometry.attributes.aHa && e.geometry === o.G.pit);
  { const a = old.geometry.attributes.aBk, ix = old.geometry.index.array, k = a.normalized ? 255 : 1, I = []; for (let i = 0; i < ix.length; i += 3) if (a.array[a.itemSize * ix[i] + 3] / k < .6) I.push(ix[i], ix[i + 1], ix[i + 2]); old.geometry.setIndex(I); }
  const m = FX.solid(set, { geo: g, uv: true, rough: .36, coat: .60, wrap: .14, thin: .4, uniforms: { uTile }, head: '#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying vec4 vKn; varying float vFray;\n', fhead: 'uniform sampler2D uTile;\n', move: 'vKn = aKind; vFray = aKind.z / 255.0;', body: `
vec3 N = normalize(vN), T = normalize(cross(N, vec3(0.31, 0.24, 0.92)) + 1e-4), Bn = cross(N, T); float w = 0.371 * pow(0.124, vKn.w / 255.0), px = length(vec2(length(fwidth(vUv.x)) * 16.0, 0.0)) / w, chance = vKn.y / 255.0, near9 = 1.0 - smoothstep(0.5, 3.0, px);
if (vKn.x < 0.5) {
  vec2 q = vec2(vUv.x * 16.0 / (w * 26.0), vUv.y * 0.34 + chance * 3.0); vec4 a = texture2D(uTile, q), b = texture2D(uTile, q * vec2(0.37, 0.21) + 0.3), c = texture2D(uTile, q * vec2(3.1, 1.0) + 0.6); float st = 0.6 * a.b + 0.4 * b.b, film = smoothstep(0.52, 0.70, c.a) * (1.0 - chance) * 0.6;
  m.col = mix(vec3(0.150, 0.011, 0.011), vec3(0.390, 0.050, 0.038), 0.42 * chance + 0.58 * smoothstep(0.25, 0.75, st)); m.col = mix(m.col, vec3(0.560, 0.300, 0.250), film * (0.25 + 0.4 * smoothstep(0.4, 0.7, a.b))); m.col = mix(m.col, vec3(0.560, 0.190, 0.140), vFray * (0.10 + 0.22 * st));
  m.n = normalize(m.n + near9 * (T * (a.b - 0.5) * 0.9 + Bn * (c.a - 0.5) * 0.35)); m.rough = 0.32 + 0.14 * c.a; m.coat *= 0.7 + 0.5 * film;
} else if (vKn.x < 1.5) m.col = mix(vec3(0.420, 0.070, 0.050), vec3(0.600, 0.210, 0.160), chance);
else if (vKn.x < 2.5) m.col = mix(vec3(0.120, 0.010, 0.020), vec3(0.230, 0.030, 0.050), chance);
else { m.col = vec3(0.095, 0.009, 0.008); m.coat = 0.0; m.rough = 1.0; }
m.coat *= smoothstep(0.10, 0.60, m.open) * (0.25 + 0.75 * near9); m.rough = mix(0.62, m.rough, near9);     // (finer than a pixel: no sparks)
` });
  const e = new THREE.Mesh(g, m), B = new THREE.Matrix4(), w = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), FA = o.FP.clone().addScaledVector(o.al, 2), FC = o.FP.clone().addScaledVector(o.ac, 2), deep = file.meta.deep; e.frustumCulled = false; e.matrixAutoUpdate = false; hrt.add(e);
  return { mesh: e, put() {
    e.visible = old.visible; if (!e.visible) return; o.go(w, o.FP, o.G.at); o.go(x, FA, o.G.atA).sub(w).multiplyScalar(.5); o.go(y, FC, o.G.atC).sub(w).multiplyScalar(.5); o.go(z, o.F, o.G.atF).sub(w).multiplyScalar(1 / deep); w.addScaledVector(z, deep);
    e.matrix.multiplyMatrices(old.matrix, B.makeBasis(x, y, z).setPosition(w)); e.matrixWorldNeedsUpdate = true;
  } };
};
