// node tools/nets/test.mjs [--set <dir>] [--no-browser]
// The network parts (tools/nets/SPEC.md, "Tests"), in memory, nothing written: NETK run in Node (the very text of the part):
// wwiznet's tables read and written back to the same bytes (a generated set and the awkward cases: CR LF, a BOM, blank
// lines, empty cells, _id, a repeated id, links naming unknown ids, a text cell in a number column, more than 8 layouts,
// x_count_n, config.json at version 2); 32-bit floats written shortest and read back the same; the graph maths against
// brute force on small random graphs (degree, BFS, path, components, the strongest links of a node, of the graph and of a
// selection); the pack (the same bytes twice, every array as the tables say, the fingerprint, refusals); the pick grid
// against brute force on 100,000 nodes, with its times; picture pages made with the encoder the app ships and read back
// with its transcoder (levels, sizes in ETC1, ASTC and BC1, each node's thumbnail on its slot, how far each level is
// from its own box-filtered mip); the pages NETK.pageFor gives, a full one at 30,000 and at 100,000 nodes encoded whole;
// and in headless Chromium, tools/nets/view.html with engine.js's parts: the pack loads
// the same as in Node, NETD reads every page and draws within DRAW, its pick is the grid's. Step 17: links with kinds
// (version 2: codes, names, hints, the limit, damage refused), a text field's codes, the k nearest; in Chromium the links
// shared among the kinds on, hidden nodes, a selection's ribbons, the names near the eye, a caller's labels and the sharp
// pictures near the eye. V1: the network viewer's state (NETVS) in Node, its clamps, hints, show, card fields, controls and
// presses; in Chromium the live viewer (NETV) through its hooks: stages, pick, press, the card, the link, the tip. --set <dir>: a set gen.mjs
// wrote (net.bin, pages/) is checked too, its page 0 read back and drawn. Needs playwright for the last part.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NETK } from './netk.mjs';
import { genTables, pageLists, pageRGB, makePage, rng } from './gen.mjs';
import { transcode, bleed, encode, drawPage, FORMAT, ENC_MAX } from './pages.mjs';
import { parts } from '../engine/parts.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const A = process.argv.slice(2), SET = A.includes('--set') ? A[A.indexOf('--set') + 1] : null;
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const say = s => console.log('  ' + s);
const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]) || v === b[i]);
const ms = t => (performance.now() - t).toFixed(1);
// brute force: the first ball of radius r a ray meets (ties to the lower index), and the nearest node within r of a point
const bruteRay = (pos, n, o, d, r) => {
  let bi = -1, bt = Infinity;
  for (let p = 0; p < n; p++) {
    const px = pos[3 * p] - o[0], py = pos[3 * p + 1] - o[1], pz = pos[3 * p + 2] - o[2], tp = px * d[0] + py * d[1] + pz * d[2], d2 = px * px + py * py + pz * pz - tp * tp;
    if (d2 > r * r) continue;
    const h = Math.sqrt(r * r - d2);
    if (tp + h < 0) continue;
    const tt = Math.max(0, tp - h);
    if (tt < bt || (tt === bt && p < bi)) { bt = tt; bi = p; }
  }
  return { i: bi, t: bt };
};
const bruteNear = (pos, n, x, r) => {
  let bi = -1, bd = Infinity;
  for (let k = 0; k < n; k++) { const a = pos[3 * k] - x[0], b = pos[3 * k + 1] - x[1], c = pos[3 * k + 2] - x[2], dd = a * a + b * b + c * c; if (dd <= r * r && (dd < bd || (dd === bd && k < bi))) { bd = dd; bi = k; } }
  return bi;
};
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
// a pack's bytes loaded: 'ok' when refused with words matching re, 'loaded' when not refused, else the words
const refused = (b, re, o) => { try { NETK.load(b, o); return 'loaded'; } catch (e) { return re.test(e.message) ? 'ok' : e.message; } };
const differs = (G, pos, n, o, d, r) => { const h = G.ray(o[0], o[1], o[2], d[0], d[1], d[2], r), b = bruteRay(pos, n, o, d, r); return h.i !== b.i || (b.i >= 0 && Math.abs(h.t - b.t) > 1e-9); };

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
  const nodes = '﻿_id\tname\tx\ty\tz\tscore_n\tsize_n\trank_n\tx_count_n\tnote\t' + named + '\r\n' +
    `a\tAy\t1\t2\t3\t0.5\t1\t1\t4\tfree text, kept\t${vals}\r\n` +
    '\r\n' +
    `b\tBee\t-1.5\t\t0.25\tn/a\t2\thigh\t5\t\t${vals}\r\n` +
    `a\tAgain\t9\t9\t9\t1\t3\t9\t6\trepeated\t${vals}\r\n` +
    `c\tSea\tfoo\t1e-3\t2E2\t\t4\t4\t7\t  spaces  \t${vals}\textra\r\n`;
  const edges = 'source\ttarget\tweight\tkind_c\na\tb\t0.5\tx\nb\tzz\t1\ty\nqq\ta\t2\tz\nc\ta\tNA\tw\na\ta\t0.25\tself\n';
  const T = NETK.tables({ nodes, edges, config: '{"version":2,"exportType":"asdf10k-local-storage"}', description: 'about it\n' });
  ok(T.n === 3 && T.dup === 1 && T.m === 3 && T.skipped === 2, 'a repeated id kept once, two links naming unknown ids left out and counted', JSON.stringify([T.n, T.dup, T.m, T.skipped]));
  ok(T.config === null && T.warn.some(w => /version 2/.test(w)), 'config.json at version 2 not read, and said', JSON.stringify(T.warn));
  const c = name => T.nodes.cols.find(x => x.name === name);
  ok(c('rank_n').k === 's' && same(c('rank_n').v, ['1', 'high', '4']) && c('size_n').k === 'f', 'a number column with a text cell kept as text, exactly; one all numbers read as numbers');
  ok(c('score_n').k === 'f' && c('score_n').v[0] === 0.5 && Number.isNaN(c('score_n').v[1]) && T.warn.some(w => /^1 cells of score_n /.test(w)) && T.warn.some(w => /^1 cells of weight /.test(w)), 'a number column with n/a (and a strength column with NA): numbers still, the missing value empty, and said', JSON.stringify(T.warn));
  ok(c('x').k === 'f' && Number.isNaN(c('x').v[2]) && Number.isNaN(c('y').v[1]) && c('z').v[2] === 200 && T.warn.some(w => /no finite number/.test(w)), 'coordinates as numbers: an empty cell and one that is no number empty, and said', JSON.stringify([...c('x').v]));
  ok(c('note').v[2] === '  spaces  ' && c('note').v[1] === '', 'text cells kept exactly, an empty one empty');
  const L = NETK.layouts(T);
  ok(L.list.length === 9 && L.left === 1 && L.list[0].name === 'default' && !L.list.some(l => l.name === 'count_n'), 'the default layout and 8 named ones, the ninth left out; x_count_n an attribute', JSON.stringify([L.list.map(l => l.name), L.left]));
  ok(same([...T.ea], [0, 2, 0]) && same([...T.eb], [1, 0, 0]), 'links by source and target, in their order', JSON.stringify([[...T.ea], [...T.eb]]));
  const W = NETK.write(T), W2 = NETK.write(NETK.tables({ nodes: W.nodes, edges: W.edges, config: W.config, description: W.description }));
  ok(W2.nodes === W.nodes && W2.edges === W.edges && W.config === null && W.description === 'about it\n', 'what the writer wrote reads back and writes again to the same bytes');
  ok(W.nodes.split('\n')[0].startsWith('_id\tname') && !W.nodes.includes('\r') && W.nodes.split('\n').length === 5, 'written: the header as read, LF line ends, the repeated row and the blank line gone');
  const P = NETK.load(NETK.pack(T));
  ok(P.layouts.length === 9 && P.head.warn.some(w => /past the limit/.test(w)) && P.head.warn.some(w => /read as 0/.test(w)), 'packed: 9 layouts, what was left out and read as 0 said', JSON.stringify(P.head.warn));
  ok(P.find('c') === 2 && P.find('zz') === -1 && P.name(1) === 'Bee' && P.str('note', 2) === '  spaces  ' && P.str('rank_n', 1) === 'high' && Number.isNaN(P.num('score_n', 1)) && P.num('size_n', 2) === 4, 'its strings and columns by node');
  ok(P.e[0] === 0 && P.e[1] === 1 && P.w[0] === 0.5 && P.e[2] === 0 && P.e[3] === 0 && Number.isNaN(P.w[2]), 'its links strongest first, a link without weight last', JSON.stringify([[...P.e], [...P.w]]));
  ok(NETK.degree(P, 0) === 3 && NETK.degree(P, 1) === 1 && NETK.degree(P, 2) === 1, 'a link to itself counted once in its node\'s degree');
}
{
  // numbers past a 32-bit float and missing values (read as empty, said, never a box or a pick grid that is not finite);
  // strength and size columns that are text or missing (said); -0 written as -0
  const nodes = 'id\tx\ty\tz\tsize_n\tlabel\np\t1e999\t0\t0\t1\tP\nq\t1\t1e39\t0\tNA\tQ\nr\t2\t2\t-0\t3\tR\n';
  const T = NETK.tables({ nodes, edges: 'source\ttarget\tweight\np\tq\tNA\nq\tr\t2\nr\tp\t-inf\n' }), c = name => T.nodes.cols.find(x => x.name === name);
  ok(Number.isNaN(c('x').v[0]) && Number.isNaN(c('y').v[1]) && Object.is(c('z').v[2], -0) && T.warn.some(w => /^2 coordinates are no finite number/.test(w)) && T.warn.some(w => /^1 cells of size_n /.test(w)) && T.warn.some(w => /^2 cells of weight /.test(w)), '1e999, a number past a 32-bit float (1e39), NA and -inf: read as empty, and said', JSON.stringify(T.warn));
  const P = NETK.load(NETK.pack(T)), b = P.head.layouts[0];
  ok(b.lo.concat(b.hi).every(Number.isFinite) && P.layout(0)[0] === 0 && P.layout(0)[4] === 0 && P.w[0] === 2 && Number.isNaN(P.w[1]) && Number.isNaN(P.w[2]) && same(P.head.w, [2, 2]) && P.head.warn.some(w => /2 empty coordinates read as 0/.test(w)), 'packed: those coordinates 0, every box finite, the strengths\' range over the numbers', JSON.stringify([b, [...P.w], P.head.w, P.head.warn]));
  ok(NETK.f32(-0) === '-0' && NETK.write(T).nodes.split('\n')[3].split('\t')[3] === '-0' && NETK.write(NETK.tables(NETK.write(T))).nodes === NETK.write(T).nodes, '-0 written as -0, and read back the same');
  const T2 = NETK.tables({ nodes, edges: 'source\ttarget\tweight\np\tq\theavy\nq\tr\t2\n' }), warn = o => NETK.load(NETK.pack(T2, o)).head.warn.join(' | ');
  const ws = [warn(), warn({ weight: 'nope' }), warn({ size: 'label' }), warn({ size: 'nope' })];
  ok(/strength column weight is not all numbers/.test(ws[0]) && /no links' strength column nope/.test(ws[1]) && /size column label is not all numbers/.test(ws[2]) && /no size column nope/.test(ws[3]), 'a strength or size column that is text, or missing: said, ones and the degree used', JSON.stringify(ws));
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
    // (V5) a pack's selection's links (its rows merged) and its neighbours' links (ringSteps, a step at a time, and at once):
    // as brute force, each link once, by index, an ok that leaves out loops and links reaching a node taken out
    const ends = x => [P.e[2 * x], P.e[2 * x + 1]];
    for (const k of [0, 1, 3, 7, m + 5]) {
      const S = [Math.floor(R() * n), Math.floor(R() * n)], inS = Array.from({ length: m }, (_, x) => x).filter(x => ends(x).some(v => S.includes(v)));
      if (!same([...NETK.selLinks(P, S, k)], inS.slice(0, k))) bad.push(`seed ${seed}: the pack's selection's links ${k}`);
      // (the nodes listed, and one not listed taken out; ok is asked with a the listed node whose row holds the link, b its
      // other end: anything else is a fault)
      const from = [...new Set(Array.from({ length: 1 + Math.floor(R() * 4) }, () => Math.floor(R() * n)))], out = new Set();
      for (let t = 0; t < 8 && !out.size; t++) { const c = Math.floor(R() * n); if (!from.includes(c)) out.add(c); }
      let wrong = 0;
      const okR = (x, a, b) => { const [p, q] = ends(x); if (!from.includes(a) || !((p === a && q === b) || (p === b && q === a))) wrong++; return a !== b && !out.has(b); };
      const brute = Array.from({ length: m }, (_, x) => x).filter(x => { const [a, b] = ends(x); return a !== b && (from.includes(a) || from.includes(b)) && !out.has(a) && !out.has(b); }).slice(0, k);
      const one = NETK.ringSteps(P, from, from.length, k, okR), slow = NETK.ringSteps(P, from, from.length, k, okR);
      one.step(Infinity);
      let steps = 0; while (!slow.step(2)) steps++;
      if (!same([...one.out.slice(0, one.n)], brute) || !same([...slow.out.slice(0, slow.n)], brute) || !one.done || wrong) bad.push(`seed ${seed}: the neighbours' links ${k}: ${[...one.out.slice(0, one.n)]} / ${brute}${wrong ? `, ok asked wrongly ${wrong} times` : ''}`);
    }
  }
  ok(!bad.length, 'degree, BFS (and within 2 hops), shortest path, components, the order, keep, top, a node\'s and a selection\'s strongest links: as brute force on 40 random graphs (self-links, repeats, ties, links without weight), and as the pack has them, with a pack\'s selection\'s links and its neighbours\' links (V5: ringSteps at once and two links a step)', bad.slice(0, 5).join('; '));
}
// (7 December 2026, the airports story's graph maths on NETK) nodes taken out (skip), the search's order (reach), the
// heaviest of the shortest paths and their count (best), what stays joined (joined), against brute force on the graph
// with those nodes taken out: Floyd-Warshall, the count of shortest paths and the heaviest one by their hops, union-find
{
  let bad = [];
  for (let seed = 1; seed <= 60; seed++) {
    const R = rng(100 + seed), n = 2 + Math.floor(R() * 30), m = Math.floor(R() * n * 1.8), e = new Uint32Array(2 * m);
    for (let k = 0; k < m; k++) { e[2 * k] = Math.floor(R() * n); e[2 * k + 1] = R() < 0.05 ? e[2 * k] : Math.floor(R() * n); }
    const G = NETK.csr(n, e, m), skip = seed % 5 ? Uint8Array.from({ length: n }, () => (R() < 0.25 ? 1 : 0)) : null, out = i => !!(skip && skip[i]);
    const wt = Array.from({ length: n }, () => Math.floor(R() * 3)), weight = i => wt[i];   // (whole weights: many ties, sums exact)
    // (brute force: how many links join i and j, both kept; the hops between kept nodes)
    const mul = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let k = 0; k < m; k++) { const a = e[2 * k], b = e[2 * k + 1]; if (a !== b && !out(a) && !out(b)) { mul[a][b]++; mul[b][a]++; } }
    const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (out(i) || out(j) ? Infinity : i === j ? 0 : mul[i][j] ? 1 : Infinity)));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
    for (const s of [0, n - 1, Math.floor(n / 2)]) {
      const r = NETK.reach(G, s, { skip }), want = Array.from({ length: n }, (_, j) => (D[s][j] === Infinity ? -1 : D[s][j]));
      if (!same([...r.dist], want) || !same([...NETK.bfs(G, s, { skip })], want)) bad.push(`seed ${seed}: reach ${s}`);
      const got = [...r.order.slice(0, r.n)];
      if (r.n !== want.filter(d => d >= 0).length || (r.n && got[0] !== s) || new Set(got).size !== r.n || got.some((v, i) => want[v] < 0 || (i && want[v] < want[got[i - 1]]))) bad.push(`seed ${seed}: reach's order from ${s}`);
      for (const t of [Math.floor(R() * n), n - 1 - s]) {
        const b = NETK.best(G, s, t, { skip, weight });
        if (D[s][t] === Infinity) { if (b) bad.push(`seed ${seed}: best ${s} to ${t} found none`); continue; }
        // (the count and the heaviest by hops from s: each node's shortest paths from s and their best weight, by distance)
        const cnt = new Array(n).fill(0), hw = new Array(n).fill(-Infinity), byD = Array.from({ length: n }, (_, i) => i).filter(i => D[s][i] < Infinity).sort((x, y) => D[s][x] - D[s][y]);
        cnt[s] = 1; hw[s] = 0;
        for (const v of byD) if (v !== s) for (let u = 0; u < n; u++) if (mul[u][v] && D[s][u] === D[s][v] - 1) { cnt[v] += mul[u][v] * cnt[u]; hw[v] = Math.max(hw[v], hw[u] + (u === s ? 0 : wt[u])); }
        const p = b && b.path, pw = p ? p.slice(1, -1).reduce((x, v) => x + wt[v], 0) : NaN;
        if (!p || p.length !== D[s][t] + 1 || p[0] !== s || p[p.length - 1] !== t || p.some((v, i) => i && !mul[p[i - 1]][v]) || b.count !== cnt[t] || pw !== hw[t]) bad.push(`seed ${seed}: best ${s} to ${t}`);
      }
    }
    // (brute force: union-find over the links with both ends kept; the links with an end taken out)
    const par = Array.from({ length: n }, (_, i) => i), find = x => (par[x] === x ? x : (par[x] = find(par[x])));
    let lost = 0;
    for (let k = 0; k < m; k++) { const a = e[2 * k], b = e[2 * k + 1]; if (out(a) || out(b)) lost++; else par[find(a)] = find(b); }
    const size = new Map();
    for (let i = 0; i < n; i++) if (!out(i)) size.set(find(i), (size.get(find(i)) || 0) + 1);
    const J = NETK.joined(G, skip), S = [...size.values()];
    if (J.pairs !== S.reduce((x, s) => x + s * (s - 1), 0) / (n * (n - 1)) || J.lcc !== Math.max(0, ...S) / n || J.lost !== lost || J.parts !== S.length) bad.push(`seed ${seed}: joined ${JSON.stringify(J)}`);
    const C = NETK.components(G, { skip });
    for (let i = 0; i < n; i++) if (out(i) ? C.of[i] !== NETK.NONE : C.of[i] === NETK.NONE) bad.push(`seed ${seed}: components with nodes out`);
  }
  ok(!bad.length, 'nodes taken out (bfs, reach and its order, components), the heaviest shortest path and the count of them (best) and what stays joined (joined): as brute force on 60 random graphs (self-links, repeats, ties in weight)', bad.slice(0, 5).join('; '));
}

