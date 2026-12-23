// The park's one picture of leaves (`park.leaf`, 1024 x 512): what is too fine for triangles. Eight cells of 256: two sprays of
// horse chestnut hands, one of lime, one of white poplar; two of grass blades, one of clover; the last holds bark, a dense
// cover of leaves (for what is solid) and plain grey. Colours are shares of the vertex's own colour, 0.5 for "as it is".
// Painted here leaf by leaf, four times finer than it is kept; nothing is a photograph.
import { TAU, mix, smooth, rng, noise3, fbm } from '../../../../tools/forms/math.mjs';

export const LEAF = { w: 1024, h: 512, cell: 256 }, SS = 4;
// a cell's corners in 0..1: [u0, v0, u1, v1], a little inside, so that its neighbours do not bleed in far off
const cell = (i, j, w = 256, h = 256, dx = 0, dy = 0, m = 5) => [(i * 256 + dx + m) / 1024, (j * 256 + dy + m) / 512, (i * 256 + dx + w - m) / 1024, (j * 256 + dy + h - m) / 512];
export const UV = { chest: [cell(0, 0, 222, 218, 12, 0, 2), cell(1, 0, 230, 222, 4, 0, 2)], lime: [cell(2, 0)], poplar: [cell(3, 0)], grass: [cell(0, 1, 256, 256, 0, 0, 3), cell(1, 1, 256, 256, 0, 0, 3)], clover: [cell(2, 1)], bark: cell(3, 1, 128, 256), dense: cell(3, 1, 128, 128, 128, 0), plain: cell(3, 1, 128, 128, 128, 128, 24) };

const obov = u => { const w = Math.sin(Math.PI * u ** 1.75); return w ** 0.8 * (u > 0.93 ? smooth(1.0, 0.9, u) * 0.6 + 0.4 : 1); }, heart = u => Math.sin(Math.PI * Math.min(1, u ** 0.62 * 0.97 + 0.03)) ** 0.75;
function canvas(w, h) {
  const W = w * SS, H = h * SS, C = new Float32Array(3 * W * H), A = new Float32Array(W * H);
  const each = (x0, y0, x1, y1, f) => { for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, x1); x++) f(x, y, y * W + x); };
  // one leaf blade: from (x, y) towards ang, len long, wid wide (half), law(u) its half width; col its tone
  const leaf = (x, y, ang, len, wid, law, col, o = {}) => {
    x *= SS; y *= SS; len *= SS; wid *= SS; const c = Math.cos(ang), s = Math.sin(ang), cx = x + c * len / 2, cy = y + s * len / 2, r = Math.max(len / 2, wid) * 1.25 + 14 * SS / 4;
    // (its shadow on what lies under it: a little off, soft)
    const sh = o.shade === undefined ? 0.45 : o.shade, off = 3.2 * SS / 2; if (sh) each(cx - r, cy - r, cx + r + off, cy + r + off, (X, Y, i) => { if (!A[i]) return; const dx = X - x - off * 0.6, dy = Y - y - off, u = (dx * c + dy * s) / len, v = (-dx * s + dy * c) / wid; if (u <= 0 || u >= 1) return; const w = law(u) * 1.12, e = Math.abs(v) / w; if (e < 1.2) { const k = 1 - sh * smooth(1.2, 0.7, e); C[3 * i] *= k; C[3 * i + 1] *= k; C[3 * i + 2] *= k; } });
    const bend = o.bend || 0, side = o.side || 0;
    each(cx - r, cy - r, cx + r, cy + r, (X, Y, i) => {
      const dx = X - x, dy = Y - y, u = (dx * c + dy * s) / len; if (u <= 0 || u >= 1) return; const v = (-dx * s + dy * c) / wid - bend * u * u, w = law(u), e = v / w; if (Math.abs(e) >= 1) return;
      const rib = smooth(0.10, 0.03, Math.abs(v)) * smooth(1, 0.75, u) * 0.30, vein = 0.07 * Math.max(0, Math.sin((u * 9 - Math.abs(v) * 2.4) * TAU)) ** 4, k = (1 + (e > 0 ? 1 : -1) * (0.13 + side) * smooth(0, 0.3, Math.abs(e))) * (1 - 0.18 * Math.abs(e) ** 3) * (0.90 + 0.16 * u) + rib + vein, y1 = 1 + 0.10 * rib;
      C[3 * i] = col[0] * k * y1; C[3 * i + 1] = col[1] * k; C[3 * i + 2] = col[2] * k * (1 - 0.4 * rib); A[i] = 1;
    });
  };
  const line = (x0, y0, x1, y1, r, col) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L * 2); for (let k = 0; k <= n; k++) { const x = mix(x0, x1, k / n) * SS, y = mix(y0, y1, k / n) * SS, R = r * SS; each(x - R, y - R, x + R + 1, y + R + 1, (X, Y, i) => { if (Math.hypot(X - x, Y - y) > R) return; C.set(col, 3 * i); A[i] = 1; }); } };
  return { w, h, W, H, C, A, leaf, line, each };
}
const tone = (r, k = 1, v = 0.16) => { const b = k * (1 - v + 2 * v * r()), y = 0.10 * (r() - 0.5); return [0.50 * b * (1 + 2.2 * y), 0.50 * b * (1 + 0.6 * y), 0.50 * b * (1 - 1.5 * y)]; };

