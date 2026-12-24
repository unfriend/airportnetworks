// What the story counts from the study's numbers (packages/ovary: OVARY_DATA and OVARY_TREND, taken by the build as they are), so that no
// number is typed into the text, and the few things every scene shares: the kinds' colors, the 20 age groups, the share of the store left.
//   facts        the numbers the panel quotes        kinds[]   { key, name, col } in the order of the study's table, the cysts last
//   groups[]     the people's ring: { n, from, to } a bar of the study's age histogram each (21 to 70, 2.45 years wide)
//   count(kind, method, age)   objects in a slice on the study's fitted line ('rf', 'seg'), as the old story rounds them
//   level(kind, age)           how much of a kind there is, 1 at 21 (both readers' lines, averaged)
//   store        { birth, puberty, menopause }: the share of the resting follicles left (textbook: middle of each range over the middle at birth)
//   place        where two scenes meet, in the units they share: { ripe: the ripe follicle in the ovary [x, y, z, r], hill: the ripe one's egg [x, y, z, its shell's r, its cloud's r], egg: the first egg's light,
//                view: the camera's six numbers where one scene hands over to the other: whole (egg to organ), ripe (organ to room), fringe (room to organ), one (page to grove and back),
//                square: the one square of the page that goes into the forest: its middle in the page's window [x, y, side] and in the set [x, y, z, side], and where it stands in a headset (engine/e5_xr.js) }
const OVARY3D_DATA = (() => {
  const D = OVARY_DATA, T = OVARY_TREND, KEYS = ['vessel', 'macrophage', 'albicans', 'follicle'], k = T.kind, H = D.hist, B = D.background;
  // (red walls, blue-green, ivory, gold, pale blue: told apart in red-green blindness too, by their lightness)
  const COL = { vessel: '#d9574a', macrophage: '#5fb7a6', albicans: '#efe6d2', follicle: '#f0b44c', cyst: '#8fb4dc' };
  const zero = ['rf', 'seg'].map(m => D.trends.follicle[m].zero.at(-1)), mid = r => (Array.isArray(r) ? (r[0] + r[1]) / 2 : r);
  const facts = {
    donors: D.facts.donors, age0: D.facts.ages[0], age1: D.facts.ages[1],
    over40: H.counts.reduce((s, n, i) => s + (H.from + i * H.width >= 40 ? n : 0), 0),   // (the bars that start after 40)
    marked: KEYS.reduce((s, q) => s + k(q).annotated, 0), none60: Math.round(zero.reduce((s, x) => s + x, 0) / zero.length * 20) * 5,
  };
  const count = (q, m, age) => { const c = Math.max(0, T.line(q, m, age)); return c < 99.5 ? Math.round(c) : Math.round(c / 10) * 10; };
  return {
    KEYS, facts, count, level: T.level, col: COL,
    kinds: D.kinds.map(x => ({ key: x.key, name: x.name, plural: x.plural, col: COL[x.key] })),
    groups: H.counts.map((n, i) => ({ n, from: H.from + i * H.width, to: H.from + (i + 1) * H.width })),
    store: { birth: 1, puberty: mid(B.atPuberty) / mid(B.atBirth), menopause: B.atMenopause / mid(B.atBirth) },
    place: { lamp: [-.10, -.16, 1.0], ripe: [.665, -.195, -.03, .5], egg: [.44, -.10, .33], hill: [.4317, -.3314, -.2149, .0122, .05], view: { whole: [-10, 8, 4.6, .16, .30, 0], ripe: [8, 6, 1.9, .665, -.195, 0], fringe: [16, 6, 2.2, 1.22, .12, .1], one: [0, -.5, 1.75, 0, .13, 1.55] },
      xr: { at: [.52, -.08, -1.65], big: 2.6, most: 1.0 },   // (where and how large a scene stands in a headset unless its set says otherwise, so the egg; the ovary stands in the same place: engine/e5_xr.js)
      night: .42,   // (how dark the wood is, against the light it was painted in: sets/place.js and sets/grove.js)
      square: { win: [.335, .545, .40], at: [0, .13, 1.55, .275], xr: { at: [.17, -.06, -1], big: 2.2, most: 1.35 } } },
  };
})();
if (typeof module !== 'undefined') module.exports = { OVARY3D_DATA };
