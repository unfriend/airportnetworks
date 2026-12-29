// The sprays the trees near the seat are made of (grove.mjs), drawn here: small leaves in loose tufts, none larger than a hand once they hang in a crown, where the giver's picture has ten leaves of half
// a metre on a card. Our own drawing, no photograph. The places in the picture are the giver's (packages/dive3/src/models/park-leaf.mjs), whose bark is taken over as it is.
import { leafPicture } from '../../../dive3/src/models/park-leaf.mjs';
const C = 256, S = 4;
const rng = k => () => { k = (k * 1664525 + 1013904223) % 4294967296; return k / 4294967296; };
// a leaf along its middle line, 0 to 1: half its width; 0 a chestnut's finger (five to a hand), 1 lime, 2 poplar
const WIDE = [q => .19 * Math.sin(Math.PI * Math.pow(q, 1.5)), q => .40 * Math.sin(Math.PI * Math.pow(q, .62)), q => .33 * Math.sin(Math.PI * Math.pow(q, .7))];
function spray(kind, leaf, n, tufts, box, seed) {
  const [bx, by, bw, bh] = box, W = bw * S, H = bh * S, r = rng(seed), L = new Float32Array(W * H * 3), A = new Uint8Array(W * H), T = [];
  for (let i = 0; i < tufts; i++) { const a = 2.4 * i + r(), q = i ? .15 + .185 * Math.sqrt(i / tufts) + .05 * r() : 0; T.push([.5 + q * Math.cos(a), .5 + q * Math.sin(a), .10 + .055 * r(), i / tufts]); }
  T.sort((a, b) => a[3] * .5 + a[1] - b[3] * .5 - b[1]);
  const blade = (x, y, a, l, c) => { const ca = Math.cos(a), sa = Math.sin(a), x0 = Math.max(0, Math.floor(Math.min(x, x + ca * l) - l * .45)), x1 = Math.min(W - 1, Math.ceil(Math.max(x, x + ca * l) + l * .45)), y0 = Math.max(0, Math.floor(Math.min(y, y + sa * l) - l * .45)), y1 = Math.min(H - 1, Math.ceil(Math.max(y, y + sa * l) + l * .45));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const q = ((i - x) * ca + (j - y) * sa) / l; if (q <= 0 || q >= 1) continue; const w = ((j - y) * ca - (i - x) * sa) / l; if (Math.abs(w) > WIDE[kind](q)) continue; const o = j * W + i, f = w > 0 ? 1.10 : .90; A[o] = 1; for (let k = 0; k < 3; k++) L[3 * o + k] = c[k] * f; } };
  for (const [tx, ty, tr, z] of T) for (let k = 0; k < n; k++) { const h = k / n, a = 6.283 * r(), q = Math.sqrt(r()) * tr * (1.3 - .3 * h), x = tx + q * Math.cos(a), y = ty + .88 * q * Math.sin(a), up = .5 - .5 * q * Math.sin(a) / tr, t = (.14 + .52 * h) * (.55 + .75 * up) * (.72 + .56 * z) * (.82 + .4 * r()), m = .08 * (2 * r() - 1) + .06 * (up - .5), c = [t * (1 + m), t, t * (1 - 1.2 * m)], b = .35 * a + 1.57 + 2.2 * (r() - .5), l = leaf * W * (.75 + .4 * r());
    for (const f of kind ? [0] : [-1.35, -.68, 0, .68, 1.35]) blade(x * W, y * H, b + f, l * (kind ? 1 : 1 - .16 * Math.abs(f)), c.map(v => v * (.92 + .16 * r()))); }
  // (down to a quarter, with the mean the giver's sprays have, so that a crown keeps its colour)
  const c = new Float32Array(bw * bh * 3), al = new Float32Array(bw * bh); let s = 0, w = 0; for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const o = j * bw + i; let m = 0; for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const p = (j * S + b) * W + i * S + a; if (A[p]) { m++; for (let k = 0; k < 3; k++) c[3 * o + k] += L[3 * p + k]; } } if (m) for (let k = 0; k < 3; k++) c[3 * o + k] /= m; al[o] = m / S / S * Math.min(1, i / 5, (bw - 1 - i) / 5, j / 5, (bh - 1 - j) / 5); s += c[3 * o + 1] * al[o]; w += al[o]; }
  const g = .507 * w / s; console.log(`  spray ${kind}: covers ${(w / bw / bh).toFixed(2)}`); return { bx, by, bw, bh, c: c.map(v => Math.min(1, v * g)), al };
}
export function sprays() {
  const P = leafPicture(), w = P.w, O = { w, h: P.h, C: new Float32Array(3 * w * P.h).fill(.507), A: new Float32Array(w * P.h) };
  for (let y = C; y < 2 * C; y++) for (let x = 3 * C; x < 3 * C + C / 2; x++) { const o = y * w + x; O.A[o] = 1; for (let k = 0; k < 3; k++) O.C[3 * o + k] = P.C[3 * o + k]; }
  for (const q of [spray(0, .080, 34, 11, [12, 0, 222, 218], 11), spray(0, .080, 34, 11, [C + 4, 0, 230, 222], 23), spray(1, .056, 92, 12, [2 * C, 0, C, C], 37), spray(2, .052, 100, 12, [3 * C, 0, C, C], 41)]) for (let j = 0; j < q.bh; j++) for (let i = 0; i < q.bw; i++) { const o = (q.by + j) * w + q.bx + i, p = j * q.bw + i; O.A[o] = q.al[p]; if (q.al[p] > .02) for (let k = 0; k < 3; k++) O.C[3 * o + k] = q.c[3 * p + k]; }
  return O;
}
