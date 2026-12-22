// What stands in the hollow besides the mitochondria (S7), in thousandths of a millimetre from the focus: the rough ER as walls
// along the level lines of `away` (cell-place.mjs), so that they flow round the nucleus and every body as the real sheets do,
// the smooth ER's net and the sugar's rosettes in their patches, the Golgi stacks, fat, lysosomes, microtubules, the cell's
// skin with its short villi, and the dim ground of crowded shapes behind it all.
import { TAU, D2R, add, sub, mul, mad, dot, len, norm, cross, mix, mix3, smooth, clamp, bell, lin, rng, noise3, fbm } from '../../../../tools/forms/math.mjs';
import * as P from './cell-place.mjs';

const n1 = noise3(5), n2 = noise3(83), n3 = noise3(131), { hypot, cos, sin, max, min, abs, exp, PI, atan2 } = Math;
export const TONE = { er: lin('#356a7e'), lilac: lin('#6f61b0'), rim: lin('#7fb4bf'), rimL: lin('#ab9fd8'), gut: lin('#2f4a5c'), ground: lin('#12303f'), ground2: lin('#1f4753'), sugar: lin('#a3937a'), sugar2: lin('#5d5c6a'), golgi: lin('#b98f96'), golgi2: lin('#e0c2bd'), fat: lin('#b5a884'), lyso: lin('#6a4560'), perox: lin('#7f8f68'), tube: lin('#9c9480'), skin: lin('#a3625c') };
// a heap of points and triangles
export const heap = () => { const h = { pos: [], idx: [], col: [], part: [], wet: [], rough: [], uv: [], move: [], put(p, col, o = {}) { h.pos.push(p[0], p[1], p[2]); h.col.push(col); h.part.push(o.part || 0); h.wet.push(o.wet === undefined ? 0.25 : o.wet); h.rough.push(o.rough === undefined ? 0.62 : o.rough); h.uv.push(o.u || 0, o.v || 0); h.move.push(o.move || 0); return h.part.length - 1; }, tri(a, b, c) { h.idx.push(a, b, c); }, quad(a, b, c, d) { h.idx.push(a, b, c, a, c, d); } }; return h; };
export function solid(F, h, grain = 6, strength = 0.4, upright = 0) { if (!h.idx.length) return null; const m = F.mesh(h.pos, h.idx); if (upright) for (let i = 0; i < m.nrm.length; i += 3) { const N = norm([m.nrm[i] * (1 - upright), m.nrm[i + 1] * (1 - upright) + upright, m.nrm[i + 2] * (1 - upright)]); m.nrm.set(N, i); }   // (a thing a few pixels wide: no black side)
  m.uv = Float32Array.from(h.uv); return F.paint(m, (p, N, i) => ({ col: h.col[i], part: h.part[i], wet: h.wet[i], rough: h.rough[i], grain, strength, move: h.move[i] / 255 })); }

