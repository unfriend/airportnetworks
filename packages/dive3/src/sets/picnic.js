// All the way in 3, picnic (S3): the lawn round the blanket, out to 42 m, and what grows there: tufts, patches of single blades, high grass, daisies.
// From data/park.bin too, with sets/park.js's means (parkSet); the blanket and who lies on it are the body's. It stays, ever softer, until the
// belly's skin is the horizon (PARK_OUT, sets/park.js).
SETS.picnic = function (K) {
  const GONE = PARK_OUT, HAND = 1.8, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return parkSet(K, 'picnic', { far: 'P2', drawn: Z => Z <= HAND && Z > parkOut(), files: ['park', 'blanket'], steps: add => [
    () => { const geo = FORMS.geo('park.lawn'); add({ name: 'ground', geo, even: true, mat: parkLawn(geo, 'P2', 88, 1), from: HAND, to: GONE, melt: Z => [HAND - Z, -Infinity], share: Z => .75 - .25 * sm(0, -1, Z) }); },
    function* () {   // (all of it is born copy by copy, and nothing before it is about a pixel wide)
      for (const [n, sway, share, from] of [['tall', .035, .05, 1.62], ['blades', .008, .06, .95], ['sheaf', .005, .10, .46], ['daisy', .004, .01, .8], ['clump', .012, .05, 1.5]]) { const geo = yield* parkCopies('park.grow.' + n, 'park.' + n, 0); add({ name: n, geo, crowd: true, mat: parkGreen(geo, [sway, sway * .4, 9, 0]), from, to: GONE, share: Z => share * sm(1, 0, Z), over: 1.3 }); } },
  ] });
};
