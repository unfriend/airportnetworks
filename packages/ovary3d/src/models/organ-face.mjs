// The cut face of the ovary, as one mesh that ages: every follicle, scar, vessel and the yellow body is a feature with a middle, an
// outline and a size s, 0 to 1 (its share of the size it has here), which the set reads from the age. The stroma round it belongs to
// it out to REACH and is pushed aside, its area kept; its picture is glued to where the tissue lies when nothing pushes, so it closes
// over a follicle that goes. usage: node organ-face.mjs   -> data/organ.bin (with what organ-paint.mjs paints)
//   each point:  position, aN, aCol (a: rough), aBake (open, sun, thin)   as every model
//   aFe   u8 x 4   its feature; what it is lit with (0 follicles 1 yellow body 2 scars 3 vessels 4 cysts 5 stroma); how red the theca makes it; how wet
//   aRe   u16 x 2  the feature's radius and reach at its angle, for the stroma (reach 0: a part of the feature itself, which only grows and shrinks), of 0.65
//   aAge  s8 x 4   where it goes with age, of 0.16
import fs from 'node:fs';
import { F, KEY, write } from './lib.mjs';
import { FEATS, KIND, edge, reach, dish, rimAt, inside, ageShift, delaunay, radius, hyp } from './organ-plan.mjs';
import { RIPE, CROWN } from './organ.mjs';
import { PIC, uvStroma, paintFace, jpg, LUT, FLAT } from './organ-paint.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, mix3, TAU, lin } = F;
const r = rng(12), n1 = noise3(61), n2 = noise3(62), n3 = noise3(63);
const C = { marrow: lin('#d9977f'), cream: lin('#ecccaa'), cortex: lin('#d8a48e'), gray: lin('#c9b3a6'), skin: lin('#dccbc3'), blush: lin('#c08070'), theca: lin('#a8483f'), thecaX: lin('#cf9a86'), memb: lin('#f0dfcf'), gran: lin('#eac79f'), granD: lin('#d7a87a'), wall: lin('#d9a978'), egg: lin('#f4deb4'), eggD: lin('#dcae74'), zona: lin('#fbf3e2'),
  gold: lin('#eba030'), goldD: lin('#d9761f'), core: lin('#c9a184'), clot: lin('#5a1612'), scar: lin('#e9d9c5'), scarD: lin('#d9bda4'), art: lin('#dc9c8b'), artI: lin('#c8584c'), vein: lin('#c09690'), veinI: lin('#94454a'), blood: lin('#7e1a1a'), cyst: lin('#cfc2b4'), gray2: lin('#b8a294') };
// ---- the mesh as it grows: points with their own numbers
const M = { pos: [], nrm: [], col: [], rough: [], ao: [], thick: [], uv: [], fe: [], re: [], idx: [] };
const add = (p, c, rough, uv, fe, re, thick = 0) => { const i = M.pos.length / 3; M.pos.push(...p); M.col.push(...c); M.rough.push(rough); M.uv.push(...uv); M.fe.push(...fe); M.re.push(...re); M.thick.push(thick); return i; };
const uvIn = (box, w, h, u, v) => [(box[0] + 1 + (w - 2) * clamp(u)) / PIC.w, (box[1] + 1 + (h - 2) * clamp(v)) / PIC.h];
const base = f => dish(f.x, f.y);
const col3 = (x, y) => {   // the stroma's own colour: no hard border between cortex and marrow, blotched at three sizes
  const e = inside(x, y), a = fbm(n1, 2.2 * x, 2.2 * y, 1, 3), b = fbm(n2, 7 * x, 7 * y, 2, 3), g = fbm(n3, 3.4 * x + 4, 3.4 * y, 3, 3), top = smooth(.15, .5, y) * smooth(.5, .1, Math.abs(x));
  const k = smooth(.50, .86, e + .16 * a + .05 * b); let c = mix3(mix3(C.marrow, C.cream, smooth(-.3, .45, a + .4 * b)), mix3(C.cortex, C.cream, .28 + .5 * b), k * .85);
  c = mix3(c, C.gray, .75 * smooth(.02, .5, g)); c = mix3(c, C.blush, .55 * smooth(.05, .55, fbm(n2, 3 * x, 3 * y, 9, 3)) * (1 - .6 * k) + .35 * top); c = mix3(c, C.skin, .85 * smooth(.955, .985, e + .008 * b)); return c;
};