// ---- the cells ----
// horse chestnut: hands of seven leaflets hanging from their stalks, the lower ones over the upper
function chestnut(seed) {
  const g = canvas(256, 256), r = rng(seed), H = [];
  for (let k = 0; k < 13; k++) { const a = k * 2.39996 + r(), q = 92 * Math.sqrt((k + 0.4) / 13); H.push([128 + q * Math.cos(a) * 0.98, 104 + q * Math.sin(a) * 0.88, r()]); }
  H.sort((a, b) => a[1] - b[1] + 20 * (a[2] - b[2])); g.line(126, 6, 128, 120, 1.7, [0.30, 0.22, 0.14]); for (const [x, y] of H) g.line(127, Math.max(8, y - 40), x, y, 1.0, [0.42, 0.40, 0.22]);
  H.forEach(([x, y], k) => {
    const out = Math.atan2(y - 60, x - 128), down = mix(out, Math.PI / 2, 0.45) + 0.5 * (r() - 0.5), len = 49 * (0.80 + 0.35 * r()), dim = 0.80 + 0.30 * k / 13, sq = 0.75 + 0.25 * r();
    for (const [t, l] of [[-122, 0.52], [118, 0.55], [-80, 0.76], [78, 0.76], [-38, 0.95], [40, 0.95], [1, 1]]) { const a = down + (t * sq + 9 * (r() - 0.5)) * Math.PI / 180, L = len * l * (0.93 + 0.14 * r()); g.leaf(x, y, a, L, L * 0.205, obov, tone(r, dim, 0.13), { bend: 0.5 * (r() - 0.5), side: 0.08 * (r() - 0.5) }); }
  });
  return g;
}
// lime: many heart-shaped leaves; poplar: small ones, a third of them turned, showing the white felt of their undersides
function small(seed, n, len, law, wide, white) {
  const g = canvas(256, 256), r = rng(seed), H = []; for (let k = 0; k < n; k++) { const a = k * 2.39996 + 0.7 * r(), q = 112 * Math.sqrt((k + 0.4) / n); H.push([128 + q * Math.cos(a), 122 + q * Math.sin(a), r()]); } H.sort((a, b) => a[1] - b[1] + 40 * (a[2] - b[2]));
  for (let k = 0; k < 7; k++) { const a = 0.4 + k * 0.4; g.line(128, 10, 128 + 100 * Math.cos(a), 30 + 175 * Math.sin(a), 1.1, [0.32, 0.26, 0.15]); }
  H.forEach(([x, y], k) => { const w = r() < white, a = mix(Math.atan2(y - 70, x - 128), Math.PI / 2, 0.5) + 1.5 * (r() - 0.5), L = len * (0.75 + 0.5 * r()), t = tone(r, 0.80 + 0.32 * k / n); g.leaf(x - L * 0.5 * Math.cos(a), y - L * 0.5 * Math.sin(a), a, L, L * wide, law, w ? [t[0] * 1.62, t[1] * 1.34, t[2] * 1.9] : t, { bend: 0.4 * (r() - 0.5) }); });
  return g;
}
// grass: a wide, low, close clump, its blades fine, no two starting at one height (so it has no straight foot), dark between them at
// the root, light at the tips; a dry one here and there
function grass(seed, n = 84) {
  const g = canvas(256, 256), r = rng(seed);
  for (let k = 0; k < n; k++) {
    const q = k / n, side0 = 2 * (r() - 0.5), x0 = 128 + 96 * side0 * (0.4 + 0.6 * q), far = Math.abs(side0), y0 = 4 + 26 * r() * (1 - 0.6 * q) + 22 * far * far, h = 236 * (0.40 + 0.60 * r() ** 0.8) * (1 - 0.42 * far * far) * (1 - 0.18 * q), lean = 46 * (r() - 0.5) + 40 * side0, arc = 74 * (r() - 0.5) + 34 * side0, w0 = 2.0 + 1.9 * r(), dry = r() < 0.05, t = tone(r, 0.70 + 0.40 * q, 0.11), side = r() < 0.5 ? -1 : 1;
    for (let Y = 0; Y < h * SS; Y++) {
      const v = Y / (h * SS), y = g.H - 1 - Y - Math.round(y0 * SS), c = (x0 + lean * v + arc * v * v) * SS, w = w0 * SS * (0.5 + 0.5 * smooth(0, 0.2, v)) * (1 - v ** 2.6) + 0.3 * SS * (1 - v); if (y < 0) break;
      for (let X = Math.max(0, Math.floor(c - w)); X < Math.min(g.W, c + w); X++) { const e = (X - c) / w; if (Math.abs(e) > 1) continue; const i = y * g.W + X, s = (0.50 + 0.62 * v ** 0.7) * (1 + 0.17 * side * e) * (1 + 0.18 * smooth(0.25, 0.05, Math.abs(e))); const p = dry ? [1.5, 1.1, 0.8] : [1 + 0.26 * v ** 3, 1 + 0.08 * v ** 2, 1]; for (let j = 0; j < 3; j++) g.C[3 * i + j] = t[j] * s * p[j]; g.A[i] = 1; }
    }
  }
  return g;
}
// clover from above: three leaflets each with its pale chevron, and three round white heads
function clover(seed) {
  const g = canvas(256, 256), r = rng(seed), n = 34, P = []; for (let k = 0; k < n; k++) { const a = k * 2.39996 + r(), q = 98 * Math.sqrt((k + 0.5) / n) * (0.9 + 0.2 * r()); P.push([128 + q * Math.cos(a), 128 + q * Math.sin(a)]); } P.sort(() => 0); const law = u => Math.sin(Math.PI * u ** 1.5 * 0.985) ** 0.62;
  P.forEach(([x, y], k) => { const a0 = r() * TAU, L = 21 * (0.72 + 0.5 * r()), t = tone(r, 0.74 + 0.34 * k / n); for (let q = 0; q < 3; q++) { const a = a0 + q * TAU / 3 + 0.2 * (r() - 0.5); g.leaf(x, y, a, L, L * 0.47, law, t, { shade: 0.35 }); g.each((x - L) * SS, (y - L) * SS, (x + L) * SS, (y + L) * SS, (X, Y, i) => { const dx = X / SS - x, dy = Y / SS - y, u = (dx * Math.cos(a) + dy * Math.sin(a)) / L, v = (-dx * Math.sin(a) + dy * Math.cos(a)) / (L * 0.47); if (u < 0.2 || u > 0.9 || Math.abs(v) > law(u) * 0.9) return; const e = Math.abs(u - (0.62 - 0.28 * Math.abs(v))); const s = 0.42 * smooth(0.10, 0.03, e); for (let j = 0; j < 3; j++) g.C[3 * i + j] *= 1 + s; }); } });
  return g;
}
const bark = () => { const n = noise3(71); return (u, v) => { const x = u * 11 + 0.9 * n(u * 3, v * 4, 0.3), y = v * 8 + 0.6 * n(Math.floor(u * 11) * 1.7, v * 3, 5), p = Math.abs(((x % 1) + 1) % 1 - 0.5) * 2, long = smooth(0.62, 0.97, p + 0.30 * n(x * 1.1, y * 1.3, 4)), over = smooth(0.80, 0.98, Math.abs(((y + 0.37 * Math.floor(x)) % 1 + 1) % 1 - 0.5) * 2 + 0.25 * n(x * 2, y, 9)) * 0.55, crack = Math.max(long, over), plate = 0.55 + 0.22 * n(Math.floor(x) * 3.1, Math.floor(y) * 1.9, 7) + 0.20 * fbm(n, x * 3, y * 6, 9, 3), k = plate * (1 - 0.80 * crack) * (1 + 0.25 * smooth(0.4, 0.62, p) * (1 - crack)); return [k * 1.04, k, k * 0.94]; }; };
function dense(seed) {   // leaves all over, repeating at its rims well enough
  const g = canvas(128, 128), r = rng(seed); g.C.fill(0.22); g.A.fill(1);
  for (let k = 0; k < 150; k++) { const x = r() * 128, y = r() * 128, a = r() * TAU, L = 22 * (0.7 + 0.5 * r()), t = tone(r, 0.62 + 0.45 * k / 150, 0.2); for (const dx of [-128, 0, 128]) for (const dy of [-128, 0, 128]) if (x + dx > -30 && x + dx < 158 && y + dy > -30 && y + dy < 158) g.leaf(x + dx, y + dy, a, L, L * 0.27, obov, t); }
  return g;
}

