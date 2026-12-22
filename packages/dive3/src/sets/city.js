// All the way in 3, city: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S2's own
// file takes its place at this path. The ground from 4 to 60 km, blocks as plain boxes on an even grid, the river as a ribbon.
SETS.city = function (K) {
  return stStand(K, 'city', { files: ['city'], far: 'E3', rings: () => [null, stRing(6e4)], *parts(F, L) {
    const U = Math.pow(10, L) / 2, eF = F[0] - PL.geo.city(...PL.geo.spot)[0], nF = -(F[2] - PL.geo.city(...PL.geo.spot)[2]), y0 = stFoot() / U;
    const at = (e, n, h = 0) => [e / U - eF, y0 + (h - (e * e + n * n) / (2 * ST_RE())) / U, -n / U + nF];
    // the blocks: 110 m apart over the town, none in the park or on the river
    const box = new StMesh().prism([[-42, -34], [42, -34], [42, 34], [-42, 34]].map(p => p.map(v => v / U)), 0, 21 / U, { col: [.55, .42, .33], side: { col: [.5, .42, .36] } }).geo(), list = [];
    for (let j = -42; j <= 42; j++) { if (j % 4 === 0) yield; for (let i = -42; i <= 42; i++) {
      const e = i * 118 - 2400, n = j * 104 - 700, r = Math.hypot(e, n), town = Math.hypot(i * 118, j * 104), h = stHash(i, j);
      if (r < 1750 || r > 6500 || stRiver(e, n) < 320 || h < .12 + .88 * Math.max(stSm(2900, 5200, town), .8 * stSm(2500, 1750, r))) continue;   // (they thin out towards both rims)
      list.push({ p: at(e, n), s: .8 + .35 * h, q: stYaw(.3 + .02 * j), tint: [.9 + .1 * h, .86 + .1 * h, .8 + .16 * h], win: [99, Math.log10(2 * r / DIVE.air)] });
    } }
    yield;
    // the river: a ribbon of its true width, 12 m over the ground
    const R = PL.danube().filter(p => Math.hypot(p[0], p[1]) < 2.2e4), W = new StMesh(), id = [];
    R.forEach((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], t = stUnit([b[0] - a[0], b[1] - a[1], 0]); for (const s of [-1, 1]) id.push(W.v(at(p[0] - t[1] * s * p[2], p[1] + t[0] * s * p[2], 12), [0, 1, 0], { col: ST_C.water.map(x => x * 1.3), rough: .3 })); });
    for (let i = 0; i < R.length - 1; i++) { W.t(id[2 * i], id[2 * i + 1], id[2 * i + 3]); W.t(id[2 * i], id[2 * i + 3], id[2 * i + 2]); }
    const water = W.geo(); yield;
    const land = stLand('city', stRing(4e3), stRing(6e4), stHand('park', stRing(4e3)), .7, { pull: true, from: stHand('city', stRing(6e4)) }); yield;
    return [
      land,
      { name: 'river', size: 350 / U, levels: [{ px: 8, geo: water }], mat: (l, geo) => D3.mat('dry', { geo, pull: true, gloss: true, side: THREE.DoubleSide }), share: .05 },
      { name: 'blocks', size: 84 / U, levels: [{ px: 8, geo: stCrowd(box, list) }], mat: (l, geo) => D3.mat('dry', { geo, crowd: true, pull: true, uniforms: { uGround: { value: new THREE.Vector4(...ST_C.town, 1) } } }), share: .25, over: 1.4 },
    ];
  } });
};
