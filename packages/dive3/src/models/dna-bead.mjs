// The DNA of "All the way in 3", third part: the bead, a nucleosome. Its shape is measured (PDB 1KX5, Davey and others 2002,
// reduced in dna-shapes.mjs): eight histones as one carved body with a crease wherever two of them meet, 138 letters of the
// thread round it, 1.65 turns to the left, ten short tails. Places in the crystal's own frame, nanometres from its middle.
// The two beads beside the bare stretch are that body itself with the thread carved round it (`hero`). The others near you are
// a net laid on the body, and the thread round it is a band that faces you, as every other thread there (`RING`).
// Further off a bead is a picture: `cards`, seen from 64 sides.
import { SHAPES } from './dna-shapes.mjs';
import { ribbon, letters, rowsOf } from './dna-carve.mjs';
import { RIGHT, D, home, phase, letter } from './dna-way.mjs';
import { TAU, add, sub, mul, mad, dot, cross, len, dist, norm, mix, clamp, smooth, lin, quatRot, quatInv } from '../../../../tools/forms/math.mjs';

export const ON = 138, S0 = RIGHT.s0;
const rq = quatInv(RIGHT.q);
// the thread's frame on the bead, letter k of it (0 where it comes on, ON where it leaves)
export const wound = k => { const s = S0 + k, f = D.path(s); return { p: home(RIGHT, f.p), T: quatRot(rq, f.T), N: quatRot(rq, f.N), B: quatRot(rq, f.B), w: phase(s) }; };
export const AX = (() => { const a = norm(D.crystal.axis); return a; })();
export const HUB = (() => { const l = [...Array(91)].map((_, i) => wound(ON * i / 90).p); return mul(l.reduce(add), 1 / l.length); })();
const flat_ = v => mad(v, AX, -dot(v, AX));
// (the side where the thread comes on and leaves: the bead's front)
export const EX = norm(flat_(sub(mul(add(wound(0).p, wound(ON).p), 0.5), HUB))), EY = cross(AX, EX);
export const HISTONE = { H3: lin('#a5726a'), H4: lin('#946b6f'), H2A: lin('#b88b74'), H2B: lin('#a97f68') };   // muted, warm: rose clay, the outer pairs a little nearer sand

// The thread round the body as nine numbers, for sets/chromatin.js, which bends one band a bead with them: it runs so nearly round a circle,
// evenly down and evenly turning, that a plain screw lies within 0.25 nm of it. In the frame EX, EY, AX from HUB: the circle's middle (2) and
// radius, from which angle to which (letters HELD to ON - HELD: the links bring the ends), the height at angle 0 and what an angle adds, how far
// round from straight outwards the wide groove looks at angle 0, and what an angle adds; then how far off it is (nm, radians)
export const HELD = 6, RING = (() => {
  const K = Array.from({ length: ON - 2 * HELD + 1 }, (_, i) => HELD + i), P = K.map(k => { const f = wound(k), d = sub(f.p, HUB); return { f, x: dot(d, EX), y: dot(d, EY), h: dot(d, AX) }; });
  let A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0]; for (const p of P) { const v = [p.x, p.y, 1], z = p.x * p.x + p.y * p.y; v.forEach((a, i) => { b[i] += a * z; v.forEach((c, j) => { A[i][j] += a * c; }); }); }
  const D3 = m => dot(m[0], cross(m[1], m[2])), [u, v, w] = [0, 1, 2].map(c => D3(A.map((r, i) => r.map((q, j) => (j === c ? b[i] : q)))) / D3(A)), cx = u / 2, cy = v / 2, R = Math.sqrt(w + cx * cx + cy * cy);
  const on = (q, was) => { let o = q; while (was !== null && o < was) o += TAU; return o; }; let a = null, g = null; for (const p of P) { a = p.a = on(Math.atan2(p.y - cy, p.x - cx), a); const n = add(mul(EX, Math.cos(p.a)), mul(EY, Math.sin(p.a))), o = norm(mad(n, p.f.T, -dot(n, p.f.T))), t = cross(p.f.T, o), e = add(mul(p.f.N, Math.cos(p.f.w)), mul(p.f.B, Math.sin(p.f.w))); g = p.g = on(Math.atan2(dot(e, t), dot(e, o)), g); }
  const line = (x, y) => { const n = P.length, mx = P.reduce((s, p) => s + p[x], 0) / n, my = P.reduce((s, p) => s + p[y], 0) / n, k = P.reduce((s, p) => s + (p[x] - mx) * (p[y] - my), 0) / P.reduce((s, p) => s + (p[x] - mx) ** 2, 0); return [my - k * mx, k]; }, H = line('a', 'h'), G = line('a', 'g');
  return [cx, cy, R, P[0].a, P[P.length - 1].a, ...H, ...G, Math.max(...P.map(p => Math.hypot(Math.hypot(p.x - cx, p.y - cy) - R, H[0] + H[1] * p.a - p.h))), Math.max(...P.map(p => Math.abs(G[0] + G[1] * p.a - p.g)))];
})();

