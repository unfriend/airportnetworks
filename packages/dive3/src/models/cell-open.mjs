// The opened mitochondria (S7), thousandths of a millimetre from the focus: the same bent bodies as the closed ones (cell-place.mjs, spine, girth), cut level a little over their middle line and
// seen from above, as in a section under the electron microscope: the outer skin, a dark line, the inner skin, and in it a shallow floor, the matrix, out of which the folds of the inner skin
// stand up to the cut. A fold (a crista) is the inner skin itself drawn in: two pale lines with the dark between them, open at its root to the dark line in the wall, closed and round at its end.
// A liver's are few, short and uneven beside a heart's: some reach half across, a few all the way, none like its neighbour
import { add, sub, mul, mad, norm, cross, dot, mix, mix3, smooth, clamp, lin, rng, noise3 } from '../../../../tools/forms/math.mjs';
import * as P from './cell-place.mjs';
import { heap, solid } from './cell-room.mjs';
import { coat } from './cell-loaf.mjs';

const { hypot, sqrt, min, max, abs, cos, sin, PI, acos } = Math, n1 = noise3(9);
const PALE = lin('#f6d2a8'), INNER = lin('#f0b27c'), DARK = lin('#4a1b1c'), FLOOR = lin('#b5532f'), DEEP = lin('#7c2f24'), CREST = lin('#f4bd84');
const CUT = .16, WALL = [0, .020, .040, .066];   // (CUT: how high over its middle line, of its girth; WALL: the outer skin, the dark line, the inner skin, where the hollow begins, um in from the outside)
export function open(F, b, far) {
  const h = heap(), lod = far ? (P.seatAway(b.at[0], b.at[2]) < 6.5 ? 1 : 2) : P.nearness(b.at[0], b.at[2]) < 3.4 ? 0 : 1, R = rng(Math.round(b.seed * 1e6) + 5), L = b.h + b.r, uv = { u: (b.at[0] + 17) / 32, v: (b.at[2] + 16) / 32, part: 9, wet: .3, rough: .55 };
  // a place in it: s along (from -L to L), a across, y up from the middle line. rad(s): its girth there
  const frame = s => { const t = clamp(s / b.h, -1, 1), e = .01, T = norm(sub(P.spine(b, min(1.02, t + e)), P.spine(b, max(-1.02, t - e)))), U = norm(mad(b.U, T, -dot(b.U, T))), S = cross(T, U); return { c: mad(P.spine(b, t), T, s - t * b.h), T, U, S }; };
  const rad = s => { const q = max(0, abs(s) - b.h) / b.r; return P.girth(b, clamp(s / b.h, -1, 1)) * sqrt(max(0, 1 - q * q)); }, yc = CUT * b.r, wide = (s, d) => sqrt(max(0, max(0, rad(s) - d) ** 2 - yc * yc)), at = (f, a, y) => mad(mad(f.c, f.S, a), f.U, y);
  const last = (() => { let a = b.h, c = L; for (let i = 0; i < 30; i++) { const m = (a + c) / 2; if (rad(m) > yc) a = m; else c = m; } return a; })();
  // ---- the opening's outline, as places all round: the wall's lines are drawn in from it ----
  const N = [64, 36, 18][lod], out = []; for (let i = 0; i < N; i++) { const w = 2 * PI * i / N, k = cos(w), s = last * Math.sign(k) * (1 - (1 - abs(k)) ** 1.0) , e = s; out.push([e, sin(w) < 0 ? -1 : 1, w]); }
  // (evenly along the outline: first many, then as many as are wanted)
  const M = 900, fine = []; for (let i = 0; i <= M; i++) { const s = -last * cos(PI * i / M); fine.push([s, wide(s, 0)]); } for (let i = M - 1; i > 0; i--) { const s = -last * cos(PI * i / M); fine.push([s, -wide(s, 0)]); } const S = [0]; for (let i = 1; i <= fine.length; i++) { const p = fine[i - 1], q = fine[i % fine.length]; S.push(S[i - 1] + hypot(q[0] - p[0], q[1] - p[1])); }
  const ring = Array.from({ length: N }, (_, i) => { const d = S[S.length - 1] * i / N; let k = 1; while (S[k] < d) k++; const f = (d - S[k - 1]) / (S[k] - S[k - 1] || 1), p = fine[(k - 1) % fine.length], q = fine[k % fine.length]; return [mix(p[0], q[0], f), mix(p[1], q[1], f)]; });
  const inward = ring.map((p, i) => { const a = ring[(i + N - 1) % N], c = ring[(i + 1) % N]; const t = [c[0] - a[0], c[1] - a[1]], l = hypot(...t); return [t[1] / l, -t[0] / l]; });
  const line = (d, y, col, o = {}) => ring.map((p, i) => { const s = p[0] + inward[i][0] * d, a = p[1] + inward[i][1] * d, f = frame(s); return h.put(at(f, a, yc + y), typeof col === 'function' ? col(f, i) : col, { ...uv, ...o, ...(o.up !== undefined ? { n: norm(mad(f.U, add(mul(f.T, inward[i][0]), mul(f.S, inward[i][1])), o.up)) } : {}) }); });
  const band = (A, B) => { for (let i = 0; i < N; i++) { const j = (i + 1) % N; h.quad(A[i], B[i], B[j], A[j]); } };
  // ---- outside, down from the cut to where the neighbours hide it ----
  const skin = (y, k) => ring.map((p, i) => { const f0 = frame(p[0]), n0 = norm(add(mul(f0.T, -inward[i][0]), mul(f0.S, -inward[i][1]))), f = f0, y0 = yc, R0 = b.r, a1 = acos(clamp(y0 / R0, -1, 1)), a = mix(a1, 2.25, k), g = R0 * (sin(a) - sin(a1)), q = add(mad(at(f, p[1], 0), n0, g), mul(f.U, R0 * cos(a))), n = norm(add(mul(n0, sin(a)), mul(f.U, cos(a)))); return h.put(q, mul(coat(b, p[0] / L, a, n[1]), mix(1, .45, k)), { ...uv, n, ao: mix(1, .22, k), sun: mix(1, .1, k) }); });
  const rows = lod === 0 ? [0, .3, 1] : [0, .45, 1]; let was = null; rows.forEach(k => { const now = skin(0, k); if (was) band(now, was); was = now; });
  // ---- the wall on the cut: a pale line, a dark one, a pale one ----
  const g = .003, A0 = line(0, 0, PALE, { up: -.35 }), A1 = line(WALL[1] - g, 0, PALE, { up: 0, move: 255 }), A2 = line(WALL[1], 0, DARK, { up: 0, move: 255, ao: .7 }), A3 = line(WALL[2] - g, 0, DARK, { up: 0, move: 255, ao: .7 }), A4 = line(WALL[2], 0, INNER, { up: 0, move: 255 }), A5 = line(WALL[3], 0, INNER, { up: .5 }); band(A0, A1); band(A1, A2); band(A2, A3); band(A3, A4); band(A4, A5);
  // ---- the hollow: down to the matrix, a little lower in the middle ----
  const deep = .20 * b.r, tone = (f, a, s) => mix3(DEEP, FLOOR, .45 + .55 * (.5 + .5 * n1(s * 5, a * 5, b.seed * 9))); const B0 = line(WALL[3] + .012, -.6 * deep, mix3(DEEP, FLOOR, .25), { ao: .55 }), B1 = line(WALL[3] + .05, -deep, (f, i) => tone(f, ring[i][1], ring[i][0]), { ao: .72, up: .25 }); band(A5, B0); band(B0, B1);
  { const K = lod === 0 ? 14 : 8, rows2 = []; const lo = -last + WALL[3] + .05, m = lod === 0 ? 5 : 3; for (let j = 0; j <= K; j++) { const s = mix(lo, -lo, j / K), w = max(0, wide(s, 0) - WALL[3] - .045), f = frame(s); rows2.push(Array.from({ length: m }, (_, i) => { const a = w * (2 * i / (m - 1) - 1); return h.put(at(f, a, yc - deep - .012), tone(f, a, s), { ...uv, n: f.U, ao: .8 }); })); if (j) for (let i = 0; i + 1 < m; i++) h.quad(rows2[j - 1][i], rows2[j - 1][i + 1], rows2[j][i + 1], rows2[j][i]); } }
  // ---- the folds: each from the wall in, bent, no two crossing ----
  const paths = [], clear = (p, k, g) => paths.every((q, i) => i === k || q.every(c => hypot(c[0] - p[0], c[1] - p[1]) > g)), many = far ? 7 : Math.round(24 * L), edge = (s, side) => side * max(.02, wide(s, 0) - WALL[2] + .004);
  for (let q = 0, k = 0; q < 2600 && k < many; q++) {
    const side = R() < .5 ? -1 : 1, s0 = (last - .10) * (2 * R() - 1), w = wide(s0, 0); if (w < .15) continue; const long = w * (q % 4 === 0 ? 1.35 + .45 * R() : .40 + .75 * R()), bend = (R() - .5) * 2.4 / b.r, p = []; let s = s0, a = edge(s0, side), v = -side * PI / 2 + (R() - .5) * .8, bad = false;
    for (let d = 0; d <= long; d += .02) { p.push([s, a]); s += .02 * cos(v); a += .02 * sin(v); v += .02 * bend * sin(4 * d / b.r + 6 * b.seed); if (d > .05 && (abs(s) > last || abs(a) > wide(s, 0) - WALL[3] - .045)) { if (d < .5 * w) bad = true; break; } } if (bad || p.length < 6 || !p.every(c => clear(c, -1, far ? .09 : .056))) continue; paths.push(p); k++;
  }
  // (move, 255: a line too fine for the eye from afar, sets/cell.js draws it calm there)
  const HW = .0135; for (const p of paths) {
    let q = p; for (let t = 0; t < 3; t++) q = q.map((c, i) => (i && i < q.length - 1 ? [0, 1].map(k => (q[i - 1][k] + 2 * c[k] + q[i + 1][k]) / 4) : c)); const n = q.length - 1, seg = [max(4, Math.round(n / 4)), max(3, Math.round(n / 7)), 2][lod], long = n * .02; let row = null;
    for (let j = 0; j <= seg; j++) {
      const u = j / seg, x = min(n - 1e-6, n * (j === seg ? 1 : u)), i = Math.floor(x), g = x - i, s = mix(q[i][0], q[i + 1][0], g), a = mix(q[i][1], q[i + 1][1], g), d = [q[min(n, i + 1)][0] - q[max(0, i - 1)][0], q[min(n, i + 1)][1] - q[max(0, i - 1)][1]], l = hypot(...d) || 1, X = [-d[1] / l, d[0] / l], f = frame(s), e = (1 - u) * long, end = sqrt(max(.02, 1 - (1 - clamp(e / .026)) ** 2)), W = HW * end * (1 + 1.3 * Math.exp(-u * long / .022)) * (lod === 2 ? 1.3 : 1), G = add(mul(f.T, X[0]), mul(f.S, X[1])), top = -.004 - .05 * u * b.r * (.5 + .5 * n1(s * 7, a * 7, 3)) - .05 * (1 - end);
      const V = [[-1.35, -deep - .01, DEEP, .45], [-1, top - .012, INNER, .85], [-.62, top, CREST, 1], [0, top - .016, DARK, .7], [.62, top, CREST, 1], [1, top - .012, INNER, .85], [1.35, -deep - .01, DEEP, .45]], now = (lod === 2 ? [V[0], V[2], V[4], V[6]] : [V[0], V[2], V[3], V[4], V[6]]).map(([k, y, col, ao]) => h.put(at(f, a + X[1] * k * W, yc + y).map((v, c) => v + f.T[c] * X[0] * k * W), col, { ...uv, move: abs(k) > 1.2 ? 0 : 255, n: abs(k) > 1.2 ? G.map(v => v * Math.sign(k)) : norm(mad(f.U, G, .5 * k)), ao }));
      if (row) for (let k = 0; k + 1 < now.length; k++) h.quad(row[k], row[k + 1], now[k + 1], now[k]); row = now;
    }
  }
  const m = solid(F, h, 6, .15), flip = []; for (let f = 0; f < m.idx.length; f += 3) { const [i, j, k] = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], p = F.at(m.pos, i), c = cross(sub(F.at(m.pos, j), p), sub(F.at(m.pos, k), p)), n = add(add(F.at(m.nrm, i), F.at(m.nrm, j)), F.at(m.nrm, k)); if (hypot(...c) < 1e-12) continue; if (dot(c, n) < 0) flip.push(i, k, j); else flip.push(i, j, k); } m.idx = Uint32Array.from(flip); return m;
}
// the small dark grains that lie in its matrix: -> [[x, y, z, r]]
export function grains(b) { const R = rng(Math.round(b.seed * 1e6) + 9), out = []; for (let i = 0; i < 9; i++) { const t = (2 * R() - 1) * .9, c = P.spine(b, t), a = (2 * R() - 1) * .55 * b.r; out.push([...mad(mad(c, b.S, a), b.U, (CUT - .17) * b.r), .015 + .008 * R()]); } return out; }
