// Vienna's Giant Ferris Wheel, in metres about its foot (y up, z along the axle), after its published measures (02-world.md, 3.1:
// Austria-Forum): 64.75 m to the top, rims of thirty straight sides, 55.78 and 49.68 m across, 60.96 m between the pins of opposite cabins, fifteen
// cabins on every second pin. The axle so stands 34.3 m up. Plane gap, cable count, the cabins' build and the fair at its foot are ours.
//
// One mesh, one draw. aKind.x says how a vertex moves: 0 with the wheel, 1 to 15 with that cabin (carried round, always upright), 20 not
// at all. aBake.z is a member's own half thickness: the set never lets one be thinner on screen than it can draw, and hazes it by what it really covers.
import { TAU, add, sub, mul, mad, cross, norm, mix, mix3, rng, lin, onb } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';

export const W = { axle: 34.27, pin: 30.48, out: 27.89, inn: 24.84, gap: 2.6, sides: 30, cabins: 15, thick: 0.6, foot: 13 };
const IRON = lin('#37302c'), IRON2 = lin('#46382e'), RED = lin('#ad2c20'), DEEP = lin('#7d1d17'), CREAM = lin('#e6d9ba'), GLASS = lin('#26323d'), ROOF = lin('#8f8a80'), STONE = lin('#cfc4ad');
export class Make {
  constructor() { this.p = []; this.n = []; this.c = []; this.ao = []; this.r = []; this.t = []; this.k = []; this.i = []; }
  v(p, n, col, o) { this.p.push(...p); this.n.push(...n); this.c.push(...col); this.ao.push(o.ao === undefined ? 1 : o.ao); this.r.push(o.rough || 0.6); this.t.push(o.th || W.thick); this.k.push(o.move || 0, Math.round(255 * (o.wet === undefined ? 0.25 : o.wet)), 0, 0); return this.p.length / 3 - 1; }
  // a member from a to b, r half as thick, of 3 or 4 sides, its ends open (they lie in others)
  bar(a, b, r, sides, col, o = {}) { const d = norm(sub(b, a)), [x, y] = o.up ? [norm(cross(o.up, d)), null] : onb(d), u = x, v = y || cross(d, x), id = [], w = Array.isArray(r) ? r : [r, r], tw = sides === 4 ? Math.PI / 4 : 0; for (const [e, q] of [[a, w[0]], [b, w[1]]]) for (let i = 0; i < sides; i++) { const g = i / sides * TAU + tw, n = add(mul(u, Math.cos(g)), mul(v, Math.sin(g))); id.push(this.v(mad(e, n, q), n, col, { ...o, th: q })); } for (let i = 0; i < sides; i++) { const m = (i + 1) % sides; this.i.push(id[i], id[m], id[sides + m], id[i], id[sides + m], id[sides + i]); } }
  // a flat four-sided piece; it faces the way its corners turn
  quad(a, b, c, d, col, o = {}) { const n = norm(cross(sub(b, a), sub(c, a))), q = [a, b, c, d].map(p => this.v(p, n, typeof col === 'function' ? col(p) : col, o)); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  // rings of [radius, height] about an upright axis, or (flat: true) about the axle; each ring pair its own faces when `hard`
  turned(c, prof, sides, col, o = {}) { const P = (r, h, i) => { const a = (i + (o.off || 0)) / sides * TAU, q = [r * Math.cos(a), r * Math.sin(a)]; return o.flat ? [c[0] + q[0], c[1] + q[1], c[2] + h] : [c[0] + q[0], c[1] + h, c[2] - q[1]]; }; for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < sides; i++) { const [r0, h0] = prof[j], [r1, h1] = prof[j + 1], k = typeof col === 'function' ? col(j, i) : col, a = P(r0, h0, i), b = P(r0, h0, i + 1), d = P(r1, h1, i + 1), e = P(r1, h1, i); if (r0 < 1e-6) this.tri(a, d, e, k, o); else if (r1 < 1e-6) this.tri(a, b, d, k, o); else this.quad(a, b, d, e, k, o); } }
  // an upright box about (its foot's middle), the shade of its sides darker to the ground; a roof of two slopes along x; a stall that looks along +z turned by yaw
  box([x, y, z], [w, h, d], col, o = {}, yaw = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b, e) => [x + a * w / 2 * c + e * d / 2 * s, y + b * h, z - a * w / 2 * s + e * d / 2 * c], q = { ...o }; for (const [a, b, e, f] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]].map(([A, B]) => [A, B])) { void e; void f; this.quad(P(a[0], 0, a[1]), P(b[0], 0, b[1]), P(b[0], 1, b[1]), P(a[0], 1, a[1]), col, { ...q, ao: 0.72 * (o.ao || 1) }); } this.quad(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), col, q); }
  roof([x, y, z], w, d, h, col, o = {}, yaw = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b, e) => [x + a * w / 2 * c + e * d / 2 * s, y + b * h, z - a * w / 2 * s + e * d / 2 * c]; this.quad(P(-1, 0, 1), P(1, 0, 1), P(1, 1, 0), P(-1, 1, 0), col, o); this.quad(P(1, 0, -1), P(-1, 0, -1), P(-1, 1, 0), P(1, 1, 0), mul(col, 0.92), o); this.tri(P(1, 0, 1), P(1, 0, -1), P(1, 1, 0), mul(col, 0.8), o); this.tri(P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 0), mul(col, 0.8), o); this.quad(P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1), mul(col, 0.4), { ...o, ao: 0.35, wet: 0 }); }
  stall(at, yaw, w, d, h, kind, col, l, o, dark) { const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b, e) => [at[0] + a * c + e * s, at[1] + b, at[2] - a * s + e * c], wall = mix3(col, STONE, 0.62); this.box(at, [w, h, d], mul(wall, 0.85), o, yaw); const f = d / 2 + 0.03; if (l < 2) { this.quad(P(-w * 0.42, 0.95, f), P(w * 0.42, 0.95, f), P(w * 0.42, h - 0.35, f), P(-w * 0.42, h - 0.35, f), dark, { ...o, ao: 0.6 }); }
    if (kind === 'ridge') this.roof(P(0, h - 0.05, 0.15), w + 0.7, d + 1.0, 1.5, col, o, yaw); else { this.box(P(0, h, 0), [w + 0.3, 0.22, d + 0.3], mul(col, 0.8), o, yaw); if (l < 2) { const n = l ? 1 : 6; for (let i = 0; i < n; i++) { const a = -w / 2 + i * w / n, b = a + w / n; this.quad(P(a, h - 0.75, d / 2 + 1.35), P(b, h - 0.75, d / 2 + 1.35), P(b, h + 0.05, d / 2), P(a, h + 0.05, d / 2), i % 2 ? mix3(CREAM, STONE, 0.4) : col, o); } } } }
  tri(a, b, c, col, o = {}) { const n = norm(cross(sub(b, a), sub(c, a))), q = [a, b, c].map(p => this.v(p, n, col, o)); this.i.push(...q); }
  mesh() { const m = mesh(this.p, this.i, { nrm: this.n, col: this.c, ao: this.ao, rough: this.r, thick: this.t, kind: this.k }); m.thickMax = W.thick; return m; }
}
const on = (r, i, z, n = W.sides) => { const a = i / n * TAU; return [r * Math.cos(a), W.axle + r * Math.sin(a), z]; };

