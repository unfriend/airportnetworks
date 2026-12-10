// starter-net's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (STARTER_NET_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/starter-net/src/test-data.mjs [--root <the app's folder>]
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
// (the app's folder, which holds tools/nets/netgen.mjs: --root <dir>, else the first folder up from here or from where the
// command runs)
const ri = process.argv.indexOf('--root'), up = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, 'tools', 'nets', 'netgen.mjs'))) return p; if (path.dirname(p) === p) return null; } };
const app = ri >= 0 ? path.resolve(process.argv[ri + 1] || '.') : up(here) || up(process.cwd());
if (!app || !fs.existsSync(path.join(app, 'tools', 'nets', 'netgen.mjs'))) { console.log('FAIL no tools/nets/netgen.mjs found: run it from the folder of the app, or give that folder with --root <dir>'); process.exit(1); }
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = STARTER_NET_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
ok(D.gen && typeof D.gen === 'object' && Number.isInteger(D.gen.n) && D.gen.n >= 4 && D.gen.n <= 10000, 'the recipe of the network (gen, the options of netGen) has 4 to 10,000 nodes', JSON.stringify(D.gen));
ok(D.facts.nodes === D.gen.n, 'facts.nodes is the number of nodes the network is made with', D.facts.nodes);
// the made network: the very network the story makes from gen (tools/nets/netgen.mjs: netGen's text run here), its links
// counted as the story counts them (deg and hub: NET.deg and NET.hub), and the numbers madeFacts gives from them (FACTS)
const { made } = await import(pathToFileURL(path.join(app, 'tools', 'nets', 'netgen.mjs')).href);
const G = made(D.gen), M = typeof D.madeFacts === 'function' ? D.madeFacts(G.deg, G.hub) : {};
ok(G.n === D.gen.n, 'the made network has as many nodes as the recipe', `${G.n} nodes, ${G.m} links, the hub node ${G.hub + 1} with ${G.deg[G.hub]}`);
for (const [k, v] of Object.entries(M)) ok(typeof v !== 'number' || Number.isFinite(v), `madeFacts: ${k} is a finite number where it is a number`, v);
ok(M.hubLinks === undefined || M.hubLinks === G.deg[G.hub], 'madeFacts: hubLinks is the most links any node has (the hub)', M.hubLinks);
ok(M.links === undefined || M.links === G.m, 'madeFacts: links is the number of links of the made network', M.links);
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
