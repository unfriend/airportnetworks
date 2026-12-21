// picnic's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (PICNIC_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/picnic/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = PICNIC_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
ok(Number.isInteger(D.GRASS.n) && D.GRASS.n > 0 && D.facts.tufts === D.GRASS.n, 'facts.tufts is the number of tufts the meadow draws', D.facts.tufts);
// the light, the frame and the shade maps' boxes as the generator and the story both read them
ok(Math.abs(Math.hypot(...D.SUN.dir) - 1) < 1e-9 && D.SUN.dir[1] > 0, 'the sun is a unit direction above the horizon', D.SUN.dir);
ok(D.MAPS.ground.n.every(v => (v & (v - 1)) === 0), 'the ground map is a power of two each way', D.MAPS.ground.n);
const sv = [D.sunVisTrees(D.CENTRE[0], 0.02, D.CENTRE[2]), D.sunVisTrees(D.CENTRE[0] + 6, 0.02, D.CENTRE[2] + 3)];
ok(sv[0] > 0.9 && sv.every(v => v >= 0 && v <= 1), 'the scene centre stands in the pool of sun, every visibility between 0 and 1', sv);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
