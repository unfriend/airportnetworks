// All the way in 3, helix: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S9's own
// file takes its place at this path. The bare stretch along PL.dna.path: a tube, then two strands with a rung a letter, right-handed.
SETS.helix = function (K) {
  return stStand(K, 'helix', { files: ['dna'], parts(F, L) {
    const U = Math.pow(10, L) / 2, nm = 1e-9 / U, [s0, s1] = PL.dna.bare, a = s0 - 12, b = s1 + 12, at = s => { const q = PL.dna.path(s); return { p: q.p.map(v => v * nm), T: q.T, N: q.N, B: q.B || stCross(q.T, q.N) }; };
    const turn = PL.dna.turn || 10.5, on = (s, r, off) => { const q = at(s), w = 2 * Math.PI * s / turn + off; return [0, 1, 2].map(k => q.p[k] + (q.N[k] * Math.cos(w) + q.B[k] * Math.sin(w)) * r * nm); };
    const n = (b - a) * 2, tube = new StMesh().tube(Array.from({ length: 61 }, (_, i) => at(a + (b - a) * i / 60).p), nm, 9, { col: [.80, .62, .30], rough: .35 });
    const two = new StMesh(), col = [[.90, .74, .42], [.74, .60, .40]], LET = [[.10, .42, .25], [.62, .10, .14], [.70, .42, .06], [.10, .22, .70]];
    [0, 2.4].forEach((off, k) => two.tube(Array.from({ length: n + 1 }, (_, i) => on(a + i / 2, .92, off)), .17 * nm, 6, { col: col[k], rough: .3 }));
    for (let s = Math.ceil(a); s <= b; s++) { const x = Math.floor(stHash(s, 3) * 4), p = on(s, .82, 0), q = on(s, .82, 2.4), m = stLerp(p, q, .5); two.tube([p, m], .13 * nm, 5, { col: LET[x], rough: .3 }); two.tube([m, q], .13 * nm, 5, { col: LET[x ^ 1], rough: .3 }); }
    return [{ name: 'dna', size: 2 * nm, levels: [{ px: 34, geo: two.geo() }, { px: 3, geo: tube.geo() }], mat: (l, geo) => D3.mat('lacquer', { geo }), share: Z => Math.min(.35, .04 * Math.pow(10, -7.6 - Z)), born: false, min: 3 }];
  } });
};
