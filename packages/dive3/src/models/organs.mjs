// data/organs.bin: the opening in the belly and what lies in it (S5; docs/history/all-the-way-in-3/03-body.md, 3.7 to 3.10, and
// src/notes/S5.md). Everything is worked in millimetres about the focus on the story's axes; one unit is 0.1 m (ZF('size_liver') / 2),
// for the parts the body level draws as well (sets/inner.js scales them).
//   organs.window  the wall round the opening; `from` is a line on the opening's axis: it opens as the skin over it is drawn apart (the
//                  skin's own piece is person.patch, with the very same points on its edge)
//   organs.tent    the belly's wall from within: the lining, the ribs, the diaphragm; organs.lining its picture, organs.linings its slopes
//   organs.open    for your room (AR): the far lower half of that tent, open towards you; organs.edge its cut edge
//   organs.wall    the picture of its cut face, and organs.wallcut.nrm its slopes with the shade in their blue, half as fine
//   organs.liver   the liver's front with its sharp edge, the cord between its lobes; up to 29.5 mm from the axis the ball the lobules lie in
//   organs.near    beside its edge: the gallbladder's end, the large bowel's bend, the stomach's shoulder, the apron of fat, coils of the small bowel
// The first two stand in the body's own frame and move with it over the other two (PL.body.lift, sets/places.js); the light on all four is
// that of the place where the body comes to rest (LIFT).
//   organs.comb   a picture: what shows in the liver's skin (red: the lobules from under it, green: its vessels, blue: clouds, alpha: its relief)
// One level each: they are there while they fill the view, and never seen from far. The parts: organs-base (places, layers, colours),
// -quilt (the cut face), -wall, -tent, -liver, -gut and -near.
import { field } from './tissue-plan.mjs';
import { story, clamp, smooth, noise3, fbm } from './organs-base.mjs';
import { rng, sunAt } from '../../../../tools/forms/math.mjs';
import { wall } from './organs-wall.mjs';
import { picture } from './organs-quilt.mjs';
import { liver, cord } from './organs-liver.mjs';
import { bowel, stomach } from './organs-gut.mjs';
import { gallbladder, filling, loops } from './organs-near.mjs';
import { tent, lined, opened } from './organs-tent.mjs';
import { PL } from '../sets/places.js';

export const COMB = 0.56;   // the picture's side, units
// the light that stands still. In here the sun comes a little higher than the park's, and soft: with the park's own 32 degrees all but
// one wall would lie in the shade. Kept off black: wet flesh passes light on
const SUN = sunAt(258, 50);
const LIFT = PL.body.lift(-3, true, []);   // [east, up, south] mm: how far the body has moved over the liver at last
const lit = (F, m, bvh, { floor = 0.24, glow = 0.10, reach = 0.34 } = {}) => { const own = m.ao.slice(); m.ao.fill(1); F.light(m, { bvh, sun: SUN, spread: 9, rays: 72, even: 2, bounce: 0.25, skin: 0.004, reach, thick: 0.10 }); for (let i = 0; i < F.count(m); i++) { m.ao[i] = (floor + (1 - floor) * m.ao[i]) * own[i]; m.sun[i] = (glow + (1 - glow) * m.sun[i]) * (0.5 + 0.5 * own[i]); } return m; };
const shifted = (F, m, d) => { const o = F.clone(m); for (let i = 0; i < F.count(o); i++) for (let k = 0; k < 3; k++) o.pos[3 * i + k] += d[k]; return o; };
let all = null; const parts = F => { if (all) return all; const L = liver(F), p = { window: story(F, wall(F)), tent: story(F, tent(F)), liver: story(F, F.merge([L, cord(F, L)])), near: story(F, F.merge([bowel(F), stomach(F), gallbladder(F), filling(F), loops(F)])) }, d = LIFT.map(v => v / 100); all = { ...p, floor: F.bvh([p.liver, p.near]), bvh: F.bvh([shifted(F, p.window, d), shifted(F, p.tent, d), p.liver, p.near]) }; return all; };
let bow = null; const cutaway = F => (bow = bow || opened(F, LIFT));
// a part of the body, lit where it comes to rest
const litThere = (F, m, bvh, o) => { const d = LIFT.map(v => v / 100), a = shifted(F, m, d); lit(F, a, bvh, o); for (const k of ['ao', 'sun', 'thick', 'col']) m[k] = a[k]; m.thickMax = a.thickMax; return m; };
// what one can never see from above the opening goes (N: ways it is looked at; many for what is seen through narrow gaps)
const seen = (F, m, bvh, N = 44) => { const D = []; for (let i = 0; i < N; i++) { const h = 0.10 + 0.90 * (i + 0.5) / N, r = Math.sqrt(1 - h * h), a = i * 2.39996; D.push([r * Math.cos(a), h, r * Math.sin(a)]); } const I = m.idx, n = F.count(m), see = new Uint8Array(n), out = []; for (let i = 0; i < n; i++) { const p = F.at(m.pos, i), q = F.at(m.nrm, i), o = p.map((v, k) => v + q[k] * 0.004); see[i] = D.some(d => d[0] * q[0] + d[1] * q[1] + d[2] * q[2] > 0 && !bvh.hit(o, d, 8)) ? 1 : 0; } for (let f = 0; f < I.length; f += 3) if (see[I[f]] || see[I[f + 1]] || see[I[f + 2]]) out.push(I[f], I[f + 1], I[f + 2]); return F.picked(m, out); };

