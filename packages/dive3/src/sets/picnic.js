// All the way in 3, picnic: a stand-in (src/SPEC.md, "The stand-ins"), in the set contract, until the scene builder S3's own
// file takes its place at this path. The meadow from the spot out to 400 m, nothing on it (the blanket and the person are the body's).
SETS.picnic = function (K) {
  return stStand(K, 'picnic', { files: ['park'], far: 'P2', rings: () => [null, stRing(400)], *parts() { return [yield* stLanding('picnic', null, stRing(400), null, .7, { pull: true, from: stHand('picnic', stRing(400)), to: -1.2 })]; } });
};