// ---- the ER's lines: level lines of the distance to what they wrap, on the hollow's surface ----
const STEP = 0.190, FIRST = 0.115, CELL = 0.10;
const stepAt = (x, z) => STEP * (1 + 0.28 * n1(x * 0.42, 4.4, z * 0.42) + 0.10 * smooth(5, 10, P.polar(x, z).r));
export const psi = p => { const [d, who] = P.away(p); return [(d + 0.05 * n1(p[0] * 0.75, p[1] * 0.75, p[2] * 0.75) * smooth(0.05, 0.3, d) - FIRST) / stepAt(p[0], p[2]), who, d]; };
const there = (x, z, i, who) => { const { r } = P.polar(x, z), f = hypot(x, z); return n1(x * 0.50 + 7.7 * i, 2.1 * i, z * 0.50) + 0.16 * n2(x * 1.4, i, z * 1.4) + (who === -1 ? 0.62 : i === 0 ? 0.40 : 0.55) + 0.25 * smooth(4, 2, f) - 0.10 * smooth(6, 11, r) - 0.7 * P.pit(x, z) - 1.4 * smooth(0.7, 0.4, P.inside(x, z)); };
let made = null;
export function lines() {
  if (made) return made; const X0 = P.AT[0] - P.BOX[0], Z0 = P.AT[2] - P.BOX[2], W = Math.round(2 * P.BOX[0] / CELL), H = Math.round(2 * P.BOX[2] / CELL), V = new Float32Array((W + 1) * (H + 1)).fill(-9), O = new Int16Array(V.length), at = (i, j) => [X0 + i * CELL, Z0 + j * CELL], out = [];
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const [x, z] = at(i, j); if (P.inside(x, z) < 0.05 || P.polar(x, z).r < 2.7) continue; const q = psi([x, P.top(x, z), z]); V[j * (W + 1) + i] = max(-8, q[0]); O[j * (W + 1) + i] = q[1]; }
  const val = (i, j) => V[j * (W + 1) + i];
  const slope = p => { const e = 0.03, f = (x, z) => psi([x, P.top(x, z), z])[0], a = f(p[0] + e, p[1]) - f(p[0] - e, p[1]), b = f(p[0], p[1] + e) - f(p[0], p[1] - e), l = hypot(a, b) || 1; return [a / l, b / l]; };
  for (let l = 0; l < 9; l++) {
    const link = new Map(), place = new Map(), join = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) { const L = link.get(p); if (L) L.push(q); else link.set(p, [q]); } }, on = (i, j, right) => { const k = 2 * (j * (W + 1) + i) + (right ? 0 : 1); if (!place.has(k)) { const a = val(i, j), b = right ? val(i + 1, j) : val(i, j + 1), f = clamp((l - a) / (b - a)), [x, z] = at(i, j); place.set(k, right ? [x + f * CELL, z] : [x, z + f * CELL]); } return k; };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const a = val(i, j), b = val(i + 1, j), c = val(i + 1, j + 1), d = val(i, j + 1); if (min(a, b, c, d) < -7) continue; const k = (a > l) | (b > l) << 1 | (c > l) << 2 | (d > l) << 3; if (!k || k === 15) continue;
      const T = () => on(i, j, true), B = () => on(i, j + 1, true), L = () => on(i, j, false), R = () => on(i + 1, j, false);
      const S = { 1: [[L, T]], 2: [[T, R]], 3: [[L, R]], 4: [[R, B]], 5: [[L, T], [R, B]], 6: [[T, B]], 7: [[L, B]], 8: [[B, L]], 9: [[T, B]], 10: [[T, R], [B, L]], 11: [[R, B]], 12: [[R, L]], 13: [[T, R]], 14: [[L, T]] }[k]; for (const [p, q] of S) join(p(), q());
    }
    const seen = new Set(), walk = (s, first) => { const L = [s]; seen.add(s); let p = first; while (p !== undefined && !seen.has(p)) { seen.add(p); L.push(p); p = (link.get(p) || []).find(q => !seen.has(q)); } return L; };
    const starts = [...link.keys()].sort((a, b) => link.get(a).length - link.get(b).length); for (const s of starts) { if (seen.has(s)) continue; const L = walk(s, link.get(s)[0]); if (L.length < 5) continue; const ring = link.get(s).length === 2 && link.get(L[L.length - 1]).includes(s); let q = L.map(k => place.get(k));
      for (let t = 0; t < (l ? 22 : 9); t++) q = q.map((p, i) => { const a = q[ring ? (i + q.length - 1) % q.length : max(0, i - 1)], b = q[ring ? (i + 1) % q.length : min(q.length - 1, i + 1)]; return (!ring && (i === 0 || i === q.length - 1)) ? p : [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
      // (smoothing draws a sheet in at the tight ends of what it wraps: out again, to where it was)
      for (let t = 0; t < 3; t++) q = q.map(p => { const [v] = psi([p[0], P.top(...p), p[1]]); if (!(v < l - 0.04)) return p; const g = slope(p), d = min(0.12, (l - v) * STEP * 0.8); return [p[0] + g[0] * d, p[1] + g[1] * d]; }).map((p, i, q) => { if (t === 2 || (!ring && (i === 0 || i === q.length - 1))) return p; const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
      if (ring) q.push(q[0]); const who = i => O[clamp(Math.round((q[i][1] - Z0) / CELL), 0, H) * (W + 1) + clamp(Math.round((q[i][0] - X0) / CELL), 0, W)];
      // only where there is a sheet: open ways and gaps between the runs
      const yes = q.map((p, i) => there(p[0], p[1], l, who(i)) > 0), runs = []; let run = null; for (let i = 0; i < q.length; i++) { if (yes[i]) { if (!run) runs.push(run = []); run.push(q[i]); } else run = null; }
      const all = ring && yes.every(Boolean); if (ring && !all && runs.length > 1 && yes[0] && yes[q.length - 1]) { const a = runs.pop(); runs[0] = a.concat(runs[0].slice(1)); }
      for (const r of runs) { let d = 0; const S = [0]; for (let i = 1; i < r.length; i++) S.push(d += hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); if (d > (all ? 1.3 : 1.4)) out.push({ l, p: r, s: S, long: d, ring: all, who: who(q.indexOf(r[r.length >> 1])) }); }
    }
  }
  // the ways from one sheet to the next, and the necks to the nucleus's skin: short slanting walls
  const R = rng(61), ways = []; const tryWay = (L, to) => { const s = mix(0.25, 0.75, R()) * L.long, a = along(L, s), g = slope(a), w = R() < 0.5 ? -1 : 1, q = []; let p = a; for (let k = 0; k <= 8; k++) { q.push(p); const [v] = psi([p[0], P.top(...p), p[1]]); const e = slope(p), dv = (L.l + (to - L.l) * smooth(0, 1, (k + 1) / 8) - v) * STEP; p = [p[0] + e[0] * dv - e[1] * w * 0.045, p[1] + e[1] * dv + e[0] * w * 0.045]; } let d = 0; const S = [0]; for (let i = 1; i < q.length; i++) S.push(d += hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); ways.push({ l: L.l, p: q, s: S, long: d, ring: false, way: true, who: L.who }); };
  const near = out.filter(L => L.who === -1 && L.long > 1.2); for (const L of near) { const n = Math.floor(L.long / 2.2); for (let i = 0; i < n; i++) if (R() < 0.45) tryWay(L, L.l + 1); if (L.l === 0) for (let i = 0; i < 1 + n; i++) tryWay(L, -0.62); }
  return made = out.concat(ways);
}
export const along = (L, s) => { const S = L.s; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const f = clamp((s - S[a]) / (S[b] - S[a] || 1)); return [mix(L.p[a][0], L.p[b][0], f), mix(L.p[a][1], L.p[b][1], f)]; };

// Each line has one profile, by how near an eye it comes: seven points across with two lines on its rim, four, or three; along it
// the rows stand closer where it bends and where it lies near
const LOD = [{ seg: 0.36, bend: 0.17, least: 0.045, w: 0.031, deep: 0.55 }, { seg: 0.65, bend: 0.32, least: 0.09, w: 0.034, deep: 0.48 }, { seg: 1.2, bend: 0.58, least: 0.18, w: 0.045, deep: 0.36 }];
const fold = q => 1.1 + 1.5 * smooth(2.4, 6.0, q) + 3.0 * smooth(6.4, 9.0, q);   // (how much coarser than the finest)
export function er(F) {
  const h = heap(), all = lines(); let nr = 0;
  for (const L of all) {
    let q0 = 99; for (const p of L.p) q0 = min(q0, P.nearness(p[0], p[1])); const pro = q0 < 2.5 ? 0 : q0 < 6 ? 1 : 2, K = LOD[pro];
    const m0 = L.ring ? 0 : min(0.42, L.long * 0.4), ends = L.ring ? [] : (pro === 0 ? [0, 0.07, 0.21, 0.43, 0.71] : pro === 1 ? [0, 0.15, 0.5] : [0, 0.3]).map(e => e * m0), mids = [], F0 = 0.05, way = s => { const a = along(L, max(0, s - 0.04)), b = along(L, min(L.long, s + 0.04)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    { let last = m0, w0 = way(m0), t = 0; mids.push(m0); for (let s = m0 + F0; s < L.long - m0; s += F0) { const w = way(s), d = atan2(sin(w - w0), cos(w - w0)), k = fold(P.nearness(...along(L, s))); t += abs(d); w0 = w; if ((t > 0.15 * k && s - last > 0.032 * k) || s - last > 0.36 * k) { mids.push(s); last = s; t = 0; } } if (L.long - m0 - last < K.least && mids.length > 1) mids.pop(); mids.push(L.long - m0); }
    const at0 = [...ends, ...mids, ...ends.map(e => L.long - e).reverse()]; let row = null, turn = 0, was = null; nr++;
    for (const s of at0) {
      const [x, z] = along(L, s);
      const y = P.top(x, z), e = L.ring ? 9 : min(s, L.long - s), N = P.lean(x, z), c = [x, y, z], E = 0.03, f = p => psi(p)[0], g = norm([f([x + E, y, z]) - f([x - E, y, z]), f([x, y + E, z]) - f([x, y - E, z]), f([x, y, z + E]) - f([x, y, z - E])]);
      if (!Number.isFinite(g[0])) { row = was = null; continue; }
      if (!turn) { const q = along(L, s < L.long / 2 ? s + 0.05 : s - 0.05), T = [(q[0] - x) * (s < L.long / 2 ? 1 : -1), 0, (q[1] - z) * (s < L.long / 2 ? 1 : -1)]; turn = dot(cross(T, g), N) > 0 ? 1 : -1; }   // (which way round its triangles go)
      const down = norm(mad(mul(N, -1), g, dot(N, g))), q0 = clamp(e / 0.42), end = Math.sqrt(q0 * (2 - q0)), tall = mix(-0.36, L.way ? 0 : 0.03 + 0.11 * (0.5 + 0.5 * n2(x * 0.9, L.l * 2.3, z * 0.9)), end), T = mad(c, down, -tall), w = K.w * (0.45 + 0.55 * end) * (1 + 0.25 * n3(x * 2.2, L.l, z * 2.2)), nuc = L.who === -1 ? smooth(7.5, 4.6, P.polar(x, z).r) : 0.25 * smooth(8, 5, P.polar(x, z).r);
      const body = mul(mix3(TONE.er, TONE.lilac, nuc), 0.86 + 0.28 * (0.5 + 0.5 * n1(x * 0.8, L.l * 3.1, z * 0.8))), rim = mix3(body, mix3(TONE.rim, TONE.rimL, nuc), pro === 2 ? 0.30 : 0.55), gut = mix3(body, TONE.gut, 0.55), u = (s + 3.1 * (nr % 11)) / 70;
      // (inside a tight bend its feet would cross those of the row before: they wait there till it is past)
      const W0 = was, now = was = [], ahead = W0 ? sub(c, W0.c) : null; now.c = c;
      const at = (a, d) => { const k = now.length; let p = mad(mad(T, g, a * w), down, d); if (W0 && W0[k] && dot(sub(p, W0[k]), ahead) < 0) p = W0[k]; now.push(p); return p; }, put = (p, col, v, o) => h.put(p, col, { u, v, part: 1, ...o });
      const D = K.deep + tall, h2 = min(0.22, 0.45 * D), r = pro === 0 ? [put(at(-1, D), body, D), put(at(-1, h2), body, h2), put(at(-0.95, 0.018), rim, 0), put(at(0, -0.010), mix3(gut, rim, 0.25), 0), put(at(0.95, 0.018), rim, 0), put(at(1, h2), body, h2), put(at(1, D), body, D)]
        : pro === 1 ? [put(at(-1.05, D), body, D), put(at(-0.8, 0.012), rim, 0), put(at(0.8, 0.012), rim, 0), put(at(1.05, D), body, D)] : [put(at(-1.1, D), body, D), put(at(0, 0), rim, 0), put(at(1.1, D), body, D)];
      if (row) for (let j = 0; j + 1 < r.length; j++) if (turn > 0) h.quad(row[j], r[j], r[j + 1], row[j + 1]); else h.quad(row[j], row[j + 1], r[j + 1], r[j]); row = r;
    }
  }
  return solid(F, h, 6, 0.25);
}

// ---- the dim ground behind it all ----
const heapAt = (x, z) => { let w = 0; for (const s of P.SUGAR) w = max(w, smooth(0, -0.45, hypot(x - s.at[0], z - s.at[1]) - s.r * (1 + 0.16 * n1(x * 0.7, 5, z * 0.7)))); return w; };
export const groundAt = (x, z) => { const { r } = P.polar(x, z), l = 0.10 * n1(x * 1.3, 8, z * 1.3) + 0.06 * n2(x * 3.1, 2, z * 3.1), w = heapAt(x, z); return P.top(x, z) - mix(0.44, 0.17 - 0.26 * n1(x * 1.5, 3, z * 1.5), w) - 0.75 * P.pit(x, z) + l * (1 - w) - 0.3 * smooth(3.6, 3.0, r) - 0.10 * smooth(5.5, 3.6, r); };
export function ground(F, cell, far = 99, from = 0, under = 0.03) {
  const h = heap(), at = new Map(), X0 = P.AT[0] - P.BOX[0] - 0.4, Z0 = P.AT[2] - P.BOX[2] - 0.4, dz = cell * 0.866, W = Math.ceil((2 * P.BOX[0] + 0.8) / cell), H = Math.ceil((2 * P.BOX[2] + 0.8) / dz), ok = (i, j) => { const x = X0 + (i + (j & 1) / 2) * cell, z = Z0 + j * dz; const q = hypot(x, z); return P.inside(x, z) > -0.45 * cell && P.polar(x, z).r > 3.05 - 0.6 * cell && q < far + 0.6 * cell && q > from - 0.6 * cell; };
  const v = (i, j) => { const k = j * 4096 + i; let q = at.get(k); if (q === undefined) { let x = X0 + (i + (j & 1) / 2) * cell, z = Z0 + j * dz; for (let t = 0; t < 4; t++) { const d = P.inside(x, z); if (d > 0.02) break; const e = 0.2, gx = P.inside(x + e, z) - P.inside(x - e, z), gz = P.inside(x, z + e) - P.inside(x, z - e), l = hypot(gx, gz) || 1; x += gx / l * (0.05 - d); z += gz / l * (0.05 - d); } const c = 0.5 + 0.5 * fbm(n1, x * 1.1, 3, z * 1.1, 3); let g = [x, groundAt(x, z), z]; const e = sub(g, P.NUC), l = len(e); if (l < P.NR - under) g = mad(P.NUC, e, (P.NR - under) / l); at.set(k, q = h.put(g, mix3(mix3(TONE.ground, TONE.ground2, smooth(0.25, 0.8, c)), mul(TONE.sugar2, 0.45), 0.8 * heapAt(x, z)), { part: 2, wet: 0, rough: 0.9, u: (g[0] + 0.17 * n1(g[0] * 1.9, 2, g[2] * 1.9) + 40) / 140, v: (g[2] + 0.17 * n1(g[0] * 1.9, 9, g[2] * 1.9) + 40) / 80 })); } return q; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = j & 1, T = o ? [[[i, j], [i, j + 1], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i + 1, j]]] : [[[i, j], [i, j + 1], [i + 1, j]], [[i + 1, j], [i, j + 1], [i + 1, j + 1]]]; for (const t of T) if (t.some(p => ok(...p))) h.tri(...t.map(p => v(...p))); }
  return solid(F, h, 7, 0.8);
}

// ---- sugar: rosettes in heaps, thin tubes of smooth ER between them ----
const ICO = (() => { const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm), T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; const fine = () => { const v = V.slice(), M = new Map(), mid = (a, b) => { const k = min(a, b) * 99 + max(a, b); if (!M.has(k)) { M.set(k, v.length); v.push(norm(add(v[a], v[b]))); } return M.get(k); }, t2 = []; for (const [a, b, c] of T) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); t2.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); } return [v, t2]; }; return [[V, T], fine(), [[[0, 1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, -1, 0]], [[0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 1, 4], [5, 1, 2], [5, 2, 3], [5, 3, 4], [5, 4, 1]]]]; })();
export function ball(h, c, r, fine, col, o = {}, lump = 0, seed = 0) { const [V, T] = ICO[fine === 1 ? 1 : fine === 0 ? 0 : 2], a = V.map(d => { const k = lump ? n1(d[0] * 1.9 + seed * 3.7, d[1] * 1.9 + seed, d[2] * 1.9) : 0; return h.put(mad(c, d, r * (1 + lump * k)), mul(col, 1 + (lump ? 0.5 * k : 0)), o.dots ? { ...o, u: 0.5 + 0.0021 * d[0] + 0.0001 * (seed % 7), v: 0.2 + 0.135 * d[2] } : o); }); for (const t of T) h.tri(a[t[0]], a[t[1]], a[t[2]]); }
export function sugar(F) {
  const h = heap(), R = rng(8);
  for (const s of P.SUGAR) {
    const D = 0.172, L = []; for (let i = 0; i < 9000; i++) { const a = TAU * R(), q = s.r * 1.02 * Math.sqrt(R()), x = s.at[0] + q * cos(a), z = s.at[1] + q * sin(a), edge = s.r * (1 + 0.16 * n1(x * 0.7, 5, z * 0.7)); if (q > edge || P.inside(x, z) < 0.35) continue; const k = 0.75 + 0.55 * R(); if (L.some(b => (b[0] - x) ** 2 + (b[2] - z) ** 2 < (D * (b[3] + k) / 2) ** 2)) continue; L.push([x, P.top(x, z) - 0.12 + 0.26 * n1(x * 1.5, 3, z * 1.5) - 0.40 * smooth(edge - 0.4, edge, q) + 0.07 * R(), z, k]); }
    for (const [x, y, z, k] of L) ball(h, [x, y, z], 0.104 * k, P.nearness(x, z) > 5.4 ? 2 : P.nearness(x, z) > 2.75 ? 0 : 1, mul(mix3(TONE.sugar, TONE.sugar2, clamp(0.35 + 0.8 * n2(x, 1, z))), 0.8 + 0.4 * R()), { part: 1, wet: 0.1, rough: 0.7, dots: true }, 0.16, x + z);
  }
  return solid(F, h, 6, 0.6);
}
export function net(F) {
  const h = heap(), R = rng(21);
  for (const s of P.SUGAR) {
    const J = []; for (let i = 0; i < 900; i++) { const a = TAU * R(), q = s.r * 1.12 * Math.sqrt(R()), x = s.at[0] + q * cos(a), z = s.at[1] + q * sin(a); if (P.inside(x, z) < 0.4 || J.some(b => hypot(b[0] - x, b[2] - z) < 0.42)) continue; J.push([x, P.top(x, z) + 0.17 + 0.10 * R(), z]); }
    for (const a of J) if (P.nearness(a[0], a[2]) < 4.4) ball(h, a, 0.039, 0, mix3(TONE.rim, TONE.er, 0.45), { part: 4 });
    const had = new Set(); J.forEach((a, i) => { J.map((b, j) => [len(sub(a, b)), j]).filter(e => e[1] !== i && e[0] < 0.85).sort((p, q) => p[0] - q[0]).slice(0, 2 + (i % 3 === 0)).forEach(([, j]) => { const k = min(i, j) * 999 + max(i, j); if (had.has(k)) return; had.add(k); const b = J[j], m = mad(mul(add(a, b), 0.5), [n1(k, 1, 2), 0.5 * n1(k, 5, 2), n1(k, 1, 9)], 0.14); tube(h, [a, m, b], 0.034, P.nearness(m[0], m[2]) < 4.4 ? 5 : 3, P.nearness(m[0], m[2]) < 4.4 ? 4 : 2, mix3(TONE.rim, TONE.er, 0.45), { part: 4 }); }); });
  }
  return solid(F, h, 6, 0.2, 0.45);
}
// a tube along three points or more (a curve through them), its ends open, inside other things
export function tube(h, pts, r, sides, seg, col, o = {}, taper = 0) {
  const n = pts.length - 1, q = i => pts[clamp(i, 0, n)], at = t => { const x = clamp(t) * n, i = min(n - 1, Math.floor(x)), f = x - i, c = k => { const a = q(i - 1)[k], b = q(i)[k], d = q(i + 1)[k], e = q(i + 2)[k]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); }; return [c(0), c(1), c(2)]; };
  let row = null, up = null; for (let i = 0; i <= seg; i++) { const t = i / seg, c = at(t), T = norm(sub(at(min(1, t + 0.02)), at(max(0, t - 0.02)))); if (!up) up = abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const X = norm(cross(T, up)); up = cross(X, T); const R = r * (1 - taper * t), w = Array.from({ length: sides }, (_, j) => { const a = j / sides * TAU; return h.put(add(mad(c, X, R * cos(a)), mul(up, R * sin(a))), typeof col === 'function' ? col(t) : col, o); }); if (row) for (let j = 0; j < sides; j++) h.quad(row[j], w[j], w[(j + 1) % sides], row[(j + 1) % sides]); row = w; }
  return row;
}

