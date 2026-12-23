// All the way in 3, picnic (S3): the lawn round the blanket, out to 30 m, and what grows at the blanket's edge: tufts of blades, grass, clover, daisies.
// From data/park.bin too, with sets/park.js's means (parkSet); the blanket and who lies on it are the body's. It stays, ever softer, until the
// belly's skin is the horizon (PARK_OUT, sets/park.js).
SETS.picnic = function (K) {
  const GONE = PARK_OUT, HAND = 1.5, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return parkSet(K, 'picnic', { far: 'P2', drawn: Z => Z <= HAND && Z > GONE, files: ['park', 'blanket'], steps: add => [
    () => { const geo = FORMS.geo('park.lawn'); add({ name: 'ground', geo, mat: parkLawn(geo, 'P2', 64, 1), from: HAND, to: GONE, share: Z => .75 - .25 * sm(0, -1, Z) }); },
    function* () {   // (a clump over 9 m off has half its cards: they stood in the far lawn as dark spots; no daisy beyond 4.5 m)
      for (const [n, sway, share, some, part] of [['tuft', .004, .03], ['grass', .006, .12, [0, 9]], ['grass', .006, .04, [9, 99], .5], ['daisy', .004, .01, [0, 4.5]]]) { const geo = yield* parkCopies('park.grow.' + n, 'park.' + n, 0, some, part); add({ name: n, geo, mat: parkGreen(geo, [sway, sway * .4, 9, 0]), from: { tuft: .88, daisy: .75 }[n], to: some && some[0] ? -.98 : GONE, born: Z => (some && some[0] ? 1 - sm(-.7, -.98, Z) : 1), share: Z => share * sm(1, 0, Z), over: 1.3 }); yield; } },
  ] });
};
