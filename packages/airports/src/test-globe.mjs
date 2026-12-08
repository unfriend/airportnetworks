// The airports story's own test (no browser): its globe as this story, the pass story and the exposome paste it
// (sets/model.js, from its line 'const NET_B64=' on), run in Node: the counts the story is about (3,214 airports, 18,858
// routes, 25 communities in ten groups), London to New York one route, Ushuaia to Tiksi's shortest path; its graph maths on
// the shared NETG and MATHS (sets/netk.js, since 7 December 2026) against the story's own copies they replaced
// (sets/graph.js, which the protein and pass stories still paste): every distance, search order, shortest path (the ties
// among equally short ones too), count of shortest paths, share of pairs connected, largest part, routes lost and random
// number the same, on the real network and on small ones with repeated routes and loops; and the chapters
// and the narration's timing (both in timeline.json since 7 December 2026: its chapters and its narration, which the shared
// part tlNarration makes NARRATION_SYNC and NARRATION_ENDS) as the human recording packages/airports/audio/narration.mp3 has them: every
// chapter's start and end on the recording's clock as the hand-written story had them, to the millisecond (the table
// below was read from that story's main.js before its rewrite on the shared engine, December 2026).
// usage: node packages/airports/src/test-globe.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import crypto from 'crypto';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const bad = [], ok = m => console.log('ok   ' + m), no = m => { bad.push(m); console.log('FAIL ' + m); };
const check = (c, m) => (c ? ok(m) : no(m));

// ---- the globe's network and maths
// the shared parts the story's head takes (engine/e1_head.js: MATHS, NETG), their very text (tools/engine/parts.mjs)
const { parts } = await import(pathToFileURL(path.join(here, '../../../tools/engine/parts.mjs')).href);
const head = parts('e1_head'), MATHS = new Function(head.get('MATHS') + '\nreturn MATHS;')(), NETG = new Function(head.get('NETG') + '\nreturn NETG;')();
// sets/model.js with a file in place of its line //@@GRAPH@@: sets/netk.js, as src/build.mjs pastes it (the story's), or
// sets/graph.js, as the protein and pass stories' builds paste it (the copies netk.js replaced)
const model = fs.readFileSync(path.join(here, 'sets/model.js'), 'utf8'), at = model.search(/^const NET_B64=/m);
check(at > 0, 'sets/model.js has its line "const NET_B64="');
const THREE = new Proxy({}, { get: () => function () { return {}; } });   // (the scene is never built here)
const withGraph = f => model.replace('//@@GRAPH@@\n', () => fs.readFileSync(path.join(here, 'sets', f), 'utf8'));
const globe = (f, more = '') => vm.runInNewContext(`(function (HOST) {\n${withGraph(f).slice(at)}\nreturn { NET, A, STATS, HOP_DIST, COMM_NAMES, bfs, bestPath, connectivity, mulberry, permutation, matches, findAirport, km${more} };\n})`,
  { THREE, MATHS, NETG, Math, console, Float32Array, Int32Array, Int16Array, Float64Array, Uint8Array, Uint16Array, Uint32Array, Map, Set, Array, Object, JSON,
    Number, String, TextDecoder, atob: s => Buffer.from(s, 'base64').toString('binary'), document: {}, getComputedStyle: () => ({}) })({});
const src = withGraph('netk.js'), M = globe('netk.js', ', netGraph'), M0 = globe('graph.js');
const { NET } = M;
check(NET.N === 3214, `3,214 airports (${NET.N})`);
check(NET.E === 18858, `18,858 routes (${NET.E})`);
check(M.COMM_NAMES.length === 10 && M.STATS.nComm === 25, `25 communities, shown as 9 and the smaller clusters (${M.STATS.nComm})`);
const lhr = M.A('LHR'), jfk = M.A('JFK');
check(Array.from(NET.adj.slice(NET.adjS[lhr], NET.adjS[lhr + 1])).includes(jfk), 'London Heathrow to New York JFK is one route');
const r = M.bestPath(M.A('USH'), M.A('IKS'));
check(r && r.path.length > 2, `Ushuaia to Tiksi: ${r ? r.path.length - 1 : 'no'} flights (${r ? r.path.map(i => NET.code[i]).join(' ') : ''})`);
check(M.findAirport('amsterdam') === M.A('AMS'), 'the search finds Amsterdam by its city');
check(Math.abs(M.connectivity(new Uint8Array(NET.N)).pairs - 1) < 0.05, 'nearly every pair of airports connected with none closed');

