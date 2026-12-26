// This story's own test: the numbers it quotes (sets/data.js, facts) worked out again from their sources, and the words that say them round.
// usage: node packages/starter-film/src/test-data.mjs        exits 1 on a failure; the last line sums it up
// CHANGE: a line for each number your story shows or says.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8'), F = new Function(read('sets/data.js') + '; return FACTS;')(), say = JSON.parse(read('text.json')).strings; let bad = 0, n = 0;
const ok = (c, what, got) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + got}`); }, near = (a, b, part) => Math.abs(a / b - 1) < part;
ok(F.millions >= 250 && F.millions <= 270, 'millions: how many haemoglobins a red cell holds, worked out from its weight, is what a review gives, 250 to 270 (D\'Alessandro, Transfus Med Hemother 50:174, 2023)', F.millions);
ok(/two hundred and seventy million/.test(say['crowd.many.say'].en) && F.millions === 270, 'the voice says that number');
ok(near(F.millions * 1e6 * F.seats, 1e9, .1), 'four seats each: about a billion', F.millions * F.seats + ' million');
ok(F.row === Math.round(100 / F.across) && /thirteen/.test(say['cell.hero.say'].en), 'row: so many cells side by side, a sheet of paper 100 micrometres thick', F.row);
ok(near(F.apart ** 3, 90e9 / (F.millions * 1e6), .02), 'apart: from one to the next, a cell of 90 femtolitres shared among them', F.apart.toFixed(1) + ' nm');
// the model file: made with the same numbers, and whole
const b = zlib.gunzipSync(fs.readFileSync(path.join(here, '..', 'data', 'blood.bin'))), head = JSON.parse(b.toString('utf8', 8, 8 + b.readUInt32LE(4)));
ok(near(head.meta.room, F.room, .01), 'the crowd stands as close as the data says, cubic nanometres each', head.meta.room);
ok(near(head.meta.across, F.across, .01), 'the red cell of the model is as wide as the words say, micrometres', head.meta.across);
ok(head.meta.iron.length === F.seats && head.meta.seat.length === F.seats, 'seats: the irons and the oxygens of the measured molecule', head.meta.iron.length);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`); process.exit(bad ? 1 : 0);
