// What grows at the blanket's edge, in metres: tufts of real folded blades (the nearest), grass and clover as cut-out cards round
// them, daisies. Each a small mesh and a crowd. Nothing stands under the wool: the blanket's own outline (data/blanket.bin, blanket.edge) is kept free, and what grows
// beside it is short and leans away.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { TAU, add, mul, mad, norm, mix, mix3, smooth, clamp, rng, noise3, fbm, lin } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { poisson } from '../../../../tools/forms/scatter.mjs';
import { PL } from '../sets/places.js';
import { UV } from './park-leaf.mjs';
import { packed } from './park-place.mjs';
import { ground, GRASS } from './park-ground.mjs';

// (from the focus in the file, from the spot here: the focus's own place, turned as sets/dive.js's diveRotP turns it)
const turned = v => { const k = Math.SQRT1_2, r = [[k, -k], [0, 0], [-k, -k]]; return r.map(q => q[0] * v[0] + q[1] * v[1]); };
const EDGE = (() => { let b = fs.readFileSync(new URL('../../data/blanket.bin', import.meta.url)); if (b[0] === 0x1f) b = zlib.gunzipSync(b); const h = JSON.parse(b.subarray(8, 8 + b.readUInt32LE(4))).anchors['blanket.edge'], f = turned(PL.body.Fo); return h.outline.map(p => [p[0] + f[0], p[1] - f[2]]); })();
// metres outside the wool's outline (under 0: on it), and the way out from it
export function off(e, n) { let d = 1e9, q = [1, 0], odd = false; for (let i = 0; i < EDGE.length; i++) { const a = EDGE[i], b = EDGE[(i + 1) % EDGE.length], x = b[0] - a[0], y = b[1] - a[1], f = clamp(((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1)), u = e - a[0] - f * x, v = n - a[1] - f * y, l = Math.hypot(u, v); if (l < d) { d = l; q = [u / (l || 1), v / (l || 1)]; } if ((a[1] > n) !== (b[1] > n) && e < a[0] + (n - a[1]) / (b[1] - a[1]) * x) odd = !odd; } return { d: odd ? -d : d, q }; }
class Sheet { constructor() { this.a = { p: [], n: [], uv: [], c: [], ao: [], sun: [], th: [], k: [], i: [] }; } v(p, n, uv, col, ao, sun, th, move, face = [0, 0]) { const A = this.a; A.p.push(...p); A.n.push(...norm(n)); A.uv.push(...uv); A.c.push(...col); A.ao.push(ao); A.sun.push(sun); A.th.push(th); A.k.push(2, ...face, Math.round(255 * move)); return A.p.length / 3 - 1; } mesh() { const A = this.a, m = mesh(A.p, A.i, { nrm: A.n, uv: Float32Array.from(A.uv), col: A.c, ao: A.ao, sun: A.sun, thick: A.th, kind: A.k }); m.thickMax = 1; return m; } }
const mid = c => [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2], G0 = mul(lin('#4c7030'), 1.5), G1 = mul(lin('#72903c'), 1.6), DRY = lin('#b9a25c');
// a tuft: nine blades, each folded along its middle a little by its two halves' light, thin at the tip, bent over
export function tuft(seed) {
  const S = new Sheet(), r = rng(seed), u = mid(UV.plain); for (let k = 0; k < 9; k++) { const a = r() * TAU, d = 0.018 * Math.sqrt(r()), b = [d * Math.cos(a * 3), -0.006, d * Math.sin(a * 3)], h = 0.050 + 0.045 * r(), w = 0.0019 + 0.0012 * r(), lean = 0.18 + 0.75 * r(), out = [Math.cos(a), 0, Math.sin(a)], sd = [-out[2], 0, out[0]], dry = r() < 0.12, c = t => mix3(mix3(G0, G1, t * 0.8 + 0.2 * r()), DRY, dry ? 0.75 : 0.25 * t ** 4), at = t => add(b, add(mul([0, 1, 0], h * (t - 0.32 * lean * t * t)), mul(out, h * lean * t ** 1.8))), n = mad(out, [0, 1, 0], 0.55 + 0.5 * lean), row = [[0, 1], [0.5, 0.95]].map(([t, q]) => [-1, 1].map(s => S.v(mad(at(t), sd, s * w * q), mad(n, sd, 0.5 * s), u, c(t), mix(0.55, 0.95, t), mix(0.55, 1, smooth(0, 0.5, t)), 0.35, t * 0.5))), tip = S.v(at(1), n, u, c(1), 1, 1, 0.3, 1); S.a.i.push(row[0][0], row[0][1], row[1][1], row[0][0], row[1][1], row[1][0], row[1][0], row[1][1], tip); }
  return S.mesh();
}
// a card of grass or clover: two crossed, bent back at the top
export function card(cells, w, h, lean, seed, n = 2) { const S = new Sheet(), r = rng(seed); for (let k = 0; k < n; k++) { const a = (k + 0.3 * r()) / n * Math.PI, x = [Math.cos(a), 0, Math.sin(a)], z = [-x[2], 0, x[0]], c = cells[k % cells.length], q = lean * (r() < 0.5 ? -1 : 1), R = [[0, -0.008, 0], [0.55, h * 0.55, q * 0.18], [1, h * 0.93, q * 0.6]].map(([t, y, o]) => [-1, 1].map(s => S.v(add(add(mul(x, s * w * (0.9 + 0.1 * t)), [0, y, 0]), mul(z, h * o)), add([0, 1, 0], add(mul(x, 0.35 * s), mul(z, 0.35 * o))), [s > 0 ? c[2] : c[0], mix(c[3], c[1], t)], mix3(G0, G1, 0.25 + 0.55 * t), mix(0.60, 0.95, t), mix(0.55, 1, t), 0.35, t))); for (let j = 0; j < 2; j++) S.a.i.push(R[j][0], R[j][1], R[j + 1][1], R[j][0], R[j + 1][1], R[j + 1][0]); if (k % 2) for (const q of R.flat()) S.a.k[4 * q] = 3; } return S.mesh(); }
// a daisy: a star of petals round a raised yellow middle, on a stalk
export function daisy() { const S = new Sheet(), u = mid(UV.plain), W = lin('#f4f1e6'), P = lin('#e9d3cf'), Y = lin('#e8b820'), H = 0.062, n = 9, R = 0.0125; const st = [[-0.001, -0.004, 0], [0.001, -0.004, 0], [0, H, 0]].map((p, i) => S.v(p, [0.3, 0.4, 1], u, mix3(G0, G1, 0.4), 0.5 + 0.2 * i, 0.8, 0.4, i > 1 ? 1 : 0)); S.a.i.push(...st); const m = S.v([0, H + 0.0015, 0], [0, 1, 0], u, mul(W, 0.75), 0.9, 1, 0.3, 1); const rim = Array.from({ length: 2 * n }, (_, i) => { const a = i / (2 * n) * TAU, q = i % 2 ? R * 0.52 : R; return S.v([q * Math.cos(a), H + (i % 2 ? 0.001 : 0.0032), q * Math.sin(a)], [0.3 * Math.cos(a), 1, 0.3 * Math.sin(a)], u, i % 2 ? mul(W, 0.72) : mix3(W, P, 0.3), 1, 1, 0.3, 1); }); rim.forEach((v, i) => S.a.i.push(m, rim[(i + 1) % rim.length], v)); const t = S.v([0, H + 0.0052, 0], [0, 1, 0], u, Y, 1, 1, 0.9, 1), e = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU, c = R * 0.36; return S.v([c * Math.cos(a), H + 0.0022, c * Math.sin(a)], [Math.cos(a), 0.7, Math.sin(a)], u, mul(Y, 0.8), 0.9, 1, 0.9, 1); }); e.forEach((v, i) => S.a.i.push(t, e[(i + 1) % 5], v)); return S.mesh(); }

