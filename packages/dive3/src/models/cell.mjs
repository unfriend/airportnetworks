// Inside one liver cell (S7), packed in the cell's own unit (12.5 thousandths of a millimetre) from the focus:
//   cell.room  the cell carved open, one still piece, finest about the focus, in two sizes: some 320 mitochondria, nine of them opened, rough and
//              smooth ER, Golgi stacks, sugar, fat, lysosomes, its skin and the dim ground (cell-lid.mjs)
//   cell.rim   of the coarser size what lies outside the page's picture from Z -4.93 on: from then a headset's alone
//   cell.near  of the same piece what lies round the focus, kept in finer steps: from Z -6.1 on, when all else has gone
//   cell.skin  its skin, and the window that opens in it: placed by sets/cell.js (cell-window.mjs)
//   cell.far   the skin from inside and what hangs on it, round the seat in a headset: placed by sets/cell.js (cell-far.mjs)
// Sources, sizes and what is illustrative: src/notes/S7.md
import * as L from './cell-lid.mjs';
import * as P from './cell-place.mjs';
import { far, wall } from './cell-far.mjs';
import { shell } from './cell-window.mjs';

const UM = 1 / 12.5, NEAR = 2.5;   // (NEAR: um from the focus; sets/cell.js changes over where P.reach has come closer)
const go = (F, m) => { const q = F.scaled(m, UM); q.pig = Float32Array.from({ length: F.count(q) }, (_, i) => i); const c = F.clusters(q, p => P.goneAt(p.map(v => v / UM))); return L.inRows(F, c); };
// (short numbers: they go into the file as text)
const rounds = F => { const r = { ...L.rounds(F), wall: wall(F).map(b => [b.az / 6.283185307, b.v, b.off, b.r, ...L.turned(b.A, b.U, b.S), b.h, b.bow, b.ess, 0, b.kind, b.seed, ...b.tint]) }; for (const k in r) r[k] = r[k].map(a => a.map(v => +v.toFixed(3))); return r; };
let fine = null, wide = null; const room = F => (fine = fine || L.room(F, false)), coarse = F => (wide = wide || L.room(F, true));
// (its triangles that the page never shows from Z -4.93 on, or all others: its eye and frame are nucEye's and offPage's in sets/nucleus.js, how wide and how low the cell is drawn is as in sets/cell.js, CELL_WIN.wide and `low`)
const EYES = [-4.93, -4.98, -5.04, -5.10, -5.16].map(Z => { const u = 10 ** Z * 5e5, a = -8 * (7.3 - Z) * Math.PI / 180, c = 3.5 * Math.cos(55 * Math.PI / 180), t = Math.min(1, Math.max(0, (-4.57 - Z) / .45)); return { e: [c * Math.sin(a) * u, 3.5 * Math.sin(55 * Math.PI / 180) * u, c * Math.cos(a) * u], p: 1.0466 * Math.log(1 + .5 * t * t * (3 - 2 * t)), w: 1 - ((v = Math.min(1, Math.max(0, (-4.92 - Z) / .32))) => v * v * (3 - 2 * v))() }; });
const off = (p, r = .7) => EYES.every(({ e, p: q, w }) => { const g = Math.max(1, 2.6 * P.outer(p[0], p[2])) ** q, l = Math.hypot(...e), k = Math.hypot(e[0], e[2]), a = p[0] * g - e[0], b = p[1] * g - (g - 1) * (P.rise(p[0], p[2]) + 2) - w * P.rise(p[0], p[2]) - e[1], c = p[2] * g - e[2], d = -(a * e[0] + b * e[1] + c * e[2]) / l, s = (a * e[2] - c * e[0]) / k, v = (b * k * k - e[1] * (a * e[0] + c * e[2])) / (k * l); return d < -r || Math.abs(s) - r > .72 * d || Math.abs(v) - r > .34 * d; });
const aside = (F, on) => { const m = F.clone(coarse(F)), keep = []; for (let f = 0; f < m.idx.length; f += 3) { const t = [0, 1, 2].map(k => m.idx[f + k]); if (t.every(i => off([m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]])) === on) keep.push(...t); } return L.pick(F, m, keep); };

export default {
  file: 'cell', unit: 1e-6, uses: ['./cell-loaf.mjs', './cell-weave.mjs', './cell-open.mjs', './cell-place.mjs', './cell-room.mjs', './cell-lid.mjs', './cell-far.mjs', './cell-window.mjs'], sun: null,
  models: {
    'cell.room': {
      mat: { family: 'dry', grain: true }, close: { px: 1500, seat: 1.4, Z: -5.0 }, closed: undefined,
      levels: [{ tris: 90000, px: 2095 }, { tris: 50000, px: 8 }],
      seen: ['whole mitochondria, all different, bent, turned every way', 'nine cut open, no two insides alike: two walls, short shelves and tubes with rounded roots', 'sheets that flow round the nucleus, closed sacs three to six in a stack that bend together, never a blade', 'sugar as raspberries in heaps', 'its far side and flanks climbing, a dimmer layer in the gaps, no floor'],
      // (what the fall lets go first lies last: goneAt)
      build(F) { return { mesh: [go(F, room(F)), go(F, aside(F, false))], morph: false, anchors: { 'cell.rounds': rounds(F) } }; },
    },
    'cell.rim': {
      mat: { family: 'dry', grain: true }, close: { px: 1500, seat: 1.4, Z: -5.0 }, closed: undefined, levels: [{ tris: 30000, px: 8 }],
      seen: ['long soft sheets that turn round into one another, by the seat'],
      build(F) { return { mesh: [go(F, aside(F, true))], morph: false }; },
    },
    'cell.near': {
      mat: { family: 'dry', grain: true }, close: { px: 1500, seat: 1.4, Z: -6.2 }, closed: undefined, levels: [{ tris: 9000, px: 8 }],
      seen: ['the sheets that lie against the nucleus'],
      build(F) { const m = F.clone(room(F)), at = i => Math.hypot(m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]), keep = []; for (let f = 0; f < m.idx.length; f += 3) { const t = [0, 1, 2].map(k => m.idx[f + k]); if (t.some(i => at(i) < NEAR)) keep.push(...t); } return { mesh: [go(F, L.pick(F, m, keep))], morph: false }; },
    },
    'cell.skin': { f32: true,
      mat: { family: 'wet' }, close: { px: 1500, seat: 1.4, Z: -4.9 }, closed: undefined, levels: [{ tris: 7500, px: 8 }],
      seen: ['a cushion like its neighbours', 'a round window in its top, its lip soft and thick, two sheets and a felt in it'],
      build(F) { return { mesh: [shell(F)], morph: false }; },
    },
    'cell.far': {
      mat: { family: 'dry', grain: true }, close: { px: 420, seat: 1.4, Z: -5.3 }, closed: undefined, levels: [{ tris: 30000, px: 8 }],
      seen: ['the skin from inside, bodies and sheets on it, a few alone further in'],
      build(F) { return { mesh: [far(F)], morph: false }; },
    },
  },
};
