// The lower fold of the nose cut open, from the whole fold with the middle one hanging over it down to the cells of its lining: one unbroken cut, in plates one inside the other (plates.js; models/ns_cut.py:
// how they were made; notes/ns_cut.md: what they follow). A set of the nose's wing (src/wings/nose.mjs), in the frame of the flu story's lawn: micrometres, 0 the skin of its own cell, y out of the lining,
// z towards who looks. That story's hairs beat on it; its cut head stands round it, open where our plates lie (HEAD_BITE, read by its own set); its cell opens among ours.
const HEAD_BITE = { value: new THREE.Vector4(0, 0, 0, 0) };     // (that story's head: where its walls give way to ours: middle, cm; how far)
const NOSECUT = { FILE: PLATES.file('ns_cut', "the nose's cut"), IN: -1.52, FULL: -1.86, OURS: { value: 0 }, MOOD: { top: '#3a1a16', low: '#200d0b', pool: '#8f4d42', size: 1.25, up: .30 } };   // (OURS: how far from the middle that story's own lawn and cut face have taken over from our plates, um)
SETS.ns_cut = function (K) { const g = SETS.ns_cut.bits(K); let r = g.next(); while (!r.done) r = g.next(); return r.value; };
SETS.ns_cut.prep = () => NOSECUT.FILE.prep();
SETS.ns_cut.bits = function* (K) {
  const near = { value: 0 }, set = K.newSet('ns_cut'), L = TRIP.level(set, SETS.ns_cut.world), F = NOSECUT.FILE.F, M = F.meta, last = M.plates.length - 1, Q = yield* PLATES.bits(K, set, L, F, { name: 'ns_cut', ride: { uniforms: { uNigh: near }, depth: 'c1.z -= uNigh * c1.w;' }, stacks: [[0, M.floor - 1, 4], [M.floor, last, 1, 1, 80]], mask: .16, wall: true, clear: [0, M.floor], haze: [.105, .036, .030, 3.6] }), U = Q.U, sm = PLATES.sm;
  set.prime = Q.all.map(e => e.geometry);
  return Object.assign(set, { all: Q.all, anchors: { origin: [0, 0, 0] }, labels: [], params: { trip_at: 0 }, mood: NOSECUT.MOOD, U, place: (x, y, z, v) => v.set(x, y, z).applyMatrix4(L.g.matrixWorld),   // (a place of the cut in the world: for its names)
     
    update(S) {
      const a = sm(-NOSECUT.IN, -NOSECUT.FULL, -L.lw); HEAD_BITE.value.z = 0; if (!L.put(S)) return; const unit = L.w * 1e6;
      // (it opens from our cell outwards; at its rim it goes over into that story's own walls)
      U.uSee.value.set(300 + 12700 * a, 200 + 1500 * a, -3000, 1); if (unit < 2300) U.uSee.value.set(4e6, 1e6, 0, 1); near.value = unit < 1500 ? 0 : .0006; U.uAir.value = FX.u.uAR.value < .5 ? 1 - sm(170, 520, unit) : 0; Q.wall.visible = unit < 2300 && FX.u.uAR.value < .5; Q.update(unit, (1 - .6 * sm(1000, 1800, unit)) * (.12 + .88 * sm(110, 250, unit)));
      { const p = SETS.head.world.at, q = SETS.ns_cut.world.at; HEAD_BITE.value.set((q[0] - p[0]) * 100, (q[1] - p[1]) * 100 - .30, a > .02 ? (100 + 11200 * a) * .96e-4 : 0, 0); }
    } });
};
SETS.ns_cut.world = { unit: 1e-6, at: WORLD.SITE, lw: [-1.5, -1.56, -5.2, -5.4] };
