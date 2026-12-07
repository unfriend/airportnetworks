// node tools/nets/convert.mjs <wwiznet folder | ZIP of one> --out <dir> [--seed 1] [--webp] [--quality 0.85] [--workers N]
//                             [--plan] [--cache <dir> [--seconds N]]
// A dataset made a Data network's set on a laptop with Node (tools/nets/SPEC.md, "The conversion (slice N3)"): the same
// conversion as the studio's Upload pane, through the same module (tools/studio/engine/netconv.js, netc.mjs): the tables
// as given (nodes.tsv with a seeded layout's x, y, z added where the set has none, up to 50,000 nodes), the thumbnails on
// KTX2 ETC1S picture pages (pages/), the pictures at 512 px in bundles (big/, JPEG, or WebP with --webp) and the pack
// (net.bin, written last). Then node tools/studio/push.mjs puts the folder on a relay (as a scene's folder, or inside one).
// The pictures are read as the studio's page reads them: the module's own picture worker, in headless Chromium
// (playwright, as tools/studio/convert.mjs), so a set made here and one made in the page are the same. The pages are
// encoded here in worker threads (--workers, the cores less one) with the encoder the app ships; the layout runs here.
// --plan only says what it would make. Prints the plan, progress, what it skipped (links naming unknown ids, pictures
// missing or unreadable, rows past the limits) and the times. Files already in --out are replaced, and none removed.
// --cache keeps each picture read and each page encoded in a folder of its own (outside --out), so a run stopped by
// --seconds (exit 3, said) or cut short goes on where it stopped when run again with the same --cache: a large set made in
// steps (the meme set: 29,609 pictures, tools/nets/memes/README.md). The set made so is the same as one made in one run.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { NETC, NETC_TEXT } from './netc.mjs';
const SELF = fileURLToPath(import.meta.url);

if (!isMainThread) {
  // (a worker thread: pages encoded one at a time, with the encoder the app ships: pages.mjs, NETC.etc1s)
  const { encode } = await import('./pages.mjs');
  parentPort.on('message', async m => {
    try { const r = await encode(new Uint8Array(m.rgba), m.w, m.h, m.q); parentPort.postMessage({ id: m.id, ok: true, bytes: r.bytes, ms: r.ms }, [r.bytes.buffer]); }
    catch (e) { parentPort.postMessage({ id: m.id, ok: false, err: String(e && e.message || e) }); }
  });
}

// a dataset on disk: a folder (every file but dot files and __MACOSX, at any depth) or a ZIP -> a NETC source
export async function sourceFrom(p) {
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    const list = [], walk = (d, rel) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.') || e.name === '__MACOSX') continue; const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) walk(path.join(d, e.name), r); else if (e.isFile()) list.push(r); } };
    walk(p, '');
    const abs = r => path.join(p, ...r.split('/'));
    return { name: path.basename(path.resolve(p)), list, file: abs, size: r => fs.statSync(abs(r)).size, bytes: async r => new Uint8Array(fs.readFileSync(abs(r))), text: async r => fs.readFileSync(abs(r), 'utf8') };
  }
  const fd = fs.openSync(p, 'r');
  const read = async (off, len) => { const b = Buffer.alloc(len); let got = 0; while (got < len) { const k = fs.readSync(fd, b, got, len - got, off + got); if (!k) break; got += k; } return new Uint8Array(b.buffer, b.byteOffset, got); };
  return NETC.zipSource(path.basename(p).replace(/\.zip$/i, ''), read, st.size).open();
}

