// All the way in 3, region: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S1's own
// file takes its place at this path. The ground from 60 km to 2,500 km about Vienna, flat colour, with PL.ground's heights.
SETS.region = function (K) {
  return stStand(K, 'region', { files: ['earth'], far: 'E1', rings: () => [null, stRing(2.5e6)], *parts() { return [yield* stLanding('region', stRing(6e4), stRing(2.5e6), stHand('city', stRing(6e4)), .7, { pull: true })]; } });
};
