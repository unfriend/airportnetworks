// The place for the meme set's `looks` links (tools/nets/SPEC.md, "The meme set"): pictures that look alike, from picture
// embeddings made elsewhere (no model is installed or run here). An embeddings file is read and each picture's nearest k
// (cosine) kept; a pair kept from either side is one link at the higher score.
//   import { readEmbeddings, nearest } from './looks.mjs';
// The file: raw little-endian float32 (.f32 or .bin; the better form for 30,000 pictures) with the keys one a line in a file
// of the same name ending .ids.txt, the dimension the floats over the keys; or text, one picture a line, its key first,
// then its numbers, split by tabs, commas or spaces (a header line whose second cell is no number is skipped), read a line
// at a time into one Float32Array. A key is the entry's KYM id, or a picture's file name that is that id (7, 7.jpg,
// img/7.jpg, images/7.jpg, images-7.jpg, imagesSmall_7.jpg); any other key (2023-05-07.jpg, photo-12.jpg) names no entry
// and is counted and named in the report.
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
const SELF = fileURLToPath(import.meta.url);

// -> { keys: [text], dim, v: Float32Array (keys x dim, each row of length 1), bad: [lines left out, with why] }
export function readEmbeddings(file) {
  const bad = [];
  let keys = [];
  if (/\.(f32|bin)$/i.test(file)) {
    const idf = file.replace(/\.(f32|bin)$/i, '.ids.txt');
    keys = fs.readFileSync(idf, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const b = fs.readFileSync(file);
    const all = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
    if (!keys.length || all.length % keys.length) throw new Error(`${file}: ${all.length} floats do not split evenly over ${keys.length} keys`);
    const dim = all.length / keys.length;
    return finish(keys, dim, all, bad);
  }
  let dim = 0, all = new Float32Array(0), n = 0;
  eachLine(file, (line, k) => {
    if (!line.trim()) return;
    const c = line.trim().split(/[\t, ]+/);
    if (k === 0 && c.length > 1 && !Number.isFinite(+c[1])) return;   // (a header)
    const v = c.slice(1).map(Number);
    if (!v.length || v.some(x => !Number.isFinite(x))) { if (bad.length < 100) bad.push(`line ${k + 1}: not all numbers`); return; }
    if (!dim) { dim = v.length; all = new Float32Array(dim * 1024); }
    if (v.length !== dim) { if (bad.length < 100) bad.push(`line ${k + 1}: ${v.length} numbers, not ${dim}`); return; }
    if ((n + 1) * dim > all.length) { const b = new Float32Array(all.length * 2); b.set(all); all = b; }
    all.set(v, n * dim); n++;
    keys.push(c[0]);
  });
  return finish(keys, dim, all.subarray(0, n * dim), bad);
}
// a text file's lines, read 1 MB at a time (never the whole file as one string): fn(line, index)
function eachLine(file, fn) {
  const fd = fs.openSync(file, 'r'), buf = Buffer.alloc(1 << 20), dec = new TextDecoder('utf-8');
  let rest = '', k = 0, got;
  try {
    while ((got = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      const parts = (rest + dec.decode(buf.subarray(0, got), { stream: true })).split(/\r?\n/);
      rest = parts.pop();
      for (const line of parts) fn(line, k++);
    }
    rest += dec.decode();
    if (rest) fn(rest.replace(/\r$/, ''), k++);
  } finally { fs.closeSync(fd); }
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
// a picture's key -> the KYM id it names (7, '7.jpg', 'img/7.jpg', 'images/7.jpg', 'images-7.jpg', 'imagesSmall_7.jpg' ->
// 7), or null: the file name must be the id, with only a picture's extension or the dump's images prefix
export const keyId = k => { const m = /^(?:[^\/\\]*[\/\\])*(?:images?(?:[-_ ]?small)?[-_])?(\d+)(?:\.(?:jpe?g|png|gif|webp|avif|heic|bmp))?$/i.exec(String(k).trim()); return m ? +m[1] : null; };

// each row's k nearest by cosine, brute force (30,000 pictures of 512 numbers: about 4.5e11 multiply-adds; four rows at a
// time against each picture, so each is read once for four: about 5 minutes in Node on this machine on one thread, against
// 11 one row at a time; the sums the same, each row's in the same order; progress(i, n) is told before each row)
// -> { links: Map 'i j' (i < j) -> score, best: [[score, j] ...] a row }
export function nearest(E, k = 5, min = -1, progress = null) {
  return linksOf(rowsNear(E.v, E.keys.length, E.dim, k, min, 0, E.keys.length, progress));
}
// the same on several threads (worker threads, each a share of the rows; the same answer): -> a Promise of it
export async function nearestThreads(E, k = 5, min = -1, threads = 2, progress = null) {
  const n = E.keys.length, dim = E.dim;
  if (threads < 2 || n < 2000) return nearest(E, k, min, progress);
  const sab = new SharedArrayBuffer(n * dim * 4), v = new Float32Array(sab);
  v.set(E.v.subarray(0, n * dim));
  const cut = t => Math.round(n * t / threads), done = new Array(threads).fill(0);
  const parts = await Promise.all(Array.from({ length: threads }, (_, t) => new Promise((res, rej) => {
    const w = new Worker(SELF, { workerData: { sab, n, dim, k, min, from: cut(t), to: cut(t + 1) } });
    w.on('message', m => { if (m.at != null) { done[t] = m.at - cut(t); if (progress) progress(done.reduce((a, b) => a + b, 0), n); } else res(m.best); });
    w.on('error', rej);
    w.on('exit', c => { if (c) rej(new Error(`a nearest worker stopped (${c})`)); });
  })));
  return linksOf([].concat(...parts));
}
// rows from..to: each one's k nearest of all n, four rows at a time -> [[score, j] ...] a row
function rowsNear(v, n, dim, k, min, from, to, progress) {
  const best = [], R = 4, sc = Array.from({ length: R }, () => new Float32Array(n));
  for (let i0 = from; i0 < to; i0 += R) {
    const r = Math.min(R, to - i0);
    for (let q = 0; q < r; q++) if (progress) progress(i0 + q, n);
    const a0 = i0 * dim, a1 = a0 + dim, a2 = a1 + dim, a3 = a2 + dim;
    const c0 = sc[0], c1 = sc[1], c2 = sc[2], c3 = sc[3];
    for (let j = 0; j < n; j++) {
      const b = j * dim;
      let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
      if (r === R) for (let d = 0; d < dim; d++) { const x = v[b + d]; s0 += v[a0 + d] * x; s1 += v[a1 + d] * x; s2 += v[a2 + d] * x; s3 += v[a3 + d] * x; }
      else for (let d = 0; d < dim; d++) { const x = v[b + d]; s0 += v[a0 + d] * x; if (r > 1) s1 += v[a1 + d] * x; if (r > 2) s2 += v[a2 + d] * x; }
      c0[j] = s0; c1[j] = s1; c2[j] = s2; c3[j] = s3;
    }
    for (let q = 0; q < r; q++) {
      const i = i0 + q, row = sc[q];
      row[i] = -Infinity;
      const top = [];
      for (let j = 0; j < n; j++) {
        const s = row[j];
        if (s < min || (top.length === k && s <= top[k - 1][0])) continue;
        let p = top.length < k ? top.length : k - 1;
        top[p] = [s, j];
        while (p > 0 && top[p - 1][0] < top[p][0]) { const t = top[p - 1]; top[p - 1] = top[p]; top[p] = t; p--; }
      }
      best.push(top);
    }
  }
  return best;
}
// each row's best -> the links, a pair kept from either side once at the higher score
function linksOf(best) {
  const links = new Map();
  best.forEach((top, i) => { for (const [s, j] of top) { const key = i < j ? i + ' ' + j : j + ' ' + i, o = links.get(key); if (o === undefined || s > o) links.set(key, s); } });
  return { links, best };
}
if (!isMainThread && workerData && workerData.sab) {
  const { sab, n, dim, k, min, from, to } = workerData;
  let last = 0;
  const best = rowsNear(new Float32Array(sab), n, dim, k, min, from, to, i => { if (i - last >= 500) { last = i; parentPort.postMessage({ at: i }); } });
  parentPort.postMessage({ best });
}
