// The plan of the ovary (set organ): its shape young and old, and where every follicle, scar, vessel and the yellow body of the
// cut face lies. Read by organ-face.mjs, organ-skin.mjs and organ-place.mjs, so that all of them fit each other.
// One unit is 20 mm. The middle of the organ is 0, the hilum on top (+y), the uterus to the left (-x), the fringe to the right,
// the cut z = 0 (the front half, z > 0, is the lid). Sizes: refs/organ.md (37 x 23 x 17 mm at 20).
import { F } from '../../../../tools/forms/models.mjs';
import { outline, KIN } from './organ-scar.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, TAU } = F;
export const AX = [.925, .575, .425], HIL = [.02, .50, -.10];
const n1 = noise3(21), n2 = noise3(22), n3 = noise3(23), n4 = noise3(24), n5 = noise3(25);
export const hyp = Math.hypot;

// ---- the features of the cut face, big ones by hand: [kind, x, y, r, more] (r: to the outside of its wall)
export const KIND = { sheet: 0, antral: 1, small: 2, luteum: 3, scar: 4, artery: 5, vein: 6, cyst: 7, ripe: 8 };
const HAND = [
  ['ripe', .665, -.195, .100, { egg: 3.67, h: .1, rank: 10 }],
  ['antral', -.315, -.285, .158, { egg: 3.7, h: .22, rank: 21 }],
  ['antral', -.655, .015, .112, { egg: 5.6, h: -.12, rank: 30 }],
  ['antral', .215, -.385, .088, { egg: 1.2, h: .3, rank: 15 }],
  ['antral', -.455, .285, .083, { egg: 4.5, h: .1, rank: 26, dying: 1 }],
  ['antral', .035, -.375, .050, { egg: 4.0, h: -.1, rank: 34 }],
  ['antral', -.625, -.205, .047, { egg: .4, h: .15, rank: 18, dying: 1 }],
  ['antral', .455, -.300, .062, { egg: 5.2, h: .05, rank: 8 }],
  ['antral', .700, .130, .068, { egg: 3.4, h: .25, rank: 24 }],
  ['antral', -.755, .125, .030, { egg: 2.0, h: 0, rank: 5 }],
  ['luteum', .345, .150, .200, {}],
  // scars, in the order they come: five are there at 20, the others follow one another along one way (the light goes with it that writes them, and at the end reads them all: sets/organ.js). kin: which kind
  // (organ-scar.mjs); the yellow body's own is the twelfth. The last, the largest, is the one that stays in the last picture
  ['scar', -.120, -.135, .058, 2], ['scar', .520, -.085, .040, 4], ['scar', -.500, .135, .034, 7], ['scar', .130, -.215, .036, 9], ['scar', -.770, -.120, .034, 10],
  ['scar', -.515, -.330, .040, 3], ['scar', -.480, -.090, .030, 9], ['scar', -.030, -.255, .050, 7], ['scar', .300, -.150, .072, 8], ['scar', .385, -.225, .034, 4], ['scar', .615, .245, .044, 5],
  ['scar', .150, -.055, .062, 10], ['scar', .020, .055, .056, 0], ['scar', -.205, .140, .066, 1], ['scar', -.255, .330, .048, 8], ['scar', -.335, .035, .078, 11],
];