// While one is still outdoors only a part of what lies in the belly shows through the opening: those faces come first in the list (the anchor organs.near.first says how many:
// sets/inner.js draws no more until Z -1.15). Seen from every side and height one can look in from: a page's view can be turned, and in a headset one may walk round
const early = (F, m) => {
  const p = parts(F), n = F.count(m), see = new Uint8Array(n), T = m.idx, a = [], b = [], EYES = []; for (let k = 0; k < 10; k++) for (const [r, h] of [[3.3, 1.7], [2.2, 3.0]]) EYES.push([r * Math.cos(k * 0.6283 + h), h, r * Math.sin(k * 0.6283 + h)]);
  for (const seat of [true, false]) for (const Z of [-0.5, -0.8, -1.0, -1.15]) {
    const d = PL.body.lift(Z, seat, []).map(v => v / 100), u = 5 * 10 ** Z, bvh = F.bvh([p.window, p.tent].map(q => shifted(F, q, d)));
    for (const w of EYES) for (let i = 0; i < n; i++) if (!see[i]) { const q = F.at(m.pos, i), N = F.at(m.nrm, i), c = w.map((v, k) => v * u - q[k]), l = Math.hypot(...c), r = c.map(v => v / l); if (r[0] * N[0] + r[1] * N[1] + r[2] * N[2] > -0.1 && !bvh.hit(q.map((v, k) => v + N[k] * 0.006), r, l)) see[i] = 1; }
  }
  for (let f = 0; f < T.length; f += 3) (see[T[f]] || see[T[f + 1]] || see[T[f + 2]] ? a : b).push(T[f], T[f + 1], T[f + 2]); m.idx = Uint32Array.from([...a, ...b]); return a.length / 3;
};
// as many triangles as it is worth: smooth wet forms, whose light and colours stand at their corners
const thin = (F, m, n, w) => { const o = F.decimate(m, n, w); delete o.map; return o; };

