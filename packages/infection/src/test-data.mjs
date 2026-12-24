// The numbers the story quotes, worked out again from what they come from and compared with INF_DATA.facts (sets/data.js).
//   node packages/infection/src/test-data.mjs
// proteins, links, partners, held, middle: from the map of our proteins (packages/ppicell/src/sets/pdata.js: Menche et al., Science 347:1257601, 2015)
// and flu-partners.json (IntAct), by models/core.mjs. letters: the lengths of the virus's eight segments as NCBI gives them, written out here
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { numbers } from './models/core.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8'); let bad = 0;
const is = (what, got, want) => { const ok = got === want; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'NO  '} ${what}: ${got}${ok ? '' : ', worked out ' + want}`); };
// (the outbreak's own numbers are not looked at here: its parts stand in as empty ones)
const run = { at: [0], fit: 0 }, F = new Function('AIRNET', 'EPI', read('sets/data.js') + '; return INF_DATA;')({ NET: { N: 0, E: 0 }, A: () => 0 }, { run: () => run, fit: () => ({ km: 0, d: 0 }) }).facts;
for (const k of ['proteins', 'links', 'partners', 'held', 'middle']) is(k, F[k], numbers[k]);
// influenza A virus A/Puerto Rico/8/1934 (H1N1): segments 1 to 8, NCBI NC_002023, NC_002021, NC_002022, NC_002017, NC_002019, NC_002018, NC_002016, NC_002020
is('letters', F.letters, [2341, 2341, 2233, 1778, 1565, 1413, 1027, 890].reduce((s, v) => s + v, 0));
// what the words say in round numbers
const say = JSON.parse(read('text.json')).strings; is('"about thirteen thousand letters" is true to a tenth', /about thirteen thousand letters/.test(say['ride.eight.say'].en) && Math.abs(F.letters / 13000 - 1) < .1, true);
is('the held are better connected than the middle one', numbers.held > numbers.middle, true);
is('the best known of the held reach more than half of the map', numbers.reach > numbers.proteins / 2, true);
console.log(bad ? `test-data: ${bad} wrong` : 'test-data: all as worked out'); process.exit(bad ? 1 : 0);
