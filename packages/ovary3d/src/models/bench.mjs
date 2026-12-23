// The bench (sets/bench.js), a stand-in: the wax block in its cassette with the piece of ovary in it, the steel blade, the tray of warm water, the glass slide.
// The slice itself is a plain sheet the set bends, with the page's own young picture on it (data/page.bin). Units: the block is .5 wide, everything 2.4.
//   node packages/ovary3d/src/models/bench.mjs      (a few seconds)
import { F, write, finish } from './lib.mjs';
const L = F.lin, N = F.noise3(2), I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], box = (h, r, cell) => F.surface(F.roundBox([0, 0, 0], I3, h, r), { cell, lip: 1 }), col = (m, c, rough) => { F.paint(m, typeof c === 'function' ? c : () => ({ col: c, rough })); return m; };
// (the piece of tissue shows through the wax on the block's front)
const wax = col(box([.24, .17, .13], .03, .012), p => { const e = Math.hypot(p[0] / .17, p[1] / .108) + .10 * F.fbm(N, p[0] * 14, p[1] * 14, 1, 3); return { col: p[2] > .10 ? F.mix3(L('#c99a92'), L('#eee7da'), F.smooth(.90, 1.02, e)) : L('#eee7da'), rough: .30 }; });
const cass = col(F.surface(F.diff(.004, F.roundBox([0, 0, 0], I3, [.30, .215, .05], .015), F.union(0, ...[-2, -1, 0, 1, 2].flatMap(i => [-1, 0, 1].map(j => F.roundBox([i * .10, j * .12, 0], I3, [.032, .038, .2], .01))))), { cell: .012, lip: 1 }), L('#8b929c'), .55);
// (a wedge, its edge up, leaning back from the block: the block comes down past it)
const blade = col(F.surface(F.extrude([[-.28, 0], [0, .026], [0, -.026]], .36, .002), { cell: .010, lip: 1 }), L('#c9ced6'), .22); { const p = blade.pos, n = blade.nrm, c = Math.cos(.32), s = Math.sin(.32), turn = (a, i, at) => { const x = a[i + 1], y = -(a[i] + at), z = a[i + 2]; a[i] = x; a[i + 1] = y * c + z * s; a[i + 2] = z * c - y * s; }; for (let i = 0; i < p.length; i += 3) { turn(p, i, .28); turn(n, i, 0); } }
const tray = col(F.lathe([[0, -.03], [.36, -.03], [.38, -.01], [.39, .06], [.405, .065], [.42, .06], [.41, -.03], [.37, -.05], [0, -.05]], 72, { hard: [7], inside: true }), L('#3a424e'), .35), water = col(F.lathe([[0, .03], [.2, .03], [.386, .03]], 72), L('#5f86a6'), .06);
const slide = col(box([.40, .15, .008], .006, .008), p => ({ col: p[0] > .29 ? L('#e6e9ec') : L('#9fb3c4'), rough: p[0] > .29 ? .7 : .07 }));
write('bench', { meshes: { wax: finish(wax, { tris: 6000, reach: .2, rays: 16, thick: .3 }), cassette: finish(cass, { tris: 5000, reach: .15, rays: 24 }), blade: finish(blade, { tris: 1200, reach: .2, rays: 12 }), tray: finish(tray, { reach: .3, rays: 24 }), water: finish(water, { reach: .1, rays: 4 }), slide: finish(slide, { tris: 900, reach: .1, rays: 8 }) } });
