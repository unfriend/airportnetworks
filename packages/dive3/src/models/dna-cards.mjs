// The DNA of "All the way in 3", fifth part: its two pictures, both of the carved thing itself (dna-carve.mjs), for what stands too far off to
// be carved: the thread from the side, and the bead from 64 sides. Each is one picture with four numbers a point, not a colour: r, g which
// way the skin looks (to the right, up; 0.5: at you), b how light it is, its own colour and how open it lies in one (cream at 1, the
// body's clay about the middle, the dark between two strands low: sets/chromatin.js, DNA_TONE), alpha how much of the point is covered. The light
// is put on in the story, as on the carved ones. Linear numbers; the file's colour pictures are read as sRGB, so they are written so.
import { add, mul, mad, dot, norm, clamp, lin } from '../../../../tools/forms/math.mjs';
import { RISE } from './dna-way.mjs';
import { ribbon, letters, rowsOf, straight, CREAM } from './dna-carve.mjs';
import { HUB, AX, EX, EY } from './dna-bead.mjs';

// ---- the thread's own picture, for a band that faces you: the carved thread itself seen from the side, two turns of it (21 letters) from
// bottom to top, CORD_W to each side of its axis. Its numbers are the bead's pictures': r how far the skin leans to the
// side, g along, b its colour with how open it lies, alpha. At its lowest row the wide groove looks at you; seen from one side further round it is
// the same picture further up: that is what a screw does, and how the band is always in step with the carved one
export const CORD_W = 1.2, CORD = [96, 288];
export function cordPicture(F) {
  const at = straight(0), R = (i, n, s) => ribbon(F, at, i, rowsOf(-12, 33, n), s), m = F.merge([R(0, 4, 14), R(1, 4, 14), ...letters(F, at, Array.from({ length: 44 }, (_, k) => k - 11), 1)]); F.light(m, { reach: 1.2, rays: 96, thick: 1 });
  const B = F.bvh([m]), L = B.last, [w, h] = CORD, S = 3, sum = new Float32Array(4 * w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0; const s = [0, 0, 0], o = 4 * (y * w + x);
    for (let q = 0; q < S * S; q++) {
      const a = ((x + (q % S + 0.5) / S) / w * 2 - 1) * CORD_W, z = (y + (Math.floor(q / S) + 0.5) / S) / h * 21 * RISE, t = B.ray(3, -a, z, -1, 0, 0, 6, false); if (!(t < 6)) continue;
      const V = [0, 1, 2].map(k => m.idx[3 * L.f + k]), w3 = [1 - L.u - L.v, L.u, L.v], N = norm([0, 1, 2].map(k => V.reduce((z, c, j) => z + m.nrm[3 * c + k] * w3[j], 0))), ao = V.reduce((z, c, j) => z + m.ao[c] * w3[j], 0), c = V.reduce((z, c, j) => z + m.col[3 * c] * w3[j], 0), kind = m.kind[4 * V[0]];
      n++; s[0] -= N[1]; s[1] += N[2]; s[2] += kind === 0 ? toned(0, ao, 0.86 + 0.14 * clamp(c / CREAM[0])) : 1.5 * toned(kind, ao);   // (what lies between the strands is never darker than half, or the thread is black and white from afar)
    }
    sum[o] = n ? 0.5 + 0.5 * s[0] / n : 0.5; sum[o + 1] = n ? 0.5 + 0.5 * s[1] / n : 0.5; sum[o + 2] = n ? s[2] / n : -1; sum[o + 3] = n / (S * S);
  }
  // (a pinhole between two letters is closed with what stands to its left and right, or the room would show through it once a turn)
  for (let y = 0; y < h; y++) {
    const on = [...Array(w).keys()].filter(x => sum[4 * (y * w + x) + 3] > 0.95);
    for (let k = 1; k < on.length; k++) for (let x = on[k - 1] + 1; x < on[k]; x++) { const t = (x - on[k - 1]) / (on[k] - on[k - 1]); for (let c = 0; c < 4; c++) sum[4 * (y * w + x) + c] = (1 - t) * sum[4 * (y * w + on[k - 1]) + c] + t * sum[4 * (y * w + on[k]) + c]; }
  }
  return { col: spread(F, sum, w, h), q: 0.92 };
}
// ---- the bead as a picture from every side ----------------------------------------------------------------------------------------
// Turned by half a turn about its front (EX) the bead is the same again, so half of all directions are enough: 10 x 10 of them, laid out as
// a square (an octahedron's upper half pressed flat). A picture's sides: the frame (EX, EY, AX) carried to its direction the shortest way
export const SIDES = 10, HALF_W = 5.9, PX = 112;
export const lookOf = (i, j) => { const u = 2 * i / (SIDES - 1) - 1, v = 2 * j / (SIDES - 1) - 1, x = (u - v) / 2, y = (u + v) / 2; return norm([x, y, Math.max(0, 1 - Math.abs(x) - Math.abs(y))]); };
export const sidesOf = d => { const k = 1 / (1 + d[2]); return [[1 - d[0] * d[0] * k, -d[0] * d[1] * k, -d[0]], [-d[0] * d[1] * k, 1 - d[1] * d[1] * k, -d[1]]]; };
export const toned = (kind, ao, tone = 1) => (kind === 0 ? Math.max(0.55, tone * (0.34 + 0.66 * ao)) : kind < 3 ? 0.48 * (0.5 + 0.5 * ao) : tone * (0.3 + 0.7 * ao));
const world = v => add(add(mul(EX, v[0]), mul(EY, v[1])), mul(AX, v[2]));
export function cards(F, bead) {
  const B = F.bvh([bead]), L = B.last, N = SIDES, W = N * PX, S = 2, sum = new Float32Array(4 * W * W), I = bead.idx, lum = lin('#a5766c')[0];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const d = lookOf(i, j), [r, u] = sidesOf(d), D = world(d), R = world(r), U = world(u);
    for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) {
      const o = 4 * ((j * PX + y) * W + i * PX + x); let n = 0; const s = [0, 0, 0];
      for (let q = 0; q < S * S; q++) {
        const a = ((x + (q % S + 0.5) / S) / PX * 2 - 1) * HALF_W, b = ((y + (Math.floor(q / S) + 0.5) / S) / PX * 2 - 1) * HALF_W, p = mad(add(HUB, add(mul(R, a), mul(U, b))), D, 9), t = B.ray(p[0], p[1], p[2], -D[0], -D[1], -D[2], 18, false); if (!(t < 18)) continue;
        const V = [0, 1, 2].map(k => I[3 * L.f + k]), W3 = [1 - L.u - L.v, L.u, L.v], M = norm([0, 1, 2].map(k => V.reduce((z, e, w) => z + bead.nrm[3 * e + k] * W3[w], 0))), ao = V.reduce((z, e, w) => z + bead.ao[e] * W3[w], 0), kind = bead.kind[4 * V[0]], c = V.reduce((z, e, w) => z + bead.col[3 * e] * W3[w], 0);
        n++; s[0] += dot(M, R); s[1] += dot(M, U); s[2] += toned(kind, ao, kind === 0 ? 0.86 + 0.14 * clamp(c / CREAM[0]) : kind > 2 ? 0.62 * clamp(c / lum, 0.5, 1.2) : 1);
      }
      sum[o] = n ? 0.5 + 0.5 * s[0] / n : 0.5; sum[o + 1] = n ? 0.5 + 0.5 * s[1] / n : 0.5; sum[o + 2] = n ? s[2] / n : -1; sum[o + 3] = n / (S * S);
    }
  }
  return spread(F, sum, W, W, PX);
}
// (what stands beside an edge gets that edge's own values, so that no pale or dark line comes in where the picture is read small; cell: pictures side by side never run into each other)
export function spread(F, sum, w, h, cell = 0) {
  let had = Uint8Array.from({ length: w * h }, (_, i) => (sum[4 * i + 3] > 0 ? 1 : 0)); const same = (a, b) => !cell || Math.floor(a / cell) === Math.floor(b / cell);
  for (let round = 0; round < 14; round++) { const now = had.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (had[i]) continue; const s = [0, 0, 0]; let n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let u = x + a, v = y + b; if (!cell) v = (v + h) % h; if (u < 0 || v < 0 || u >= w || v >= h || !same(u, x) || !same(v, y) || !had[v * w + u]) continue; n++; for (let k = 0; k < 3; k++) s[k] += sum[4 * (v * w + u) + k]; } if (n) { for (let k = 0; k < 3; k++) sum[4 * i + k] = s[k] / n; now[i] = 1; } } had = now; }
  for (let i = 0; i < w * h; i++) if (!had[i]) { sum[4 * i] = sum[4 * i + 1] = 0.5; sum[4 * i + 2] = 0.5; }
  return F.image(w, h, (u, v, x, y) => { const o = 4 * (y * w + x); return [sum[o], sum[o + 1], sum[o + 2], sum[o + 3]]; });
}
