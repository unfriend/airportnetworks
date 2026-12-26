// The stomach wall of the set `tissue`: nobody's tissue. Everything is grown by rules in one solid (pits, glands, layers, vessels),
// so that a cut through it anywhere fits the next one at the edge; then cut, stained and painted cell by cell.
//   FUTURE_SRC is not needed: nothing is downloaded.
//   node packages/future/src/models/tissue.mjs            makes data/tissue.bin (about two minutes, on three processors)
//     --only paint --faces front,left --scale 0.5 --pics <folder>: those faces as png, to look at (--crop x0,y0,x1,y1: a part of one)
//     --old paint,skin,mesh: takes that part from the last run (kept in $TISSUE_WORK), to try the other
// One unit is 1.8 mm. x along the wall, y from the muscle up to the stomach's inside, z out of the cut face towards you.
// Sizes: lining about 1 mm (Gray 1918), whole wall about 2 mm (PMC5890851, table III: body 2.0 to 2.6), pits 0.12 to 0.25 mm
// apart, some run together into short grooves, three to six glands a pit, pits a quarter of the lining's depth
// (pathologyoutlines.com), section 4 micrometres. Cells are drawn 1.4 times life size, so that some 8,500 fill it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { F, KEY, gridSurface, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);
import { webps } from '../../../../tools/forms/maps.mjs';
const { clamp, mix, smooth, smin, smax, rng, noise3, TAU } = F, ME = fileURLToPath(import.meta.url);
const argv = isMainThread ? process.argv.slice(2) : workerData.argv, opt = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; }, only = opt('--only', ''), SCALE = +opt('--scale', 1), PICS = opt('--pics', ''), OLD = opt('--old', '').split(','), WORK = process.env.TISSUE_WORK || path.join(os.tmpdir(), 'future-tissue');
const T0 = Date.now(), say = s => isMainThread && console.log(`${((Date.now() - T0) / 1000).toFixed(1).padStart(6)} s  ${s}`);

// ================================================================ the solid ==
const D = .66, XL = -.86, XR = .86, na = noise3(11), nb = noise3(29), nc = noise3(47), nd = noise3(83), bell = v => Math.exp(-v * v);
// a height over x and z, worked out once on a fine grid and read between its points
function sheet2(fn, h = .005) {
  const x0 = -1.0, z0 = -.80, nx = Math.ceil(2 / h) + 2, nz = Math.ceil(.92 / h) + 2, g = new Float32Array(nx * nz); for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) g[k * nx + i] = fn(x0 + i * h, z0 + k * h);
  return (x, z) => { const a = clamp((x - x0) / h, 0, nx - 1.001), b = clamp((z - z0) / h, 0, nz - 1.001), i = a | 0, k = b | 0, s = a - i, t = b - k, o = k * nx + i; return (g[o] * (1 - s) + g[o + 1] * s) * (1 - t) + (g[o + nx] * (1 - s) + g[o + nx + 1] * s) * t; };
}
const fold = (x, z) => .078 * bell((x - .16 + .35 * (z + .3)) / .27) - .012 * bell((x + .70) / .2);
const mmTop = sheet2((x, z) => -.066 + fold(x, z) + .012 * na(x * 4.3, 0, z * 4.3) + .006 * nb(x * 11, 0, z * 11) + .0025 * nc(x * 27, 0, z * 27));   // top of the thin muscle under the lining
const mmLow = sheet2((x, z) => mmTop(x, z) - .029 - .009 * nc(x * 5, 2, z * 5) - .003 * na(x * 21, 2, z * 21));
// the furrows between the fields of the lining (areae gastricae, 1 to 3 mm across), as lines on it: distance to the nearest
const FUR = [[[-.285, .14], [-.310, -.05], [-.285, -.22], [-.345, -.40], [-.405, -.60], [-.40, -.84]], [[.455, .14], [.435, -.02], [.40, -.18], [.46, -.36], [.41, -.55], [.45, -.84]], [[-.285, -.22], [-.15, -.29], [.02, -.25], [.17, -.33], [.30, -.30], [.40, -.18]], [[-1.05, -.40], [-.80, -.46], [-.60, -.40], [-.345, -.40]], [[.46, -.36], [.62, -.40], [.78, -.34], [1.05, -.42]]].map(p => { const c = F.curve(p.map(([x, z]) => [x, 0, z]), { steps: 16 }), n = 70; return Array.from({ length: n + 1 }, (_, i) => { const q = c(i / n); return [q[0] + .010 * na(q[0] * 17, 3, q[2] * 17), q[2] + .010 * nb(q[0] * 17, 3, q[2] * 17)]; }); });
const furrow = sheet2((x, z) => { let d = 1; for (const l of FUR) for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], bx = l[i][0] - ax, bz = l[i][1] - az, t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz)); d = Math.min(d, Math.hypot(x - ax - t * bx, z - az - t * bz)); } return d; });
const groove = (x, z) => { const d = furrow(x, z); return (.062 + .014 * na(x * 5, 8, z * 5)) * bell(d / .030) + .016 * bell(d / .085); };
const top = sheet2((x, z) => mmTop(x, z) + .492 + .020 * nb(x * 4.1 + 3, 5, z * 4.1) + .010 * nc(x * 12, 5, z * 12) - groove(x, z));
const subLow = sheet2((x, z) => -.258 + .015 * nb(x * 3.7, 9, z * 3.7) - .034 * Math.abs(na(x * 6.2, 9, z * 1.6)) - .011 * Math.abs(nb(x * 17, 9, z * 4)) + .004 * nc(x * 27, 9, z * 27));   // (rounded bundles, seams between them)
const ringLow = sheet2((x, z) => -.418 + .015 * nc(x * 3.1, 14, z * 3.1) + .010 * na(x * 8, 14, z * 8) + .005 * nb(x * 25, 14, z * 25));
const longLow = sheet2((x, z) => -.538 + .008 * na(x * 4, 21, z * 4));
const bottom = sheet2((x, z) => longLow(x, z) - .014 - .007 * (nb(x * 9, 23, z * 9) + 1));
// pits and glands stand straight in a space of their own; the tissue is that space leaning and waving a little: the section runs along
// the glands, as a well laid block is cut, and leaves one here and enters the next there; in a few places it meets them aslant
const W = [0, 0];
function straight(x, y, z) {
  const h = y - .2, deep = smooth(.02, .20, top(x, z) - y), A = .42 + .58 * deep;
  W[0] = x + .05 * h * nb(x * 1.4, 33, 1) + A * (.0125 * na(x * 5.0, y * 5.0, z * 5.0 + 40) + .0034 * nc(x * 15, y * 12, z * 15));
  W[1] = z + h * (.02 + .10 * smooth(.20, .70, nc(x * 2.1 + 5, 3, z * 2.1))) + A * (.0125 * nb(x * 4.6 + 9, y * 5.5, z * 5 + 60) + .0042 * nc(x * 14 + 5, y * 13, z * 14 + 9)); return W;
}
// at the left end, behind the cut face, the tissue is taken away down to the muscle, so that its vessels stand free
const alcove = (x, y, z) => { const a = smooth(-.055, -.215, z + .022 * nb(y * 6, 3, 1)); if (a <= 0) return 0; const up = smooth(-.008, .062, y - subLow(x, z)); return a * up * (.158 + .030 * na(y * 5, z * 6, 11) + .016 * nb(y * 17, z * 15, 5)) * (1 - .22 * smooth(-.56, -.68, z)); };
const HB = .0168;   // how tall the surface cells are (30 micrometres)
const R0 = rng(4101), AREA = [-1.04, -1.02, 1.04, .34];
// a pit: a round mouth or a short slit, wide open at the top, narrowing downwards; neighbours that touch run together into a groove
// (a row of them stands in each cut: the front, the wall of the alcove, the right end. A place in a cut, by height: along(t) -> y -> [X, Z])
const CUTS = [{ from: -.93, to: .95, at: x => y => straight(x, y, 0), off: 1, end: x => top(x, 0), low: x => mmTop(x, 0) }, ...[[y => z => XL + alcove(0, y, z), XL + .16], [() => () => XR, XR]].map(([wall, x]) => ({ from: -.115, to: -.74, at: z => y => straight(wall(y)(z), y, z), off: 0, end: z => top(x, z), low: z => mmTop(x, z) }))];
const inCut = []; for (const c of CUTS) { const way = Math.sign(c.to - c.from); for (let t = c.from; way * (c.to - t) > 0; t += way * (.072 + .046 * R0())) { const on = c.at(t), S = c.end(t); on(S - .01); const X = W[0], Z = W[1], stay = R0() < .84; if (stay) on(S - .12); const q = .012 * (R0() - .5); inCut.push([X + (c.off ? 0 : q), Z + (c.off ? q : 0), stay ? [(W[0] - X) / .11 + (c.off ? .22 : .08) * (R0() - .5), (W[1] - Z) / .11 + (c.off ? .08 : .22) * (R0() - .5)] : null]); } }
const pits = [...inCut, ...F.poisson(AREA, .0880, R0).filter(p => inCut.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > .080))].map(([x, z, on], i) => { const an = 2.4 * na(x * 2.3, 7, z * 2.3) + 1.6 * (R0() - .5), q = R0(), a = q < .55 ? .002 + .005 * R0() : .007 + .016 * R0(); return { x: x + .010 * (R0() - .5), z: z + .010 * (R0() - .5), i, cx: Math.cos(an), cz: Math.sin(an), a, w: .0056 + .0040 * R0(), deep: .090 + .036 * R0() + .4 * a, lx: on ? on[0] : .24 * (R0() - .5), lz: on ? on[1] : .24 * (R0() - .5), k: 2 + Math.floor(R0() * 3), f: R0() * TAU, sq: .10 + .16 * R0(), cut: !!on || i < inCut.length }; });
const PC = .06, pitAt = new Map(), key2 = (i, j) => i * 4096 + j; for (const p of pits) { const R = Math.ceil((p.a + p.w + .058) / PC); for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const k = key2(Math.floor(p.x / PC) + a + 99, Math.floor(p.z / PC) + b + 99); (pitAt.get(k) || pitAt.set(k, []).get(k)).push(p); } }
// how far a place is from the nearest pit's hollow (minus: in it); PG.f: how far down that pit it lies (1: its floor)
const PG = { f: 0 };
function pitGap(X, y, Z, S, wide = 0) {
  const l = pitAt.get(key2(Math.floor(X / PC) + 99, Math.floor(Z / PC) + 99)); let d = 1; PG.f = 0; if (!l) return d;
  for (const p of l) {
    const q = S - y, f = clamp(q / p.deep, -.3, 1), dx = X - p.x - p.lx * q, dz = Z - p.z - p.lz * q, a = p.a * (1 - .62 * Math.max(0, f)), u0 = dx * p.cx + dz * p.cz, v = dz * p.cx - dx * p.cz, u = u0 - clamp(u0, -a, a), h = Math.hypot(u, v), an = Math.atan2(v, u), fl = Math.max(0, .36 - f);
    const r = (p.w + wide) * (1 - .52 * Math.max(0, f)) * (1 + p.sq * Math.sin(p.k * an + p.f + 5 * f)) + (.105 + 9 * wide) * fl * fl, under = q - p.deep, e = under > 0 ? Math.hypot(h, under) - r : h - r; if (e < d) { d = e; PG.f = q / p.deep; }
  }
  return d;
}
const surf = { S: 0, X: 0, Z: 0 };
// how deep a place lies under the inner surface, pits and all (minus: in the hollow of the stomach)
function depthOf(x, y, z) { const [X, Z] = straight(x, y, z), S = top(x, z); surf.S = S; surf.X = X; surf.Z = Z; const a = (S - y) * .93, g = pitGap(X, y, Z, S, .0040 * smooth(-.010, -.050, z)); return a > .26 ? Math.min(a, g) : smin(a, g, .021); }   // (behind the cut the mouths stand a little wider open: seen from above, they are what makes it a stomach)

