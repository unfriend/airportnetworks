// data/organs.bin: what the trunk holds and the window cut into its wall (S5; docs/history/all-the-way-in-3/03-body.md, 3.7 to
// 3.10). Everything is worked in millimetres of the body's frame P and turned here to the story's axes about the focus; one unit
// is 0.1 m (ZF('size_liver') / 2), for the parts the body level draws as well (sets/inner.js scales them).
//   organs.window  the wall round the opening, six layers and the arch of cartilage; its coarse level grows out of nothing at the skin's edge
//   organs.liver   the liver with its ligament and the gallbladder; within 32 mm of the axis the ball the lobules lie in
//   organs.cage    ribs 4 to 12, breastbone, and the trunk's far wall
//   organs.rest    lungs, heart, diaphragm, stomach, large and small bowel
//   organs.comb    a picture: the lobules' plan as it shows under the capsule (red), hair-fine vessels (green), a mottle (blue)
// The parts: organs-base (places, layers, colours), -quilt (cushions), -wall, -liver, -cage, -gut.
import { PL } from '../sets/places.js';
import { FO, D2R, toStory, toBody, clamp, mix, smooth, bell, noise3 } from './organs-base.mjs';
import { rng, fbm } from '../../../../tools/forms/math.mjs';
import { wall, place, on, stand, PART } from './organs-wall.mjs';
import { liver, ligament, gallbladder } from './organs-liver.mjs';
import { cage, shell, strips } from './organs-cage.mjs';
import { gut, rope } from './organs-gut.mjs';

export const COMB = 0.56;   // the picture's side, units
const bearing = p => { const q = toBody(p), dx = q[0] - FO[0], dy = q[1] - FO[1]; return Math.atan2(dx - dy, dx + dy) / D2R; };
const put = (F, m) => place(F, strips(m));
// light baked in, kept off black: wet flesh passes light on
const lit = (F, m, o, floor = 0.22) => { const own = m.ao.slice(); m.ao.fill(1); F.light(m, { sun: F.D3_SUN, spread: 3, rays: 48, even: 1, bounce: 0.15, skin: 0.004, ...o }); for (let i = 0; i < F.count(m); i++) { m.ao[i] = (floor + (1 - floor) * m.ao[i]) * own[i]; m.sun[i] *= 0.4 + 0.6 * own[i]; } return m; };
// a baked value spread to the neighbours a few times: no ragged teeth where a shadow's edge crosses the net
const spread = (m, k, times) => { const v = m[k], n = v.length, a = new Float32Array(n), w = new Float32Array(n); for (let t = 0; t < times; t++) { a.fill(0); w.fill(0); for (let f = 0; f < m.idx.length; f += 3) for (let q = 0; q < 3; q++) { const i = m.idx[f + q], j = m.idx[f + (q + 1) % 3]; a[i] += v[j]; w[i]++; a[j] += v[i]; w[j]++; } for (let i = 0; i < n; i++) if (w[i]) v[i] = 0.4 * v[i] + 0.6 * a[i] / w[i]; } return m; };
const thin = (m, by) => { for (let i = 0; i < m.thick.length; i++) m.thick[i] = by(m.kind[4 * i]); return m; };

// only what can be seen from somewhere above the body is kept: a triangle none of whose corners or middle has a free way out in any
// of 40 directions goes (its neighbours stay, so no edge shows). `others`: what else stands in the way; `low`: the lowest look, degrees
function bare(F, m, others = [], low = 9) {
  const B = F.bvh([m, ...others]), D = []; for (let i = 0; i < 40; i++) { const h = Math.sin(low * D2R) + (1 - Math.sin(low * D2R)) * (i + 0.5) / 40, r = Math.sqrt(1 - h * h), a = i * 2.39996; D.push([r * Math.cos(a), h, r * Math.sin(a)]); }
  const I = m.idx, n = F.count(m), T = I.length / 3, see = new Uint8Array(n), up = new Uint8Array(T), P = i => F.at(m.pos, i), Nn = i => F.at(m.nrm, i), free = (p, q) => D.some(d => d[0] * q[0] + d[1] * q[1] + d[2] * q[2] > 0.02 && !B.hit([0, 1, 2].map(k => p[k] + q[k] * 0.003 + d[k] * 0.002), d, 8));
  for (let t = 0; t < T; t++) { const v = [I[3 * t], I[3 * t + 1], I[3 * t + 2]], p = v.map(P), q = v.map(Nn), c = [0, 1, 2].map(k => (p[0][k] + p[1][k] + p[2][k]) / 3), w = [0, 1, 2].map(k => (q[0][k] + q[1][k] + q[2][k]) / 3); if (free(c, w) || [0, 1, 2].some(j => free([0, 1, 2].map(k => 0.8 * p[j][k] + 0.2 * c[k]), q[j]))) { up[t] = 1; for (const i of v) see[i] = 1; } }
  const keep = []; for (let t = 0; t < T; t++) if (up[t] || (see[I[3 * t]] + see[I[3 * t + 1]] + see[I[3 * t + 2]]) > 1) keep.push(I[3 * t], I[3 * t + 1], I[3 * t + 2]);
  return F.picked(m, keep);
}