// ---- 1. the stroma's points: round every feature close rings, elsewhere wide apart
const P = [], own = [], hold = [];   // (place; which feature's edge ring it is on, or -1)
const H = .0062, cell = new Map(), ck = (x, y) => Math.floor(x / .02) * 4096 + Math.floor(y / .02);
const near = (x, y, d) => { const n = Math.ceil(d / .02), i = Math.floor(x / .02), j = Math.floor(y / .02); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const q of cell.get((i + a) * 4096 + j + b) || []) if (hyp(P[2 * q] - x, P[2 * q + 1] - y) < d) return true; return false; };
const pt = (x, y, o) => { const i = P.length / 2; P.push(x, y); own.push(o); const k = ck(x, y), L = cell.get(k); if (L) L.push(i); else cell.set(k, [i]); return i; };
const SEC = f => { const c = TAU * f.r; return f.kind === 'scar' ? Math.round(clamp(c / .0105, 26, 56)) : f.kind === 'luteum' ? 72 : f.kind === 'ripe' ? 72 : f.kind === 'antral' ? Math.round(clamp(c / .0190, 24, 48)) : f.kind === 'small' ? Math.round(clamp(c / .0095, 13, 20)) : Math.round(clamp(c / .010, 11, 18)); };
// the angles of a feature's sectors: even along its edge, closer together towards the hill with the egg
const ANG = new Map(), angs = f => {
  if (ANG.has(f)) return ANG.get(f); const n = SEC(f), N = 1440, L = [0]; let px = edge(f, 0), py = 0;
  for (let i = 1; i <= N; i++) { const a = i / N * TAU, e = edge(f, a), x = e * Math.cos(a), y = e * Math.sin(a), d = Math.atan2(Math.sin(a - (f.egg || 0)), Math.cos(a - (f.egg || 0))), k = f.kind === 'antral' && !f.dying || f.kind === 'ripe' ? 1 + 1.6 * Math.exp(-((d / .55) ** 2)) : 1; L.push(L[i - 1] + hyp(x - px, y - py) * k); px = x; py = y; }
  const o = f.seed % 1, A = []; let j = 0; for (let i = 0; i < n; i++) { const t = (i + o) / n * L[N]; while (L[j + 1] < t) j++; A.push((j + (t - L[j]) / (L[j + 1] - L[j])) / N * TAU); } ANG.set(f, A); return A;
};
for (const f of FEATS) { f.n = SEC(f); f.rim = angs(f).map(a => { const q = f.r * edge(f, a); return pt(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q, f.id); }); }
const OUT = 260; const rimI = []; for (let i = 0; i < OUT; i++) { const a = i / OUT * TAU, R = rimAt(a); rimI.push(pt(Math.cos(a) * R, Math.sin(a) * R, -1)); }
for (const [d, m] of [[.010, 1], [.026, 1], [.050, 2]]) for (let i = 0; i < OUT; i += m) { const a = (i + .5) / OUT * TAU, R = rimAt(a) - d, x = Math.cos(a) * R, y = Math.sin(a) * R; if (FEATS.every(f => hyp(x - f.x, y - f.y) > f.r * edge(f, Math.atan2(y - f.y, x - f.x)) + .004) && !near(x, y, .55 * Math.max(d * .6, .008))) pt(x, y, -1); }
for (const f of FEATS) { const sp = TAU * f.r / f.n, AA = angs(f); (f.r > .05 ? [.05, .15, .32, .60, .9] : f.r > .02 ? [.10, .35, .75] : [.2, .7]).forEach((k, j) => { for (let i = 0; i < f.n; i++) { const a = j & 1 ? AA[i] + .5 * ((AA[(i + 1) % f.n] - AA[i] + TAU) % TAU) : AA[i], e = f.r * edge(f, a), g = Math.min(reach(f.id, a) - e, .5 * f.r + .006) * k, x = f.x + Math.cos(a) * (e + g), y = f.y + Math.sin(a) * (e + g); if (inside(x, y) > .99) continue; if (!near(x, y, j < 1 ? .4 * g : Math.min(.6 * sp, .45 * g + .001))) pt(x, y, -1); } }); }
for (let t = 0, x, y; t < 90000; t++) { x = (r() - .5) * 2; y = (r() - .5) * 1.25; if (inside(x, y) > .975) continue; const d = .021; if (near(x, y, d)) continue; if (FEATS.some(f => hyp(x - f.x, y - f.y) < f.r * edge(f, Math.atan2(y - f.y, x - f.x)) + .006)) continue; pt(x, y, -1); }
const tri = delaunay(P);
// ---- 2. its triangles, less those inside a feature or outside the organ
const who = new Int32Array(P.length / 2).fill(-1), ai = new Float64Array(P.length / 2);
const inF = (f, x, y) => hyp(x - f.x, y - f.y) < f.r * edge(f, Math.atan2(y - f.y, x - f.x)) * .999;
const lip = f => (f.group === 0 ? .055 * f.r + .0012 : f.group === 2 ? .02 * f.r : f.group === 3 ? .16 * f.r : f.group === 1 ? .03 * f.r : 0);
for (let i = 0; i < own.length; i++) {
  const x = P[2 * i], y = P[2 * i + 1]; let f = own[i] >= 0 ? FEATS[own[i]] : null, rm = 0, R = 0, ux = x, uy = y, w = 0;
  if (!f) for (const g of FEATS) { const d = hyp(x - g.x, y - g.y); if (d < g.r * 2.8 + .05 && d < reach(g.id, Math.atan2(y - g.y, x - g.x))) { f = g; break; } }
  let z = dish(x, y), c, red = 0, wet = 0;
  if (f) { const dx = x - f.x, dy = y - f.y, B = hyp(dx, dy), a = Math.atan2(dy, dx); rm = f.r * edge(f, a); R = reach(f.id, a); const A = own[i] >= 0 ? 0 : Math.sqrt(Math.max(0, (B * B - rm * rm) / (1 - rm * rm / (R * R)))); ux = f.x + dx / B * A; uy = f.y + dy / B * A; w = 1 - (A / R) ** 2; const q = (B - rm) / f.r; z = mix(z, base(f), w * w * .85) + lip(f) * Math.exp(-((q / .16) ** 2)); if (own[i] >= 0) z = base(f) + lip(f);
    const un = .55 + .9 * smooth(-.35, .4, fbm(n2, 1.6 * dx / B + f.seed, 1.6 * dy / B, 3, 2)); red = f.group === 0 ? un * (f.kind === 'small' ? .45 : .72) * Math.exp(-((q / .16) ** 2)) + un * .2 * Math.exp(-((q / .5) ** 2)) : f.group === 3 ? .16 * Math.exp(-((q / .5) ** 2)) : f.group === 1 ? .5 * Math.exp(-((q / .035) ** 2)) + .12 * Math.exp(-((q / .2) ** 2)) : 0; }
  who[i] = f ? f.id : -1; const e = inside(ux, uy); c = col3(ux, uy); if (e > .9) z -= .020 * smooth(.965, 1, inside(x, y)) ** 2;
  if (f && f.group === 2) c = mix3(c, C.gray, .45 * w * w);
  add([x, y, z], c, .40 + .10 * n1(9 * x, 9 * y, 4), uvStroma(ux, uy), [f ? f.id : 255, 5, Math.round(255 * clamp(red)), Math.round(255 * wet)], [rm, f ? R : 0], .02 * smooth(.93, 1, inside(x, y)));
}
const poly = FEATS.map(f => f.rim.map(i => [P[2 * i], P[2 * i + 1]])), inP = (f, x, y) => { const L = poly[f.id]; let v = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > y) !== (L[j][1] > y) && x < (L[j][0] - L[i][0]) * (y - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) v = !v; return v; };
for (const [a, b, c] of tri) { const x = (P[2 * a] + P[2 * b] + P[2 * c]) / 3, y = (P[2 * a + 1] + P[2 * b + 1] + P[2 * c + 1]) / 3; if (FEATS.some(f => hyp(x - f.x, y - f.y) < f.r && inP(f, x, y))) continue; if (inside(x, y) > 1.0005) continue; M.idx.push(a, b, c); }
const nSheet = M.idx.length / 3;

