// The heart: The living muscle's beating heart (packages/muscle: its heart.js with the net of its cells, its head.js with the motor protein) as one unbroken way, and ours between them: the inside of a heart cell
// and the threads of one rod (sets/flesh*.js, ht_*.js; notes/ht_*.md). Its files as they are; ours are read from our own folder (sets/flesh_file.js).
export default {
  organ: 'heart', giver: 'muscle',
  files: ['own:fleshdata', 'own:flesh', 'own:flesh_file', 'own:flesh_cell', 'own:flesh_rods', 'heart', 'own:ht_net', 'own:ht_pit', 'own:ht_chest', 'own:ht_skin', 'own:ht_wall', 'own:ht_cell', 'own:ht_rods', 'head', 'own:ht_motor', 'own:net_heart'],
  data: ['heart', 'head'], allow: ['k', 'j'],     // (k, j: loops' own numbers in head.js, which the build's reader takes for names from outside)
  // (what lies round the heart is made a little at a time like the wall itself, not in one go of 37 ms on a Quest 3)
  cuts: { 'own:ht_chest': ['chest'] },
  edits: [
    ['own:ht_wall', 'const chest = HT.chest(set, L.g);', 'const chest = yield* HT.chest.bits(set, L.g);'],
    // (its normals as computeVertexNormals makes them, two thousand triangles a turn)
    ['own:ht_chest', 'g.setIndex(I); g.computeVertexNormals();', `g.setIndex(I); const W = new Float32Array(P.length);
  for (let from = 0; from < I.length; from += 6000) {
    for (let i = from; i < Math.min(I.length, from + 6000); i += 3) { const a = 3 * I[i], b = 3 * I[i + 1], c = 3 * I[i + 2], ux = P[c] - P[b], uy = P[c + 1] - P[b + 1], uz = P[c + 2] - P[b + 2], vx = P[a] - P[b], vy = P[a + 1] - P[b + 1], vz = P[a + 2] - P[b + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { W[q] += x; W[q + 1] += y; W[q + 2] += z; } }
  }
  for (let i = 0; i < W.length; i += 3) { const l = Math.hypot(W[i], W[i + 1], W[i + 2]) || 1; W[i] /= l; W[i + 1] /= l; W[i + 2] /= l; } g.setAttribute('normal', new THREE.BufferAttribute(W, 3));`],
    // (its cells stand in the round from half a millimetre on, not only from a third: a picture is flat in a headset)
    ['heart', 'const NEAR = 0.79', 'const NEAR = 0.66'],
    // (its round windows into the engine never open here: their rope's picture, and with it the arm's file of 0.8 MB, stays away)
    ['heart', '{ value: SETS.sarco.rope() }', '{ value: null }'],
    ['heart', "MODELS.twin ? 'heart' : 'heart sarco'", "'heart'"],
    // (none of its points of light, 80,000 places to work out: ht_motor shows the one motor)
    ['head', "!!made('lights', litJob, Math.max(4, ms || 8)) && ", ''],
    // (our motor's two threads run on past the edges of the view: five lengths of each in place of three)
    ['head', 'i = c0 - 14 * L0; i < c0 + 14 + 14 * L0', 'i = c0 - 28 * L0; i < c0 + 14 + 28 * L0'],
    ['head', 'fine && Math.abs(n) < 2) for (let j', 'fine && Math.abs(n) < 3) for (let j'],
    ['head', "rigid('back', 1, 9, PT", "rigid('back', 1, 14, PT"],
    // (the two marks: both stand there from the start, a swing apart, thicker, and an arrow grows from the one to the other as the thread is pulled)
    ['head', 'TICK = [4.6, 6.8]', 'TICK = [4.5, 8.3]'],
    ['head', 'NLINE, { minPx: .9, maxPx: 5,', 'NLINE, { minPx: 1.8, maxPx: 9,'],
    ['head', "wide = s01(3 * mark - 1.4) * m * step(.5, .9, s), y = TICK[1] - .55;", "wide = m * step(.04, .22, s), y = TICK[1] - 1.5;"],
    ['head', 'line(0, x0, TICK[0], x0, TICK[1], .16, .85 * m); line(1, far, TICK[0], far, TICK[1], .16, m * step(.02, .2, s)); line(2, x0 + .3, y, lerp(x0 + .3, far - .3, s01(wide * 1.2)), y, .11, wide); line(3, far - .3, y, far - 1.0, y + .5, .11, wide * step(.7, 1, wide)); line(4, far - .3, y, far - 1.0, y - .5, .11, wide * step(.7, 1, wide));',
      'line(0, x0, TICK[0], x0, TICK[1], .30, m); line(1, x0 + SWING, TICK[0], x0 + SWING, TICK[1], .30, m * (.42 + .58 * step(.80, 1, s))); { const e = Math.max(far, x0 + 1.4) - .35; line(2, x0 + .4, y, e, y, .24, wide); line(3, e, y, e - 1.0, y + .75, .24, wide); line(4, e, y, e - 1.0, y - .75, .24, wide); }'],
    // (what the motor holds stays a thing: less glow in it and on it)
    ['head', 'vHot = 0.30 * uHold.y', 'vHot = 0.04 * uHold.y'],
    ['head', '4.6 * grip, 2.7 * grip, 1.4 * grip', '1.5 * grip, .85 * grip, .45 * grip'],
  ],
  sets: {
    ht_wall: { lw: [-1.02, -1.2, -5.85, -6.0] },
    ht_cell: { lw: [-3.83, -3.95, -6.85, -7.05] },
    ht_rods: { lw: [-5.5, -5.75, -99, -100] },
    ht_motor: { lw: [-7.02, -7.07, -99, -100] },
    net_small: { lw: [-5.55, -5.75, -7.45, -7.6], net: true },
  },
  // (their long preparations are gone through in a Worker beside the picture: MODELS.away in heart.js and head.js)
  twin: ['ht_wall', 'ht_cell', 'ht_rods', 'ht_motor'],
};
