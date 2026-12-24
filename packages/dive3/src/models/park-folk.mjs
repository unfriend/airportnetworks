// The other people on the lawn, in metres: about sixty, in twos to fours on their own blankets, a few alone, some walking. Each has a
// pose of its own, worked out from its joints (hip, chest, head, elbows, knees); limbs are swept through them, so nothing is put
// together of loose balls. Nobody is near enough to have a face: they turn their backs or sides to you. With them a dog or two, a ball, a bicycle (its tubes a little thicker than life, or they crawl)
// laid down in the grass, last year's leaves. From far off (fromFar) a group is one flat patch of blanket with its long shadow: a body of two pixels only blinks.
import { TAU, add, sub, mul, mad, cross, norm, dot, len, mix3, rng, lin, clamp, smooth } from '../../../../tools/forms/math.mjs';
import { D3_SUN } from './park-sun.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { path, outside, SOLO, trees, shrubs, WHEEL } from './park-place.mjs';

const SKIN = ['#c99272', '#d9a988', '#8a5a40', '#b57a58', '#e0b496', '#6a4432'].map(lin), HAIR = ['#2c211b', '#5a3b24', '#8a6238', '#1d1a19', '#a08050', '#6d6a66'].map(lin);
// (summer clothes and rugs in clear colours: from the air each group is found by them. None is red: the one red blanket is ours, and it lies in the middle)
const TOP = ['#e9e3d6', '#dfb23f', '#3f78b0', '#e6a05a', '#5fa396', '#d9dde0', '#9a5f8c', '#2f4f80', '#efd0b4', '#7fa3c8', '#f0ece0', '#4c8a5c'].map(lin), LOW = ['#39495f', '#d8cbb0', '#6b6256', '#2f3338', '#a8946f', '#4f7ba6', '#d2c4a2'].map(lin), RUG = ['#2f62a8', '#d3a42c', '#d9cfb4', '#2f8f8c', '#7d6cb0', '#4d86bd', '#c9b27c'].map(lin), WEFT = ['#e6e0d0', '#7a4a1c', '#3f6fa6', '#e8dfc4', '#dcd4e6', '#1f3f6e', '#5f7f4c'].map(lin);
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
// on the lawn at play: running, a foot at the ball, both hands up at a string, an arm held out with a lead
Object.assign(POSE, {
  run: r => stride(r() < 0.5 ? -1 : 1, 1, { hip: [0, 0.90, -0.04], chest: [0, 1.24, 0.12], head: [0, 1.56, 0.22], el: [[-0.28, 1.06, -0.18], [0.28, 1.10, 0.22]], ha: [[-0.24, 1.02, 0.08], [0.18, 1.24, 0.42]], kn: [[-0.10, 0.62, 0.32], [0.10, 0.46, -0.10]], fo: [[-0.10, 0.22, 0.34], [0.10, 0.30, -0.50]] }),
  kick: () => ({ hip: [0, 0.92, -0.06], chest: [-0.03, 1.27, -0.12], head: [-0.03, 1.60, -0.08], el: [[-0.42, 1.16, -0.02], [0.40, 1.14, -0.20]], ha: [[-0.60, 1.10, 0.14], [0.58, 1.02, -0.30]], kn: [[-0.10, 0.49, 0.00], [0.12, 0.58, 0.26]], fo: [[-0.11, 0.05, -0.08], [0.13, 0.26, 0.58]] }),
  hold: () => ({ hip: [0, 0.94, -0.03], chest: [0, 1.29, -0.08], head: [0, 1.62, -0.12], el: [[-0.24, 1.28, 0.16], [0.24, 1.30, 0.16]], ha: [[-0.07, 1.50, 0.36], [0.07, 1.54, 0.38]], kn: [[-0.13, 0.50, 0.10], [0.13, 0.49, -0.04]], fo: [[-0.15, 0.05, 0.16], [0.15, 0.05, -0.20]] }),
  lead: r => ({ ...POSE.walk(r), el: [[-0.27, 1.08, -0.06], [0.27, 1.06, 0.12]], ha: [[-0.25, 0.88, 0.06], [0.24, 0.98, 0.38]] }),
});
const UP = ['stand', 'walk', 'run', 'kick', 'hold', 'lead'];
const LOWP = ['sit', 'hug', 'cross', 'sit', 'side', 'back', 'prone', 'sit'], NEAR = 17;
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
  const q = POSE[o.pose](r), near = o.near, S = near ? 4 : 3, skin = o.skin, top = o.top, low = o.low, hair = o.hair, X = [1, 0, 0], T = o.w || 1, dir = norm(sub(q.chest, q.hip)), sh = mad(q.chest, dir, 0.09), g = t => add(q.hip, mul(sub(q.chest, q.hip), t));
  // trunk: seat, waist, ribs, shoulders, neck
  const nk = mad(sh, norm(sub(q.head, sh)), 0.10);
  B.tube(near ? [[mad(q.hip, dir, -0.07), 0.165 * T, 0.130 * T, low], [mad(q.hip, dir, 0.06), 0.182 * T, 0.140 * T, low], [g(0.40), 0.158 * T, 0.124 * T, top], [g(0.82), 0.182 * T, 0.132 * T, top], [sh, 0.176 * T, 0.100 * T, top], [mad(sh, dir, 0.055), 0.090, 0.072, skin], [nk, 0.060, 0.060, skin]] : [[q.hip, 0.178 * T, 0.140 * T, low], [g(0.55), 0.160 * T, 0.125 * T, top], [sh, 0.172 * T, 0.10 * T, top], [nk, 0.064, 0.064, skin]], X, near ? 7 : o.tiny ? 4 : 5, [0.6, 0]);
  // head: face and hair one ball, the hair's line drawn by its colour
  const hd = q.head, up = norm(add(norm(sub(q.head, q.chest)), [0, 0.5, 0])), k = near ? [[-0.115, 0.045], [-0.055, 0.080], [0.02, 0.095], [0.085, 0.080]] : [[-0.08, 0.06], [0.03, 0.098]];
  const id0 = B.p.length / 3; B.tube(k.map(([h, w]) => [mad(hd, up, h), w * 0.90, w * 1.12, skin]), X, near ? 7 : o.tiny ? 4 : 5, [0.4, 0.7]); for (let i = id0; i < B.p.length / 3; i++) { const p = sub([B.p[3 * i], B.p[3 * i + 1], B.p[3 * i + 2]], hd); if (dot(p, up) > 0.045 || p[2] < 0.015 + (o.long ? 0.02 : 0) + 0.35 * dot(p, up) * -1) B.c.splice(3 * i, 3, ...hair); }
  if (o.hat) B.tube([[mad(hd, up, 0.045), 0.20, 0.20, o.hat], [mad(hd, up, 0.065), 0.115, 0.125, o.hat], [mad(hd, up, 0.125), 0.095, 0.10, o.hat]], X, near ? 9 : 5, [0.05, 0.3]);
  if (o.long && near) B.tube([[mad(mad(hd, up, 0.02), [0, 0, -1], 0.05), 0.085, 0.05, hair], [mad(mad(hd, up, -0.13), [0, 0, -1], 0.075), 0.085, 0.045, hair], [mad(mad(hd, up, -0.25), [0, 0, -1], 0.085), 0.055, 0.03, hair]], X, 6, [0.2, 0.3]);
  // (over 60 m off a body is about 20 pixels: legs as one, no arms)
  if (o.tiny) { const kn = mix3(q.kn[0], q.kn[1], 0.5), fo = mix3(q.fo[0], q.fo[1], 0.5), w = 0.07 + 0.4 * Math.abs(q.kn[1][0] - q.kn[0][0]); B.tube([[q.hip, 0.14 * T, 0.10, low], [kn, w, 0.065, low], [fo, 0.10, 0.05, o.short ? skin : low]], X, 3, [0, 0.5]); return; }
  for (const s of [0, 1]) {
    const x = s ? 1 : -1, a = add(sh, [x * 0.165 * T, -0.015, 0]), e = q.el[s], h = q.ha[s], hp = add(q.hip, [x * 0.085 * T, -0.01, 0]), kn = q.kn[s], fo = q.fo[s], sleeve = o.sleeve ? top : skin, leg = o.short ? skin : low;
    if (near) { const m = mix3(a, e, 0.55); B.tube([[a, 0.066, 0.070, top], [m, 0.062, 0.062, top], [mix3(a, e, 0.60), 0.048, 0.048, sleeve], [e, 0.044, 0.044, sleeve], [mix3(e, h, 0.85), 0.032, 0.029, skin], [h, 0.043, 0.026, skin]], X, 4, [0.8, 1.2]); }
    else B.tube([[a, 0.062, 0.062, top], [e, 0.050, 0.050, sleeve], [h, 0.036, 0.036, skin]], X, 3, [0, 1]);
    const f = norm(sub(fo, kn)), toe = o.pose === 'prone' ? [0, -0.3, -1] : ['back', 'sit', 'side'].includes(o.pose) && fo[1] < 0.1 && kn[1] < 0.3 ? [x * 0.35, 0.9, 0.45] : [x * 0.2, -0.1, 1], tp = mad(fo, norm(toe), 0.15); tp[1] = Math.max(0.035, tp[1]);
    if (near) { const m = mix3(hp, kn, 0.72); B.tube([[hp, 0.104 * T, 0.108 * T, low], [mix3(hp, kn, 0.45), 0.094 * T, 0.096 * T, low], [m, 0.080 * T, 0.082 * T, low], [mix3(hp, kn, 0.76), 0.064 * T, 0.066 * T, leg], [kn, 0.060, 0.062, leg], [mix3(kn, fo, 0.35), 0.060, 0.064, leg], [mad(fo, f, -0.03), 0.041, 0.043, leg]], X, S, [0.4, 0.5]); B.tube([[mad(fo, norm(toe), -0.05), 0.034, 0.040, o.shoe], [mad(fo, norm(toe), 0.05), 0.045, 0.036, o.shoe], [tp, 0.040, 0.022, o.shoe]], X, 4, [0.5, 0.5]); }
    else B.tube([[hp, 0.100 * T, 0.100 * T, low], [kn, 0.070, 0.070, leg], [fo, 0.042, 0.042, leg], [tp, 0.038, 0.028, o.shoe]], X, 3, [0, 0.4]);
  }
  if (o.skirt) { const u = norm(sub(mix3(q.kn[0], q.kn[1], 0.5), q.hip)), w = Math.abs(q.kn[1][0] - q.kn[0][0]) / 2; B.tube([[mad(q.hip, dir, 0.10), 0.145 * T, 0.11 * T, low], [mad(q.hip, u, 0.10), 0.19 * T, 0.14 * T, low], [mad(q.hip, u, 0.42), Math.max(0.21, w + 0.10), 0.15, low]], X, near ? 9 : 5, [0, 0]); }
}
// a dog, head towards +z: lying with its fore legs out, or standing. c its coat, d the darker parts
function dog(B, up, c, d) {
  const X = [1, 0, 0], h = up ? 0.40 : 0.13, hd = up ? [0, h + 0.20, 0.42] : [0.02, h + 0.24, 0.36];
  B.tube([[[0, h, -0.36], 0.075, 0.085, c], [[0, h + 0.01, -0.22], 0.115, 0.120, c], [[0, h + 0.01, 0.02], 0.105, 0.115, d], [[0, h + 0.03, 0.22], 0.115, 0.140, c], [mix3([0, h + 0.03, 0.22], hd, 0.55), 0.070, 0.085, c], [mad(hd, [0, 0, -1], 0.04), 0.062, 0.066, c]], X, 7, [0.7, 0.2]);
  B.tube([[mad(hd, [0, 0, -1], 0.07), 0.055, 0.055, c], [hd, 0.066, 0.064, c], [mad(hd, [0, -0.02, 0.09], 1), 0.036, 0.038, c], [mad(hd, [0, -0.03, 0.16], 1), 0.027, 0.026, d]], X, 6, [0.6, 0.5]);
  for (const x of [-1, 1]) {
    B.tube([[add(hd, [0.050 * x, 0.045, -0.02]), 0.012, 0.030, d], [add(hd, [0.075 * x, 0.000, 0.00]), 0.012, 0.032, d]], [0, 0, 1], 4, [0.5, 1]);
    B.tube(up ? [[[0.075 * x, h - 0.04, 0.24], 0.042, 0.048, c], [[0.075 * x, h * 0.45, 0.25], 0.026, 0.028, c], [[0.075 * x, 0.03, 0.27], 0.030, 0.034, c]] : [[[0.085 * x, 0.10, 0.22], 0.042, 0.048, c], [[0.080 * x, 0.045, 0.40], 0.030, 0.030, c], [[0.075 * x, 0.035, 0.54], 0.032, 0.026, c]], X, 4, [0.4, 0.6]);
    B.tube(up ? [[[0.075 * x, h - 0.03, -0.24], 0.055, 0.080, c], [[0.080 * x, h * 0.50, -0.30], 0.030, 0.034, c], [[0.080 * x, 0.03, -0.27], 0.030, 0.034, c]] : [[[0.100 * x, 0.11, -0.24], 0.060, 0.095, c], [[0.145 * x, 0.07, -0.08], 0.045, 0.055, c], [[0.135 * x, 0.035, 0.04], 0.030, 0.026, c]], X, 4, [0.6, 0.6]);
  }
  B.tube(up ? [[[0, h + 0.05, -0.40], 0.028, 0.028, c], [[0.03, h + 0.14, -0.54], 0.032, 0.032, d], [[0.05, h + 0.24, -0.60], 0.018, 0.018, c]] : [[[0, h, -0.40], 0.030, 0.030, c], [[0.10, 0.05, -0.54], 0.032, 0.030, d], [[0.24, 0.035, -0.58], 0.018, 0.018, c]], X, 4, [0.3, 1]);
}
// a bicycle laid on its side: y is up, x along it (the front wheel at +x), z across; its handlebar and pedal keep the front a little off the ground
function bicycle(B, c) {
  const K = lin('#26231f'), M = lin('#9d9a92'), W = lin('#6b4630'), bar = (P, w, col, sides = 4) => B.tube(P.map(p => [p, 1.4 * w, 1.4 * w, col]), [0, 1, 0], sides, [0.5, 0.5]), R = 0.33, ax = [[-0.53, 0.045, 0], [0.53, 0.115, 0]];
  // (lying: the wheel's plane is nearly the ground's; `z` below is the bicycle's own height)
  const at = (x, z, off = 0) => [x, 0.075 + 0.07 * (x + 0.53) / 1.06 + 0.10 * (z - 0.33) + off, 0.33 - z];
  ax.forEach((_, k) => { const x = k ? 0.53 : -0.53, n = 18, id = [], tilt = k ? 0.10 : 0; for (let i = 0; i < n; i++) { const g = i / n * TAU, u = [Math.cos(g), Math.sin(g)], o = q => { const p = at(x + q * u[0], 0.33 + q * u[1]); p[1] += tilt * q * u[0]; return p; }; id.push([B.v(add(o(R + 0.022), [0, -0.006, 0]), [u[0], 0.2, -u[1]], K), B.v(add(o(R), [0, 0.018, 0]), [0, 1, 0], K), B.v(add(o(R - 0.032), [0, 0.004, 0]), [-u[0], 0.6, u[1]], M)]); if (i % 3 === 0) { const a = B.v(add(o(R - 0.02), [0, 0.004, 0]), [0, 1, 0], M), e = B.v(add(at(x, 0.33), [-0.011 * u[1], 0.02, -0.011 * u[0]]), [0, 1, 0], M), f = B.v(add(at(x, 0.33), [0.011 * u[1], 0.02, 0.011 * u[0]]), [0, 1, 0], M); B.i.push(a, e, f, a, f, e); } } for (let i = 0; i < n; i++) { const a = id[i], b = id[(i + 1) % n]; for (const q of [0, 1]) B.i.push(a[q], b[q], b[q + 1], a[q], b[q + 1], a[q + 1]); } });
  const bb = at(-0.08, 0.27, 0.02), seat = at(-0.24, 0.74, 0.02), head = at(0.34, 0.78, 0.02), low = at(0.37, 0.64, 0.02), back = at(-0.53, 0.33, 0.03), front = at(0.53, 0.33, 0.03);
  bar([seat, bb], 0.017, c); bar([mix3(seat, bb, 0.10), head], 0.015, c); bar([bb, low], 0.018, c); bar([bb, back], 0.011, c, 3); bar([seat, back], 0.010, c, 3); bar([head, low, front], 0.016, c); bar([seat, at(-0.27, 0.88, 0.02)], 0.014, M);
  B.tube([[at(-0.40, 0.90, 0.02), 0.075, 0.03, W], [at(-0.26, 0.915, 0.02), 0.045, 0.028, W], [at(-0.12, 0.90, 0.02), 0.018, 0.02, W]], [0, 1, 0], 6, [0.4, 0.8]);
  bar([head, at(0.32, 0.95, 0.03)], 0.013, M); bar([add(at(0.20, 1.0, 0), [0, 0.27, 0]), add(at(0.33, 0.96, 0), [0, 0.12, 0]), at(0.33, 0.96, 0.02), add(at(0.22, 1.0, 0), [0, -0.12, 0])], 0.012, M);
  B.tube([[bb, 0.085, 0.085, K], [add(bb, [0, 0.02, 0]), 0.085, 0.085, M]], [1, 0, 0], 9, [0, 0.05]); bar([add(bb, [0, 0.03, 0]), add(bb, [0.13, 0.05, 0.10])], 0.011, M); bar([add(bb, [0.13, 0.05, 0.10]), add(bb, [0.14, 0.12, 0.11])], 0.024, K);
  bar([at(-0.53, 0.70, 0.02), at(-0.20, 0.70, 0.02)], 0.010, M); bar([at(-0.53, 0.72, 0.05), at(-0.20, 0.72, 0.05)], 0.035, K);
}
const ball = (B, R, a, b) => B.tube([[[0, 0.10 * R, 0], 0.55 * R, 0.55 * R, a], [[0, 0.55 * R, 0], 0.90 * R, 0.90 * R, b], [[0, 1.0 * R, 0], R, R, a], [[0, 1.45 * R, 0], 0.90 * R, 0.90 * R, b], [[0, 1.83 * R, 0], 0.55 * R, 0.55 * R, a]], [1, 0, 0], 9, [0.05, 0.2]);
// last year's leaf, brown, curled up at its rim
const leaf = (B, r) => { const A = mix3(lin('#4f3a2a'), lin('#7f6647'), r()), L = 0.050 + 0.03 * r(), k = 1.1 + 1.5 * r(), R = [[0, 0.004, 0.004], [0.35, 0.022, 0.010], [0.72, 0.018, 0.016], [1, 0.003, 0.028]].map(([t, w, h]) => [-1, 0, 1].map(s => B.v([(t - 0.5) * L, 0.012 + k * h * (s ? 1 : 0.35), s * w], [0.3 * (t - 0.5), 1, -0.7 * s], mul(A, s ? 1.05 : 0.55)))); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const [a, b, c, d] = [R[j][i], R[j][i + 1], R[j + 1][i + 1], R[j + 1][i]]; B.i.push(a, b, c, a, c, d); } };
// a kite, high over the lawn in the west wind, its face to the wind and the ground: four sails in two colours (both sides of each), a tail with bows, and its string down to the hands that hold it
const KITE = { e: 13, n: 29, h: 15 }, HANDS = [0.3, 1.52, 27.6], AIRY = 0.24;
function kite(B) {
  const T = [0, 0.55, 0.85], F = [0, -0.55, -1.05], L = [-0.80, 0.14, 0.22], R = [0.80, 0.14, 0.22], M = [0, 0.10, 0.10], C = ['#f0b020', '#2f6fc0', '#f0b020', '#e8e2d0'].map(lin);
  [[T, L], [L, F], [F, R], [R, T]].forEach(([a, b], i) => { const n = norm(cross(sub(a, M), sub(b, M))); for (const k of [1, -1]) { const q = [M, a, b].map(v => B.v(mad(v, n, 0.006 * k), mul(n, k), C[i], 0.7)); B.i.push(...(k > 0 ? q : [q[0], q[2], q[1]])); } });
  const tail = Array.from({ length: 7 }, (_, i) => [0.16 * Math.sin(1.4 * i), -0.60 - 0.34 * i, -1.05 - 0.36 * i]); B.tube(tail.map(q => [q, 0.05, 0.02, C[3]]), [1, 0, 0], 3, [0.2, 0.2]); for (const i of [1, 3, 5]) B.tube([[mad(tail[i], [1, 0, 0], -0.20), 0.09, 0.04, C[i % 4]], [tail[i], 0.02, 0.02, C[i % 4]], [mad(tail[i], [1, 0, 0], 0.20), 0.09, 0.04, C[i % 4]]], [0, 1, 0], 4, [0.1, 0.1]);
}
// (it hangs a little: heavier than nothing)
const string = B => { const a = HANDS, b = [KITE.e, KITE.h, KITE.n], n = 9; B.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [[mix3(a, b, t)[0], a[1] + (b[1] - a[1]) * (t - AIRY * t * (1 - t)), -(a[2] + (b[2] - a[2]) * t)], 0.009, 0.009, lin('#7d8468')]; }), [0, 0, 1], 3, [0, 0]); };
// what else lies and stands about: [e, n, yaw, what, how high, whether it is there from afar too, whether it is too thin for a shadow]
const GAME = [19.6, 0.4], DOG = [-5.6, -5.9], HEEL = [-4.35, -6.3];
const THINGS = [[3.45, 2.25, 0.5, B => bicycle(B, lin('#3c7078'))], [-15.4, 8.0, 2.5, B => dog(B, false, lin('#b98d5e'), lin('#8f6440'))], [...HEEL, Math.PI / 2 + 0.2, B => dog(B, true, lin('#e6dcc8'), lin('#4a3a30')), 0, true], [-46.9, 23.3, 1.4, B => dog(B, true, lin('#d9cfbd'), lin('#4a3a30'))],
  [GAME[0] + 0.4, GAME[1] + 0.9, 0, B => ball(B, 0.13, lin('#f2eee4'), lin('#2a2c30')), 0.02, true], [-17.7, 2.5, 0, B => ball(B, 0.16, lin('#f0b020'), lin('#e9e2d2')), 0, true], [KITE.e, KITE.n, -0.35, kite, KITE.h, true], [0, 0, 0, string, 0, true, true], [0, 0, 0, B => { const a = [DOG[0] + 0.40, 0.98, 0.24 - DOG[1]], b = [HEEL[0] + 0.24, 0.52, -HEEL[1]]; B.tube([[a, 0.008, 0.008, lin('#a03a30')], [add(mix3(a, b, 0.55), [0, -0.12, 0]), 0.008, 0.008, lin('#a03a30')], [b, 0.008, 0.008, lin('#a03a30')]], [0, 0, 1], 3, [0, 0]); }, 0, false, true]];