// ---- 3. the features themselves: rings of points from the rim to the middle. row: { q: how far out (of the rim), z: of r, c, rough, thick, round }
function rings(f, rows, uvOf, more = {}) {
  const A = angs(f), n = f.n, z0 = base(f), id = [], a0 = r() * TAU, red = more.red || (() => 0);
  rows.forEach((w, j) => { id.push([]); if (w.q <= 1e-6) { const c = w.c(0, 0); id[j] = Array(n).fill(add([f.x + (w.dx || 0) * f.r, f.y + (w.dy || 0) * f.r, z0 + (typeof w.z === 'function' ? w.z(0) : w.z) * f.r], c, w.rough, uvOf(0, 0, a0), [f.id, f.group, 0, Math.round(255 * (w.wet || 0))], [0, 0], (w.thin || 0))); return; }
    A.forEach((a, i) => { const e = mix(edge(f, a), Math.min(1, .5 + .5 * f.flat), w.round || 0), q0 = typeof w.q === 'function' ? w.q(a) : w.q, th = more.uneven ? (q0 < 1 && q0 > .62 ? 1 - (1 - q0) * more.uneven(a) : q0) : q0, q = Math.max(.02, th) * e, z = typeof w.z === 'function' ? w.z(a) : w.z; id[j].push(add([f.x + (Math.cos(a) * q + (w.dx || 0)) * f.r, f.y + (Math.sin(a) * q + (w.dy || 0)) * f.r, z0 + z * f.r], w.c(a, q), w.rough, uvOf(a, w.arc !== undefined ? w.arc : q, a0), [f.id, f.group, Math.round(255 * clamp(red(j, a))), Math.round(255 * (w.wet || 0))], [f.r * edge(f, a), 0], (w.thin || 0))); }); });
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, a = id[j][i], b = id[j][k], c = id[j + 1][k], d = id[j + 1][i]; if (a !== b) M.idx.push(a, b, d); if (c !== d) M.idx.push(b, c, d); }
  return id;
}
const cobUV = f => { const k = (f.r * PIC.ppu) / PIC.s, m = Math.max(0, .5 - 1.5 * k), ox = (r() - .5) * 2 * m, oy = (r() - .5) * 2 * m; return (a, arc, a0) => uvIn(PIC.cob, PIC.s, PIC.s, .5 + ox + Math.cos(a) * arc * k, .5 + oy - Math.sin(a) * arc * k); };
const depthAt = f => { const d = [f.x, f.y, 0]; let lo = 0, hi = .6; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, p = [f.x, f.y, -m], l = hyp(...p); if (l < radius(p.map(v => v / l))) lo = m; else hi = m; } return lo; };
const hills = [];
for (const f of FEATS) {
  const vary = (c, k, s = 6) => (a, q) => { const v = fbm(n2, Math.cos(a) * q * s + f.seed, Math.sin(a) * q * s, 2, 2); return c.map(x => x * (1 + k * v)); }, lp = lip(f) / f.r;
  if (f.kind === 'antral' || f.kind === 'ripe') {
    // a hollow, cut a little over or under its middle: wall in layers, then the lining going down into the fluid
    const t1 = f.kind === 'ripe' ? .90 : clamp(1 - .0085 / f.r, .80, .92), t2 = t1 - (f.dying ? .035 : clamp(.0125 / f.r, .05, .16)), h = f.h, Ri = Math.sqrt(t2 * t2 + h * h), dmax = (depthAt(f) - .03 + dish(f.x, f.y)) / f.r, sq = Math.min(1, dmax / (Ri + h)), W = [];
    const dead = f.dying, G = dead ? C.gray2 : C.gran, D = dead ? lin('#a98a78') : C.wall; let arc = t2 + .25; const thc = (a, q) => { const v = fbm(n2, 2.2 * Math.cos(a) + f.seed, 2.2 * Math.sin(a), 2, 3); return mix3(C.theca, C.thecaX, clamp(.35 + 1.1 * v)).map(x => x * (1 + .2 * n1(14 * Math.cos(a), 14 * Math.sin(a), f.seed))); };
    W.push({ q: 1, z: lp, c: vary(C.thecaX, .2), rough: .45 }, { q: mix(1, t1, .45), z: lp + .012, c: thc, rough: .38 }, { q: t1 + .012, z: lp + .006, c: thc, rough: .4 }, { q: t1 - .004, z: lp + .018, c: vary(C.memb, .1), rough: .4 }, { q: mix(t1, t2, .4), z: lp + .030, c: vary(G, .16, 8), rough: .45 }, { q: mix(t1, t2, .85), z: lp + .016, c: vary(G, .16, 8), rough: .4 }, { q: t2 - .004, z: lp - .025, c: vary(G, .2, 8), rough: .34, thin: .3 });
    const psi0 = Math.asin(clamp(h / Ri, -.99, .99)), N = f.kind === 'ripe' ? 24 : f.r > .1 ? 13 : f.r > .06 ? 11 : 9, e = f.kind === 'ripe' ? .115 : clamp(.0125 / f.r + .08, .14, .28), psh = Math.min(psi0 - 1.9 * e, -.42 - .3 * (f.seed % 1)), top = f.kind === 'ripe' ? CROWN.map((v, i) => (v - RIPE[i]) / RIPE[3]).map((v, i) => (i > 1 ? v / sq + h : v)) : null, uh = top ? F.norm(top) : [Math.cos(psh) * Math.cos(f.egg), Math.cos(psh) * Math.sin(f.egg), Math.sin(psh)], hh = dead ? 0 : top ? Ri - F.len(top) : 1.7 * e, hw = (f.kind === 'ripe' ? 2.3 : 2.15) * e / Ri;
    const PS = [0]; for (let i = 1; i <= 400; i++) { const p = mix(psi0, -Math.PI / 2, i / 400); PS.push(PS[i - 1] + .55 + .5 * Math.cos(p) + (dead ? 0 : 1.6 * Math.exp(-(((p - psh) / (1.1 * hw)) ** 2)))); }
    const hill = (a, ps) => { const u = [Math.cos(ps) * Math.cos(a), Math.cos(ps) * Math.sin(a), Math.sin(ps)], g = Math.acos(clamp(F.dot(u, uh), -1, 1)) / hw * (1 + .16 * fbm(n1, 2.2 * u[0] + f.seed, 2.2 * u[1], 2.2 * u[2], 2)); return [u, hh * Math.exp(-(g * g * .8)) * (1 + .14 * n2(9 * u[0] + f.seed, 9 * u[1], 9 * u[2]))]; };
    for (let j = 1, k = 0; j <= N; j++) {
      while (k < 400 && PS[k] < j / N * PS[400]) k++; const ps = j === N ? -Math.PI / 2 : mix(psi0, -Math.PI / 2, k / 400), s = (psi0 - ps) / (psi0 + Math.PI / 2), low = 1 - .5 * s; arc = t2 + (psi0 - ps) * Ri;
      const rad = a => { const [u, H] = hill(a, ps), wob = 1 + (dead ? .22 * fbm(n1, 2 * u[0] + f.seed, 2 * u[1], 2 * u[2], 2) : .035 * fbm(n1, 2.5 * u[0] + f.seed, 2.5 * u[1], 2.5 * u[2], 2)) * smooth(0, .3, s); return [u, Ri * wob - H, H]; };
      W.push({ q: j === N ? 0 : a => { const [u, R] = rad(a); return R * Math.cos(ps); }, z: a => { const [u, R] = rad(a); return (-h + R * Math.sin(ps)) * sq; }, c: (a, qq) => { const H = rad(a)[2], v = fbm(n2, Math.cos(a) * qq * 4 + f.seed, Math.sin(a) * qq * 4, 5, 3), c = mix3(mix3(mix3(G, D, smooth(0, .8, s)), C.blush, (f.kind === 'ripe' ? .4 : 1) * clamp(.30 * smooth(.1, .5, v) + .06)), C.gran, clamp(1.1 * H / (hh + 1e-6))); return c.map(x => x * (1 + .12 * v)); }, rough: .34, thin: .55 * low, wet: smooth(-.02, .09, s), arc: arc * .8, round: .5 * s });
    }
    const id = rings(f, W, cobUV(f), { uneven: a => 1 + .42 * fbm(n2, 1.3 * Math.cos(a) + f.seed, 1.3 * Math.sin(a), 11, 2) + .10 * n1(5 * Math.cos(a), 5 * Math.sin(a), f.seed) }); f.bowl = { h, Ri, sq, uh, e, top: Ri - hh, n: F.norm([-uh[0], -uh[1], -uh[2] + .3]) };
    if (!dead && f.kind !== 'ripe') hills.push(f);   // (the ripe one's egg and its cloud are the set's, cell by cell: sets/organ.js)
  } else if (f.kind === 'small') {
    const e = clamp(.42 - 2.2 * (f.r - .01), .28, .44), z = .62 * e + lp, L = f.r > .02;   // cut through its middle: rings of cells, a clear shell, the egg lying in it like a pearl
    const ox = .10 * Math.cos(f.egg), oy = .10 * Math.sin(f.egg), W = [{ q: 1, z: lp, c: vary(C.thecaX, .2), rough: .45 }, { q: .90, z: lp + .05, c: vary(L ? C.theca : C.thecaX, .3), rough: .4 }, { q: .82, z: lp + .07, c: vary(C.memb, .1), rough: .4 }, { q: .74, z: lp + .10, c: vary(C.gran, .14), rough: .42 }, { q: e + .16, z: lp + .06, c: vary(C.granD, .14), rough: .4, dx: ox * .7, dy: oy * .7, round: .7 }, { q: e + .04, z: lp - .07, c: vary(mix3(C.granD, C.theca, .35), .1), rough: .3, dx: ox, dy: oy, round: 1 }, { q: e, z: lp + .02, c: () => C.zona, rough: .2, dx: ox, dy: oy, round: 1 }, { q: e * .82, z: z * .72, c: () => C.egg, rough: .26, thin: .4, dx: ox, dy: oy, round: 1, wet: .3 }, { q: e * .45, z: z * .96, c: () => C.egg, rough: .26, thin: .4, dx: ox, dy: oy, round: 1, wet: .3 }, { q: 0, z, c: () => C.eggD, rough: .26, dx: ox, dy: oy, wet: .3 }];
    if (!L) W.splice(3, 1); rings(f, W, cobUV(f));
  } else if (f.kind === 'luteum') {
    // the yellow body: a thick folded wall round a soft pale middle with old blood in it
    const w = PIC.lutW, sx = 1, uv = (a, q) => { const e = q / 1; return uvIn(PIC.lut, w, PIC.s, .5 + .5 * Math.cos(a) * e, .5 - .5 * Math.sin(a) * e); }, I = a => LUT.I((TAU - a) % TAU), fold = a => { let m = 0; for (const x of LUT.folds) { const d = Math.abs(((TAU - a) - x + 3 * Math.PI) % TAU - Math.PI); m = Math.max(m, Math.exp(-((d / .11) ** 2))); } return m; };
    const row = (t, z, c, ro) => ({ q: a => mix(I(a), 1, t), z, c, rough: ro }), gold = k => (a, q) => { const v = fbm(n2, 3 * Math.cos(a) * q, 3 * Math.sin(a) * q, 4, 3); return mix3(mix3(C.gold, C.goldD, clamp(.32 * smooth(-.1, .5, v) + k)), lin('#f3c365'), .5 * smooth(.05, .5, -v)); };
    const W = [{ q: 1, z: lp, c: vary(C.skin, .1), rough: .42 }, { q: .982, z: lp + .010, c: vary(C.theca, .2), rough: .4 }, row(.94, a => lp + .035 - .01 * fold(a), gold(.35), .4)];
    for (const [t, z, k] of [[.85, .075, .12], [.7, .105, 0], [.52, .115, 0], [.34, .105, .02], [.2, .080, .08], [.09, .045, .2], [.02, .005, .4]]) W.push(row(t, a => lp + z * (1 - .55 * fold(a) * smooth(.95, .2, t)), gold(k), .40));
    const core = (a, q) => { const x = q * Math.cos(a), y = q * Math.sin(a), v = fbm(n3, 5.5 * x + 3, 5.5 * y, 1, 3); return mix3(mix3(C.core, C.memb, .35 * smooth(-.3, .3, v)), C.clot, .92 * smooth(.10, .26, v + .25 * smooth(.3, .45, q))); };
    W.push({ q: a => I(a) * .97, z: lp - .045, c: vary(C.clot, .3), rough: .3 }); for (const t of [.84, .66, .46, .26]) W.push({ q: a => I(a) * t, z: a => lp - .07 + .05 * fbm(n1, 4 * t * Math.cos(a), 4 * t * Math.sin(a), 6, 2), c: core, rough: .4, wet: .55 }); W.push({ q: 0, z: lp - .06, c: () => core(0, 0), rough: .3 });
    rings(f, W, uv);
  } else if (f.kind === 'scar') {
    // white, lobed, flush with the tissue, a little glassy
    const k = f.r * PIC.ppu / PIC.s, m = Math.max(0, .5 - k), ox = (r() - .5) * 2 * m, oy = (r() - .5) * 2 * m, uv = (a, q, a0) => uvIn(PIC.scar, PIC.s, PIC.s, .5 + ox + Math.cos(a) * q * k, .5 + oy - Math.sin(a) * q * k);
    const cc = (s, dk) => (a, q) => { const v = fbm(n2, 4 * q * Math.cos(a) + f.seed, 4 * q * Math.sin(a), 3, 3); return mix3(mix3(C.scar, C.scarD, clamp(.45 * smooth(-.2, .5, v) + dk)), C.gray, .10 * smooth(.2, .5, v)); }, bump = (z, t) => a => lp + z + .05 * fbm(n1, 3 * t * Math.cos(a) + f.seed, 3 * t * Math.sin(a), 8, 2);
    rings(f, [{ q: 1, z: lp, c: (a, q) => mix3(cc(1, .8)(a, q), mix3(C.blush, C.cream, .6), .75), rough: .4, thin: .5 }, { q: .90, z: bump(.010, 1), c: (a, q) => mix3(cc(1, .3)(a, q), C.blush, .16), rough: .36, thin: .5 }, { q: .84, z: bump(.022, .84), c: cc(1, 0), rough: .33, thin: .5 }, { q: .64, z: bump(.026, .64), c: cc(1, 0), rough: .33, thin: .5 }, { q: .42, z: bump(.016, .42), c: cc(1, .05), rough: .33, thin: .5 }, { q: .2, z: bump(.005, .2), c: cc(1, .15), rough: .33, thin: .5 }, { q: 0, z: lp - .02, c: cc(1, .3), rough: .33, thin: .5 }], uv);
  } else if (f.kind === 'artery' || f.kind === 'vein') {
    const A = f.kind === 'artery', lu = A ? .38 + .12 * (f.seed % 1) : .66 + .10 * (f.seed % 1), wall = A ? C.art : C.vein, inn = A ? C.artI : C.veinI, fill = f.seed % 1 < .6, tx = (r() - .5) * .9, ty = (r() - .5) * .9 - .3;
    const mid = (1 + lu) / 2; rings(f, [{ q: 1, z: lp, c: vary(mix3(wall, C.cream, .4), .1), rough: .42 }, { q: mix(mid, 1, .55), z: lp + (A ? .12 : .06), c: vary(wall, .1), rough: .38 }, { q: mix(mid, lu, .45), z: lp + (A ? .15 : .06), c: vary(mix3(wall, C.memb, .35), .1), rough: .36 }, { q: lu, z: lp - .02, c: vary(inn, .15), rough: .3 }, { q: lu * .93, z: lp - (fill ? .22 : .40), dx: tx * .15, dy: ty * .15, c: vary(mix3(inn, C.blood, .35), .1), rough: .26, wet: .2 }, { q: lu * .80, z: fill ? -.32 : -.75, dx: tx * (fill ? .2 : .5), dy: ty * (fill ? .2 : .5), c: () => C.blood, rough: .16, wet: fill ? .1 : .4 }, { q: 0, z: fill ? -.36 : -.85, dx: tx * (fill ? .2 : .5), dy: ty * (fill ? .2 : .5), c: () => C.blood.map(v => v * .9), rough: .16, wet: fill ? .1 : .4 }], cobUV(f));
  } else {   // a cyst: a smooth thin wall, clear
    const N = 6, W = [{ q: 1, z: 0, c: vary(C.gray, .1), rough: .4 }, { q: .93, z: .03, c: vary(C.memb, .1), rough: .35 }, { q: .87, z: -.01, c: vary(C.cyst, .1), rough: .3 }]; for (let j = 1; j <= N; j++) { const p = j / N * Math.PI / 2; W.push({ q: j === N ? 0 : .87 * Math.cos(p), z: -.75 * Math.sin(p), c: vary(mix3(C.cyst, C.granD, .5 * j / N), .1), rough: .25, thin: .4, wet: 1 }); } rings(f, W, cobUV(f));
  }
}
// the egg on its hill, half sunk among the cells and wrapped in its own cloud of them, paler where it shows through
for (const f of hills) {
  const b = f.bowl, e = b.e, nn = b.n, [t1, t2] = F.onb(nn), c0 = [b.uh[0] * (b.top + .32 * e), b.uh[1] * (b.top + .32 * e), (-b.h + b.uh[2] * (b.top + .32 * e)) * b.sq], z0 = base(f), uv = cobUV(f), S = f.kind === 'ripe' ? 30 : f.r > .08 ? 18 : 12, id = [];
  const at = (t, u, up) => [f.x + f.r * (c0[0] + (t1[0] * Math.cos(t) + t2[0] * Math.sin(t)) * u + nn[0] * up), f.y + f.r * (c0[1] + (t1[1] * Math.cos(t) + t2[1] * Math.sin(t)) * u + nn[1] * up), z0 + f.r * (c0[2] + (t1[2] * Math.cos(t) + t2[2] * Math.sin(t)) * u + nn[2] * up)];
  const cu = .2 + .6 * r(), cv = .2 + .6 * r(), G = mix3(C.gran, C.memb, .25), L = mix3(C.zona, C.egg, .35);
  [[1.0, -.05, C.granD], [.98, .22, C.gran], [.90, .45, G], [.80, .60, mix3(G, L, .25)], [.58, .80, mix3(G, L, .60)], [.30, .94, mix3(G, L, .9)], [0, .985, L]].forEach(([u, up, c], j) => { id.push([]); for (let i = 0; i < S; i++) { if (u === 0 && i) { id[j].push(id[j][0]); continue; } const t = i / S * TAU, w = 1 + .09 * n1(2.1 * u * Math.cos(t) + f.seed, 2.1 * u * Math.sin(t), 2.1 * up), k = .062 * Math.acos(clamp(up)) / 1.57; id[j].push(add(at(t, u * e * w, up * e * w), c, .40, uvIn(PIC.cob, PIC.s, PIC.s, cu + k * Math.cos(t), cv + k * Math.sin(t)), [f.id, 0, 0, 90], [0, 0], .8)); } });
  for (let j = 0; j + 1 < id.length; j++) for (let i = 0; i < S; i++) { const k = (i + 1) % S, A = id[j][i], B = id[j][k], C2 = id[j + 1][k], D = id[j + 1][i]; M.idx.push(A, B, D); if (C2 !== D) M.idx.push(B, C2, D); }
}
// ---- 4. shade, the way it goes with age, the file
const n = M.pos.length / 3, m = F.mesh(M.pos, M.idx, { col: M.col, rough: M.rough, uv: M.uv }); m.patched = true;
console.log(`${nSheet} triangles of stroma, ${M.idx.length / 3 - nSheet} of ${FEATS.length} features, ${n} points`);
// points at one place take one normal where a feature meets the stroma
{ const J = new Map(); for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(q => Math.round(M.pos[3 * i + q] * 2e4)).join(); (J.get(k) || J.set(k, []).get(k)).push(i); } for (const L of J.values()) if (L.length > 1) { const s = [0, 0, 0]; for (const i of L) for (let q = 0; q < 3; q++) s[q] += m.nrm[3 * i + q]; const v = F.norm(s); for (const i of L) for (let q = 0; q < 3; q++) m.nrm[3 * i + q] = v[q]; } }
// the tissue between is nearly level: no slope of a neighbour's lip stays behind when that one has gone
for (let i = 0; i < n; i++) { if (M.fe[4 * i + 1] !== 5) continue; const f = M.fe[4 * i] < 255 ? FEATS[M.fe[4 * i]] : null, B = f ? hyp(M.pos[3 * i] - f.x, M.pos[3 * i + 1] - f.y) : 9, k = f ? smooth(.12, .40, (B - M.re[2 * i]) / f.r) : 1, top = mix(1, .20, k), x = m.nrm[3 * i], y = m.nrm[3 * i + 1], t = hyp(x, y); if (inside(M.pos[3 * i], M.pos[3 * i + 1]) < .95 && t > top) { const q = top / t, z = Math.sqrt(1 - top * top); m.nrm[3 * i] = x * q; m.nrm[3 * i + 1] = y * q; m.nrm[3 * i + 2] = z; } }
F.light(m, { reach: .20, rays: 72, sun: KEY, spread: 16, even: 1 });
for (let i = 0; i < n; i++) if (M.fe[4 * i + 1] === 5) { const f = M.fe[4 * i] < 255 ? FEATS[M.fe[4 * i]] : null, B = f ? hyp(M.pos[3 * i] - f.x, M.pos[3 * i + 1] - f.y) : 9, k = f ? smooth(.05, .25, (B - M.re[2 * i]) / f.r) : 1; m.ao[i] = Math.max(m.ao[i], .90 * k); m.sun[i] = Math.max(m.sun[i], .92 * k); }   // (nor its shadow)
m.thick = Float32Array.from(M.thick, t => 1 - clamp(t)); m.thickMax = 1;   // (aBake.z: how thick; the shader takes 1 less it as what lets light through)
const age = new Int8Array(4 * n), re = new Uint16Array(2 * n), S8 = v => Math.max(-127, Math.min(127, Math.round(v / .16 * 127)));
for (let i = 0; i < n; i++) {
  const id = M.fe[4 * i], x = M.pos[3 * i], y = M.pos[3 * i + 1], f = id < 255 ? FEATS[id] : null, own2 = M.re[2 * i + 1] === 0 && f; let [dx, dy] = own2 ? ageShift(f.x, f.y) : ageShift(x, y), dz = 0;
  if (f && !own2) { const [ax, ay] = ageShift(f.x, f.y), rm = M.re[2 * i], k = smooth(0, 1, (hyp(x - f.x, y - f.y) - rm * 1.001) / Math.max(1e-4, M.re[2 * i + 1] - rm)); dx = mix(ax, dx, k); dy = mix(ay, dy, k); }   // (at a feature's edge the tissue goes where the feature goes)
  if (own2 && f.group === 3) { const X = x - f.x, Y = y - f.y, q = hyp(X, Y) / (f.r * edge(f, Math.atan2(Y, X))); if (q < .97 && q > 0) { const k = f.kind === 'artery' ? -.42 : -.24; dx += X * k * smooth(1, .6, q); dy += Y * k * smooth(1, .6, q); } }   // (old walls are thicker: the hollow narrows)
  dz = .4 * -(M.pos[3 * i + 2] - dish(x, y)) * 0 - .35 * (f ? mix(dish(f.x, f.y), dish(x, y), own2 ? 0 : smooth(0, 1, (hyp(x - f.x, y - f.y) - M.re[2 * i] * 1.001) / Math.max(1e-4, M.re[2 * i + 1] - M.re[2 * i]))) : dish(x, y)); age.set([S8(dx), S8(dy), S8(dz), 0], 4 * i);
  re[2 * i] = Math.round(65535 * (own2 && !M.re[2 * i] ? f.r : M.re[2 * i]) / .65); re[2 * i + 1] = Math.round(65535 * M.re[2 * i + 1] / .65);
}
const pic = process.env.ORGAN_PIC && fs.existsSync(process.env.ORGAN_PIC) ? fs.readFileSync(process.env.ORGAN_PIC) : jpg(paintFace(), 74);
// the inside of the half that comes off: a plain cut of the same tissue, seen for a moment and from the side
const cap = (() => { const P = [], I = [], C2 = [], U2 = [], N = 130, Q = [1, .965, .85, .6, .3]; for (const q of Q) for (let i = 0; i < N; i++) { const a = i / N * TAU, x = Math.cos(a) * rimAt(a) * q, y = Math.sin(a) * rimAt(a) * q; P.push(x, y, dish(x, y)); C2.push(...col3(x, y)); U2.push(...uvStroma(x, y)); } P.push(0, 0, dish(0, 0)); C2.push(...col3(0, 0)); U2.push(...uvStroma(0, 0));
  for (let j = 0; j < Q.length; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; if (j + 1 < Q.length) I.push(a, b, a + N, b, b + N, a + N); else I.push(a, b, Q.length * N); } const c = F.mesh(P, I, { col: C2, uv: U2, rough: Float32Array.from({ length: P.length / 3 }, () => .42) }); c.patched = true; F.light(c, { reach: .2, rays: 24, sun: KEY, spread: 16 }); return c; })(), nc = cap.pos.length / 3, capAge = new Int8Array(4 * nc); for (let i = 0; i < nc; i++) { const [a, b] = ageShift(cap.pos[3 * i], cap.pos[3 * i + 1]); capAge.set([S8(a), S8(b), 0, 0], 4 * i); }
write('organ', { meshes: { face: m, cap }, arrays: { faceFe: Uint8Array.from(M.fe), faceRe: re, faceAge: age, capFe: Uint8Array.from({ length: 4 * nc }, (_, i) => [255, 5, 0, 0][i & 3]), capRe: new Uint16Array(2 * nc), capAge }, images: { face: pic }, meta: { cob: [[PIC.cob[0] / PIC.w, PIC.cob[1] / PIC.h], [PIC.s / PIC.w, PIC.s / PIC.h]], feats: FEATS.map(f => [f.kind, +f.x.toFixed(4), +f.y.toFixed(4), +base(f).toFixed(4), f.r, f.rank === undefined ? -1 : f.rank]) } });
