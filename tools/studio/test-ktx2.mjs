// node tools/studio/test-ktx2.mjs
// The studio's compressed textures (tools/studio/engine/ktx2.js) in Node, in seconds, without a browser: the KTX2 container
// written and read (levels laid out smallest first, aligned to 16 bytes, or 1 when supercompressed; its DFD's transfer
// function and alpha), a GLB split and made again with a bufferView replaced (every view 4-byte aligned, the lengths right),
// which images are colour and which data, the mip chain (its sizes to 1 x 1, colour averaged in linear light, a side that is
// odd), the strips (full width, a multiple of 4 rows but the last); and with the basis folder's own encoder and transcoder
// (both run in Node through require), the module's own worker code run in a vm as a worker would run it: a level encoded
// whole and in strips gives the same blocks byte for byte (no zstd), the strips joined with zstd read back by the transcoder
// to the same pixels as the whole, and encode() (a pool that runs that worker code) making a whole chain in strips that the
// transcoder reads back level by level, alpha forced on every strip of a picture with alpha in one strip only. And the
// laptop's picture pages (engine/netconv.js): ETC1S made by that module's page worker read back by the shipped transcoder.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../..'), BASIS_DIR = path.join(REPO, 'basis');
const require = createRequire(import.meta.url);
const makeKTX2 = new Function(fs.readFileSync(path.join(HERE, 'engine/ktx2.js'), 'utf8') + '\nreturn makeKTX2;')();
const K = makeKTX2(null, { basis: () => '' });
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more ? ': ' + more : '')); } };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// ---- the container
{
  const dfd = new Uint8Array(44); new DataView(dfd.buffer).setUint32(0, 44, true); dfd[12] = 166; dfd[14] = 2; dfd[31] = 3;   // (UASTC, sRGB, RGBA)
  const kvd = new Uint8Array([5, 0, 0, 0, 65, 66, 67, 0, 0]);   // (a key-value pair's length and bytes; its padding is the writer's)
  const head = { vk: 0, ts: 1, sc: 0, dfd, kvd };
  const levels = [{ w: 8, h: 8, parts: [new Uint8Array(32).fill(1), new Uint8Array(32).fill(2)], raw: 64 }, { w: 4, h: 4, parts: [new Uint8Array(16).fill(3)], raw: 16 }, { w: 2, h: 2, parts: [new Uint8Array(16).fill(4)], raw: 16 }, { w: 1, h: 1, parts: [new Uint8Array(16).fill(5)], raw: 16 }];
  const f = K.write(head, levels), P = K.parse(f);
  ok(K.isKTX2(f) && P.w === 8 && P.h === 8 && P.levels === 4 && P.sc === 0 && P.ts === 1 && P.faces === 1, 'the header written and read', JSON.stringify(P));
  ok(P.lv.every((L, i) => L.off % 16 === 0 && L.len === levels[i].parts.reduce((s, p) => s + p.length, 0) && L.raw === L.len), 'each level aligned to 16 bytes, its length and (not supercompressed) uncompressed length', JSON.stringify(P.lv));
  ok(P.lv[3].off < P.lv[2].off && P.lv[2].off < P.lv[1].off && P.lv[1].off < P.lv[0].off, 'the levels laid out smallest first');
  ok(same([...P.data(0)], [...new Array(32).fill(1), ...new Array(32).fill(2)]) && P.data(3).every(v => v === 5), 'each level\'s parts one after another');
  ok(same([...P.dfd], [...dfd]) && same([...P.kvd], [...kvd]), 'its DFD and KVD kept');
  const I = K.info(f);
  ok(I.uastc && I.srgb && I.alpha && I.levels === 4, 'info: UASTC, sRGB, alpha', JSON.stringify(I));
  const g = K.write(Object.assign({}, head, { sc: 2 }), levels), Q = K.parse(g);
  ok(Q.sc === 2 && Q.lv.every((L, i) => L.raw === levels[i].raw) && Q.lv[0].off === Q.lv[1].off + 16, 'supercompressed: aligned to 1 byte, each level\'s uncompressed length as given', JSON.stringify(Q.lv));
  let threw = '';
  try { K.parse(f.slice(0, 120)); } catch (e) { threw = e.message; }
  ok(/shorter than its levels|does not fit/.test(threw), 'a KTX2 cut short refused in words', threw);
  try { K.parse(new Uint8Array(100)); threw = ''; } catch (e) { threw = e.message; }
  ok(threw === 'not a KTX2 file', 'not a KTX2 file', threw);
}

