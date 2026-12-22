// Many of one thing: even places on a ball, a flat area or a mesh, and the crowd that a file stores and FORMS.swarm draws.
import { GOLDEN, TAU, cross, sub, len, norm, mix3, dist } from './math.mjs';
import { count, at } from './mesh.mjs';

// n directions spread evenly over a ball (golden angle), as unit vectors
export const golden = n => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * GOLDEN; return [r * Math.cos(a), y, r * Math.sin(a)]; });
// places in a flat area at least d apart, as dense as that allows (Bridson). area: [x0, y0, x1, y1], or { box, inside(x, y) };
// d: a number or a function of the place. -> [[x, y], ..]
export function poisson(area, d, rng) {
  const [x0, y0, x1, y1] = area.box || area, ok = area.inside || (() => true), D = typeof d === 'function' ? d : () => d, out = []; let dm = Infinity;
  for (let i = 0; i < 64; i++) dm = Math.min(dm, D(x0 + (x1 - x0) * rng(), y0 + (y1 - y0) * rng())); dm = Math.max(dm * 0.7, Math.max(x1 - x0, y1 - y0) / 4000);
  const c = dm / Math.SQRT2, H = new Map(), key = (i, j) => i * 100003 + j, act = [];
  const fits = (p, r) => { if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1 || !ok(p[0], p[1])) return false; const n = Math.ceil(r / c), a = Math.floor((p[0] - x0) / c), b = Math.floor((p[1] - y0) / c); for (let i = a - n; i <= a + n; i++) for (let j = b - n; j <= b + n; j++) { const l = H.get(key(i, j)); if (l) for (const q of l) if (Math.hypot(q[0] - p[0], q[1] - p[1]) < r) return false; } return true; };
  const add = p => { const k = key(Math.floor((p[0] - x0) / c), Math.floor((p[1] - y0) / c)), l = H.get(k); if (l) l.push(p); else H.set(k, [p]); out.push(p); act.push(p); };
  for (let s = 0; s < 400; s++) {   // (starts again where an island of the area has none yet)
    const p = [x0 + (x1 - x0) * rng(), y0 + (y1 - y0) * rng()]; if (fits(p, D(...p))) add(p);
    while (act.length) { const i = Math.floor(rng() * act.length), q = act[i]; let got = false; for (let k = 0; k < 24; k++) { const r = D(...q), a = rng() * TAU, e = r * (1 + rng()), w = [q[0] + e * Math.cos(a), q[1] + e * Math.sin(a)]; if (fits(w, D(...w))) { add(w); got = true; break; } } if (!got) act.splice(i, 1); }
  }
  return out;
}
// n places on a mesh, by area times weight(p, normal, triangle); far: at least that far apart -> [{ p, n, f, w }]
export function onMesh(m, n, weight, rng, { far = 0 } = {}) {
  const F = m.idx.length / 3, S = new Float64Array(F + 1);
  for (let f = 0; f < F; f++) { const [a, b, c] = [0, 1, 2].map(k => at(m.pos, m.idx[3 * f + k])), N = cross(sub(b, a), sub(c, a)), A = len(N) / 2, mid = a.map((v, k) => (v + b[k] + c[k]) / 3); S[f + 1] = S[f] + A * (weight ? Math.max(0, weight(mid, norm(N), f)) : 1); }
  const out = [], H = new Map(), c = far || 1; let miss = 0;
  while (out.length < n && miss < n * 30 && S[F] > 0) {
    const x = rng() * S[F]; let lo = 0, hi = F; while (hi - lo > 1) { const q = (lo + hi) >> 1; if (S[q] <= x) lo = q; else hi = q; }
    const u = Math.sqrt(rng()), v = rng(), w = [1 - u, u * (1 - v), u * v], T = [0, 1, 2].map(k => m.idx[3 * lo + k]), P = [0, 1, 2].map(k => T.reduce((s, i, j) => s + m.pos[3 * i + k] * w[j], 0));
    if (far) { const g = P.map(q => Math.floor(q / c)); let near = false; for (let i = -1; i < 2 && !near; i++) for (let j = -1; j < 2 && !near; j++) for (let k = -1; k < 2 && !near; k++) for (const q of H.get(`${g[0] + i},${g[1] + j},${g[2] + k}`) || []) if (dist(q, P) < far) { near = true; break; } if (near) { miss++; continue; } const k = g.join(','); if (H.has(k)) H.get(k).push(P); else H.set(k, [P]); }
    out.push({ p: P, n: norm([0, 1, 2].map(k => T.reduce((s, i, j) => s + m.nrm[3 * i + k] * w[j], 0))), f: lo, w });
  }
  return out;
}
// crowd(list, { of, leave(item) -> [Zin, Zout] }) -> Crowd. An item: { p, s (scale, 1), q ([x, y, z, w]), tint ([r, g, b],
// a colour in linear light), ao, win ([Z in, Z out]) }. Z falls as the story goes: a thing is drawn while
// Zout < Z <= Zin. Stored by Zout rising, so what leaves first is last and a frame draws a prefix; `of`: the mesh it copies
export function crowd(list, { of, leave } = {}) {
  const W = list.map(i => i.win || (leave ? leave(i) : [99, -99])), O = list.map((_, i) => i).sort((a, b) => W[a][1] - W[b][1] || W[b][0] - W[a][0] || a - b), n = list.length;
  const c = { of, n, pos: new Float32Array(4 * n), quat: new Float32Array(4 * n), tint: new Float32Array(4 * n), win: new Float32Array(2 * n) };
  O.forEach((i, k) => { const q = list[i]; if (!(W[i][0] >= W[i][1])) throw new Error(`crowd: item ${i} comes at ${W[i][0]}, after it leaves at ${W[i][1]}`); c.pos.set([...q.p, q.s === undefined ? 1 : q.s], 4 * k); c.quat.set(q.q || [0, 0, 0, 1], 4 * k); c.tint.set([...(q.tint || [1, 1, 1]).slice(0, 3), q.ao !== undefined ? q.ao : q.tint && q.tint.length > 3 ? q.tint[3] : 1], 4 * k); c.win.set(W[i], 2 * k); });
  return c;
}
// how many of a crowd (or of a mesh's clusters) are still there at Z: those with Zout < Z, one search
export function prefix(zout, Z, stride = 1, first = 0) { let a = 0, b = Math.floor((zout.length - first + stride - 1) / stride); while (a < b) { const m = (a + b) >> 1; if (zout[first + m * stride] < Z) a = m + 1; else b = m; } return a; }
export { count, mix3 };
