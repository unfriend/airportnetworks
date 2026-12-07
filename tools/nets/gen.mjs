// node tools/nets/gen.mjs --out <dir> [--n 100000] [--deg 6] [--seed 1] [--no-pages] [--no-big] [--px 64|32] [--page 4096x2048]
//                         [--workers 3] [--quality 128] [--busy] [--bleed]
// node tools/nets/gen.mjs --dataset <dir> [--n 600] [--deg 6] [--seed 1] [--no-layout] [--missing k] [--broken k] [--bad-links k]
//                         [--kinds]
//   (a dataset for the converter: the wwiznet folder and each node's picture as a file, img/<id>.png; makeDataset below;
//   --kinds: its links in three kinds with the studio's hints, step 17)
// A seeded test network (tools/nets/SPEC.md, "The test set"): a wwiznet folder of n nodes in clusters, three layouts
// (default, ring, flat), links mostly within a cluster with skewed weights, config.json (version 1) and
// data_description.txt; each node's 512-pixel picture (its tile drawn large, a PNG) in bundles (big/big-00.bin ..., at most
// 256 MB each, their index in the pack: tools/nets/SPEC.md, "The bundles"); the pack (net.bin, through pack.mjs's
// packFolder: NETK run in Node); and its thumbnails, each a tile of the node's colour with its number, on KTX2 picture
// pages (pages/page-00.bin ...: ETC1S, grouped by where their nodes sit, encoded by the encoder the app ships in worker
// threads). The pages' size by NETK.pageFor: up to 30,000 nodes with pictures 64 px thumbnails on 4,096 x 2,048 pages
// (2,048 a page), more 32 px on 4,096 x 2,048 (8,192 a page); --px and --page choose others, a page of at most 12,582,912
// texels (pages.mjs, ENC_MAX: the encoder refuses more). A page the encoder refuses stops the set, saying which and its size.
// --busy draws each thumbnail as a photograph would be (shading and grain: the encoder's size and time on real pictures);
// --bleed also reads page 0 back level by level and prints how far each level is from its own box-filtered mip.
// The same seed gives the same bytes. The set is 50 MB and more for 100,000 nodes: write it outside the repository.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { NETK } from './netk.mjs';
import { NETC } from './netc.mjs';
import { encode, drawPage, transcode, bleed, bigPicture, pngIndexed, FORMAT, ENC, ENC_MAX } from './pages.mjs';
const SELF = fileURLToPath(import.meta.url);

