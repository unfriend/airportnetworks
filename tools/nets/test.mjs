// node tools/nets/test.mjs [--set <dir>] [--no-browser]
// The network parts (tools/nets/SPEC.md, "Tests"), in memory, nothing written: NETK run in Node (the very text of the part):
// wwiznet's tables read and written back to the same bytes (a generated set and the awkward cases: CR LF, a BOM, blank
// lines, empty cells, _id, a repeated id, links naming unknown ids, a text cell in a number column, more than 8 layouts,
// x_count_n, config.json at version 2); 32-bit floats written shortest and read back the same; the graph maths against
// brute force on small random graphs (degree, BFS, path, components, the strongest links of a node, of the graph and of a
// selection); the pack (the same bytes twice, every array as the tables say, the fingerprint, refusals); the pick grid
// against brute force on 100,000 nodes, with its times; picture pages made with the encoder the app ships and read back
// with its transcoder (levels, sizes in ETC1, ASTC and BC1, each node's thumbnail on its slot, how far each level is
// from its own box-filtered mip); and in headless Chromium, tools/nets/view.html with engine.js's parts: the pack loads
// the same as in Node, NETD reads every page and draws within DRAW, its pick is the grid's. --set <dir>: a set gen.mjs
// wrote (net.bin, pages/) is checked too, its page 0 read back and drawn. Needs playwright for the last part.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NETK } from './netk.mjs';
import { genTables, pageLists, pageRGB, makePage, rng } from './gen.mjs';
import { transcode, bleed, FORMAT } from './pages.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const A = process.argv.slice(2), SET = A.includes('--set') ? A[A.indexOf('--set') + 1] : null;
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const say = s => console.log('  ' + s);
const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]) || v === b[i]);
const ms = t => (performance.now() - t).toFixed(1);

// ---- the tables
{
  const G = genTables({ n: 500, deg: 6, seed: 7 }), T = NETK.tables(G), W = NETK.write(T);
  ok(W.nodes === G.nodes && W.edges === G.edges && W.config === G.config && W.description === G.description, 'a generated set read and written back: the same bytes, every file');
  const W2 = NETK.write(NETK.tables(W));
  ok(W2.nodes === W.nodes && W2.edges === W.edges && W2.config === W.config, 'and again: the same bytes');
  ok(T.n === 500 && T.m === 1500 && T.skipped === 0 && T.dup === 0 && !T.warn.length, 'its counts', JSON.stringify([T.n, T.m, T.warn]));
  ok(NETK.layouts(T).list.map(l => l.name).join() === 'default,ring,flat', 'its three layouts', NETK.layouts(T).list.map(l => l.name).join());
}
{
  // the awkward cases
  const named = Array.from({ length: 9 }, (_, k) => `x_l${k}\ty_l${k}\tz_l${k}`).join('\t'), vals = Array.from({ length: 27 }, (_, k) => k / 4).join('\t');
  const nodes = '﻿_id\tname\tx\ty\tz\tscore_n\tsize_n\tx_count_n\tnote\t' + named + '\r\n' +
    `a\tAy\t1\t2\t3\t0.5\t1\t4\tfree text, kept\t${vals}\r\n` +
    '\r\n' +
    `b\tBee\t-1.5\t\t0.25\tn/a\t2\t5\t\t${vals}\r\n` +
    `a\tAgain\t9\t9\t9\t1\t3\t6\trepeated\t${vals}\r\n` +
    `c\tSea\tfoo\t1e-3\t2E2\t\t4\t7\t  spaces  \t${vals}\textra\r\n`;
  const edges = 'source\ttarget\tweight\tkind_c\na\tb\t0.5\tx\nb\tzz\t1\ty\nqq\ta\t2\tz\nc\ta\t\tw\na\ta\t0.25\tself\n';
  const T = NETK.tables({ nodes, edges, config: '{"version":2,"exportType":"asdf10k-local-storage"}', description: 'about it\n' });
  ok(T.n === 3 && T.dup === 1 && T.m === 3 && T.skipped === 2, 'a repeated id kept once, two links naming unknown ids left out and counted', JSON.stringify([T.n, T.dup, T.m, T.skipped]));
  ok(T.config === null && T.warn.some(w => /version 2/.test(w)), 'config.json at version 2 not read, and said', JSON.stringify(T.warn));
  const c = name => T.nodes.cols.find(x => x.name === name);
  ok(c('score_n').k === 's' && same(c('score_n').v, ['0.5', 'n/a', '']) && c('size_n').k === 'f', 'a number column with a text cell kept as text, exactly; one all numbers read as numbers');
  ok(c('x').k === 'f' && Number.isNaN(c('x').v[2]) && Number.isNaN(c('y').v[1]) && c('z').v[2] === 200 && T.warn.some(w => /no number/.test(w)), 'coordinates as numbers: an empty cell and one that is no number empty, and said', JSON.stringify([...c('x').v]));
  ok(c('note').v[2] === '  spaces  ' && c('note').v[1] === '', 'text cells kept exactly, an empty one empty');
  const L = NETK.layouts(T);
  ok(L.list.length === 9 && L.left === 1 && L.list[0].name === 'default' && !L.list.some(l => l.name === 'count_n'), 'the default layout and 8 named ones, the ninth left out; x_count_n an attribute', JSON.stringify([L.list.map(l => l.name), L.left]));
  ok(same([...T.ea], [0, 2, 0]) && same([...T.eb], [1, 0, 0]), 'links by source and target, in their order', JSON.stringify([[...T.ea], [...T.eb]]));
  const W = NETK.write(T), W2 = NETK.write(NETK.tables({ nodes: W.nodes, edges: W.edges, config: W.config, description: W.description }));
  ok(W2.nodes === W.nodes && W2.edges === W.edges && W.config === null && W.description === 'about it\n', 'what the writer wrote reads back and writes again to the same bytes');
  ok(W.nodes.split('\n')[0].startsWith('_id\tname') && !W.nodes.includes('\r') && W.nodes.split('\n').length === 5, 'written: the header as read, LF line ends, the repeated row and the blank line gone');
  const P = NETK.load(NETK.pack(T));
  ok(P.layouts.length === 9 && P.head.warn.some(w => /past the limit/.test(w)) && P.head.warn.some(w => /read as 0/.test(w)), 'packed: 9 layouts, what was left out and read as 0 said', JSON.stringify(P.head.warn));
  ok(P.find('c') === 2 && P.find('zz') === -1 && P.name(1) === 'Bee' && P.str('note', 2) === '  spaces  ' && P.str('score_n', 1) === 'n/a' && P.num('size_n', 2) === 4, 'its strings and columns by node');
  ok(P.e[0] === 0 && P.e[1] === 1 && P.w[0] === 0.5 && P.e[2] === 0 && P.e[3] === 0 && Number.isNaN(P.w[2]), 'its links strongest first, a link without weight last', JSON.stringify([[...P.e], [...P.w]]));
  ok(NETK.degree(P, 0) === 3 && NETK.degree(P, 1) === 1 && NETK.degree(P, 2) === 1, 'a link to itself counted once in its node\'s degree');
}
{
  // 32-bit floats: written shortest, read back the same
  const R = rng(3), f = NETK.f32;
  let bad = 0, long = 0;
  for (let k = 0; k < 100000; k++) {
    const v = (R() - 0.5) * 10 ** Math.floor(R() * 40 - 20), s = f(v);
    if (Math.fround(+s) !== Math.fround(v)) bad++;
    if (s.replace(/^-/, '').replace(/e.*$/, '').replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length > 9) long++;   // (its significant digits)
  }
  ok(!bad && !long && f(NaN) === '' && f(0.1) === '0.1' && f(1 / 3) === '0.33333334' && f(-2.5e-8) === '-2.5e-8' && f(16777217) === '16777216', '100,000 floats from 1e-20 to 1e20: each read back as the same 32-bit float, in at most 9 digits', JSON.stringify([bad, long, f(1 / 3)]));
}

