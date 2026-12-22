// All the way in 3, chromatin: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S9's own
// file takes its place at this path. Beads on a string: balls on a wandering line through the two spools beside the bare stretch.
SETS.chromatin = function (K) {
  return stStand(K, 'chromatin', { files: ['dna'], far: 'chrom.far', reach: 1, parts(F, L) {
    const U = Math.pow(10, L) / 2, nm = 1e-9 / U, R = K.rng(41), beads = [], G = [];
    // each arm: from a spool outwards, 19 nm a step, kept in a ball about the focus and off what is there already
    PL.dna.spools.forEach((s, k) => {
      let p = s.at.slice(), d = stUnit([k ? -1 : 1, -.7, k ? .4 : -.4]); const arm = [p.slice()];
      for (let i = 0; i < 165; i++) {
        let best = null, bs = -1;
        for (let t = 0; t < 9; t++) {
          const q = stUnit([0, 1, 2].map(j => d[j] + 1.5 * (R() - .5) * (1 + t / 4))), e = [0, 1, 2].map(j => p[j] + 19 * q[j]), r = Math.hypot(...e);
          let near = Math.min(40, Math.hypot(e[0] + 10, (e[1] + 4) * 1.5, e[2]) - 22); for (const b of beads) near = Math.min(near, Math.hypot(e[0] - b[0], e[1] - b[1], e[2] - b[2]));
          const sc = Math.min(near, 15) - Math.max(0, r - 235) * .3 - Math.max(0, e[1] - 60) * .05; if (sc > bs || !best) { bs = sc; best = [e, q]; }
        }
        beads.push(p); p = best[0]; d = best[1]; arm.push(p.slice());
      }
      beads.push(p); G.push(arm);
    });
    const ball = new StMesh().ball([0, 0, 0], [5.4 * nm, 3 * nm, 5.4 * nm], 6, 10, { col: [.42, .33, .62], rough: .3 }), thread = new StMesh();
    for (const a of G) thread.tube(a.map(p => p.map(v => v * nm)), nm, 5, { col: [.80, .62, .30], rough: .4 });
    const list = beads.map((p, i) => { const q = stUnit([R() - .5, R() - .5, R() - .5]), a = R() * 3; return { p: p.map(v => v * nm), q: [...q.map(v => v * Math.sin(a / 2)), Math.cos(a / 2)], tint: i % 2 ? [1, .92, .95] : [.86, .85, 1] }; });
    // (each bead a flattened ball: cut open by its own thickness is near enough here)
    const g = ball.geo();
    return [
      { name: 'beads', size: 11 * nm, levels: [{ px: 8, geo: stCrowd(g, list) }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'slab', crowd: true }), share: .15, over: 1.4, order: 4 },
      { name: 'thread', size: 6 * nm, levels: [{ px: 8, geo: thread.geo() }], mat: (l, geo) => D3.mat('lacquer', { geo, cut: 'cap', inside: 'tube' }), share: .04, order: 4 },
    ];
  } });
};
