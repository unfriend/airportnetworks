// data/core.bin, all the core's set draws (sets/core.js; sources and terms: notes/core.md): the gate, the skin, the heaps of chromatin and the virus's threads
// from the raw arrays of core-parts.py, core-room.py and core-heaps.py; the map of our proteins with its places and links (Menche et al. 2015) as The future,
// remade laid it out (packages/future/data/net.bin); and which of them a flu protein is known to hold (flu-partners.json, IntAct).
// usage: node packages/infection/src/models/core.mjs <folder with the raw arrays> [<virus.bin>]      (without: only the numbers, worked out and printed)
//   import { numbers } from './core.mjs'     what INF_DATA.facts quotes: { proteins, links, partners, held, middle, reach }, for src/test-data.mjs
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { P, N, E, la, lb, rng } from '../../../future/src/models/layout.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));

// ================================================================= the numbers ==
// partners of a protein: other proteins it is linked with, each counted once
const near = (() => { const s = Array.from({ length: N }, () => new Set()); for (let e = 0; e < E; e++) if (la[e] !== lb[e]) { s[la[e]].add(lb[e]); s[lb[e]].add(la[e]); } return s; })();
const many = near.map(s => s.size), mid = a => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const flu = JSON.parse(fs.readFileSync(path.join(here, 'flu-partners.json'), 'utf8')).genes, held = P.sym.map((s, i) => (flu[s] ? i : -1)).filter(i => i >= 0).sort((a, b) => many[b] - many[a] || a - b);
export const numbers = (() => { const r = new Set(held); for (const i of held) for (const j of near[i]) r.add(j); return { proteins: N, links: E, partners: held.length, held: mid(held.map(i => many[i])), middle: mid(many), reach: r.size, most: many[held[0]] }; })();
export const NAMED = ['GRB2', 'EEF1A1', 'HSPA8', 'HDAC1', 'TRIM27', 'TRAF2'];

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await make(process.argv[2], process.argv[3]);

