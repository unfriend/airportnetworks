// node tools/nets/gen.mjs --out <dir> [--n 100000] [--deg 6] [--seed 1] [--no-pages] [--workers 3] [--quality 128] [--busy] [--bleed]
// A seeded test network (tools/nets/SPEC.md, "The test set"): a wwiznet folder of n nodes in clusters, three layouts
// (default, ring, flat), links mostly within a cluster with skewed weights, config.json (version 1) and
// data_description.txt; the pack (net.bin, through pack.mjs's packFolder: NETK run in Node); and its thumbnails, each a
// tile of the node's colour with its number, on KTX2 picture pages (pages/page-00.bin ...: ETC1S, 4,096 x 2,048 px, 8,192
// thumbnails of 32 px, grouped by where their nodes sit, encoded by the encoder the app ships in worker threads).
// --busy draws each thumbnail as a photograph would be (shading and grain: the encoder's size and time on real pictures);
// --bleed also reads page 0 back level by level and prints how far each level is from its own box-filtered mip.
// The same seed gives the same bytes. The set is 50 MB and more for 100,000 nodes: write it outside the repository.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { NETK } from './netk.mjs';
import { encode, drawPage, transcode, bleed, FORMAT, ENC } from './pages.mjs';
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
export function pageLists(pic, per) {
  const by = new Map();
  for (let i = 0; i < pic.length; i++) { if (pic[i] === NETK.NONE) continue; const p = Math.floor(pic[i] / per); if (!by.has(p)) by.set(p, []); by.get(p).push(i); }
  return [...by.keys()].sort((a, b) => a - b).map(p => ({ page: p, nodes: Uint32Array.from(by.get(p)), cells: Uint32Array.from(by.get(p), i => pic[i] % per) }));
}
// a page's colours: its k-th thumbnail's at 3 k (from each node's, rgb)
export const pageRGB = (L, rgb) => { const c = new Uint8Array(3 * L.nodes.length); L.nodes.forEach((i, k) => c.set(rgb.subarray(3 * i, 3 * i + 3), 3 * k)); return c; };
// one page drawn and encoded (in a worker thread, or here): L { nodes, cells }, c its colours (pageRGB) -> { bytes, ms,
// rgba (with o.keep) }
export async function makePage(L, c, head, o = {}) {
  const rgba = drawPage(head.w, head.h, head.px, L.cells, k => [c[3 * k], c[3 * k + 1], c[3 * k + 2]], k => L.nodes[k], o.busy);
  const r = await encode(rgba, head.w, head.h, o);
  return o.keep ? Object.assign(r, { rgba }) : r;
}

if (!isMainThread) {
  // (a worker thread: pages asked for one at a time)
  parentPort.on('message', async m => {
    try { const r = await makePage(m.L, m.rgb, m.head, m.o); parentPort.postMessage({ id: m.id, ok: true, bytes: r.bytes, ms: r.ms }, [r.bytes.buffer]); }
    catch (e) { parentPort.postMessage({ id: m.id, ok: false, err: String(e && e.stack || e) }); }
  });
} else if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
  const out = arg('--out'), n = +arg('--n', 100000), seed = +arg('--seed', 1), deg = +arg('--deg', 6), q = +arg('--quality', ENC.quality), busy = A.includes('--busy');
  if (!out) { console.log('usage: node tools/nets/gen.mjs --out <dir> [--n 100000] [--deg 6] [--seed 1] [--no-pages] [--workers 3] [--quality 128] [--busy] [--bleed]'); process.exit(2); }
  const { packFolder } = await import('./pack.mjs');
  fs.mkdirSync(path.join(out, 'pages'), { recursive: true });
  let t = performance.now();
  const G = genTables({ n, deg, seed });
  for (const [f, k] of [['nodes.tsv', 'nodes'], ['edges.tsv', 'edges'], ['config.json', 'config'], ['data_description.txt', 'description']]) fs.writeFileSync(path.join(out, f), G[k]);
  console.log(`tables: ${n} nodes, ${(G.nodes.length / 1e6).toFixed(1)} + ${(G.edges.length / 1e6).toFixed(1)} MB, ${Math.round(performance.now() - t)} ms`);
  t = performance.now();
  const r = packFolder(out, { out: path.join(out, 'net.bin') });
  console.log(`pack: ${(r.bytes / 1e6).toFixed(2)} MB, ${r.m} links, fingerprint ${r.fp}, ${Math.round(performance.now() - t)} ms${r.warn.length ? '; ' + r.warn.join('; ') : ''}`);
  if (!A.includes('--no-pages')) {
    const P = NETK.load(fs.readFileSync(path.join(out, 'net.bin'))), head = P.head.pics, lists = pageLists(P.pic, head.per);
    const nw = Math.max(1, Math.min(+arg('--workers', Math.max(1, os.cpus().length - 1)), lists.length));
    console.log(`pages: ${lists.length} of ${head.w} x ${head.h}, ${head.per} thumbnails of ${head.px} px each, ${nw} worker threads`);
    t = performance.now();
    const W = Array.from({ length: nw }, () => new Worker(SELF)), todo = lists.slice(), sizes = [], times = [];
    await Promise.all(W.map(w => new Promise((res, rej) => {
      const go = () => {
        const L = todo.shift();
        if (!L) { w.terminate(); res(); return; }
        w.once('message', m => {
          if (!m.ok) { rej(new Error(m.err)); return; }
          fs.writeFileSync(path.join(out, 'pages', `page-${String(L.page).padStart(2, '0')}.bin`), m.bytes);
          sizes.push(m.bytes.length); times.push(m.ms);
          console.log(`  page ${L.page}: ${L.nodes.length} thumbnails, ${(m.bytes.length / 1e6).toFixed(2)} MB, ${(m.ms / 1000).toFixed(1)} s`);
          go();
        });
        w.postMessage({ id: L.page, L: { nodes: L.nodes, cells: L.cells }, rgb: pageRGB(L, G.rgb), head, o: { quality: q, busy } });
      };
      go();
    })));
    const tot = sizes.reduce((a, b) => a + b, 0);
    console.log(`pages: ${(tot / 1e6).toFixed(2)} MB in all, ${(tot / sizes.length / 1e6).toFixed(2)} MB a page, ${(times.reduce((a, b) => a + b, 0) / times.length / 1000).toFixed(1)} s a page on one thread, ${((performance.now() - t) / 1000).toFixed(1)} s in all`);
    if (A.includes('--bleed')) {
      const L = lists[0], src = await makePage(L, pageRGB(L, G.rgb), head, { quality: q, keep: true, busy });
      const used = new Set(L.cells), T0 = performance.now(), E = await transcode(fs.readFileSync(path.join(out, 'pages', 'page-00.bin')), FORMAT.ETC1), etc = performance.now() - T0;
      const R2 = await transcode(fs.readFileSync(path.join(out, 'pages', 'page-00.bin')), FORMAT.RGBA, 7);
      console.log(`page 0 read back: ${E.count} levels, to ETC1 in ${etc.toFixed(0)} ms (${(E.levels.reduce((a, l) => a + l.data.length, 0) / 1e6).toFixed(2)} MB on the GPU)`);
      for (const b of bleed(src.rgba, head.w, head.h, head.px, R2.levels, c => used.has(c)))
        console.log(`  level ${b.level} (${b.w} x ${b.h}, a thumbnail ${b.cell} texels): off by ${b.rms.toFixed(1)} RMS, on the cells' edges ${b.edge.toFixed(1)}; a cell's mean colour, 99%: ${b.cell99.toFixed(1)}`);
    }
  }
}