// the pictures' engine: headless Chromium running the module's picture worker; each picture fetched by the page from a
// server here and its answer posted back. -> { picture(path, o), close() }
export async function pictureEngine(src, o = {}) {
  let pw = null;
  try { pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch (e) { try { pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); } catch (e2) { /* none */ } }
  const chromium = pw && (pw.chromium || (pw.default && pw.default.chromium));
  if (!chromium) throw new Error('the pictures are read in headless Chromium: playwright is needed (npm i -g playwright; npx playwright install chromium)');
  const back = new Map();   // (an answer's bytes, by its id, as the page posts them)
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end('<!doctype html><title>pictures</title>'); return; }
    if (u.pathname === '/f') {
      const p = u.searchParams.get('p');
      Promise.resolve().then(() => src.bytes(p)).then(b => { res.writeHead(200, { 'Content-Type': 'application/octet-stream' }); res.end(Buffer.from(b.buffer, b.byteOffset, b.length)); }, () => { res.writeHead(404); res.end(); });
      return;
    }
    if (u.pathname === '/r' && req.method === 'POST') { const parts = []; req.on('data', c => parts.push(c)); req.on('end', () => { back.set(u.searchParams.get('id'), Buffer.concat(parts)); res.writeHead(204); res.end(); }); return; }
    res.writeHead(404); res.end();
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  const n = Math.max(1, Math.min(8, (o.workers || os.cpus().length - 1)));
  await page.evaluate(([text, n]) => {
    const C = new Function(text + '\nreturn makeNETC;')()(null, {}), P = C.wpool(C.SRC.pic, n);
    window.__pic = async (id, p, o) => {
      const r = await P.run(Object.assign({ url: location.origin + '/f?p=' + encodeURIComponent(p), most: C.PIC_MAX, px2: C.PIC_PX }, o));
      const res = await fetch('/r?id=' + id, { method: 'POST', body: new Blob([new Uint32Array([r.thumb.byteLength]), r.thumb, r.big]) });
      if (!res.ok) throw new Error('could not be handed back');
      return { w: r.w, h: r.h };
    };
  }, [NETC_TEXT, n]);
  let id = 0;
  return {
    n,
    async picture(p, o) {
      const k = String(++id);
      let r;
      try { r = await page.evaluate(([k, p, o]) => window.__pic(k, p, o), [k, p, o]); }
      catch (e) { back.delete(k); throw new Error(String(e && e.message || e).replace(/^[\s\S]*?Error: /, '').split('\n')[0]); }
      const b = back.get(k); back.delete(k);
      const tl = b.readUInt32LE(0), u = new Uint8Array(b.buffer, b.byteOffset, b.length);
      return { thumb: u.slice(4, 4 + tl), big: u.slice(4 + tl), w: r.w, h: r.h };
    },
    async close() { await browser.close(); await new Promise(r => srv.close(r)); },
  };
}

// the pages' engine: worker threads, one encoder each. -> { encode(rgba, w, h, q), close() }
export function pageEngine(n) {
  const W = Array.from({ length: n }, () => ({ w: new Worker(SELF), job: null })), q = [], wait = new Map();
  let id = 0;
  const next = Wk => { const j = q.shift(); if (!j) { Wk.job = null; return; } Wk.job = j; wait.set(j.id, j); Wk.w.postMessage(j.msg, [j.msg.rgba]); };
  for (const Wk of W) Wk.w.on('message', m => { const j = wait.get(m.id); wait.delete(m.id); if (j) { if (m.ok) j.res(new Uint8Array(m.bytes)); else j.rej(new Error(m.err)); } next(Wk); });
  return {
    n,
    encode: (rgba, w, h, qq) => new Promise((res, rej) => {
      const b = rgba.byteOffset === 0 && rgba.buffer.byteLength === rgba.length ? rgba.buffer : rgba.slice().buffer;
      q.push({ id: ++id, msg: { id, rgba: b, w, h, q: qq }, res, rej });
      const idle = W.find(x => !x.job);
      if (idle) next(idle);
    }),
    close: () => Promise.all(W.map(x => x.w.terminate())),
  };
}