// the glands: from the bottom of a pit down to the thin muscle, close-packed, coiled and forked at the foot
const SEG = []; let nGland = 0; const glands = [];
{
  // (a row of them stands in the cut, side by side)
  const row = []; for (const c of CUTS) { const way = Math.sign(c.to - c.from); for (let t = c.from - .04 * way; way * (c.to + .04 * way - t) > 0; t += way * (.0325 + .0075 * R0())) { const on = c.at(t); on(c.low(t) + .15); if (row.every(q => Math.hypot(W[0] - q[0], W[1] - q[1]) > .024)) row.push([W[0], W[1], { on, off: c.off }]); } }
  const feet = [...row, ...F.poisson(AREA, .0335, R0).filter(p => row.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > .0300))], use = new Map();
  for (const [x, z, cut] of feet) {
    let best = null, bd = 9; for (const p of pits) { if (cut !== undefined && !p.cut) continue; const u = (x - p.x) * p.cx + (z - p.z) * p.cz, d = Math.hypot(x - p.x - clamp(u, -p.a, p.a) * p.cx, z - p.z - clamp(u, -p.a, p.a) * p.cz) + .006 * (use.get(p) || 0); if (d < bd) { bd = d; best = p; } } use.set(best, (use.get(best) || 0) + 1);
    glands.push({ id: nGland++, x, z, cut, wz: .0035 + .0085 * R0(), r: .0186 + .0036 * R0(), f1: R0() * TAU, f2: R0() * TAU, end: .017 + .034 * R0() * R0(), split: R0(), pit: best, w1: 9 + 8 * R0(), coil: .003 + .007 * R0() });
  }
  for (const g of glands) {
    // out of the pit's floor, apart, and then straight down; the last bit of the foot is thicker and a little curled
    const p = g.pit, S = top(p.x, p.z), y0 = S - p.deep + .006, y1 = mmTop(g.x, g.z) + g.end, dx = g.x - p.x - p.lx * p.deep, dz = g.z - p.z - p.lz * p.deep, u = clamp(dx * p.cx + dz * p.cz, -.5 * p.a, .5 * p.a), away = .0030 / (Math.hypot(dx, dz) + .006), bx = p.x + p.lx * p.deep + u * p.cx + dx * away, bz = p.z + p.lz * p.deep + u * p.cz + dz * away, n = Math.max(8, Math.round((y0 - y1) / .0095)); let a = null;
    for (let i = 0; i <= n; i++) {
      const s = i / n, e = smooth(-.02, .20, s), w = smooth(.78, .98, s), ph = g.f1 + s * g.w1 + 9 * Math.max(0, s - .78), c = { x: mix(bx, g.x, e) + .0026 * Math.sin(g.f1 + s * g.w1) * e + g.coil * w * Math.cos(ph), y: mix(y0, y1, s), z: 0, s, r: g.r * (.70 + .30 * smooth(.02, .20, s) + .13 * w) * (1 + .07 * Math.sin(g.f2 * 3 + s * 26)) };
      const Zc = g.cut === undefined ? g.z + .0026 * Math.sin(g.f2 + s * g.w1) : g.cut.on(c.y)[g.cut.off] + g.wz * Math.sin(g.f2 + s * 7); if (g.cut && !g.cut.off) { c.x = mix(bx, Zc, e) + g.coil * w * Math.cos(ph); c.z = mix(bz, g.z, e); } else c.z = mix(bz, Zc, e) + g.coil * w * Math.sin(ph);   // (those of the row keep to the cut, a little before it or behind)
      if (a) SEG.push([g.id, a, c]); a = c;
    }
    // some fork near the foot
    if (g.split < .30) for (const m of [0]) { const s0 = .66 + .14 * g.split / .30, y = mix(y0, y1, s0), q = g.f1 + 2.4 * m, A = { x: g.x, y, z: g.z, s: s0, r: g.r * .9 }, B = { x: g.x + .019 * Math.cos(q), y: y - .030, z: g.z + .019 * Math.sin(q), s: .85, r: g.r * .98 }, C = { x: g.x + .027 * Math.cos(q + .5), y: Math.max(y1, y - .080) + .012 * R0(), z: g.z + .027 * Math.sin(q + .5), s: 1, r: g.r * 1.06 }; SEG.push([g.id, A, B], [g.id, B, C]); }
  }
}
const GC = .022, NG = [98, 42, 64], GO = [-1.08, -.18, -1.06], bins = Array.from({ length: NG[0] * NG[1] * NG[2] }, () => null);
SEG.forEach((s, i) => { const [, a, b] = s, R = Math.max(a.r, b.r) + .020, lo = [Math.min(a.x, b.x) - R, Math.min(a.y, b.y) - R, Math.min(a.z, b.z) - R], hi = [Math.max(a.x, b.x) + R, Math.max(a.y, b.y) + R, Math.max(a.z, b.z) + R], c = v => v.map((e, k) => clamp(Math.floor((e - GO[k]) / GC), 0, NG[k] - 1)), A = c(lo), B = c(hi); for (let u = A[0]; u <= B[0]; u++) for (let v = A[1]; v <= B[1]; v++) for (let w = A[2]; w <= B[2]; w++) { const k = u + NG[0] * (v + NG[1] * w); (bins[k] || (bins[k] = [])).push(i); } });
const SA = new Float64Array(SEG.length * 9), SI = new Int32Array(SEG.length); SEG.forEach(([id, a, b], i) => { SI[i] = id; SA.set([a.x, a.y, a.z, a.r, b.x - a.x, b.y - a.y, b.z - a.z, b.r - a.r, a.s], 9 * i); }); const SS = Float64Array.from(SEG, ([, a, b]) => b.s - a.s);
const G = { id: -1, d: 1, s: 0, r: 0, id2: -1, d2: 1, e: 1 };
// the nearest gland (id, how far outside its skin d, how far down it s, its radius) and the second; e: outside its share of the room between them
function glandAt(X, y, Z) {
  G.id = -1; G.d = 1; G.id2 = -1; G.d2 = 1; const u = Math.floor((X - GO[0]) / GC), v = Math.floor((y - GO[1]) / GC), w = Math.floor((Z - GO[2]) / GC); if (u < 0 || v < 0 || w < 0 || u >= NG[0] || v >= NG[1] || w >= NG[2]) { G.e = 1; return G; }
  const l = bins[u + NG[0] * (v + NG[1] * w)]; if (!l) { G.e = 1; return G; }
  for (let q = 0; q < l.length; q++) {
    const i = l[q], o = 9 * i, ax = X - SA[o], ay = y - SA[o + 1], az = Z - SA[o + 2], bx = SA[o + 4], by = SA[o + 5], bz = SA[o + 6]; let t = (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = ax - t * bx, dy = ay - t * by, dz = az - t * bz, r = SA[o + 3] + t * SA[o + 7], d = Math.sqrt(dx * dx + dy * dy + dz * dz) - r, id = SI[i];
    if (d < G.d) { if (id !== G.id) { G.d2 = G.d; G.id2 = G.id; } G.d = d; G.id = id; G.s = SA[o + 8] + t * SS[i]; G.r = r; } else if (id !== G.id && d < G.d2) { G.d2 = d; G.id2 = id; }
  }
  G.e = Math.max(G.d, .5 * (G.d - G.d2) + (.0005 + .0024 * smooth(-.1, .75, nb(X * 21, y * 9, Z * 21))) * smooth(.02, .16, G.s)); return G;   // (here close, there a seam of loose tissue between)
}

// the vessels, in the tissue as it lies. A tube: points [x, y, z, radius of the hollow], its wall's thickness, flat: how much lower than
// wide, hollow: a real hole in the block with real cells in it (the others are painted)
const VES = [], mid = (x, z) => .5 * (mmLow(x, z) + subLow(x, z));
function tube(pts, wall, o = {}) {
  const c = F.curve(pts.map(p => p.slice(0, 3)), { steps: 12 }), n = Math.max(4, Math.round(c.length / .012)), L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + F.dist(pts[i], pts[i - 1])); const P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, q = c(t), l = t * L[L.length - 1]; let k = 0; while (k < L.length - 2 && L[k + 1] < l) k++; P.push([...q, mix(pts[k][3], pts[k + 1][3], clamp((l - L[k]) / (L[k + 1] - L[k])))]); }
  const v = { P, wall, flat: 1, hollow: false, art: false, i: VES.length, ...o }; VES.push(v); return v;
}
{
  const R = rng(77), along = (x0, up, r, wall, o, amp = .03) => { const f = R() * 6, g = R() * 6, P = []; for (let z = .05; z > -.78; z -= .055) { const x = x0 + amp * (Math.sin(f + z * 11) - Math.sin(f)) + .4 * amp * (Math.sin(g + z * 23) - Math.sin(g)); P.push([x, mid(x, z) + up + .3 * amp * (Math.sin(g + z * 13) - Math.sin(g)), z, r * (1 + .10 * Math.sin(f + z * 17))]); } return tube(P, wall, o); };
  along(-.520, .006, .0200, .0130, { hollow: true, art: true }); along(-.415, -.020, .0225, .0036, { flat: .62, hollow: true });
  along(.090, .010, .0480, .0050, { flat: .60, hollow: true }, .045); along(.238, .030, .0150, .0100, { hollow: true, art: true }); along(.330, -.045, .0085, .003, { flat: .8 });
  along(.610, -.014, .0320, .0040, { flat: .58, hollow: true }); along(.728, .020, .0110, .0080, { hollow: true, art: true }, .02); along(-.10, -.034, .0070, .0045, { art: true }, .02); along(-.735, .026, .0060, .0036, { art: true }, .02); along(-.690, .012, .0085, .0020, { flat: .7 }, .02);
  // risers through the thin muscle and up between the glands: they swing in and out of the cut, which meets a stretch of each
  for (const [x, art, tall, f] of [[-.500, true, .30, .4], [.165, false, .28, 2.4], [.262, true, .34, 4.4], [.640, false, .26, 1.2], [-.120, true, .28, 3.1], [-.700, false, .30, 5.2], [.735, true, .24, .2]]) { const P = []; for (let i = 0; i <= 12; i++) { const s = i / 12; P.push([x + .026 * Math.sin(s * 8 + x * 9) + .03 * s * Math.cos(f), mix(mid(x, 0) + .045, mmTop(x, 0) + tall, s), .017 * Math.sin(s * 10 + f) - .004, mix(art ? .0050 : .0062, .0024, s)]); } tube(P, art ? .0022 : .0012, { art }); }
}
const VSEG = []; for (const v of VES) for (let i = 0; i < v.P.length - 1; i++) VSEG.push([v, v.P[i], v.P[i + 1], i / (v.P.length - 1)]);
const VC = .05, NV = [44, 24, 20], VO = [-1.05, -.40, -.85], vbins = Array.from({ length: NV[0] * NV[1] * NV[2] }, () => []);
for (const s of VSEG) { const [v, a, b] = s, R = Math.max(a[3], b[3]) + v.wall + .034, A = [0, 1, 2].map(k => clamp(Math.floor((Math.min(a[k], b[k]) - R - VO[k]) / VC), 0, NV[k] - 1)), B = [0, 1, 2].map(k => clamp(Math.floor((Math.max(a[k], b[k]) + R - VO[k]) / VC), 0, NV[k] - 1)); for (let i = A[0]; i <= B[0]; i++) for (let j = A[1]; j <= B[1]; j++) for (let k = A[2]; k <= B[2]; k++) vbins[i + NV[0] * (j + NV[1] * k)].push(s); }
const Q = { d: 1, v: null, s: 0, out: 1, r: 0 };
// the nearest vessel: d how far outside its hollow, out how far outside its wall
function vesselAt(x, y, z, only) {
  Q.d = 1; Q.v = null; Q.out = 1; const i = Math.floor((x - VO[0]) / VC), j = Math.floor((y - VO[1]) / VC), k = Math.floor((z - VO[2]) / VC); if (i < 0 || j < 0 || k < 0 || i >= NV[0] || j >= NV[1] || k >= NV[2]) return Q;
  for (const [v, a, b, s] of vbins[i + NV[0] * (j + NV[1] * k)]) {
    if (only && !v[only]) continue; const fl = 1 / v.flat, ax = x - a[0], ay = (y - a[1]) * fl, az = z - a[2], bx = b[0] - a[0], by = (b[1] - a[1]) * fl, bz = b[2] - a[2], t = clamp((ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz + 1e-12)), ex = ax - t * bx, ey = ay - t * by, ez = az - t * bz, h = Math.hypot(ex, ey, ez) || 1e-9, r = (a[3] + t * (b[3] - a[3])) * (1 + (v.flat < 1 ? .11 : .05) * Math.sin(3 * Math.atan2(ey, ex) + v.i) + (v.flat < 1 ? .05 : .03) * Math.sin(5 * Math.atan2(ey, ex) + 2 * v.i)), g = Math.hypot(ex, ey * fl, ez) / h, d = (h - r) / g, o = d - v.wall;
    if (o < Q.out) { Q.out = o; Q.d = d; Q.v = v; Q.s = s; Q.r = r; }
  }
  return Q;
}
// bundles of muscle: how far from the seam between two (0 to 1), and which
const B = { gap: 0, id: 0, u: 0, v: 0 };
function hash2(i, j, s) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(Math.round(s), 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 1911520717); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; }
function bundle(a, b, along, w, h, seed) {
  const u = a / w + .8 * na(along * 2.1, b * 9, seed) + .5 * nb(b * 26, a * 14, seed + along), v = b / h + .6 * nb(along * 1.7, a * 5, seed + 3) + .4 * nc(a * 24, b * 20, seed + along), i = Math.floor(u), j = Math.floor(v); let d1 = 9, d2 = 9;
  for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const n = hash2(i + p, j + q, seed), m = hash2(i + p, j + q, seed + 9), dx = i + p + .5 + .95 * (n - .5) - u, dy = j + q + .5 + .95 * (m - .5) - v, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; B.id = n; } else if (d < d2) d2 = d; }
  B.gap = Math.sqrt(d2) - Math.sqrt(d1); return B;
}
const ringB = (x, y, z) => bundle(x, y - ringLow(x, z), z, .088, .046, 5), longB = (x, y, z) => bundle(z, y - ringLow(x, z), x, .050, .036, 23);

// the block itself: plus inside, minus outside, about true near its skin. core: without the two flat cuts, front and back
function core(x, y, z) {
  let t = depthOf(x, y, z); const X = surf.X, Z = surf.Z; if (z < -.055 && x < .79 && x > -.66) t = Math.max(t, surf.S - y - .092);   // (a pit's foot nobody can see into is left solid)
  let f = Math.min(t, y - bottom(x, z)); if (f < -.03) return f;
  const lft = x < 0, xe = lft ? XL + .010 * na(y * 3, z * 3, 7) + .0035 * nb(y * 13, z * 13, 7) + (x < -.60 ? alcove(x, y, z) : 0) : XR + .012 * na(y * 3, z * 3, 57) + .0035 * nb(y * 13, z * 13, 57), l = lft ? x - xe : xe - x;
  let q = l;
  if (l < .16) {
    const m0 = mmTop(x, z), m1 = mmLow(x, z), s1 = subLow(x, z), r1 = ringLow(x, z), k = lft ? 1 : .85, edge = smooth(-.004, -.030, z);
    if (y > m0 - .008) {   // glands stand out, half round, where the cut went between them
      const a = smooth(m0 - .008, m0 + .006, y) * smooth(.012, .05, t) * (.25 + .75 * edge), rec = (lft ? .015 : .020) * k * a; q = l - rec;
      if (a > 0) { glandAt(X, y, Z); const g = -G.d; q = smax(q, Math.min(g, l + .012 - .012 * a + .002), .006); }
    } else if (y > m1) q = l + .006 * edge - .004 * nb(z * 30, 3, x * 9);
    else if (y > s1 - .006) { const a = edge * smooth(-D + .01, -D + .05, z) * smooth(s1 - .006, s1 + .02, y) * smooth(m1, m1 - .015, y); q = l - mix(.008, lft ? .020 : .034, a) - .013 * a * nb(y * 24, z * 15, 3) - .011 * a * nd(y * 60, z * 9, 3); }
    else if (y > r1) { ringB(x, y, z); q = l - .018 * k * edge * (1 - smooth(0, .5, B.gap)) - .003; }
    else { longB(x, y, z); q = l - .015 * k * edge * (1 - smooth(0, .45, B.gap)) - .001; }
  }
  f = smin(f, q, .008);
  vesselAt(x, y, z, 'hollow'); if (Q.v) f = Math.min(f, Q.d);
  return f;
}
const solid = (x, y, z) => Math.min(core(x, y, z), -z, z + D);

