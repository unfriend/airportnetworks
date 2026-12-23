// The larger vessels among the lobules, for tissue-plan.mjs and tissue-parts.mjs: small trees, cut along by the plane. A branch of the portal vein (with its
// artery and its duct beside it, in one pale sleeve) runs along the borders, divides, grows thinner and ends in the islands at the corners; a branch of the
// hepatic vein, a bare slit without a sleeve, gathers the veins in the middles of the lobules round it. The two kinds lie between each other like the fingers
// of two hands and never meet. Which way each runs is ours; how they divide, how thick they are and what they end in is the liver's (notes/S6.md).
import { field, VEIN } from './tissue-plan.mjs';
const { hypot, min, max, floor, sqrt, cos, sin, PI } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
// [where it comes from, the middle of what it serves, how far round that, portal?], um from the focus
const NEAR = [[[-8200, 3300], [-4300, 1500], 3000, 1], [[8300, -6400], [4400, -3700], 3000, 1], [[6800, 5600], [3900, 1900], 2500, 0], [[-5200, -9200], [-2500, -4900], 2900, 0], [[2600, -14200], [800, -9300], 3000, 1]];
let made = null;
// -> [{ portal, far, lines: [{ pts: [[x, z, half width]], leaf }] , ends: the corners it ends in }]
export function trees() {
  if (made) return made; const { lob, corners } = field(), nC = corners.length, at = i => (i < nC ? corners[i].at : lob[i - nC].m), next = Array.from({ length: nC + lob.length }, () => []), taken = new Set(), list = NEAR.map(q => q.slice());
  lob.forEach((L, k) => { const C = L.at.filter(c => c >= 0); C.forEach((a, j) => { const b = C[(j + 1) % C.length]; if (!next[a].includes(b)) next[a].push(b); if (!next[b].includes(a)) next[b].push(a); next[nC + k].push(a); }); });
  // (farther out one every seven millimetres or so)
  for (let k = 0, n = 0; k < 400 && n < 15; k++) { const a = 2 * PI * hash(k, 1), r = 8500 + 13500 * sqrt(hash(k, 2)), c = [r * cos(a), r * sin(a)], t = 2 * PI * hash(k, 3); if (list.some(q => hypot(q[1][0] - c[0], q[1][1] - c[1]) < 6300)) continue; list.push([[c[0] + 4300 * cos(t), c[1] + 4300 * sin(t)], c, 2500, n & 1]); n++; }
  made = list.map(([from, mid, reach, portal], n) => {
    const far = hypot(...mid) > 8000, free = i => !taken.has(i) && hypot(at(i)[0] + 340, at(i)[1]) > 1750, near = p => { let b = -1, m = 1e9; for (let i = 0; i < nC; i++) if (free(i)) { const d = hypot(at(i)[0] - p[0], at(i)[1] - p[1]); if (d < m) { m = d; b = i; } } return b; }, root = near(from), up = new Map([[root, -1]]);
    // what it serves: islands of three vessels, or middles; no two close together
    const want = []; for (const i of portal ? corners.map((c, i) => i).filter(i => corners[i].scale && !corners[i].near) : lob.map((L, k) => nC + k).filter(i => i > nC)) { const p = at(i); if (free(i) && hypot(p[0] - mid[0], p[1] - mid[1]) < reach && hash(i, 5) < (portal ? 0.36 : 0.62) * (far ? 0.7 : 1) && !want.some(j => hypot(at(j)[0] - p[0], at(j)[1] - p[1]) < 620)) want.push(i); }
    want.sort((a, b) => hypot(at(b)[0] - at(root)[0], at(b)[1] - at(root)[1]) - hypot(at(a)[0] - at(root)[0], at(a)[1] - at(root)[1]));   // (the farthest first: that is the trunk)
    // (each by the shortest way along the borders from what is there already, but a way that starts nearer the root costs less: so branches leave it at a slant)
    const isEnd = new Set(want), dist = new Map([[root, 0]]);
    for (const goal of want) {
      const D = new Map([...up.keys()].filter(i => i < nC && !(isEnd.has(i) && i !== goal)).map(i => [i, 0.55 * dist.get(i)])), P = new Map(), open = new Set(D.keys()); if (up.has(goal) || !isEnd.has(goal)) continue;
      while (open.size) { let a = -1, m = 1e9; for (const i of open) if (D.get(i) < m) { m = D.get(i); a = i; } open.delete(a); if (a === goal) break; for (const b of a < nC && goal >= nC && next[goal].includes(a) ? [...next[a], goal] : next[a]) { if (!free(b) || up.has(b) || hypot(at(b)[0] - mid[0], at(b)[1] - mid[1]) > 5200) continue; const u = [at(b)[0] - at(a)[0], at(b)[1] - at(a)[1]], g = [at(goal)[0] - at(root)[0], at(goal)[1] - at(root)[1]], l = hypot(...u), d = m + 40 + l * (1 + 0.9 * (1 - (u[0] * g[0] + u[1] * g[1]) / (l * hypot(...g) || 1))); if (d < (D.has(b) ? D.get(b) : 1e9)) { D.set(b, d); P.set(b, a); open.add(b); } } }
      if (!P.has(goal)) continue; const way = [goal]; while (P.has(way[way.length - 1]) && !up.has(way[way.length - 1])) way.push(P.get(way[way.length - 1])); way.reverse(); for (let k = 1; k < way.length; k++) { if (k + 1 < way.length) isEnd.delete(way[k]); up.set(way[k], way[k - 1]); dist.set(way[k], dist.get(way[k - 1]) + hypot(at(way[k])[0] - at(way[k - 1])[0], at(way[k])[1] - at(way[k - 1])[1])); }
    }
    for (const i of up.keys()) { taken.add(i); if (i < nC) next[i].forEach(j => taken.add(j)); }
    // how many ends each piece serves; its half width by that: what flows in flows out (a little fatter than Murray's law has it, so that it reads)
    const load = new Map([...up.keys()].map(i => [i, 0])); for (const g of isEnd) if (up.has(g)) for (let i = g; i >= 0; i = up.get(i)) load.set(i, load.get(i) + 1);
    const wide = i => (portal ? 40 : 38) * max(1, load.get(i)) ** 0.58;
    // the pieces as beads 70 um apart, pulled straight: a node where three meet goes where the widest pull it, a small bend at each corner is gone
    const X = [], W = [], pin = [], nb = [], id = new Map(), bead = (p, w, f) => { X.push(p.slice()); W.push(w); pin.push(f); nb.push([]); return X.length - 1; }, tie = (a, b) => { nb[a].push(b); nb[b].push(a); };
    for (const i of up.keys()) if (load.get(i)) id.set(i, bead(at(i), wide(i), i === root || isEnd.has(i)));
    const rows = []; for (const [i, u] of up) if (u >= 0 && load.get(i)) { const a = at(u), b = at(i), w = wide(i), m = max(2, Math.round(hypot(a[0] - b[0], a[1] - b[1]) / 70)); let last = id.get(u); const row = [last]; for (let k = 1; k < m; k++) { const h = 26 * sin(PI * k / m) * (hash(i, 9) - 0.5) * 2, l = hypot(b[0] - a[0], b[1] - a[1]), c = bead([a[0] + (b[0] - a[0]) * k / m - (b[1] - a[1]) / l * h, a[1] + (b[1] - a[1]) * k / m + (b[0] - a[0]) / l * h], w, false); tie(last, c); row.push(c); last = c; } tie(last, id.get(i)); row.push(id.get(i)); rows.push({ row, w, i, u, end: isEnd.has(i) }); }
    const home = X.map(p => p.slice());
    for (let g = 0; g < 70; g++) { const Y = X.map((p, k) => { if (pin[k]) return p; let s = 0, x = 0, z = 0; for (const j of nb[k]) { const q = min(W[j], W[k]) ** 2; s += q; x += q * X[j][0]; z += q * X[j][1]; } const h = 0.02; return [p[0] * 0.3 + 0.7 * (x / s * (1 - h) + home[k][0] * h), p[1] * 0.3 + 0.7 * (z / s * (1 - h) + home[k][1] * h)]; }); Y.forEach((p, k) => { X[k] = p; }); if (g < 26) { const V = W.map((w, k) => (pin[k] && nb[k].length < 2 ? w : 0.6 * w + 0.4 * nb[k].reduce((s, j) => s + W[j], 0) / nb[k].length)); V.forEach((w, k) => { W[k] = w; }); } }
    // strung into lines: from the root on, each time along the widest way that goes on
    const by = new Map(); for (const r of rows) { if (!by.has(r.u)) by.set(r.u, []); by.get(r.u).push(r); }
    const lines = [], go = (r, first) => { const pts = first ? [] : []; let q = r; for (;;) { q.row.slice(pts.length ? 1 : 0).forEach(k => pts.push([X[k][0], X[k][1], min(W[k], q.w * 1.25)])); const on = (by.get(q.i) || []).sort((a, b) => b.w - a.w); on.slice(1).forEach(b => go(b)); if (!on.length) break; q = on[0]; } lines.push({ pts, end: q.end ? q.i : -1 }); };
    { const on = (by.get(root) || []).sort((a, b) => b.w - a.w); on.forEach(r => go(r, true)); }
    // (an end stops at the rim of what it ends in, and goes under there; the root sinks out of the plane)
    for (const l of lines) { if (l.end >= 0) { const stop = l.end < nC ? 40 : VEIN * lob[l.end - nC].vein * 0.86, e = at(l.end); while (l.pts.length > 3 && hypot(l.pts[l.pts.length - 2][0] - e[0], l.pts[l.pts.length - 2][1] - e[1]) < stop) l.pts.pop(); const a = l.pts[l.pts.length - 2], b = l.pts[l.pts.length - 1], d = hypot(b[0] - a[0], b[1] - a[1]), k = hypot(b[0] - e[0], b[1] - e[1]); if (k < stop && d > 1) { const f = clamp((d - (stop - k)) / d, 0.1, 1); b[0] = a[0] + (b[0] - a[0]) * f; b[1] = a[1] + (b[1] - a[1]) * f; } } }
    return { portal: !!portal, far, lines: lines.filter(l => l.pts.length > 2), root: at(root), ends: [...isEnd].filter(i => up.has(i) && i < nC) };
  });
  return made;
}
// how far a place lies from the nearest vessel's edge (um, minus: inside), up to about 400
let seg = null;
export function offTree(x, z) {
  if (!seg) { seg = new Map(); for (const T of trees()) for (const l of T.lines) for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1], k = floor((a[0] + b[0]) / 1200) + ',' + floor((a[1] + b[1]) / 1200); if (!seg.has(k)) seg.set(k, []); seg.get(k).push([a, b]); } }
  let d = 400; const i = floor(x / 600), j = floor(z / 600); for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const [a, b] of seg.get((i + p) + ',' + (j + q)) || []) { const u = b[0] - a[0], v = b[1] - a[1], t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1)); d = min(d, hypot(x - a[0] - u * t, z - a[1] - v * t) - a[2] - (b[2] - a[2]) * t); }
  return d;
}
void smooth;
