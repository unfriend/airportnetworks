// data/places.bin: the five small pictures of "When something breaks" (sets/places.js, notes/places.md), each in a round window of radius 1:
//   0 the nerve cell   1 its fibre in its wrapping   2 the gap, cut open   3 one engine of the muscle   4 cells of the heart
//   node packages/muscle/src/models/places.mjs [picture's number, to make that one alone, into $MUSCLE_DATA]
// It takes what the big scenes are made of and writes it small: the cell out of data/cord.bin, the cut out of data/gap.bin (a straight look at it: its colours as a
// picture, its depth as a relief). The fibre, the engine and the heart's cells are made here in the big scenes' colours. And a list of triangles for the second arm (data/arm.bin's own points, fewer of them).
//
// One mesh, one picture after the other (meta.at: where each one's triangles start). In a window x is right, y up, z out to the eye; the ring lies at z 0, the drum behind it is DEEP deep.
// kind, four bytes a point: [what it is, a number of its own, how far it goes with the movement, which window]
import { execFileSync } from 'node:child_process';
import { F, KEY, finish, story } from '../../../../tools/forms/models.mjs';
const { write, read } = story(import.meta.url);
const { clamp, smooth, mix, norm, sub, add, mul, mad, cross, dot, len, rng, noise3, TAU, lin } = F, DEEP = .56;
const PART = { bowl: 0, body: 1, light: 2, coat: 3, face: 4, thick: 5, thin: 6, spring: 7, disc: 8, cell: 9, vessel: 10, cut: 11, dim: 12 };
const tone = (c, k) => c.map(v => v * k), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), only = process.argv[2] === undefined ? -1 : +process.argv[2];
// what lies past the drum's wall is laid against the wall
const inside = m => { for (let i = 0; i < m.pos.length; i += 3) { const r = Math.hypot(m.pos[i], m.pos[i + 1]); if (r > .995) { m.pos[i] *= .995 / r; m.pos[i + 1] *= .995 / r; } } return m; };
const n1 = noise3(11), n2 = noise3(12), n3 = noise3(13);
// the drum: its wall and its back, a pool of the big scene's own dark colour in the middle
const bowl = (back, wall) => { const m = F.lathe([[0, -DEEP], [.30, -DEEP], [.58, -DEEP + .01], [.80, -DEEP + .045], [.93, -DEEP + .13], [.985, -DEEP + .27], [1, -.14], [1, -.032]], 44, { inside: true }), q = F.moved(m, p => [p[0], -p[2], p[1]]);
  F.paint(q, p => { const r = Math.hypot(p[0], p[1]), t = smooth(1.05, .15, Math.hypot(p[0] - .15, p[1] + .1)); return { col: blend(lin(wall), lin(back), t), rough: .75, part: PART.bowl, ao: mix(.55, 1, smooth(1, .5, r)) }; }); let out = 0; for (let i = 0; i < q.nrm.length; i += 3) out += q.nrm[i + 2]; return out < 0 ? F.flipped(q) : q; };
// lit by the studio's softbox, and darker down in the drum and under its rim
const lit = (m, o = {}) => { finish(m, { reach: .30, rays: 72, spread: 14, ...o }); for (let i = 0; i < m.ao.length; i++) { const p = F.at(m.pos, i), r = Math.hypot(p[0], p[1]); m.ao[i] *= mix(.45, 1, smooth(-DEEP - .1, -.05, p[2])) * mix(1, .55, smooth(.80, 1, r)); m.sun[i] *= mix(1, .35, smooth(.86, 1, r)); } return m; };
// what looks away from the window's opening is never seen: those triangles stay behind
const front = m => { const T = []; for (let i = 0; i < m.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => m.idx[i + k]), n = norm(cross(sub(F.at(m.pos, b), F.at(m.pos, a)), sub(F.at(m.pos, c), F.at(m.pos, a)))); if (n[2] > -.80) T.push(a, b, c); } return F.picked(m, Uint32Array.from(T)); };
const kinds = (m, part, a, b) => { for (let i = 0; i < m.pos.length / 3; i++) { const p = F.at(m.pos, i); m.kind[4 * i] = part; m.kind[4 * i + 1] = typeof a === 'function' ? Math.round(255 * clamp(a(p, i))) : a || 0; m.kind[4 * i + 2] = typeof b === 'function' ? Math.round(255 * clamp(b(p, i))) : b || 0; } return m; };
const uvs = (m, f) => { const n = m.pos.length / 3; m.uv = new Float32Array(2 * n); for (let i = 0; i < n; i++) { const q = f ? f(F.at(m.pos, i), i) : [0, 0]; m.uv[2 * i] = clamp(q[0]); m.uv[2 * i + 1] = clamp(q[1]); } return m; };

