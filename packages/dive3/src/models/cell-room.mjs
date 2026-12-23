// What stands in the hollow besides the mitochondria (S7), in thousandths of a millimetre from the focus: the rough ER, round the
// nucleus as walls along the level lines of `away` (cell-place.mjs), further out as stacks of folded sheets (`stacks`), every sheet a
// flat sac with two faces, a round rim and closed round ends; the sugar's rosettes heaped in their patches with short tubes of
// smooth ER sunk among them, the Golgi stacks, fat, lysosomes, the cell's skin rolled over its edge, and the dim layer of
// crowded shapes under it all.
import { TAU, D2R, add, sub, mul, mad, dot, len, norm, cross, mix, mix3, smooth, clamp, bell, lin, rng, noise3, fbm } from '../../../../tools/forms/math.mjs';
import * as P from './cell-place.mjs';

const n1 = noise3(5), n2 = noise3(83), n3 = noise3(131), { hypot, cos, sin, max, min, abs, exp, PI, atan2 } = Math;
export const TONE = { er: lin('#356a7e'), lilac: lin('#6f61b0'), rim: lin('#7fb4bf'), rimL: lin('#ab9fd8'), gut: lin('#2f4a5c'), ground: lin('#12303f'), ground2: lin('#1f4753'), sugar: lin('#a3937a'), sugar2: lin('#5d5c6a'), golgi: lin('#b98f96'), golgi2: lin('#e0c2bd'), fat: lin('#b5a884'), lyso: lin('#6a4560'), perox: lin('#7f8f68'), skin: lin('#a86059'), skinLit: lin('#cf8f83'), erWarm: lin('#3f7f80'), back: lin('#3c7f74'), back2: lin('#2b5f68'), back3: lin('#5a4a6e') };
// a heap of points and triangles
export const heap = () => { const h = { pos: [], idx: [], col: [], part: [], wet: [], rough: [], uv: [], move: [], put(p, col, o = {}) { h.pos.push(p[0], p[1], p[2]); h.col.push(col); h.part.push(o.part || 0); h.wet.push(o.wet === undefined ? 0.25 : o.wet); h.rough.push(o.rough === undefined ? 0.62 : o.rough); h.uv.push(o.u || 0, o.v || 0); h.move.push(o.move || 0); return h.part.length - 1; }, tri(a, b, c) { h.idx.push(a, b, c); }, quad(a, b, c, d) { h.idx.push(a, b, c, a, c, d); } }; return h; };
export function solid(F, h, grain = 6, strength = 0.4, upright = 0) { if (!h.idx.length) return null; const m = F.mesh(h.pos, h.idx); if (upright) for (let i = 0; i < m.nrm.length; i += 3) { const N = norm([m.nrm[i] * (1 - upright), m.nrm[i + 1] * (1 - upright) + upright, m.nrm[i + 2] * (1 - upright)]); m.nrm.set(N, i); }   // (a thing a few pixels wide: no black side)
  m.uv = Float32Array.from(h.uv); return F.paint(m, (p, N, i) => ({ col: h.col[i], part: h.part[i], wet: h.wet[i], rough: h.rough[i], grain, strength, move: h.move[i] / 255 })); }

