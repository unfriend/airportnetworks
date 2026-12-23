// data/organs.bin: the opening in the belly and what lies in it (S5; docs/history/all-the-way-in-3/03-body.md, 3.7 to 3.10, and
// src/notes/S5.md). Everything is worked in millimetres about the focus on the story's axes; one unit is 0.1 m (ZF('size_liver') / 2),
// for the parts the body level draws as well (sets/inner.js scales them).
//   organs.window  the wall round the opening; `from` is a line on the axis: it opens as the skin over it is drawn apart (the
//                  skin's own piece is person.patch, with the very same points on its edge)
//   organs.wall    the picture of its cut face, and organs.wall.nrm its slopes with the shade in their blue
//   organs.liver   the liver's front with its sharp edge, the cord between its lobes; up to 29.5 mm from the axis the ball the lobules lie in
//   organs.near    beside its edge: the gallbladder's end, the large bowel's bend, the stomach's shoulder, the fat between them
//   organs.comb.nrm   a picture: the lobules' plan as it shows under the capsule (red, green: its slopes; blue: how light it is)
// One level each: they are there while they fill the view, and never seen from far. The parts: organs-base (places, layers, colours),
// -quilt (the cut face), -wall, -liver, -gut and -near.
import { PL } from '../sets/places.js';
import { story, at, polar, rim, ring, foot, skin, bearing, SIDES, clamp, smooth, noise3, fbm } from './organs-base.mjs';
import { rng, sunAt } from '../../../../tools/forms/math.mjs';
import { wall } from './organs-wall.mjs';
import { picture } from './organs-quilt.mjs';
import { liver, cord } from './organs-liver.mjs';
import { bowel, stomach } from './organs-gut.mjs';
import { gallbladder, filling } from './organs-near.mjs';

export const COMB = 0.56;   // the picture's side, units
// the light that stands still. In here the sun comes a little higher than the park's, and soft: with the park's own 32 degrees all but
// one wall would lie in the shade. Kept off black: wet flesh passes light on
const SUN = sunAt(258, 50);
const lit = (F, m, bvh, floor = 0.24, glow = 0.10) => { const own = m.ao.slice(); m.ao.fill(1); F.light(m, { bvh, sun: SUN, spread: 9, rays: 72, even: 2, bounce: 0.25, skin: 0.004, reach: 0.34, thick: 0.10 }); for (let i = 0; i < F.count(m); i++) { m.ao[i] = (floor + (1 - floor) * m.ao[i]) * own[i]; m.sun[i] = (glow + (1 - glow) * m.sun[i]) * (0.5 + 0.5 * own[i]); } return m; };
// the skin round the opening, for the light alone
const cover = F => story(F, F.grid(SIDES, 2, (i, j) => { const b = bearing(i / SIDES), r = [rim(b), ring(b), ring(b) + 40][j]; return at(b, r, j < 2 ? skin(b, r) : skin(b, ring(b)) - 14); }, { wrap: true }));
let all = null; const parts = F => { if (all) return all; const L = liver(F), p = { window: story(F, wall(F)), liver: story(F, F.merge([L, cord(F, L)])), near: story(F, within(F, F.merge([bowel(F), stomach(F), gallbladder(F), filling(F)]))) }; all = { ...p, bvh: F.bvh([p.window, p.liver, p.near, cover(F)]) }; return all; };
// behind the wall's foot nothing goes on: there the skin comes down (the flank)
const within = (F, m) => { const ok = i => { const [b, r] = polar(F.at(m.pos, i)); return r < foot(b) + 9 && m.pos[3 * i + 1] < skin(b, r) - 6; }; return F.picked(m, m.idx.filter((v, j) => { const f = j - j % 3; return ok(m.idx[f]) || ok(m.idx[f + 1]) || ok(m.idx[f + 2]); })); };
// what one can never see from above the opening goes (N: ways it is looked at; many for what is seen through narrow gaps)
const seen = (F, m, bvh, N = 44) => { const D = []; for (let i = 0; i < N; i++) { const h = 0.10 + 0.90 * (i + 0.5) / N, r = Math.sqrt(1 - h * h), a = i * 2.39996; D.push([r * Math.cos(a), h, r * Math.sin(a)]); } const I = m.idx, n = F.count(m), see = new Uint8Array(n), out = []; for (let i = 0; i < n; i++) { const p = F.at(m.pos, i), q = F.at(m.nrm, i), o = p.map((v, k) => v + q[k] * 0.004); see[i] = D.some(d => d[0] * q[0] + d[1] * q[1] + d[2] * q[2] > 0 && !bvh.hit(o, d, 8)) ? 1 : 0; } for (let f = 0; f < I.length; f += 3) if (see[I[f]] || see[I[f + 1]] || see[I[f + 2]]) out.push(I[f], I[f + 1], I[f + 2]); return F.picked(m, out); };

