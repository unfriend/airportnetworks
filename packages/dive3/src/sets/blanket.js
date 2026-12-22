// All the way in 3, the blanket and its things (D3_BLANKET): a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S4's own
// file takes its place at this path. One flat cloth with a pale edge and a box for the basket, in the body's frame.
function D3_BLANKET(set, K, F) {
  const U = ZF('size_person') / 2, [bl, bw, bt] = PL.geo.blanket, top = PL.body.blanketTop, p = (x, y, z) => stP([x, y, z], U), m = new StMesh();
  const box = (x0, x1, y0, y1, z0, z1, col) => { const o = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(q => { const v = p(q[0], q[1], 0); return [v[0], v[2]]; }); m.prism(o, p(0, 0, z0)[1], p(0, 0, z1)[1], { col }); };
  box(-bw / 2, bw / 2, -bl / 2, bl / 2, top - bt, top - .002, [.62, .55, .42]); box(-bw / 2 + .07, bw / 2 - .07, -bl / 2 + .07, bl / 2 - .07, top - bt, top, [.42, .07, .06]);
  box(.52, .74, .45, .78, top, top + .2, [.36, .22, .10]);
  return stParts(set, set.L, [{ name: 'cloth', size: bl / U, at: p(0, 0, top), levels: [{ px: 8, geo: m.geo() }], mat: (l, geo) => D3.mat('dry', { geo }), share: Z => Math.min(.5, .2 * Math.pow(10, .3 - Z)), to: -1.2 }], 'blanket');
}