// ---- a GLB: split, a bufferView replaced, made again
{
  const json = { asset: { version: '2.0' }, buffers: [{ byteLength: 24 }], bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 5 }, { buffer: 0, byteOffset: 8, byteLength: 12 }, { buffer: 0, byteOffset: 20, byteLength: 3 }],
    images: [{ bufferView: 1, mimeType: 'image/png' }], textures: [{ source: 0 }, { source: 0 }],
    materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }, { normalTexture: { index: 1 } }] };
  const bin = new Uint8Array(24); bin.set([1, 2, 3, 4, 5], 0); bin.fill(9, 8, 20); bin.set([7, 7, 7], 20);
  const glb = K.glbBuild(json, bin), S = K.glbSplit(glb);
  ok(new DataView(glb).getUint32(8, true) === glb.byteLength && glb.byteLength % 4 === 0 && same([...S.bin], [...bin]) && S.json.images[0].mimeType === 'image/png', 'a GLB made and split again');
  const nb = K.rebin(S.json, S.bin, new Map([[1, new Uint8Array(9).fill(6)]]));
  const V = S.json.bufferViews;
  ok(V.every(v => v.byteOffset % 4 === 0) && V[1].byteLength === 9 && V[2].byteOffset === 20 && S.json.buffers[0].byteLength === nb.length && nb.length % 4 === 0, 'a bufferView replaced: every view 4-byte aligned, the buffer\'s length', JSON.stringify(V));
  ok(same([...nb.subarray(0, 5)], [1, 2, 3, 4, 5]) && nb.subarray(8, 17).every(v => v === 6) && same([...nb.subarray(20, 23)], [7, 7, 7]), 'its bytes where the views say');
  const r = K.roles({ images: [{}, {}, {}], textures: [{ source: 0 }, { source: 1 }, { extensions: { KHR_texture_basisu: { source: 2 } } }],
    materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicRoughnessTexture: { index: 1 } }, normalTexture: { index: 1 } }, { emissiveTexture: { index: 2 }, occlusionTexture: { index: 2 } }] });
  ok(r.get(0) === true && r.get(1) === false && r.get(2) === true, 'colour (base colour, emission: sRGB) and data (normals, roughness and metalness: linear); used as both, colour', JSON.stringify([...r]));
  // every texture slot, the materials' extensions' too: a clearcoat or transmission picture is data, a sheen or specular
  // colour colour
  const e = K.roles({ images: [{}, {}, {}, {}], textures: [{ source: 0 }, { source: 1 }, { source: 2 }, { source: 3 }],
    materials: [{ extensions: { KHR_materials_clearcoat: { clearcoatTexture: { index: 0 }, clearcoatNormalTexture: { index: 1 } }, KHR_materials_transmission: { transmissionTexture: { index: 2 } }, KHR_materials_sheen: { sheenColorTexture: { index: 3 } } } }] });
  ok(e.get(0) === false && e.get(1) === false && e.get(2) === false && e.get(3) === true, 'the extensions\' slots: clearcoat and transmission data (linear), a sheen colour sRGB', JSON.stringify([...e]));
  // an image used both ways split: a copy on a new, empty bufferView for its data uses; a texture used only as data pointed
  // at it, one used both ways copied for its data use; its colour uses as they were
  const sj = { bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 4 }], images: [{ bufferView: 0, mimeType: 'image/png', name: 'pic' }], textures: [{ source: 0, sampler: 0 }, { source: 0 }, { source: 0 }],
    materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicRoughnessTexture: { index: 2 } }, normalTexture: { index: 0 }, emissiveTexture: { index: 1 } }, { occlusionTexture: { index: 2 } }] };
  const c = K.split(sj, 0), M0 = sj.materials[0];
  ok(c && c.image === 1 && c.view === 1 && sj.images[1].bufferView === 1 && sj.images[1].name === 'pic (data)' && sj.bufferViews[1].byteLength === 0 && sj.textures.length === 4
    && M0.pbrMetallicRoughness.baseColorTexture.index === 0 && M0.emissiveTexture.index === 1 && sj.textures[0].source === 0 && sj.textures[1].source === 0
    && M0.normalTexture.index === 3 && sj.textures[3].source === 1 && sj.textures[3].sampler === 0 && M0.pbrMetallicRoughness.metallicRoughnessTexture.index === 2 && sj.textures[2].source === 1 && sj.materials[1].occlusionTexture.index === 2,
  'an image used as both split: its data uses on a linear copy (a texture used both ways copied, one used as data only pointed at it)', JSON.stringify(sj));
  const sr = K.roles(sj);
  ok(sr.get(0) === true && sr.get(1) === false && K.split(sj, 0) === null && K.split(sj, 1) === null, 'after it, the original colour and the copy data, neither used both ways');
}