// ================================================================ the painting ==
// One face at a time: what lies at each point, then the fibres as strokes along their way, then the cells one by one, then the two
// stains as they take up light: colours are mixed as densities, never as paint. The colours were read off photographs of real sections
const srgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), od = h => srgb(h).map(v => -Math.log(Math.max(v, .02)));
const OD = { glass: od('#f9f8f9'), mucin: od('#bd84b0'), foot: od('#5f357c'), pink: od('#bb6f9f'), purple: od('#815692'), pale: od('#ad86b4'), neck: od('#a878a8'), loose: od('#cd93b6'), muscle: od('#ca7fa6'), ring: od('#d596b6'), thin: od('#bf789f'), wall: od('#bd7aa2'), nuc: od('#4a2d74'), dark: od('#331c55'), soft: od('#7a5898'), blood: od('#c93a5e'), plasma: od('#edd0da'), nerve: od('#cfa9c6'), fibre: od('#cd86ab') };
const KIND = ['surface', 'parietal', 'chief', 'neck', 'immune', 'fibroblast', 'vessel', 'muscle'];
const RG = { OUT: 0, SURF: 1, GLAND: 2, LP: 3, MM: 4, SUB: 5, RING: 6, LONG: 7, COAT: 8, WALL: 9, LUMEN: 10, NERVE: 11 };
// one small lymph follicle at the glands' feet: they give way to it, and its edge is lost among them
const knot = { x: .535, y: .040, z: -.012, a: .058, b: .038 }, inKnot = (x, y, z) => { const a = (x - knot.x + .012 * na(y * 30, 5, 1)) / knot.a, b = (y - mmTop(x, z) - knot.y) / knot.b, c = (z - knot.z) / knot.a; return 1 - Math.sqrt(a * a + b * b + c * c) + .22 * na(x * 24, y * 24, z * 24) + .14 * nb(x * 60, y * 60, z * 60); };
// a bundle of the ring layer: the way its fibres run across the cut, how long they look in it, how thick they are; the long layer's fine tears
const aslant = id => { const h = hash2(id, 3, 9), an = 1.1 * (hash2(id, 4, 9) - .5); return [Math.cos(an), Math.sin(an), 1.25 + 5 * h * h, .0034 * (.85 + .5 * hash2(id, 5, 9))]; }, rent = (X, Y) => smooth(.66, .95, nb(X * 9, Y * 110, 12) + .4 * nc(X * 24, Y * 170, 12));
const nerves = [[-.255, .010, .050], [.445, .012, .066]];
const at4 = { r: 0, id: 0, e: 0, l: 1, s: 0, k: 0 };
// what lies at a place: r its kind, id which gland or vessel, e how deep in it, l how far from its own hollow, s how far down
function what(x, y, z) {
  const o = at4, t = Math.max(depthOf(x, y, z), .0004), X = surf.X, Z = surf.Z; o.id = 0; o.e = t; o.l = 1; o.s = 0; o.k = 0;
  vesselAt(x, y, z); const vd = Q.out, v = Q.v;
  if (v && vd < 0 && t > HB) { o.id = v.i + 1; o.s = Q.s; if (Q.d < 0 && !v.hollow) { o.r = RG.LUMEN; o.e = -Q.d; } else { o.r = RG.WALL; o.e = Math.max(Q.d, .0004); o.l = v.wall - Q.d; o.k = v.wall; } return o; }
  const m0 = mmTop(x, z);
  if (y > m0) {
    // (the lining's cells are lower down in the pits; at the floor it gives way to the glands that open there)
    const f = PG.f, hb = HB * (1 - .34 * smooth(.15, .9, f)); let into = false;
    if (t < hb) { if (f > .5 && f < 1.5) { glandAt(X, y, Z); into = G.d < -.026 * (1 - smooth(.66, 1.0, f)) && G.e < -.0002; } if (!into) { o.r = RG.SURF; o.e = t * HB / hb; o.k = clamp((surf.S - y) / .1); return o; } }
    const kn = Math.abs(x - knot.x) < .1 ? inKnot(x, y, z) : -1; if (kn > 0) { o.r = RG.LP; o.id = 60001; o.e = Math.min(.009, .05 * kn + .0010); o.l = 1; o.s = kn; o.k = v ? vd : 1; return o; }
    if (!into) glandAt(X, y, Z); o.id = G.id + 1; o.s = G.s;
    if (G.e < 0) { o.r = RG.GLAND; o.e = -G.e; o.l = G.d + G.r; o.k = G.r; } else { o.r = RG.LP; o.e = G.e; o.l = t - HB; o.k = v ? vd : 1; }
    return o;
  }
  o.k = v ? vd : 1;
  if (y > mmLow(x, z)) { o.r = RG.MM; o.e = Math.min(m0 - y, y - mmLow(x, z)); return o; }
  if (y > subLow(x, z)) { o.r = RG.SUB; o.e = y - subLow(x, z); return o; }
  const rl = ringLow(x, z);
  for (let i = 0; i < nerves.length; i++) { const n = nerves[i], a = (x - n[0] - .1 * z) / n[2], b = (y - rl - .006 * na(x * 20, 3, i)) / n[1], q = a * a + b * b + .5 * nb(x * 34, y * 50, i); if (q < 1) { o.r = RG.NERVE; o.e = 1 - q; o.id = i + 1; return o; } }
  if (y > rl) { ringB(x, y, z); o.r = RG.RING; o.e = B.gap; o.id = Math.floor(B.id * 60000); return o; }
  if (y > longLow(x, z)) { longB(x, y, z); o.r = RG.LONG; o.e = B.gap; o.id = Math.floor(B.id * 60000); return o; }
  o.r = RG.COAT; o.e = longLow(x, z) - y; return o;
}
const rows = (pl, j0, j1) => {   // what lies at every point of some rows of a face
  const w = pl.w, n = w * (j1 - j0), P = [0, 0, 0], o = { RGN: new Uint8Array(n), ID: new Uint16Array(n), E: new Float32Array(n), L: new Float32Array(n), S: new Float32Array(n), KK: new Float32Array(n) };
  for (let j = j0, i = 0; j < j1; j++) for (let q = 0; q < w; q++, i++) { if (!pl.at(q, j, P)) continue; const v = what(P[0], P[1], P[2]); if (pl.axis === 1 && (v.r === RG.GLAND || v.r === RG.LP) && P[1] > mmTop(P[0], P[2]) + .12) { v.r = RG.SURF; v.e = .0004; v.k = 1; } o.RGN[i] = v.r; o.ID[i] = v.id; o.E[i] = v.e; o.L[i] = v.l; o.S[i] = v.s; o.KK[i] = v.k; } return o;
};
async function regions(pl) {
  const N = pl.w * pl.h; if (pl.axis !== 2 || N < 3e5) return rows(pl, 0, pl.h);
  const J = 3, out = { RGN: new Uint8Array(N), ID: new Uint16Array(N), E: new Float32Array(N), L: new Float32Array(N), S: new Float32Array(N), KK: new Float32Array(N) };
  await Promise.all(Array.from({ length: J }, (_, k) => new Promise((ok, no) => { const a = Math.round(pl.h * k / J), b = Math.round(pl.h * (k + 1) / J), W1 = new Worker(ME, { workerData: { argv, face: pl.name, over: pl.over, crop: pl.crop, a, b } }); W1.on('message', m => { for (const e in out) out[e].set(m[e], a * pl.w); ok(); }); W1.on('error', no); }))); return out;
}
// pl: { w, h, res (points a unit), at(i, j, out) -> place (false: nothing there), axis: the way it faces (0 x, 1 y, 2 z), seed }
async function paint(pl) {
  const { w, h, res, axis } = pl, N = w * h, r = rng(pl.seed), px = 1 / res, U2 = px * px, u = v => v * res, P = [0, 0, 0], { RGN, ID, E, L, S, KK } = await regions(pl);
  say(`${pl.name}: ${w} x ${h}, what lies where`);
  const at = (q, j) => (j < 0 ? 0 : j >= h ? h - 1 : j) * w + (q < 0 ? 0 : q >= w ? w - 1 : q), across = v => v === RG.RING ? axis === 2 : v === RG.LONG ? axis === 0 : false;
  // ---- which way fibres and cells lie, at a quarter of the size
  const c4 = 4, w4 = Math.ceil(w / c4), h4 = Math.ceil(h / c4), DX = new Float32Array(w4 * h4), DY = new Float32Array(w4 * h4), st = Math.max(2, Math.round(.0022 * res));
  for (let b = 0; b < h4; b++) for (let a = 0; a < w4; a++) {
    const q = Math.min(w - 1, a * c4 + 2), j = Math.min(h - 1, b * c4 + 2), i = at(q, j), g = RGN[i]; let x = 1, y = 0; if (!g) { DX[b * w4 + a] = 1; continue; } pl.at(q, j, P); const [X, Y, Z] = P, v = axis === 0 ? Z : X;
    if (g === RG.WALL || ((g === RG.SUB || g === RG.LP || g === RG.MM) && KK[i] < (g === RG.SUB ? .03 : .008))) { const e = .0008, f = (a, b) => { const p = [X, Y, Z]; p[axis === 0 ? 2 : 0] += a; p[axis === 1 ? 2 : 1] += b; vesselAt(p[0], p[1], p[2]); return Q.out; }, gx = f(e, 0) - f(-e, 0), gy = -(f(0, e) - f(0, -e)), l = Math.hypot(gx, gy); if (l > 1e-9) { x = -gy / l; y = gx / l; } }
    else if (g === RG.LP || g === RG.SURF || g === RG.GLAND) { const I1 = at(q + st, j), I0 = at(q - st, j), J1 = at(q, j + st), J0 = at(q, j - st); let gx = RGN[I1] === g && RGN[I0] === g ? E[I1] - E[I0] : 0, gy = RGN[J1] === g && RGN[J0] === g ? E[J1] - E[J0] : 0; if (g === RG.LP && Math.abs(gx) + Math.abs(gy) < 1e-9) { gx = 1; gy = 0; } x = -gy; y = gx; const l = Math.hypot(x, y); if (l < 1e-9) { x = .1; y = 1; } else { x /= l; y /= l; } }
    if (g === RG.LP) { const an = 1.45 + 1.7 * na(v * 11, Y * 9, 4) + 1.6 * nb(v * 27, Y * 23, 4) + 1.0 * nc(v * 60, Y * 60, 4), k = Math.max(smooth(.0095, .0025, E[i]), smooth(.008, .003, KK[i])), s = x * Math.cos(an) + y * Math.sin(an) < 0 ? -1 : 1; x = mix(Math.cos(an), x * s, k); y = mix(Math.sin(an), y * s, k); }
    else if (g === RG.SUB) { const an = .26 * Math.sin(v * 31 + 5 * nb(v * 7, Y * 9, 5)) + .80 * na(v * 4.4, Y * 8, 9) + .55 * nc(v * 13, Y * 17, 9), k = smooth(.026, .004, KK[i]), s = x * Math.cos(an) + y * Math.sin(an) < 0 ? -1 : 1; x = mix(Math.cos(an), x * s, k); y = mix(Math.sin(an), y * s, k); }
    else if (g === RG.MM) { const sl = axis === 0 ? (mmTop(X, Z + .01) - mmTop(X, Z - .01)) / .02 : (mmTop(X + .01, Z) - mmTop(X - .01, Z)) / .02, an = -Math.atan(sl) + .26 * nb(v * 14, Y * 30, 3); x = Math.cos(an); y = Math.sin(an); }
    else if (g === RG.RING || g === RG.LONG) { const an = .20 * na(v * 3, Y * 9, g) + .13 * Math.sin(v * 23 + 3 * nb(v * 3, Y * 8, 2)) + .14 * nc(v * 16, Y * 26, 2); x = Math.cos(an); y = Math.sin(an); }
    else if (g === RG.COAT) { const an = .35 * na(v * 12, Y * 20, 1); x = Math.cos(an); y = Math.sin(an); }
    if (axis === 1 && (g === RG.RING || g === RG.SUB)) { const e = x; x = -y; y = e; } const l = Math.hypot(x, y) || 1; DX[b * w4 + a] = x / l; DY[b * w4 + a] = y / l;
  }
  const dirAt = (x, y) => { const m = Math.min(h4 - 1, Math.max(0, y / c4 | 0)) * w4 + Math.min(w4 - 1, Math.max(0, x / c4 | 0)); return [DX[m], DY[m]]; };
  // ---- grain: noise at three sizes, each of spread 1
  const T1 = new Float32Array(N), noise = rad => { const A = new Float32Array(N); for (let i = 0; i < N; i++) A[i] = r() - .5; for (const R of [Math.max(1, Math.round(rad * res)), Math.max(1, Math.round(rad * res * .8))]) { const n = 2 * R + 1; for (let j = 0; j < h; j++) { let s = 0; for (let q = -R; q <= R; q++) s += A[at(q, j)]; for (let q = 0; q < w; q++) { T1[j * w + q] = s / n; s += A[at(q + R + 1, j)] - A[at(q - R, j)]; } } for (let q = 0; q < w; q++) { let s = 0; for (let j = -R; j <= R; j++) s += T1[at(q, j)]; for (let j = 0; j < h; j++) { A[j * w + q] = s / n; s += T1[at(q, j + R + 1)] - T1[at(q, j - R)]; } } } let s = 0; for (let i = 0; i < N; i += 7) s += A[i] * A[i]; const k = 1 / Math.sqrt(s / (N / 7)); for (let i = 0; i < N; i++) A[i] *= k; return A; };
  const M1 = noise(.0004), M2 = noise(.0014), M3 = noise(.0050);
  const area = new Float64Array(12); for (let i = 0; i < N; i++) area[RGN[i]]++;
  const list = g => { const o = new Uint32Array(area[g]); let k = 0; for (let i = 0; i < N; i++) if (RGN[i] === g) o[k++] = i; return o; };
  // ---- fibres: strokes along that way, each of its own width and tone, thinning at both ends and a little wavy
  const FB = new Float32Array(N), LV = new Float32Array(N), SI1 = new Int32Array(N); let strokes = 0;
  function stroke(x0, y0, len, wid, tone, g, wave = 0, lam = .04) {
    const id = ++strokes, sd = id * 3.7, H = len * res / 2, R = wid * res / 2, d0 = dirAt(x0, y0), ph = 5 * nb(x0 * px * 7, y0 * px * 7, 6);
    for (const way of [1, -1]) {
      let x = x0, y = y0, dx = d0[0] * way, dy = d0[1] * way; for (let s = 0; s < H; s += .75) {
        const t = s / H, ha = R * (.30 + .70 * Math.sqrt(1 - t * t)) * (1 + .22 * na(sd, way * s * .03, 1)), of = wave ? wave * res * Math.sin(way * s * px / lam * TAU + ph) : 0, nx = -dy * way, ny = dx * way, fade = tone * smooth(1, .72, t);
        for (let o = -ha - .75; o <= ha + .75; o += .7) { const X = x + nx * (o + of) | 0, Y = y + ny * (o + of) | 0; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = Y * w + X; if (RGN[i] !== g) continue; const e = clamp(ha - Math.abs(o) + .6), v = fade * e * (1 + .20 * nb(o * .9 + sd, way * s * .012, 2) - .22 * smooth(.5, 1, Math.abs(o) / (ha + .5))); if (SI1[i] !== id) { SI1[i] = id; LV[i] = 0; } if (v > LV[i]) { FB[i] += (v - LV[i]) * Math.max(.12, 1 - FB[i] / 1.7); LV[i] = v; } }
        x += dx * .75; y += dy * .75; if (x < 0 || y < 0 || x >= w || y >= h) break; const [ex, ey] = dirAt(x, y), k = ex * dx + ey * dy < 0 ? -1 : 1; dx = dx * .8 + ex * k * .2; dy = dy * .8 + ey * k * .2; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      }
    }
  }
  // (cover: how often each place is drawn over; f(pixel) -> a tone, or 0 for none)
  const comb = (g, cover, len, wid, f, wave, lam) => { if (!area[g]) return; const l = list(g), n = Math.round(area[g] * U2 * cover / (len * wid * .62)); for (let k = 0; k < n; k++) { const i = l[Math.floor(r() * l.length)], q = r(), t = f(i, q); if (t > 0) stroke(i % w + .5, Math.floor(i / w) + .5, len * (.55 + .9 * r()), wid * (.45 + 1.3 * r() * r() + .3 * q), t, g, wave, lam); } };
  const holes = i => { const x = i % w * px, y = Math.floor(i / w) * px; return nb(x * 8, y * 21, 9) + .6 * na(x * 21, y * 44, 9) + .35 * nc(x * 50, y * 90, 9) - .5 * smooth(.020, .003, KK[i]) - .5 * smooth(.02, .002, E[i]); };   // (over .3: a hole in the loose tissue)
  comb(RG.SUB, .60, .20, .0085, i => (holes(i) > .16 ? 0 : .50 + .42 * r()), .0030, .055); comb(RG.SUB, .60, .12, .0036, i => (holes(i) > .24 ? 0 : .40 + .55 * r()), .0022, .040); comb(RG.SUB, .42, .07, .0013, i => (holes(i) > .55 ? 0 : .35 + .55 * r()), .0016, .030);
  comb(RG.LP, .55, .022, .0014, () => .16 + .50 * r(), .0014, .017); comb(RG.MM, 2.1, .080, .0036, () => .55 + .55 * r()); if (!across(RG.LONG)) comb(RG.LONG, 2.2, .150, .0042, () => .50 + .62 * r()); if (!across(RG.RING)) comb(RG.RING, 2.2, .150, .0044, () => .46 + .52 * r());
  comb(RG.COAT, 1.0, .10, .0020, () => .35 + .5 * r()); comb(RG.WALL, 1.7, .040, .0019, () => .45 + .5 * r()); comb(RG.NERVE, 1.0, .03, .0014, () => .25 + .4 * r());
  say(`${pl.name}: ${strokes} fibres`);
  // ---- the cells
  const C = [], HC = .013 * res, gw = Math.ceil(w / HC) + 1, gh = Math.ceil(h / HC) + 1, cell = Array.from({ length: gw * gh }, () => []);
  const free = (x, y, d) => { const a = x / HC | 0, b = y / HC | 0, m = Math.ceil(d / HC); for (let p = Math.max(0, a - m); p <= Math.min(gw - 1, a + m); p++) for (let q = Math.max(0, b - m); q <= Math.min(gh - 1, b + m); q++) for (const c of cell[p + gw * q]) { const e = Math.min(d, (d + c.d) * .5); if ((c.x - x) ** 2 + (c.y - y) ** 2 < e * e) return false; } return true; };
  const add = c => { C.push(c); cell[(c.x / HC | 0) + gw * (c.y / HC | 0)].push(c); return c; };
  // throw(kind of place, tries a square unit, fn(pixel) -> cell or null)
  const toss = (g, dens, fn) => { if (!area[g]) return; const l = list(g), n = Math.round(area[g] * U2 * dens); for (let k = 0; k < n; k++) { const i = l[Math.floor(r() * l.length)], x = i % w + r(), y = Math.floor(i / w) + r(), c = fn(i, x, y); if (c && free(x, y, c.d)) { c.x = x; c.y = y; c.reg = g; c.id = ID[i]; c.q = r(); add(c); } } };
  toss(RG.SURF, 1.3e6, (i, x, y) => { if (axis === 1) return { d: u(.0062 + .0014 * r()), k: 0, a: 1, b: 0, ra: u(.0017), rb: u(.0016), dark: .30 }; const t = E[i] / HB; if (t < .62 || t > .90) return null; const [a, b] = dirAt(x, y), k = .25 * (r() - .5); return { d: u(.0044 + .0008 * r()), k: 0, a: -b + k * a, b: a + k * b, ra: u(.0030 + .0011 * r()), rb: u(.0015 + .0005 * r()), dark: .95 + .3 * r() }; });
  const kindOf = s => { const v = r(); return v < .9992 ? (s > .40 - .14 * r() ? 2 : 3) : 4; };
  // the parietal cells first: large, round, pink, bulging out of the gland's side, from just under the pits to two thirds of the way down, a few beyond
  for (const pass of [0, 1, 2]) toss(RG.GLAND, 3.2e5, (i, x, y) => { const s = S[i], q = s + .20 * (hash2(ID[i], 11, 3) - .5) + .10 * na(x * px * 21, y * px * 21, 8), m = smooth(.03, .13, s) * (1.0 - .92 * smooth(.40, .82, q)) * clamp(.92 + .30 * M3[i]); if (hash2(Math.floor(x / u(.0165)), Math.floor(y / u(.0165)), 41) > m || E[i] < .0034 || L[i] < .0066) return null; const R = u((pass > 1 ? .0064 : .0076) + .0022 * r()), n = u(.0025 + .0005 * r()); return { d: u((pass > 1 ? .0120 : .0138) + .0018 * r()), k: 1, a: 1, b: 0, ra: n * (1 + .14 * r()), rb: n, dark: .85 + .2 * r(), big: 1, R, two: r() < .06 }; });
  // the others stand in one row along the gland's side, their nuclei at its edge (where the cut only grazes a gland it shows them all over)
  for (const pass of [0, 1]) toss(RG.GLAND, 6e5, (i, x, y) => { const b = E[i], k = kindOf(S[i]), graze = L[i] > .0120 && b > .0034; if (L[i] < .0060) return null;
    if (k === 4) return pass ? null : { d: u(.0085), k, a: 1, b: 0, ra: u(.0019), rb: u(.0018), dark: 1.2 };
    if (!pass && (b < .0021 || b > .0046)) return null; if (pass && !graze) return null; const [a, c] = dirAt(x, y), s = u(.0019 + .0006 * r()); return { d: u(.0066 + .0016 * r()), k, a, b: c, ra: s * (1.1 + .25 * r()), rb: s * (.86 + .12 * r()), dark: .92 + .32 * r() }; });
  const herd = (x, y, k, f) => smooth(-.35, .55, na(x / res * f, y / res * f, k) + .5 * nb(x / res * f * 2.6, y / res * f * 2.6, k));   // (cells of the loose tissue keep company)
  toss(RG.LP, 1.75e5, (i, x, y) => {
    if (ID[i] === 60001) { const f = r() * 6, pale = smooth(.42, .62, S[i]); if (r() < .55 * pale) return null; return { d: u(.0038 + .0016 * r() + .0016 * pale), k: 4, a: Math.cos(f), b: Math.sin(f), ra: u(.0019 + .0007 * r() + .0004 * pale), rb: u(.0017 + .0004 * r()), dark: 1.15 - .45 * pale + .2 * r() }; }
    if (E[i] < .0008) return null; const hi = smooth(.40, .06, S[i]), foot = smooth(.90, 1, S[i]), v = r(), [a, b] = dirAt(x, y), crowd = herd(x, y, 4, 17); if (r() > .10 + .62 * crowd * (.62 + .38 * Math.max(hi, foot))) return null;
    if (v < .035 + .035 * hi) return E[i] > .0014 || r() < .4 ? { d: u(.0043 + .0048 * r()), k: 4, a, b, ra: u(.0018 + .0005 * r()), rb: u(.0016 + .0002 * r()), dark: 1.15 + .25 * r() } : null;
    if (v < .86) return r() < .35 * hi ? null : { d: u(.0074 + .007 * r()), k: 5, a, b, ra: u(.0036 + .0016 * r()), rb: u(.00115 + .0006 * r()), dark: .92 }; return { d: u(.0085), k: 6, a, b, ra: u(.0036), rb: u(.0010), dark: 1.15 }; });
  toss(RG.MM, 3e5, (i, x, y) => { if (E[i] < .002) return null; const [a, b] = dirAt(x, y); return { d: u(.0115 + .006 * r()), k: r() < .93 ? 7 : 4, a, b, ra: u(.0044 + .0022 * r()), rb: u(.0011 + .0004 * r()), dark: 1.0 }; });
  toss(RG.SUB, 2.5e4, (i, x, y) => { if (E[i] < .002) return null; const [a, b] = dirAt(x, y), v = r(), near = smooth(.030, .008, KK[i]); if (holes(i) > .30 || r() > .10 + .62 * herd(x, y, 9, 9) ** 2 + .7 * near) return null; if (v < .025 + .08 * near) return { d: u(.0052 + .006 * r()), k: 4, a, b, ra: u(.0020 + .0004 * r()), rb: u(.0018), dark: 1.2 }; return { d: u(.0085 + .012 * r()), k: 5, a, b, ra: u(.0040 + .0024 * r()), rb: u(.0009 + .0006 * r()), dark: 1.0 }; });
  for (const g of [RG.RING, RG.LONG]) toss(g, 4.4e4, (i, x, y) => {
    const o = across(g); if (!o && rent(x * px, y * px) > .1) return null; if (E[i] < (o ? .12 : .07)) return r() < .12 ? { d: u(.013), k: r() < .12 ? 4 : 5, a: dirAt(x, y)[0], b: dirAt(x, y)[1], ra: u(.0034), rb: u(.0011), dark: 1.05 } : null; if (r() > .12 + .70 * herd(x, y, g, 9)) return null;
    if (o) { const [a, b, sk] = aslant(ID[i]), l = .0013 + .0011 * (sk - 1) * (.6 + .6 * r()); return { d: u(.0120 + .012 * r()), k: 7, a, b, ra: u(l), rb: u(.0011 + .0003 * r()), dark: .85 + .3 * r() }; }
    const [a, b] = dirAt(x, y); return { d: u(.0100 + .012 * r()), k: 7, a, b, ra: u(.0056 + .0026 * r()), rb: u(.0011 + .0004 * r()), dark: .95 + .2 * r() }; });
  toss(RG.COAT, 2e5, (i, x, y) => { const [a, b] = dirAt(x, y); return { d: u(.012 + .02 * r()), k: 5, a, b, ra: u(.0044), rb: u(.0010), dark: 1.0 }; });
  toss(RG.NERVE, 2e5, (i, x, y) => { if (E[i] < .12) return null; const big = r() < .25 && E[i] > .35, [a, b] = dirAt(x, y); return big ? { d: u(.0135), k: 5, a: 1, b: 0, ra: u(.0031), rb: u(.0028), dark: .7, big: 2 } : { d: u(.0074), k: 5, a, b, ra: u(.0030), rb: u(.0012), dark: 1.0 }; });
  toss(RG.WALL, 3e6, (i, x, y) => { const [a, b] = dirAt(x, y), wl = KK[i]; if (E[i] < Math.min(.0019, wl * .6)) return { d: u(.0085 + .003 * r()), k: 6, a, b, ra: u(.0036 + .001 * r()), rb: u(.00095), dark: 1.25 }; if (wl < .004 || L[i] < .0014) return null; return { d: u(.0085), k: 7, a, b, ra: u(.0036 + .001 * r()), rb: u(.00105), dark: 1.05 }; });
  say(`${pl.name}: ${C.length} cells`);
  // ---- each point's own cell and how near the next one is (cells of one gland, one lining)
  const NEAR = new Int32Array(N).fill(-1), GAP = new Float32Array(N); C.forEach((c, i) => { c.n = i; });
  for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) {
    const g = RGN[i]; if (g !== RG.SURF && g !== RG.GLAND && g !== RG.NERVE) continue; const a = q / HC | 0, b = j / HC | 0, wx = q + .5 + u(.0012) * na(q * px * 190, j * px * 190, 1), wy = j + .5 + u(.0012) * nb(q * px * 190, j * px * 190, 1); let d1 = 1e9, d2 = 1e9, n = -1;
    for (let p = a > 0 ? a - 1 : 0; p <= a + 1 && p < gw; p++) for (let o = b > 0 ? b - 1 : 0; o <= b + 1 && o < gh; o++) { const l = cell[p + gw * o]; for (let k = 0; k < l.length; k++) { const c = l[k]; if (c.reg !== g || c.big === 1 || (g === RG.GLAND && c.id !== ID[i])) continue; const ex = c.x - wx, ey = c.y - wy, d = Math.sqrt(ex * ex + ey * ey); if (d < d1) { d2 = d1; d1 = d; n = c.n; } else if (d < d2) d2 = d; } }
    NEAR[i] = n; GAP[i] = d2 - d1;
  }
  // ---- the parietal cells' bodies: whose, how deep in it; and the cracks beside them
  const PA = new Int32Array(N).fill(-1), PE = new Float32Array(N), CR = new Float32Array(N);
  for (const c of C) { if (c.big !== 1) continue; const R = Math.ceil(c.R * 1.32 + 3), f1 = c.q * 40, f2 = c.q * 97; for (let j = Math.max(0, c.y - R | 0); j <= Math.min(h - 1, c.y + R); j++) for (let q = Math.max(0, c.x - R | 0); q <= Math.min(w - 1, c.x + R); q++) {
    const i = j * w + q, g = RGN[i]; if (g !== RG.GLAND && g !== RG.LP) continue; const ex = q + .5 - c.x, ey = j + .5 - c.y, d = Math.hypot(ex, ey), a = Math.atan2(ey, ex), Ra = c.R * (1 + .13 * Math.sin(2 * a + f1) + .09 * Math.sin(3 * a + f2) + .05 * Math.sin(5 * a + f1 * 2)), e = Ra - d; if (e > 0) { if (PA[i] < 0 || e > PE[i]) { PA[i] = c.n; PE[i] = e; } } else CR[i] = Math.max(CR[i], smooth(-u(.0019), -u(.0003), e) * smooth(-.15, .45, Math.sin(a + f2) + .5 * Math.sin(3 * a + f1) + .35 * M2[i])); } }
  // ---- the nuclei: how much of a point is nucleus, how dark, and whether a large pale one
  const NU = new Float32Array(N), ND = new Float32Array(N), NV1 = new Uint8Array(N);
  const nucleus = (c, cx, cy) => {
    const R = Math.ceil(c.ra + 2), sd = c.n * 7.31, bend = (c.q - .5) * .7 * (c.ra / c.rb > 2 ? 1 : 0), an = c.k === 4 || c.k === 2 ? .16 : .10;
    for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(h - 1, cy + R); j++) for (let q = Math.max(0, Math.floor(cx - R)); q <= Math.min(w - 1, cx + R); q++) {
      const ex = q + .5 - cx, ey = j + .5 - cy, al = ex * c.a + ey * c.b, ac = -ex * c.b + ey * c.a + bend * (al * al / c.ra - .4 * c.ra) * .5, i = j * w + q; let k = Math.hypot(al / c.ra, ac / c.rb); if (RGN[i] === RG.OUT || k > 1.6) continue; k *= 1 + an * na(ex / c.rb * .8 + sd, ey / c.rb * .8, 1);
      const cov = clamp((1 - k) * c.rb * .85 + .55); if (cov <= NU[i]) continue; const chrom = nb(ex / res * 800 + sd, ey / res * 800, 2) + .5 * nc(ex / res * 1700 + sd, ey / res * 1700, 2), rim = smooth(.60, .95, k), dot = c.big ? smooth(.32, .14, Math.hypot(al / c.ra - .2, ac / c.rb - .1)) : 0;
      NU[i] = cov; NV1[i] = c.big ? 1 : 0; ND[i] = c.big ? .58 + .34 * rim + .42 * chrom + .55 * dot : c.dark * (.86 + .28 * c.q) * (.94 + .10 * rim + .26 * chrom);
    }
  };
  for (const c of C) { nucleus(c, c.x, c.y); if (c.two) nucleus(c, c.x + c.ra * 1.9, c.y + c.ra * 1.1); }
  // ---- red cells where a vessel is painted (the wide ones hold real ones)
  const RB = new Float32Array(N), rbc = (x, y, a, b, f) => { const co = Math.cos(f), si = Math.sin(f), R = Math.ceil(a + 1); for (let j = Math.max(0, Math.floor(y - R)); j <= Math.min(h - 1, y + R); j++) for (let q = Math.max(0, Math.floor(x - R)); q <= Math.min(w - 1, x + R); q++) { const ex = q + .5 - x, ey = j + .5 - y, k = Math.hypot((ex * co + ey * si) / a, (-ex * si + ey * co) / b), i = j * w + q, cov = clamp((1 - k) * b + .5) * (.70 + .30 * smooth(.1, .8, k)); if (cov > RB[i] && RGN[i] !== RG.OUT) RB[i] = cov; } };
  if (area[RG.LUMEN]) { const l = list(RG.LUMEN); for (let k = 0; k < area[RG.LUMEN] * U2 / 1.5e-5; k++) { const i = l[Math.floor(r() * l.length)]; if (herd(i % w, Math.floor(i / w), 7, 24) < .35) continue; rbc(i % w + r(), Math.floor(i / w) + r(), u(.0022), u(.0010 + .0011 * r()), r() * 3); } }
  // the finest vessels, between the glands and under the surface: short red files
  if (area[RG.LP]) { const l = list(RG.LP); for (let k = 0; k < area[RG.LP] * U2 * 2200; k++) { const i = l[Math.floor(r() * l.length)]; if (ID[i] === 60001 || (S[i] > .3 && r() < .7) || r() > herd(i % w, Math.floor(i / w), 5, 13)) continue; let x = i % w, y = Math.floor(i / w); const n = 2 + Math.floor(r() * 6); let sg = r() < .5 ? -1 : 1; for (let q = 0; q < n; q++) { const f = Math.min(h - 1, y | 0) * w + Math.min(w - 1, x | 0); if (RGN[f] !== RG.LP || E[f] < .0008) break; const [a, b] = dirAt(x, y); rbc(x, y, u(.0021), u(.0013 + .0007 * r()), Math.atan2(b, a) + .6 * (r() - .5)); x += sg * a * u(.0031); y += sg * b * u(.0031); } } }
  // ---- the stains
  const RGB = new Float32Array(3 * N), acc = [0, 0, 0], put = (m, k) => { acc[0] += m[0] * k; acc[1] += m[1] * k; acc[2] += m[2] * k; }, un = pl.seed % 7;
  for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) {
    const g = RGN[i]; if (!g) { RGB[3 * i] = OD.glass[0]; RGB[3 * i + 1] = OD.glass[1]; RGB[3 * i + 2] = OD.glass[2]; continue; }
    const X = q * px, Y = j * px, uneven = 1 + .09 * na(X * 3.1, Y * 3.1, un) + .07 * nb(X * 9, Y * 9, un), m1 = M1[i], m2 = M2[i], m3 = M3[i]; acc[0] = acc[1] = acc[2] = 0; let nk = 1;
    if (PA[i] >= 0) { const c = C[PA[i]], e = PE[i] / res; put(OD.pink, (.70 + .40 * c.q + .10 * m1 + .10 * m2) * (.92 + .34 * smooth(.0011, .0002, e))); put(OD.purple, .10 * (1 - c.q) + .04 * m2); }
    else if (g === RG.SURF && axis === 1) { const c = NEAR[i] < 0 ? .5 : C[NEAR[i]].q, dp = smooth(.02, .75, KK[i]); put(OD.mucin, .50 + .16 * c + .06 * m2 + .22 * dp); put(OD.foot, .05 * smooth(u(.0012), 0, GAP[i]) + .10 * dp * dp); put(OD.blood, .11 + .07 * na(X * 6, Y * 6, 5) + .05 * m3 + .36 * dp); }
    else if (g === RG.SURF) {
      const t = E[i] / HB, c = NEAR[i] < 0 ? .5 : C[NEAR[i]].q, side = smooth(u(.0013), 0, GAP[i]), cup = 1 - smooth(.50, .72, t);
      put(OD.mucin, cup * (.92 + .30 * c + .13 * m1 + .22 * m2) * (.84 + .30 * t)); put(OD.neck, .34 * side * cup); put(OD.neck, .55 * smooth(.09, .02, t)); put(OD.foot, (1 - cup) * (.62 + .10 * m2)); put(OD.fibre, .4 * smooth(.92, 1, t));
    } else if (g === RG.GLAND) {
      // (its fine hollow: open where it leaves the pit, then a slit here and there)
      const c = NEAR[i] < 0 ? null : C[NEAR[i]], k = c ? c.k : S[i] < .36 ? 3 : 2, v = c ? c.q : .5, b = E[i], gp = GAP[i], wide = mix(.0042, .0016, smooth(.02, .22, S[i])) * (.80 + .85 * nb(S[i] * 26, ID[i], 1) * smooth(.04, .2, S[i])), lum = smooth(wide - .0005, wide + .0007, L[i] - .0003 * m2);
      if (k === 2 || k === 4) { const base = smooth(.0100, .0020, b); put(OD.purple, (.66 + .40 * base) * (.84 + .30 * v + .10 * m1 + .13 * m2 + .05 * m3)); put(OD.pale, .24 * (1 - base)); } else put(OD.neck, (.70 + .34 * v + .10 * m1 + .15 * m2) + .35 * smooth(.004, .001, b));
      const seam = smooth(u(.0011), 0, gp) * (.5 + .5 * smooth(-.6, .6, m3)); for (let a = 0; a < 3; a++) acc[a] *= (1 - .30 * seam) * (.10 + .90 * lum); put(OD.fibre, .30 * smooth(.0012, .0003, b)); nk = .3 + .7 * lum;
    } else if (g === RG.LP) {
      const inn = ID[i] === 60001, hi = smooth(.0070, .0105, E[i]) * smooth(.4, .1, S[i]), cleft = inn ? 1 : smooth(-.95, -.15, .55 * m2 + .55 * m3 + .9 * nb(X * 40, Y * 40, 8) + .35);
      put(OD.loose, ((.56 + .55 * FB[i] + .07 * m1 + .12 * m2 + .10 * m3) * (inn ? .55 : mix(cleft, .75 + .25 * cleft, smooth(.10, .22, S[i])))) * (.85 + .25 * hi)); if (inn) put(OD.purple, .50 * smooth(0, .25, S[i]) * (1 - .55 * smooth(.42, .62, S[i])) + .08 * m2); else put(OD.neck, .22 * hi);
    } else if (g === RG.MM) put(OD.thin, (.34 + .72 * FB[i] + .05 * m1) * (.72 + .28 * smooth(0, .004, E[i])));
    else if (g === RG.SUB) { const f = FB[i]; put(OD.loose, .035 + .86 * f + .02 * m2); put(OD.fibre, .30 * smooth(.7, 1.6, f)); }
    else if (g === RG.RING || g === RG.LONG) {
      const id = ID[i] / 60000, e = E[i], tone = .76 + .40 * id;
      if (across(g)) {   // bundles cut across, most a little aslant: their fibres a mesh of long rounded shapes; pale seams between the bundles, some wide
        const [co, si, sk, z0] = aslant(ID[i]), cx = (X * co + Y * si) / z0 / sk + .12 * m3, cy = (-X * si + Y * co) / z0, a = Math.floor(cx), b = Math.floor(cy); let d1 = 9, d2 = 9, m = 0; for (let p = -1; p < 2; p++) for (let o = -1; o < 2; o++) { const f1 = hash2(a + p, b + o, 71), f2 = hash2(a + p, b + o, 72), ex = a + p + .5 + .95 * (f1 - .5) - cx, ey = b + o + .5 + .95 * (f2 - .5) - cy, d = ex * ex + ey * ey - .16 * hash2(a + p, b + o, 73); if (d < d1) { d2 = d1; d1 = d; m = f1; } else if (d < d2) d2 = d; }
        const ed = smooth(.03, .40, d2 - d1), wide = smooth(.05, .7, na(X * 9, Y * 13, 4) + .5 * nb(X * 30, Y * 30, 4)), sept = smooth(.020 + .07 * wide, .070 + .15 * wide, e + .02 * m3);
        put(OD.muscle, tone * 1.18 * (.74 + .26 * m + .06 * m1 + .07 * m2 + .07 * m3) * (.70 + .30 * ed) * sept); put(OD.loose, (1 - sept) * (.30 + .06 * m2 + .10 * m3)); put(OD.fibre, (1 - sept) * .5 * smooth(.018, .004, e));
      } else { const sept = smooth(.006, .045, e), split = rent(X, Y); put(OD.muscle, (tone * (.34 + .74 * FB[i]) + .04 * m1) * (.22 + .78 * sept) * (1 - .86 * split)); put(OD.loose, (1 - sept) * .30 + .14 * split); }
    } else if (g === RG.COAT) put(OD.loose, .08 + .8 * FB[i]);
    else if (g === RG.NERVE) { const c = NEAR[i] < 0 ? null : C[NEAR[i]]; put(OD.nerve, .55 + .5 * FB[i] + .06 * m2); if (c && c.big) put(OD.purple, .34 * smooth(u(.0070), u(.0050), Math.hypot(c.x - q, c.y - j))); }
    else if (g === RG.WALL) { const wl = KK[i], lam = wl > .004 ? smooth(.0010, .0003, Math.abs(E[i] - .0026 - .0007 * Math.sin(X * 700 + Y * 500))) : 0; put(OD.wall, (.40 + .70 * FB[i]) * (.65 + .35 * smooth(0, .0016, L[i])) * (1 - .5 * lam)); }
    else if (g === RG.LUMEN) put(OD.plasma, .55 + .06 * m2);
    if (CR[i] > 0 && PA[i] < 0) for (let a = 0; a < 3; a++) acc[a] *= 1 - .62 * CR[i];
    if (RB[i] > 0) { const k = RB[i]; for (let a = 0; a < 3; a++) acc[a] = acc[a] * (1 - .85 * k) + OD.blood[a] * k * (.96 + .05 * m2); }
    const nu = NU[i] * nk; if (nu > 0) { const d = ND[i]; for (let a = 0; a < 3; a++) acc[a] = acc[a] * (1 - .80 * nu) + (NV1[i] ? mix(OD.soft[a], OD.dark[a], clamp(d - .55)) * clamp(d + .25, .4, 1.25) : mix(OD.nuc[a], OD.dark[a], clamp(d * 1.5 - 1.0)) * clamp(d, .35, 1.35)) * nu; }
    for (let a = 0; a < 3; a++) RGB[3 * i + a] = OD.glass[a] + Math.max(0, acc[a]) * uneven;
  }
  // a thin fold where the slice came down doubled: a crease of twice the stain
  if (axis === 2) for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) { if (!RGN[i] || !pl.at(q, j, P)) continue; const t = (P[1] + .50) / .34; if (t < 0 || t > 1) continue; const c = -.02 + .13 * t + .012 * Math.sin(9 * t) + .006 * na(P[1] * 30, 2, 2), d = Math.abs(P[0] - c) / (.0034 * Math.sin(Math.PI * t) + .0006); if (d < 1.6) { const k = 1 + .62 * smooth(1.25, .55, d); for (let a = 0; a < 3; a++) RGB[3 * i + a] = OD.glass[a] + (RGB[3 * i + a] - OD.glass[a]) * k; } }
  say(`${pl.name}: stained`);
  return { ...pl, C, RGN, ID, E, L, S, KK, NEAR, GAP, PA, PE, NU, RB, RGB };
}
const shown = (im, f = v => v) => { const o = Buffer.alloc(3 * im.w * im.h); for (let i = 0; i < o.length; i++) o[i] = clamp(Math.round(255 * f(Math.exp(-im.RGB[i]))), 0, 255); return o; };
const png = (buf, w, h, ch, file) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + '.raw', buf); execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', `${ch === 3 ? 'rgb' : 'gray'}:${file}.raw`, file]); };
// the lens: every point a little of its neighbours, as light adds up (not as densities do)
function soften(im) { const { w, h } = im, k = [.09, .82, .09]; for (let a = 0; a < 3; a++) { const A = new Float32Array(w * h), T = new Float32Array(w * h); for (let i = 0; i < w * h; i++) A[i] = Math.exp(-im.RGB[3 * i + a]); for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) { const i = j * w + q; T[i] = k[0] * A[q ? i - 1 : i] + k[1] * A[i] + k[2] * A[q < w - 1 ? i + 1 : i]; } for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) { const i = j * w + q; im.RGB[3 * i + a] = -Math.log(Math.max(1e-3, k[0] * T[j ? i - w : i] + k[1] * T[i] + k[2] * T[j < h - 1 ? i + w : i])); } } return im; }