// the lobules' own plan, drawn out over the whole dome: ours where PL.lob has them, the same sort of lattice beyond, each a little
// drawn to one side, so no two are alike
function comb(F) {
  const N = 1024, mm = COMB * 100, P = PL.lob.seeds.map(p => [p[0] * 1000, p[1] * 1000]), r = rng(77), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), h = Math.sqrt(3) / 2;
  for (let j = -36; j <= 36; j++) for (let i = -36; i <= 36; i++) { const x = i + (j & 1) / 2, y = j * h, d = Math.hypot(x, y); if (d < 13.0 || Math.max(Math.abs(x), Math.abs(y)) > mm / 2 + 2) continue; P.push([x + 0.28 * g(), y + 0.28 * g()]); }
  const cell = new Map(), key = (a, b) => a * 1000 + b; P.forEach((p, i) => { const k = key(Math.floor(p[0]), Math.floor(p[1])); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); });
  // (one picture: red and green its slopes, mm over mm, each lobule a low swell; blue how light it is, the half as the capsule is: paler at
  // the borders, each lobule its own tone. A second picture for that cost 5.6 MB on the card and a look-up a pixel)
  const soft = noise3(911), tone = P.map(() => r()), H = new Float32Array(N * N), nrm = new Uint8Array(4 * N * N), d = 2 * mm / N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) / N - 0.5) * mm, y = ((j + 0.5) / N - 0.5) * mm; let a = 1e9, b = 1e9, w = 0, o = 0; const ix = Math.floor(x), iy = Math.floor(y); for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) for (const k of cell.get(key(ix + p, iy + q)) || []) { const d = (P[k][0] - x) ** 2 + (P[k][1] - y) ** 2; if (d < a) { b = a; o = w; a = d; w = k; } else if (d < b) { b = d; o = k; } }
    // (seen through the capsule no net closes: most borders are a breath, a few are plain, and each comes and goes along its way; over all of it lie
    // slow clouds of lighter and darker, a finger's breadth and a grain of rice wide)
    const e = (Math.sqrt(b) - Math.sqrt(a)) / 2, out = smooth(28, 21, Math.hypot(x, y)), id = Math.sin(Math.min(w, o) * 12.9898 + Math.max(w, o) * 78.233) * 43758.5453, own = id - Math.floor(id), line = clamp((0.10 + 1.15 * Math.max(0, own - 0.42)) * (0.75 + 1.1 * soft(x * 0.55, y * 0.55, 3)));
    const pale = line * (1 - smooth(0, 0.24 + 0.22 * own, e)) ** 1.8, t = clamp(e / 0.42), cloud = fbm(soft, x * 0.09, y * 0.09, 1, 3) + 0.55 * soft(x * 0.33, y * 0.33, 7);   // (e: near enough the way to the border between two)
    H[j * N + i] = out * 0.062 * (1 - (0.55 + 0.45 * line) * (1 - t) ** 2); nrm[4 * (j * N + i) + 2] = Math.round(255 * clamp(0.5 + out * (0.34 * (pale - 0.06) + 0.13 * (tone[w] ** 2 - 0.33) + 0.30 * cloud)));
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, at = (a, b) => H[Math.min(N - 1, Math.max(0, b)) * N + Math.min(N - 1, Math.max(0, a))]; nrm[4 * i] = Math.round(127.5 + 127.5 * clamp((at(x + 1, y) - at(x - 1, y)) / d, -1, 1)); nrm[4 * i + 1] = Math.round(127.5 + 127.5 * clamp((at(x, y + 1) - at(x, y - 1)) / d, -1, 1)); nrm[4 * i + 3] = 255; }
  return { nrm: { w: N, h: N, data: nrm } };
}

export default {
  file: 'organs', unit: 0.1, uses: [], sun: null,
  models: {
    'organs.window': {
      mat: { family: 'wet' }, close: { px: 1160, seat: 0.6, Z: -1.05 }, outline: [0],
      levels: [{ tris: 9000, px: 60 }],
      seen: ['skin with a real thickness', 'fat in soft lobules of many sizes', 'a pale sheath', 'three sheets of muscle, the middle one along the wall', 'a round bar of cartilage bedded in it on the head side', 'its foot lying on the liver'],
      build(F) { const p = parts(F), m = lit(F, p.window, p.bvh, 0.50, 0.36); m.patched = false; return { mesh: m, maps: { 'organs.wall': picture(F) } }; },
      closed: false,
    },
    'organs.liver': {
      mat: { family: 'wet', cut: 'plane' }, close: { px: 700, seat: 0.95, Z: -1.0 }, outline: [0],
      levels: [{ tris: 9000, px: 60 }],
      seen: ['a broad brown-red back', 'one sharp lower edge with two notches', 'a soft pale cord in the cleft between two lobes'],
      build(F) { const p = parts(F), own = p.liver.kind.slice(), m = lit(F, p.liver, p.bvh, 0.17); m.kind.set(own); return { mesh: seen(F, m, p.bvh), maps: { 'organs.comb': comb(F) } }; },
      closed: false,
    },
    'organs.near': {
      mat: { family: 'wet', grain: true }, close: { px: 700, seat: 0.95, Z: -1.0 }, outline: [2, 13, 14],
      levels: [{ tris: 9000, px: 60 }],
      seen: ['the round green end of the gallbladder', 'a bend of bowel in pouches', 'the stomach\'s smooth shoulder', 'fat in every gap'],
      build(F) { const p = parts(F), m = lit(F, p.near, p.bvh, 0.11, 0.06); return { mesh: seen(F, m, p.bvh, 400) };  },
      closed: false,
    },
  },
};