// ============================================================ 0 the cell ==
function nerveCell() {
  const { arrays: A, meta: M } = read('cord'), m = M.cell, n = m.n;
  const cols = (u, c) => { const r = new Int32Array(n * c); for (let k = 0; k < c; k++) { let v = 0; const a = 2 * k * n, b = a + n; for (let i = 0; i < n; i++) { const z = u[a + i] | u[b + i] << 8; v = (v + ((z >>> 1) ^ -(z & 1))) & 65535; r[i * c + k] = v; } } return r; };
  const bytes = (u, c) => { const r = new Uint8Array(n * c); for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { const z = u[k * n + i]; v = (v + ((z >>> 1) ^ -(z & 1))) & 255; r[i * c + k] = v; } } return r; };
  const ix = new Uint32Array(3 * m.tris); for (let i = 0, h = 0; i < ix.length; i++) { const v = h - (A.cell_i[i] | A.cell_i[ix.length + i] << 8); ix[i] = v; if (v === h) h++; }
  const P = cols(A.cell_p, 3), C = bytes(A.cell_c, 6), D = cols(A.cell_d, 2), S = 2.05, e = 1.02, ce = Math.cos(e), se = Math.sin(e), MID = [-.03, .04, -.03];
  const turn = (x, y, z) => { x -= MID[0]; y -= MID[1]; z -= MID[2]; return [S * x - .10, S * (-z * se + y * ce) + .10, (v => -.04 - Math.log(1 + Math.exp(-(v + .04) * 14)) / 14)(.62 * S * (z * ce + y * se) - .24)]; }, pos = new Float64Array(3 * n);
  for (let i = 0; i < n; i++) pos.set(turn(...[0, 1, 2].map(k => (P[3 * i + k] + m.lo[k]) * m.q)), 3 * i);
  let cell = F.mesh(pos, ix); const uv0 = new Float32Array(2 * n); for (let i = 0; i < n; i++) { F.put(cell.col, i, [0, 1, 2].map(k => (C[6 * i + k] / 63) ** 2)); cell.rough[i] = C[6 * i + 3] / 31; uv0[2 * i] = D[2 * i] / 255; }
  cell = uvs(cell, (p, i) => [uv0[2 * i], 0]);
  cell = F.decimate(cell, 6600, p => (Math.hypot(p[0], p[1]) > 1.02 ? .02 : 1), { paint: .002 });
  const tan = lin('#d8a67c'), deep = lin('#8a4f3a'); F.paint(cell, (p, N, i) => ({ col: tone(blend(F.at(cell.col, i), blend(deep, tan, .5 + .5 * n1(p[0] * 7, p[1] * 7, p[2] * 7)), .35), 1.02) }));
  kinds(cell, PART.body, (p, i) => 0, 0);
  // its fibre: out of the body, down to the right, and into its wrapping
  const path = [[-.04, .04, -.52], [.17, -.15, -.37], [.42, -.40, -.15], [.72, -.64, -.16], [1.0, -.86, -.20]], R = [[0, .10], [.15, .135], [.27, .086], [.40, .060], [.452, .055], [.460, .080], [.473, .100], [.497, .113], [.545, .107], [.62, .103], [.690, .113], [.713, .107], [.727, .080], [.735, .046], [.743, .046], [.751, .080], [.765, .106], [.788, .113], [.84, .104], [.93, .103], [1, .10]];
  const ax = F.sweep(path, { sides: 16, rows: R.flatMap((r, i) => (i ? [mix(R[i - 1][0], r[0], .5), r[0]] : [r[0]])), taper: 0, section: u => F.profile(R, u, 1, 0) }); uvs(ax, (v => (p, i) => [0, clamp(v[2 * i + 1])])(ax.uv));
  F.paint(ax, (p, N, i) => { const u = ax.uv[2 * i + 1], w = smooth(.450, .462, u) * (1 - smooth(.012, .006, Math.abs(u - .739))); return { col: tone(blend(tan, lin('#efe6d3'), w), 1 + .08 * n2(p[0] * 9, p[1] * 9, p[2] * 9)), rough: mix(.5, .36, w) }; }); kinds(ax, PART.light, (p, i) => ax.uv[2 * i + 1], 0);
  const all = F.merge([cell, ax]);
  return { all, bowl: bowl('#3a2744', '#120c18'), knobs: (() => { const k = A.knobs, L = k.length / 8, o = []; for (let i = 0; i < L; i += 2) { const p = turn(k[8 * i] / 1e4, k[8 * i + 1] / 1e4, k[8 * i + 2] / 1e4); if (Math.hypot(p[0], p[1]) < .93 && p[2] > -.42) o.push([...p, S * k[8 * i + 3] / 1e5 * 1.15]); } return o; })() };
}