// what shows in the liver's skin. Red: the lobules under it, the very ones that stand there when it opens (tissue-plan.mjs), each with a soft dark middle and a paler rim, no two alike: a colour that
// comes up from the depth, so nothing of it is sharp (half: none); green: the thin vessels in the skin, a few small trees; blue: slow clouds (half: none); alpha: how far the wet skin leans towards the lamp behind it (half: not at all):
// over each lobule it is a very low cushion, and it has fine creases, so that a light on it breaks up into short thin glints. Seen from afar the smaller pictures even that out to a half, and no light sparkles. It fills its whole square and goes on mirrored over the liver from tip to tip: a round one that ended was an island
// on a bare liver. The plan ends some 30 mm out; past that others like them are thrown in
function comb(F) {
  const N = 576, mm = COMB * 100, S = field().S.map(p => [p[0] / 1000, p[1] / 1000]), cell = new Map(), key = (a, b) => a * 1000 + b, r = rng(177), soft = noise3(911), fine = noise3(912);
  const put = (p, i) => { const k = key(Math.floor(p[0]), Math.floor(p[1])); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); }, bare = p => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const k of cell.get(key(Math.floor(p[0]) + i, Math.floor(p[1]) + j)) || []) if (Math.hypot(S[k][0] - p[0], S[k][1] - p[1]) < 0.8) return false; return true; };
  S.forEach(put); { const q = rng(178); for (let i = 0; i < 90000; i++) { const p = [(q() - 0.5) * (mm + 3), (q() - 0.5) * (mm + 3)]; if (Math.hypot(...p) > 26 && bare(p)) put(p, S.push(p) - 1); } }
  // the vessels: from a stem that comes up somewhere, forking, thinner each time: [x, y, x, y, half as wide as it is]
  const V = [], twig = (x, y, a, w, n) => { for (let k = 0; k < n; k++) { a += 0.5 * (r() - 0.5); const l = 0.55 + 0.4 * r(), X = x + l * Math.cos(a), Y = y + l * Math.sin(a); V.push([x, y, X, Y, w * (1 - 0.3 * k / n)]); x = X; y = Y; if (w > 0.045 && r() < 0.34) twig(x, y, a + (r() < 0.5 ? -1 : 1) * (0.6 + 0.5 * r()), w * 0.62, Math.ceil(n * 0.6)); } if (w > 0.05) { twig(x, y, a + 0.5, w * 0.6, Math.ceil(n * 0.6)); twig(x, y, a - 0.5, w * 0.6, Math.ceil(n * 0.6)); } };
  for (let k = 0; k < 26; k++) { const a = 2 * Math.PI * (k * 0.618 + 0.1 * r()), q = 1.5 + 24.5 * Math.sqrt((k + 0.3) / 26); twig(q * Math.cos(a), q * Math.sin(a), 2 * Math.PI * r(), 0.10 + 0.05 * r(), 5 + Math.floor(3 * r())); }
  for (let k = 0; k < 12; k++) twig((k & 1 ? 1 : -1) * (21 + 6 * r()), (k & 2 ? 1 : -1) * (21 + 6 * r()), 2 * Math.PI * r(), 0.10 + 0.05 * r(), 5 + Math.floor(3 * r()));   // (the square's corners)
  const ink = new Float32Array(N * N), px = N / mm; for (const [x, y, X, Y, w] of V) { const R = w + 0.10, u = X - x, v = Y - y, i0 = Math.max(0, Math.floor((Math.min(x, X) - R + mm / 2) * px)), i1 = Math.min(N - 1, Math.ceil((Math.max(x, X) + R + mm / 2) * px)), j0 = Math.max(0, Math.floor((Math.min(y, Y) - R + mm / 2) * px)), j1 = Math.min(N - 1, Math.ceil((Math.max(y, Y) + R + mm / 2) * px)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = (i + 0.5) / px - mm / 2 - x, b = (j + 0.5) / px - mm / 2 - y, t = clamp((a * u + b * v) / (u * u + v * v)), d = Math.hypot(a - u * t, b - v * t); ink[j * N + i] = Math.max(ink[j * N + i], smooth(w + 0.05, w - 0.04, d) * Math.min(1, w / 0.07) * clamp(0.75 + 0.6 * soft(x * 0.4, y * 0.4, 5))); } }
  const high = new Float32Array(N * N), out4 = new Uint8Array(4 * N * N), tone = i => { const s = Math.sin(i * 127.1 + 7.7) * 43758.5453; return s - Math.floor(s); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) / N - 0.5) * mm, y = ((j + 0.5) / N - 0.5) * mm, x1 = x + 0.07 * soft(x * 1.7, y * 1.7, 11), y1 = y + 0.07 * soft(x * 1.7, y * 1.7, 12); let a = 1e9, b = 1e9, w = 0; const ix = Math.floor(x1), iy = Math.floor(y1); for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) for (const k of cell.get(key(ix + p, iy + q)) || []) { const d = (S[k][0] - x1) ** 2 + (S[k][1] - y1) ** 2; if (d < a) { b = a; a = d; w = k; } else if (d < b) b = d; }
    const e = (Math.sqrt(b) - Math.sqrt(a)) / 2, pale = smooth(0.24, 0.02, e) * clamp(0.75 + 0.6 * soft(x * 0.55, y * 0.55, 3)), mid = smooth(0.62, 0.05, Math.sqrt(a)) * (0.55 + 0.75 * tone(w + 900)), k = 4 * (j * N + i);
    out4[k] = Math.round(255 * clamp(0.5 + 0.42 * pale - 0.34 * mid + 0.16 * (tone(w) - 0.5))); out4[k + 1] = Math.round(255 * clamp(ink[j * N + i])); out4[k + 2] = Math.round(255 * clamp(0.5 + 0.16 * fbm(soft, x * 0.09, y * 0.09, 1, 3) + 0.08 * soft(x * 0.33, y * 0.33, 7)));
    // (its relief, mm: long low swells across the way the light comes, the cushion, and two sets of creases that cross aslant, long and few, short and fine)
    const line = (n, w) => Math.exp(-((n / w) ** 2)), u = 0.93 * x + 0.37 * y + 0.8 * soft(x * 0.2, y * 0.2, 21), v = 0.93 * y - 0.37 * x + 1.6 * soft(x * 0.13, y * 0.13, 22) + 0.45 * soft(x * 0.5, y * 0.5, 25);
    high[j * N + i] = 0.24 * soft(u * 0.20, v * 0.60 + 1.1 * soft(x * 0.12, y * 0.12, 29), 27) * clamp(0.65 + 0.9 * soft(x * 0.11, y * 0.11, 30)) + 0.030 * smooth(0, 0.34, e) * (0.5 + tone(w + 300)) - 0.045 * line(fine(u * 0.24, v * 0.85, 3), 0.11) * clamp(0.35 + 1.3 * soft(x * 0.28, y * 0.28, 23)) - 0.03 * line(fine(v * 0.55 + 9, u * 1.3, 5), 0.13) * clamp(0.2 + 1.4 * soft(x * 0.33, y * 0.33, 24)) + 0.012 * fine(x * 2.6, y * 2.6, 7);
  }
  const at = (i, j) => high[clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) out4[4 * (j * N + i) + 3] = Math.round(255 * clamp(0.5 + 1.25 * (0.447 * (at(i + 1, j) - at(i - 1, j)) + 0.894 * (at(i, j + 1) - at(i, j - 1))) * px / 2));
  return { col: { w: N, h: N, data: out4, alpha: true }, q: 0.88 };
}