// ---- the eight proteins, as points: two or three a residue
export const proteins = () => SHAPES.histones.flatMap((h, j) => Array.from({ length: h.p.length / 4 }, (_, i) => ({ p: h.p.slice(4 * i, 4 * i + 3), r: 0.27 * h.p[4 * i + 3], j })));
// the body: all eight in one skin, soft and broad, held in a rounded disc 7 nm wide and 5.6 tall; no wider than the thread leaves room for, and the thread lies in it as in a bed:
// what it takes up is cut out, so the two touch all the way round. Between two proteins the skin is a little darker
export function core(F, tris, cell = 0.2) {
  const A = proteins(), out = p => { const d = sub(p, HUB); return len(flat_(d)); }, T = Array.from({ length: ON + 9 }, (_, i) => wound(i - 4).p);
  const near = p => { let b = 1e9; for (const t of T) { const d = (t[0] - p[0]) ** 2 + (t[1] - p[1]) ** 2 + (t[2] - p[2]) ** 2; if (d < b) b = d; } return Math.sqrt(b); };
  const fill = F.custom((x, y, z) => { const p = [x, y, z], a = out(p) - 2.1, b = Math.abs(dot(sub(p, HUB), AX)) - 1.1; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 0.7; }, HUB, 5.5);
  const all = F.diff(0.12, F.inter(0.5, F.union(0.3, ...[0, 1, 2, 3, 4, 5, 6, 7].map(j => F.atoms(A.filter(a => a.j === j).map(({ p, r }) => ({ p, r })), { sigma: 0.55, iso: 2.4 })), fill), F.custom((x, y, z) => { const p = [x, y, z], h = Math.abs(dot(sub(p, HUB), AX)); return 2.9 * (((out(p) / 3.6) ** 2.5 + (h / 2.8) ** 2.5) ** 0.4 - 1); }, HUB, 5.5)), F.custom((x, y, z) => near([x, y, z]) - BED, HUB, 7, undefined, 1.6));
  const m = F.decimate(F.surface(all, { cell, lip: 4 }), tris);
  const G = new Map(), key = p => p.map(v => Math.floor(v / 1.6)).join(); for (const a of A) { const k = key(a.p), l = G.get(k); if (l) l.push(a); else G.set(k, [a]); }
  const who = p => { const s = new Float64Array(8), c = p.map(v => Math.floor(v / 1.6)); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const a of G.get([c[0] + x, c[1] + y, c[2] + z].join()) || []) s[a.j] += Math.exp(-(dist(a.p, p) ** 2) / 0.8); return s; };
  return F.paint(m, p => { const s = who(p), all = s.reduce((a, b) => a + b, 0) || 1, col = [0, 0, 0]; let a = 0, b = 0; s.forEach((v, j) => { const c = HISTONE[SHAPES.histones[j].kind], k = v / all * (j > 3 ? 1.05 : 0.95); for (let e = 0; e < 3; e++) col[e] += c[e] * k; if (v > a) { b = a; a = v; } else if (v > b) b = v; }); return { col: mul(all > 1 ? HISTONE.H3 : col, mix(0.66, 1, smooth(0, 0.6, (a - b) / (a + b || 1)))), rough: 0.85, wet: 0, part: 3, grain: 7, strength: 0 }; });
}
const BED = 1.02;   // (how far from the thread's own middle the body's bed lies, nm)
// ---- the ten tails: soft curves, thick where they leave the body and thin at the end. Where a tail begins is the crystal's; from there
// it comes out between the rounds of the thread, turns, and lies along them
export function tails(F, sides, rows) {
  return SHAPES.tails.map((t, i) => {
    const a = t.p.slice(0, 3), n = t.p.length / 3, m = t.p.slice(3 * Math.floor(0.45 * n), 3 * Math.floor(0.45 * n) + 3), off = norm(sub(a, HUB)), way = norm(sub(m, a)), side = norm(cross(off, i & 1 ? AX : mul(AX, -1))), along = norm(add(mad(way, off, -dot(way, off)), mul(side, 0.9))), up = norm(cross(off, along)), long = 3 + 1.3 * ((i * 7) % 5) / 4;
    const Q = Array.from({ length: 17 }, (_, k) => { const u = k / 16, w = 1.9 * u, r = long / 1.9; return add(add(a, mul(off, -0.7 + r * Math.sin(Math.min(w, 1.57)) * 0.62 - 0.35 * u * u)), add(mul(along, r * (1 - Math.cos(w)) * 0.95), mul(up, 0.42 * Math.sin(4.4 * u + i) * u))); });
    return F.paint(F.sweep(Q, { sides, rows, section: u => 0.17 + 0.36 * (1 - u) ** 1.3, taper: [0, 0.16] }), () => ({ col: mul(HISTONE[t.kind], 1.02), rough: 0.85, wet: 0, part: 4, grain: 7, strength: 0 }));
  });
}
// ---- the thread round it, carved. per: rings a letter, sides, lv the letters' own level
// (cut: that many letters shorter at both ends: in a picture the links bring them, chromatin.js)
export const coil = (F, per, sides, lv, cut = 0) => [...[0, 1].map(i => ribbon(F, wound, i, rowsOf(cut - 0.6, ON + 0.6 - cut, per), sides, { even: per < 2 })), ...letters(F, wound, Array.from({ length: ON - 2 * cut }, (_, k) => cut + k + 0.5), lv, k => letter(Math.floor(S0 + k)))];
export const shaded = (F, m, reach = 2.6, rays = 96, with_ = []) => F.light(m, { reach, rays, thick: 1, ...(with_.length ? { bvh: F.bvh([m, ...with_]) } : {}) });