// =========================================== 1 the fibre and its wrapping ==
// the fibre of the scene `cord` (seconds 50 to 64) from nearer by: lengths of wax-like wrapping with bare gaps between them, among the others of its bundle. On the left its wrapping is cut
// back in three steps, on the slant, so that one sees the layers it is wound of, and the fibre within
const NODE = .62;
function fibre() {
  const curve = F.curve([[-1.24, -.44, -.15], [-.42, -.17, -.19], [.42, .13, -.24], [1.24, .40, -.31]]), fr = F.frames(curve, { up: [0, 0, 1] }), L = curve.length, out = [], CORE = .084;
  const at = (s, a, r, up = 0, z = 0) => { const f = fr(s * L), q = mad(mad(f.p, f.a, r * Math.cos(a)), f.b, r * Math.sin(a)); return [q[0] - .33 * up, q[1] + .94 * up, q[2] + z]; }, wax = lin('#efe6d3'), old = lin('#c3a273'), core = lin('#b3c4cf'), coreIn = lin('#7f95aa');
  // the fibre itself: bare on the left, bare again in the narrow gap
  const cr = u => CORE * (1 + .05 * n1(u * 11, 1, 2)) * mix(1, .74, smooth(.57, .61, u));
  for (const t of [Array.from({ length: 12 }, (_, i) => i / 11 * .29), [NODE - .025, NODE - .010, NODE, NODE + .010, NODE + .025]]) { const m = F.loft({ rows: t.map(v => (v - t[0]) / (t[t.length - 1] - t[0])), sides: 22, uv: true, at: (q, a, j) => at(t[j], a, cr(t[j]) * (1 + .022 * Math.sin(a * 7 + 5 * t[j]))) }), u = m.uv.slice(); uvs(m, (p, i) => [t[m.ring[i]] || 0, u[2 * i]]); F.paint(m, p => ({ col: blend(core, coreIn, .5 + .5 * n2(p[0] * 3 + 40, p[1] * 22, p[2] * 22)), rough: .38 })); kinds(m, PART.light, (p, i) => m.uv[2 * i], 0); out.push(m); }
  // how thick a wrapped length is at s: never quite even, softly dented, swollen beside a gap and rounded off into it
  const thick = (s, a, seed, gaps, R, g = .0045) => { const d = Math.min(...gaps.map(q => Math.abs(s - q))) - g, e = .20 * R, c = Math.cos(a), q = Math.sin(a); return Math.max(0, R * (1 + .13 * n1(s * 6 + seed, seed, 3) + .06 * n3(s * 8 + seed, c * .9, q * .9) - .08 * smooth(.2, .8, n2(s * 11 + seed, c * 1.2, q * 1.2)) + .12 * Math.exp(-(((d - 1.25 * e) / (.75 * e)) ** 2))) * Math.pow(clamp(1 - (1 - clamp(d / e)) ** 2), .5)); };
  // the wrapping: one long skin wound round and round, so it ends in a ledge along the fibre. rows: how far along, how far out (of the whole wrapping), cut or skin, how much its edge wavers
  const STEP = [[.212, .236, .38], [.284, .310, .70], [.360, .386, 1]], rows = []; let k0 = .03; STEP.forEach(([a, b, k], j) => { rows.push([a, k0, 1, 1], [mix(a, b, .5), mix(k0, k, .53), 1, 1], [b, k - .012, 1, 1], [b + .0015, k, 0, 1], [b + .010, k + .035, 0, 1], [b + .022, k + .012, 0, .8]); if (j < 2) rows.push([STEP[j + 1][0] - .001, k, 0, 1]); k0 = k; });
  for (const s of [.425, .455, .485, .512, .535, .554, .569, .581, .591, .599, .606, .611, .6141, .6153]) rows.push([s, 1, 0, 0]);
  const N = 44, ang = Array.from({ length: N }, (_, i) => (i === 0 ? .001 : i / (N - 1) * .998 + .0005) * TAU - .30 * TAU), pos = [], uv = [], what = [], idx = [], R2 = [];
  rows.forEach((q, j) => { R2.push(q); const nx = rows[j + 1]; if (nx && nx[2] !== q[2]) R2.push([q[0], q[1], nx[2], q[3]]); });   // (rows doubled where cut and skin meet: a sharp edge)
  R2.forEach(([s0, k, f, w], j) => { ang.forEach((a, i) => { const s = s0 + w * ((.0060 * Math.sin(2 * a + 7 * k) + .0026 * Math.sin(5 * a + 23 * k)) + .0050 * n2(9 * Math.cos(a) * .5 + 7 * k, 9 * Math.sin(a) * .5, 5)), all = thick(s, a, 0, [NODE], .185), r = k >= 1 && !w ? all : CORE + (all - CORE) * k * (1 + .10 * (((a / TAU + .30) % 1 + 1) % 1 - .5)); pos.push(...at(s, a, Math.max(r, .06))); uv.push(k, a / TAU + .30); what.push(f, s); if (j + 1 < R2.length && R2[j + 1][2] === f) { const e = j * N + i, g = j * N + (i + 1) % N; idx.push(e, e + N, g, g, e + N, g + N); } }); });
  { let m = F.mesh(pos, idx), v = 0; for (let i = 0; i < m.nrm.length / 3; i++) { const f = fr(what[2 * i + 1] * L); v += dot(sub(F.at(m.pos, i), f.p), F.at(m.nrm, i)); } if (v < 0) m = F.flipped(m); uvs(m, (p, i) => [uv[2 * i], uv[2 * i + 1]]); F.paint(m, (p, q, i) => ({ col: blend(wax, old, clamp(.22 * (.5 + .5 * n1(p[0] * 5, p[1] * 5, p[2] * 5)) + .20 * what[2 * i])), rough: what[2 * i] ? .55 : .34 })); for (let i = 0; i < what.length / 2; i++) { m.kind[4 * i] = what[2 * i] ? PART.face : PART.coat; m.kind[4 * i + 1] = Math.round(255 * clamp(what[2 * i + 1])); } out.push(m); }
  // a whole length of wrapping from s0 to s1 with a gap at g: this fibre's next one, and the others of the bundle, close beside and behind it
  const length = (T, sides, R, g, seed, up, z, part, shade, own) => { const m = F.loft({ rows: T.map((v, j) => j / (T.length - 1)), sides, uv: true, at: (t, a, j) => at(T[j], a, Math.max(.42 * R * .45, thick(T[j], a, seed, g, R)), up, z) }), u = m.uv.slice(); uvs(m, (p, i) => [T[m.ring[i]], u[2 * i]]); F.paint(m, p => ({ col: tone(blend(wax, old, .20 + .22 * n1(p[0] * 5 + seed, p[1] * 5, p[2] * 5)), shade), rough: .36 })); kinds(m, part, (p, i) => (own === undefined ? T[m.ring[i]] : own), 0); return m; };
  const D = [.0045, .0060, .0100, .017, .027, .040, .060, .085], span = (g, lo, hi, n = 8) => [...new Set([lo, ...Array.from({ length: n - 1 }, (_, i) => lo + (hi - lo) * (i + 1) / n), hi, ...g.flatMap(q => [...D.map(d => q - d), ...D.map(d => q + d)])].map(v => +v.toFixed(4)))].filter(v => v >= lo && v <= hi).sort((x, y) => x - y).filter((v, i, l) => !i || v - l[i - 1] > .0012);
  out.push(length(span([NODE], NODE + .0045, .97), 30, .185, [NODE], 0, 0, 0, PART.coat, 1));
  for (const [up, z, R, g, seed] of [[.342, -.035, .142, [.33, .88], 5], [-.336, -.02, .138, [.50], 9], [.635, -.06, .136, [.66, .16], 13], [-.622, -.05, .143, [.76, .23], 17], [.905, -.10, .125, [.42], 21], [-.90, -.09, .130, [.52], 25], [.175, -.225, .118, [.80], 29], [-.178, -.22, .120, [.30], 33], [.488, -.24, .120, [.52], 37], [-.480, -.23, .118, [.62], 41]]) out.push(length(span(g, .02, .98), z < -.2 ? 7 : 12, R, g, seed, up, z, PART.dim, z < -.2 ? .42 : .74, seed / 42));
  // what lies between them: a hair vessel, and loose threads of the tissue
  { const v = F.sweep([.03, .2, .36, .52, .68, .84, .97].map((s, i) => at(s, 0, 0, -.188 + .022 * Math.sin(2.1 * i), .075 + .02 * Math.sin(1.7 * i))), { sides: 8, rows: 26, section: () => .019, taper: 0 }); inside(v); uvs(v, p => [clamp(p[0] * .4 + .5), 0]); F.paint(v, () => ({ col: lin('#a8231d'), rough: .30 })); kinds(v, PART.vessel, 0, 0); out.push(v); }
  const g = rng(33); for (let i = 0; i < 7; i++) { const up0 = -.95 + 1.9 * (i + g()) / 7, k = (g() - .5) * .34, m = F.sweep([.02, .2, .36, .52, .68, .84, .98].map((s, j) => { const up = up0 + k * (s - .5) + .05 * Math.sin(2.3 * j + 5 * i), q = Math.min(...[[0, 0, .185], [.342, -.035, .142], [-.336, -.02, .138], [.635, -.06, .136], [-.622, -.05, .143], [.905, -.1, .125], [-.9, -.09, .13]].map(([u, z, r]) => -(z + Math.sqrt(Math.max(0, (r * 1.10) ** 2 - (up - u) ** 2))))); return at(s, 0, 0, up, Math.max(-q, -.16) + .012); }), { sides: 3, rows: 20, section: () => .0030 + .0018 * (i % 3), taper: 0 }); inside(m); uvs(m); F.paint(m, () => ({ col: lin('#cdb4b2'), rough: .5 })); kinds(m, PART.thin, 0, 0); out.push(m); }
  return { all: F.merge(out), bowl: bowl('#553a4a', '#170f18') };
}