// ---- the faces, each at its own size, and where it lies on the one sheet they share (3072 across): [x, y, width, height] in points
const AT = { front: [0, 0, 3072, 2048], left: [0, 2050, 594, 1020], right: [598, 2050, 594, 1020], top: [1196, 2050, 1530, 594], back: [1196, 2648, 636, 424], label: [1836, 2648, 600, 300], field: [2440, 2648, 630, 420] }, SHEET = 3072;
// what a face shows: from [u, v] of its rectangle to a place, and the two it is laid out by
const BOX = { front: [-.90, .62, 1.80, -1.20], back: [-.90, .62, 1.80, -1.20], left: [-.68, .62, .70, -1.20], right: [-.68, .62, .70, -1.20], top: [-.90, -.68, 1.80, .70] };
// how far a face lies from its own flat one, found by going in from outside until the tissue begins
function inwards(name, w, h, from, dir) {
  const k = 2, W2 = Math.ceil(w / k) + 1, H2 = Math.ceil(h / k) + 1, far = new Float32Array(W2 * H2), b = BOX[name], ax = Math.abs(dir[0]) ? 0 : 1;
  for (let j = 0; j < H2; j++) for (let q = 0; q < W2; q++) { const u = b[0] + (q * k + .5) / w * b[2], v = b[1] + (j * k + .5) / h * b[3], p = ax === 0 ? [from, v, u] : [u, from, v]; const far1 = name === 'top' ? .95 : .5; let d = 0, f = -1; for (let n = 0; n < 240 && d < far1; n++) { f = solid(p[0] + dir[0] * d, p[1] + dir[1] * d, p[2]); if (f > -.0006) break; d += Math.max(.0008, -f * .6); } far[j * W2 + q] = d < far1 ? d : -1; }
  return (q, j) => { const a = q / k, c = j / k, i0 = Math.min(W2 - 2, a | 0), j0 = Math.min(H2 - 2, c | 0), i = j0 * W2 + i0, s = a - i0, t = c - j0, f = [far[i], far[i + 1], far[i + W2], far[i + W2 + 1]]; if (Math.min(...f) < 0) return f[(s > .5 ? 1 : 0) + (t > .5 ? 2 : 0)]; return (f[0] * (1 - s) + f[1] * s) * (1 - t) + (f[2] * (1 - s) + f[3] * s) * t; };
}
function face(name, over = 1, crop = '') {
  const [, , W0, H0] = AT[name], w = Math.round(W0 * SCALE * over), h = Math.round(H0 * SCALE * over), b = BOX[name], res = w / b[2], o = { w, h, res, name, over, crop, axis: name === 'left' || name === 'right' ? 0 : name === 'top' ? 1 : 2, seed: 901 + 10 * name.length + name.charCodeAt(0) };
  if (o.axis === 2) { const z = name === 'front' ? 0 : -D, c = crop ? crop.split(',').map(Number) : [b[0], b[1] + b[3], b[0] + b[2], b[1]]; if (crop) { o.w = Math.round((c[2] - c[0]) * res); o.h = Math.round((c[3] - c[1]) * res); } o.at = (q, j, P) => { P[0] = c[0] + (q + .5) / res; P[1] = c[3] - (j + .5) / res; P[2] = z; return true; }; return o; }
  const L = name === 'left', f = o.axis === 0 ? inwards(name, w, h, L ? -.91 : .91, [L ? 1 : -1, 0, 0]) : inwards(name, w, h, .62, [0, -1, 0]); say(`${name}: how far in`); o.far = f;
  o.at = (q, j, P) => { const d = f(q, j), u = b[0] + (q + .5) / w * b[2], v = b[1] + (j + .5) / h * b[3]; if (d < 0) return false; if (o.axis === 0) { P[0] = L ? -.91 + d + .0008 : .91 - d - .0008; P[1] = v; P[2] = u; } else { P[0] = u; P[1] = .62 - d - .0008; P[2] = v; } return true; };
  return o;
}
const half = im => { const w = im.w >> 1, h = im.h >> 1, RGB = new Float32Array(3 * w * h); for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) for (let a = 0; a < 3; a++) { let s = 0; for (let k = 0; k < 4; k++) s += Math.exp(-im.RGB[3 * ((2 * j + (k >> 1)) * im.w + 2 * q + (k & 1)) + a]); RGB[3 * (j * w + q) + a] = -Math.log(Math.max(s / 4, 1e-3)); } return { ...im, w, h, RGB }; };
// the glass round the cut face: what is no tissue there
const clean = (im, L) => { const P = [0, 0, 0]; for (let j = 0, i = 0; j < im.h; j++) for (let q = 0; q < im.w; q++, i++) { im.at(q, j, P); if (Math.abs(P[0]) > .88 || solid(P[0], P[1], -.004) < 0) { im.RGN[i] = 0; im.RGB.set(OD.glass, 3 * i); } } return im; };

