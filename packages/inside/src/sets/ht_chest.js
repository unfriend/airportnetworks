// The great vessels at the heart's base (models/ht_bag.py, notes/ht_wall.md): the aorta with its arch and three branches, the artery to the lungs that forks under the arch, the upper hollow vein on her right. The opened trunk has the same shapes, and the heart's bag, slit and laid open over the
// lungs (sets/organs.js, `bag`: one file, data/ht_bag.bin); these stand exactly in their place from where our heart takes the figure's (sets/ht_wall.js), and stay with it when the figure is gone.
//   HT.great(set, u)   { mesh(who), uTop }: one mesh a figure, 'w' or 'm', in the figure's own millimetres, its matrix set to the giver's (a child of ht_wall's heart). uTop: x how bright it is above the chest's opening, where the wall hid it (0 to 1), y how much it still wears the figure's plainer light
HT.great = /*cut*/ (set, u) => {
  const F = FLESH.file('ht_bag'), uTop9 = { value: new THREE.Vector2(0, 1) }, uLow9 = { value: 0 }, of = {};
  const make = k => {
    const g = F.geo(k + '_vessels'), M = F.meta[k], C = M.heart, m = FX.solid(set, { geo: g, rough: .4, wrap: .24, thin: .5, uniforms: { uTop9, uLow9, uTile: { value: FLESH.tile() }, uFur: { value: FLESH.fur() }, tFat: HT.pit.pics.tFat, uFront: u.uFront, uOld: u.uOld }, head: 'uniform vec2 uTop9; uniform float uLow9, uFront, uOld; varying vec3 vQ, vM; varying float vK9;\n#ifdef attribute\nattribute vec4 aKind;\nvec4 htFront(vec4 a, vec4 b) { a.z = b.z / b.w * a.w; return a; }\n#endif\n', fhead: 'uniform sampler2D uTile, uFur, tFat;\n' + FLESH.FUR, move: 'vQ = p; vM = n; vK9 = aKind.y;', body: `
// a tough pale skin with fine vessels of its own in it, folded a little along its way; fat at its foot. vK9: 26 the aorta, 28 the artery to the lungs, 27 the vein
vec3 an = abs(normalize(vM)); vec2 q = an.x > an.z ? vQ.zy : vQ.xy; float px = length(fwidth(q)) * 0.7; vec4 t9 = texture2D(uTile, q * vec2(0.034, 0.016)), l9 = flFur(uFur, q * vec2(0.085, 0.030), px * 0.05); vec2 f = q * 0.062; vec4 a9 = texture2D(tFat, f);
float vein = step(26.5, vK9) * (1.0 - step(27.5, vK9)), low = 1.0 - smoothstep(0.0, 15.0, vQ.y - uLow9), fat = smoothstep(0.50, 0.66, 0.50 * low + 0.55 * t9.a + 0.12 * (a9.r - 0.5)) * (1.0 - vein);
float red = smoothstep(0.62, 0.74, texture2D(uTile, q * vec2(0.055, 0.023) + 0.31).b) * (1.0 - smoothstep(0.10, 0.45, px));
m.col *= 0.80 + 0.26 * t9.b + 0.20 * l9.b; m.col = mix(m.col, m.col * vec3(0.92, 0.48, 0.42), red * 0.42 * (1.0 - vein)); m.col = mix(m.col, vec3(0.560, 0.345, 0.150) * (0.62 + 0.46 * a9.g + 0.22 * a9.r), fat);
vec3 R9 = normalize(vN); m.n = normalize(R9 + (vec3(l9.rg - 0.5, 0.0) * 0.16 + vec3(t9.a - 0.5, t9.b - 0.5, 0.0) * 0.12) * (1.0 - 0.6 * uTop9.y) + vec3(a9.r - 0.5, a9.g - 0.5, 0.0) * (0.5 * fat)); m.rough = mix(0.40, 0.46, fat); float top = mix(1.0, uTop9.x, smoothstep(LINE, LINE2, vQ.y)); m.emi += m.col * vec3(0.060, 0.040, 0.034); m.col *= top; m.emi *= top; m.open *= top;
${HT.skin.SIDE}
`.replace('LINE,', (k === 'w' ? 1300 : 1446).toFixed(1) + ',').replace('LINE2,', (k === 'w' ? 1326 : 1474).toFixed(1) + ',') }), e = new THREE.Mesh(g, HT.skin.front(m));
    e.matrixAutoUpdate = false; e.matrix.set(C[0], C[1], C[2], C[3], C[4], C[5], C[6], C[7], C[8], C[9], C[10], C[11], 0, 0, 0, 1).invert(); e.frustumCulled = false; e.visible = false; e.name = 'great vessels ' + k; return e;
  };
  for (const k of ['w', 'm']) of[k] = make(k);
  return { of, uTop: uTop9, uLow: uLow9, show(who, on) { for (const k in of) of[k].visible = on && k === who; uLow9.value = who === 'm' ? 1398 : 1251; } };
};