// a seeded xorshift: () -> [0, 1)
export const rng = seed => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; };
const hsl = (h, s, l) => { const k = n => (n + h * 12) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); };
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
// the tables' texts and each node's colour: { nodes, edges, config, description, rgb (Uint8Array, 3 a node) }
export function genTables(o = {}) {
  const n = o.n || 100000, deg = o.deg || 6, R = rng(o.seed || 1), f = NETK.f32;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
  const K = Math.max(3, Math.round(Math.sqrt(n) / 5)), wt = Array.from({ length: K }, () => 0.3 + R() ** 2), tw = wt.reduce((a, b) => a + b, 0);
  const cen = Array.from({ length: K }, () => [0, 0, 0].map(() => (R() * 2 - 1) * 10)), rad = Array.from({ length: K }, () => 0.6 + R());
  const hue = Array.from({ length: K }, (_, k) => (k * 0.618034) % 1);
  const of = new Uint32Array(n), rgb = new Uint8Array(3 * n), members = Array.from({ length: K }, () => []);
  const rows = ['id\tname\tgroup_c\tx\ty\tz\tx_ring\ty_ring\tz_ring\tx_flat\ty_flat\tz_flat\tcolor\tscore_n\ttags_a\timage\turl'];
  const TAGS = ['alpha', 'beta', 'gamma', 'delta'];
  for (let i = 0; i < n; i++) {
    let r = R() * tw, k = 0;
    while (k < K - 1 && (r -= wt[k]) > 0) k++;
    of[i] = k; members[k].push(i);
    const p = cen[k].map(c => c + gauss() * rad[k]), a = (k / K) * Math.PI * 2, ring = [Math.cos(a) * 14 + gauss() * 0.8, gauss() * 0.8, Math.sin(a) * 14 + gauss() * 0.8];
    const c = hsl(hue[k], 0.65, 0.35 + R() * 0.3);
    rgb.set(c, 3 * i);
    const id = 'n' + String(i).padStart(6, '0'), tags = TAGS.filter(() => R() < 0.3).join(',');
    rows.push([id, 'Node ' + i, 'cluster ' + k, f(p[0]), f(p[1]), f(p[2]), f(ring[0]), f(ring[1]), f(ring[2]), f(p[0]), f(p[1]), '0', hex(c), f(R() * 100), tags, `img/${id}.png`, `https://example.org/n/${id}`].join('\t'));
  }
  const edges = ['source\ttarget\tweight'], id = i => 'n' + String(i).padStart(6, '0');
  for (let i = 0; i < n; i++) for (let j = 0; j < deg / 2; j++) {
    const ms = members[of[i]], t = R() < 0.85 && ms.length > 1 ? ms[Math.floor(R() * ms.length)] : Math.floor(R() * n);
    edges.push(`${id(i)}\t${id(t)}\t${f(Math.round(R() ** 3 * 1000) / 1000)}`);
  }
  const config = { version: 1, exportType: 'asdf10k-local-storage', dataset: 'nets-test', nodeLayout: 'default', lastUsedPreset: 'studio',
    presets: { studio: { nodeColorAttribute: 'original', nodeSizeAttribute: 'score_n', edgeOpacity: 0.06, edgeBlending: 'additive' } } };
  const description = `A made-up test network (tools/nets/gen.mjs, seed ${o.seed || 1}): ${n} nodes in ${K} clusters, about ${deg} links a node, mostly within a cluster, weights skewed towards 0. Three layouts: default (the clusters in a box), ring (round a circle), flat (the default's x and y, z 0). Its pictures are coloured tiles with each node's number. Nothing in it is real data.\n`;
  return { nodes: rows.join('\n') + '\n', edges: edges.join('\n') + '\n', config: JSON.stringify(config, null, 2) + '\n', description, rgb, n };
}
// the pages: for each page, its cells and the nodes on them. pic: each node's slot (NETK.slots / the pack's pic)
export const pageLists = NETC.pageLists;   // (the conversion module's own: tools/studio/engine/netconv.js)
// a page's colours: its k-th thumbnail's at 3 k (from each node's, rgb)
export const pageRGB = (L, rgb) => { const c = new Uint8Array(3 * L.nodes.length); L.nodes.forEach((i, k) => c.set(rgb.subarray(3 * i, 3 * i + 3), 3 * k)); return c; };
// one page drawn and encoded (in a worker thread, or here): L { nodes, cells }, c its colours (pageRGB) -> { bytes, ms,
// rgba (with o.keep) }
export async function makePage(L, c, head, o = {}) {
  const rgba = drawPage(head.w, head.h, head.px, L.cells, k => [c[3 * k], c[3 * k + 1], c[3 * k + 2]], k => L.nodes[k], o.busy);
  const r = await encode(rgba, head.w, head.h, o);
  return o.keep ? Object.assign(r, { rgba }) : r;
}

