// data/organs.bin: the opening in the belly and what lies in it (S5; docs/history/all-the-way-in-3/03-body.md, 3.7 to 3.10, and
// src/notes/S5.md). Everything is worked in millimetres about the focus on the story's axes; one unit is 0.1 m (ZF('size_liver') / 2),
// for the parts the body level draws as well (sets/inner.js scales them).
//   organs.window  the wall round the opening; `from` is a line on the axis: it opens as the skin over it is drawn apart (the
//                  skin's own piece is person.patch, with the very same points on its edge)
//   organs.wall    the picture of its cut face, and organs.wallcut.nrm its slopes with the shade in their blue, half as fine
//   organs.liver   the liver's front with its sharp edge, the cord between its lobes; up to 29.5 mm from the axis the ball the lobules lie in
//   organs.near    beside its edge: the gallbladder's end, the large bowel's bend, the stomach's shoulder, the fat between them
//   organs.comb   a picture: the lobules' plan as it shows under the capsule (red, green: its slopes; blue, alpha: a tint)
// One level each: they are there while they fill the view, and never seen from far. The parts: organs-base (places, layers, colours),
// -quilt (the cut face), -wall, -liver, -gut and -near.
import { field } from './tissue-plan.mjs';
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

// the liver's marbling as it shows through the capsule: the lobules' own plan (tissue-plan.mjs: the very ones the ground has when it opens), each with a soft dark middle and here and there a paler rim, no two alike, under slow
// clouds; and in the capsule thin vessels, a few small trees. One picture: red and green its slopes, mm over mm: each lobule a low swell, and the fine unevenness of a wet skin, which breaks the light; blue and alpha a tint
// (half: none) for red, and for green and blue
function comb(F) {
  const N = 832, mm = COMB * 100, S = field().S.map(p => [p[0] / 1000, p[1] / 1000]), cell = new Map(), key = (a, b) => a * 1000 + b, r = rng(177), soft = noise3(911), fine = noise3(912);
  S.forEach((p, i) => { const k = key(Math.floor(p[0]), Math.floor(p[1])); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); });
  // the vessels: from a stem that comes up somewhere, forking, thinner each time: [x, y, x, y, half as wide as it is]
  const V = [], twig = (x, y, a, w, n) => { for (let k = 0; k < n; k++) { a += 0.5 * (r() - 0.5); const l = 0.55 + 0.4 * r(), X = x + l * Math.cos(a), Y = y + l * Math.sin(a); V.push([x, y, X, Y, w * (1 - 0.3 * k / n)]); x = X; y = Y; if (w > 0.045 && r() < 0.34) twig(x, y, a + (r() < 0.5 ? -1 : 1) * (0.6 + 0.5 * r()), w * 0.62, Math.ceil(n * 0.6)); } if (w > 0.05) { twig(x, y, a + 0.5, w * 0.6, Math.ceil(n * 0.6)); twig(x, y, a - 0.5, w * 0.6, Math.ceil(n * 0.6)); } };
  for (let k = 0; k < 15; k++) { const a = 2 * Math.PI * (k * 0.618 + 0.1 * r()), q = 3.2 + 23 * Math.sqrt((k + 0.3) / 15); twig(q * Math.cos(a), q * Math.sin(a), 2 * Math.PI * r(), 0.10 + 0.05 * r(), 5 + Math.floor(3 * r())); }
  const ink = new Float32Array(N * N), px = N / mm; for (const [x, y, X, Y, w] of V) { const R = w + 0.10, u = X - x, v = Y - y, i0 = Math.max(0, Math.floor((Math.min(x, X) - R + mm / 2) * px)), i1 = Math.min(N - 1, Math.ceil((Math.max(x, X) + R + mm / 2) * px)), j0 = Math.max(0, Math.floor((Math.min(y, Y) - R + mm / 2) * px)), j1 = Math.min(N - 1, Math.ceil((Math.max(y, Y) + R + mm / 2) * px)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = (i + 0.5) / px - mm / 2 - x, b = (j + 0.5) / px - mm / 2 - y, t = clamp((a * u + b * v) / (u * u + v * v)), d = Math.hypot(a - u * t, b - v * t); ink[j * N + i] = Math.max(ink[j * N + i], smooth(w + 0.05, w - 0.04, d) * Math.min(1, w / 0.07) * clamp(0.75 + 0.6 * soft(x * 0.4, y * 0.4, 5))); } }
  const H = new Float32Array(N * N), out4 = new Uint8Array(4 * N * N), d = 2 * mm / N, tone = i => { const s = Math.sin(i * 127.1 + 7.7) * 43758.5453; return s - Math.floor(s); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) / N - 0.5) * mm, y = ((j + 0.5) / N - 0.5) * mm, x1 = x + 0.09 * soft(x * 1.7, y * 1.7, 11), y1 = y + 0.09 * soft(x * 1.7, y * 1.7, 12); let a = 1e9, b = 1e9, w = 0, o = 0; const ix = Math.floor(x1), iy = Math.floor(y1); for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) for (const k of cell.get(key(ix + p, iy + q)) || []) { const d = (S[k][0] - x1) ** 2 + (S[k][1] - y1) ** 2; if (d < a) { b = a; o = w; a = d; w = k; } else if (d < b) { b = d; o = k; } }
    const e = (Math.sqrt(b) - Math.sqrt(a)) / 2, end = smooth(28, 26, Math.hypot(x, y)), id = tone(Math.min(w, o) * 3 + Math.max(w, o) * 5), line = clamp((0.15 + 1.1 * Math.max(0, id - 0.35)) * (0.75 + 1.1 * soft(x * 0.55, y * 0.55, 3))), t = clamp(e / 0.42);
    const pale = line * (1 - smooth(0, 0.20 + 0.20 * id, e)) ** 1.6, mid = smooth(0.62, 0.05, Math.sqrt(a) * (1 + 0.25 * soft(x * 2.6, y * 2.6, 9))) * (0.55 + 0.75 * tone(w + 900)), cloud = fbm(soft, x * 0.09, y * 0.09, 1, 3) + 0.55 * soft(x * 0.33, y * 0.33, 7), grit = fine(x * 3.1, y * 3.1, 2), v = ink[j * N + i];
    const R = 1 + end * (0.30 * cloud + 0.18 * (tone(w) - 0.5) - 0.34 * mid + 0.30 * pale + 0.09 * grit - 0.16 * v), G = R * (1 + end * (-0.30 * mid + 0.16 * pale + 0.10 * soft(x * 0.21, y * 0.21, 21) - 0.42 * v));
    H[j * N + i] = end * (0.055 * (1 - (0.55 + 0.45 * line) * (1 - t) ** 2) + 0.020 * fine(x * 1.3, y * 1.3, 4) + 0.010 * fine(x * 3.4, y * 3.4, 6) + 0.030 * v); out4[4 * (j * N + i) + 2] = Math.round(255 * clamp(0.5 * R)); out4[4 * (j * N + i) + 3] = Math.round(255 * clamp(0.5 * G));
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, at = (a, b) => H[Math.min(N - 1, Math.max(0, b)) * N + Math.min(N - 1, Math.max(0, a))]; out4[4 * i] = Math.round(127.5 + 127.5 * clamp((at(x + 1, y) - at(x - 1, y)) / d, -1, 1)); out4[4 * i + 1] = Math.round(127.5 + 127.5 * clamp((at(x, y + 1) - at(x, y - 1)) / d, -1, 1)); }
  return { col: { w: N, h: N, data: out4, alpha: true }, q: 0.88 };
}

export default {
  file: 'organs', unit: 0.1, uses: [], sun: null,
  models: {
    'organs.window': {
      mat: { family: 'wet' }, close: { px: 1160, seat: 0.6, Z: -1.05 }, outline: [0],
      levels: [{ tris: 9000, px: 60 }],
      seen: ['skin with a real thickness', 'fat in soft lobules of many sizes', 'a pale sheath', 'three sheets of muscle, the middle one along the wall', 'a round bar of cartilage bedded in it on the head side', 'its foot lying on the liver'],
      build(F) { const p = parts(F), m = lit(F, p.window, p.bvh, 0.50, 0.36); m.patched = false; return { mesh: m, maps: picture(F) }; },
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
      build(F) { const p = parts(F), m = lit(F, p.near, p.bvh, 0.20, 0.10); return { mesh: seen(F, m, p.bvh, 400) };  },
      closed: false,
    },
  },
};
