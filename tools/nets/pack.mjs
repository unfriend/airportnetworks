// node tools/nets/pack.mjs <wwiznet folder> [--out <file.bin>] [--size <column>] [--weight <column>] [--check]
// A wwiznet folder (nodes.tsv, edges.tsv, config.json and data_description.txt where there) made the binary pack NETD
// draws (tools/nets/SPEC.md, "The pack, byte by byte"), through NETK run in Node (netk.mjs: the very text of the part).
// --out defaults to <folder>/net.bin; --check only says whether that file is what the folder makes now (exit 1 if not).
// A pack already there keeps its pictures' page size and its bundles' index (the 512-pixel pictures in big/: gen.mjs, the
// laptop's converter), which the tables alone cannot give: packed again, or checked, with the same.
// Prints the counts, the bytes, the fingerprint and what was left out (links naming unknown ids, repeated ids).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NETK } from './netk.mjs';
// the folder's files -> NETK.tables's input (texts; a missing config or description null)
export function readFolder(dir) {
  const rd = f => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : null);
  const nodes = rd('nodes.tsv'), edges = rd('edges.tsv');
  if (nodes == null || edges == null) throw new Error(`${dir}: no nodes.tsv or edges.tsv (a wwiznet folder has both)`);
  return { nodes, edges, config: rd('config.json'), description: rd('data_description.txt') };
}
// a folder packed: { bytes, n, m, fp, warn, pack (the bytes) }; o.out writes them there (o.check: compares instead). Without
// o.page and o.big, a pack already at o.out lends its own (o.keep false: not)
export function packFolder(dir, o = {}) {
  if (o.out && o.keep !== false && !o.page && !o.big && fs.existsSync(o.out)) {
    try {
      const Q = NETK.load(fs.readFileSync(o.out));
      if (Q.head.pics) o = Object.assign({}, o, { page: { w: Q.head.pics.w, h: Q.head.pics.h, px: Q.head.pics.px } });
      if (Q.big) o = Object.assign({}, o, { big: { px: Q.head.big.px, type: Q.head.big.type, files: Q.head.big.files, at: Q.big } });
    } catch (e) { /* not a pack it can read: packed afresh */ }
  }
  const T = NETK.tables(readFolder(dir), o), bin = NETK.pack(T, o), P = NETK.load(bin);
  const r = { bytes: bin.length, n: P.n, m: P.m, fp: P.fp, warn: P.head.warn, pack: bin, same: null };
  if (o.out && o.check) r.same = fs.existsSync(o.out) && Buffer.compare(fs.readFileSync(o.out), Buffer.from(bin.buffer, bin.byteOffset, bin.length)) === 0;
  else if (o.out) fs.writeFileSync(o.out, bin);
  return r;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2), arg = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : undefined; };
  const dir = A.find((a, i) => !a.startsWith('--') && !['--out', '--size', '--weight'].includes(A[i - 1]));
  if (!dir) { console.log('usage: node tools/nets/pack.mjs <wwiznet folder> [--out <file.bin>] [--size <column>] [--weight <column>] [--check]'); process.exit(2); }
  const out = arg('--out') || path.join(dir, 'net.bin'), t = performance.now();
  const r = packFolder(dir, { out, check: A.includes('--check'), size: arg('--size'), weight: arg('--weight') });
  console.log(`${r.n} nodes, ${r.m} links: ${(r.bytes / 1e6).toFixed(2)} MB, fingerprint ${r.fp}, ${Math.round(performance.now() - t)} ms`);
  for (const w of r.warn) console.log('  ' + w);
  if (A.includes('--check')) { console.log(r.same ? `${out} is current` : `${out} is not what the folder makes now`); process.exit(r.same ? 0 : 1); }
  console.log('wrote ' + out);
}
