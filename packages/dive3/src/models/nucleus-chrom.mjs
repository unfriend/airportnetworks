// The chromosomes in the nucleus (scene S8), for models/nucleus.mjs: chromatin that fills it from wall to wall, in heaps at two depths over
// a dark bed. Nanometres here, from the focus; the nucleus's middle lies at -MID.
// Clumps of the chain (their makes: nucleus-crumb.mjs) strewn over the whole ground, two deep (`heaps`), each belonging to the
// chromosome whose place it lies in (a power diagram of the 46, its borders drawn crooked). Round the focus, within some 345 nm, the
// chain is laid once, bead by bead, about the strings of the DNA's own spools (`near`, data/dna.bin).
// The bed is one relief under them, the same clumps as they look from afar.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TAU, sub, mul, mad, dot, dist, norm, mix, mix3, clamp, smooth, lin, rng, noise3, fbm } from '../../../../tools/forms/math.mjs';
import { read } from '../../../../tools/forms/pack.mjs';
import { PL } from '../sets/places.js';
import { settle } from './nucleus-chain.mjs';
import { BEAD, FLAT, CARPET, MAKES } from './nucleus-crumb.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const NM = 1 / 4000, FN = PL.nuc.DNUC.Fn, MID = FN.map(v => v * 4000), RIN = 4000 - 27;   // (RIN: the wall's inner face)
export const TILE_NM = CARPET, LAPS = 16;   // how long a turn of the clumps' carpet is; aUv keeps places as shares of 16 turns
const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };

// ================================================================ whose place it is ==
const LEVEL = 60, W1 = noise3(501), W2 = noise3(502), W3 = noise3(503), W4 = noise3(504);
const CH = PL.nuc.terr.CH.map((c, i) => ({ i, name: c.name, lit: !!c.lit, p: c.p.map(v => v * 4000), r: c.r * 4000 }));
const NUCL = PL.nuc.terr.NUCL.map(u => ({ c: u.c.map(v => v * 4000), r: u.r * 4000 }));
// { i, j: the chromosome here and the next nearest, g: how far the border between them is, u: how far outside the nucleolus }
export function who(x, z) {
  const s = [900, 330, 150], a = [190, 150, 80]; let X = x + MID[0], Z = z + MID[2]; const x0 = X, z0 = Z, Y = MID[1] + LEVEL;
  s.forEach((l, k) => { X += a[k] * W1(x0 / l + 7 * k, 3.1 * k, z0 / l); Z += a[k] * W2(x0 / l, 5.3 * k + 2, z0 / l + 11 * k); });
  let f = 1 / 0, f2 = 1 / 0, i = 0, j = 0; for (const c of CH) { const v = (X - c.p[0]) ** 2 + (Y - c.p[1]) ** 2 + (Z - c.p[2]) ** 2 - c.r * c.r; if (v < f) { f2 = f; j = i; f = v; i = c.i; } else if (v < f2) { f2 = v; j = c.i; } }
  const g = (f2 - f) / 2 / dist(CH[i].p, CH[j].p); let u = 1 / 0; for (const n of NUCL) u = Math.min(u, Math.hypot(X - n.c[0], Y - n.c[1], Z - n.c[2]) - n.r); return { i, j, g, u };
}