// ---- the outside: how far the surface lies from the middle in a direction
const nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const BUMP = [];
for (const [k, x, y, r] of HAND) if (k === 'antral' || k === 'luteum') { const e = hyp(x / AX[0], y / AX[1]); if (e > .60) BUMP.push([nrm([x, y, k === 'luteum' ? .10 : (x * 7 % .1)]), (k === 'luteum' ? .042 : .030) * smooth(.60, .85, e), 1.15 * r / hyp(x, y)]); }
{ const r = rng(77); for (let i = 0; i < 26; i++) { const z = 2 * r() - 1, a = r() * TAU, q = Math.sqrt(1 - z * z), d = nrm([.9 * q * Math.cos(a), .7 * q * Math.sin(a), z]); if (d[1] > .8) continue; BUMP.push([d, .010 + .022 * r() * r(), .10 + .13 * r()]); } }
// follicles that lie just under the skin of the front, seen from outside as low clear domes: [direction, how high, how wide]
export const DOMES = [[[-.44, -.34, .83], .050, .36], [[.42, .22, .88], .034, .27], [[.12, -.60, .79], .028, .20], [[-.70, .26, .66], .024, .19], [[.70, -.38, .60], .018, .13], [[-.30, -.10, -.95], .045, .30], [[.45, -.25, -.86], .035, .24], [[-.55, .25, -.80], .030, .20]].map(([d, a, w]) => [nrm(d), a, w]);
const PUCK = []; { const r = rng(5); for (let i = 0; i < 13; i++) { const z = 2 * r() - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); PUCK.push([[q * Math.cos(a), q * Math.sin(a), z], .028 + .030 * r(), .15 + .10 * r(), r() * 9]); } }
export function radius(d, old) {
  const [x, y, z] = d, e = 1 / Math.sqrt((x / AX[0]) ** 2 + (y / AX[1]) ** 2 + (z / AX[2]) ** 2);
  let k = 1 + .055 * x + .05 * x * y - .035 * x * x * (x < 0 ? 1 : 0) - .13 * smooth(.62, 1, y) - .03 * y * z;
  k += .028 * fbm(n1, 2.1 * x, 2.1 * y, 2.1 * z, 3);
  if (!old) {
    for (const [b, a, w] of DOMES) { const c = 1 - (b[0] * x + b[1] * y + b[2] * z); if (c < w * w * 2) { const q = Math.max(0, 1 - 2 * c / (w * w * 1.9) * (1 + .5 * n3(3.5 * x, 3.5 * y, 3.5 * z))); k += a * q * q * (3 - 2 * q); } }
    for (const [b, a, w] of BUMP) { const c = 1 - (b[0] * x + b[1] * y + b[2] * z); if (c < w * w * 4) k += a * Math.exp(-c * 2 / (w * w)); }
    return e * (k + .0085 * fbm(n2, 7 * x, 7 * y, 7 * z, 3));
  }
  // old: long shallow furrows that wander and end, a few puckered places, no brain's folds
  const wx = x * 1.9 + .35 * fbm(n3, 3 * x, 3 * y, 3 * z, 2), wy = y * 1.9 + .35 * fbm(n3, 3 * x + 9, 3 * y, 3 * z, 2), wz = z * 1.9;
  const v = Math.abs(n4(wx, wy, wz)), v2 = Math.abs(n5(1.7 * wx + 4, 1.7 * wy, 1.7 * wz)), m = smooth(-.25, .35, fbm(n3, 1.6 * x + 5, 1.6 * y, 1.6 * z, 2));
  k *= .985; k -= .070 * m * Math.exp(-((v / .24) ** 2)) + .020 * Math.exp(-((v2 / .26) ** 2)); k += .014 * fbm(n1, 4.2 * x + 3, 4.2 * y, 4.2 * z, 3);
  for (const [b, a, w, s] of PUCK) { const c = 1 - (b[0] * x + b[1] * y + b[2] * z); if (c < w * w * 3) { const q = Math.sqrt(2 * c) / w, u = F.cross(b, [x, y, z]), an = Math.atan2(u[0] + u[2], u[1]); k -= a * Math.exp(-q * q * 2.2) * (1 + .3 * Math.cos(an * 5 + s) * smooth(.15, .7, q)); } }
  return e * k;
}
export const rim = (a, old) => radius([Math.cos(a), Math.sin(a), 0], old);
// how the outline moves with age, inwards less and less: added to a place of the cut face
const RIMS = [0, 1].map(o => Float64Array.from({ length: 1440 }, (_, i) => rim(i / 1440 * TAU, o)));
export const rimAt = (a, old = 0) => { let t = (a / TAU % 1 + 1) % 1 * 1440; const i = Math.floor(t); t -= i; const R = RIMS[old]; return R[i % 1440] * (1 - t) + R[(i + 1) % 1440] * t; };
export function ageShift(x, y) { const a = Math.atan2(y, x), l = hyp(x, y), R = rimAt(a), w = smooth(.55, 1, l / R), d = (rimAt(a, 1) - R) * w; return [Math.cos(a) * d, Math.sin(a) * d]; }
export const inside = (x, y) => hyp(x, y) / rimAt(Math.atan2(y, x));