// the engines kept in a cache folder: each picture's answer by its path, size and options, each page's KTX2 by a hash of
// its pixels (a picture's thumbnail and the encoder are the same every time, so a page made again hashes the same).
// -> { picture, encode, hits: { pictures, pages } }
export function cached(dir, src, picture, encode) {
  const hits = { pictures: 0, pages: 0 }, h = x => crypto.createHash('sha1').update(x).digest('hex');
  const file = (kind, k) => path.join(dir, kind, k.slice(0, 2), k + '.bin');
  const keep = (f, parts) => { fs.mkdirSync(path.dirname(f), { recursive: true }); const t = f + '.part'; fs.writeFileSync(t, Buffer.concat(parts)); fs.renameSync(t, f); };
  return {
    hits,
    picture: picture && (async (p, po) => {
      let size = '';
      try { size = src.size ? src.size(p) : ''; } catch (e) { /* (no such file: the engine says why) */ }
      const f = file('pic', h(JSON.stringify([p, size, po])));
      if (fs.existsSync(f)) {
        const b = fs.readFileSync(f), tl = b.readUInt32LE(0), u = new Uint8Array(b.buffer, b.byteOffset, b.length);
        hits.pictures++;
        return { thumb: u.slice(12, 12 + tl), big: u.slice(12 + tl), w: b.readUInt32LE(4), h: b.readUInt32LE(8) };
      }
      const r = await picture(p, po), head = Buffer.alloc(12);
      head.writeUInt32LE(r.thumb.length, 0); head.writeUInt32LE(r.w >>> 0, 4); head.writeUInt32LE(r.h >>> 0, 8);
      keep(f, [head, Buffer.from(r.thumb.buffer, r.thumb.byteOffset, r.thumb.length), Buffer.from(r.big.buffer, r.big.byteOffset, r.big.length)]);
      return r;
    }),
    encode: encode && (async (rgba, w, ht, q) => {
      const f = file('page', h(Buffer.concat([Buffer.from(JSON.stringify([w, ht, q])), Buffer.from(rgba.buffer, rgba.byteOffset, rgba.length)])));
      if (fs.existsSync(f)) { hits.pages++; return new Uint8Array(fs.readFileSync(f)); }
      const bytes = await encode(rgba, w, ht, q);
      if (bytes && bytes.length) keep(f, [Buffer.from(bytes.buffer, bytes.byteOffset, bytes.length)]);
      return bytes;
    }),
  };
}

