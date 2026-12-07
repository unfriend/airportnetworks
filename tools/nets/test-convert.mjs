// node tools/nets/test-convert.mjs [--keep <dir>] [--time] [--no-browser]
// The laptop's conversion (tools/studio/engine/netconv.js; tools/nets/SPEC.md, "The conversion (slice N3)"), about a minute:
// in Node, the bundles laid as NETK.bundles lays them, the ZIP reader (stored, deflated, a folder inside, ZIP64's fields) and
// writer (read back, its CRC, ZIP64's end records past 65,535 entries),
// nodes.tsv given a layout reading back as the same floats (blank x, y, z taken as none and replaced), a ZIP entry locked
// with a password refused, a picture's size read from its header (PNG, GIF, BMP, JPEG with EXIF first, WebP VP8X, VP8 and
// VP8L, AVIF; a cut-off one none), one node with blank x, y, z laid out, a row with more cells than its header cut; convert's
// order with pages made here (the tables and a set converted again's pack without pictures only just before its first
// page, the pack last), unreadable pictures stopping a run only once 200 are read, a fault calling abort() while an upload
// hangs; the seeded layout (the same bytes for the same seed, another
// for another, linked nodes nearer than others, no layout refused above 50,000 nodes in words), the rows past the limits
// cut and counted; then a small dataset with real picture files (gen.mjs, makeDataset: 600 nodes, no layout, 3 pictures
// missing, 2 files that are no picture, 4 links naming unknown ids) converted by tools/nets/convert.mjs from its folder and
// from a ZIP of it (the same files, byte for byte), with --cache (a run stopped by --seconds said; from nothing, half the
// cache and all of it the same files; a picture changed under its own name read again; --cache inside the repository
// refused for a dataset outside it), and in headless Chromium by the studio's own code (makeNETC with NETK
// and fflate, convertDataset) from the folder's files and from the ZIP: every file the same as Node's (the pack byte for
// byte, so the layout too), the missing, unreadable and unknown counted and named, not fatal; the page read back with the
// shipped transcoder, each thumbnail within a stated tolerance of its picture's middle square; every bundle's picture read
// back at 512 px at most on its longer side (its own size where smaller); Cancel stops a conversion. --time also measures
// the layout of 50,000 nodes and 150,000 links in Node and in the page's worker, and a 4,096 x 2,048 page of photo-like
// thumbnails encoded in Node and in the page (about two minutes more). --keep writes the dataset and the sets there
// (default: a folder in the system's temporary place, left for the person to clear).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NETK } from './netk.mjs';
import { NETC, NETC_TEXT } from './netc.mjs';
import { makeDataset, photoPixels, genTables, rng } from './gen.mjs';
import { transcode, encode, drawPage, FORMAT } from './pages.mjs';
import { convertPath } from './convert.mjs';
import { parts } from '../engine/parts.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const DIR = arg('--keep') || fs.mkdtempSync(path.join(os.tmpdir(), 'netconv-'));
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const say = s => console.log('  ' + s);
const eq = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.length), Buffer.from(b.buffer, b.byteOffset, b.length)) === 0;

// ---- a ZIP written here (the reader's test): stored or deflated entries, ZIP64's extra field on demand
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zipOf(entries, o = {}) {
  const parts = [], cd = [];
  let off = 0;
  for (const e of entries) {
    const name = Buffer.from(e.path), data = Buffer.from(e.data), deflate = e.deflate !== false && !o.stored, body = deflate ? zlib.deflateRawSync(data) : data;
    const L = Buffer.alloc(30); L.writeUInt32LE(0x04034b50, 0); L.writeUInt16LE(20, 4); L.writeUInt16LE(0x800, 6); L.writeUInt16LE(deflate ? 8 : 0, 8);
    L.writeUInt32LE(crc(data), 14); L.writeUInt32LE(body.length, 18); L.writeUInt32LE(data.length, 22); L.writeUInt16LE(name.length, 26);
    parts.push(L, name, body);
    const z64 = !!o.z64, X = z64 ? Buffer.alloc(28) : Buffer.alloc(0);
    if (z64) { X.writeUInt16LE(1, 0); X.writeUInt16LE(24, 2); X.writeBigUInt64LE(BigInt(data.length), 4); X.writeBigUInt64LE(BigInt(body.length), 12); X.writeBigUInt64LE(BigInt(off), 20); }
    const C = Buffer.alloc(46); C.writeUInt32LE(0x02014b50, 0); C.writeUInt16LE(20, 4); C.writeUInt16LE(20, 6); C.writeUInt16LE(0x800, 8); C.writeUInt16LE(deflate ? 8 : 0, 10);
    C.writeUInt32LE(crc(data), 16); C.writeUInt32LE(z64 ? 0xffffffff : body.length, 20); C.writeUInt32LE(z64 ? 0xffffffff : data.length, 24); C.writeUInt16LE(name.length, 28); C.writeUInt16LE(X.length, 30);
    C.writeUInt32LE(z64 ? 0xffffffff : off, 42);
    cd.push(C, name, X);
    off += L.length + name.length + body.length;
  }
  const cdb = Buffer.concat(cd), E = Buffer.alloc(22);
  E.writeUInt32LE(0x06054b50, 0); E.writeUInt16LE(entries.length, 8); E.writeUInt16LE(entries.length, 10); E.writeUInt32LE(cdb.length, 12); E.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cdb, E]);
}
const memSource = (name, buf) => NETC.zipSource(name, async (o, l) => new Uint8Array(buf.buffer, buf.byteOffset + o, Math.min(l, buf.length - o)), buf.length).open();
const folderFiles = d => { const out = [], walk = (x, r) => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const rr = r ? r + '/' + e.name : e.name; if (e.isDirectory()) walk(path.join(x, e.name), rr); else out.push(rr); } }; walk(d, ''); return out.sort(); };