// ---- the mip chain and the strips
{
  const sizes = [];
  for (let w = 1004, h = 604; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { sizes.push([w, h]); if (w === 1 && h === 1) break; }
  const chain = await K.mips(new Uint8Array(1004 * 604 * 4).fill(200), 1004, 604, true);
  ok(chain.length === 10 && chain.every((L, i) => L.w === sizes[i][0] && L.h === sizes[i][1] && L.data.length === L.w * L.h * 4), 'the chain\'s sizes to 1 x 1 (1,004 x 604: 10 levels)', JSON.stringify(chain.map(L => [L.w, L.h])));
  ok(chain.every(L => L.data.every(v => v === 200)), 'a flat picture stays flat at every level (odd sides too)');
  // colour in linear light: black and white average to 188, not 128; data and alpha to 128
  const two = new Uint8Array([0, 0, 0, 0, 255, 255, 255, 255, 0, 0, 0, 0, 255, 255, 255, 255]);
  const c = await K.mips(two.slice(), 2, 2, true), d = await K.mips(two.slice(), 2, 2, false);
  ok(c[1].data[0] === 188 && c[1].data[3] === 128 && d[1].data[0] === 128 && d[1].data[3] === 128, 'colour averaged in linear light (188), data and alpha as they are (128)', JSON.stringify([...c[1].data, ...d[1].data]));
  // an odd side: 3 x 1 to 1 x 1 is the mean of all three, each a third
  const odd = await K.mips(new Uint8Array([30, 0, 0, 255, 60, 0, 0, 255, 90, 0, 0, 255]), 3, 1, false);
  ok(odd.length === 2 && odd[1].data[0] === 60, 'an odd side: each coarser texel the share of the finer ones it covers', JSON.stringify([...odd[1].data]));
  const S = K.strips(8192, 8192, { split: 6 }), T = K.strips(1004, 302, { split: 6 }), U = K.strips(64, 64, { split: 6 });
  const fine = (L, w, h, max) => L[0][0] === 0 && L[L.length - 1][1] === h && L.every((s, i) => (i === L.length - 1 || ((s[1] - s[0]) % 4 === 0 && L[i + 1][0] === s[1])) && w * (s[1] - s[0]) <= max);
  ok(fine(S, 8192, 8192, 4194304) && S.length === 16, '8,192 px: 16 strips of 512 rows (4 million texels each)', JSON.stringify(S.slice(0, 2)));
  ok(fine(T, 1004, 302, 4194304) && T.length === 2, '1,004 x 302: two strips (none under a quarter of a million texels), a multiple of 4 rows but the last', JSON.stringify(T));
  ok(U.length === 1, 'a small level whole', JSON.stringify(U));
}

// ---- the encoder and the transcoder, the module's own worker code run as a worker runs it
const worker = (src, lib) => {
  const replies = [], ctx = { console, performance, WebAssembly, setTimeout, clearTimeout, Promise, Uint8Array, Uint8ClampedArray, ArrayBuffer, Error, String, Math, Number };
  ctx.importScripts = () => { ctx.BASIS = require(lib); };
  ctx.postMessage = m => { const w = replies.shift(); if (w) w(m); };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { init: d => ctx.onmessage({ data: d }), ask: d => new Promise(res => { replies.push(res); ctx.onmessage({ data: d }); }) };
};
const ENC = path.join(BASIS_DIR, 'basis_encoder.js'), DEC = path.join(BASIS_DIR, 'basis_transcoder.js');
const enc = worker(K.SRC.enc, ENC), dec = worker(K.SRC.dec, DEC);
enc.init({ init: true, js: ENC, mod: await WebAssembly.compile(fs.readFileSync(path.join(BASIS_DIR, 'basis_encoder.wasm'))) });
dec.init({ init: true, js: DEC, wasm: new Uint8Array(fs.readFileSync(path.join(BASIS_DIR, 'basis_transcoder.wasm'))).buffer });
// a test picture: smooth colour, hard edges and grain, alpha 255 but (alpha) its top 8 rows
const picture = (w, h, alpha) => {
  const d = new Uint8Array(w * h * 4);
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, edge = (x >> 5) % 2 === (y >> 5) % 2 ? 40 : 0, n = (rnd() - 0.5) * 24;
    d[i] = Math.min(255, Math.max(0, 255 * x / w + edge + n)); d[i + 1] = Math.min(255, Math.max(0, 255 * y / h - edge + n)); d[i + 2] = Math.min(255, Math.max(0, 128 + 100 * Math.sin(x / 9) + n)); d[i + 3] = alpha && y < 8 ? 128 : 255;
  }
  return d;
};
const job = (rgba, w, h, o = {}) => enc.ask(Object.assign({ id: Math.random(), rgba: rgba.slice().buffer, w, h, srgb: true, alpha: false, effort: K.EFFORT, zstd: false }, o));
const read = (bytes, max) => dec.ask({ id: Math.random(), bytes: bytes.slice().buffer, max: max || 0 });
{
  const W = 260, H = 132, px = picture(W, H, false);
  const whole = await job(px, W, H);
  ok(whole.ok, 'the encoder runs (a level whole)', whole.err);
  const parts = [];
  for (const [y0, y1] of [[0, 48], [48, 100], [100, 132]]) { const r = await job(px.slice(y0 * W * 4, y1 * W * 4), W, y1 - y0); parts.push(K.parse(new Uint8Array(r.bytes)).data(0).slice()); }
  const Wd = K.parse(new Uint8Array(whole.bytes)).data(0), J = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0; for (const p of parts) { J.set(p, o); o += p.length; }
  ok(Wd.length === Math.ceil(W / 4) * Math.ceil(H / 4) * 16 && same([...Wd], [...J]), 'a level in three strips (48, 52 and 32 rows): the same blocks, byte for byte, as encoded whole (no zstd)');
  // with zstd: each strip its own frame, joined; read back by the transcoder to the same pixels as the whole
  const wz = await job(px, W, H, { zstd: true }), sz = [];
  let head = null, raw = 0;
  for (const [y0, y1] of [[0, 48], [48, 100], [100, 132]]) { const r = await job(px.slice(y0 * W * 4, y1 * W * 4), W, y1 - y0, { zstd: true }); const P = K.parse(new Uint8Array(r.bytes)); head = head || P; sz.push(P.data(0).slice()); raw += P.lv[0].raw; }
  const joined = K.write(head, [{ w: W, h: H, parts: sz, raw }]), a = await read(new Uint8Array(wz.bytes)), b = await read(joined);
  ok(a.ok && b.ok && a.w === W && b.h === H && same([...new Uint8Array(a.data)], [...new Uint8Array(b.data)]), 'with zstd, the strips joined read back by the transcoder to the same pixels as the whole', JSON.stringify([a.err, b.err]));
  let se = 0; const A = new Uint8Array(a.data);
  for (let i = 0; i < A.length; i += 4) for (let k = 0; k < 3; k++) se += (A[i + k] - px[i + k]) ** 2;
  const psnr = 10 * Math.log10(255 * 255 / (se / (W * H * 3)));
  ok(psnr > 35, 'and close to the picture (PSNR over 35 dB)', psnr.toFixed(1));
  console.log(`  a ${W} x ${H} level whole and in strips: the same blocks; read back ${psnr.toFixed(1)} dB from the picture`);
}
{
  // encode(): the whole chain in strips through a pool that runs the worker code, read back level by level; alpha in the
  // top strip only, forced on every strip, so they agree
  const W = 512, H = 520, px = picture(W, H, true);
  let ran = 0;
  const pool = { n: 2, run: m => { ran++; const d = Object.assign({}, m, { rgba: typeof m.rgba === 'function' ? m.rgba() : m.rgba, id: ran }); return enc.ask(d); } };
  const r = await K.encode(px, W, H, { pool, srgb: true, alpha: true, stripMax: 65536 });
  const I = K.info(r.bytes);
  ok(r.levels === 10 && r.strips > r.levels && ran === r.strips, 'encode(): every level in strips through the pool', JSON.stringify({ levels: r.levels, strips: r.strips, ran }));
  ok(I.uastc && I.srgb && I.alpha && I.sc === 2 && I.w === W && I.h === H && I.levels === 10, 'its KTX2: UASTC, sRGB, alpha (forced on every strip), zstd', JSON.stringify(I));
  const L0 = await read(r.bytes), L4 = await read(r.bytes, 64);
  ok(L0.ok && L0.level === 0 && L0.w === W && L0.h === H && L0.alpha, 'read back: level 0 whole, alpha kept', JSON.stringify([L0.err, L0.level, L0.w, L0.h, L0.alpha]));
  ok(L4.ok && L4.level === 4 && L4.w === 32 && L4.h === 32 && same(L4.full, [W, H]), 'read back at most 64 px: the largest level at most that (4: 32 x 32; level 3 is 64 x 65)', JSON.stringify([L4.level, L4.w, L4.h, L4.full]));
  const D = new Uint8Array(L0.data);
  ok(D[3] < 200 && D[(9 * W) * 4 + 3] === 255, 'alpha where it was (the top rows half see-through, the rest opaque)', JSON.stringify([D[3], D[(9 * W) * 4 + 3]]));
  // (levels 0, 3 and 4 read back as each level of the chain made here reads back encoded whole on its own, pixel for pixel:
  // the strips and the levels are where they belong, whatever the codec makes of the content)
  const chain = await K.mips(px.slice(), W, H, true);
  for (const L of [0, 3, 4]) {
    const one = await job(chain[L].data, chain[L].w, chain[L].h, { alpha: true, zstd: true }), a = await read(new Uint8Array(one.bytes)), b = await read(r.bytes, Math.max(chain[L].w, chain[L].h));
    ok(a.ok && b.ok && b.level === L && same([...new Uint8Array(a.data)], [...new Uint8Array(b.data)]), `level ${L} of the chain read back as that level encoded on its own`, JSON.stringify([a.err, b.err, b.level]));
  }
}
{
  // the laptop's picture pages (engine/netconv.js, slice N3): ETC1S made by the module's own page worker, run as a worker
  // runs it, the same bytes as Node's (tools/nets/pages.mjs: the same call, NETC.etc1s), read back by the shipped transcoder
  const { NETC } = await import('../nets/netc.mjs'), { encode: nodeEncode, drawPage } = await import('../nets/pages.mjs');
  const e1 = worker(NETC.SRC.enc(), ENC);
  e1.init({ init: true, js: ENC, mod: await WebAssembly.compile(fs.readFileSync(path.join(BASIS_DIR, 'basis_encoder.wasm'))) });
  const W = 512, H = 256, page = drawPage(W, H, 64, Uint32Array.from({ length: 30 }, (_, i) => i), k => [(k * 53) & 255, (k * 97) & 255, 200 - k * 3], k => k, true);
  const r = await e1.ask({ id: 1, rgba: page.slice().buffer, w: W, h: H, q: NETC.ENC }), n = await nodeEncode(page, W, H);
  ok(r.ok && same([...new Uint8Array(r.bytes)], [...n.bytes]), 'ETC1S in the page\'s worker (netconv.js): the same KTX2 as Node\'s pages.mjs', r.err);
  const I = K.info(new Uint8Array(r.bytes)), back = await read(new Uint8Array(r.bytes));
  ok(I.levels === 10 && I.srgb && !I.uastc, 'its KTX2: ETC1S, sRGB, the whole mip chain (10 levels to 1 x 1)', JSON.stringify(I));
  let se = 0; const B = new Uint8Array(back.data || 0);
  for (let i = 0; i < B.length; i += 4) for (let k = 0; k < 3; k++) se += (B[i + k] - page[i + k]) ** 2;
  const psnr = 10 * Math.log10(255 * 255 / (se / (W * H * 3)));
  ok(back.ok && back.w === W && back.h === H && psnr > 25, 'read back by the shipped transcoder, close to the page (PSNR over 25 dB: ETC1S at quality 128 on grainy tiles)', JSON.stringify([back.err, back.w, back.h, psnr.toFixed(1)]));
  const big = await e1.ask({ id: 2, rgba: new Uint8Array(4096 * 3073 * 4).buffer, w: 4096, h: 3073, q: NETC.ENC });
  ok(!big.ok && /refused/.test(big.err), 'a page over the encoder\'s limit (4,096 x 3,073) refused in words', big.err);
  console.log(`  a ${W} x ${H} picture page in ETC1S: ${r.bytes.byteLength} bytes, read back ${psnr.toFixed(1)} dB`);
}
{
  // capture (three.js stage 1, plan row TJ): the exporter's pictures taken as it writes them, on a stand-in of the page's
  // canvases (a canvas, its 2D context's drawImage, toBlob, document.createElement). r128's exporter writes them within its
  // parse call: every toBlob while it runs is taken. r187's is asynchronous: the window stays open until its promise
  // settles and other code runs meanwhile, so only the canvases made while it is open (document.createElement) that one of
  // the export's pictures is drawn on (and those drawn on from them in turn) are taken; a picture made a JPEG meanwhile
  // (pvJpeg), a picture of the export itself made a PNG (pngUrl), a canvas taken before, one made before the window and
  // drawn from the export's picture inside it, or one after the window, go on as the browser's own. Two windows open at
  // once keep their own pictures; the browser's own toBlob, drawImage and createElement are back once the last one
  // closes, one throws, or its limit (ms) has gone with its promise still unsettled
  class Ctx { constructor(cv) { this.canvas = cv; } drawImage(img) { this.canvas.drawn.push(img); } }
  let made = 0;
  class Cv { constructor() { this.width = 8; this.height = 4; this.drawn = []; this.id = ++made; this.ctx = new Ctx(this); } getContext() { return this.ctx; } toBlob(cb, type) { setTimeout(() => cb(new Blob(['real ' + (type || 'image/png')])), 0); } }
  const G = globalThis, had = { HTMLCanvasElement: G.HTMLCanvasElement, CanvasRenderingContext2D: G.CanvasRenderingContext2D, document: G.document };
  Object.assign(G, { HTMLCanvasElement: Cv, CanvasRenderingContext2D: Ctx, document: { createElement: () => new Cv() } });
  const own = { toBlob: Cv.prototype.toBlob, draw: Ctx.prototype.drawImage, make: G.document.createElement }, home = () => Cv.prototype.toBlob === own.toBlob && Ctx.prototype.drawImage === own.draw && G.document.createElement === own.make;
  const tick = () => new Promise(r => setTimeout(r, 0)), blob = c => new Promise(r => c.toBlob(r, 'image/jpeg'));
  const text = async b => (b ? await b.text() : '(none)'), isTag = t => t.startsWith(K.TAG);
  const tex = image => ({ isTexture: true, image });
  const model = (...imgs) => ({ traverse: f => { f({}); f({ material: [{ map: tex(imgs[0]), normalMap: imgs[1] ? tex(imgs[1]) : null, color: { r: 1 }, name: 'm' }, null] }); } });
  // (an exporter's own steps: a picture drawn on a canvas of its own, made as r187's makes it, and made a blob; a normal
  // map turned over first)
  const mk = () => G.document.createElement('canvas');
  const write = async (img, turned) => { const c = mk(); let src = img; if (turned) { const t = mk(); t.getContext('2d').drawImage(img, 0, 0); src = t; } c.getContext('2d').drawImage(src, 0, 0); return text(await blob(c)); };
  try {
    // r128: synchronous, everything taken while fn runs
    const a = new Cv(), other = new Cv(), got = [];
    const caps = K.capture(() => { const c = new Cv(); c.getContext('2d').drawImage(a, 0, 0); c.toBlob(b => got.push(b)); other.toBlob(b => got.push(b)); });
    ok(home(), 'capture(fn): the browser\'s own toBlob back as fn returns');
    await tick(); await tick();
    const t = await Promise.all(got.map(text));
    ok(caps.length === 2 && t.every(isTag) && caps[0].w === 8 && caps[0].h === 4, 'capture(fn), r128\'s: every toBlob while fn runs taken, a tag each, a copy of each canvas', JSON.stringify([caps.length, t]));
    ok(await text(await blob(other)) === 'real image/jpeg', 'capture(fn): a toBlob after it, the browser\'s own');
  }
  catch (e) { ok(false, 'capture(fn), r128\'s', e.stack); }
  try {
    // r187: asynchronous; the export's pictures and those drawn from them taken, nothing else
    const p1 = new Cv(), p2 = new Cv(), before = new Cv(), shot = new Cv(), early = mk(), out = {};
    before.getContext('2d').drawImage(p1, 0, 0);   // (drawn before the window opens: not the exporter's)
    const caps = K.capture(async () => {
      await tick();
      out.map = await write(p1);
      out.shot = await text(await blob(shot));   // (meanwhile: a picture of a model made a JPEG, pvJpeg)
      out.png = await text(await blob(p1));   // (meanwhile: an export's own picture made a PNG address, pngUrl)
      out.before = await text(await blob(before));
      early.getContext('2d').drawImage(p1, 0, 0);   // (meanwhile: a canvas of the page's, made before, drawn from the export's picture)
      out.early = await text(await blob(early));
      await tick();
      out.normal = await write(p2, true);
      return 'done';
    }, model(p1, p2));
    ok(!home(), 'capture(fn, root): the window open while the export runs');
    await new Promise(r => { const w = () => (out.normal && home() ? r() : setTimeout(w, 5)); w(); });
    ok(home(), 'capture(fn, root): the browser\'s own toBlob and drawImage back once its promise settled');
    ok(isTag(out.map) && isTag(out.normal) && caps.length === 2 && caps.every(c => c.cv && c.w === 8), 'capture(fn, root), r187\'s: the canvases its pictures are drawn on taken, a normal map turned over on a canvas first too', JSON.stringify([out.map, out.normal, caps.length]));
    ok(out.shot === 'real image/jpeg' && out.png === 'real image/jpeg' && out.before === 'real image/jpeg', 'capture(fn, root): another canvas, a picture of the export itself and a canvas drawn on before the window made blobs as the browser makes them', JSON.stringify([out.shot, out.png, out.before]));
    ok(out.early === 'real image/jpeg', 'capture(fn, root): a canvas made before the window, drawn from the export\'s picture inside it, made its blob as the browser makes it (only canvases made while the window is open are the exporter\'s)', out.early);
    const late = new Cv(); late.getContext('2d').drawImage(p1, 0, 0);
    ok(await text(await blob(late)) === 'real image/jpeg', 'capture(fn, root): a picture of the export drawn after the window, the browser\'s own');
  } catch (e) { ok(false, 'capture(fn, root), r187\'s', e.stack); }
  try {
    // two windows at once (two conversions), each its own pictures; the first closing leaves the second taking its own
    const q1 = new Cv(), q2 = new Cv(), res = {};
    let go2;
    const gate = new Promise(r => { go2 = r; });
    const c1 = K.capture(async () => { res.a = await write(q1); }, model(q1));
    const c2 = K.capture(async () => { await gate; res.b = await write(q2); res.cross = await write(q1); }, model(q2));
    await new Promise(r => { const w = () => (res.a ? r() : setTimeout(w, 5)); w(); });
    await tick();
    ok(!home(), 'two windows: the first closed, the second still open');
    go2();
    await new Promise(r => { const w = () => (res.cross ? r() : setTimeout(w, 5)); w(); });
    await tick();
    ok(isTag(res.a) && isTag(res.b) && c1.length === 1 && c2.length === 1 && res.cross === 'real image/jpeg' && home(), 'two windows at once: each takes its own pictures only (the first one\'s picture drawn in the second\'s is not the second\'s), the browser\'s own back after the last', JSON.stringify([res, c1.length, c2.length, home()]));
    let threw = false;
    try { K.capture(() => { throw new Error('no'); }, model(q1)); } catch (e) { threw = true; }
    const rej = K.capture(() => Promise.reject(new Error('no')), model(q1));
    await tick();
    ok(threw && Array.isArray(rej) && home(), 'a window whose fn throws, or whose promise is refused, closes');
    // (an exporter that never settles: the window closes at the caller's limit, the browser's own back)
    const stuck = K.capture(() => new Promise(() => {}), model(q1), 30);
    await tick();
    const openStill = !home();
    await new Promise(r => setTimeout(r, 60));
    ok(Array.isArray(stuck) && openStill && home(), 'a window whose promise never settles closes at its limit (ms), the browser\'s own toBlob, drawImage and createElement back', JSON.stringify([openStill, home()]));
  } catch (e) { ok(false, 'capture: two windows', e.stack); }
  finally { for (const k of Object.keys(had)) { if (had[k] === undefined) delete G[k]; else G[k] = had[k]; } }
}
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