// ---- the Golgi stacks: five or six bent plates side by side with swollen edges, and what buds from them ----
export function golgi(F) {
  const h = heap();
  P.GOLGI.forEach((G, g) => {
    const n = g ? 5 : 6, [cx, cz] = G.at, t = G.turn * D2R, X = [cos(t), sin(t)], Y = [-sin(t), cos(t)], R = rng(50 + g), S = G.size, seg = 13;
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * 0.165 * S, long = (0.92 - 0.045 * abs(k - 2) ** 1.6 + 0.10 * n1(k * 3.3, g, 1)) * S, bow = 0.42 + 0.05 * k, h0 = 0.26 + 0.06 * n1(k * 2.1, 7, g), col = mix3(TONE.golgi, TONE.golgi2, k / (n - 1) * 0.6), rows = 2; let row = null;
      for (let i = 0; i <= seg; i++) {
        const u = 2 * i / seg - 1, a = u * long, wave = 0.030 * Math.sin(5.1 * u + k * 1.7) * S, b = off + bow * a * a - 0.32 * S + wave, x = cx + X[0] * a + Y[0] * b, z = cz + X[1] * a + Y[1] * b, base = P.top(x, z), T = base + (h0 + 0.05 * Math.sin(3 * u + k)) * S * Math.sqrt(max(0, 1 - 0.55 * u * u)), fat = 1 + 1.1 * bell((1 - abs(u)) / 0.10) , w = 0.036 * S * fat, y1 = base - 0.6, da = 1, db = 2 * bow * a, l = hypot(da, db), N = [(Y[0] * da - X[0] * db) / l, (Y[1] * da - X[1] * db) / l], end = Math.sqrt(max(0, 1 - abs(u) ** 9));
        const at = (s, y, m) => h.put([x + N[0] * s * w * end * m, y, z + N[1] * s * w * end * m], y > base ? mix3(col, TONE.golgi2, 0.55 * smooth(T - 0.10, T, y)) : col, { part: 5, wet: 0.3, rough: 0.5 }), side = [], ot = []; for (let j = 0; j <= rows; j++) { const y = mix(y1, T - 0.03 * S, j / rows), m = 1 + 0.55 * smooth(0.8, 1, j / rows); side.push(at(-1, y, m)); ot.unshift(at(1, y, m)); } const r = [...side, at(0, T + 0.02 * S, 1), ...ot]; if (row) for (let j = 0; j + 1 < r.length; j++) h.quad(row[j], row[j + 1], r[j + 1], r[j]); row = r;
      }
      // buds on its ends and top, a few loose
      for (let i = 0; i < 7; i++) { const s = R() < 0.5 ? -1 : 1, u = R() < 0.65 ? s * (1.02 + 0.22 * R()) : 1.7 * R() - 0.85, a = u * long, b = off + bow * a * a - 0.32 * S, x = cx + X[0] * a + Y[0] * b + 0.05 * (R() - 0.5), z = cz + X[1] * a + Y[1] * b + 0.05 * (R() - 0.5), r = (0.040 + 0.045 * R()) * S; ball(h, [x, P.top(x, z) + (0.06 + 0.24 * R() * Math.sqrt(max(0, 1 - 0.6 * min(1, u * u)))) * S, z], r, 0, mix3(TONE.golgi, TONE.golgi2, 0.3 + 0.5 * R()), { part: 5, wet: 0.3, rough: 0.5 }); }
    }
  });
  return solid(F, h, 6, 0.2);
}

