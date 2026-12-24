// MOL: the molecules (src/SPEC.md, section 3). A helpers file, not a set.
//   const h = MOL.hero(K, set, 'bap', { parent })   one of the molecules the story follows (data/heroes.bin): h.put(x, y, z, r, on) sets it in its place, r its half size, on 0 to 1
//                                                  how much of it is there (it grows, never see-through); h.turn(ax, ay, az); h.tumble(t, seed) a slow turn of its own; h.mesh, h.mat
//   MOL.info('bap')                                 { r: Å of its half size, z: atomic numbers, x: atoms in the model's frame, b: bonds }
//   MOL.of(i)                                       substance i's heavy atoms: { n, x (3n, of its own radius), z, r (Å), b (2 a bond) } or null: no single molecule (a mixture, a protein)
//   MOL.colour(z, carbon)                           an element's colour, linear
const MOL = (() => {
  const EL = { 6: '#a9a59c', 7: '#4a72e0', 8: '#d9432f', 9: '#9fd67a', 15: '#e58a2b', 16: '#ecc53a', 17: '#4fb257', 35: '#a4523a', 53: '#7a4bb8', 14: '#c8b48a', 5: '#e8a58a', 34: '#e0913a', 26: '#c8783c', 29: '#c98a52', 30: '#9aa3b8', 80: '#c9ced6', 82: '#7f868f', 48: '#d8c87c', 33: '#a48ad0', 24: '#8fb0a0', 25: '#a58cc0', 28: '#8fbf9f', 27: '#6f8fd8', 47: '#d5dae0', 79: '#e6b84a', 78: '#cfd3d6', 13: '#c2c6cc', 3: '#c48ad8', 11: '#a88ae0', 12: '#8fd07f', 19: '#9a7fd8', 20: '#8fc07f', 50: '#9ab0b0', 22: '#b8bcc4', 92: '#8fcf6a' };
  const lin = {}, colour = (z, carbon) => (z === 6 && carbon ? (Array.isArray(carbon) ? carbon : FX.lin(carbon)) : lin[z] || (lin[z] = FX.lin(EL[z] || '#9aa0ac')));
  // how large a ball stands for an atom, of a carbon's
  const size = z => (z === 1 ? .7 : z === 6 ? 1 : z < 11 ? .97 : z < 18 ? 1.2 : 1.42);
  let T = null;
  function table() {
    if (T) return T; const a = k => MODELS.arr('mols', k), M = MODELS.meta('mols'), sub = a('sub'), n = a('n'), nb = a('nb'), at = new Int32Array(65536).fill(-1), off = new Uint32Array(M.M + 1), bo = new Uint32Array(M.M + 1);
    for (let k = 0; k < M.M; k++) { at[sub[k]] = k; off[k + 1] = off[k] + n[k]; bo[k + 1] = bo[k] + nb[k]; }
    return (T = { M: M.M, all: M.atoms, sub, n, nb, r: a('r'), x: a('x'), z: a('z'), b: a('b'), at, off, bo });
  }
  function of(i) {
    const t = table(), k = t.at[i]; if (k < 0) return null; const n = t.n[k], o = t.off[k], x = new Float32Array(3 * n); for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) x[3 * j + c] = t.x[c * t.all + o + j] / 127;
    return { n, x, z: t.z.subarray(o, o + n), r: t.r[k], b: t.b.subarray(2 * t.bo[k], 2 * t.bo[k + 1]) };
  }
  const info = name => MODELS.meta('heroes')[name], _e = new THREE.Euler();
  function hero(K, set, name, o = {}) {
    const geo = MODELS.geo('heroes', name, o.level || 0), mat = FX.solid(set, Object.assign({ geo, coat: .45, wrap: .12 }, o.look)), mesh = new THREE.Mesh(geo, mat); mesh.name = 'molecule ' + name; mesh.frustumCulled = false; mesh.visible = false; (o.parent || set.group).add(mesh);
    let s0 = 7; for (const c of name) s0 = (s0 * 31 + c.charCodeAt(0)) % 997; const ph = s0 / 997 * 6.2832;
    return { name, mesh, mat, put(x, y, z, r, on = 1) { const s = r * (on <= 0 ? 0 : on >= 1 ? 1 : on * on * (3 - 2 * on)); mesh.visible = s > 1e-4; if (!mesh.visible) return; mesh.position.set(x, y, z); mesh.scale.setScalar(s); },
      turn(a, b, c) { mesh.rotation.set(a, b, c, 'YXZ'); }, tumble(t, k = 1) { mesh.rotation.set(.32 * Math.sin(.31 * t + ph) * k, .55 * Math.sin(.23 * t + 2 * ph) * k, .2 * Math.sin(.19 * t + 3 * ph) * k, 'YXZ'); } };
  }
  return { EL, colour, size, table, of, info, hero };
})();
