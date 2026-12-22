// Proof one: a hand. Five digits, each a loft along its own bones, with creases, knuckles, a pad and a nail that is its own
// sheet under a fold of skin; a palm of soft masses (a field, taken out by nets) with tendons, veins and the saddles of
// skin between the fingers; the digits sewn onto the palm along a ring. No digit is ever blended with its neighbour.
// hand(F, pose) works in millimetres: a right hand, palm down, x from the forefinger's knuckle to the little one's, y up,
// -z the way the fingers point, the middle knuckle at z 0, the wrist's fold at 90; it ends round at `wrist`, or with an
// open ring there for an arm to be sewn to (pose.open; F.rims finds it, F.sew joins it). The person's hands are made the same way.
import { TAU, D2R, add, sub, mul, mad, dot, cross, norm, dist, smooth, clamp, mix, bell, profile, lin, noise3, fbm, mix3, D3_SUN } from '../math.mjs';

// a digit: knuckle's place across and up and along; bones from the knuckle; widths at the middle and end joint; bends in
// degrees (knuckle null: laid on the ground); splay outwards; roll; where the ring stands that joins it to the palm
export const DIGITS = {
  index: { at: [0, 0, 2], bones: [40, 24, 22.5], wide: [18, 15.5], bends: [null, 24, 10], splay: -7, roll: -5, ring: 26 },
  middle: { at: [20, 2.2, 0], bones: [45, 28, 24], wide: [18, 15.5], bends: [null, 28, 12], splay: -0.5, roll: 0, ring: 27 },
  ring: { at: [40, 0.8, 6], bones: [42, 27, 23.5], wide: [17, 15], bends: [null, 32, 14], splay: 6, roll: 5, ring: 26 },
  little: { at: [59, -3.4, 14], bones: [33, 19.5, 20.5], wide: [15, 13], bends: [null, 36, 16], splay: 14, roll: 11, ring: 21.5 },
  thumb: { at: [4, -7, 76], bones: [47, 33, 28], wide: [20.5, 20], bends: [0, 14, 20], splay: -41, pitch: 13, roll: -52, ring: 61, thumb: true },
};
const THICK = 0.86;   // a finger's thickness over its width

