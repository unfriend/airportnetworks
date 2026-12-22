// All the way in 3, park: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S3's own
// file takes its place at this path. The ground from 400 m to 4 km, trees as balls on posts with the lane kept empty, the wheel as a ring on four legs.
SETS.park = function (K) {
  return stStand(K, 'park', { files: ['park'], far: 'P1', rings: () => [null, stRing(4e3)], *parts(F, L) {
    const U = Math.pow(10, L) / 2, y0 = stFoot() / U, f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]), at = (e, n, h = 0) => [(e - f[0]) / U, y0 + h / U, (-n - f[2]) / U];
    const tree = new StMesh().ball([0, 7.2 / U, 0], [5 / U, 5.4 / U, 5 / U], 4, 7, { col: d => stLerp([.03, .075, .02], [.10, .20, .05], .5 + .5 * d[1]), rough: .9 }).prism([[-.4, -.4], [.4, -.4], [.4, .4], [-.4, .4]].map(q => q.map(v => v / U)), 0, 4 / U, { col: [.10, .07, .05] }).geo(), list = [];
    const M = PL.meadow, put = (e, n, s) => { const d = Math.hypot(e, n), h = stHash(e, n); if (PL.lane(e, n) < 12 * s || d < 14) return; list.push({ p: at(e, n), s, q: stYaw(6.28 * h), tint: [.85 + .15 * h, .9 + .1 * stHash(n, e), .8], win: [99, Math.log10(2 * d / DIVE.air)] }); };
    put(PL.solitary[0], PL.solitary[1], 1.1);
    yield; for (let j = -22; j <= 22; j++) for (let i = -22; i <= 22; i++) {
      if (i === -22 && j % 4 === 0) yield;
      const e = i * 44 + 22 * (stHash(i, j) - .5), n = j * 44 + 22 * (stHash(j, i + 9) - .5), r = Math.hypot(e, n);
      if (r > 960 || Math.hypot(e - M.at[0], n - M.at[1]) < M.r || Math.hypot(e - 86, n - 122) < 45 || stHash(i + 3, j) < .45) continue;
      put(e, n, .75 + .6 * stHash(i, j + 5));
    }
    // the wheel: the rim's middle 34.4 m up, its radius 30.4 (both from the height in FACTS), its axle at bearing 215
    const H = ZF('wheel_h'), R = .47 * H, w = geoLocal(...PL.geo.wheel), s = geoLocal(...PL.geo.spot), we = (w[0] - s[0]) * 1e3, wn = (w[1] - s[1]) * 1e3, b = PL.geo.wheelAxle * Math.PI / 180, ax = [Math.sin(b), Math.cos(b)], al = [ax[1], -ax[0]], red = [.45, .07, .05], grey = [.30, .30, .32];
    const on = (a, r, d) => at(we + al[0] * r * Math.cos(a) + ax[0] * d, wn + al[1] * r * Math.cos(a) + ax[1] * d, H - R + r * Math.sin(a));
    // three of it, so that no tube is thinner than two pixels: thinner ones showed as a ring of dots on the Quest 3 (rim: its radius in metres)
    const wheel = function* (rim, near) {
      const W = new StMesh(), leg = Math.max(.9, .8 * rim), turn = k => k * 2 * Math.PI;
      for (const d of near ? [-2.6, 2.6] : [0]) { yield; W.tube(Array.from({ length: near ? 49 : 25 }, (_, i) => on(turn(i / (near ? 48 : 24)), R, d)), rim / U, 5, { col: grey }); }
      if (near) for (let i = 0; i < 15; i++) { yield; W.ball(on(turn(i / 15), R, 0), 2.4 / U, 4, 6, { col: red }); W.tube([on(0, 0, 0), on(turn(i / 15), R, 0)], .4 / U, 3, { col: grey }); }
      for (const d of near ? [-1, 1] : [0]) for (const e of [-1, 1]) W.tube([on(0, 0, 0), at(we + al[0] * 17 * e + ax[0] * 9 * d, wn + al[1] * 17 * e + ax[1] * 9 * d)], leg / U, 5, { col: grey });
      yield; return yield* W.geoing();
    };
    yield; const wheels = [yield* wheel(.8, true), yield* wheel(2.4), yield* wheel(5)], trees = yield* stCrowding(tree, list); yield;
    return [
      yield* stLanding('park', stRing(400), stRing(4e3), stHand('picnic', stRing(400)), .7, { pull: true, from: stHand('park', stRing(4e3)), to: .3 }),
      { name: 'wheel', size: H / U, at: at(we, wn, H / 2), levels: [{ px: 80, geo: wheels[0] }, { px: 26, geo: wheels[1] }, { px: 8, geo: wheels[2] }], mat: (l, geo) => D3.mat('dry', { geo, pull: true }), share: .02, to: -.7 },
      { name: 'trees', size: 11 / U, levels: [{ px: 8, geo: trees }], mat: (l, geo) => D3.mat('leaf', { geo, crowd: true, pull: true }), share: .3, over: 1.3, to: -.7 },
    ];
  } });
};
