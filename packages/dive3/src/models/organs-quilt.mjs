// The cut face of the belly's wall as a picture (organs.wall, and its slopes organs.wallcut.nrm): skin, fat in lobules of many sizes, a
// pale sheath, three sheets of muscle, the lowest rib's two cut ends lying in them (a thin rim of dense bone, red spongy marrow, the fibres closing round it), and at the foot the diaphragm or the lining.
// Across: once round the opening, even along the way (bearing(t)); down: the layers, each its share of the height (SHARE).
// A picture and no cushions of triangles: it is evened out by the card itself when it is far, so no thin line ever sparkles.
import { SHARE, LONG, bearing, layers, ribBy, ribAt, COL, clamp, mix, smooth, bell, noise3, mix3, fbm, mul, over } from './organs-base.mjs';

const n1 = noise3(501), n2 = noise3(503), n3 = noise3(505), hash = (i, j, s) => { const x = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x); };
const mod = (a, n) => ((a % n) + n) % n;
// strewn cells of w x h mm, `wide` of them round: [how near the seam with the next one, mm; the cell's own chance; one more; 1 in the middle; how far from
// its middle, in cells].
// some: how much their sizes differ (a cell's weight pushes its seams out)
function cells(a, y, w, h, s, o = {}) {
  const wide = Math.round(LONG / w), W = LONG / wide, u = a / W + (o.lean || 0) * y / W, v = y / h, i0 = Math.floor(u), j0 = Math.floor(v), jit = o.jit === undefined ? 0.9 : o.jit, some = o.some || 0; let d0 = 1e9, d1 = 1e9, c = null, e = null;
  for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) { const k = mod(i, wide), x = (i + 0.5 + jit * (hash(k, j, s) - 0.5) - u) * W, z = (j + 0.5 + jit * (hash(k, j, s + 3) - 0.5) + (k % 2) * 0.5 * (o.brick || 0) - v) * h, q = Math.hypot(x / w, z / h) - some * (hash(k, j, s + 5) - 0.5); if (q < d0) { d1 = d0; e = c; d0 = q; c = [k, j, x, z]; } else if (q < d1) { d1 = q; e = [k, j, x, z]; } }
  const m = Math.min(w, h); return [(d1 - d0) * m * 0.5, hash(c[0], c[1], s + 7), hash(c[0], c[1], s + 9), clamp(1 - d0 * 1.2), d0];
}
// what a place shows: a mm round, layer k at t of its thickness T (y: mm down in it), its bearing b -> [colour, height mm, wetness, hollow 0..1]
const vary = (c, v) => mul(c, 1 + v);
export function cut(a, b, k, t, T) {
  const y = t * T, ca = Math.cos(a / LONG * 2 * Math.PI), sa = Math.sin(a / LONG * 2 * Math.PI), N = (n, s, z) => n(ca * LONG / 6.2832 / s, sa * LONG / 6.2832 / s, z), slow = 0.5 + 0.5 * N(n1, 17, y / 17);
  if (k === 0) { const d = smooth(0.25, 0.9, y), g = N(n2, 1.1, y / 0.9); return [vary(mix3(COL.cutSkin, COL.derm, d), 0.06 * g + 0.05 * (slow - 0.5)), 0.05 * g, 0.16, 1 - 0.16 * smooth(0.8, 1, t)]; }
  if (k === 1) {   // fat: soft round lobules like packed drops, in lobes, no two of a size; the valleys between them only a little darker than they are
    const wa = 1.5 * N(n1, 7, y / 7 + 9), wy = 1.3 * N(n2, 7, y / 7 + 3), sa = 0.42 * N(n3, 1.5, y / 1.5), sy = 0.42 * N(n1, 1.5, y / 1.5 + 5), L = cells(a + wa + sa, y + wy + sy, 9.6, 7.8, 11, { some: 0.45 }), l = cells(a + 0.5 * wa + 1.3 * sa, y + 0.5 * wy + 1.3 * sy, 3.3, 2.9, 23, { some: 0.5, jit: 0.86 });
    const round = d => Math.max(0, 1 - Math.max(0, d + 0.12) ** 2 * 1.75), p = round(l[4]), P = round(L[4] * 0.92), low = 1 - Math.exp(-l[0] / 0.30), deep = 1 - Math.exp(-L[0] / 0.55);
    const q = mix3(COL.fat, COL.fatPale, clamp(0.05 + 0.5 * l[1] + 0.35 * (L[1] - 0.5) + 0.40 * smooth(0.3, 0.8, slow)));
    return [mix3(mix3(q, COL.fatDeep, 0.30 * (1 - low) + 0.12 * (1 - p)), COL.veil, 0.55 * (1 - deep)), 0.55 * p + 0.62 * P + 0.16 * low, 0.15, mix(0.88, 1, low) * mix(0.82, 1, deep)];
  }
  if (k === 2) { const f = N(n2, 0.8, y / 6); return [vary(mix3(COL.sheath, COL.sheet, 0.5 + 0.4 * f), -0.05 * Math.abs(t - 0.5)), 0.25 * Math.sin(Math.PI * t), 0.34, mix(0.8, 1, Math.sin(Math.PI * t))]; }
  if (k < 6) {   // muscle: outer and inner sheets cut across (round bundles), the middle one along (long ones)
    const along = k === 4, edge = smooth(0, 0.5, y) * smooth(0, 0.5, T - y), big = along ? cells(a + 2.5 * N(n1, 9, y / 4), y + 0.8 * N(n2, 12, 1.5), 34, 1.55, 40, { some: 0.35, brick: 1 }) : cells(a, y, 6.4, 3.4, 40 + k, { some: 0.35, lean: k === 3 ? 0.55 : -0.4 });
    const l = along ? cells(a, y + 0.8 * N(n2, 12, 1.5), 9, 0.52, 60, { some: 0.3 }) : cells(a + 0.3 * N(n3, 1.3, y / 1.3), y, 1.75, 1.15, 50 + k, { some: 0.45, lean: k === 3 ? 0.55 : -0.4 });
    const e = big[0], f = l[0], line = bell(e / (along ? 0.16 : 0.22)) * 0.26 + bell(f / 0.09) * 0.08, tone = [0, 0, 0, 0.0, 0.10, -0.14][k];
    const c = vary(mix3(mix3(COL.muscleDeep, COL.muscle, 0.55 + 0.45 * big[1]), COL.muscleLight, 0.22 * l[1] + 0.20 * slow), tone + 0.05 * (l[2] - 0.5));
    // (a thin pale sheet between two of them)
    const thin = Math.min(0.34, 0.07 * T), sheet = Math.max(k > 3 ? bell(y / thin) : 0, k < 5 ? bell((T - y) / thin) : 0);
    return [mix3(mix3(c, COL.perim, line), COL.sheet, 0.62 * sheet), 0.40 * (1 - Math.exp(-e / 0.5)) + 0.09 * (1 - Math.exp(-f / 0.16)) + 0.3 * edge - 0.1, 0.28, mix(0.82, 1, 1 - Math.exp(-e / 0.35)) * mix(0.86, 1, edge)];
  }
  // the foot: the diaphragm where the liver lies under it, its fibres running down to it; else a little fat under the smooth lining
  const o = over(b), dia = smooth(-146, -128, o) * smooth(-28, -46, o), v = cells(a + 1.6 * N(n1, 9, y / 9), y, 1.35, 9, 71, { some: 0.4 }), rim = smooth(0.66, 0.80, t + 0.05 * N(n2, 4, 2));
  const D = [mix3(mix3(COL.diaDeep, COL.dia, 0.35 + 0.65 * v[1]), COL.perim, 0.35 * bell(v[0] / 0.12) + 0.10 * slow), 0.35 * (1 - Math.exp(-v[0] / 0.3)), 0.34, mix(0.75, 1, 1 - Math.exp(-v[0] / 0.25))], g = cells(a + 0.4 * N(n3, 1.5, y / 1.5), y, 3.0, 2.5, 81, { some: 0.4 }), G = [mix3(mix3(COL.fat, COL.fatPale, 0.2 + 0.6 * g[1]), COL.fatDeep, 0.30 * bell(g[0] / 0.25)), 0.6 * Math.max(0, 1 - Math.max(0, g[4] + 0.1) ** 2 * 1.75), 0.22, mix(0.82, 1, 1 - Math.exp(-g[0] / 0.4))];
  const M = i => mix(G[i], D[i], dia), low = [vary(mix3(COL.lining, COL.diaDeep, 0.22 * dia), 0.05 * N(n2, 3, 7)), 0.42, 0.42, 1];
  return [mix3(mix3(G[0], D[0], dia), low[0], rim), mix(M(1), low[1], rim), mix(M(2), low[2], rim), mix(M(3), low[3], rim) * smooth(-0.02, 0.10, t + 0.02)];
}
const starts = SHARE.reduce((a, s) => [...a, a[a.length - 1] + s], [0]);
export const layerAt = v => { v = clamp(v, 0, 0.99999) * starts[7]; let k = 0; while (k < 6 && v >= starts[k + 1]) k++; return [k, (v - starts[k]) / SHARE[k]]; };
export const vOf = (k, t) => (starts[k] + SHARE[k] * t) / starts[7];