export function hand(F, pose = {}) {
  const { incline = 13, digits = {}, side = 1, wrist = 124, cell = 0.9, seed = 7, parts = false, open = false } = pose, D = {}, nz = noise3(seed);
  const ca = Math.cos(incline * D2R), sa = Math.sin(incline * D2R), lay = p => [p[0], p[1] * ca - p[2] * sa, p[1] * sa + p[2] * ca];
  const heel = lay([50, -21.5, 62])[1];   // the ground, seen from the palm: the heel of the hand lies on it
  for (const k in DIGITS) D[k] = digit({ ...DIGITS[k], ...(digits[k] || {}) }, k, p => lay(p)[1] - heel);

  // ---- the palm, a field ----
  const cone = (a, b, ra, rb) => F.roundCone(a, b, ra, rb), ax = (b, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return b === 'y' ? [[c, 0, -s], [0, 1, 0], [s, 0, c]] : [[c, s, 0], [-s, c, 0], [0, 0, 1]]; };
  const M = { index: [[17, -1, 72], 12.5, 10.4], middle: [[26, 0.5, 74], 13, 10.8], ring: [[35, 0, 74], 12.5, 10], little: [[43, -2, 72], 11.5, 8.8] };
  const T = D.thumb, tk = s => T.C(s), web = (a, b, q, z, y, r) => { const p = mix3(D[a].C(0), D[b].C(0), 0.5), e = mix3(D[a].C(q), D[b].C(q), 0.5); return cone([p[0], p[1] - 1.4, p[2] + 3], [e[0], e[1] - y, e[2] + z], 8.2, r); };
  const body = F.union(13,
    ...Object.keys(M).map(k => cone(M[k][0], add(D[k].C(0), [0, 0, 1]), M[k][1], M[k][2])),
    F.ellipsoid([30, -1, 80], null, [27, 16.5, 24]),
    cone([22, -0.5, 88], [21, -0.5, wrist + (open ? 14 : -10)], 16.5, 18), cone([39, -0.5, 88], [40, -0.5, wrist + (open ? 14 : -10)], 16, 17.5));
  const soft = F.union(9, body,
    F.ellipsoid([33, -10.5, 11], ax('z', -3), [33.5, 9, 15]),                                // the pads under the knuckles
    F.ellipsoid([51, -9.5, 52], ax('y', 4), [11.5, 12, 31]),                                // the outer edge, down to the heel
    F.union(8, cone(tk(2), tk(40), 13, 11), F.ellipsoid(add(mix3(tk(14), [14, -12, 50], 0.45), [0, -4, 0]), ax('y', 24), [14, 12.5, 25]), cone([-3, -3, 28], mix3(tk(30), [10, -4, 40], 0.45), 8, 9)));   // the thumb's ball, and the muscle to the forefinger
  const knuckle = Object.keys(M).map(k => F.sphere(add(D[k].C(0), [0, k === 'little' ? 0 : 0.4, 1.5]), k === 'little' ? 8.8 : k === 'ring' ? 9.7 : 10.2));
  const webs = [web('index', 'middle', 13.5, 0, 3.6, 4.8), web('middle', 'ring', 13.5, 0, 3.6, 4.8), web('ring', 'little', 10.5, 0, 3.4, 4.4),
    F.union(4, cone([-4, -4, 24], mix3(tk(44), [-2, -6, 26], 0.42), 7, 6), cone(mix3(tk(44), [-2, -6, 26], 0.42), tk(48), 6, 7.5))];
  const stubs = F.union(3.5, ...Object.values(D).map(d => d.stub));
  const node = F.union(6, F.union(5, soft, ...knuckle, ...webs, F.sphere([48.5, 5.2, 98], 10.5)), stubs), palmF = F.compile(node);
  let palm = F.surface(node, { box: [[-46, -36, -34], [84, 30, wrist + (open ? 0 : 14)]], cell, project: 2, lip: 1.6 });

  // ---- what lies under the skin of the back: tendons that fan out, veins; the folds of the palm ----
  const drop = (x, z, up) => { let y = up ? 34 : -44; const s = up ? -1 : 1; for (let i = 0; i < 80; i++) { const d = palmF(x, y, z); if (d < 0.02) break; y += s * Math.max(0.05, d * 0.7); } return [x, y, z]; }, trail = (P, up) => P.map(p => drop(p[0], p[1], up)), over = (pts, n = 9) => { const c = F.curve(pts); return Array.from({ length: n * (pts.length - 1) + 1 }, (_, i) => c(i / (n * (pts.length - 1)))); };
  const tend = ['index', 'middle', 'ring', 'little'].map((k, i) => ({ L: over(trail([[[24, 27, 31, 36][i], 92], [[13, 25, 37, 48][i], 48], [D[k].at[0], D[k].at[2] + 3]], true)), h: [0.9, 1.15, 1.0, 0.65][i], w: 2.0 }));
  const vein = [[[30, 104], [34, 84], [47, 66], [50, 46], [49, 28], [50.5, 15]], [[47, 66], [39, 54], [31, 40], [30, 22], [30.5, 9]], [[14, 98], [10, 78], [8, 60], [12, 44], [11, 26], [10, 10]], [[31, 40], [22, 34], [12, 44]]].map(P => ({ L: over(trail(P, true), 6), h: 0.42, w: 1.5 }));
  const fold = [[[-9, 27], [6, 25], [18, 32], [25, 48], [25, 68], [22, 80]], [[-7, 23], [12, 21], [32, 27], [52, 40]], [[69, 26], [52, 19], [34, 13.5], [20, 10], [12, 1]]].map((P, i) => ({ L: over(trail(P, false), 6), h: [-1.1, -0.8, -0.9][i], w: 1.1 }));
  const cuts = [0, 3.4].map((q, i) => ({ z: 90 + q, h: -0.5 + 0.15 * i, w: 0.9 }));
  const near = (p, L) => { let b = Infinity; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], c = L[i + 1], ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], t = clamp((x * ux + y * uy + z * uz) / (ux * ux + uy * uy + uz * uz)), d = (x - t * ux) ** 2 + (y - t * uy) ** 2 + (z - t * uz) ** 2; if (d < b) b = d; } return Math.sqrt(b); };
  const far = (l, d, L, p) => { const e = Math.min(dist(p, L[0]), dist(p, L[L.length - 1])); return l * smooth(0, 8, e); };
  const under = p => {
    let h = 0, t = 0, v = 0, c = 0; const up = p[1] > -4;
    if (up) { for (const q of tend) { const d = near(p, q.L); if (d < 6) { const k = bell(d / q.w); h += far(q.h, d, q.L, p) * k; t = Math.max(t, k); } } let vv = 0; for (const q of vein) { const d = near(p, q.L); if (d < 5) { const k = bell(d / q.w); vv = Math.max(vv, q.h * k * smooth(0, 6, dist(p, q.L[0]) + 2)); v = Math.max(v, k); } } h += vv; }
    else { for (const q of fold) { const d = near(p, q.L); if (d < 5) { const k = bell(d / q.w); h += far(q.h, d, q.L, p) * k + 0.25 * bell((d - 2.6) / 1.4); c = Math.max(c, k * smooth(0, 6, Math.min(dist(p, q.L[0]), dist(p, q.L[q.L.length - 1])))); } } }
    for (const q of cuts) { const k = bell((p[2] - q.z - 0.02 * (p[0] - 30) ** 2 * (up ? 0.12 : 0.2)) / q.w) * (up ? 0.16 : 1); h += q.h * k; c = Math.max(c, k * 0.6); }
    // skin: loose fine folds across the back
    h += 0.07 * fbm(nz, p[0] * 0.30, p[1] * 0.3, p[2] * 0.55, 3) + (up ? 0.012 * Math.sin(p[2] * 1.35 + 2.2 * nz(p[0] * 0.09, 0, p[2] * 0.05)) * smooth(-2, 6, p[1]) : 0);
    return { h, t, v, c };
  };
  palm = keepPalm(palm, D);
  const n = palm.pos.length / 3, notes = []; for (let i = 0; i < n; i++) {
    const p = F.at(palm.pos, i), N = F.gradient(palmF, p, 0.35), [a, b] = F.onb(N), o = under(p), e = 0.4, ring = palm.free[i], ga = (under(mad(p, a, e)).h - under(mad(p, a, -e)).h) / (2 * e), gb = (under(mad(p, b, e)).h - under(mad(p, b, -e)).h) / (2 * e);
    F.put(palm.pos, i, mad(p, N, o.h * ring)); F.put(palm.nrm, i, norm(sub(N, mul(add(mul(a, ga), mul(b, gb)), ring)))); notes.push(o);
  }
  // colours: warm, redder where it folds and over the knuckles, bluish over a vein, paler over a tendon and in the palm
  const skin = lin('#d9a07c'), red = lin('#a8604a'), pale = lin('#e3b092'), blue = lin('#a08f88'), palmC = lin('#dd9f84'), knuck = ['index', 'middle', 'ring', 'little'].map(k => add(D[k].C(0), [0, 10, 0]));
  const tone = (p, up, extra = 0) => { let c = mix3(palmC, skin, smooth(-9, 2, up)); c = mix3(c, red, clamp(0.10 + 0.13 * fbm(nz, p[0] * 0.06, p[1] * 0.06, p[2] * 0.06, 3) + extra)); return mul(c, 1 + 0.06 * fbm(nz, p[0] * 0.35, p[1] * 0.35, p[2] * 0.35, 2)); };
  F.paint(palm, (p, N, i) => { const o = notes[i]; let k = 0; for (const q of knuck) k = Math.max(k, bell(dist(p, q) / 9)); let c = tone(p, p[1], 0.24 * k + 0.55 * o.c); c = mix3(c, pale, 0.25 * o.t * (1 - k)); c = mix3(c, blue, 0.34 * o.v); return { col: c, rough: 0.52 - 0.06 * k, wet: 0.12, part: 0, grain: 0, strength: 0.5 }; });

  // ---- the digits, sewn on ----
  const nails = [], lofts = [], ground = heel; let skinM = palm;
  for (const k in D) {
    const d = D[k], L = d.loft(F), base = skinM.pos.length / 3, first = Array.from({ length: d.sides }, (_, i) => base + i);
    // the first rows lie on the palm's own field, so the two skins are one there
    for (let i = 0; i < L.pos.length / 3; i++) { const s = L.s[i], w = 1 - smooth(d.ring, d.ring + 9, s); if (w <= 0) continue; const p = F.at(L.pos, i), q = F.ontoField(palmF, p, 0.35), g = F.gradient(palmF, q, 0.35); F.put(L.pos, i, mix3(p, q, w)); F.put(L.nrm, i, norm(mix3(F.at(L.nrm, i), g, w))); }
    F.paint(L, (p, N, i) => { const e = L.note[i]; let c = tone(p, 10 * e.up, 0.24 * e.joint + 0.5 * e.crease + 0.18 * e.tip); c = mix3(c, lin('#e7b9a4'), 0.35 * e.bed); return { col: c, rough: 0.52 - 0.05 * e.joint, wet: 0.12, part: 0, grain: 0, strength: 0.5 * (1 - 0.7 * e.bed) }; });
    lofts.push(F.clone(L)); skinM = F.merge([skinM, L]);
    const loop = F.rims(skinM).filter(l => l.every(v => v < base)).map(l => [l, l.reduce((m, v) => m + Math.abs(d.along(F.at(skinM.pos, v)) - d.ring) + d.off(F.at(skinM.pos, v)) * 0.5, 0) / l.length]).sort((a, b) => a[1] - b[1])[0][0];
    F.sew(skinM, loop, first, true); nails.push(d.nail(F));
  }
  for (const m of nails) F.paint(m, (p, N, i) => { const [u, v] = [m.uv[2 * i] * 2 - 1, m.uv[2 * i + 1]], moon = smooth(0.24, 0.19, v + 0.09 * u * u), free = smooth(0.86, 0.9, v + 0.03 * u * u * 2 - 0.03); return { col: mix3(mix3(lin('#e3a896'), lin('#f0d3c6'), 0.75 * moon), lin('#f1e3d2'), free), rough: 0.22, wet: 0.5, part: 1, strength: 0 }; });
  const all = F.merge([skinM, ...nails.map(m => { delete m.uv; delete m.face; return m; })]), up = p => { const q = lay(p); return [side * q[0], q[1] - ground, q[2]]; };
  const out = F.moved(all, up); if (parts) out.lofts = lofts.map(m => F.moved(m, up)); return out;
}
// the palm's net without what stands beyond each digit's ring (the loft takes over there); free: 0 at the ring, 1 away
function keepPalm(m, D) {
  const n = m.pos.length / 3, gone = new Uint8Array(n), free = new Float32Array(n).fill(1);
  for (let i = 0; i < n; i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]; for (const k in D) { const d = D[k], s = d.along(p); if (s < d.ring - 12 || d.off(p) > d.wide[0] * 0.5 + 3.5) continue; if (s > d.ring - 0.9) gone[i] = 1; free[i] = Math.min(free[i], smooth(d.ring - 1, d.ring - 9, s)); } }
  const T = []; for (let f = 0; f < m.idx.length; f += 3) if (!gone[m.idx[f]] && !gone[m.idx[f + 1]] && !gone[m.idx[f + 2]]) T.push(m.idx[f], m.idx[f + 1], m.idx[f + 2]);
  // (a triangle that hangs on by one corner would make two loops of one)
  const at = new Int32Array(n).fill(-1), keep = [], idx = T.map(v => { if (at[v] < 0) { at[v] = keep.length; keep.push(v); } return at[v]; }), pick = (a, p) => { const o = new a.constructor(p * keep.length); keep.forEach((v, i) => { for (let c = 0; c < p; c++) o[p * i + c] = a[p * v + c]; }); return o; };
  const out = {}; for (const [k, p] of [['pos', 3], ['nrm', 3], ['col', 3], ['rough', 1], ['ao', 1], ['sun', 1], ['thick', 1], ['pig', 1], ['kind', 4]]) out[k] = pick(m[k], p); out.idx = Uint32Array.from(idx); out.free = pick(free, 1); return out;
}