// the lobules' own plan, drawn out over the whole dome: ours where PL.lob has them, the same sort of lattice beyond
function comb(F) {
  const N = 1024, mm = COMB * 100, P = PL.lob.seeds.map(p => [p[0] * 1000, p[1] * 1000]), r = rng(77), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), h = Math.sqrt(3) / 2;
  for (let j = -36; j <= 36; j++) for (let i = -36; i <= 36; i++) { const x = i + (j & 1) / 2, y = j * h, d = Math.hypot(x, y); if (d < 13.0 || Math.max(Math.abs(x), Math.abs(y)) > mm / 2 + 2) continue; P.push([x + 0.28 * g(), y + 0.28 * g()]); }
  const cell = new Map(), key = (a, b) => a * 1000 + b; P.forEach((p, i) => { const k = key(Math.floor(p[0]), Math.floor(p[1])); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); });
  const n = noise3(5), n2 = noise3(6), tone = P.map(() => r());
  // hair-fine vessels lying on the capsule: five little trees, each coming in over the edge and forking as it thins, no two ways crossing back
  const V = []; const go = (x, y, a, w, len, deep, k) => { const home = a; for (let i = 0; i < len; i++) { a += 0.13 * n(x / 7, y / 7, k + deep * 3) + 0.05 * (home - a); const X = x + 0.5 * Math.cos(a), Y = y + 0.5 * Math.sin(a); V.push([x, y, X, Y, w]); x = X; y = Y; w *= 0.988; if (deep < 3 && i > 5 && (i + k * 3) % (9 - 2 * deep) === 0) { const side = ((i / 3 | 0) + deep) % 2 ? 1 : -1; go(x, y, a + side * (0.55 + 0.25 * r()), w * 0.62, Math.round((len - i) * (0.55 + 0.25 * r())), deep + 1, k); a -= side * 0.10; } } };
  for (let k = 0; k < 5; k++) { const a = [0.35, 1.75, 2.75, 4.05, 5.35][k]; go(Math.cos(a) * 27, Math.sin(a) * 27, a + Math.PI + 0.7 * (r() - 0.5), 0.30, [38, 26, 34, 24, 32][k], 0, k); }
  const line = new Float32Array(N * N); for (const [x, y, X, Y, w] of V) { const s = N / mm, m = Math.ceil((w + 0.1) * s); for (let q = 0; q <= 8; q++) { const cx = (mix(x, X, q / 8) / mm + 0.5) * N, cy = (mix(y, Y, q / 8) / mm + 0.5) * N; for (let b = Math.floor(cy - m); b <= cy + m; b++) for (let a = Math.floor(cx - m); a <= cx + m; a++) if (a >= 0 && b >= 0 && a < N && b < N) { const d = Math.hypot(a + 0.5 - cx, b + 0.5 - cy) / s, v = 1 - smooth(w * 0.5, w * 0.5 + 0.06, d); if (v > line[b * N + a]) line[b * N + a] = v; } } }
  return F.image(N, N, (u, v, i, j) => {
    const x = (u - 0.5) * mm, y = (v - 0.5) * mm; let a = 1e9, b = 1e9, w = 0; const ix = Math.floor(x), iy = Math.floor(y); for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) for (const k of cell.get(key(ix + p, iy + q)) || []) { const d = (P[k][0] - x) ** 2 + (P[k][1] - y) ** 2; if (d < a) { b = a; a = d; w = k; } else if (d < b) b = d; }
    const e = (Math.sqrt(b) - Math.sqrt(a)) / 2, vein = bell(Math.sqrt(a) / 0.13), out = smooth(28, 20, Math.max(Math.abs(x), Math.abs(y)));   // (e: near enough the way to the wall between two)
    return [mix(0.5, clamp((0.62 + 0.38 * tone[w]) * smooth(0, 0.16, e) * (1 - 0.55 * vein)), out), line[Math.floor(j) * N + Math.floor(i)] * out || 0, 0.5 + 0.5 * out * fbm(n2, x / 6, y / 6, 2, 3)];
  }, { raw: true });
}

