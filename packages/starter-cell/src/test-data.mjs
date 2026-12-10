// starter-cell's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (STARTER_CELL_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/starter-cell/src/test-data.mjs [--root <the app's folder>]
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
// (the app's folder, which holds tools/engine/cellk.mjs: --root <dir>, else the first folder up from here or from where the
// command runs)
const ri = process.argv.indexOf('--root'), up = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, 'tools', 'engine', 'cellk.mjs'))) return p; if (path.dirname(p) === p) return null; } };
const app = ri >= 0 ? path.resolve(process.argv[ri + 1] || '.') : up(here) || up(process.cwd());
if (!app || !fs.existsSync(path.join(app, 'tools', 'engine', 'cellk.mjs'))) { console.log('FAIL no tools/engine/cellk.mjs found: run it from the folder of the app, or give that folder with --root <dir>'); process.exit(1); }
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = STARTER_CELL_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
// the proteins, the cell and the moves as the story makes them (tools/engine/cellk.mjs: CELLK's text run here), the balls a
// protein in each of its places as the set's file says (per)
const { CELLK } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'cellk.mjs')).href);
let P = [], M = [];
try { P = CELLK.parse(D.proteins); ok(P.length > 0, `the proteins read as the story reads them (CELLK.parse): ${P.length}`); } catch (e) { ok(false, 'the proteins read as the story reads them (CELLK.parse)', e.message); }
ok(D.facts.proteins === P.length, 'facts.proteins is the number of proteins', D.facts.proteins);
ok(D.facts.places === new Set(P.flatMap(p => p.at.map(a => a.place))).size, 'facts.places counts the places they are in', D.facts.places);
ok(D.facts.moverIx === undefined || (P[D.facts.moverIx] && P[D.facts.moverIx].sym === D.facts.mover), 'facts.moverIx is the number of the moving protein in the list', D.facts.moverIx);
const per = +((/\bper: (\d+)/.exec(fs.readFileSync(path.join(here, 'sets', 'cell.js'), 'utf8')) || [])[1] || 6);
const C = CELLK.model(), L = CELLK.layout(C, P, { per });
try { M = CELLK.moves(C, L, P, D.moves || []); ok(true, `the moves start where their proteins are (${M.length})`); } catch (e) { ok(false, 'the moves start where their proteins are', e.message); }
ok(L.n <= 10000, `its balls (${L.n}: ${per} a protein in each of its places) within DRAW.spheres80, 10,000, so drawn as real spheres`, L.n);
const MF = typeof D.madeFacts === 'function' ? D.madeFacts(C) : {};
for (const [k, v] of Object.entries(MF)) ok(typeof v !== 'number' || Number.isFinite(v), `madeFacts: ${k} is a finite number where it is a number`, v);
ok(MF.mitos === undefined || MF.mitos === C.mitos.length, 'madeFacts: mitos counts the mitochondria of the made cell', MF.mitos);
ok(MF.pores === undefined || MF.pores === C.pores.length, 'madeFacts: pores counts the nuclear pores of the made cell', MF.pores);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