// ================================================================ the heaps, where they lie ==
// how much of the plane's height a place goes along with: all of it, but round the way down none
export const ride = (x, z) => smooth(330, 540, Math.hypot(x, z));
export const NEAR = 356;   // (how far the beads round the focus reach)
// two depths of them: { p, yaw, s, i (whose), in_ (a nucleolus's), lay, ride }
const rim = a => NEAR * (1 + .05 * W3(Math.cos(a) * 3, 4, Math.sin(a) * 3));   // (nearly round: on a page the set turns the chain about the focus, and not the ground)
export const heaps = once(() => {
  const r = rng(77), out = [], rho = 3145 + 130; const layer = (lay, gap, y, keep) => {
    const G = new Map(), key = (a, b) => a * 4096 + b, P = []; for (let k = 0; k < 60000; k++) {
      const a = r() * TAU, q = rho * Math.sqrt(r()), x = q * Math.cos(a) - MID[0], z = q * Math.sin(a); if (Math.hypot(x, z) < (lay ? 300 : 350)) continue; const g = gap * (.86 + .28 * r()), c = [Math.floor(x / gap) + 2000, Math.floor(z / gap) + 2000]; let ok = true;
      for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2 && ok; j++) for (const p of G.get(key(c[0] + i, c[1] + j)) || []) if (Math.hypot(p[0] - x, p[1] - z) < g) { ok = false; break; } if (!ok) continue; const id = key(c[0], c[1]); if (G.has(id)) G.get(id).push([x, z]); else G.set(id, [[x, z]]); P.push([x, z]);
    }
    for (const [x, z] of P) {
      const w = who(x, z), in_ = w.u < -20, edge = smooth(150, 20, in_ ? -w.u : Math.min(w.g, Math.abs(w.u))); if (!keep(x, z, in_, edge, r())) continue;
      const i = !in_ && w.g < 130 && r() < .30 * (1 - w.g / 130) ? w.j : w.i, s = (in_ ? .84 : .90 + .22 * r()) * (1 - .10 * edge); out.push({ make: Math.floor(r() * MAKES), p: [x, y + (r() - .5) * 34 - 26 * edge + (in_ ? 14 : 0), z], yaw: r() * TAU, tilt: [(r() - .5) * .5, (r() - .5) * .5], s, i, in_, lay, ride: ride(x, z) });
    }
  };
  layer(0, 112, -92, (x, z, in_, edge, a) => in_ || Math.hypot(x, z) < 640 || (W3(x / 330, 21, z / 330) + .5 * W4(x / 140, 8, z / 140) < .34 && a > .05 + .10 * edge)); layer(1, 140, -172, (x, z, in_, e, a) => !in_ && a > .06);
  // (of the lower ones only those that show: from above and from the sides, past the upper ones)
  const top = out.filter(h => !h.lay), D = [[0, 1, 0], ...[0, 1, 2, 3, 4].map(k => [.75 * Math.cos(k * 1.257), .66, .75 * Math.sin(k * 1.257)])]; return out.filter(h => { if (!h.lay) return true; const T = top.filter(t => dist(t.p, h.p) < 330); let n = 0; for (let k = 0; k < 7; k++) { const a = k * 1.05, q = k ? 70 : 0, p = [h.p[0] + q * Math.cos(a), h.p[1] + (k ? 40 : 66), h.p[2] + q * Math.sin(a)]; for (const d of D) if (!T.some(t => { const e = sub(t.p, p), f = [e[0] / 100, e[1] / 68, e[2] / 100], g = [d[0] / 100, d[1] / 68, d[2] / 100], u = dot(f, g) / dot(g, g), w = sub(f, mul(g, Math.max(0, u))); return dot(w, w) < t.s * t.s; })) n++; } h.seen = n; return n > 9; });
});
const grid = once(() => { const G = new Map(); for (const h of heaps()) { const a = Math.floor(h.p[0] / 160), b = Math.floor(h.p[2] / 160); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = (a + i + 500) * 4096 + b + j + 500; if (G.has(k)) G.get(k).push(h); else G.set(k, [h]); } } return G; });
// ================================================================ the bed ==
const FLOOR = -262;
// the bed's height where the plane stands at 0 (add ride x the plane's height), and the heap that makes it
export function groundAt(x, z) {
  const q = Math.hypot(x, z), under = smooth(470, 330, q); let y = -104 + 44 * W3(x / 420, 30, z / 420) + 15 * W4(x / 170, 3, z / 170) + 4 * W1(x / 70, 13, z / 70), of = null, best = 1e9, up = 0;
  for (const h of grid().get((Math.floor(x / 160) + 500) * 4096 + Math.floor(z / 160) + 500) || []) { const dx = x - h.p[0], dz = z - h.p[2], d = Math.hypot(dx, dz) / (100 * h.s) * (1 + .16 * W2(x / 50, h.p[0], z / 50)) + (h.lay ? .7 : 0); if (d < best) { best = d; if (d < 1.4) of = h; } if (!h.lay) up = Math.max(up, Math.cos(Math.min(1, d) * 1.5)); }
  return { y: mix(y + 10 * up - 6, FLOOR + 14 * W1(x / 60, 13, z / 60), under), of, d: best };
}
export const ground = (x, z) => groundAt(x, z).y;
const soft = (x, z, e = 27) => (ground(x, z) + ground(x + e, z) + ground(x - e, z) + ground(x, z + e) + ground(x, z - e)) / 5;   // (as fine as the bed's triangles can show)
const slope = (x, z, e = 6) => { const a = (ground(x + e, z) - ground(x - e, z)) / (2 * e), b = (ground(x, z + e) - ground(x, z - e)) / (2 * e), l = Math.hypot(a, b), k = l > 1.5 ? 1.5 / l : 1; return [a * k, b * k]; };