function digit(g, name, high) {
  // the way it points: splay turns it outwards about y, pitch sinks it, roll turns it about itself
  const c = Math.cos(g.splay * D2R), s = Math.sin(g.splay * D2R), P = (g.pitch || 0) * D2R, T0 = norm([s * Math.cos(P), -Math.sin(P), -c * Math.cos(P)]), L1 = norm(cross(T0, [0, 1, 0])), D1 = cross(L1, T0), r = -g.roll * D2R, L0 = add(mul(L1, Math.cos(r)), mul(D1, Math.sin(r))), D0 = cross(L0, T0);
  const [b1, b2, b3] = g.bones, len = b1 + b2 + b3, J = [0, b1, b1 + b2], soft = [7, 5.5, 4.5], ST = 0.25, n = Math.ceil((len + 8) / ST) + 1;
  // the axis: straight bones, each bend spread over a few millimetres
  const run = f0 => { const at = [], tilt = []; let p = g.at.slice(); const B = [f0, g.bends[1], g.bends[2]].map(v => v * D2R); for (let i = 0; i < n; i++) { const x = i * ST; let a = 0; for (let k = 0; k < 3; k++) a += B[k] * (k || g.thumb ? smooth(J[k] - soft[k], J[k] + soft[k], x) : 1); at.push(p); tilt.push(a); p = mad(p, add(mul(T0, Math.cos(a)), mul(D0, -Math.sin(a))), ST); } return { at, tilt }; };
  // laid on the ground: the bend at the knuckle that brings the pad down to it
  let bend = g.bends[0]; if (bend === null) { let lo = -40, hi = 70; const e = Math.floor((len - 7) / ST); for (let i = 0; i < 30; i++) { bend = (lo + hi) / 2; const R = run(bend); if (high(R.at[e]) - g.wide[1] * 0.42 > 0) lo = bend; else hi = bend; } }
  const R = run(bend), ix = x => { const q = clamp(x / ST, 0, n - 1.001), i = Math.floor(q); return [i, q - i]; };
  const C = x => { if (x < 0) return mad(g.at, T0, x); const [i, f] = ix(x); return mix3(R.at[i], R.at[i + 1], f); }, tilt = x => { if (x < 0) return R.tilt[0]; const [i, f] = ix(x); return mix(R.tilt[i], R.tilt[i + 1], f); }, frame = x => { const a = tilt(x), ca = Math.cos(a), sa = Math.sin(a); return [L0, add(mul(D0, ca), mul(T0, sa)), add(mul(T0, ca), mul(D0, -sa))]; };
  // half widths and half thicknesses along it: [mm, half width, back, pad]
  const [w1, w2] = g.wide.map(v => v / 2), big = g.thumb, h = THICK, rows = big
    ? [[-4, 13, 12, 12], [b1 - 16, 11.8, 10.8, 11.8], [b1 - 4, w1 * 1.12, w1 * 1.0, w1 * 1.06], [b1 + 8, w1 * 1.0, w1 * 0.90, w1 * 1.0], [J[2] - 12, w1 * 0.96, w1 * 0.84, w1 * 0.95], [J[2], w2 * 1.03, w2 * 0.86, w2 * 0.88], [J[2] + 9, w2 * 1.09, w2 * 0.74, w2 * 0.98], [len - 8, w2 * 1.02, w2 * 0.62, w2 * 0.80], [len, w2 * 0.9, w2 * 0.52, w2 * 0.7]]
    : [[-4, w1 * 1.10, w1 * 0.98, w1 * 1.06], [12, w1 * 1.09, w1 * 0.93, w1 * 1.04], [24, w1 * 1.06, w1 * 0.89, w1 * 1.0], [b1 - 11, w1 * 1.0, w1 * 0.85, w1 * 0.95], [b1, w1 * 1.0, w1 * 0.90, w1 * 0.82], [b1 + 9, mix(w1, w2, 0.55) * 0.985, w1 * 0.79, w1 * 0.86], [J[2] - 7, w2 * 1.0, w2 * 0.86, w2 * 0.92], [J[2], w2 * 1.02, w2 * 0.86, w2 * 0.80], [J[2] + 7, w2 * 1.0, w2 * 0.76, w2 * 0.95], [len - 7, w2 * 0.95, w2 * 0.66, w2 * 0.88], [len, w2 * 0.82, w2 * 0.55, w2 * 0.75]];
  const span = rows[rows.length - 1][0] - rows[0][0], col = (x, k) => profile(rows, clamp(x, rows[0][0], len), k, 0), end = (x, e, k = 2) => { const t = clamp((x - (len - e)) / e); return Math.max(0, 1 - t ** k) ** (1 / k); };
  const NW = 0.715 * w2, NL = (big ? 15.5 : 13) * w2 / (big ? 10 : 7.75), n0 = len - NL - 2.3 * w2 / 7.75, up = w2 * 0.26;   // the nail: half its width, its length, its root; how far over the axis the tip ends
  // a section: the place at x along and the angle a round (0 the outer side, 90 degrees the back), before the fine relief
  const sect = (x, a) => {
    const lift = up * smooth(len - 13, len, x), W = col(x, 1) * end(x, w2 * 0.8, 2.6), B = Math.max(0, col(x, 2) - lift) * end(x, w2 * 0.36), G = col(x, 3) * end(x, w2 * 1.15), co = Math.cos(a), si = Math.sin(a), tip = smooth(len - 9, len, x);
    return [Math.sign(co) * W * Math.abs(co) ** (si >= 0 ? 0.92 : 0.86 + 0.14 * tip), lift + (si >= 0 ? B * si ** 0.94 : -G * Math.abs(si) ** (0.80 + 0.2 * tip) - lift * Math.abs(si) * end(x, w2 * 1.15))];
  };
  // the fine relief: the joints' creases, the pads between them, the nail's bed and the fold of skin round it
  const outline = (x, q) => { const u = Math.abs(q) - NW, v = n0 - x, r = NW * 0.75, a = Math.max(u + r, 0), b = Math.max(v + r, 0); return u + r > 0 && v + r > 0 ? Math.hypot(a, b) - r : Math.max(u, v); };
  const relief = (x, a, q) => {
    const si = Math.sin(a), back = smooth(0.1, 0.75, si), front = smooth(0.1, 0.7, -si), k = w2 / 7.75; let h0 = 0, joint = 0, crease = 0, bed = 0;
    const cut = (x0, d, w) => { const e = bell((x - x0) / w); crease = Math.max(crease, e * Math.min(1, d) * front); return -d * e; };
    if (big) { h0 += front * (cut(J[1] + 1, 0.7, 0.9) + cut(J[1] - 3, 0.5, 0.8) + cut(J[2] + 0.5, 0.9, 0.9) + cut(J[2] - 2.6, 0.45, 0.8)); h0 += front * (0.8 * bell((x - (J[1] + J[2]) / 2) / 9) + 1.1 * bell((x - (J[2] + 14)) / 8)); }
    else { h0 += front * (cut(J[1] - 1.4, 0.62, 1.0) + cut(J[1] + 1.6, 0.5, 0.95) + cut(J[2], 0.6, 1.0)); h0 += front * (0.7 * bell((x - J[1] + 11) / 7) + 0.8 * bell((x - (J[1] + J[2]) / 2) / 6.5) + 1.0 * bell((x - (J[2] + 11 * k)) / 6)); }
    // over a joint the skin lies in short bows, deepest in the middle; the knuckle under it swells
    for (const [j, sw, L] of big ? [[J[1], 0.5, []], [J[2], 0.6, [-3.4, -1.1, 1.2, 3.4]]] : [[J[1], 0.75, [-5.2, -3, -1, 1, 3, 5]], [J[2], 0.35, [-1.5, 0.3, 2]]]) {
      const e = bell((x - j) / 6.5); joint = Math.max(joint, e * back); h0 += sw * e * back; for (const o of L) { const bow = o + 0.013 * o * q * q * 0.55 + 0.35 * Math.sin(q * 0.9 + o * 2.1), g0 = bell((x - j - bow) / 0.62) * smooth(0.45, 0.85, si); h0 -= (big ? 0.26 : 0.40 - 0.035 * Math.abs(o)) * g0; crease = Math.max(crease, 0.6 * g0); }
    }
    if (si > 0 && x > n0 - 6) { const d = outline(x, q), tip = 1 - smooth(len - 4.6 * k, len - 2.2 * k, x), wall = smooth(-0.1, 0.65, d) * (1 - smooth(0.8 * k, 2.9 * k, d)) * smooth(0, 0.5, si); h0 += tip * 0.95 * k * wall - 0.45 * k * smooth(0.1, -0.7, d) * (0.25 + 0.75 * tip); bed = smooth(0.4, -0.3, d); crease = Math.max(crease, 0.75 * tip * bell((d - 0.1) / 0.45)); joint = Math.max(joint, 0.3 * tip * wall); }
    return { h: h0, joint, crease, bed, up: back - front, tip: smooth(len - 12, len, x) * (0.4 + 0.6 * front) };
  };
  const point = (x, a, fine = true) => {
    const [L, U] = frame(x), q = sect(x, a), p = add(add(C(x), mul(L, q[0])), mul(U, q[1])); if (!fine) return p;
    const e = 0.02, q2 = sect(x, a + e), q0 = sect(x, a - e), t = [q2[0] - q0[0], q2[1] - q0[1]], l = Math.hypot(...t) || 1, m = relief(x, a, q[0]), k = m.h * smooth(len, len - 1.6, x);
    return Object.assign(add(p, add(mul(L, t[1] / l * k), mul(U, -t[0] / l * k))), { note: m });
  };
  // the angles are packed along the nail's two edges, the rows at the joints, the nail's root and the tip
  const aN = Math.acos(clamp((0.715) ** (1 / 0.92))), A = []; { const add2 = (f, t, k) => { for (let i = 0; i < k; i++) A.push(f + (t - f) * i / k); }; const e = 0.2; add2(0, aN - e, 3); add2(aN - e, aN + e, 6); add2(aN + e, Math.PI - aN - e, 7); add2(Math.PI - aN - e, Math.PI - aN + e, 6); add2(Math.PI - aN + e, Math.PI, 3); add2(Math.PI, TAU, 15); }
  const X = []; { const want = x => { let w = 2.9; for (const j of [J[1], J[2]]) w = Math.min(w, 0.72 + 0.30 * Math.max(0, Math.abs(x - j) - (j === J[1] ? 5.5 : 3.2))); w = Math.min(w, 0.6 + 0.34 * Math.abs(x - n0 + 0.6)); if (x > n0) w = Math.min(w, 1.35); return w; }; for (let x = g.ring; x < len - 2.6; x += want(x)) X.push(x); const a = X[X.length - 1]; for (let i = 1; i <= 8; i++) X.push(a + (len - a) * Math.sin(i / 8 * Math.PI / 2)); }
  const loft = F => {
    const m = F.loft({ rows: X.map(x => x / len), sides: A, at: (t, a) => point(t * len, a) }), n = m.pos.length / 3; m.s = new Float32Array(n); m.note = [];
    // (each vertex's own row and angle again: ring by ring, the last one a point)
    for (let i = 0; i < n; i++) { const j = Math.min(X.length - 1, Math.floor(i / A.length)), a = A[i - j * A.length] || 0, x = X[j]; m.s[i] = x; m.note.push(relief(x, a, sect(x, a)[0])); if (x < len - 0.6) { const e = 0.12, u = sub(point(x + e, a), point(x - e, a)), v = sub(point(x, a + 0.015), point(x, a - 0.015)); let N = norm(cross(u, v)); if (dot(N, F.at(m.nrm, i)) < 0) N = mul(N, -1); F.put(m.nrm, i, N); } }
    return m;
  };
  // the nail: its own sheet, bent across like the back it lies on, less along; the root under the fold, the free edge lifted
  const nail = F => {
    const k = w2 / 7.75, xc = n0 + NL * 0.42, W = col(xc, 1), x1 = len - 3.4 * k, top = x => sect(x, Math.PI / 2)[1], slope = (top(x1) - top(x1 - 2)) / 2, high = x => (x < x1 ? top(x) : top(x1) + slope * (x - x1)), B = top(xc) - up * smooth(len - 13, len, xc);
    return F.sheet((u, v) => {
      const q0 = u * 2 - 1, corner = v < 0.2 ? Math.sqrt(1 - ((0.2 - v) / 0.2) ** 2 * 0.75) : 1, free = smooth(0.8, 1, v), x = n0 - 1.4 * k + v * (NL + 1.4 * k) + free * k * (1.5 * (1 - q0 * q0) - 0.6), q = q0 * (NW + 0.45 * k) * corner * (1 - 0.07 * free), sag = B * (1 - Math.sqrt(Math.max(0, 1 - (Math.abs(q) / W) ** 2.17)) ** 0.94), [L, U] = frame(x), y = high(x) - sag * (1 - 0.12 * free) - 0.06 * k + 0.16 * k * free - 0.8 * k * smooth(0.13, 0, v) - 0.3 * k * (1 - free) * smooth(0.8, 1, Math.abs(q0));
      return add(add(C(x), mul(L, q)), mul(U, y));
    }, { nu: 12, nv: 14, thick: 0.42 * k, rimRows: 2 });
  };
  // inside the palm's field: the same section, as far as the ring and a little over
  const back = p => { const d = sub(p, g.at); let x = dot(d, T0); if (!g.thumb) { const [L, , T] = frame(1); return [dot(d, T), dot(d, L), dot(d, frame(1)[1])]; } if (x > J[1] - soft[1]) { let b = Infinity, bx = x; for (let q = Math.max(0, x - 6); q < Math.min(len, x + 10); q += 1) { const e = dist(p, C(q)); if (e < b) { b = e; bx = q; } } for (let q = bx - 1; q <= bx + 1; q += 0.25) { const e = dist(p, C(q)); if (e < b) { b = e; bx = q; } } const [L, U, T] = frame(bx), w = sub(p, C(bx)); return [bx + dot(w, T), dot(w, L), dot(w, U)]; } return [x, dot(d, L0), dot(d, D0)]; };
  const stop = g.ring + 5, far = 14, f = (x, y, z) => {
    const [s0, q, v] = back([x, y, z]), t = clamp(s0, 0, stop), W = col(t, 1), H = v >= 0 ? col(t, 2) : col(t, 3), r = Math.hypot(q, v), e = v >= 0 ? 2.15 : 2.35, rho = ((Math.abs(q) / W) ** e + (Math.abs(v) / H) ** e) ** (1 / e), d = r > 1e-6 ? r - r / Math.max(rho, 1e-6) : -Math.min(W, H), o = s0 < 0 ? -s0 : s0 > stop ? s0 - stop : 0;
    return o > 0 ? (d > 0 ? Math.hypot(d, o) : Math.max(d, o)) : d;
  };
  const mid = C(stop / 2), stub = { f, c: mid, rad: stop / 2 + far + 3 };
  return { ...g, C, frame, loft, nail, sides: A.length, point, len, J, along: p => back(p)[0], off: p => { const b = back(p); return Math.hypot(b[1], b[2]); }, get stub() { return STUB(stub, name); } };
}
import { custom } from '../field.mjs';
const STUB = (s, name) => custom(s.f, s.c, s.rad, name, 1.5);