// ---- the pack
let big = null, kindPack = null;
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
  const Pn = NETK.load(NETK.pack(T, { pics: false }), { verify: true });
  ok(Pn.head.pics === null && !Pn.pic && Pn.image(5) === P.image(5), 'pics: false (the studio\'s own pack): no slots, no pages, its image column kept');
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
  const newer = b1.slice(); new DataView(newer.buffer).setUint32(4, 3, true);
  const tries = [[new Uint8Array(64), /not a network pack/], [newer, /newer/], [b1.slice(0, 200), /cut short/]].map(([b, re]) => { try { NETK.load(b); return false; } catch (e) { return re.test(e.message); } });
  ok(tries.every(Boolean), 'not a pack, a newer one, one cut short: each refused in words', JSON.stringify(tries));
  // the fingerprint covers every byte after it: one bit changed in the header's length, the header, the first and the
  // last bytes of the arrays and the last word
  const D0 = 20 + new DataView(b1.buffer, b1.byteOffset).getUint32(16, true);
  const flips = [16, 20, 30, D0 - 1, D0, D0 + 1, b1.length - 5, b1.length - 4, b1.length - 1].map(at => { const x = b1.slice(); x[at] ^= 1; return refused(x, /fingerprint/, { verify: true }); });
  ok(flips.every(f => f === 'ok'), 'a bit changed anywhere from the header\'s length to the last byte: refused by the fingerprint', JSON.stringify(flips));
  // the fingerprint checked a part at a time (verifier: the studio's load, a share a frame): the same verdicts as at once
  const inParts = (b, most) => { const v = NETK.verifier(b); let r, k = 0; while ((r = v.step(most)) === undefined) k++; return [r, k]; };
  const flipped = b1.slice(); flipped[D0 + 3] ^= 1;
  const vOk = inParts(b1, 1000), vBad = inParts(flipped, 1000), oddB = b1.subarray(16, b1.length - 3), hp = NETK.hashing(oddB);
  let hk = '';
  while (!(hk = hp.step(777)));
  ok(vOk[0] === true && vOk[1] > 10 && vBad[0] === false && hk === NETK.hash(oddB) && NETK.verifier(new Uint8Array(8)).step(1) === true,
    'its fingerprint checked a part at a time (verifier, hashing): the same verdict as at once, a bit changed refused, an odd length the same hash; no pack at all left to load', JSON.stringify({ vOk, vBad, hk, tail: oddB.length & 3 }));
  // cut short inside the arrays (the header whole): refused, however much is lost
  const end = Math.max(...Object.values(P.head.a).map(([off, len, t]) => D0 + off + len * (t === 'u8' ? 1 : 4)));
  const cuts = [D0, D0 + 8, (D0 + end) >> 1, end - 8, end - 1].map(len => refused(b1.slice(0, len), /cut short/));
  ok(cuts.every(f => f === 'ok') && end > b1.length - 8, 'cut short inside its arrays, its header whole: refused in words', JSON.stringify(cuts));
  say(`a 2,000-node pack: ${(b1.length / 1e6).toFixed(2)} MB, fingerprint ${P.fp}`);
}
{
  // the links' kinds (step 17, version 2): a kind column named by config.json's preset (edgeKindAttribute), each link's
  // code in e's order, the names in the header in the order the table first gives them, an empty cell '-'; the hints
  // (the preset's SHOW keys) copied as they are; a pack without a kind column stays version 1, byte for byte
  const KF = ['mention', 'series', '', 'looks'], kindOf = (a, b) => KF[(a + b) % 4] || '-';
  const kindSet = (cfg, kinds) => {
    const G = genTables({ n: 400, seed: 21 }), ix = s => +s.slice(1), rows = G.edges.trim().split('\n');
    const kf = kinds || ((a, b) => KF[(a + b) % 4]);
    G.edges = [rows[0] + '\tkind', ...rows.slice(1).map(r => { const c = r.split('\t'); return r + '\t' + kf(ix(c[0]), ix(c[1])); })].join('\n') + '\n';
    const C = JSON.parse(G.config); Object.assign(C.presets.studio, cfg || {}); G.config = JSON.stringify(C);
    return G;
  };
  const hints = { edgeKindAttribute: 'kind', edgeKindsOff: ['looks'], layoutEdgeKinds: { default: ['series'] }, nodeKindAttribute: 'group_c', hubKinds: ['cluster 0'],
    layoutWithoutHubs: { ring: { layout: 'flat', without: ['cluster 0'] } }, nodeLayerAttribute: 'group_c', layersOff: ['cluster 1'], layoutLabels: { default: 'looks alike' },
    timeAxes: { layout: 'flat', x: 'score_n', z: 'group_c' }, colorLegend: 'score_n', notAHint: 5 };
  const Gk = kindSet(hints), Tk = NETK.tables(Gk), bk = NETK.pack(Tk), Pk = NETK.load(bk, { verify: true });
  let badK = 0;
  for (let e = 0; e < Pk.m; e++) if (Pk.kinds[Pk.k[e]] !== kindOf(Pk.e[2 * e], Pk.e[2 * e + 1])) badK++;
  const first = []; for (let s = 0; s < Tk.m; s++) { const v = kindOf(Tk.ea[s], Tk.eb[s]); if (!first.includes(v)) first.push(v); }
  ok(new DataView(bk.buffer, bk.byteOffset).getUint32(4, true) === 2 && Pk.head.v === 2 && Pk.head.kind === 'kind' && same(Pk.kinds, first) && Pk.k.length === Pk.m && !badK,
    'links with kinds: version 2, the names as the table first gives them (an empty cell -), each link\'s kind in e\'s order', JSON.stringify([Pk.head.v, Pk.kinds, first, badK]));
  const want = Object.fromEntries(Object.entries(hints).filter(([k]) => !['edgeKindAttribute', 'notAHint'].includes(k)));
  ok(JSON.stringify(Pk.head.show) === JSON.stringify(want), 'the studio\'s hints copied from the preset as they are, nothing else', JSON.stringify(Pk.head.show));
  const Pkn = NETK.load(NETK.pack(Tk, { kind: 'nope' }));
  ok(Pkn.head.v === 1 && Pkn.kinds === null && !Pkn.k && Pkn.head.warn.some(w => /no links' kind column nope/.test(w)), 'a kind column that is not there: version 1, one kind, said', JSON.stringify(Pkn.head.warn));
  const G1 = genTables({ n: 400, seed: 21 }), b1v = NETK.pack(NETK.tables(G1)), P1v = NETK.load(b1v);
  ok(new DataView(b1v.buffer, b1v.byteOffset).getUint32(4, true) === 1 && P1v.kinds === null && !P1v.k && !P1v.head.show, 'no kind column, no hints: version 1, no k, no kinds (an older reader takes it)');
  // (hints without a kind column: still version 1, every array where it was, only the header's hints added; hints past
  // 64 KB left out and said, so the reader never refuses what pack() wrote)
  const Gh = genTables({ n: 400, seed: 21 }), Ch = JSON.parse(Gh.config); Object.assign(Ch.presets.studio, { layoutLabels: { default: 'looks alike' } }); Gh.config = JSON.stringify(Ch);
  const bh = NETK.pack(NETK.tables(Gh)), Ph = NETK.load(bh), sameA = Object.keys(P1v.head.a).every(k => JSON.stringify(P1v.head.a[k]) === JSON.stringify(Ph.head.a[k]));
  Object.assign(Ch.presets.studio, { layoutLabels: { default: 'y'.repeat(70000) } }); Gh.config = JSON.stringify(Ch);
  const Pbig = NETK.load(NETK.pack(NETK.tables(Gh)));
  ok(Ph.head.v === 1 && sameA && Ph.head.show && Ph.head.show.layoutLabels.default === 'looks alike' && !Pbig.head.show && Pbig.head.warn.some(w => /hints are over 65536 characters/.test(w)),
    'hints and no kind column: version 1, every array where it was, the hints in the header; hints past 64 KB left out, said', JSON.stringify([Ph.head.v, sameA, Pbig.head.warn]));
  // (past limits.kinds: the commonest keep their names, the rest one kind, other)
  const many = kindSet({ edgeKindAttribute: 'kind' }, (a, b) => 'k' + ((a * 7 + b) % 6)), Pm = NETK.load(NETK.pack(NETK.tables(many), { limits: { kinds: 4 } }));
  const cnt = {}; for (let e = 0; e < Pm.m; e++) cnt[Pm.kinds[Pm.k[e]]] = (cnt[Pm.kinds[Pm.k[e]]] || 0) + 1;
  ok(Pm.kinds.length === 4 && Pm.kinds[3] === 'other' && Pm.head.warn.some(w => /6 kinds of link: over the limit of 4, the 3 least common one kind, other/.test(w)) && cnt.other > 0,
    'six kinds past a limit of 4: three keep their names, the rest one kind, other, and said', JSON.stringify([Pm.kinds, cnt, Pm.head.warn]));
  // (the codes of a text field: as the strings, read once and kept)
  const cg = Pk.codes('group_c');
  let badC = 0; for (let i = 0; i < Pk.n; i++) if (cg.names[cg.of[i]] !== Pk.str('group_c', i)) badC++;
  ok(!badC && Pk.codes('group_c') === cg && Pk.codes('nope') === null && cg.names.length === new Set(cg.names).size, 'a text field as codes: each node\'s the same as its string, kept, none twice', badC);
  // (damaged: a kind past the names, kinds without k, k without kinds, names twice: refused in words)
  const pk2 = (f) => {
    const dv = new DataView(bk.buffer, bk.byteOffset), J = dv.getUint32(16, true), head = JSON.parse(new TextDecoder().decode(bk.subarray(20, 20 + J)));
    f(head);
    const js = new TextEncoder().encode(JSON.stringify(head)), J2 = (js.length + 4 + 7) & ~7, pad = new Uint8Array(J2 - 4).fill(32);
    pad.set(js);
    const out = new Uint8Array(20 + pad.length + bk.length - 20 - J);
    out.set(bk.subarray(0, 16)); new DataView(out.buffer).setUint32(16, pad.length, true); out.set(pad, 20); out.set(bk.subarray(20 + J), 20 + pad.length);
    return out;
  };
  const kx = bk.slice(); NETK.load(kx).k[5] = Pk.kinds.length;
  const kc = [['a kind past its names', kx, /damaged arrays/], ['kinds without k', pk2(h => { delete h.a.k; }), /damaged header/], ['k without kinds', pk2(h => { delete h.kinds; }), /damaged header/],
    ['a kind named twice', pk2(h => { h.kinds[1] = h.kinds[0]; }), /damaged header/], ['kinds not a list', pk2(h => { h.kinds = 'a'; }), /damaged header/], ['hints not an object', pk2(h => { h.show = [1]; }), /damaged header/],
    ['no kinds\' column', pk2(h => { delete h.kind; }), /damaged header/], ['a kinds\' column not words', pk2(h => { h.kind = 5; }), /damaged header/], ['hints over 64 KB', pk2(h => { h.show = { layoutLabels: { x: 'y'.repeat(70000) } }; }), /damaged header/]]
    .map(([w, b, re]) => [w, refused(b, re)]).filter(([, r]) => r !== 'ok');
  ok(!kc.length, 'a damaged pack with kinds: each refused in words', JSON.stringify(kc));
  kindPack = { bin: NETK.pack(Tk, { pics: false }), P: null };
  kindPack.P = NETK.load(kindPack.bin);
}
{
  // a damaged or lying pack (its fingerprint not checked): refused in words, at once, and never a long loop. The header
  // rewritten (its counts, layouts, fields, pictures, an array's name, type, place or length), or one value in an array
  const b0 = NETK.pack(NETK.tables(genTables({ n: 60, seed: 3 }))), P0 = NETK.load(b0);
  const repack = (f) => {
    const dv = new DataView(b0.buffer, b0.byteOffset), J = dv.getUint32(16, true), head = JSON.parse(new TextDecoder().decode(b0.subarray(20, 20 + J)));
    const h = f(head), js = new TextEncoder().encode(typeof h === 'string' ? h : JSON.stringify(head)), J2 = (js.length + 4 + 7) & ~7, pad = new Uint8Array(J2 - 4).fill(32);
    pad.set(js);
    const out = new Uint8Array(20 + pad.length + b0.length - 20 - J);
    out.set(b0.subarray(0, 16)); new DataView(out.buffer).setUint32(16, pad.length, true); out.set(pad, 20); out.set(b0.subarray(20 + J), 20 + pad.length);
    return out;
  };
  const poke = (k, i, v) => { const x = b0.slice(), Q = NETK.load(x); Q[k][i] = v; return x; };
  const H = /damaged header/, W = /damaged arrays/, cases = [
    ['n far past its arrays', repack(h => { h.n *= 1000; }), H], ['n not a whole number', repack(h => { h.n = 1.5; }), H], ['m below zero', repack(h => { h.m = -1; }), H],
    ['no JSON', repack(() => '{"v":1,"n":'), H], ['a layout box not finite', repack(h => { h.layouts[0].lo[0] = null; }), H], ['no layout', repack(h => { h.layouts = []; }), H],
    ['too few fields', repack(h => { h.fields = ['id']; }), H], ['pictures gone, slots kept', repack(h => { h.pics = null; }), H], ['pictures of the wrong count', repack(h => { h.pics.per = 7; }), H], ['picture pages far past its nodes (1,000,000,000)', repack(h => { h.pics.pages = 1e9; }), H],
    ['an array named like a member (str)', repack(h => { h.a.str = h.a.txt; }), H], ['an array named __proto__', repack(h => JSON.stringify(h).replace('"txt":', '"__proto__":[0,1,"u8"],"txt":')), H],
    ['an array of a length below zero', repack(h => { h.a.w[1] = -1; }), H], ['an array of no length', repack(h => { h.a.w[1] = null; }), H], ['an array not on its type\'s bytes', repack(h => { h.a.w[0] += 2; }), H],
    ['an array of the wrong type', repack(h => { h.a.e[2] = 'f32'; }), H], ['an array of no type', repack(h => { h.a.e[2] = 'constructor'; }), H], ['an array missing', repack(h => { delete h.a.ro; }), H],
    ['a column naming no array', repack(h => { h.cols = [{ name: 'x', a: 'head' }]; }), H],
    ['a row that runs past the links (ro[1] 4,000,000,000)', poke('ro', 1, 4e9), W], ['the rows longer than their entries', poke('ro', 60, P0.ro[60] + 1), W],
    ['a neighbour past the nodes', poke('rn', 0, 60), W], ['an entry\'s link past the links', poke('re', 0, P0.m), W], ['a link naming no node', poke('e', 3, 1e6), W],
    ['strings past their block', poke('so', P0.so.length - 1, P0.txt.length + 1), W], ['strings that go back', poke('so', 5, P0.so[4] - 1), W], ['a slot past the pages', poke('pic', 0, P0.head.pics.pages * P0.head.pics.per), W],
  ];
  const t = performance.now(), out = cases.map(([what, b, re]) => [what, refused(b, re)]).filter(([, r]) => r !== 'ok');
  ok(!out.length && performance.now() - t < 1000, `${cases.length} damaged or lying packs: each refused in words, at once`, JSON.stringify(out));
  ok(refused(repack(h => { h.a.extra = h.a.c0 || h.a.size; }), /^$/) === 'loaded', 'an array the format does not know (a later writer\'s): loaded, as the format allows');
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
  ok(+tl < 50, 'a 100,000-node pack loads in under 50 ms (views, nothing parsed but its header; its arrays checked once)', tl);
  const pos = P.layout(0), n = P.n;
  t = performance.now();
  const Gd = NETK.grid(pos, n), tgd = ms(t);
  const lo = Gd.lo, hi = Gd.hi, R = rng(9), r = 0.12;
  let bad = 0, worst = 0, sum = 0, hits = 0;
  // rays from outside the box towards a random node (some a little off it), and some from inside
  for (let q = 0; q < 2000; q++) {
    const tgt = Math.floor(R() * n), inside = q % 4 === 0;
    const o = inside ? [0, 1, 2].map(a => lo[a] + R() * (hi[a] - lo[a])) : [0, 1, 2].map(a => (R() < 0.5 ? lo[a] - 5 : hi[a] + 5) + R() * 3);
    const d = unit([0, 1, 2].map(a => pos[3 * tgt + a] + (R() - 0.5) * 0.3 - o[a]));
    const t0 = performance.now(), h = Gd.ray(o[0], o[1], o[2], d[0], d[1], d[2], r), i = h.i, th = h.t, dt = performance.now() - t0;
    sum += dt; if (dt > worst) worst = dt;
    const b = bruteRay(pos, n, o, d, r);
    if (b.i >= 0) hits++;
    if (i !== b.i || (b.i >= 0 && Math.abs(th - b.t) > 1e-9)) bad++;
  }
  ok(!bad, 'the pick grid: 2,000 rays (a quarter from inside) meet the same node first as brute force over 100,000', `${bad} differ`);
  ok(hits > 1500, 'most of those rays meet a node', hits);
  ok(sum / 2000 < 0.5, 'a ray picked in well under a millisecond on 100,000 nodes (mean)', (sum / 2000).toFixed(3));
  let badN = 0, sumN = 0;
  for (let q = 0; q < 2000; q++) {
    const p = [0, 1, 2].map(a => lo[a] + R() * (hi[a] - lo[a])), rr = 0.05 + R() * 0.6;
    const t0 = performance.now(), i = Gd.near(p[0], p[1], p[2], rr).i;
    sumN += performance.now() - t0;
    if (i !== bruteNear(pos, n, p, rr)) badN++;
  }
  ok(!badN, 'the nearest node to a point within r: as brute force, 2,000 points', badN);
  // the k nearest within r (step 17: the nodes near the eye), nearest first, ties to the lower index; half with a skip mask
  const kOut = new Uint32Array(64), kD = new Float64Array(64), skipM = new Uint8Array(n);
  for (let i = 0; i < n; i += 7) skipM[i] = 1;
  let badKn = 0, sumK = 0;
  for (let q = 0; q < 200; q++) {
    const p = [0, 1, 2].map(a => lo[a] + R() * (hi[a] - lo[a])), rr = 0.1 + R() * 0.8, k = 1 + Math.floor(R() * 64), sk = q % 2 ? skipM : null;
    const t0 = performance.now(), c = Gd.nearest(p[0], p[1], p[2], k, rr, kOut, kD, sk);
    sumK += performance.now() - t0;
    const all = [];
    for (let j = 0; j < n; j++) { if (sk && sk[j]) continue; const a = pos[3 * j] - p[0], b = pos[3 * j + 1] - p[1], d = pos[3 * j + 2] - p[2], dd = a * a + b * b + d * d; if (dd <= rr * rr) all.push([dd, j]); }
    all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const w = all.slice(0, k);
    if (c !== w.length || w.some(([dd, j], x) => kOut[x] !== j || kD[x] !== dd)) badKn++;
  }
  ok(!badKn, 'the k nearest nodes within r (k 1 to 64, half with nodes skipped): as brute force, nearest first, 200 points', badKn);
  say(`the k nearest: ${(sumK / 200 * 1000).toFixed(0)} us a query on average (k up to 64)`);
  // the same grid built a slice a call (gridSteps, a load's prep): the same boxes, the same rays, each slice short
  {
    const st = NETK.gridSteps(pos, n);
    let Gs = null, calls = 0, most = 0;
    const each = [];
    while (!Gs && calls < 10000) { const t1 = performance.now(); Gs = st.step(4); const dt = performance.now() - t1; each.push(dt.toFixed(1)); most = Math.max(most, dt); calls++; }
    const R2 = rng(11);
    let badS = 0;
    for (let q = 0; q < 300; q++) { const tgt = Math.floor(R2() * n), o = [0, 1, 2].map(a => hi[a] + 5 + R2() * 3), d = unit([0, 1, 2].map(a => pos[3 * tgt + a] + (R2() - 0.5) * 0.3 - o[a])); const x = Gd.ray(o[0], o[1], o[2], d[0], d[1], d[2], r), y = Gs.ray(o[0], o[1], o[2], d[0], d[1], d[2], r); if (x.i !== y.i || x.t !== y.t) badS++; }
    ok(Gs && Gs.boxes === Gd.boxes && Gs.depth === Gd.depth && Gs.bytes === Gd.bytes && !badS && calls > 1 && st.step(4) === Gs, 'the pick grid built a slice a call (gridSteps): the same boxes and 300 rays as built whole, in several calls', JSON.stringify([calls, badS, Gs && Gs.boxes, Gd.boxes]));
    say(`the pick grid a slice a call (4 ms asked): ${calls} calls, the longest ${most.toFixed(1)} ms (each: ${each.join(', ')}; a call past the time asked is a box or a collection of this test's large arrays)`);
  }
  say(`pick grid: built in ${tgd} ms (${Gd.boxes.toLocaleString('en-GB')} boxes of at most ${Gd.leaf} nodes, ${Gd.depth} deep, ${(Gd.bytes / 1e6).toFixed(1)} MB); a ray ${(sum / 2000 * 1000).toFixed(0)} us on average, ${(worst * 1000).toFixed(0)} us at most; a point ${(sumN / 2000 * 1000).toFixed(0)} us; ${hits} of 2,000 rays met a node`);
  // a flat layout (z all 0)
  const pf = P.layout(2), Gf = NETK.grid(pf, n);
  let badF = 0;
  for (let q = 0; q < 300; q++) { const tgt = Math.floor(R() * n), o = [R() * 40 - 20, R() * 40 - 20, q % 2 ? 6 : -6], d = unit([0, 1, 2].map(a => pf[3 * tgt + a] + (R() - 0.5) * 0.2 - o[a])); if (differs(Gf, pf, n, o, d, r)) badF++; }
  ok(!badF && Gf.hi[2] === 0 && Gf.lo[2] === 0, 'a flat layout (z all 0): 300 rays as brute force', badF);
}
{
  // r from far below to far above the nodes' spacing (20,000 nodes in a 10-unit cube), and rays and points that pass a
  // node at r less or more a hair (2 parts in 100,000): the same as brute force
  const n = 20000, R = rng(5), pos = Float32Array.from({ length: 3 * n }, () => R() * 10), G = NETK.grid(pos, n);
  const out = [];
  for (const r of [0.05, 0.5, 2, 6]) {
    let bad = 0, badN = 0;
    for (let q = 0; q < 100; q++) {
      const o = [R() * 30 - 10, R() * 30 - 10, R() * 30 - 10], d = unit([R() - 0.5, R() - 0.5, R() - 0.5]);
      if (differs(G, pos, n, o, d, r)) bad++;
      const x = [R() * 12 - 1, R() * 12 - 1, R() * 12 - 1];
      if (G.near(x[0], x[1], x[2], r).i !== bruteNear(pos, n, x, r)) badN++;
    }
    out.push(`r ${r}: ${bad} rays, ${badN} points differ`);
  }
  ok(out.every(x => / 0 rays, 0 points/.test(x)), 'r of 0.05, 0.5, 2 and 6 (the spacing about 0.37): 100 rays and 100 points each, as brute force', out.join('; '));
  let badG = 0, met = 0, missed = 0;
  const r = 0.05;
  for (let q = 0; q < 400; q++) {
    const p = Math.floor(R() * n), c = [pos[3 * p], pos[3 * p + 1], pos[3 * p + 2]], d = unit([R() - 0.5, R() - 0.5, R() - 0.5]);
    const w = unit([R() - 0.5, R() - 0.5, R() - 0.5]), k = w[0] * d[0] + w[1] * d[1] + w[2] * d[2], u = unit(w.map((x, a) => x - k * d[a]));
    const f = q % 2 ? 1 + 2e-5 : 1 - 2e-5, o = c.map((x, a) => x + u[a] * r * f - d[a] * r * 3), b = bruteRay(pos, n, o, d, r), h = G.ray(o[0], o[1], o[2], d[0], d[1], d[2], r);
    if (h.i !== b.i || (b.i >= 0 && Math.abs(h.t - b.t) > 1e-9)) badG++;
    if (f < 1 && b.i === p) met++; if (f > 1 && b.i !== p) missed++;
    const x = c.map((v, a) => v + u[a] * r * f);
    if (G.near(x[0], x[1], x[2], r).i !== bruteNear(pos, n, x, r)) badG++;
  }
  ok(!badG && met > 180 && missed > 180, 'rays and points passing a node at r less or more 2 parts in 100,000: as brute force (the node met just inside, missed just outside)', JSON.stringify([badG, met, missed]));
}
{
  // a crowded layout (99 % of 100,000 nodes in a ball of 0.3 inside a 100-unit box, as force and UMAP layouts crowd):
  // rays through the crowd still well under a millisecond (a grid of even cells took 0.4 ms on average, 10 ms at worst)
  const n = 100000, R = rng(9), g = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185 * R());
  const pos = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) pos[3 * i + a] = i % 100 === 0 ? R() * 100 : 50 + g() * 0.3;
  let t = performance.now();
  const G = NETK.grid(pos, n), tb = ms(t), times = [];
  let bad = 0;
  for (let q = 0; q < 1500; q++) {
    const o = [50 + g() * 3, 50 + g() * 3, -20], d = unit([g() * 0.02, g() * 0.02, 1]), r = [0.001, 0.01, 0.1][q % 3];
    const t0 = performance.now(); G.ray(o[0], o[1], o[2], d[0], d[1], d[2], r); times.push(performance.now() - t0);
    if (q < 60 && differs(G, pos, n, o, d, r)) bad++;
  }
  times.sort((a, b) => a - b);
  const mean = times.reduce((a, b) => a + b, 0) / times.length, p99 = times[Math.floor(times.length * 0.99)];
  ok(!bad && mean < 0.1 && p99 < 1, 'a crowded layout: 1,500 rays through its core, 0.1 ms on average and under 1 ms for 99 in 100 (60 of them as brute force)', JSON.stringify([bad, +mean.toFixed(4), +p99.toFixed(3)]));
  say(`a crowded layout: the pick grid built in ${tb} ms; a ray through the crowd ${(mean * 1000).toFixed(0)} us on average, ${(p99 * 1000).toFixed(0)} us for 99 in 100, ${(times[times.length - 1] * 1000).toFixed(0)} us at most`);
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
  // gen.mjs is seeded: the same set made again, its tables and its page 0, byte for byte
  const G2 = genTables({ n: 1500, seed: 21 }), again = await makePage(lists[0], pageRGB(lists[0], G2.rgb), head);
  ok(G2.nodes === G.nodes && G2.edges === G.edges && G2.config === G.config && Buffer.compare(Buffer.from(again.bytes), Buffer.from(pages[0])) === 0, 'the test set made again from its seed: the same tables and the same page, byte for byte');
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
// the pages NETK.pageFor gives, each encoded whole with real thumbnails (every cell drawn, busy as photographs are): the
// encoder the app ships refuses a page of more than ENC_MAX texels, and it refused the 4,096 x 4,096 pages pageFor gave up
// to 30,000 nodes until 7 December 2026, which no test saw (slow: about 20 s a page)
{
  const DRAW = new Function(parts('e2_scene').get('DRAW') + '\nreturn DRAW;')();
  const rule = [1, 2000, NETK.SHARP, NETK.SHARP + 1, 100000].map(n => NETK.pageFor(n));
  ok(rule.every(p => p.w * p.h <= ENC_MAX && Number.isInteger(Math.log2(p.w)) && Number.isInteger(Math.log2(p.h)) && Number.isInteger(Math.log2(p.w / p.px)) && Number.isInteger(Math.log2(p.h / p.px))),
    `NETK.pageFor: every page within the encoder's ${ENC_MAX.toLocaleString('en-GB')} texels, a power of two on each side, a power-of-two grid`, JSON.stringify(rule));
  const pagesAt = n => { const p = NETK.pageFor(n); return Math.ceil(n / ((p.w / p.px) * (p.h / p.px))); };
  ok(NETK.pageFor(NETK.SHARP).px === 64 && NETK.pageFor(NETK.SHARP + 1).px === 32 && pagesAt(NETK.SHARP) + 5 <= DRAW.draws && pagesAt(100000) + 5 <= DRAW.draws,
    `64 px up to NETK.SHARP, 32 px above; the pages and five more draws within DRAW.draws (${DRAW.draws}): ${pagesAt(NETK.SHARP)} pages for ${NETK.SHARP.toLocaleString('en-GB')}, ${pagesAt(100000)} for 100,000`, JSON.stringify([pagesAt(NETK.SHARP), pagesAt(100000), DRAW.draws]));
  let threw = '';
  const t0 = performance.now();
  try { await encode(new Uint8Array(4096 * 4096 * 4), 4096, 4096); } catch (e) { threw = e.message; }
  ok(/4,096 x 4,096 is 16,777,216 texels/.test(threw) && performance.now() - t0 < 2000, 'a 4,096 x 4,096 page: refused at once, in words that say its size', threw);
  // the encoder itself, our check passed by: one row over ENC_MAX refused at once (0 bytes), with its own mips or without. If
  // this fails, a later encoder takes more texels and ENC_MAX (and NETK.pageFor) may be raised; that it takes the pages
  // pageFor gives is shown by the full pages below
  const over = [true, false].map(mips => ({ mips })), rgbaOver = new Uint8Array(4096 * 3073 * 4);
  for (const o of over) { const t1 = performance.now(); try { await encode(rgbaOver, 4096, 3073, { raw: true, mips: o.mips }); o.r = 'taken'; } catch (e) { o.r = e.message; } o.ms = Math.round(performance.now() - t1); }
  ok(4096 * 3073 > ENC_MAX && 4096 * 3072 === ENC_MAX && over.every(o => /^the encoder refused the page \(4,096 x 3,073/.test(o.r) && o.ms < 5000),
    'the shipped encoder itself: a 4,096 x 3,073 page (one row over ENC_MAX) refused at once, with mips or without', JSON.stringify(over));
  for (const n of [NETK.SHARP, 100000]) {
    const pg = NETK.pageFor(n), per = (pg.w / pg.px) * (pg.h / pg.px), G = genTables({ n: per, seed: 5 }), t = performance.now();
    const rgba = drawPage(pg.w, pg.h, pg.px, Uint32Array.from({ length: per }, (_, k) => k), k => [G.rgb[3 * k], G.rgb[3 * k + 1], G.rgb[3 * k + 2]], k => n - per + k, true);
    let r = null, why = '';
    try { r = await encode(rgba, pg.w, pg.h); } catch (e) { why = e.message; }
    const E = r ? await transcode(r.bytes, FORMAT.ETC1, 1) : null;
    ok(r && E && E.w === pg.w && E.h === pg.h && E.count === Math.log2(Math.max(pg.w, pg.h)) + 1,
      `the page NETK.pageFor gives for ${n.toLocaleString('en-GB')} nodes (${pg.w} x ${pg.h}, ${per} thumbnails of ${pg.px} px), full and busy: encoded whole, its chain read back`, why || JSON.stringify(E && [E.w, E.h, E.count]));
    if (r) say(`${n.toLocaleString('en-GB')} nodes: a full ${pg.w} x ${pg.h} page of ${pg.px} px thumbnails, ${(r.bytes.length / 1e6).toFixed(2)} MB, encoded in ${(r.ms / 1000).toFixed(1)} s (${ms(t)} ms with drawing)`);
  }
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

// ---- the network viewer's state (NETVS, V1): its very text run in Node, with the DRAW it reads (tools/engine/SPEC.md, "The
// network viewer"): the view's clamps, a selection's checks, the pack's hints, what the view shows, the card's fields, the
// controls as data and each press agreeing with them
{
  const DRAW = new Function(parts('e2_scene').get('DRAW') + '\nreturn DRAW;')();
  const NV = new Function('DRAW', parts('e1_head').get('NETVS') + '\nreturn NETVS;')(DRAW), Pk = kindPack.P, Ps = small.P;
  const J = x => JSON.stringify(x);
  // the view: each field only when good, held within its range, kept only when it differs from 1; mid after lay
  const r1 = NV.norm({ look: 'x', links: 70000, size: 'score_n', color: '', label: 'a\u0001', lay: 'ring', kinds: ['series', 'series', 5, ''], layers: [], hide: [], marks: false, nodeK: 4.444, nodeB: 1, picK: 0.1, linkW: 99, linkB: '2', junk: 1 },
    { look: 'pictures' }, r => { r.sync = 'own'; });
  ok(J(r1) === J({ look: 'pictures', links: DRAW.linksMax, size: 'score_n', lay: 'ring', sync: 'own', kinds: ['series'], layers: [], marks: false, nodeK: 4, picK: 0.5, linkW: 6 }),
    'NETVS.norm: each field only when good, the links at most DRAW.linksMax, the look held within its range and kept only off 1, an empty list of layers kept (none on), mid after lay', J(r1));
  ok(J(NV.norm(r1, { look: r1.look }, r => { r.sync = 'own'; })) === J(r1) && J(NV.norm({ links: -1, nodeK: 1.004, hide: ['a', 'a'] }, {})) === J({ hide: ['a'] }), 'NETVS.norm: a view read again is the same view; links below 0 and a look that rounds to 1 left out, a list each once');
  const W0 = NV.sel({ fp: '0123456789abcdef', n: [3, 3, 1.5, -1, ...Array.from({ length: 20 }, (_, k) => k + 10)], at: 12.6 });
  ok(W0 && W0.n.length === NV.SEL && W0.n[0] === 3 && !W0.n.includes(-1) && W0.at === 13 && [null, 5, [], { fp: 'XYZ', n: [], at: 1 }, { fp: '0123456789abcdef', n: [], at: -1 }, { fp: '0123456789abcdef', n: 3, at: 1 }].every(x => NV.sel(x) === null),
    'NETVS.sel: whole nodes each once, at most SEL, its time rounded; anything else none', J(W0));
  // the ladders: a step along each, nothing past its ends, 0 back to 1
  const lk = (r, k, d) => NV.press('lk', k + ':' + d, { r });
  ok(J(lk({}, 'nodeK', 1)) === '{"nodeK":1.5}' && lk({ nodeK: 4 }, 'nodeK', 1) === null && lk({ nodeB: 0.25 }, 'nodeB', -1) === null && J(lk({ linkW: 3 }, 'linkW', 0)) === '{}' && 'linkW' in lk({ linkW: 3 }, 'linkW', 0) && lk({}, 'nameK', 0) === null && lk({}, 'nope', 1) === null && J(lk({ picK: 1.2 }, 'picK', 1)) === '{"picK":1.5}' && 'picK' in lk({ picK: 1.2 }, 'picK', -1) && lk({ picK: 1.2 }, 'picK', -1).picK === undefined,
    'NETVS.press lk: a step along its ladder, none past an end or back to where it is, an unknown field none, a value off the ladder to the next step');
  // the links drawn along LINKS
  const lp = (links, d) => NV.press('links', d, { r: links === undefined ? {} : { links } });
  ok(lp(undefined, 1).links === 40000 && lp(undefined, -1).links === 10000 && lp(0, -1).links === 0 && lp(60000, 1).links === 60000 && 'links' in lp(10000, 1) && lp(10000, 1).links === undefined && lp(7, 1).links === 5000,
    'NETVS.press links: a step along LINKS from DRAW.links, held at its ends, back to DRAW.links: the field goes');
  // the hints, checked against the pack
  const H = NV.hints(Pk), L = Pk.layouts;
  ok(J(H.kindsOff) === '["looks"]' && J(H.layKinds) === '{"default":["series"]}' && H.hubCol === 'group_c' && J(H.hubs) === '["cluster 0"]' && J(H.without) === J({ ring: { layout: 'flat', without: ['cluster 0'] } }) && H.layerCol === 'group_c'
    && H.layers.length > 1 && J(H.layersOff) === '["cluster 1"]' && H.layLabels.default === 'looks alike' && J(H.time) === J({ l: L.indexOf('flat'), x: 'score_n', z: 'group_c' }) && H.legend === 'score_n' && H.kindCols.every(c => c === null),
    'NETVS.hints: the pack\'s hints as the studio had them (kinds off, a layout\'s own kinds, hubs, the layout without them, layers, labels, a time layout, the legend)', J(H));
  const H0 = NV.hints(Ps);
  ok(!H0.kindsOff.length && !H0.hubs.length && !H0.layers.length && H0.time === null && H0.legend === null && J(NV.hintCols(Pk)) === '["group_c"]' && !NV.hintCols(Ps).length, 'NETVS.hints: none in a pack without them; hintCols names each text column once');
  // what the view shows
  const D = { P: Pk, H, hide: null, hideK: '' }, grp = Pk.codes('group_c'), inG = (i, g) => grp.names[grp.of[i]] === g, cnt = (m, f) => { let c = 0; for (let i = 0; i < Pk.n; i++) if (!!m[i] !== !f(i)) c++; return c; };
  const S0 = NV.show(D, {}), q = k => Pk.kinds.indexOf(k);
  ok(S0.lay === 0 && S0.base === 0 && S0.on[q('series')] && !S0.on[q('mention')] && S0.sel[q('mention')] && !S0.sel[q('looks')] && !S0.lon.has('cluster 1') && S0.hide && cnt(S0.hide, i => !inG(i, 'cluster 1')) === 0,
    'NETVS.show: the default layout draws its own kinds (a selection the others on too), the layer that starts off hidden', J([S0.on, S0.sel, [...S0.lon]]));
  const S1 = NV.show(D, { lay: 'ring', hide: ['cluster 0'], layers: H.layers, kinds: ['looks'] }), S1b = NV.show(D, { lay: 'ring', hide: ['cluster 0'], layers: H.layers, kinds: ['looks'] });
  ok(S1.lay === L.indexOf('flat') && S1.base === L.indexOf('ring') && S1.on.filter(Boolean).length === 1 && S1.on[q('looks')] && J(S1.sel) === J(S1.on) && cnt(S1.hide, i => !inG(i, 'cluster 0')) === 0 && S1b.hide === S1.hide,
    'NETVS.show: the hub kind its hint names hidden: the layout made without it; the view\'s kinds on and in a selection; the mask kept while it is the same');
  ok(NV.sameShow(r1, Object.assign({}, r1)) && !NV.sameShow(r1, Object.assign({}, r1, { kinds: ['mention'] })) && NV.sameShow(r1, Object.assign({}, r1, { look: 'glow', nodeK: 2 })) && NV.sameLook(r1, Object.assign({}, r1)) && !NV.sameLook(r1, Object.assign({}, r1, { nodeK: 2 })),
    'NETVS.sameShow and sameLook: a view shown again only when a field each reads changed');
  // the card's fields and the pack as the view shows it
  const Q = NV.view(Pk, { size: 'degree', color: 'group_c' });
  let qs = true; for (let i = 0; i < Pk.n; i++) if (!(Q.size[i] >= 0 && Q.size[i] <= 1) || Q.col[4 * i + 3] !== 255) qs = false;
  ok(Object.getPrototypeOf(Q) === Pk && Q.size !== Pk.size && Q.col !== Pk.col && qs && NV.view(Pk, {}) === Pk, 'NETVS.view: sizes by links within 0 to 1 and colours a value, on a view of the pack (the pack unchanged)');
  const vs = NV.values(Pk, { color: 'score_n', label: 'name' }, 5);
  ok(NV.name(Pk, {}, 5) === Pk.name(5) && NV.name(Pk, { label: 'id' }, 5) === Pk.id(5) && NV.name(Pk, { label: 'group_c' }, 5) === Pk.str('group_c', 5) && vs.length === 3 && vs[0][0] === 'score' && !vs.some(([k]) => k === 'name') && NV.num(123456) === '1.23e+5' && NV.num(NaN) === '-',
    'NETVS.name and values: the label\'s column, else its name; three values, the colour\'s column first, the label\'s never', J(vs));
  // the controls as data, and each press agreeing with them: a seg's opt pressed is on afterwards, a switch flips
  const st = { sharp: { on: true, n: 40, failed: 0 }, maxPt: 64 }, ctx = (r, S) => ({ r, P: Pk, H, S: S || NV.show(D, r), kc: Pk.kinds.map(() => '#46d9ff'), big: false, marks: true, st, dev: { pics: true, names: false } });
  const C0 = NV.controls(ctx({ look: 'pictures' }));
  ok(J(C0.filter(c => c.kind !== 'note').map(c => c.id)) === J(['near', 'look', 'nodeK', 'nodeB', 'lay', 'kinds', 'hubs', 'layers', 'marks', 'links', 'linkW', 'linkB', 'size', 'color', 'label', 'nameK']) && C0[0].dev && C0.filter(c => c.dev).length === 2,
    'NETVS.controls: the pane\'s rows in the studio\'s order (no picture size without pages), this device\'s first', J(C0.map(c => c.id)));
  const byId = (C, id) => C.find(c => c.id === id), lab = (C, id) => byId(C, id).label + ': ' + (byId(C, id).text || '') + '=' + byId(C, id).opts.map(o => o.label).join('/');
  ok(lab(C0, 'nodeK') === 'Node size: ×1=Smaller/Larger/×1' && lab(C0, 'linkW') === 'Link thickness: 1 px=Thinner/Thicker/1 px' && lab(C0, 'near') === 'Near you, on this device: =Names' && lab(C0, 'lay') === 'Layout: =looks alike/ring/flat'
    && lab(C0, 'kinds') === `Links of each kind: =${Pk.kinds.map(k => (k === '-' ? 'no kind' : k)).join('/')}/As the data says` && lab(C0, 'hubs') === 'Hubs: =cluster 0/All on/All off' && byId(C0, 'links').text === `at most ${DRAW.links.toLocaleString('en-GB')}, the strongest`,
    'NETVS.controls: the rows\' words as the studio\'s pane says them', J(['nodeK', 'linkW', 'near', 'lay', 'kinds', 'hubs'].map(k => lab(C0, k))));
  ok(byId(C0, 'look').opts.find(o => o.id === 'look:pictures').on && byId(NV.controls(ctx({ look: 'glow', nodeK: 4 })), 'nodeK').opts[1].dis && !byId(C0, 'nodeK').opts[1].dis && byId(NV.controls(ctx({ look: 'glow', links: 0 })), 'links').opts[0].dis && !NV.controls(Object.assign(ctx({}), { st: null })).some(c => c.id === 'near'),
    'NETVS.controls: the one on lit, a ladder\'s end off, the near row only while it is drawn');
  const bad = [];
  for (const c of C0) {
    if (c.dev || c.kind === 'note') continue;
    for (const o of c.opts) {
      if (o.dis) continue;
      const r = { look: 'pictures' }, S = NV.show(D, r), p = NV.press(o.key, o.v, ctx(r, S));
      if (p === null) { if (!o.on && c.kind === 'seg') bad.push(o.id + ': no change'); continue; }
      const r2 = NV.norm(Object.assign({}, r, p), { look: p.look || r.look }), S2 = NV.show({ P: Pk, H, hide: null, hideK: '' }, r2), C2 = NV.controls(ctx(r2, S2)), o2 = byId(C2, c.id).opts.find(x => x.id === o.id);
      if (c.kind === 'seg' && !(o2 && o2.on)) bad.push(o.id + ': not on after its press');
      if (c.kind === 'toggle' && /^(k|h|ly):/.test(o.id) && !/:(reset|all|none)$/.test(o.id) && !(o2 && o2.on === !o.on)) bad.push(o.id + ': not flipped');
      if (c.kind === 'step' && J(byId(C2, c.id).value) === J(byId(C0, c.id).value)) bad.push(o.id + ': same value');
    }
  }
  ok(!bad.length, 'NETVS.press: every control\'s press as the controls say it (a seg\'s choice on afterwards, a switch flipped, a step moved)', J(bad));
  // (V3) a small network's discs drawn as spheres: the button says Spheres and a note says so, no note on a point's largest
  // size (a sphere has none); the same where only c.balls says it (nothing drawn yet)
  const Cb = NV.controls(Object.assign(ctx({ look: 'discs', nodeK: 2 }), { st: Object.assign({}, st, { mode: 'balls', nodes: 400 }) })), Cc = NV.controls(Object.assign(ctx({ look: 'discs' }), { st: null, balls: true }));
  // (c.balls while the pictures are drawn: the discs' button says Spheres, no spheres' note, the point-size note kept)
  const Cp = NV.controls(Object.assign(ctx({ look: 'pictures', nodeK: 2 }), { st: Object.assign({}, st, { mode: 'pictures', nodes: 400 }), balls: true }));
  const lookOf = C => byId(C, 'look').opts.map(o => o.label).join('/'), notes = C => C.filter(c => c.kind === 'note').map(c => c.text || c.label).join(' | ');
  ok(lookOf(Cb) === 'Pictures/Spheres/Glow' && /A small network: its 400 nodes drawn as spheres\./.test(notes(Cb)) && !/stops growing/.test(notes(Cb)) && lookOf(Cc) === 'Pictures/Spheres/Glow' && lookOf(C0) === 'Pictures/Discs/Glow'
    && /stops growing/.test(notes(NV.controls(ctx({ look: 'discs', nodeK: 2 })))) && lookOf(Cp) === 'Pictures/Spheres/Glow' && !/as spheres/.test(notes(Cp)) && /stops growing/.test(notes(Cp)),
  'NETVS.controls (V3): spheres named Spheres with a note, no point-size note; the button Spheres where they would be drawn (no note while pictures are); Discs otherwise', J([lookOf(Cb), notes(Cb), lookOf(Cc), lookOf(Cp), notes(Cp)]));
}

// ---- netGen (V3): a network made from a seed, its very text run in Node (tools/nets/SPEC.md, "netGen"): each kind's pack
// the same bytes twice and the fingerprint written here (the same on every device: its sine and cosine its own series),
// made a slice at a time the same as at once, each link once and no loops, its options held within their ranges, the
// layouts and their names by kind, the hint nodeBalls read by NETVS.hints; its sine and cosine against Math's
{
  const DRAW = new Function(parts('e2_scene').get('DRAW') + '\nreturn DRAW;')();
  const NV = new Function('DRAW', parts('e1_head').get('NETVS') + '\nreturn NETVS;')(DRAW);
  const G = new Function('NETK', parts('e1_head').get('netGen') + '\nreturn netGen;')(NETK), J = x => JSON.stringify(x);
  // (the fingerprints of n 300, seed 7: a change to netGen that changes them changes every story's network made from a seed
  // and every selection kept of one; write the new ones here only on purpose)
  const FP = { smallworld: 'fc76950be70e3178', scalefree: '4e6392dd0c54b661', communities: '560c0b79002d15ce', ring: 'e170638b0fe86983', grid: 'fb14c0bbedf1c504' };
  const LAY = { smallworld: ['ring', 'force'], scalefree: ['force', 'sphere'], communities: ['force', 'groups'], ring: ['ring', 'force'], grid: ['grid', 'force'] };
  const got = {}, bad = [];
  for (const kind of G.KINDS) {
    const t0 = performance.now(), b1 = G.pack({ kind, n: 300, seed: 7 }), made = performance.now() - t0, b2 = G.pack({ kind, n: 300, seed: 7 }), P = NETK.load(b1, { verify: true });
    got[kind] = P.fp;
    if (!same(b1, b2)) bad.push(kind + ': not the same bytes twice');
    if (P.n !== 300 || J(P.layouts) !== J(LAY[kind])) bad.push(kind + ': ' + J([P.n, P.layouts]));
    const seen = new Set(), t = G({ kind, n: 300, seed: 7 }), rows = t.edges.trim().split('\n').slice(1);
    for (const r of rows) { const [a, c] = r.split('\t'), k = [a, c].sort().join(' '); if (a === c) bad.push(kind + ': a loop ' + r); if (seen.has(k)) bad.push(kind + ': a link twice ' + r); seen.add(k); }
    if (P.m !== rows.length || P.m < 290) bad.push(kind + ': links ' + P.m + ' of ' + rows.length);
    if (kind === 'communities' && !P.head.fields.includes('group')) bad.push(kind + ': no group column');
    say(`netGen ${kind}: 300 nodes, ${P.m} links, layouts ${P.layouts.join(' and ')}, made in ${made.toFixed(1)} ms, fingerprint ${P.fp}`);
  }
  ok(!bad.length, 'netGen: each kind the same bytes twice, its layouts by kind, each link once and no loops', J(bad));
  ok(J(got) === J(FP), 'netGen: each kind\'s fingerprint (n 300, seed 7) the one written here (the same on every device and run)', J(got));
  ok(G.pack({ kind: 'smallworld', n: 300, seed: 8 }).length && NETK.load(G.pack({ kind: 'smallworld', n: 300, seed: 8 })).fp !== FP.smallworld, 'netGen: another seed, another network');
  // a slice at a time (the force layout's rounds and the rows in pieces) the same texts as at once
  const once = G({ kind: 'communities', n: 700, seed: 3 }), j = G.job({ kind: 'communities', n: 700, seed: 3 });
  let calls = 0, parts0 = [];
  while (!j.step(0.2) && calls < 100000) { calls++; if (calls % 50 === 0) parts0.push(j.part()); }
  ok(calls > 3 && j.out && j.out.nodes === once.nodes && j.out.edges === once.edges && J(j.out.config) === J(once.config) && parts0.every((x, i) => x >= 0 && x <= 1 && (!i || x >= parts0[i - 1])) && j.part() === 1,
    'netGen.job: made a slice at a time (0.2 ms a call) the same texts as at once; part() from 0 to 1, never back', J([calls, parts0.slice(0, 5)]));
  // options held within their ranges; layouts and their names; the hint for spheres
  const o1 = G.opts({ n: 1, k: 99, p: 5, groups: 40, seed: 2.5, kind: 'x', layouts: ['ring', 'ring', 'nope'] }), o2 = G.opts({ n: 1e6 });
  ok(o1.n === 4 && o1.k === 32 && o1.p === 1 && o1.groups === 12 && o1.seed === 1 && o1.kind === 'smallworld' && J(o1.layouts) === '["ring"]' && o2.n === 10000 && o2.rounds === 60 && G.opts({}).rounds === 150,
    'netGen.opts: each held within its range, an unknown kind the small world, a layout named once, fewer rounds past 2,000 nodes', J([o1.n, o1.k, o1.p, o1.groups, o1.seed, o1.kind, o1.layouts, o2.n, o2.rounds]));
  const Pl = NETK.load(G.pack({ kind: 'grid', n: 64, layouts: ['grid', 'sphere', 'groups', 'ring'], labels: { grid: 'Rows', ring: '  ' }, balls: true }));
  const Hl = NV.hints(Pl), H0 = NV.hints(NETK.load(G.pack({ n: 64 })));
  ok(J(Pl.layouts) === '["grid","sphere","groups","ring"]' && J(Hl.layLabels) === J({ grid: 'Rows', sphere: 'Sphere', groups: 'Groups', ring: 'Ring' }) && Hl.balls === true && H0.balls === false && !('nodeBalls' in (NETK.load(G.pack({ n: 64 })).head.show || {})),
    'netGen: the layouts asked for, in order, named (a name given, else its own); balls: true the hint nodeBalls, which NETVS.hints reads (none without it)', J([Pl.layouts, Hl.layLabels, Hl.balls, H0.balls]));
  // its own sine and cosine
  let worst = 0;
  const sc = [0, 0];
  for (let t = -50; t <= 50; t += 0.0137) { G.sc(t, sc); worst = Math.max(worst, Math.abs(sc[0] - Math.sin(t)), Math.abs(sc[1] - Math.cos(t))); }
  ok(worst < 1e-9, 'netGen\'s sine and cosine (its own series): within 1e-9 of Math\'s from -50 to 50', worst);
  // the largest: 10,000 nodes, a slice at a time, the longest call
  const jb = G.job({ kind: 'scalefree', n: 10000, seed: 5 }), t0 = performance.now();
  let longest = 0, n10 = 0;
  for (;;) { const a = performance.now(), done = jb.step(6); longest = Math.max(longest, performance.now() - a); n10++; if (done) break; }
  say(`netGen 10,000 nodes (scale-free): ${n10} calls of 6 ms asked, the longest ${longest.toFixed(1)} ms, ${(performance.now() - t0).toFixed(0)} ms in all`);
  ok(jb.out && jb.out.n === 10000 && longest < 30, 'netGen.job at 10,000 nodes: made in slices, none past 30 ms (this machine; a force round is cut every 1,024 nodes)', longest.toFixed(1));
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
    ok(['NETG', 'NETK', 'DRAW', 'NETD'].every(k => engine.includes(JSON.stringify(k) + ':')), 'engine.js carries NETG, NETK, DRAW and NETD (else: node tools/engine/pack.mjs)');
    const mem = new Map([['/set/net.bin', small.bin], ['/kset/net.bin', kindPack.bin], ...small.pages.map((b, i) => [`/set/pages/page-${String(i).padStart(2, '0')}.bin`, b])]);
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' };
    const asked = [];   // (the pages asked for, in order)
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (/\/pages\/page-\d+\.bin$/.test(u)) asked.push(u);
      const send = b => { res.writeHead(200, { 'Content-Type': TYPES[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(b); };
      if (mem.has(u)) return send(Buffer.from(mem.get(u)));
      // (only the files the page needs: the app's three.js, engine.js and transcoder, the viewer, and --set's pack and pages)
      const f = /^\/(tools\/nets\/view\.html|tools\/three\/pick\.js|three\.min\.js|three-r128\.min\.js|three-r187\.min\.js|three-compat\.js|engine\.js|basis\/basis_transcoder\.(js|wasm))$/.test(u) ? path.join(ROOT, u)
        : SET && /^\/big\/(net\.bin|pages\/page-\d+\.bin)$/.test(u) ? path.join(SET, u.slice(5)) : null;
      if (!f) { res.writeHead(404); res.end(); return; }
      fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); res.end(); } else send(b); });
    });
    await new Promise(r => srv.listen(0, '127.0.0.1', r));
    const url = `http://127.0.0.1:${srv.address().port}/tools/nets/view.html`;
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    try {
      const open = async (q, set) => {
        const page = await browser.newPage({ viewport: { width: 640, height: 400 } }), errs = [], warns = [], from = asked.length;
        page.on('pageerror', e => errs.push(e.message));
        page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); if (m.type() === 'warning') warns.push(m.text()); });
        await page.goto(`${url}?set=${set || '/set/'}&spin=0${q || ''}`);
        const r = await page.evaluate(() => Promise.race([window.__view.ready.then(x => x, e => ({ err: String(e && e.message || e) })), new Promise(res => setTimeout(() => res({ err: 'not ready in 60 s' }), 60000))]));
        // (a few frames: every page handed to the chip, one a frame)
        await page.waitForFunction(() => { const s = window.__view.net && window.__view.net.stats(); return s && s.loaded + s.failed >= (s.mode === 'pictures' ? s.pages : 0) && window.__view.frames > 5; }, null, { timeout: 60000 }).catch(() => {});
        return { page, r, errs, warns, asked: asked.slice(from) };
      };
      const { page, r, errs } = await open();
      ok(!r.err && !errs.length, 'view.html loads the pack and its pages with no error', JSON.stringify([r.err, errs.slice(0, 3)]));
      const dN = digest(small.P, NETK), dB = await page.evaluate(src => new Function('return ' + src)()(window.__view.P, window.__view.NETK), digest.toString());
      ok(dN === dB, 'the pack loads the same in Node and in Chromium (every array, strings, BFS, components, a pick)', dN === dB ? '' : dN.slice(0, 200) + ' / ' + dB.slice(0, 200));
      const st = await page.evaluate(() => Object.assign(window.__view.net.stats(), { calls: window.__view.renderer.info.render.calls, DRAW: window.__view.DRAW, over: window.__view.net.over() }));
      ok(st.mode === 'pictures' && st.loaded === 3 && !st.failed && st.held === 0, 'NETD: pictures (this Chromium takes ETC2), every page read in its worker and handed to the chip, its levels then let go (none held in the page)', JSON.stringify(st));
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
        // (a node hovered, then another layout chosen: its mark gone at once and after the glide, nothing hovered meanwhile)
        net.select([]);
        const base = net.stats().draws, s2 = P.layout(2), j = 55;
        net.inner.updateWorldMatrix(true, false);
        const pj = new T.Vector3(s2[3 * j], s2[3 * j + 1], s2[3 * j + 2]).applyMatrix4(net.inner.matrixWorld), up = new T.Vector3(0, 1, 0);
        const h1 = net.hover(o, pj.clone().sub(o).normalize(), 30, 0.003), withMark = net.stats().draws;
        net.layout(0, 30.05, 1.5);
        const atOnce = net.stats().draws, h2 = net.hover(o, up, 30.5);
        net.update(31.7);
        out.mark = [h1 >= 0, withMark - base, atOnce - base, h2, net.stats().draws - base, net.hover(o, up, 31.8), net.gliding()];
        // (a budget of the call's own: advice, over() names what is past it, nothing refused)
        const own = V.NETD.make(P, { renderer: V.renderer, look: 'discs', links: 500, budget: { draws: 1, links: 400, points: 1000 } });
        out.over = own.over(); out.ownLinks = own.stats().links; own.dispose();
        return out;
      });
      ok(lg.links[0] === 100 && lg.links[1] === Math.min(small.P.m, 60000) && lg.links[2] === Math.min(small.P.m, 20000), 'links drawn: as asked, never past DRAW.linksMax, DRAW.links by default', JSON.stringify(lg.links));
      ok(lg.at1[0] === 1 && !lg.at1[1] && lg.at1[2] >= 0, 'another layout at once: its pick grid ready, a node picked on it', JSON.stringify(lg.at1));
      ok(lg.mid[0] && lg.mid[1] === -1 && lg.mid[2] === -1 && !lg.end[0] && lg.end[1] === 2, 'gliding to a layout: nothing picked or hovered until it has come', JSON.stringify([lg.mid, lg.end]));
      ok(lg.over.length === 3 && lg.over.some(x => /^draws/.test(x)) && lg.over.some(x => /^links 500 > 400/.test(x)) && lg.ownLinks === 500, 'a budget of the call\'s own: what is past it named, nothing refused', JSON.stringify([lg.over, lg.ownLinks]));
      ok(JSON.stringify(lg.mark) === JSON.stringify([true, 1, 0, -1, 0, -1, false]), 'a node hovered (its mark one draw), then another layout: the mark gone at once and after the glide', JSON.stringify(lg.mark));
      await page.close();
      const D = await open('&look=discs');
      const sd = await D.page.evaluate(() => window.__view.net.stats());
      ok(sd.mode === 'discs' && sd.draws === 2 && !D.errs.length, 'look=discs: every node in one draw, no page fetched', JSON.stringify(sd));
      await D.page.close();
      // the transcoder not there: every page fails at once, said once, every node a disc, ready all the same
      const X = await open('&basis=/nowhere/');
      const sx = await X.page.evaluate(() => window.__view.net.stats());
      ok(!X.r.err && sx.mode === 'discs' && sx.failed === 3 && !sx.loaded && X.warns.length === 1 && /transcoder/.test(X.warns[0]) && !X.errs.filter(e => !/404/.test(e)).length, 'no transcoder: every page failed at once and said once, every node a disc, ready all the same', JSON.stringify([X.r.err, sx.mode, sx.failed, X.warns, X.errs]));
      await X.page.close();
      // the first page read is the nearest to the eye (the reading waits for the first update): the eye put out beyond the
      // middle of a page other than page 0
      const Pm = small.P, per = Pm.head.pics.per, L0 = Pm.layout(0), bx = Pm.head.layouts[0], mid = [0, 1, 2].map(a => (bx.lo[a] + bx.hi[a]) / 2);
      const fs1 = 1 / Math.max(...[0, 1, 2].map(a => bx.hi[a] - bx.lo[a])), cen = [0, 1, 2].map(() => [0, 0, 0]), cnt = [0, 0, 0];
      for (let i = 0; i < Pm.n; i++) { const p = Math.floor(Pm.pic[i] / per); cnt[p]++; for (let a = 0; a < 3; a++) cen[p][a] += (L0[3 * i + a] - mid[a]) * fs1; }
      cen.forEach((c, p) => c.forEach((v, a) => { c[a] = v / cnt[p]; }));
      const far = [1, 2].sort((a, b) => Math.hypot(...cen[b]) - Math.hypot(...cen[a]))[0], eye = cen[far].map(v => v * 1.6 / Math.hypot(...cen[far]));
      const want = [0, 1, 2].sort((a, b) => Math.hypot(...cen[a].map((v, k) => v - eye[k])) - Math.hypot(...cen[b].map((v, k) => v - eye[k])))[0];
      const Ne = await open('&cam=' + eye.map(v => v.toFixed(4)).join(','));
      ok(want !== 0 && Ne.asked.length === 3 && Ne.asked[0].endsWith(`page-${String(want).padStart(2, '0')}.bin`), 'the first page read: the nearest to the eye (not page 0)', JSON.stringify([want, Ne.asked]));
      await Ne.page.close();
      // step 17: a pack with kinds (no pictures: discs): the links drawn shared among the kinds on, the strongest of each;
      // hidden nodes (their links gone, never picked); a selection's ribbons of the kinds its switches keep; the names near
      // the eye (LABELD); a caller's own labels on their layout
      const Kd = await open('&look=discs&names=1&cam=0,0.02,0.12', '/kset/');
      const kr = await Kd.page.evaluate(async () => {
        const V = window.__view, net = V.net, P = V.P, out = {}, K = P.kinds.length;
        const drawnK = () => net.stats().kinds.map(k => k.drawn), sum = a => a.reduce((s, x) => s + x, 0);
        const cntK = new Array(K).fill(0); for (let e = 0; e < P.m; e++) cntK[P.k[e]]++;
        out.cntK = cntK;
        out.k400 = [net.links(400), drawnK()];
        out.kAll = [net.links(P.m), drawnK()];
        net.links(400);
        out.two = [net.filter({ on: [1, 1, 0, 0] }), drawnK()];
        // (the drawn links of kind 0: its first ones in the pack's order, strongest first: the index holds their ends)
        const li = net.inner.children.find(x => x.isLineSegments).geometry.index.array, first = [];
        for (let e = 0; e < P.m && first.length < 3; e++) if (P.k[e] === 0) first.push([net.at(P.e[2 * e]), net.at(P.e[2 * e + 1])]);
        out.firstOk = first.every((f, x) => li[2 * x] === f[0] && li[2 * x + 1] === f[1]);
        const hide = new Uint8Array(P.n); for (let i = 0; i < P.n; i += 3) hide[i] = 1;
        let elig = 0; for (let e = 0; e < P.m; e++) if (!hide[P.e[2 * e]] && !hide[P.e[2 * e + 1]]) elig++;
        out.hid = [net.filter({ hide }), elig, net.stats().hidden, net.links(P.m), net.hidden(3), net.hidden(4)];
        // (each kind's shown links kept between switches (step 17's follow-up): the same links drawn after the kinds were
        // switched and back, and after the hidden nodes changed and came back, as when first chosen)
        const idx = () => { const g = net.inner.children.find(x => x.isLineSegments).geometry; return Array.from(g.index.array.subarray(0, g.drawRange.count)).join(); };
        net.links(400); const c0 = idx();
        net.filter({ hide, on: [0, 1, 1, 0] }); net.filter({ hide }); const c1 = idx();
        net.filter({}); net.filter({ hide }); const c2 = idx();
        net.links(300); net.links(400); const c3 = idx();
        out.cache = [c0.length > 0, c1 === c0, c2 === c0, c3 === c0];
        net.links(P.m);
        // (a ray at every node: one at a shown node meets a node, none meets a hidden one)
        net.inner.updateWorldMatrix(true, false);
        const T = THREE, s = P.layout(0), o = new T.Vector3(0, 0, 3);
        let picks = 0, hitHidden = 0;
        for (let i = 0; i < P.n; i++) { const p = new T.Vector3(s[3 * i], s[3 * i + 1], s[3 * i + 2]).applyMatrix4(net.inner.matrixWorld), k = net.pick(o, p.clone().sub(o).normalize(), 0.002); if (!hide[i] && k >= 0) picks++; if (k >= 0 && hide[k]) hitHidden++; }
        out.pickHid = [picks, hitHidden];
        // (a selection of a shown node: its links of the kinds kept, the other end shown; ribbons one draw)
        const i = 4, mineLinks = sk => { let c = 0; const seen = new Set(); for (let x = P.ro[i]; x < P.ro[i + 1]; x++) { const e = P.re[x]; if (seen.has(e)) continue; seen.add(e); const a = P.e[2 * e], b = P.e[2 * e + 1], j = a === i ? b : a; if (sk[P.k[e]] && (!hide[j] || j === i)) c++; } return c; };
        // (V5: the lit neighbours' own links in the same draw, before the selection's own (the colour's fourth byte 0, then
        // 255): brute force, every link once by index, one end lit, neither end selected or hidden, no loop, of the kinds kept)
        const nbrLinks = (sk, k) => {
          const lit = new Set(); for (let x = P.ro[i]; x < P.ro[i + 1]; x++) { const e = P.re[x], a = P.e[2 * e], b = P.e[2 * e + 1], j = a === i ? b : a; if (j !== i && sk[P.k[e]] && !hide[j]) lit.add(j); }
          const L = []; for (let e = 0; e < P.m && L.length < k; e++) { const a = P.e[2 * e], b = P.e[2 * e + 1]; if (a !== b && (lit.has(a) || lit.has(b)) && a !== i && b !== i && !hide[a] && !hide[b] && sk[P.k[e]]) L.push(e); }
          return L;
        };
        const fourth = (n2, n1) => { const c = rib.geometry.attributes.aKc.array; let ok = true; for (let q = 0; q < n2 + n1; q++) ok = ok && c[4 * q + 3] === (q < n2 ? 0 : 255); return ok; };
        const d0 = net.stats().draws, sl = net.select([i]), rib = net.inner.children.find(x => x.isMesh && x.geometry.isInstancedBufferGeometry);
        const b2 = nbrLinks([1, 1, 1, 1], V.DRAW.sel2);
        out.sel = [sl.links, mineLinks([1, 1, 1, 1]), rib.visible, rib.geometry.instanceCount - sl.links2, net.stats().draws - d0];
        out.sel2 = [sl.links2, b2.length, sl.more, net.stats().sel2, rib.geometry.instanceCount === sl.links + sl.links2, fourth(sl.links2, sl.links)];
        net.filter({ hide, sel: [0, 1, 0, 0] });
        out.selK = [net.stats().sel, mineLinks([0, 1, 0, 0]), rib.geometry.instanceCount - net.stats().sel2, net.stats().sel2, nbrLinks([0, 1, 0, 0], V.DRAW.sel2).length];
        // (only the kind of node 4's first own link to a shown node kept: its neighbours' links of that kind alone)
        let k0 = 0; for (let x = P.ro[i]; x < P.ro[i + 1]; x++) { const e = P.re[x], j = P.e[2 * e] === i ? P.e[2 * e + 1] : P.e[2 * e]; if (j !== i && !hide[j]) { k0 = P.k[e]; break; } }
        const kTwo = [0, 1, 2, 3].map(q => (q === k0 ? 1 : 0));
        net.filter({ hide, sel: kTwo });
        out.selK2 = [net.stats().sel2, nbrLinks(kTwo, V.DRAW.sel2).length, kTwo.join('')];
        // (a budget of none: no neighbours' links; a few links a step: chosen over frames (more, then update), the same ones)
        const B0 = V.NETD.make(P, { renderer: V.renderer, look: 'discs', budget: { sel2: 0 } }), B1 = V.NETD.make(P, { renderer: V.renderer, look: 'discs', ringStep: 3 });
        B0.filter({ hide }); B1.filter({ hide });
        const s0 = B0.select([i]), s1 = B1.select([i]), f1 = [s1.more, B1.selMore(), B1.stats().sel2];
        let fr = 0; while (B1.selMore() && fr < 10000) { B1.update(fr / 120); fr++; }
        const r1 = B1.inner.children.find(x => x.isMesh && x.geometry.isInstancedBufferGeometry), k1 = r1.geometry.attributes.aKc.array;
        out.steps = [s0.links2, B0.stats().sel2, f1, fr, B1.stats().sel2, b2.length, r1.geometry.instanceCount === s1.links + b2.length, k1[3] === 0 && k1[4 * (r1.geometry.instanceCount - 1) + 3] === 255,
          B0.stats().draws, B1.stats().draws];
        // (V5's review: a hub's way, here past ringNow 0 own links: nothing chosen in select's own call, the heap made in the
        // next update and the links taken off in the ones after, the same links, the own ribbons kept behind them)
        const B3 = V.NETD.make(P, { renderer: V.renderer, look: 'discs', ringNow: 0 }); B3.filter({ hide });
        const s3a = B3.select([i]), f3 = [s3a.links2, s3a.more, B3.selMore()];
        B3.update(0); f3.push(B3.stats().sel2, B3.selMore());
        let fr3 = 1; while (B3.selMore() && fr3 < 100) { B3.update(fr3 / 120); fr3++; }
        const r3 = B3.inner.children.find(x => x.isMesh && x.geometry.isInstancedBufferGeometry), a3 = r3.geometry.attributes, aR = rib.geometry.attributes;
        // (the same instances as the selection made at once on net: every attribute byte for byte, net's filter put back first)
        net.filter({ hide }); net.select([i]);
        const same3 = r3.geometry.instanceCount === rib.geometry.instanceCount && ['aA', 'aAt', 'aB', 'aBt', 'aKc'].every(k => { const x = a3[k].array, y = aR[k].array, m = r3.geometry.instanceCount * a3[k].itemSize; for (let q = 0; q < m; q++) if (x[q] !== y[q]) return false; return true; });
        out.hub = [f3, fr3, B3.stats().sel2, b2.length, same3];
        // (the bench's switch net.sel2 (tools/bench/SPEC.md 23.2): a job's 5 chooses 5, each frame read, a change chosen again;
        // its value past the budget held to it; with no switch the budget)
        const ab = { 'net.sel2': 5 }, H0 = window.HOST.bench;
        window.HOST.bench = { ab: (k, d) => (k in ab ? ab[k] : d) };
        const B4 = V.NETD.make(P, { renderer: V.renderer, look: 'discs' }); B4.filter({ hide });
        const s4 = B4.select([i]); while (B4.selMore()) B4.update(0);
        const ab4 = [s4.links2, B4.stats().sel2];
        ab['net.sel2'] = 0; B4.update(0); ab4.push(B4.stats().sel2);
        ab['net.sel2'] = 1e9; B4.update(0); while (B4.selMore()) B4.update(0); ab4.push(B4.stats().sel2);
        delete ab['net.sel2']; B4.update(0); ab4.push(B4.stats().sel2);
        window.HOST.bench = H0;
        out.ab = [ab4, b2.length];
        B3.dispose(); B4.dispose();
        // (only a selection draws them: a hover alone draws no ribbon)
        B1.select([]);
        const T3 = THREE, s3 = P.layout(0); B1.inner.updateWorldMatrix(true, false);
        const p3 = new T3.Vector3(s3[3 * i], s3[3 * i + 1], s3[3 * i + 2]).applyMatrix4(B1.inner.matrixWorld), o3 = new T3.Vector3(0, 0, 3);
        out.hov = [B1.hover(o3, p3.clone().sub(o3).normalize(), 50, 0.01), r1.visible, B1.stats().sel2];
        B0.dispose(); B1.dispose();
        net.filter({});
        out.back = [net.stats().hidden, net.links(400), sum(drawnK())];
        net.select([]);
        // (a caller's labels on layout 1 only: shown there once it stands, none on layout 0)
        out.ax = [net.axes([{ pic: '2010', l: 1, p: [0, 0, 0] }, { pic: ['Lane', 'one', 'tip'], l: 1, p: null }, { pic: 'any', l: -1, p: [1, 1, 1] }])];
        await new Promise(r => setTimeout(r, 300));
        out.ax.push(net.stats().axes.shown);
        net.layout(1, performance.now() / 1000, 0);
        await new Promise(r => setTimeout(r, 300));
        out.ax.push(net.stats().axes.shown);
        net.axesOn(false); await new Promise(r => setTimeout(r, 200)); out.ax.push(net.stats().axes.shown);
        out.over = net.over();
        return out;
      });
      const cK = kr.cntK, share = (want, on) => { const has = cK.map((c, q) => (on[q] ? Math.min(c, want) : 0)); let left = want, rest = on.filter(Boolean).length; const give = has.map(() => 0); [...has.keys()].filter(q => on[q]).sort((a, b) => has[a] - has[b]).forEach(q => { give[q] = Math.min(has[q], Math.ceil(left / rest)); left -= give[q]; rest--; }); return give; };
      ok(!Kd.errs.length && kr.k400[0] === 400 && same(kr.k400[1], share(400, [1, 1, 1, 1])) && same(kr.kAll[1], cK), 'links of four kinds: the drawn shared evenly among them, every link when all are asked', JSON.stringify([Kd.errs.slice(0, 2), kr.cntK, kr.k400, kr.kAll]));
      ok(kr.two[0] === 400 && same(kr.two[1], share(400, [1, 1, 0, 0])) && kr.firstOk, 'two kinds switched off: the others share the links drawn, each kind\'s strongest first', JSON.stringify([kr.two, kr.firstOk]));
      ok(kr.hid[1] === kr.hid[3] && kr.hid[2] === Math.ceil(kindPack.P.n / 3) && kr.hid[4] && !kr.hid[5] && kr.pickHid[0] > kindPack.P.n / 2 && !kr.pickHid[1], 'every third node hidden: none of their links drawn, none of them picked', JSON.stringify([kr.hid, kr.pickHid]));
      ok(kr.sel[0] === kr.sel[1] && kr.sel[2] && kr.sel[3] === kr.sel[0] && kr.sel[4] >= 1 && kr.selK[0] === kr.selK[1] && kr.selK[2] === kr.selK[0] && kr.selK[0] < kr.sel[0], 'a selection\'s ribbons: one instanced draw, its links to shown nodes, only the kinds its own switches keep', JSON.stringify([kr.sel, kr.selK]));
      ok(kr.sel2[0] > 0 && kr.sel2[0] === kr.sel2[1] && kr.sel2[2] === false && kr.sel2[3] === kr.sel2[0] && kr.sel2[4] && kr.sel2[5] && kr.selK[3] === kr.selK[4] && kr.selK[3] < kr.sel2[0] && kr.selK2[0] === kr.selK2[1] && kr.selK2[0] > 0 && kr.selK2[0] < kr.sel2[0],
        'V5: the neighbours\' own links with the selection, in its one draw beneath its own: the strongest first, neither end selected or hidden, only the kinds its switches keep', JSON.stringify([kr.sel2, kr.selK, kr.selK2]));
      ok(kr.steps[0] === 0 && kr.steps[1] === 0 && kr.steps[2][0] && kr.steps[2][1] && kr.steps[2][2] === 0 && kr.steps[3] > 1 && kr.steps[4] === kr.steps[5] && kr.steps[6] && kr.steps[7] && kr.steps[8] === kr.steps[9] && kr.hov[0] >= 0 && !kr.hov[1] && kr.hov[2] === 0,
        'V5: none with a budget of none (as many draws as with them); a few a step chosen over frames (none drawn until all are), the same links; a hover alone draws none', JSON.stringify([kr.steps, kr.hov]));
      ok(kr.hub[0][0] === 0 && kr.hub[0][1] && kr.hub[0][2] && kr.hub[0][3] === 0 && kr.hub[0][4] && kr.hub[1] > 1 && kr.hub[2] === kr.hub[3] && kr.hub[4],
        'V5\'s review: a hub\'s selection (past ringNow own links) chooses none in its own call, makes the heap in the next frame and takes the links off after; the same ribbons, byte for byte, as chosen at once', JSON.stringify(kr.hub));
      ok(kr.ab[0][0] === 5 && kr.ab[0][1] === 5 && kr.ab[0][2] === 0 && kr.ab[0][3] === kr.ab[1] && kr.ab[0][4] === kr.ab[1],
        'V5\'s review: the bench\'s switch net.sel2 (5, then 0, then past the budget, then none) chooses the neighbours\' links again each time it changes, never past the budget', JSON.stringify(kr.ab));
      say(`V5: node 4 selected, ${kr.sel[0]} links of its own and ${kr.sel2[0]} of its neighbours' (${kr.selK2[0]} with kinds ${kr.selK2[2]} kept); 3 links a step: ${kr.steps[3]} frames`);
      ok(kr.back[0] === 0 && kr.back[2] === 400, 'every filter taken off: nothing hidden, the links shared among all again', JSON.stringify(kr.back));
      ok(kr.cache.every(Boolean), 'each kind\'s shown links kept between switches: the same links drawn after the kinds, the hidden nodes or the count changed and came back', JSON.stringify(kr.cache));
      ok(JSON.stringify(kr.ax) === '[3,1,3,0]' && !kr.over.length, 'a caller\'s labels: on their own layout once it stands (one that takes any layout everywhere), none when switched off', JSON.stringify([kr.ax, kr.over]));
      if (process.env.NETS_PICS) await Kd.page.screenshot({ path: path.join(process.env.NETS_PICS, 'view-kinds.png') });
      await Kd.page.close();
      // the sharp pictures and the names near the eye: a NETD of the test pack (2,000 nodes) with sharp.get (a picture drawn
      // in the page) and names, the eye at the network's edge looking at its middle (both go only to nodes within the cone
      // the eye looks along: from inside a small network few big ones lie there); the sharp ones asked, cut, sent one a
      // frame with their own levels (bytes: 64, 32, 16 and 8 px a picture), shown, never more than n on the chip, gone when
      // switched off; the first two asked refused once each: their places given to the next, asked again after retry (400
      // ms) and shown; the names a LABELD batch
      const Sh = await open('&cam=0,0.02,0.4');
      const sr = await Sh.page.evaluate(async () => {
        const V = window.__view, P = V.P, asked = [], once = new Set();
        const get = i => { asked.push(i); if (once.size < 2 && !once.has(i)) { once.add(i); return Promise.reject(new Error('once')); } const c = new OffscreenCanvas(96, 64), g = c.getContext('2d'); g.fillStyle = '#' + (i * 2654435761 >>> 8).toString(16).padStart(6, '0').slice(0, 6); g.fillRect(0, 0, 96, 64); g.fillStyle = '#fff'; g.fillText(String(i), 40, 36); return c.convertToBlob({ type: 'image/png' }); };
        const net = V.NETD.make(P, { renderer: V.renderer, pages: i => '/set/pages/page-' + String(i).padStart(2, '0') + '.bin', basis: '../../basis/', look: 'pictures', sharp: { get, n: 8, px: 64, min: 6, retry: 400 }, names: i => 'node ' + i });
        V.net.dispose(); V.net = net; V.scene.add(net.group);
        // (made ready ahead, a piece a call (step 17's follow-up): every layout's pick grid, the sharp pictures' atlas, the
        // shaders of what is drawn later; the atlas there before any picture came)
        const pr = { atlas0: net.stats().sharp.atlas, progs0: V.renderer.info.programs.length, calls: 0 };
        while (net.prep() && pr.calls < 1024) pr.calls++;
        pr.atlas = net.stats().sharp.atlas; pr.progs = V.renderer.info.programs.length; pr.again = net.prep(); pr.uploads = net.stats().sharp.uploads;
        // (the thick links' program among them (NA's review): a first width past one pixel draws without making one)
        V.renderer.render(V.scene, V.camera); pr.p1 = V.renderer.info.programs.length;
        net.look({ linkW: 4 }); V.renderer.render(V.scene, V.camera); pr.p2 = V.renderer.info.programs.length; pr.thick = net.look().thick; net.look({ linkW: 1 });
        await net.ready;
        const t0 = performance.now();
        const again = () => [...once].every(i => asked.filter(x => x === i).length >= 2);
        while (performance.now() - t0 < 15000 && !(net.stats().sharp.shown >= 8 && again() && net.stats().sharp.asking === 0)) await new Promise(r => setTimeout(r, 100));
        while (performance.now() - t0 < 15000 && !(net.stats().names.named > 0 && net.stats().names.drawn === net.stats().names.named)) await new Promise(r => setTimeout(r, 100));
        const a = net.stats();
        net.sharp(false); const b = net.stats();
        const names = [a.names.on, a.names.named, a.names.drawn, a.labels && a.labels.draws];
        net.names(false); const namesOff = net.stats().names.named;
        // (the caller's labels wanted before any name, as the studio does (its map's labels a frame after the make): each
        // keeps the label LABELD gave it, so both are drawn, none taking the other's place)
        const n2 = V.NETD.make(P, { renderer: V.renderer, look: 'discs', names: i => 'node ' + i });
        V.scene.add(n2.group); n2.group.position.copy(net.group.position); n2.group.quaternion.copy(net.group.quaternion); n2.group.scale.copy(net.group.scale);
        n2.axes([{ pic: 'one', l: -1, p: [0, 0, 0] }, { pic: 'two', l: -1, p: [0.1, 0, 0] }, { pic: 'three', l: -1, p: null }]);
        const t1 = performance.now();
        while (performance.now() - t1 < 6000) { n2.update(performance.now() / 1000, V.camera); const z = n2.stats(); if (z.axes.drawn === 3 && z.names.named > 0 && z.names.drawn === z.names.named) break; await new Promise(r => setTimeout(r, 50)); }
        const z2 = n2.stats(), order = [z2.axes.shown, z2.axes.drawn, z2.names.named, z2.names.drawn, z2.labels.shown];
        V.scene.remove(n2.group); n2.dispose();
        return { a: a.sharp, near: a.near, nearPx: a.nearPx, p11: a.p11, draws: [a.draws, b.draws], offShown: b.sharp.on, asked: asked.length, again: again(), over: net.over(), names, namesOff, order, pr, layouts: P.layouts.length };
      });
      const glW = Sh.warns.filter(w => /WebGL|GL_INVALID|INVALID_/.test(w));
      ok(!Sh.errs.length && !glW.length && sr.a.shown === 8 && sr.a.resident <= 8 && sr.a.uploads >= 8 && sr.a.bytes === sr.a.uploads * 4 * (64 * 64 + 32 * 32 + 16 * 16 + 8 * 8) && sr.a.atlas > 0 && sr.draws[0] === sr.draws[1] + 1 && !sr.offShown && sr.nearPx >= 6 && sr.p11 > 0,
        'sharp pictures near the eye: asked, cut to their middle square, sent one a frame with their own levels (no WebGL warning), shown in one draw, at most n on the chip, gone when switched off', JSON.stringify([Sh.errs.slice(0, 2), glW.slice(0, 2), sr]));
      ok(!sr.pr.atlas0 && sr.pr.atlas > 0 && !sr.pr.uploads && !sr.pr.again && sr.pr.calls >= sr.layouts && sr.pr.progs > sr.pr.progs0 && sr.pr.thick > 0 && sr.pr.p2 === sr.pr.p1, 'made ready ahead, a piece a call: the pick grids, the sharp pictures\' atlas before any picture came, the later shaders compiled (the thick links\' too: none made at their first draw); then nothing left', JSON.stringify(sr.pr));
      ok(sr.a.failed === 2 && sr.again, 'a sharp picture that could not be read: its place given to the next, asked again after the retry and shown', JSON.stringify([sr.a.failed, sr.again, sr.a.shown]));
      ok(sr.names[0] && sr.names[1] > 0 && sr.names[1] <= 24 && sr.names[2] === sr.names[1] && sr.names[3] >= 1 && sr.namesOff === 0, 'the names near the eye: a LABELD batch, at most DRAW.names, gone when switched off', JSON.stringify([sr.names, sr.namesOff]));
      ok(sr.order[0] === 3 && sr.order[1] === 3 && sr.order[2] > 0 && sr.order[3] === sr.order[2] && sr.order[4] === 3 + sr.order[2], 'a caller\'s labels wanted before the names: both drawn, each in its own label', JSON.stringify(sr.order));
      if (process.env.NETS_PICS) await Sh.page.screenshot({ path: path.join(process.env.NETS_PICS, 'view-sharp.png') });
      await Sh.page.close();
      // NA, the look (net.look, 8 December 2026): at node size x0.25, x1 and x4 a pick at a node's middle meets a node, the
      // grid's own first ball at the radius that size gives (a ray off the middle by half the x4 ball meets its node far more
      // often at x4); the sizes, brightness and names changed in place (the same geometries and attributes, no program
      // made, the same draws); what is drawn follows (the pixels darker at nodeB 0.25, brighter at linkA x8); the near
      // query's pixels (the sharp pictures' threshold, the names) and size(i) follow the size; thick links on (one instanced
      // draw in the lines' place, a band a link drawn, following links(k), a filter, an instant layout and a glide) and off
      // again (its geometry freed, the lines back)
      const Lk = await open('&names=1&cam=0,0.02,0.6');
      const lk = await Lk.page.evaluate(async () => {
        const V = window.__view, net = V.net, P = V.P, T = THREE, R = V.renderer, out = {};
        const frames = k => new Promise(res => { let c = 0; const f = () => (++c >= k ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); });
        const wait = ms => new Promise(res => setTimeout(res, ms));
        await frames(3);
        // (the pick at three sizes against the grid's own ray on the layout's places)
        const L = P.layout(net.layoutNow()), G = V.NETK.grid(L, P.n), o = V.camera.position.clone(), up = new T.Vector3(0, 1, 0);
        net.inner.updateWorldMatrix(true, false);
        const inv = net.inner.matrixWorld.clone().invert(), sc = net.inner.matrixWorld.elements[0], gs = 1;   // (view.html: size 1, the group unscaled)
        const lp = v => v.clone().applyMatrix4(inv);
        out.pick = [];
        for (const K of [0.25, 1, 4]) {
          net.look({ node: K });
          const r = 0.75 * 0.02 * K / sc, half4 = 0.5 * 0.75 * 0.02 * 4 * gs;
          const c = { K, tot: 0, same: 0, any: 0, onI: 0, offSame: 0, offOnI: 0 };
          for (let i = 0; i < P.n; i += 37) {
            const p = new T.Vector3(L[3 * i], L[3 * i + 1], L[3 * i + 2]).applyMatrix4(net.inner.matrixWorld), d = p.clone().sub(o).normalize();
            const k = net.pick(o, d), lo = lp(o), ld = lp(p).sub(lo).normalize(), ex = G.ray(lo.x, lo.y, lo.z, ld.x, ld.y, ld.z, r).i;
            c.tot++; if (k === ex) c.same++; if (k >= 0) c.any++; if (k === i) c.onI++;
            const q = p.clone().addScaledVector(new T.Vector3().crossVectors(d, up).normalize(), half4), dq = q.clone().sub(o).normalize();
            const kq = net.pick(o, dq), lq = lp(q).sub(lo).normalize(), exq = G.ray(lo.x, lo.y, lo.z, lq.x, lq.y, lq.z, r).i;
            if (kq === exq) c.offSame++; if (kq === i) c.offOnI++;
          }
          out.pick.push(c);
        }
        // (the hover at x4, NA's review: view.html's pointer held off (its hover replaced), the network's own hover asked a
        // little after view.html's last (its 0.1 s pace) along a ray at a node's middle: the node the pick meets there, its
        // mark a draw more; the selection's marks round a picture as large as the look's pictures (x2), set in update)
        const hv0 = net.hover; net.hover = () => -1; net.hoverAt(-1);
        let iH = -1, dH = null;
        for (let i = 0; i < P.n && iH < 0; i += 37) { const p = new T.Vector3(L[3 * i], L[3 * i + 1], L[3 * i + 2]).applyMatrix4(net.inner.matrixWorld), d = p.clone().sub(o).normalize(); if (net.pick(o, d) === i) { iH = i; dH = d; } }
        net.look({ pics: 2 }); net.update(performance.now() / 1000, V.camera);
        const uKs = net.inner.children.filter(x => x.isPoints && x.material.uniforms && x.material.uniforms.uA).map(x => Math.round(x.material.uniforms.uK.value * 100) / 100).sort((a, b) => a - b);
        const pH = dH ? net.pick(o, dH) : -2, dr0 = net.stats().draws, hI = dH ? hv0(o, dH, performance.now() / 1000 + 0.15) : -2;
        out.hov = { i: iH, pick: pH, hover: hI, mark: net.stats().draws - dr0, uK: uKs, mode: net.mode() };
        net.hoverAt(-1); net.look({ pics: 1 });
        // (the pick near the eye, NA's review: a node is drawn no larger than the chip's largest point (maxPt), so its ball
        // there is no larger than that drawn: every node hidden but the network's outermost one (a ball this large would
        // otherwise hold the eye, and a tie goes to the lower index), the eye outside it at half the distance within which
        // the x16 largest node is drawn capped; a ray beside the node within the x16 ball but outside the capped one (the
        // grid's own ray at the x16 ball meets the node) meets it no longer, one within the capped ball does)
        {
          net.look({ node: 16 });
          let iF = 0, bF = -1;
          for (let i = 0; i < P.n; i++) { const w = new T.Vector3(L[3 * i], L[3 * i + 1], L[3 * i + 2]).applyMatrix4(net.inner.matrixWorld).length(); if (w > bF) { bF = w; iF = i; } }
          const p = new T.Vector3(L[3 * iF], L[3 * iF + 1], L[3 * iF + 2]).applyMatrix4(net.inner.matrixWorld), out1 = p.clone().normalize();
          const only = new Uint8Array(P.n).fill(1); only[iF] = 0; net.filter({ hide: only });
          const mp = net.stats().maxPt, K1 = 0.5 * R.getDrawingBufferSize(new T.Vector2()).y * Math.abs(V.camera.projectionMatrix.elements[5]);
          const Dw = 0.02 * 16 * gs, dEye = 0.5 * Dw * K1 / mp, rcw = 0.75 * mp * dEye / K1, rw = 0.75 * Dw;
          const cam = V.camera.clone(); cam.position.copy(p).addScaledVector(out1, dEye); cam.lookAt(p); cam.updateMatrixWorld();
          net.update(performance.now() / 1000, cam);
          const dir = out1.clone().negate(), side = new T.Vector3().crossVectors(dir, Math.abs(dir.y) > 0.9 ? new T.Vector3(1, 0, 0) : up).normalize();
          const from = off => cam.position.clone().addScaledVector(side, off);
          const ex = off => { const lo2 = lp(from(off)), ld2 = lp(from(off).add(dir)).sub(lo2).normalize(); return G.ray(lo2.x, lo2.y, lo2.z, ld2.x, ld2.y, ld2.z, rw / sc, only).i; };
          const mid = 0.5 * (rcw + rw);
          out.cap = { i: iF, maxPt: mp, dEye, rcw, rw, near: net.pick(from(0.5 * rcw), dir), beside: net.pick(from(mid), dir), besideX16: ex(mid), far: net.pick(from(1.2 * rw), dir) };
          net.filter({}); net.look({ node: 4 }); net.update(performance.now() / 1000, V.camera);
        }
        net.hover = hv0;
        net.look({ node: 1 });
        // (the look changes no geometry: the same geometries and programs on the chip, the nodes' and links' attributes not
        // sent again, the same objects and draws; the names and sharp pictures near the eye off meanwhile, as larger nodes
        // bring names, and with them a page of labels, and pass the sharp pictures' threshold, and with it their draw; and
        // view.html's hover held off, as a larger node under its pointer would show the hover mark)
        const g0 = net.inner.children.find(x => x.isPoints).geometry, lineO = net.inner.children.find(x => x.isLineSegments);
        const vers = () => ['position', 'aTo', 'aCol', 'aSize', 'aPic'].map(k => g0.attributes[k].version).concat(lineO.geometry.index.version).join();
        const kids = () => net.inner.children.map(x => x.uuid).join();
        const shown = () => net.inner.children.map(x => (x.visible ? (x.isPoints ? 'p' : x.isLineSegments ? 'l' : 'm') : '-') + (x.material && x.material.uniforms && x.material.uniforms.uMap && x.material.uniforms.uMap.value ? 'P' : '')).join('') + ' ' + net.stats().loaded + '/' + net.stats().pages;   // (for a failure's words)
        // (every page read and on the chip first: a page arriving between the two counts would be its draw, its geometry and
        // the pictures' program)
        for (let t = 0; t < 200; t++) { const s = net.stats(); if (s.loaded + s.failed >= s.pages && !s.held) break; await wait(100); }
        await wait(300); await frames(3);
        const n0 = net.stats().nearPx;
        const hover0 = net.hover;
        net.names(false); net.sharp(false); net.hover = () => -1; net.hoverAt(-1);
        await frames(2);
        const b0 = { geos: R.info.memory.geometries, progs: R.info.programs.length, vers: vers(), kids: kids(), draws: net.stats().draws, shown: shown(), size: net.size(5), nearPx: n0 };
        const lk0 = net.look({ node: 4, nodeB: 0.5, pics: 2, linkA: 2, names: 2 });
        await frames(3);
        const pm = net.inner.children.find(x => x.material && x.material.uniforms && x.material.uniforms.uMap && x.material.uniforms.uMap.value).material.uniforms;
        const b1 = { geos: R.info.memory.geometries, progs: R.info.programs.length, vers: vers(), kids: kids(), draws: net.stats().draws, shown: shown(), size: net.size(5) };
        net.names(true); net.sharp(true); net.hover = hover0;
        await wait(300); await frames(3);
        b1.nearPx = net.stats().nearPx;
        out.inPlace = { b0, b1, lk0, pic5: !!P.pic && P.pic[5] !== V.NETK.NONE, uB: pm.uB.value, uK: pm.uK.value, uNode: pm.uNode.value.toArray(), uA: lineO.material.uniforms.uA.value, maxPt: net.stats().maxPt, mode: net.mode() };
        net.look({ node: 1, nodeB: 1, pics: 1, linkA: 1, names: 1 });
        await frames(2);
        // (what is drawn: the mean of the pixels, read in the frame it is drawn)
        const lum = () => { net.update(performance.now() / 1000, V.camera); R.render(V.scene, V.camera); const gl = R.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let s = 0; for (let k = 0; k < px.length; k += 4) s += px[k] + px[k + 1] + px[k + 2]; return s / (w * h); };
        const l1 = lum(); net.look({ nodeB: 0.25 }); const lD = lum(); net.look({ nodeB: 1, linkA: 8 }); const lA = lum(); net.look({ linkA: 1, linkW: 4 }); const lW = lum(); net.look({ linkW: 1 });
        out.lum = [l1, lD, lA, lW].map(v => Math.round(v * 10) / 10);
        await frames(2);
        // (thick links on and off)
        const m0 = R.info.memory.geometries, d0 = net.stats().draws, links0 = net.stats().links;
        // (V1b: moved(), the count a host's walk is told by, grows when the thick links are made, through a glide, when they go)
        const mv = () => (typeof net.moved === 'function' ? net.moved() : NaN);   // (an engine.js without it: these checks fail, the rest run)
        const mvA = mv();
        const lw = net.look({ linkW: 4 });
        await frames(2);
        out.mv = [mv() > mvA];
        const th = () => net.inner.children.find(x => x.isMesh && x.geometry.isInstancedBufferGeometry && x.material.uniforms.uA === lineO.material.uniforms.uA);
        const rib = net.inner.children.find(x => x.isMesh && x.geometry.isInstancedBufferGeometry && x !== th());
        const t1 = th(), slot = lineO.geometry.index.array[0], A = t1.geometry.attributes;
        const same3 = (a, b, k) => [0, 1, 2].every(c => Math.abs(a[c] - b[3 * k + c]) < 1e-6);
        out.on = { thick: lw.thick, links: links0, inst: t1.geometry.instanceCount, vis: t1.visible, lines: lineO.visible, draws: net.stats().draws, d0, calls: R.info.render.calls, geos: R.info.memory.geometries, m0, ribPx: rib.material.uniforms.uPx.value, px: t1.material.uniforms.uPx.value,
          ends: same3(A.aA.array, lineO.geometry.attributes.position.array, slot) && same3(A.aAt.array, lineO.geometry.attributes.aTo.array, slot) };
        out.links = [net.links(100), th().geometry.instanceCount];
        net.links();
        const hide = new Uint8Array(P.n); for (let i = 0; i < P.n; i += 3) hide[i] = 1;
        out.hid = [net.filter({ hide }), th().geometry.instanceCount];
        net.filter({});
        // (an instant layout: each band's ends where the nodes now are; a glide: from where they are to where they go)
        net.layout(1, performance.now() / 1000, 0);
        const s1 = lineO.geometry.index.array[0], A1 = th().geometry.attributes;
        out.lay = [net.layoutNow(), net.gliding(), same3(A1.aA.array, lineO.geometry.attributes.position.array, s1) && same3(A1.aAt.array, lineO.geometry.attributes.position.array, s1)];
        net.layout(0, performance.now() / 1000, 1.5);
        const s2 = lineO.geometry.index.array[0], A2 = th().geometry.attributes;
        out.glide = [net.gliding(), same3(A2.aA.array, lineO.geometry.attributes.position.array, s2), same3(A2.aAt.array, lineO.geometry.attributes.aTo.array, s2)];
        const mvG = mv();
        await wait(1700); await frames(2);
        out.mv.push(mv() > mvG);
        const s3 = lineO.geometry.index.array[0], A3 = th().geometry.attributes;
        out.glided = [net.gliding(), same3(A3.aA.array, lineO.geometry.attributes.position.array, s3) && same3(A3.aA.array, A3.aAt.array, 0)];
        const mvO = mv();
        const off = net.look({ linkW: 1 });
        await frames(2);
        out.mv.push(mv() > mvO);
        out.off = { thick: off.thick, mesh: !!th(), lines: lineO.visible, draws: net.stats().draws, geos: R.info.memory.geometries, m0, ribPx: rib.material.uniforms.uPx.value };
        out.bad = [net.look({ node: 'big', linkW: -3 }), net.look()];
        net.look({ node: 1, linkW: 1 });
        return out;
      });
      const pk3 = lk.pick, ip = lk.inPlace;
      ok(!Lk.errs.length && pk3.every(c => c.same === c.tot && c.any === c.tot && c.offSame === c.tot) && pk3[0].onI >= pk3[2].onI && pk3[2].offOnI > pk3[0].offOnI * 2,
        'the look\'s node size x0.25, x1, x4: a pick at a node\'s middle meets a node, the grid\'s own first ball at the radius that size gives; off its middle by half the x4 ball it meets its node far more often at x4', JSON.stringify([Lk.errs.slice(0, 2), pk3]));
      ok(lk.hov.i >= 0 && lk.hov.pick >= 0 && lk.hov.hover === lk.hov.pick && lk.hov.mark === 1 && lk.hov.mode === 'pictures' && same(lk.hov.uK, [4.8, 7.2]),
        'the hover at node size x4 with pictures x2: the node the pick meets, its mark a draw more; the selection\'s marks as large as the pictures', JSON.stringify(lk.hov));
      ok(lk.cap.besideX16 === lk.cap.i && lk.cap.beside === -1 && lk.cap.near === lk.cap.i && lk.cap.far === -1,
        'the pick near the eye: a node drawn at the chip\'s largest point picked only within the ball of the size drawn (beside it, inside its x16 ball but outside the drawn one: not picked; within the drawn one: picked)', JSON.stringify(lk.cap));
      ok(ip.b0.geos === ip.b1.geos && ip.b0.progs === ip.b1.progs && ip.b0.vers === ip.b1.vers && ip.b0.kids === ip.b1.kids && ip.b0.draws === ip.b1.draws,
        'the look changes no geometry: the same geometries and programs, the nodes\' and links\' attributes not sent again, the same objects and draws', JSON.stringify([ip.b0, ip.b1]));
      ok(ip.uB === 0.5 && ip.uK === 2 && Math.abs(ip.uNode[1] - 0.08) < 1e-9 && Math.abs(ip.uA - 0.16) < 1e-9 && ip.lk0.names === 2 && ip.mode === 'pictures' && ip.pic5 && Math.abs(ip.b1.size / ip.b0.size - 8) < 1e-6 && ip.b0.nearPx > 0 && (ip.b1.nearPx >= ip.b0.nearPx * 7.95 || ip.b1.nearPx >= ip.maxPt - 0.1),
        'the look in place: brightness, the pictures\' size, the nodes\' size and the links\' brightness as uniforms; size(i) and the near query\'s pixels follow (x4 by x2 pictures: x8, or the chip\'s largest point)', JSON.stringify(ip));
      ok(lk.lum[1] < lk.lum[0] * 0.8 && lk.lum[2] > lk.lum[0] * 1.05 && lk.lum[3] > lk.lum[0] * 1.02, 'what is drawn follows: darker at node brightness x0.25, brighter at link brightness x8 and with 4-pixel links', JSON.stringify(lk.lum));
      ok(lk.on.thick === lk.on.links && lk.on.inst === lk.on.links && lk.on.vis && !lk.on.lines && lk.on.draws === lk.on.d0 && lk.on.calls === lk.on.draws && lk.on.geos === lk.on.m0 + 1 && lk.on.ribPx === 4 && lk.on.px === 4 && lk.on.ends,
        'thick links on (4 px): one instanced draw in the lines\' place, a band a link drawn with its ends where the nodes are, the same draws; a selection\'s ribbons as wide', JSON.stringify(lk.on));
      ok(lk.links[0] === 100 && lk.links[1] === 100 && lk.hid[1] === lk.hid[0] && lk.hid[0] < lk.on.links && same(lk.lay, [1, false, true]) && same(lk.glide, [true, true, true]) && same(lk.glided, [false, true]),
        'thick links follow the links drawn (100), a filter, an instant layout and a glide (from where the nodes are to where they go, then there)', JSON.stringify([lk.links, lk.hid, lk.lay, lk.glide, lk.glided]));
      ok(lk.off.thick === 0 && !lk.off.mesh && lk.off.lines && lk.off.draws === lk.on.d0 && lk.off.geos === lk.off.m0 && lk.off.ribPx === 1.5 && lk.bad[0].node === 1 && lk.bad[0].linkW === 1,
        'thick links off (1 px): their geometry freed, the lines back; a look field that is no number taken as 1, a width under one pixel as one', JSON.stringify([lk.off, lk.bad]));
      ok(same(lk.mv, [true, true, true]), 'moved() grows when the thick links are made, through a glide and when they go (a host\'s walk told by it: V1b)', JSON.stringify(lk.mv));
      if (process.env.NETS_PICS) await Lk.page.screenshot({ path: path.join(process.env.NETS_PICS, 'view-look.png') });
      await Lk.page.close();
      // the live viewer (NETV, V1) through its hooks, as engine.js carries it, on the pack with kinds and hints: its stages
      // one a call, a node met and pressed, the card drawn once and not again for a move, its cross, its link at once (a
      // page) and asked first (a hand), the trigger's release, a hand's pick kept 100 ms, the tip over the node
      ok(['NETVS', 'NETV'].every(k => engine.includes(JSON.stringify(k) + ':')), 'engine.js carries NETVS and NETV (else: node tools/engine/pack.mjs)');
      const Nv = await open('', '/kset/');
      const nv = await Nv.page.evaluate(async () => {
        try {
          const E = HOST.engine.parts, src = ['e1_head NETG', 'e1_head NETK', 'e1_head NETVS', 'e2_scene DRAW', 'e2_scene LABELD', 'e2_scene NETD', 'e2_scene NETV'].map(s => E[s.split(' ')[0]][s.split(' ')[1]]).join('\n');
          const { NETVS, NETV } = new Function('THREE', src + '\nreturn { NETVS, NETV };')(THREE);
          const V = window.__view, T = THREE, out = {}, log = { fx: [], buzz: 0, link: [], note: [], changed: 0, touch: 0, touchH: 0, tipN: 0, tip: '' };
          V.net.group.visible = false;   // (view.html's own drawing out of the way)
          const holder = new T.Object3D(), mid = new T.Group();
          holder.position.set(-0.2, 0, 0); holder.add(mid); V.scene.add(holder);
          let r = { look: 'discs' }, W = null, usable = true;
          const tag = () => { const o = new T.Object3D(); o.userData.set = s => { log.tip = s; log.tipN++; }; o.userData.drop = () => {}; return o; };
          const v = NETV.make({ id: 'w1', name: 'nv test', renderer: V.renderer, basis: '../../basis/', col: '#46d9ff', view: () => r, scale: () => 1, now: () => 5000,
            sel: { get: () => W, set: x => { W = x; } },
            src: { page: () => Promise.reject(new Error('none')), get: (n, init) => fetch(n, init), bundle: () => '', image: () => null },
            frame: { mid, parent: V.scene, holder, touch: o => { log.touch++; if (o === holder) log.touchH++; }, chk: () => {}, fit: b => { log.box = b.slice(); } },
            usable: () => usable, tag, fx: { act: n => log.fx.push(n), buzz: () => { log.buzz++; }, link: u => { log.link.push(u); return { ok: true }; }, why: () => '' },
            note: (i, w) => log.note.push(w), changed: () => { log.changed++; } });
          out.g = v.reset('k1');
          v.take(await (await fetch('/kset/net.bin')).arrayBuffer());
          const seen = [];
          // (V1b's review: moved() read at each stage once NETD is made: prep's stand-in thick band, made and let go in one
          // call, is not counted; a shell without moved() gives null)
          const mvSt = [];
          const mvRead = () => (v.net && typeof v.net.moved === 'function' ? v.net.moved() : null);
          for (let k = 0; k < 500 && v.state !== 'ready' && v.state !== 'failed'; k++) { if (seen[seen.length - 1] !== v.state) { seen.push(v.state); if (v.net) mvSt.push([v.state, mvRead()]); } v.load(); }
          mvSt.push([v.state, mvRead()]);
          out.mvStages = mvSt;
          out.stages = seen; out.state = v.state; out.why = v.why; out.box = log.box; out.inMid = v.net && v.net.group.parent === mid; out.all = NETV.all.length;
          const cam = V.camera, now = () => performance.now();
          cam.updateMatrixWorld();
          v.step(now(), cam, true, true, -1);
          // a node met by a ray from the eye and pressed: selected, a sound, the card drawn once
          const P = v.P, p = new T.Vector3(), rc = new T.Raycaster();
          let h = null;
          for (let i = 0; i < P.n && !(h && h.part === 'node'); i += 7) { v.nodeAt(i, p); rc.set(cam.position, p.clone().sub(cam.position).normalize()); h = NETV.hit(rc); }
          out.hit = h && { id: h.id, part: h.part, i: h.i, isV: NETV.of(h.id) === v, keys: Object.keys(h).join(' ') };
          out.pressed = v.press(h, null, false);
          out.W = W && { fp: W.fp === P.fp, n: W.n.slice(), at: W.at };
          v.step(now(), cam, true, true, -1);
          out.card = [v.card.visible, v.card.parent === V.scene, v.draws, v.cardK];
          const x0 = v.card.position.x;
          v.step(now(), cam, true, true, -1);
          holder.position.x += 0.1; holder.quaternion.setFromAxisAngle(new T.Vector3(0, 1, 0), 0.3);
          v.step(now(), cam, true, true, -1);
          out.moved = [v.draws, Math.round((v.card.position.x - x0) * 1000) / 1000, Math.abs(v.card.quaternion.y - holder.quaternion.y) < 1e-9];
          holder.quaternion.identity(); holder.position.x -= 0.1; v.step(now(), cam, true, true, -1);
          // the card's words: a point at uv (u, w) on its front face, met by a ray from the eye
          const at = (u, w) => { v.card.updateMatrixWorld(true); const q = new T.Vector3(u - 0.5, w - 0.5, 0).applyMatrix4(v.text.matrixWorld); rc.set(cam.position, q.sub(cam.position).normalize()); return NETV.hit(rc); };
          const hc = at(0.95, 0.9), hl = at(0.5, 0.1), hw = at(0.3, 0.6);
          out.parts = [hc && hc.part, hl && hl.part, hw && hw.part];
          // the link: a page opens it at once; a hand asks first (the card says so), then its second press opens it as the
          // trigger comes up
          const sel0 = W.n[0];
          v.press(hl, null, false);
          out.open1 = [log.link.length, log.link[0] === P.url(sel0), log.note[log.note.length - 1]];
          const c = {}, d0 = v.draws;
          v.press(hl, c, false); v.step(now(), cam, true, true, -1);
          out.asked = [log.note[log.note.length - 1], log.buzz, v.armed > now(), v.draws - d0, !c.dnGo];
          v.press(hl, c, false);
          out.go = [c.dnGo === v.id, c.dnGoI === sel0, log.link.length];
          NETV.release(c);
          out.open2 = [log.link.length, log.note[log.note.length - 1], !c.dnGo, v.armed];
          // the cross: nothing selected, the card gone
          v.press(hc, null, false); v.step(now(), cam, true, true, -1);
          out.closed = [W.n.length, log.note[log.note.length - 1], v.card.visible];
          // shift: in and out of the selection
          v.press({ part: 'node', i: 3, point: p }, null, true); v.press({ part: 'node', i: 4, point: p }, null, true); const two = W.n.slice();
          v.press({ part: 'node', i: 3, point: p }, null, true);
          out.shift = [two, W.n.slice()];
          // the tip over a node pointed at: its name set once, not again while it stays
          v.step(now(), cam, true, true, 4); v.step(now(), cam, true, true, 4);
          out.tip = [v.tip.visible, v.tip.parent === V.scene, log.tip === v.name(4), log.tipN];
          v.step(now(), cam, true, true, -1);
          out.tipOff = v.tip.visible;
          // a hand's pick kept for 100 ms; nothing met while it may not be used
          const hand = {}, a = NETV.ray(rc, hand), t1 = hand.dnT, b = NETV.ray(new T.Raycaster(new T.Vector3(9, 9, 9), new T.Vector3(1, 0, 0)), hand);
          out.ray = [a === b, hand.dnT === t1];
          usable = false;
          out.unusable = [NETV.hit(rc), v.press(h, null, false)];
          usable = true;
          // another view: its layout glides, the kinds drawn anew; another look remakes it (its stages again)
          r = Object.assign({}, r, { lay: 'ring' }); v.load();
          out.glide = [v.net.gliding(), v.state];
          // (V1b: the host told of the move in every frame of the glide and in its last, where the nodes are placed where they
          // glided to and gliding() is already false; then, once nothing moves, not every frame)
          // (each frame 200 ms on, from the glide's start (NETV starts it at performance.now()) until the first frame that is no
          // longer gliding, whatever the glide's length; the holder's own touches counted, not the card's or the tip's)
          const g0 = performance.now(), tc = [];
          for (let dt = 100; dt < 20000; dt += 200) { const k = log.touchH; v.step(g0 + dt, cam, true, true, -1); tc.push([v.net.gliding(), log.touchH - k]); if (!v.net.gliding()) break; }
          let still = -1;
          const g1 = g0 + 200 * tc.length + 300;
          for (let k = 0; k < 60 && still < 0; k++) { const c = log.touchH; v.step(g1 + 16 * k, cam, true, true, -1); if (log.touchH === c) still = k; }
          out.glideTouch = [tc, still];
          // (V1b's review: a labels' page made in update told too: the caller's labels, wider than half a page, so 16 a page,
          // painted a little a frame; in each frame the holder touched once where the labels' group grew, never where it did not)
          const lbG = v.net.inner.children.find(x => x.isGroup && / labels$/.test(x.name));
          const wide = q => 'A caller\'s label, number ' + q + ', long enough to take a whole row of its page';
          v.net.axes(Array.from({ length: 64 }, (_, q) => ({ pic: wide(q), l: -1, p: null })));
          const lbT = [];
          let lbQuiet = 0;
          for (let k = 0; lbG && k < 600 && lbQuiet < 40; k++) {
            const c = log.touchH, n0 = lbG.children.length;
            v.step(g1 + 2000 + 16 * k, cam, true, true, -1);
            const grew = lbG.children.length > n0;
            lbT.push([grew ? 1 : 0, log.touchH - c]);
            lbQuiet = grew ? 0 : lbQuiet + 1;
          }
          out.lbTouch = { group: !!lbG, pages: lbG ? lbG.children.length : 0, grew: lbT.filter(x => x[0]).length, grewTouched: lbT.filter(x => x[0] && x[1] === 1).length,
            otherTouched: lbT.filter(x => !x[0] && x[1]).length, frames: lbT.length };
          v.net.axes([]);
          r = Object.assign({}, r, { look: 'glow' }); v.load();
          out.remake = v.state;
          // made again (its prep through the viewer's own warm, no host hook here); a new pack (reset): the old one's asked
          // link and words go with it, and a trigger held on it opens nothing
          for (let k = 0; k < 500 && v.state !== 'ready' && v.state !== 'failed'; k++) v.load();
          v.select([sel0]);
          const c2 = {}, n0 = log.link.length;
          v.press(hl, c2, false); v.press(hl, c2, false); v.say('a word', now());
          const held = [v.state, v.armed > now(), c2.dnGo === v.id, !!v.said];
          v.reset('k2');
          NETV.release(c2);
          out.reset = [held, v.said, v.armed, log.link.length - n0, c2.dnGo];
          v.dispose();
          // a trigger held on a viewer let go: nothing opened (the hand kept its id, not the viewer)
          const c3 = { dnGo: 'w1', dnGoI: sel0 };
          NETV.release(c3);
          out.gone = [NETV.all.length, v.card.parent === null, v.net === null, log.link.length - n0, c3.dnGo];
          out.log = { fx: log.fx, notes: log.note, changed: log.changed > 0 };
          out.gates0 = [v.canGrab(), v.canView()];
          // V2: a viewer whose card is shared (its band, Back, its place through the move hook), its gates as hooks, the card of
          // your own (this device's last pick: kept through another's selection, on the menu page and the page's panel)
          const pages = [], G = { grab: false, view: false }, moves = [];
          let PG = null, dropped = 0, W2 = null;
          HOST.menuPage = q => { pages.push(q.id); PG = q; return () => { dropped++; }; };
          const v2 = NETV.make({ id: 'w2', name: 'nv test 2', renderer: V.renderer, basis: '../../basis/', col: '#ff6b8b', view: () => r, scale: () => 1, now: () => 7000,
            sel: { get: () => W2, set: x => { W2 = x; } },
            src: { page: () => Promise.reject(new Error('none')), get: (n, init) => fetch(n, init), bundle: () => '', image: () => null },
            frame: { mid, parent: V.scene, holder, touch: () => {}, chk: () => {}, fit: () => {} },
            usable: () => usable, tag, fx: { act: () => {}, buzz: () => {}, link: () => ({ ok: true }), why: () => '' }, note: () => {}, changed: () => {},
            card: { shared: true, move: x => moves.push(x) }, gate: { grab: () => G.grab, view: () => G.view }, title: () => 'The test network' });
          v2.reset('k3');
          v2.take(await (await fetch('/kset/net.bin')).arrayBuffer());
          for (let k = 0; k < 500 && v2.state !== 'ready' && v2.state !== 'failed'; k++) v2.load();
          const st = () => v2.step(now(), cam, true, true, -1), wait = ms => new Promise(res => setTimeout(res, ms));
          out.gates = [v2.canGrab(), v2.canView()]; G.grab = true; G.view = true; out.gates.push(v2.canGrab(), v2.canView()); usable = false; out.gates.push(v2.canGrab(), v2.cardCan()); usable = true;
          out.page = [pages.slice(), typeof PG.draw, typeof PG.sig, typeof PG.press];
          const sig0 = PG.sig();
          st();
          const i2 = h.i;
          v2.press({ id: 'w2', part: 'node', i: i2, point: p }, null, false); st();
          const e0 = v2.draws, beside = v2.card.position.toArray(), wpt = (x, y) => new T.Vector3(x, y, 0.004).applyMatrix4(v2.card.matrixWorld);
          const hitAt = (x, y) => { v2.card.updateMatrixWorld(true); const q = wpt(x, y); rc.set(cam.position, q.sub(cam.position).normalize()); return NETV.hit(rc); };
          const hb = hitAt(-0.2, 0.805), hx = hitAt(0.47, 0.805), hn = hitAt(0.3, -0.3);
          out.parts2 = [hb && hb.part, hx && hx.part, hn && hn.part, v2.card.pose()];
          // a hand's grip on its band, carried 0.3 m to the right: its place written while held (h: 1, ts) and as it is let go
          const c4 = {}, M = new T.Matrix4().makeTranslation(0, 1, 1);
          out.grip = NETV.grip(c4, hb, M);
          NETV.carry(c4, M.clone().setPosition(0.3, 1, 1)); st();
          const x1 = v2.card.position.x;
          NETV.letGo(c4); st();
          out.carried = [Math.round((x1 - beside[0]) * 1000) / 1000, moves.length, moves[0] && moves[0].h, moves[0] && moves[0].ts, moves[1] && moves[1].h, !!v2.card.pose(), !c4.dnC];
          out.echo = v2.card.shared(moves[1], false);
          // Back beside its cross, shown now; the room's place gliding there; a page's drag of the band; Back again
          const hk = hitAt(0.2, 0.805);
          out.back = hk && hk.part;
          out.room = v2.card.shared({ p: [0.6, 1.3, -0.4], q: [0, 0.3827, 0, 0.9239], ts: 9 }, true); st();
          const mid1 = v2.card.position.toArray();
          await wait(320); st();
          out.roomAt = [mid1[0] !== 0.6, v2.card.position.toArray().map(a => Math.round(a * 1000) / 1000), Math.round(v2.card.quaternion.y * 1e4) / 1e4];
          const hb2 = hitAt(-0.2, 0.805), n1 = moves.length;
          out.pg = NETV.pageGrab(hb2, rc);
          const rc2 = new T.Raycaster(rc.ray.origin.clone(), rc.ray.direction.clone().applyAxisAngle(new T.Vector3(0, 1, 0), -0.05));
          NETV.pageDrag(rc2); st(); NETV.pageUp(); st();
          out.dragged = [moves.length - n1, moves[moves.length - 2] && moves[moves.length - 2].h, moves[moves.length - 1] && moves[moves.length - 1].h, v2.card.position.x > 0.6];
          const hk2 = hitAt(0.2, 0.805);
          v2.press(hk2, null, false); st();
          out.backed = [hk2 && hk2.part, moves[moves.length - 1], v2.card.pose()];
          await wait(320); st();
          out.besideAgain = v2.card.position.toArray().map((a, k) => Math.abs(a - beside[k]) < 1e-3).every(Boolean);
          out.draws2 = [e0, v2.draws];
          // the card of your own: the node picked here; another's selection since leaves it; the menu page drawn, its signature
          // changed; the page's panel shown; Forget it on the panel; disposed: gone, the page taken away
          out.own = NETV.own();
          v2.select([i2 === 1 ? 2 : 1]); st();
          out.ownAfter = [NETV.own() && NETV.own().i, W2.n.slice()];
          const cv = document.createElement('canvas'); cv.width = 720; cv.height = 900; const g2 = cv.getContext('2d'), btns = [];
          const K = { ctx: g2, x: 34, y: 100, w: 652, h: 700, bw: 318, limited: false, font: (px, w) => `${w || 400} ${px}px sans-serif`, ink: '#fff', muted: '#aaa', faint: '#888', cyan: '#4df',
            fit: q => q, wrap: () => 28, button: (id, x, y, w, hh, label, o2) => btns.push([id, label, !!(o2 && o2.dis)]) };
          const end = PG.draw(K);
          out.menu = [end > 100, btns.map(b => b[0] + (b[2] ? ':off' : '')), sig0 !== PG.sig()];
          const el = NETV.ownEl();
          out.panel = [!!el, el && el.style.display, el && el.textContent.includes(v2.name(i2))];
          el.querySelector('button[title="Forget it"]').click();
          out.forgot = [NETV.own(), el.style.display];
          v2.press({ id: 'w2', part: 'node', i: i2, point: p }, null, false);
          const had = !!NETV.own();
          v2.dispose();
          out.gone2 = [had, NETV.own(), NETV.ownEl(), dropped, NETV.all.length];
          return out;
        } catch (e) { return { err: String(e && e.stack || e) }; }
      });
      ok(!nv.err && !Nv.errs.length, 'NETV in Chromium: made from engine.js\'s parts with no error', JSON.stringify([nv.err, Nv.errs.slice(0, 3)]));
      if (!nv.err) {
        ok(JSON.stringify(nv.stages) === JSON.stringify(['verify', 'read', 'hints', 'make', 'marks', 'prep']) && nv.state === 'ready' && nv.inMid && nv.box && nv.box.length === 3 && nv.all === 1 && nv.g === 1,
          'NETV: its stages one a call (verified, read, its hints, NETD made, the map\'s labels, made ready ahead), NETD in the frame\'s mid, the fitted box told', JSON.stringify([nv.stages, nv.state, nv.why]));
        ok(nv.hit && nv.hit.id === 'w1' && nv.hit.part === 'node' && nv.hit.i >= 0 && nv.hit.isV && nv.hit.keys === 'id i part dist point' && nv.pressed && nv.W && nv.W.fp && JSON.stringify(nv.W.n) === JSON.stringify([nv.hit.i]) && nv.W.at === 5000,
          'NETV: a ray from the eye meets a node (NETV.hit: plain fields, its viewer found by its id), pressed: selected alone through the sel hook, at the host\'s clock', JSON.stringify([nv.hit, nv.W]));
        ok(nv.card[0] && nv.card[1] && nv.card[2] === 1 && nv.card[3] === 'drawn' && nv.moved[0] === 1 && nv.moved[1] !== 0 && nv.moved[2],
          'NETV: the card shown beside the network, drawn once; the network moved and turned: the card follows, not drawn again', JSON.stringify([nv.card, nv.moved]));
        ok(JSON.stringify(nv.parts) === JSON.stringify(['close', 'link', 'card']), 'NETV: the card\'s cross, its link and its words met where the card draws them', JSON.stringify(nv.parts));
        ok(nv.open1[0] === 1 && nv.open1[1] && nv.open1[2] === 'opened' && nv.asked[0] === 'asked' && nv.asked[1] >= 1 && nv.asked[2] && nv.asked[3] === 1 && nv.asked[4] && nv.go[0] && nv.go[1] && nv.go[2] === 1 && nv.open2[0] === 2 && nv.open2[1] === 'opened' && nv.open2[2] && nv.open2[3] === 0,
          'NETV: the link opened at once from a page; from a hand asked first (a buzz, the card drawn again once), the second press kept for the trigger\'s release, which opens it', JSON.stringify([nv.open1, nv.asked, nv.go, nv.open2]));
        ok(nv.closed[0] === 0 && nv.closed[1] === 'closed' && !nv.closed[2] && JSON.stringify(nv.shift) === '[[3,4],[4]]', 'NETV: the cross clears (the card gone); shift puts nodes in and out', JSON.stringify([nv.closed, nv.shift]));
        ok(nv.tip[0] && nv.tip[1] && nv.tip[2] && nv.tip[3] === 1 && !nv.tipOff && nv.ray[0] && nv.ray[1] && nv.unusable[0] === null && nv.unusable[1] === false,
          'NETV: the tip over the node pointed at, its name set once; a hand\'s pick kept 100 ms; nothing met or pressed while it may not be used', JSON.stringify([nv.tip, nv.tipOff, nv.ray, nv.unusable]));
        ok(JSON.stringify(nv.reset) === JSON.stringify([['ready', true, true, true], null, 0, 0, null]),
          'NETV: made again after a remake; another pack (reset) lets go of the old one\'s asked link and words, and a trigger held on it opens nothing', JSON.stringify(nv.reset));
        { const g = nv.glideTouch[0] || [];
          ok(g.length >= 3 && g.slice(0, -1).every(x => x[0]) && g[g.length - 1][0] === false && g.every(x => x[1] === 1) && nv.glideTouch[1] >= 0,
            'NETV: the holder touched in every frame of a glide and in its last, where gliding() is already false (the studio\'s sweep found that move untouched: V1b); then not every frame', JSON.stringify(nv.glideTouch)); }
        { const L = nv.lbTouch || {};
          ok(L.group && L.grew >= 2 && L.grewTouched === L.grew && L.otherTouched === 0,
            'NETV: the holder touched once in each frame a labels\' page was made in update, and in no other frame while nothing glides (V1b\'s review)', JSON.stringify(L)); }
        { const m = (nv.mvStages || []).map(x => x[1]);
          ok(m.length >= 2 && m.every(x => typeof x === 'number' && x === m[0]),
            'NETD: moved() the same through the viewer\'s stages from make to ready: prep\'s stand-in thick band (made and let go in one call) not counted (V1b\'s review)', JSON.stringify(nv.mvStages)); }
        ok(nv.glide[0] && nv.glide[1] === 'ready' && nv.remake === 'make' && nv.gone[0] === 0 && nv.gone[1] && nv.gone[2] && nv.gone[3] === 0 && nv.gone[4] === null && nv.log.changed && nv.log.fx.includes('pick') && nv.log.fx.includes('click'),
          'NETV: another layout glides in place, another look remakes it; disposed: let go, its card taken away, a trigger held on it opens nothing', JSON.stringify([nv.glide, nv.remake, nv.gone, nv.log]));
        say(`NETV: stages ${nv.stages.join(', ')}; node ${nv.hit.i} met and selected, the card drawn ${nv.card[2]} time(s) for a selection and a move, links opened ${nv.open2[0]}`);
        // V2: the gates as hooks, the shared card (band, Back, its place by a hand, a page's drag and the room), never drawn
        // again by a move, the card of your own
        ok(JSON.stringify(nv.gates0) === '[false,false]' && JSON.stringify(nv.gates) === '[false,false,true,true,false,false]',
          'NETV (V2): no gate hooks, neither grab nor view; the hooks\' word otherwise, nothing while it may not be used', JSON.stringify([nv.gates0, nv.gates]));
        ok(JSON.stringify(nv.parts2) === '["band","close","card",null]' && nv.grip && nv.carried[0] === 0.3 && nv.carried[1] === 2 && nv.carried[2] === 1 && nv.carried[3] === 7000 && nv.carried[4] == null && nv.carried[5] && nv.carried[6] && nv.echo === false,
          'NETV (V2): a shared card\'s band and its cross on it met; a hand\'s grip carries it 0.3 m, its place written held (h: 1, the host\'s clock) and let go (no h); its echo changes nothing', JSON.stringify([nv.parts2, nv.grip, nv.carried, nv.echo]));
        ok(nv.back === 'back' && nv.room === true && nv.roomAt[0] && JSON.stringify(nv.roomAt[1]) === '[0.6,1.3,-0.4]' && nv.roomAt[2] === 0.3827,
          'NETV (V2): Back shown beside the cross once it stands away; the room\'s place glides there (250 ms)', JSON.stringify([nv.back, nv.room, nv.roomAt]));
        ok(nv.pg && nv.dragged[0] === 2 && nv.dragged[1] === 1 && nv.dragged[2] == null && nv.dragged[3] && nv.backed[0] === 'back' && nv.backed[1] === null && nv.backed[2] === null && nv.besideAgain,
          'NETV (V2): a page\'s drag of the band moves it (written held, then let go); Back: null written, beside the network again', JSON.stringify([nv.pg, nv.dragged, nv.backed, nv.besideAgain]));
        ok(nv.draws2[0] === 1 && nv.draws2[1] === 1, 'NETV (V2): carried, dragged, placed from the room and sent back, the card never drawn again', JSON.stringify(nv.draws2));
        ok(nv.own && nv.own.id === 'w2' && nv.own.ok && nv.own.pic === 'none' && nv.ownAfter[0] === nv.own.i && nv.ownAfter[1][0] !== nv.own.i && JSON.stringify(nv.page) === '[["netcard"],"function","function","function"]',
          'NETV (V2): the card of your own is the node picked here, kept through another\'s selection; its menu page added once (HOST.menuPage, netcard)', JSON.stringify([nv.own, nv.ownAfter, nv.page]));
        ok(nv.menu[0] && JSON.stringify(nv.menu[1]) === '["show","forget"]' && nv.menu[2] && nv.panel[0] && nv.panel[1] === 'flex' && nv.panel[2] && nv.forgot[0] === null && nv.forgot[1] === 'none' && nv.gone2[0] && nv.gone2[1] === null && nv.gone2[2] === null && nv.gone2[3] === 1 && nv.gone2[4] === 0,
          'NETV (V2): its menu page draws Show it and Forget it, its signature changed; the page\'s panel shows it, its cross forgets it; disposed: gone, the panel taken away, the page dropped', JSON.stringify([nv.menu, nv.panel, nv.forgot, nv.gone2]));
      }
      await Nv.page.close();
      // V3: the balls (a small network's nodes as spheres, one instanced draw): pick, hover and select the same as the
      // discs' on the same pack; their draws; layoutAt (two layouts held blended, seekable: no pick while blended, the
      // same places for the same arguments); fade; and NETV's choice by the node count (DRAW.netBalls, the hint nodeBalls
      // up to DRAW.netBallsMax, o.balls false never)
      ok(engine.includes('"netGen":'), 'engine.js carries netGen (else: node tools/engine/pack.mjs)');
      const Bl = await open('&look=discs');
      const bl = await Bl.page.evaluate(async () => {
        try {
          const V = window.__view, T = THREE, P = V.P, out = {}, R = V.renderer;
          V.net.group.visible = false;
          const A = V.NETD.make(P, { renderer: R, look: 'discs' }), B = V.NETD.make(P, { renderer: R, look: 'discs', balls: true });
          V.scene.add(A.group); V.scene.add(B.group);
          const o = new T.Vector3(0.01, 0.02, 3), p = new T.Vector3(), L0 = P.layout(0);
          const world = (net, i, L) => { net.inner.updateWorldMatrix(true, false); return p.set(L[3 * i], L[3 * i + 1], L[3 * i + 2]).applyMatrix4(net.inner.matrixWorld).clone(); };
          const diff = [];
          let met = 0, t = 10;
          for (let i = 0; i < P.n; i += 37) {
            const d = world(A, i, L0).sub(o).normalize(), d2 = world(B, i, L0).sub(o).normalize(), a = A.pick(o, d, 0.004), b = B.pick(o, d2, 0.004);
            const ha = A.hover(o, d, t, 0.003), hb = B.hover(o, d2, t, 0.003); t += 0.05;
            if (a >= 0) met++;
            if (a !== b || ha !== hb || Math.abs(d.dot(d2) - 1) > 1e-9) diff.push([i, a, b, ha, hb]);
          }
          const miss = [A.pick(o, new T.Vector3(1, 0, 0), 0.004), B.pick(o, new T.Vector3(1, 0, 0), 0.004)];
          const sa = A.select([5, 9]), sb = B.select([5, 9]);
          out.same = { met, diff: diff.slice(0, 5), miss, sel: [JSON.stringify(sa), JSON.stringify(sb)] };
          A.select([]); B.select([]); A.hover(o, new T.Vector3(1, 0, 0), 99); B.hover(o, new T.Vector3(1, 0, 0), 99);
          // their draws: the renderer's own count with only one of them on show
          const count = (on) => { A.group.visible = on === A; B.group.visible = on === B; R.info.reset(); R.render(V.scene, V.camera); return R.info.render.calls; };
          const sA = A.stats(), sB = B.stats();
          out.draws = [sA.mode, sA.draws, count(A), sB.mode, sB.draws, count(B), sB.balls];
          B.group.visible = true; A.group.visible = false;
          // layoutAt: blended half way between 0 and 1, then 1 alone, then seeking back
          const L1 = P.layout(1), L2 = P.layout(2), i = 77, q = new T.Vector3();
          // (layout b's place brought into layout a's fit: where b's own fit draws it, in a's units; a fit is the box centred,
          // its longest side the group's size)
          const box = l => { const b = P.head.layouts[l]; return { e: Math.max(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]) || 1, c: [0, 1, 2].map(a => (b.lo[a] + b.hi[a]) / 2) }; };
          const inA = (Lb, b, a, k) => { const fb = box(b), fa = box(a); return (Lb[k] - fb.c[k % 3]) * fa.e / fb.e + fa.c[k % 3]; };
          B.layoutAt(0, 1, 0.5);
          const mid = B.place(i, q).toArray(), want = [0, 1, 2].map(a => (L0[3 * i + a] + inA(L1, 1, 0, 3 * i + a)) / 2);
          // (drawn: the world place half way between the world places of the two layouts drawn alone, each in its own fit)
          const wMid = B.place(i, new T.Vector3()).applyMatrix4((B.inner.updateWorldMatrix(true, false), B.inner.matrixWorld)).toArray();
          B.layoutAt(0, 0, 0); const w0 = world(B, i, L0).toArray(); B.layoutAt(1, 1, 0); const w1 = world(B, i, L1).toArray(); B.layoutAt(0, 1, 0.5);
          const midW = Math.max(...wMid.map((v, a) => Math.abs(v - (w0[a] + w1[a]) / 2)));
          const dm = world(B, i, L0).sub(o).normalize();
          out.half = [B.blending(), B.gliding(), B.layoutNow(), Math.max(...mid.map((v, a) => Math.abs(v - want[a]))), B.pick(o, dm, 0.01), B.hover(o, dm, 50, 0.01), midW];
          B.layoutAt(0, 2, 0.3); const s1 = B.place(i, new T.Vector3()).toArray();
          B.layoutAt(1, 2, 0.8); B.layoutAt(2, 0, 0.1);
          B.layoutAt(0, 2, 0.3); const s2 = B.place(i, new T.Vector3()).toArray();
          out.seek = [JSON.stringify(s1) === JSON.stringify(s2), Math.max(...s1.map((v, a) => Math.abs(v - (L0[3 * i + a] + (inA(L2, 2, 0, 3 * i + a) - L0[3 * i + a]) * 0.3))))];
          B.layoutAt(0, 1, 1);
          A.layout(1, 10, 0);
          const d1 = world(A, i, L1).sub(o).normalize(), d1b = world(B, i, L1).sub(o).normalize();
          out.one = [B.blending(), B.layoutNow(), JSON.stringify(B.place(i, new T.Vector3()).toArray()) === JSON.stringify([L1[3 * i], L1[3 * i + 1], L1[3 * i + 2]]), A.pick(o, d1, 0.004), B.pick(o, d1b, 0.004)];
          B.layoutAt(1, 1, 0.4);
          out.same1 = [B.blending(), B.layoutNow()];
          B.layoutAt(0, 0, 0);
          out.back = [B.blending(), B.layoutNow(), B.pick(o, world(B, i, L0).sub(o).normalize(), 0.004) >= 0];
          // fade: the balls take their dithered twin below 1, the plain material at 1; the value said by stats
          B.fade(0.4); const f1 = [B.stats().fade, B.stats().draws];
          B.fade(1); out.fade = [f1, B.stats().fade, B.stats().draws];
          A.dispose(); B.dispose();
          // NETV's choice: a viewer made on each pack, as the studio and the stories make it
          const E = HOST.engine.parts, src = ['e1_head NETG', 'e1_head NETK', 'e1_head NETVS', 'e1_head netGen', 'e2_scene DRAW', 'e2_scene LABELD', 'e2_scene NETD', 'e2_scene NETV'].map(s => E[s.split(' ')[0]][s.split(' ')[1]]).join('\n');
          const { NETV, netGen, DRAW } = new Function('THREE', src + '\nreturn { NETV, netGen, DRAW };')(THREE);
          const mk = async (bytes, balls) => {
            const holder = new T.Object3D(), mid2 = new T.Group(); holder.add(mid2); V.scene.add(holder);
            const tag = () => { const o2 = new T.Object3D(); o2.userData.set = () => {}; o2.userData.drop = () => {}; return o2; };
            let W = null;
            const v = NETV.make({ id: 'b' + Math.random(), name: 'balls', renderer: R, basis: '../../basis/', col: '#46d9ff', view: () => ({ look: 'discs' }), scale: () => 1, now: () => 5000, balls,
              sel: { get: () => W, set: x => { W = x; } }, src: { page: () => Promise.reject(new Error('none')), get: () => Promise.reject(new Error('none')), bundle: () => '', image: () => null },
              frame: { mid: mid2, parent: V.scene, holder, touch: () => {}, chk: () => {}, fit: () => {} }, usable: () => true, tag, fx: { act: () => {}, buzz: () => {}, link: () => ({ ok: true }), why: () => '' },
              note: () => {}, changed: () => {} });
            v.reset('b'); v.take(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
            for (let k = 0; k < 800 && v.state !== 'ready' && v.state !== 'failed'; k++) v.load();
            const r = [v.state, v.balls, v.net && v.net.mode(), v.net && v.net.stats().balls && v.net.stats().balls.detail];
            v.dispose(); V.scene.remove(holder);
            return r;
          };
          const g = o2 => netGen.pack(Object.assign({ kind: 'ring', rounds: 0, layouts: ['ring'] }, o2));
          out.cap = { lim: [DRAW.netBalls, DRAW.netBallsMax], at: await mk(g({ n: DRAW.netBalls })), past: await mk(g({ n: DRAW.netBalls + 1 })), hint: await mk(g({ n: DRAW.netBalls + 1, balls: true })),
            off: await mk(g({ n: 400 }), false), on: await mk(g({ n: 400 })), small: await mk(g({ n: 400 }), true) };
          return out;
        } catch (e) { return { err: String(e && e.stack || e) }; }
      });
      if (bl.err) ok(false, 'V3: the balls in Chromium', bl.err);
      else {
        ok(bl.same.met > 10 && !bl.same.diff.length && bl.same.miss[0] === -1 && bl.same.miss[1] === -1 && bl.same.sel[0] === bl.same.sel[1],
          'NETD (V3): the balls picked, hovered and selected the same as the discs on the same pack (a node a ray meets, none past it, a selection\'s counts)', JSON.stringify(bl.same));
        ok(bl.draws[0] === 'discs' && bl.draws[3] === 'balls' && bl.draws[1] === bl.draws[4] && bl.draws[2] === bl.draws[1] && bl.draws[5] === bl.draws[4] && bl.draws[6] && bl.draws[6].n === small.P.n && bl.draws[6].detail === 1 && bl.draws[6].tris === 80 * small.P.n,
          'NETD (V3): the balls one instanced draw as the discs one draw (the renderer\'s own count); past 500 nodes 80 triangles a sphere', JSON.stringify(bl.draws));
        ok(bl.half[0] && bl.half[1] && bl.half[2] === 0 && bl.half[3] < 1e-4 && bl.half[4] === -1 && bl.half[5] === -1 && bl.half[6] < 1e-5,
          'NETD.layoutAt (V3): half way between two layouts each node half way (place: b brought into a\'s fit), drawn half way between where each layout alone draws it, blending, nothing picked or hovered', JSON.stringify(bl.half));
        ok(bl.seek[0] && bl.seek[1] < 1e-4 && JSON.stringify(bl.one) === JSON.stringify([false, 1, true, bl.one[3], bl.one[3]]) && bl.one[3] >= 0 && JSON.stringify(bl.same1) === '[false,1]' && JSON.stringify(bl.back) === '[false,0,true]',
          'NETD.layoutAt (V3): seekable (the same places for the same arguments, whatever came before); x 1 the second layout itself, picked as layout() picks; a layout with itself, and back to one, not blending', JSON.stringify([bl.seek, bl.one, bl.same1, bl.back]));
        ok(bl.fade[0][0] === 0.4 && bl.fade[1] === 1 && bl.fade[0][1] === bl.fade[2], 'NETD.fade (V3): its value said, the draws the same faded', JSON.stringify(bl.fade));
        const c = bl.cap;
        ok(c.lim[0] === 2000 && c.lim[1] === 10000 && JSON.stringify(c.at) === '["ready",true,"balls",1]' && JSON.stringify(c.past) === '["ready",false,"discs",null]' && JSON.stringify(c.hint) === '["ready",true,"balls",1]'
          && JSON.stringify(c.off) === '["ready",false,"discs",null]' && JSON.stringify(c.on) === '["ready",true,"balls",2]' && JSON.stringify(c.small) === '["ready",true,"balls",2]',
          'NETV (V3): spheres up to DRAW.netBalls (2,000) nodes, discs past it; the hint nodeBalls spheres up to DRAW.netBallsMax; balls false never; 320 triangles a sphere up to 500 nodes', JSON.stringify(c));
      }
      await Bl.page.close();
      // view.html's balls=1: drawn as spheres, the renderer's count its own, a node selected
      const Bv = await open('&look=discs&balls=1&sel=123&cam=0,0.3,1.6');
      const sv = await Bv.page.evaluate(() => Object.assign(window.__view.net.stats(), { calls: (window.__view.renderer.info.reset(), window.__view.renderer.render(window.__view.scene, window.__view.camera), window.__view.renderer.info.render.calls) }));
      ok(!Bv.errs.length && sv.mode === 'balls' && sv.calls === sv.draws, 'view.html balls=1 (V3): the discs drawn as spheres, the renderer\'s count the same as NETD\'s', JSON.stringify([Bv.errs.slice(0, 2), sv.mode, sv.draws, sv.calls]));
      if (process.env.NETS_PICS) await Bv.page.screenshot({ path: path.join(process.env.NETS_PICS, 'view-balls.png') });
      await Bv.page.close();
      const Gw = await open('&look=glow');
      const sg = await Gw.page.evaluate(() => window.__view.net.stats());
      ok(sg.mode === 'glow' && sg.draws === 2 && !Gw.errs.length, 'look=glow: every node in one additive draw', JSON.stringify(sg));
      await Gw.page.close();
      if (SET) {
        const Bg = await open('', '/big/');
        const sb = await Bg.page.evaluate(() => Object.assign(window.__view.net.stats(), { calls: window.__view.renderer.info.render.calls, pagesMs: window.__view.pagesMs, loadMs: window.__view.loadMs, fetchMs: window.__view.fetchMs, makeMs: window.__view.makeMs }));
        ok(!Bg.r.err && !Bg.errs.length && sb.loaded === sb.pages && sb.draws <= st.DRAW.draws, `--set in Chromium: ${sb.pages} pages read and drawn, ${sb.draws} draws`, JSON.stringify([Bg.r.err, Bg.errs.slice(0, 2), sb]));
        say(`--set in Chromium: the pack fetched in ${sb.fetchMs.toFixed(0)} ms, loaded in ${sb.loadMs.toFixed(1)} ms, NETD.make ${sb.makeMs.toFixed(0)} ms (its arrays and the pick grid); ${sb.pages} pages fetched and transcoded in ${(sb.pagesMs / 1000).toFixed(1)} s (one worker)`);
        if (process.env.NETS_PICS) await Bg.page.screenshot({ path: path.join(process.env.NETS_PICS, 'view-big.png') });
        await Bg.page.close();
      }
    } finally { await browser.close(); srv.close(); }
  }
}
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'}`);
process.exit(fails ? 1 : 0);
