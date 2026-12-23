// The numbers the story quotes against the files they come from:  node packages/future/src/test-data.mjs
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), D = createRequire(import.meta.url)('./sets/data.js'), F = D.facts, N = D.net.N, G = D.place.iei;
const text = JSON.parse(fs.readFileSync(path.join(here, 'text.json'), 'utf8')), all = JSON.stringify(text);
let bad = 0, n = 0; const is = (what, a, b) => { n++; if (a !== b) { bad++; console.log(`FAIL ${what}: ${a}, not ${b}`); } };
is('immunity: the genes', G.length, F.ieiGenes);
is('immunity: the genes the map holds', G.filter(g => g.i < N).length, F.ieiInMap);
is('immunity: their clusters', new Set(G.map(g => g.c)).size, F.clusters);
is('immunity: their clinical groups', new Set(G.map(g => g.l)).size, F.categories);
is('immunity: a gene twice', new Set(G.map(g => g.s)).size, G.length);
is('the map: a symbol that stands for another protein', G.filter(g => g.i < N && D.net.sym[g.i] !== g.s).map(g => g.s).join(' '), '');
is('the map: every protein has a place', D.place.p.length, 3 * N);
is('the signal: its seeds are proteins of the map', D.place.seeds.every(i => i >= 0 && i < N), true);
// (the ATP synthase chapter's small print says how many of its proteins the map holds, and how many stand together)
const said = (text['complex.credits'] || text.strings && text.strings['complex.credits'] || {}).en || all, told = said.match(/proteins, (\d+) are in this map; the (\d+) that stand/) || [];
const notes = fs.readFileSync(path.join(here, 'notes', 'net.md'), 'utf8').match(/ATP synthase: (\d+) of its proteins are in the map\. (\d+) stand together/) || [];
is('ATP synthase: how many are in the map', told[1], notes[1]); is('ATP synthase: how many stand together', told[2], notes[2]);
// sizes and times on the tower's rulers (its brief: a complex 15 to 30 nm, a middling enzyme some ten turns a second, Bar-Even et al. 2011)
is('the tower: no complex of 100 nm, no reaction of 10 ms', /"tower\.s2":\{"en":"100 nm"|"tower\.u2":\{"en":"~10 ms"/.test(all), false);
console.log(`${n - bad} of ${n} checks passed`); process.exit(bad ? 1 : 0);