// ---- the ER's lines: level lines of the distance to what they wrap, on the hollow's surface ----
const STEP = 0.190, FIRST = 0.115, CELL = 0.10;
const stepAt = (x, z) => STEP * (1 + 0.28 * n1(x * 0.42, 4.4, z * 0.42) + 0.10 * smooth(5, 10, P.polar(x, z).r));
export const psi = p => { const [d, who] = P.away(p); return [(d + 0.05 * n1(p[0] * 0.75, p[1] * 0.75, p[2] * 0.75) * smooth(0.05, 0.3, d) - FIRST) / stepAt(p[0], p[2]), who, d]; };
// (they belong to the nucleus: no body has a collar of its own, and past the nucleus's own belt the stacks have the room)
const there = (x, z, i, who) => { const { r } = P.polar(x, z), f = hypot(x, z), out = r - P.NR - P.belt(x, z); return n1(x * 0.50 + 7.7 * i, 2.1 * i, z * 0.50) + 0.16 * n2(x * 1.4, i, z * 1.4) + (who === -1 ? 0.62 : i === 0 ? -1.6 : 0.35) + 0.25 * smooth(4, 2, f) - 0.7 * P.pit(x, z) - 2.2 * smooth(0.75, 1.05, out); };
let made = null;
export function lines() {
  if (made) return made; const X0 = P.AT[0] - P.BOX[0], Z0 = P.AT[2] - P.BOX[2], W = Math.round(2 * P.BOX[0] / CELL), H = Math.round(2 * P.BOX[2] / CELL), V = new Float32Array((W + 1) * (H + 1)).fill(-9), O = new Int16Array(V.length), at = (i, j) => [X0 + i * CELL, Z0 + j * CELL], out = [];
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const [x, z] = at(i, j); const r = P.polar(x, z).r; if (P.inside(x, z) < 0.05 || r < 2.7 || r > P.NR + P.belt(x, z) + 1.5) continue; const q = psi([x, P.top(x, z), z]); V[j * (W + 1) + i] = max(-8, q[0]); O[j * (W + 1) + i] = q[1]; }
  const val = (i, j) => V[j * (W + 1) + i];
  const slope = p => { const e = 0.03, f = (x, z) => psi([x, P.top(x, z), z])[0], a = f(p[0] + e, p[1]) - f(p[0] - e, p[1]), b = f(p[0], p[1] + e) - f(p[0], p[1] - e), l = hypot(a, b) || 1; return [a / l, b / l]; };
  for (let l = 0; l < 10; l++) {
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
      // (a small ring on the shoulder towards the seat would stand there like a paper cone: none)
      const all = ring && yes.every(Boolean); if (ring && !all && runs.length > 1 && yes[0] && yes[q.length - 1]) { const a = runs.pop(); runs[0] = a.concat(runs[0].slice(1)); }
      for (const r of runs) { let d = 0; const S = [0]; for (let i = 1; i < r.length; i++) S.push(d += hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); const w = who(q.indexOf(r[r.length >> 1])); if (d > (all ? (r[0][1] > 0 ? 9 : 2.4) : 1.7)) out.push({ l, p: r, s: S, long: d, ring: all, who: w }); }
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
const LOD = [{ seg: 0.36, bend: 0.17, least: 0.045, w: 0.042, deep: 0.55 }, { seg: 0.65, bend: 0.32, least: 0.09, w: 0.044, deep: 0.48 }, { seg: 1.2, bend: 0.58, least: 0.18, w: 0.050, deep: 0.36 }];
// how a sheet ends: its rows, and [how thick it still is, how far its rim has come down] so far from the end
const ENDS = [[0, 0.007, 0.024, 0.055, 0.105, 0.18], [0, 0.018, 0.07, 0.17]], tip = (e, w) => { const a = 1 - clamp(e / (1.4 * w)), b = 1 - clamp(e / 0.17); return [Math.sqrt(max(0, 1 - a * a)), 0.17 * (1 - Math.sqrt(max(0, 1 - b * b)))]; };
// how rough it is there: ribosomes in crowds and rows, bare stretches between, and none on a sheet's last bit
const rough = (x, z, i) => smooth(-0.18, 0.30, n1(x * 0.85 + 5 * i, 4.4, z * 0.85) + 0.35 * n2(x * 2.6, i, z * 2.6));
const fold = q => 1.1 + 1.5 * smooth(2.4, 6.0, q) + 3.0 * smooth(6.4, 9.0, q);   // (how much coarser than the finest)
export function er(F) {
  const h = heap(), all = lines(); let nr = 0;
  for (const L of all) {
    let q0 = 99; for (const p of L.p) q0 = min(q0, P.nearness(p[0], p[1])); const pro = q0 < 2.5 ? 0 : q0 < 6 ? 1 : 2, K = LOD[pro];
    const m0 = L.ring ? 0 : min(0.42, L.long * 0.4), ends = L.ring ? [] : (pro === 0 ? ENDS[0] : ENDS[1]).filter(e => e < 0.8 * m0), mids = [], F0 = 0.05, way = s => { const a = along(L, max(0, s - 0.04)), b = along(L, min(L.long, s + 0.04)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    { let last = m0, w0 = way(m0), t = 0; mids.push(m0); for (let s = m0 + F0; s < L.long - m0; s += F0) { const w = way(s), d = atan2(sin(w - w0), cos(w - w0)), k = fold(P.nearness(...along(L, s))); t += abs(d); w0 = w; if ((t > 0.15 * k && s - last > 0.032 * k) || s - last > 0.36 * k) { mids.push(s); last = s; t = 0; } } if (L.long - m0 - last < K.least && mids.length > 1) mids.pop(); mids.push(L.long - m0); }
    const at0 = [...ends, ...mids, ...ends.map(e => L.long - e).reverse()]; let row = null, turn = 0, was = null; nr++;
    for (const s of at0) {
      const [x, z] = along(L, s);
      const y = P.top(x, z), e = L.ring ? 9 : min(s, L.long - s), N = P.lean(x, z), c = [x, y, z], E = 0.03, f = p => psi(p)[0], g = norm([f([x + E, y, z]) - f([x - E, y, z]), f([x, y + E, z]) - f([x, y - E, z]), f([x, y, z + E]) - f([x, y, z - E])]);
      if (!Number.isFinite(g[0])) { row = was = null; continue; }
      if (!turn) { const q = along(L, s < L.long / 2 ? s + 0.05 : s - 0.05), T = [(q[0] - x) * (s < L.long / 2 ? 1 : -1), 0, (q[1] - z) * (s < L.long / 2 ? 1 : -1)]; turn = dot(cross(T, g), N) > 0 ? 1 : -1; }   // (which way round its triangles go)
      const down = norm(mad(mul(N, -1), g, dot(N, g))), [end, drop] = tip(e, K.w), tall = (L.way ? 0 : 0.03 + 0.11 * (0.5 + 0.5 * n2(x * 0.9, L.l * 2.3, z * 0.9))) - drop, T = mad(c, down, -tall), w = K.w * end * (1 + 0.16 * n3(x * 2.2, L.l, z * 2.2)), nuc = L.who === -1 ? smooth(7.5, 4.6, P.polar(x, z).r) : 0.25 * smooth(8, 5, P.polar(x, z).r);
      const body = mul(mix3(TONE.er, TONE.lilac, nuc), 0.86 + 0.28 * (0.5 + 0.5 * n1(x * 0.8, L.l * 3.1, z * 0.8))), rim = mix3(body, mix3(TONE.rim, TONE.rimL, nuc), pro === 2 ? 0.30 : 0.55), gut = mix3(body, TONE.gut, 0.55), u = (s + 3.1 * (nr % 11)) / 70;
      // (inside a tight bend its feet would cross those of the row before: they wait there till it is past)
      const W0 = was, now = was = [], ahead = W0 ? sub(c, W0.c) : null; now.c = c;
      const at = (a, d) => { const k = now.length; let p = mad(mad(T, g, a * w), down, d); if (W0 && W0[k] && dot(sub(p, W0[k]), ahead) < 0) p = W0[k]; now.push(p); return p; }, ribo = 255 * rough(x, z, L.l), put = (p, col, v, o) => h.put(p, col, { u, v: (v + 0.75) / 1.5, part: 1, move: ribo, ...o });
      const D = K.deep + tall, h2 = min(0.22, 0.45 * D), r = pro === 0 ? [put(at(-1, D), body, -D), put(at(-1, h2), body, -h2 - 0.04), put(at(-0.95, 0.018), rim, -0.045), put(at(0, -0.010), mix3(gut, rim, 0.25), 0), put(at(0.95, 0.018), rim, 0.045), put(at(1, h2), body, h2), put(at(1, D), body, D)]
        : pro === 1 ? [put(at(-1.05, D), body, -D), put(at(-0.8, 0.012), rim, -0.04), put(at(0.8, 0.012), rim, 0.04), put(at(1.05, D), body, D)] : [put(at(-1.1, D), body, -D), put(at(0, 0), rim, 0), put(at(1.1, D), body, D)];
      if (row) for (let j = 0; j + 1 < r.length; j++) if (turn > 0) h.quad(row[j], r[j], r[j + 1], row[j + 1]); else h.quad(row[j], row[j + 1], r[j + 1], r[j]); row = r;
    }
  }
  return solid(F, h, 6, 0.25);
}

// ---- the stacks further out: each line of P.stacks() as one folded sac, standing upright in the hollow's own slope ----
export function folds(F) {
  const h = heap(), dot2 = (a, b) => a[0] * b[0] + a[1] * b[1]; P.stacks().forEach((L, nr) => {
    const p = L.p, S = [0]; for (let i = 1; i < p.length; i++) S.push(S[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const long = S[S.length - 1], line = { p, s: S, long }, tone = 0.86 + 0.30 * (0.5 + 0.5 * n3(L.id * 3.1, L.n, 1.7)), warm = 0.5 + 0.5 * n1(L.id * 2.3, 1, L.n);
    let q0 = 99; for (const a of p) q0 = min(q0, P.nearness(...a)); const near = q0 < 3.4, W = near ? 0.047 : 0.052, end = ENDS[near ? 0 : 1], [turn, least, most] = near ? [0.15, 0.04, 0.45] : q0 < 6 ? [0.16, 0.05, 0.5] : [0.28, 0.08, 0.8], way = s => { const a = along(line, max(0, s - 0.05)), b = along(line, min(long, s + 0.05)); return atan2(b[1] - a[1], b[0] - a[0]); };
    const at = [...end], last0 = end[end.length - 1]; { let last = last0, w0 = way(last), t = 0; for (let s = last + 0.04; s < long - last0; s += 0.04) { const w = way(s), d = atan2(sin(w - w0), cos(w - w0)); t += abs(d); w0 = w; if ((t > turn && s - last > least) || s - last > most) { at.push(s); last = s; t = 0; } } if (long - last0 - last < 0.05 && at.length > end.length) at.pop(); at.push(...end.map(e => long - e).reverse()); }
    let row = null, was = null, before = null; for (const s of at) {
      const [x, z] = along(line, s), w0 = way(s), N = P.lean(x, z), T0 = [cos(w0), 0, sin(w0)], T = norm(mad(T0, N, -dot(T0, N))), g = cross(N, T), [thick, drop] = tip(min(s, long - s), W), w = W * thick * (1 + 0.15 * n3(x * 2.0, L.id, z * 2.0)), c = [x, P.top(x, z), z];
      const tall = 0.05 + 0.13 * (0.5 + 0.5 * n2(x * 0.8 + L.id, 2.2, z * 0.8)) + 0.045 * Math.sin(nr * 2.4) - drop, D = 0.50 + tall, u = (s + 3.1 * (nr % 11)) / 70, ribo = 255 * rough(x, z, L.id % 5) * smooth(0, 0.12, min(s, long - s)), nuc = 0.55 * smooth(9, 5.2, P.polar(x, z).r);
      const body = mul(mix3(mix3(TONE.er, TONE.erWarm, warm), TONE.lilac, nuc), tone * (0.90 + 0.20 * (0.5 + 0.5 * n1(x * 0.8, L.id, z * 0.8)))), rim = mix3(body, mix3(TONE.rim, TONE.rimL, nuc), near ? 0.5 : 0.36), top = mad(c, N, tall), now = [], ahead = before && [c[0] - before[0], c[2] - before[2]]; before = c;
      // (inside a tight fold its feet would cross those of the row before: they wait there till it is past)
      const put = (a, d, col, v) => { let q = mad(mad(top, g, a * w), N, -d); const k = now.length; if (was && dot2([q[0] - was[k][0], q[2] - was[k][2]], ahead) < 0) q = was[k]; now.push(q); return h.put(q, col, { u, v: (v + 0.75) / 1.5, part: 1, move: ribo }); };
      const r = near ? [put(-1, D, body, -D), put(-1, 0.16, body, -0.19), put(-0.86, 0.022, rim, -0.045), put(0, 0, rim, 0), put(0.86, 0.022, rim, 0.045), put(1, 0.16, body, 0.19), put(1, D, body, D)] : [put(-1, D, body, -D), put(-0.86, 0.035, rim, -0.05), put(0, 0, rim, 0), put(0.86, 0.035, rim, 0.05), put(1, D, body, D)];
      if (row) for (let j = 0; j + 1 < r.length; j++) h.quad(row[j], r[j], r[j + 1], row[j + 1]); row = r; was = now;
    }
  });
  return solid(F, h, 6, 0.25);
}

// ---- the layer under it all: crowded round backs in the dark, no floor ----
const hash = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
export function ground(F, fine, far = 99, from = 0) {   // (a net of points `cell` apart; every second, or fourth, is the top of a back, and some reach over to the next one)
  const h = heap(), K = fine ? 3 : 2, big = 1.05, cell = big / K, at = new Map(), X0 = P.AT[0] - P.BOX[0] - 1, Z0 = P.AT[2] - P.BOX[2] - 1, dz = cell * 0.866, J = Math.ceil((2 * P.BOX[2] + 2) / dz), I = Math.ceil((2 * P.BOX[0] + 2) / cell);
  const tone = (i, j) => { const k = hash(i, j, 3); return mul(k < 0.62 ? mix3(TONE.back, TONE.back2, hash(i, j, 4)) : k < 0.72 ? TONE.back3 : TONE.ground2, 0.7 + 0.6 * hash(i, j, 5)); };
  const place = (i, j) => { const x = X0 + (i + j / 2) * cell, z = Z0 + j * dz; return [x + 0.26 * n1(x * 1.15, 3.3, z * 1.15), z + 0.26 * n1(x * 1.15, 8.8, z * 1.15)]; };
  const back = (i, j) => { const a = Math.round(i / K), b = Math.round(j / K); let best = 0, who = [a, b]; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const A = a + u, B = b + v, dx = i / K - A + (j / K - B) / 2, dy = (j / K - B) * 0.866, size = 0.80 + 0.30 * hash(A, B), lie = hash(A, B, 1) < 0.55 ? Math.floor(3 * hash(A, B, 2)) * PI / 3 : -1; let d; if (lie >= 0) { const c = cos(lie), s = sin(lie), t = clamp(dx * c + dy * s, 0, 1); d = hypot(dx - t * c, dy - t * s); } else d = hypot(dx, dy); const y = max(0, 1 - (d / (0.60 * size)) ** 2) * size; if (y > best) { best = y; who = [A, B]; } } return [best, who]; };
  const v = (i, j) => {
    const k = j * 4096 + i + 512; let q = at.get(k); if (q !== undefined) return q; let [x, z] = place(i, j); for (let t = 0; t < 4; t++) { const d = P.inside(x, z); if (d > 0.02) break; const e = 0.2, gx = P.inside(x + e, z) - P.inside(x - e, z), gz = P.inside(x, z + e) - P.inside(x, z - e), l = hypot(gx, gz) || 1; x += gx / l * (0.05 - d); z += gz / l * (0.05 - d); }
    const [b, who] = back(i, j), { r } = P.polar(x, z), l = 0.10 * n2(x * 0.9, 2, z * 0.9); let g = [x, P.top(x, z) - 1.22 + 0.50 * b + l - 0.55 * P.pit(x, z) - 0.25 * smooth(3.6, 3.0, r) + 0.70 * under(x, z) - 0.75 * smooth(1.25, 0.35, P.inside(x, z)), z]; const e = sub(g, P.NUC), m = len(e); if (m < P.NR - 0.1) g = mad(P.NUC, e, (P.NR - 0.1) / m);
    at.set(k, q = h.put(g, mix3(mix3(TONE.ground, tone(...who), smooth(0.05, 0.7, b)), mul(TONE.sugar2, 0.7), 0.85 * under(x, z)), { part: 2, wet: 0, rough: 0.9 })); return q;
  };
  const ok = (i, j) => { const [x, z] = place(i, j), q = hypot(x, z); return P.inside(x, z) > -0.45 * cell && P.polar(x, z).r > 3.05 - 0.6 * cell && q < far + 0.6 * cell && q > from - 0.6 * cell; };
  for (let j = 0; j < J; j++) for (let i = -Math.ceil(j / 2) - 1; i < I - j / 2 + 1; i++) for (const t of [[[i, j], [i, j + 1], [i + 1, j]], [[i + 1, j], [i, j + 1], [i + 1, j + 1]]]) if (t.some(p => ok(...p))) h.tri(...t.map(p => v(...p)));
  return solid(F, h, 7, 0.5);
}

// ---- sugar: rosettes, each a raspberry of small beads, heaped two and three deep, fewer and fewer towards the patch's ragged edge ----
const ICO = (() => { const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm), T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; const fine = () => { const v = V.slice(), M = new Map(), mid = (a, b) => { const k = min(a, b) * 99 + max(a, b); if (!M.has(k)) { M.set(k, v.length); v.push(norm(add(v[a], v[b]))); } return M.get(k); }, t2 = []; for (const [a, b, c] of T) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); t2.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); } return [v, t2]; }; return [[V, T], fine(), [[[0, 1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, -1, 0]], [[0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 1, 4], [5, 1, 2], [5, 2, 3], [5, 3, 4], [5, 4, 1]]]]; })();
export function ball(h, c, r, fine, col, o = {}, lump = 0, seed = 0) { const [V, T] = ICO[fine === 1 ? 1 : fine === 0 ? 0 : 2], a = V.map(d => { const k = lump ? n1(d[0] * 1.9 + seed * 3.7, d[1] * 1.9 + seed, d[2] * 1.9) : 0; return h.put(mad(c, d, r * (1 + lump * k)), mul(col, 1 + (lump ? 0.5 * k : 0)), o.dots ? { ...o, u: 0.5 + 0.0021 * d[0] + 0.0001 * (seed % 7), v: 0.2 + 0.135 * d[2] } : o); }); for (const t of T) h.tri(a[t[0]], a[t[1]], a[t[2]]); }
const edgeOf = (s, x, z) => { const a = atan2(z - s.at[1], x - s.at[0]); return s.r * (1 + 0.20 * n1(cos(a) * 1.4 + s.r * 9, 5, sin(a) * 1.4) + 0.12 * n2(cos(a) * 3.3, s.r * 7, sin(a) * 3.3)); };
export const under = (x, z) => { let w = 0; for (const s of P.SUGAR) w = max(w, smooth(1.12, 0.55, hypot(x - s.at[0], z - s.at[1]) / edgeOf(s, x, z))); return w; };   // (the heap under it, in the dim layer)
const heapTop = (s, x, z) => { const q = hypot(x - s.at[0], z - s.at[1]) / edgeOf(s, x, z); return P.top(x, z) - 0.30 + 0.34 * max(0, 1 - q * q) + 0.12 * n1(x * 1.7, 3, z * 1.7) - 0.30 * smooth(0.95, 1.3, q); };
export function rosettes(s) {   // -> [[x, y, z, radius]], the lower ones first
  const R = rng(Math.round(80 * s.r)), out = []; for (const [low, many, gap, reach] of [[0, 9000, 0.94, 1.0], [-0.17, 1500, 1.25, 0.62]]) { const mine = []; for (let i = 0; i < many; i++) {
    const a = TAU * R(), q = s.r * 1.3 * Math.sqrt(R()), x = s.at[0] + q * cos(a), z = s.at[1] + q * sin(a), e = q / edgeOf(s, x, z) / reach, r = 0.112 + 0.078 * R() ** 1.6; if (e > 1.22 || R() < smooth(0.72, 1.22, e) * 0.93 || P.inside(x, z) < 0.5) continue;
    if (mine.some(b => (b[0] - x) ** 2 + (b[2] - z) ** 2 < (gap * (b[3] + r)) ** 2)) continue; const y = heapTop(s, x, z) - low; if (P.away([x, y, z], true)[0] < r + 0.03 || P.stackAway(x, z) < r + 0.07) continue; mine.push([x, y, z, r]); } out.push(...mine); }
  return out;
}
export function sugar(F) {
  const out = []; for (const s of P.SUGAR) rosettes(s).forEach(([x, y, z, r], i) => {
    // (beads: points spread evenly over a ball; the surface bulges at each, the grain does the rest)
    const q = P.nearness(x, z), n = q < 2.6 ? 6 : q < 5 ? 5 : 4, sides = q < 2.6 ? 9 : q < 5 ? 7 : 6, sd = 12.9 * x + 7.7 * z, B = Array.from({ length: 13 }, (_, k) => { const v = 1 - 2 * (k + 0.5) / 13, w = 2.39996 * k + sd, u = Math.sqrt(1 - v * v); return norm([u * cos(w) + 0.25 * n1(k, sd, 1), v, u * sin(w) + 0.25 * n1(k, sd, 9)]); });
    const m = F.loft({ rows: n, sides, at: (t, a) => { const w = PI * t, d = [sin(w) * cos(a + 0.4 * t), cos(w), sin(w) * sin(a + 0.4 * t)]; let k = -1; for (const b of B) k = max(k, dot(b, d)); return mad([x, y, z], d, r * (0.86 + 0.26 * smooth(0.82, 1, k))); } });
    const c = mul(mix3(TONE.sugar, TONE.sugar2, clamp(0.35 + 0.9 * n2(x * 1.2, 1, z * 1.2))), 0.78 + 0.44 * hash(i, 7, s.r)); F.paint(m, () => ({ col: c, rough: 0.7, wet: 0.1, part: 3, grain: 7, strength: 0.7 })); out.push(m);
  });
  return out;
}
// short bent tubes of smooth ER, closed at both ends, and a few rings of it, sunk among them and dimmer than they are
export function smoothER(F) {
  const h = heap(), R = rng(21); for (const s of P.SUGAR) for (let i = 0, k = 0; i < 400 && k < Math.round(7 * s.r); i++) {
    const a = TAU * R(), q = s.r * 1.08 * Math.sqrt(0.12 + 0.88 * R()), x = s.at[0] + q * cos(a), z = s.at[1] + q * sin(a), w0 = TAU * R(), turn = (R() < 0.3 ? 5.9 : 1.6 + 1.9 * R()) * (R() < 0.5 ? -1 : 1), long = abs(turn) > 5 ? 1.05 : 0.6 + 0.6 * R(), n = 8; if (P.inside(x, z) < 0.7 || P.away([x, P.top(x, z), z], true)[0] < 0.25 || P.stackAway(x, z) < 0.3) continue;
    let X = x, Z = z; const L = []; for (let j = 0; j <= n; j++) { const w = w0 + turn * j / n; L.push([X, heapTop(s, X, Z) + 0.045 + 0.035 * Math.sin(2.1 * j + i), Z]); X += cos(w) * long / n; Z += sin(w) * long / n; }
    if (L.some(p => P.away(p, true)[0] < 0.1)) continue; k++; const f = P.nearness(x, z) < 4.4; tube(h, L, 0.043, f ? 6 : 4, f ? 13 : 7, mul(mix3(TONE.er, TONE.rim, 0.30), 0.8), { part: 4 }, 0, true);
  }
  return solid(F, h, 6, 0.3, 0.2);
}
// a tube along three points or more (a curve through them); its ends open, inside other things, or closed and round (shut)
export function tube(h, pts, r, sides, seg, col, o = {}, taper = 0, shut = false) {
  const n = pts.length - 1, q = i => pts[clamp(i, 0, n)], at = t => { const x = clamp(t) * n, i = min(n - 1, Math.floor(x)), f = x - i, c = k => { const a = q(i - 1)[k], b = q(i)[k], d = q(i + 1)[k], e = q(i + 2)[k]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); }; return [c(0), c(1), c(2)]; };
  let row = null, up = null; for (let i = 0; i <= seg; i++) { const w0 = i / seg, t = shut ? (1 - cos(PI * w0)) / 2 : w0, thin = shut ? Math.sqrt(max(0, 1 - (1 - clamp(min(t, 1 - t) * seg / 1.6)) ** 2)) : 1, c = at(t), T = norm(sub(at(min(1, t + 0.02)), at(max(0, t - 0.02)))); if (!up) up = abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const X = norm(cross(T, up)); up = cross(X, T); const R = r * thin * (1 - taper * t), w = Array.from({ length: sides }, (_, j) => { const a = j / sides * TAU; return h.put(add(mad(c, X, R * cos(a)), mul(up, R * sin(a))), typeof col === 'function' ? col(t) : col, o); }); if (row) for (let j = 0; j < sides; j++) h.quad(row[j], w[j], w[(j + 1) % sides], row[(j + 1) % sides]); row = w; }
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
  const out = [], shape = (c, r, col, lump, seed, o) => { const q = P.nearness(c[0], c[2]), n = r > 0.5 ? 12 : q < 3.4 ? 11 : q < 5.6 ? 8 : 6, m = F.loft({ rows: n, sides: r > 0.5 ? 20 : q < 3.4 ? 15 : q < 5.6 ? 12 : 9, at: (t, a) => { const q = Math.PI * t, d = [sin(q) * cos(a), cos(q), sin(q) * sin(a)], k = 1 + lump * n1(d[0] * 1.6 + seed, d[1] * 1.6, d[2] * 1.6 + seed); return mad(c, d, r * k); } }); F.paint(m, (p, N) => { const k = 0.5 + 0.5 * fbm(n2, p[0] * o.f, p[1] * o.f + seed, p[2] * o.f, 2); return { col: mul(col, mix(1 - o.v, 1 + o.v, k)), rough: o.rough, wet: o.wet, part: 6, grain: 6, strength: 0.3 }; }); out.push(m); };
  P.FAT.forEach((s, i) => { shape([s.at[0], P.top(...s.at) - 0.35 * s.r, s.at[1]], s.r, TONE.fat, 0.05, i * 5, { f: 0.8, v: 0.12, rough: 0.6, wet: 0.2 }); });
  for (const b of P.mito()) if ((b.kind === 'lyso' || b.kind === 'perox')) shape(b.line[0], b.r, b.kind === 'lyso' ? TONE.lyso : TONE.perox, 0.10, b.seed, { f: b.kind === 'lyso' ? 6 : 2, v: b.kind === 'lyso' ? 0.45 : 0.2, rough: 0.6, wet: 0.2 });
  return out;
}