// where: thick in patches, thin on the path; shade(e, n): the sun there. Copies are born as they reach about 9 px, seen from the seat
export function growth(shade) {
  const r = rng(616), n3 = noise3(41), L = { tuft: [], grass: [], daisy: [] }, born = (e, n, h) => { let Z = 1.6; for (; Z > -0.6; Z -= 0.02) { const u = 10 ** Z / 2; if (h * 1428 / Math.hypot(e, n + 3.333 * u, 1.944 * u) > 9) break; } return Z; };
  const put = (k, e, n, s, o = {}) => { const [sun, ao] = shade(e, n), t = r(), G = ground(e, n, 0.4).map((v, i) => clamp(0.62 * v / GRASS[i], 0.2, 1)), q = off(e, n), near = smooth(0.16, 0.02, q.d), g = 0.84 + 0.24 * t, z = born(e, n, (o.h || 0.09) * s) + 0.12 * r(); L[k].push({ p: [e, 0, -n], s: s * (1 - 0.35 * near), q: packed({ yaw: near > 0.3 && o.turn !== undefined ? Math.atan2(q.q[1], q.q[0]) + 0.8 * (r() - 0.5) : r() * TAU, tall: 0.5 * (r() - 0.5) - 0.2 * near, shade: clamp(1 - sun, 0.01, 0.75) * (o.clover ? -1 : 1) }), tint: (k === 'daisy' ? [1, 1, 1] : [g * (0.95 + 0.12 * r()) * G[0], g * G[1], g * (0.88 + 0.12 * r()) * G[2]]).concat(ao), win: [z, -1.2] }); };
  const area = R => ({ box: [-R, -R, R, R], inside: (e, n) => Math.hypot(e, n) < R && off(e, n).d > 0.012 });
  for (const [e, n] of poisson(area(2.7), (e, n) => 0.105 + 0.08 * smooth(0.2, 2.6, off(e, n).d) + 0.05 * clamp(n3(e * 1.3, n * 1.3, 1)), r)) put('tuft', e, n, 0.75 + 0.5 * r(), { turn: 1 });
  for (const [e, n] of poisson({ ...area(9.5), inside: (e, n) => Math.hypot(e, n) < 9.5 && off(e, n).d > 0.14 }, (e, n) => 0.30 + 0.085 * Math.hypot(e, n) + 0.12 * clamp(n3(e * 0.8, n * 0.8, 3)), r)) put('grass', e, n, 0.75 + 0.6 * r(), { h: 0.12, clover: fbm(n3, e / 1.6, n / 1.6, 7, 2) > 0.10 });
  for (let k = 0; k < 6000 && L.daisy.length < 230; k++) { const a = r() * TAU, d = 0.4 + 7.5 * r() ** 1.4, e = d * Math.cos(a), n = d * Math.sin(a), q = off(e, n).d; if (q < 0.03 || fbm(n3, e / 1.1 + 5, n / 1.1, 2, 2) < 0.10) continue; put('daisy', e, n, 0.8 + 0.5 * r(), { h: 0.045 }); }
  return L;
}
