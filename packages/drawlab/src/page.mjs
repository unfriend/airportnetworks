// The draw lab's one picture page (src/README.md, "Picture points"): 8,192 made-up thumbnails of 32 px on a page of
// 4,096 x 2,048 px, drawn from a seed, made a KTX2 in ETC1S (Basis Universal's small mode) with the encoder the app ships
// (basis/, its WebAssembly build run here through require), sRGB, its mip chain made by the encoder with a box filter
// (a thumbnail's 32 px cell is a power of two, so no level mixes two thumbnails while a cell is a texel or more).
// The same seed and encoder give the same bytes on every run: --check proves it against the file in the package.
// usage: node packages/drawlab/src/page.mjs            -> writes packages/drawlab/data/page.ktx2
//        node packages/drawlab/src/page.mjs --check    -> exits 1 if the file is not what the generator makes
//        node packages/drawlab/src/page.mjs --png <f>  -> also writes the page as a PNG-free raw RGBA dump <f> (for a look)
// Each thumbnail: a gradient between two colours at its own angle with grain (so the encoder has as much to do as on
// photographs), a shape in a third colour (disc, ring, square, diamond, cross or bar), a dark band along its bottom (which
// way up it is drawn) and its number on the page (0 to 8,191) in a 3 x 5 pixel font, so a picture says which cell it is.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const fail = m => { console.log(m); process.exit(1); };
// the app's folder: the first one up from here that holds basis/basis_encoder.js
let root = here;
while (!fs.existsSync(path.join(root, 'basis', 'basis_encoder.js'))) { const up = path.dirname(root); if (up === root) fail('No basis/basis_encoder.js found: run this inside the app\'s folder.'); root = up; }
const BASIS = path.join(root, 'basis'), OUT = path.join(here, '..', 'data', 'page.ktx2');
// the page: W x H texels, cells of PX, so COLS x ROWS = 8,192 thumbnails; SEED the made-up pictures' seed
export const PAGE = { W: 4096, H: 2048, PX: 32, SEED: 20261206 };
const COLS = PAGE.W / PAGE.PX, ROWS = PAGE.H / PAGE.PX;
// the encoder's settings: ETC1S at quality 128 of 255, effort 1 of 6 (the network parts' own: tools/nets on the nets
// branch), perceptual, sRGB, mips by a box filter (0), clamped at the page's edges, no alpha
const ENC = { quality: 128, effort: 1, filter: 0 };

