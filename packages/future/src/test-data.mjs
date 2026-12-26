// The numbers the story quotes against the files they come from:  node packages/future/src/test-data.mjs
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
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
// the city's three diseases (models/city.mjs): on this map the first two overlap and the third lies apart, as the panel says (the separation of
// Menche et al. 2015: the mean shortest way between two groups of genes less the mean within them)
{ const src = fs.readFileSync(path.join(here, 'models', 'city.mjs'), 'utf8'), genes = k => (src.match(new RegExp(`^  ${k}: '([^']+)'`, 'm')) || ['', ''])[1].split(' '), I = {}, seen = new Map();
  for (const k of ['ms', 'ra', 'px']) { const g = genes(k); is(`the city: a gene of ${k} twice`, new Set(g).size, g.length); I[k] = g.map(s => D.net.ix.get(s)).filter(i => i !== undefined); is(`the city: ${k} has its genes in the map`, I[k].length >= 25, true); }
  const from = i => { if (!seen.has(i)) { const d = new Int16Array(N).fill(-1), q = [i]; d[i] = 0; for (let h = 0; h < q.length; h++) for (const j of D.net.partners(q[h])) if (d[j] < 0) { d[j] = d[q[h]] + 1; q.push(j); } seen.set(i, d); } return seen.get(i); };
  const mean = (A, B) => { const w = []; for (const [X, Y] of A === B ? [[A, A]] : [[A, B], [B, A]]) for (const a of X) { const d = from(a); let m = Infinity; for (const b of Y) if ((A !== B || a !== b) && d[b] >= 0) m = Math.min(m, d[b]); if (m < Infinity) w.push(m); } return w.reduce((s, v) => s + v, 0) / w.length; };
  const apart = (a, b) => mean(I[a], I[b]) - (mean(I[a], I[a]) + mean(I[b], I[b])) / 2;
  is('the city: multiple sclerosis and rheumatoid arthritis overlap', apart('ms', 'ra') < 0, true); is('the city: the peroxisomal disorders lie apart from both', Math.min(apart('ms', 'px'), apart('ra', 'px')) > 1, true); }
// the balls of the planet's air and clouds (sets/planet.js makes them itself, a strip of a face a turn): three.js's own, number for number
{ const c = vm.createContext({}), src = fs.readFileSync(path.join(here, 'sets', 'planet.js'), 'utf8'), cut = src.slice(src.indexOf('  function* ball(d) {')); c.self = c.window = c;
  vm.runInContext(fs.readFileSync(path.join(here, '..', '..', '..', 'three.min.js'), 'utf8'), c); vm.runInContext(cut.slice(0, cut.indexOf('\n  }\n') + 5) + ';globalThis.ball = ball;', c);
  for (const d of [0, 3, 12]) { const it = c.ball(d); let r; while (!(r = it.next()).done); const a = r.value.attributes.position.array, b = new c.THREE.IcosahedronGeometry(1, d).attributes.position.array; is(`the planet: a ball of detail ${d} has three.js's corners`, a.length, b.length); is(`the planet: a ball of detail ${d}, corners elsewhere than three.js's`, a.reduce((k, v, i) => k + (v !== b[i]), 0), 0); } }
console.log(`${n - bad} of ${n} checks passed`); process.exit(bad ? 1 : 0);
