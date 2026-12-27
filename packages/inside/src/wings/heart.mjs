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
    // (what the motor holds stays a thing: less glow in it and on it)
    ['head', 'vHot = 0.30 * uHold.y', 'vHot = 0.04 * uHold.y'],
    ['head', '4.6 * grip, 2.7 * grip, 1.4 * grip', '1.5 * grip, .85 * grip, .45 * grip'],
  ],
  sets: {
    ht_wall: { lw: [-1.02, -1.2, -5.85, -6.0] },
    ht_cell: { lw: [-3.5, -3.65, -6.85, -7.05] },
    ht_rods: { lw: [-5.5, -5.75, -99, -100] },
    ht_motor: { lw: [-7.02, -7.07, -99, -100] },
    net_small: { lw: [-5.55, -5.75, -7.45, -7.6], net: true },
  },
  // (their long preparations are gone through in a Worker beside the picture: MODELS.away in heart.js and head.js)
  twin: ['ht_wall', 'ht_cell', 'ht_rods', 'ht_motor'],
};
