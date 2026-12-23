// The loom of The future, remade: a warping creel. On the left nine wound spools, one a name doctors give, each led through a comb of
// its own; across the middle the fan; on the right a curved harness of 19 small frames of heddles, and behind it nineteen spools on
// two ribs bent like a harp's. 173 threads go through it, one a gene (Guthrie et al. 2023). Writes data/loom.bin (notes/loom.md):
//   frameL, frameR   timber, shelves, spindles, combs; ribs, brackets, the harness's frame: two meshes; aKind: x the part, y metal, z its stuff
//   spool, wound, eye   shapes that are copied; meta.spools, meta.genes and the arrays th* say where everything goes
//   wood (picture), yarn (array: a wound surface's slope and height), shade (array: what the machine leaves of the light on the floor)
//   usage: FUTURE_SRC=<downloads> node packages/future/src/models/loom.mjs [--draft]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { F, KEY, write, read, src } from './lib.mjs';
const { TAU, clamp, mix, smooth, norm, cross, dot, add, sub, mul, mad, len, lin } = F, draft = process.argv.includes('--draft'), RAYS = draft ? 24 : 96, t0 = Date.now(), say = s => console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s  ${s}`);
const R = F.rng(1901), rr = (a, b) => a + (b - a) * R(), noise = F.noise3(7);

// ====================================================================== the genes ==
// net's own list (cluster c, clinical group l, symbol s), held against the paper's file: the same 173, the same two names each
const IEI = read('net').meta.iei.map(g => ({ c: g[1], l: g[2], s: g[3] })), PAPER = JSON.parse(fs.readFileSync(src('loom/loom.json'), 'utf8')).genes;
if (IEI.length !== 173 || PAPER.length !== 173) throw new Error('not 173 genes');
{ const n = (L, k) => { const m = {}; for (const g of L) m[g[k]] = (m[g[k]] || 0) + 1; return Object.values(m).sort((a, b) => a - b).join(' '); }, pair = (L, a, b) => { const m = {}; for (const g of L) { const k = g[a] + '|' + g[b]; m[k] = (m[k] || 0) + 1; } return Object.values(m).sort((x, y) => x - y).join(' '); };
  if (n(IEI, 'c') !== n(PAPER, 'cluster') || n(IEI, 'l') !== n(PAPER, 'iuis') || pair(IEI, 'c', 'l') !== pair(PAPER, 'cluster', 'iuis')) throw new Error("net's list of immunity's genes is not the paper's"); }
const NL = 9, NR = 19, count = (k, n) => Array.from({ length: n }, (_, i) => IEI.filter(g => g[k] === i).length), nL = count('l', NL), nR = count('c', NR);

// ====================================================================== the measures ==
// a unit is about 60 cm: the machine 1.15 m wide and a metre high. x right, y up, z to the viewer
const FLOOR = -.862, KB = 8.8e-6, SP = { h: .1, R: .054, r: .0185, f: .009 };   // (a spool of size 1: the barrel's length, the flange, the barrel, the flange's thickness; KB: how much thread a gene is)
const SILL = -.785, LINTEL = .80, Y1 = .757, Y0 = -.757, RUNG = .013, TOPGAP = .019, RT = .0014;   // (RT: half a thread)
// the right side bends like a harp: how far a rib has come in at a height, and how steeply
const ARC = 1.45, sag = y => ARC - Math.sqrt(ARC * ARC - y * y), dsag = y => y / Math.sqrt(ARC * ARC - y * y);
const XL = -.845, xOut = y => .905 - sag(y), xIn = y => .668 - sag(y), xEye = y => .365 - .85 * sag(y), zEye = y => mix(.13, -.09, clamp((y + .78) / 1.56));
// a spool of few genes is wound over a part of its barrel only: a few turns of one thread, bare wood above and below
const cover = n => [0, .34, .48, .60, .72, .84, .94][n] || 1, sizeOf = n => (n > 23 ? 1.24 : n > 8 ? 1 : .76), fullR = (n, s) => Math.sqrt((SP.r * s) ** 2 + n * KB / (SP.h * s * cover(n)));
const spools = [], tall = s => (SP.h + 2 * SP.f) * s + RUNG + TOPGAP, H2 = s => (SP.h / 2 + SP.f) * s;   // { x, y (its middle), z, s, n, side, k, top (its shelf's upper face), r (full), zb (its shelf's front), a turn }
const stand1 = (k, side, x, y, z, s, zb) => { const n = side ? nR[k] : nL[k]; spools.push({ x, y, z, s, n, side, k, top: y - H2(s) - .0015, r: fullR(n, s), hf: cover(n), zb, turn: R() * TAU }); };
{ const S = nL.map(sizeOf), gap = (Y1 - Y0 - S.reduce((t, s) => t + tall(s), 0)) / NL; let y = Y1; S.forEach((s, k) => { y -= tall(s) + gap; stand1(k, 0, XL, y + RUNG + H2(s) + .0015, 0, s, .026); }); }
// the nineteen: ten full ones on the outer rib, nine small ones on the inner, each at the height of a gap between two outer ones, so that
// every one is seen from in front. Which stands where is ours to choose (a cluster has no place): the order with the fewest threads crossing
const flow = Array.from({ length: NL }, (_, l) => Array.from({ length: NR }, (_, c) => IEI.filter(g => g.l === l && g.c === c).length));
const OUT = [1, 2, 4, 5, 8, 10, 11, 13, 14, 17], IN = [0, 3, 6, 7, 9, 12, 15, 16, 18], SLOTS = Array(NR);
{ const mean = c => flow.reduce((s, f, l) => s + l * f[c], 0) / nR[c], o = OUT.slice().sort((a, b) => mean(a) - mean(b)), i = IN.slice().sort((a, b) => mean(a) - mean(b)); o.forEach((c, k) => { SLOTS[2 * k] = c; }); i.forEach((c, k) => { SLOTS[2 * k + 1] = c; });
  const cost = () => { let s = 0; for (let p = 0; p < NR; p++) for (let q = p + 1; q < NR; q++) for (let l = 0; l < NL; l++) if (flow[l][SLOTS[q]]) for (let m = l + 1; m < NL; m++) s += flow[l][SLOTS[q]] * flow[m][SLOTS[p]]; return s; };
  let was = cost(), better = true; while (better) { better = false; for (let p = 0; p < NR; p++) for (let q = p + 2; q < NR; q += 2) { [SLOTS[p], SLOTS[q]] = [SLOTS[q], SLOTS[p]]; const now = cost(); if (now < was) { was = now; better = true; } else [SLOTS[p], SLOTS[q]] = [SLOTS[q], SLOTS[p]]; } }
  say(`the right side from the top: ${SLOTS.join(' ')}; ${was} crossings`); }
const PO = (Y1 - Y0) / 10, yOut = k => Y1 - (k + 1) * PO + RUNG + .0015 + H2(.96);
SLOTS.forEach((c, p) => { const out = p % 2 === 0, y = out ? yOut(p / 2) : (yOut((p - 1) / 2) + yOut((p + 1) / 2)) / 2; if (out) stand1(c, 1, xOut(y), y, .10, nR[c] > 9 ? .96 : .86, .142); else stand1(c, 1, xIn(y), y, -.010, .66, .020); });
spools.sort((a, b) => a.side - b.side || a.k - b.k); const left = spools.slice(0, NL), right = spools.slice(NL);
for (const s of spools) if (s.r > SP.R * s.s - .002) throw new Error(`spool ${s.side} ${s.k} too full: ${s.r}`);

// ====================================================================== meshes ==
// what a part is made of: z of aKind
const WOOD = 0, METAL = 1, PLAIN = 2, parts = [], list = [];
// a part: how it grows (from `from` along `way`, of length L), in which group (0 the left, 1 the right) and when (t0, t1 of the group's own 0 to 1)
const part = (from, way, L, g, a, b) => { parts.push([...from, a + 4 * g, ...norm(way), L, b - a]); if (parts.length > 255) throw new Error('too many parts'); return parts.length - 1; };
const mark = (m, id, metal, kind, col, rough) => { const n = F.count(m); m.id = id; m.kind = new Uint8Array(4 * n); for (let i = 0; i < n; i++) { m.kind[4 * i] = id; m.kind[4 * i + 1] = Math.round(255 * metal); m.kind[4 * i + 2] = kind; const c = typeof col === 'function' ? col(F.at(m.pos, i), F.at(m.nrm, i), i) : col; m.col.set(c.slice(0, 3), 3 * i); m.rough[i] = c[3] === undefined ? rough : c[3]; } if (!m.uv) m.uv = new Float32Array(2 * n); list.push(m); return m; };
const TX = 1.2, TV = .3;   // (the wood picture's size in units, along the grain and across; aUv holds a quarter of the way: 0 to 4 turns)
// a squared timber from a to b, w wide (across `side`) and d deep, its long edges broken by `ch`, its ends too. split: [w faces, d faces] cut into so many strips
function timber(a, b, side, w, d, { ch = .0035, seg = .06, split = [1, 1], tone = rr(.86, 1.1), end = ch } = {}) {
  const T = norm(sub(b, a)), L = len(sub(b, a)), X = norm(mad(side, T, -dot(side, T))), Y = cross(T, X), C = [], hw = w / 2, hd = d / 2, q = .7071;
  const face = (x0, y0, x1, y1, nx, ny, k) => { for (let i = 0; i <= k; i++) C.push([mix(x0, x1, i / k), mix(y0, y1, i / k), nx, ny]); };
  const corner = (cx, cy, nx, ny) => C.push([cx + ch * nx, cy + ch * ny, nx, ny]);
  face(hw, -hd + ch, hw, hd - ch, 1, 0, split[1]); corner(hw - ch, hd - ch, q, q); face(hw - ch, hd, -hw + ch, hd, 0, 1, split[0]); corner(-hw + ch, hd - ch, -q, q);
  face(-hw, hd - ch, -hw, -hd + ch, -1, 0, split[1]); corner(-hw + ch, -hd + ch, -q, -q); face(-hw + ch, -hd, hw - ch, -hd, 0, -1, split[0]); corner(hw - ch, -hd + ch, q, -q);
  const n = C.length, S = [[0, end, -1], [end * .3, end * .3, -.7], [end, 0, 0]], k = Math.max(1, Math.round((L - 2 * end) / seg)); for (let i = 1; i < k; i++) S.push([mix(end, L - end, i / k), 0, 0]); S.push([L - end, 0, 0], [L - end * .3, end * .3, .7], [L, end, 1]);
  const pos = [], nrm = [], uv = [], idx = [], ou = R(), ov = R(); let per = [0]; for (let i = 1; i <= n; i++) { const p = C[i - 1], c = C[i % n]; per.push(per[i - 1] + Math.hypot(c[0] - p[0], c[1] - p[1])); }
  for (const [s, inset, tilt] of S) for (let i = 0; i <= n; i++) { const c = C[i % n], x = c[0] - Math.sign(c[0]) * Math.min(inset, Math.abs(c[0])) * (Math.abs(c[0]) > hw - ch * .9 ? 1 : 0), y = c[1] - Math.sign(c[1]) * Math.min(inset, Math.abs(c[1])) * (Math.abs(c[1]) > hd - ch * .9 ? 1 : 0), m = Math.sqrt(1 - tilt * tilt), p = add(a, add(mul(T, s), add(mul(X, x), mul(Y, y)))); pos.push(...p); nrm.push(...norm(add(mul(T, tilt), add(mul(X, c[2] * m), mul(Y, c[3] * m))))); uv.push((s / TX + ou) / 4, (per[i] / TV + ov) / 4); }
  const row = n + 1, flip = dot(cross(X, Y), T) < 0; for (let j = 0; j + 1 < S.length; j++) for (let i = 0; i < n; i++) { const p = j * row + i, tri = [p, p + 1, p + row, p + 1, p + row + 1, p + row]; idx.push(...(flip ? [tri[0], tri[2], tri[1], tri[3], tri[5], tri[4]] : tri)); }
  for (const e of [0, 1]) { const j = e ? S.length - 1 : 0, c = pos.length / 3, N = mul(T, e ? 1 : -1), P = add(a, mul(T, e ? L : 0)); pos.push(...P); nrm.push(...N); uv.push((ou + .1) / 4, (ov + .3) / 4); for (let i = 0; i < n; i++) { const o = 3 * (j * row + i); pos.push(pos[o], pos[o + 1], pos[o + 2]); nrm.push(...N); uv.push((ou + .1 + .5 * C[i][0] / TX) / 4, (ov + .3 + C[i][1] / TV) / 4); } for (let i = 0; i < n; i++) { const p = c + 1 + i, r = c + 1 + (i + 1) % n; idx.push(...((e === 1) !== flip ? [c, p, r] : [c, r, p])); } }
  const m = F.mesh(Float32Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }); m.uv = Float32Array.from(uv); m.tone = tone; m.endAt = [a, b, T]; return m;
}
// (a timber's colour: its own tone, a little paler where edges are rubbed, darker at the ends' cut faces)
const woodCol = (m, base = [1, 1, 1], rough = .5) => { const [a, b, T] = m.endAt; return (p, n) => { const e = Math.abs(dot(n, T)), edge = 1 - Math.max(...[0, 1, 2].map(k => Math.abs(n[k]))), v = m.tone * (1 + .07 * F.fbm(noise, p[0] * 7, p[1] * 7, p[2] * 7, 3)) * (e > .95 ? .42 : 1) * (1 + .5 * clamp(edge * 3)); return [base[0] * v, base[1] * v, base[2] * v, e > .95 ? .95 : rough - .1 * clamp(edge * 3)]; }; };
const wood = (m, id, base, rough) => mark(m, id, 0, WOOD, woodCol(m, base, rough));
const rod = (a, b, r, sides, o = {}) => { const T = norm(sub(b, a)), L = len(sub(b, a)), [X, Y] = F.onb(T), ring = o.ring || [[0, .55], [.35 * r, .9], [r, 1], [L - r, 1], [L - .35 * r, .9], [L, .55]], cut = ring.map(q => q[0] / L); return F.loft({ rows: cut, sides, caps: [1, 1], at: (t, w, j) => { const c = add(a, mul(T, ring[j][0])), q = r * ring[j][1]; return add(c, add(mul(X, q * Math.cos(w)), mul(Y, q * Math.sin(w)))); } }); };
const turned = (at, prof, sides, up = [0, 1, 0]) => { const m = F.lathe(prof, sides), [X, Z] = F.onb(up); return F.moved(m, p => add(at, add(mul(up, p[1]), add(mul(X, p[0]), mul(Z, p[2]))))); };
const STEEL = [.56, .57, .60], BRASS = [.80, .53, .22], IRON = [.30, .30, .32];
// a round-headed brass screw in a face (n: outwards), its slot turned
function screw(at, n, id, r = .0052) {
  const [X, Y] = F.onb(n), w = R() * Math.PI, m = F.loft({ rows: [0, .35, .7, 1], sides: 10, at: (t, a) => { const q = r * Math.cos(t * Math.PI / 2 * .999), h = r * .42 * Math.sin(t * Math.PI / 2), x = q * Math.cos(a), y = q * Math.sin(a); return add(at, add(mul(n, h), add(mul(X, x), mul(Y, y)))); } });
  const u = add(mul(X, Math.cos(w)), mul(Y, Math.sin(w))), v = cross(n, u);
  return mark(m, id, 1, METAL, p => { const q = sub(p, at), s = Math.abs(dot(q, v)) < r * .17 && len(q) < r * .95 ? .25 : 1; return BRASS.map(c => c * s * rr(.92, 1)); }, .34);
}
const Z0 = -.078;   // (the timber frame's own plane)
// a post bent out of the upright: a straight timber from y0 to y1, moved by x(y), z(y); as thick across its way as a straight one
function bent(x, z, dx, dz, y0, y1, w, d, o) {
  const m = timber([0, y0, 0], [0, y1, 0], [1, 0, 0], w, d, o); for (let i = 0; i < F.count(m); i++) { const y = m.pos[3 * i + 1], sx = dx(y), nx = m.nrm[3 * i], nz = m.nrm[3 * i + 2], n = norm([nx, m.nrm[3 * i + 1] - sx * nx - dz * nz, nz]); m.pos[3 * i] = x(y) + m.pos[3 * i] * Math.sqrt(1 + sx * sx); m.pos[3 * i + 2] += z(y); m.nrm.set(n, 3 * i); }
  m.endAt = [[x(y0), y0, z(y0)], [x(y1), y1, z(y1)], [0, 1, 0]]; return m;
}
const peg = (at, id, r = .0046) => { const w = R() * TAU, m = F.loft({ rows: [0, .5, .85, 1], sides: 8, at: (t, a) => { const q = r * (t < .4 ? 1 : t < .7 ? .97 : t < .9 ? .72 : .001) * (1 + .05 * Math.sin(2 * a + w)), h = t < .4 ? -.002 : t < .7 ? .0012 : .0021; return [at[0] + q * Math.cos(a), at[1] + q * Math.sin(a), at[2] + h]; } }); return mark(m, id, 0, WOOD, () => { const v = .55; return [v, v * .95, v * .9]; }, .6); };
// ---- the frame: feet, sill, posts, lintel; it is put together from the floor up, a timber only once what it rests on stands
const POSTL = [-.948, -.742], W = .034, D = .046, XC = -.560, XF = .452, RIB = [{ x: xIn, z: -.082, d: .042 }, { x: xOut, z: .018, d: .042 }], dRib = y => -dsag(y);
{
  // feet: one under each rack, one under the combs, one under each rib; their ends cut to a slope
  for (const [x, g, z, l, s] of [[-.925, 0, -.03, .26, .02], [XC - .012, 0, .02, .27, .04], [XF - .03, 1, -.02, .25, .16], [.665, 1, .04, .26, .22]]) { const id = part([x, -.835, z], [0, 0, 1], 2 * l, g, s, s + .16), m = timber([x, -.835, z - l], [x, -.835, z + l], [1, 0, 0], .046, .055, { seg: .035, split: [2, 1], end: .004 }); for (let i = 0; i < F.count(m); i++) { const q = m.pos[3 * i + 2] - z, y = m.pos[3 * i + 1], e = clamp((Math.abs(q) - (l - .06)) / .06); if (y > -.8325) m.pos[3 * i + 1] -= .024 * e; else if (Math.abs(q) < l - .075) m.pos[3 * i + 1] += .007 * smooth(l - .075, l - .1, Math.abs(q)); } wood(m, id); parts[id][0] = x; parts[id][2] = z - l; }
  // the sill and the lintel, each two timbers scarfed together: the left ones stand with the left rack, the right ones come with the ribs
  for (const [y, a, b, g, s, e] of [[SILL, -.985, -.42, 0, .04, .16], [LINTEL, -.985, -.42, 0, .30, .42], [SILL, -.42, XF + .02, 1, .0, .18], [LINTEL, -.42, XF + .02, 1, .05, .34]]) wood(timber([a, y, Z0], [b, y, Z0], [0, 1, 0], .045, .052, { seg: .05, split: [1, 2] }), part([a, y, Z0], [1, 0, 0], b - a, g, s, e));
  for (const [x, s] of [[POSTL[0], .07], [POSTL[1], .10], [XC - .012, .13]]) { const comb = x > -.6, id = part([x, SILL + .02, Z0], [0, 1, 0], 1.55, 0, s, s + .19); wood(timber([x, SILL + .02, Z0], [x, LINTEL - .02, Z0], [1, 0, 0], comb ? .030 : W, comb ? .040 : D, { seg: .06, split: [1, 2] }), id); }
  // the two ribs, sawn from five pieces each and scarfed, as a wheel's rim is; at each joint two pegs
  RIB.forEach((r, k) => { const N = 5, y = j => mix(SILL + .018, LINTEL - .018, j / N), t = j => .16 + .10 * k + .055 * j, tone = rr(.92, 1.04);
    for (let j = 0; j < N; j++) { const a = [r.x(y(j)), y(j), r.z], b = [r.x(y(j + 1)), y(j + 1), r.z], id = part(a, sub(b, a), len(sub(b, a)), 1, t(j), t(j + 1)); wood(bent(r.x, () => r.z, dRib, 0, y(j), y(j + 1), W, r.d, { seg: .052, split: [1, 2], end: .0009, tone: tone * rr(.93, 1.07) }), id);
      if (j) for (const q of [-.013, .013]) { const yy = y(j) + q; peg([r.x(yy) + (q > 0 ? .006 : -.006), yy, r.z + r.d / 2], id, .0040); } } });
  // a cross piece at the ribs' feet and one at their heads ties the outer rib to the machine; two stretchers between the ribs
  for (const [y, s] of [[SILL + .001, .17], [LINTEL - .001, .54]]) { const a = [xIn(.767) - .045, y, -.094], b = [xOut(.767) + .062, y, .037]; wood(timber(a, b, [0, 1, 0], .0462, .046, { seg: .05, split: [1, 1], tone: .80 }), part(a, sub(b, a), len(sub(b, a)), 1, s, s + .10)); }
  for (const y of [-.40, .42]) { const a = [xIn(y), y, RIB[0].z], b = [xOut(y), y, RIB[1].z], id = part(a, sub(b, a), len(sub(b, a)), 1, .52, .60); wood(timber(a, b, [0, 1, 0], .022, .016, { seg: .06, ch: .0025 }), id); }
  // braces between post and beam
  for (const [x, y, sx, sy, s] of [[POSTL[1], LINTEL - .0225, 1, -1, .40], [POSTL[1], SILL + .0225, 1, 1, .24]]) { const a = [x - sx * .008, y + sy * .126, Z0 + .002], b = [x + sx * .126, y - sy * .008, Z0 + .002]; wood(timber(a, b, [0, 0, 1], .026, .019, { seg: .03, ch: .0025 }), part(a, sub(b, a), len(sub(b, a)), 0, s, s + .08)); }
  // every joint is held by two wooden pegs, their ends a little proud; on top the tenons come through the lintel, split by a wedge
  for (const [x, g] of [[POSTL[0], 0], [POSTL[1], 0], [XC - .012, 0], [xIn(.78), 1]]) {
    const id = part([x, 0, Z0 + .02], [0, 0, 1], .02, g, g ? .50 : .42, g ? .54 : .46); for (const [y, d] of [[SILL, 1], [LINTEL, 1]]) { peg([x - .0085, y + .006 * d, Z0 + .026], id); peg([x + .0085, y - .006 * d, Z0 + .026], id); }
    if (g) continue; const top = part([x, LINTEL + .0125, Z0], [0, 1, 0], .02, g, .45, .50); wood(timber([x, LINTEL + .0125, Z0], [x, LINTEL + .027, Z0], [1, 0, 0], .017, .032, { seg: .1, ch: .0012 }), top, [.72, .68, .62], .6); wood(timber([x, LINTEL + .0125, Z0], [x, LINTEL + .028, Z0], [1, 0, 0], .0030, .032, { seg: .1, ch: .0008 }), top, [1.3, 1.2, 1.05], .6);
  }
}
say(`${parts.length} parts of the frame`);
// ---- a shelf, a spindle, a cap for each spool
for (const s of spools) {
  const g = s.side, h = clamp((s.y + .76) / 1.52), at = g ? .40 + .26 * h : .15 + .20 * h, y = s.top - RUNG / 2, rib = g ? RIB[s.z > .05 ? 1 : 0] : null, tint = rr(0, 1) < .3 ? [.92, .86, .8] : [1, .97, .93]; let id;
  if (g) {   // (a bracket let into the rib, with a knee under it)
    const w = 1.72 * SP.R * s.s, zb = rib.z + .004; id = part([s.x, y, zb], [0, 0, 1], s.zb - zb, 1, at, at + .08);
    const m = timber([s.x, y, zb], [s.x, y, s.zb], [1, 0, 0], w, RUNG, { seg: .026, split: [3, 1], ch: .003 }); for (let i = 0; i < F.count(m); i++) { const q = m.pos[3 * i + 2] - (s.zb - .016); if (q > 0) m.pos[3 * i] = s.x + (m.pos[3 * i] - s.x) * (1 - .30 * (q / .016) ** 2); } wood(m, id, tint);
    const a = [s.x, y - RUNG / 2 - .032, rib.z + rib.d / 2 - .003], b = [s.x, y - RUNG / 2 + .001, rib.z + rib.d / 2 + .030]; if (s.y > -.70) wood(timber(a, b, [1, 0, 0], .013, .010, { seg: .05, ch: .002 }), id, [.94, .9, .85]);
    screw([s.x - w * .32, y, s.zb], [0, 0, 1], id, .0030);
  } else {
    const w = [POSTL[0] - .017, POSTL[1] + .017], zb = Z0 + D / 2 - .012; id = part([w[0], y, 0], [1, 0, 0], w[1] - w[0], 0, at, at + .10);
    wood(timber([w[0], y, (zb + s.zb) / 2], [w[1], y, (zb + s.zb) / 2], [0, 0, 1], s.zb - zb, RUNG, { seg: .024, split: [3, 1], ch: .003 }), id, tint); for (const x of [w[0] + .016, w[1] - .016]) screw([x, y, s.zb], [0, 0, 1], id, .0036);
  }
  // the spindle: steel, from below the shelf to above the flange, a felt washer under the spool, a turned brass cap that is unscrewed to change it
  const top = s.y + H2(s.s), sp = part([s.x, y - .014, s.z], [0, 1, 0], top + .016 - y + .014, g, at + .07, at + .13);
  mark(rod([s.x, y - .010, s.z], [s.x, top + .004, s.z], .0036, 8, { ring: [[0, 1], [top + .014 - y, 1]] }), sp, 1, METAL, STEEL, .3);
  mark(turned([s.x, y - .0112, s.z], [[0, 0], [.0070, .0004], [.0074, .0030], [.0060, .0040]], 9), sp, 1, METAL, IRON, .5);
  mark(turned([s.x, s.top, s.z], [[.0125 * s.s + .004, .0002], [.012 * s.s + .004, .0015], [.004, .0015]], 16), sp, 0, PLAIN, [.23, .06, .05], .95);
  mark(turned([s.x, top, s.z], [[.0105, 0], [.0115, .0014], [.0070, .0038], [.0066, .0056], [.0080, .0082], [.0072, .0114], [0, .0130]].map(q => [q[0] * (.75 + .25 * s.s), q[1] * (.8 + .2 * s.s)]), 16), sp, 1, METAL, BRASS, .36);
}
say(`${parts.length} parts with the shelves`);

// ====================================================================== the threads' order ==
// on a left spool the threads lie from top to bottom in the order of where they go, on a right one in the order of where they come from,
// so that no two of a group cross: every crossing in the fan is one name's threads parting
const genes = IEI.map((g, i) => ({ ...g, i }));
genes.sort((a, b) => a.l - b.l || right[b.c].y - right[a.c].y || a.c - b.c || a.i - b.i);
{ const seen = Array(NL).fill(0); for (const g of genes) g.kl = seen[g.l]++; right.forEach((s, c) => genes.filter(g => g.c === c).sort((a, b) => a.l - b.l || a.kl - b.kl).forEach((g, k) => { g.kr = k; })); }

// ---- the combs: one a name, each on an arm of its own length, the top one farthest forward: threads that run down pass in front of those that run up
const DENT = .0045, TD = norm([.5, 0, .866]), combs = left.map((s, l) => { const h = clamp((s.y - left[8].y) / (left[0].y - left[8].y)), z = mix(.0, .27, h); return { l, n: s.n, y: s.y, z, h: s.n * DENT + .020, at: .30 + .14 * h }; });
const dentAt = (l, k) => { const c = combs[l], o = .047 + (k % 2 ? .006 : -.006) + rr(-.0015, .0015); return [XC + TD[0] * o, c.y + ((c.n - 1) / 2 - k) * DENT, c.z + TD[2] * o]; };
for (const c of combs) {
  const id = part([XC, c.y, Z0 + .015], [0, 0, 1], c.z - Z0 + .1, 0, c.at, c.at + .12), back = mul(TD, -.012), B = add([XC, c.y, c.z], back);
  mark(turned([XC - .006, c.y, Z0 + .016], [[.0135, 0], [.0140, .0030], [.0125, .0050], [.0085, .0062], [.0080, .012], [.0100, .016], [.0080, .020], [.0072, .030], ...[.3, .7].map(t => [.0078, mix(.03, c.z - Z0 - .02, t)]), [.0072, c.z - Z0 - .016]].filter(q => q[1] <= c.z - Z0 - .015), 11, [0, 0, 1]), id, 0, WOOD, () => { const v = .95 * rr(.97, 1.03); return [v, v * .95, v * .88]; }, .42);
  wood(timber(mad(B, [0, 1, 0], -c.h / 2), mad(B, [0, 1, 0], c.h / 2), cross([0, 1, 0], TD), .020, .020, { seg: .05, ch: .0035 }), id, [1.12, 1.02, .86], .42);
  mark(turned(mad(B, cross([0, 1, 0], TD), .0098), [[.0048, 0], [.0062, .0010], [.0060, .0042], [.0030, .0050], [0, .0050]], 10, cross([0, 1, 0], TD)), id, 1, METAL, BRASS, .36);
  const N = Math.ceil(c.n / 2) + 1, y0 = c.y + (N - 1) * DENT + (c.n % 2 ? DENT / 2 : 0);
  for (let i = 0; i < N; i++) { const y = y0 - 2 * i * DENT, a = add([XC, y, c.z], mul(TD, -.004)), b = add([XC, y + .0006 * (R() - .5), c.z], mul(TD, .068)), L = .072; mark(rod(a, b, .0011, 4, { ring: [[0, 1], [L * .8, 1], [L * .97, .55], [L, .15]] }), id, 1, METAL, BRASS.map(v => v * rr(.88, 1.04)), .40); }
}
// ---- the harness: 19 small frames between a bent back piece and a bent brass rail, one before each spool; in it a heddle a thread, each on
// a wire of its own, its eye at its thread's height
const bays = right.map((s, c) => { const y = s.y, h = s.z > .05 ? .046 : .029, n = s.n, p = Math.min(.0050, 1.80 * h / n); return { c, y, h, n, p, z: zEye(y) }; });
const eyeAt = (c, k) => { const b = bays[c], y = b.y + ((b.n - 1) / 2 - k) * b.p; return [xEye(y), y, b.z + ((k * 2) % 5 - 2) * .0125 + (Math.floor(k / 5) - (b.n - 1) / 10) * .0024]; };
{
  const zB = -.088, zF = .066, N = 5, Y = j => mix(-.752, .764, j / N), dz = (zEye(1) - zEye(-1)) / 1.56, t = j => .34 + .045 * j;
  for (let j = 0; j < N; j++) { const a = [xEye(Y(j)), Y(j), zEye(Y(j)) + zB], b = [xEye(Y(j + 1)), Y(j + 1), zEye(Y(j + 1)) + zB], id = part(a, sub(b, a), len(sub(b, a)), 1, t(j), t(j + 1)); wood(bent(xEye, y => zEye(y) + zB, y => -.85 * dsag(y), dz, Y(j), Y(j + 1), .017, .021, { seg: .06, ch: .0025, end: .0008 }), id, [1.14, 1.03, .86], .42);
    mark(F.loft({ rows: 6, sides: 6, at: (q, w) => { const y = mix(Y(j), Y(j + 1), q); return [xEye(y) + .0026 * Math.cos(w), y, zEye(y) + zF + .0026 * Math.sin(w)]; } }), id, 1, METAL, BRASS, .34); }
  for (const [y, s, sg] of [[-.752, .28, -1], [.764, .56, 1]]) { const x = xEye(y), za = Math.min(Z0, zEye(y) + zB) - .024, zb = zEye(y) + zF + .016, yy = y + sg * .002; wood(timber([x, yy, za], [x, yy, zb], [1, 0, 0], .026, .022, { seg: .05 }), part([x, yy, za], [0, 0, 1], zb - za, 1, s, s + .10), [1, .96, .9]); }
  for (const b of bays) { const id = part([0, b.y, b.z + zB], [0, 0, 1], zF - zB, 1, .52 + .14 * clamp((b.y + .75) / 1.5), .58 + .14 * clamp((b.y + .75) / 1.5)); for (const q of [-1, 1]) { const y = b.y + q * b.h, x = xEye(y), z = zEye(y); mark(rod([x, y, z + zB], [x, y, z + zF + .004], .0014, 5, { ring: [[0, 1], [zF - zB + .004, 1]] }), id, 1, METAL, BRASS, .36); } }
}
say(`${parts.length} parts, ${list.reduce((s, m) => s + F.tris(m), 0)} triangles`); { const by = {}; for (const m of list) { const k = [['wood', 'metal', 'plain'][m.kind[2]], F.tris(m)].join(' '); by[k] = (by[k] || 0) + F.tris(m); } console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 16).map(e => e.join(': ')).join('  ')); }

// ====================================================================== copies ==
// a wooden spool of size 1, upright, its middle at 0: a turned barrel, two flanges with rolled edges. thick: 1 where its rim is painted
const spool = (() => {
  const h = SP.h / 2, RF = SP.R, r = SP.r, f = SP.f, prof = [];   // (from the bottom's middle, over the rim, up the barrel, and the same above)
  const flange = [[.0060, -f], [RF * .6, -f - .0005], [RF - .0042, -f], [RF - .0009, -f + .0022], [RF, -f * .5], [RF - .0009, -.0022], [RF - .0042, 0], [r + .0045, .0006], [r, .0050]];
  for (const [x, y] of flange) prof.push([x, y - h]);  for (const [x, y] of flange.slice().reverse()) prof.push([x, h - y]);
  const m = F.lathe(prof, 30, { uv: true }), n = F.count(m); m.uv = new Float32Array(2 * n); m.thick = new Float32Array(n); m.thickMax = 1; m.kind = new Uint8Array(4 * n);
  for (let i = 0; i < n; i++) { const [x, y, z] = F.at(m.pos, i), q = Math.hypot(x, z), on = Math.abs(y) < h && q < r + .0046, a = Math.atan2(x, z) / TAU + .5, v = 1 + .10 * F.fbm(noise, x * 30, y * 30 + 9, z * 30, 3); m.uv.set(on ? [(y / TX * 1.5 + .5) / 4, (a * .42 + .3) / 4] : [(x / TX * 1.6 + .9 + (y > 0 ? .37 : 0)) / 4, (z / TV + .5 + (y > 0 ? .41 : 0) + .6 * y / TV) / 4], 2 * i); m.thick[i] = smooth(RF - .0075, RF - .0040, q); m.col.set([v, v, v], 3 * i); m.rough[i] = .46; }
  F.light(m, { reach: .06, rays: RAYS }); return m;
})();
// the thread wound on: a drum of radius 1 from -1 to 1 with rounded shoulders and two ends (seen where the barrel is not wound over all its
// length); the set gives it its radius and its height
const wound = F.lathe([[.30, -1, .5], [.88, -1, .55], [.965, -.975, .62], [.995, -.92, .74], [1, -.70, .90], [1, -.32, 1], [1, .32, 1], [1, .70, .90], [.995, .92, .74], [.965, .975, .62], [.88, 1, .55], [.30, 1, .5]], 32, { uv: true }); { const n = F.count(wound); for (let i = 0; i < n; i++) { wound.uv[2 * i] = clamp(wound.uv[2 * i]); wound.uv[2 * i + 1] = clamp(.5 + .5 * wound.pos[3 * i + 1]); wound.col.set([1, 1, 1], 3 * i); wound.rough[i] = .5; wound.sun[i] = 1; } }
// a heddle's eye: a long brass loop, its wire twisted above and below; the thread goes through along x
const eye = (() => { const m = F.loft({ rows: 9, sides: 3, closed: true, at: (t, s) => { const w = t * TAU, c = [0, .0052 * Math.cos(w), .0027 * Math.sin(w)], n = norm([0, Math.cos(w) / .0052, Math.sin(w) / .0027]); return add(c, add(mul(n, .0008 * Math.cos(s)), [.0008 * Math.sin(s), 0, 0])); } }); const tw = [-1, 1].map(s => F.loft({ rows: 1, sides: 3, at: (t, w) => { const y = s * (.0050 + .0075 * t), q = .0011 * (1 - .45 * t); return [q * Math.cos(w), y, q * Math.sin(w)]; } })), o = F.merge([m, ...tw]); for (let i = 0; i < F.count(o); i++) { o.col.set(BRASS, 3 * i); o.rough[i] = .34; } return o; })();

// ====================================================================== the light ==
const place = s => { const m = F.clone(spool); for (let i = 0; i < m.pos.length; i += 3) { m.pos[i] = m.pos[i] * s.s + s.x; m.pos[i + 1] = m.pos[i + 1] * s.s + s.y; m.pos[i + 2] = m.pos[i + 2] * s.s + s.z; } return m; };
const drum = s => { const m = F.clone(wound); for (let i = 0; i < m.pos.length; i += 3) { m.pos[i] = m.pos[i] * s.r + s.x; m.pos[i + 1] = m.pos[i + 1] * SP.h / 2 * s.s * s.hf + s.y; m.pos[i + 2] = m.pos[i + 2] * s.r + s.z; } return m; };
const side = g => F.merge(list.filter(m => (parts[m.id][3] > 3.5 ? 1 : 0) === g)), frameL = side(0), frameR = side(1), stand = spools.flatMap(s => [place(s), drum(s)]), tree = F.bvh([frameL, frameR, ...stand]), solo = F.bvh([frameL, frameR]);
for (const m of [frameL, frameR]) F.light(m, { bvh: tree, reach: .11, rays: RAYS, sun: KEY, spread: 7, ground: FLOOR });
// (thick: how much of the fan's own light falls here: the web of threads between combs and harness as a sheet of small lamps)
{ const lamps = []; for (let i = 0; i < 14; i++) for (let j = 0; j < 12; j++) { const v = (j + .5) / 12, y = mix(-.70, .70, v), u = (i + .5) / 14; lamps.push([mix(XC + .08, xEye(y) - .04, u), y, mix(mix(.04, .30, v), zEye(y), u)]); }
  for (const m of [frameL, frameR]) { const n = F.count(m); m.thick = new Float32Array(n); for (let i = 0; i < n; i++) { const p = F.at(m.pos, i), N = F.at(m.nrm, i); let s = 0; for (const l of lamps) { const d = sub(l, p), q = len(d), c = dot(d, N) / q; if (c > 0) s += c / (.012 + q * q); } m.thick[i] = Math.min(1, s / lamps.length / 7); } m.thickMax = 1; } }
say('the light on the frame');
for (const s of spools) {   // (how much of the key and of the room reaches each spool, a quarter round at a time: front left, front right, back)
  const look = (a, y) => { const N = norm([Math.sin(a), 0, Math.cos(a)]), p = [s.x + N[0] * (s.r + .004), s.y + y * SP.h * s.s * s.hf, s.z + N[2] * (s.r + .004)], [X, Y] = F.onb(N); let o = 0, n = 0; for (let i = 0; i < 160; i++) { const q = Math.sqrt((i + .5) / 160), w = i * F.GOLDEN, d = add(add(mul(X, q * Math.cos(w)), mul(Y, q * Math.sin(w))), mul(N, Math.sqrt(1 - q * q))), t = tree.ray(...p, ...d, .3, false); o += t < .3 ? t / .3 : 1; n++; } let v = 0; for (let i = 0; i < 40; i++) { const q = .12 * Math.sqrt((i + .5) / 40), w = i * F.GOLDEN, [A, B] = F.onb(KEY); v += tree.hit(p, norm(add(KEY, add(mul(A, q * Math.cos(w)), mul(B, q * Math.sin(w))))), 9) ? 0 : 1; } return [o / n, v / 40]; };
  s.sh = [.38, 0, -.38].map(y => { const a = [-1.1, -.5, 0, .5].map(w => look(w, y)); return [a.reduce((t, q) => t + q[0], 0) / 4, a.reduce((t, q) => t + q[1], 0) / 4].map(v => +v.toFixed(3)); });
}
say('the spools: ' + spools.map(s => s.sh.map(q => q[1].toFixed(2)).join('/')).join(' '));
const FLOORS = [F.bvh([frameL, ...stand.slice(0, 2 * NL)]), tree];
const FX0 = -1.7, FX1 = 1.7, FZ0 = -1.15, FZ1 = 1.15, FW = draft ? 128 : 256, FH = draft ? 96 : 176, shade = new Uint8Array(4 * FW * FH);
FLOORS.forEach((tree, q0) => { const rays = draft ? 32 : 80, r = F.rng(3), [A, B] = F.onb(KEY); let o = new Float32Array(FW * FH), v = new Float32Array(FW * FH);
  for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const x = mix(FX0, FX1, (i + .5) / FW), z = mix(FZ0, FZ1, (j + .5) / FH); let s = 0, q = 0; const w0 = r() * TAU; for (let k = 0; k < rays; k++) { const e = Math.sqrt((k + .5) / rays), w = w0 + k * F.GOLDEN, t = tree.ray(x, FLOOR + .0008, z, e * Math.cos(w), Math.sqrt(1 - e * e), e * Math.sin(w), .5, false); s += t < .5 ? (t / .5) ** 2 : 1; } for (let k = 0; k < 20; k++) { const e = .16 * Math.sqrt((k + .5) / 20), w = w0 + k * F.GOLDEN; if (!tree.hit([x, FLOOR + .0008, z], norm(add(KEY, add(mul(A, e * Math.cos(w)), mul(B, e * Math.sin(w))))), 9)) q++; } o[j * FW + i] = s / rays; v[j * FW + i] = q / 20; }
  const soft = a => { const b = new Float32Array(a.length); for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { let s = 0, n = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const y = clamp(j + q, 0, FH - 1), x = clamp(i + p, 0, FW - 1), w = (2 - Math.abs(p)) * (2 - Math.abs(q)); s += w * a[y * FW + x]; n += w; } b[j * FW + i] = s / n; } return b; }; o = soft(o); v = soft(soft(v)); for (let i = 0; i < FW * FH; i++) { shade[4 * i + 2 * q0] = Math.round(255 * o[i]); shade[4 * i + 2 * q0 + 1] = Math.round(255 * v[i]); } });
say('the shade on the floor');

// ====================================================================== the threads ==
// each a list of points: where it is, how far along, how it sags, how it follows the spool's fullness (a direction, 1 at the spool), how much
// of it is light, how thick it is. It comes out of the winding, lies on it for a while, leaves it on a tangent, and goes into the other
// winding the same way: no end of a thread is ever seen
const slot = (s, k) => s.y + SP.h * s.s * s.hf * (.5 - .045 - .91 * (k + .5) / s.n), TH = [];
const HUG = 5, OUTA = 4, FAN = 14, INB = 6, NP = HUG + OUTA + FAN + INB + HUG, RIBBON = {};
for (const g of genes) {
  const A = left[g.l], B = right[g.c], ya = slot(A, g.kl), yb = slot(B, g.kr), C = dentAt(g.l, g.kl), E = eyeAt(g.c, g.kr); g.E = E;
  // (where a line from q touches the winding of s on its front: straight up to there, then round with it)
  const touch = (s, q) => { const x = q[0] - s.x, z = q[2] - s.z, d = Math.hypot(x, z), a = Math.atan2(z, x), b = Math.acos(clamp((s.r + RT * .35) / d, -1, 1)); const w = Math.sin(a + b) > Math.sin(a - b) ? a + b : a - b; return w < -Math.PI / 2 ? w + TAU : w > 1.5 * Math.PI ? w - TAU : w; };
  const angA = touch(A, C), angB = touch(B, E), P = [], put = (p, o = {}) => P.push({ p, sag: 0, w: 0, dx: 0, dz: 0, glow: 0, wide: 1, ...o }), lie = v => .35 - 1.75 * v * v;   // (lie: how high over the winding, in half threads)
  const hug = (s, a, y, v) => { const r = s.r + RT * lie(v); put([s.x + r * Math.cos(a), y, s.z + r * Math.sin(a)], { w: 1, dx: Math.cos(a), dz: Math.sin(a), wide: 1 - .3 * v }); };
  const far = [rr(.55, 1.45), rr(.55, 1.45)];   // (how far round it lies on the winding, each its own: they do not all rise from it in one line)
  for (let i = 0; i < HUG; i++) { const v = 1 - i / HUG; hug(A, angA + far[0] * v, ya - .0016 * v, v); }
  const a0 = [A.x + (A.r + RT * .35) * Math.cos(angA), ya, A.z + (A.r + RT * .35) * Math.sin(angA)], span = (a, b, n, sag, glow, o = {}) => { for (let i = 0; i < n; i++) { const v = i / n, w = 4 * v * (1 - v); put(mad(F.mix3(a, b, v), o.bow || [0, 0, 0], w), { sag: -sag * w, w: o.w ? mix(o.w[0], o.w[1], v) : 0, dx: Math.cos(o.a || 0), dz: Math.sin(o.a || 0), glow: glow(v) }); } };
  const rib = RIBBON[g.l * 32 + g.c] ||= { sag: .005 + .022 * R() ** 1.3, z: rr(-.016, .016) }, low = rib.sag + rr(-.0022, .0022) + (R() < .07 ? rr(.006, .016) : 0);   // (threads that go the same way hang alike; one in fifteen hangs looser)
  span(a0, C, OUTA, .001 + .003 * R(), v => .05 * v, { w: [1, 0], a: angA });
  span(C, E, FAN, low, v => .05 + .95 * smooth(.0, .32, v) * (1 - smooth(.70, 1, v)), { bow: [0, 0, rib.z + rr(-.004, .004)] });
  const b0 = [B.x + (B.r + RT * .35) * Math.cos(angB), yb, B.z + (B.r + RT * .35) * Math.sin(angB)]; span(E, b0, INB, .001 + .002 * R(), v => .05 * (1 - v), { w: [0, 1], a: angB });
  for (let i = 0; i < HUG; i++) { const v = i / (HUG - 1); hug(B, angB - far[1] * v, yb - .0016 * v, v); }
  let s = 0; P.forEach((q, i) => { if (i) s += len(sub(q.p, P[i - 1].p)); q.s = s; }); g.len = s; g.sC = P[HUG + OUTA].s; g.sE = P[HUG + OUTA + FAN].s; TH.push(P);
}
if (TH.some(P => P.length !== NP)) throw new Error('threads of unlike length');
say(`${TH.length} threads of ${NP} points, ${genes.reduce((s, g) => s + g.len, 0).toFixed(0)} units long in all, from ${Math.min(...genes.map(g => g.len)).toFixed(2)} to ${Math.max(...genes.map(g => g.len)).toFixed(2)}`);
// does a thread run through wood, brass, or a spool that is not its own? (its own two are left out near its ends)
{ if (!(solo.ray(-1.2, .3, Z0, 1, 0, 0, 2.4, false) < 2.4)) throw new Error('the test for collisions sees nothing'); const hits = {}, own = spools.map(s => F.bvh([place(s), drum(s)])); let near = 0;
  genes.forEach((g, i) => { const P = TH[i].map(q => add(q.p, [0, q.sag, 0])); for (let j = HUG; j < NP - HUG; j++) { const a = P[j], d = sub(P[j + 1], a), L = len(d), u = mul(d, 1 / L); if (solo.ray(...a, ...u, L, false) < L) { hits[`frame at piece ${j}`] = (hits[`frame at piece ${j}`] || 0) + 1; } spools.forEach((s, k) => { if (k === g.l || k === NL + g.c) return; if (own[k].ray(...a, ...u, L, false) < L) { const n = `${s.side ? 'right' : 'left'} ${s.k} by ${g.c}`; hits[n] = (hits[n] || 0) + 1; } }); } });
  say('threads through something: ' + (Object.keys(hits).length ? JSON.stringify(hits) : 'none')); }
// a loose end here and there: it comes from under the winding, hangs over the rim clear of the shelf, and ends in a knot and four frayed
// strands; and a few fibres that stand off the windings. Ways like the others, their own last rows
const TAILS = [[2, 20, .060, .80], [6, 6, .046, -.55], [NL + SLOTS[10], 13, .050, -.62]], ends = [], extra = (k, l, P, fine) => { let s = 0; const Q = P.map((q, i) => { if (i) s += len(sub(q.p, P[i - 1].p)); return { sag: 0, w: 0, dx: 0, dz: 0, glow: 0, ...q, s }; }); TH.push(Q); ends.push([k, l, +s.toFixed(4)]); };
const along = (pts, n) => { const c = F.curve(pts); return Array.from({ length: n }, (_, i) => c.at(c.length * i / (n - 1))); };
TAILS.forEach(([k, row, long, a0], q) => {
  const s = spools[k], G = genes.filter(g => (s.side ? g.c : g.l) === s.k), nth = Math.min(row, G.length - 1), g = G[nth], y0 = s.side ? slot(s, nth) : s.y - SP.h * s.s * .16, yf = s.y - SP.h / 2 * s.s, R1 = SP.R * s.s + RT * 1.2, yb = yf - SP.f * s.s, w = q * 1.7, at = (r, y, a) => [s.x + r * Math.sin(a), y, s.z + r * Math.cos(a)];
  const pts = [at(s.r - RT, y0, a0 - .5), at(s.r + RT, y0 - .008, a0 - .22), at(s.r + RT * 1.4, mix(y0, yf, .6), a0 - .05), at(mix(s.r, R1, .5), yf + .0045, a0), at(R1 - .002, yf + RT, a0 + .02), at(R1 + .001, yf - .004, a0 + .02), at(R1 + .003, yb - .004, a0 + .03)];
  for (let i = 1; i <= 5; i++) { const t = i / 5; pts.push(add(at(R1 + .003, yb - .004 - long * t, a0 + .03), [.0035 * t * Math.sin(w + 3 * t), 0, .003 * t * t + .002 * Math.sin(w * 2 + 3 * t) * t])); }
  const P = along(pts, NP), knot = NP - 3; extra(k, g.l, P.map((p, i) => ({ p, wide: i === knot ? 1.7 : i === knot + 1 ? 1.5 : i > knot + 1 ? .7 : .9 })));
  const e = P[NP - 1], d = norm(sub(e, P[NP - 3])); for (let f = 0; f < 4; f++) { const v = norm(add(d, [.55 * Math.sin(f * 2.2 + w), .1, .55 * Math.cos(f * 2.2 + w)])), m = mad(e, v, .006), l = mad(m, norm(add(v, [0, -.7, 0])), .005 + .004 * R()); extra(k, g.l, along([mad(e, d, -.002), m, l], NP).map((p, i) => ({ p, wide: .42 - .2 * i / NP }))); }
});
for (let i = 0; i < 14; i++) { const k = i < 7 ? [0, 1, 2, 4, 5, 6, 8][i] : NL + SLOTS[(i - 7) * 2 + 2], s = spools[k], G = genes.filter(g => (s.side ? g.c : g.l) === s.k), j = Math.floor(R() * G.length), a = rr(-1.3, 1.3), y = slot(s, j), L = rr(.007, .015), at = (r, da, dy) => [s.x + (s.r + r) * Math.sin(a + da / s.r), y + dy, s.z + (s.r + r) * Math.cos(a + da / s.r)]; extra(k, G[j].l, along([at(-.001, 0, 0), at(L * .22, L * .3, rr(-.3, .5) * L * .4), at(L * .30, L * .7, rr(-.6, .6) * L * .5), at(L * rr(.1, .4), L, rr(-.8, .5) * L)], NP).map((p, i) => ({ p, wide: .13 }))); }
const thPos = new Float32Array(TH.flatMap(P => P.flatMap(q => q.p))), thMore = new Float32Array(TH.flatMap(P => P.flatMap(q => [q.s, q.sag, q.w * q.dx, q.w * q.dz]))), thGlow = Uint8Array.from(TH.flatMap(P => P.map(q => Math.round(255 * q.glow)))), thWide = Uint8Array.from(TH.flatMap(P => P.map(q => Math.round(100 * q.wide))));

// ====================================================================== pictures ==
// oiled wood, flat sawn: growth lines that run along u, wander, and part round a knot; pores; flecks. Repeats both ways. Kept as square roots of linear light
const PW = 1024, PH = 512, wood8 = (() => {
  const h2 = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
  const vn = (u, v, px, py, s) => { const x = u * px, y = v * py, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), w = (p, q) => h2(((i + p) % px + px) % px, ((j + q) % py + py) % py, s); return mix(mix(w(0, 0), w(1, 0), f), mix(w(0, 1), w(1, 1), f), g); };
  const knots = [[.21, .30, .055], [.70, .78, .040], [.88, .18, .028]], out = Buffer.alloc(3 * PW * PH), light = lin('#b07c4c'), dark = lin('#6b4022'), deep = lin('#3a1f10');
  const seams = Array.from({ length: 27 }, (_, i) => (i + .5 + .55 * (h2(i, 5, 9) - .5)) / 27);
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const u = x / PW, v = y / PH; let q = v + .050 * (vn(u, v, 2, 2, 1) - .5) + .020 * (vn(u, v, 5, 4, 2) - .5) + .004 * (vn(u, v, 24, 16, 3) - .5), core = 0;
    for (const [ku, kv, kr] of knots) { let du = u - ku, dv = v - kv; du -= Math.round(du); dv -= Math.round(dv); const e = Math.hypot(du * 4 / 2.6, dv); q += .9 * kr * Math.sign(dv) * Math.exp(-((e / kr) ** 2) * .55) * (1 - Math.exp(-Math.abs(dv) / (.35 * kr))); core = Math.max(core, 1 - smooth(.10 * kr, .42 * kr, e)); }
    q -= Math.floor(q); let lo = 0; while (lo < 27 && seams[lo] < q) lo++; const a = seams[(lo + 26) % 27] - (lo === 0 ? 1 : 0), b = seams[lo % 27] + (lo === 27 ? 1 : 0), t = (q - a) / (b - a), str = .45 + .55 * h2(lo % 27, 2, 4);   // (early wood pale, late wood dark, then a sharp step back)
    const late = Math.pow(t, 2.6) * (1 - smooth(.94, 1, t)), fibre = vn(u, v, 40, 256, 5) * .6 + vn(u, v, 90, 512, 6) * .4, tone = vn(u, v, 3, 3, 8) * .5 + vn(u, v, 7, 20, 7) * .5;
    const pu = u * 150, pv = v * 256, pi = Math.floor(pu + 40 * h2(0, Math.floor(pv), 11)), pl = pu - pi, ph = h2(pi % 150, Math.floor(pv), 13), pore = h2(pi % 150, Math.floor(pv), 12) > .915 - .08 * late ? (1 - Math.abs(2 * (pv - Math.floor(pv)) - 1)) * smooth(0, .12, pl) * (1 - smooth(.25 + .6 * ph, .45 + .6 * ph, pl)) * (.4 + .6 * ph) : 0;
    const k = clamp(.74 * late * str + .18 * (1 - fibre) + .34 * (tone - .32)); let c = [0, 1, 2].map(i => mix(light[i], dark[i], k) * (.90 + .20 * fibre)); c = c.map((e, i) => mix(e, deep[i], clamp(.50 * pore + .85 * core)));
    for (let i = 0; i < 3; i++) out[3 * (y * PW + x) + i] = Math.round(255 * Math.sqrt(clamp(c[i])));
  }
  return out;
})();
const tmp = fs.mkdtempSync(path.join(process.env.FUTURE_WORK || os.tmpdir(), 'loom-')), raw = path.join(tmp, 'wood.ppm'), webp = path.join(tmp, 'wood.webp'); fs.writeFileSync(raw, Buffer.concat([Buffer.from(`P6\n${PW} ${PH}\n255\n`), wood8])); execFileSync('convert', [raw, '-define', 'webp:lossless=true', webp]);
say('the wood');
// thread wound side by side: YT turns to the tile, each two plies twisted, lying on its neighbours; r, g: the slope, b: the height, a: a turn's own tone
const YN = 256, YT = 12, yarn = new Uint8Array(4 * YN * YN);
{ const H = new Float32Array(YN * YN), jig = Array.from({ length: YT }, () => [R(), .06 * (R() - .5), .8 + .2 * R(), .5 + .5 * (R() - .5)]), PL = 11;   // (PL: the plies' lobes along the tile)
  for (let y = 0; y < YN; y++) for (let x = 0; x < YN; x++) {
    let best = -1, id = 0; const u = x / YN, v = y / YN * YT;
    for (let k = Math.floor(v) - 1; k <= Math.floor(v) + 1; k++) { const j = jig[(k % YT + YT) % YT], d = v - (k + .5 + j[1] * Math.sin(TAU * (u + j[0]))); for (const s of [0, .5]) { const f = u * PL + j[0] * 7 + s, a = TAU * f, c = .20 * Math.sin(a), e = (d - c) / .36, up = Math.cos(a) * .30; if (Math.abs(e) < 1) { const z = (Math.sqrt(1 - e * e) * .75 + up) * j[2]; if (z > best) { best = z; id = (k % YT + YT) % YT; } } } }
    H[y * YN + x] = Math.max(best, -.2) + .05 * noise(x * .5, y * .5, 3); yarn[4 * (y * YN + x) + 3] = Math.round(255 * jig[id][3]);
  }
  const at = (x, y) => H[((y + YN) % YN) * YN + (x + YN) % YN]; let lo = 9, hi = -9; for (const v of H) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let y = 0; y < YN; y++) for (let x = 0; x < YN; x++) { const i = 4 * (y * YN + x), gx = (at(x + 1, y) - at(x - 1, y)) * 2.2, gy = (at(x, y + 1) - at(x, y - 1)) * 2.2; yarn[i] = Math.round(127.5 + 127.5 * clamp(gx, -1, 1)); yarn[i + 1] = Math.round(127.5 + 127.5 * clamp(gy, -1, 1)); yarn[i + 2] = Math.round(255 * (at(x, y) - lo) / (hi - lo)); } }

// ====================================================================== the file ==
for (const m of [frameL, frameR, spool, wound, eye]) { m.kinds = m === frameL || m === frameR; if (!m.ao) m.ao = new Float32Array(F.count(m)).fill(1); }
write('loom', {
  meshes: { frameL, frameR, spool, wound, eye }, images: { wood: fs.readFileSync(webp) },
  arrays: { thPos, thMore, thGlow, thWide, yarn, shade, parts: Float32Array.from(parts.flatMap(p => p.slice(0, 8).concat(p[8]))) },
  meta: { floor: FLOOR, spool: SP, kb: KB, points: NP, fan: [HUG + OUTA, HUG + OUTA + FAN], yarnTurns: YT, shade: [FW, FH, FX0, FX1, FZ0, FZ1], rt: RT, tails: ends, xc: XC,
    spools: spools.map(s => ({ x: +s.x.toFixed(4), y: +s.y.toFixed(4), z: +s.z.toFixed(4), s: s.s, n: s.n, side: s.side, k: s.k, r: +s.r.toFixed(5), hf: s.hf, turn: +s.turn.toFixed(3), sh: s.sh })),
    bays: bays.map(b => [+(b.y - b.h).toFixed(4), +(b.y + b.h).toFixed(4)]),
    genes: genes.map(g => [g.s, g.l, g.c, g.kl, g.kr, +g.len.toFixed(4), +g.sC.toFixed(4), +g.sE.toFixed(4), ...g.E.map(v => +v.toFixed(4))]) },
});
say('done');
