// The weave of one lobule for tissue.mjs and cells.mjs (S6): liver cells in plates one cell thick that run, winding near the border and straighter towards the vein, fork, end
// and join; between two plates a channel of blood, ragged, now narrow, now wide, and all channels are one net. How it is made: lines that keep their distance are grown along the way
// to the vein (plates), cells are set along them, and each pair of neighbours either shares a face or has blood between them. A channel is no line of its own: it
// is what is left between two cells, so it can neither cross one nor stop in one. Everything in thousandths of a millimetre from the focus, [x, z]. Made up, from a seed; beside
// the focus the cells are PL's (the plate through our cell and the two next to it).
import { delaunay } from './tissue-net.mjs';
import { rng } from './lobules.mjs';
const { hypot, min, max, floor, sin, cos, atan2, abs, sqrt, exp, log, PI } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const PITCH = 36, LONG = 25, HALF = 5;   // (from plate to plate, from cell to cell in one, half a channel)
// a smooth wander between -1 and 1 over a plane, one a seed
export function wander(seed) {
  const h = (i, j) => { let n = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(seed, 1274126177); n = Math.imul(n ^ n >>> 13, 1103515245); n ^= n >>> 16; n = Math.imul(n, 2246822519); return ((n ^ n >>> 13) >>> 0) / 2147483648 - 1; };
  return (x, y) => { const i = floor(x), j = floor(y), a = x - i, b = y - j, s = a * a * a * (a * (6 * a - 15) + 10), t = b * b * b * (b * (6 * b - 15) + 10); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; };
}
class Bins { constructor(b) { this.b = b; this.M = new Map(); } add(p, v) { const k = floor(p[0] / this.b) * 65536 + floor(p[1] / this.b), l = this.M.get(k); if (l) l.push(v); else this.M.set(k, [v]); } *near(p, r = 1) { const i = floor(p[0] / this.b), j = floor(p[1] / this.b); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const l = this.M.get((i + a) * 65536 + j + b); if (l) yield* l; } } }