// ---- the body as a net ------------------------------------------------------------------------------------------------------
// A place on it: a round the bead (0..1 from the front), v from the middle of its upper face over the rim to the middle of the
// lower one (0..1). The shape it is laid from: a flat drum with rounded rims
const RF = 1.5, HF = 0.9, RR = 1.8, TURNED = RR * Math.PI / 2, WALL = 2 * HF, ALL = 2 * RF + 2 * TURNED + WALL;
function drum(a, v) {
  const x = v * ALL, w = a * TAU, e = add(mul(EX, Math.cos(w)), mul(EY, Math.sin(w))); let r, h, t;
  if (x < RF) { r = x; h = HF; t = 0; } else if (x < RF + TURNED) { r = RF; h = HF; t = (x - RF) / RR; } else if (x < RF + TURNED + WALL) { r = RF; h = HF - (x - RF - TURNED); t = Math.PI / 2; } else if (x < ALL - RF) { r = RF; h = -HF; t = Math.PI / 2 + (x - RF - TURNED - WALL) / RR; } else { r = ALL - x; h = -HF; t = Math.PI; }
  return { p: add(HUB, add(mul(e, r), mul(AX, h))), n: norm(add(mul(e, Math.sin(t)), mul(AX, Math.cos(t)))) };
}
// NETS: squares round it and from face to face; VS: where its rings stand (the rim twice: it is what is seen between two rounds of the thread)
export const NETS = [[20, 8], [14, 6]], VS = { 8: [0, .15, .27, .38, .5, .62, .73, .85, 1], 6: [0, .22, .37, .5, .63, .78, 1] };
export function net(F, body, cols, rows) {
  const B = F.bvh([body]), L = B.last, V = VS[rows], pos = [], nrm = [], col = [], ao = [], idx = [], w = cols + 1, ray = (a, v) => { const d = drum(a, v), o = mad(d.p, d.n, 5), t = B.ray(o[0], o[1], o[2], -d.n[0], -d.n[1], -d.n[2], 8, false); if (!(t < 8)) return { t: 5, p: d.p, n: d.n, c: HISTONE.H3, o: 0.5 }; const I = [0, 1, 2].map(k => body.idx[3 * L.f + k]), W3 = [1 - L.u - L.v, L.u, L.v], mix_ = (A, n) => Array.from({ length: n }, (_, k) => I.reduce((s, e, j) => s + A[n * e + k] * W3[j], 0)); return { t, p: mad(o, d.n, -t), n: norm(mix_(body.nrm, 3)), c: mix_(body.col, 3), o: mix_(body.ao, 1)[0] }; };
  // (each corner stands for the skin round it: nine rays, not one, its height too, or one that meets a lobe's top would stand out as a spike)
  const soft = (a, v) => { const q = []; for (const x of [-0.3, 0, 0.3]) for (const y of [-0.3, 0, 0.3]) q.push(ray((a + x / cols + 1) % 1, clamp(v + y / rows, 0.001, 0.999))); const m = (k, n) => mul(q.reduce((s, e) => add(s, n ? e[k] : [e[k], 0, 0]), [0, 0, 0]), 1 / 9); const e = drum(a, v), t = q.reduce((s, h) => s + h.t, 0) / 9; return { p: mad(e.p, e.n, 5 - t), n: norm(m('n', 1)), c: m('c', 1), o: m('o', 0)[0] }; };
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const pole = j === 0 || j === rows, h = soft(pole ? 0 : (i % cols) / cols, pole ? (j ? 0.999 : 0.001) : V[j]); pos.push(...h.p); nrm.push(...h.n); col.push(...h.c); ao.push(h.o); }
  const at = k => pos.slice(3 * k, 3 * k + 3), mid = Math.floor(rows / 2) * w, turn = dot(cross(sub(at(mid + 1), at(mid)), sub(at(mid + w), at(mid))), sub(at(mid), HUB)) < 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const o = j * w + i, q = [o, o + 1, o + w, o + w + 1], out = (a, b, c) => idx.push(...(turn ? [a, c, b] : [a, b, c])); if (j) out(q[0], q[1], q[2]); if (j < rows - 1) out(q[1], q[3], q[2]); }
  const m = F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }); F.paint(m, () => ({ rough: 0.85, wet: 0, part: 3, grain: 7, strength: 0 })); m.col.set(col); m.ao.set(ao); m.sun.fill(1); m.thick.fill(1); return m;
}