// ================================================================ 2 the gap ==
const GAP = { c: [0, -.20], r: 1.45, n: 512 };
// which points belong to a piece as small as a bubble
const pieces = (P, ix) => { const n = P.length / 3, up = Int32Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }, seen = new Map(); for (let i = 0; i < n; i++) { const k = P[3 * i].toFixed(4) + ',' + P[3 * i + 1].toFixed(4) + ',' + P[3 * i + 2].toFixed(4), o = seen.get(k); if (o === undefined) seen.set(k, i); else up[root(i)] = root(o); } for (let f = 0; f < ix.length; f += 3) { up[root(ix[f])] = root(ix[f + 1]); up[root(ix[f + 2])] = root(ix[f + 1]); }
  const lo = new Map(), hi = new Map(); for (let i = 0; i < n; i++) { const r = root(i), a = lo.get(r) || [9, 9, 9], b = hi.get(r) || [-9, -9, -9]; for (let c = 0; c < 3; c++) { a[c] = Math.min(a[c], P[3 * i + c]); b[c] = Math.max(b[c], P[3 * i + c]); } lo.set(r, a); hi.set(r, b); }
  const is = new Map(); for (const [r, a] of lo) { const b = hi.get(r), s = [0, 1, 2].map(c => b[c] - a[c]); is.set(r, Math.max(...s) < .13 && Math.min(s[0], s[1]) > .4 * Math.max(...s)); } return i => is.get(root(i)); };