// ---- outlines: how far out the edge of feature f is at angle a, of its r (the largest 1)
export function edge(f, a) { if (f.kin !== undefined) return outline(f.kin, a - f.turn); let v = 0; for (const [n, k, p] of f.lob) v += k * Math.cos(n * a + p); let e = 1 + v; const q = a - f.turn, x = Math.cos(q), y = Math.sin(q); return Math.max(.3, e / Math.sqrt(x * x + y * y / (f.flat * f.flat)) / f.top); }
const kindOf = { ripe: 0, antral: 0, small: 0, luteum: 1, scar: 2, artery: 3, vein: 3, cyst: 4 };
export const FEATS = (() => {
  const r = rng(4242), L = [];
  const make = (kind, x, y, rad, o = {}) => {
    const f = { kind, k: KIND[kind], group: kindOf[kind], x, y, r: rad, turn: r() * Math.PI, flat: 1, lob: [], top: 1, seed: r() * 1000, ...o };
    const lob = (n, a) => f.lob.push([n, a * (.6 + .8 * r()), r() * TAU]);
    if (kind === 'antral' || kind === 'small' || kind === 'ripe') { f.flat = kind === 'small' ? .8 + .18 * r() : kind === 'ripe' ? .80 + .16 * r() : .68 + .27 * r(); const u = kind === 'antral' ? 2.2 : 1; lob(2, .015 * u); lob(3, .022 * u); lob(4, .012 * u); if (f.dying) { f.flat = .66; lob(2, .05); lob(3, .07); lob(5, .035); } }
    if (kind === 'luteum') { f.flat = .74; f.turn = .55; lob(3, .03); lob(5, .02); }
    if (kind === 'scar') f.turn = r() * TAU;
    if (kind === 'artery') { f.flat = .74 + .22 * r(); lob(2, .02); lob(3, .015); }
    if (kind === 'vein') { f.flat = .42 + .4 * r(); lob(2, .06); lob(3, .07); lob(4, .03); }
    if (kind === 'cyst') { f.flat = .8; lob(2, .03); lob(3, .03); }
    f.top = 1; let m = 0; for (let i = 0; i < 90; i++) m = Math.max(m, edge(f, i / 90 * TAU)); f.top = m; f.id = L.length; L.push(f); return f;
  };
  let sc = 0; for (const [k, x, y, rad, o] of HAND) make(k, x, y, rad, k === 'scar' ? { kin: o, rank: sc < 11 ? sc++ : 1 + sc++ } : { ...o });   // (rank 11: the yellow body, once it has paled)
  // room round a new one: it may not come nearer to another than a share of both
  const free = (x, y, q, gap) => L.every(f => { const d = hyp(f.x - x, f.y - y); return d > f.r * (f.kind === 'scar' ? .8 : 1) + q + gap * (q + Math.min(f.r, .05)) + .004; });
  const N = noise3(311);
  // small growing follicles, in the cortex, uneven: some places many, some none
  let n = 0, tries = 0; const ranks = [36, 35, 33, 32, 31, 29, 28, 27, 25, 23, 22, 20, 19, 17, 16, 14, 13, 12, 11, 9, 7, 6, 4, 3, 2, 1, 0];
  while (n < 27 && tries++ < 60000) { const a = r() * TAU, t = r(), q = n < 6 ? .024 + .012 * r() : .0095 + .013 * r() * r() * 1.2, R = rimAt(a), dep = q * 1.05 + .016 + (n < 6 ? .02 + .15 * t : .10 * t * t), x = Math.cos(a) * (R - dep), y = Math.sin(a) * (R - dep); if (Math.sin(a) > .72) continue; if (N(2.6 * x + 1, 2.6 * y, 1) < -.25 + .5 * r() - (n < 6 ? .5 : 0)) continue; if (!free(x, y, q, .34)) continue; make('small', x, y, q, { rank: ranks[n], egg: r() * 6.28 }); n++; }
  // two small smooth cysts just under the skin
  make('cyst', -.790, -.030, .022, { h: .2 }); make('cyst', .625, .345, .026, { h: .1 });
  // vessels cut across: many and large in the medulla towards the hilum, a few small ones out in the cortex. Arteries and veins often side by side
  n = 0; tries = 0; const V = []; const ok = (x, y, q) => free(x, y, q, .28);
  while (n < 52 && tries++ < 200000) {
    const cx = .02 + (r() + r() + r() - 1.5) * .62, cy = .14 + (r() + r() - 1) * .36, out = n > 38; let x = cx, y = cy; if (out) { const a = r() * TAU; x = Math.cos(a) * rimAt(a) * (.55 + .3 * r()); y = Math.sin(a) * rimAt(a) * (.55 + .3 * r()); if (Math.sin(a) > .8) continue; }
    const e = inside(x, y); if (e > .93 || (y < -.05 && !out)) continue; const near = 1 - smooth(.0, .55, hyp(x - .02, y - .40)), q = out ? .007 + .006 * r() : (.010 + .020 * r() * r() + .016 * near * r());
    if (!ok(x, y, q)) continue; const vein = r() < .48; V.push(make(vein ? 'vein' : 'artery', x, y, vein ? q * 1.45 : q, {})); n++;
    if (n < 40 && r() < .6) { const a = r() * TAU, q2 = q * (.7 + .5 * r()), D = 1.28 * (V[V.length - 1].r + q2 * (vein ? 1 : 1.4)) + .004, x2 = x + Math.cos(a) * D, y2 = y + Math.sin(a) * D; if (inside(x2, y2) < .93 && ok(x2, y2, q2 * (vein ? 1 : 1.3))) { V.push(make(vein ? 'artery' : 'vein', x2, y2, vein ? q2 : q2 * 1.4, {})); n++; } }
  }
  // which vessels go first: small and far ones
  V.map(f => [f, f.r * 9 + .7 * (1 - hyp(f.x - .02, f.y - .4)) + .5 * r()]).sort((a, b) => b[1] - a[1]).forEach(([f], i) => { f.rank = i; });
  return L;
})();
// how far a feature's push reaches at angle a: to the line where the next one's begins (weighted by size), or to the skin
export const REACH = FEATS.map(f => {
  const M = 96, R = new Float64Array(M), w = g => (1.02 * g.r) ** 2;
  for (let i = 0; i < M; i++) {
    const a = i / M * TAU, u = [Math.cos(a), Math.sin(a)]; let t = Math.min(f.r * 2.7 + .03, .5);
    for (const g of FEATS) { if (g === f) continue; const dx = g.x - f.x, dy = g.y - f.y, c = u[0] * dx + u[1] * dy; if (c <= 1e-6) continue; t = Math.min(t, (dx * dx + dy * dy + w(f) - w(g)) / (2 * c)); }
    let lo = 0, hi = 2; for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (inside(f.x + u[0] * m, f.y + u[1] * m) < 1) lo = m; else hi = m; } t = Math.min(t, lo - .010); R[i] = t;
  }
  for (let q = 0; q < 2; q++) { const S = R.slice(); for (let i = 0; i < M; i++) R[i] = Math.min(S[i], .25 * S[(i + M - 1) % M] + .5 * S[i] + .25 * S[(i + 1) % M]); }
  return R;
});
export const reach = (i, a) => { const R = REACH[i], M = R.length; let t = (a / TAU % 1 + 1) % 1 * M; const k = Math.floor(t); t -= k; return Math.max(R[k % M] * (1 - t) + R[(k + 1) % M] * t, 1.03 * FEATS[i].r * edge(FEATS[i], a)); };
// the cut face is dished: the rim stands, the marrow lies deeper
export function dish(x, y) { const e = inside(x, y), k = clamp(1 - e * e); return -.095 * k * k * (3 - 2 * k) + (.014 * fbm(n2, 4 * x, 4 * y, 7, 2) + .0095 * fbm(n3, 11 * x + 2 * n4(5 * x, 5 * y, 1), 11 * y, 3, 2)) * smooth(1, .9, e) - hollow(x, y) * smooth(1, .84, e) * (.075 - .030 * fbm(n3, 7 * x + n2(3 * x, 3 * y, 5), 7 * y, 8, 3)); }
// (the marrow towards the hilum is looser than the firm coat round it: it sinks where it is cut, in soft lumps; 1 in its middle)
export const hollow = (x, y) => Math.exp(-((x - .02) ** 2 / .115 + (y - .30) ** 2 / .042));

