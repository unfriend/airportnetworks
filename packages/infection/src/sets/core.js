// STAND-IN. Inside the nucleus: the copying machines, and the map of our proteins with the virus's in it. Units: 1 um, the nucleus's middle at 0.
// core_copy 0 to 1 the threads are copied; core_net 0 to 1 our 13,460 proteins and their links; core_grab 0 to 1 the virus's proteins take hold of theirs
SETS.core = function (K) {
  const { THREE } = K, set = K.newSet('core'), f = FX.of(set), L = TRIP.level(set, SETS.core.world), G = L.g; f.fog(8, .1);
  const n = 4000, b = FX.beads(set, n, { minPx: 1.2 }); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.399963, r = 1.9 * Math.pow((i * .7548) % 1, .4), q = Math.sqrt(1 - y * y); b.at.iPos.set([r * q * Math.cos(a), r * y, r * q * Math.sin(a), .012 + .02 * Math.pow((i * .5698) % 1, 8)], 4 * i); b.at.iCol.set([170, 190, 230, 120], 4 * i); b.at.iAux[4 * i] = 255; } b.sent(); G.add(b);
  return Object.assign(set, { params: { core_copy: 0, core_net: 0, core_grab: 0, trip_at: 0 }, mood: { top: '#151a30', low: '#0a0c18', pool: '#2c3560', size: .8, up: .1 },
    update(S) { L.put(S); }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.core.prep = () => FX.prep();
SETS.core.world = { unit: 1e-6, at: TRIP.at(1.3e-6, -17e-6, -4e-6), lw: [-5.4, -5.6, -12, -12], near: 3.4e-6, when: [[336, 394]] };