// m: the vein's middle, out: the outline, isles: [[x, z, r]] where vessels stand, given: [[x, z, plate]] cells that are laid already, the first of them ours
export function weave({ m, out, isles = [], seed, vein = 65, given = [] }) {
  const R = rng(seed * 7919 + 11), n1 = wander(seed * 5 + 1), n2 = wander(seed * 5 + 2), n3 = wander(seed * 5 + 3), calm = given.length ? p => smooth(48, 130, hypot(p[0], p[1])) : () => 1;
  const edge = p => { let d = 1e9; const n = out.length; for (let k = 0; k < n; k++) { const a = out[k], b = out[(k + 1) % n], ux = b[0] - a[0], uz = b[1] - a[1], l = hypot(ux, uz); if (l < 1) continue; d = min(d, ((p[0] - a[0]) * uz - (p[1] - a[1]) * ux) / l * turnS); } return d; };
  const turnS = (() => { let s = 0; out.forEach((a, k) => { const b = out[(k + 1) % out.length]; s += a[0] * b[1] - b[0] * a[1]; }); return s > 0 ? -1 : 1; })();
  // (inside: off the border, off the vein, off the islands)
  const wideAt = Math.sqrt(abs(out.reduce((s, a, k) => { const b = out[(k + 1) % out.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2 / PI);
  const free = (p, b = 0) => edge(p) > b - 14 && hypot(p[0] - m[0], p[1] - m[1]) > vein + 13 + b && isles.every(q => hypot(p[0] - q[0], p[1] - q[1]) > q[2] + b);
  const way = p => { const x = m[0] - p[0], z = m[1] - p[1], l = hypot(x, z) || 1, t = smooth(vein, 0.95 * wideAt, l), a = calm(p) * ((0.30 + 0.75 * t) * n1(p[0] / 120, p[1] / 120) * 1.5 + (0.22 + 0.40 * t) * n2(p[0] / 47, p[1] / 47) * 1.4), c = cos(a), s = sin(a); return [(x * c - z * s) / l, (x * s + z * c) / l]; };
  const apart = p => PITCH * (1 + 0.10 * calm(p) * n3(p[0] / 70, p[1] / 70));
  const P = new Bins(40), near = (p, own) => { let d = 60; for (const q of P.near(p)) if (q.l !== own) d = min(d, hypot(p[0] - q.p[0], p[1] - q.p[1])); return d; }, lines = [], STEP = 4;
  const grow = (L, own = -1, most = 0) => {   // (a line drawn on at both ends)
    for (const dir of [1, -1]) {
      const long = most || (90 + 380 * R() * R() + 60 * R()) * (0.6 + 0.8 * (1 - smooth(vein, wideAt, hypot(L[0][0] - m[0], L[0][1] - m[1])))); let p = dir > 0 ? L[L.length - 1] : L[0], last = L.length > 1 ? (dir > 0 ? [p[0] - L[L.length - 2][0], p[1] - L[L.length - 2][1]] : [p[0] - L[1][0], p[1] - L[1][1]]) : null;
      for (let s = 0; s < long; s += STEP) {
        let w = way(p); if (last && w[0] * last[0] + w[1] * last[1] < 0) w = [-w[0], -w[1]]; if (!last && dir < 0) w = [-w[0], -w[1]];
        const q = [p[0] + w[0] * STEP, p[1] + w[1] * STEP]; if (!free(q) || near(q, own) < 0.70 * apart(q)) break;
        let self = false; for (let j = 0; j < L.length && !self; j++) { const o = dir > 0 ? L[L.length - 1 - j] : L[j]; if (j > 14 && hypot(o[0] - q[0], o[1] - q[1]) < 0.8 * PITCH) self = true; } if (self) break;
        p = q; last = w; if (dir > 0) L.push(p); else L.unshift(p);
      }
    } return L;
  };
  const take = (L, own) => { const l = lines.length; lines.push({ L, own }); for (const p of L) P.add(p, { p, l }); return L; };
  const queue = [], plates = new Map(); given.forEach((c, i) => { if (!plates.has(c[2])) plates.set(c[2], []); plates.get(c[2]).push(i); });
  for (const I of plates.values()) { I.sort((a, b) => given[a][0] - given[b][0]); const L = []; I.forEach((i, k) => { const a = given[i]; if (k) { const b = given[I[k - 1]], n = Math.ceil(hypot(a[0] - b[0], a[1] - b[1]) / STEP); for (let j = 1; j < n; j++) L.push([b[0] + (a[0] - b[0]) * j / n, b[1] + (a[1] - b[1]) * j / n]); } L.push([a[0], a[1]]); }); queue.push(take(L, I)); }
  { const n = lines.length; for (let l = 0; l < n; l++) { const o = lines[l]; const had = o.L.length, was = o.L.slice(); grow(o.L, l, 260); for (const p of o.L) if (!was.includes(p)) P.add(p, { p, l }); void had; } }
  if (!queue.length) queue.push(take(grow([[m[0] + 0.5 * wideAt, m[1] + 5]])));
  while (queue.length) { const L = queue.shift(); for (let i = 2; i < L.length; i += 5) for (const s of R() < 0.5 ? [1, -1] : [-1, 1]) { const p = L[i], w = way(p), a = apart(p) * 1.001, q = [p[0] - w[1] * s * a, p[1] + w[0] * s * a]; if (free(q) && near(q) >= 0.97 * apart(q)) queue.push(take(grow([q]))); } }
  for (let i = 0; i < 6000; i++) { const a = 2 * PI * R(), r = 1.5 * wideAt * sqrt(R()), q = [m[0] + r * cos(a), m[1] + r * sin(a)]; if (free(q) && near(q) >= 0.9 * apart(q)) take(grow([q])); }
  // the cells along them; now and then a channel crosses the plate (another plate from there on)
  const C = given.map(c => ({ p: [c[0], c[1]], plate: -1, fix: true })); let plate = 0;
  for (const { L, own } of lines) {
    plate++; const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const all = S[S.length - 1], at = q => { let i = 1; while (i < L.length - 1 && S[i] < q) i++; const f = L.length > 1 ? (q - S[i - 1]) / (S[i] - S[i - 1] || 1) : 0, a = L[i - 1] || L[0], b = L[i] || L[0]; return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], u: [b[0] - a[0], b[1] - a[1]] }; };
    const set = (q, run) => { const { p, u } = at(q), l = hypot(...u) || 1, o = 4.4 * (2 * R() - 1) * calm(p), c = [p[0] - u[1] / l * o, p[1] + u[0] / l * o]; if (free(c, -4)) C.push({ p: c, plate: run }); };
    if (own) { const I = own; I.forEach(i => { C[i].plate = plate; }); const ds = I.map(i => { let b = 0; L.forEach((p, k) => { if (hypot(p[0] - given[i][0], p[1] - given[i][1]) < hypot(L[b][0] - given[i][0], L[b][1] - given[i][1])) b = k; }); return S[b]; }), lo = min(...ds), hi = max(...ds); let k = 0; for (let q = hi + LONG * (0.85 + 0.35 * R()); q < all + 6; q += LONG * (0.85 + 0.4 * R())) set(q, plate + (k++, 0)); for (let q = lo - LONG * (0.85 + 0.35 * R()); q > -6; q -= LONG * (0.85 + 0.4 * R())) set(q, plate); continue; }
    const n = max(1, Math.round((all + 0.8 * LONG) / LONG)), W = []; let run = 4 + floor(9 * R()); for (let k = 0; k < n; k++) { W.push(0.8 + 0.45 * R()); if (--run <= 0 && k < n - 2) { W.push(-0.35); run = 4 + floor(9 * R()); } }
    const sum = W.reduce((a, b) => a + abs(b), 0), len = all + 0.8 * LONG; let s = -0.4 * LONG; for (const w of W) { const a = abs(w) / sum * len; if (w < 0) { plate++; s += a; continue; } set(s + a / 2, plate); s += a; }
  }
  // (no hole wider than a cell; what fills it belongs to the plate next to it)
  { const G = new Bins(40); C.forEach(c => G.add(c.p, c)); for (let i = 0; i < 40000; i++) { const a = 2 * PI * R(), r = 1.5 * wideAt * sqrt(R()), q = [m[0] + r * cos(a), m[1] + r * sin(a)]; if (!free(q, 2)) continue; let d = 60, o = null; for (const c of G.near(q)) { const e = hypot(c.p[0] - q[0], c.p[1] - q[1]); if (e < d) { d = e; o = c; } } if (d < 29) continue; const c = { p: q, plate: o && d < 33 ? o.plate : ++plate }; C.push(c); G.add(q, c); } }
  // what stands too close makes room
  for (let t = 0; t < 24; t++) { const G = new Bins(40); C.forEach((c, i) => G.add(c.p, i)); C.forEach((a, i) => { for (const j of G.near(a.p)) { if (j >= i) continue; const b = C[j], dx = a.p[0] - b.p[0], dz = a.p[1] - b.p[1], d = hypot(dx, dz) || 1e-3, want = a.plate === b.plate ? 21 : 31; if (d >= want) continue; const k = 0.28 * (want - d) / d, ka = a.fix ? 0 : b.fix ? 2 * k : k, kb = b.fix ? 0 : a.fix ? 2 * k : k; a.p[0] += dx * ka; a.p[1] += dz * ka; b.p[0] -= dx * kb; b.p[1] -= dz * kb; } }); }
  // ---- who is next to whom, and what is between the two
  const pts = C.map(c => c.p), ghosts = []; for (let k = 0, n = 90; k < n; k++) { const a = 2 * PI * k / n; ghosts.push([m[0] + 2.2 * wideAt * cos(a), m[1] + 2.2 * wideAt * sin(a)]); }
  const T = delaunay([...pts, ...ghosts]), nb = pts.map(() => new Map()), last = new Map(); C.forEach((c, i) => { if (!last.has(c.plate)) last.set(c.plate, []); last.get(c.plate).push(i); });
  const mate = (i, j) => { const a = pts[i], b = pts[j], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, near0 = given.length && hypot(x, z) < 66; if (C[i].plate === C[j].plate) return hypot(a[0] - b[0], a[1] - b[1]) < 46; return !near0 && n3(x / 26 + 40, z / 26) + 0.35 * n3(x / 9, z / 9 + 30) > 0.52; };   // (in places two plates lie face to face, or one runs into the other)
  const halfAt = (x, z) => { const k = given.length ? smooth(26, 60, hypot(x, z)) : 1; return HALF * (1 + k * (0.36 * n1(x / 21 + 9, z / 21) + 0.30 * n2(x / 60, z / 60 + 5))); };
  for (const t of T) for (let k = 0; k < 3; k++) { const i = t[k], j = t[(k + 1) % 3]; if (i >= pts.length || j >= pts.length || nb[i].has(j)) continue; const a = pts[i], b = pts[j], h = mate(i, j) ? 0 : halfAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); nb[i].set(j, h); nb[j].set(i, h); }
  const cells = C.map(c => [...c.p, c.plate]);
  return { cells, nb, tris: T.filter(t => t.every(i => i < pts.length)), isles, m, vein };
}
// the channels as ways [[x, z]], each piece of the net once, the longest first: from corner to corner between the cells, on towards the vein
export function ways(W, keep = () => true) {
  const { cells: c, nb, tris: T, m } = W, mid = T.map(t => { const [a, b, d] = t.map(i => c[i]), k = 2 * (a[0] * (b[1] - d[1]) + b[0] * (d[1] - a[1]) + d[0] * (a[1] - b[1])), q = p => p[0] * p[0] + p[1] * p[1]; let o = [(q(a) * (b[1] - d[1]) + q(b) * (d[1] - a[1]) + q(d) * (a[1] - b[1])) / k, (q(a) * (d[0] - b[0]) + q(b) * (a[0] - d[0]) + q(d) * (b[0] - a[0])) / k]; const g = [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3], r = hypot(o[0] - g[0], o[1] - g[1]); if (r > 12) o = [g[0] + (o[0] - g[0]) * 12 / r, g[1] + (o[1] - g[1]) * 12 / r]; return o; });
  const side = new Map(), links = T.map(() => []); T.forEach((t, n) => { for (let k = 0; k < 3; k++) { const i = min(t[k], t[(k + 1) % 3]), j = max(t[k], t[(k + 1) % 3]), id = i * 65536 + j; if (!(nb[i].get(j) > 0)) continue; if (side.has(id)) { const o = side.get(id); links[n].push(o); links[o].push(n); } else side.set(id, n); } });
  const used = new Set(), id = (a, b) => min(a, b) * 65536 + max(a, b), r = n => hypot(mid[n][0] - m[0], mid[n][1] - m[1]), out = [], order = T.map((_, n) => n).filter(n => links[n].length && keep(mid[n])).sort((a, b) => r(b) - r(a));
  for (const s of order) for (;;) { let n = s, was = null; const L = [mid[s]]; for (let g = 0; g < 400; g++) { let best = null, e = -9; for (const o of links[n]) { if (used.has(id(n, o)) || !keep(mid[o])) continue; const d = [mid[o][0] - mid[n][0], mid[o][1] - mid[n][1]], l = hypot(...d) || 1, v = was ? (d[0] * was[0] + d[1] * was[1]) / l + 0.5 * (r(n) - r(o)) / l : (r(n) - r(o)) / l; if (v > e) { e = v; best = { o, d: d.map(x => x / l) }; } } if (!best || (was && e < -0.6)) break; used.add(id(n, best.o)); L.push(mid[best.o]); was = best.d; n = best.o; } if (L.length < 2) break; out.push(L); }
  // (rounded: corners cut twice)
  const soft = L => { for (let k = 0; k < 2; k++) { const q = [L[0]]; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(L[L.length - 1]); L = q; } return L; }, len = L => L.reduce((s, p, i) => (i ? s + hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0), 0);
  return out.map(soft).sort((a, b) => len(b) - len(a));
}
// the net as a field, for every place: cell(x, z) -> { w: which cell is nearest, q: how deep inside it, its corners rounded where blood runs by (minus: how far out in the blood), d: the way to the
// nearest channel (minus inside one: to its bank), o: who is next }. `ragged`: how far banks and seams waver
export const ROUND = 1.5;
export function fabric(W, { ragged = 1, own = null } = {}) {
  const { cells: c, nb } = W, G = new Bins(40), a1 = wander(71), a2 = wander(72), a3 = wander(73), a4 = wander(74), N = nb.map(M => [...M].map(([k, h]) => ({ k, h, l: hypot(c[k][0], 0) }))); c.forEach((p, i) => G.add(p, i));
  N.forEach((L, i) => { for (const e of L) e.l = hypot(c[e.k][0] - c[i][0], c[e.k][1] - c[i][1]); });
  const wob = (x, z) => { const k = ragged * (own ? smooth(17, 44, hypot(x, z)) : 1); return k ? [x + k * (2.3 * a1(x / 17, z / 17) + 1.0 * a2(x / 6.5, z / 6.5)), z + k * (2.3 * a3(x / 17, z / 17) + 1.0 * a4(x / 6.5, z / 6.5))] : [x, z]; };
  // how deep inside cell w a place is
  const deep = (w, x, z, x0, z0) => { const p = c[w], a = (p[0] - x) ** 2 + (p[1] - z) ** 2; let s = 0, d = 60, o = -1, m = 1e9; for (const e of N[w]) { const q = c[e.k], g = ((q[0] - x) ** 2 + (q[1] - z) ** 2 - a) / (2 * e.l), h = own && !e.k && !(e.h > 0) ? g : g - (e.h > 0 ? e.h : 0.06); if (own && !e.k && !(e.h > 0)) { const v = own(x0, z0) - 0.16; s += exp(-v / 0.4); if (v < m) { m = v; o = e.k; } continue; } s += exp(-min(40, max(-24, h / (e.h > 0 ? ROUND : 0.8)))); if (h < m) { m = h; o = e.k; } if (e.h > 0) d = min(d, h); } return { q: s > 0 ? -(d < m + 0.01 ? ROUND : 0.8) * log(s) : 30, d, o, m }; };
  const nearest = (x, z) => { let w = -1, a = 1e9; for (const k of G.near([x, z])) { const d = (c[k][0] - x) ** 2 + (c[k][1] - z) ** 2; if (d < a) { a = d; w = k; } } if (w < 0) for (const k of G.near([x, z], 3)) { const d = (c[k][0] - x) ** 2 + (c[k][1] - z) ** 2; if (d < a) { a = d; w = k; } } return w; };
  return { cells: c, near: N, wob, cell(x0, z0) { const [x, z] = wob(x0, z0); let w = nearest(x, z); if (w < 0) return { w, q: -9, d: -9, o: -1 }; if (own) { const s = own(x0, z0); if (s < 0) return { w: 0, q: -s, d: 60, o: -1 }; if (!w) { let a = 1e9; for (const e of N[0]) { const d = (c[e.k][0] - x) ** 2 + (c[e.k][1] - z) ** 2; if (d < a) { a = d; w = e.k; } } } const g = deep(w, x, z, x0, z0); if (g.d < 0 && s < 30) { g.d = max(g.d, -s); g.q = max(g.q, -s); } return { w, ...g }; } return { w, ...deep(w, x, z, x0, z0) }; }, inside(w, x0, z0) { const [x, z] = wob(x0, z0); return deep(w, x, z, x0, z0); } };
}