function gap() {
  const g = read('gap'), N = GAP.n * 2, [cx, cy] = GAP.c, R = GAP.r, col = new Float32Array(3 * N * N), hgt = new Float32Array(N * N).fill(-9), open = new Float32Array(N * N);
  const pic = execFileSync('convert', ['webp:-', '-depth', '8', 'rgb:-'], { input: Buffer.from(g.images.face), maxBuffer: 1 << 28 }), PW = 2048, PH = pic.length / 3 / PW;
  for (const k of ['near', 'face']) {
    const l = g.meshes[k][0], A = l.arrays, [lo, sz] = l.box, n = A.position.length / 3, P = new Float32Array(3 * n), W = A.aCol.length / n, ix = A.index; for (let i = 0; i < 3 * n; i++) P[i] = lo[i % 3] + sz[i % 3] * A.position[i] / 65535;
    const small = k === 'near' ? pieces(P, ix) : null;
    for (let f = 0; f < ix.length; f += 3) {
      if (small && small(ix[f])) continue;   // (the bubbles: beads, sets/places.js)
      const v = [ix[f], ix[f + 1], ix[f + 2]], q = v.map(i => [((P[3 * i] - cx) / R + 1) * N / 2, (1 - (P[3 * i + 1] - cy) / R) * N / 2, P[3 * i + 2]]), lo2 = k => Math.max(0, Math.floor(Math.min(q[0][k], q[1][k], q[2][k]))), hi2 = k => Math.min(N - 1, Math.ceil(Math.max(q[0][k], q[1][k], q[2][k]))), d = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (Math.abs(d) < 1e-9) continue;
      // (threads thinner than a few points of the relief would stand as walls in it: they are drawn into the picture, not into the depth)
      for (let y = lo2(1); y <= hi2(1); y++) for (let x = lo2(0); x <= hi2(0); x++) {
        const px = x + .5, py = y + .5, b = ((px - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (py - q[0][1])) / d, c = ((q[1][0] - q[0][0]) * (py - q[0][1]) - (px - q[0][0]) * (q[1][1] - q[0][1])) / d, a = 1 - b - c; if (a < 0 || b < 0 || c < 0) continue;
        const z = a * q[0][2] + b * q[1][2] + c * q[2][2], o = y * N + x, w = [a, b, c]; if (z <= hgt[o]) continue; hgt[o] = z; const s = (B, i) => w[0] * B[W * v[0] + i] + w[1] * B[W * v[1] + i] + w[2] * B[W * v[2] + i];
        open[o] = s(A.aBake, 0) / 255; if (k === 'near') for (let e = 0; e < 3; e++) col[3 * o + e] = (s(A.aCol, e) / 255) ** 2;
        else { let u = 0, t = 0; for (let i = 0; i < 3; i++) { u += w[i] * A.aUv[2 * v[i]]; t += w[i] * A.aUv[2 * v[i] + 1]; } const i = Math.min(PW - 1, Math.floor(u / 65535 * PW)) + PW * Math.min(PH - 1, Math.floor(t / 65535 * PH)); for (let e = 0; e < 3; e++) col[3 * o + e] = (pic[3 * i + e] / 255) ** 2; }
      }
    }
  }
  // the picture, half as fine: its colours with their own shade in the hollows
  const n = GAP.n, rgb = Buffer.alloc(3 * n * n), dark = lin('#1c0d0c'); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let e = 0; e < 3; e++) { let s = 0; for (const o of [0, 1, N, N + 1]) { const i = 2 * y * N + 2 * x + o; s += hgt[i] < -5 ? dark[e] : col[3 * i + e] * mix(.35, 1, open[i]); } rgb[3 * (y * n + x) + e] = Math.round(255 * Math.sqrt(clamp(s / 4))); }
  // the relief: threads taken off (an opening by a small square), then a point every other one
  const M = 176, H = new Float32Array(M * M), step = N / M, get = (x, y) => { const o = clamp(y, 0, N - 1) * N + clamp(x, 0, N - 1); return hgt[o] < -5 ? -1.4 : Math.max(-1.4, hgt[o]); }, er = new Float32Array(N * N), op = new Float32Array(N * N), k = 5;
  const pass = (src, dst, f, a) => { const t = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = src[y * N + x]; for (let i = -k; i <= k; i++) v = f(v, src[y * N + clamp(x + i, 0, N - 1)]); t[y * N + x] = v; } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = t[y * N + x]; for (let i = -k; i <= k; i++) v = f(v, t[clamp(y + i, 0, N - 1) * N + x]); dst[y * N + x] = v; } };
  const base = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) base[y * N + x] = get(x, y); pass(base, er, Math.min); pass(er, op, Math.max);
  const z = (x, y) => { const u = clamp((x + 1) / 2 * N - .5, 0, N - 1.001), v = clamp((1 - y) / 2 * N - .5, 0, N - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = op[j * N + i] * (1 - a) * (1 - b) + op[j * N + i + 1] * a * (1 - b) + op[(j + 1) * N + i] * (1 - a) * b + op[(j + 1) * N + i + 1] * a * b; return -.03 + Math.max(-DEEP + .05, q / R * .62); };
  const pos = [], idx = [], ids = new Map(), G = 2 / M; const vid = (i, j) => { const key = j * (M + 1) + i; let q = ids.get(key); if (q === undefined) { q = pos.length / 3; ids.set(key, q); const x = -1 + i * G, y = -1 + j * G; pos.push(x, y, z(x, y)); } return q; };
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = -1 + (i + .5) * G, y = -1 + (j + .5) * G; if (Math.hypot(x, y) > 1.02) continue; const a = vid(i, j), b = vid(i + 1, j), c = vid(i + 1, j + 1), d = vid(i, j + 1); idx.push(a, b, c, a, c, d); }
  let m = F.mesh(pos, idx); m = F.decimate(m, 9800, p => (Math.hypot(p[0], p[1]) > .97 ? 8 : 1), { paint: 0 }); m = F.mesh(m.pos, m.idx); inside(m);
  uvs(m, p => [(p[0] + 1) / 2, (1 - p[1]) / 2]); F.paint(m, () => ({ col: [1, 1, 1], rough: .46 })); kinds(m, PART.cut, 0, 0);
  // the bubbles: where the big scene has them, near the cut
  const blue = (x, y) => { const i = Math.round((y + 1) / 2 * 0), u = Math.min(n - 1, Math.max(0, Math.floor((x + 1) / 2 * n))), v = Math.min(n - 1, Math.max(0, Math.floor((1 - y) / 2 * n))), o = 3 * (v * n + u) + i; return rgb[o + 2] > rgb[o] + 12; }, list = [], q = rng(8);
  for (let t = 0; t < 9000 && list.length < 150; t++) { const x = 1.9 * q() - .95, y = 1.5 * q() - .42, low = smooth(.55, -.30, y), r = .021 + .011 * q(), zz = z(x, y); if (q() > .10 + .90 * low || Math.hypot(x, y) > .93 || zz > -.15 || !blue(x, y) || !blue(x, y - .045) || !blue(x - .05, y) || !blue(x + .05, y)) continue; const Z = mix(zz + .05, -.045, q() ** .7); if (list.some(b => Math.hypot(b[0] - x, b[1] - y, b[2] - Z) < (b[3] + r) * 1.08)) continue; list.push([x, y, Z, r]); }
  return { all: m, bowl: bowl('#1b2735', '#0b0f15'), pic: rgb, list };
}

