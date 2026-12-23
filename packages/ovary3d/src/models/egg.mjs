// The egg (sets/egg.js): the cell, its clear shell, one polar body, and one cell of the corona, copied many times. A stand-in: right in size and
// place, plain in form. Units: the set's own (the cell .42 across half; 0.12 mm in life: 1 unit is about .14 mm).
//   node packages/ovary3d/src/models/egg.mjs      (a second)
import { F, write, finish } from './lib.mjs';
const L = F.lin, n3 = F.noise3(5), ball = (r, rows = 60, sides = 96) => F.lathe(Array.from({ length: rows + 1 }, (_, i) => { const a = Math.PI * (1 - i / rows); return [i % rows ? r * Math.sin(a) : 0, r * Math.cos(a)]; }), sides);
export const R = { cell: .42, zona: .56, polar: .062 };
// the cell: very slightly uneven, a soft shaded middle, fine vesicles in patches
let cell = F.moved(ball(R.cell), p => F.mul(p, 1 + .012 * F.fbm(n3, ...F.mul(p, 5), 3)), .004);
F.paint(cell, p => { const q = F.mul(p, 9), g = F.fbm(n3, ...q, 3), v = F.fbm(n3, ...F.mul(p, 34), 2), c = F.mix3(L('#c9a77a'), L('#e9cf9f'), F.clamp(.5 + .9 * g)); return { col: F.mix3(c, L('#8c6a4c'), F.clamp(.30 + .9 * v) * .35), rough: .42 }; });
cell = finish(cell, { reach: .3, rays: 32, thick: .5 });
const zona = finish((m => (F.paint(m, () => ({ col: L('#dfe6ee'), rough: .12 })), m))(ball(R.zona, 40, 64)), { reach: .1, rays: 8 });
const polar = finish((m => (F.paint(m, () => ({ col: L('#d9b98b'), rough: .4 })), m))(F.scaled(ball(R.polar, 16, 24), [1, .8, 1])), { reach: .05, rays: 16 });
// one cell of the corona: a drop 1 long, standing on its foot, along y
const drop = (rows, sides) => { const m = F.lathe([[0, 0], [.10, .03], [.13, .18], [.20, .45], [.26, .68], [.22, .88], [.10, .98], [0, 1]].filter((_, i) => rows > 6 || i % 2 === 0 || i === 7), sides); F.paint(m, p => ({ col: F.mix3(L('#d99a72'), L('#f2cf9c'), F.clamp(p[1])), rough: .5 })); return finish(m, { reach: .3, rays: 24, thick: .2 }); };
write('egg', { meshes: { cell, zona, polar, drop: drop(8, 9) }, meta: { R } });
