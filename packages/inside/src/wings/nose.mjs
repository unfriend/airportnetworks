// The nose: the flu story's levels (packages/infection), from the cut head to the soft palate, one cell of its carpet, and there to a virus at its door or into its nucleus. Its files as they are; what
// differs is said here: each level's widths, and which moment of that story it stands still at (its marks: packages/infection/src/sets/way.js). The hairs go on beating.
export default {
  organ: 'nose', giver: 'infection',
  files: ['way', 'world', 'data', 'head', 'carpet', 'virus', 'cell', 'core', 'own:net_nose'],
  edits: [
    // (the numbers of the outbreak are not told here: the colours alone, and no map of airports)
    ['data', "const { NET, A } = AIRNET, ORD = A('ORD'), VIE = A('VIE');", 'const NET = { N: 0, E: 0 }, ORD = 0, VIE = 0;'],
    ['data', 'EPI.run(ORD, { days: 120 })', 'null'], ['data', 'EPI.run(ORD, { days: 160, cut: .9 })', 'null'], ['data', 'const r = outbreak(), fit = EPI.fit(r), c = fewer();', 'const r = { at: [0] }, fit = { km: 0, d: 0 }, c = r;'],
    // (its nucleus gives way to the set core's own as in that story's gate, whenever we come)
    ['cell', 'const own = at < MARK.gate - 13.4 ? 1 : sm(MARK.out, MARK.out + 2, at);', 'const own = 0;'],
  ],
  sets: {
    head: { lw: [-.45, -.7, -3.2, -3.7], at: 150 },
    carpet: { lw: [-2.2, -2.6, -12, -12], at: 160 },
    cell: { lw: [-4.6, -4.7, -12, -12], at: 203 },
    virus: { lw: [-5.72, -5.95, -12, -12], at: 202.95, fork: 'virus' },
    core: { lw: [-5.4, -5.6, -12, -12], at: 299.54, fork: 'nucleus' },
    net_map: { lw: [-4.3, -4.55, -5.75, -5.95], at: 203 },
  },
  site: 'WORLD.SITE',
  params(S, V, k) {
    if (k === 'net_map') { Object.assign(S, V.nets); return; }
    const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    // the head opens by the place alone, so it shuts again on the way out; the air streams in at every stop, the virus is caught only on its own way
    if (k === 'head') { S.head_open = sm((-.62 - V.lw) / .34); S.head_air = 1; S.head_catch = 0; }
  },
};
