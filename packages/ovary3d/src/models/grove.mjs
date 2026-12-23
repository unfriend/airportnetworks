// The forest of decision trees (sets/grove.js), a stand-in: three trees of glass, each forking in two four times (16 leaves), and the ways up them.
// Array way: [tree][leaf][5 points][x, y, z], from the foot to the leaf. Units: a tree is about 1.2 tall, its foot at 0.
//   node packages/ovary3d/src/models/grove.mjs      (a second)
import { F, write, finish } from './lib.mjs';
const L = F.lin, meshes = {}, way = [];
for (let k = 0; k < 3; k++) {
  const R = F.rng(60 + k), parts = [];
  const grow = (p, dir, lev, trail, len) => { const q = F.mad(p, dir, len), w = [.022, .015, .010, .007, .005]; parts.push(F.sweep([p, F.add(F.mix3(p, q, .5), [(R() - .5) * .06 * len, 0, (R() - .5) * .06 * len]), q], { sides: 5, rows: 2, section: u => F.mix(w[lev], w[Math.min(4, lev + 1)], u), taper: lev === 4 ? [0, .01] : 0, ends: 2 })); const t = [...trail, q]; if (lev === 4) { way.push(...t.slice(0, 5).flat()); return; } const az = R() * 6.28, sp = .46 + .16 * R(), side = F.norm(F.cross(dir, [Math.cos(az), .2, Math.sin(az)])); for (const s of [-1, 1]) grow(q, F.norm(F.add(F.mad(F.mul(dir, 1), side, s * sp), [0, .10, 0])), lev + 1, t, len * (.66 + .10 * R())); };
  grow([0, 0, 0], F.norm([(R() - .5) * .12, 1, (R() - .5) * .12]), 0, [], .46);
  const m = F.merge(parts); F.paint(m, p => ({ col: F.mix3(L('#5c7f8c'), L('#b9d3d6'), F.clamp(p[1] / 1.2)), rough: .16 })); meshes['tree' + k] = finish(m, { reach: .2, rays: 10, thick: .05 });
}
write('grove', { meshes, arrays: { way: new Float32Array(way) }, meta: { trees: 3, leaves: 16, points: 5 } });