async function lookAtFaces() { for (const n of opt('--faces', 'front').split(',')) { const im = await paint(face(n, 1, opt('--crop', ''))); if (n === 'front') { clean(im); redCells(); stamp(im); } soften(im); png(shown(im), im.w, im.h, 3, path.join(PICS, n + '.png')); const c = {}; for (const e of im.C) c[KIND[e.k]] = (c[KIND[e.k]] || 0) + 1; console.log(n, im.C.length, c); if (argv.includes('--marks')) { const L = lights(im), o = Buffer.alloc(L.length); for (let i = 0; i < L.length; i++) o[i] = clamp(Math.round(255 * L[i]), 0, 255); png(o, im.w, im.h, 3, path.join(PICS, n + '-marks.png')); } } }

// ================================================================ the sheet ==
// Two pictures of the same layout, how light each point is (large) and its colour (a quarter as large): brightness carries the detail, as
// in any photograph's file. A third for the cut face alone, half as large: the light each cell gives where its kind is marked.
const MARK = ['#2fc4a4', '#f59038', '#6a78f5', '#9ccf5a', '#ffcd4a', '#71748f', '#f23f6e', '#8370c4'].map(srgb), Q4 = 4, MW = 1536, MH = 1024;
// the marked picture of one face: each cell its own light on black, square-root coded, before it is made small. Cells of a lining light up
// round their dark nuclei, each as strongly as it happens to; the others are a short streak at the nucleus. What is no cell stays black
function lights(im) {
  const { w, h, RGN, NEAR, GAP, C, E, L, NU, KK, PA, PE } = im, N = w * h, u = im.res, out = new Float32Array(3 * N), near = new Float32Array(N), who = new Uint8Array(N), how = c => .10 + 1.05 * Math.pow((c.q * 7.13) % 1, 1.6);
  for (const c of C) { if (c.reg === RG.SURF || c.reg === RG.GLAND) continue; const k = c.k, long = c.ra / c.rb > 1.6, A = c.ra + (long ? .0030 : .0014) * u, B0 = c.rb + .0015 * u, R = Math.ceil(A + 1), v0 = (k === 4 ? .95 : k === 6 ? 1.0 : k === 5 ? .45 : .70) * (.35 + .65 * how(c)); for (let j = Math.max(0, c.y - R | 0); j <= Math.min(h - 1, c.y + R); j++) for (let q = Math.max(0, c.x - R | 0); q <= Math.min(w - 1, c.x + R); q++) { const ex = q + .5 - c.x, ey = j + .5 - c.y, d = Math.hypot((ex * c.a + ey * c.b) / A, (-ex * c.b + ey * c.a) / B0), v = smooth(1, .55, d) * v0 * (.35 + .65 * smooth(.25, .6, d)), i = j * w + q; if (v > near[i] && RGN[i]) { near[i] = v; who[i] = k; } } }
  for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) {
    const g = RGN[i]; if (!g) continue; let k = -1, v = 0; const seam = smooth(0, .0030 * u, GAP[i]), hollow = 1 - .85 * NU[i];
    if (PA[i] >= 0) { const c = C[PA[i]]; k = 1; v = how(c) * smooth(0, .0022 * u, PE[i]) * hollow; }
    else if (g === RG.SURF && NEAR[i] >= 0) { const c = C[NEAR[i]], t = im.axis === 1 ? .3 : E[i] / HB; k = 0; v = how(c) * (.95 - .75 * smooth(.45, .70, t)) * (.12 + .88 * seam) * smooth(0, .10, t) * hollow; }
    else if (g === RG.GLAND && NEAR[i] >= 0) { const c = C[NEAR[i]]; k = c.k; v = how(c) * (.05 + .95 * seam) * (.30 + .70 * smooth(.013, .003, E[i])) * smooth(0, .0012, E[i]) * smooth(.0010, .0040, L[i]) * hollow; }
    else if (g === RG.WALL) { const wl = KK[i]; k = E[i] < Math.min(.0022, wl) ? 6 : 7; v = k === 6 ? .95 : .20; }
    if (near[i] > v) { v = near[i]; k = who[i]; }
    if (k >= 0 && v > .02) for (let a = 0; a < 3; a++) out[3 * i + a] = MARK[k][a] * Math.sqrt(v);
  }
  return out;
}
const YW = [.30, .45, .25];
// round the tissue the nearest of it goes on for a little, then plain flesh: a point just off its edge never finds the white of the glass
function spread(im, L) {
  const { w, h, RGN } = im, N = w * h, from = new Int32Array(N).fill(-1), d = new Float32Array(N).fill(1e9), flesh = im.axis === 1 ? OD.mucin : OD.pink; for (let i = 0; i < N; i++) if (RGN[i]) { from[i] = i; d[i] = 0; }
  const see = (i, j, c) => { if (d[j] + c < d[i]) { d[i] = d[j] + c; from[i] = from[j]; } };
  for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) { if (q) see(i, i - 1, 1); if (j) { see(i, i - w, 1); if (q) see(i, i - w - 1, 1.41); if (q < w - 1) see(i, i - w + 1, 1.41); } }
  for (let j = h - 1, i = N - 1; j >= 0; j--) for (let q = w - 1; q >= 0; q--, i--) { if (q < w - 1) see(i, i + 1, 1); if (j < h - 1) { see(i, i + w, 1); if (q < w - 1) see(i, i + w + 1, 1.41); if (q) see(i, i + w - 1, 1.41); } }
  const G0 = im.RGB.slice(); for (let i = 0; i < N; i++) { if (!d[i]) continue; const k = from[i], F1 = im.name === 'front', t = F1 ? smooth(1.0, 2.6, d[i]) : smooth(10, 30, d[i]); for (let a = 0; a < 3; a++) { const e = F1 ? OD.glass[a] : flesh[a] * .7; im.RGB[3 * i + a] = k < 0 ? e : mix(G0[3 * k + a], e, t); L[3 * i + a] = k < 0 ? 0 : L[3 * k + a] * (1 - (F1 ? smooth(8, 11, d[i]) : t)); } }
}
// one face onto the sheet
function lay(sheet, name, im, L) {
  const [x0, y0, w, h] = AT[name], s4 = SHEET / Q4;
  for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) { const i = 3 * (Math.min(im.h - 1, j) * im.w + Math.min(im.w - 1, q)); let Y = 0; for (let a = 0; a < 3; a++) Y += YW[a] * Math.exp(-im.RGB[i + a]); sheet.Y[(y0 + j) * SHEET + x0 + q] = clamp(Math.round(255 * Y), 0, 255); }
  for (let b = Math.floor(y0 / Q4); b < Math.ceil((y0 + h) / Q4); b++) for (let a = Math.floor(x0 / Q4); a < Math.ceil((x0 + w) / Q4); a++) {
    const s = [0, 0, 0]; let W0 = 0; for (let j = 0; j < Q4; j++) for (let q = 0; q < Q4; q++) { const e = clamp(a * Q4 + q - x0, 0, Math.min(w, im.w) - 1), f = clamp(b * Q4 + j - y0, 0, Math.min(h, im.h) - 1), i = 3 * (f * im.w + e), c = [0, 1, 2].map(k => Math.exp(-im.RGB[i + k])), Y = YW[0] * c[0] + YW[1] * c[1] + YW[2] * c[2], z = .15 + smooth(.36, .5, Y); W0 += z; for (let k = 0; k < 3; k++) { s[k] += z * c[k] / Y; } }
    const o = 4 * (b * s4 + a); for (let k = 0; k < 3; k++) sheet.C[o + k] = clamp(Math.round(127.5 * s[k] / W0), 0, 255);
  }
  if (name === 'front') for (let b = 0; b < MH; b++) for (let a = 0; a < MW; a++) for (let k = 0; k < 3; k++) { let m = 0; const x1 = Math.floor(a * im.w / MW), y1 = Math.floor(b * im.h / MH), nx = Math.max(1, Math.round(im.w / MW)), ny = Math.max(1, Math.round(im.h / MH)); for (let j = 0; j < ny; j++) for (let q = 0; q < nx; q++) m += L[3 * ((y1 + j) * im.w + x1 + q) + k] ** 2; sheet.M[4 * (b * MW + a) + k] = clamp(Math.round(255 * Math.sqrt(m / nx / ny)), 0, 255); }
}
// what the shader makes of the two again, to compare: brightness times colour, the darkest points the nuclei's own blue
const NUR = (() => { const c = srgb('#46296f'), Y = YW[0] * c[0] + YW[1] * c[1] + YW[2] * c[2]; return c.map(v => v / Y / 2); })();
// the number on the frosted end, in pencil, and what lies about on the glass beside the tissue
function pencil() {
  const [, , w, h] = AT.label, o = new Float32Array(w * h).fill(1), r = rng(5), line = pts => { const c = F.curve(pts.map(p => [p[0], p[1], 0]), { steps: 20 }), n = Math.ceil(c.length * 700); for (let i = 0; i <= n; i++) { const p = c(i / n), t = i / n, W0 = 5.0 * (.75 + .5 * Math.sin(Math.PI * Math.min(1, t * 1.15 + .1))) * (1 + .3 * na(t * 9, pts[0][0] * 9, 1)); const X = (p[0] + .004 * na(t * 6, pts[0][1] * 5, 2)) * h, Y = (p[1] + .004 * nb(t * 6, pts[0][0] * 5, 2)) * h; for (let j = Math.floor(Y - W0 - 1); j <= Y + W0 + 1; j++) for (let q = Math.floor(X - W0 - 1); q <= X + W0 + 1; q++) { if (q < 0 || j < 0 || q >= w || j >= h) continue; const d = Math.hypot(q - X, j - Y), g = .5 + .5 * na(q * .55, j * .55, 3) + .25 * nb(q * .23, j * .23, 3), v = clamp(W0 - d + .5) * clamp(.42 + .8 * g) * .92; const k = j * w + q; o[k] = Math.min(o[k], 1 - v); } } };
  const D0 = { 1: [[[.02, .16], [.13, .02], [.14, .5], [.13, .99]]], 7: [[[0, .06], [.20, .03], [.42, .04], [.28, .40], [.16, .98]], [[.08, .52], [.36, .48]]], 4: [[[.26, 0], [.06, .58], [.02, .66], [.46, .62]], [[.32, .40], [.30, .99]]], '-': [[[0, .54], [.26, .52]]], 2: [[[.02, .22], [.18, .01], [.38, .20], [.22, .60], [0, .97], [.20, .93], [.44, .96]]], 0: [[[.22, 0], [.02, .30], [.04, .78], [.24, 1], [.44, .70], [.42, .22], [.20, .01]]] };
  let x = .24; for (const ch of '2-0417') { const wd = { 1: .24, '-': .36, 7: .50, 4: .56, 2: .54, 0: .56 }[ch], sc = .44 * (1 + .06 * (r() - .5)); for (const l of D0[ch]) line(l.map(([a, b]) => [x + (a + .10 * (.5 - b)) * sc, .27 + .012 * Math.sin(x * 5) + b * sc])); x += wd * sc + .035; }
  return o;
}
function beside() {   // threads of slime above the lining, specks
  const [, , w, h] = AT.field, o = new Float32Array(w * h).fill(1), r = rng(8);
  for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) { const x = -1.05 + 2.1 * (q + .5) / w, y = .70 - 1.40 * (j + .5) / h, up = y - top(x, 0); if (up < -.06 || up > .16 || Math.abs(x) > .95) continue; const a = 1 - Math.abs(na(x * 4 + 2 * nb(x * 3, y * 9, 1), y * 22 - 3 * na(x * 3, 1, 1), 2)), b = 1 - Math.abs(nb(x * 7, y * 34 + 2 * na(x * 5, 4, 4), 5)), veil = smooth(.02, .07, up) * smooth(.15, .06, up) * smooth(.1, -.35, nc(x * 2.3, y * 3, 7)); o[j * w + q] = 1 - veil * (.05 + .20 * smooth(.86, .99, a) + .13 * smooth(.84, .98, b)); }
  for (let k = 0; k < 40; k++) { const X = r() * w, Y = r() * h, R = .5 + 1.1 * r() * r(); for (let j = Math.max(0, Y - 3 | 0); j < Math.min(h, Y + 3); j++) for (let q = Math.max(0, X - 3 | 0); q < Math.min(w, X + 3); q++) o[j * w + q] *= 1 - .35 * clamp(R - Math.hypot(q - X, j - Y) + .5); }
  return o;
}
// one face ready for the sheet, kept in WORK: the sides are painted by two helpers at the same time as the front
async function ready(n) {
  let im = await paint(face(n, n === 'back' ? 2 : 1)), L = lights(im); if (n === 'front') clean(im); spread(im, L); if (n === 'front') { redCells(); stamp(im); } soften(im);
  if (n === 'back') { const o = half(im), l = new Float32Array(3 * o.w * o.h); for (let j = 0; j < o.h; j++) for (let q = 0; q < o.w; q++) for (let a = 0; a < 3; a++) l[3 * (j * o.w + q) + a] = L[3 * (2 * j * im.w + 2 * q) + a]; im = { ...im, w: o.w, h: o.h, RGB: o.RGB }; L = l; }
  fs.mkdirSync(WORK, { recursive: true }); fs.writeFileSync(path.join(WORK, `face-${n}`), Buffer.concat([Buffer.from(im.RGB.buffer), Buffer.from(L.buffer)]));
  fs.writeFileSync(path.join(WORK, `face-${n}.json`), JSON.stringify({ w: im.w, h: im.h, cells: n === 'front' ? im.C.map(c => ({ x: BOX.front[0] + c.x / im.res, y: BOX.front[1] - c.y / im.res, k: c.k, r: Math.sqrt(c.ra * c.rb) / im.res, reg: c.reg, id: c.id, q: c.q })) : [] }));
}
let front = null;
async function paintAll() {
  const names = ['front', 'left', 'right', 'top', 'back'], old = OLD.includes('paint') && fs.existsSync(path.join(WORK, 'face-back.json'));
  if (!old) await Promise.all([ready('front'), ...[['left', 'right'], ['top', 'back']].map(l => new Promise((ok, no) => execFile(process.execPath, [ME, '--only', 'face', '--faces', l.join(',')], { env: { ...process.env, TISSUE_WORK: WORK }, maxBuffer: 1e8 }, (e, out) => (e ? no(e) : (say(l.join(' and ') + ' painted'), ok())))))]);
  const sheet = { Y: new Uint8Array(SHEET * SHEET).fill(249), C: new Uint8Array(4 * (SHEET / Q4) ** 2).fill(127), M: new Uint8Array(4 * MW * MH).fill(255) };
  for (const n of names) { const j = JSON.parse(fs.readFileSync(path.join(WORK, `face-${n}.json`))), b = fs.readFileSync(path.join(WORK, `face-${n}`)), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), k = 3 * j.w * j.h; lay(sheet, n, { w: j.w, h: j.h, RGB: new Float32Array(ab, 0, k) }, new Float32Array(ab, 4 * k, k)); if (n === 'front') front = j.cells; }
  for (const [n, o] of [['label', pencil()], ['field', beside()]]) { const [x, y, w, h] = AT[n]; for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) sheet.Y[(y + j) * SHEET + x + q] = Math.round(249 * o[j * w + q]); }
  return sheet;
}