// ============================================================= 3 the engine ==
function engine() {
  const out = [], rust = lin('#e07a52'), rustD = lin('#98402f'), steel = lin('#7fa9c2'), steelD = lin('#3f627a'), gold = lin('#f2b84b'), ivory = lin('#e9d9c0'), g = rng(5), DISC = .68, TIP = .39, RAD = .56;
  // the threads stand in the six-cornered order they have, in the half of the round bundle that looks at us: a thick one, thin ones in between
  const A = .222, thick = [], thins = []; for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const y = A * (i + .5 * (j & 1)), z = A * .866 * j; if (Math.hypot(y, z) < RAD - .05 && z > -.12) thick.push([y, z]); for (const [a, b] of [[.5, .2887], [0, .5774]]) { const u = y + A * a, v = z + A * b; if (Math.hypot(u, v) < RAD - .02 && v > -.06) thins.push([u, v]); } }
  const near = z => z > .02, blob = F.surface(F.ellipsoid([0, 0, 0], null, [1, .60, .60]), { cell: .34 }), ball = F.decimate(blob, 20);
  const shown = (y, z) => { const top = Math.sqrt(Math.max(0, RAD * RAD - y * y)); return z > top - .30; };   // (only what is not buried behind others)
  for (const [y, z] of thick) if (shown(y, z)) {
    const f = shown(y, z + .16), k = f ? 1 : .62, sh = F.sweep([[-TIP, y, z], [TIP, y, z]], { sides: 6, rows: 4, section: () => (f ? .030 : .052), taper: .03 }); uvs(sh); F.paint(sh, () => ({ col: tone(rustD, k), rough: .5 })); kinds(sh, PART.thick, 0, 0); out.push(sh);
    // the walkers' heads, in turns round the thread, none in its middle; those on its far side are left out
    const crowns = f ? 9 : 0; for (const s of [-1, 1]) for (let c = 0; c < crowns; c++) for (let q = 0; q < 4; q++) {
      const a = c * .62 + q * TAU / 4 + (s > 0 ? .4 : 0); if (Math.sin(a) < -.35) continue; const x = s * (.070 + (TIP - .09) * c / (crowns - 1)), R = .046, w = norm([s * .75, Math.cos(a), Math.sin(a)]), u = norm(cross(w, [0, .3, 1])), v = cross(w, u), S = .038, t = .82 + .34 * g(), o = [x, y + R * Math.cos(a), z + R * Math.sin(a)];
      const m = F.moved(ball, p => [0, 1, 2].map(e => o[e] + S * (w[e] * p[0] + u[e] * p[1] + v[e] * p[2]))); uvs(m); F.paint(m, () => ({ col: tone(rust, t), rough: .42 })); kinds(m, PART.thick, Math.round(255 * ((c * .37 + q * .29) % 1)), s > 0 ? 255 : 128); out.push(m);
    }
    // the spring from each of its ends to the disc: gold, in turns
    if (f) for (const s of [-1, 1]) { const n = 26, pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, e = smooth(0, .12, t) * smooth(1, .88, t); return [s * mix(TIP - .02, DISC, t), y + .034 * e * Math.cos(t * 3.5 * TAU), z + .034 * e * Math.sin(t * 3.5 * TAU)]; }), m = F.sweep(pts, { sides: 4, rows: 28, section: () => .0105, taper: 0 }); uvs(m); F.paint(m, () => ({ col: gold, rough: .30 })); kinds(m, PART.spring, s > 0 ? 255 : 0, p => (Math.abs(p[0]) - TIP) / (DISC - TIP)); out.push(m); }
  }
  // the thin threads, from both discs, between the thick ones
  for (const [y, z] of thins) if (shown(y, z - .02)) for (const s of [-1, 1]) { const f = shown(y, z + .10), x0 = .10 + .03 * g(), m = F.sweep([[s * DISC, y, z], [s * mix(DISC, x0, .5), y, z], [s * x0, y, z]], { sides: f ? 5 : 4, rows: f ? 14 : 3, taper: [0, .016], section: (u, a) => { const r = f ? .0155 * (1 + .26 * Math.cos(2 * (a + u * 17))) * (1 + 1.2 * smooth(.05, 0, u)) : .016; return [r * Math.cos(a), r * Math.sin(a)]; } }); uvs(m); F.paint(m, (p, N) => ({ col: tone(blend(steelD, steel, .5 + .5 * N[2]), f ? 1.1 : .6), rough: .36 })); kinds(m, PART.thin, s > 0 ? 255 : 0, 255); out.push(m); }
  // the discs, round, knobbed where a thread takes hold, and the next engines beyond them
  for (const s of [-1, 1]) {
    const prof = [[.02, .030], [.30, .034], [.56, .032], [RAD + .055, .026], [RAD + .078, 0], [RAD + .055, -.026], [.56, -.030], [.30, -.030], [.02, -.030]], d = F.loft({ rows: prof.length - 1, sides: 44, at: (t, a, j) => { const [q, h] = prof[j], y = q * Math.cos(a), z = q * Math.sin(a), k = .010 * Math.sin(y * 38) * Math.sin(z * 38) * (Math.abs(h) > .02 ? 1 : 0); return [s * (DISC + .03) + h + Math.sign(h) * k, y * (1 + .012 * Math.sin(9 * a)), z * (1 + .012 * Math.sin(9 * a))]; } });
    uvs(d); F.paint(d, p => ({ col: blend(ivory, lin('#b0926a'), .45 + .5 * n1(p[1] * 9, p[2] * 9, 3)), rough: .5 })); kinds(d, PART.disc, s > 0 ? 255 : 0, 255); out.push(d);
    for (const [y, z] of thins.concat(thick)) if (shown(y, z + .05)) { const w = F.sweep([[s * (DISC + .06), y, z], [s * 1.12, y, z]], { sides: 4, rows: 3, taper: 0, section: () => .016 }); uvs(w); F.paint(w, () => ({ col: tone(steelD, .9), rough: .4 })); kinds(w, PART.thin, s > 0 ? 255 : 0, 255); out.push(w); }
  }
  // turned a little out of the flat: one sees it is round
  const ay = .20, ax = .16, cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax), all = F.merge(out), t = F.moved(all, p => { const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy; return [x, p[1] * cx - z * sx + .04, p[1] * sx + z * cx - .46]; });
  t.kind = all.kind; return { all: inside(t), bowl: bowl('#5a2220', '#170a0a') };
}

