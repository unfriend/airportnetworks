// The cut face of the ovary, as one mesh that ages: every follicle, scar, vessel and the yellow body is a feature with a middle, an
// outline and a size s, 0 to 1 (its share of the size it has here), which the set reads from the age. The stroma round it belongs to
// it out to REACH and is pushed aside, its area kept; its picture is glued to where the tissue lies when nothing pushes, so it closes
// over a follicle that goes. usage: node organ-face.mjs   -> data/organ.bin (with what organ-paint.mjs paints)
//   each point:  position, aN, aCol (a: rough), aBake (open, sun, thin)   as every model
//   aFe   u8 x 4   its feature; what it is lit with (0 follicles 1 yellow body 3 vessels 4 cysts 5 stroma 6 stroma a scar lies in); how red the theca makes it (6: how old the scar is); how deep under a follicle's fluid, 0: not (6: whose folds)
//   aRe   u16 x 2  the feature's radius and reach at its angle, for the stroma (reach 0: a part of the feature itself, which only grows and shrinks), of 0.65
//             (6: where in the scar's own round frame it lies, -SCAR_W .. SCAR_W: a scar is painted into the tissue, sets/organ.js; it pushes nothing aside)
//   aAge  s8 x 4   where it goes with age, of 0.16; the last: how high the one scar's folds stand there, of 0.04
import fs from 'node:fs';
import { F, KEY, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { magic: 'OVA1' });
import { FEATS, KIND, edge, reach, dish, rimAt, inside, ageShift, delaunay, radius, hyp } from './organ-plan.mjs';
import { RIPE, CROWN } from './organ.mjs';
import { PIC, uvStroma, paintFace, jpg, LUT, lutH, FLAT, SCAR_E, SCAR_W } from './organ-paint.mjs';
import { C, col3 } from './organ-col.mjs';
import { scar } from './organ-scar.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, mix3, TAU, lin } = F;
const r = rng(12), n1 = noise3(61), n2 = noise3(62), n3 = noise3(63);
// ---- the mesh as it grows: points with their own numbers
const M = { pos: [], nrm: [], col: [], rough: [], ao: [], thick: [], uv: [], fe: [], re: [], idx: [] };
const add = (p, c, rough, uv, fe, re, thick = 0) => { const i = M.pos.length / 3; M.pos.push(...p); M.col.push(...c); M.rough.push(rough); M.uv.push(...uv); M.fe.push(...fe); M.re.push(...re); M.thick.push(thick); return i; };
const uvIn = (box, w, h, u, v) => [(box[0] + 1 + (w - 2) * clamp(u)) / PIC.w, (box[1] + 1 + (h - 2) * clamp(v)) / PIC.h];
const base = f => dish(f.x, f.y);

