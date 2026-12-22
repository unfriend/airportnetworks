// Vienna's Giant Ferris Wheel, in metres about its foot (y up, z along the axle), after its published measures (02-world.md, 3.1:
// Austria-Forum): 64.75 m to the top, rims of thirty straight sides, 55.78 and 49.68 m across, 60.96 m between the pins of opposite cabins, fifteen
// cabins on every second pin. The axle so stands 34.3 m up. Plane gap, cable count, the cabins' build and the fair at its foot are ours.
//
// One mesh, one draw. aKind.x says how a vertex moves: 0 with the wheel, 1 to 15 with that cabin (carried round, always upright), 20 not
// at all. aBake.z is a member's own half thickness: the set never lets one be thinner on screen than it can draw, and hazes it by what it really covers.
import { TAU, add, sub, mul, mad, cross, norm, mix, mix3, rng, lin, onb } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';

export const W = { axle: 34.27, pin: 30.48, out: 27.89, inn: 24.84, gap: 2.6, sides: 30, cabins: 15, thick: 0.6, foot: 13 };
const IRON = lin('#4d4844'), IRON2 = lin('#5a4a3e'), RED = lin('#a12a1f'), DEEP = lin('#7d1d17'), CREAM = lin('#e6d9ba'), GLASS = lin('#26323d'), ROOF = lin('#8f8a80'), STONE = lin('#cfc4ad');
class Make {
  constructor() { this.p = []; this.n = []; this.c = []; this.ao = []; this.r = []; this.t = []; this.k = []; this.i = []; }
  v(p, n, col, o) { this.p.push(...p); this.n.push(...n); this.c.push(...col); this.ao.push(o.ao === undefined ? 1 : o.ao); this.r.push(o.rough || 0.6); this.t.push(o.th || W.thick); this.k.push(o.move || 0, Math.round(255 * (o.wet === undefined ? 0.25 : o.wet)), 0, 0); return this.p.length / 3 - 1; }
  // a member from a to b, r half as thick, of 3 or 4 sides, its ends open (they lie in others)
  bar(a, b, r, sides, col, o = {}) { const d = norm(sub(b, a)), [x, y] = o.up ? [norm(cross(o.up, d)), null] : onb(d), u = x, v = y || cross(d, x), id = [], w = Array.isArray(r) ? r : [r, r], tw = sides === 4 ? Math.PI / 4 : 0; for (const [e, q] of [[a, w[0]], [b, w[1]]]) for (let i = 0; i < sides; i++) { const g = i / sides * TAU + tw, n = add(mul(u, Math.cos(g)), mul(v, Math.sin(g))); id.push(this.v(mad(e, n, q), n, col, { ...o, th: q })); } for (let i = 0; i < sides; i++) { const m = (i + 1) % sides; this.i.push(id[i], id[m], id[sides + m], id[i], id[sides + m], id[sides + i]); } }
  // a flat four-sided piece; it faces the way its corners turn
  quad(a, b, c, d, col, o = {}) { const n = norm(cross(sub(b, a), sub(c, a))), q = [a, b, c, d].map(p => this.v(p, n, typeof col === 'function' ? col(p) : col, o)); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  // rings of [radius, height] about an upright axis, or (flat: true) about the axle; each ring pair its own faces when `hard`
  turned(c, prof, sides, col, o = {}) { const P = (r, h, i) => { const a = (i + (o.off || 0)) / sides * TAU, q = [r * Math.cos(a), r * Math.sin(a)]; return o.flat ? [c[0] + q[0], c[1] + q[1], c[2] + h] : [c[0] + q[0], c[1] + h, c[2] - q[1]]; }; for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < sides; i++) { const [r0, h0] = prof[j], [r1, h1] = prof[j + 1], k = typeof col === 'function' ? col(j, i) : col, a = P(r0, h0, i), b = P(r0, h0, i + 1), d = P(r1, h1, i + 1), e = P(r1, h1, i); if (r0 < 1e-6) this.tri(a, d, e, k, o); else if (r1 < 1e-6) this.tri(a, b, d, k, o); else this.quad(a, b, d, e, k, o); } }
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
    if (l) { M.bar(a, b, [l > 1 ? 1.1 : 0.95, l > 1 ? 0.6 : 0.5], 4, mul(IRON, 0.75), o); continue; }
    for (let i = 0; i < 4; i++) M.bar(at(0, i), at(1, i), [0.17, 0.12], 4, IRON, o);
    const n = 9; for (let j = 0; j < n; j++) { const t0 = 1 - (1 - j / n) ** 1.0, t1 = (j + 1) / n; for (let i = 0; i < 4; i++) { M.bar(at(t0, i + (j % 2)), at(t1, i + 1 - (j % 2)), 0.065, 3, IRON2, { ...o, ao: 0.8 }); if (j && i % 2 === 0) M.bar(at(t0, i), at(t0, i + 1), 0.06, 3, IRON2, { ...o, ao: 0.8 }); } }
    M.turned([a[0], 0, a[2]], [[2.3, 0], [2.3, 1.0], [1.8, 1.25], [0, 1.25]], 4, mul(STONE, 0.8), { ...o, off: 0.5, wet: 0.05, rough: 0.9 });
  }
  if (!l) { for (const z of [-1, 1]) { M.turned([0, H, z * 3.7], [[0.95, -0.75], [0.95, 0.75], [0, 0.75]], 10, IRON2, { ...o, flat: true }); M.bar([-1.7, H - 0.75, z * 3.6], [1.7, H - 0.75, z * 3.6], 0.42, 4, IRON, o); M.bar([-W.foot * 0.52, H * 0.485, z * 6.35], [W.foot * 0.52, H * 0.485, z * 6.35], 0.20, 4, IRON, o); } }
  // the station, beside the wheel (the cabins pass a hand over the ground), and the fair: low booths with pointed roofs
  const r = rng(12), st = { ...o, wet: 0.08, rough: 0.8 }, n = l ? 8 : 16; M.turned([0, 0, -14.5], l > 1 ? [[7.8, 0], [7.8, 3.3], [0, 7]] : [[7.4, 0], [7.4, 3.3], [8.3, 3.4], [3.2, 5.4], [3.2, 6.4], [3.6, 6.5], [0, 8.2]], n, (j, i) => (j === 0 ? (i % 2 ? CREAM : mix3(CREAM, GLASS, 0.75)) : j === 3 ? CREAM : mul(RED, j === 1 ? 0.8 : 0.9)), st);
  for (const [a, d, R, c] of [[24, 27, 4.2, '#b5563c'], [58, 25, 3.2, '#c8a14d'], [92, 29, 5.0, '#5f7f86'], [131, 26, 3.6, '#b0432f'], [203, 27, 4.4, '#cda455'], [246, 26, 3.4, '#6f8a5e'], [290, 29, 4.8, '#a54a38'], [330, 26, 3.4, '#d0b070']]) { const x = d * Math.cos(a * TAU / 360), z = d * Math.sin(a * TAU / 360), k = lin(c), h = 2.4 + 0.8 * r(), s = l > 1 ? 4 : l ? 6 : 10; M.turned([x, 0, z], l > 1 ? [[R, 0], [R, h], [0, h + R * 0.8]] : [[R, 0], [R, h], [R * 1.14, h - 0.1], [R * 0.32, h + R * 0.62], [0, h + R * 0.95]], s, (j, i) => (j === 0 ? mul(CREAM, 0.75) : i % 2 ? k : mix3(k, CREAM, 0.62)), { ...st, off: r() }); }
}
// level 0: every member; 1: rims, arms, half the cables; 2: what a wheel is at 60 pixels
export function wheel(l) {
  const M = new Make(), N = W.sides, g = W.gap, planes = l > 1 ? [0] : [-g, g], q = { move: 0 };
  for (const z of planes) for (let i = 0; i < N; i++) {
    const k = l > 1 ? 2.1 : 1; if (l < 2 || i % 1 === 0) { M.bar(on(W.out, i, z), on(W.out, i + 1, z), (l ? 0.24 : 0.25) * k, l ? 3 : 4, IRON, { ...q, up: [0, 0, 1] }); if (l < 2) M.bar(on(W.inn, i, z), on(W.inn, i + 1, z), 0.21, l ? 3 : 4, IRON, { ...q, up: [0, 0, 1], ao: 0.85 }); }
    if (!l) { M.bar(on(W.inn, i, z), on(W.out, i, z), 0.11, 3, IRON, { ...q, ao: 0.8 }); M.bar(on(i % 2 ? W.inn : W.out, i, z), on(i % 2 ? W.out : W.inn, i + 1, z), 0.075, 3, IRON2, { ...q, ao: 0.8 }); } else if (l === 1 && i % 2) M.bar(on(W.inn, i, z), on(W.out, i + 1, z), 0.12, 3, IRON, q);
    if (l < 2) M.bar(on(W.out, i, z), on(W.pin, i, z), [0.13, 0.10], 3, IRON, q);
  }
  if (l < 2) for (let i = 0; i < N; i++) { M.bar(on(W.pin, i, -g), on(W.pin, i, g), 0.09, 3, IRON, q); M.bar(on(W.out, i, -g), on(W.out, i, g), 0.12, 3, IRON, { ...q, ao: 0.8 }); if (!l) { M.bar(on(W.inn, i, -g), on(W.inn, i, g), 0.12, 3, IRON, { ...q, ao: 0.75 }); M.bar(on(W.out, i, -g), on(W.out, i + 1, g), 0.05, 3, IRON2, q); M.bar(on(W.out, i, g), on(W.out, i + 1, -g), 0.05, 3, IRON2, q); } }
  // the cables: from the hub's flange to the inner rim, each leaning a little past its neighbour, so they cross
  const many = l > 1 ? 15 : l ? 30 : 60, thin = l > 1 ? 0.09 : l ? 0.05 : 0.03; for (const z of planes) for (let i = 0; i < many; i++) { const a = i / many * N, s = (i % 2 ? 1 : -1) * 2.6; M.bar(on(1.35, a + s, z * 0.86), on(l > 1 ? W.out : W.inn, a, z), thin, 3, mul(IRON, 0.8), q); }
  M.bar([0, W.axle, -5.4], [0, W.axle, 5.4], 0.34, l ? 4 : 10, IRON2, q); if (l < 2) for (const z of [-1, 1]) M.turned([0, W.axle, z * g * 0.86], [[0, -0.12], [1.5, -0.12], [1.5, 0.12], [0, 0.12]], l ? 8 : 18, IRON, { ...q, flat: true });
  for (let k = 0; k < W.cabins; k++) { if (l > 1) { const p = on(W.pin, 2 * k, 0); M.bar([p[0], p[1] - 0.5, 0], [p[0], p[1] - 3.6, 0], 2.1, 4, mul(RED, 0.9), { move: k + 1 }); } else cabin(M, k, !l); }
  still(M, l); return M.mesh();
}