// the picture and its slopes, these half as fine (they are soft, and cost as much on the card): { 'organs.wall', 'organs.wallcut' }. In the slopes' picture blue is the hollow (shade between lobules), in the colour's alpha the wetness
export function picture(F, W = 1920, H = 336) {
  const N1 = (a, d) => fbm(n1, a / 3.2, d / 3.2, 3, 2);
  const col = new Uint8Array(4 * W * H), nrm = new Uint8Array(4 * W * H), hgt = new Float32Array(W * H), hol = new Float32Array(W * H), mm = new Float32Array(W), sRGB = F.toSrgb;
  for (let x = 0; x < W; x++) {
    const t = (x + 0.5) / W, b = bearing(t), D = layers(b), a = t * LONG;
    for (let y = 0; y < H; y++) {
      let [k, s] = layerAt((y + 0.5) / H), T = D[k + 1] - D[k], e = -99; const d = D[k] + s * T;
      if (k > 2 && k < 6 && Math.abs(ribBy(b)) < 30) { const [z, o] = ribAt(b, d, D); e = z + 0.35 * N1(a + 40, d); k = o < D[4] ? 3 : o < D[5] ? 4 : 5; T = D[k + 1] - D[k]; s = clamp((o - D[k]) / T); }
      let [c, h, w, q] = cut(a, b, k, s, T);
      // (the rib's cut end, flush with the muscle: a skin of its own round it, a rim of dense bone, thicker here and thinner there, and in it red marrow in a fine sponge of bone)
      if (e > -1.2) {
        const g = N1(a, d), rim = 0.68 + 0.4 * g, v = cells(a, d, 0.85, 0.75, 91, { some: 0.5 }), net = 0.85 * bell(v[0] / 0.12) * (0.55 + 0.45 * v[2]), on = smooth(-0.12, 0.12, e), deep = smooth(rim - 0.15, rim + 0.25, e);
        c = mix3(vary(mix3(c, COL.perim, 0.55 * bell((e + 0.25) / 0.22)), -0.20 * bell((e + 0.05) / 0.16)), mix3(vary(COL.bone, 0.08 * g), mix3(vary(COL.marrow, 0.16 * (v[1] - 0.5) + 0.10 * g), COL.marrowPale, 0.75 * net), deep), on);
        h = mix(h - 0.12 * bell((e + 0.1) / 0.25), mix(0.42, 0.16 + 0.16 * net, deep), on); w = mix(w, mix(0.22, 0.34, deep), on); q = mix(q, mix(1, 0.80 + 0.20 * net, deep), on);
      }
      const i = y * W + x; hgt[i] = h; hol[i] = q; for (let e = 0; e < 3; e++) col[4 * i + e] = Math.round(255 * clamp(sRGB(clamp(c[e])))); col[4 * i + 3] = Math.round(255 * clamp(w));
    }
    mm[x] = D[7] / H;   // (about: how many mm a pixel is down)
  }
  const dx = LONG / W;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, u = (hgt[y * W + (x + 1) % W] - hgt[y * W + (x + W - 1) % W]) / (2 * dx), v = (hgt[Math.min(H - 1, y + 1) * W + x] - hgt[Math.max(0, y - 1) * W + x]) / (2 * Math.max(0.05, mm[x]));
    nrm[4 * i] = Math.round(127.5 + 127.5 * clamp(u / 1.6, -1, 1)); nrm[4 * i + 1] = Math.round(127.5 + 127.5 * clamp(v / 1.6, -1, 1)); nrm[4 * i + 2] = Math.round(255 * clamp(hol[i])); nrm[4 * i + 3] = 255;
  }
  const w = W / 2, h = H / 2, half = new Uint8Array(4 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) { const i = 4 * (2 * y * W + 2 * x) + c; half[4 * (y * w + x) + c] = Math.round((nrm[i] + nrm[i + 4] + nrm[i + 4 * W] + nrm[i + 4 * W + 4]) / 4); }
  return { 'organs.wall': { col: { w: W, h: H, data: col, alpha: true } }, 'organs.wallcut': { nrm: { w, h, data: half } } };
}
