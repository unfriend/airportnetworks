// The nucleus of the nose's cell and the gate in its wall, cut across as the cell is (ns_cut.js): five plates more, one inside the other (plates.js), round the gate the way ends at. The widest is the drawn cell itself with the
// true nucleus in it, and comes in softly over it; in the finer ones every spool of the DNA lies where it lies (models/ns_nuc.py, the liver's nucleus grown once more as this cell has it: an egg, its own spools).
//   Its frame: micrometres, 0 the middle of the gate, x right, y up out of the nucleus, z out of the cut.   place(x, y, z, v): such a place in the world, for its names
SETS.ns_nuc = function (K) { const g = SETS.ns_nuc.bits(K); let r = g.next(); while (!r.done) r = g.next(); return r.value; };
SETS.ns_nuc.FILE = PLATES.file('ns_nuc', "the nucleus of the nose's cell");
SETS.ns_nuc.prep = () => SETS.ns_nuc.FILE.prep();
SETS.ns_nuc.bits = function* (K) {
  const { THREE } = K, set = K.newSet('ns_nuc'), L = TRIP.level(set, SETS.ns_nuc.world), F = SETS.ns_nuc.FILE.F, LAST = F.meta.plates.length - 1;
  const Q = yield* PLATES.bits(K, set, L, F, { name: 'ns_nuc', clear: [0], holes: true, fade: .62, small: 5.4, keen: true, stacks: [[0, LAST, 3]], reach: 40, haze: [.046, .0135, .0115, 3.6] }); set.prime = Q.all.map(e => e.geometry); Q.U.uSee.value.set(9.7, 2.6, 0, 1);     // (its outermost plate ends in a soft round edge)
  return Object.assign(set, { all: Q.all, U: Q.U, anchors: { origin: [0, 0, 0] }, labels: [], params: { trip_at: 0 }, mood: { top: '#33161c', low: '#1c0b10', pool: '#7c4850', size: 1.1, up: .2 }, place: (x, y, z, v) => v.set(x, y, z).applyMatrix4(L.g.matrixWorld),
    update(S) { if (L.put(S)) Q.update(L.w * 1e6, .8); } });
};
// (a hair before the drawn cut, whose middle plane it shares; lw: whole by the time the drawn nucleus is a third of the view)
SETS.ns_nuc.world = { unit: 1e-6, at: TRIP.at(1.3e-6, -12.86e-6, .06e-6), lw: [-4.62, -4.84, -12, -12] };