// ---- the graph maths against brute force
{
  let bad = [];
  for (let seed = 1; seed <= 40; seed++) {
    const R = rng(seed), n = 2 + Math.floor(R() * 60), m = Math.floor(R() * n * 1.6), e = new Uint32Array(2 * m), w = new Float32Array(m);
    for (let k = 0; k < m; k++) { e[2 * k] = Math.floor(R() * n); e[2 * k + 1] = R() < 0.05 ? e[2 * k] : Math.floor(R() * n); w[k] = R() < 0.05 ? NaN : Math.round(R() * 8) / 8; }
    const G = NETK.csr(n, e, m);
    // (brute force: an adjacency matrix, Floyd-Warshall, union-find, full sorts)
    const adj = Array.from({ length: n }, () => new Array(n).fill(false)), deg = new Array(n).fill(0);
    for (let k = 0; k < m; k++) { const a = e[2 * k], b = e[2 * k + 1]; adj[a][b] = adj[b][a] = true; deg[a]++; if (a !== b) deg[b]++; }
    const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : adj[i][j] ? 1 : Infinity)));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
    for (let i = 0; i < n; i++) if (NETK.degree(G, i) !== deg[i]) bad.push(`seed ${seed}: degree ${i}`);
    for (const s of [0, n - 1, Math.floor(n / 2)]) {
      const d = NETK.bfs(G, s);
      for (let j = 0; j < n; j++) if (d[j] !== (D[s][j] === Infinity ? -1 : D[s][j])) bad.push(`seed ${seed}: bfs ${s} to ${j}`);
      const d2 = NETK.bfs(G, s, { max: 2 });
      for (let j = 0; j < n; j++) if (d2[j] !== (D[s][j] <= 2 ? D[s][j] : -1)) bad.push(`seed ${seed}: bfs within 2 hops`);
      const t = Math.floor(R() * n), p = NETK.path(G, s, t);
      if (D[s][t] === Infinity ? p.length : p.length !== D[s][t] + 1 || p[0] !== s || p[p.length - 1] !== t || p.some((v, i) => i && !adj[p[i - 1]][v])) bad.push(`seed ${seed}: path ${s} to ${t}`);
    }
    const par = Array.from({ length: n }, (_, i) => i), find = x => (par[x] === x ? x : (par[x] = find(par[x])));
    for (let k = 0; k < m; k++) par[find(e[2 * k])] = find(e[2 * k + 1]);
    const C = NETK.components(G);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((C.of[i] === C.of[j]) !== (find(i) === find(j))) bad.push(`seed ${seed}: components`);
    if (C.sizes.reduce((a, b) => a + b, 0) !== n || C.count !== new Set(Array.from({ length: n }, (_, i) => find(i))).size) bad.push(`seed ${seed}: component sizes`);
    // the strongest: brute force by a full sort (NaN last, ties by index)
    const key = i => (Number.isNaN(w[i]) ? -Infinity : w[i]), all = Array.from({ length: m }, (_, i) => i).sort((a, b) => key(b) - key(a) || a - b);
    const ord = NETK.order(w, m);
    if (!same([...ord], all)) bad.push(`seed ${seed}: order`);
    for (const k of [0, 1, 3, Math.floor(m / 2), m, m + 5]) {
      if (!same([...NETK.keep(w, k, null, m)], all.slice(0, k))) bad.push(`seed ${seed}: keep ${k}`);
      if (!same([...NETK.top(G, k, w)], all.slice(0, k))) bad.push(`seed ${seed}: top ${k}`);
      const i = Math.floor(R() * n), mine = all.filter(x => e[2 * x] === i || e[2 * x + 1] === i);
      if (!same([...NETK.strongest(G, i, k, w)], mine.slice(0, k))) bad.push(`seed ${seed}: strongest of ${i}, ${k}`);
      const S = [i, Math.floor(R() * n)], inS = all.filter(x => S.includes(e[2 * x]) || S.includes(e[2 * x + 1]));
      if (!same([...NETK.selLinks(G, S, k, w)], inS.slice(0, k))) bad.push(`seed ${seed}: selection's links ${k}`);
    }
    // the same graph packed (links strongest first, rows too): the pack's own maths agree
    const lines = ['id\tx\ty\tz'].concat(Array.from({ length: n }, (_, i) => `v${i}\t${i}\t0\t0`)), el = ['source\ttarget\tweight'].concat(Array.from({ length: m }, (_, k) => `v${e[2 * k]}\tv${e[2 * k + 1]}\t${NETK.f32(w[k])}`));
    const P = NETK.load(NETK.pack(NETK.tables({ nodes: lines.join('\n'), edges: el.join('\n') })));
    for (let k = 0; k < m; k++) if (P.e[2 * k] !== e[2 * all[k]] || P.e[2 * k + 1] !== e[2 * all[k] + 1]) { bad.push(`seed ${seed}: the pack's links not strongest first`); break; }
    for (const k of [1, 4]) for (let i = 0; i < n; i++) {
      const mine = all.map((x, j) => [x, j]).filter(([x]) => e[2 * x] === i || e[2 * x + 1] === i).map(([, j]) => j);
      if (!same([...NETK.strongest(P, i, k)], mine.slice(0, k))) { bad.push(`seed ${seed}: the pack's strongest of ${i}`); break; }
    }
    if (NETK.components(P).count !== C.count) bad.push(`seed ${seed}: the pack's components`);
  }
  ok(!bad.length, 'degree, BFS (and within 2 hops), shortest path, components, the order, keep, top, a node\'s and a selection\'s strongest links: as brute force on 40 random graphs (self-links, repeats, ties, links without weight), and as the pack has them', bad.slice(0, 5).join('; '));
}

