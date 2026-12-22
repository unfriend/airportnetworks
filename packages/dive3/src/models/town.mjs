// The world's shared lines: the Danube and its island, the canal, the ring road with its quay, the avenue, the town's
// areas. From dive's own map (dgrMap in packages/dive/src/sets/city.js: places after Vienna, not a map of it) and Natural
// Earth's Danube (geodata.js, public domain), with the corrections of 02-world.md, 2.1. Metres [east, north] of the spot.
import { rng, curve } from './lobules.mjs';
const { min, max, abs, hypot, PI, sin, cos, atan2 } = Math;
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const RING = [[-1745, 122], [-2398, -200], [-2501, -478], [-2642, -801], [-2568, -1145], [-2272, -1279], [-1916, -1445], [-1456, -1634], [-1197, -1279], [-1085, -967], [-848, -667], [-819, -423]];
export const NORTH_EAST = 750;
export const pairs = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
export const length = L => L.reduce((s, p, i) => s + (i ? hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0), 0);
// the nearest place of a line: { d, i, t, at, side } (side: + to the left of its way)
export function nearest(L, p) {
  let b = { d: Infinity };
  for (let i = 1; i < L.length; i++) {
    const a = L[i - 1], dx = L[i][0] - a[0], dy = L[i][1] - a[1], t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const at = [a[0] + dx * t, a[1] + dy * t], d = hypot(p[0] - at[0], p[1] - at[1]);
    if (d < b.d) b = { d, i: i - 1, t, at, side: Math.sign(dx * (p[1] - a[1]) - dy * (p[0] - a[0])) };
  }
  return b;
}
// a line moved to its left by off (a number, or a function of the length so far)
export const beside = (L, off) => { let s = 0; return L.map((p, i) => {
  if (i) s += hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]);
  const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, o = typeof off === 'function' ? off(s) : off;
  return [p[0] - dy / l * o, p[1] + dx / l * o];
}); };
// a line with only the points it needs: none left out strays by more than tol(place) (Douglas and Peucker)
export function thin(L, tol) {
  const keep = new Set([0, L.length - 1]), todo = [[0, L.length - 1]];
  while (todo.length) {
    const [a, b] = todo.pop(), S = [L[a], L[b]]; let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) { const d = nearest(S, L[i]).d / tol(L[i]); if (d > far) { far = d; at = i; } }
    if (far > 1) { keep.add(at); todo.push([a, at], [at, b]); }
  }
  return [...keep].sort((a, b) => a - b).map(i => L[i]);
}
export const inside = (P, q) => { let s = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > q[1]) !== (P[b][1] > q[1]) && q[0] < (P[b][0] - P[a][0]) * (q[1] - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) s = !s; return s; };

