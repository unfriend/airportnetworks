// A nuclear pore close up: the human one's own structure (PDB 7R5J, eight spokes), in the double membrane it bridges, cut away in
// front; its basket, its threads and the soft mesh in its middle are drawn after what is known of them, not measured. Small
// molecules come and go; pore_go: a large one, a transcription factor (RELA and p50, PDB 1NFI) led through by an importin
// (1QGK), 0 above, 1 in the nucleus. pore_mesh: the mesh.
const PORE_NM = 1 / 84;
SETS.pore = function (K) {
  const { clamp, lerp } = K, set = K.newSet('pore'), nm = PORE_NM, r = K.rng(44); set.uRoom = { value: new Float32Array(16).fill(1) }; set.uRest = { value: .42 }; set.uMark = { value: .35 }; set.lens = .7;
  for (const k of ['sheet', 'basket']) { const g = LK.geo('ring', k), mk = LK.solid(set, { s: g.userData.s * nm, off: { value: LK.V3(g.userData.c.map(v => v * nm)) } }); LK.show(set, new THREE.Mesh(g), mk).name = k; }
  const q = new THREE.Quaternion(), up = LK.V3([0, 1, 0]); for (const k of Object.keys(LK.file('pore').meshes)) { const a = []; for (let i = 0; i < 8; i++) { const w = LK.row([0, 0, 0], q.setFromAxisAngle(up, i * Math.PI / 4), 1, 0, 0); w[8] = w[9] = w[10] = 0; w[11] = 1; a.push(...w); } LK.mols(set, 'pore', k, new Float32Array(a), { nm, tum: 0 }); }
  // the mesh: threads rooted on the inner ring, wandering across the opening
  const T = [], c1 = LK.rgb('#7fe0c0'), c2 = LK.rgb('#c9f0a8'); for (let i = 0; i < 230; i++) { const a = r() * 6.2832, y = (r() * 2 - 1) * 20, R = 31 + 6 * r(), b = a + (r() - .5) * 2.2, R2 = 24 * Math.sqrt(r()), k = r(); T.push(R * Math.cos(a), y, R * Math.sin(a), r(), R2 * Math.cos(b), y * 1.3 + (r() - .5) * 26, R2 * Math.sin(b), .52, ...c1.map((v, j) => lerp(v, c2[j], k))); }
  const mesh = LK.threads(set, new Float32Array(T), { nm, seg: 16, wag: 1.25, name: 'mesh' });
  // what is round it: the chromosomes' thread on its spools, the lamina under the inner wall, the cytosol above
  const N = LK.file('around'); for (const k of N.kinds) LK.mols(set, 'mols', k, LK.array('around', k), { nm, tum: .25 }); LK.threads(set, LK.array('around', 'linker'), { nm, seg: 6, wag: .35, pin: 1, name: 'linker' }); LK.threads(set, LK.array('around', 'lamina'), { nm, seg: 5, wag: .12, name: 'lamina' });
  // what passes: small ones both ways, all the time; larger ones that come close and drift off; the guided one
  const flow = (kind, n, seed) => { const a = new Float32Array(16 * n), rr = K.rng(seed), o = []; for (let i = 0; i < n; i++) { a.set(LK.row([0, 0, 0], q.set(rr() - .5, rr() - .5, rr() - .5, rr() - .5).normalize(), 0, 0, rr()), 16 * i); o.push([rr(), .035 + .03 * rr(), rr() * 6.28, rr(), rr() < .5 ? 1 : -1, rr()]); } return { m: LK.mols(set, 'mols', kind, a, { nm, live: true, tum: .8 }), a, o, n }; };
  const small = [flow('ubiquitin', 16, 3), flow('trna', 7, 5), flow('tpi', 6, 7)], large = [flow('pkm', 4, 9), flow('gapdh', 5, 11), flow('hsp90', 3, 13)], fact = flow('rela', 1, 15), imp = flow('impb', 1, 17), P = LK.V3([0, 0, 0]);
  const O0 = [0, 0, 0], put = (f, i, x, y, z) => { f.a[16 * i] = x; f.a[16 * i + 1] = y; f.a[16 * i + 2] = z; };
  // the guided one's way: from above, down through the middle, into the nucleus
  const WAY = [[-74, 92, 46], [-44, 74, 40], [-12, 44, 12], [2, 8, 2], [4, -30, 0], [10, -66, 6], [40, -92, 34], [74, -100, 52]], at = u => { const x = clamp(u, 0, 1) * (WAY.length - 1), i = Math.min(WAY.length - 2, Math.floor(x)), t = x - i, a = WAY[Math.max(0, i - 1)], b = WAY[i], c = WAY[i + 1], d = WAY[Math.min(WAY.length - 1, i + 2)]; const f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); return P.set(f(0), f(1), f(2)); };
  return Object.assign(set, {
    params: { pore_a: 0, pore_go: 0, pore_mesh: 1, pore_zoom: 0 },
    update(S, t) {
      LK.zoom(set, S.pore_zoom, O0);
      for (const f of small) { for (let i = 0; i < f.n; i++) { const o = f.o[i]; let u = (t * o[1] * .55 + o[0]) % 1; if (o[4] < 0) u = 1 - u; const y = lerp(118, -118, u), k = clamp(Math.abs(y) / 60, 0, 1), R = lerp(9 + 9 * o[5], 40 + 62 * o[3], k * k * (3 - 2 * k)), a = o[2] + t * .03 + u * 1.5; put(f, i, R * Math.cos(a) + 3 * Math.sin(t * .9 + i), y + 4 * Math.sin(t * .7 + i * 2), R * Math.sin(a) + 3 * Math.sin(t * .8 + i * 3)); } f.m.userData.ib.needsUpdate = true; }
      for (const f of large) { for (let i = 0; i < f.n; i++) { const o = f.o[i], s = Math.sin(t * o[1] * 2.4 + o[2]), y = 58 + 26 * s + 10 * o[5], a = o[2] + t * .02 * o[4], R = 18 + 34 * (s * .5 + .5) + 26 * o[3]; put(f, i, R * Math.cos(a), y, R * Math.sin(a)); } f.m.userData.ib.needsUpdate = true; }
      const u = S.pore_go; at(u); put(fact, 0, P.x + 4, P.y - 3 + Math.sin(t * .8), P.z + 3); put(imp, 0, P.x - 2, P.y + 4 + Math.sin(t * .8), P.z - 2); fact.m.userData.ib.needsUpdate = imp.m.userData.ib.needsUpdate = true; fact.m.visible = imp.m.visible = u > .002 && u < .998; mesh.visible = S.pore_mesh > .01;
    },
    anchors: { ring: [62 * nm, 30 * nm, 0], gap: [-52 * nm, 0, 66 * nm], basket: [0, -98 * nm, 0], mesh: [0, 2 * nm, 0], cargo: () => { at(1e-9); return [fact.a[0] * nm, fact.a[1] * nm, fact.a[2] * nm]; } },
    cam: { default: [18, 24, 3.7, 0, -.10, 0], near: [8, 34, 2.1, 0, .05, 0], through: [2, 58, 2.3, 0, 0, 0], low: [24, 4, 2.7, 0, -.25, 0] },
    controls: [{ key: 'go', label: 'The guided one', options: [['0', 'Outside'], ['0.45', 'In the pore'], ['1', 'Inside']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['near', 'Near'], ['through', 'From above']] }],
    explore(c) { return { pore_go: +c.go || .03, pore_mesh: 1 }; },
  });
};
SETS.pore.prep = () => LK.need('ring', 'pore', 'mols', 'around');