// ---- the pack
let big = null;
{
  const G = genTables({ n: 2000, seed: 11 }), T = NETK.tables(G), b1 = NETK.pack(T), b2 = NETK.pack(NETK.tables(G));
  ok(Buffer.compare(Buffer.from(b1), Buffer.from(b2)) === 0, 'the same tables: the same pack, byte for byte');
  const P = NETK.load(b1, { verify: true }), lay = NETK.layouts(T).list;
  let bad = 0;
  lay.forEach((l, li) => { const p = P.layout(li); for (let i = 0; i < T.n; i++) for (let a = 0; a < 3; a++) if (p[3 * i + a] !== (l.c[a] ? l.c[a].v[i] : 0)) bad++; });
  ok(!bad && P.layouts.join() === 'default,ring,flat', 'every layout\'s positions as the tables have them', bad);
  const cc = T.nodes.cols.find(c => c.name === 'color');
  ok([0, 1, 999, 1999].every(i => '#' + [0, 1, 2].map(k => P.col[4 * i + k].toString(16).padStart(2, '0')).join('') === cc.v[i] && P.col[4 * i + 3] === 255), 'colours');
  ok([0, 5, 1999].every(i => P.id(i) === T.nodes.cols[0].v[i] && P.name(i) === `Node ${i}` && P.image(i) === `img/${P.id(i)}.png` && P.url(i).endsWith(P.id(i)) && P.str('group_c', i).startsWith('cluster ')), 'ids, names, image keys, urls and a text column');
  ok(P.head.size === 'score_n' && Math.min(...P.size) === 0 && Math.max(...P.size) === 1, 'sizes from config.json\'s preset (score_n), 0 to 1');
  ok(P.ro[P.n] === P.rn.length && P.m === T.m, 'adjacency: each link in its two rows');
  const pics = P.head.pics;
  ok(pics && pics.pages === 1 && pics.per === 8192 && new Set(P.pic).size === T.n && Math.max(...P.pic) < 8192, 'a slot for each node with a picture, all on one page', JSON.stringify(pics));
  // (the slots grouped by where the nodes sit: neighbouring cells hold nodes nearer each other than at random)
  const cols = 128, cell = new Map([...P.pic].map((s, i) => [s, i])), L0 = P.layout(0), dist = (i, j) => Math.hypot(L0[3 * i] - L0[3 * j], L0[3 * i + 1] - L0[3 * j + 1], L0[3 * i + 2] - L0[3 * j + 2]);
  let dn = 0, dr = 0, k = 0;
  const R = rng(5);
  for (const [s, i] of cell) { const j = cell.get(s + 1) ?? cell.get(s - 1) ?? cell.get(s + cols); if (j === undefined) continue; dn += dist(i, j); dr += dist(i, Math.floor(R() * T.n)); k++; }
  ok(dn < dr * 0.25, 'thumbnails grouped by where their nodes sit: neighbouring cells hold nodes under a quarter as far apart as at random', `${(dn / k).toFixed(2)} against ${(dr / k).toFixed(2)}`);
  const bad1 = b1.slice(); bad1[b1.length - 9] ^= 1;
  let threw = '';
  try { NETK.load(bad1, { verify: true }); } catch (e) { threw = e.message; }
  ok(/fingerprint/.test(threw), 'a byte changed: refused by the fingerprint', threw);
  const odd = new Uint8Array(b1.length + 3); odd.set(b1, 3);
  const Q = NETK.load(odd.subarray(3));
  ok(Q.fp === P.fp && Q.name(7) === P.name(7) && Q.layout(1)[5] === P.layout(1)[5], 'bytes that sit unaligned: copied and read the same');
  const newer = b1.slice(); new DataView(newer.buffer).setUint32(4, 2, true);
  const tries = [[new Uint8Array(64), /not a network pack/], [newer, /newer/], [b1.slice(0, 200), /cut short/]].map(([b, re]) => { try { NETK.load(b); return false; } catch (e) { return re.test(e.message); } });
  ok(tries.every(Boolean), 'not a pack, a newer one, one cut short: each refused in words', JSON.stringify(tries));
  say(`a 2,000-node pack: ${(b1.length / 1e6).toFixed(2)} MB, fingerprint ${P.fp}`);
}
{
  // 100,000 nodes: the pack's size and times, and the pick grid against brute force
  let t = performance.now();
  const G = genTables({ n: 100000, seed: 1 }), tg = ms(t);
  t = performance.now();
  const T = NETK.tables(G), tt = ms(t);
  t = performance.now();
  const bin = NETK.pack(T), tp = ms(t);
  t = performance.now();
  const P = NETK.load(bin), tl = ms(t);
  t = performance.now();
  NETK.load(bin, { verify: true });
  const tv = ms(t);
  big = { P, bin };
  say(`100,000 nodes, ${P.m.toLocaleString('en-GB')} links: made ${tg} ms, read ${tt} ms, packed ${tp} ms; the pack ${(bin.length / 1e6).toFixed(2)} MB, loaded in ${tl} ms (${tv} ms with its fingerprint checked)`);
  say('  its arrays (MB): ' + Object.entries(P.head.a).map(([k, [, len, ty]]) => `${k} ${(len * (ty === 'u8' ? 1 : 4) / 1e6).toFixed(2)}`).join(', '));
  ok(+tl < 50, 'a 100,000-node pack loads in under 50 ms (views, nothing parsed but its header)', tl);
  const pos = P.layout(0), n = P.n;
  t = performance.now();
  const Gd = NETK.grid(pos, n), tgd = ms(t);
  const lo = Gd.lo, hi = Gd.hi, R = rng(9), r = 0.12;
  let bad = 0, worst = 0, sum = 0, hits = 0;
  // rays from outside the box towards a random node (some a little off it), and some from inside
  for (let q = 0; q < 2000; q++) {
    const tgt = Math.floor(R() * n), inside = q % 4 === 0;
    const o = inside ? [0, 1, 2].map(a => lo[a] + R() * (hi[a] - lo[a])) : [0, 1, 2].map(a => (R() < 0.5 ? lo[a] - 5 : hi[a] + 5) + R() * 3);
    let d = [0, 1, 2].map(a => pos[3 * tgt + a] + (R() - 0.5) * 0.3 - o[a]);
    const l = Math.hypot(...d); d = d.map(x => x / l);
    const t0 = performance.now(), h = Gd.ray(o[0], o[1], o[2], d[0], d[1], d[2], r), i = h.i, th = h.t, dt = performance.now() - t0;
    sum += dt; if (dt > worst) worst = dt;
    // (brute force: every node's ball, the first the ray meets)
    let bi = -1, bt = Infinity;
    for (let p = 0; p < n; p++) {
      const px = pos[3 * p] - o[0], py = pos[3 * p + 1] - o[1], pz = pos[3 * p + 2] - o[2], tp2 = px * d[0] + py * d[1] + pz * d[2], d2 = px * px + py * py + pz * pz - tp2 * tp2;
      if (d2 > r * r) continue;
      const hh = Math.sqrt(r * r - d2);
      if (tp2 + hh < 0) continue;
      const tt2 = Math.max(0, tp2 - hh);
      if (tt2 < bt || (tt2 === bt && p < bi)) { bt = tt2; bi = p; }
    }
    if (bi >= 0) hits++;
    if (i !== bi || (bi >= 0 && Math.abs(th - bt) > 1e-9)) bad++;
  }
  ok(!bad, 'the pick grid: 2,000 rays (a quarter from inside) meet the same node first as brute force over 100,000', `${bad} differ`);
  ok(hits > 1500, 'most of those rays meet a node', hits);
  ok(sum / 2000 < 0.5, 'a ray picked in well under a millisecond on 100,000 nodes (mean)', (sum / 2000).toFixed(3));
  let badN = 0, sumN = 0;
  for (let q = 0; q < 2000; q++) {
    const p = [0, 1, 2].map(a => lo[a] + R() * (hi[a] - lo[a])), rr = 0.05 + R() * 0.6;
    const t0 = performance.now(), h = Gd.near(p[0], p[1], p[2], rr), i = h.i;
    sumN += performance.now() - t0;
    let bi = -1, bd = Infinity;
    for (let k = 0; k < n; k++) { const dd = (pos[3 * k] - p[0]) ** 2 + (pos[3 * k + 1] - p[1]) ** 2 + (pos[3 * k + 2] - p[2]) ** 2; if (dd <= rr * rr && (dd < bd || (dd === bd && k < bi))) { bd = dd; bi = k; } }
    if (i !== bi) badN++;
  }
  ok(!badN, 'the nearest node to a point within r: as brute force, 2,000 points', badN);
  say(`pick grid: built in ${tgd} ms (${Gd.N.join(' x ')} cells, ${(Gd.bytes / 1e6).toFixed(1)} MB); a ray ${(sum / 2000 * 1000).toFixed(0)} us on average, ${(worst * 1000).toFixed(0)} us at most; a point ${(sumN / 2000 * 1000).toFixed(0)} us; ${hits} of 2,000 rays met a node`);
  // a flat layout (z all 0): cells only in the plane
  const Gf = NETK.grid(P.layout(2), n);
  ok(Gf.N[2] === 1 && Gf.N[0] > 1 && Gf.N[1] > 1, 'a flat layout (z all 0): its grid one cell deep', JSON.stringify(Gf.N));
}

