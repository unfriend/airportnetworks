// About how long a built story's moments take on a Quest 3, from what one eye has to draw there, counted in software. It does
// not replace the headset (bench.mjs whole <key> measures the story): it says early which moment is too dear, and of what.
//   node tools/story/cost.mjs <key> [--at 30,95 | --every 4] [--top 12] [--whose]
// How it counts and what the prices are: count.mjs. The view is the headset's own (page.mjs). Exits 1 on a page error, and
// where a moment is over the story's limit (tools.json, cost.most; none declared: 85 % of a frame at 90 Hz, said and not a failure).
// Neither its milliseconds nor its order of the moments stand for a headset: set beside twelve stories run whole on a Quest 3 (26 December
// 2026, headset-runs part 157) they had next to nothing in common (correlation -0.3 to 0.5 in a story). It says what is drawn, and how much.
import fs from 'node:fs';
import { tool, fill, timesOf, told, secs } from './lib.mjs';
import { start } from './page.mjs';
import { COUNTER, REST, pricesOf, msOf, line } from './count.mjs';

const { S, V } = tool({ name: 'cost', usage: 'node tools/story/cost.mjs <key> [--at 30,95 | --every 4] [--top 12] [--whose]',
  about: 'Estimated graphics time of a story\'s moments on a Quest 3 (counted here, measured nowhere).',
  flags: {
    at: { type: 'string', value: '<s,s>', help: 'story seconds, or a:b:n (none: the story\'s own, else each chapter\'s middle)' },
    every: { type: 'number', over: 0, value: '<s>', help: 'the whole story, a moment every so many seconds (4 finds what the headset finds)' }, top: { type: 'number', least: 1, value: '<n>', help: 'only the dearest n' },
    whose: { type: 'boolean', help: 'whose the triangles are: each drawing of over 500, by set and name' }, json: { type: 'string', value: '<file>', help: 'every moment\'s numbers' },
  } });
const t0 = Date.now(), app = await start(), pg = await app.page(S.key, { w: 960, h: 540, bare: true, lens: 0 });
const quit = async code => { await app.end(); if (pg.errors.length) console.log('THE PAGE SAID\n' + pg.errors.join('\n').slice(0, 3000)); process.exit(pg.errors.length ? 1 : code); };
if (pg.dead) await quit(1);
if (!S.chapters.length) fill(S, await pg.facts());
const MANY = 200000;   // (triangles an eye: over it a place to look at, no failure)
const P = pricesOf(S.decl), said = S.decl.cost || {}, most = said.most || .85 * REST.frame, T = timesOf(S, V), res = [], done = told('moment', T.length), other = new Set();
/* global GL */
const WHOSE = () => () => { const o = []; for (const k in GL.sets) { const g = GL.sets[k].group; if (g.visible) g.traverseVisible(e => { if (!e.isMesh || !e.geometry) return; const G = e.geometry; o.push([k + '.' + (e.name || '?'), Math.round(Math.min(G.drawRange.count, G.index ? G.index.count : G.attributes.position.count) / 3 * (G.isInstancedBufferGeometry ? G.instanceCount : e.isInstancedMesh ? e.count : 1))]); }); } return o; };
await pg.put('__count', COUNTER, { prices: Object.keys(P) }); if (V.whose) await pg.put('__whose', WHOSE);
for (const s of T) {
  await pg.at(s);
  const c = await pg.p.evaluate(() => window.__k.seated(false, 1760, (S, t) => { window.__k.lit(S, t); return window.__count(); })), r = { s, ms: +msOf(c, P).toFixed(2), ...c }; res.push(r); for (const n of c.other || []) other.add(n);
  if (!V.top) console.log(line(`${+s.toFixed(2)} s`, c, P, most));
  if (V.whose) { const L = await pg.p.evaluate(() => window.__whose()); console.log(`    ${Math.round(L.reduce((a, b) => a + b[1], 0) / 1000)}k in ${L.length}: ${L.filter(x => x[1] >= 500).sort((a, b) => b[1] - a[1]).map(x => `${x[0]} ${(x[1] / 1000).toFixed(1)}`).join(', ')}`); }
  done();
}
if (V.top) for (const c of [...res].sort((a, b) => b.ms - a.ms).slice(0, V.top)) console.log(line(`${+c.s.toFixed(2)} s`, c, P, most));
if (V.json) fs.writeFileSync(V.json, JSON.stringify(res));
if (other.size) console.log(`(nobody has measured ${[...other].slice(0, 8).join(', ')}${other.size > 8 ? ` and ${other.size - 8} more` : ''} on a headset: counted at ${P.other} ms a layer; tools.json, cost.prices)`);
const over = res.filter(c => c.ms > most), many = res.filter(c => c.tris > MANY);
console.log(`${res.length} moments in ${secs(t0)}, ${over.length} over ${most.toFixed(1)} ms${said.most ? ' (the story\'s own limit: ' + said.why + ')' : ', 85 % of a frame at 90 Hz'}${over.length ? ': ' + over.map(c => +c.s.toFixed(2)).join(', ') : ''}; the dearest ${Math.max(...res.map(c => c.ms)).toFixed(1)} ms${many.length ? `; over ${MANY / 1000},000 triangles at ${many.map(c => +c.s.toFixed(2)).join(', ')} s (${Math.round(Math.max(...many.map(c => c.tris)) / 1000)},000 at most; --whose: whose they are)` : ''}. Read what is drawn, not the milliseconds: only the headset tells those (bench.mjs whole). An estimate, not a measurement`);
await quit(over.length && said.most ? 1 : 0);
