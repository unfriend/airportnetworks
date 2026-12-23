// What holds the ovary in its place (set organ): the tube arching over it with its fringe, the ligament to the womb, the thin sheet
// between them with its tree of vessels, the vessels of the stalk, and the arteries and veins that run through the marrow of the
// cut face. It fades out where it is cut off. usage: node organ-place.mjs   -> data/organplace.bin
//   aSo   u8 x 4   sways (0 still .. 255), its phase, how much is there (255 all, 0 faded out), how firmly bound to the ovary (it shrinks with it)
//   aVe   for the vessels: s8 x 4: from the surface to the middle of the vessel (of 0.08), and which goes when: 0 first .. 127 never
import { F, KEY, write } from './lib.mjs';
import { FEATS, dish, rimAt, inside, radius, hyp } from './organ-plan.mjs';
import { jpg } from './organ-paint.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, mix3, TAU, lin, norm, cross, dot, add, mul, sub, mad } = F;
const n1 = noise3(101), n2 = noise3(102), n3 = noise3(103);
const C = { tube: lin('#c97f78'), tubeL: lin('#dba79b'), tubeD: lin('#a5504e'), fim: lin('#d27a72'), fimD: lin('#a8444a'), fimE: lin('#f3c3b2'), lig: lin('#dcb9a6'), ligD: lin('#b88576'), art: lin('#b4473c'), artL: lin('#d9907c'), vein: lin('#7d4350'), veinL: lin('#ab7a7c') };
const B = { pos: [], col: [], rough: [], thick: [], uv: [], idx: [], so: [] }, mk = () => ({ pos: [], col: [], rough: [], thick: [], uv: [], idx: [], so: [] });
const pt = (M, p, c, ro, th, uv, so) => { const i = M.pos.length / 3; M.pos.push(...p); M.col.push(...c); M.rough.push(ro); M.thick.push(1 - clamp(th)); M.uv.push(...uv); M.so.push(...so); return i; };
// a smooth curve through points: [x, y, z, r, ...], as many numbers as they have
export function curve(L, n) { const out = [], m = L.length - 1; for (let i = 0; i <= n; i++) { const t = i / n * m, k = Math.min(m - 1, Math.floor(t)), f = t - k, p = [L[Math.max(0, k - 1)], L[k], L[k + 1], L[Math.min(m, k + 2)]]; out.push(p[1].map((v, q) => { const a = p[0][q], b = p[1][q], c = p[2][q], d = p[3][q]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); })); } return out; }
// frames along a line of places that do not twist
export function frames(P) { const n = P.length, T = P.map((p, i) => norm(sub(P[Math.min(n - 1, i + 1)].slice(0, 3), P[Math.max(0, i - 1)].slice(0, 3)))), N = []; let u = norm(cross(T[0], Math.abs(T[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0])); for (let i = 0; i < n; i++) { u = norm(sub(u, mul(T[i], dot(u, T[i])))); N.push([T[i], u, cross(T[i], u)]); } return N; }

// ================================================================ the tube ==
// from the womb (left, thin, lost in the dark) up over the ovary, wider and wider, down at the right end, where it opens
export const TUBE = curve([[-2.75, .62, -.62, .060], [-2.15, .80, -.56, .068], [-1.55, 1.06, -.47, .082], [-.95, 1.24, -.44, .105], [-.35, 1.36, -.40, .130], [.25, 1.46, -.36, .150], [.82, 1.44, -.28, .172], [1.28, 1.26, -.16, .182], [1.55, .94, -.02, .176], [1.60, .62, .08, .165], [1.53, .38, .14, .172]], 120);
const SOFT = mk();
{
  const Fr = frames(TUBE), S = 26, n = TUBE.length, id = []; let L = 0;
  TUBE.forEach((p, i) => {
    if (i) L += hyp(p[0] - TUBE[i - 1][0], p[1] - TUBE[i - 1][1], p[2] - TUBE[i - 1][2]); const t = i / (n - 1), [T, u, v] = Fr[i], big = smooth(.35, .75, t); id.push([]);
    // it winds a little, swells and narrows unevenly
    const wx = .035 * big * n1(2.1 * L, 1, 0), wy = .040 * big * n1(2.3 * L, 5, 0);
    for (let k = 0; k < S; k++) {
      const a = k / S * TAU, c = Math.cos(a), s = Math.sin(a), dir = add(mul(u, c), mul(v, s)); const swell = 1 + .20 * big * fbm(n1, 2.6 * L, .8 * c, .8 * s, 2) + .07 * fbm(n2, 7 * L, 1.8 * c, 1.8 * s, 2), r = p[3] * swell, q = [p[0] + u[0] * wx + v[0] * wy + dir[0] * r, p[1] + u[1] * wx + v[1] * wy + dir[1] * r, p[2] + u[2] * wx + v[2] * wy + dir[2] * r];
      const m = fbm(n2, 3 * q[0], 3 * q[1], 3 * q[2], 3), col = mix3(mix3(C.tube, C.tubeL, smooth(-.2, .5, m)), C.tubeD, clamp(.5 * smooth(.1, .6, fbm(n3, 2 * q[0], 2 * q[1] + 3, 2 * q[2], 3)) + .35 * smooth(.8, 1, t)));
      id[i].push(pt(SOFT, q, col, .44, .12, [.12 + .76 * clamp(L / 5.6), .16 + .30 * Math.abs(1 - 2 * k / S)], [0, 0, 255 * smooth(.02, .30, t), 0]));
    }
  });
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k < S; k++) { const l = (k + 1) % S; SOFT.idx.push(id[i][k], id[i][l], id[i + 1][k], id[i][l], id[i + 1][l], id[i + 1][k]); }
  // ---- the mouth: it flares, turns over, and its folded lining runs inside; the leaves of the fringe stand on the edge
  const e = TUBE[n - 1].slice(), [T0, u, v] = Fr[n - 1], ax = norm(add(T0, [-.22, -.05, .25])), U = norm(sub(u, mul(ax, dot(u, ax)))), V = cross(ax, U), mouth = [], S2 = 52, R = [[-.015, .985, 1], [.05, 1.08, 1], [.11, 1.25, .9], [.16, 1.46, .5], [.17, 1.53, 0], [.135, 1.36, 0], [.03, .95, 0], [-.10, .60, 0], [-.22, .25, 0]];
  R.forEach(([h, k, out], j) => { mouth.push([]); for (let i = 0; i < S2; i++) { const a = i / S2 * TAU, c = Math.cos(a), s = Math.sin(a), pl = out ? 0 : .07 * Math.cos(6 * a + 1.5 * n1(c, s, 3)), r = e[3] * k * (1 + pl + (j ? .07 * fbm(n1, 2 * c, 2 * s, 7, 2) : 0)), D = add(mul(U, c), mul(V, s)), q = add(add(e.slice(0, 3), mul(ax, h)), mul(D, r)); const col = out ? mix3(C.fim, C.tube, out) : mix3(C.fim, C.fimD, smooth(4, 7, j)); mouth[j].push(pt(SOFT, q, col, .36, out ? .2 : .3, [.88 - .01 * j, .16 + .30 * Math.abs(1 - 2 * i / S2)], [0, 0, 255, 0])); } });
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < S2; i++) { const l = (i + 1) % S2; SOFT.idx.push(mouth[j][i], mouth[j][l], mouth[j + 1][i], mouth[j][l], mouth[j + 1][l], mouth[j + 1][i]); }
  // ---- the fringe: thin leaves with a channel down the middle and a frill that grows towards the edge, no two alike; soft, they hang and spread
  const r = rng(808), leaf = (a, o) => {
    const D = add(mul(U, Math.cos(a)), mul(V, Math.sin(a))), nu = o.nu, nv = o.nv, sd = r() * 50; let p = add(add(e.slice(0, 3), mul(ax, o.h)), mul(D, e[3] * o.q)), d = norm(add(mul(ax, o.f), D)); const path = [], W = [], st = o.L / nu;
    // each hangs its own way: outwards, over the edge, then down and in, and curls a little
    const fall = norm(add([-.25, -1, .1], mul(D, o.out))), side0 = norm(cross(ax, D)); for (let i = 0; i <= nu; i++) { const t = i / nu; path.push(p); W.push(d); d = norm(add(d, mul(add(fall, [n1(1.7 * t, sd, 1) * .8, n1(1.7 * t, sd, 5) * .5, n1(1.7 * t, sd, 9) * .8]), st * o.dr * (.5 + t)))); p = add(p, mul(d, st)); }
    // a ribbon that widens to a blunt round end, frilled all round its edge like a leaf of lettuce: more edge than there is room for
    const ids = [], p1 = r() * 9; for (let i = 0; i <= nu; i++) {
      const t = i / nu, T = W[i]; let sv = norm(sub(side0, mul(T, dot(side0, T)))), nn = cross(T, sv); const tw = o.tw * t * t, s2 = add(mul(sv, Math.cos(tw)), mul(nn, Math.sin(tw))); nn = cross(T, s2);
      const w = o.W * (.42 + .78 * smooth(0, .8, t)) * (1 - .42 * Math.max(0, (t - .72) / .28) ** 2) * (1 + .16 * n1(5 * t, sd, 3)); ids.push([]);
      for (let j = 0; j <= nv; j++) {
        const q = Math.sin((2 * j / nv - 1) * 1.35) / Math.sin(1.35), aq = Math.abs(q), al = Math.atan2(1.6 * q * w, (t - .25) * o.L), far = Math.max(aq ** 2.2, smooth(.60, 1, t)), rise = smooth(.26, .60, t), am = o.ru * rise * far;
        const ph = o.k * al + p1 + 1.8 * n1(1.7 * al + sd, 2 * t, 1), wv = Math.sin(ph) + .45 * Math.sin(1.9 * ph + sd) * far, lobe = Math.cos(ph) * am * .55;   // (it leans to and fro as it rises and falls)
        const P0 = add(add(add(path[i], mul(s2, q * (w + lobe))), mul(T, (1 - q * q) * .35 * w * t * t + lobe * smooth(.7, 1, t))), mul(nn, -o.ch * w * q * q + am * wv)); const deep = smooth(.75, .0, t), str = n2(7 * q + sd, 2.2 * t, 2), edgy = Math.max(aq ** 5, smooth(.88, 1, t));
        const col = mix3(mix3(mix3(C.fim, C.tube, clamp(.35 + .5 * str)), C.fimD, clamp(.45 * deep * (1 - .5 * aq) + .22 * smooth(.25, .0, aq))), C.fimE, .70 * edgy);
        ids[i].push(pt(SOFT, P0, col, .42, .25 + .6 * edgy, [.30 + .16 * q + .05 * (sd % 3), .30 + .40 * t], [Math.round(255 * Math.max(t, .012)), Math.round(255 * r0(a)), 255, Math.round(255 * (q * .5 + .5))]));
      }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a1 = ids[i][j], b = ids[i][j + 1], c = ids[i + 1][j + 1], d1 = ids[i + 1][j]; if (j < nv / 2) SOFT.idx.push(a1, b, d1, b, c, d1); else SOFT.idx.push(a1, b, c, a1, c, d1); }
  }, r0 = a => (a / TAU % 1 + 1) % 1;
  const N = 20; for (let i = 0; i < N; i++) leaf((i + .6 * r()) / N * TAU, { h: .155 - .03 * (i % 2), q: 1.42 - .14 * (i % 2), f: .15 + .8 * r(), L: .30 + .28 * r(), W: .050 + .030 * r(), nu: 22, nv: 12, dr: 2.0 + 2.0 * r(), out: .30 + .7 * r(), tw: (r() - .5) * 2.2, ru: .017 + .010 * r(), k: 6.5 + 4 * r(), ch: .3 + .5 * r() });
  for (let i = 0; i < 13; i++) leaf((i + .6 * r()) / 13 * TAU + .3, { h: .12, q: 1.10, f: 1.4 + 1.1 * r(), L: .24 + .20 * r(), W: .038 + .022 * r(), nu: 16, nv: 10, dr: 1.3 + 1.4 * r(), out: .15 + .5 * r(), tw: (r() - .5) * 2.4, ru: .013 + .008 * r(), k: 5.5 + 3 * r(), ch: .4 + .5 * r() });
}
// ================================================== the ligament to the womb ==
{
  const Q = curve([[-.70, .10, -.10, .105], [-.98, .17, -.17, .072], [-1.35, .27, -.27, .058], [-1.80, .38, -.38, .056], [-2.35, .48, -.50, .060], [-2.75, .54, -.60, .064]], 44), Fr = frames(Q), S = 16, id = []; let L = 0;
  Q.forEach((p, i) => { if (i) L += .046; const t = i / 44, [, u, v] = Fr[i]; id.push([]); for (let k = 0; k < S; k++) { const a = k / S * TAU, c = Math.cos(a), s = Math.sin(a), r = p[3] * (1 + .12 * n1(1.5 * L, 2.6 * c, 2.6 * s) + .10 * n2(1.0 * L, 5 * c, 5 * s)), q = add(p.slice(0, 3), add(mul(u, c * r), mul(v, s * r * .8))), m = n2(.9 * L, 4.5 * c, 4.5 * s); id[i].push(pt(SOFT, q, mix3(C.lig, C.ligD, smooth(-.3, .5, m)), .42, .1, [.2 + .5 * t, .60 + .16 * Math.abs(1 - 2 * k / S)], [0, 0, 255 * smooth(1, .55, t), 255 * smooth(.45, .0, t)])); } });
  for (let i = 0; i < 44; i++) for (let k = 0; k < S; k++) { const l = (k + 1) % S; SOFT.idx.push(id[i][k], id[i][l], id[i + 1][k], id[i][l], id[i + 1][l], id[i + 1][k]); }
}
// ============================================================== vessels ==
const VES = mk(), VE = [];
// one vessel along a curve of [x, y, z, r]: go: 0 .. 1, when it goes with age (1 never); bind: how it shrinks with the ovary; show(t)
function vessel(Q, { sides = 8, art, go = 1, bind = () => 0, show = () => 1, kind = 3 }) {
  const Fr = frames(Q), n = Q.length, id = []; let L = 0; Q.forEach((p, i) => { if (i) L += hyp(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1], p[2] - Q[i - 1][2]); const t = i / (n - 1), [, u, v] = Fr[i]; id.push([]); for (let k = 0; k < sides; k++) { const a = k / sides * TAU, d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), r = p[3] * (1 + (art ? .05 : .22) * n1(9 * L, a, 4)), q = add(p.slice(0, 3), mul(d, r)), m = fbm(n2, 6 * q[0], 6 * q[1], 6 * q[2], 2), c = art ? mix3(C.art, C.artL, smooth(-.3, .5, m)) : mix3(C.vein, C.veinL, smooth(-.2, .6, m)); id[i].push(pt(VES, q, c, .34, .25, [.5, .5], [0, 0, 255 * show(t), 255 * bind(t)])); const s8 = x => Math.max(-127, Math.min(127, Math.round(x / .08 * 127))); VE.push(s8(-d[0] * r), s8(-d[1] * r), s8(-d[2] * r), Math.round(127 * go)); } });
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k < sides; k++) { const l = (k + 1) % sides; VES.idx.push(id[i][k], id[i][l], id[i + 1][k], id[i][l], id[i + 1][l], id[i + 1][k]); }
}
const coil = (P, amp, turns, seed, n) => { const Q = curve(P, n), Fr = frames(Q); return Q.map((p, i) => { const t = i / n, [, u, v] = Fr[i], a = turns * TAU * t + 1.3 * n1(5 * t, seed, 1), k = amp * (.75 + .5 * n1(6 * t, seed, 4)) * smooth(0, .08, t); return [...add(p.slice(0, 3), add(mul(u, Math.cos(a) * k), mul(v, Math.sin(a) * k))), p[3]]; }); };
const r = rng(515);
// the pair that comes along the upper right (in the fold that hangs the ovary up) and runs along the hilum: a winding artery, veins in a tangle round it
const ART = [[2.55, 1.28, -1.02, .030], [2.0, 1.02, -.80, .029], [1.5, .84, -.62, .028], [1.08, .72, -.44, .027], [.62, .69, -.34, .026], [.15, .655, -.30, .024], [-.35, .575, -.30, .021], [-.82, .47, -.34, .018], [-1.5, .56, -.45, .015], [-2.3, .60, -.55, .013]];
const fadeEnds = t => smooth(.02, .17, t) * smooth(.98, .80, t), nearO = P => t => { const q = curve(P, 40)[Math.round(40 * t)]; return smooth(1.35, .55, hyp(q[0] - .02, (q[1] - .5))) * .75; };
vessel(coil(ART, .044, 29, 3, 270), { sides: 6, art: true, bind: nearO(ART), show: fadeEnds });
for (let k = 0; k < 6; k++) { const Q = ART.map(([x, y, z, q], i) => [x + .10 * (r() - .5), y + [.075, -.05, .02, .10, -.02, .05][k] + .10 * (r() - .5), z + [.05, .02, -.12, -.05, -.10, .09][k] + .08 * (r() - .5), .030 * (.55 + .8 * r()) * (1 - .45 * i / 9)]); vessel(coil(Q, .050, 9 + 6 * r(), 20 + k, 120), { sides: 6, art: false, bind: nearO(Q), show: fadeEnds }); }
const obst = FEATS.filter(f => f.group !== 3), clear = (x, y, q) => obst.every(f => hyp(x - f.x, y - f.y) > f.r * 1.05 + q);
const HILS = []; for (let i = 0; i < 17; i++) HILS.push([-.56 + (i + .9 * r()) * .066, true]); for (let i = 0; i < 15; i++) HILS.push([-.54 + (i + .9 * r()) * .074, false]);
HILS.forEach(([x, art], i) => {
  const top = rimAt(Math.atan2(.52, x)) * Math.sin(Math.atan2(.52, x)), z0 = -.07 - .24 * r(), x1 = x + .34 * (r() - .5), q = (art ? .0075 : .0105) * (.75 + .7 * r()), p = [[x1 + .05 * (r() - .5), .67 - .16 * Math.abs(x) * (x < 0 ? 1.3 : -.2), -.27 - .1 * r(), q * 1.25], [mix(x, x1, .6), .62 - .13 * Math.abs(x) * (x < 0 ? 1.2 : 0), -.20 + .06 * r(), q * 1.15], [x, top + .02, z0, q], [x * .98, top - .11, z0 - .02, q * .9]];
  vessel(coil(p, art ? .010 + .012 * r() : .010, art ? 4 + 4 * r() : 1.5 + 1.5 * r(), 40 + i, art ? 36 : 14), { sides: 5, art, bind: t => mix(.75, 1, smooth(0, .7, t)), go: i % 4 === 1 ? .3 + .5 * r() : 1 });
});
// those that run through the marrow: in through the hilum, winding down over the cut, dividing, dipping under it and coming up again
let runs = 0; const been = []; const walk = (x, y, a, q, art, L, gen, go) => {
  const P = [], me = runs + 1000 * gen + Math.floor(r() * 1e6); let left = L, ph = r() * 9; const st = .010; for (let i = 0; left > 0; i++, left -= st) {
    // away from the follicles and scars and from the other vessels, on the whole outwards from the hilum
    let fx = 0, fy = 0; for (const f of obst) { const dx = x - f.x, dy = y - f.y, d = hyp(dx, dy), g = d - f.r - q; if (g < .09) { const k = Math.exp(-g / .022); fx += dx / d * k; fy += dy / d * k; } }
    for (const [bx, by, bm] of been) { if (bm === me) continue; const dx = x - bx, dy = y - by, d = hyp(dx, dy); if (d < .08 && d > 1e-5) { const k = .20 * Math.exp(-d / .024); fx += dx / d * k; fy += dy / d * k; } }
    const want = Math.atan2(y - .62, x - .02), turn = Math.atan2(Math.sin(want - a), Math.cos(want - a)); a += .20 * n1(6 * x + ph, 6 * y, 3) + .05 * turn + clamp(Math.cos(a) * fy - Math.sin(a) * fx, -.8, .8) * .5; x += Math.cos(a) * st; y += Math.sin(a) * st; if ((i > 12 && inside(x, y) > .90) || !clear(x, y, q * .6)) break;
    const t = 1 - left / L, w = q * (1 - .6 * t), cork = art ? .9 * w * Math.sin(i * st / (6 * q) * TAU * .5 + ph) : .3 * w * Math.sin(i * .3), z = dish(x, y) + w * (-.42 + 1.0 * n2(5.5 * x + ph, 5.5 * y, 8)) - 1.7 * w * smooth(.80, 1, t) - (i < 7 && gen ? w * .6 : 0); P.push([x - Math.sin(a) * cork, y + Math.cos(a) * cork, z, w]); if (i % 2) been.push([x, y, me]);
    if (gen < 3 && i > 6 && r() < .034 && left > .10) walk(x, y, a + (r() < .5 ? 1 : -1) * (.45 + .4 * r()), w * (.55 + .25 * r()), art, left * (.55 + .4 * r()), gen + 1, go * (.35 + .5 * r()));
  }
  if (P.length > 9) { P[P.length - 1][3] *= .35; runs++; vessel(P, { sides: 5, art, go, bind: () => 1, kind: 3 }); }
};
for (let i = 0; i < 16; i++) { const x = -.42 + i * .052 + .02 * r(), art = i % 2 === 0, y = rimAt(Math.atan2(.52, x)) * Math.sin(Math.atan2(.52, x)) - .012; walk(x, y, Math.atan2(y - .62, x - .02), (art ? .0066 : .0090) * (.7 + .8 * r()), art, .30 + .55 * r(), 0, [1, .5, .9, 1, .6, .35, .8, 1][i % 8]); }
console.log(runs, 'vessels run over the cut');
// ============================================================ the sheet ==
// from the tube down behind the ovary, out to the left and right, thinner and thinner to nothing. Its picture: arteries (red), veins (green), fibres and fat (blue)
const VEIL = mk(); {
  const NU = 56, NV = 30, top = curve(TUBE.filter((_, i) => i % 6 === 0 && i < 118).map(p => [p[0], p[1] - .5 * p[3], p[2] - .03]).concat([[1.95, 1.15, -.60], [2.7, 1.45, -1.05]]), NU), low = curve([[-2.9, -1.35, -.95], [-2.2, -1.35, -.90], [-1.5, -1.30, -.86], [-.8, -1.22, -.82], [0, -1.15, -.80], [.7, -1.05, -.80], [1.3, -.90, -.84], [1.9, -.55, -.95], [2.8, .1, -1.2]], NU), id = [];
  for (let j = 0; j <= NV; j++) { const t = j / NV; id.push([]); for (let i = 0; i <= NU; i++) { const s = i / NU, a = top[i], b = low[i], hang = Math.sin(Math.PI * t), p = [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t ** 1.3) - .16 * hang * smooth(0, .3, s) + .05 * fbm(n1, 2.2 * s * 3, 2.4 * t, 1, 3) * hang * 2 + .030 * Math.sin(26 * s + 4 * n1(3 * s, 2 * t, 6)) * smooth(.1, .5, t)];
    const e = smooth(0, .17, s) * smooth(.84, .64, s + .05 * n1(4 * t, 3, 8)) * smooth(1, .45, t + .12 * n1(5 * s, 3, 3)), th = .5 + .5 * n2(4 * s, 4 * t, 2); id[j].push(pt(VEIL, p, mix3(C.lig, C.tube, .5 * th), .3, .5, [s, t], [0, 0, 255 * e, 0])); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) VEIL.idx.push(id[j][i], id[j + 1][i], id[j][i + 1], id[j][i + 1], id[j + 1][i], id[j + 1][i + 1]);
}
export function paintVeil() {
  const W = 896, H = 512, r = rng(66), A = [new Float32Array(W * H), new Float32Array(W * H)], T = new Float32Array(W * H), k1 = noise3(111), k2 = noise3(112);
  const dab = (L, x, y, w, a) => { const R = Math.ceil(w + 1.5); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const xi = Math.round(x) + i, yi = Math.round(y) + j; if (xi < 0 || yi < 0 || xi >= W || yi >= H) continue; const g = a * (1 - smooth(w - .6, w + .8, hyp(xi - x, yi - y))), k = yi * W + xi; if (g > L[k]) L[k] = g; } };
  const run = (L, x, y, a, w, left, gen, aim) => { const ph = r() * 9; let turn = 0; const l0 = left; while (left-- > 0 && w > .4) { turn = .9 * turn + (r() - .5) * .10; const want = Math.atan2(Math.sin(aim - a), Math.cos(aim - a)); a += .4 * turn + .030 * want + .022 * Math.sin(ph + left * .05); x += 1.3 * Math.cos(a); y += 1.3 * Math.sin(a); if (x < 0 || y < 0 || x >= W || y >= H) return; dab(L, x, y, w, .95 - .35 * gen / 4); w *= .9982; if (r() < .017 && gen < 3) { const sg = r() < .5 ? 1 : -1; run(L, x, y, a + sg * (.35 + .35 * r()), w * (.45 + .25 * r()), left * (.4 + .4 * r()), gen + 1, aim + sg * .5 * r()); w *= .92; } } };
  // arcades: from the hilum's line (a third of the way down) up to the tube, and down into the broad sheet
  for (let i = 0; i < 10; i++) { const x = W * (.12 + .70 * (i + .6 * r()) / 10), y = H * (.36 + .05 * r()); run(A[0], x, y, -Math.PI / 2 + (r() - .5) * .8, 1.3 + 1.1 * r(), 260, 0, -Math.PI / 2); if (i % 2) run(A[0], x, y + 20, Math.PI / 2 + (r() - .5) * .9, 1.0 + .8 * r(), 330, 0, Math.PI / 2); run(A[1], x + 14 * (r() - .2), y + 6, -Math.PI / 2 + (r() - .5) * .9, 1.4 + 1.2 * r(), 250, 0, -Math.PI / 2); if (i % 2) run(A[1], x + 12, y + 20, Math.PI / 2 + (r() - .5) * .9, 1.2 + 1.0 * r(), 330, 0, Math.PI / 2); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W * 6, v = y / H * 3.4, f = Math.abs(fbm(k1, 1.5 * u + 2 * k2(u, v, 1), 7 * v, 1, 3)); T[y * W + x] = .34 + .30 * fbm(k2, 1.1 * u, 1.1 * v, 4, 4) + .22 * smooth(.16, 0, f); }
  const px = Buffer.alloc(3 * W * H); for (let i = 0; i < W * H; i++) { px[3 * i] = Math.round(255 * clamp(A[0][i])); px[3 * i + 1] = Math.round(255 * clamp(A[1][i])); px[3 * i + 2] = Math.round(255 * clamp(T[i])); } return { w: W, h: H, px };
}
if (process.argv[1] && process.argv[1].endsWith('organ-place.mjs')) {
  const mesh = (M, o) => { const m = F.mesh(M.pos, M.idx, { col: M.col, rough: M.rough, uv: M.uv }); m.patched = true; if (o) F.light(m, { reach: o.reach, rays: 56, sun: KEY, spread: 18, bvh: o.bvh }); m.thick = Float32Array.from(M.thick); m.thickMax = 1; return m; };
  const soft = mesh(SOFT, { reach: .16 }); for (let i = 0; i < soft.ao.length; i++) if (SOFT.so[4 * i] > 0) { soft.ao[i] = .38 + .62 * soft.ao[i]; soft.sun[i] = .22 + .78 * soft.sun[i]; }   // (thin leaves let light through)
  const ves = mesh(VES, { reach: .10 }), veil = mesh(VEIL);
  const u8 = a => Uint8Array.from(a, v => Math.max(0, Math.min(255, Math.round(v))));
  write('organplace', { meshes: { soft, ves, veil }, arrays: { softSo: u8(SOFT.so), vesSo: u8(VES.so), vesVe: Int8Array.from(VE), veilSo: u8(VEIL.so) }, images: { veil: jpg(paintVeil(), 66) } });
}
