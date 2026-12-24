// MOL: the molecules (src/SPEC.md, section 3). A helpers file, not a set.
//   const h = MOL.hero(K, set, 'bap', { parent })   one of the molecules the story follows (data/heroes.bin): h.put(x, y, z, r, on) sets it in its place, r its half size, on 0 to 1
//                                                  how much of it is there (it grows, never see-through); h.turn(ax, ay, az); h.tumble(t, seed) a slow turn of its own; h.mesh, h.mat
//   MOL.info('bap')                                 { r: Å of its half size, z: atomic numbers, x: atoms in the model's frame, b: bonds }
//   MOL.of(i)                                       substance i's heavy atoms: { n, x (3n, of its own radius), z, r (Å), b (2 a bond) } or null: no single molecule (a mixture, a protein)
//   const m = MOL.model(K, set, { max })            any substance as balls and sticks: m.show(i), then as a hero: m.put(x, y, z, r, on), m.turn, m.tumble; m.has: it has one molecule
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
  // any substance as balls and sticks, its atoms from data/mols.bin: m.show(i) which one (redrawn only when it changes; false: it has no single molecule), then put, turn and tumble as a hero's
  function model(K, set, o = {}) {
    const N = o.max || 160, g = new THREE.Group(), balls = FX.beads(set, N, Object.assign({ rough: .34, coat: .55, minPx: .5, order: 3 }, o.look)), rod = new THREE.CylinderGeometry(.24, .24, 1, 10, 1, true), rods = FX.inst(rod, 2 * N), sticks = new THREE.Mesh(rods, FX.solid(set, { geo: rods, rough: .34, coat: .55 })), L = { P: rods.attributes.iPos.array, Q: rods.attributes.iQuat.array, C: rods.attributes.iTint.array }, up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), qt = new THREE.Quaternion(); sticks.frustumCulled = false; balls.name = 'atoms'; sticks.name = 'bonds'; g.add(sticks, balls); g.visible = false; (o.parent || set.group).add(g); let cur = -1, has = false, ph = 0;
    const sq = (T, i, c, l) => { for (let q = 0; q < 3; q++) T[4 * i + q] = Math.round(255 * Math.sqrt(Math.min(1, c[q]))); T[4 * i + 3] = l; };
    return { group: g, get sub() { return cur; }, get has() { return has; }, n: 0, r: 1,
      show(i) { if (i === cur) return has; cur = i; const m = i < 0 ? null : of(i); has = !!m; if (!m) { this.n = 0; return false; } const n = Math.min(N, m.n), k = 1 / Math.max(m.r + .75, 1.7), B = balls.at, R = m.r * k; let e = 0; ph = (i * .618) % 1 * 6.2832; this.n = m.n; this.r = m.r;
        for (let j = 0; j < n; j++) { const c = colour(m.z[j], o.carbon); for (let q = 0; q < 3; q++) B.iPos[4 * j + q] = m.x[3 * j + q] * R; B.iPos[4 * j + 3] = (m.n === 1 ? .9 : .43 * size(m.z[j])) * k; sq(B.iCol, j, c, 0); B.iAux[4 * j] = 255; }
        for (let b = 0; b + 1 < m.b.length && e + 1 < 2 * N; b += 2) { const p = m.b[b], q = m.b[b + 1]; if (p >= n || q >= n) continue; for (const [u, v] of [[p, q], [q, p]]) { dir.set(...[0, 1, 2].map(c => .5 * (m.x[3 * v + c] - m.x[3 * u + c]) * R)); const l = dir.length(); for (let c = 0; c < 3; c++) L.P[4 * e + c] = m.x[3 * u + c] * R + .5 * dir.getComponent(c); L.P[4 * e + 3] = l; qt.setFromUnitVectors(up, dir.divideScalar(l || 1)); qt.toArray(L.Q, 4 * e); sq(L.C, e, colour(m.z[u], o.carbon), 0); e++; } }
        balls.geometry.instanceCount = n; rods.instanceCount = e; for (const x of [balls, sticks]) for (const a in x.geometry.attributes) if (x.geometry.attributes[a].isInstancedBufferAttribute) x.geometry.attributes[a].needsUpdate = true; return true; },
      put(x, y, z, r, on = 1) { const s = has ? r * (on <= 0 ? 0 : on >= 1 ? 1 : on * on * (3 - 2 * on)) : 0; g.visible = s > 1e-4; if (g.visible) { g.position.set(x, y, z); g.scale.setScalar(s); } },
      turn(a, b, c) { g.rotation.set(a, b, c, 'YXZ'); }, tumble(t, k = 1) { g.rotation.set(.32 * Math.sin(.31 * t + ph) * k, .55 * Math.sin(.23 * t + 2 * ph) * k, .2 * Math.sin(.19 * t + 3 * ph) * k, 'YXZ'); } };
  }
  return { EL, colour, size, table, of, info, hero, model };
})();