// ===================================================== 4 the heart's cells ==
// as the scene `heart` shows them (seconds 184 to 190): short red cells on the slant that fork and join their neighbours, thin steps where one ends and the next begins, a kernel or two in each, dark green between them
function heart() {
  const line = (y, z) => [-1.3, -.62, .02, .64, 1.3].map((x, i) => [x, y - .115 * x + .022 * Math.sin(2.4 * i + 5 * y), z - .085 * Math.abs(x) ** 1.6]);
  // five strands (one letter each) and the arms by which a cell forks and holds on to the next strand's
  const S = { a: line(.78, -.05), b: line(.40, .00), c: line(.02, .02), d: line(-.37, .00), e: line(-.76, -.05) }, RAD = { a: .128, b: .140, c: .146, d: .138, e: .126 }, LC = .92, OFF = { a: .30, b: .78, c: .16, d: .60, e: .05 }, host = {};
  const arm = (k, i, x0, x1) => { const K = Object.keys(S), A = S[K[i]], B = S[K[i + 1]], at = (P, x) => { let j = 0; while (j + 2 < P.length && P[j + 1][0] < x) j++; const t = (x - P[j][0]) / (P[j + 1][0] - P[j][0]); return P[j].map((v, c) => mix(v, P[j + 1][c], t)); }, p = at(A, x0), q = at(B, x1), m = (a, b, t, up) => mad(a.map((v, c) => mix(v, b[c], t)), [0, 1, .4], up); return [k, K[i], [p, m(p, q, .30, .035), m(p, q, .70, -.035), q]]; };
  for (const [k, h, P] of [arm('p', 0, -.02, .50), arm('q', 1, -.78, -.28), arm('r', 2, .10, .58), arm('s', 3, -.50, .00), arm('t', 1, .62, 1.10)]) { S[k] = P; RAD[k] = .098; OFF[k] = 0; host[k] = h; }
  const segs = []; for (const k in S) { let s = 0; const P = S[k], w = i => RAD[k] * (1 + (host[k] ? 0 : .10) * Math.sin(2.7 * i + k.charCodeAt(0))); for (let i = 0; i + 1 < P.length; i++) { const l = len(sub(P[i + 1], P[i])); segs.push({ k, a: P[i], b: P[i + 1], r: w(i), r2: w(i + 1), s, l }); s += l; } }
  let m = F.surface(F.union(.062, ...segs.map(q => F.roundCone(q.a, q.b, q.r, q.r2))), { cell: .026 });
  // how far along its cell each point lies, in cells (a joint at every whole number): of the strand it belongs to; a branch goes on with its strand's own count and ends on a joint
  const near = (p, k) => { let o = null; for (const q of segs) { if (k && q.k !== k) continue; const d = sub(q.b, q.a), t = clamp(dot(sub(p, q.a), d) / dot(d, d)), w = sub(p, mad(q.a, d, t)), x = len(w) - mix(q.r, q.r2, t); if (!o || x < o[0]) o = [x, q, t, w]; } return o; };
  const sum = k => segs.filter(q => q.k === k).reduce((s, q) => s + q.l, 0), from = {}; for (const k in host) { const [, q, t] = near(S[k][0], host[k]); from[k] = (q.s + t * q.l + OFF[host[k]]) / LC; }
  const coord = (p, k) => { const [, q, t, w] = near(p, k), s = q.s + t * q.l, a = Math.atan2(w[1], w[2]) / TAU + .5; return [(host[k] ? from[k] + (Math.ceil(from[k] + .25) - from[k]) * s / sum(k) : (s + OFF[k]) / LC) / 4, a]; };
  m = F.decimate(m, 9400, p => (Math.hypot(p[0], p[1]) > 1.03 ? .01 : 1)); inside(m);
  // (every triangle belongs to one strand whole: a point on the border between two is there twice, or its stripes would be torn across from the one's count to the other's)
  { const n = m.pos.length / 3, own = Array.from({ length: n }, (_, i) => near(F.at(m.pos, i))[1].k), seen = new Map(), keep = [], uv = []; const at = (i, k) => { const id = i + k; let v = seen.get(id); if (v === undefined) { v = keep.length; seen.set(id, v); keep.push(i); uv.push(...coord(F.at(m.pos, i), k)); } return v; }, idx = [];
    for (let i = 0; i < m.idx.length; i += 3) { const t = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], c = [0, 1, 2].map(q => (m.pos[3 * t[0] + q] + m.pos[3 * t[1] + q] + m.pos[3 * t[2] + q]) / 3), k = t.every(v => own[v] === own[t[0]]) ? own[t[0]] : near(c)[1].k; for (const v of t) idx.push(at(v, k)); }
    const pos = new Float64Array(3 * keep.length), nrm = new Float32Array(3 * keep.length); keep.forEach((i, j) => { for (let q = 0; q < 3; q++) { pos[3 * j + q] = m.pos[3 * i + q]; nrm[3 * j + q] = m.nrm[3 * i + q]; } }); m = F.mesh(pos, idx, { nrm }); uvs(m, (p, i) => [uv[2 * i], uv[2 * i + 1]]); }
  F.paint(m, p => { const t = .5 * (1 + .10 * n1(p[0] * 2.4, p[1] * 5, p[2] * 5) - .10 * smooth(.2, .9, n2(p[0] * 3, p[1] * 9, p[2] * 9))); return { col: [t, t, t], rough: .42 }; });   // (tone alone: the material gives the two roses)
  // a kernel in the middle of a cell, seen through its skin (its nearness: kind's own number)
  const KERN = []; for (const k of ['a', 'b', 'c', 'd', 'e']) for (let j = 0; j < 4; j++) for (const o of (j + k.charCodeAt(0)) % 3 === 1 ? [.34, .62] : [.46]) { const s = (j + o) * LC - OFF[k]; for (const q of segs) if (q.k === k && s >= q.s && s < q.s + q.l) { const t = (s - q.s) / q.l; KERN.push([mix(q.a[0], q.b[0], t), mix(q.a[1], q.b[1], t) + .022]); } }
  kinds(m, PART.cell, p => clamp(1 - Math.min(...KERN.map(k => Math.hypot((p[0] - k[0]) / .092, (p[1] + .115 * (p[0] - k[0]) - k[1]) / .046))) / 2), 0);
  const out = [m];
  // two more strands behind, in the shade
  for (const [y, o] of [[.58, .4], [.20, .1], [-.18, .7], [-.58, .3]]) { const P = line(y, -.34), s = F.sweep(P, { sides: 12, rows: 16, section: () => .125, taper: 0, uv: true }), l = sum('a'); inside(s); const u = s.uv.slice(); uvs(s, (p, i) => [(u[2 * i + 1] * l + o) / LC / 4, u[2 * i]]); F.paint(s, () => ({ col: [.26, .26, .26], rough: .5 })); kinds(s, PART.cell, 0, 0); out.push(s); }
  for (const [P, r] of [[[[-1.2, -.02, .02], [-.62, -.05, .10], [.02, -.15, .13], [.40, -.17, .17], [.8, -.24, .10], [1.2, -.30, -.02]], .036], [[[-1.2, .52, -.10], [-.62, .43, .0], [-.10, .36, .06], [.35, .32, .10], [.8, .28, .06], [1.2, .20, -.08]], .028]]) { const v = F.sweep(P, { sides: 9, rows: 30, section: () => r, taper: 0 }); inside(v); uvs(v, p => [clamp(p[0] * .4 + .5), 0]); F.paint(v, () => ({ col: lin('#a8231d'), rough: .30 })); kinds(v, PART.vessel, 0, 0); out.push(v); }
  return { all: F.merge(out), bowl: bowl('#0f3f41', '#061617') };
}

