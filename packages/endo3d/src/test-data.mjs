// The story's numbers in Node: what the voice and the panel say, against the study's data (packages/endo/src/sets/data.js) as sets/core.js
// reads it, and the models' own files against it. usage: node packages/endo3d/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), t0 = Date.now(), read = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/if \(typeof module !== 'undefined'\)[^\n]*/, '');
const ED = new Function('atob', ['../../endo/src/sets/data.js', 'sets/core.js'].map(read).join('\n') + '\n return ED;')(s => Buffer.from(s, 'base64').toString('latin1'));
const bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); }, say = JSON.parse(read('text.json')).strings, words = k => say[k + '.say'].en;
// a data file: its head (JSON) and its arrays
const file = n => { const b = fs.readFileSync(path.join(here, '../data', n + '.bin')), l = b.readUInt32LE(4), h = JSON.parse(b.subarray(8, 8 + l).toString('utf8').replace(/[\0 ]+$/, '')); return h; };
const F = ED.F, G = file('garden'), J = file('junction'), P = file('gap');
ok(ED.seeds.length === 35 && /thirty-five/.test(words('seeds.a')), `the seeds: ${ED.seeds.length}`);
ok(F.genes === 18306 && /eighteen thousand/.test(words('seeds.b')), `the proteins: ${F.genes}, links ${F.links}`);
ok(F.r === .8 && /four times out of five/.test(words('roots.a')), `the walk goes home at ${F.r} of its steps`);
for (const [k, n] of [[1, 34], [10, 29], [20, 10], [50, 2], [75, 1]]) ok(ED.groups(k) === n && ED.meet(k) === n, `with ${k} each the seeds stand in ${ED.groups(k)} groups, counted again from the neighbourhoods ${ED.meet(k)}`);
ok(ED.D.groups.k.every(k => ED.D.groups.k.indexOf(k) < 0 || k > F.hood || ED.meet(k) === ED.groups(k)), 'and so at every stored size up to ' + F.hood);
ok(/ten groups/.test(words('roots.c')) && /in two/.test(words('roots.c')) && /seventy-five/.test(words('roots.c')), 'the voice\'s groups: ten, two, one');
ok(F.module === 393 && F.found === 358 && ED.gene.length === 393 && /three hundred and ninety-three/.test(words('title.a')) && /three hundred and fifty-eight/.test(words('roots.d')), `the module: ${F.module} genes, ${F.found} of them found`);
ok(ED.cuts.length === 11 && /Eleven/.test(words('forks.c')), `the forks that count: ${ED.cuts.length}`); ok(ED.endo.length === 12 && ED.free.every(v => v > 0 && v <= 11), `twelve boughs, each set free by a fork: ${ED.free.join(' ')}`);
const n = ED.endo.map(e => { let c = 0; for (const g of ED.gene) if (g === e.id) c++; return c; }); ok(n.every((v, i) => v === ED.endo[i].n) && n.indexOf(Math.max(...n)) === 11, `genes an endotype: ${n.join(' ')}; the junction's is the largest`);
const at = s => { const i = ED.names.indexOf(s); return i < 0 || i >= ED.mod ? -1 : ED.gene[i]; }; ok(at('SLC25A1') === 1 && at('COLQ') === 2 && at('CHRNB1') === 5 && at('SCN4A') === 5 && at('SYT2') === 9, 'SLC25A1 in 1, COLQ in 2, CHRNB1 and SCN4A in 5, SYT2 in 9');
const homeless = ED.endo.filter(e => !e.place).map(e => e.id); ok(homeless.join() === '0,4,7' && /Nine of the twelve/.test(words('home.f')), `without a shared place: ${homeless.join(', ')}`);
ok(G.seeds.length === 35 && G.forks.length === 11, 'the garden: 35 seeds, 11 forks'); G.forks.forEach((f, i) => { const s = q => [...q].sort((a, b) => a - b).join(); const a = [s(f.sides[0]), s(f.sides[1])].sort().join('|'), b = [s(ED.cuts[i][0]), s(ED.cuts[i][1])].sort().join('|'); if (a !== b) ok(false, `fork ${i} parts ${a}, the data ${b}`); }); ok(true, 'each fork of the drawn tree parts the endotypes the data\'s fork does');
{ const f = G.no.find(x => x.sides.length), l = f.sides.flat().sort((a, b) => a - b).join(), e = [...ED.gene].flatMap((g, i) => (g === f.e ? [i] : [])).join(); ok(G.no.length === 12 && f.e === 9 && l === e, `the fork shown to fail parts the ${ED.endo[9].n} genes of endotype 9 (${f.n.join(' and ')}), which stays one`); ok(G.clouds.every(c => c.r < .9) && new Set(G.clouds.map(c => c.c.join())).size === 12, 'each bough has its own middle, for its label'); }
ok(J.gap > .04 && J.gap < .14, `the junction's gap is drawn ${(J.gap * 1000 / 50).toFixed(1)} times as wide as it is, or it would not be seen`); ok(P.pre - P.post - 2 * 2 > 45 && P.pre - P.post < 60 && /two thousand times/.test(words('gap.a')), `the gap between the walls: ${(P.pre - P.post - 4).toFixed(0)} nm, a hair (0.1 mm) two thousand times that`);
console.log(`${bad.length ? bad.length + ' failed' : 'all well'}, ${Date.now() - t0} ms`); process.exit(bad.length ? 1 : 0);