// ================================================================ the block ==
const TRIS = +opt('--tris', 50000), CELL = .0055, FACES = ['front', 'back', 'left', 'right', 'top', 'under', 'hole', 'artery', 'vein', 'capillary', 'strand', 'rim'], FID = Object.fromEntries(FACES.map((n, i) => [n, i]));
const inHole = p => { if (p[0] < -.60 && p[2] < -.05) return false; vesselAt(...p, 'hollow'); return Q.v && Math.abs(Q.d) < .006; };
// the way the skin faces: the solid's own slope (the two flat cuts apart), so that a dent smaller than a triangle still shades it
const slope = p => { const e = .0016, [x, y, z] = p, g = [core(x - e, y, z) - core(x + e, y, z), core(x, y - e, z) - core(x, y + e, z), core(x, y, z - e) - core(x, y, z + e)]; return F.len(g) > 1e-9 ? F.norm(g) : null; };
function skin() {
  const o = [-.935, -.605, -.694], n = [341, 226, 129], g = new Float32Array(n[0] * n[1] * n[2]), k4 = 4, c = n.map(v => Math.ceil(v / k4) + 1), G4 = new Float32Array(c[0] * c[1] * c[2]);
  for (let k = 0; k < c[2]; k++) for (let j = 0; j < c[1]; j++) for (let i = 0; i < c[0]; i++) G4[i + c[0] * (j + c[1] * k)] = solid(o[0] + i * k4 * CELL, o[1] + j * k4 * CELL, o[2] + k * k4 * CELL);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const v = G4[Math.round(i / k4) + c[0] * (Math.round(j / k4) + c[1] * Math.round(k / k4))]; g[i + n[0] * (j + n[1] * k)] = Math.abs(v) > .055 ? v : solid(o[0] + i * CELL, o[1] + j * CELL, o[2] + k * CELL); }
  say('the solid, on a grid'); let m = gridSurface(g, n, o, CELL, 0); say(`its skin: ${F.tris(m)} triangles`);
  // small loose crumbs away
  { const N = m.pos.length / 3, up = Int32Array.from({ length: N }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < m.idx.length; i += 3) { const a = root(m.idx[i]); up[root(m.idx[i + 1])] = a; up[root(m.idx[i + 2])] = a; } const cnt = new Map(); for (let i = 0; i < N; i++) cnt.set(root(i), (cnt.get(root(i)) || 0) + 1); const T = []; for (let i = 0; i < m.idx.length; i += 3) if (cnt.get(root(m.idx[i])) > 400) T.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]); m = F.picked(m, Uint32Array.from(T)); }
  m = F.decimate(m, TRIS, p => (p[2] < -D + .006 ? .12 : p[1] < -.52 ? .22 : p[2] < -.05 && inHole(p) ? .04 : p[2] > -.03 && inHole(p) ? 14 : p[2] > -.008 ? 3.0 : p[1] > .20 && depthOf(...p) < .008 ? (p[2] > -.40 ? 1.7 : 1.1) : 1)); say(`thinned: ${F.tris(m)} triangles`);
  // on the cut face the outline of a vessel or a pit is the solid's own, not the grid's
  for (let i = 0; i < m.pos.length; i += 3) { if (m.pos[i + 2] < -.0024) continue; m.pos[i + 2] = Math.min(0, m.pos[i + 2]); for (let k = 0; k < 3; k++) { const p = [m.pos[i], m.pos[i + 1], -.0005], v = core(...p); if (Math.abs(v) > .0040) break; const s = slope(p); if (!s) break; const l = Math.hypot(s[0], s[1]); if (l < .3) break; m.pos[i] += v * s[0] / l; m.pos[i + 1] += v * s[1] / l; } }
  const P = i => F.at(m.pos, i), out = { pos: [], nrm: [], id: [], tone: [] }, idx = [], seen = new Map();
  const where = t => {
    const a = t.map(P), c0 = [0, 1, 2].map(k => (a[0][k] + a[1][k] + a[2][k]) / 3), nn = F.norm(F.cross(F.sub(a[1], a[0]), F.sub(a[2], a[0])));
    if (nn[2] > .6 && Math.min(a[0][2], a[1][2], a[2][2]) > -.0022) return 'front'; if (nn[2] < -.6 && Math.max(a[0][2], a[1][2], a[2][2]) < -D + .0022) return 'back';
    vesselAt(...c0, 'hollow'); if (Q.v && Q.d < .003 && c0[2] < -.001 && c0[2] > -D + .001 && !(c0[0] < -.60 && c0[2] < -.045)) return 'hole';
    if (c0[1] < bottom(c0[0], c0[2]) + .006 && nn[1] < -.5) return 'under';
    // (in the alcove only its floor is seen from above; a ledge of its wall, or what lies under one, goes with the wall)
    if (c0[0] < -.62 && c0[2] < -.04 && c0[1] < mmTop(c0[0], c0[2])) { if (nn[1] < .4) return 'left'; for (let q = .012; q < .75; q += .012) if (solid(c0[0], c0[1] + q, c0[2]) > .001) return 'left'; return 'top'; }
    const dp = depthOf(...c0), beside = c0[0] < -.62 && c0[2] < -.04; if (Math.abs(c0[0]) < .80 && !beside && c0[1] > mmTop(c0[0], c0[2])) return 'top'; if (dp < .005 && (Math.abs(c0[0]) < .835 || nn[1] > .45)) return 'top'; if (dp < .014 && nn[1] > .6) return 'top';
    return c0[0] < 0 ? 'left' : 'right';
  };
  const cnt = {}, face0 = [];
  for (let i = 0; i < m.idx.length; i += 3) { const t = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], w = where(t); cnt[w] = (cnt[w] || 0) + 1; for (const v of t) { const k = v + ':' + w; let q = seen.get(k); if (q === undefined) { q = out.pos.length / 3; seen.set(k, q); const p = P(v); out.pos.push(...p); out.nrm.push(0, 0, 0); out.id.push(FID[w]); out.tone.push(w === 'hole' ? 1 + .22 * na(p[0] * 60, p[1] * 60 + 3, p[2] * 14) + .16 * nb(p[0] * 150, p[1] * 150, p[2] * 40) : 1); face0.push(w); } idx.push(q); } }
  console.log('   faces', cnt, 'points', out.pos.length / 3);
  for (let i = 0; i < idx.length; i += 3) { const t = [idx[i], idx[i + 1], idx[i + 2]], a = t.map(k => F.at(out.pos, k)), c = F.cross(F.sub(a[1], a[0]), F.sub(a[2], a[0])); for (const k of t) for (let e = 0; e < 3; e++) out.nrm[3 * k + e] += c[e]; }
  for (let i = 0; i < face0.length; i++) { const w = face0[i]; let v = F.norm(F.at(out.nrm, i)); if (w === 'front') v = [0, 0, 1]; else if (w === 'back') v = [0, 0, -1]; else if (w !== 'under') { const s = slope(F.at(out.pos, i)); if (s && F.dot(s, v) > .2) v = F.norm([0, 1, 2].map(k => .75 * s[k] + .25 * v[k])); } for (let e = 0; e < 3; e++) out.nrm[3 * i + e] = v[e]; }
  return { ...out, idx };
}
// ---- the vessels that stand free at the left end: tubes swept along curved lines, joined to one skin with the block
const soup = () => ({ pos: [], nrm: [], id: [], tone: [], idx: [] });
function pipe(S, pts, r, sides, id, o = {}) {   // r(t) the radius; o.step length of a ring, o.flat, o.open [thickness of the wall]: its far end cut open
  const c = F.curve(pts, { steps: 10 }), n = Math.max(2, Math.round(c.length / (o.step || .012))), f = FID[id]; let u = null; const base = S.pos.length / 3; let last = null;
  const ring = (p, ax, rr, nx, idd, turn = 1) => { const v = F.norm(F.cross(ax, u)); for (let k = 0; k < sides; k++) { const a = k / sides * TAU, ca = Math.cos(a), sa = Math.sin(a), d = [0, 1, 2].map(e => u[e] * ca + v[e] * sa); if (o.flat) d[1] *= o.flat; const lump = 1 + (o.lump || .06) * na(p[0] * 40 + 3 * ca, p[1] * 40 + 3 * sa, p[2] * 40); S.pos.push(...[0, 1, 2].map(e => p[e] + d[e] * rr * lump)); S.nrm.push(...(nx ? nx : F.norm([0, 1, 2].map(e => d[e] * turn * (o.flat && e === 1 ? 1 / o.flat ** 2 : 1))))); S.id.push(idd); S.tone.push(1 + .14 * na(p[0] * 50 + ca, p[1] * 50 + sa, p[2] * 50)); } };
  const join = (a, b, back) => { for (let k = 0; k < sides; k++) { const k1 = (k + 1) % sides; back ? S.idx.push(a + k, b + k, a + k1, a + k1, b + k, b + k1) : S.idx.push(a + k, a + k1, b + k, a + k1, b + k1, b + k); } };
  let ax; for (let i = 0; i <= n; i++) { const t = i / n, p = c(t); ax = F.norm(F.sub(c(Math.min(1, t + .5 / n)), c(Math.max(0, t - .5 / n)))); if (!u) u = F.norm(F.cross(ax, Math.abs(ax[1]) < .8 ? [0, 1, 0] : [1, 0, 0])); else u = F.norm(F.sub(u, F.mul(ax, F.dot(u, ax)))); const q = S.pos.length / 3; ring(p, ax, Math.max(1e-4, r(t)), null, f); if (last !== null) join(last, q); last = q; }
  const end = c(1); if (o.open) { const R1 = r(1), w = o.open, a = S.pos.length / 3; ring(end, ax, R1, ax, FID.rim); ring(end, ax, R1 - w, ax, FID.rim); join(a, a + sides); const b = S.pos.length / 3; ring(end, ax, R1 - w, null, FID.hole, -1); ring(F.sub(end, F.mul(ax, .034)), ax, (R1 - w) * .9, null, FID.hole, -1); join(b, b + sides); const e = S.pos.length / 3, back = F.sub(end, F.mul(ax, .034)); ring(back, ax, (R1 - w) * .9, ax, FID.hole); S.pos.push(...back); S.nrm.push(...ax); S.id.push(FID.hole); S.tone.push(.4); for (let k = 0; k < sides; k++) S.idx.push(e + k, e + (k + 1) % sides, e + sides); }
  return { at: c, end, ax };
}
const STUMPS = [];
// how far in the alcove's wall lies at a height and a depth: found by going in from outside; out: its foremost places nearby, a little smoothed
function wall() {
  const y0 = -.30, z0 = -.70, h = .010, ny = 90, nz = 68, raw = new Float32Array(ny * nz), a = new Float32Array(ny * nz), G1 = (g, y, z) => { const b = clamp((y - y0) / h, 0, ny - 1.001), c = clamp((z - z0) / h, 0, nz - 1.001), j = b | 0, k = c | 0, s = b - j, t = c - k, o = k * ny + j; return (g[o] * (1 - s) + g[o + 1] * s) * (1 - t) + (g[o + ny] * (1 - s) + g[o + ny + 1] * s) * t; };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { let x = -.93; for (let n = 0; n < 200 && x < -.55; n++) { const f = solid(x, y0 + j * h, z0 + k * h); if (f > -.0006) break; x += Math.max(.0010, -f * .6); } raw[k * ny + j] = x; }
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const l = []; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) l.push(raw[clamp(k + q, 0, nz - 1) * ny + clamp(j + p, 0, ny - 1)]); l.sort((p, q) => p - q); a[k * ny + j] = l[2]; }
  for (let n = 0; n < 2; n++) { const b = a.slice(); for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { let s = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) s += b[clamp(k + q, 0, nz - 1) * ny + clamp(j + p, 0, ny - 1)]; a[k * ny + j] = s / 9; } }
  return { raw: (y, z) => G1(raw, y, z), out: (y, z) => G1(a, y, z) };
}
// the seams between the places nearest to each of a set of points: their corners and the edges that join them
function honey(C, x0, y0, x1, y1, h) {
  const near = (x, y) => { let b = -1, d = 9; for (let i = 0; i < C.length; i++) { const e = (C[i][0] - x) ** 2 + (C[i][1] - y) ** 2; if (e < d) { d = e; b = i; } } return b; }, corner = new Map(), E = [], own = new Set();
  for (let y = y0; y < y1; y += h) for (let x = x0; x < x1; x += h) { const t = new Set([near(x, y), near(x + h, y), near(x, y + h), near(x + h, y + h)]); if (t.size < 3) continue; const l = [...t].sort((a, b) => a - b), k = l.slice(0, 3).join(); if (!corner.has(k)) corner.set(k, { l, p: [x + h / 2, y + h / 2] }); }
  const V = [...corner.values()]; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const t = V[i].l.filter(e => V[j].l.includes(e)); if (t.length < 2) continue; const k = t.slice(0, 2).join(); if (own.has(k)) continue; own.add(k); E.push([i, j]); }
  return { V: V.map(v => v.p), E };
}
// the vessels of the alcove: an artery and a vein on the muscle, half sunk in what is left of the loose tissue; from them small ones go to the
// wall and climb it between the glands, forking and thinning, half sunk too; between them a mesh of the finest, long loops round the
// glands, close rings round the pits, and a fringe of rings at the top, where the lining was lifted off (as vessel casts show them)
function tree() {
  const S = soup(), r = rng(3107), fl = (x, z) => subLow(x, z), WL = wall(); say('the alcove\'s wall');
  const AX = z => -.786 + .020 * Math.sin(z * 19 + 1) + .007 * Math.sin(z * 43), AY = z => fl(AX(z), z) + .020 + .007 * Math.sin(z * 27 + 2), VX = z => -.735 + .016 * Math.sin(z * 14 + 4), VY = z => fl(VX(z), z) + .017 + .005 * Math.sin(z * 21), Z = []; for (let i = 0; i <= 16; i++) Z.push(mix(-.030, -.665, i / 16));
  pipe(S, Z.map(z => [AX(z), AY(z), z]), t => mix(.0215, .0165, t) * (1 + .05 * Math.sin(t * 40)), 12, 'artery', { step: .015 }); pipe(S, Z.map(z => [VX(z), VY(z), z]), t => .0285 * (1 + .12 * Math.sin(t * 17 + 1)), 12, 'vein', { step: .016, flat: .66, lump: .12 });
  // two branches cut short, open towards you
  for (const [z0, id, p, r0, w] of [[-.235, 'artery', [[-.034, .012, .010], [-.060, .018, .030], [-.078, .016, .052]], .0165, .0056], [-.430, 'vein', [[-.045, .016, .004], [-.095, .018, .024], [-.122, .014, .046]], .0185, .0028]]) { const o = id === 'artery' ? [AX(z0), AY(z0), z0] : [VX(z0), VY(z0), z0], q = pipe(S, [o, ...p.map(d => F.add(o, d))], t => r0 * (1 + .30 * smooth(.25, 0, t)), 13, id, { open: w, step: .012 }); STUMPS.push([q.end, q.ax, r0 - w]); }
  // on the wall: a place by depth and height, its middle so far before it
  const on = (z, y, lift) => [WL.out(y, z) - lift, y, z], floor = z => mmTop(-.70, z), roof = z => top(-.70, z), hollow = (z, y) => WL.raw(y, z) - WL.out(y, z) > .013 || y > roof(z) - .012;
  // the finest first: below, long loops up between the glands; above, close ones round the pits; where the wall is hollow, none
  const mid2 = (a, b) => { const bow = (r() < .5 ? -1 : 1) * (.10 + .10 * r()); return [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bow, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bow]; };
  const part = (V, E, ok) => { const l = []; for (const [i, j] of E) { const a = V[i], b = V[j]; if (!ok(a, b)) continue; const m = mid2(a, b); if (!hollow(...a) && !hollow(...b) && !hollow(...m)) l.push([i, j, m]); } const deg = new Uint8Array(V.length); for (const [a, b] of l) { deg[a]++; deg[b]++; } return { V, l, deg }; };
  const C2 = F.poisson([-.70, .22, -.02, .56], .036, r).filter(([z, y]) => y > roof(z) - .17), H2 = honey(C2, -.655, .24, -.075, .54, .0024), RG2 = part(H2.V, H2.E, (a, b) => Math.max(a[1] - roof(a[0]), b[1] - roof(b[0])) < -.018 && Math.min(a[1] - roof(a[0]), b[1] - roof(b[0])) > -.135 && Math.hypot(a[0] - b[0], a[1] - b[1]) < .06);
  const C1 = []; for (let z = -.70; z < -.02; z += .034 + .005 * r()) for (let y = -.06 + .10 * r(); y < .50; y += .10 + .07 * r()) if (y - floor(z) > .0 && y < roof(z) - .14) C1.push([z + .006 * (r() - .5), y / 3.2]);
  const H1 = honey(C1, -.655, -.05, -.075, .15, .0024), LP2 = part(H1.V.map(([z, y]) => [z, y * 3.2]), H1.E, (a, b) => Math.min(a[1] - floor(a[0]), b[1] - floor(b[0])) > .030 && Math.max(a[1] - roof(a[0]), b[1] - roof(b[0])) < -.115 && Math.hypot(a[0] - b[0], a[1] - b[1]) < .20 && (Math.abs(a[1] - b[1]) > Math.abs(a[0] - b[0]) * .8 || r() < .55));
  // the nearest corner of the close mesh: whatever climbs ends there
  const knots = RG2.V.map((v, i) => [v, RG2.deg[i]]).filter(e => e[1] > 0).map(e => e[0]), snap = (z, y, far) => { let b = null, d = far; for (const v of knots) { const e = Math.hypot(v[0] - z, v[1] - y); if (e < d) { d = e; b = v; } } return b; };
  for (const [N1, w] of [[LP2, .0033], [RG2, .0037]]) for (const [i, j, m] of N1.l) {
    const a = N1.V[i], b = N1.V[j], ends = [[a, N1.deg[i]], [b, N1.deg[j]]].map(([v, d]) => (d > 1 ? null : N1 === LP2 && v[1] > roof(v[0]) - .21 ? snap(v[0], v[1], .07) || 'in' : 'in')), P = [on(...a, .0002), on(...m, .0002), on(...b, .0002)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // (a loose end goes on into the tissue, or up to the close mesh)
    ends.forEach((e, k) => { if (!e) return; const v = k ? b : a, o = k ? a : b, dy = (v[1] - o[1]) / l, dz = (v[0] - o[0]) / l, q = e === 'in' ? [WL.out(v[1], v[0]) + .016, v[1] + .014 * dy, v[0] + .014 * dz] : on(...e, .0002); k ? P.push(q) : P.unshift(q); });
    pipe(S, P, t => w * (.86 + .34 * Math.pow(Math.abs(2 * t - 1), 3)), 5, 'capillary', { step: l > .05 ? .016 : .009 });
  }
  // (an arteriole forks twice on its way up, a venule is wider and gathers from three; each leaves its trunk, crosses to the wall and climbs)
  const RISE = [['artery', -.125, .0086], ['artery', -.265, .0094], ['artery', -.395, .0088], ['artery', -.545, .0084], ['vein', -.195, .0120], ['vein', -.335, .0112], ['vein', -.475, .0122]];
  const up = (z0, y0, z1, y1, n, r0, r1, a) => { const f = r() * 6, P = []; for (let i = a; i <= n; i++) { const s = i / n, w = smooth(0, .15, s) * smooth(1, .88, s); P.push(on(mix(z0, z1, smooth(0, .8, s)) + (.0095 * Math.sin(s * 10 + f) + .004 * Math.sin(s * 23 + 2 * f)) * w, mix(y0, y1, s), -.10 * mix(r0, r1, s))); } P.push([WL.out(y1, z1) + .018, y1 + .010, z1]); return P; };   // (its end goes into the tissue)
  for (const [id, z0, r0] of RISE) {
    const o = id === 'artery' ? [AX(z0), AY(z0) + .008, z0] : [VX(z0), VY(z0) + .008, z0], dz = .016 * (r() - .5), yA = floor(z0) - .105, yT = roof(z0) - .115, e = snap(z0 + dz, yT, .06) || [z0 + dz, yT], m = on(z0 + dz * .5, yA, r0 * .4), r1 = id === 'vein' ? .0054 : .0040, rr = t => mix(r0, r1, Math.pow(t, .75));
    const q = pipe(S, [o, [mix(o[0], m[0], .45), mix(o[1], yA, .62) + .008, z0 + dz * .3], ...up(z0 + dz, yA + .02, ...e, 12, r0, r1, 0)], t => rr(t) * (1 + .5 * smooth(.08, 0, t)), 9, id, { step: .014 });
    for (const [k, t0] of (id === 'vein' ? [[-1, .50], [1, .64]] : [[1, .44], [-1, .58]])) { const a = q.at(t0), z1 = a[2] + k * (.036 + .014 * r()), y1 = roof(z1) - .12, g = snap(z1, y1, .06) || [z1, y1], w = rr(t0) * .74; pipe(S, [a, ...up(a[2], a[1], ...g, 7, w, .0040, 1)], t => mix(w, .0038, Math.pow(t, .8)), 7, id, { step: .015 }); }
  }
  // the fringe: rings lying where the surface was, thinner towards their torn edge
  { const edge = z => WL.out(roof(z) - .035, z), C = F.poisson([-.90, -.72, -.62, -.02], .042, r), { V, E } = honey(C, -.86, -.655, -.66, -.070, .0024), Y = (x, z) => top(x, z) - .026 - .25 * Math.max(0, edge(z) - x) + .010 * na(x * 24, 2, z * 24), far = z => .036 + .026 * na(z * 13, 5, 1);
    for (const [i, j] of E) { const a = V[i], b = V[j], da = edge(a[1]) - a[0], db = edge(b[1]) - b[0]; if (Math.max(da, db) > far((a[1] + b[1]) / 2) || Math.min(da, db) < -.030 || Math.hypot(a[0] - b[0], a[1] - b[1]) > .06) continue; const bow = (r() < .5 ? -1 : 1) * (.08 + .12 * r()), m = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bow, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bow], w = p => mix(.0044, .0026, smooth(.01, .055, p)); pipe(S, [a, m, b].map(([x, z]) => [x, Y(x, z), z]), t => mix(w(da), w(db), t) * (.84 + .6 * Math.pow(Math.abs(2 * t - 1), 3)), 6, 'capillary', { step: .008 }); } }
  // and strands of the loose tissue still hold the two on the muscle
  for (let i = 0; i < 20; i++) { const z = -.09 - .52 * r(), q = r() < .5 ? [AX(z), AY(z), z] : [VX(z), VY(z), z], e = [-.690 + .02 * r(), q[1] - .01 + .06 * r(), z + .10 * (r() - .5)], m = [0, 1, 2].map(k => .5 * (q[k] + e[k])); m[1] -= .010 * r(); const w = .0012 + .0022 * r() * r(); pipe(S, [q, m, e], t => w * (1 + 1.4 * Math.pow(Math.abs(2 * t - 1), 3)), 4, 'strand', { step: .022 }); }
  say(`the free vessels: ${S.idx.length / 3} triangles`); return S;
}
function block() {
  const f = path.join(WORK, 'block.json'); if (OLD.includes('mesh') && fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f)); STUMPS.push(...j.stumps); return j; }
  const g = path.join(WORK, 'skin.json'), a = OLD.includes('skin') && fs.existsSync(g) ? JSON.parse(fs.readFileSync(g)) : skin(); fs.mkdirSync(WORK, { recursive: true }); fs.writeFileSync(g, JSON.stringify(a));
  const b = tree(), n = a.pos.length / 3; for (const k of ['pos', 'nrm', 'id', 'tone']) for (const v of b[k]) a[k].push(v); for (const v of b.idx) a.idx.push(v + n);
  const r = F.mesh(a.pos, a.idx, { nrm: a.nrm }); r.nrm = Float32Array.from(a.nrm); F.light(r, { reach: .11, rays: 72, sun: KEY, spread: 14, thick: .05 }); for (let i = 0; i < a.id.length; i++) if (a.id[i] === FID.front) { r.ao[i] = 1; r.sun[i] = 1; } say('its light');
  const o = { ...a, ao: Array.from(r.ao), sun: Array.from(r.sun), thick: Array.from(r.thick, v => clamp(v / .05)), stumps: STUMPS }; fs.writeFileSync(f, JSON.stringify(o)); return o;
}
// packed small: points in the order the triangles ask for them, each as a step from the one before, its bytes sorted; where a point lies on
// the sheet follows from its place and its face, so it is not kept. The set puts it together again (sets/tissue.js, `unpack`)
function packed(m) {
  const nt = m.idx.length / 3, E = new Map(), ek = (a, b) => (a < b ? a * 2097152 + b : b * 2097152 + a); for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) { const k = ek(m.idx[3 * t + e], m.idx[3 * t + (e + 1) % 3]), l = E.get(k); if (l) l.push(t); else E.set(k, [t]); }
  const free = t => m.id[m.idx[3 * t]] > FID.hole, done = new Uint8Array(nt), T = [], first = []; for (let t = 0; t < nt; t++) if (!free(t)) first.push(t); const near = first.length; for (let t = 0; t < nt; t++) if (free(t)) first.push(t);   // (the free vessels last: the later scenes leave them out)
  for (const s of first) { if (done[s]) continue; const st = [s]; while (st.length) { const t = st.pop(); if (done[t]) continue; done[t] = 1; T.push(t); for (let e = 2; e >= 0; e--) for (const q of E.get(ek(m.idx[3 * t + e], m.idx[3 * t + (e + 1) % 3]))) if (!done[q]) st.push(q); } }
  const N = m.pos.length / 3, to = new Int32Array(N).fill(-1), order = [], code = new Uint8Array(2 * 3 * nt); let q = 0; for (const t of T) for (let e = 0; e < 3; e++) { const v = m.idx[3 * t + e]; let c = 0; if (to[v] < 0) { to[v] = order.length; order.push(v); } else c = order.length - to[v]; if (c > 65535) throw new Error('packed: too far back'); code[q] = c & 255; code[3 * nt + q] = c >> 8; q++; }
  const n = order.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of order) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], m.pos[3 * v + k]); hi[k] = Math.max(hi[k], m.pos[3 * v + k]); } const box = [lo, hi.map((v, k) => v - lo[k])], zz = v => (v << 1) ^ (v >> 31);
  const place = new Uint8Array(6 * n), way = new Uint8Array(2 * n), light = new Uint8Array(5 * n), was = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const O = v => { const [x, y, z] = v[0] || v[1] || v[2] ? v : [0, 1, 0], s = Math.abs(x) + Math.abs(y) + Math.abs(z); let a = x / s, b = y / s; if (z < 0) { const c = (1 - Math.abs(b)) * (a < 0 ? -1 : 1), d = (1 - Math.abs(a)) * (b < 0 ? -1 : 1); a = c; b = d; } return [Math.round(a * 126), Math.round(b * 126)]; };
  order.forEach((v, i) => { for (let k = 0; k < 3; k++) { const p = Math.round((m.pos[3 * v + k] - lo[k]) / box[1][k] * 16383), d = zz(p - was[k]); was[k] = p; place[k * n + i] = d & 255; place[(3 + k) * n + i] = d >> 8; } O(F.at(m.nrm, v)).forEach((p, k) => { way[k * n + i] = (p - was[3 + k]) & 255; was[3 + k] = p; }); [m.id[v], Math.round(120 * clamp(m.tone[v], 0, 2)), Math.round(63 * clamp(m.ao[v])) * 4, Math.round(63 * clamp(m.sun[v])) * 4, Math.round(31 * clamp(m.thick[v])) * 8].forEach((p, k) => { light[k * n + i] = (p - was[5 + k]) & 255; was[5 + k] = p; }); });
  return { arrays: { bIdx: code, bPos: place, bWay: way, bLight: light }, box, points: n, tris: nt, near };
}
// red cells in the open ends of the vessels: a dimpled disc, and where each lies [x, y, z, size, quaternion]. They lie in heaps, not filling it
const redAt = [];
function redCells() {
  if (redAt.length) return redAt; const R = rng(61), S0 = .0050;
  for (const v of VES) { if (!v.hollow) continue; const p = v.P.reduce((a, b) => (Math.abs(b[2]) < Math.abs(a[2]) ? b : a)), r = p[3], l = [], want = v.art ? 26 : Math.min(120, Math.round(r * r * v.flat / 9e-6)), f = R() * 9; for (let k = 0; k < 14000 && l.length < want; k++) { const a = R() * TAU, q = Math.sqrt(R()) * (r - S0 * .75), x = p[0] + q * Math.cos(a), y = p[1] + q * Math.sin(a) * v.flat, z = -.0022 - R() * R() * .034; if (na(x * 42 + f, y * 42, f) + .5 * nb(x * 90, y * 90, f) - 14 * (y - p[1]) < .02) continue; vesselAt(x, y, z, 'hollow'); if (Q.d > -S0 * .8) continue; if (l.some(e => Math.hypot(e[0] - x, e[1] - y, (e[2] - z) * 1.6) < S0 * 1.02)) continue; l.push([x, y, z, S0 * (.90 + .18 * R()), ...F.quatRandom(R)]); } redAt.push(...l); }
  redAt.sort((a, b) => b[2] - a[2]); return redAt;   // (the foremost first: the later scenes draw only those)
}
const stumpCells = () => { const R = rng(67), S0 = .0046, out = []; for (const [end, ax, r] of STUMPS) { const u = F.norm(F.cross(ax, [0, 1, 0])), v = F.cross(ax, u), l = []; for (let k = 0; k < 800 && l.length < 9; k++) { const a = R() * TAU, q = Math.sqrt(R()) * (r - S0 * .7), d = -.004 - .012 * R(), p = [0, 1, 2].map(e => end[e] + u[e] * q * Math.cos(a) + v[e] * q * Math.sin(a) + ax[e] * d); if (l.some(e => F.dist(e, p) < S0 * 1.1)) continue; l.push([...p, S0 * (.9 + .2 * R()), ...F.quatRandom(R)]); } out.push(...l); } return out; };
function disc() { const prof = [[0, .10], [.70, .27], [.98, .10], [.98, -.10], [.70, -.27], [0, -.10]], n = 9, P = [], T = []; prof.forEach(([r, y], i) => { if (r === 0) P.push(0, y, 0); else for (let k = 0; k < n; k++) { const a = (k + .5 * (i % 2)) / n * TAU; P.push(r * Math.cos(a), y, r * Math.sin(a)); } }); const ring = i => (i === 0 ? 0 : 1 + (i - 1) * n); for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < n; k++) { const a = ring(i), b = ring(i + 1), k1 = (k + 1) % n; if (i === 0) T.push(a, b + k1, b + k); else if (i === prof.length - 2) T.push(a + k, a + k1, b); else T.push(a + k, a + k1, b + k, a + k1, b + k1, b + k); } const m = F.mesh(P, T); F.normals(m); m.col.fill(1); m.ao.fill(1); m.sun.fill(1); m.rough.fill(.62); return m; }
// the same cells as the slice shows them, stained, in the hollows of the painted front
function stamp(im) {
  const { w, h, res } = im; for (const [x, y, z, s, qx, qy, qz, qw] of [...redAt].reverse()) { if (z < -.022) continue; const n = [2 * (qx * qy - qw * qz), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz + qw * qx)], X = (x - BOX.front[0]) * res, Y = (BOX.front[1] - y) * res, a = s * res, b = a * (.26 + .72 * Math.abs(n[2])), l = Math.hypot(n[0], n[1]) || 1, c = n[0] / l, d = -n[1] / l, R = Math.ceil(a + 1);
    for (let j = Math.max(0, Y - R | 0); j <= Math.min(h - 1, Y + R); j++) for (let q = Math.max(0, X - R | 0); q <= Math.min(w - 1, X + R); q++) { const ex = q + .5 - X, ey = j + .5 - Y, k = Math.hypot((ex * c + ey * d) / b, (-ex * d + ey * c) / a), cov = clamp((1 - k) * b + .5); if (!cov) continue; const i = j * w + q, t = (.60 + .40 * smooth(.15, .75, k)) * (z < -.010 ? .8 : 1); for (let e = 0; e < 3; e++) im.RGB[3 * i + e] = mix(im.RGB[3 * i + e], OD.glass[e] + OD.blood[e] * t, cov); } }
}

