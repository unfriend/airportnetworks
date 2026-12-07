// The place for the meme set's `looks` links (tools/nets/SPEC.md, "The meme set"): pictures that look alike, from picture
// embeddings made elsewhere (no model is installed or run here). An embeddings file is read and each picture's nearest k
// (cosine) kept; a pair kept from either side is one link at the higher score.
//   import { readEmbeddings, nearest } from './looks.mjs';
// The file: text, one picture a line, its key first (the entry's KYM id, or a picture's name such as 7.jpg or img/7.jpg),
// then its numbers, split by tabs, commas or spaces (a header line whose second cell is no number is skipped); or raw
// little-endian float32 (.f32 or .bin) with the keys one a line in a file of the same name ending .ids.txt, the dimension
// the floats over the keys.
import fs from 'node:fs';

// -> { keys: [text], dim, v: Float32Array (keys x dim, each row of length 1), bad: [lines left out, with why] }
export function readEmbeddings(file) {
  const bad = [];
  let keys = [], rows = [];
  if (/\.(f32|bin)$/i.test(file)) {
    const idf = file.replace(/\.(f32|bin)$/i, '.ids.txt');
    keys = fs.readFileSync(idf, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const b = fs.readFileSync(file);
    const all = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
    if (!keys.length || all.length % keys.length) throw new Error(`${file}: ${all.length} floats do not split evenly over ${keys.length} keys`);
    const dim = all.length / keys.length;
    return finish(keys, dim, all, bad);
  }
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  let dim = 0;
  lines.forEach((line, k) => {
    if (!line.trim()) return;
    const c = line.trim().split(/[\t, ]+/);
    if (k === 0 && c.length > 1 && !Number.isFinite(+c[1])) return;   // (a header)
    const v = c.slice(1).map(Number);
    if (!v.length || v.some(x => !Number.isFinite(x))) { bad.push(`line ${k + 1}: not all numbers`); return; }
    if (!dim) dim = v.length;
    if (v.length !== dim) { bad.push(`line ${k + 1}: ${v.length} numbers, not ${dim}`); return; }
    keys.push(c[0]); rows.push(v);
  });
  const all = new Float32Array(rows.length * dim);
  rows.forEach((r, i) => all.set(r, i * dim));
  return finish(keys, dim, all, bad);
}
function finish(keys, dim, v, bad) {
  for (let i = 0; i < keys.length; i++) {
    let s = 0;
    for (let d = 0; d < dim; d++) s += v[i * dim + d] ** 2;
    s = Math.sqrt(s) || 1;
    for (let d = 0; d < dim; d++) v[i * dim + d] /= s;
  }
  return { keys, dim, v, bad };
}
// a picture's key -> the KYM id it names (7, '7.jpg', 'img/7.jpg', 'images/7.jpg' -> 7), or null
export const keyId = k => { const m = /(?:^|[\/\\-])(\d+)(?:\.[a-z0-9]+)?$/i.exec(String(k).trim()); return m ? +m[1] : null; };

// each row's k nearest by cosine, brute force (30,000 pictures of 512 numbers: about 4.6e11 multiply-adds, minutes in
// Node). -> { links: Map 'i j' (i < j) -> score, best: [[score, j] ...] a row }
export function nearest(E, k = 5, min = -1) {
  const n = E.keys.length, dim = E.dim, v = E.v, links = new Map(), best = new Array(n);
  const sc = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = i * dim;
    for (let j = 0; j < n; j++) {
      if (j === i) { sc[j] = -Infinity; continue; }
      let s = 0;
      const b = j * dim;
      for (let d = 0; d < dim; d++) s += v[a + d] * v[b + d];
      sc[j] = s;
    }
    const top = [];
    for (let j = 0; j < n; j++) {
      const s = sc[j];
      if (s < min || (top.length === k && s <= top[k - 1][0])) continue;
      let p = top.length < k ? top.length : k - 1;
      top[p] = [s, j];
      while (p > 0 && top[p - 1][0] < top[p][0]) { const t = top[p - 1]; top[p - 1] = top[p]; top[p] = t; p--; }
    }
    best[i] = top;
    for (const [s, j] of top) { const key = i < j ? i + ' ' + j : j + ' ' + i, o = links.get(key); if (o === undefined || s > o) links.set(key, s); }
  }
  return { links, best };
}
