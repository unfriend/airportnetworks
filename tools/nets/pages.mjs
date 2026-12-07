// The picture pages in Node (tools/nets/SPEC.md, "Picture pages"): thumbnails drawn onto a page, the page made a KTX2 with
// the encoder the app ships (basis/, Basis Universal's WebAssembly build, run here through require) and read back with
// the transcoder it ships. ETC1S (BasisLZ), sRGB, its own mip chain made with a box filter so that no level mixes two
// thumbnails while a thumbnail is 2 texels or more; levels where a thumbnail is under 4 texels (one 4 x 4 block of the
// compressed format holding parts of several) are never drawn: NETD's shader stops at the level where a thumbnail is one
// block (lodMax). Used by gen.mjs (its worker threads) and test.mjs.
//   import { encode, transcode, drawPage, bleed, FORMAT } from './pages.mjs';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), BASIS = path.join(HERE, '..', '..', 'basis');
const require = createRequire(import.meta.url);
// the transcoder's target formats (Basis Universal's transcoder_texture_format, as three.js's KTX2Loader numbers them)
export const FORMAT = { ETC1: 0, BC1: 2, ASTC: 10, RGBA: 13 };
// the encoder's settings for a page: ETC1S, quality 128 of 255, effort 1 of 6 (tools/nets/SPEC.md has the measured
// sizes and times), sRGB, mips by a box filter, clamped at the page's edges, no alpha
export const ENC = { quality: 128, effort: 1, filter: 0 };
// the most texels the shipped encoder takes in one page (4,096 x 3,072): its WebAssembly wrapper refuses more source texels
// in one encode (BASISU_ENCODER_MAX_SOURCE_IMAGE_PIXELS in basis_wrappers.cpp, a number built into basis_encoder.wasm, no
// setting; the mips it makes itself are not counted, mips handed to it would be), at once and without a word. So no
// 4,096 x 4,096 page (16,777,216 texels): NETK.pageFor keeps every page 4,096 x 2,048 (tools/nets/SPEC.md, "Picture pages")
export const ENC_MAX = 12582912;
let E = null, D = null;
export async function encoder() {
  if (!E) { E = await require(path.join(BASIS, 'basis_encoder.js'))({ wasmBinary: fs.readFileSync(path.join(BASIS, 'basis_encoder.wasm')) }); E.initializeBasis(); }
  return E;
}
export async function transcoder() {
  if (!D) {
    D = await new Promise(res => { const m = { wasmBinary: fs.readFileSync(path.join(BASIS, 'basis_transcoder.wasm')), onRuntimeInitialized: () => res(m) }; require(path.join(BASIS, 'basis_transcoder.js'))(m); });
    D.initializeBasis();
  }
  return D;
}
// one page's RGBA (w x h) -> its KTX2 bytes and the ms it took; a page the encoder refuses throws, saying its size
// (o.raw: hand the encoder a page over ENC_MAX all the same, so test.mjs can see that the encoder itself still refuses it;
// o.mips false: no mip chain)
const big = (w, h) => `${w.toLocaleString('en-GB')} x ${h.toLocaleString('en-GB')}`;
export async function encode(rgba, w, h, o = {}) {
  if (w * h > ENC_MAX && !o.raw) throw new Error(`the encoder refused the page: ${big(w, h)} is ${(w * h).toLocaleString('en-GB')} texels, more than the ${ENC_MAX.toLocaleString('en-GB')} (4,096 x 3,072) it takes in one encode`);
  const M = await encoder(), q = Object.assign({}, ENC, o), enc = new M.BasisEncoder(), t0 = performance.now();
  try {
    if (enc.setStatusOutput) enc.setStatusOutput(false);
    enc.setCreateKTX2File(true);
    enc.setFormatModeAndQualityEffort(M.basis_tex_format.cETC1S.value, q.quality, q.effort, true);
    enc.setPerceptual(true); enc.setMipSRGB(true); enc.setKTX2AndBasisSRGBTransferFunc(true);
    enc.setMipGen(q.mips !== false); enc.setMipFilter(q.filter); enc.setMipWrapping(false);
    enc.setCheckForAlpha(false); enc.setForceAlpha(false);
    enc.setSliceSourceImage(0, rgba, w, h, M.ldr_image_type.cRGBA32.value);
    const out = new Uint8Array(w * h + 1048576), n = enc.encode(out);
    if (!n) throw new Error(`the encoder refused the page (${big(w, h)}, quality ${q.quality}, effort ${q.effort})`);
    return { bytes: out.slice(0, n), ms: performance.now() - t0 };
  } finally { enc.delete(); }
}
// a KTX2 -> every level in the format asked: { w, h, levels: [{ w, h, data }], ms }
export async function transcode(bytes, fmt = FORMAT.ETC1, upto = 99) {
  const M = await transcoder(), f = new M.KTX2File(new Uint8Array(bytes)), t0 = performance.now(), levels = [];
  try {
    if (!f.isValid()) throw new Error('not a KTX2 file the transcoder reads');
    if (!f.startTranscoding()) throw new Error('the page could not be transcoded');
    for (let L = 0; L < Math.min(upto, f.getLevels()); L++) {
      const li = f.getImageLevelInfo(L, 0, 0), dst = new Uint8Array(f.getImageTranscodedSizeInBytes(L, 0, 0, fmt));
      if (!f.transcodeImage(dst, L, 0, 0, fmt, 0, -1, -1)) throw new Error('level ' + L + ' could not be transcoded');
      levels.push({ w: li.origWidth, h: li.origHeight, data: dst });
    }
    return { w: f.getWidth(), h: f.getHeight(), count: f.getLevels(), levels, ms: performance.now() - t0 };
  } finally { f.close(); f.delete(); }
}
// a 3 x 5 pixel font for the digits
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
// one thumbnail (px x px) at (x0, y0) of a page w wide: its colour, the number in black or white in the middle (its digits'
// pixels px / 32 texels square: 3 x 5 at 32 px, 6 x 10 at 64), and a darker band along its bottom (so a picture shows which
// way up it is drawn). busy: drawn as a photograph would be, the colour shading into another across it with grain, so the
// encoder has as much to do as on real pictures
export function tile(page, w, x0, y0, px, rgb, num, busy) {
  const [r, g, b] = rgb, dark = 0.299 * r + 0.587 * g + 0.114 * b < 140, ink = dark ? 255 : 0, band = px >> 3;
  let sd = (num * 2654435761) >>> 0 || 1;
  const rnd = () => { sd ^= sd << 13; sd ^= sd >>> 17; sd ^= sd << 5; return (sd >>> 0) / 4294967296; };
  const o = busy ? [rnd(), rnd(), rnd()].map(v => (v - 0.5) * 220) : [0, 0, 0], ax = rnd() - 0.5, ay = rnd() - 0.5;
  const cl = v => (v < 0 ? 0 : v > 255 ? 255 : v);
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const i = ((y0 + y) * w + x0 + x) * 4, k = y >= px - band ? 0.55 : 1;
    if (busy) {
      const t = 0.5 + ((x / px - 0.5) * ax + (y / px - 0.5) * ay) * 1.6, nz = (rnd() - 0.5) * 36;
      page[i] = cl((r + o[0] * t + nz) * k); page[i + 1] = cl((g + o[1] * t + nz) * k); page[i + 2] = cl((b + o[2] * t + nz) * k);
    } else { page[i] = r * k; page[i + 1] = g * k; page[i + 2] = b * k; }
    page[i + 3] = 255;
  }
  const s = String(num), z = Math.max(1, px >> 5), tw = (s.length * 4 - 1) * z, tx = x0 + ((px - tw) >> 1), ty = y0 + ((px - 5 * z) >> 1) - 2 * z;
  if (tw > px) return;   // (a number wider than its tile: none drawn)
  for (let d = 0; d < s.length; d++) {
    const f = DIG[s.charCodeAt(d) - 48];
    for (let yy = 0; yy < 5 * z; yy++) for (let xx = 0; xx < 3 * z; xx++) if (f[Math.floor(yy / z) * 3 + Math.floor(xx / z)] === '1') {
      const i = ((ty + yy) * w + tx + d * 4 * z + xx) * 4;
      page[i] = page[i + 1] = page[i + 2] = ink;
    }
  }
}
// ---- the 512-pixel pictures (tools/nets/SPEC.md, "The bundles"): PNG here (Node has no JPEG or WebP encoder, and the app
// adds no packages; a flat tile is smaller as PNG anyway); the laptop's converter (N3) writes JPEG or WebP in the browser
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
// an indexed PNG: w x h, depth bits a pixel (1, 2, 4 or 8), palette [[r, g, b] ...], px(x, y) -> its palette index
export function pngIndexed(w, h, depth, palette, px) {
  const rowB = Math.ceil(w * depth / 8), raw = Buffer.alloc((rowB + 1) * h), per = 8 / depth;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = px(x, y); if (v) raw[y * (rowB + 1) + 1 + Math.floor(x / per)] |= v << (8 - depth * (1 + (x % per))); }
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = depth; ihdr[9] = 3;
  return new Uint8Array(Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', Buffer.from(palette.flat())), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
// a node's large picture as the generated sets draw it: its thumbnail's look at px (512) pixels, the number big in its
// middle (its digits' pixels px / 32 square), the darker band at its bottom and a thin frame of the band's colour
export function bigPicture(rgb, num, px = 512) {
  const [r, g, b] = rgb, dark = 0.299 * r + 0.587 * g + 0.114 * b < 140, z = Math.max(1, px >> 5), band = px >> 3, s = String(num);
  const tw = (s.length * 4 - 1) * z, tx = (px - tw) >> 1, ty = ((px - band - 5 * z) >> 1);
  const pal = [[r, g, b], [Math.round(r * 0.55), Math.round(g * 0.55), Math.round(b * 0.55)], dark ? [255, 255, 255] : [0, 0, 0]];
  return pngIndexed(px, px, 2, pal, (x, y) => {
    if (y >= px - band || x < z || y < z || x >= px - z) return 1;
    const dx = x - tx, dy = y - ty, d = Math.floor(dx / (4 * z));
    if (dx < 0 || dy < 0 || dy >= 5 * z || d >= s.length || dx % (4 * z) >= 3 * z) return 0;
    return DIG[s.charCodeAt(d) - 48][Math.floor(dy / z) * 3 + Math.floor((dx % (4 * z)) / z)] === '1' ? 2 : 0;
  });
}
// one page drawn: the cells (index in the page) of the nodes on it, each node's colour and number; empty cells dark grey
export function drawPage(w, h, px, cells, rgbOf, numOf, busy) {
  const page = new Uint8Array(w * h * 4), cols = w / px;
  for (let i = 0; i < page.length; i += 4) { page[i] = page[i + 1] = page[i + 2] = 24; page[i + 3] = 255; }
  cells.forEach((c, k) => tile(page, w, (c % cols) * px, Math.floor(c / cols) * px, px, rgbOf(k), numOf(k), busy));
  return page;
}
// how far each level read back is from what it should be: the source's own mip chain made here by a box filter in linear
// light (no level mixing two thumbnails while one is 2 texels or more), level by level, over the texels of the used cells:
// the RMS difference (0..255, RGB) of all of them, of those on a cell's edge alone (where a neighbour would bleed in), and
// the 99th percentile over the cells of a cell's mean colour's difference. levels: transcode(.., FORMAT.RGBA)
export function bleed(src, w, h, px, levels, used) {
  const lin = new Float64Array(256).map((_, v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const enc = x => { const c = x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055; return Math.round(Math.min(1, Math.max(0, c)) * 255); };
  const cols = w / px, out = [];
  let ref = new Float64Array(w * h * 3), rw = w, rh = h;
  for (let i = 0, j = 0; i < w * h * 4; i += 4, j += 3) { ref[j] = lin[src[i]]; ref[j + 1] = lin[src[i + 1]]; ref[j + 2] = lin[src[i + 2]]; }
  for (let li = 0; li < levels.length; li++) {
    const L = levels[li], c = px >> li;
    if (c < 1) break;
    if (li) {   // (the next level: each texel the mean of its 2 x 2, in linear light)
      const nw = rw >> 1, nh = rh >> 1, nx = new Float64Array(nw * nh * 3);
      for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) for (let k = 0; k < 3; k++)
        nx[(y * nw + x) * 3 + k] = (ref[((2 * y) * rw + 2 * x) * 3 + k] + ref[((2 * y) * rw + 2 * x + 1) * 3 + k] + ref[((2 * y + 1) * rw + 2 * x) * 3 + k] + ref[((2 * y + 1) * rw + 2 * x + 1) * 3 + k]) / 4;
      ref = nx; rw = nw; rh = nh;
    }
    let sa = 0, na = 0, se = 0, ne = 0;
    const cm = new Map();
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const cc = Math.floor(y / c) * cols + Math.floor(x / c);
      if (used && !used(cc)) continue;
      const i = (y * L.w + x) * 4, j = (y * rw + x) * 3, on = x % c === 0 || y % c === 0 || x % c === c - 1 || y % c === c - 1;
      let d = 0;
      if (!cm.has(cc)) cm.set(cc, [0, 0, 0, 0, 0, 0]);
      const m = cm.get(cc);
      for (let k = 0; k < 3; k++) { const r = enc(ref[j + k]); d += (L.data[i + k] - r) ** 2; m[k] += L.data[i + k]; m[k + 3] += r; }
      sa += d; na += 3; if (on) { se += d; ne += 3; }
    }
    const cd = [...cm.values()].map(m => Math.sqrt(((m[0] - m[3]) ** 2 + (m[1] - m[4]) ** 2 + (m[2] - m[5]) ** 2) / 3) / (c * c)).sort((a, b) => a - b);
    out.push({ level: li, w: L.w, h: L.h, cell: c, rms: Math.sqrt(sa / Math.max(1, na)), edge: Math.sqrt(se / Math.max(1, ne)), cell99: cd[Math.min(cd.length - 1, Math.floor(cd.length * 0.99))] || 0 });
  }
  return out;
}
