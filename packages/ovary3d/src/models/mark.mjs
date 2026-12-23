// What a follicle leaves (sets/mark.js), a stand-in: a piece of the ovary's inside with a hollow, the folded body in it (one form: red, then golden, then white, the
// set mixes its colors), the clot, and one older scar, copied. Units: the folded body is .8 across half; the piece 1.75.
//   node packages/ovary3d/src/models/mark.mjs      (a few seconds)
import { F, write, finish } from './lib.mjs';
const L = F.lin, N = F.noise3(14), N2 = F.noise3(31), TAU = F.TAU, mixc = (a, b, t) => F.mix3(a, b, F.clamp(t)), R = F.rng(12);
const bed = F.grid(150, 60, (i, j) => { const a = i / 150 * TAU, k = j / 60, r = (1.75 + .16 * F.fbm(N, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 3, 3)) * k, x = r * Math.cos(a) * 1.12, y = r * Math.sin(a) * .92; return [x, y, -.32 * Math.exp(-(((Math.hypot(x, y) - .0) / .62) ** 4)) + .03 * F.fbm(N, x * 2.4, y * 2.4, 0, 4) - .5 * F.smooth(.86, 1, k)]; }, { wrap: true, want: (p, n) => n[2] });
F.paint(bed, p => { const [x, y] = p, f = F.fbm(N, x * 2, y * 2, 1, 4), w = F.fbm(N2, x * 4 + 2 * f, y * 4 - 2 * f, 2, 3), g = Math.abs(F.fbm(N, x * 7 + 3 * f, y * 7 + 3 * w, 7, 2)); return { col: mixc(mixc(L('#cf9285'), L('#e6c0ad'), .5 + 1.2 * w), L('#8f3a36'), .3 * (1 - F.smooth(0, .12, g))), rough: .44 }; }); finish(bed, { reach: .3, rays: 16 });
const ball = (r, rows, sides) => F.lathe(Array.from({ length: rows + 1 }, (_, i) => { const a = Math.PI * (1 - i / rows); return [i % rows ? r * Math.sin(a) : 0, r * Math.cos(a)]; }), sides);
// the folds: ridges of a slow noise; how deep a point lies goes into its color (light on a fold's crest, dark between two)
const folds = F.moved(ball(1, 80, 120), p => { const f = F.fbm(N2, ...F.mul(p, 1.4), 2), q = Math.abs(F.fbm(N, p[0] * 2.3 + f, p[1] * 2.3, p[2] * 2.3 - f, 2)); return F.mul(p, .74 + .62 * Math.sqrt(q + .002)); }, .01);
F.paint(folds, p => { const k = F.clamp((Math.hypot(...p) - .76) / .26); return { col: [.12 + .88 * k, .12 + .88 * k, .12 + .88 * k], rough: .34 }; }); finish(folds, { reach: .6, rays: 48, thick: .4 });
const scar = F.moved(ball(1, 18, 28), p => F.mul(p, .80 + .5 * Math.abs(F.fbm(N, ...F.mul(p, 2.1), 2))), .02); F.paint(scar, p => ({ col: mixc(L('#cdb9a4'), L('#f3ebdd'), (Math.hypot(...p) - .8) / .22), rough: .28 })); finish(scar, { reach: .5, rays: 32, thick: .5 });
// the older scars round it: [x, y, z, size, chance]; the first is the nearest
const old = []; for (let k = 0; k < 9000 && old.length < 5 * 14; k++) { const x = (R() * 2 - 1) * 1.75, y = (R() * 2 - 1) * 1.4, r = .07 + .09 * R(), d = Math.hypot(x / 1.12, y / .92); if (d > 1.52 || Math.hypot(x, y) < .98 + r) continue; let ok = true; for (let i = 0; i < old.length; i += 5) if (Math.hypot(old[i] - x, old[i + 1] - y) < old[i + 3] + r + .08) ok = false; if (ok) old.push(x, y, .02, r, R()); }
write('mark', { meshes: { bed, folds, scar }, arrays: { old: new Float32Array(old) }, meta: { n: old.length / 5 } });
