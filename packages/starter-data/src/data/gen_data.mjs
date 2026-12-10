// The story's data pack, made in Node (tools/engine/SPEC.md, "Data and sources (S5)"; tools/packages/AUTHORING.md, section
// 20): it reads the numbers, packs each field (tools/engine/datak.mjs's packField: codes of a type, how to make them numbers
// again, deflated where large), names each field's sources and writes sets/data.js, which the story looks up with DATAK and
// never computes from. Every number the story shows comes from here, and every source it lists is written here.
// The template's numbers are made up: a made-up island's rain, eight gauges and twelve months, drawn from a seed, as if six
// gauges came with a log and two only as a chart that two people read off. A story of yours reads the authors' files here
// instead (never kept in the repository: only what this writes is), and writes the sources as they are.
// usage: node packages/<key>/src/data/gen_data.mjs [--check] [--root <the app's folder>]
//   --check: exits 1 if sets/data.js is not what this writes (the starter's test runs it)
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), ri = args.indexOf('--root');
// (the app's folder, which holds tools/engine/datak.mjs: --root <dir>, else the first folder up from here)
const up = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, 'tools', 'engine', 'datak.mjs'))) return p; if (path.dirname(p) === p) return null; } };
const app = ri >= 0 ? path.resolve(args[ri + 1] || '.') : up(here) || up(process.cwd());
if (!app) { console.log('no tools/engine/datak.mjs found: run it inside the app\'s folder, or give that folder with --root <dir>'); process.exit(1); }
const { packField, packText, DATAK } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'datak.mjs')).href);
const NAME = 'STARTER_DATA_DATA', OUT = path.join(here, '..', 'sets', 'data.js');

// ---- the numbers (made up: a seeded draw, the same every run)
let seed = 11;
const rng = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// the gauges: a name, where it stands on the model (metres from the middle, east and south) and how wet its place is
// (millimetres in an average month); log: whether it came with a log (else read off the chart)
const GAUGES = [
  ['North Point', 0.05, -0.62, 90, true], ['Harbour', 0.48, -0.18, 68, true], ['Old Mill', 0.18, 0.22, 82, true],
  ['High Moor', -0.22, -0.12, 128, false], ['Lighthouse', 0.6, 0.34, 72, true], ['West Bay', -0.58, 0.18, 112, true],
  ['Ridge Top', -0.3, 0.46, 140, false], ['Ferry Pier', 0.22, 0.6, 64, true],
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// how wet each month is against the year's average (wet winters, drier summers)
const SEASON = [1.35, 1.1, 1.0, 0.75, 0.6, 0.55, 0.6, 0.75, 0.95, 1.25, 1.4, 1.45];
const rain = GAUGES.flatMap(g => SEASON.map(s => Math.round(g[3] * s * (0.88 + 0.24 * rng()) * 10) / 10));
// each gauge's year: the sum of its twelve months, worked out here, once (to a tenth of a millimetre, as the months)
const year = GAUGES.map((g, i) => Math.round(rain.slice(12 * i, 12 * i + 12).reduce((a, b) => a + b, 0) * 10) / 10);

// ---- the sources: who, what, where, how its numbers were got, what they are shown under (DATAK.check says what is missing).
// example: true on every source here, the sums too (worked out from made-up numbers): the Sources tab then says made up
// beside each, whatever its how (a log made up reads "the authors' own numbers (made up)"); a story of yours drops it
const sources = [
  { id: 'log', label: 'Example gauge log', by: 'An example weather group', what: 'Monthly rain at six gauges, in millimetres, and where each gauge stands',
    where: 'A table made up for the template', kind: 'example', how: 'authors', permission: 'Made up for the template: no permission needed', example: true },
  { id: 'chart', label: 'Example chart 2', by: 'An example weather group', what: 'Monthly rain at two gauges with no log, in millimetres',
    where: 'A bar chart made up for the template', kind: 'figure', how: 'read', readers: 2, permission: 'Made up for the template: no permission needed',
    note: 'Each bar read by two readers; where they differed, the mean of the two', example: true },
  { id: 'sum', label: 'The yearly sums', by: 'This story\'s generator, from made-up numbers', what: 'Each gauge\'s yearly rain, the sum of its twelve months',
    where: 'Worked out from the two sources above when the data was made, never in the app', how: 'computed', permission: 'As the numbers it is worked out from',
    example: true },
];
const from = GAUGES.map(g => (g[4] ? 0 : 1));   // (each gauge's source in rain's list: 0 the log, 1 the chart)
const fields = {
  gauge: { v: GAUGES.map(g => g[0]), src: 'log' },
  place: packField(GAUGES.flatMap(g => [g[1], g[2]]), { t: 'i16', x: [['/', 1000]], d: 2, src: 'log' }),
  rain: packField(rain, { t: 'u16', x: [['/', 10]], d: 12, deflate: true, src: ['log', 'chart'], si: from, name: 'Monthly rain', unit: 'mm', dp: 1, items: 'gauge', cols: MONTHS }),
  year: packField(year, { t: 'u16', x: [['/', 10]], src: 'sum', name: 'Yearly rain', unit: 'mm', dp: 1, items: 'gauge' }),
};
// ---- what the story quotes beyond the numbers it looks up: counts, which gauge is the wettest in the year and its wettest
// month (worked out here)
const wet = year.indexOf(Math.max(...year)), wr = rain.slice(12 * wet, 12 * wet + 12);
const facts = { gauges: GAUGES.length, months: MONTHS.length, sources: sources.length, read: from.filter(s => s === 1).length, wettest: wet, wettestName: GAUGES[wet][0],
  wetMonth: wr.indexOf(Math.max(...wr)) };
const pack = { about: 'Made-up rain on a made-up island, for the data template: eight gauges, twelve months. Every number is an example.', sources, fields, facts };

const faults = DATAK.check(pack);
if (faults.length) { console.log('the pack has faults (DATAK.check):\n  ' + faults.join('\n  ')); process.exit(1); }
// (what it had better do, no faults: a large plain field, a source's words longer than the headset shows; DATAK.advice)
const advice = DATAK.advice(pack);
if (advice.length) console.log('advice (DATAK.advice):\n  ' + advice.join('\n  '));
const text = packText(NAME, pack, 'src/data/gen_data.mjs');
if (args.includes('--check')) {
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  console.log(now === text ? 'sets/data.js is what the generator writes' : 'sets/data.js is not what the generator writes: run node src/data/gen_data.mjs');
  process.exit(now === text ? 0 : 1);
}
fs.writeFileSync(OUT, text);
console.log(`wrote sets/data.js: ${Object.keys(fields).length} fields, ${sources.length} sources, ${(text.length / 1024).toFixed(1)} KB`);
