// The nucleus and all in it, cut across: the last four plates of the liver's one cut (lv_cut.js, plates.js; models/lv_nuc.py), over whose finest the first of them comes in. In them every spool of the DNA is drawn where it
// lies, two and a half million of them at their true size: dense and dark under the wall but for a clear way behind each gate, loose in the middle, round the nucleoli; the wall's two membranes turn into one another at each gate.
//   molNucSet.prep(ms), bits(K, o)   o: { TRIP, world, ride, coarser } (as plates.js has them; src/wings/liver.js)    mood(lw): the air round it, for what stands behind (FX)
//   Its frame: micrometres, 0 the gene that is copied, y out of the cut.   spot('wall' | 'gate' | 'body' | 'thread', v): where a name hangs
const molNucSet = (() => {
  const FILE = PLATES.file('mol_nuc', 'the inside of the nucleus'), { sm } = PLATES;
  // (behind it all: dusk over the ground and dark overhead as long as one looks out over the cell, then the deep blue the gene lies in)
  const MOODS = Array.from({ length: 21 }, (_, i) => { const a = { top: '#0a0716', low: '#2c1c48', pool: '#2a1a40', size: 1, up: -.08 }, b = molGeneSet.mood, x = i / 20, h = (p, q) => '#' + [1, 3, 5].map(j => Math.round(parseInt(p.slice(j, j + 2), 16) * (1 - x) + parseInt(q.slice(j, j + 2), 16) * x).toString(16).padStart(2, '0')).join(''); return { top: h(a.top, b.top), low: h(a.low, b.low), pool: h(a.pool, b.pool), size: a.size + (b.size - a.size) * x, up: a.up + (b.up - a.up) * x }; });
  const mood = lw => MOODS[Math.round(20 * sm(-6.3, -7.2, lw))];
  function* bits(K, o) {
    const { THREE } = K, set = K.newSet('mol_nuc'), L = o.TRIP.level(set, o.world), F = FILE.F, M = F.meta, LAST = M.plates.length - 1;
    const light = FX.of(set), Q = yield* PLATES.bits(K, set, L, F, { name: 'mol_nuc', ride: o.ride, melt: true, clear: [], holes: true, fade: .62, stacks: [[0, LAST, 3]], reach: 40, coarser: o.coarser }), U = Q.U; set.prime = Q.all.map(e => e.geometry);
    let near = 0; const sky = new THREE.Color().fromArray(U.uHaze.value.toArray()), hazed = () => { const k = 1 - .42 * near; light.gain(1, 1, 1, k); U.uHaze.value.set(sky.r / k, sky.g / k, sky.b / k, 3.3 - 2.0 * near); };     // (the far ground goes over into the air as bright as that is)
    return Object.assign(set, { mood: mood(-6), params: {}, anchors: {}, labels: [], all: Q.all, U, place: (x, y, z, v) => v.set(x, y, z).applyMatrix4(L.g.matrixWorld), spot: (k, v) => { const p = M.names[k]; return v.set(p[0], p[1], p[2]).applyMatrix4(L.g.matrixWorld); },
      dusk(c) { sky.copy(c); hazed(); },
      // (near: the one thread we go to stands in the light, and the ground round it, of which one sees no more there than its picture holds, goes back into the dusk)
      update(S) { L.put(S); set.mood = mood(L.lw); near = sm(-7.0, -7.5, L.lw); hazed(); Q.update(Math.pow(10, L.lw + 6), .8); } });
  }
  return { prep: () => FILE.prep(), bits, mood };
})();
