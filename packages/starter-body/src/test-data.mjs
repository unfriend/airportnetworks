// starter-body's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (STARTER_BODY_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/starter-body/src/test-data.mjs [--root <the app's folder>]
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
// (the app's folder, which holds tools/engine/bodyk.mjs: --root <dir>, else the first folder up from here or from where the
// command runs)
const ri = process.argv.indexOf('--root'), up = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, 'tools', 'engine', 'bodyk.mjs'))) return p; if (path.dirname(p) === p) return null; } };
const app = ri >= 0 ? path.resolve(process.argv[ri + 1] || '.') : up(here) || up(process.cwd());
if (!app || !fs.existsSync(path.join(app, 'tools', 'engine', 'bodyk.mjs'))) { console.log('FAIL no tools/engine/bodyk.mjs found: run it from the folder of the app, or give that folder with --root <dir>'); process.exit(1); }
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = STARTER_BODY_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
// the organs as the story reads them (tools/engine/bodyk.mjs: BODYK's and ORGANK's text run here), each one's model built
// and its pick spheres, and the numbers the data quotes
const { BODYK, ORGANK } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'bodyk.mjs')).href);
let L = [];
try { L = BODYK.parse(D.organs); ok(L.length > 0, `the organs read as the story reads them (BODYK.parse): ${L.length}`); } catch (e) { ok(false, 'the organs read as the story reads them (BODYK.parse)', e.message); }
ok(D.facts.organs === L.length, 'facts.organs is the number of organs', D.facts.organs);
for (const o of L) {
  const g = ORGANK.geo(o.model), b = g ? BODYK.blobs(g.pos) : [];
  ok(!!g && g.idx.length > 0 && b.length > 0, `${o.key}: its model (${o.model}) built, ${g ? g.idx.length / 3 : 0} triangles, ${b.length} pick spheres`);
}
ok(D.facts.sys === undefined || BODYK.sysIx(D.facts.sys) >= 0, 'facts.sys is one of BODYK.SYSTEMS', D.facts.sys);
ok(D.facts.sys === undefined || L.some(o => o.sys === D.facts.sys), 'the system shown alone has organs among the story\'s', D.facts.sys);
ok(D.facts.selIx === undefined || (L[D.facts.selIx] && L[D.facts.selIx].name.toLowerCase() === D.facts.selName && L[D.facts.selIx].what === D.facts.selWhat),
  'facts.selIx, selName and selWhat: the organ brought out, by number, name and what it does', D.facts.selName);
const tris = [...new Set(L.map(o => o.model))].reduce((s, m) => s + ORGANK.geo(m).idx.length / 3, 0) + L.filter(o => o.pair).reduce((s, o) => s + ORGANK.geo(o.model).idx.length / 3, 0);
ok(tris <= 60000, `the organs' triangles, a pair's two copies counted (${tris}), within 60,000 (the merged mesh drawn twice at most: solid and ghosts)`, tris);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