// ================================================================ the net ==
function net(cells) {
  const pts = cells.filter(c => Math.abs(c.x) < .9 && solid(c.x, c.y, -.006) > .0004), n = pts.length, X = pts.map(p => p.x), Y = pts.map(p => p.y);
  // Delaunay (Bowyer and Watson), the points in rows so that each search is short
  const ord = pts.map((_, i) => i).sort((a, b) => { const s = .03, ra = Math.floor(Y[a] / s), rb = Math.floor(Y[b] / s); return ra - rb || (ra & 1 ? X[b] - X[a] : X[a] - X[b]); }); X.push(-9, 9, 0); Y.push(-9, -9, 12);
  let live = [[n, n + 1, n + 2, 0, 0, 1e9]]; const done = [], circ = (a, b, c) => { const ax = X[a], ay = Y[a], bx = X[b] - ax, by = Y[b] - ay, cx = X[c] - ax, cy = Y[c] - ay, d = 2 * (bx * cy - by * cx); if (Math.abs(d) < 1e-14) return [a, b, c, ax, ay, 1e9]; const b2 = bx * bx + by * by, c2 = cx * cx + cy * cy, ux = (cy * b2 - by * c2) / d, uy = (bx * c2 - cx * b2) / d; return [a, b, c, ax + ux, ay + uy, ux * ux + uy * uy]; };
  // (rows go up: a triangle whose circle lies wholly below the row in hand is finished)
  for (const p of ord) { const x = X[p], y = Y[p], E = new Map(), stay = []; for (const t of live) { const dx = x - t[3], dy = y - t[4]; if (dx * dx + dy * dy < t[5]) { for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) { const k = a < b ? a * 65536 + b : b * 65536 + a; E.has(k) ? E.set(k, null) : E.set(k, [a, b]); } } else if (t[4] + Math.sqrt(t[5]) < y - .031) done.push(t); else stay.push(t); } live = stay; for (const e of E.values()) if (e) live.push(circ(e[0], e[1], p)); }
  const seen = new Set(), link = []; for (const t of [...done, ...live]) for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) { if (a >= n || b >= n) continue; const k = Math.min(a, b) * 65536 + Math.max(a, b); if (seen.has(k)) continue; seen.add(k); const d = Math.hypot(X[a] - X[b], Y[a] - Y[b]); if (d > .0265) continue; let ok = true; if (pts[a].k === 0 && pts[b].k === 0) { const m = depthOf(.5 * (X[a] + X[b]), .5 * (Y[a] + Y[b]), -.004); if (m < .55 * Math.min(depthOf(X[a], Y[a], -.004), depthOf(X[b], Y[b], -.004))) ok = false; }   // (not across a pit)
    for (const q of [.25, .5, .75]) if (solid(mix(X[a], X[b], q), mix(Y[a], Y[b], q), -.006) < 0) ok = false; if (ok) link.push([Math.min(a, b), Math.max(a, b)]); }
  link.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return { pts, link };
}