console.log('the conversion in Node');
{
  // the bundles laid as NETK.bundles lays them (in node order), a new one where the next picture would pass the most
  const R = rng(5), n = 400, sizes = Array.from({ length: n }, () => (R() < 0.1 ? 0 : 1 + Math.floor(R() * 5000)));
  const pic = i => (sizes[i] ? new Uint8Array(sizes[i]).fill(i & 255) : null), want = NETK.bundles(n, pic, { max: 40000, type: 'image/jpeg' }), B = NETC.bundler(n, { max: 40000 });
  const closed = [];
  for (let i = 0; i < n; i++) { const p = pic(i); if (p) { const c = B.add(i, p); if (c) closed.push(c); } }
  const last = B.end(); if (last) closed.push(last);
  ok(eq(B.at, want.at) && B.files.length === want.files.length && B.files.every((b, k) => b === want.files[k].bytes) && B.count === want.count && B.bytes === want.bytes, 'the bundles laid in node order: NETK.bundles\'s index and sizes');
  ok(closed.length === want.files.length && closed.every((c, k) => c.b === k && c.bytes === want.files[k].bytes && c.parts.length === want.files[k].parts.length), 'each bundle handed on as it closes, in order');
}
{
  // the ZIP reader: deflated tables, a stored picture, a folder inside, a file in __MACOSX left to rootOf; ZIP64's fields
  const files = [{ path: 'set/nodes.tsv', data: 'id\tname\nA\tOne\nB\tTwo\n' }, { path: 'set/edges.tsv', data: 'source\ttarget\nA\tB\n' }, { path: 'set/img/a.png', data: new Uint8Array(3000).map((_, i) => i * 7), deflate: false }, { path: '__MACOSX/set/nodes.tsv', data: 'x' }];
  for (const z64 of [false, true]) {
    const S = await memSource('set', zipOf(files, { z64 }));
    ok(S.list.join() === files.map(f => f.path).join(), `the ZIP's directory read${z64 ? ' (ZIP64 fields)' : ''}`, S.list.join());
    const got = await Promise.all(files.map(f => S.bytes(f.path)));
    ok(files.every((f, k) => eq(got[k], typeof f.data === 'string' ? new TextEncoder().encode(f.data) : f.data)), `each entry read back, deflated or stored${z64 ? ' (ZIP64)' : ''}`);
    ok(NETC.rootOf(S.list) === 'set/', 'the dataset\'s folder found inside it (__MACOSX left out)', NETC.rootOf(S.list));
  }
  // the ZIP writer (the Upload pane's download without a relay): read back by the reader, the CRC zlib's, ZIP64's end
  // records past 65,535 entries; unzip -t where the machine has it
  {
    const W = files.map(f => { const data = typeof f.data === 'string' ? new TextEncoder().encode(f.data) : f.data; return { path: 'data/x/' + f.path, data, size: data.length, crc: NETC.crc32(data.subarray(7), NETC.crc32(data.subarray(0, 7), 0)) }; });
    const zbuf = Buffer.concat(NETC.zipParts(W).map(x => (typeof x === 'number' ? Buffer.from(W[x].data) : Buffer.from(x)))), S = await memSource('w', zbuf);
    const back = await Promise.all(W.map(f => S.bytes(f.path)));
    ok(S.list.join() === W.map(f => f.path).join() && W.every((f, k) => eq(back[k], f.data)), 'a ZIP written (stored entries) read back the same');
    ok(!zlib.crc32 || W.every(f => f.crc === zlib.crc32(f.data)), 'its CRC-32 zlib\'s, fed in parts');
    const many = Array.from({ length: 66000 }, (_, i) => { const data = new TextEncoder().encode(String(i)); return { path: `f/${i}`, data, size: data.length, crc: NETC.crc32(data, 0) }; });
    const mbuf = Buffer.concat(NETC.zipParts(many).map(x => (typeof x === 'number' ? Buffer.from(many[x].data) : Buffer.from(x)))), M = await memSource('m', mbuf);
    ok(M.list.length === 66000 && new TextDecoder().decode(await M.bytes('f/65999')) === '65999', 'past 65,535 entries: ZIP64\'s end records, read back', M.list.length);
    const zf = path.join(DIR, 'written.zip');
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(zf, mbuf);
    const t = spawnSync('unzip', ['-tq', zf], { encoding: 'utf8' });
    if (t.error) say('unzip -t: no unzip here, not checked');
    else ok(t.status === 0, 'unzip -t finds no fault in it', (t.stdout + t.stderr).slice(0, 200));
  }
  let why = '';
  try { await memSource('x', Buffer.from('not a zip at all, nothing like one')); } catch (e) { why = e.message; }
  ok(/not a ZIP/.test(why), 'what is no ZIP refused in words', why);
}
{
  // nodes.tsv given a layout: the floats read back as written, a short row filled, CR LF and a BOM taken
  const pos = Float32Array.from([1.5, -2.25, 1e-7, 3.1415927, 0, -0, 123456.789, 7, 8]);
  const t = NETC.addLayout('﻿id\tname\timage\r\nA\tOne\ta.png\r\n\r\nB\r\nC\tThree\t\r\n', pos), T = NETK.tables({ nodes: t, edges: 'source\ttarget\n' });
  const L = NETK.layouts(T).list[0];
  ok(L && L.name === 'default' && [0, 1, 2].every(i => [0, 1, 2].every(a => Object.is(L.c[a].v[i], Math.fround(pos[3 * i + a])))), 'x, y, z added to nodes.tsv read back as the same 32-bit floats', t);
  ok(T.n === 3 && T.nodes.cols.find(c => c.name === 'name').v.join() === 'One,,Three', 'a short row filled before them, so they stay in their columns');
}
{
  // the seeded layout: repeatable, the seed matters, linked nodes nearer than others, odd graphs
  const G = genTables({ n: 3000, deg: 6, seed: 4 }), T = NETK.tables({ nodes: G.nodes, edges: G.edges });
  let t = performance.now();
  const a = NETC.layout(T.n, T.ea, T.eb, { seed: 1 }), ms = performance.now() - t, b = NETC.layout(T.n, T.ea, T.eb, { seed: 1 }), c = NETC.layout(T.n, T.ea, T.eb, { seed: 2 });
  ok(a.length === 3 * T.n && a.every(Number.isFinite), 'the layout: three finite numbers a node');
  ok(eq(new Uint8Array(a.buffer), new Uint8Array(b.buffer)), 'the same input and seed: the same positions, byte for byte');
  ok(!eq(new Uint8Array(a.buffer), new Uint8Array(c.buffer)), 'another seed: other positions');
  const R = rng(3), d = (i, j) => Math.hypot(a[3 * i] - a[3 * j], a[3 * i + 1] - a[3 * j + 1], a[3 * i + 2] - a[3 * j + 2]);
  let ll = 0, rr = 0;
  for (let k = 0; k < T.m; k++) ll += d(T.ea[k], T.eb[k]);
  for (let k = 0; k < 20000; k++) rr += d(Math.floor(R() * T.n), Math.floor(R() * T.n));
  const ratio = (ll / T.m) / (rr / 20000);
  ok(ratio < 0.5, 'linked nodes lie nearer each other than two taken at random (under half as far)', ratio.toFixed(3));
  say(`layout of ${T.n} nodes and ${T.m} links: ${ms.toFixed(0)} ms; a link's length ${ratio.toFixed(3)} of two random nodes' distance`);
  const none = NETC.layout(500, new Uint32Array(0), new Uint32Array(0), { seed: 1 }), one = NETC.layout(1, new Uint32Array(0), new Uint32Array(0), {});
  ok(none.every(Number.isFinite) && new Set(Array.from({ length: 500 }, (_, i) => none[3 * i] + ',' + none[3 * i + 1])).size === 500 && one.every(Number.isFinite), 'no links at all, and one node: finite, every node in a place of its own');
  const star = NETC.layout(2001, Uint32Array.from({ length: 2000 }, () => 0), Uint32Array.from({ length: 2000 }, (_, i) => i + 1), { seed: 1 });
  ok(star.every(Number.isFinite), 'a star of 2,000 (no node matched with a neighbour after the first): finite');
}
{
  // no layout above 50,000 nodes: refused in words; with x, y, z: none needed; rows past the limits cut and counted
  const rows = n => ['id'].concat(Array.from({ length: n }, (_, i) => 'n' + i)).join('\n') + '\n', src = (nodes, edges) => ({ name: 't', list: ['nodes.tsv', 'edges.tsv'], bytes: async p => new TextEncoder().encode(p === 'nodes.tsv' ? nodes : edges) });
  const P = await NETC.inspect(src(rows(50001), 'source\ttarget\nn0\tn1\n'));
  ok(!P.ok && P.layout === 'refused' && /a layout is needed above 50,000 nodes/.test(P.why), 'no layout and 50,001 nodes: refused, saying a layout is needed', P.why);
  const Q = await NETC.inspect(src(rows(50000), 'source\ttarget\nn0\tn1\n'));
  ok(Q.ok && Q.layout === 'seeded', '50,000 nodes and no layout: laid out', Q.why);
  const big = ['id\tx\ty'].concat(Array.from({ length: 100003 }, (_, i) => `n${i}\t${i % 100}\t${Math.floor(i / 100)}`)).join('\n') + '\n';
  const Z = await NETC.inspect(src(big, 'source\ttarget\nn0\tn100002\nn0\tn1\n'));
  ok(Z.ok && Z.n === 100000 && Z.over.nodes === 3 && Z.skipped === 1 && Z.layout === 'given', 'rows past 100,000 nodes left out and counted (a link to one counted as unknown)', JSON.stringify([Z.n, Z.over, Z.skipped, Z.why]));
}

