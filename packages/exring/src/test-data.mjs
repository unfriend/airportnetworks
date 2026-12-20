// exring's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (EXRING_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/exring/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = EXRING_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
ok(Number.isInteger(D.N) && D.N > 0 && D.facts.points === D.N, 'facts.points is the number of points the set draws', D.facts.points);
// the ring's numbers, worked out again a second way (all pairs at once, Floyd-Warshall) from the ring the set draws
function steps(k) {
  const n = D.RN, d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (let i = 0; i < n; i++) for (let s = 1; s <= D.K; s++) { const j = (i + s) % n; d[i][j] = d[j][i] = 1; }
  for (const [a, b] of D.SHORT.slice(0, k)) d[a][b] = d[b][a] = 1;
  for (let m = 0; m < n; m++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (d[i][m] + d[m][j] < d[i][j]) d[i][j] = d[i][m] + d[m][j];
  let sum = 0, far = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { sum += d[i][j]; far = Math.max(far, d[i][j]); }
  return { avg: sum / (n * (n - 1)), far };
}
ok(D.SHORT.length === D.MAXS && D.SHORT.every(([a, b]) => Math.min(Math.abs(a - b), D.RN - Math.abs(a - b)) >= D.RN / 4), 'every shortcut joins two people at least a quarter of the ring apart');
const none = steps(0), shown = steps(D.SHOWN);
ok(Math.abs(none.avg - D.facts.avgNone) < 1e-9 && none.far === D.facts.farNone, 'with no shortcut: the average and the longest number of steps', `${D.facts.avgNone} ${D.facts.farNone}`);
ok(Math.abs(shown.avg - D.facts.avgShort) < 1e-9 && shown.far === D.facts.farShort, `with ${D.SHOWN} shortcuts: the average and the longest number of steps`, `${D.facts.avgShort} ${D.facts.farShort}`);
ok(D.BY.every((b, k) => k === 0 || b.avg <= D.BY[k - 1].avg), 'each shortcut more never makes the average longer (the slider\'s readout)');
ok(D.facts.avgShort < D.facts.avgNone * 0.6, 'the story\'s claim: a few shortcuts cut the average by about half', `${D.facts.avgShort} / ${D.facts.avgNone}`);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
