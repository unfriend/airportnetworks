// STAND-IN (the hall's builder replaces this file whole): a grey floor, a back wall and the two bases. Params: SPEC.md, section 3; where a base stands: ROOT (world.js).
SETS.hall = function (K) {
  const { THREE } = K, set = K.newSet('hall'), L = TRIP.level(set, SETS.hall.world), hue = (g, f) => { const n = g.attributes.position.count, c = new Float32Array(3 * n), p = g.attributes.position; for (let i = 0; i < n; i++) { const v = f(p.getX(i), p.getY(i), p.getZ(i)); c.set([v, v, v * 1.02], 3 * i); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  FX.of(set).gain(.8, .8, .5).fog(14, .02);
  const floor = new THREE.Mesh(hue(new THREE.CircleGeometry(15, 64).rotateX(-Math.PI / 2), (x, y, z) => .52 - .3 * Math.min(1, Math.hypot(x, z) / 15)), FX.solid(set, { rough: .5, near: 1 }));
  const wall = new THREE.Mesh(hue(new THREE.CylinderGeometry(15, 15, 7.2, 48, 1, true).translate(0, 3.6, 0), (x, y, z) => .16 + .06 * Math.sin(Math.atan2(x, z) * 24)), FX.solid(set, { rough: .8, side: THREE.BackSide }));
  const base = ['w', 'm'].map(w => { const m = new THREE.Mesh(hue(new THREE.CylinderGeometry(.45, .47, 1, 48).translate(0, -.5, 0), (x, y, z) => .7 + .06 * Math.sign(Math.sin(12 * Math.atan2(x, z)))), FX.solid(set, { rough: .5 })); L.g.add(m); return [w, m]; });
  floor.name = 'floor'; wall.name = 'wall'; L.g.add(floor, wall);
  return Object.assign(set, {
    mood: { top: '#2a2d33', low: '#1c1e22', pool: '#5b6068', size: 1.4 }, params: { hall_a: 1, hall_glass: 0, hall_roof: 0, plinth_w: 0, plinth_m: 0 },
    update(S) { if (!L.put(S)) return; for (const [w, m] of base) { figureAt(w, m); m.scale.y = Math.max(.01, ROOT[w].y); } FX.of(set).gain(.8 - .5 * S.hall_glass, .8 - .6 * S.hall_glass, .5); },
  });
};
// (coarser from lw -.5, gone by -1.35)
SETS.hall.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -1.15, -1.35] };