// where they sit: groups (a place, their blanket's turn, how many)
let set = null;
export function folk(shade) {
  if (set) return set; const r = rng(4242), lit = (e, n) => shade(e, n)[0], G = [], P = [], pick = L => L[Math.floor(r() * L.length)];
  const free = (e, n, w) => { const d = Math.hypot(e, n); return d > 15 && !(Math.abs(e) < 4.5 && n < 0 && d < 64) && path(e, n) > 2.6 && Math.hypot(e - SOLO[0], n - SOLO[1]) > 6 && !trees().some(t => Math.hypot(t.e - e, t.n - n) < 3.2) && !shrubs().some(t => Math.hypot(t.e - e, t.n - n) < 3) && outside(e, n) < -8 && Math.hypot(e - WHEEL[0], n - WHEEL[1]) > 38 && G.every(g => Math.hypot(g.e - e, g.n - n) > w); };
  // (the nearest are set by hand, in the sun, all round but not close: two on a yellow rug to the west, a family with a dog and a child after its ball behind them, three on a blue one to the east, a game of
  // football beyond them, someone walking a dog on the path, a kite in the north. As one comes down they leave the picture one by one, and ours is left)
  const near = [[-8.3, 3.3, 2, -70, 1, ['sit', 'back']], [-15.6, 6.3, 3, 160, 2, ['cross', 'sit', 'hug']], [10.9, 1.7, 3, 118, 0, ['cross', 'side', 'sit']], [-16, -33, 3, 160, 3], [21, -24, 2, 130, 4], [5.5, -44, 3, 190, 5], [-9.5, 28.5, 3, -20, 0], [23, 27, 2, 65, 6], [34, 8, 2, 100, 1], [-25, -4, 2, -70, 3], [14, 40, 4, 10, 2], [-4, 46, 2, 160, 4], [27, -7, 2, 40, 5]], put = (e, n, k, turn, c = Math.floor(r() * RUG.length), poses = null) => G.push({ e, n, k, turn: turn * TAU / 360, rug: k > 1 || r() < 0.6, col: RUG[c], col2: WEFT[c], weave: c % 3, poses }); for (const g of near) put(...g);
  for (let q = 0; q < 6000 && G.length < 32; q++) { const a = r() * TAU, d = 32 + 128 * r() ** 0.8, e = 4 + d * Math.sin(a), n = 4 + d * Math.cos(a); if (free(e, n, 9) && lit(e, n) > 0.7) put(e, n, 1 + Math.floor(3.2 * r()), 360 * r()); }
  let worn = []; const other = L => { const f = L.filter(c => !worn.includes(c)), c = f[Math.floor(r() * f.length)]; worn.push(c); return c; };
  const someone = (o) => { const kid = r() < 0.13, hue = r(); return { s: kid ? 0.66 : 0.94 + 0.12 * r(), w: 0.92 + 0.22 * r(), skin: pick(SKIN), hair: pick(HAIR), top: other(TOP), low: other(LOW), shoe: r() < 0.5 ? lin('#e4ded2') : lin('#4a3a30'), short: r() < 0.62, sleeve: r() < 0.3, long: r() < 0.45, skirt: false, hat: hue < 0.16 ? pick([lin('#e3cf9f'), lin('#c94f3c'), lin('#ece6d8')]) : null, ...o }; };
  for (const g of G) for (let k = 0; k < g.k; k++) { if (!k) worn = []; const a = g.turn + (k - (g.k - 1) / 2) * 0.9 / Math.max(1, g.k * 0.45), d = g.k === 1 ? 0 : 0.52 + 0.10 * g.k, x = d * Math.sin(k / g.k * TAU + g.turn), y = d * Math.cos(k / g.k * TAU + g.turn), pose = g.poses ? g.poses[k] : g.k > 1 && r() < 0.16 ? 'stand' : pick(LOWP); P.push(someone({ e: g.e + x, n: g.n + y, face: g.k === 1 ? g.turn : g.turn + k / g.k * TAU + Math.PI + 0.9 * (r() - 0.5) + (r() < 0.5 ? Math.PI : 0) * (g.k === 2 ? 1 : 0), pose, y: g.rug ? 0.02 : 0, a })); }
  // up and about, each with a shadow two and a half times as long: [e, n, which way (degrees from north), pose, size (a child under .8)]
  for (const [e, n, f, pose, k] of [[GAME[0], GAME[1], 25, 'kick', 0.80], [GAME[0] - 3.6, GAME[1] + 3.4, 120, 'run', 0.74], [GAME[0] + 4.2, GAME[1] + 3.0, 235, 'run', 0.78], [GAME[0] + 3.0, GAME[1] - 3.8, 320, 'stand', 0.98], [GAME[0] - 3.2, GAME[1] - 2.2, 60, 'run', 0.70], [-18.3, 3.9, 160, 'run', 0.58], [-20.4, 4.9, 130, 'stand', 0.96], [DOG[0], DOG[1], 95, 'lead', 1], [HANDS[0], HANDS[2] - 0.38, 12, 'hold', 0.97], [-1.6, 29.4, 70, 'run', 0.66]]) { worn = []; P.push(someone({ e, n, face: f * TAU / 360, pose, y: 0, s: k, hat: null })); }
  // walking on the paths, standing about: twos and ones
  for (const [e, n, f, k] of [[27.5, -15.2, 105, 2], [47, -27.5, 110, 1], [-41.5, 27, 35, 2], [-29, 66, 45, 1], [8, 95, 75, 2], [47, 104, 60, 3], [-88, -7, 80, 1], [58, 110, 250, 2], [30, 78, 200, 2], [-14, 60, 100, 1], [96, 62, 160, 2], [-118, -20, 80, 1], [-64, -78, 185, 2], [-58, -140, 10, 1], [104, 96, 300, 2], [66, 90, 120, 1], [44, 34, 200, 2], [58, -14, 20, 2], [38, 58, 150, 1]]) for (let i = 0; i < k; i++) { if (!i) worn = []; P.push(someone({ e: e + 0.8 * i * Math.cos(f * TAU / 360), n: n - 0.8 * i * Math.sin(f * TAU / 360), face: (f + 12 * (r() - 0.5)) * TAU / 360, pose: k > 1 || r() < 0.7 ? 'walk' : 'stand', y: 0 })); }
  if (process.env.FOLK_SAY) for (const g of G) console.error(`group ${g.e.toFixed(1)} ${g.n.toFixed(1)} k ${g.k} sun ${lit(g.e, g.n).toFixed(2)}`); if (process.env.FOLK_SAY) for (const h of P) if (UP.includes(h.pose)) console.error(`${h.pose} ${h.e.toFixed(1)} ${h.n.toFixed(1)} sun ${lit(h.e, h.n).toFixed(2)}`);
  return (set = { P, G });
}
// a rug: at(u, v) where a place of it lies (u, v: -1 to 1), high(x, z) how high it lies there, metres; its own frame
const rugOf = g => { if (g.lay) return g.lay; const r = rng(Math.round(1e3 * (g.e + 200))), W = 0.95 + 0.12 * g.k, H = 0.80, C = Array.from({ length: 4 }, () => [0.13 * (r() - 0.6), 0.13 * (r() - 0.6)]), B = Array.from({ length: 4 }, () => 0.07 * (r() - 0.5)), F = Array.from({ length: 3 }, () => { const a = r() * TAU; return [Math.cos(a), Math.sin(a), 0.7 * (r() - 0.5), 0.05 + 0.05 * r(), 0.018 + 0.022 * r()]; });
  const at = (u, v) => { const a = (u + 1) / 2, b = (v + 1) / 2, w = [(1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b]; return [u * W + w.reduce((s, k, i) => s + k * C[i][0], 0) + u * Math.abs(u) * B[0] * (1 - v * v) - 0.4 * B[1] * (1 - v * v), v * H + w.reduce((s, k, i) => s + k * C[i][1], 0) + v * Math.abs(v) * B[2] * (1 - u * u) + 0.5 * B[3] * u * (1 - u * u)]; };
  return (g.lay = { at, high: (x, z) => 0.030 + F.reduce((s, [a, b, o, w, h]) => s + h * Math.exp(-(((x * a + z * b - o) / w) ** 2)), 0) }); };
// { near, far }: two meshes standing where they stand (x east, z south); shade(e, n) is the sun on the lawn there. small: only those nearer than 48 m, made as simply as the
// furthest, for as long as they are under thirty pixels tall
export function people(shade, small) {
  const sort = d => (small ? (d < 48 ? 'far' : '') : d < NEAR ? 'near' : 'far');
  const { P, G } = folk(shade), r = rng(77), out = {}, K = D3_SUN;
  // everybody as a few balls, where they are
  const BALLS = P.flatMap(h => { const q = POSE[h.pose](rng(1)), a = Math.PI - h.face, c = Math.cos(a), d = Math.sin(a), S = h.s, at = l => [(l[0] * c + l[2] * d) * S + h.e, l[1] * S, (-l[0] * d + l[2] * c) * S - h.n]; return [[q.head, 0.11], [q.chest, 0.19], [mix3(q.chest, q.hip, 0.5), 0.17], [q.hip, 0.18], ...q.kn.map(k => [mix3(q.hip, k, 0.6), 0.09]), ...q.kn.map(k => [k, 0.08])].map(([l, R]) => [at(l), R * S]); });
  // everybody's shadow on the lawn: near by the figure itself thrown down along the sun, further off one long dark stroke, a little wider than true, so that
  // it can be seen before they can
  const dark = { near: { p: [], i: [] }, far: { p: [], i: [] } }, kx = -K[0] / K[1], kz = -K[2] / K[1], cast = (part, h, yaw, near) => {
    const D = dark[part], b = D.p.length / 3, c = Math.cos(yaw), s = Math.sin(yaw), S = h.s, y0 = near ? 0.03 : 0.006, drop = l => { const x = (l[0] * c + l[2] * s) * S, z = (-l[0] * s + l[2] * c) * S, y = Math.max(0, l[1] * S); return [h.e + x + y * kx, y0, z - h.n + y * kz]; };
    if (near) { const B = new Body(); figure(B, { ...h, near: false }, rng(Math.round(1e3 * (h.e + 200)))); for (let i = 0; i < B.p.length; i += 3) D.p.push(...drop([B.p[i], B.p[i + 1], B.p[i + 2]])); for (let i = 0; i < B.i.length; i += 3) { const [x, y, z] = [B.i[i], B.i[i + 1], B.i[i + 2]].map(v => [D.p[3 * (b + v)], D.p[3 * (b + v) + 2]]), a = (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]); if (a < 0) { D.i.push(b + B.i[i], b + B.i[i + 1], b + B.i[i + 2]); onRug(h, [0, 1, 2].map(k => [D.p[3 * (b + B.i[i + k])], D.p[3 * (b + B.i[i + k]) + 2]])); } } return; }   // (seen from over the lawn: half the faces do)
    const q = POSE[h.pose](rng(1)), foot = mix3(q.fo[0], q.fo[1], 0.5), up = UP.includes(h.pose), A = drop([foot[0], 0, up ? foot[2] : q.hip[2]]), E = drop(q.head), H = drop(q.hip), d = norm(sub(E, A)), w = [-d[2], 0, d[0]], L = Math.max(0.5, len(sub(E, A)) + 0.12), at = (t, o) => D.p.push(...mad(mad(A, d, t * L), w, o)); void H;
    at(0, -0.13); at(0, 0.13); at(0.55, -0.29); at(0.55, 0.29); at(0.86, -0.17); at(0.86, 0.17); at(1, 0); for (const [x, y, z] of [[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4], [4, 5, 6]]) D.i.push(b + x, b + y, b + z);
    if (!up) { const m = D.p.length / 3, l = mix3(q.fo[0], q.fo[1], 0.5), F = drop(l), g = norm(sub(F, drop(q.hip))), v = [-g[2], 0, g[0]]; for (const [t, o] of [[0, -0.26], [0, 0.26], [1, 0.2], [1, -0.2]]) D.p.push(...mad(t ? F : drop(q.hip), v, o)); D.i.push(m, m + 1, m + 2, m, m + 2, m + 3); }
  };
  // the same shadow where it lies on their rug: each of its triangles cut to the rug's four sides, in the rug's own colour with the sun gone
  const veil = { p: [], c: [], i: [] }, onRug = (h, T) => { const g = G.find(g => g.rug && Math.hypot(g.e - h.e, g.n - h.n) < 1.6); if (!g) return; const R = rugOf(g), c = Math.cos(g.turn), d = Math.sin(g.turn); let Q = T.map(([x, z]) => { const X = x - g.e, Z = z + g.n; return [X * c - Z * d, X * d + Z * c]; }); const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => R.at(0.97 * u, 0.97 * v));
    for (let k = 0; k < 4 && Q.length; k++) { const a = S[k], b = S[(k + 1) % 4], f = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), O = []; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], x = f(p), y = f(q); if (x >= 0) O.push(p); if ((x >= 0) !== (y >= 0)) { const t = x / (x - y); O.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); Q = O; }
    if (Q.length < 3) return; const b = veil.p.length / 3; for (const [x, z] of Q) { veil.p.push(x * c + z * d + g.e, R.high(x, z) + 0.014, -x * d + z * c - g.n); veil.c.push(...mul(g.col, 0.86)); } for (let i = 1; i + 1 < Q.length; i++) veil.i.push(b, b + i + 1, b + i); };
  // (a thing's own shadow: itself thrown down along the sun, the faces that then lie face up)
  const throwDown = (B, t, D) => { const b = D.p.length / 3, c = Math.cos(t.yaw), s = Math.sin(t.yaw); for (let i = 0; i < B.p.length; i += 3) { const [x, y, z] = [B.p[i], Math.max(0, B.p[i + 1] + t.y), B.p[i + 2]]; D.p.push(x * c + z * s + t.e + y * kx, 0.022, -x * s + z * c - t.n + y * kz); } for (let i = 0; i < B.i.length; i += 3) { const q = [B.i[i], B.i[i + 1], B.i[i + 2]], [x, y, z] = q.map(v => [D.p[3 * (b + v)], D.p[3 * (b + v) + 2]]); if ((y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]) < -1e-6) D.i.push(...q.map(v => b + v)); } };
  for (const part of ['near', 'far']) {
    const A = { p: [], n: [], c: [], ao: [], sun: [], r: [], i: [] }, take = (B, t, self) => { const b = A.p.length / 3, c = Math.cos(t.yaw), s = Math.sin(t.yaw), S = t.s, w = (x, y, z) => [x * c + z * s, y, -x * s + z * c]; for (let i = 0; i < B.p.length; i += 3) { const l = [B.p[i], B.p[i + 1], B.p[i + 2]], q = w(...mul(l, S)), n = w(B.n[i], B.n[i + 1], B.n[i + 2]), p = [q[0] + t.e, q[1] + t.y, q[2] - t.n], L = shade(p[0] - K[0] / K[1] * p[1], -p[2] + K[2] / K[1] * p[1])[0]; A.p.push(...p); A.n.push(...n); A.c.push(B.c[i], B.c[i + 1], B.c[i + 2]); A.r.push(B.r[i / 3]); A.ao.push(clamp((0.42 + 0.58 * smooth(-0.05, 0.42, l[1] + 0.12 * n[1])) * (0.80 + 0.20 * n[1]))); A.sun.push(L * self(l, n)); } for (const i of B.i) A.i.push(b + i); };
    for (const g of G) {
      if (!g.rug || sort(Math.hypot(g.e, g.n)) !== part) continue; const near = part === 'near', B = new Body(), n = near ? 8 : 2, R = rugOf(g), id = [];
      // (matt wool, thrown down and sat on: no straight side, a corner drawn in, two or three folds that run on from the people; the light changes over each)
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / n * 2 - 1, [x, z] = R.at(u, v), rim = Math.max(Math.abs(u), Math.abs(v)) > 0.99, h = 0.05, dx = (R.high(x + h, z) - R.high(x - h, z)) / (2 * h), dz = (R.high(x, z + h) - R.high(x, z - h)) / (2 * h), line = near && !rim && (g.weave === 0 ? j % 2 : g.weave === 1 ? (i + 1) % 3 === 0 || (j + 1) % 3 === 0 : i === 1 || j === 1 || i === n - 1 || j === n - 1); id.push(B.v([x, rim ? 0.008 : R.high(x, z), z], [-1.6 * dx, 1, -1.6 * dz], mul(line ? mix3(g.col, g.col2, 0.62) : g.col, (rim ? 0.62 : 0.90 + 0.22 * (r() - 0.5)) * (near || rim ? 1 : 0.66)), 0.98)); }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = id[j * (n + 1) + i], b = a + 1, c = a + n + 1, d = c + 1; (i + j) % 2 ? B.i.push(a, c, d, a, d, b) : B.i.push(a, c, b, b, c, d); }
      // (dark where somebody sits on it; and all round it a hand of shade on the grass)
      const c = Math.cos(g.turn), d = Math.sin(g.turn), low = l => { const p = [l[0] * c + l[2] * d + g.e, 0, -l[0] * d + l[2] * c - g.n]; let v = 1; for (const [o, q] of BALLS) { if (o[1] > 0.6) continue; const m = Math.hypot(o[0] - p[0], o[2] - p[2]); if (m < 1) v = Math.min(v, 0.34 + 0.66 * smooth(0.7 * q, 1.9 * q + 0.5 * o[1], m)); } return v; };
      take(B, { ...g, s: 1, y: 0, yaw: g.turn }, low); { const D = dark[part], b = D.p.length / 3, Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => R.at(1.03 * u, 1.04 * v)); for (const [x, z] of Q) D.p.push(x * c + z * d + g.e + 0.05, 0.004, -x * d + z * c - g.n); D.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      if (!near) continue;
      // what they brought: a cloth bag that has slumped, a bottle beside it
      const K2 = new Body(), [bx, bz] = R.at(0.74, -0.62), t = mix3(lin('#6d6250'), g.col2, 0.35), G2 = lin('#2f4a38'), y0 = R.high(bx, bz) - 0.01; K2.tube([[[bx, y0, bz], 0.17, 0.11, mul(t, 0.7)], [[bx + 0.01, y0 + 0.12, bz], 0.18, 0.12, t], [[bx + 0.03, y0 + 0.24, bz + 0.02], 0.12, 0.05, t], [[bx + 0.05, y0 + 0.29, bz + 0.02], 0.09, 0.02, mul(t, 0.6)]], [1, 0, 0], 7, [0, 0.2]); const [cx, cz] = R.at(0.40, -0.80); K2.tube([[[cx, y0, cz], 0.036, 0.036, G2], [[cx, y0 + 0.17, cz], 0.037, 0.037, G2], [[cx, y0 + 0.21, cz], 0.016, 0.016, G2], [[cx, y0 + 0.29, cz], 0.015, 0.015, lin('#b9ab8a')]], [1, 0, 0], 6, [0, 0.4]); take(K2, { ...g, s: 1, y: 0, yaw: g.turn }, () => 1);
    }
    for (const h of P) { const near = !small && Math.hypot(h.e, h.n) < NEAR; if (sort(Math.hypot(h.e, h.n)) !== part) continue; const B = new Body(); figure(B, { ...h, near, tiny: small || Math.hypot(h.e, h.n) > 33 }, rng(Math.round(1e3 * (h.e + 200)))); let lo = 9; for (let i = 1; i < B.p.length; i += 3) lo = Math.min(lo, B.p[i]); const yaw = Math.PI - h.face;
      // its own shade: whether the sun reaches a place past its chest, head and hips
      const q = POSE[h.pose](rng(1)), k = [Math.cos(-yaw) * K[0] + Math.sin(-yaw) * K[2], K[1], -Math.sin(-yaw) * K[0] + Math.cos(-yaw) * K[2]], balls = [[q.head, 0.10], [q.chest, 0.15], [mix3(q.chest, q.hip, 0.5), 0.13], [q.hip, 0.14], [mix3(q.hip, q.kn[0], 0.5), 0.07], [mix3(q.hip, q.kn[1], 0.5), 0.07]];
      cast(part, h, yaw, near); take(B, { ...h, yaw, y: h.y - lo * h.s }, (l, n) => { let v = 1; for (const [c, R] of balls) { const o = sub(c, l), t = dot(o, k); if (t < R * 1.05) continue; const d = len(mad(o, k, -t)); v *= 0.12 + 0.88 * smooth(R * 0.75, R * 1.15, d); } return v; }); }
    if (small && part === 'near') continue;
    for (const [e, n, yaw, make, y = 0, afar, bare] of THINGS) { const d = make === string ? 28 : Math.hypot(e, n) || 8; if (sort(d) !== part || (small && !afar)) continue; const B = new Body(), t = { e, n, yaw, s: 1, y: y || 0.015 }; make(B); take(B, t, () => 1); if (!bare) throwDown(B, t, dark[part]); }
    if (part === 'near') {
      const w = rng(33); for (let k = 0; k < 24; k++) { const a = w() * TAU, d = 1.25 + 8 * w() ** 1.3, B = new Body(); leaf(B, w); const e = d * Math.cos(a) - 0.6, n = d * Math.sin(a); take(B, { e, n, yaw: w() * TAU, s: 1, y: 0.012 }, () => 1); }
    }
    if (part === 'near') { const b = A.p.length / 3; A.p.push(...veil.p); A.c.push(...veil.c); for (let i = 0; i < veil.p.length / 3; i++) { A.n.push(0, 1, 0); A.ao.push(0.62); A.sun.push(0); A.r.push(0.98); } for (let i = 0; i < veil.i.length; i += 3) { const [x, y, z] = [0, 1, 2].map(k => { const v = 3 * veil.i[i + k]; return [veil.p[v], veil.p[v + 2]]; }), up = (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]) < 0; A.i.push(b + veil.i[i], b + veil.i[i + (up ? 1 : 2)], b + veil.i[i + (up ? 2 : 1)]); } }
    const m = mesh(A.p, A.i, { nrm: A.n, col: A.c, ao: A.ao, sun: A.sun, rough: A.r }); m.thickMax = 1; m.thick.fill(1); out[part] = m;
    // (thick 0: the shape shows the lawn; rough: how much of the lawn's sun is left on it; kind 1: all of its turf)
    const I = dark[part].i, X = i => [dark[part].p[3 * i], dark[part].p[3 * i + 2]]; for (let i = 0; i < I.length; i += 3) { const [x, y, z] = [X(I[i]), X(I[i + 1]), X(I[i + 2])]; if ((y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]) > 0) [I[i], I[i + 1]] = [I[i + 1], I[i]]; }   // (all of them seen from above)
    const s = mesh(dark[part].p, I, { nrm: dark[part].p.map((_, i) => (i % 3 === 1 ? 1 : 0)) }); s.thickMax = 1; s.thick.fill(0); s.ao.fill(0.72); s.sun.fill(0); s.rough.fill(0.05); s.col.fill(0.1); for (let i = 0; i < s.kind.length; i += 4) s.kind[i + 1] = 255; out[part + 'Shade'] = s;
  }
  return out;
}
// the same people from where each is a few pixels: a group one flat patch of blanket, one alone or walking a small one, each with a long soft shadow, wide enough to be seen
export function fromFar(shade) {
  const { P, G } = folk(shade), K = D3_SUN, d = norm([-K[0], 0, -K[2]]), w = [-d[2], 0, d[0]], p = [], c = [], sh = [], idx = [], flat = (Q, col, k) => { const b = p.length / 3; for (const q of Q) { p.push(...q); c.push(...col); sh.push(k); } for (let i = 1; i + 1 < Q.length; i++) idx.push(b, b + i, b + i + 1); };
  const quad = (e, n, y, a, W, H) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [e + x * W * Math.cos(a) + z * H * Math.sin(a), y, -n - x * W * Math.sin(a) + z * H * Math.cos(a)]);
  const long = (e, n, L, W, y = 0.10) => [[0, -W], [0, W], [0.75 * L, W], [L, 0.4 * W], [L, -0.4 * W], [0.75 * L, -W]].map(([t, o]) => { const q = mad(mad([e, y, -n], d, t), w, o); return q; });
  for (const g of G) { flat(long(g.e, g.n, 1.3 + 0.9, 0.75 + 0.16 * g.k), [0.1, 0.1, 0.1], 0); flat(quad(g.e, g.n, 0.2, g.turn, 0.95 + 0.12 * g.k, 0.8), mix3(g.rug ? g.col : P.find(h => Math.hypot(h.e - g.e, h.n - g.n) < 0.4).top, P.find(h => Math.hypot(h.e - g.e, h.n - g.n) < 1.4).low, 0.25), 1); }
  for (const h of P) if (UP.includes(h.pose)) { flat(long(h.e, h.n, 4.2 * h.s, 0.34), [0.1, 0.1, 0.1], 0); flat(quad(h.e, h.n, 0.9, 0, 0.36, 0.36), mix3(h.top, h.low, 0.4), 1); }
  for (let i = 0; i < idx.length; i += 3) { const [x, y, z] = [idx[i], idx[i + 1], idx[i + 2]].map(v => [p[3 * v], p[3 * v + 2]]); if ((y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]) > 0) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; }
  const m = mesh(p, idx, { nrm: p.map((_, i) => (i % 3 === 1 ? 1 : 0)), col: c }); m.thickMax = 1; for (let i = 0; i < sh.length; i++) { m.thick[i] = sh[i]; m.sun[i] = sh[i]; m.ao[i] = sh[i] ? 1 : 0.80; m.rough[i] = sh[i] ? 0.85 : 0.15; if (!sh[i]) m.kind[4 * i + 1] = 255; } return m;
}