// ================================================================ the chain ==
// a walk to begin with: strings of `size()` beads, each from a place start() gives, their way kept a little from step to step
function strings(r, total, ds, size, start, keep = .82) {
  const X = [], first = []; while (X.length / 3 < total) { const n = size(); let p = start(), a = r() * TAU, y = 0; first.push(X.length / 3); for (let i = 0; i < n; i++) { X.push(...p); a += (r() - .5) * 2 * (1 - keep) * 6; y = y * .7 + (r() - .5) * .6; p = [p[0] + Math.cos(a) * ds, p[1] + y * ds * .6, p[2] + Math.sin(a) * ds]; } } return { X: Float64Array.from(X), first };
}
const some = r => { const z = 2 * r() - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a)]; };

// ================================================================ how open a bead lies ==
// beads [{ p, r, m: a spool's upright, k: its string, twin: a spool of the DNA's own }]: each gets its tone (runs of four alike) and ao, how open
// it lies to the sky: what stands over it
export function open(beads, seed, reach = 120) {
  const A = beads.map(b => ({ ...b })), rnd = rng(seed); let t = 0; A.forEach((a, i) => { if (!(i % 4)) t = rnd(); a.tone = mix(t, rnd(), .5); });
  const D = []; for (let k = 0; k < 26; k++) { const y = mix(.12, .98, (k + .5) / 26), a = k * 2.399963, s = Math.sqrt(1 - y * y); D.push([s * Math.cos(a), y, s * Math.sin(a), .35 + .65 * y]); }
  const c = reach / 2, G = new Map(), K = p => p.map(v => Math.floor(v / c) + 200), key = (a, b, d) => (a * 512 + b) * 512 + d; A.forEach((a, i) => { const k = key(...K(a.p)); if (G.has(k)) G.get(k).push(i); else G.set(k, [i]); });
  for (const a of A) { const k = K(a.p), N = []; for (let x = -2; x < 3; x++) for (let y = -1; y < 3; y++) for (let z = -2; z < 3; z++) for (const j of G.get(key(k[0] + x, k[1] + y, k[2] + z)) || []) if (A[j] !== a) N.push(A[j]); let s = 0, w = 0;
    for (const d of D) { w += d[3]; let t = reach; const o = mad(a.p, d, a.r * .8); for (const b of N) { const e = sub(b.p, o), u = dot(e, d); if (u <= -b.r || u > t + b.r) continue; const q = dot(e, e) - u * u, R = b.r * b.r; if (q < R) t = Math.min(t, Math.max(0, u - Math.sqrt(R - q))); } s += d[3] * (1 - (1 - t / reach) ** 2); } a.ao = s / w; }
  return A;
}
// the DNA's own spools (data/dna.bin; chromatin.js draws them): places, uprights, strings (a new one where the way is broken)
export const spools = once(() => {
  const c = read(fs.readFileSync(path.join(HERE, '../../data/dna.bin'))).crowds['dna.spools'], out = []; let k = 1000, was = null; for (let i = 0; i < c.n; i++) { const p = [0, 1, 2].map(e => c.pos[4 * i + e]), [x, y, z, w] = [0, 1, 2, 3].map(e => c.quat[4 * i + e]); if (was && dist(was, p) > 45) k++; was = p; out.push({ p, r: BEAD * c.pos[4 * i + 3] * 1.04, m: norm([2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]), k, twin: true }); } return out;
});
// the stretch the words tell of and the reader stand free: how far a place is from their line, seen from above
const stage = (x, z) => { const a = [-40, 4], b = [30, 4], t = clamp(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / 4900); return Math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])); };
const roof = (x, z) => { const q = Math.hypot(x, z), hole = smooth(.30, .52, W3(x / 105, 41, z / 105) + .35 * W4(x / 45, 3, z / 45)); return Math.min(-34 - 34 * (1 + W1(x / 95, 17, z / 95)) - 20 * W2(x / 40, 9, z / 40) - 120 * hole - 60 * smooth(250, NEAR, q), -24 - 92 * Math.exp(-((stage(x, z) / 44) ** 2))); };
// the chain round the focus, about the DNA's own strings
export const near = once(() => {
  const r = rng(505), T = spools(), ds = 10.5, total = 4900, S = strings(r, total, ds, () => 24 + 4 * Math.floor(26 * r()), () => { const a = r() * TAU, q = rim(a) * Math.sqrt(r()), x = q * Math.cos(a), z = q * Math.sin(a); return [x, roof(x, z) - 10 - 60 * r(), z]; }, .5);
  const m = S.X.length / 3, n = m + T.length, X = new Float64Array(3 * n), R = new Float32Array(n).fill(BEAD); X.set(S.X); T.forEach((t, i) => { X.set(t.p, 3 * (m + i)); R[m + i] = 7.5; }); const first = [...S.first]; T.forEach((_, i) => first.push(m + i));
  settle(X, first, R, { ds, cell: 27, tight: .94, times: 260, stiff: 1.45, shake: 5, seed: 12, hold(P, p, i) {
    if (i >= m) { P.set(T[i - m].p, p); return; } const x = P[p], z = P[p + 2], q = Math.hypot(x, z), e = rim(Math.atan2(z, x)); if (q > e) { P[p] *= e / q; P[p + 2] *= e / q; } const t = roof(P[p], P[p + 2]); if (P[p + 1] > t) P[p + 1] = t; if (P[p + 1] < t - 74) P[p + 1] = t - 74; P[p + 1] += .15; } });
  const beads = []; S.first.forEach((a, k) => { const b = S.first[k + 1] === undefined ? m : S.first[k + 1]; for (let i = a; i < b; i++) beads.push({ p: [X[3 * i], X[3 * i + 1], X[3 * i + 2]], r: BEAD * (.90 + .22 * r()), m: some(r), k, twin: false }); });
  console.log(`  round the focus: ${beads.length} beads in ${S.first.length} strings, ${T.length} of the DNA's own`); return open([...beads, ...T], 32);
});
// what of it ever shows (its dark filling, the sheet, stands behind it), as a crowd: place and radius (pos), upright and how flat (quat), openness, tone, whether it is one of the DNA's own (tint)
export function nearCrowd(least) {
  const A = near().filter(a => a.ao >= least || a.twin), n = A.length, c = { of: 'nuc.lump', n, pos: new Float32Array(4 * n), quat: new Float32Array(4 * n), tint: new Float32Array(4 * n), win: new Float32Array(2 * n) };
  A.forEach((a, i) => { c.pos.set([...a.p.map(v => Math.round(v * 10) / 10), Math.round(a.r * 20) / 20], 4 * i); c.quat.set([...a.m.map(v => Math.round(v * 60) / 60), FLAT], 4 * i); c.tint.set([a.ao ** 2, a.tone ** 2, a.twin ? 1 : 0, 1], 4 * i); }); console.log(`  of them ${n} show`); return c;
}
export const heapCrowd = wav => {   // (a clump: its place and size; quat: how it lies on its picture, its make, how much of the plane's height it goes along with, how far the wall is from a true ball over there, tenths)
  const H = heaps(), n = H.length, c = { of: 'nuc.lump', n, pos: new Float32Array(4 * n), quat: new Float32Array(4 * n), tint: new Float32Array(4 * n), win: new Float32Array(2 * n) }, O = H.map((_, i) => i).sort((a, b) => H[a].ride - H[b].ride);
  O.forEach((o, k) => { const h = H[o]; c.pos.set([...h.p.map(v => Math.round(v * 10) / 10 * NM), h.s], 4 * k); const j = Math.sin(k * 12.9898) * 43758.5453, u = j - Math.floor(j), t = (h.in_ ? lin(NUCLEOLUS) : tone(h.i)).map((v, e) => v * (.80 + .36 * u) * [1, 1, 1 + .10 * (.5 - u)][e]);   // (no two quite alike)
    c.tint.set([...t.map(v => Math.min(1, v * (h.lay ? .80 : 1))), h.lay ? .72 : 1], 4 * k); const X = [h.p[0] + MID[0], h.p[2]], l = Math.hypot(...X) || 1; c.quat.set([h.yaw / TAU, h.make / 32, h.ride, 10 * (wav([X[0] / l * .78, .626, X[1] / l * .78]) - 1)], 4 * k); }); console.log(`  ${n} clumps, ${H.filter(h => h.lay).length} of them below`); return c;
};
// ================================================================ the colours ==
const TONES = ['#8598d6', '#6f78cc', '#8a82cf', '#7690cf', '#7a7bc9', '#9489d0', '#7d8bc8', '#6a70c0'], OURS = '#c0b0d4', NUCLEOLUS = '#94708f';
export const toneOf = once(() => { const t = new Map(), P = []; for (let x = -7000; x < 700; x += 60) for (let z = -4200; z < 4200; z += 60) { if (Math.hypot(x + MID[0], z) > 3250) continue; const q = who(x, z); if (q.g < 90) P.push([q.i, q.j]); } const by = new Map(); for (const [a, b] of P) { for (const [p, q] of [[a, b], [b, a]]) { if (!by.has(p)) by.set(p, new Map()); by.get(p).set(q, (by.get(p).get(q) || 0) + 1); } }
  const ids = [...by.keys()].sort((a, b) => by.get(b).size - by.get(a).size); for (const i of ids) { if (CH[i].lit) { t.set(i, OURS); continue; } let best = null, m = 1 / 0; TONES.forEach((c, k) => { let s = ((i * 7 + k * 3) % 8) * .02; for (const [j, w] of by.get(i)) { const o = t.get(j); if (o) s += w * Math.exp(-dist(lin(o), lin(c)) * 9); } if (s < m) { m = s; best = c; } }); t.set(i, best); } for (const c of CH) if (!t.has(c.i)) t.set(c.i, TONES[c.i % 8]); return t; });