// ---- 1. the stroma's points: round every feature close rings, elsewhere wide apart
const P = [], own = [], hold = [];   // (place; which feature's edge ring it is on, or -1)
const H = .0062, cell = new Map(), ck = (x, y) => Math.floor(x / .02) * 4096 + Math.floor(y / .02);
const near = (x, y, d) => { const n = Math.ceil(d / .02), i = Math.floor(x / .02), j = Math.floor(y / .02); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const q of cell.get((i + a) * 4096 + j + b) || []) if (hyp(P[2 * q] - x, P[2 * q + 1] - y) < d) return true; return false; };
const pt = (x, y, o) => { const i = P.length / 2; P.push(x, y); own.push(o); const k = ck(x, y), L = cell.get(k); if (L) L.push(i); else cell.set(k, [i]); return i; };
// (a follicle's wall takes its picture there and back again, so its points go round in as many equal steps)
const TIMES = f => (f.kind === 'ripe' ? 8 : Math.max(1, Math.round(f.r / .034))), SEC = f => { const c = TAU * f.r; if (f.kind === 'antral' || f.kind === 'ripe') { const m = 2 * TIMES(f); return m * Math.max(3, Math.round((f.kind === 'ripe' ? 80 : clamp(c / .0125, 28, 84)) / m)); } return f.kind === 'scar' ? Math.round(clamp(c / .0105, 26, 56)) : f.kind === 'luteum' ? 72 : f.kind === 'ripe' ? 72 : f.kind === 'antral' ? Math.round(clamp(c / .0190, 24, 48)) : f.kind === 'small' ? Math.round(clamp(c / .0085, 12, 22)) : hyp(f.x + .335, f.y - .035) < .30 ? 26 : Math.round(clamp(c / .0085, 11, 20)); };   // (rounder round the scar that is seen close at the end)
// the angles of a feature's sectors: even along its edge, closer together towards the hill with the egg
const ANG = new Map(), angs = f => {
  if (ANG.has(f)) return ANG.get(f); const n = SEC(f), N = 1440, L = [0]; let px = edge(f, 0), py = 0;
  for (let i = 1; i <= N; i++) { const a = i / N * TAU, e = edge(f, a), x = e * Math.cos(a), y = e * Math.sin(a), d = Math.atan2(Math.sin(a - (f.egg || 0)), Math.cos(a - (f.egg || 0))), k = f.kind === 'antral' && !f.dying || f.kind === 'ripe' ? 1 + 1.6 * Math.exp(-((d / .55) ** 2)) : 1; L.push(L[i - 1] + hyp(x - px, y - py) * k); px = x; py = y; }
  const o = f.seed % 1, A = []; let j = 0; for (let i = 0; i < n; i++) { const t = (i + o) / n * L[N]; while (L[j + 1] < t) j++; A.push((j + (t - L[j]) / (L[j + 1] - L[j])) / N * TAU); } ANG.set(f, A); return A;
};
const isScar = f => f.kind === 'scar';
const ONE = 11;   // (the kind that is seen close: its folds are in the mesh too, REL its heights)
for (const f of FEATS) { f.n = SEC(f); if (isScar(f)) { f.rim = []; if (f.kin === ONE) { const d = .057 * f.r, m = Math.ceil(1.2 * f.r / d); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const u = (i + (j & 1) / 2) * d, v = j * .866 * d; if (hyp(u, v) < f.r * edge(f, Math.atan2(v, u)) * 1.10) pt(f.x + u + .12 * d * (r() - .5), f.y + v + .12 * d * (r() - .5), -1); } continue; } for (const [q, m] of [[1.02, 1], [.86, 1.15], [.66, 1.5], [.44, 2.2], [.2, 4.5]]) { const n = Math.max(5, Math.round(TAU * f.r / .0185 / m)); for (let i = 0; i < n; i++) { const a = (i + .5 * (m > 1.2 ? 1 : 0)) / n * TAU, e = f.r * edge(f, a) * q; pt(f.x + Math.cos(a) * e, f.y + Math.sin(a) * e, -1); } } pt(f.x, f.y, -1); continue; } f.rim = angs(f).map(a => { const q = f.r * edge(f, a); return pt(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q, f.id); }); }
const OUT = 260; const rimI = []; for (let i = 0; i < OUT; i++) { const a = i / OUT * TAU, R = rimAt(a); rimI.push(pt(Math.cos(a) * R, Math.sin(a) * R, -1)); }
for (const [d, m] of [[.010, 1], [.026, 1], [.050, 2]]) for (let i = 0; i < OUT; i += m) { const a = (i + .5) / OUT * TAU, R = rimAt(a) - d, x = Math.cos(a) * R, y = Math.sin(a) * R; if (FEATS.every(f => hyp(x - f.x, y - f.y) > f.r * edge(f, Math.atan2(y - f.y, x - f.x)) + .004) && !near(x, y, .55 * Math.max(d * .6, .008))) pt(x, y, -1); }
for (const f of FEATS) { if (isScar(f)) continue; const sp = TAU * f.r / f.n, AA = angs(f); (f.r > .05 ? [.05, .15, .32, .60, .9] : f.r > .02 ? [.10, .35, .75] : [.2, .7]).forEach((k, j) => { for (let i = 0; i < f.n; i++) { const a = j & 1 ? AA[i] + .5 * ((AA[(i + 1) % f.n] - AA[i] + TAU) % TAU) : AA[i], e = f.r * edge(f, a), g = Math.min(reach(f.id, a) - e, .5 * f.r + .006) * k, x = f.x + Math.cos(a) * (e + g), y = f.y + Math.sin(a) * (e + g); if (inside(x, y) > .99) continue; if (!near(x, y, j < 1 ? .4 * g : Math.min(.6 * sp, .45 * g + .001))) pt(x, y, -1); } }); }
for (let t = 0, x, y; t < 90000; t++) { x = (r() - .5) * 2; y = (r() - .5) * 1.25; if (inside(x, y) > .975) continue; const d = .021; if (near(x, y, d)) continue; if (FEATS.some(f => hyp(x - f.x, y - f.y) < f.r * edge(f, Math.atan2(y - f.y, x - f.x)) + .006)) continue; pt(x, y, -1); }
const tri = delaunay(P);
// ---- 2. its triangles, less those inside a feature or outside the organ
const who = new Int32Array(P.length / 2).fill(-1), ai = new Float64Array(P.length / 2);
const inF = (f, x, y) => hyp(x - f.x, y - f.y) < f.r * edge(f, Math.atan2(y - f.y, x - f.x)) * .999;
const lip = f => (f.group === 0 || f.group === 2 ? 0 : f.group === 3 ? .04 * f.r : f.group === 1 ? .03 * f.r : 0);
for (let i = 0; i < own.length; i++) {
  const x = P[2 * i], y = P[2 * i + 1]; let f = own[i] >= 0 ? FEATS[own[i]] : null, rm = 0, R = 0, ux = x, uy = y, w = 0;
  if (!f) for (const g of FEATS) { const d = hyp(x - g.x, y - g.y); if (d < g.r * 2.8 + .05 && d < reach(g.id, Math.atan2(y - g.y, x - g.x))) { f = g; break; } }
  let z = dish(x, y), c, red = 0, wet = 0;
  if (f && isScar(f)) { const c = Math.cos(f.turn), s = Math.sin(f.turn), X = (x - f.x) / f.r, Y = (y - f.y) / f.r; rm = X * c + Y * s; R = -X * s + Y * c; }
  else if (f) { const dx = x - f.x, dy = y - f.y, B = hyp(dx, dy), a = Math.atan2(dy, dx); rm = f.r * edge(f, a); R = reach(f.id, a); const A = own[i] >= 0 ? 0 : Math.sqrt(Math.max(0, (B * B - rm * rm) / (1 - rm * rm / (R * R)))); ux = f.x + dx / B * A; uy = f.y + dy / B * A; w = 1 - (A / R) ** 2; const q = (B - rm) / f.r; z = mix(z, base(f), w * w * .85) + lip(f) * Math.exp(-((q / .16) ** 2)); if (own[i] >= 0) z = base(f) + lip(f);
    const un = .55 + .9 * smooth(-.35, .4, fbm(n2, 1.6 * dx / B + f.seed, 1.6 * dy / B, 3, 2)); red = f.group === 0 ? un * (f.kind === 'small' ? .35 : .60) * Math.exp(-((q / .14) ** 2)) + un * .24 * Math.exp(-((q / .5) ** 2)) : f.group === 3 ? .12 * Math.exp(-((q / .5) ** 2)) : f.group === 1 ? .5 * Math.exp(-((q / .035) ** 2)) + .12 * Math.exp(-((q / .2) ** 2)) : 0; red *= smooth(1, .55, (B - rm) / Math.max(1e-4, R - rm)); }
  who[i] = f ? f.id : -1; const e = inside(ux, uy); c = col3(ux, uy); if (e > .9) z += .006 * Math.exp(-(((inside(x, y) - .972) / .016) ** 2)) - .006 * smooth(.985, 1, inside(x, y)) ** 2;
  if (f && isScar(f)) { add([x, y, z], c, .40 + .10 * n1(9 * x, 9 * y, 4), uvStroma(x, y), [f.id, 6, Math.round(255 * clamp(f.rank / 16)), f.kin], [rm, R], 0); continue; }
  add([x, y, z], c, .40 + .10 * n1(9 * x, 9 * y, 4), uvStroma(ux, uy), [f ? f.id : 255, 5, Math.round(255 * clamp(red)), Math.round(255 * wet)], [rm, f ? R : 0], .02 * smooth(.93, 1, inside(x, y)));
}
const isF = FEATS.filter(f => !isScar(f)), twin = new Map(), plain = i => { if (M.fe[4 * i + 1] !== 6) return i; let j = twin.get(i); if (j === undefined) { const g = (A, k) => A.slice(k * i, k * i + k); twin.set(i, j = add(g(M.pos, 3), g(M.col, 3), M.rough[i], g(M.uv, 2), [255, 5, 0, 0], [0, 0], M.thick[i])); } return j; };
const poly = FEATS.map(f => f.rim.map(i => [P[2 * i], P[2 * i + 1]])), inP = (f, x, y) => { const L = poly[f.id]; let v = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > y) !== (L[j][1] > y) && x < (L[j][0] - L[i][0]) * (y - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) v = !v; return v; };
for (const [a, b, c] of tri) { const x = (P[2 * a] + P[2 * b] + P[2 * c]) / 3, y = (P[2 * a + 1] + P[2 * b + 1] + P[2 * c + 1]) / 3; if (isF.some(f => hyp(x - f.x, y - f.y) < f.r && inP(f, x, y))) continue; if (inside(x, y) > 1.0005) continue;
  const whole = who[a] >= 0 && who[a] === who[b] && who[a] === who[c] && isScar(FEATS[who[a]]); if (whole) M.idx.push(a, b, c); else M.idx.push(plain(a), plain(b), plain(c)); }   // (a scar's own tissue apart from what is round it: the same places, twice)
