// The skin of the liver cell we enter (S7), one piece from the moment it stands among its neighbours until its window has gone
// past you: a cushion like theirs, in whose top a round window opens. No corner has a place of its own here: each says which way from the
// window's middle it lies and which part of the skin it is, and sets/cell.js (CELL_WIN) puts it there for how far the window is open:
//   pos.xz   where its ray from the middle meets the cell's outline
//   pos.y    the skin (part 0): how far from the window's rim (0) to the outline (1); the wall (1): how deep under the outline's
//            edge it goes, um, and under 6.2 outwards, a foot under the gap to the neighbours; the lip (2): how high over the rim's height, um; the wall from inside and a floor (3): as the wall
//   normal   the outline's own at that place, level; the lip's: across the rim, up, 0
//   uv.x     how fast the outline comes nearer on that ray (the cosine between it and the outline's normal); uv.y the lip: how far
//            behind the rim, um over 8; the floor's middle: 1
// All in millionths of a metre from the focus over 12.5, as everything of the cell. What is illustrative: src/notes/S7.md
import { mix, clamp, norm, rng } from '../../../../tools/forms/math.mjs';
import { OWN, NUC } from './cell-place.mjs';

export const MID = [NUC[0], NUC[2]], UM = 1 / 12.5;
const { hypot, cos, sin, PI, abs, max } = Math;
const cut = a => { const u = [cos(a), sin(a)]; let r = 0; for (let i = 0, j = OWN.length - 1; i < OWN.length; j = i++) { const A = OWN[j], B = OWN[i], e = [B[0] - A[0], B[1] - A[1]], w = [A[0] - MID[0], A[1] - MID[1]], q = u[0] * e[1] - u[1] * e[0]; if (abs(q) < 1e-9) continue; const t = (w[0] * e[1] - w[1] * e[0]) / q, s = (w[0] * u[1] - w[1] * u[0]) / q; if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) r = max(r, t); } return r; };
// the lip in section: [behind the rim, over it, its normal (across, up), colour, light]: the skin rolls over, a groove, the inner
// sheet of the membrane, the cell's own felt under it, and back into the dark
const C = { top: '#a35450', cool: '#8a4a55', lip: '#d39a8c', groove: '#5a2430', in: '#c98a86', felt: '#4d3a48', dark: '#1a2630', foot: '#3c0f18', knob: '#748e8c', knob2: '#a8745c', knob3: '#8c7496' };
export const LIP = [
  [0.42, 0.10, -0.12, 0.99, 'lip', 1], [0.13, -0.02, -0.68, 0.73, 'lip', 1], [0.00, -0.30, -1.00, 0.00, 'lip', 0.95], [0.08, -0.54, -0.80, -0.60, 'top', 0.7],
  [0.24, -0.62, -0.95, 0.10, 'groove', 0.45], [0.24, -0.70, -0.95, 0.10, 'groove', 0.45],
  [0.11, -0.80, -0.76, 0.65, 'in', 0.85], [0.05, -0.97, -1.00, 0.00, 'in', 0.85], [0.14, -1.14, -0.80, -0.60, 'in', 0.6],
  [0.40, -1.22, -0.72, -0.69, 'felt', 0.5], [0.95, -1.46, -0.45, -0.89, 'felt', 0.35], [2.4, -1.85, -0.30, -0.95, 'dark', 0.22],
];
const BACK = [[9, 1], [9, 0], [1.5, 0]];   // (behind the lip, dark: a floor from the middle, 1, out, then the wall from inside, um under the outline's edge: nobody looks out under the cell)
const SKIN = [0, 0.06, 0.16, 0.30, 0.46, 0.62, 0.75, 0.85, 0.92, 0.97, 1], WALL = [0, 1.4, 4.4, 8.8];
export function shell(F, sides = 104) {
  // directions: closer together at the outline's corners
  const N = 720, E = Array.from({ length: N }, (_, i) => { const a = 2 * PI * i / N, r = cut(a); return [MID[0] + r * cos(a), MID[1] + r * sin(a), a, r]; }), W = [0];
  const flat = i => { const a = E[(i + N - 14) % N], b = E[(i + 14) % N], l = hypot(b[0] - a[0], b[1] - a[1]); let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; return n; };
  for (let i = 0; i < N; i++) { const a = E[i], b = E[(i + 1) % N], p = flat(i), q = flat((i + 1) % N), t = abs(p[0] * q[1] - p[1] * q[0]); W.push(W[i] + hypot(b[0] - a[0], b[1] - a[1]) * 0.6 + 6 * t + 6 * 2 * PI / N); }
  const A = []; for (let k = 0; k < sides; k++) { const s = W[N] * k / sides; let i = 0; while (i < N - 1 && W[i + 1] < s) i++; A.push(i); }
  const pos = [], nrm = [], idx = [], how = [], put = (p, y, n, h) => { pos.push(p[0] * UM, y * UM, p[1] * UM); nrm.push(...norm(n)); how.push(h); };
  const rows = []; BACK.forEach(b => rows.push({ back: b })); LIP.slice().reverse().forEach((l, j) => rows.push({ lip: l })); SKIN.forEach(f => rows.push({ f })); WALL.slice(1).forEach(y => rows.push({ y }));
  rows.forEach(r => A.forEach(i => { const e = E[i], n = flat(i), near = clamp(cos(e[2]) * n[0] + sin(e[2]) * n[1], 0.3, 1); if (r.back) put(e, r.back[0], [-n[0] * 0.6, 0.8, -n[1] * 0.6], { part: 3, u: near, v: r.back[1], col: 'dark', ao: 0.2 }); else if (r.lip) put(e, r.lip[1], [r.lip[2], r.lip[3], 0], { part: 2, u: near, v: r.lip[0] / 8, col: r.lip[4], ao: r.lip[5] }); else if (r.f !== undefined) put(e, r.f / UM, [n[0], 0, n[1]], { part: 0, u: near, v: 0, col: 'top', ao: 1 }); else put(e, r.y, [n[0], 0.1, n[1]], { part: 1, u: near, v: 0, col: r.y > 6.2 ? 'foot' : 'top', ao: mix(0.8, 0.45, clamp(r.y / 6.2)) }); }));
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < sides; i++) { const a = j * sides + i, b = j * sides + (i + 1) % sides, c = a + sides, d = b + sides; idx.push(a, b, d, a, d, c); }
  // the proteins that sit in it: small knobs on the roll and on the inner sheet, in twos and threes, each the lip's own surface pushed out (behind, over, as in LIP)
  { const rnd = rng(733); for (let q = 0; q < 64; q++) { const a0 = 2 * PI * ((q >> 1) + 0.35 * rnd() + 0.22 * (q & 1)) / 32, inner = rnd() < 0.3, [b0, o0, nb, no] = inner ? [0.07, -0.93, -1, 0.1] : [[0.42, 0.10, -0.12, 0.99], [0.13, -0.02, -0.68, 0.73], [0.03, -0.16, -0.9, 0.4]][Math.floor(3 * rnd())], s = 0.15 + 0.10 * rnd(), col = ['knob', 'knob2', 'knob3'][Math.floor(3 * rnd())], at = pos.length / 3;
    for (let k = 0; k < 13; k++) { const ring = k ? 1 + (k > 6) : 0, w = (k + 0.5 * ring) * PI / 3, out = [1.0, 0.72, -0.1][ring] * s, wide = [0, 0.75, 1.05][ring] * s, along = cos(w) * wide, up = sin(w) * wide, a = a0 + along / 11, r = cut(a), dir = [cos(a), sin(a)], b = b0 + nb * out + no * up, o = o0 + no * out - nb * up;
      put([MID[0] + r * dir[0], MID[1] + r * dir[1]], o, [ring ? mix(nb, no * sin(w), 0.5) : nb, ring ? mix(no, -nb * sin(w), 0.5) : no, 0], { part: 2, u: 0.9, v: max(0, b) / 8, col, ao: [1, 0.9, 0.6][ring] }); }
    const turn = (x, y, z) => idx.push(at + x, at + y, at + z); for (let k = 0; k < 6; k++) { const n = (k + 1) % 6; turn(0, 1 + k, 1 + n); turn(1 + k, 7 + k, 7 + n); turn(1 + k, 7 + n, 1 + n); } } }
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}), n = how.length; m.nrm = new Float32Array(nrm); m.uv = new Float32Array(2 * n); how.forEach((h, i) => { m.uv[2 * i] = h.u; m.uv[2 * i + 1] = h.v; });
  F.paint(m, (p, q, i) => ({ col: F.lin(C[how[i].col]), rough: how[i].part === 2 ? 0.66 : 0.58, wet: how[i].part === 1 ? 0.06 : how[i].part === 2 ? 0.03 : 0.08, part: how[i].part, move: 0, grain: 5, strength: 0 }));
  m.ao = Float32Array.from(how, h => h.ao); m.sun = Float32Array.from(how, h => (h.ao < 0.8 ? h.ao : 1)); m.thick = Float32Array.from(how, h => (h.part ? 0.6 : 0.9)); m.thickMax = 1; return m;
}