export default {
  file: 'organs', unit: 0.1, uses: [], sun: null,
  models: {
    'organs.window': {
      mat: { family: 'wet', grain: true }, close: { px: 1160, seat: 0.51, Z: -1.05 }, outline: [PART.skin],
      levels: [{ tris: 29000, px: 440 }, { tris: 5200, px: 150 }],
      seen: ['skin as a clean rolled lip', 'two storeys of fat lobules with a pale sheet between, cushions and not gravel', 'a silky pale sheath', 'muscle as long strands on the far right, as cut ends ahead', 'an arch of pearly cartilage held in the wall, one rib cut', 'the diaphragm coming out from under the arch', 'a glassy lining lying on the liver'],
      build(F) {
        const P = wall(F), all = put(F, F.merge(Object.values(P).map(q => strips(q)))); lit(F, all, { reach: 0.25, spread: 6 }, 0.38); spread(all, 'sun', 4); for (let i = 0; i < all.sun.length; i++) all.sun[i] = 0.24 + 0.76 * all.sun[i];
        const m = bare(F, all, [put(F, liver(F, { N: 48, dome: [10, 20, 32], out: 6, back: 5 }))]); thin(m, k => (k === PART.fat || k === PART.deep ? 0.055 : k === PART.arch ? 0.045 : k === PART.sheet || k === PART.lining ? 0.012 : 0.2));
        const L = F.levels(m, this.levels, { weight: (p, n, i, q) => ({ [PART.muscle]: 1.5, [PART.fat]: 1.5, [PART.arch]: 3, [PART.bone]: 9, [PART.vessel]: 40, [PART.skin]: 60, [PART.sheath]: 1.5, [PART.lining]: 8 }[q.kind[4 * i]] || 1) });
        // the coarse level starts with every point on the skin's edge at its own bearing: a line, no surface at all. From there the wall
        // grows down as the skin over it lets go
        { const c = L[1], n = F.count(c); c.from = new Float32Array(3 * n); c.fromN = Float32Array.from(c.nrm); for (let i = 0; i < n; i++) { const p = F.at(c.pos, i), b = bearing(p), q = toStory(on('skin', b, 0.24)), s = F.at(c.nrm, i); F.put(c.from, i, q); void s; } }
        return { mesh: L };
      },
    },
    'organs.liver': {
      mat: { family: 'wet', cut: 'plane' }, close: { px: 384, seat: 0.95, Z: -0.4 }, outline: [0],
      levels: [{ tris: 10900, px: 60 }],
      seen: ['a big right lobe and a thin left one, a pale fold between them', 'one sharp lower edge with two notches', 'the round end of a green gallbladder looking out under the edge', 'a wet highlight that slides'],
      build(F) {
        const parts = [liver(F), ligament(F), gallbladder(F)].map(m => put(F, m)), m = F.merge(parts); const own = m.kind.slice(); lit(F, m, { reach: 0.3, thick: 0.12 }, 0.35); m.kind.set(own);
        return { mesh: F.levels(m, this.levels, { weight: (p, n, i, q) => (q.kind[4 * i] === 3 ? 0.08 : q.kind[4 * i] ? 0.6 : Math.hypot(p[0], p[2]) < 0.34 ? 6 : 1.6) }), maps: { 'organs.comb': comb(F) } };
      },
      closed: false,
    },
    // (the next two are seen under the glass alone, at their clearest about Z -.2: they are measured there.
    // One level each: they are there for 0.6 of a decade only)
    'organs.cage': {
      mat: { family: 'wet', grain: true }, close: { px: 328, seat: 1.0, Z: -0.2 }, outline: [PART.bone],
      levels: [{ tris: 7400, px: 100 }],
      seen: ['ribs that go round, drop and end in cartilage', 'the lower ones joining into one arch each side', 'a breastbone with its little sword', 'the far wall of the trunk with the spine'],
      build(F) {
        const a = put(F, cage(F)), b = put(F, shell(F)), all = F.merge([a, b]); lit(F, all, { reach: 0.35, sun: undefined }, 0.4); all.sun.fill(0.6); const m = bare(F, all); thin(m, () => 0.2);
        return { mesh: F.levels(m, this.levels, { weight: (p, n, i, q) => (q.kind[4 * i] === PART.dia ? 0.05 : 1) }) };
      },
      closed: false,
    },
    'organs.rest': {
      mat: { family: 'wet', grain: true }, close: { px: 292, seat: 1.0, Z: -0.2 }, outline: [12, 13, 14, 15],
      levels: [{ tris: 19700, px: 100 }],
      seen: ['two soft lungs with slanting clefts and hollow bases, a heart between them that points left', 'a stomach like a J', 'a large bowel in pouches framing the small one', 'the small bowel as one folded tube', 'nothing floating'],
      build(F) {
        const parts = Object.values(gut(F)).map(q => put(F, q)), all = F.merge(parts), li = put(F, liver(F, { N: 48, dome: [10, 20, 32], out: 6, back: 5 })); lit(F, all, { reach: 0.4, bvh: F.bvh([all, li]) }, 0.36); const m = bare(F, all, [li, put(F, shell(F))], 15); thin(m, () => 0.2);
        return { mesh: F.levels(m, this.levels, { weight: (p, n, i, q) => ({ 11: 0.12, 6: 0.12, 9: 0.4, 1: 0.5, 13: 1.6, 14: 2 }[q.kind[4 * i]] || 1) }), checks: [{ ok: rope().near > 23, say: `the loops of the small bowel never cross: closest middles ${rope().near.toFixed(1)} mm` }] };
      },
      closed: false,
    },
  },
};
void stand; void clamp;