// ---- single round things: fat, lysosomes, peroxisomes ----
export function rounds(F) {
  const out = [], shape = (c, r, col, lump, seed, o) => { const f = P.nearness(c[0], c[2]) < 4.2, n = r > 0.5 ? 11 : f ? 9 : 6, m = F.loft({ rows: n, sides: r > 0.5 ? 18 : f ? 13 : 8, at: (t, a) => { const q = Math.PI * t, d = [sin(q) * cos(a), cos(q), sin(q) * sin(a)], k = 1 + lump * n1(d[0] * 1.6 + seed, d[1] * 1.6, d[2] * 1.6 + seed); return mad(c, d, r * k); } }); F.paint(m, (p, N) => { const k = 0.5 + 0.5 * fbm(n2, p[0] * o.f, p[1] * o.f + seed, p[2] * o.f, 2); return { col: mul(col, mix(1 - o.v, 1 + o.v, k)), rough: o.rough, wet: o.wet, part: 6, grain: 6, strength: 0.3 }; }); out.push(m); };
  P.FAT.forEach((s, i) => { shape([s.at[0], P.top(...s.at) - 0.35 * s.r, s.at[1]], s.r, TONE.fat, 0.05, i * 5, { f: 0.8, v: 0.12, rough: 0.6, wet: 0.2 }); });
  for (const b of P.mito()) if ((b.kind === 'lyso' || b.kind === 'perox')) shape(b.line[0], b.r, b.kind === 'lyso' ? TONE.lyso : TONE.perox, 0.16, b.seed, { f: b.kind === 'lyso' ? 6 : 2, v: b.kind === 'lyso' ? 0.45 : 0.2, rough: 0.6, wet: 0.2 });
  return out;
}

