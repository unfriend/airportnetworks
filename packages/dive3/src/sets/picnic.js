// All the way in 3, picnic (S3): the lawn round the blanket, out to 30 m, and what grows there: tufts, patches of single blades, high grass, daisies.
// From data/park.bin too, with sets/park.js's means (parkSet); the blanket and who lies on it are the body's. It goes at Z -.7: from there on the
// blanket, the person or the air hides all of it, whichever way you look.
SETS.picnic = function (K) {
  const GONE = -.7, HAND = 1.5, soon = D3.meltW || (() => 0), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return parkSet(K, 'picnic', { far: 'P2', drawn: Z => Z <= HAND && Z > GONE, files: ['park', 'blanket'], steps: add => [
    () => { const geo = FORMS.geo('park.lawn'); add({ name: 'ground', geo, mat: parkLawn(geo, 'P2', 64, 1), from: HAND, to: GONE, melt: Z => [HAND - Z, GONE + soon(GONE) - Z], share: Z => .75 - .25 * sm(0, -1, Z) }); },
    function* () {   // (all of it is born copy by copy)
      for (const [n, sway, share, from] of [['tall', .035, .05, 1.62], ['blades', .008, .06, 1.2], ['sheaf', .005, .10, .9], ['daisy', .004, .01, 1.2]]) { const geo = yield* parkCopies('park.grow.' + n, 'park.' + n, 0); add({ name: n, geo, crowd: true, mat: parkGreen(geo, [sway, sway * .4, 9, 0]), from, to: GONE, share: Z => share * sm(1, 0, Z), over: 1.3 }); } },
  ] });
};