// ---- triangles between points of a plane (Bowyer and Watson), good for some ten thousand
export function delaunay(P) {
  const n = P.length / 2, X = Float64Array.from([...P, -40, -40, 40, -40, 0, 60]), T = [], N = []; const add = (a, b, c) => { T.push([a, b, c]); N.push([-1, -1, -1]); return T.length - 1; };
  const side = (a, b, c) => (X[2 * b] - X[2 * a]) * (X[2 * c + 1] - X[2 * a + 1]) - (X[2 * b + 1] - X[2 * a + 1]) * (X[2 * c] - X[2 * a]);
  const inC = (t, p) => { const [a, b, c] = T[t], px = X[2 * p], py = X[2 * p + 1], ax = X[2 * a] - px, ay = X[2 * a + 1] - py, bx = X[2 * b] - px, by = X[2 * b + 1] - py, cx = X[2 * c] - px, cy = X[2 * c + 1] - py; return (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay) > 1e-18; };
  let last = add(n, n + 1, n + 2); const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => { const g = i => { const u = Math.floor((X[2 * i] + 1.2) * 24), v = Math.floor((X[2 * i + 1] + 1) * 24); return v * 100 + (v & 1 ? 99 - u : u); }; return g(a) - g(b); });
  for (const p of order) {
    let t = last, k = 0; for (;;) { const [a, b, c] = T[t]; let go = -1; if (side(a, b, p) < 0) go = 0; else if (side(b, c, p) < 0) go = 1; else if (side(c, a, p) < 0) go = 2; if (go < 0 || k++ > 5000) break; t = N[t][go]; }
    const bad = new Set([t]), st = [t], edgeL = []; while (st.length) { const q = st.pop(); for (let e = 0; e < 3; e++) { const o = N[q][e]; if (o >= 0 && !bad.has(o) && inC(o, p)) { bad.add(o); st.push(o); } } }
    for (const q of bad) for (let e = 0; e < 3; e++) { const o = N[q][e]; if (o < 0 || !bad.has(o)) edgeL.push([T[q][e], T[q][(e + 1) % 3], o]); }
    const by = new Map(), made = [], old = [...bad]; for (const [a, b, o] of edgeL) { let t2; if (old.length) { t2 = old.pop(); T[t2] = [a, b, p]; N[t2] = [o, -1, -1]; } else { t2 = add(a, b, p); N[t2][0] = o; } if (o >= 0) { const w = T[o]; for (let e = 0; e < 3; e++) if (w[e] === b && w[(e + 1) % 3] === a) N[o][e] = t2; } by.set(a, t2); made.push([t2, a, b]); }
    for (const [t2, , b] of made) { const o = by.get(b); N[t2][1] = o; N[o][2] = t2; } last = made[0][0];
  }
  const out = []; for (const t of T) if (t[0] < n && t[1] < n && t[2] < n) out.push(t); return out;
}
