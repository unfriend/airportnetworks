// Inside one liver cell (S7): the mitochondria, the rough and smooth ER, the Golgi stack, the stored sugar, fat drops,
// microtubules, the cell's wall and floor, and the picture of the lid. Built in thousandths of a millimetre from the focus
// (a mitochondrion: from its own middle). Sources, sizes and what is illustrative: src/notes/S7.md
import * as L from './cell-loaf.mjs';
import * as P from './cell-place.mjs';
import * as R from './cell-room.mjs';
import { lid } from './cell-lid.mjs';

const UM = 1 / 12.5;   // (the figures are packed in the cell's own unit, or their 16-bit places would be told to be too coarse; the crowds stay in thousandths of a millimetre)
const loafMat = { family: 'wet', grain: 6 };
const heroOf = (k, name, px) => ({
  mat: loafMat, close: { px, seat: 1.0, Z: -5.3 }, levels: [{ tris: [2300, 3100, 3900][k], px: 12 }],
  seen: ['a waist off its middle, no egg', 'folds that stop short of the far wall, no two alike, from both sides', 'two lines round the cut with a dark one between'],
  build(F) { return { mesh: [L.hero(F, k)] }; },
});

export default {
  file: 'cell', unit: 1e-6, uses: ['./cell-loaf.mjs', './cell-place.mjs', './cell-room.mjs', './cell-lid.mjs'], sun: null,
  models: {
    'cell.loaf': {   // every mitochondrion but the nearest few: the bean, stretched and bent a copy at a time; its inside is drawn on the cut
      mat: loafMat, close: { px: 260, seat: 1.2, Z: -5.0 },
      levels: [{ tris: 312, px: 460 }, { tris: 146, px: 260 }, { tris: 74, px: 8 }],
      seen: ['a bean with a waist off its middle', 'round ends, no capsule'],
      build(F) {
        // (the rings stand as LOAF_MOVE counts them: by an even angle from end to end)
        const K = L.KINDS[1], rings = n => Array.from({ length: n + 1 }, (_, i) => -Math.cos(Math.PI * i / n)), mk = (at, sides, out) => { const m = F.loft({ rows: at.length - 1, sides, at: (t, a) => { const p = L.hullAt(at[Math.round(t * (at.length - 1))], a); return [p[0] * K.H, p[1] * K.R * out, p[2] * K.R * out]; } }); return F.paint(m, (p, n) => ({ ...L.outside([p[0] / K.H, p[1] / K.R, p[2] / K.R]), part: 0, grain: 6, strength: 0.6, ao: 0.66 + 0.34 * F.smooth(-1, 0.25, n[1]) })); };
        const all = P.loaves(), item = (l, a, b) => ({ p: l.p, s: l.s, q: l.q, tint: l.b.map(v => (v / 255) ** 2), ao: 1, win: [a, b] });
        const whole = all.filter(l => l.in > l.touch + 1e-3).map(l => item(l, l.in, Math.max(l.touch, l.gone))), cut = all.filter(l => !l.hero && l.touch > l.gone + 1e-3 && l.touch > P.Z9).map(l => item(l, Math.min(l.in, l.touch), l.gone));
        const hero = [0, 1, 2].map(k => all.filter(l => l.hero && l.o.kind === k).map(l => item(l, Math.min(l.in, l.touch), l.gone)));
        return { mesh: [mk(rings(12), 14, 1), mk(rings(9), 9, 1.02), mk(rings(7), 6, 1.06)], crowds: { 'cell.loaves.whole': F.crowd(whole, { of: 'cell.loaf' }), 'cell.loaves.cut': F.crowd(cut, { of: 'cell.loaf' }), ...Object.fromEntries(hero.map((h, k) => ['cell.heroes.' + 'abc'[k], F.crowd(h, { of: 'cell.loaf.' + 'abc'[k] })])) },
          anchors: { 'cell.vol': { nx: L.VOL.nx, ny: L.VOL.ny, nz: L.VOL.nz, b: [0, 1, 2].map(k => L.letters(L.field(k))) }, 'cell.n': all.length } };
      },
    },
    'cell.loaf.a': heroOf(0, 'a', 420), 'cell.loaf.b': heroOf(1, 'b', 560), 'cell.loaf.c': heroOf(2, 'c', 700),
    'cell.tub': {   // the floor (rings about the focus, for the haze) and the wall round it: y 0 the floor's height, 1 the cut's
      mat: { family: 'wet', grain: 7 }, close: { px: 1400, seat: 1.4, Z: -4.7 }, closed: undefined, levels: [{ tris: 3300, px: 12 }],
      seen: ['a wall with thickness and two pale lines on its cut'],
      build(F) { const n = 512, G = R.floorShade(n); return { mesh: [F.scaled(R.tub(F), UM)], maps: { 'cell.lid': (() => { const m = 1024, D = lid(m); return F.image(m, m, (u, v, x, y) => { const o = 3 * (y * m + x); return [D[o], D[o + 1], D[o + 2]]; }); })(), 'cell.floor': F.image(n, n, (u, v, x, y) => { const g = G[y * n + x]; return [g, g, g]; }) } }; },
    },
    'cell.er': {   // what stands in the room: the ER's sheets and tubes, the Golgi stack, the microtubules, sugar and fat
      mat: { family: 'wet', grain: true }, close: { px: 1500, seat: 1.4, Z: -5.0 }, levels: [{ tris: 23300, px: 1100 }, { tris: 15300, px: 12 }],
      seen: ['stacked curved sheets with thickness and rolled edges, rising outwards like the rows of a theatre', 'no two gaps alike', 'tubes that branch in threes', 'a stack of five bowls with swollen rims, bubbles round it', 'sugar packed like the drupes of a berry', 'clear gold drops'],
      build(F) { return { mesh: [1, 0.55].map(f => F.scaled(F.merge([R.er(F, f), R.store(F, f)]), UM)) }; },
    },
  },
};
