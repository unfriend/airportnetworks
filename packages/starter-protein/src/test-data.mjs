// starter-protein's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (STARTER_PROTEIN_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/starter-protein/src/test-data.mjs [--root <the app's folder>]
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
// (the app's folder, which holds tools/engine/protk.mjs: --root <dir>, else the first folder up from here or from where the
// command runs)
const ri = process.argv.indexOf('--root'), up = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, 'tools', 'engine', 'protk.mjs'))) return p; if (path.dirname(p) === p) return null; } };
const app = ri >= 0 ? path.resolve(process.argv[ri + 1] || '.') : up(here) || up(process.cwd());
if (!app || !fs.existsSync(path.join(app, 'tools', 'engine', 'protk.mjs'))) { console.log('FAIL no tools/engine/protk.mjs found: run it from the folder of the app, or give that folder with --root <dir>'); process.exit(1); }
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = STARTER_PROTEIN_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
// the proteins as the story reads them (tools/engine/protk.mjs: PROTK's text run here), each one's structure file in the
// package's models/ folder with the credit the line gives (models/index.json, tools/mol/build.py's), and the crowd packed
// from those files as the story packs it (protMade: e2_scene.js's protPrep run here)
const { PROTK, protMade } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'protk.mjs')).href);
const MD = path.join(here, '..', 'models');
let P = [];
try { P = PROTK.parse(D.proteins); ok(P.length > 0, `the proteins read as the story reads them (PROTK.parse): ${P.length}`); } catch (e) { ok(false, 'the proteins read as the story reads them (PROTK.parse)', e.message); }
ok(D.facts.proteins === P.length, 'facts.proteins is the number of proteins', D.facts.proteins);
let idx = [];
try { idx = JSON.parse(fs.readFileSync(path.join(MD, 'index.json'), 'utf8')).models; } catch (e) { ok(false, 'models/index.json read', e.message); }
for (const p of P) {
  const m = idx.find(x => x.name === p.key);
  ok(!!m && fs.existsSync(path.join(MD, m.file)), `${p.key}: its structure file models/${p.key}.mol is there, listed in models/index.json`);
  ok(!!m && m.credit === p.credit, `${p.key}: its credit is its file's`, `${p.credit} against ${m ? m.credit : '(no entry)'}`);
}
const M = protMade(MD, { proteins: D.proteins, crowd: D.crowd });
ok(M.A.n === D.facts.molecules, `the crowd: every molecule it wants fits (${M.A.n} of ${D.facts.molecules})`, M.A.n);
ok(M.A.n <= 20000, `the crowd within DRAW.molFar, 20,000 molecules (${M.A.n})`);
ok(D.facts.sideNm === undefined || D.facts.sideNm === D.crowd.side / 10, 'facts.sideNm is the cube\'s side in nanometres', D.facts.sideNm);
const cx = D.facts.complexIx, cm = cx >= 0 && P[cx] ? M.models[P[cx].key] : null;
ok(cx === undefined || (cm && cm.head && cm.head.chains.length === D.facts.chains && JSON.stringify(cm.head.chains) === JSON.stringify(D.complex.chains)),
  'the complex: its structure has the chains the data names (facts.chains)', cm && cm.head ? cm.head.chains.join(' ') : 'no structure');
ok(D.facts.litIx === undefined || (P[D.facts.litIx] && P[D.facts.litIx].name.toLowerCase() === D.facts.litName), 'facts.litIx and litName: the protein the crowd lights, by number and name', D.facts.litName);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