// ---- the cell's skin, rolled over the edge of its opening: a thick soft lip whose inner side comes and goes in lobes, so that no side
// of it runs straight; outside it bulges down into the crevice between it and its neighbours, as theirs do ----
export function skin(F) {
  const h = heap(), O = P.OWN, S = [0]; for (let i = 0; i < O.length; i++) S.push(S[i] + hypot(O[(i + 1) % O.length][0] - O[i][0], O[(i + 1) % O.length][1] - O[i][1])); const long = S[O.length], at = s => { const d = ((s % long) + long) % long; let i = 0; while (S[i + 1] < d) i++; const f = (d - S[i]) / (S[i + 1] - S[i]), a = O[i], b = O[(i + 1) % O.length]; return [mix(a[0], b[0], f), mix(a[1], b[1], f)]; };
  let way = 0; for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length]; way += a[0] * b[1] - b[0] * a[1]; } way = Math.sign(way);
  const n = Math.round(long / 0.62), nrm = s => { const a = at(s - 0.7), b = at(s + 0.7), l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [way * (b[1] - a[1]) / l, -way * (b[0] - a[0]) / l]; }, round = (f, s) => { const w = TAU * s / long; return n1(cos(w) * f, 2.2, sin(w) * f); };   // (noise that closes on itself)
  // (where a body lies the lobe stops short of it: none looks out through the lip)
  const lobes = Array.from({ length: n }, (_, i) => { const s = i / n * long, p = at(s), N = nrm(s); let q = 0.02 + 0.85 * smooth(-0.2, 0.55, round(5.2, s)) + 0.30 * round(12, s); const hit = o => { const x = p[0] - N[0] * o, z = p[1] - N[1] * o; return P.away([x, P.top(x, z) + 0.05, z], true)[0] < 0.10 || P.stackAway(x, z) < 0.12; }; while (q > 0.05 && (hit(q + 0.14) || hit(0.6 * q))) q -= 0.08; return q; });
  let row = null, first = null; for (let i = 0; i <= n; i++) {
    const s = i / n * long, p = at(s), N = nrm(s), lobe = min(lobes[i % n], (lobes[(i + n - 1) % n] + lobes[i % n] + lobes[(i + 1) % n]) / 3), bulge = 0.10 + 0.16 * round(4.1, s + 9), Q = [p[0] - 0.9 * N[0], p[1] - 0.9 * N[1]], y = P.carve(...Q) + 0.10 + (0.42 + 0.06 * P.rise(...Q)) * round(3.3, s + 3) - 0.03 * P.rise(...Q) + 0.16 * round(11, s), tone = 0.92 + 0.16 * round(7, s);
    const q = (o, up, c) => h.put([p[0] + N[0] * o, y + up, p[1] + N[1] * o], mul(c, tone), { part: 8, wet: 0.3, rough: 0.5 }), k = TONE.skin, lit = TONE.skinLit, dark = mul(k, 0.45), fat = 0.30 + 0.10 * round(8, s + 4), side = 0.85 + 0.45 * round(4.6, s + 5);
    const r = i === n ? first : [q(-lobe - 0.34, -2.4, dark), q(-lobe - 0.27, -fat * 0.75, mul(k, 0.8)), q(-lobe - 0.12, -0.05, lit), q(mix(-lobe - 0.12, bulge, 0.5), 0.05, lit), q(bulge, -0.08, lit), q(bulge + 0.34 * side, -fat, mix3(k, lit, 0.7)), q(bulge + 0.72 * side, -1.15, mix3(k, lit, 0.3)), q(bulge + 0.92 * side, -2.4, mul(k, 0.9)), q(bulge + 0.60 * side, -4.2, mul(k, 0.6)), q(bulge, -6.4, mul(k, 0.3))]; if (!first) first = r;
    if (row) for (let j = 0; j + 1 < r.length; j++) h.quad(row[j], r[j], r[j + 1], row[j + 1]); row = r;
  }
  return solid(F, h, 6, 0.2);
}

// ---- small round bubbles and grains in what is left between: the crowd that is too small to be named ----
export function crumbs(F, far) {
  const h = heap(), R = rng(77); for (let i = 0, k = 0; i < 9000 && k < 170; i++) { const x = P.AT[0] + P.BOX[0] * (2 * R() - 1), z = P.AT[2] + P.BOX[2] * (2 * R() - 1), r = 0.055 + 0.06 * R() ** 2, a = R(); if (P.inside(x, z) < 0.3 || P.polar(x, z).r < 3.4) continue; const y = P.top(x, z) - 0.10 - 0.20 * R(), [d] = P.away([x, y, z]); if (d < 0.05 + r || P.stackAway(x, z) < r + 0.09) continue; k++; const q = P.nearness(x, z); if (q > far) continue; ball(h, [x, y, z], r, q > 3.2 ? 0 : 1, mix3(mix3(TONE.er, TONE.rim, 0.5 * R()), a < 0.3 ? TONE.golgi : TONE.er, 0.5), { part: 7, wet: 0.2, rough: 0.6 }, 0.1, i); }
  return solid(F, h, 6, 0.1);
}