async function make(W, virus) {
  console.log(JSON.stringify(numbers), 'best known of the held:', held.slice(0, 24).map(i => P.sym[i] + ' ' + many[i]).join(', '));
  if (!W) return;
  const { story, KEY } = await import('../../../../tools/forms/models.mjs'), { write } = story(import.meta.url, { was: 'MUSCLE' }), raw = (n, k, T = Float32Array) => { const b = fs.readFileSync(path.join(W, n + '.' + k)); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
  const r = rng(12), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), s16 = a => Int16Array.from(a, v => Math.round(clamp(v, -32767, 32767))), u8 = v => Math.round(255 * clamp(v)), s8 = v => Math.round(127 * clamp(v, -1, 1));
  const mesh = n => { const pos = raw(n, 'pos'), k = pos.length / 3; return { pos, nrm: raw(n, 'nrm'), idx: raw(n, 'idx', Uint32Array), kind: new Uint8Array(k), col: raw(n, 'col'), rough: raw(n, 'rough'), ao: raw(n, 'ao'), sun: raw(n, 'sun'), thick: raw(n, 'thick'), patched: true }; };
  const join = L => { const o = { idx: [] }; let n = 0; for (const m of L) { for (const k of ['pos', 'nrm', 'kind', 'col', 'rough', 'ao', 'sun', 'thick']) (o[k] = o[k] || []).push(...m[k]); for (const i of m.idx) o.idx.push(i + n); n += m.pos.length / 3; } o.patched = true; return o; };
  const meshes = { eighth: mesh('eighth0'), trim: join([mesh('arms'), mesh('basket')]), gate: [mesh('gate0'), mesh('gate1'), mesh('gate2')], ribo: [mesh('ribo0'), mesh('ribo1'), mesh('ribo2')], skin: mesh('skin'), wall: mesh('wall') };

  // ------------------------------------------------------------ the eight threads: the virus's own (data/virus.bin, its meshes rnp0 to rnp7), side by side in one mesh, 40 nm from one to the next
  { const b = zlib.gunzipSync(fs.readFileSync(virus)), n = b.readUInt32LE(4), h = JSON.parse(b.toString('utf8', 8, 8 + n)), base = Math.ceil((8 + n) / 4) * 4, ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), T = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
    const open = l => { const A = {}; for (const k in l.arrays) { const [o, len, t] = l.arrays[k]; A[k] = new T[t](ab, base + o, len); } const [a, s] = l.box, k = A.position.length / 3, o = { pos: [], nrm: [], idx: [...A.index], kind: new Array(k).fill(0), col: [], rough: [], ao: [], sun: [], thick: new Array(k).fill(0) };
      for (let i = 0; i < k; i++) { for (let c = 0; c < 3; c++) o.pos.push(a[c] + s[c] * A.position[3 * i + c] / 65535); let x = A.aN[2 * i] / 32767, y = A.aN[2 * i + 1] / 32767, z = 1 - Math.abs(x) - Math.abs(y); const t = Math.max(-z, 0); x += x < 0 ? t : -t; y += y < 0 ? t : -t; const w = Math.hypot(x, y, z); o.nrm.push(x / w, y / w, z / w); for (let c = 0; c < 3; c++) o.col.push((A.aCol[4 * i + c] / 255) ** 2); o.rough.push(A.aCol[4 * i + 3] / 255); o.ao.push(A.aBake[4 * i] / 255); o.sun.push(1); } return o; };
    meshes.threads = [0, 1, 3].map(l => join(Array.from({ length: 8 }, (e, i) => { const m = open(h.meshes['rnp' + i][l]); for (let k = 0; k < m.pos.length; k += 3) m.pos[k] += 40 * i; return m; }))); }

  // ------------------------------------------------------------ places in the room
  const Hp = (a => { const L = Array.from({ length: a.length / 20 }, (e, i) => a.subarray(20 * i, 20 * i + 20)), far = h => Math.hypot(h[0], h[1] - .87, h[2] - 4.96), last = L.pop(), big = h => h[3] > .35; L.sort((a, b) => big(b) - big(a) || far(a) - far(b)); return Float32Array.from([...L, last].flatMap(h => [...h])); })(raw('heaps', 'at')), hn = Hp.length / 20, heapP = new Int16Array(4 * hn), heapC = new Uint8Array(4 * hn), heapL = new Int8Array(8 * hn), heapG = new Int8Array(4 * hn);   // place and size (1/8000 um); colour (square root) and which picture; light; its way out and its turn. The great ones first, each lot from the seat back
  for (let i = 0; i < hn; i++) { const h = Hp.subarray(20 * i, 20 * i + 20); for (let c = 0; c < 4; c++) heapP[4 * i + c] = Math.round(8000 * h[c]); for (let c = 0; c < 3; c++) heapC[4 * i + c] = u8(Math.sqrt(h[6 + c])); heapC[4 * i + 3] = h[4]; for (let c = 0; c < 8; c++) heapL[8 * i + c] = s8(h[9 + c] / 1.4); for (let c = 0; c < 3; c++) heapG[4 * i + c] = s8(h[17 + c] / 1.2); heapG[4 * i + 3] = Math.round((h[5] % 6.2832) / 6.2832 * 254 - 127); }
  const net12 = raw('heaps', 'net'), lead = raw('lead', 'at'), ga = raw('gates', 'at'), gq = raw('gates', 'turn'), ra = raw('ribo', 'at'), rq = raw('ribo', 'turn'), cp = raw('copies', 'at'), cn = cp.length / 7, G0 = Hp;
  const gn = Math.min(900, ga.length / 4), gateP = s16(Array.from({ length: 3 * gn }, (e, i) => 6500 * ga[4 * Math.floor(i / 3) + i % 3])), gateQ = s16(Array.from(gq.subarray(0, 4 * gn), v => 32767 * v)), rn = ra.length / 4, riboP = s16(Array.from({ length: 3 * rn }, (e, i) => 6500 * ra[4 * Math.floor(i / 3) + i % 3])), riboQ = s16(Array.from(rq, v => 32767 * v));
  // (a copy goes with the heap it lies on)
  const copyP = new Int16Array(3 * cn), copyA = new Int8Array(4 * cn), copyG = new Int8Array(4 * cn), copyF = new Uint16Array(cn);
  for (let i = 0; i < cn; i++) { const c = cp.subarray(7 * i, 7 * i + 7); let b = 0, bd = 9; for (let j = 0; j < hn; j++) { const d = Math.hypot(c[0] - G0[20 * j], c[1] - G0[20 * j + 1], c[2] - G0[20 * j + 2]) - .62 * G0[20 * j + 3]; if (d < bd) { bd = d; b = j; } } for (let k = 0; k < 3; k++) { copyP[3 * i + k] = Math.round(8000 * c[k]); copyA[4 * i + k] = s8(c[3 + k]); copyG[4 * i + k] = heapG[4 * b + k]; } copyF[i] = c[6]; }
  console.log(hn, 'heaps', gn, 'gates', rn, 'ribosomes', cn, 'copies');

  // ------------------------------------------------------------ the map of our proteins: places and threads as laid out there; the threads thinned to what the budget bears, the long ones in fewer pieces
  const fb = zlib.gunzipSync(fs.readFileSync(path.join(here, '../../../future/data/net.bin'))), fnn = fb.readUInt32LE(4), fh = JSON.parse(fb.toString('utf8', 8, 8 + fnn)), fbase = Math.ceil((8 + fnn) / 4) * 4, fab = fb.buffer.slice(fb.byteOffset, fb.byteOffset + fb.length), FT = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array };
  const A = k => { const [o, l, t] = fh.arrays[k]; return new FT[t](fab, fbase + o, l); }, pos = A('pos'), q = fh.meta.q, tn = A('tn'), te = A('tends'), lit = A('tlit'), off = A('toff3'), rank = new Int32Array(N).fill(-1); held.forEach((i, k) => { rank[i] = k; });
  const at = i => [0, 1, 2].map(c => q * pos[3 * i + c]), T = []; let pieces = 0; const drawn = new Set();
  for (let i = 0; i < 16807; i++) {
    const a = te[2 * i], b = te[2 * i + 1], long = tn[i]; if (long === 1 && r() > .62 && rank[a] < 0 && rank[b] < 0) continue; if (long === 1 && r() > .68) continue;
    const n = long < 3 ? long : long < 6 ? long - 1 : 6; drawn.add(Math.min(a, b) * N + Math.max(a, b)); T.push({ a, b, n, lit: lit[i], u: [0, 1, 2].map(c => off[6 * i + c]), v: [3, 4, 5].map(c => off[6 * i + c]), fan: 0 }); pieces += n;
  }
  const first = T.length, p0 = pieces;
  // the best known of those the virus holds, each with a fan of links to partners all over the map (every one a link of the map, no more than a share of them)
  for (const h of held.slice(0, 26)) {
    const L = [...near[h]].filter(j => !drawn.has(Math.min(h, j) * N + Math.max(h, j))).map(j => { const A_ = at(h), B = at(j); return [j, Math.hypot(...A_.map((v, c) => v - B[c]))]; }).filter(e => e[1] > .05), want = Math.min(L.length, Math.round(30 + 26 * Math.pow(many[h] / 870, .6) * 3)), used = [];
    for (let k = 0; k < want; k++) { const i = Math.floor(r() * L.length), [j, d] = L.splice(i, 1)[0]; used.push(j); drawn.add(Math.min(h, j) * N + Math.max(h, j)); const n = d < .16 ? 1 : d < .4 ? 2 : 4, A_ = at(h), B = at(j), m = A_.map((v, c) => (v + B[c]) / 2), w = [0, 1, 2].map(c => (-m[c] * .28 + (r() - .5) * .16) * d); T.push({ a: h, b: j, n, lit: 120, u: w.map(v => Math.round(v / q)), v: w.map(v => Math.round(v / q)), fan: 1 }); pieces += n; }
  }
  console.log(first, 'threads', p0, 'pieces; with the fans', T.length, pieces);
  // (a held end comes first, the better known one of two)
  for (const t of T) { const x = rank[t.a] < 0 ? 1e6 : rank[t.a], y = rank[t.b] < 0 ? 1e6 : rank[t.b]; if (y < x) { [t.a, t.b] = [t.b, t.a]; [t.u, t.v] = [t.v, t.u]; } }
  const Tn = T.length, link = new Uint16Array(2 * Tn), linkN = Uint8Array.from(T, t => t.n), linkL = Uint8Array.from(T, t => t.lit), linkO = new Int16Array(6 * Tn); T.forEach((t, i) => { link[2 * i] = t.a; link[2 * i + 1] = t.b; for (let c = 0; c < 3; c++) { linkO[6 * i + c] = clamp(t.u[c], -32767, 32767); linkO[6 * i + 3 + c] = clamp(t.v[c], -32767, 32767); } });
  // how early the hold reaches a protein: 0 it does not; else 1 + the first of its holder's ranks (as the hold spreads by rank: sets/core.js)
  const reach = new Uint16Array(N); for (let i = 0; i < N; i++) { let b = 1e6; for (const j of near[i]) if (rank[j] >= 0 && rank[j] < b) b = rank[j]; reach[i] = b < 1e6 ? 1 + b : 0; }

  const pic = fs.readFileSync(path.join(W, 'heaps.webp'));
  write('core', { meshes, images: { heaps: pic }, arrays: { heapP, heapC, heapL, heapG, heapNet: Int16Array.from(net12, v => Math.round(16000 * v)), gateP, gateQ, riboP, riboQ, copyP, copyA, copyG, copyF, pos: Int16Array.from(pos), many: Uint16Array.from(many), com: Uint8Array.from(A('com')), held: Uint16Array.from(held), reach, link, linkN, linkL, linkO },
    meta: { lead: Array.from({ length: lead.length / 5 }, (e, i) => Array.from(lead.subarray(5 * i, 5 * i + 5), v => +v.toFixed(3))), balls: ['RPL11', 'SF3B1'].map(g => A('com')[P.sym.indexOf(g)]), q, place: 8000, skin: 6500, card: 16000, big: Array.from({ length: hn - 1 }, (e, i) => Hp[20 * i + 3]).filter(s => s > .35).length, first, gate: { at: [.2, 3.8, 1.4], n: [.0815716, .81688651, .57100132] }, named: NAMED.map(s => [s, P.sym.indexOf(s), many[P.sym.indexOf(s)]]) } });
}
