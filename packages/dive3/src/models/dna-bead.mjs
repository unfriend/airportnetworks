// The DNA of "All the way in 3", third part: the bead, a nucleosome. Its shape is measured (PDB 1KX5, Davey and others 2002,
// reduced in dna-shapes.mjs): eight histones as one carved body with a crease wherever two of them meet, 138 letters of the
// thread round it, 1.65 turns to the left, ten short tails. Places in the crystal's own frame, nanometres from its middle.
// Near you the bead is that body itself (`hero`). Everywhere else it is a net laid on it, 32 x 16 squares down to 7 x 3,
// and what the net is too coarse for is in one picture all its levels share: `skin` lays both.
import { SHAPES } from './dna-shapes.mjs';
import { cordR, ribbon, inner, letters, rowsOf, CREAM } from './dna-carve.mjs';
import { RIGHT, D, home, phase, letter } from './dna-way.mjs';
import { TAU, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, lin, noise3, fbm, quatRot, quatInv, onb } from '../../../../tools/forms/math.mjs';

export const ON = 138, S0 = RIGHT.s0;
const rq = quatInv(RIGHT.q);
// the thread's frame on the bead, letter k of it (0 where it comes on, ON where it leaves)
export const wound = k => { const s = S0 + k, f = D.path(s); return { p: home(RIGHT, f.p), T: quatRot(rq, f.T), N: quatRot(rq, f.N), B: quatRot(rq, f.B), w: phase(s) }; };
export const AX = (() => { const a = norm(D.crystal.axis); return a; })();
export const HUB = (() => { const l = [...Array(91)].map((_, i) => wound(ON * i / 90).p); return mul(l.reduce(add), 1 / l.length); })();
const flat_ = v => mad(v, AX, -dot(v, AX));
// (the side where the thread comes on and leaves: the bead's front)
export const EX = norm(flat_(sub(mul(add(wound(0).p, wound(ON).p), 0.5), HUB))), EY = cross(AX, EX);
export const HISTONE = { H3: lin('#ab7c73'), H4: lin('#a0746c'), H2A: lin('#b89178'), H2B: lin('#ad8874') };   // muted, warm: rose clay the inner pair, sand the outer