{
  // a layout given with no positions (blank x, y, z): none, laid out here and said, its blank columns giving way to the new
  // x, y, z; a ZIP entry locked with a password refused in words; a picture's size read from its header (PNG, GIF, BMP,
  // JPEG, WebP), so a small file of a huge picture is refused before it is decoded
  const src = (nodes, edges) => ({ name: 't', list: ['nodes.tsv', 'edges.tsv'], bytes: async p => new TextEncoder().encode(p === 'nodes.tsv' ? nodes : edges) });
  const B = await NETC.inspect(src('id\tx\ty\tz\tname\na\t\t\t\tA\nb\t\t\t\tB\nc\t\t\t\tC\n', 'source\ttarget\na\tb\nb\tc\n'));
  ok(B.ok && B.layout === 'seeded' && JSON.stringify(B.drop) === '["x","y","z"]' && B.warn.some(w => /hold no positions/.test(w)), 'blank x, y, z: no layout, laid out here, said', JSON.stringify([B.layout, B.drop, B.warn, B.why]));
  const t = NETC.addLayout('id\tx\ty\tz\tname\na\t\t\t\tA\nb\t\t\t\tB\n', Float32Array.from([1, 2, 3, 4, 5, 6]), B.drop), T = NETK.tables({ nodes: t, edges: 'source\ttarget\n' });
  ok(t.split('\n')[0] === 'id\tname\tx\ty\tz' && T.nodes.cols.find(c => c.name === 'name').v.join() === 'A,B' && NETK.layouts(T).list.length === 1 && NETK.layouts(T).list[0].c[2].v[1] === 6, 'its blank columns dropped, the new x, y, z in their place', JSON.stringify(t));
  const z = zipOf([{ path: 'a.txt', data: 'hello', deflate: false }]), at = z.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
  z.writeUInt16LE(0x801, at + 8);
  let why = '';
  try { await (await memSource('l', z)).bytes('a.txt'); } catch (e) { why = e.message; }
  ok(/locked with a password/.test(why), 'a ZIP entry locked with a password refused in words', why);
  const dims = new Function(NETC.SRC.pic.split('onmessage')[0] + 'return dims;')(), u = a => Uint8Array.from(a);
  const png = Buffer.alloc(24); png.set([0x89, 0x50, 0x4e, 0x47], 0); png.writeUInt32BE(20000, 16); png.writeUInt32BE(15000, 20);
  const gif = Buffer.alloc(10); gif.write('GIF89a'); gif.writeUInt16LE(640, 6); gif.writeUInt16LE(480, 8);
  const bmp = Buffer.alloc(26); bmp.write('BM'); bmp.writeInt32LE(300, 18); bmp.writeInt32LE(-200, 22);
  const jpg = u([0xff, 0xd8, 0xff, 0xe0, 0, 16, ...Buffer.from('JFIF\0'), 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xc2, 0, 17, 8, 0x2e, 0xe0, 0x3a, 0x98, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const wx = Buffer.alloc(30); wx.write('RIFF'); wx.write('WEBPVP8X', 8); wx.writeUIntLE(4095, 24, 3); wx.writeUIntLE(2047, 27, 3);
  const got = [png, gif, bmp, jpg, wx].map(b => JSON.stringify(dims(u(b))));
  ok(got.join() === '[20000,15000],[640,480],[300,200],[15000,12000],[4096,2048]', 'a picture\'s size from its header: PNG, GIF, BMP, JPEG (after its APP0), WebP', got.join(' '));
  // (a JPEG whose EXIF comes before its frame, WebP's VP8 and VP8L, AVIF's ispe (the largest of several), a cut-off JPEG)
  const seg = (m, body) => [0xff, m, (body.length + 2) >> 8, (body.length + 2) & 255, ...body];
  const exif = u([0xff, 0xd8, ...seg(0xe1, [...Buffer.from('Exif\0\0'), ...new Array(3000).fill(7)]), ...seg(0xdb, new Array(65).fill(1)), ...seg(0xc0, [8, 0x0b, 0xb8, 0x0f, 0xa0, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]), 0xff, 0xd9]);
  const vp8 = Buffer.alloc(30); vp8.write('RIFF'); vp8.write('WEBPVP8 ', 8); vp8.set([0x9d, 0x01, 0x2a], 23); vp8.writeUInt16LE(1920 | 0x4000, 26); vp8.writeUInt16LE(1080, 28);
  const vl = Buffer.alloc(30); vl.write('RIFF'); vl.write('WEBPVP8L', 8); vl[20] = 0x2f; vl.writeUInt32LE((5000 - 1) | ((7000 - 1) << 14), 21);
  const box = (t, body) => { const b = Buffer.alloc(8 + body.length); b.writeUInt32BE(b.length, 0); b.write(t, 4); body.copy(b, 8); return b; };
  const ispe = (w, h) => { const b = Buffer.alloc(12); b.writeUInt32BE(w, 4); b.writeUInt32BE(h, 8); return box('ispe', b); };
  const avif = Buffer.concat([box('ftyp', Buffer.from('avif\0\0\0\0avifmif1')), box('meta', Buffer.concat([Buffer.alloc(4), ispe(256, 256), ispe(9000, 6000)]))]);
  const cut = u([0xff, 0xd8, ...seg(0xe1, new Array(100).fill(7))].slice(0, 60));
  const got2 = [exif, vp8, vl, avif, cut].map(b => JSON.stringify(dims(u(b))));
  ok(got2.join() === '[4000,3000],[1920,1080],[5000,7000],[9000,6000],null', 'and from a JPEG with EXIF before its frame, WebP VP8 and VP8L, AVIF (its largest ispe); a cut-off one gives none', got2.join(' '));
  // (one node, its x, y, z blank: no layout, laid out here, not packed at nowhere; a row with more cells than its header cut
  // to it, so x, y, z land in their columns)
  const O = await NETC.inspect(src('id\tx\ty\tz\na\t\t\t\n', 'source\ttarget\n'));
  ok(O.ok && O.layout === 'seeded', 'one node with blank x, y, z: laid out here, not taken as given', JSON.stringify([O.layout, O.why]));
  const lt = NETC.addLayout('id\tname\nA\tOne\textra\tmore\nB\tTwo\n', Float32Array.from([1, 2, 3, 4, 5, 6])), LT = NETK.tables({ nodes: lt, edges: 'source\ttarget\n' }), LL = NETK.layouts(LT).list[0];
  ok(LL && LL.c[0].v[0] === 1 && LL.c[2].v[0] === 3 && LT.nodes.cols.find(c => c.name === 'name').v.join() === 'One,Two', 'a row with more cells than its header cut to it before x, y, z', JSON.stringify(lt));
}
{
  // convert's order and its ends, pictures and pages made here (no browser): the tables, and for a set converted again its
  // pack without pictures, handed on only just before the first page or bundle; unreadable pictures stop a run only once
  // 200 are read (and only when over a fifth); a fault calls abort() and returns once the upload under way has ended
  const n = 300, nodes = ['id\tx\ty\tz\timage'].concat(Array.from({ length: n }, (_, i) => `n${i}\t${i % 20}\t${Math.floor(i / 20)}\t0\tp/${i}.png`)).join('\n') + '\n';
  const src = { name: 't', list: ['nodes.tsv', 'edges.tsv', ...Array.from({ length: n }, (_, i) => `p/${i}.png`)], bytes: async p => new TextEncoder().encode(p === 'nodes.tsv' ? nodes : p === 'edges.tsv' ? 'source\ttarget\nn0\tn1\n' : 'x') };
  const fake = (o = {}) => {
    const I = { sent: [], read: 0, conc: 4, encoders: 1, abort: o.abort,
      picture: async (key, d) => { I.read++; if (o.bad && o.bad(+key.match(/\d+/)[0])) throw new Error('not a picture'); return { thumb: new Uint8Array(d.px * d.px * 4), big: new Uint8Array(100) }; },
      encode: async () => { if (o.encFail) throw new Error('the encoder stopped'); return new Uint8Array([1, 2, 3]); },
      put: async p => { I.sent.push([p, I.read]); if (o.put) await o.put(p); } };
    return I;
  };
  const plan = await NETC.inspect(src);
  const A1 = fake(), R1 = await NETC.convert(src, { plan, packFirst: true }, A1), A2 = fake();
  await NETC.convert(src, { plan }, A2);
  const names = A1.sent.map(x => x[0]);
  ok(plan.pictures === n && names.join() === 'nodes.tsv,edges.tsv,net.bin,pages/page-00.bin,big/big-00.bin,net.bin' && A1.sent[0][1] === n && R1.made.bytes > 0, 'converted again: the tables and the pack without pictures handed on only after the first page\'s pictures are read, just before its page, the pack last', JSON.stringify(A1.sent));
  ok(A2.sent.map(x => x[0]).join() === 'nodes.tsv,edges.tsv,pages/page-00.bin,big/big-00.bin,net.bin', 'a new set: one pack, the last', JSON.stringify(A2.sent));
  let why = '';
  try { await NETC.convert(src, { plan }, fake({ bad: i => i % 4 === 0 })); } catch (e) { why = e.message; }
  ok(/^75 of the first 200 pictures|^\d+ of the first 200 pictures/.test(why), 'a quarter unreadable: stopped once 200 are read, saying so', why);
  const A3 = fake({ bad: i => i < 25 }), R3 = await NETC.convert(src, { plan }, A3);
  ok(R3.failed.length === 25, 'unreadable pictures that sit together (25 of 300, read first): counted, not fatal', R3.failed.length);
  let rel = null, aborted = 0;
  const hang = new Promise(r => { rel = r; });
  const A4 = fake({ encFail: true, put: p => (p === 'nodes.tsv' ? hang : null), abort: () => { aborted++; rel(); } });
  const r4 = await Promise.race([NETC.convert(src, { plan, bundleMax: 1000 }, A4).then(() => 'finished', e => e.message), new Promise(r => setTimeout(() => r('hung'), 10000))]);
  ok(/could not be made: the encoder stopped/.test(r4) && aborted === 1 && A4.sent.length === 1, 'a fault (an encoder that stopped) while an upload hangs: abort() called, the run ends saying why, nothing more handed on', JSON.stringify([r4, aborted, A4.sent.map(x => x[0])]));
}

// ---- a dataset with picture files, converted in Node from its folder and from a ZIP
const DS = path.join(DIR, 'ds'), ZIP = path.join(DIR, 'ds.zip'), OUT = path.join(DIR, 'node'), OUTZ = path.join(DIR, 'node-zip');
const D = makeDataset(DS, { n: 600, layout: false, missing: 3, broken: 2, badLinks: 4, seed: 3, kinds: true });   // (step 17: its links in three kinds, with hints)
fs.writeFileSync(ZIP, zipOf(folderFiles(DS).map(p => ({ path: 'memes/' + p, data: fs.readFileSync(path.join(DS, p)), deflate: !p.endsWith('.png') || p.endsWith('5.png') }))));
let havePw = true;
const nodeRun = async (inp, out) => { try { return await convertPath(inp, out, { quiet: true }); } catch (e) { if (/playwright is needed/.test(e.message)) { havePw = false; return null; } throw e; } };
console.log('a dataset of 600 nodes with picture files, in Node');
const R1 = await nodeRun(DS, OUT);
if (!R1) console.log('(no playwright: the pictures cannot be read in Node; the rest skipped)');
else {
  const p = R1.plan;
  ok(p.ok && p.n === 600 && p.m === 1800 && p.skipped === 4 && p.missing === 3 && p.pictures === 597 && p.layout === 'seeded' && p.pages === 1, 'the plan: 600 nodes, 1,800 links, 4 naming unknown ids, 3 pictures missing, 597 there, a layout to make, one page', JSON.stringify(p));
  ok(p.missingList.length === 3 && p.missingList.every(m => m.why === 'not in the folder' && D.missing.includes(+m.id.slice(1))), 'the missing pictures named: which and why', JSON.stringify(p.missingList));
  ok(R1.failed.length === 2 && R1.failed.every(f => D.broken.includes(f.i) && /not a picture/.test(f.why) && f.key === `img/${D.ids[f.i]}.png`), 'the files that are no picture counted, each named with why, not fatal', JSON.stringify(R1.failed));
  const P = NETK.load(fs.readFileSync(path.join(OUT, 'net.bin')), { verify: true });
  ok(P.n === 600 && P.m === 1800 && P.layouts.join() === 'default' && P.head.pics && P.head.pics.px === 64 && P.head.pics.pages === 1 && P.head.big && P.head.big.type === 'image/jpeg' && P.head.big.px === 512, 'the pack: its nodes and links, the seeded layout, 64 px thumbnails on one page, JPEG bundles', JSON.stringify(P.head.pics));
  // (step 17: the links' kinds and the studio's hints carried into the pack: version 2, each link's kind as its row said)
  const Tk = NETK.tables({ nodes: fs.readFileSync(path.join(DS, 'nodes.tsv'), 'utf8'), edges: fs.readFileSync(path.join(DS, 'edges.tsv'), 'utf8') }), kc = Tk.edges.cols.find(c => c.name === 'kind').v, want = new Map();
  for (let s = 0; s < Tk.m; s++) want.set(Tk.ea[s] + ',' + Tk.eb[s] + ',' + kc[s], 1);
  let badK = 0; for (let e = 0; e < P.m; e++) { const a = P.e[2 * e], b = P.e[2 * e + 1], ia = Tk.nodes.cols[0].v.indexOf(P.id(a)), ib = Tk.nodes.cols[0].v.indexOf(P.id(b)); if (!want.has(ia + ',' + ib + ',' + P.kinds[P.k[e]])) badK++; }
  ok(P.head.v === 2 && JSON.stringify(P.kinds) === '["mention","series","looks"]' && P.head.kind === 'kind' && P.k && P.k.length === P.m && !badK && P.head.show && JSON.stringify(P.head.show.edgeKindsOff) === '["looks"]' && P.head.show.layoutLabels.default === 'clusters',
    'the links\' kinds and the hints converted: version 2, each link\'s kind as its row says, the hints in the header', JSON.stringify([P.head.v, P.kinds, P.head.kind, badK, P.head.show]));
  let none = 0; for (let i = 0; i < 600; i++) none += P.pic[i] === NETK.NONE ? 1 : 0;
  ok(none === 5 && [...D.missing, ...D.broken].every(i => P.pic[i] === NETK.NONE && !P.bigOf(i)), 'the 5 nodes without a picture: no slot, no bundle entry (drawn as discs)', none);
  const nodes = fs.readFileSync(path.join(OUT, 'nodes.tsv'), 'utf8');
  ok(/\tx\ty\tz\n/.test(nodes.split('\n')[0] + '\n') && fs.readFileSync(path.join(OUT, 'edges.tsv')).equals(fs.readFileSync(path.join(DS, 'edges.tsv'))) && fs.readFileSync(path.join(OUT, 'config.json')).equals(fs.readFileSync(path.join(DS, 'config.json'))), 'the tables as given: nodes.tsv with x, y, z added, the rest the same bytes');
  const { packFolder } = await import('./pack.mjs');
  ok(packFolder(OUT, { out: path.join(OUT, 'net.bin'), check: true, keep: false, page: { w: 4096, h: 2048, px: 64 }, big: { px: P.head.big.px, type: P.head.big.type, files: P.head.big.files, at: P.big }, pics: P.pic }).same, 'pack.mjs makes the same pack from the folder written (the layout is in the tables)');
  // from the ZIP: the same files, byte for byte
  const R2 = await nodeRun(ZIP, OUTZ), fa = folderFiles(OUT), fb = folderFiles(OUTZ);
  ok(R2 && fa.join() === fb.join() && fa.every(f => fs.readFileSync(path.join(OUT, f)).equals(fs.readFileSync(path.join(OUTZ, f)))), 'from a ZIP of the folder (inside a folder of its own, tables deflated, pictures stored and deflated): the same files, byte for byte', fb.join());
  // --cache and --seconds (the meme set made in steps): a run stopped at once, said; then with the cache from nothing, with
  // half of it (the pictures' answers copied into another cache folder) and with all of it: each the same files as the
  // plain run, byte for byte, the cache's answers counted; a picture changed under its own name is read again
  const CA = path.join(DIR, 'cache-a'), CB = path.join(DIR, 'cache-b'), same = d => { const f = folderFiles(d); return f.join() === fa.join() && f.every(x => fs.readFileSync(path.join(OUT, x)).equals(fs.readFileSync(path.join(d, x)))); };
  const S0 = await convertPath(DS, path.join(DIR, 'node-stop'), { quiet: true, cache: CA, seconds: 0.001 });
  const C1 = await convertPath(DS, path.join(DIR, 'node-c1'), { quiet: true, cache: CA });
  const picsA = folderFiles(path.join(CA, 'pic'));
  picsA.forEach((f, k) => { if (k % 2 === 0) { fs.mkdirSync(path.dirname(path.join(CB, 'pic', f)), { recursive: true }); fs.copyFileSync(path.join(CA, 'pic', f), path.join(CB, 'pic', f)); } });
  const C2 = await convertPath(DS, path.join(DIR, 'node-c2'), { quiet: true, cache: CB }), C3 = await convertPath(DS, path.join(DIR, 'node-c3'), { quiet: true, cache: CA });
  ok(S0 && S0.stopped && C1.cached.pictures === 0 && picsA.length === 595 && C2.cached.pictures === 298 && C3.cached.pictures === 595 && C3.cached.pages === 1 && ['node-c1', 'node-c2', 'node-c3'].every(d => same(path.join(DIR, d))),
    '--cache: a run stopped by --seconds says so; from nothing, from half the cache and from all of it the same files as one plain run, byte for byte', JSON.stringify([S0 && S0.stopped, C1.cached, picsA.length, C2.cached, C3.cached]));
  const DS2 = path.join(DIR, 'ds-changed'), pics2 = folderFiles(DS).filter(f => f.endsWith('.png'));
  for (const f of folderFiles(DS)) { fs.mkdirSync(path.dirname(path.join(DS2, f)), { recursive: true }); fs.copyFileSync(path.join(DS, f), path.join(DS2, f)); }
  const pa = pics2.find(f => D.ids.some((id, i) => f === `img/${id}.png` && !D.broken.includes(i) && !D.missing.includes(i)));
  fs.appendFileSync(path.join(DS2, pa), Buffer.from('more'));   // (new bytes under its name: still the same picture, as bytes after a PNG's end are)
  const C4 = await convertPath(DS2, path.join(DIR, 'node-c4'), { quiet: true, cache: CA });
  ok(C4.cached.pictures === 594, 'the cache keyed by a picture\'s bytes: one changed under its own name is read again, the rest come from the cache', JSON.stringify(C4.cached));
  // (a dataset from outside the repository: --cache or --out inside it refused, nothing made there)
  const g = spawnSync(process.execPath, [path.join(HERE, 'convert.mjs'), DS, '--out', path.join(DIR, 'node-g'), '--cache', path.join(ROOT, 'zz-netconv-cache')], { encoding: 'utf8' });
  ok(g.status === 2 && /--cache .* lies inside the repository/.test(g.stdout) && !fs.existsSync(path.join(ROOT, 'zz-netconv-cache')), '--cache inside the repository refused for a dataset outside it, nothing made', JSON.stringify([g.status, g.stdout.slice(0, 200)]));
  // each thumbnail within the tolerance of its picture's middle square (box-averaged here), read back with the transcoder
  const T = await transcode(fs.readFileSync(path.join(OUT, 'pages', 'page-00.bin')), FORMAT.RGBA, 1), L0 = T.levels[0], px = 64, cols = 4096 / px;
  const errs = [], means = [];
  for (let i = 0; i < 600; i++) {
    if (P.pic[i] === NETK.NONE) continue;
    const [w, h] = D.shapes[i], s = Math.min(w, h), x0 = (w - s) / 2, y0 = (h - s) / 2, F = photoPixels([D.rgb[3 * i], D.rgb[3 * i + 1], D.rgb[3 * i + 2]], i, w, h), k = s / px;
    const cell = P.pic[i] % 2048, cx = (cell % cols) * px, cy = Math.floor(cell / cols) * px;
    let se = 0, mr = [0, 0, 0], mg = [0, 0, 0];
    for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
      const ref = [0, 0, 0];
      for (let yy = Math.floor(y * k); yy < Math.ceil((y + 1) * k); yy++) for (let xx = Math.floor(x * k); xx < Math.ceil((x + 1) * k); xx++) {
        const wy = Math.min((y + 1) * k, yy + 1) - Math.max(y * k, yy), wx = Math.min((x + 1) * k, xx + 1) - Math.max(x * k, xx), c = F.pal[F.px(x0 + xx, y0 + yy)];
        for (let a = 0; a < 3; a++) ref[a] += c[a] * wx * wy / (k * k);
      }
      const o = ((cy + y) * L0.w + cx + x) * 4;
      for (let a = 0; a < 3; a++) { se += (L0.data[o + a] - ref[a]) ** 2; mr[a] += ref[a]; mg[a] += L0.data[o + a]; }
    }
    errs.push(Math.sqrt(se / (px * px * 3)));
    means.push(Math.sqrt(mr.reduce((s, v, a) => s + ((v - mg[a]) / (px * px)) ** 2, 0) / 3));
  }
  errs.sort((a, b) => a - b); means.sort((a, b) => a - b);
  const q = (a, f) => a[Math.min(a.length - 1, Math.floor(a.length * f))];
  ok(errs.length === 595 && q(errs, 0.99) < 14 && errs[errs.length - 1] < 18 && q(means, 0.99) < 6, 'each of the 595 thumbnails within tolerance of its picture\'s middle square: RMS under 14 (99 %) and 18 (all), its mean colour within 6 (99 %), of 255', JSON.stringify([q(errs, 0.5), q(errs, 0.99), errs[errs.length - 1], q(means, 0.99)].map(v => v.toFixed(1))));
  say(`thumbnails against their pictures' middle squares: RMS ${q(errs, 0.5).toFixed(1)} (median), ${q(errs, 0.99).toFixed(1)} (99 %), ${errs[errs.length - 1].toFixed(1)} (most); mean colour off by ${q(means, 0.99).toFixed(1)} (99 %)`);
  say(`Node: ${(R1.ms / 1000).toFixed(1)} s for 600 nodes (${Object.entries(R1.times).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)} s`).join(', ')}), ${(R1.made.bytes / 1e6).toFixed(2)} MB`);
}

// ---- in headless Chromium: the studio's own code (makeNETC with NETK and fflate), from the folder's files and from the ZIP
let pw = null;
if (!A.includes('--no-browser') && havePw) { try { pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch (e) { try { pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); } catch (e2) { /* none */ } } }
const chromium = pw && (pw.chromium || (pw.default && pw.default.chromium));
if (chromium && R1) {
  console.log('the same in the page');
  const NETK_TEXT = parts('e1_head').get('NETK'), FFLATE = fs.readFileSync(path.join(ROOT, 'tools', 'studio', 'vendor', 'fflate.min.js'), 'utf8');
  const lib = { '/lib/netk.js': NETK_TEXT, '/lib/fflate.js': FFLATE, '/lib/netconv.js': NETC_TEXT };
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const send = (b, t) => { res.writeHead(200, { 'Content-Type': t || 'application/octet-stream' }); res.end(b); };
    if (u === '/') return send('<!doctype html><title>conv</title>' + Object.keys(lib).map(k => `<script src="${k}"></script>`).join(''), 'text/html');
    if (lib[u]) return send(lib[u], 'text/javascript');
    const f = /^\/basis\/basis_encoder\.(js|wasm)$/.test(u) ? path.join(ROOT, u) : u.startsWith('/ds/') ? path.join(DS, u.slice(4)) : u === '/ds.zip' ? ZIP : u.startsWith('/out/') ? path.join(OUT, u.slice(5)) : null;
    if (!f || f.includes('..')) { res.writeHead(404); res.end(); return; }
    fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); res.end(); } else send(b, f.endsWith('.wasm') ? 'application/wasm' : f.endsWith('.js') ? 'text/javascript' : undefined); });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage(), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    await page.evaluate(() => {
      window.C = makeNETC(NETK, { inflate: (b, n) => fflate.inflateSync(b, new Uint8Array(n)), basis: location.origin + '/basis/' });
      window.b64 = async b => { const s = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); return s.slice(s.indexOf(',') + 1); };
      window.run = async (input, opts) => {
        const plan = await C.inspectDataset(input), stages = new Set(), r = await C.convertDataset(plan, opts || {}, e => stages.add(e.stage)), files = {};
        for (const f of r.files) files[f.path] = await b64(f.data);
        return { plan: JSON.parse(JSON.stringify(plan)), failed: r.failed, files, ms: r.ms, times: r.times, stages: [...stages] };
      };
    });
    const list = folderFiles(DS);
    const fromFolder = await page.evaluate(async list => run(await Promise.all(list.map(async p => ({ path: 'memes/' + p, file: new File([await (await fetch('/ds/' + p)).blob()], p.split('/').pop()) })))), list);
    const fromZip = await page.evaluate(async () => run(new File([await (await fetch('/ds.zip')).blob()], 'memes.zip')));
    const fa = folderFiles(OUT);
    for (const [what, r] of [['the folder\'s files', fromFolder], ['the ZIP', fromZip]]) {
      const names = Object.keys(r.files).sort(), diff = fa.filter(f => !r.files[f] || !Buffer.from(r.files[f], 'base64').equals(fs.readFileSync(path.join(OUT, f))));
      ok(names.join() === fa.join(), `in the page from ${what}: the same files as Node's`, names.join());
      ok(!diff.length, `in the page from ${what}: each the same bytes as Node's (the pack, so the layout and the bundles' index; the pages; the bundles; the tables)`, diff.join());
      ok(r.plan.name === 'memes' && r.plan.missing === 3 && r.plan.skipped === 4 && r.failed.length === 2 && r.failed.every(f => /not a picture/.test(f.why)), `in the page from ${what}: the same counts, named`, JSON.stringify([r.plan.name, r.plan.missing, r.plan.skipped, r.failed.map(f => f.key + ': ' + f.why)]));
      ok(['layout', 'pictures', 'pages', 'pack', 'done'].every(s => r.stages.includes(s)), `in the page from ${what}: progress through every stage`, r.stages.join());
    }
    say(`the page: ${(fromFolder.ms / 1000).toFixed(1)} s for 600 nodes (${Object.entries(fromFolder.times).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)} s`).join(', ')})`);
    // every bundle's picture read back: 512 px on its longer side, or its own size where smaller
    const P = NETK.load(fs.readFileSync(path.join(OUT, 'net.bin'))), want = [];
    for (let i = 0; i < 600; i++) { const b = P.bigOf(i); if (!b) continue; const [w, h] = D.shapes[i], k = Math.min(1, 512 / Math.max(w, h)); want.push([b.b, b.off, b.len, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]); }
    const sizes = await page.evaluate(async want => { const B = {}, out = []; for (const [b, off, len] of want) { const k = 'big/big-' + String(b).padStart(2, '0') + '.bin'; B[k] = B[k] || await (await fetch('/out/' + k)).blob(); const bm = await createImageBitmap(B[k].slice(off, off + len)); out.push([bm.width, bm.height]); bm.close(); } return out; }, want);
    const bad = want.filter((x, k) => sizes[k][0] !== x[3] || sizes[k][1] !== x[4]);
    ok(want.length === 595 && !bad.length, 'every bundle\'s picture (595) read back at 512 px on its longer side (300 x 300 pictures at their own size)', JSON.stringify(bad.slice(0, 3)));
    // Cancel: stops at once, says so, and the next conversion runs
    const cancel = await page.evaluate(async () => { const plan = await C.inspectDataset(new File([await (await fetch('/ds.zip')).blob()], 'memes.zip')); let stop = false; try { await C.convertDataset(plan, { stop: () => stop }, e => { if (e.stage === 'pictures' && e.done >= 20) stop = true; }); return 'finished'; } catch (e) { return e.message; } });
    ok(cancel === 'cancelled', 'Cancel stops a conversion under way, in words', cancel);
    ok(!errs.length, 'no error in the page\'s console', errs.slice(0, 3).join(' | '));
    if (A.includes('--time')) {
      // the layout of 50,000 nodes and 150,000 links, in Node and in the page's worker; a full page encoded in each
      const G = genTables({ n: 50000, deg: 6, seed: 2 }), T = NETK.tables({ nodes: G.nodes, edges: G.edges });
      let t = performance.now();
      const a = NETC.layout(T.n, T.ea, T.eb, { seed: 1 });
      const nodeMs = performance.now() - t;
      const pageR = await page.evaluate(async ([ea, eb, n]) => { const t = performance.now(), src = C.SRC.lay(), url = URL.createObjectURL(new Blob([src])), w = new Worker(url); const pos = await new Promise((res, rej) => { w.onmessage = e => { if (e.data.p !== undefined) return; if (e.data.ok) res(new Float32Array(e.data.pos)); else rej(new Error(e.data.err)); }; w.postMessage({ n, ea: Uint32Array.from(ea).buffer, eb: Uint32Array.from(eb).buffer, seed: 1 }); }); w.terminate(); let h = 0; for (let i = 0; i < pos.length; i++) h = (h * 31 + Math.round(pos[i] * 1000)) | 0; return { ms: performance.now() - t, h }; }, [Array.from(T.ea), Array.from(T.eb), T.n]);
      let h = 0; for (let i = 0; i < a.length; i++) h = (h * 31 + Math.round(a[i] * 1000)) | 0;
      ok(nodeMs < 60000 && pageR.ms < 60000, 'the layout of 50,000 nodes and 150,000 links in under a minute, in Node and in the page', JSON.stringify([nodeMs, pageR.ms]));
      ok(h === pageR.h, 'and the same positions in both');
      say(`layout of 50,000 nodes, 150,000 links: ${(nodeMs / 1000).toFixed(1)} s in Node, ${(pageR.ms / 1000).toFixed(1)} s in the page's worker`);
      const rgba = drawPage(4096, 2048, 64, Uint32Array.from({ length: 2048 }, (_, i) => i), k => [(k * 37) & 255, (k * 91) & 255, (k * 13) & 255], k => k, true);
      t = performance.now();
      const e1 = await encode(rgba, 4096, 2048);
      const encMs = performance.now() - t;
      const pe = await page.evaluate(async b64s => {
        const bin = atob(b64s), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i);
        const rgba = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
        const mod = await WebAssembly.compile(await (await fetch('/basis/basis_encoder.wasm')).arrayBuffer()), P = C.wpool(C.SRC.enc(), 1, { init: true, js: location.origin + '/basis/basis_encoder.js', mod });
        const t = performance.now(), r = await P.run({ rgba: rgba.buffer, w: 4096, h: 2048, q: C.ENC }, [rgba.buffer]); P.close();
        return { ms: performance.now() - t, b64: await b64(new Blob([r.bytes])) };
      }, zlib.gzipSync(Buffer.from(rgba)).toString('base64'));
      ok(Buffer.from(pe.b64, 'base64').equals(Buffer.from(e1.bytes)), 'a 4,096 x 2,048 page of photo-like thumbnails: the page\'s worker writes the same bytes as Node');
      say(`a 4,096 x 2,048 page (2,048 photo-like thumbnails of 64 px): ${(encMs / 1000).toFixed(1)} s in Node, ${(pe.ms / 1000).toFixed(1)} s in the page's worker, ${(e1.bytes.length / 1e6).toFixed(2)} MB`);
    }
  } finally { await browser.close(); await new Promise(r => srv.close(r)); }
} else if (!A.includes('--no-browser') && R1) console.log('(no playwright: the page part skipped)');
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}${arg('--keep') ? '' : ` (the dataset and sets in ${DIR})`}`);
process.exit(fails ? 1 : 0);
