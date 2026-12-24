// STAND-IN. The cell cut open, from under its skin to its nucleus: bubble, rails, motors, the acid, the eight threads, the gate. Units: 1 um.
// cell_ride 0 to 1 the bubble goes from the skin to the nucleus; cell_acid 0 to 1; cell_melt 0 to 1 the two skins become one and the eight threads slip out; cell_go 0 to 1 the threads go to the gate and through; cell_full 0 to 1 the cell fills with new parts
SETS.cell = function (K) {
  const { THREE } = K, set = K.newSet('cell'), f = FX.of(set), L = TRIP.level(set, SETS.cell.world), G = L.g; f.fog(6, .12);
  const add = (g, x, y, z, o) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, rough: .55 }, o))); m.position.set(x, y, z); G.add(m); return m; };
  add(new THREE.SphereGeometry(3.6, 64, 48), 1.3, -17, -4, { col: '#6f7fb8', wrap: .3 }); const b = add(new THREE.SphereGeometry(.09, 32, 24), 0, -.3, -.06, { col: '#e8b48a' });
  for (let i = 0; i < 9; i++) { const g = new THREE.CylinderGeometry(.0125, .0125, 16, 8); add(g, -2 + i * .55, -8, -.2 - (i % 3) * .5, { col: '#7fb0a0' }); }
  for (let i = 0; i < 14; i++) add(new THREE.CapsuleGeometry(.25, 1.1, 6, 16), -3 + (i * 1.7) % 6, -3 - (i * 2.3) % 9, -2 - (i % 4), { col: '#c98a5a' });
  return Object.assign(set, { params: { cell_ride: 0, cell_acid: 0, cell_melt: 0, cell_go: 0, cell_full: 0, trip_at: 0 }, mood: { top: '#142326', low: '#0a1113', pool: '#28484a', size: .8, up: .1 },
    update(S) { if (!L.put(S)) return; const u = S.cell_ride; b.position.set(u, -.3 - 8.8 * u, -.06); }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.cell.prep = () => FX.prep();
SETS.cell.world = { unit: 1e-6, at: WORLD.SITE, lw: [-4.9, -5.2, -12, -12], near: 3.2e-5, when: [[262, 408]] };