// ================================================================ the file ==
async function make() {
  const red = redCells(), sheet = await paintAll(); say('the sheet'); const raw = block(), body = packed(raw), all = [...red, ...stumpCells()], { pts, link } = net(front); say(`${pts.length} cells, ${link.length} links, ${red.length} red cells, ${body.tris} triangles, ${body.points} points`);
  const s4 = SHEET / Q4; if (PICS) { png(Buffer.from(sheet.Y), SHEET, SHEET, 1, path.join(PICS, 'Y.png')); const c = Buffer.alloc(3 * s4 * s4), m = Buffer.alloc(3 * MW * MH), back = Buffer.alloc(3 * 1536 * 1536); for (let i = 0; i < s4 * s4; i++) for (let k = 0; k < 3; k++) c[3 * i + k] = sheet.C[4 * i + k]; for (let i = 0; i < MW * MH; i++) for (let k = 0; k < 3; k++) m[3 * i + k] = sheet.M[4 * i + k]; for (let j = 0; j < 1536; j++) for (let q = 0; q < 1536; q++) { const Y = sheet.Y[2 * j * SHEET + 2 * q] / 255, w = smooth(.46, .33, Y), o = 4 * ((j >> 1) * s4 + (q >> 1)); for (let k = 0; k < 3; k++) back[3 * (j * 1536 + q) + k] = clamp(Math.round(255 * Y * 2 * mix(sheet.C[o + k] / 255, NUR[k], w)), 0, 255); } png(c, s4, s4, 3, path.join(PICS, 'C.png')); png(m, MW, MH, 3, path.join(PICS, 'M.png')); png(back, 1536, 1536, 3, path.join(PICS, 'again.png')); }
  const grey = { w: SHEET, h: SHEET, data: new Uint8Array(4 * SHEET * SHEET) }; for (let i = 0; i < SHEET * SHEET; i++) { grey.data[4 * i] = grey.data[4 * i + 1] = grey.data[4 * i + 2] = sheet.Y[i]; grey.data[4 * i + 3] = 255; }
  const [wy, wc, wm] = await webps([[grey, +opt('--q', .33)], [{ w: s4, h: s4, data: sheet.C }, .86], [{ w: MW, h: MH, data: sheet.M }, .50]], path.join(WORK, 'webp'));
  const cx = new Uint16Array(2 * pts.length), ck = new Uint8Array(4 * pts.length); pts.forEach((p, i) => { cx[2 * i] = Math.round((p.x + 1) * 32767); cx[2 * i + 1] = Math.round((p.y + 1) * 32767); ck[4 * i] = p.k; ck[4 * i + 1] = Math.round(p.r / .006 * 255); ck[4 * i + 2] = Math.round(p.q * 255); });
  const li = new Uint16Array(2 * link.length); let la = 0; link.forEach(([a, b], i) => { li[2 * i] = a - la; la = a; li[2 * i + 1] = b - a; });   // (each as a step from the one before)
  const rc = Float32Array.from(all.flat(), v => Math.round(v * 1e5) / 1e5), n = {}; for (const c of pts) n[KIND[c.k]] = (n[KIND[c.k]] || 0) + 1;
  write('tissue', { meshes: { red: disc() }, arrays: { ...body.arrays, cx, ck, li, rc }, images: { light: wy, colour: wc, marks: wm }, meta: { D, sheet: SHEET, at: AT, box: BOX, nuc: NUR, marks: MARK, kinds: KIND, counts: n, cells: pts.length, links: link.length, knot, faces: FACES, body: { box: body.box, points: body.points, tris: body.tris, near: body.near }, reds: red.length } });
  console.log(n); say('done');
}

if (!isMainThread) { const { face: f, over, crop, a, b } = workerData, o = rows(face(f, over, crop), a, b); parentPort.postMessage(o, Object.values(o).map(v => v.buffer)); }
else if (only === 'paint') await lookAtFaces();
else if (only === 'face') for (const n of opt('--faces', '').split(',')) await ready(n);
else if (only === 'mesh') { const b = block(), p = packed(b); console.log(p.points, p.tris); }
else await make();
