// This story's own test: the numbers it quotes (sets/data.js, facts) worked out again from their sources and from the model file, and the words that say them.
// usage: node packages/greenleaf/src/test-data.mjs        exits 1 on a failure; the last line sums it up
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8'), F = new Function(read('sets/data.js') + '; return FACTS;')(), say = JSON.parse(read('text.json')).strings; let bad = 0, n = 0;
const ok = (c, what, got) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + got}`); }, near = (a, b, part) => Math.abs(a / b - 1) < part, all = k => Object.keys(say).filter(x => k.test(x)).map(x => say[x].en).join(' ');
const b = zlib.gunzipSync(fs.readFileSync(path.join(here, '..', 'data', 'leaf.bin'))), M = JSON.parse(b.toString('utf8', 8, 8 + b.readUInt32LE(4))).meta, count = k => M.kind.filter(x => x === k).length * M.chains.length;
ok(F.chlorophylls === M.kind.length * M.chains.length && F.chlorophylls === 42, 'chlorophylls: so many in the measured protein, a third of them three times', F.chlorophylls);
ok(F.a === count('CLA') && F.b === count('CHL') && F.a + F.b === F.chlorophylls, 'a and b: chlorophyll a and chlorophyll b, by the file\'s own names', `${F.a} and ${F.b}`);
ok(F.yellow === M.yellow * M.chains.length, 'yellow: its carotenoids', F.yellow);
ok(/forty-two/.test(say['bite.green.say'].en), 'the voice says that number');
const y = M.centre.map(c => c[1]), up = y.filter(v => v > 0), down = y.filter(v => v < 0), mean = l => l.reduce((s, v) => s + v, 0) / l.length;
ok(up.length === 8 && down.length === 6 && near(mean(up), -mean(down), .02), 'the chlorophylls lie in two layers, eight above and six below, the middle at 0 (Liu et al. 2004)', `${mean(up).toFixed(1)} and ${mean(down).toFixed(1)} Angstrom`);
ok(F.tall === 2 * M.cell.h && F.wide === 2 * M.cell.r, 'tall, wide: the cell of the model, micrometres', `${F.tall} by ${F.wide}`);
ok(F.plates === 15 && F.pile.least <= F.plates && F.pile.most >= F.plates && near(F.pile.step, M.pile.step, .001) && near(F.pile.wide, 2 * M.pile.r, .001), 'plates: the middle of 10 to 20 in a pile, as the model has them', F.plates);
// (the small print says "some seventy times as long": a wave in the green against a protein some 7 nanometres across; round)
ok(F.wave / 7.3 > 50 && F.wave / 7.3 < 100 && /some seventy times/.test(say['bite.credits'].en), 'wave: how much longer a wave of green light is than the protein', Math.round(F.wave / 7.3));
ok(!/keystone|better|more accurate/i.test(all(/./)) && /keeps much of the green too/.test(say['bite.credits'].en), 'the small print says that a leaf keeps much of the green too');
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`); process.exit(bad ? 1 : 0);
