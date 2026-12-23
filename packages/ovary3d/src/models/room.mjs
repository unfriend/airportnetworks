// Inside the ripe follicle (sets/room.js), a stand-in: the round hall's inner faces with their cobble of cells and the red vessels behind it, the hill, the egg in its
// clear shell (both far larger than life: a real egg would be a grain in here), one cell of its cloud, one frond of the fringe outside.
// Units: the hall is 1.1 across half (1 centimeter in life).
//   node packages/ovary3d/src/models/room.mjs      (a few seconds)
import { F, write, finish } from './lib.mjs';
const L = F.lin, N = F.noise3(9), N2 = F.noise3(4), TAU = F.TAU, mixc = (a, b, t) => F.mix3(a, b, F.clamp(t)), R = F.rng(5);
export const HALL = 1.1, HILL = F.norm([.10, -.52, -.84]), TEAR = F.norm([.46, .46, -.76]), EGG = F.mul(HILL, .80), EGGR = .15;
const at = d => { const h = Math.acos(F.clamp(F.dot(d, HILL), -1, 1)); return F.mul(d, HALL * (1 + .020 * F.fbm(N, ...F.mul(d, 2.6), 3)) - .20 * Math.exp(-((h / .24) ** 2))); };
const wall = F.grid(150, 84, (i, j) => { const a = i / 150 * TAU, t = Math.PI * j / 84; return at([Math.sin(t) * Math.cos(a), -Math.cos(t), Math.sin(t) * Math.sin(a)]); }, { wrap: true, want: (p, n) => -F.dot(p, n) });
// (the vessels: a net of ridges in the noise; the cobble is the material's grain)
F.paint(wall, p => { const d = F.norm(p), f = F.fbm(N, ...F.mul(d, 5), 3), v = Math.abs(F.fbm(N2, d[0] * 4 + .5 * f, d[1] * 4, d[2] * 4, 3)), w = Math.abs(F.fbm(N2, d[0] * 9, d[1] * 9 + f, d[2] * 9, 2)), h = Math.acos(F.clamp(F.dot(d, HILL), -1, 1));
  let c = mixc(L('#e9b27c'), L('#cf8157'), .5 + 1.1 * f); c = mixc(c, L('#a32a25'), .75 * (1 - F.smooth(.01, .06, v)) + .4 * (1 - F.smooth(.0, .05, w))); return { col: mixc(L('#f3cf98'), c, F.smooth(.16, .42, h)), rough: .42 }; });
finish(wall, { reach: .5, rays: 20 });
const ball = (r, rows, sides) => F.lathe(Array.from({ length: rows + 1 }, (_, i) => { const a = Math.PI * (1 - i / rows); return [i % rows ? r * Math.sin(a) : 0, r * Math.cos(a)]; }), sides);
const egg = ball(1, 26, 40); F.paint(egg, p => ({ col: mixc(L('#d8b684'), L('#f2dcae'), .5 + F.fbm(N, ...F.mul(p, 4), 3)), rough: .4 })); finish(egg, { reach: .3, rays: 16, thick: .5 });
const cell = ball(1, 8, 12); F.paint(cell, () => ({ col: L('#efb988'), rough: .45 })); finish(cell, { reach: .3, rays: 12, thick: .4 });
const frond = F.sheet((u, v) => { const w = .13 * (1 + .7 * Math.sin(v * 2.6)); return [(u - .5) * 2 * w + .03 * Math.sin(v * 9), v, .10 * Math.sin(v * 3) + .035 * Math.sin(u * 6 + v * 14) * v]; }, { nu: 8, nv: 18, thick: .03 }); F.paint(frond, p => ({ col: mixc(L('#f0a7a0'), L('#c9525a'), .5 + F.fbm(N, ...F.mul(p, 7), 3)), rough: .36 })); finish(frond, { reach: .3, rays: 16, thick: .1 });
// the cloud round the egg: [direction and how far out, size, chance]
const cloud = []; for (let i = 0; i < 260; i++) { const y = 1 - 2 * (i + .5) / 260, a = i * F.GOLDEN, s = Math.sqrt(1 - y * y), r = 1.15 + .95 * R() * R(); cloud.push(s * Math.cos(a) * r, y * r, s * Math.sin(a) * r, .13 + .06 * R(), R()); }
const motes = []; while (motes.length < 5 * 220) { const p = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1], l = Math.hypot(...p); if (l > .92 || l < .45 || p[2] > .55) continue; motes.push(...p, .004 + .006 * R(), R()); }
write('room', { meshes: { wall, egg, cell, frond }, arrays: { cloud: new Float32Array(cloud), motes: new Float32Array(motes) }, meta: { HALL, HILL, TEAR, EGG, EGGR } });
