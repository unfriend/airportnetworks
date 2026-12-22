// All the way in 3, the organs under the wall (D3_INNER): a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S5's own
// file takes its place at this path. The cavity's lining and a few organs as balls, seen through the opening in the wall.
function D3_INNER(set, K, F) {
  const U = ZF('size_person') / 2, m = new StMesh(), p = (x, y, z) => stP([x, y, z], U), e = (x, y, z, r, col) => m.ball(p(x, y, z), r.map(v => v / U), 10, 16, { col, rough: .35 }, v => diveRotP(v));
  const red = [.42, .06, .05], pink = [.55, .20, .16], tan = [.50, .26, .18];
  m.ball(p(-.005, .20, -.005), [.118 / U, .20 / U, .085 / U], 16, 24, { col: [.20, .035, .03], inside: true, rough: .5 }, v => diveRotP(v));
  e(.078, .205, .03, [.05, .075, .04], pink); e(.03, .335, .03, [.05, .055, .045], red); e(-.03, .06, .02, [.09, .05, .035], tan); e(.05, .03, .02, [.06, .06, .04], tan); e(-.05, .13, -.05, [.03, .05, .025], red);
  return stParts(set, set.L, [{ name: 'organs', size: .3 / U, levels: [{ px: 8, geo: m.geo() }], mat: (l, geo) => D3.mat('wet', { geo, leave: true }), share: .3, over: 1.2, from: -.2, to: -1.9, leave: [-1.2, -1.88, 36, 1.2], born: false }], 'inner');
}