const nSheet = M.idx.length / 3;

// ---- 3. the features themselves: rings of points from the rim to the middle. row: { q: how far out (of the rim), z: of r, c, rough, thin, wet: how deep under the fluid (0 .. 1), round, uv }
function rings(f, rows, uvOf, more = {}) {
  const A = angs(f), n = f.n, z0 = base(f), id = [], a0 = r() * TAU, red = more.red || (() => 0);
  rows.forEach((w, j) => { const uv = w.uv || uvOf; id.push([]); if (w.q <= 1e-6) { const c = w.c(0, 0); id[j] = Array(n).fill(add([f.x + (w.dx || 0) * f.r, f.y + (w.dy || 0) * f.r, z0 + (typeof w.z === 'function' ? w.z(0) : w.z) * f.r], c, w.rough, uv(0, 0, a0, 0), [f.id, f.group, 0, Math.round(255 * clamp(typeof w.wet === 'function' ? w.wet(0) : w.wet || 0))], [0, 0], (w.thin || 0))); return; }
    A.forEach((a, i) => { const e = mix(edge(f, a), Math.min(1, .5 + .5 * f.flat), w.round || 0), q0 = typeof w.q === 'function' ? w.q(a) : w.q, th = more.uneven ? (q0 < 1 && q0 > .62 ? 1 - (1 - q0) * more.uneven(a) : q0) : q0, q = Math.max(.02, th) * e, z = typeof w.z === 'function' ? w.z(a) : w.z, wt = typeof w.wet === 'function' ? w.wet(a) : w.wet || 0; id[j].push(add([f.x + (Math.cos(a) * q + (w.dx || 0)) * f.r, f.y + (Math.sin(a) * q + (w.dy || 0)) * f.r, z0 + z * f.r], w.c(a, q), w.rough, uv(a, w.arc !== undefined ? w.arc : q, a0, i), [f.id, f.group, Math.round(255 * clamp(red(j, a))), Math.round(255 * clamp(wt))], [f.r * edge(f, a), 0], (w.thin || 0))); }); });
  for (let j = 0; j + 1 < rows.length; j++) { if (rows[j + 1].seam) continue; for (let i = 0; i < n; i++) { const k = (i + 1) % n, a = id[j][i], b = id[j][k], c = id[j + 1][k], d = id[j + 1][i]; if (a !== b) M.idx.push(a, b, d); if (c !== d) M.idx.push(b, c, d); } }
  return id;
}
const cobUV = f => { const k = (f.r * PIC.ppu) / PIC.s, m = Math.max(0, .5 - 1.5 * k), ox = (r() - .5) * 2 * m, oy = (r() - .5) * 2 * m; return (a, arc, a0) => uvIn(PIC.cob, PIC.s, PIC.s, .5 + ox + Math.cos(a) * arc * k, .5 + oy - Math.sin(a) * arc * k); };
const wallUV = (f, v) => (a, q, a0, i) => { const m = f.n / (2 * TIMES(f)), t = i / m, k = Math.floor(t), u = k & 1 ? 1 - (t - k) : t - k; return uvIn(PIC.wall, PIC.wallW, PIC.wallH, u, typeof v === 'function' ? v(a) : v); };
const depthAt = f => { const d = [f.x, f.y, 0]; let lo = 0, hi = .6; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, p = [f.x, f.y, -m], l = hyp(...p); if (l < radius(p.map(v => v / l))) lo = m; else hi = m; } return lo; };
const hills = [], HILL = new Set([21, 24, 15]);   // (the cut meets the hill with the egg in three of them only)
for (const f of isF) {
  const vary = (c, k, s = 6) => (a, q) => { const v = fbm(n2, Math.cos(a) * q * s + f.seed, Math.sin(a) * q * s, 2, 2); return c.map(x => x * (1 + k * v)); }, lp = lip(f) / f.r;
  if (f.kind === 'antral' || f.kind === 'ripe') {
    // a hollow, cut a little over or under its middle: the wall in layers (its picture: organ-paint.mjs, wall), then the lining going down under the fluid
    const dead = f.dying, big = f.kind === 'ripe', th = big ? .062 : clamp(.0120 / f.r + .022, .085, .165) * (dead ? .8 : 1), tg = big ? .030 : clamp(.0040 / f.r + .008, .030, .070) * (dead ? .7 : 1), hl = HILL.has(f.rank), tm = 1 - th, t2 = tm - tg,
      // (the lining is thin, uneven, thicker where the egg's hill grows out of it; the coat round it uneven too. All of it lies in the plane of the cut)
      un = (a, z, k) => fbm(n2, 1.4 * Math.cos(a) + f.seed, 1.4 * Math.sin(a), z, 2) + k * n1(6 * Math.cos(a), 6 * Math.sin(a), f.seed + z), hump = a => (hl ? Math.exp(-((Math.atan2(Math.sin(a - f.egg), Math.cos(a - f.egg)) / .42) ** 2)) : 0), qm = a => 1 - th * (1 + .55 * un(a, 11, .1)), qg = a => qm(a) - tg * Math.max(.45, 1 + .95 * un(a, 17, .35) + 1.5 * hump(a)),
      h = f.h, Ri = Math.sqrt(t2 * t2 + h * h), dmax = (depthAt(f) - .03 + dish(f.x, f.y)) / f.r, sq = Math.min(1, dmax / (Ri + h)), W = [];
    const G = dead ? C.gray2 : C.gran, D = dead ? lin('#b48f78') : C.wall; let arc = t2 + .25; const thc = (a, q) => { const v = fbm(n2, 2.2 * Math.cos(a) + f.seed, 2.2 * Math.sin(a), 2, 3); return mix3(C.theca, C.thecaX, clamp(.40 + 1.0 * v)).map(x => x * (1 + .2 * n1(14 * Math.cos(a), 14 * Math.sin(a), f.seed))); };
    const V = (q, v, z, c, ro, thin = 0) => W.push({ q, z, c, rough: ro, thin, uv: wallUV(f, v) }), W2 = k => a => mix(qm(a), qg(a), k);
    const up = big ? 0 : clamp(.0032 / f.r + .022, .035, .075); V(1, .01, 0, vary(C.thecaX, .2), .45); V(a => mix(1, qm(a), .5), .34, up * .8, thc, .42); V(qm, .665, up, thc, .42); V(W2(.16), .70, up, vary(mix3(C.memb, G, .5), .1), .42); V(W2(.62), .86, up * .75, vary(G, .14, 8), .42, .2); V(W2(1), .985, -.018, vary(mix3(G, D, .4), .16, 8), .38, .4);
    const psi0 = Math.asin(clamp(h / Ri, -.99, .99)), N = big ? 24 : f.r > .1 ? 13 : f.r > .06 ? 11 : 9, e = big ? .115 : clamp(.0085 / f.r + .055, .10, .20), psh = Math.min(psi0 - 2.0 * e, -.50 - .3 * (f.seed % 1)), top = big ? CROWN.map((v, i) => (v - RIPE[i]) / RIPE[3]).map((v, i) => (i > 1 ? v / sq + h : v)) : null, uh = top ? F.norm(top) : [Math.cos(psh) * Math.cos(f.egg), Math.cos(psh) * Math.sin(f.egg), Math.sin(psh)], hh = dead || !(hl || big) ? 0 : top ? Ri - F.len(top) : 2.3 * e, hw = (big ? 2.3 : 2.9) * e / Ri;
    const PS = [0]; for (let i = 1; i <= 400; i++) { const p = mix(psi0, -Math.PI / 2, i / 400); PS.push(PS[i - 1] + .55 + .5 * Math.cos(p) + (hh ? 1.6 * Math.exp(-(((p - psh) / (1.1 * hw)) ** 2)) : 0)); }
    const hill = (a, ps) => { const u = [Math.cos(ps) * Math.cos(a), Math.cos(ps) * Math.sin(a), Math.sin(ps)], g = Math.acos(clamp(F.dot(u, uh), -1, 1)) / hw * (1 + .16 * fbm(n1, 2.2 * u[0] + f.seed, 2.2 * u[1], 2.2 * u[2], 2)); return [u, hh * Math.exp(-(g * g * .8)) * (1 + .14 * n2(9 * u[0] + f.seed, 9 * u[1], 9 * u[2]))]; };
    for (let j = 0, k = 0; j <= N; j++) {
      while (j && k < 400 && PS[k] < j / N * PS[400]) k++; const ps = j === N ? -Math.PI / 2 : mix(psi0, -Math.PI / 2, k / 400), s = (psi0 - ps) / (psi0 + Math.PI / 2), low = 1 - .5 * s; arc = (ps + Math.PI / 2) * Ri;
      const rad = a => { const [u, H] = hill(a, ps), wob = 1 + (dead ? .22 * fbm(n1, 2 * u[0] + f.seed, 2 * u[1], 2 * u[2], 2) : .035 * fbm(n1, 2.5 * u[0] + f.seed, 2.5 * u[1], 2.5 * u[2], 2)) * smooth(0, .3, s); return [u, Ri * wob - H, H]; }, zz = a => { const [u, R] = rad(a); return j ? (-h + R * Math.sin(ps)) * sq : lp - .018; };
      W.push({ seam: !j, q: j === N ? 0 : j ? a => { const [u, R] = rad(a); return R * Math.cos(ps) * mix(qg(a) / t2, 1, smooth(0, .4, s)); } : qg, z: zz, c: (a, qq) => { const H = rad(a)[2], v = fbm(n2, Math.cos(a) * qq * 4 + f.seed, Math.sin(a) * qq * 4, 5, 3), c = mix3(mix3(mix3(G, D, smooth(0, .5, s)), C.wallR, clamp(.55 * smooth(-.15, .45, v) + .1)), C.gran, clamp(1.1 * H / (hh + 1e-6)) * (hh ? 1 : 0)); return c.map(x => x * (1 + .10 * v)); }, rough: .34, thin: .55 * low, wet: a => (j ? .06 + .94 * clamp(-zz(a) / (Ri + Math.max(h, 0)) / sq) : 0), arc: arc * .72, round: .5 * s });
    }
    rings(f, W, cobUV(f)); f.bowl = { h, Ri, sq, uh, e, top: Ri - hh, n: F.norm([-uh[0], -uh[1], -uh[2] + .3]) };
    if (hh && !big) hills.push({ id: f.id, at: [0, 1, 2].map(q => (q ? (q > 1 ? base(f) : f.y) : f.x) + f.r * (q > 1 ? (-h + uh[2] * (Ri - hh - .15 * e)) * sq : uh[q] * (Ri - hh - .15 * e))), r: e * f.r, up: F.norm([-uh[0], -uh[1], -uh[2] + .3]) });   // (the egg on its hill, in its cloud, is the set's, cell by cell: sets/organ.js)
  } else if (f.kind === 'small') {
    // cut through its middle, flat in the cut: its picture whole (organ-paint.mjs, smalls), the egg in it a very low dome
    const k = f.r < .013 ? 0 : f.r < .021 ? 1 : 2, uv = (a, q) => uvIn([PIC.small[0], PIC.small[1] + k * (PIC.sm + 2)], PIC.sm, PIC.sm, .5 + .5 * Math.cos(a - f.egg) * q / 1.02, .5 - .5 * Math.sin(a - f.egg) * q / 1.02), E = [.40, .30, .24][k], ro = [.62, .80, .82][k], ex = [0, .036, .22][k], ce = Math.cos(f.egg) * ex, se = Math.sin(f.egg) * ex;
    const row = (q, z, c, thin, off = 0) => { const o = { q, z, c, rough: .40, thin, dx: ce * off, dy: se * off }; o.uv = (a, qq) => { const x = Math.cos(a) * qq + ce * off, y = Math.sin(a) * qq + se * off; return uv(Math.atan2(y, x), hyp(x, y)); }; return o; };
    rings(f, [row(1, lp, vary(mix3(C.thecaX, C.cortex, .5), .15), 0), row(ro + .03, lp + .01, vary(C.thecaX, .2), 0), row(ro - .03, lp + .02, vary(C.granD, .10), .2), row(E + .05, lp + .01, vary(C.granD, .12), .2, 1), row(E - .02, lp + .03, () => C.eggD, .4, 1), row(E * .5, lp + .055, () => C.egg, .4, 1), row(0, lp + .06, () => C.egg, .4, 1)], uv);
  } else if (f.kind === 'luteum') {
    // the yellow body: a thick folded wall round a soft pale middle with old blood in it; how high it stands is the picture's own folds
    const w = PIC.lutW, uv = (a, q) => uvIn(PIC.lut, w, PIC.s, .5 + .5 * Math.cos(a) * q, .5 - .5 * Math.sin(a) * q), I = a => LUT.I((a % TAU + TAU) % TAU), ht = (t, a) => { const q = mix(I(a), 1, t); return lutH(q * Math.cos(a), q * Math.sin(a))[0]; };
    const row = (t, z, c, ro) => ({ q: a => mix(I(a), 1, t), z, c, rough: ro }), gold = k => (a, q) => { const v = fbm(n2, 3 * Math.cos(a) * q, 3 * Math.sin(a) * q, 4, 3); return mix3(mix3(C.gold, C.goldD, clamp(.40 * smooth(-.1, .5, v) + k)), C.goldL, .5 * smooth(.05, .5, -v)); };
    const W = [{ q: 1, z: lp, c: vary(C.thecaX, .1), rough: .55 }, { q: .982, z: lp + .008, c: vary(mix3(C.thecaX, C.skin, .35), .2), rough: .5 }, row(.94, a => lp + .008 + .030 * ht(.94, a), gold(.30), .42)];
    for (const [t, z, k] of [[.85, .070, .12], [.72, .105, 0], [.57, .120, 0], [.42, .120, 0], [.28, .105, .04], [.16, .075, .12], [.06, .030, .30], [.0, .0, .5]]) W.push(row(t, a => lp - .03 + z * (.10 + 1.0 * ht(t, a)), gold(k), .42));
    const core = (a, q) => { const x = q * Math.cos(a), y = q * Math.sin(a), v = fbm(n3, 5.5 * x + 3, 5.5 * y, 1, 3); return mix3(mix3(C.core, C.memb, .45 * smooth(-.3, .3, v)), C.clot, clamp(.95 * smooth(.30, .10, q + .30 * v) + .5 * smooth(.16, .32, v)));  };
    W.push({ q: a => I(a) * .94, z: lp - .030, c: (a, q) => mix3(core(a, q), C.goldD, .4), rough: .36 }); for (const t of [.80, .60, .40, .2]) W.push({ q: a => I(a) * t, z: a => lp - .045 + .05 * fbm(n1, 4 * t * Math.cos(a), 4 * t * Math.sin(a), 6, 2), c: core, rough: .36 }); W.push({ q: 0, z: lp - .045, c: () => core(0, 0), rough: .36 });
    rings(f, W, uv);
  } else if (f.kind === 'artery' || f.kind === 'vein') {
    // cut across: an artery's thick pale wall in rings round a small hole, a vein's thin slack one; blood standing in them, nearly to the brim
    const A = f.kind === 'artery', lu = A ? .40 + .12 * (f.seed % 1) : .78 + .08 * (f.seed % 1), wl = A ? C.art : C.vein, inn = A ? C.artI : C.veinI, bl = A ? C.blood : C.bloodV, tx = (r() - .5) * .10, ty = (r() - .5) * .10, mid = (1 + lu) / 2, low = A ? -1.5 : -1.05 - .5 * (f.seed * 7 % 1), lipV = A ? .16 : .09;
    rings(f, [{ q: 1, z: lp, c: vary(mix3(wl, C.cortex, .45), .1), rough: .42 }, { q: mix(mid, 1, .55), z: lp + lipV * .8, c: vary(wl, .1), rough: .38 }, { q: mix(mid, lu, .55), z: lp + lipV, c: vary(mix3(wl, C.memb, A ? .55 : .3), .1), rough: .34 }, { q: lu, z: lp + lipV * .35, c: vary(inn, .15), rough: .26 }, { q: lu * .94, z: low * .45, dx: tx * .3, dy: ty * .3, c: vary(mix3(inn, bl, .45), .1), rough: .22 }, { q: lu * .84, z: low, dx: tx, dy: ty, c: () => bl, rough: .12 }, { q: 0, z: low + .03, dx: tx, dy: ty, c: () => bl.map(v => v * 1.15), rough: .10 }], () => FLAT);
  } else {   // a cyst: a smooth thin wall, clear
    const N = 6, W = [{ q: 1, z: 0, c: vary(C.cortexP, .1), rough: .4 }, { q: .94, z: .015, c: vary(C.memb, .1), rough: .35 }, { q: .88, z: -.01, c: vary(C.cyst, .1), rough: .3 }]; for (let j = 1; j <= N; j++) { const p = j / N * Math.PI / 2; W.push({ q: j === N ? 0 : .88 * Math.cos(p), z: -.75 * Math.sin(p), c: vary(mix3(C.cyst, C.granD, .4 * j / N), .1), rough: .25, thin: .4, wet: .06 + .94 * Math.sin(p) }); } rings(f, W, cobUV(f));
  }
}
// ---- 4. shade, the way it goes with age, the file
const n = M.pos.length / 3, m = F.mesh(M.pos, M.idx, { col: M.col, rough: M.rough, uv: M.uv }); m.patched = true;
console.log(`${nSheet} triangles of stroma, ${M.idx.length / 3 - nSheet} of ${FEATS.length} features, ${n} points`);
// points at one place take one normal where a feature meets the stroma
{ const J = new Map(); for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(q => Math.round(M.pos[3 * i + q] * 2e4)).join(); (J.get(k) || J.set(k, []).get(k)).push(i); } for (const L of J.values()) if (L.length > 1) { const s = [0, 0, 0]; for (const i of L) for (let q = 0; q < 3; q++) s[q] += m.nrm[3 * i + q]; const v = F.norm(s); for (const i of L) for (let q = 0; q < 3; q++) m.nrm[3 * i + q] = v[q]; } }
// the tissue between is nearly level: no slope of a neighbour's lip stays behind when that one has gone
for (let i = 0; i < n; i++) { if (M.fe[4 * i + 1] < 5) continue; const f = M.fe[4 * i] < 255 && M.fe[4 * i + 1] === 5 ? FEATS[M.fe[4 * i]] : null, B = f ? hyp(M.pos[3 * i] - f.x, M.pos[3 * i + 1] - f.y) : 9, k = f && f.group ? smooth(.12, .40, (B - M.re[2 * i]) / f.r) : 1, top = mix(1, .20, k), x = m.nrm[3 * i], y = m.nrm[3 * i + 1], t = hyp(x, y); if (inside(M.pos[3 * i], M.pos[3 * i + 1]) < .95 && t > top) { const q = top / t, z = Math.sqrt(1 - top * top); m.nrm[3 * i] = x * q; m.nrm[3 * i + 1] = y * q; m.nrm[3 * i + 2] = z; } }
for (let i = 0; i < n; i++) if (M.fe[4 * i + 1] === 0 && !M.fe[4 * i + 3] && FEATS[M.fe[4 * i]].kind !== 'small') { const x = m.nrm[3 * i], y = m.nrm[3 * i + 1], t = hyp(x, y), q = t > .30 ? .30 / t : 1; m.nrm[3 * i] = x * q; m.nrm[3 * i + 1] = y * q; m.nrm[3 * i + 2] = Math.sqrt(1 - (t * q) ** 2); }   // (a follicle's wall lies in the plane of the cut)
F.light(m, { reach: .20, rays: 72, sun: KEY, spread: 16, even: 1 });
for (let i = 0; i < n; i++) if (M.fe[4 * i + 1] >= 5) { const f = M.fe[4 * i] < 255 && M.fe[4 * i + 1] === 5 ? FEATS[M.fe[4 * i]] : null, B = f ? hyp(M.pos[3 * i] - f.x, M.pos[3 * i + 1] - f.y) : 9, k = f ? smooth(.05, .25, (B - M.re[2 * i]) / f.r) : 1; m.ao[i] = Math.max(m.ao[i], .90 * k); m.sun[i] = Math.max(m.sun[i], .92 * k); }   // (nor its shadow)
for (let i = 0; i < n; i++) if (M.fe[4 * i + 3]) { m.ao[i] = Math.max(mix(m.ao[i], 1, .30), .42); m.sun[i] = Math.max(mix(m.sun[i], 1, .25), .22); }   // (light spreads in the fluid: no black hollow)
m.thick = Float32Array.from(M.thick, t => 1 - clamp(t)); m.thickMax = 1;   // (aBake.z: how thick; the shader takes 1 less it as what lets light through)
const age = new Int8Array(4 * n), re = new Uint16Array(2 * n), S8 = v => Math.max(-127, Math.min(127, Math.round(v / .16 * 127)));
for (let i = 0; i < n; i++) {
  const sc = M.fe[4 * i + 1] === 6, id = sc ? 255 : M.fe[4 * i], x = M.pos[3 * i], y = M.pos[3 * i + 1], f = id < 255 ? FEATS[id] : null, own2 = M.re[2 * i + 1] === 0 && f; let [dx, dy] = own2 ? ageShift(f.x, f.y) : ageShift(x, y), dz = 0;
  if (f && !own2) { const [ax, ay] = ageShift(f.x, f.y), rm = M.re[2 * i], k = smooth(0, 1, (hyp(x - f.x, y - f.y) - rm * 1.001) / Math.max(1e-4, M.re[2 * i + 1] - rm)); dx = mix(ax, dx, k); dy = mix(ay, dy, k); }   // (at a feature's edge the tissue goes where the feature goes)
  if (own2 && f.group === 3) { const X = x - f.x, Y = y - f.y, q = hyp(X, Y) / (f.r * edge(f, Math.atan2(Y, X))); if (q < .97 && q > 0) { const k = f.kind === 'artery' ? -.42 : -.24; dx += X * k * smooth(1, .6, q); dy += Y * k * smooth(1, .6, q); } }   // (old walls are thicker: the hollow narrows)
  dz = -.35 * (f ? mix(dish(f.x, f.y), dish(x, y), own2 ? 0 : smooth(0, 1, (hyp(x - f.x, y - f.y) - M.re[2 * i] * 1.001) / Math.max(1e-4, M.re[2 * i + 1] - M.re[2 * i]))) : dish(x, y)); let up = 0; if (sc) { const g = FEATS[M.fe[4 * i]]; if (g.kin === ONE) { const S = scar(ONE, M.re[2 * i], M.re[2 * i + 1]); up = g.r * (.075 * smooth(0, 1, S[3]) + .24 * S[0] + .02 * S[4] * S[3]); } } age.set([S8(dx), S8(dy), S8(dz), Math.max(-127, Math.min(127, Math.round(up / .04 * 127)))], 4 * i);
  if (sc) { for (let q = 0; q < 2; q++) re[2 * i + q] = Math.round(65535 * clamp(.5 + .5 * M.re[2 * i + q] / SCAR_W)); continue; }
  re[2 * i] = Math.round(65535 * (own2 && !M.re[2 * i] ? f.r : M.re[2 * i]) / .65); re[2 * i + 1] = Math.round(65535 * M.re[2 * i + 1] / .65);
}
const pic = process.env.ORGAN_PIC && fs.existsSync(process.env.ORGAN_PIC) ? fs.readFileSync(process.env.ORGAN_PIC) : jpg(paintFace(), 74); if (process.env.ORGAN_PIC && !fs.existsSync(process.env.ORGAN_PIC)) fs.writeFileSync(process.env.ORGAN_PIC, pic);
// the inside of the half that comes off: a plain cut of the same tissue, seen for a moment and from the side
const cap = (() => { const P = [], I = [], C2 = [], U2 = [], N = 130, Q = [1, .965, .85, .6, .3]; for (const q of Q) for (let i = 0; i < N; i++) { const a = i / N * TAU, x = Math.cos(a) * rimAt(a) * q, y = Math.sin(a) * rimAt(a) * q; P.push(x, y, dish(x, y)); C2.push(...col3(x, y)); U2.push(...uvStroma(x, y)); } P.push(0, 0, dish(0, 0)); C2.push(...col3(0, 0)); U2.push(...uvStroma(0, 0));
  for (let j = 0; j < Q.length; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; if (j + 1 < Q.length) I.push(a, b, a + N, b, b + N, a + N); else I.push(a, b, Q.length * N); } const c = F.mesh(P, I, { col: C2, uv: U2, rough: Float32Array.from({ length: P.length / 3 }, () => .42) }); c.patched = true; F.light(c, { reach: .2, rays: 24, sun: KEY, spread: 16 }); return c; })(), nc = cap.pos.length / 3, capAge = new Int8Array(4 * nc); for (let i = 0; i < nc; i++) { const [a, b] = ageShift(cap.pos[3 * i], cap.pos[3 * i + 1]); capAge.set([S8(a), S8(b), 0, 0], 4 * i); }
