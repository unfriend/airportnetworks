// All the way in 3, liver: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S5's own
// file takes its place at this path. Its dome, a ball cut by the plane; what shows on the cut is the lobules' ground.
SETS.liver = function (K) {
  const Rd = PL.body.Rd, Ul = ZF('size_liver') / 2;
  return stStand(K, 'liver', { files: ['organs'], reach: Rd / Ul, *parts(F, L) {
    const U = Math.pow(10, L) / 2, dy = PL.body.C[2] - PL.body.Fo[2], m = new StMesh();   // (its middle, straight under the focus)
    yield* m.ringing(56, 64, (j, i) => { const f = j / 55, a = Math.max(1e-4, Math.PI * Math.pow(f, 2.2)), b = 2 * Math.PI * i / 64, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; return [[d[0] * Rd / U, (dy + d[1] * Rd) / U, d[2] * Rd / U], d, { col: [.30, .055, .045], rough: .3 }]; });
    const g = yield* m.geoing();
    return [{ name: 'dome', size: 2 * Rd / U, at: [0, dy / U, 0], levels: [{ px: 8, geo: g }], mat: (l, geo) => D3.mat('wet', { geo, cut: 'plane' }), from: -.2, to: -3.1, born: false, share: Z => (1 - .8 * stSm(1.2, 1.7, -Z)) * Math.min(.6, .12 * Math.pow(10, -.4 - Z)) }];
  } });
};