// after the light: a palm is full of bone and lets no sun through, whatever the rays found in its folds; a finger's edge does.
// unit: what a millimetre is in m now; max: the thickness light was asked to look for
export function bones(m, unit, max, side = 1) {
  for (let i = 0; i < m.thick.length; i++) { const x = side * m.pos[3 * i] / unit, z = m.pos[3 * i + 2] / unit; m.thick[i] = mix(m.thick[i], max, smooth(-14, 26, z) * smooth(-14, 10, x)); }
  return m;
}

export default {
  file: 'hand', unit: 0.1, uses: [], sun: D3_SUN,
  models: {
    hand: {
      mat: { family: 'wet', grain: 0 }, close: { px: 410, seat: 1.1, Z: 0 },
      levels: [{ tris: 14000, px: 250 }, { tris: 7000, px: 150 }, { tris: 2400, px: 60 }, { tris: 300, px: 12 }],
      seen: ['five separate digits with air between them', 'knuckles, and the skin in bows over them', 'nails under a fold of skin, a pale moon at the root', 'a saddle of skin between the fingers, not a mitten', 'tendons fanning over the back', 'the folds of the palm and the ball of the thumb'],
      gaps: 0.02,
      build(F) {
        const m = hand(F, { parts: true }), lofts = m.lofts; delete m.lofts;
        const big = F.scaled(m, 0.01); F.light(big, { reach: 0.35, rays: 64, ground: 0, sun: F.D3_SUN, spread: 4, thick: 0.24 }); bones(big, 0.01, 0.24);
        return { mesh: big, weight: (p, n) => (p[2] < -0.2 ? 2.4 : p[0] < -0.15 ? 1.8 : 1), parts: lofts.map(q => F.scaled(q, 0.01)), names: Object.keys(DIGITS) };
      },
    },
  },
};
