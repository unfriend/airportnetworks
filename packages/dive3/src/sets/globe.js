// All the way in 3, globe: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S1's own
// file takes its place at this path. The Earth as a grid about Vienna, land and sea from geodata.js, with a thin air round it.
SETS.globe = function (K) {
  const kr = stRing(2.5e6), kPole = stRing(Math.PI * ST_RE()) + 1;
  return stStand(K, 'globe', { files: ['earth'], reach: 1.025, rings: () => [kr, kPole], *parts(F) {
    const air = yield* new StMesh().balling([-F[0], -F[1], -F[2]], 1.02, 24, 48, { col: D3.lin('#9cc8ff'), thick: .02 }); yield; const airG = yield* air.geoing(), land = yield* stLanding('globe', kr, kPole, 99, Z => Math.min(.7, .35 * Math.pow(10, 7.1 - Z) ** 2), { pull: true });
    return [
      land,
      { name: 'air', size: 2, at: [-F[0], -F[1], -F[2]], levels: [{ px: 8, geo: airG }], mat: (l, geo) => D3.mat('glass', { geo, pull: true }), to: 5.9, share: .15, order: 20, born: false,
        // (it sinks under the ground as we come near, so it never goes at once)
        set(Z, u, o) { const k = .03 * stSm(6.9, 5.95, Z); o.scale.setScalar(1 - k); o.position.set(-F[0] * k, -F[1] * k, -F[2] * k); } },
    ];
  } });
};
