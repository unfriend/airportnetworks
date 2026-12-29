// The heart: The living muscle's beating heart (packages/muscle: its heart.js with the net of its cells, its head.js with the motor protein) as one unbroken way, and ours between them: the inside of a heart cell
// and the threads of one rod (sets/flesh*.js, ht_*.js; notes/ht_*.md). Its files as they are; ours are read from our own folder (sets/flesh_file.js).
export default {
  organ: 'heart', giver: 'muscle',
  files: ['own:fleshdata', 'own:flesh', 'own:flesh_file', 'own:flesh_unit', 'own:flesh_cell', 'own:flesh_near', 'own:flesh_rods', 'heart', 'own:ht_net', 'own:ht_pit', 'own:ht_chest', 'own:ht_skin', 'own:ht_wall', 'own:ht_cell', 'own:ht_rods', 'head', 'own:ht_motor', 'own:net_heart'],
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
    // (our motor's thread runs on past the edges of the view: five lengths of it in place of three)
    ['head', 'i = c0 - 14 * L0; i < c0 + 14 + 14 * L0', 'i = c0 - 28 * L0; i < c0 + 14 + 28 * L0'],
    // (one pull, again and again: the middle one of the giver's three; as the muscle eases the thread slides back, and the motor takes hold of the same bead: flesh.js)
    ['head', 'const slid = turns => { const m = Math.floor(turns / 3), c = turns - 3 * m; return PER * m + SWING * (spring((c - .25) / .3) + spring((c - 1.25) / .3) + spring((c - 2.25) / .3)) + REST * step(2.55, 2.97, c); };', 'const slid = turns => SWING + FLESH.slide(turns);'],
    ['head', 'next = last ? -13 * (m + 1) + 13 * w : site - 2, idle', 'next = site, idle'],
    // (the two marks, a pull apart, and the line between them with its two points: they stand still from the first to the last; what moves is the motor and the bead)
    ['head', 'const MARK = 1, TICK = [4.6, 6.8]', 'const MARK = 0, TICK = [2.4, 7.4]'],
    ['head', 'NLINE, { minPx: .9, maxPx: 5,', 'NLINE, { minPx: 1.6, maxPx: 8,'],
    ['head', 'const p = state.p, s = spring((p - .25) / .3), m = mark * hold * (1 - step(.80, .95, p)), x0 = state.x - SWING * s + RISE * (state.site + MARK), far = x0 + SWING * s, wide = s01(3 * mark - 1.4) * m * step(.5, .9, s), y = TICK[1] - .55; lines.visible = m > .003; if (m <= .003) return 0;', 'const m = mark, x0 = 2 * RISE + RISE * (MARK - 2), y = TICK[1] - 1.1, e = x0 + SWING - .25; lines.visible = m > .003; if (m <= .003) return 0;'],
    ['head', 'line(0, x0, TICK[0], x0, TICK[1], .16, .85 * m); line(1, far, TICK[0], far, TICK[1], .16, m * step(.02, .2, s)); line(2, x0 + .3, y, lerp(x0 + .3, far - .3, s01(wide * 1.2)), y, .11, wide); line(3, far - .3, y, far - 1.0, y + .5, .11, wide * step(.7, 1, wide)); line(4, far - .3, y, far - 1.0, y - .5, .11, wide * step(.7, 1, wide));', 'line(0, x0, TICK[0], x0, TICK[1], .22, m); line(1, x0 + SWING, TICK[0], x0 + SWING, TICK[1], .22, m); line(2, x0 + .25, y, e, y, .18, .9 * m); line(3, e, y, e - .9, y + .6, .18, .9 * m); line(4, e, y, e - .9, y - .6, .18, .9 * m);'],
    // (the thread's own two strands of beads, a little apart in tone; the cords round it are seen beside them)
    ['head', "ALONE = ['#8fb0d0', '#5583b4']", "ALONE = ['#a9c1e2', '#7d9dca']"],
    ['head', 'p.yz *= 1.0 - 0.55 * uTone.w; ', ''],
    // (and they stand on it at any width, five lengths of them: they are what lets a motor take hold, or not)
    ['head', 'for (let k = -L0; k <= L0; k++) for (let j = 0; j < 2; j++)', 'for (let k = -2 * L0; k <= 2 * L0; k++) for (let j = 0; j < 2; j++)'],
    ['head', 'upto(cordA, solo > .99 ? 0 : ca); upto(cordB, solo > .99 ? 0 : cb);', 'upto(cordA, ca); upto(cordB, cb);'],
    // (what the motor holds stays a thing: less glow in it and on it)
    ['head', 'vHot = 0.30 * uHold.y', 'vHot = 0.04 * uHold.y'],
    ['head', '4.6 * grip, 2.7 * grip, 1.4 * grip', '1.5 * grip, .85 * grip, .45 * grip'],
  ],
  sets: {
    ht_wall: { lw: [-1.02, -1.2, -5.85, -6.0] },
    ht_cell: { lw: [-3.83, -3.95, -6.85, -7.05] },
    ht_rods: { lw: [-5.3, -5.5, -99, -100] },
    ht_motor: { lw: [-6.72, -6.74, -99, -100] },
    net_small: { lw: [-5.55, -5.75, -7.45, -7.6], net: true },
  },
  // (their long preparations are gone through in a Worker beside the picture: MODELS.away in heart.js and head.js)
  twin: ['ht_wall', 'ht_cell', 'ht_rods', 'ht_motor'],
};