write('organ', { meshes: { face: m, cap }, arrays: { faceFe: Uint8Array.from(M.fe), faceRe: re, faceAge: age, capFe: Uint8Array.from({ length: 4 * nc }, (_, i) => [255, 5, 0, 0][i & 3]), capRe: new Uint16Array(2 * nc), capAge }, images: { face: pic }, meta: { cob: [[PIC.cob[0] / PIC.w, PIC.cob[1] / PIC.h], [PIC.s / PIC.w, PIC.s / PIC.h]], feats: FEATS.map(f => [f.kind, +f.x.toFixed(4), +f.y.toFixed(4), +base(f).toFixed(4), f.r, f.rank === undefined ? -1 : f.rank]), scars: FEATS.filter(f => isScar(f) || f.kind === 'luteum').map(f => [f.id, f.r]), hills, scarW: SCAR_W, scarE: SCAR_E, scar: [[(PIC.scar[0] + 0) / PIC.w, PIC.scar[1] / PIC.h], [PIC.ss / PIC.w, PIC.ss / PIC.h], uvStroma(.345, .150), [.20 * PIC.ppu / PIC.w, -.20 * PIC.ppu / PIC.h], [(PIC.ss + 2) / PIC.w, (PIC.ss + 2) / PIC.h], [PIC.one[0] / PIC.w, PIC.one[1] / PIC.h], [PIC.s / PIC.w, PIC.s / PIC.h]], pic: [PIC.w, PIC.h], bed: (f => col3(f.x, f.y))(FEATS.find(f => f.kind === 'luteum')) } });