// ---- microtubules: long quiet lines from beside the nucleus outwards, and small bubbles that slide along them ----
export const TRACKS = [[[1.2, -2.6], [3.6, -3.9], [6.4, -7.0], [8.0, -11.0]], [[1.6, 2.2], [3.2, 4.8], [5.9, 7.4], [7.8, 11.6]], [[-1.0, 4.0], [-0.9, 7.6], [-3.0, 11.6]], [[-6.6, -2.4], [-10.0, -4.4], [-13.4, -8.4]], [[-3.2, -4.4], [-1.9, -8.2], [-3.9, -12.6]], [[1.9, -0.6], [4.9, 0.7], [8.4, 3.0]], [[-6.9, 1.8], [-10.2, 1.2], [-14.2, 3.6]]];
// (each finds its way between the bodies: pushed off what it would run through, then drawn straight again, many times)
const PATHS = new Map();
function path(T) {
  if (PATHS.has(T)) return PATHS.get(T); const n = T.length - 1, N = 60, q = j => T[clamp(j, 0, n)], c = (x, k) => { const i = min(n - 1, Math.floor(x)), f = x - i, a = q(i - 1)[k], b = q(i)[k], d = q(i + 1)[k], e = q(i + 2)[k]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); };
  let L = Array.from({ length: N + 1 }, (_, i) => [c(i / N * n, 0), c(i / N * n, 1)]); const B = P.mito(), off = (x, z) => { let d = 9; for (const b of B) { const m = b.line[b.line.length >> 1]; if (hypot(m[0] - x, m[2] - z) > b.H + 1) continue; for (const k of b.balls) d = min(d, hypot(k[0] - x, k[2] - z) - k[3]); } return d; };
  for (let t = 0; t < 140; t++) { L = L.map(([x, z], i) => { if (!i || i === N) return [x, z]; const d = off(x, z); if (d > 0.14) return [x, z]; const e = 0.03, gx = off(x + e, z) - off(x - e, z), gz = off(x, z + e) - off(x, z - e), l = hypot(gx, gz) || 1, m = min(0.05, 0.15 - d); return [x + gx / l * m, z + gz / l * m]; }); for (let k = 0; k < 7; k++) L = L.map((p, i) => (!i || i === N ? p : [0, 1].map(c => 0.25 * L[i - 1][c] + 0.5 * p[c] + 0.25 * L[i + 1][c]))); }
  PATHS.set(T, L); return L;
}
const trackAt = (T, t) => { const L = path(T), x = clamp(t) * 60, i = min(59, Math.floor(x)), f = x - i, x0 = mix(L[i][0], L[i + 1][0], f), z0 = mix(L[i][1], L[i + 1][1], f); return [x0, P.carve(x0, z0) + 0.17 - 0.6 * smooth(0.06, 0, min(t, 1 - t)), z0]; };
export function tracks(F) {
  const h = heap(), R = rng(17); TRACKS.forEach((T, k) => {
    const L = Array.from({ length: 41 }, (_, i) => trackAt(T, i / 40)); tube(h, L, 0.022, 3, 40, TONE.tube, { part: 7, wet: 0.1, rough: 0.7 });
    for (let i = 0; i < 4; i++) { const t = 0.16 + 0.2 * i + 0.1 * R(), p = trackAt(T, t), q = trackAt(T, t + 0.01), a = Math.atan2(q[2] - p[2], q[0] - p[0]), r = 0.055 + 0.05 * R(); ball(h, [p[0], p[1] + r, p[2]], r, hypot(p[0], p[2]) < 5 ? 1 : 0, mix3(TONE.golgi, TONE.er, R()), { part: 7, wet: 0.3, rough: 0.5, move: 1 + Math.round(((a / TAU + 1) % 1) * 253) }); }
  });
  return solid(F, h, 6, 0.1, 0.45);
}

