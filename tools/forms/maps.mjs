// Pictures: a model seen from straight above as the far picture its parent shows, a height turned into slopes, a picture
// from a function, and WebP. A picture is { w, h, data } with four bytes a pixel; its first row is v = 0 (the smallest z
// of a tile). Colours are given in linear light and kept as sRGB.
//
// relief's differences are Cloud Forest's (src/world/craft.ts, reliefMap):
//   MIT License. Copyright (c) 2026 Robin Witzner. The full text: packages/dive3/LICENSE-cloud-forest.txt
//   (the above copyright notice and that permission notice are to be kept in all copies or substantial portions).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { clamp, toSrgb } from './math.mjs';

// tile(meshes, { size, box, period }) -> { col, nrm, high }: the meshes from above (along -y). box: [x0, z0, x1, z1] in
// their units; size: pixels along x (or [w, h]); period: [x, z] draws what hangs over an edge on the other side too. col:
// colour times shade (the baked occlusion and `shade` 0..1 of the sun), its alpha how much is covered (null when all is);
// nrm: r, g the normal's x and z (0.5 is level), b the occlusion; high: heights, a Float32Array
export function tile(meshes, { size, box, period, ss = 3, shade = 0, ao = 0.6, back = [0, 0, 0] } = {}) {
  const [x0, z0, x1, z1] = box, W = Array.isArray(size) ? size[0] : size, Hh = Array.isArray(size) ? size[1] : Math.round(size * (z1 - z0) / (x1 - x0)), w = W * ss, h = Hh * ss, D = new Float32Array(w * h).fill(-Infinity), C = new Float32Array(7 * w * h), sx = w / (x1 - x0), sz = h / (z1 - z0);
  const shifts = period ? [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => [i * period[0], j * period[1]])) : [[0, 0]];
  for (const m of Array.isArray(meshes) ? meshes : [meshes]) for (const [ox, oz] of shifts) for (let f = 0; f < m.idx.length; f += 3) {
    const v = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], X = v.map(i => (m.pos[3 * i] + ox - x0) * sx), Y = v.map(i => (m.pos[3 * i + 2] + oz - z0) * sz), area = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]); if (Math.abs(area) < 1e-12) continue;
    const a0 = Math.max(0, Math.ceil(Math.min(...X) - 0.5)), a1 = Math.min(w - 1, Math.floor(Math.max(...X) - 0.5)), b0 = Math.max(0, Math.ceil(Math.min(...Y) - 0.5)), b1 = Math.min(h - 1, Math.floor(Math.max(...Y) - 0.5));
    for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) {
      const px = x + 0.5, py = y + 0.5, u = ((X[1] - px) * (Y[2] - py) - (X[2] - px) * (Y[1] - py)) / area, t = ((X[2] - px) * (Y[0] - py) - (X[0] - px) * (Y[2] - py)) / area, s = 1 - u - t; if (u < 0 || t < 0 || s < 0) continue;
      const k = y * w + x, e = m.pos[3 * v[0] + 1] * u + m.pos[3 * v[1] + 1] * t + m.pos[3 * v[2] + 1] * s; if (e <= D[k]) continue; D[k] = e;
      const A = (a, p, q) => a[p * v[0] + q] * u + a[p * v[1] + q] * t + a[p * v[2] + q] * s, o = A(m.ao, 1, 0), l = (1 - ao + ao * o) * (1 - shade + shade * A(m.sun, 1, 0));
      for (let c = 0; c < 3; c++) C[7 * k + c] = A(m.col, 3, c) * l; const n = [0, 1, 2].map(c => A(m.nrm, 3, c)), L = Math.hypot(...n) || 1, sg = n[1] < 0 ? -1 : 1; C[7 * k + 3] = sg * n[0] / L; C[7 * k + 4] = sg * n[2] / L; C[7 * k + 5] = o; C[7 * k + 6] = 1;
    }
  }
  const col = new Uint8Array(4 * W * Hh), nrm = new Uint8Array(4 * W * Hh), high = new Float32Array(W * Hh); let full = true;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const s = [0, 0, 0, 0, 0, 0, 0]; let hh = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const k = (y * ss + j) * w + x * ss + i; if (C[7 * k + 6]) { for (let c = 0; c < 7; c++) s[c] += C[7 * k + c]; hh += D[k]; } }
    const n = s[6], k = y * W + x, a = n / (ss * ss); if (n < ss * ss) full = false; for (let c = 0; c < 3; c++) col[4 * k + c] = Math.round(255 * clamp(toSrgb(n ? s[c] / n : back[c]))); col[4 * k + 3] = Math.round(255 * a);
    nrm[4 * k] = Math.round(127.5 + 127.5 * (n ? s[3] / n : 0)); nrm[4 * k + 1] = Math.round(127.5 + 127.5 * (n ? s[4] / n : 0)); nrm[4 * k + 2] = Math.round(255 * (n ? s[5] / n : 1)); nrm[4 * k + 3] = 255; high[k] = n ? hh / n : -Infinity;
  }
  return { col: { w: W, h: Hh, data: col, alpha: !full }, nrm: { w: W, h: Hh, data: nrm }, high };
}
// relief(size, height(u, v), deep) -> picture of slopes that repeats: r, g the slope (0.5 level), b and a the height; deep:
// how strong (1: a rise of the whole height range over one pixel is the most)
export function relief(size, height, deep = 1) {
  const [w, h] = Array.isArray(size) ? size : [size, size], H = new Float32Array(w * h), data = new Uint8Array(4 * w * h); let lo = Infinity, hi = -Infinity;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = height(x / w, y / h); H[y * w + x] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
  const g = 1 / ((hi - lo) || 1), at = (x, y) => (H[((y + h) % h) * w + (x + w) % w] - lo) * g;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = 4 * (y * w + x), a = at(x - 1, y - 1), b = at(x + 1, y - 1), c = at(x - 1, y + 1), d = at(x + 1, y + 1), v = Math.round(255 * at(x, y));
    data[k] = Math.round(127.5 + 127.5 * clamp(deep * (0.64 * (at(x - 1, y) - at(x + 1, y)) + 0.18 * (a + c - b - d)), -1, 1)); data[k + 1] = Math.round(127.5 + 127.5 * clamp(deep * (0.64 * (at(x, y - 1) - at(x, y + 1)) + 0.18 * (a + b - c - d)), -1, 1)); data[k + 2] = v; data[k + 3] = v;
  }
  return { w, h, data };
}
// image(w, h, fn(u, v, x, y)) -> picture: fn gives [r, g, b, a], linear light (raw: true: bytes' own values, 0..1)
export function image(w, h, fn, { raw = false } = {}) {
  const data = new Uint8Array(4 * w * h); let alpha = false;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn((x + 0.5) / w, (y + 0.5) / h, x, y), k = 4 * (y * w + x); for (let q = 0; q < 3; q++) data[k + q] = Math.round(255 * clamp(raw ? c[q] : toSrgb(clamp(c[q])))); const a = c[3] === undefined ? 1 : c[3]; data[k + 3] = Math.round(255 * clamp(a)); if (a < 1) alpha = true; }
  return { w, h, data, alpha };
}
// one channel of a picture as a grey one (an alpha travels as its own picture)
export const grey = (img, c = 3) => { const data = new Uint8Array(4 * img.w * img.h); for (let i = 0; i < img.w * img.h; i++) { data[4 * i] = data[4 * i + 1] = data[4 * i + 2] = img.data[4 * i + c]; data[4 * i + 3] = 255; } return { w: img.w, h: img.h, data }; };
// webp(img, q) -> bytes, by the tools' headless browser, kept in `cache` under the picture's own hash. q 0..1. Several
// pictures in one go: webps([[img, q], ..], cache)
export const webp = async (img, q = 0.86, cache) => (await webps([[img, q]], cache))[0];
export async function webps(list, cache) {
  const name = ([img, q]) => path.join(cache || '', crypto.createHash('sha1').update(`${img.w}x${img.h} ${q}`).update(img.data).digest('hex') + '.webp'), out = list.map(e => (cache && fs.existsSync(name(e)) ? fs.readFileSync(name(e)) : null));
  if (out.every(Boolean)) return out;
  const { launch } = await import('../lib/browser.mjs'), b = await launch('soft');
  try {
    const page = await b.newPage();
    for (let i = 0; i < list.length; i++) {
      if (out[i]) continue; const [img, q] = list[i], solid = Uint8Array.from(img.data); for (let k = 3; k < solid.length; k += 4) solid[k] = 255;
      const s = await page.evaluate(async ([w, h, b64, q]) => {
        const raw = atob(b64), d = new Uint8ClampedArray(raw.length); for (let k = 0; k < raw.length; k++) d[k] = raw.charCodeAt(k);
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0);
        const blob = await new Promise(r => c.toBlob(r, 'image/webp', q)); if (blob.type !== 'image/webp') throw new Error('no WebP here');
        const u = new Uint8Array(await blob.arrayBuffer()); let t = ''; for (let k = 0; k < u.length; k += 8192) t += String.fromCharCode(...u.subarray(k, k + 8192)); return btoa(t);
      }, [img.w, img.h, Buffer.from(solid).toString('base64'), q]);
      out[i] = Buffer.from(s, 'base64'); if (cache) { fs.mkdirSync(cache, { recursive: true }); fs.writeFileSync(name(list[i]), out[i]); }
    }
  } finally { await b.close(); }
  return out;
}