// ---- the graph maths on NETG and MATHS (M, sets/netk.js) against the story's own copies (M0, sets/graph.js)
const N = NET.N, same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);   // (values: an Int16Array against an Int32Array ...)
const G = M.netGraph();
check(same(G.ro, NET.adjS) && same(G.rn, NET.adj) && same(M0.NET.adj, NET.adj), 'NETG\'s graph lists each airport\'s neighbours in NET.adj\'s order (so ties go the same way)');
// the closures tried: none, the story's (100 at random, the 25 to 100 most central), explore's curve (every 10 up to 300
// by betweenness, by routes and four shuffles), and 20 at random of random sizes (a seeded draw)
const mask = list => { const m = new Uint8Array(N); for (const i of list) m[i] = 1; return m; };
const R = MATHS.rng(2026), perms = [7, 11, 12, 13].map(k => M.permutation(k)), closures = [['none', null], ['the story\'s random 100', NET.rndFlag]];
for (const k of [25, 50, 75, 100]) closures.push([`the ${k} most central`, mask(NET.btwOrd.slice(0, k))]);
for (let k = 10; k <= 300; k += 10) closures.push([`${k} by betweenness`, mask(NET.btwOrd.slice(0, k))], [`${k} by routes`, mask(NET.degOrd.slice(0, k))], ...perms.map((p, j) => [`${k} shuffled (${j})`, mask(p.slice(0, k))]));
for (let j = 0; j < 20; j++) { const k = Math.floor(R() * 1500); closures.push([`${k} at random`, mask(Array.from({ length: k }, () => Math.floor(R() * N)))]); }
// the random numbers and the shuffles made of them
let rOff = 0;
for (const seed of [1, 3, 5, 6, 7, 9, 11, 12, 13, 2026, -5, 0x7fffffff]) { const a = M.mulberry(seed), b = M0.mulberry(seed); for (let i = 0; i < 10000; i++) if (a() !== b()) { rOff++; break; } }
check(!rOff && [7, 11, 12, 13].every((k, j) => same(perms[j], M0.permutation(k))), 'mulberry (MATHS.rng) gives the copy\'s numbers, 10,000 of each of 12 seeds, and permutation(7, 11, 12, 13) the same shuffles');
// what stays joined, under every closure
let cOff = 0;
for (const [name, m] of closures) {
  const a = M.connectivity(m || new Uint8Array(N)), b = M0.connectivity(m || new Uint8Array(N));
  if (a.pairs !== b.pairs || a.lcc !== b.lcc || a.lost !== b.lost) { cOff++; if (cOff < 4) console.log(`     ${name}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`); }
}
check(!cOff, `connectivity: the share of pairs connected, the largest part and the routes lost the same under all ${closures.length} closures (${cOff ? cOff + ' differ' : 'exactly'})`);
// the search from every airport, with no closures and under three (its distances, its order, how many it reaches)
const some = [closures[0], closures[1], closures[5], closures[closures.length - 1]];
let sOff = 0, sN = 0;
for (const [, m] of some) for (let s = 0; s < N; s++, sN++) {
  const a = M.bfs(s, m), b = M0.bfs(s, m);
  if (a.n !== b.n || !same(a.dist, b.dist) || !same(a.order, b.order)) sOff++;
}
check(!sOff, `bfs: every airport's distances, search order and reach the same, ${sN.toLocaleString('en-GB')} searches (${sOff ? sOff + ' differ' : 'all'})`);
// shortest paths: from every airport to two others with no closures, from every third to one other under each of the three
// closures, and the story's own pairs. How many had several shortest paths (the hubs' weight decides) and how many of those
// chose a step of their path between neighbours as heavy (then the one met first in NET.adj's order wins: the row order
// matters). (tie: the copies' recurrence again, only to find such a step on the path chosen)
const tie = (s, path, m) => {
  const t = path[path.length - 1], { dist, order, n } = M0.bfs(s, m), sc = new Float64Array(N).fill(-Infinity), even = new Uint8Array(N);
  sc[s] = 0;
  for (let q = 1; q < n; q++) {
    const v = order[q]; if (dist[v] > dist[t]) break;
    let b = -Infinity, c = 0;
    for (let x = NET.adjS[v]; x < NET.adjS[v + 1]; x++) { const u = NET.adj[x]; if (dist[u] !== dist[v] - 1) continue; const y = sc[u] + (u === s ? 0 : Math.log(NET.deg[u])); if (y > b) { b = y; c = 1; } else if (y === b) c++; }
    sc[v] = b; even[v] = c > 1 ? 1 : 0;
  }
  return path.some(v => even[v]);
};
const pairs = [];
for (let s = 0; s < N; s++) pairs.push([s, (s * 7919 + 13) % N, null], [s, (s * 104729 + 7) % N, null]);
for (const [, m] of some.slice(1)) for (let s = 0; s < N; s += 3) pairs.push([s, (s * 15485863 + 101) % N, m]);
for (const [a, b] of [['USH', 'IKS'], ['LHR', 'JFK'], ['AMS', 'SYD'], ['ATL', 'ANC']]) pairs.push([M.A(a), M.A(b), null], [M.A(a), M.A(b), NET.rndFlag]);
let pOff = 0, multi = 0, tied = 0, none = 0;
for (const [s, t, m] of pairs) {
  const a = M.bestPath(s, t, m), b = M0.bestPath(s, t, m);
  if (!a !== !b || (a && (a.count !== b.count || !same(a.path, b.path)))) { pOff++; if (pOff < 4) console.log(`     ${NET.code[s]} to ${NET.code[t]}: ${a && a.path.join(' ')} against ${b && b.path.join(' ')}`); continue; }
  if (!a) { none++; continue; }
  if (a.count > 1) { multi++; if (tie(s, a.path, m)) tied++; }
}
check(!pOff, `bestPath: every path and count the same, ${pairs.length.toLocaleString('en-GB')} pairs (${pOff ? pOff + ' differ' : 'all'}; ${multi.toLocaleString('en-GB')} with several shortest paths, ${tied.toLocaleString('en-GB')} of them with a step chosen between neighbours as heavy, ${none} with no path)`);
check(multi > 1000 && tied > 20, 'the pairs tried hold many equal-length ties, and some steps chosen between neighbours as heavy');
// the same on small networks the real one lacks: routes repeated and routes from an airport to itself (a loop sits once in
// NETG's row of its airport, twice in NET.adj's, as model.js decodes it), 30 seeded ones of 24 airports and 60 routes,
// about a quarter closed in half the closures. NET as model.js makes it (adjS, adj, deg the count of its row)
const small = seed => {
  const Rs = MATHS.rng(seed), n = 24, eu = [], ev = [];
  // (every seventh route a loop, every fifth the route before it again, both ways round in turn; besides, a loop and a
  // route twice in every one)
  for (let k = 0; k < 60; k++) {
    const a = Math.floor(Rs() * n), b = k % 7 ? Math.floor(Rs() * n) : a;
    if (k % 5 || !k) { eu.push(a); ev.push(b); } else { const j = eu.length - 1, w = k % 10 ? 0 : 1; eu.push(w ? ev[j] : eu[j]); ev.push(w ? eu[j] : ev[j]); }
  }
  eu.push(3, 5, 5); ev.push(3, 7, 7);
  const E = eu.length, cnt = new Int32Array(n + 1);
  for (let e = 0; e < E; e++) { cnt[eu[e] + 1]++; cnt[ev[e] + 1]++; }
  for (let i = 0; i < n; i++) cnt[i + 1] += cnt[i];
  const adjS = cnt.slice(), adj = new Int32Array(2 * E), fill = cnt.slice(0, n), deg = new Int32Array(n);
  for (let e = 0; e < E; e++) { adj[fill[eu[e]]++] = ev[e]; adj[fill[ev[e]]++] = eu[e]; }
  for (let i = 0; i < n; i++) deg[i] = Math.max(1, adjS[i + 1] - adjS[i]);
  return { N: n, E, eu: Int32Array.from(eu), ev: Int32Array.from(ev), adjS, adj, deg, Rs };
};
const withNet = (f, net) => new Function('NET', 'NETG', 'MATHS', fs.readFileSync(path.join(here, 'sets', f), 'utf8') + '\nreturn { bfs, bestPath, connectivity };')(net, NETG, MATHS);
let lOff = 0, lN = 0, lLoops = 0, lTwice = 0;
for (let seed = 1; seed <= 30; seed++) {
  const net = small(seed), a = withNet('netk.js', net), b = withNet('graph.js', net), n = net.N;
  for (let e = 0; e < net.E; e++) { if (net.eu[e] === net.ev[e]) lLoops++; else for (let f = 0; f < e; f++) if (Math.min(net.eu[e], net.ev[e]) === Math.min(net.eu[f], net.ev[f]) && Math.max(net.eu[e], net.ev[e]) === Math.max(net.eu[f], net.ev[f])) { lTwice++; break; } }
  const cl = [null, ...Array.from({ length: 6 }, (_, j) => Uint8Array.from({ length: n }, () => (net.Rs() < (j % 2 ? 0.25 : 0.1) ? 1 : 0)))];
  for (const m of cl) {
    const x = a.connectivity(m || new Uint8Array(n)), y = b.connectivity(m || new Uint8Array(n));
    lN++; if (x.pairs !== y.pairs || x.lcc !== y.lcc || x.lost !== y.lost) lOff++;
    for (let s = 0; s < n; s++) {
      const p = a.bfs(s, m), q = b.bfs(s, m);
      lN++; if (p.n !== q.n || !same(p.dist, q.dist) || !same(p.order, q.order)) lOff++;
      for (let t = 0; t < n; t++) { const u = a.bestPath(s, t, m), v = b.bestPath(s, t, m); lN++; if (!u !== !v || (u && (u.count !== v.count || !same(u.path, v.path)))) lOff++; }
    }
  }
}
check(!lOff && lLoops >= 30 && lTwice >= 30, `with repeated routes (${lTwice}) and loops (${lLoops}), 30 small networks: connectivity, bfs and bestPath the same, ${lN.toLocaleString('en-GB')} calls (${lOff ? lOff + ' differ' : 'all'})`);