const tone = i => lin(toneOf().get(i));

// ================================================================ the bed as a mesh ==
// two rows of points joined, n and m of them, both from 0 to 1
function zip(idx, a, n, b, m) { let i = 0, j = 0; while (i < n - 1 || j < m - 1) { if (j >= m - 1 || (i < n - 1 && (i + 1) / (n - 1) <= (j + 1) / (m - 1))) { idx.push(a + i, a + i + 1, b + j); i++; } else { idx.push(a + i, b + j + 1, b + j); j++; } } }
// where the wall's inner face stands over a place in the plane's own ground (wav: how far the wall is from a true ball there)
const OVER = 190;   // (so far past the wall the bed goes on: the set draws that in under the wall)
export function bedMesh(F, wav, want) {
  const pos = [], idx = [], R = []; let r = 0; while (r < 7000) { R.push(r); r += clamp(.05 * r, 9, 22); } const rho = 3145 + OVER; let last = null;
  R.forEach((q, k) => {
    // the arc of this ring that lies in the nucleus: a from t0 round by the far side to 2 pi - t0
    let t0 = 0; if (q > rho - MID[0]) { const c = (rho * rho - MID[0] ** 2 - q * q) / (2 * MID[0] * q); if (c < -1) return; t0 = c >= 1 ? 0 : Math.acos(c); }
    const n = q ? Math.max(8, Math.ceil(q * (TAU - 2 * t0) / clamp(.05 * q, 9, 22))) + 1 : 1, o = pos.length / 3; for (let i = 0; i < n; i++) { const a = t0 + (TAU - 2 * t0) * (n > 1 ? (i + (t0 || !(k % 2) ? 0 : .5)) / (n - 1) : 0); pos.push(q * Math.cos(a), 0, q * Math.sin(a)); }
    if (last) { if (last[1] === 1) for (let i = 0; i + 1 < n; i++) idx.push(last[0], o + i, o + i + 1); else zip(idx, last[0], last[1], o, n); } last = [o, n];
  });
  const n = pos.length / 3; for (let i = 0; i < n; i++) pos[3 * i + 1] = soft(pos[3 * i], pos[3 * i + 2]);
  for (let f = 0; f < idx.length; f += 3) { const [a, b, c] = [idx[f], idx[f + 1], idx[f + 2]]; if ((pos[3 * b + 2] - pos[3 * a + 2]) * (pos[3 * c] - pos[3 * a]) - (pos[3 * b] - pos[3 * a]) * (pos[3 * c + 2] - pos[3 * a + 2]) < 0) { idx[f + 1] = c; idx[f + 2] = b; } }
  let m = F.weld(F.mesh(pos, idx), { angle: 180 }); console.log('  the bed', F.tris(m)); m = F.decimate(m, want, p => 1 + 1.4 * smooth(3000, 900, Math.hypot(p[0], p[2])) * smooth(200, 420, Math.hypot(p[0], p[2])), { paint: 0 });
  const k = F.count(m), uv = new Float32Array(2 * k), tan = new Float32Array(3 * k), cut = new Float32Array(2 * k); m.nrm = new Float32Array(3 * k);
  for (let i = 0; i < k; i++) {
    const x = m.pos[3 * i], z = m.pos[3 * i + 2], [a, b] = slope(x, z, 34), N = norm([-a, 1, -b]), w = ride(x, z); m.nrm.set(N, 3 * i); m.pos[3 * i + 1] = soft(x, z);
    const u = x / TILE_NM + .05 * W1(x / 414, 2, z / 414), v = z / TILE_NM + .05 * W2(x / 414, 2, z / 414); uv.set([.5 + u / LAPS, .5 + v / LAPS], 2 * i); tan.set(norm(mad([1, 0, 0], N, -N[0])), 3 * i);
    const X = [x + MID[0], MID[1] + 60, z], l = Math.hypot(X[0], X[2]) || 1, D = [X[0] / l * .78, .626, X[2] / l * .78]; cut.set([w * .1, wav(D) - 1], 2 * i);
  }
  Object.assign(m, { uv, tan, cut }); return m;
}
// how the bed is coloured: by the heap that makes it there, darker and bluer the deeper it lies
const INDIGO = lin('#231c44');
export function colourAt(x, y, z) {
  const g = groundAt(x, z), h = g.of, w = h ? h.i : who(x, z).i, up = smooth(-250, -90, y), k = 1 + .12 * W3(x / 420, 3, z / 420) + .10 * W4(x / 130, 3, z / 130);
  const c = h && h.in_ ? mix3(lin(NUCLEOLUS), lin('#7a4a78'), .5 + .5 * W4(x / 170, 2, z / 170)) : tone(w); return { col: mix3(mix3(INDIGO, c, .40), c, up).map(v => v * k), up, in_: !!(h && h.in_) };
}
export { CH, slope, tone, TONES, OURS, NUCLEOLUS };