// ---- the eight proteins. As points: two or three a residue; `odd` 1, 2 .. another bead of the same make, its points pushed about
const wander = seed => { const n = [0, 1, 2].map(i => noise3(seed * 31 + i)); return p => n.map(f => f(p[0] * 0.42 + 5, p[1] * 0.42, p[2] * 0.42)); };
export function proteins(odd = 0) {
  const w = wander(odd + 3), o = []; SHAPES.histones.forEach((h, j) => { const c = [0, 0, 0], n = h.p.length / 4; for (let i = 0; i < h.p.length; i += 4) for (let k = 0; k < 3; k++) c[k] += h.p[i + k] / n;
    const g = odd ? 1 + 0.12 * Math.sin(odd * 2.1 + j * 1.7) : 1; for (let i = 0; i < h.p.length; i += 4) { let p = h.p.slice(i, i + 3); if (odd) { p = mad(c, sub(p, c), g); const d = w(p); p = [0, 1, 2].map(k => p[k] + 0.42 * d[k]); } o.push({ p, r: 0.27 * h.p[i + 3], j, kind: h.kind }); } }); return o;
}
// the body: all eight in one skin, knobbly by the residue; where two of them meet the skin runs down into a crease
export function core(F, tris, odd = 0, cell = 0.17) {
  const A = proteins(odd), solid = F.atoms(A.map(({ p, r }) => ({ p, r })), { sigma: 0.3, iso: 1.3 });
  let m = F.surface(solid, { cell, lip: 4 });
  const G = new Map(), key = p => p.map(v => Math.floor(v / 1.2)).join(); for (const a of A) { const k = key(a.p), l = G.get(k); if (l) l.push(a); else G.set(k, [a]); }
  const who = p => { const s = new Float64Array(8), c = p.map(v => Math.floor(v / 1.2)); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const a of G.get([c[0] + x, c[1] + y, c[2] + z].join()) || []) s[a.j] += Math.exp(-(dist(a.p, p) ** 2) / 0.35); let a = 0, b = -1; for (let i = 1; i < 8; i++) if (s[i] > s[a]) { b = a; a = i; } else if (b < 0 || s[i] > s[b]) b = i; const t = s[a] + s[b] || 1; return [a, clamp((s[a] - s[b]) / t)]; };
  const n = m.pos.length / 3, own = new Uint8Array(n), edge = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], [a, e] = who(p); own[i] = a; edge[i] = e; const d = 0.3 * Math.exp(-((e / 0.34) ** 2)); for (let k = 0; k < 3; k++) m.pos[3 * i + k] -= m.nrm[3 * i + k] * d; }
  m = F.normals(m) || m; m = F.decimate(m, tris); const quiver = noise3(5 + odd);
  return F.paint(m, p => { const [a, e] = who(p), c = HISTONE[SHAPES.histones[a].kind], v = (0.93 + 0.14 * (0.5 + 0.5 * fbm(quiver, 0.8 * p[0], 0.8 * p[1], 0.8 * p[2], 3))) * mix(0.62, 1, smooth(0, 0.4, e)) * (a > 3 ? 1.05 : 0.95); return { col: mul(c, v), rough: 0.8, wet: 0, part: 3, grain: 7, strength: 3 }; });
}
// another bead of the same make: the same body, its lobes pushed about, no two the same way (0.5 nm at most)
export const strayed = (F, m, odd) => { if (!odd) return m; const w = wander(odd + 3); return F.moved(m, p => { const d = w(p); return [0, 1, 2].map(k => p[k] + 0.6 * d[k]); }); };
// ---- the ten tails: thick where they leave the body, thin at the end, none further out than 7.4 nm
const evened = (P, n) => { let q = P; for (let i = 0; i < n; i++) q = q.map((p, j) => (j && j < q.length - 1 ? mul(add(add(q[j - 1], mul(p, 2)), q[j + 1]), 0.25) : p)); return q; };
export function tails(F, sides, step, odd = 0) {
  return SHAPES.tails.map((t, i) => {
    let P = []; for (let j = 0; j < t.p.length; j += 3) P.push(t.p.slice(j, j + 3));
    P = P.slice(0, Math.max(5, Math.round(P.length * (0.62 - 0.12 * ((i + odd) % 3))))).map(p => { const d = sub(p, HUB), z = dot(d, AX), r = flat_(d), l = len(r) || 1, R = l > 5.2 ? 5.2 + 2.2 * (1 - Math.exp(-(l - 5.2) / 2.2)) : l; return add(HUB, add(mul(r, R / l), mul(AX, clamp(z, -3.6, 3.6)))); });
    P.unshift(mad(P[0], norm(sub(HUB, P[0])), 1)); const Q = evened(evened(P, 6).flatMap((p, j, q) => (j ? [mix3(q[j - 1], p, 0.5), p] : [p])), 5), L = Q.slice(1).reduce((l, p, k) => l + dist(p, Q[k]), 0);
    return F.paint(F.sweep(Q, { sides, rows: Math.max(3, Math.round(L / step)), section: u => 0.22 + 0.24 * (1 - u) ** 2, taper: [0, 0.24] }), () => ({ col: mul(HISTONE[t.kind], 0.95), rough: 0.8, wet: 0, part: 4, grain: 7, strength: 3 }));
  });
}
// ---- the thread round it. per: rows a letter, sides, lv the letters' own level
export const coil = (F, per, sides, lv, seq) => [ribbon(F, wound, 0, rowsOf(-0.6, ON + 0.6, per), sides), ribbon(F, wound, 1, rowsOf(-0.6, ON + 0.6, per), sides), ...letters(F, wound, Array.from({ length: ON }, (_, k) => k + 0.5), lv, seq || (k => letter(Math.floor(S0 + k))))];
// the same without its letters, for the pictures
export const cordOf = (F, per, sides) => [ribbon(F, wound, 0, rowsOf(-0.6, ON + 0.6, per), sides), ribbon(F, wound, 1, rowsOf(-0.6, ON + 0.6, per), sides), inner(F, wound, rowsOf(-0.6, ON + 0.6, per / 2), 8)];
// what the bead itself grows out of when it takes over from its picture: the thread out of a round cord, the tails out of the body
export function grown(m) {
  const A = Array.from({ length: 4 * ON + 9 }, (_, j) => wound(j / 4 - 1)), n = m.pos.length / 3; m.from = Float64Array.from(m.pos); m.fromN = Float32Array.from(m.nrm);
  for (let i = 0; i < n; i++) {
    const kind = m.kind[4 * i], p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]; if (kind === 4) { m.from.set(add(HUB, mul(sub(p, HUB), 0.5)), 3 * i); continue; } if (kind > 2) continue;
    let a = A[0], b = 1e9; for (const f of A) { const d = (f.p[0] - p[0]) ** 2 + (f.p[1] - p[1]) ** 2 + (f.p[2] - p[2]) ** 2; if (d < b) { b = d; a = f; } }
    const d = sub(p, a.p), z = dot(d, a.T), r = mad(d, a.T, -z), l = len(r) || 1, e = mul(r, 1 / l); m.from.set(add(mad(a.p, a.T, z), mul(e, cordR(kind, l))), 3 * i); if (kind === 0) m.fromN.set(dot(e, [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]]) < 0 ? mul(e, -1) : e, 3 * i);
  } return m;
}
export const shaded = (F, m, reach = 2.6, rays = 96) => F.light(m, { reach, rays, thick: 2 });

