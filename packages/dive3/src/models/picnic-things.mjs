// The picnic (S4), data/blanket.bin: the wool with its fringe (blanket.cloth), and what stands on it (blanket.things: basket,
// shoes, book, apples). Both are made in the body level's own units about the focus, so that they lie where the story
// draws them and no turn or scale is needed there. The person presses the wool: the real one from data/person.bin once it is
// there, a figure of tubes until then (picnic-place.mjs), which is why that file stands in `uses`.
// The forms are our own, drawn from the everyday things; the sizes are those of docs/history/all-the-way-in-3/03-body.md, 3.6.
import { GROUND, AT, UNIT, TOP, person, ground, cloth, placed, toUnits } from './picnic-place.mjs';
import { fineCloth, worth, fringe, lightMap, woolAt, outline, MEAN, REPEAT } from './picnic-cloth.mjs';
import { basket } from './picnic-basket.mjs';
import { shoe, book, apple } from './picnic-bits.mjs';

// a thing set down on the wool: tilted (its own axes, degrees), turned about the upright, let down until it stands
export const set = (F, m, { p, turn }, z, o = {}) => {
  const D = F.D2R, q = F.quatMul(F.quatAxis([0, 0, 1], turn * D), F.quatMul(F.quatAxis([1, 0, 0], (o.tilt || 0) * D), F.quatAxis([0, 1, 0], (o.roll || 0) * D))), r = v => F.quatRot(q, v); let low = 1e9; for (let i = 0; i < m.pos.length; i += 3) low = Math.min(low, r([m.pos[i], m.pos[i + 1], m.pos[i + 2]])[2]);
  return placed(m, v => { const w = r(v); return [w[0] + p[0], w[1] + p[1], w[2] - low + z]; }, r, 1);
};
export function things(F, c, detail = 0) {
  const z = (k, d = 0) => TOP + c.g.high(...AT[k].p) - d, list = {};
  list.basket = set(F, basket(F, detail), AT.basket, z('basket', 1.5));
  list.shoe = set(F, shoe(F, 1, detail), AT.shoe, z('shoe', 1));
  list.shoeSide = set(F, shoe(F, -1, detail), AT.shoeSide, z('shoeSide', 1.5), { roll: 97 });
  list.book = set(F, book(F, detail), AT.book, z('book', 1));
  list.apple = set(F, apple(F, 1, detail), AT.apple, z('apple', 2), { tilt: 24, roll: 12 });
  { const t = AT.basket.turn * F.D2R, a = 98, b = -14; list.apple2 = set(F, apple(F, 2, detail, 3), { p: [AT.basket.p[0] + a * Math.cos(t) - b * Math.sin(t), AT.basket.p[1] + a * Math.sin(t) + b * Math.cos(t)], turn: 200 }, z('basket') + 128, { tilt: -18, roll: 8 }); }
  return list;
}
const SUN = [-Math.cos(32 * Math.PI / 180) * Math.SQRT1_2, Math.cos(32 * Math.PI / 180) * Math.SQRT1_2, Math.sin(32 * Math.PI / 180)];   // the park's sun (F.D3_SUN) in P

export default {
  file: 'blanket', unit: UNIT / 1000, uses: ['../sets/places.js', '../../data/person.bin'],
  models: {
    'blanket.cloth': {
      mat: { family: 'dry' }, close: { px: 1500, seat: 1.5, Z: 0 }, facets: 41,
      levels: [{ tris: 6745, px: 650 }, { tris: 2300, px: 270 }, { tris: 800, px: 60 }, { tris: 240, px: 12 }],
      seen: ['a thick edge with a rolled hem', 'the corner turned over on a round roll, its reverse lighter', 'a twisted fringe on both short sides that turns with the corner', 'long folds that start at the body and run to the rim', 'the wool pressed where somebody lies', 'a tartan that bends with the cloth'],
      build(F) {
        const c = cloth(F), fine = fineCloth(F, c), w = worth(c), W = F.levels(fine, [{ tris: 3144, px: 4 }, { tris: 1580, px: 3 }, { tris: 740, px: 2 }, { tris: 240, px: 1 }], { weight: w, morph: false }), T = Object.values(things(F, c, 0));
        // (from far off: the folds nearly laid flat, and as bright as the tartan is from nearer: worked out from pictures of both levels)
        const far = m => { for (let j = 2; j < m.pos.length; j += 3) m.pos[j] = TOP + 6 + 0.25 * (m.pos[j] - TOP - 6); for (let j = 0; j < m.nrm.length; j += 3) { const n = F.norm([0.25 * m.nrm[j], 0.25 * m.nrm[j + 1], Math.max(0.2, m.nrm[j + 2])]); m.nrm.set(n, j); } return F.paint(m, () => ({ col: MEAN.map(v => 1.1 * v) })); };
        const all = F.bvh([c.g.body, F.picked(fine, fine.idx), ...T]), L = W.map((m, i) => { const q = i < 3 ? F.merge([m, fringe(F, c, i)]) : far(m); F.light(q, { bvh: all, reach: 260, rays: 64, ground: GROUND, sun: SUN, even: 0 }); if (i === 3) for (let j = 0; j < q.ao.length; j++) { q.ao[j] = Math.max(q.ao[j], 0.8); q.sun[j] = Math.max(q.sun[j], 0.72); } return placed(q); });
        const P = outline(c).map(p => { const q = toUnits(p).map(v => v * UNIT / 1000), f = toUnits([p[0], p[1], GROUND]).map(v => v * UNIT / 1000); return [q[0], -q[2], q[1] - f[1]].map(v => +v.toFixed(4)); });
        return { mesh: L, maps: { ...Object.fromEntries([0, 1, 2, 3].map(k => ['blanket.wool' + (k ? '.' + k : ''), F.image(512 >> k, 512 >> k, woolAt(k))])), 'blanket.light': { col: lightMap(F, c, all), q: 0.9 } }, anchors: { 'blanket.edge': { head: 315, size: [2, 1.6], fringe: 0.06, from: 'focus', outline: P } } };
      },
    },
    'blanket.things': {
      mat: { family: 'gloss', grain: true, uniforms: { uGrainK: { value: 46 } } }, close: { px: 1000, seat: 1.5, Z: 0 }, facets: 56,
      levels: [{ tris: 7900, px: 260 }, { tris: 1950, px: 130 }, { tris: 310, px: 17 }],
      seen: ['uprights and weavers that go before and behind', 'a plaited rim, a wrapped hoop, two lids on a bar, one open', 'a cloth that lines it and hangs over with a corner', 'two canvas shoes, one on its side, with laces and an opening', 'an open book on its back: two curved blocks of pages, a cover that stands out under them, a leaf on its way over', 'two apples with a hollow and a stalk'],
      build(F) {
        const c = cloth(F), wo = fineCloth(F, c, 24), floor = [0.34, 0.5, 0.4, 0, 0, 0.3, 0.3, 0.85, 0.3], L = [0, 1, 2].map(k => { const T = Object.values(things(F, c, k)), m = F.merge(T), all = F.bvh([c.g.body, wo, m]); F.light(m, { bvh: all, reach: 150, rays: 72, sun: SUN, even: k ? 0 : 1, bounce: 0.3, skin: 0.6 }); for (let i = 0; i < m.ao.length; i++) m.ao[i] = Math.max(m.ao[i], floor[m.kind[4 * i]] || 0); return placed(m); });   // (floor: no hollow is black: between canes, pages, folds of cloth light goes to and fro)
        return { mesh: L, morph: false };   // (each level is made for its size: none grows out of another, which tore their pictures and rods)
      },
    },
  },
};