// ---- the chapters and the narration's timing: [key, story start, story end, start and end on the recording's clock]
// (the timeline as data: CH is tlChapters(), NARRATION_SYNC and NARRATION_ENDS its narration's sync and ends, tlNarration)
const TL = JSON.parse(fs.readFileSync(path.join(here, 'timeline.json'), 'utf8')), ch = TL.chapters;
const sync = TL.narration.sync, ends = TL.narration.ends;
const narrT = o => { for (let i = 1; i < sync.length; i++) if (o <= sync[i][1]) { const [n0, o0] = sync[i - 1], [n1, o1] = sync[i]; return n0 + (n1 - n0) * (o - o0) / (o1 - o0); } return sync[sync.length - 1][0] + (o - sync[sync.length - 1][1]); };
const OLD = [['title', 0, 11, 0, 16.8], ['nodes', 11, 26, 16.8, 38.8], ['edges', 26, 48, 38.8, 61.8], ['degree', 48, 68, 61.8, 77.8],
  ['hubs', 68, 86, 77.8, 104.8], ['paths', 86, 116, 104.8, 137.8], ['betweenness', 116, 142, 137.8, 166.8], ['communities', 142, 166, 166.8, 179.8],
  ['robustness', 166, 202, 179.8, 217.5405], ['outro', 202, 216, 217.5405, 231.4]];