// ---- together ----
let made = null;
// the picture as numbers: { w, h, C: linear shares, A: how much is covered }, each texel the mean of its sixteen
export function leafPicture() {
  if (made) return made; const { w, h } = LEAF, C = new Float32Array(3 * w * h).fill(0.45), A = new Float32Array(w * h);
  const down = (g, x0, y0) => { const mean = [0, 0, 0]; let all = 0; for (let i = 0; i < g.A.length; i++) if (g.A[i]) { all++; for (let c = 0; c < 3; c++) mean[c] += g.C[3 * i + c]; } for (let c = 0; c < 3; c++) mean[c] /= all || 1;
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const s = [0, 0, 0]; let n = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const k = (y * SS + j) * g.W + x * SS + i; if (g.A[k]) { n++; for (let c = 0; c < 3; c++) s[c] += g.C[3 * k + c]; } } const o = (y0 + y) * w + x0 + x; A[o] = n / (SS * SS); for (let c = 0; c < 3; c++) C[3 * o + c] = n ? s[c] / n : mean[c]; } };
  down(chestnut(5), 0, 0); down(chestnut(19), 256, 0); down(small(7, 62, 40, heart, 0.42, 0), 512, 0); down(small(23, 92, 31, heart, 0.43, 0.30), 768, 0); down(grass(3), 0, 256); down(grass(31, 62), 256, 256); down(clover(9), 512, 256);
  const b = bark(); for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) { const o = (256 + y) * w + 768 + x; C.set(b((x + 0.5) / 128, (y + 0.5) / 256), 3 * o); A[o] = 1; }
  down(dense(13), 896, 256); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const o = (384 + y) * w + 896 + x; C.fill(0.5, 3 * o, 3 * o + 3); A[o] = 1; }
  // each cell's colours brought to a mean of a half, so a colour given to a vertex is the colour seen
  for (const [k, list] of Object.entries(UV)) for (const c of Array.isArray(list[0]) ? list : [list]) { const s = [0, 0, 0]; let n = 0; const X0 = Math.floor(c[0] * w) - 6, X1 = Math.ceil(c[2] * w) + 6, Y0 = Math.floor(c[1] * h) - 6, Y1 = Math.ceil(c[3] * h) + 6, inside = f => { for (let y = Math.max(0, Y0); y < Math.min(h, Y1); y++) for (let x = Math.max(0, X0); x < Math.min(w, X1); x++) f(y * w + x); }; if (k === 'plain') continue; for (let y = Math.floor(c[1] * h); y < c[3] * h; y++) for (let x = Math.floor(c[0] * w); x < c[2] * w; x++) { const o = y * w + x; for (let q = 0; q < 3; q++) s[q] += C[3 * o + q] * A[o]; n += A[o]; } const m = s.map(v => 0.5 / (v / n)); void inside; for (let y = Math.floor(c[1] * h) - 5; y < c[3] * h + 5; y++) for (let x = Math.floor(c[0] * w) - 5; x < c[2] * w + 5; x++) if (x >= 0 && y >= 0 && x < w && y < h) { const o = y * w + x; for (let q = 0; q < 3; q++) C[3 * o + q] *= m[q]; } }
  return (made = { w, h, C, A });
}
// how much of a ray the picture stops at (u, v), nearest texel: for the shadows on the ground
export const covers = (u, v) => { const p = leafPicture(); return p.A[Math.min(p.h - 1, Math.floor(v * p.h)) * p.w + Math.min(p.w - 1, Math.floor(u * p.w))]; };
