// hello's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as the
// story reads it, and every number it quotes (HELLO_DATA.facts, FACTS in the text), each worked out again here from the
// links alone, by a breadth-first search of our own. Exits 1 on a failure; the last line sums it up.
// usage: node packages/hello/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = HELLO_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D, F = D && D.facts;
ok(D && F && typeof F === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries(F || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
// the ring: N people, each linked to the K/2 nearest on either side, so N K / 2 links
ok(D.N === 60 && D.K === 4 && F.n === D.N && F.k === D.K && F.links === D.N * D.K / 2 && D.links.length === F.links, 'the ring: 60 people, 4 friends each, 120 links', `${F.n} ${F.k} ${F.links}`);
ok(D.links.every(l => l.t !== l.i && D.ringD(l.i, l.t) > D.K / 2), 'a rewired link\'s new end is never the person nor one of their ring neighbours');
// the ring chapter's label (timeline.json's {lbl.friends}): a timeline label's words take no values (tools/engine/SPEC.md),
// so text.json names K in words of its own, as the story's word() writes it; change them when K changes
const W = JSON.parse(fs.readFileSync(path.join(here, 'text.json'), 'utf8')).strings['lbl.friends'];
const kWord = (['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][D.K] || String(D.K)).replace(/^./, c => c.toUpperCase());
ok(W && typeof W.en === 'string' && W.en.startsWith(`<b>${kWord} friends</b>`), `the ring's label (text.json lbl.friends) names the data's K: ${kWord} friends`, W && JSON.stringify(W));
// the network at p, made again here from the links (each link rewired when its draw is below p), and its numbers
const net = p => { const adj = Array.from({ length: D.N }, () => new Set()); for (const l of D.links) { const j = l.u < p ? l.t : l.j0; adj[l.i].add(j); adj[j].add(l.i); } return adj; };
const bfs = (adj, a) => { const d = new Array(D.N).fill(-1), q = [a]; d[a] = 0; for (let h = 0; h < q.length; h++) for (const j of adj[q[h]]) if (d[j] < 0) { d[j] = d[q[h]] + 1; q.push(j); } return d; };
function numbers(p) {
  const adj = net(p);
  let sum = 0, pairs = 0, most = 0, cl = 0, cn = 0;
  for (let a = 0; a < D.N; a++) {
    const d = bfs(adj, a);
    for (let b = a + 1; b < D.N; b++) if (d[b] >= 0) { sum += d[b]; pairs++; most = Math.max(most, d[b]); }
    const f = [...adj[a]];
    if (f.length >= 2) { let t = 0; for (let x = 0; x < f.length; x++) for (let y = x + 1; y < f.length; y++) if (adj[f[x]].has(f[y])) t++; cl += t / (f.length * (f.length - 1) / 2); cn++; }
  }
  return { avg: sum / pairs, most, clust: cl / cn, hops: bfs(adj, D.A0)[D.B0], rewired: D.links.filter(l => l.u < p).length };
}
const near = (a, b) => Math.abs(a - b) < 1e-9;
for (const [k, p] of [['none', 0], ['few', D.P1], ['all', 1]]) {
  const w = numbers(p), f = F[k];
  ok(near(f.avg, w.avg) && f.most === w.most && near(f.clust, w.clust) && f.hops === w.hops && f.rewired === w.rewired,
    `facts.${k} (p ${p}): ${f.avg.toFixed(2)} handshakes on average, ${f.hops} from A to B, ${Math.round(100 * f.clust)} % of friends' friends, ${f.rewired} links moved`, JSON.stringify({ f, w }));
}
// the claims the words make: on the ring itself half of anyone's friends' pairs are friends (3 (K - 2) / 4 (K - 1)) and A
// and B, across it, are 15 handshakes apart; a few shortcuts make it close and keep it local; every link moved, no longer local
ok(near(F.none.clust, 0.5) && F.none.hops === 15 && D.B0 - D.A0 === D.N / 2, 'the ring: half of friends\' friends know each other; A and B across it 15 handshakes apart');
ok(F.few.rewired > 0 && F.few.rewired < F.links / 10 && F.few.avg < F.none.avg * 0.75 && F.few.hops < F.none.hops && F.few.clust > F.none.clust * 0.75,
  'a few shortcuts: the average falls by more than a quarter, A to B too, while friends\' friends stay within a quarter of the ring\'s');
ok(F.all.clust < F.few.clust / 3 && F.all.avg <= F.few.avg + 0.5, 'every link moved: close, but friends\' friends rarely know each other');
// the shortest chain (path) and the rewiring level it is keyed by
const pth = D.path(D.P1, D.A0, D.B0), adj = net(D.P1);
ok(pth && pth[0] === D.A0 && pth[pth.length - 1] === D.B0 && pth.length - 1 === F.few.hops && pth.every((x, i) => !i || adj[pth[i - 1]].has(x)), 'path: a chain of friends from A to B, as long as facts.few.hops');
ok([0, 0.01, D.P1, 0.3, 1].every(p => near(D.pOf(D.levelOf(p)), p)), 'pOf and levelOf undo each other');
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