check(JSON.stringify(ch.map(c => [c.key, c.a, c.b])) === JSON.stringify(OLD.map(w => w.slice(0, 3))), 'the ten chapters, their keys and story times');
console.log('     chapter       old start  new start   old end    new end');
let off = 0;
for (const [k, a, b, na, nb] of OLD) {
  const sa = narrT(a), sb = narrT(b), d = Math.max(Math.abs(sa - na), Math.abs(sb - nb));
  if (d > 0.0005) off++;
  console.log(`     ${k.padEnd(12)} ${na.toFixed(3).padStart(9)} ${sa.toFixed(3).padStart(10)} ${nb.toFixed(3).padStart(9)} ${sb.toFixed(3).padStart(10)}${d > 0.0005 ? '  OFF' : ''}`);
}
check(!off, `each chapter starts and ends on the recording's clock where it did (${off ? off + ' off' : 'all within 1 ms'})`);
check(sync.length === 38 && sync[sync.length - 1][0] === 231.4 && sync[sync.length - 1][1] === 216, `NARRATION_SYNC: 38 pairs, ending at 231.4 s (${sync.length})`);
check(ends.robustness === 219.3 && ends.title === 17.15 && Object.keys(ends).length === 8, 'NARRATION_ENDS: each chapter\'s words end where they did');
// the tables pinned to the hand-written story's (git show e50d903:packages/airports/main.js): a hash of each, as JSON
const pin = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
check(pin(sync) === '6ac47ad89df4eaa2' && pin(ends) === 'd878674bf90c73e9' && pin(ch.map(c => [c.key, c.name, c.a, c.b])) === 'e081088fac8ad894', 'NARRATION_SYNC, NARRATION_ENDS and CH entry for entry as in the hand-written story (e50d903)');

// ---- the built file holds the globe as it is, and the narration's timing as the file has it
const main = fs.readFileSync(path.join(here, '../main.js'), 'utf8');
check(main.includes(src.slice(at).trimEnd()), 'main.js holds sets/model.js unchanged, sets/netk.js in its line //@@GRAPH@@ (node packages/airports/src/build.mjs if not)');
const pasted = JSON.parse(/^const TIMELINE = (\{.*\});$/m.exec(main)[1]);
check(JSON.stringify(pasted.narration) === JSON.stringify({ sync, ends }) && /^\/\/#use tlNarration$/m.test(main) && !/const NARRATION_SYNC = /.test(main),
  'main.js holds the narration\'s timing in TIMELINE and takes tlNarration, no table of its own (node packages/airports/src/build.mjs if not)');
console.log(bad.length ? `${bad.length} failed` : 'all passed');
process.exit(bad.length ? 1 : 0);
