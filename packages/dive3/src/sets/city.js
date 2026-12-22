// All the way in 3, city: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S2's own
// file takes its place at this path. The ground from 4 to 60 km, blocks as plain boxes on an even grid, the river as a ribbon.
SETS.city = function (K) {
  return stStand(K, 'city', { files: ['city'], far: 'E3', rings: () => [null, stRing(6e4)], *parts(F, L) {
    const U = Math.pow(10, L) / 2, eF = F[0] - PL.geo.city(...PL.geo.spot)[0], nF = -(F[2] - PL.geo.city(...PL.geo.spot)[2]), y0 = stFoot() / U;
    const at = (e, n, h = 0) => [e / U - eF, y0 + (h - (e * e + n * n) / (2 * ST_RE())) / U, -n / U + nF];
    // the blocks: 110 m apart over the town, none in the park or on the river
    // (one mesh, not a crowd: ground, river and blocks are one program then)
    const town_ = new StMesh();
    for (let j = -42; j <= 42; j++) { if (j % 4 === 0) yield; for (let i = -42; i <= 42; i++) {
      const e = i * 118 - 2400, n = j * 104 - 700, r = Math.hypot(e, n), town = Math.hypot(i * 118, j * 104), h = stHash(i, j);
      if (town > 4300 || r < 1750 || r > 6500 || stRiver(e, n) < 320 || h < .12) continue;
      const p = at(e, n), k = (.8 + .35 * h) / U, a = .3 + .02 * j, c = Math.cos(a), q = Math.sin(a), tint = [.9 + .1 * h, .86 + .1 * h, .8 + .16 * h].map(x => x * x), dye = v => v.map((x, m) => x * tint[m]);
      town_.prism([[-42, -34], [42, -34], [42, 34], [-42, 34]].map(v => [p[0] + (v[0] * c + v[1] * q) * k, p[2] + (v[1] * c - v[0] * q) * k]), p[1], p[1] + 21 * k, { col: dye([.55, .42, .33]), side: { col: dye([.5, .42, .36]) } });
    } }
    const blocks = town_.geo(), mat = (l, geo) => D3.mat('dry', { geo, pull: true, move: ST_PINNED, uniforms: { uPin: { value: new THREE.Vector4(0, 0, 0, 0) } } }); yield;
    // the river: a ribbon of its true width, 12 m over the ground
    const R = PL.danube().filter(p => Math.hypot(p[0], p[1]) < 2.2e4), W = new StMesh(), id = [];
    R.forEach((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], t = stUnit([b[0] - a[0], b[1] - a[1], 0]); for (const s of [-1, 1]) id.push(W.v(at(p[0] - t[1] * s * p[2], p[1] + t[0] * s * p[2], 12), [0, 1, 0], { col: ST_C.water.map(x => x * 1.3), rough: .3 })); });
    for (let i = 0; i < R.length - 1; i++) { W.t(id[2 * i], id[2 * i + 1], id[2 * i + 3]); W.t(id[2 * i], id[2 * i + 3], id[2 * i + 2]); }
    const water = W.geo(); yield;
    const land = yield* stLanding('city', stRing(4e3), stRing(6e4), stHand('park', stRing(4e3)), .7, { pull: true, from: stHand('city', stRing(6e4)), to: 1.56 }); yield;   // (to: the wood hides the ground from there on, the river from 1.52, the blocks from 1.05)
    return [
      land,
      { name: 'river', size: 350 / U, levels: [{ px: 8, geo: water }], mat, share: .05, to: 1.52 },
      { name: 'blocks', size: 84 / U, levels: [{ px: 8, geo: blocks }], mat, share: .25, over: 1.4, to: 1.05 },
    ];
  } });
};
