// The other people on the lawn, in metres: about sixty, in twos to fours on their own blankets, a few alone, some walking. Each has a
// pose of its own, worked out from its joints (hip, chest, head, elbows, knees); limbs are swept through them, so nothing is put
// together of loose balls. Nobody stands in the lane you look along, and nobody is near enough to have a face: they turn their backs or sides to you.
import { TAU, D3_SUN, add, sub, mul, mad, cross, norm, dot, len, mix3, rng, lin, clamp, smooth } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { path, outside, SOLO, trees, shrubs, WHEEL } from './park-place.mjs';

const SKIN = ['#c99272', '#d9a988', '#8a5a40', '#b57a58', '#e0b496', '#6a4432'].map(lin), HAIR = ['#2c211b', '#5a3b24', '#8a6238', '#1d1a19', '#a08050', '#6d6a66'].map(lin);
const TOP = ['#e8e2d4', '#c8503a', '#3f6f8f', '#e0b552', '#7f9a86', '#ead9c8', '#a8455c', '#4c5f7d', '#d98a4e', '#f0ece2', '#8fb0bd', '#5b7a5a'].map(lin), LOW = ['#39495f', '#d8cbb0', '#6b6256', '#2f3338', '#8a7b63', '#4f6b86', '#b9a78a'].map(lin), RUG = ['#b04a3a', '#3f6788', '#d2b070', '#7d9070', '#c98a5a', '#dcd3c0', '#59607f'].map(lin);
// joints for the left side (x < 0) and the right, facing +z: [hip, chest, neck, head], [shoulder is the chest's], elbows, hands, knees, feet
// (a step the other way round, and shorter)
const stride = (s, k, q) => { const f = v => [v[0] * s, v[1], v[2] * k], p = a => (s < 0 ? [f(a[1]), f(a[0])] : a.map(f)); return { ...q, el: p(q.el), ha: p(q.ha), kn: p(q.kn), fo: p(q.fo) }; };
const POSE = {
  stand: r => ({ hip: [0.02, 0.94, 0], chest: [0, 1.30, 0.02], head: [0.02, 1.63, 0.05], el: [[-0.27, 1.10, -0.02], [0.27, 1.12, 0.03]], ha: [[-0.25, 0.86, 0.10], r() < 0.5 ? [0.10, 1.12, 0.26] : [0.26, 0.87, 0.08]], kn: [[-0.11, 0.50, 0.04], [0.13, 0.50, 0.06]], fo: [[-0.12, 0.05, -0.02], [0.17, 0.05, 0.03]] }),
  walk: r => stride(r() < 0.5 ? -1 : 1, 0.55 + 0.45 * r(), { hip: [0, 0.92, 0], chest: [0, 1.29, 0.05], head: [0, 1.62, 0.10], el: [[-0.27, 1.08, -0.12], [0.27, 1.08, 0.10]], ha: [[-0.25, 0.90, 0.04], [0.23, 0.95, 0.30]], kn: [[-0.10, 0.52, 0.20], [0.10, 0.49, -0.02]], fo: [[-0.10, 0.06, 0.32], [0.10, 0.12, -0.36]] }),
  sit: r => ({ hip: [0, 0.13, 0], chest: [0, 0.50, -0.14], head: [0.02, 0.83, -0.10], el: [[-0.31, 0.32, -0.32], [0.30, 0.32, -0.33]], ha: [[-0.33, 0.05, -0.42], [0.32, 0.05, -0.43]], kn: [[-0.12, 0.12 + 0.36 * r(), 0.42], [0.12, 0.12 + 0.30 * r(), 0.44]], fo: [[-0.13, 0.06, 0.78], [0.13, 0.06, 0.82]] }),
  hug: () => ({ hip: [0, 0.13, 0], chest: [0, 0.50, 0.04], head: [0, 0.82, 0.13], el: [[-0.27, 0.42, 0.24], [0.27, 0.42, 0.24]], ha: [[-0.05, 0.36, 0.46], [0.05, 0.34, 0.47]], kn: [[-0.12, 0.50, 0.34], [0.12, 0.49, 0.35]], fo: [[-0.11, 0.05, 0.50], [0.11, 0.05, 0.52]] }),
  cross: r => ({ hip: [0, 0.13, 0], chest: [0, 0.50, 0.02], head: [0.02, 0.83, 0.07 + 0.04 * r()], el: [[-0.29, 0.31, 0.10], [0.29, 0.31, 0.10]], ha: [[-0.10, 0.25, 0.32], [0.16, 0.24, 0.32]], kn: [[-0.36, 0.17, 0.27], [0.36, 0.17, 0.27]], fo: [[0.12, 0.08, 0.36], [-0.10, 0.08, 0.42]] }),
  side: () => ({ hip: [0, 0.16, 0], chest: [-0.08, 0.36, -0.34], head: [-0.05, 0.62, -0.50], el: [[-0.20, 0.06, -0.56], [0.12, 0.30, -0.16]], ha: [[-0.06, 0.05, -0.30], [0.12, 0.10, 0.06]], kn: [[0.10, 0.10, 0.42], [0.18, 0.22, 0.38]], fo: [[-0.02, 0.06, 0.80], [0.03, 0.07, 0.74]] }),
  back: () => ({ hip: [0, 0.12, 0], chest: [0, 0.14, -0.40], head: [0.02, 0.15, -0.74], el: [[-0.34, 0.10, -0.66], [0.34, 0.08, -0.28]], ha: [[-0.10, 0.10, -0.86], [0.18, 0.20, -0.08]], kn: [[-0.12, 0.44, 0.34], [0.12, 0.11, 0.42]], fo: [[-0.13, 0.06, 0.56], [0.15, 0.07, 0.84]] }),
  prone: () => ({ hip: [0, 0.13, 0], chest: [0, 0.27, 0.40], head: [0, 0.50, 0.66], el: [[-0.20, 0.05, 0.62], [0.20, 0.05, 0.62]], ha: [[-0.06, 0.09, 0.86], [0.07, 0.09, 0.87]], kn: [[-0.11, 0.08, -0.42], [0.11, 0.08, -0.42]], fo: [[-0.13, 0.36, -0.70], [0.12, 0.07, -0.82]] }),
};
const LOWP = ['sit', 'hug', 'cross', 'sit', 'side', 'back', 'prone', 'sit'], NEAR = 26;
class Body {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.r = []; }
  v(p, n, c, r = 0.85) { this.p.push(...p); this.n.push(...norm(n)); this.c.push(...c); this.r.push(r); return this.p.length / 3 - 1; }
  // rings along a path: each [place, half width along side, half depth, colour]; closed by a point at both ends
  tube(R, side, sides, ends = [0.6, 0.6]) {
    const id = [], N = R.length; let sd = side; for (let j = 0; j < N; j++) { const a = R[Math.max(0, j - 1)][0], b = R[Math.min(N - 1, j + 1)][0], d = norm(sub(b, a)), s = norm(mad(sd, d, -dot(sd, d))), u = cross(d, s), [q, w, h, c] = R[j], row = []; sd = s; for (let i = 0; i < sides; i++) { const g = (i + 0.5) / sides * TAU, x = Math.cos(g), y = Math.sin(g); row.push(this.v(add(q, add(mul(s, x * w), mul(u, y * h))), add(mul(s, x / w), mul(u, y / h)), c)); } id.push(row); }
    for (let j = 0; j + 1 < N; j++) for (let i = 0; i < sides; i++) { const m = (i + 1) % sides, [a, b, c, e] = [id[j][i], id[j][m], id[j + 1][m], id[j + 1][i]]; this.i.push(a, b, c, a, c, e); }
    for (const [j, o, k] of [[0, 1, -1], [N - 1, N - 2, 1]]) { const e = ends[j ? 1 : 0]; if (!e) continue; const d = norm(sub(R[j][0], R[o][0])), t = this.v(mad(R[j][0], d, e * Math.min(R[j][1], R[j][2])), d, R[j][3]); for (let i = 0; i < sides; i++) { const m = (i + 1) % sides; k > 0 ? this.i.push(id[j][i], id[j][m], t) : this.i.push(id[j][m], id[j][i], t); } }
  }
}
function figure(B, o, r) {
  const q = POSE[o.pose](r), near = o.near, S = near ? 5 : 3, skin = o.skin, top = o.top, low = o.low, hair = o.hair, X = [1, 0, 0], T = o.w || 1, dir = norm(sub(q.chest, q.hip)), sh = mad(q.chest, dir, 0.09), g = t => add(q.hip, mul(sub(q.chest, q.hip), t));
  // trunk: seat, waist, ribs, shoulders, neck
  const nk = mad(sh, norm(sub(q.head, sh)), 0.10);
  B.tube(near ? [[mad(q.hip, dir, -0.06), 0.150 * T, 0.115 * T, low], [mad(q.hip, dir, 0.06), 0.165 * T, 0.120 * T, low], [g(0.42), 0.140 * T, 0.105 * T, top], [g(0.85), 0.170 * T, 0.115 * T, top], [sh, 0.165 * T, 0.085 * T, top], [mad(sh, dir, 0.05), 0.075, 0.06, skin], [nk, 0.050, 0.050, skin]] : [[q.hip, 0.165 * T, 0.125 * T, low], [g(0.55), 0.150 * T, 0.11 * T, top], [sh, 0.165 * T, 0.09 * T, top], [nk, 0.055, 0.055, skin]], X, near ? 8 : 5, [0.6, 0]);
  // head: face and hair one ball, the hair's line drawn by its colour
  const hd = q.head, up = norm(add(norm(sub(q.head, q.chest)), [0, 0.5, 0])), k = near ? [[-0.115, 0.045], [-0.055, 0.080], [0.02, 0.095], [0.085, 0.080]] : [[-0.08, 0.06], [0.03, 0.098]];
  const id0 = B.p.length / 3; B.tube(k.map(([h, w]) => [mad(hd, up, h), w * 0.90, w * 1.12, skin]), X, near ? 8 : 5, [0.4, 0.7]); for (let i = id0; i < B.p.length / 3; i++) { const p = sub([B.p[3 * i], B.p[3 * i + 1], B.p[3 * i + 2]], hd); if (dot(p, up) > 0.045 || p[2] < 0.015 + (o.long ? 0.02 : 0) + 0.35 * dot(p, up) * -1) B.c.splice(3 * i, 3, ...hair); }
  if (o.hat) B.tube([[mad(hd, up, 0.045), 0.20, 0.20, o.hat], [mad(hd, up, 0.065), 0.115, 0.125, o.hat], [mad(hd, up, 0.125), 0.095, 0.10, o.hat]], X, near ? 9 : 5, [0.05, 0.3]);
  if (o.long && near) B.tube([[mad(mad(hd, up, 0.02), [0, 0, -1], 0.05), 0.085, 0.05, hair], [mad(mad(hd, up, -0.13), [0, 0, -1], 0.075), 0.085, 0.045, hair], [mad(mad(hd, up, -0.25), [0, 0, -1], 0.085), 0.055, 0.03, hair]], X, 6, [0.2, 0.3]);
  for (const s of [0, 1]) {
    const x = s ? 1 : -1, a = add(sh, [x * 0.165 * T, -0.015, 0]), e = q.el[s], h = q.ha[s], hp = add(q.hip, [x * 0.085 * T, -0.01, 0]), kn = q.kn[s], fo = q.fo[s], sleeve = o.sleeve ? top : skin, leg = o.short ? skin : low;
    if (near) { const m = mix3(a, e, 0.55); B.tube([[a, 0.052, 0.055, top], [m, 0.050, 0.050, top], [mix3(a, e, 0.60), 0.040, 0.040, sleeve], [e, 0.037, 0.037, sleeve], [mix3(e, h, 0.85), 0.027, 0.025, skin], [h, 0.040, 0.022, skin]], X, 5, [0.8, 1.2]); }
    else B.tube([[a, 0.052, 0.052, top], [e, 0.042, 0.042, sleeve], [h, 0.032, 0.032, skin]], X, 3, [0, 1]);
    const f = norm(sub(fo, kn)), toe = o.pose === 'prone' ? [0, -0.3, -1] : ['back', 'sit', 'side'].includes(o.pose) && fo[1] < 0.1 && kn[1] < 0.3 ? [x * 0.35, 0.9, 0.45] : [x * 0.2, -0.1, 1], tp = mad(fo, norm(toe), 0.15); tp[1] = Math.max(0.035, tp[1]);
    if (near) { const m = mix3(hp, kn, 0.72); B.tube([[hp, 0.088 * T, 0.092 * T, low], [mix3(hp, kn, 0.45), 0.078 * T, 0.080 * T, low], [m, 0.066 * T, 0.067 * T, low], [mix3(hp, kn, 0.76), 0.056 * T, 0.057 * T, leg], [kn, 0.055, 0.056, leg], [mix3(kn, fo, 0.35), 0.053, 0.056, leg], [mad(fo, f, -0.03), 0.037, 0.038, leg]], X, S, [0.4, 0.5]); B.tube([[mad(fo, norm(toe), -0.05), 0.034, 0.040, o.shoe], [mad(fo, norm(toe), 0.05), 0.045, 0.036, o.shoe], [tp, 0.040, 0.022, o.shoe]], X, 4, [0.5, 0.5]); }
    else B.tube([[hp, 0.085 * T, 0.085 * T, low], [kn, 0.060, 0.060, leg], [fo, 0.042, 0.042, leg], [tp, 0.038, 0.028, o.shoe]], X, 3, [0, 0.4]);
  }
  if (o.skirt) { const u = norm(sub(mix3(q.kn[0], q.kn[1], 0.5), q.hip)), w = Math.abs(q.kn[1][0] - q.kn[0][0]) / 2; B.tube([[mad(q.hip, dir, 0.10), 0.145 * T, 0.11 * T, low], [mad(q.hip, u, 0.10), 0.19 * T, 0.14 * T, low], [mad(q.hip, u, 0.42), Math.max(0.21, w + 0.10), 0.15, low]], X, near ? 9 : 5, [0, 0]); }
}
// where they sit: groups (a place, their blanket's turn, how many)
let set = null;
export function folk() {
  if (set) return set; const r = rng(4242), G = [], P = [], pick = L => L[Math.floor(r() * L.length)];
  const free = (e, n, w) => { const d = Math.hypot(e, n), b = (Math.atan2(e, n) * 360 / TAU + 360) % 360; return d > 13 && !(b > 140 && b < 220 && d < 64) && !(b > 214 && b < 246 && d < 40) && path(e, n) > 2.6 && Math.hypot(e - SOLO[0], n - SOLO[1]) > 6 && !trees().some(t => Math.hypot(t.e - e, t.n - n) < 3.2) && !shrubs().some(t => Math.hypot(t.e - e, t.n - n) < 3) && outside(e, n) < -8 && Math.hypot(e - WHEEL[0], n - WHEEL[1]) > 38 && G.every(g => Math.hypot(g.e - e, g.n - n) > w); };
  // (the nearest three are set by hand: a pair left of the wheel's line, three by the great tree's shade, one alone)
  const near = [[7.5, 17.5, 2, 24], [-9.5, 27, 3, -20], [21, 24, 2, 65], [30, 6, 1, 100], [-24, 6, 2, -70], [14, 38, 4, 10], [-4, 44, 2, 160]], put = (e, n, k, turn) => G.push({ e, n, k, turn: turn * TAU / 360, rug: k > 1 || r() < 0.6, col: pick(RUG), col2: pick(RUG) }); for (const g of near) put(...g);
  for (let q = 0; q < 4000 && G.length < 25; q++) { const a = r() * TAU, d = 32 + 128 * r() ** 0.8, e = 10 + d * Math.sin(a), n = 20 + d * Math.cos(a); if (free(e, n, 9)) put(e, n, 1 + Math.floor(3.2 * r()), 360 * r()); }
  let worn = []; const other = L => { const f = L.filter(c => !worn.includes(c)), c = f[Math.floor(r() * f.length)]; worn.push(c); return c; };
  const someone = (o) => { const kid = r() < 0.13, hue = r(); return { s: kid ? 0.66 : 0.94 + 0.12 * r(), w: 0.92 + 0.22 * r(), skin: pick(SKIN), hair: pick(HAIR), top: other(TOP), low: other(LOW), shoe: r() < 0.5 ? lin('#e4ded2') : lin('#4a3a30'), short: r() < 0.62, sleeve: r() < 0.3, long: r() < 0.45, skirt: false, hat: hue < 0.16 ? pick([lin('#e3cf9f'), lin('#c94f3c'), lin('#ece6d8')]) : null, ...o }; };
  for (const g of G) for (let k = 0; k < g.k; k++) { if (!k) worn = []; const a = g.turn + (k - (g.k - 1) / 2) * 0.9 / Math.max(1, g.k * 0.45), d = g.k === 1 ? 0 : 0.52 + 0.10 * g.k, x = d * Math.sin(k / g.k * TAU + g.turn), y = d * Math.cos(k / g.k * TAU + g.turn), pose = g.k > 1 && r() < 0.08 ? 'stand' : pick(LOWP); P.push(someone({ e: g.e + x, n: g.n + y, face: g.k === 1 ? g.turn : g.turn + k / g.k * TAU + Math.PI + 0.9 * (r() - 0.5) + (r() < 0.5 ? Math.PI : 0) * (g.k === 2 ? 1 : 0), pose, y: g.rug ? 0.02 : 0, a })); }
  // walking on the paths, standing about: twos and ones
  for (const [e, n, f, k] of [[-46, 24, 20, 2], [-29, 66, 45, 1], [8, 95, 75, 2], [47, 104, 60, 3], [-88, -7, 80, 1], [58, 110, 250, 2], [30, 78, 200, 2], [-14, 60, 100, 1], [96, 62, 160, 2], [-118, -20, 80, 1], [-64, -78, 185, 2], [-58, -140, 10, 1], [104, 96, 300, 2], [66, 90, 120, 1]]) for (let i = 0; i < k; i++) { if (!i) worn = []; P.push(someone({ e: e + 0.75 * i, n: n - 0.35 * i, face: (f + 12 * (r() - 0.5)) * TAU / 360, pose: r() < 0.7 ? 'walk' : 'stand', y: 0 })); }
  return (set = { P, G });
}
// { near, far }: two meshes standing where they stand (x east, z south); shade(e, n) is the sun on the lawn there
export function people(shade) {
  const { P, G } = folk(), r = rng(77), out = {}, K = D3_SUN;
  // everybody as a few balls, where they are
  const BALLS = P.flatMap(h => { const q = POSE[h.pose](rng(1)), a = Math.PI - h.face, c = Math.cos(a), d = Math.sin(a), S = h.s, at = l => [(l[0] * c + l[2] * d) * S + h.e, l[1] * S, (-l[0] * d + l[2] * c) * S - h.n]; return [[q.head, 0.11], [q.chest, 0.19], [mix3(q.chest, q.hip, 0.5), 0.17], [q.hip, 0.18], ...q.kn.map(k => [mix3(q.hip, k, 0.6), 0.09]), ...q.kn.map(k => [k, 0.08])].map(([l, R]) => [at(l), R * S]); });
  // everybody's shadow on the lawn: near by the figure itself thrown down along the sun, further off one long dark stroke, a little wider than true, so that
  // it can be seen before they can
  const dark = { near: { p: [], i: [] }, far: { p: [], i: [] } }, kx = -K[0] / K[1], kz = -K[2] / K[1], cast = (part, h, yaw, near) => {
    const D = dark[part], b = D.p.length / 3, c = Math.cos(yaw), s = Math.sin(yaw), S = h.s, y0 = 0.03, drop = l => { const x = (l[0] * c + l[2] * s) * S, z = (-l[0] * s + l[2] * c) * S, y = Math.max(0, l[1] * S); return [h.e + x + y * kx, y0, z - h.n + y * kz]; };
    if (near) { const B = new Body(); figure(B, { ...h, near: false }, rng(Math.round(1e3 * (h.e + 200)))); for (let i = 0; i < B.p.length; i += 3) D.p.push(...drop([B.p[i], B.p[i + 1], B.p[i + 2]])); for (let i = 0; i < B.i.length; i += 3) { const [x, y, z] = [B.i[i], B.i[i + 1], B.i[i + 2]].map(v => [D.p[3 * (b + v)], D.p[3 * (b + v) + 2]]), a = (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]); if (a < 0) D.i.push(b + B.i[i], b + B.i[i + 1], b + B.i[i + 2]); } return; }   // (seen from over the lawn: half the faces do)
    const q = POSE[h.pose](rng(1)), foot = mix3(q.fo[0], q.fo[1], 0.5), up = h.pose === 'stand' || h.pose === 'walk', A = drop([foot[0], 0, up ? foot[2] : q.hip[2]]), E = drop(q.head), H = drop(q.hip), d = norm(sub(E, A)), w = [-d[2], 0, d[0]], L = Math.max(0.5, len(sub(E, A)) + 0.12), at = (t, o) => D.p.push(...mad(mad(A, d, t * L), w, o)); void H;
    at(0, -0.13); at(0, 0.13); at(0.55, -0.29); at(0.55, 0.29); at(0.86, -0.17); at(0.86, 0.17); at(1, 0); for (const [x, y, z] of [[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4], [4, 5, 6]]) D.i.push(b + x, b + y, b + z);
    if (!up) { const m = D.p.length / 3, l = mix3(q.fo[0], q.fo[1], 0.5), F = drop(l), g = norm(sub(F, drop(q.hip))), v = [-g[2], 0, g[0]]; for (const [t, o] of [[0, -0.26], [0, 0.26], [1, 0.2], [1, -0.2]]) D.p.push(...mad(t ? F : drop(q.hip), v, o)); D.i.push(m, m + 1, m + 2, m, m + 2, m + 3); }
  };
  for (const part of ['near', 'far']) {
    const A = { p: [], n: [], c: [], ao: [], sun: [], r: [], i: [] }, take = (B, t, self) => { const b = A.p.length / 3, c = Math.cos(t.yaw), s = Math.sin(t.yaw), S = t.s, w = (x, y, z) => [x * c + z * s, y, -x * s + z * c]; for (let i = 0; i < B.p.length; i += 3) { const l = [B.p[i], B.p[i + 1], B.p[i + 2]], q = w(...mul(l, S)), n = w(B.n[i], B.n[i + 1], B.n[i + 2]), p = [q[0] + t.e, q[1] + t.y, q[2] - t.n], L = shade(p[0] - K[0] / K[1] * p[1], -p[2] + K[2] / K[1] * p[1])[0]; A.p.push(...p); A.n.push(...n); A.c.push(B.c[i], B.c[i + 1], B.c[i + 2]); A.r.push(B.r[i / 3]); A.ao.push(clamp((0.42 + 0.58 * smooth(-0.05, 0.42, l[1] + 0.12 * n[1])) * (0.80 + 0.20 * n[1]))); A.sun.push(L * self(l, n)); } for (const i of B.i) A.i.push(b + i); };
    for (const g of G) { const near = Math.hypot(g.e, g.n) < NEAR; if (!g.rug || near !== (part === 'near')) continue; const B = new Body(), n = near ? 7 : 1, W = 0.95 + 0.12 * g.k, H = 0.80, id = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n * 2 - 1) * W, z = (j / n * 2 - 1) * H, rim = i === 0 || j === 0 || i === n || j === n; id.push(B.v([x + 0.05 * (r() - 0.5), rim ? 0.012 : 0.035 + 0.018 * r(), z + 0.05 * (r() - 0.5)], [0.25 * (r() - 0.5), 1, 0.25 * (r() - 0.5)], !near ? g.col : [i, j].some(q => q === 1 || q === n - 1) && !rim ? mix3(g.col, g.col2, 0.75) : rim ? mul(g.col, 0.62) : (i + 2 * (j % 2)) % 4 < 2 ? mix3(g.col, g.col2, 0.22) : g.col, 0.95)); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = id[j * (n + 1) + i], b = a + 1, c = a + n + 1, d = c + 1; B.i.push(a, c, d, a, d, b); }
      // (its people's shadows, as far as they fall on the rug; the rest is on the lawn: park.mjs)
      const c = Math.cos(g.turn), d = Math.sin(g.turn); take(B, { ...g, s: 1, y: 0, yaw: g.turn }, l => { const p = [l[0] * c + l[2] * d + g.e, l[1], -l[0] * d + l[2] * c - g.n]; let v = 1; for (const [o, R] of BALLS) { const q = sub(o, p), t = dot(q, K); if (t < 0 || Math.abs(q[0]) > 4 || Math.abs(q[2]) > 4) continue; v = Math.min(v, 0.1 + 0.9 * smooth(R * 0.8, R * 1.7, len(mad(q, K, -t)))); } return v; }); }
    for (const h of P) { const near = Math.hypot(h.e, h.n) < NEAR; if (near !== (part === 'near')) continue; const B = new Body(); figure(B, { ...h, near }, rng(Math.round(1e3 * (h.e + 200)))); let lo = 9; for (let i = 1; i < B.p.length; i += 3) lo = Math.min(lo, B.p[i]); const yaw = Math.PI - h.face;
      // its own shade: whether the sun reaches a place past its chest, head and hips
      const q = POSE[h.pose](rng(1)), k = [Math.cos(-yaw) * K[0] + Math.sin(-yaw) * K[2], K[1], -Math.sin(-yaw) * K[0] + Math.cos(-yaw) * K[2]], balls = [[q.head, 0.10], [q.chest, 0.15], [mix3(q.chest, q.hip, 0.5), 0.13], [q.hip, 0.14], [mix3(q.hip, q.kn[0], 0.5), 0.07], [mix3(q.hip, q.kn[1], 0.5), 0.07]];
      cast(part, h, yaw, near); take(B, { ...h, yaw, y: h.y - lo * h.s }, (l, n) => { let v = 1; for (const [c, R] of balls) { const o = sub(c, l), t = dot(o, k); if (t < R * 1.05) continue; const d = len(mad(o, k, -t)); v *= 0.12 + 0.88 * smooth(R * 0.75, R * 1.15, d); } return v; }); }
    const m = mesh(A.p, A.i, { nrm: A.n, col: A.c, ao: A.ao, sun: A.sun, rough: A.r }); m.thickMax = 1; m.thick.fill(1); out[part] = m;
    // (thick 0: the shape shows the lawn; rough: how much of the lawn's sun is left on it; kind 1: all of its turf)
    const I = dark[part].i, X = i => [dark[part].p[3 * i], dark[part].p[3 * i + 2]]; for (let i = 0; i < I.length; i += 3) { const [x, y, z] = [X(I[i]), X(I[i + 1]), X(I[i + 2])]; if ((y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]) > 0) [I[i], I[i + 1]] = [I[i + 1], I[i]]; }   // (all of them seen from above)
    const s = mesh(dark[part].p, I, { nrm: dark[part].p.map((_, i) => (i % 3 === 1 ? 1 : 0)) }); s.thickMax = 1; s.thick.fill(0); s.ao.fill(0.72); s.sun.fill(0); s.rough.fill(0.05); s.col.fill(0.1); for (let i = 0; i < s.kind.length; i += 4) s.kind[i + 1] = 255; out[part + 'Shade'] = s;
  }
  return out;
}