// the whole conversion: a dataset's path -> its set written to out. o: { seed, type, q, workers, quiet, plan (only the
// plan), cache (a folder: pictures and pages kept, cached()), seconds (stop after so many: 'cancelled', the cache kept) }
// -> convert's answer (and the plan)
export async function convertPath(input, out, o = {}) {
  const say = o.quiet ? () => {} : s => console.log(s);
  const src = await sourceFrom(input), plan = await NETC.inspect(src, o);
  say(describe(plan));
  if (!plan.ok || o.plan) return { plan };
  const cores = Math.max(1, (o.workers || os.cpus().length - 1));
  const pics = plan.pictures ? await pictureEngine(src, { workers: cores }) : null;
  const pages = plan.pictures ? pageEngine(Math.max(1, Math.min(cores, plan.pages))) : null;
  let last = '', lastT = 0;
  const C = o.cache ? cached(o.cache, src, pics ? (p, po) => pics.picture(p, po) : null, pages ? (rgba, w, h, q) => pages.encode(rgba, w, h, q) : null) : null;
  const t0 = Date.now(), stop = o.seconds ? () => Date.now() - t0 > o.seconds * 1000 : null;
  try {
    const r = await NETC.convert(src, Object.assign({}, o, { plan }), {
      conc: (pics ? pics.n : 1) * 2, encoders: pages ? pages.n : 1,
      layout: async (n, ea, eb, lo) => NETC.layout(n, ea, eb, lo),
      picture: C ? C.picture : pics ? (p, po) => pics.picture(p, po) : null,
      encode: C ? C.encode : pages ? (rgba, w, h, q) => pages.encode(rgba, w, h, q) : null,
      stop,
      put: async (p, data) => {
        const f = path.join(out, ...p.split('/'));
        fs.mkdirSync(path.dirname(f), { recursive: true });
        const fd = fs.openSync(f, 'w');
        try { for (const d of Array.isArray(data) ? data : [data]) for (let o = 0; o < d.length;) o += fs.writeSync(fd, d, o, d.length - o); } finally { fs.closeSync(fd); }   // (a short write written on)
      },
      progress: e => {
        const t = Date.now();
        if (o.quiet || (e.stage === last && t - lastT < 2000 && e.done !== e.total)) return;
        last = e.stage; lastT = t;
        if (e.stage === 'layout') say(`  layout ${Math.round(e.done * 100)} %`);
        else if (e.stage === 'pictures') say(`  pictures ${e.done} of ${e.total}`);
        else if (e.stage === 'pages') say(`  pages ${e.done} of ${e.total}`);
      },
    });
    const s = v => (v / 1000).toFixed(1) + ' s';
    say(`made ${out}: ${(r.made.bytes / 1e6).toFixed(1)} MB, ${r.made.pages} pages, ${r.made.bundles} bundles, fingerprint ${r.fp}, ${s(r.ms)}` +
      ` (${Object.entries(r.times).map(([k, v]) => `${k} ${s(v)}`).join(', ')})`);
    if (r.failed.length) say(`  ${r.failed.length} pictures could not be read: ${r.failed.slice(0, 10).map(f => `${f.key} (${f.why})`).join('; ')}${r.failed.length > 10 ? ' ...' : ''}`);
    if (C) say(`  from the cache: ${C.hits.pictures} pictures, ${C.hits.pages} pages`);
    return r;
  } catch (e) {
    if (stop && stop() && /cancelled/.test(String(e && e.message))) { say(`stopped after ${o.seconds} s${C ? `: run it again with --cache ${o.cache} to go on (${C.hits.pictures} pictures and ${C.hits.pages} pages came from it this time)` : ''}`); return { stopped: true, plan }; }
    throw e;
  } finally {
    if (pics) await pics.close();
    if (pages) await pages.close();
  }
}
// a plan in words (the Upload pane's row says the same)
export function describe(p) {
  if (!p.ok) return `${p.name}: cannot convert: ${p.why}`;
  const lines = [`${p.name}: ${p.n.toLocaleString('en-GB')} nodes, ${p.m.toLocaleString('en-GB')} links, ${p.pictures.toLocaleString('en-GB')} pictures`,
    `  makes: the pack, ${p.pages} picture pages${p.page ? ` (${p.page.px} px thumbnails)` : ''}, about ${p.bundles} bundles, about ${p.mb} MB; layout ${p.layout === 'given' ? 'given (' + p.layouts.join(', ') + ')' : 'seeded here'}`];
  const skip = [];
  if (p.skipped) skip.push(`${p.skipped} links naming an id the nodes lack`);
  if (p.dup) skip.push(`${p.dup} node rows repeating an id`);
  if (p.missing) skip.push(`${p.missing} pictures missing (${p.missingList.slice(0, 5).map(m => `${m.key}: ${m.why}`).join('; ')}${p.missing > 5 ? ' ...' : ''})`);
  if (p.over.nodes) skip.push(`${p.over.nodes} nodes past the limit of 100,000`);
  if (p.over.links) skip.push(`${p.over.links} links past the limit of 1,000,000`);
  if (skip.length) lines.push('  skips: ' + skip.join('; '));
  for (const w of p.warn) lines.push('  ' + w);
  return lines.join('\n');
}

if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
  const input = A.find((a, i) => !a.startsWith('--') && !['--out', '--seed', '--quality', '--workers', '--cache', '--seconds'].includes(A[i - 1])), out = arg('--out');
  if (!input || (!out && !A.includes('--plan'))) { console.log('usage: node tools/nets/convert.mjs <wwiznet folder | ZIP> --out <dir> [--seed 1] [--webp] [--quality 0.85] [--workers N] [--plan] [--cache <dir> [--seconds N]]'); process.exit(2); }
  if (arg('--seconds') && !arg('--cache')) console.log('--seconds without --cache: a run stopped starts again from nothing');
  const r = await convertPath(input, out, { seed: +arg('--seed', 1), type: A.includes('--webp') ? 'image/webp' : 'image/jpeg', q: +arg('--quality', 0.85), workers: +arg('--workers', 0) || undefined, plan: A.includes('--plan'),
    cache: arg('--cache'), seconds: +arg('--seconds', 0) || undefined })
    .catch(e => { console.log(String(e && e.message || e)); process.exit(1); });
  process.exit(r.stopped ? 3 : r.plan && !r.plan.ok ? 1 : 0);
}