// ---- the net ----------------------------------------------------------------------------------------------------------------
// A place on it: a round the bead (0..1 from the front), v from the middle of its upper face over the rim to the middle of the
// lower one (0..1). The shape it is laid from: a flat drum with rounded rims
const RF = 3.3, HF = 1.25, RR = 1.5, FACE = RF, TURNED = RR * Math.PI / 2, WALL = 2 * HF, ALL = 2 * FACE + 2 * TURNED + WALL;
function drum(a, v) {
  const x = v * ALL, w = a * TAU, e = add(mul(EX, Math.cos(w)), mul(EY, Math.sin(w))); let r, h, t;
  if (x < FACE) { r = x; h = HF; t = 0; } else if (x < FACE + TURNED) { r = RF; h = HF; t = (x - FACE) / RR; } else if (x < FACE + TURNED + WALL) { r = RF; h = HF - (x - FACE - TURNED); t = Math.PI / 2; } else if (x < ALL - FACE) { r = RF; h = -HF; t = Math.PI / 2 + (x - FACE - TURNED - WALL) / RR; } else { r = ALL - x; h = -HF; t = Math.PI; }
  // (the faces' normals lean outwards a little, so that a coarse net is lit as a round body is)
  const n = norm(add(mul(e, Math.sin(t)), mul(AX, Math.cos(t)))); return { p: add(HUB, add(mul(e, r), mul(AX, h))), n, t: cross(AX, e), e };
}
// where the net meets the bead: along its normal from outside, or where nothing stands there (never on a whole bead) the drum
export function lay(F, bead) {
  const B = F.bvh([bead]), L = B.last;
  return (a, v) => { const d = drum(a, v), o = mad(d.p, d.n, 7), t = B.ray(o[0], o[1], o[2], -d.n[0], -d.n[1], -d.n[2], 8.6, false); return { d, h: t < 8.6 ? { t, f: L.f, u: L.u, v: L.v } : null }; };
}
// what the net is laid on: the body, evened out, and the thread as a plain round cord
export function hull(F, odd = 0) {
  const A = proteins(odd), body = F.surface(F.atoms(A.map(({ p, r }) => ({ p, r })), { sigma: 0.62, iso: 2.1 }), { cell: 0.3, lip: 4 });
  const cord = F.loft({ rows: rowsOf(-0.6, ON + 0.6, 0.5).map(k => (k + 0.6) / (ON + 1.2)), sides: 12, at: (t, w) => { const f = wound(t * (ON + 1.2) - 0.6); return mad(mad(f.p, f.N, 1.0 * Math.cos(w)), f.B, 1.0 * Math.sin(w)); }, caps: [1, 1] });
  F.paint(body, () => ({ col: [1, 1, 1], rough: 1, wet: 0, part: 3, grain: 7, strength: 0 })); F.paint(cord, () => ({ col: [1, 1, 1], rough: 1, wet: 0, part: 0, grain: 7, strength: 0 })); return F.merge([body, cord]);
}
export const NETS = [[22, 10], [14, 7], [8, 5], [6, 3]];
const VS = { 10: [0, .15, .255, .34, .42, .5, .58, .66, .745, .85, 1], 7: [0, .165, .29, .42, .58, .71, .835, 1], 5: [0, .22, .4, .6, .78, 1], 3: [0, .29, .71, 1] };
export function net(F, at, cols, rows, fat = 1) {
  const V = VS[rows], pos = [], nrm = [], tan = [], uv = [], idx = [], ao = [], w = cols + 1;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const pole = j === 0 || j === rows, a = pole ? (i + 0.5) / cols : i / cols, { d, h } = at(pole ? 0 : a % 1, V[j]); let p = h ? mad(d.p, d.n, 7 - h.t) : d.p; if (pole) { const q = [0, 0.25, 0.5, 0.75].map(b => { const { d: e, h: g } = at(b, j ? 0.985 : 0.015); return dot(sub(mad(e.p, e.n, g ? 7 - g.t : 0), HUB), AX); }); p = mad(HUB, AX, q.reduce((s, x) => s + x) / 4); }
    if (fat !== 1) { const r = flat_(sub(p, HUB)); p = add(p, mul(r, fat - 1)); }
    pos.push(...p); nrm.push(...d.n); const e = drum(a, V[j]); tan.push(...e.t); uv.push(Math.min(1, a), V[j]); ao.push(1);
  }
  const way = (a, b, c) => { const P = k => pos.slice(3 * k, 3 * k + 3), g = cross(sub(P(b), P(a)), sub(P(c), P(a))); return dot(g, nrm.slice(3 * a, 3 * a + 3)); }, mid = Math.floor(rows / 2) * w, turn = way(mid, mid + 1, mid + w) < 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const o = j * w + i, q = [o, o + 1, o + w, o + w + 1], out = (a, b, c) => idx.push(...(turn ? [a, c, b] : [a, b, c])); if (j) out(q[0], q[1], q[2]); if (j < rows - 1) out(q[1], q[3], q[2]); }
  const m = F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }); m.tan = Float32Array.from(tan); m.uv = Float32Array.from(uv); m.cols = cols; m.rows = rows; m.V = V; m.paramU = uv.slice();
  F.paint(m, () => ({ col: [1, 1, 1], rough: 0.8, wet: 0, part: 0, grain: 7, strength: 3 })); m.ao.fill(1); m.sun.fill(1); m.thick.fill(1); return m;
}
// a finer net's corners where they lie on the coarser one: the place on the same square of it
export function netFrom(fine, coarse) {
  const n = fine.pos.length / 3, w = coarse.cols + 1; fine.from = new Float64Array(3 * n); fine.fromN = Float32Array.from(fine.nrm); const P = (i, j) => { const o = 3 * (j * w + Math.min(coarse.cols, Math.max(0, i))); return [coarse.pos[o], coarse.pos[o + 1], coarse.pos[o + 2]]; };
  for (let q = 0; q < n; q++) { if (fine.lone && fine.lone[q]) continue; const a = clamp(fine.uv[2 * q]), v = fine.uv[2 * q + 1]; let j = 0; while (j < coarse.rows - 1 && coarse.V[j + 1] < v) j++; const t = (v - coarse.V[j]) / (coarse.V[j + 1] - coarse.V[j]), x = a * coarse.cols, i = Math.min(coarse.cols - 1, Math.floor(x)), s = x - i;
    const A = P(i, j), B = P(i + 1, j), C = P(i, j + 1), E = P(i + 1, j + 1); fine.from.set(s + t <= 1 ? add(A, add(mul(sub(B, A), s), mul(sub(C, A), t))) : add(E, add(mul(sub(C, E), 1 - s), mul(sub(B, E), 1 - t))), 3 * q); }
  return fine;
}
// the picture: for every point of the net what stands there on the bead: its colour; and in the other one r, g its normal against the
// drum's own (along the round, and along v), b how open it lies (the thread, which stands out, never as dark as the body beside it)
export const openly = (kind, ao) => (kind < 3 ? 0.25 + 0.75 * ao : ao);
export function skin(F, bead, w, h, turned = false) {
  const at = lay(F, bead), nrm = new Uint8Array(4 * w * h), col = new Float32Array(3 * w * h), I = bead.idx, S = 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let N = [0, 0], o = 0, c = [0, 0, 0], n = 0;
    for (let q = 0; q < S * S; q++) {
      const a = (x + (q % S + 0.5) / S) / w, v0 = clamp((y + (Math.floor(q / S) + 0.5) / S) / h, 0.004, 0.996), { d, h: g } = at(a, turned ? 1 - v0 : v0); n++;
      if (!g) { o += 0.5; c = add(c, HISTONE.H3); continue; }
      const V = [0, 1, 2].map(k => I[3 * g.f + k]), W3 = [1 - g.u - g.v, g.u, g.v];
      const M = norm([0, 1, 2].map(k => V.reduce((z, e, j) => z + bead.nrm[3 * e + k] * W3[j], 0))), B = cross(d.n, d.t); N = [N[0] + dot(M, d.t), N[1] + dot(M, B)]; const ao = V.reduce((z, e, j) => z + bead.ao[e] * W3[j], 0);
      o += openly(bead.kind[4 * V[0]], ao); const C = [0, 1, 2].map(k => V.reduce((z, e, j) => z + bead.col[3 * e + k] * W3[j], 0));
      c = add(c, C);
    }
    const k = 4 * (y * w + x); nrm[k] = Math.round(127.5 + 127.5 * clamp(N[0] / n, -1, 1)); nrm[k + 1] = Math.round(127.5 + 127.5 * clamp(N[1] / n, -1, 1)); nrm[k + 2] = Math.round(255 * clamp(o / n)); nrm[k + 3] = 255; for (let e = 0; e < 3; e++) col[3 * (y * w + x) + e] = c[e] / n;
  }
  return { nrm: { w, h, data: nrm }, col };
}
void CREAM; void onb;