// a cabin hangs from its pin: a red box with cream frames, dark windows set back, a rounded roof that stands over, a skirt
function cabin(M, k, fine) {
  const p = on(W.pin, 2 * k, 0), X = 1.3, Z = 2.65, top = p[1] - 0.75, y = h => top - h, o = { move: k + 1, wet: 0.35, rough: 0.45 }, g = { ...o, wet: 1, rough: 0.18 }, at = (x, h, z) => [p[0] + x, y(h), z];
  if (!fine) { const q = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]]; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; M.quad(at(b[0], 2.7, b[1]), at(a[0], 2.7, a[1]), at(a[0], 1.55, a[1]), at(b[0], 1.55, b[1]), RED, o); M.quad(at(b[0], 1.55, b[1]), at(a[0], 1.55, a[1]), at(a[0], 0.3, a[1]), at(b[0], 0.3, b[1]), mix3(GLASS, CREAM, 0.3), g); } M.quad(at(-X * 1.1, 0.32, Z * 1.06), at(0, -0.12, Z * 1.06), at(0, -0.12, -Z * 1.06), at(-X * 1.1, 0.32, -Z * 1.06), ROOF, o); M.quad(at(0, -0.12, Z * 1.06), at(X * 1.1, 0.32, Z * 1.06), at(X * 1.1, 0.32, -Z * 1.06), at(0, -0.12, -Z * 1.06), ROOF, o); return; }
  const wall = (a, b, n) => {   // from a to b (seen from outside, left to right), n windows
    const at2 = (t, h, i = 0) => { const x = mix(a[0], b[0], t), z = mix(a[1], b[1], t), d = [b[1] - a[1], a[0] - b[0]], l = Math.hypot(...d); return at(x - d[0] / l * i * -1, h, z - d[1] / l * i * -1); }, f = (t0, t1, h0, h1, col, q, i) => M.quad(at2(t0, h0, i), at2(t1, h0, i), at2(t1, h1, i), at2(t0, h1, i), col, q);
    f(0, 1, 2.85, 1.62, pt => mix3(DEEP, RED, (pt[1] - y(2.85)) / 1.2), o); f(0, 1, 1.62, 1.48, CREAM, o); f(0, 1, 0.42, 0.18, CREAM, o); f(0, 1, 1.48, 0.42, GLASS, g, -0.10);
    for (let i = 0; i <= n; i++) { const w = i % n ? 0.045 : 0.07, t = i / n, l = Math.hypot(b[0] - a[0], b[1] - a[1]); f(Math.max(0, t - w / l * 1.6), Math.min(1, t + w / l * 1.6), 1.48, 0.42, CREAM, o); }
  };
  wall([X, Z], [X, -Z], 6); wall([-X, -Z], [-X, Z], 6); wall([-X, Z], [X, Z], 3); wall([X, -Z], [-X, -Z], 3);
  const R = [[-X - 0.18, 0.30], [-X * 0.72, -0.02], [0, -0.16], [X * 0.72, -0.02], [X + 0.18, 0.30]], E = Z + 0.22; for (let i = 0; i < 4; i++) { const [a, h] = R[i], [b, q] = R[i + 1]; M.quad(at(a, h, E), at(b, q, E), at(b, q, -E), at(a, h, -E), mul(ROOF, 1 - 0.1 * i), o); }
  for (const s of [1, -1]) { const q = R.map(([a, h]) => at(a, h, s * E)), c = at(0, 0.34, s * E); for (let i = 0; i < 4; i++) s > 0 ? M.tri(q[i + 1], q[i], c, CREAM, o) : M.tri(q[i], q[i + 1], c, CREAM, o); }
  M.quad(at(-X, 2.85, -Z), at(X, 2.85, -Z), at(X, 2.85, Z), at(-X, 2.85, Z), DEEP, { ...o, ao: 0.5 });
  for (const z of [-W.gap * 0.96, W.gap * 0.96]) for (const x of [-0.8, 0.8]) M.bar(at(x, 0.05, z), [p[0], p[1], z], 0.05, 3, IRON, o);
}
// the towers: on each side two lattice legs, leaning in to the bearing; what stands about the foot
function still(M, l) {
  const o = { move: 20 }, H = W.axle;
  for (const z of [-1, 1]) for (const x of [-1, 1]) {
    const a = [x * W.foot, 0, z * 9.4], b = [x * 1.0, H - 0.6, z * 3.6], w = t => mix(1.25, 0.55, t), at = (t, i) => { const c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4]; return [c[0] + q[0] * w(t), c[1], c[2] + q[1] * w(t)]; };
    if (l > 1) { M.bar(a, b, [1.15, 0.8], 4, IRON, o); continue; }
    if (l) { for (const i of [0, 1, 2, 3]) M.bar(at(0, i), at(1, i), [0.30, 0.22], 3, IRON, o); for (let j = 1; j < 5; j++) for (let i = 0; i < 4; i++) M.bar(at(j / 5, i), at(j / 5, i + 1), 0.2, 3, IRON2, o); continue; }
    for (let i = 0; i < 4; i++) M.bar(at(0, i), at(1, i), [0.17, 0.12], 4, IRON, o);
    const n = 9; for (let j = 0; j < n; j++) { const t0 = 1 - (1 - j / n) ** 1.0, t1 = (j + 1) / n; for (let i = 0; i < 4; i++) { M.bar(at(t0, i + (j % 2)), at(t1, i + 1 - (j % 2)), 0.065, 3, IRON2, { ...o, ao: 0.8 }); if (j && i % 2 === 0) M.bar(at(t0, i), at(t0, i + 1), 0.06, 3, IRON2, { ...o, ao: 0.8 }); } }
    M.turned([a[0], 0, a[2]], [[2.3, 0], [2.3, 1.0], [1.8, 1.25], [0, 1.25]], 4, mul(STONE, 0.8), { ...o, off: 0.5, wet: 0.05, rough: 0.9 });
  }
  if (!l) { for (const z of [-1, 1]) { M.turned([0, H, z * 3.7], [[0.95, -0.75], [0.95, 0.75], [0, 0.75]], 10, IRON2, { ...o, flat: true }); M.bar([-1.7, H - 0.75, z * 3.6], [1.7, H - 0.75, z * 3.6], 0.42, 4, IRON, o); M.bar([-W.foot * 0.52, H * 0.485, z * 6.35], [W.foot * 0.52, H * 0.485, z * 6.35], 0.20, 4, IRON, o); } }
  // where you get in: a low platform on either side of the lowest cabin, a rail, and over the far one a roof on posts
  const st = { ...o, wet: 0.06, rough: 0.85 }, soft = (h, k = 0.4) => mix3(lin(h), STONE, k), DARK = lin('#2a241f'), box = (x, y, z, w, h, d, col, q = st) => M.box([x, y, z], [w, h, d], col, q);
  for (const s of [-1, 1]) { box(0, 0, s * 4.5, 15, 0.42, 3.0, soft('#8a7a66', 0.3)); if (!l) { M.bar([-7.3, 1.45, s * 5.9], [7.3, 1.45, s * 5.9], 0.05, 3, IRON, o); for (let x = -7.3; x <= 7.4; x += 2.43) M.bar([x, 0.4, s * 5.9], [x, 1.45, s * 5.9], 0.045, 3, IRON, o); } }
  M.roof([0, 3.1, -5.0], 15.6, 4.4, 1.1, soft('#7e2f26', 0.15), { ...st, ao: 0.95 }); if (l < 2) for (const x of [-7, -2.4, 2.4, 7]) M.bar([x, 0.4, -5.9], [x, 3.2, -5.9], 0.09, 3, IRON2, o);
  // the fair, behind the wheel and off to its sides, as you see it: a house for the tickets, a carousel, two rows of stalls, no two alike
  const n8 = l > 1 ? 6 : l ? 8 : 12; M.turned([-3, 0, -17.5], l > 1 ? [[5.2, 0], [5.2, 3.2], [0, 6.4]] : [[5.0, 0], [5.0, 3.2], [5.9, 3.1], [2.0, 5.2], [2.0, 6.0], [2.4, 6.0], [0, 7.4]], n8, (j, i) => (j === 0 ? (i % 2 && l < 2 ? mix3(DARK, STONE, 0.25) : mul(STONE, 0.72)) : j === 3 ? mul(STONE, 0.8) : soft('#8f3528', 0.2)), st);
  { const c = [-22, 0, -15], R = 5.6, H = 3.4; M.turned(c, [[R, 0], [R, 0.5], [0, 0.5]], n8, soft('#7a5c44'), st); if (l < 2) { M.turned([c[0], 0.5, c[2]], [[1.3, 0], [1.1, H]], 6, soft('#c9a86a'), st); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = c[0] + 4.7 * Math.cos(a), z = c[2] + 4.7 * Math.sin(a); M.bar([x, 0.5, z], [x, H + 0.4, z], 0.07, 3, CREAM, o); if (!l) box(c[0] + 3.6 * Math.cos(a + 0.35), 1.1 + 0.5 * (i % 2), c[2] + 3.6 * Math.sin(a + 0.35), 0.45, 0.85, 1.3, soft(['#d8cbb0', '#5a4334', '#a89a86'][i % 3], 0.1)); } }
    M.turned([c[0], H, c[2]], l > 1 ? [[R + 0.4, 0], [0, 3.6]] : [[R + 0.4, -0.55], [R + 0.4, 0.15], [1.2, 2.4], [0.9, 3.0], [0, 3.8]], l > 1 ? 6 : 16, (j, i) => (j ? (i % 2 && l < 2 ? soft('#d6c6a2', 0.2) : soft('#9c4436', 0.35)) : soft('#c49a4a', 0.35)), st); }
  const r = rng(12), row = [[6, -24, 0.05, 6.2, 'ridge', '#8a4a3c'], [13.4, -23.2, 0.12, 5.0, 'flat', '#5f7378'], [19.4, -21.0, 0.35, 6.0, 'ridge', '#b39a68'], [25.6, -15.6, 0.9, 5.4, 'flat', '#8f4a3a'], [28.4, -8.4, 1.35, 6.4, 'ridge', '#6c7a62'], [-12, -25.6, -0.06, 5.6, 'flat', '#a8854e'], [-29, -5, -1.4, 5.2, 'ridge', '#7f5a4a'], [-29.4, 2.6, -1.62, 4.4, 'flat', '#5f7378'], [29.4, 6.6, 1.7, 4.6, 'flat', '#a08a5c']];
  for (const [x, z, yaw, w, kind, c] of row) M.stall([x, 0, z], yaw, w, 3.2 + 0.7 * r(), 2.4 + 0.5 * r(), kind, soft(c), l, st, DARK);
}
// level 0: every member; 1: rims, arms, half the cables, no lattice; 2: from far up: two rims, broad enough to be two clean lines, cabins, pylons, all of them solid
export function wheel(l) {
  const M = new Make(), N = W.sides, g = W.gap, q = { move: 0 };
  if (l > 1) {
    // (each rim a hoop of four faces, wider than it is; nothing in it is thin, so nothing can break into dashes)
    for (const z of [-3.1, 3.1]) for (let i = 0; i < N; i++) { const c = (r, k, d) => on(r, k, z + d), o1 = 28.5, i1 = 25.9, d = 0.95, col = mix3(IRON, IRON2, 0.5); M.quad(c(o1, i, d), c(o1, i + 1, d), c(o1, i + 1, -d), c(o1, i, -d), mul(col, 1.25), q); M.quad(c(i1, i, -d), c(i1, i + 1, -d), c(i1, i + 1, d), c(i1, i, d), mul(col, 0.7), q); M.quad(c(i1, i, d), c(i1, i + 1, d), c(o1, i + 1, d), c(o1, i, d), col, q); M.quad(c(o1, i, -d), c(o1, i + 1, -d), c(i1, i + 1, -d), c(i1, i, -d), col, q); }
    for (let i = 0; i < 10; i++) for (const z of [-3.1, 3.1]) M.bar(on(1, 3 * i, z * 0.8), on(26, 3 * i, z), 0.14, 3, mul(IRON, 0.8), q);
    M.bar([0, W.axle, -5.8], [0, W.axle, 5.8], 0.8, 6, IRON2, q);
    for (let k = 0; k < W.cabins; k++) { const p = on(W.pin, 2 * k, 0); M.box([p[0], p[1] - 3.6, 0], [2.7, 2.7, 5.4], mul(RED, 0.95), { move: k + 1 }); M.roof([p[0], p[1] - 0.95, 0], 3.0, 5.9, 0.5, ROOF, { move: k + 1 }); }
    still(M, l); return M.mesh();
  }
  for (const z of [-g, g]) for (let i = 0; i < N; i++) {
    M.bar(on(W.out, i, z), on(W.out, i + 1, z), l ? 0.36 : 0.32, l ? 3 : 4, IRON, { ...q, up: [0, 0, 1] }); M.bar(on(W.inn, i, z), on(W.inn, i + 1, z), l ? 0.32 : 0.27, l ? 3 : 4, IRON, { ...q, up: [0, 0, 1], ao: 0.85 });
    if (!l) { M.bar(on(W.inn, i, z), on(W.out, i, z), 0.11, 3, IRON, { ...q, ao: 0.8 }); M.bar(on(i % 2 ? W.inn : W.out, i, z), on(i % 2 ? W.out : W.inn, i + 1, z), 0.075, 3, IRON2, { ...q, ao: 0.8 }); }
    M.bar(on(l ? W.inn : W.out, i, z), on(W.pin, i, z), [0.17, 0.13], 3, IRON, q);
  }
  for (let i = 0; i < N; i++) { M.bar(on(W.pin, i, -g), on(W.pin, i, g), 0.09, 3, IRON, q); M.bar(on(W.out, i, -g), on(W.out, i, g), l ? 0.16 : 0.12, 3, IRON, { ...q, ao: 0.8 }); if (!l) { M.bar(on(W.inn, i, -g), on(W.inn, i, g), 0.12, 3, IRON, { ...q, ao: 0.75 }); M.bar(on(W.out, i, -g), on(W.out, i + 1, g), 0.05, 3, IRON2, q); M.bar(on(W.out, i, g), on(W.out, i + 1, -g), 0.05, 3, IRON2, q); } }
  // the cables: from the hub's flange to the inner rim, each leaning a little past its neighbour, so they cross
  const many = l ? 30 : 60, thin = l ? 0.05 : 0.03; for (const z of [-g, g]) for (let i = 0; i < many; i++) { const a = i / many * N, s = (i % 2 ? 1 : -1) * 2.6; M.bar(on(1.35, a + s, z * 0.86), on(W.inn, a, z), thin, 3, mul(IRON, 0.8), q); }
  M.bar([0, W.axle, -5.4], [0, W.axle, 5.4], 0.34, l ? 4 : 10, IRON2, q); for (const z of [-1, 1]) M.turned([0, W.axle, z * g * 0.86], [[0, -0.12], [1.5, -0.12], [1.5, 0.12], [0, 0.12]], l ? 8 : 18, IRON, { ...q, flat: true });
  for (let k = 0; k < W.cabins; k++) cabin(M, k, !l);
  still(M, l); return M.mesh();
}