// ========================================================= the second arm ==
// The arm set's own points and poses (data/arm.bin), a third of the triangles: which points stay, and the triangles between them. sets/arm.js, second
function second() {
  const { arrays: A, meta: M } = read('arm'), Q = M.parts, names = Object.keys(Q), NV = names.reduce((s, k) => s + Q[k].n, 0), sg = z => (z & 1 ? -((z + 1) >> 1) : z >> 1), two = (a, i, n) => sg(a[i] | (a[i + n] << 8)), pr = A.pred, tr = A.tri, nt = tr.length / 2, ids = new Uint32Array(nt), p3 = A.pos3, x = new Int32Array(3 * NV);
  for (let i = 0, hi = -1; i < nt; i++) { ids[i] = hi + 1 - two(tr, i, nt); if (ids[i] > hi) hi = ids[i]; }
  for (let i = 0; i < NV; i++) for (let c = 0; c < 3; c++) x[3 * i + c] = two(p3, c * NV + i, 3 * NV) + (i ? x[3 * (i - two(pr, i, 3 * NV)) + c] + x[3 * (i - two(pr, NV + i, 3 * NV)) + c] - x[3 * (i - two(pr, 2 * NV + i, 3 * NV)) + c] : 0);
  const goal = { muscle: 17000, skin: 9000, bone: 5600, apple: 1700, stand: 2300, nerve: 1500 }, tri = [], at = {}; let q = 0;
  for (const k of names) { const f = Array.from(ids.subarray(q, q + 3 * Q[k].tris)), b = Q[k].from_, n = Q[k].n; q += 3 * Q[k].tris; const m = F.mesh(Float64Array.from(x.subarray(3 * b, 3 * (b + n)), v => v * M.q), f.map(i => i - b)), o = F.decimate(m, goal[k], undefined, { paint: 0, minDot: .2 }); at[k] = [tri.length, 3 * F.tris(o)]; for (const i of o.idx) tri.push(b + o.map[i]); }
  // small: each point's number as the way from the one before, low bytes, then high bytes
  const n = tri.length, u = new Uint8Array(2 * n); for (let i = 0, v = 0; i < n; i++) { const d = (tri[i] - v + 131072) % 65536, z = d < 32768 ? 2 * d : 2 * (65536 - d) - 1; v = tri[i]; u[i] = z & 255; u[n + i] = z >> 8; } console.log(`the second arm: ${n / 3} triangles`); return { u, at };
}

// ======================================================= put into one file ==
const made = [nerveCell, fibre, gap, engine, heart].map((f, w) => { if (only >= 0 && w !== only) return null; const t = Date.now(), r = f(); if (w !== 2) inside(r.all); lit(r.all, { reach: w === 2 ? .18 : .30 }); r.all = front(r.all); const m = r.bowl ? F.merge([uvs(r.bowl), r.all]) : r.all; for (let i = 0; i < m.pos.length / 3; i++) m.kind[4 * i + 3] = w; r.mesh = m; console.log(`picture ${w}: ${F.tris(m)} triangles, ${((Date.now() - t) / 1000).toFixed(1)} s`); return r; });
const on = made.filter(Boolean), at = [0]; for (const r of made) at.push(at[at.length - 1] + (r ? F.tris(r.mesh) : 0));
const all = F.merge(on.map(r => r.mesh)); all.kinds = true; all.patched = true; all.thick.fill(1); all.tan = null;
const pic = made[2] && made[2].pic ? execFileSync('convert', ['-size', `${GAP.n}x${GAP.n}`, '-depth', '8', 'rgb:-', '-quality', '82', '-define', 'webp:method=6', 'webp:-'], { input: made[2].pic, maxBuffer: 1 << 28 }) : null;
const knobs = made[0] ? Float32Array.from(made[0].knobs.flat()) : new Float32Array(4);
const arm2 = second();
write('places', { meshes: { scenes: all }, arrays: { knobs: Int16Array.from(knobs, v => Math.round(v * 2e4)), arm2: arm2.u, bubbles: Int16Array.from(made[2] ? made[2].list.flat() : [0, 0, 0, 0], v => Math.round(v * 2e4)) }, images: pic ? { gap: pic } : {}, meta: { at, node: NODE, arm2: arm2.at, deep: DEEP, part: PART, way: [Math.cos(.20), Math.sin(.20) * Math.sin(.16), -Math.sin(.20) * Math.cos(.16)] } });