export default {
  file: 'organs', unit: 0.1, uses: [], sun: null,
  models: {
    'organs.window': {
      mat: { family: 'wet' }, close: { px: 1160, seat: 0.6, Z: -1.05 }, outline: [0],
      levels: [{ tris: 9000, px: 60 }],
      seen: ['skin with a real thickness', 'fat in soft lobules of many sizes', 'a pale sheath', 'three sheets of muscle, the middle one along the wall', 'two cut ends of a rib, flat ovals in the muscle, on the ribs\' side: a thin pale rim, red spongy marrow'],
      build(F) { const p = parts(F), m = litThere(F, p.window, p.bvh, { floor: 0.58, glow: 0.40 }); m.patched = false; return { mesh: m, maps: picture(F) }; },
      closed: false,
    },
    'organs.tent': {
      mat: { family: 'wet' }, close: { px: 1160, seat: 0.6, Z: -1.5 }, outline: [0],
      levels: [{ tris: 10000, px: 60 }],
      seen: ['a wide low tent, all the way round', 'soft pale bands of ribs side by side', 'the diaphragm\'s long fibres running up into a white sheet', 'fine forked vessels in a thin wet skin'],
      build(F) { const p = parts(F), m = thin(F, litThere(F, p.tent, p.bvh, { floor: 0.30, glow: 0.05, reach: 1.2 }), 9800); m.patched = false; m.thick.fill(0.1); m.thickMax = 0.1; m.from = m.pos.slice(); m.fromN = m.nrm.slice(); return { mesh: m, maps: lined(F)}; },
      closed: false,
    },
    'organs.open': {
      mat: { family: 'wet' }, close: { px: 1160, seat: 1.2, Z: -1.2 }, outline: [0],
      levels: [{ tris: 4600, px: 60 }],
      seen: ['the far half of the tent, from the inside, its upper line one long bow'],
      build(F) { const p = parts(F), m = litThere(F, story(F, cutaway(F).inner), p.floor, { floor: 0.45, glow: 0.20 }); m.patched = false; m.thick.fill(0.1); m.thickMax = 0.1; m.from = m.pos.slice(); m.fromN = m.nrm.slice(); return { mesh: m }; },
      closed: false,
    },
    'organs.edge': {
      mat: { family: 'wet' }, close: { px: 1160, seat: 1.2, Z: -1.2 }, outline: [0],
      levels: [{ tris: 6000, px: 60 }],
      seen: ['the wall\'s cut edge along that bow: lining, muscle, fat, skin', 'a strip of skin outside it'],
      build(F) { const p = parts(F), m = litThere(F, story(F, cutaway(F).edge), p.floor, { floor: 0.55, glow: 0.35 }); m.patched = false; m.from = m.pos.slice(); m.fromN = m.nrm.slice(); return { mesh: m }; },
      closed: false,
    },
    'organs.liver': {
      mat: { family: 'wet' }, close: { px: 700, seat: 0.95, Z: -1.0 }, outline: [0],
      levels: [{ tris: 7500, px: 60 }],
      seen: ['a broad brown-red back', 'one sharp lower edge with two notches', 'a soft pale cord in the cleft between two lobes'],
      build(F) { const p = parts(F), own = p.liver.kind.slice(), m = lit(F, p.liver, p.bvh, { floor: 0.22 }); m.kind.set(own); return { mesh: thin(F, seen(F, m, p.floor), 7200, q => (Math.hypot(q[0], q[2]) < 0.33 ? 60 : 1)), maps: { 'organs.comb': comb(F) } }; },
      closed: false,
    },
    'organs.near': {
      mat: { family: 'wet', grain: true }, close: { px: 700, seat: 0.95, Z: -1.0 }, outline: [2, 13, 14],
      levels: [{ tris: 11000, px: 60 }],
      seen: ['the round green end of the gallbladder', 'a bend of bowel in pouches', 'the stomach\'s smooth shoulder', 'an apron of yellow fat with a hem', 'pink coils of small bowel beyond it'],
      build(F) { const p = parts(F), m = thin(F, seen(F, lit(F, p.near, p.bvh, { floor: 0.30 }), p.floor, 200), 10500); return { mesh: m, anchors: { 'organs.near.first': early(F, m) } }; },
      closed: false,
    },
  },
};
