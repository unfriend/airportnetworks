// All the way in 3, picnic (S3): the lawn round the blanket, out to 30 m, and what grows at the blanket's edge: tufts of blades, grass, clover, daisies.
// From data/park.bin too, with sets/park.js's means (parkSet); the blanket and who lies on it are the body's. It goes when the air closes over
// the wool: whatever stands here is behind the person by then.
SETS.picnic = function (K) {
  const GONE = -1.2, HAND = 1.5, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return parkSet(K, 'picnic', { far: 'P2', drawn: Z => Z <= HAND && Z > GONE, files: ['park', 'blanket'], steps: add => [
    () => { const geo = FORMS.geo('park.lawn'); add({ name: 'ground', geo, mat: parkLawn(geo, 'P2', 64, 1), from: HAND, to: GONE, share: Z => .75 - .25 * sm(0, -1, Z) }); },
    () => { for (const [n, sway, share] of [['tuft', .004, .03], ['grass', .006, .16], ['daisy', .004, .01]]) { const geo = parkCopies('park.grow.' + n, 'park.' + n, 0); add({ name: n, geo, mat: parkGreen(geo, [sway, sway * .4, 9, 0]), to: GONE, share: Z => share * sm(1, 0, Z), over: 1.3 }); } },
  ] });
};
