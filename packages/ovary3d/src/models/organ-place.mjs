// What holds the ovary in its place (set organ): the tube arching over it with its fringe, the ligament to the womb, the thin sheet
// between them with its tree of vessels, the vessels of the stalk. It fades out where it is cut off. usage: node organ-place.mjs   -> data/organplace.bin
//   aSo   u8 x 4   sways (0 still .. 255), its phase, how much is there (255 all, 0 faded out), how firmly bound to the ovary (it shrinks with it)
//   aVe   for the vessels: s8 x 4: from the surface to the middle of the vessel (of 0.08), and which goes when: 0 first .. 127 never
import { F, KEY, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { magic: 'OVA1' });
import { rimAt, radius, hyp } from './organ-plan.mjs';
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
export const TUBE = curve([[-2.75, .62, -.62, .060], [-2.15, .80, -.56, .068], [-1.55, 1.06, -.47, .082], [-.95, 1.24, -.44, .105], [-.35, 1.36, -.40, .130], [.25, 1.46, -.36, .150], [.82, 1.44, -.28, .172], [1.28, 1.26, -.16, .182], [1.55, .94, -.02, .176], [1.60, .62, .08, .165], [1.49, .38, .17, .172]], 120);
const SOFT = mk(); let FRINGE; const OUTER = [];
{
  const Fr = frames(TUBE), S = 26, n = TUBE.length, id = []; let L = 0;
  const skinCol = (q, t) => mix3(mix3(C.tube, C.tubeL, smooth(-.2, .5, fbm(n2, 3 * q[0], 3 * q[1], 3 * q[2], 3))), C.tubeD, clamp(.5 * smooth(.1, .6, fbm(n3, 2 * q[0], 2 * q[1] + 3, 2 * q[2], 3)) + .35 * smooth(.8, 1, t)));
  TUBE.forEach((p, i) => {
    if (i) L += hyp(p[0] - TUBE[i - 1][0], p[1] - TUBE[i - 1][1], p[2] - TUBE[i - 1][2]); const t = i / (n - 1), [T, u, v] = Fr[i], big = smooth(.35, .75, t); id.push([]);
    // it winds a little, swells and narrows unevenly
    const last = smooth(.99, .86, t), wx = (.03 + .055 * big) * last * n1(2.0 * L, 1, 0), wy = (.03 + .075 * big) * last * n1(2.2 * L, 5, 0);   // (last: at its end it is the mouth's plain ring)
    for (let k = 0; k < S; k++) {
      const a = k / S * TAU, c = Math.cos(a), s = Math.sin(a), dir = add(mul(u, c), mul(v, s)); const swell = 1 + last * ((.10 + .20 * big) * fbm(n1, 2.6 * L, .8 * c, .8 * s, 2) + .09 * fbm(n2, 6 * L, 1.8 * c, 1.8 * s, 2)), r = p[3] * swell, q = [p[0] + u[0] * wx + v[0] * wy + dir[0] * r, p[1] + u[1] * wx + v[1] * wy + dir[1] * r, p[2] + u[2] * wx + v[2] * wy + dir[2] * r];
      const col = skinCol(q, t);
      id[i].push(pt(SOFT, q, col, .44, .12, [.12 + .76 * clamp(L / 5.6), .16 + .30 * Math.abs(1 - 2 * k / S)], [0, 0, 255 * smooth(.02, .30, t), 0]));
    }
  });
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k < S; k++) { const l = (k + 1) % S; SOFT.idx.push(id[i][k], id[i][l], id[i + 1][k], id[i][l], id[i + 1][l], id[i + 1][k]); }
  // ---- the mouth: it flares, turns over, and its folded lining runs inside; the leaves of the fringe stand on the edge
  const e = TUBE[n - 1].slice(), [T0, u, v] = Fr[n - 1], ax = norm(add(T0, [-.13, -.03, .15])), U = norm(sub(u, mul(ax, dot(u, ax)))), V = cross(ax, U), mouth = [], S2 = 52, R = [[0, 1, 1, 1], [.045, 1.03, 1, .8], [.09, 1.11, 1, .5], [.135, 1.27, .9, .2], [.170, 1.46, .5], [.182, 1.53, 0], [.170, 1.36, 0], [.08, .92, 0], [-.10, .60, 0], [-.22, .25, 0]];
  R.forEach(([h, k, out, str = 0], j) => { mouth.push([]); for (let i = 0; i < S2; i++) { const a = i / S2 * TAU, c = Math.cos(a), s = Math.sin(a), AX2 = norm(add(mul(ax, 1 - str), mul(T0, str))), U2 = norm(sub(u, mul(AX2, dot(u, AX2)))), V2 = cross(AX2, U2), pl = out ? 0 : .07 * Math.cos(6 * a + 1.5 * n1(c, s, 3)), r = e[3] * k * (1 + pl + (1 - str) * .07 * fbm(n1, 2 * c, 2 * s, 7, 2)), D = add(mul(U2, c), mul(V2, s)), q = add(add(e.slice(0, 3), mul(AX2, h)), mul(D, r)); const col = out ? mix3(C.fim, skinCol(q, 1), out) : mix3(C.fim, C.fimD, smooth(5, 8, j)); mouth[j].push(pt(SOFT, q, col, .36, out ? .2 : .3, [.88 - .01 * j, .16 + .30 * Math.abs(1 - 2 * i / S2)], [0, 0, 255, 0])); } });
  for (let j = 0; j < 4; j++) OUTER.push(...mouth[j]); OUTER.push(...id[n - 1], ...id[n - 2], ...id[n - 3]);
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < S2; i++) { const l = (i + 1) % S2; SOFT.idx.push(mouth[j][i], mouth[j][l], mouth[j + 1][i], mouth[j][l], mouth[j + 1][l], mouth[j + 1][i]); }
  // the fringe itself is not in the file: its leaves are bent and frilled where they are drawn (sets/organ.js, orgLeaf); they need the mouth's place
  FRINGE = { e: e.slice(0, 4), ax, u: U, v: V };
}
// ================================================== the ligament to the womb ==
// a flat firm band, no cord: wide where it goes over into the ovary, thin at its edges, a few strands along it; it lies in the sheet, which goes over it (below)
const LIG = curve([[-.60, .10, -.14, .19], [-.88, .17, -.21, .108], [-1.28, .22, -.32, .070], [-1.80, .37, -.41, .058], [-2.35, .44, -.55, .062], [-2.75, .53, -.64, .068]], 44);
{
  const S = 18, id = []; let L = 0;
  LIG.forEach((p, i) => { if (i) L += .046; const t = i / 44, q0 = LIG[Math.max(0, i - 1)], q1 = LIG[Math.min(44, i + 1)], T = norm(sub(q1.slice(0, 3), q0.slice(0, 3))), v = norm(sub([.10, 0, 1], mul(T, dot([.10, 0, 1], T)))), u = cross(v, T); id.push([]);
    for (let k = 0; k < S; k++) { const a = k / S * TAU, c = Math.cos(a), s = Math.sin(a), w = p[3] * (1 + .22 * n1(1.8 * L, 2 * s, 3) + .10 * n2(5 * L, 2 * c, 4)), st = Math.sin(9 * c + 1.2 * n1(1.4 * L, c, 5)), h = p[3] * (.30 + .08 * smooth(.3, 0, t)) * Math.sign(s) * Math.abs(s) ** 1.4 * (1 + .30 * st), q = add(p.slice(0, 3), add(mul(u, c * w), mul(v, h))), m = .5 * st + .8 * n2(.9 * L, 4.5 * c, 4.5 * s); id[i].push(pt(SOFT, q, mix3(mix3(C.lig, C.tube, .55), mix3(C.ligD, C.tubeD, .35), clamp(.55 + .55 * m)), .66, .1, [.2 + .5 * t, .60 + .16 * Math.abs(1 - 2 * k / S)], [0, 0, 255 * smooth(1, .55, t), 255 * smooth(.45, .0, t)])); } });
  for (let i = 0; i < 44; i++) for (let k = 0; k < S; k++) { const l = (k + 1) % S; SOFT.idx.push(id[i][k], id[i][l], id[i + 1][k], id[i][l], id[i + 1][l], id[i + 1][k]); }
}
// ================================================ the fold's root at the hilum ==
// where the sheet that carries the vessels goes over into the ovary: a soft low ridge, uneven, that thins out upwards. It stays when the rest is not shown (aSo.x)
{
  const n = 72, prof = [[-1.15, -.012], [-.72, .010], [-.40, .034], [-.16, .062], [.02, .078], [.18, .060], [.40, .030], [.70, .008], [1.1, -.012]], id = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = mix(-.56, .50, t), e = Math.sin(Math.PI * t) ** .45, w = (.090 + .030 * n1(5 * x, 2, 1)) * e, zc = -.175 + .03 * n2(3 * x, 1, 5); id.push([]);
    for (const [u, h] of prof) { const z = zc + u * w, l0 = [x, .50, z]; let y = .5; for (let k = 0; k < 12; k++) { const l = hyp(x, y, z), R = radius([x / l, y / l, z / l], 0); y = Math.sqrt(Math.max(.01, R * R - x * x - z * z)); } const up = h * e * (1 + .55 * n1(9 * x, 3 * u, 4) + .25 * n3(23 * x, 5 * u, 2)), q = [x + .02 * n2(8 * x, 2 * u, 9), y + up, z + .02 * n1(11 * x, u, 7) * e], g = fbm(n2, 7 * x, 3 * u, 3, 3);
      id[i].push(pt(SOFT, q, mix3(mix3(C.lig, C.ligD, smooth(-.3, .4, g)), C.tubeD, .35 * smooth(.1, .5, n3(6 * x, 2 * u, 8))), .44, .3, [.2 + .55 * t, .62 + .05 * u], [255, 0, 255, 255])); } }
  for (let i = 0; i < n; i++) for (let k = 0; k + 1 < prof.length; k++) SOFT.idx.push(id[i][k], id[i][k + 1], id[i + 1][k], id[i][k + 1], id[i + 1][k + 1], id[i + 1][k]);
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
const DRAPE = [];   // (what the sheet goes over: [x, y, z, how far it stands out])
vessel(coil(ART, .026, 31, 3, 270), { sides: 6, art: true, bind: nearO(ART), show: fadeEnds });
for (let k = 0; k < 6; k++) { const Q = ART.map(([x, y, z, q], i) => [x + .10 * (r() - .5), y + [.075, -.05, .02, .10, -.02, .05][k] + .10 * (r() - .5), z + [.05, .02, -.12, -.05, -.10, .09][k] + .08 * (r() - .5), .024 * (.45 + .9 * r()) * (1 - .45 * i / 9)]); vessel(coil(Q, .026, 7 + 5 * r(), 20 + k, 120), { sides: 6, art: false, bind: nearO(Q), show: fadeEnds }); curve(Q, 60).forEach(q => DRAPE.push([q[0], q[1], q[2], q[3] + .034])); }
curve(ART, 60).forEach(q => DRAPE.push([q[0], q[1], q[2], .062])); LIG.forEach(q => DRAPE.push([q[0], q[1], q[2], q[3] * .26 + .012, q[3] * .7])); for (let i = 0; i <= 24; i++) DRAPE.push([mix(-.56, .50, i / 24), .53, -.17, .02]);
const HILS = []; for (let i = 0; i < 17; i++) HILS.push([-.56 + (i + .9 * r()) * .066, true]); for (let i = 0; i < 15; i++) HILS.push([-.54 + (i + .9 * r()) * .074, false]);
HILS.forEach(([x, art], i) => {
  const top = rimAt(Math.atan2(.52, x)) * Math.sin(Math.atan2(.52, x)), z0 = -.07 - .24 * r(), x1 = x + .34 * (r() - .5), q = (art ? .0075 : .0105) * (.75 + .7 * r()), p = [[x1 + .05 * (r() - .5), .67 - .16 * Math.abs(x) * (x < 0 ? 1.3 : -.2), -.27 - .1 * r(), q * 1.25], [mix(x, x1, .6), .62 - .13 * Math.abs(x) * (x < 0 ? 1.2 : 0), -.20 + .06 * r(), q * 1.15], [x, top + .02, z0, q], [x * .98, top - .11, z0 - .02, q * .9]];
  vessel(coil(p, art ? .010 + .012 * r() : .010, art ? 4 + 4 * r() : 1.5 + 1.5 * r(), 40 + i, art ? 36 : 14), { sides: 5, art, bind: t => mix(.75, 1, smooth(0, .7, t)), go: i % 4 === 1 ? .3 + .5 * r() : 1 });
});
// ============================================================ the sheet ==
// from the tube down behind the ovary, out to the left and right, thinner and thinner to nothing. Its picture: arteries (red), veins (green), fibres and fat (blue)
const VEIL = mk(); {
  const NU = 84, NV = 46, top = curve(TUBE.filter((_, i) => i % 6 === 0 && i < 118).map(p => [p[0], p[1] - .5 * p[3], p[2] - .03]).concat([[1.95, 1.15, -.60], [2.7, 1.45, -1.05]]), NU), low = curve([[-2.9, -1.35, -.95], [-2.2, -1.35, -.90], [-1.5, -1.30, -.86], [-.8, -1.22, -.82], [0, -1.15, -.80], [.7, -1.05, -.80], [1.3, -.90, -.84], [1.9, -.55, -.95], [2.8, .1, -1.2]], NU), id = [];
  for (let j = 0; j <= NV; j++) { const t = j / NV; id.push([]); for (let i = 0; i <= NU; i++) { const s = i / NU, a = top[i], b = low[i], hang = Math.sin(Math.PI * t), p = [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t ** 1.3) - .16 * hang * smooth(0, .3, s) + .05 * fbm(n1, 2.2 * s * 3, 2.4 * t, 1, 3) * hang * 2 + .030 * Math.sin(26 * s + 4 * n1(3 * s, 2 * t, 6)) * smooth(.1, .5, t)];
    // it goes over the band and the vessels and carries them: drawn forward where they lie, let go again beside them
    { let z = -9; for (const [x, y, zz, h, w = .02] of DRAPE) { const d = Math.max(0, hyp(p[0] - x, p[1] - y) - w); if (d < .8) z = Math.max(z, zz + h - 1.9 * d * d / (.10 + d)); } if (z > -9) { const k = .05, a = p[2], m = Math.max(a, z); p[2] = m + k * Math.log(Math.exp((a - m) / k) + Math.exp((z - m) / k)) * .5; } }
    const e = smooth(0, .17, s) * smooth(.84, .64, s + .05 * n1(4 * t, 3, 8)) * smooth(1, .45, t + .12 * n1(5 * s, 3, 3)), th = .5 + .5 * n2(4 * s, 4 * t, 2); id[j].push(pt(VEIL, p, mix3(C.lig, C.tube, .5 * th), .3, .5, [s, t], [0, 0, 255 * e, 0])); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) VEIL.idx.push(id[j][i], id[j + 1][i], id[j][i + 1], id[j][i + 1], id[j + 1][i], id[j + 1][i + 1]);
}
export function paintVeil() {
  const W = 896, H = 512, r = rng(66), A = [new Float32Array(W * H), new Float32Array(W * H)], T = new Float32Array(W * H), k1 = noise3(111), k2 = noise3(112);
  const dab = (L, x, y, w, a) => { const R = Math.ceil(w + 1.5); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const xi = Math.round(x) + i, yi = Math.round(y) + j; if (xi < 0 || yi < 0 || xi >= W || yi >= H) continue; const g = a * (1 - smooth(w - .6, w + .8, hyp(xi - x, yi - y))), k = yi * W + xi; if (g > L[k]) L[k] = g; } };
  const run = (L, x, y, a, w, left, gen, aim) => { const ph = r() * 9; let turn = 0; const l0 = left; while (left-- > 0 && w > .4) { turn = .9 * turn + (r() - .5) * .10; const want = Math.atan2(Math.sin(aim - a), Math.cos(aim - a)); a += .4 * turn + .030 * want + .022 * Math.sin(ph + left * .05); x += 1.3 * Math.cos(a); y += 1.3 * Math.sin(a); if (x < 0 || y < 0 || x >= W || y >= H) return; dab(L, x, y, w * (gen ? 1 : .3 + .7 * smooth(0, 50, l0 - left)), (.95 - .35 * gen / 4) * (gen ? 1 : smooth(0, 60, l0 - left))); w *= .9982; if (r() < .017 && gen < 3) { const sg = r() < .5 ? 1 : -1; run(L, x, y, a + sg * (.35 + .35 * r()), w * (.45 + .25 * r()), left * (.4 + .4 * r()), gen + 1, aim + sg * .5 * r()); w *= .92; } } };
  // arcades: from the hilum's line (a third of the way down) up to the tube, and down into the broad sheet
  for (let i = 0; i < 10; i++) { const x = W * (.12 + .70 * (i + .6 * r()) / 10), y = H * (.36 + .05 * r()); run(A[0], x, y, -Math.PI / 2 + (r() - .5) * .8, 1.3 + 1.1 * r(), 260, 0, -Math.PI / 2); if (i % 2) run(A[0], x, y + 20, Math.PI / 2 + (r() - .5) * .9, 1.0 + .8 * r(), 330, 0, Math.PI / 2); run(A[1], x + 14 * (r() - .2), y + 6, -Math.PI / 2 + (r() - .5) * .9, 1.4 + 1.2 * r(), 250, 0, -Math.PI / 2); if (i % 2) run(A[1], x + 12, y + 20, Math.PI / 2 + (r() - .5) * .9, 1.2 + 1.0 * r(), 330, 0, Math.PI / 2); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W * 6, v = y / H * 3.4, f = Math.abs(fbm(k1, 1.5 * u + 2 * k2(u, v, 1), 7 * v, 1, 3)); T[y * W + x] = .34 + .30 * fbm(k2, 1.1 * u, 1.1 * v, 4, 4) + .22 * smooth(.16, 0, f); }
  const px = Buffer.alloc(3 * W * H); for (let i = 0; i < W * H; i++) { px[3 * i] = Math.round(255 * clamp(A[0][i])); px[3 * i + 1] = Math.round(255 * clamp(A[1][i])); px[3 * i + 2] = Math.round(255 * clamp(T[i])); } // (painted large, kept smaller: finer lines than its own points would give)
  const w = 704, h = 402, out = Buffer.alloc(3 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5) * W / w - .5, v = (y + .5) * H / h - .5, i = Math.max(0, Math.min(W - 2, Math.floor(u))), j = Math.max(0, Math.min(H - 2, Math.floor(v))), f = u - i, g = v - j; for (let c = 0; c < 3; c++) { const q = (a, b) => px[3 * ((j + b) * W + i + a) + c]; out[3 * (y * w + x) + c] = Math.round((q(0, 0) * (1 - f) + q(1, 0) * f) * (1 - g) + (q(0, 1) * (1 - f) + q(1, 1) * f) * g); } } return { w, h, px: out };
}
if (process.argv[1] && process.argv[1].endsWith('organ-place.mjs')) {
  const mesh = (M, o) => { const m = F.mesh(M.pos, M.idx, { col: M.col, rough: M.rough, uv: M.uv }); m.patched = true; if (o) F.light(m, { reach: o.reach, rays: 56, sun: KEY, spread: 18, bvh: o.bvh }); m.thick = Float32Array.from(M.thick); m.thickMax = 1; return m; };
  const soft = mesh(SOFT, { reach: .16 }); for (const i of OUTER) { soft.ao[i] = Math.max(soft.ao[i], .86); soft.sun[i] = Math.max(soft.sun[i], .8); }   // (where the mouth joins the tube no ray sees out)
  const ves = mesh(VES, { reach: .10 }), veil = mesh(VEIL);
  const u8 = a => Uint8Array.from(a, v => Math.max(0, Math.min(255, Math.round(v))));
  // the vessels lie behind the soft parts in one mesh (one program, one draw): their triangles come last, so that they can be left out
  const nS = SOFT.pos.length / 3, all = F.mesh(SOFT.pos.concat(VES.pos), SOFT.idx.concat(VES.idx.map(i => i + nS)), { col: SOFT.col.concat(VES.col), rough: SOFT.rough.concat(VES.rough), uv: SOFT.uv.concat(VES.uv) }); all.patched = true; all.thickMax = 1;
  for (const k of ['nrm', 'ao', 'sun', 'thick']) { all[k] = new Float32Array(soft[k].length + ves[k].length); all[k].set(soft[k]); all[k].set(ves[k], soft[k].length); }
  write('organplace', { meshes: { soft: all, veil }, arrays: { softSo: u8(SOFT.so.concat(VES.so)), softVe: Int8Array.from(new Array(4 * nS).fill(0).concat(VE)), veilSo: u8(VEIL.so) }, images: { veil: jpg(paintVeil(), 72) }, meta: { fringe: FRINGE, soft: SOFT.idx.length } });
}
