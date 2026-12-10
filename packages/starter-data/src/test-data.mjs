// starter-data's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (STARTER_DATA_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/starter-data/src/test-data.mjs [--root <the app's folder>]
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';
import { spawnSync } from 'child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
// (the app's folder, which holds tools/engine/datak.mjs: --root <dir>, else the first folder up from here or from where the
// command runs)
const ri = process.argv.indexOf('--root'), up = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, 'tools', 'engine', 'datak.mjs'))) return p; if (path.dirname(p) === p) return null; } };
const app = ri >= 0 ? path.resolve(process.argv[ri + 1] || '.') : up(here) || up(process.cwd());
if (!app || !fs.existsSync(path.join(app, 'tools', 'engine', 'datak.mjs'))) { console.log('FAIL no tools/engine/datak.mjs found: run it from the folder of the app, or give that folder with --root <dir>'); process.exit(1); }
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = STARTER_DATA_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
// the data pack as the story looks it up (tools/engine/datak.mjs: DATAK's text run here): no fault (DATAK.check), the
// generator's own output (src/data/gen_data.mjs --check), every field read with its sources, every number shown with its
// source, and the numbers the generator worked out (facts) agreeing with the numbers looked up
const { DATAK } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'datak.mjs')).href);
const faults = DATAK.check(D);
ok(!faults.length, 'the pack has no fault (DATAK.check)', faults.join('; '));
const g = spawnSync(process.execPath, [path.join(here, 'data', 'gen_data.mjs'), '--check', '--root', app], { encoding: 'utf8' });
ok(g.status === 0, 'sets/data.js is what src/data/gen_data.mjs writes (--check)', (g.stdout || '') + (g.stderr || ''));
const L = DATAK.open(D);
ok(L.done && !L.failed, 'the pack opens, its deflated fields read (DATAK.open)', L.failed);
for (const k of L.keys()) { const f = L.field(k), c = L.col(k); ok(f.n > 0 && !!c && c.length === f.n * f.d, `${k}: ${f.n} item${f.n === 1 ? '' : 's'} of ${f.d}, from ${L.sourcesOf(k).map(s => s.id).join(' and ')}`); }
ok(L.shown().every(k => [...Array(L.n(k)).keys()].every(i => !!L.sourceOf(k, i))), `every number shown has its source (${L.shown().join(', ')})`);
ok(D.facts.gauges === L.n('gauge') && D.facts.gauges === L.n('rain') && D.facts.gauges === L.n('year'), 'facts.gauges is the number of gauges', D.facts.gauges);
ok(D.facts.months === L.field('rain').d && D.facts.months === (L.field('rain').cols || []).length, 'facts.months is the number of months a gauge (rain\'s columns)', D.facts.months);
ok(D.facts.sources === L.sources().length, 'facts.sources is the number of sources', D.facts.sources);
const read = [...Array(L.n('rain')).keys()].filter(i => DATAK.how(L.sourceOf('rain', i))[0] === 'read').length;
ok(D.facts.read === read, `facts.read is the number of gauges whose rain was read off a figure (${read})`, D.facts.read);
const yr = [...Array(L.n('year')).keys()].map(i => L.get('year', i)), w = D.facts.wettest;
ok(yr[w] === Math.max(...yr) && L.get('gauge', w) === D.facts.wettestName, `facts.wettest and wettestName: the gauge with the most rain in the year (${D.facts.wettestName}, ${L.text('year', w)})`, w);
const wm = [...Array(D.facts.months).keys()].map(j => L.get('rain', w, j));
ok(wm[D.facts.wetMonth] === Math.max(...wm), `facts.wetMonth: the wettest gauge's wettest month (${L.colName('rain', D.facts.wetMonth)})`, D.facts.wetMonth);
ok(yr.every((y, i) => Math.abs(y - [...Array(D.facts.months).keys()].reduce((a, j) => a + L.get('rain', i, j), 0)) < 0.06), 'each gauge\'s year is the sum of its months, to a tenth of a millimetre (the source sum)');
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