// a seeded random draw (xorshift32): the same numbers on every machine
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
// a colour from hue (0..1), saturation and lightness (0..1) -> [r, g, b] 0..255
function hsl(h, s, l) {
  const k = n => (n + h * 12) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
const cl = v => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
// one thumbnail, number i, into the page at its cell
function thumb(page, i, r) {
  const PX = PAGE.PX, x0 = (i % COLS) * PX, y0 = Math.floor(i / COLS) * PX;
  const h = r(), c0 = hsl(h, 0.45 + 0.4 * r(), 0.25 + 0.35 * r()), c1 = hsl((h + 0.08 + 0.25 * r()) % 1, 0.4 + 0.4 * r(), 0.3 + 0.4 * r());
  const c2 = hsl((h + 0.5) % 1, 0.6 + 0.3 * r(), 0.55 + 0.3 * r()), ang = r() * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
  const shape = Math.floor(r() * 6), sx = 10 + r() * 12, sy = 9 + r() * 10, sr = 4 + r() * 6, grain = 10 + r() * 26;
  const band = PX >> 3;
  for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) {
    const t = Math.max(0, Math.min(1, 0.5 + ((x - 15.5) * ca + (y - 15.5) * sa) / 26)), n = (r() - 0.5) * grain;
    const dx = x - sx, dy = y - sy, ad = Math.abs(dx), ay = Math.abs(dy), d = Math.hypot(dx, dy);
    const inShape = shape === 0 ? d < sr : shape === 1 ? Math.abs(d - sr) < 1.6 : shape === 2 ? ad < sr * 0.8 && ay < sr * 0.8
      : shape === 3 ? ad + ay < sr * 1.1 : shape === 4 ? (ad < 1.6 && ay < sr) || (ay < 1.6 && ad < sr) : ay < 2 && ad < sr * 1.4;
    let c = inShape ? c2 : [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t];
    const k = y >= PX - band ? 0.5 : 1, o = ((y0 + y) * PAGE.W + x0 + x) * 4;
    page[o] = cl((c[0] + n) * k); page[o + 1] = cl((c[1] + n) * k); page[o + 2] = cl((c[2] + n) * k); page[o + 3] = 255;
  }
  // its number, light on dark or dark on light, at the cell's top left
  const s = String(i), lum = (0.299 * c0[0] + 0.587 * c0[1] + 0.114 * c0[2]), ink = lum < 128 ? 245 : 12;
  for (let d = 0; d < s.length; d++) {
    const f = DIG[s.charCodeAt(d) - 48];
    for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 3; xx++) if (f[yy * 3 + xx] === '1') {
      const o = ((y0 + 2 + yy) * PAGE.W + x0 + 2 + d * 4 + xx) * 4;
      page[o] = page[o + 1] = page[o + 2] = ink;
    }
  }
}
// the whole page's RGBA, from the seed
export function drawPage() {
  const page = new Uint8Array(PAGE.W * PAGE.H * 4), r = rng(PAGE.SEED);
  for (let i = 0; i < COLS * ROWS; i++) thumb(page, i, r);
  return page;
}
// the page made a KTX2 (ETC1S, sRGB, mips) by the app's encoder
export async function encode(rgba) {
  const M = await require(path.join(BASIS, 'basis_encoder.js'))({ wasmBinary: fs.readFileSync(path.join(BASIS, 'basis_encoder.wasm')) });
  M.initializeBasis();
  const enc = new M.BasisEncoder();
  try {
    if (enc.setStatusOutput) enc.setStatusOutput(false);
    enc.setCreateKTX2File(true);
    enc.setFormatModeAndQualityEffort(M.basis_tex_format.cETC1S.value, ENC.quality, ENC.effort, true);
    enc.setPerceptual(true); enc.setMipSRGB(true); enc.setKTX2AndBasisSRGBTransferFunc(true);
    enc.setMipGen(true); enc.setMipFilter(ENC.filter); enc.setMipWrapping(false);
    enc.setCheckForAlpha(false); enc.setForceAlpha(false);
    enc.setSliceSourceImage(0, rgba, PAGE.W, PAGE.H, M.ldr_image_type.cRGBA32.value);
    const out = new Uint8Array(PAGE.W * PAGE.H + 1048576), n = enc.encode(out);
    if (!n) throw new Error('the encoder refused the page');
    return out.slice(0, n);
  } finally { enc.delete(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t0 = Date.now(), rgba = drawPage(), t1 = Date.now(), bytes = await encode(rgba), t2 = Date.now();
  const say = `the page: ${PAGE.W} x ${PAGE.H} px, ${COLS * ROWS} thumbnails of ${PAGE.PX} px, ${bytes.length.toLocaleString('en-GB')} bytes (drawn in ${t1 - t0} ms, encoded in ${((t2 - t1) / 1000).toFixed(1)} s)`;
  const pi = args.indexOf('--png');
  if (pi >= 0 && args[pi + 1]) fs.writeFileSync(args[pi + 1], rgba);
  if (args.includes('--check')) {
    const old = fs.existsSync(OUT) ? fs.readFileSync(OUT) : null;
    if (!old || Buffer.compare(old, Buffer.from(bytes)) !== 0) fail(`packages/drawlab/data/page.ktx2 is not what page.mjs makes (${old ? old.length.toLocaleString('en-GB') + ' bytes there' : 'missing'}; ${say}): run node packages/drawlab/src/page.mjs`);
    console.log('page.ktx2 is current: ' + say);
  } else {
    if (bytes.length > 2.5e6) fail(`the page came out ${bytes.length} bytes, over the 2.5 MB the package keeps to`);
    fs.writeFileSync(OUT, bytes);
    console.log('wrote packages/drawlab/data/page.ktx2: ' + say);
  }
}