// ---- a dataset as a person would bring one to the converter (tools/nets/convert.mjs, the studio's Upload pane): the
// wwiznet folder with each node's picture as a file of its own (img/<id>.png, named by the image column). Its pictures come
// in four shapes (640 x 480, 360 x 640, 300 x 300, 900 x 220), each its node's colour with a darker band at its bottom, a
// frame and the node's number in its middle (photo's pixels: the tests compute what each thumbnail should be from them).
// o: { n (600), deg, seed, layout (false: no x, y, z columns, so the converter lays it out), missing (that many nodes'
// files not written), broken (that many written as bytes that are no picture), badLinks (that many links naming an id
// the nodes lack) } -> { n, dir, ids, rgb, shapes, missing: [node], broken: [node] }
export const SHAPES = [[640, 480], [360, 640], [300, 300], [900, 220]];
export function photoPixels(rgb, num, w, h) {
  const [r, g, b] = rgb, dark = 0.299 * r + 0.587 * g + 0.114 * b < 140, z = Math.max(2, Math.round(Math.min(w, h) / 40)), band = Math.round(h / 8), s = String(num);
  const tw = (s.length * 4 - 1) * z, tx = (w - tw) >> 1, ty = (h - band - 5 * z) >> 1;
  const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
  const pal = [[r, g, b], [Math.round(r * 0.55), Math.round(g * 0.55), Math.round(b * 0.55)], dark ? [255, 255, 255] : [0, 0, 0]];
  return { pal, px: (x, y) => {
    if (y >= h - band || x < z || y < z || x >= w - z) return 1;
    const dx = x - tx, dy = y - ty, d = Math.floor(dx / (4 * z));
    if (dx < 0 || dy < 0 || dy >= 5 * z || d >= s.length || dx % (4 * z) >= 3 * z) return 0;
    return DIG[s.charCodeAt(d) - 48][Math.floor(dy / z) * 3 + Math.floor((dx % (4 * z)) / z)] === '1' ? 2 : 0;
  } };
}
export function makeDataset(dir, o = {}) {
  const n = o.n || 600, G = genTables({ n, deg: o.deg || 6, seed: o.seed || 1 }), R = rng((o.seed || 1) + 7);
  fs.mkdirSync(path.join(dir, 'img'), { recursive: true });
  let nodes = G.nodes;
  if (o.layout === false) nodes = nodes.split('\n').map(l => (l ? l.split('\t').filter((_, c) => c < 3 || c > 11).join('\t') : l)).join('\n');
  let edges = G.edges, config = G.config;
  // (o.kinds, step 17: a kind column on the links, mention, series and looks in turn, named by the preset with a hint, so
  // a conversion carries the kinds and the hints into a version 2 pack)
  const K3 = ['mention', 'series', 'looks'];
  if (o.kinds) {
    const er = edges.trim().split('\n');
    edges = [er[0] + '\tkind', ...er.slice(1).map((r, k) => r + '\t' + K3[k % 3])].join('\n') + '\n';
    const C = JSON.parse(config); Object.assign(C.presets[C.lastUsedPreset], { edgeKindAttribute: 'kind', edgeKindsOff: ['looks'], layoutLabels: { default: 'clusters' } }); config = JSON.stringify(C, null, 2) + '\n';
  }
  for (let k = 0; k < (o.badLinks || 0); k++) edges += `n${String(k).padStart(6, '0')}\tnobody-${k}\t0.5${o.kinds ? '\tmention' : ''}\n`;
  for (const [f, t] of [['nodes.tsv', nodes], ['edges.tsv', edges], ['config.json', config], ['data_description.txt', G.description]]) fs.writeFileSync(path.join(dir, f), t);
  const pick = k => { const s = new Set(); while (s.size < Math.min(k, n)) s.add(Math.floor(R() * n)); return [...s].sort((a, b) => a - b); };
  const missing = pick(o.missing || 0), broken = pick((o.missing || 0) + (o.broken || 0)).filter(i => !missing.includes(i)).slice(0, o.broken || 0);
  const ids = Array.from({ length: n }, (_, i) => 'n' + String(i).padStart(6, '0')), shapes = [];
  for (let i = 0; i < n; i++) {
    const [w, h] = SHAPES[i % SHAPES.length], f = path.join(dir, 'img', ids[i] + '.png');
    shapes.push([w, h]);
    if (missing.includes(i)) continue;
    if (broken.includes(i)) { fs.writeFileSync(f, Buffer.from('this is no picture ' + i)); continue; }
    const P = photoPixels([G.rgb[3 * i], G.rgb[3 * i + 1], G.rgb[3 * i + 2]], i, w, h);
    fs.writeFileSync(f, pngIndexed(w, h, 2, P.pal, P.px));
  }
  return { n, dir, ids, rgb: G.rgb, shapes, missing, broken };
}