export function town(D) {   // D: dive.mjs's dive()
  const M = D.J('(() => { const m = dgrMap(); return { canal: m.canal.p, allee: m.allee.p, alte: m.alte.p, prater: m.prater, meadows: m.meadows, edge: m.edge, woods: m.woods, lobau: m.lobau, parks: m.parks, fair: m.fair, radials: m.radials.map(l => l.p), paths: m.paths.map(l => l.p) }; })()');
  const NE = D.J('(() => { const o = []; for (let i = 0; i < GEO.danube.length; i += 2) o.push(dgrM(GEO.danube[i], GEO.danube[i + 1])); return o; })()');
  const V = D.J('dgrM(GEO.ref[0], GEO.ref[1])'), out = {};
  // the one Danube line: Natural Earth's points, a smooth curve through them; seeded
  // meanders of at most 300 m from 12 km out (none within; none at the points' own sharp bends: the curve makes those)
  const step = p => min(2000, max(60, hypot(p[0], p[1]) / 200));
  const line = curve(NE, (a, b) => hypot(a[0] - b[0], a[1] - b[1]) / min(step(a), step(b)));
  const r = rng(1897), W = [0, 1, 2, 3, 4].map(k => ({ l: [5200, 7900, 11700, 17300, 3700][k], ph: r() * 2 * PI, a: [1, 0.8, 0.7, 0.6, 0.35][k] })), A = W.reduce((s, w) => s + w.a, 0);
  let s = 0; const S = line.map((p, i) => (s += i ? hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0));
  const off = line.map((p, i) => 300 * smooth(12000, 20000, hypot(p[0] - V[0], p[1] - V[1])) * W.reduce((q, w) => q + w.a * sin(2 * PI * S[i] / w.l + w.ph), 0) / A);
  let k = 0; out.danube = thin(beside(line, () => off[k++]).map((p, i) => (off[i] === 0 ? line[i] : p)), p => max(1.5, hypot(p[0], p[1]) / 3000));
  // the New Danube: the river's line moved to its left (north-east) bank, 480 m off, out of the river and back into it
  const near = out.danube.filter(p => p[1] < 9400 && p[1] > -7280 && p[0] > -4300 && p[0] < 12300), L = length(near);
  const ramp = q => 100 + 380 * smooth(0, 1800, min(q, L - q));
  out.newDanube = beside(near, ramp); out.island = beside(near, q => ramp(q) * 280 / 480).filter((p, i, a) => nearest(near, p).d > 175 + 25 && i > 1 && i < a.length - 2);
  // the canal: dive's line, its two mouths brought to the river (Natural Earth's river lies east of the real one)
  const mouth = p => nearest(out.danube, p).at, c = pairs(M.canal);
  out.canal = curve([mouth([-1500, 6700]), [-1880, 5560], ...c, [8100, -5760], mouth([9700, -5400])], 3);
  // the ring road: the table's points; its ends stop at the quay, which runs along the canal's old-town bank
  const ring = curve(RING, 8), quay = beside(out.canal, -(30 + 8 + 12)).filter(p => p[0] > -2700 && p[0] < 0 && p[1] < 2600);   // (its right: the south-west)
  const cut = ring.filter(p => { const n = nearest(out.canal, p); return n.d > 62 && n.side < 0; }), a = nearest(quay, cut[0]), b = nearest(quay, cut[cut.length - 1]);
  out.ring = [a.at, ...cut, b.at]; out.quay = [a.at, ...quay.slice(a.i + 1, b.i + 1), b.at];
  out.loop = out.ring.concat(out.quay.slice(1, -1).reverse());
  // the avenue as dive has it (its first tree 150 m along: PL.avenue), the old arm, the roads out from the new ring
  // (the old arm, like the towers and the park between it and the New Danube, 750 m to the east: NORTH_EAST)
  out.avenue = pairs(M.allee); out.alte = curve(pairs(M.alte).map(p => [p[0] + NORTH_EAST, p[1]]), 3);
  const pr = pairs(M.prater);
  out.radials = M.radials.map(p => {
    const P = pairs(p), n = P.findIndex(q => !inside(out.loop, q) && nearest(out.loop.concat([out.loop[0]]), q).d > 60), q = P[max(1, n)], from = P[max(0, n - 1)];
    let lo = from, hi = q; if (!inside(out.loop, lo)) lo = [-1800, -745];
    for (let m = 0; m < 40; m++) { const c2 = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]; if (inside(out.loop, c2)) lo = c2; else hi = c2; }
    // (dive's third road ends in the middle of our meadow, under dive's own lawn: here every road stops at the park)
    const R = [hi].concat(P.slice(max(1, n))), k2 = R.findIndex(x => inside(pr, x));
    if (k2 < 1) return R;
    let u = R[k2 - 1], w = R[k2]; for (let m = 0; m < 40; m++) { const c2 = [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2]; if (inside(pr, c2)) w = c2; else u = c2; }
    return R.slice(0, k2).concat([u]);
  });
  out.paths = M.paths.map(pairs);
  for (const n of ['prater', 'edge', 'woods', 'lobau']) out[n] = pairs(M[n]);
  out.meadows = M.meadows; out.parks = M.parks.map(p => (nearest(out.danube, p).side > 0 ? [p[0] + NORTH_EAST, p[1], p[2], p[3]] : p)); out.fair = M.fair;
  return out;
}