// ---- picture pages: made with the app's encoder, read back with its transcoder
let small = null;
{
  const G = genTables({ n: 1500, seed: 21 }), page = { w: 1024, h: 512, px: 32 }, T = NETK.tables(G), bin = NETK.pack(T, { page }), P = NETK.load(bin), head = P.head.pics;
  ok(head.pages === 3 && head.per === 512, 'a 1,500-node set on 1,024 x 512 pages: 3 pages of 512', JSON.stringify(head));
  const lists = pageLists(P.pic, head.per), pages = [];
  let t = performance.now(), keep0 = null;
  for (const L of lists) { const r = await makePage(L, pageRGB(L, G.rgb), head, { keep: L.page === 0 }); pages.push(r.bytes); if (r.rgba) keep0 = r.rgba; }
  say(`3 pages of 1,024 x 512 encoded in ${ms(t)} ms: ${pages.map(b => (b.length / 1024).toFixed(0) + ' KB').join(', ')}`);
  const E = await transcode(pages[0], FORMAT.ETC1), A4 = await transcode(pages[0], FORMAT.ASTC), B1 = await transcode(pages[0], FORMAT.BC1), RG = await transcode(pages[0], FORMAT.RGBA);
  const blocks = L => Math.ceil(L.w / 4) * Math.ceil(L.h / 4);
  ok(E.count === 11 && E.levels.every((L, i) => L.w === Math.max(1, 1024 >> i) && L.h === Math.max(1, 512 >> i)), 'the whole mip chain, 1,024 x 512 to 1 x 1 (11 levels: a texture the chip takes)', E.levels.map(L => L.w + 'x' + L.h).join());
  ok(E.levels.every(L => L.data.length === blocks(L) * 8) && B1.levels.every(L => L.data.length === blocks(L) * 8) && A4.levels.every(L => L.data.length === blocks(L) * 16), 'read back as ETC1 and BC1 (8 bytes a 4 x 4 block) and ASTC (16)');
  // each node's thumbnail where its slot says: the cell's colour (its band and number aside) the node's
  const L0 = RG.levels[0], cols = 1024 / 32;
  let off = 0;
  for (const i of lists[0].nodes) {
    const c = P.pic[i] % head.per, x0 = (c % cols) * 32, y0 = Math.floor(c / cols) * 32, j = ((y0 + 2) * 1024 + x0 + 2) * 4;
    off = Math.max(off, Math.abs(L0.data[j] - G.rgb[3 * i]), Math.abs(L0.data[j + 1] - G.rgb[3 * i + 1]), Math.abs(L0.data[j + 2] - G.rgb[3 * i + 2]));
  }
  ok(off < 40, 'each node\'s thumbnail on its slot of page 0: its colour read back there', off);
  const used = new Set(lists[0].nodes.map(i => P.pic[i] % head.per)), B = bleed(keep0, 1024, 512, 32, RG.levels, c => used.has(c));
  const lodMax = Math.log2(32 / 4);
  ok(B.filter(b => b.level <= lodMax).every(b => b.cell99 < 20 && b.edge < b.rms * 1.5 + 2) && B.filter(b => b.level > lodMax).some(b => b.cell99 > 40), 'levels 0 to 3 (a thumbnail one 4 x 4 block or more): no thumbnail bleeds into its neighbour; past them they do, so NETD stops at level 3', JSON.stringify(B.map(b => [b.level, +b.rms.toFixed(1), +b.edge.toFixed(1), +b.cell99.toFixed(1)])));
  for (const b of B) say(`  level ${b.level} (a thumbnail ${b.cell} texels): off by ${b.rms.toFixed(1)} RMS from its box-filtered mip, ${b.edge.toFixed(1)} on the cells' edges; a cell's mean colour, 99%: ${b.cell99.toFixed(1)}`);
  small = { bin, pages, P };
}
if (SET) {
  // the set gen.mjs wrote: its pack loads, its page 0 is a 4,096 x 2,048 chain the transcoder reads
  const bin = fs.readFileSync(path.join(SET, 'net.bin')), P = NETK.load(bin, { verify: true }), head = P.head.pics;
  const files = fs.readdirSync(path.join(SET, 'pages')).filter(f => /^page-\d+\.bin$/.test(f)).sort();
  ok(head && files.length === head.pages, `--set: a page for each of its ${head && head.pages} pages`, files.length);
  const t = performance.now(), E = await transcode(fs.readFileSync(path.join(SET, 'pages', files[0])), FORMAT.ETC1), tt = ms(t);
  ok(E.w === head.w && E.h === head.h && E.count === 13, '--set: page 0 read back, 4,096 x 2,048, 13 levels', JSON.stringify([E.w, E.h, E.count]));
  const tot = files.reduce((s, f) => s + fs.statSync(path.join(SET, 'pages', f)).size, 0);
  say(`--set: ${P.n.toLocaleString('en-GB')} nodes, pack ${(bin.length / 1e6).toFixed(2)} MB, ${files.length} pages ${(tot / 1e6).toFixed(2)} MB (${(tot / files.length / 1e6).toFixed(2)} MB a page), page 0 to ETC1 in ${tt} ms, ${(E.levels.reduce((s, L) => s + L.data.length, 0) / 1e6).toFixed(2)} MB on the chip`);
}