// ---- the cell's skin: one thin wall about it, flush with the neighbours' cut, (its short villi stand in the channels, the tissue's) ----
export function skin(F) {
  const h = heap(), O = P.OWN, S = [0]; for (let i = 0; i < O.length; i++) S.push(S[i] + hypot(O[(i + 1) % O.length][0] - O[i][0], O[(i + 1) % O.length][1] - O[i][1])); const long = S[O.length], at = s => { const d = ((s % long) + long) % long; let i = 0; while (S[i + 1] < d) i++; const f = (d - S[i]) / (S[i + 1] - S[i]), a = O[i], b = O[(i + 1) % O.length]; return [mix(a[0], b[0], f), mix(a[1], b[1], f)]; };
  let way = 0; for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length]; way += a[0] * b[1] - b[0] * a[1]; } way = Math.sign(way);
  const n = Math.round(long / 0.9), nrm = s => { const a = at(s - 0.2), b = at(s + 0.2), l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [way * (b[1] - a[1]) / l, -way * (b[0] - a[0]) / l]; }; let row = null, first = null;
  for (let i = 0; i <= n; i++) { const s = i / n * long, p = at(s), N = nrm(s), w = 0.045, y = P.carve(p[0] - 0.12 * N[0], p[1] - 0.12 * N[1]) + 0.02 + 0.07 * n1(s * 0.9, 1, 1), j = 0.05 * n1(s * 1.3, 4, 1), q = (o, y2, c) => h.put([p[0] + N[0] * (o + j - 0.12), y2, p[1] + N[1] * (o + j - 0.12)], c, { part: 8, wet: 0.2, rough: 0.6 }), dark = mul(TONE.skin, 0.55), r = i === n ? first : [q(-w - 0.02, y - 0.7, dark), q(-w, y - 0.03, TONE.skin), q(0, y + 0.015, mul(TONE.skin, 1.1)), q(w, y - 0.03, TONE.skin), q(w + 0.10, y - 0.55, mul(TONE.skin, 0.9)), q(w + 0.16, y - 1.7, mul(TONE.skin, 0.62)), q(w + 0.14, y - 3.4, mul(TONE.skin, 0.3))]; if (!first) first = r; if (row) for (let k = 0; k < 6; k++) h.quad(row[k], r[k], r[k + 1], row[k + 1]); row = r; }
  return solid(F, h, 6, 0.2);
}

// ---- small round bubbles and grains in what is left between: the crowd that is too small to be named ----
export function crumbs(F, far) {
  const h = heap(), R = rng(77); for (let i = 0, k = 0; i < 9000 && k < 330; i++) { const x = P.AT[0] + P.BOX[0] * (2 * R() - 1), z = P.AT[2] + P.BOX[2] * (2 * R() - 1), r = 0.045 + 0.06 * R() ** 2, a = R(); if (P.inside(x, z) < 0.3 || P.polar(x, z).r < 3.4) continue; const y = P.top(x, z) - 0.10 - 0.20 * R(), [d] = P.away([x, y, z]); if (d < 0.17 + r) continue; k++; const q = P.nearness(x, z); if (q > far) continue; ball(h, [x, y, z], r, q > 3.8 ? 2 : q < 2 ? 1 : 0, mix3(mix3(TONE.er, TONE.rim, 0.5 * R()), a < 0.3 ? TONE.golgi : TONE.er, 0.5), { part: 7, wet: 0.2, rough: 0.6 }, 0.1, i); }
  return solid(F, h, 6, 0.1);
}
