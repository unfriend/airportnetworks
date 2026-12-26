// This story's own test: what its files say of the world agrees with src/SPEC.md. The ways and the hand: test-tree.mjs.
// usage: node packages/inside/src/test-data.mjs        exits 1 on a failure; the last line sums it up
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), fit = JSON.parse(fs.readFileSync(path.join(here, 'models', 'fit.json'), 'utf8')), say = JSON.parse(fs.readFileSync(path.join(here, 'text.json'), 'utf8')).strings; let bad = 0, n = 0;
const ok = (c, what, got) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + got}`); }, organs = fs.readdirSync(path.join(here, 'ways')).map(f => f.replace('.js', ''));
for (const w of ['w', 'm']) { const F = fit[w]; ok(F.tall > 1.5 && F.tall < 1.95, `${w}: a person's height`, F.tall); for (const o of organs) { const s = F.site[o], p = Array.isArray(s) ? s : s && s.at; ok(p && p[1] > .5 && p[1] < F.tall && Math.hypot(p[0], p[2]) < .5, `${w}: the ${o}'s place lies in the body`, JSON.stringify(p)); } }
for (const o of organs) ok(!!say['organ.' + o], `the ${o} has a name`);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`); process.exit(bad ? 1 : 0);