if (!isMainThread) {
  // (a worker thread: pages asked for one at a time)
  parentPort.on('message', async m => {
    try { const r = await makePage(m.L, m.rgb, m.head, m.o); parentPort.postMessage({ id: m.id, ok: true, bytes: r.bytes, ms: r.ms }, [r.bytes.buffer]); }
    catch (e) { parentPort.postMessage({ id: m.id, ok: false, err: String(e && e.stack || e) }); }
  });
}
// a whole set written to out: the tables, the bundles of 512-pixel pictures, the pack, the pages. o: { n, deg, seed, pages
// (false: none), big (false: none), bigPx (512), page ({ w, h, px }: NETK.pageFor the count by default), workers (worker
// threads for the pages; 0: here), quality, busy, quiet } -> { n, m, fp, bytes, pages: [bytes], big: [bytes], page }
export async function makeSet(out, o = {}) {
  const { packFolder } = await import('./pack.mjs');
  const n = o.n || 100000, say = o.quiet ? () => {} : s => console.log(s);
  fs.mkdirSync(out, { recursive: true });
  let t = performance.now();
  const G = genTables({ n, deg: o.deg || 6, seed: o.seed || 1 });
  for (const [f, k] of [['nodes.tsv', 'nodes'], ['edges.tsv', 'edges'], ['config.json', 'config'], ['data_description.txt', 'description']]) fs.writeFileSync(path.join(out, f), G[k]);
  say(`tables: ${n} nodes, ${(G.nodes.length / 1e6).toFixed(1)} + ${(G.edges.length / 1e6).toFixed(1)} MB, ${Math.round(performance.now() - t)} ms`);
  // (every node of the generated set has a picture: its image column names one for each)
  const page = o.page || NETK.pageFor(n), res = { page, pages: [], big: [] };
  let big = null;
  if (o.big !== false) {
    t = performance.now();
    const px = o.bigPx || 512, B = NETK.bundles(n, i => bigPicture([G.rgb[3 * i], G.rgb[3 * i + 1], G.rgb[3 * i + 2]], i, px), { px, type: 'image/png' });
    fs.mkdirSync(path.join(out, 'big'), { recursive: true });
    B.files.forEach((f, b) => { const fd = fs.openSync(path.join(out, 'big', `big-${String(b).padStart(2, '0')}.bin`), 'w'); try { for (const u of f.parts) fs.writeSync(fd, u); } finally { fs.closeSync(fd); } res.big.push(f.bytes); });
    big = { px: B.px, type: B.type, files: B.files.map(f => f.bytes), at: B.at };
    say(`bundles: ${B.count} pictures of ${px} px, ${(B.bytes / 1e6).toFixed(2)} MB in ${B.files.length} bundle${B.files.length === 1 ? '' : 's'}, ${Math.round(performance.now() - t)} ms`);
  }
  t = performance.now();
  const r = packFolder(out, { out: path.join(out, 'net.bin'), page, big });
  Object.assign(res, { n: r.n, m: r.m, fp: r.fp, bytes: r.bytes });
  say(`pack: ${(r.bytes / 1e6).toFixed(2)} MB, ${r.m} links, fingerprint ${r.fp}, ${Math.round(performance.now() - t)} ms${r.warn.length ? '; ' + r.warn.join('; ') : ''}`);
  if (o.pages === false) return res;
  fs.mkdirSync(path.join(out, 'pages'), { recursive: true });
  const P = NETK.load(fs.readFileSync(path.join(out, 'net.bin'))), head = P.head.pics, lists = pageLists(P.pic, head.per);
  const nw = o.workers === 0 ? 0 : Math.max(1, Math.min(o.workers || Math.max(1, os.cpus().length - 1), lists.length));
  say(`pages: ${lists.length} of ${head.w} x ${head.h}, ${head.per} thumbnails of ${head.px} px each, ${nw ? nw + ' worker threads' : 'here'}`);
  t = performance.now();
  const sizes = [], times = [], q = { quality: o.quality || ENC.quality, busy: !!o.busy };
  const gb = v => v.toLocaleString('en-GB'), why = (L, e) => new Error(`page ${L.page} of ${lists.length} (${gb(head.w)} x ${gb(head.h)}, ${gb(L.nodes.length)} thumbnails of ${head.px} px) not made: ${String(e && e.message || e).split('\n')[0].replace(/^Error: /, '')}`);
  const done = (L, bytes, ms) => {
    fs.writeFileSync(path.join(out, 'pages', `page-${String(L.page).padStart(2, '0')}.bin`), bytes);
    sizes.push(bytes.length); times.push(ms); res.pages[L.page] = bytes.length;
    say(`  page ${L.page}: ${L.nodes.length} thumbnails, ${(bytes.length / 1e6).toFixed(2)} MB, ${(ms / 1000).toFixed(1)} s`);
  };
  if (!nw) for (const L of lists) { let m; try { m = await makePage(L, pageRGB(L, G.rgb), head, q); } catch (e) { throw why(L, e); } done(L, m.bytes, m.ms); }
  else {
    const W = Array.from({ length: nw }, () => new Worker(SELF)), todo = lists.slice();
    await Promise.all(W.map(w => new Promise((ok, no) => {
      const go = () => {
        const L = todo.shift();
        if (!L) { w.terminate(); ok(); return; }
        w.once('message', m => { if (!m.ok) { for (const x of W) x.terminate(); no(why(L, m.err)); return; } done(L, m.bytes, m.ms); go(); });
        w.postMessage({ id: L.page, L: { nodes: L.nodes, cells: L.cells }, rgb: pageRGB(L, G.rgb), head, o: q });
      };
      go();
    })));
  }
  const tot = sizes.reduce((a, b) => a + b, 0);
  say(`pages: ${(tot / 1e6).toFixed(2)} MB in all, ${(tot / Math.max(1, sizes.length) / 1e6).toFixed(2)} MB a page, ${(times.reduce((a, b) => a + b, 0) / Math.max(1, times.length) / 1000).toFixed(1)} s a page on one thread, ${((performance.now() - t) / 1000).toFixed(1)} s in all`);
  res.G = G; res.P = P; res.lists = lists;
  return res;
}
if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
  if (arg('--dataset')) {
    // (a dataset with picture files, for the converter: makeDataset)
    const r = makeDataset(arg('--dataset'), { n: +arg('--n', 600), deg: +arg('--deg', 6), seed: +arg('--seed', 1), layout: !A.includes('--no-layout'), missing: +arg('--missing', 0), broken: +arg('--broken', 0), badLinks: +arg('--bad-links', 0), kinds: A.includes('--kinds') });
    console.log(`a dataset of ${r.n} nodes with picture files in ${r.dir}${r.missing.length ? `, ${r.missing.length} missing` : ''}${r.broken.length ? `, ${r.broken.length} no picture` : ''}`);
    process.exit(0);
  }
  const out = arg('--out'), n = +arg('--n', 100000), seed = +arg('--seed', 1), deg = +arg('--deg', 6), q = +arg('--quality', ENC.quality), busy = A.includes('--busy');
  if (!out) { console.log('usage: node tools/nets/gen.mjs --out <dir> [--n 100000] [--deg 6] [--seed 1] [--no-pages] [--no-big] [--px 64|32] [--page 4096x2048] [--workers 3] [--quality 128] [--busy] [--bleed]'); process.exit(2); }
  // (the pages' size: NETK.pageFor the count, unless --px or --page say: --px alone keeps the rule's 4,096 x 2,048 page)
  let page = NETK.pageFor(n);
  if (arg('--px')) page = { w: 4096, h: 2048, px: +arg('--px') };
  if (arg('--page')) { const [w, h] = arg('--page').split('x').map(Number); page = { w, h, px: page.px }; }
  if (!(page.w > 0 && page.h > 0 && page.px > 0 && page.w % page.px === 0 && page.h % page.px === 0 && Number.isInteger(Math.log2(page.w / page.px)) && Number.isInteger(Math.log2(page.h / page.px)))) { console.log(`a ${page.w} x ${page.h} page of ${page.px} px thumbnails: the page must hold a whole power-of-two grid of them (each side a power of two times --px, as 4,096 / 64 = 64; so no 48 px), or its mip levels mix thumbnails`); process.exit(2); }
  if (!A.includes('--no-pages') && page.w * page.h > ENC_MAX) { console.log(`a ${page.w} x ${page.h} page is ${(page.w * page.h).toLocaleString('en-GB')} texels: the encoder takes at most ${ENC_MAX.toLocaleString('en-GB')} (4,096 x 3,072) in one page`); process.exit(2); }
  const r = await makeSet(out, { n, deg, seed, page, pages: !A.includes('--no-pages'), big: !A.includes('--no-big'), workers: +arg('--workers', Math.max(1, os.cpus().length - 1)), quality: q, busy })
    .catch(e => { console.log(String(e && e.message || e)); process.exit(1); });
  if (A.includes('--bleed') && r.lists) {
    const { G, P, lists } = r, head = P.head.pics, L = lists[0], src = await makePage(L, pageRGB(L, G.rgb), head, { quality: q, keep: true, busy });
    const used = new Set(L.cells), T0 = performance.now(), E = await transcode(fs.readFileSync(path.join(out, 'pages', 'page-00.bin')), FORMAT.ETC1), etc = performance.now() - T0;
    const R2 = await transcode(fs.readFileSync(path.join(out, 'pages', 'page-00.bin')), FORMAT.RGBA, 7);
    console.log(`page 0 read back: ${E.count} levels, to ETC1 in ${etc.toFixed(0)} ms (${(E.levels.reduce((a, l) => a + l.data.length, 0) / 1e6).toFixed(2)} MB on the GPU)`);
    for (const b of bleed(src.rgba, head.w, head.h, head.px, R2.levels, c => used.has(c)))
      console.log(`  level ${b.level} (${b.w} x ${b.h}, a thumbnail ${b.cell} texels): off by ${b.rms.toFixed(1)} RMS, on the cells' edges ${b.edge.toFixed(1)}; a cell's mean colour, 99%: ${b.cell99.toFixed(1)}`);
  }
}