// ---- headless Chromium: the pack the same as in Node, NETD drawing it within DRAW, its pick the grid's
// (the same digest of a pack in both: counts, sums of every array, strings, a BFS, components, a pick)
const digest = (P, NETK) => {
  const sum = a => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] === a[i] ? a[i] : 0; return Math.round(s * 1000) / 1000; };
  const G = NETK.grid(P.layout(0), P.n), b = P.head.layouts[0], c = [0, 1, 2].map(a => (b.lo[a] + b.hi[a]) / 2), h = G.ray(c[0], c[1], b.hi[2] + 5, 0, 0, -1, 0.5);
  const d = NETK.bfs(P, 0);
  return JSON.stringify({ fp: P.fp, n: P.n, m: P.m, layouts: P.layouts, pos: sum(P.pos), col: sum(P.col), e: sum(P.e), w: sum(P.w), rn: sum(P.rn), re: sum(P.re), size: sum(P.size), pic: P.pic ? sum(P.pic) : 0,
    txt: P.txt.length, s: [0, Math.floor(P.n / 2), P.n - 1].map(i => [P.id(i), P.name(i), P.image(i), P.url(i)]), find: P.find(P.id(7)), bfs: sum(d), comp: NETK.components(P).count, top: [...NETK.top(P, 5)], pick: [h.i, Math.round(h.t * 1e6)] });
};
if (!A.includes('--no-browser')) {
  let pw = null;
  try { pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch (e) { try { pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); } catch (e2) { /* none */ } }
  const chromium = pw && (pw.chromium || (pw.default && pw.default.chromium));
  if (!chromium) { console.log('(no playwright: the browser part skipped)'); }
  else {
    const engine = fs.readFileSync(path.join(ROOT, 'engine.js'), 'utf8');
    ok(['NETK', 'DRAW', 'NETD'].every(k => engine.includes(JSON.stringify(k) + ':')), 'engine.js carries NETK, DRAW and NETD (else: node tools/engine/pack.mjs)');
    const mem = new Map([['/set/net.bin', small.bin], ...small.pages.map((b, i) => [`/set/pages/page-${String(i).padStart(2, '0')}.bin`, b])]);
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' };
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const send = b => { res.writeHead(200, { 'Content-Type': TYPES[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(b); };
      if (mem.has(u)) return send(Buffer.from(mem.get(u)));
      // (only the files the page needs: the app's three.js, engine.js and transcoder, the viewer, and --set's pack and pages)
      const f = /^\/(tools\/nets\/view\.html|three\.min\.js|engine\.js|basis\/basis_transcoder\.(js|wasm))$/.test(u) ? path.join(ROOT, u)
        : SET && /^\/big\/(net\.bin|pages\/page-\d+\.bin)$/.test(u) ? path.join(SET, u.slice(5)) : null;
      if (!f) { res.writeHead(404); res.end(); return; }
      fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); res.end(); } else send(b); });
    });
    await new Promise(r => srv.listen(0, '127.0.0.1', r));
    const url = `http://127.0.0.1:${srv.address().port}/tools/nets/view.html`;
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    try {
      const open = async (q, set) => {
        const page = await browser.newPage({ viewport: { width: 640, height: 400 } }), errs = [];
        page.on('pageerror', e => errs.push(e.message));
        page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
        await page.goto(`${url}?set=${set || '/set/'}&spin=0${q || ''}`);
        const r = await page.evaluate(() => window.__view.ready.then(x => x, e => ({ err: String(e && e.message || e) })));
        // (a few frames: every page handed to the chip, one a frame)
        await page.waitForFunction(() => { const s = window.__view.net && window.__view.net.stats(); return s && s.loaded + s.failed >= (s.mode === 'pictures' ? s.pages : 0) && window.__view.frames > 5; }, null, { timeout: 60000 }).catch(() => {});
        return { page, r, errs };
      };
      const { page, r, errs } = await open();
      ok(!r.err && !errs.length, 'view.html loads the pack and its pages with no error', JSON.stringify([r.err, errs.slice(0, 3)]));
      const dN = digest(small.P, NETK), dB = await page.evaluate(src => new Function('return ' + src)()(window.__view.P, window.__view.NETK), digest.toString());
      ok(dN === dB, 'the pack loads the same in Node and in Chromium (every array, strings, BFS, components, a pick)', dN === dB ? '' : dN.slice(0, 200) + ' / ' + dB.slice(0, 200));
      const st = await page.evaluate(() => Object.assign(window.__view.net.stats(), { calls: window.__view.renderer.info.render.calls, DRAW: window.__view.DRAW, over: window.__view.net.over() }));
      ok(st.mode === 'pictures' && st.loaded === 3 && !st.failed, 'NETD: pictures (this Chromium takes ETC2), every page read in its worker and handed to the chip', JSON.stringify(st));
      ok(st.draws === 4 && st.calls === st.draws && st.draws <= st.DRAW.draws && !st.over.length, 'NETD: 3 pages and the links, 4 draws, the renderer\'s own count the same, within DRAW', JSON.stringify([st.draws, st.calls, st.over]));
      // a pick through NETD (a world ray through the fitted group) is the grid's on the pack's own positions
      const pk = await page.evaluate(() => {
        const V = window.__view, net = V.net, P = V.P, i = 123, s = P.layout(0), T = THREE;
        net.inner.updateWorldMatrix(true, false);
        const p = new T.Vector3(s[3 * i], s[3 * i + 1], s[3 * i + 2]).applyMatrix4(net.inner.matrixWorld), o = new T.Vector3(0, 0, 3), d = p.clone().sub(o).normalize();
        const k = net.pick(o, d, 0.004), sel = net.select([i]);
        return { k, sel, stats: net.stats(), loc: [o.clone().applyMatrix4(net.inner.matrixWorld.clone().invert()).toArray(), d.toArray(), net.inner.matrixWorld.elements[0]] };
      });
      const [lo, , sc] = pk.loc, Lr = NETK.grid(small.P.layout(0), small.P.n);
      const ex = (() => { const q = [0, 1, 2].map(a => small.P.layout(0)[3 * 123 + a] - lo[a]), l = Math.hypot(...q); return Lr.ray(lo[0], lo[1], lo[2], q[0] / l, q[1] / l, q[2] / l, 0.004 / sc).i; })();
      ok(pk.k === ex && pk.k >= 0, 'NETD\'s pick through the fitted group: the grid\'s node on the pack\'s positions', JSON.stringify([pk.k, ex]));
      const nb = new Set(); for (let x = small.P.ro[123]; x < small.P.ro[124]; x++) nb.add(small.P.rn[x]); nb.delete(123);
      ok(pk.sel.links === NETK.degree(small.P, 123) && pk.sel.nodes === 1 + nb.size && pk.stats.draws === 7, 'select: the node, its neighbours lit, its links in the second draw (7 draws now)', JSON.stringify([pk.sel, nb.size, pk.stats.draws]));
      if (process.env.NETS_PICS) await page.screenshot({ path: path.join(process.env.NETS_PICS, 'view-small.png') });
      // links within the budget, another layout (at once, then gliding: no pick while it glides), a budget of the call's own
      const lg = await page.evaluate(() => {
        const V = window.__view, net = V.net, P = V.P, out = {};
        out.links = [net.links(100), net.links(1e9), net.links()];
        net.layout(1, 10, 0);
        net.inner.updateWorldMatrix(true, false);
        const s = P.layout(1), i = 77, T = THREE, p = new T.Vector3(s[3 * i], s[3 * i + 1], s[3 * i + 2]).applyMatrix4(net.inner.matrixWorld), o = new T.Vector3(0.01, 0.02, 3);
        out.at1 = [net.layoutNow(), net.gliding(), net.pick(o, p.clone().sub(o).normalize(), 0.003)];
        net.layout(2, 20, 1.5); net.update(20.5);
        out.mid = [net.gliding(), net.pick(o, p.clone().sub(o).normalize(), 0.003), net.hover(o, p.clone().sub(o).normalize(), 20.5)];
        net.update(21.6);
        out.end = [net.gliding(), net.layoutNow()];
        // (a budget of the call's own: advice, over() names what is past it, nothing refused)
        const own = V.NETD.make(P, { renderer: V.renderer, look: 'discs', links: 500, budget: { draws: 1, links: 400, points: 1000 } });
        out.over = own.over(); out.ownLinks = own.stats().links; own.dispose();
        return out;
      });
      ok(lg.links[0] === 100 && lg.links[1] === Math.min(small.P.m, 60000) && lg.links[2] === Math.min(small.P.m, 20000), 'links drawn: as asked, never past DRAW.linksMax, DRAW.links by default', JSON.stringify(lg.links));
      ok(lg.at1[0] === 1 && !lg.at1[1] && lg.at1[2] >= 0, 'another layout at once: its pick grid ready, a node picked on it', JSON.stringify(lg.at1));
      ok(lg.mid[0] && lg.mid[1] === -1 && lg.mid[2] === -1 && !lg.end[0] && lg.end[1] === 2, 'gliding to a layout: nothing picked or hovered until it has come', JSON.stringify([lg.mid, lg.end]));
      ok(lg.over.length === 3 && lg.over.some(x => /^draws/.test(x)) && lg.over.some(x => /^links 500 > 400/.test(x)) && lg.ownLinks === 500, 'a budget of the call\'s own: what is past it named, nothing refused', JSON.stringify([lg.over, lg.ownLinks]));
      await page.close();
      const D = await open('&look=discs');
      const sd = await D.page.evaluate(() => window.__view.net.stats());
      ok(sd.mode === 'discs' && sd.draws === 2 && !D.errs.length, 'look=discs: every node in one draw, no page fetched', JSON.stringify(sd));
      await D.page.close();
      const Gw = await open('&look=glow');
      const sg = await Gw.page.evaluate(() => window.__view.net.stats());
      ok(sg.mode === 'glow' && sg.draws === 2 && !Gw.errs.length, 'look=glow: every node in one additive draw', JSON.stringify(sg));
      await Gw.page.close();
      if (SET) {
        const Bg = await open('', '/big/');
        const sb = await Bg.page.evaluate(() => Object.assign(window.__view.net.stats(), { calls: window.__view.renderer.info.render.calls, pagesMs: window.__view.pagesMs, loadMs: window.__view.loadMs, fetchMs: window.__view.fetchMs, makeMs: window.__view.makeMs }));
        ok(!Bg.r.err && !Bg.errs.length && sb.loaded === sb.pages && sb.draws <= 18, `--set in Chromium: ${sb.pages} pages read and drawn, ${sb.draws} draws`, JSON.stringify([Bg.r.err, Bg.errs.slice(0, 2), sb]));
        say(`--set in Chromium: the pack fetched in ${sb.fetchMs.toFixed(0)} ms, loaded in ${sb.loadMs.toFixed(1)} ms, NETD.make ${sb.makeMs.toFixed(0)} ms (its arrays and the pick grid); ${sb.pages} pages fetched and transcoded in ${(sb.pagesMs / 1000).toFixed(1)} s (one worker)`);
        if (process.env.NETS_PICS) await Bg.page.screenshot({ path: path.join(process.env.NETS_PICS, 'view-big.png') });
        await Bg.page.close();
      }
    } finally { await browser.close(); srv.close(); }
  }
}
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
