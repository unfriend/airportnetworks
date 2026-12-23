// The ring of slides (sets/people.js; the places are worked out there from the study's 20 age groups): one glass slide and four pale stains of tissue, no two
// alike and nobody's: drawn by rules. Units: a slide is .055 wide and .165 tall.
//   node packages/ovary3d/src/models/people.mjs      (a second)
import { F, write, finish } from './lib.mjs';
const L = F.lin, N = F.noise3(8), W = .055, H = .165;
const slab = F.surface(F.roundBox([0, 0, 0], F.D3_AX || [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [W / 2, H / 2, .0024], .0012), { cell: .0035, lip: 1 }); F.paint(slab, p => ({ col: p[1] > H / 2 - .035 ? L('#dfe3e6') : L('#7f93a6'), rough: p[1] > H / 2 - .035 ? .7 : .08 }));
const slide = finish(slab, { tris: 260, reach: .05, rays: 12 });
const stain = s => { const m = F.grid(20, 6, (i, j) => { const a = i / 20 * F.TAU, r = j / 6 * .021 * (1 + .55 * F.fbm(N, Math.cos(a) * 1.3 + 7 * s, Math.sin(a) * 1.3, s, 3)); return [r * Math.cos(a) * .85, r * Math.sin(a) * 1.35 - .018, .0034]; }, { wrap: true, want: (p, n) => n[2] }); F.paint(m, p => ({ col: F.mix3(L('#e9b6c0'), L('#c98aa8'), F.clamp(.5 + F.fbm(N, p[0] * 190, p[1] * 190, s, 3))), rough: .5 })); return finish(m, { reach: .02, rays: 8 }); };
write('people', { meshes: { slide, stain0: stain(1), stain1: stain(2), stain2: stain(3) }, meta: { W, H } });
