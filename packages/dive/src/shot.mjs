// Pictures of the dive in the harness (src/harness.html; README.md, "Pictures"). Builds the harness's bundle
// (build.mjs --harness), serves the app's folder on a free port itself, and for each query writes
// <out>/<prefix>-<k>.png, printing the draw counts and page errors.
// usage (from anywhere): node packages/dive/src/shot.mjs "<query>|<query>|..." <prefix> [--out <dir>] [--size 640x400]
//                                                         [--bundle <file>]
//   each query is the harness's (z=3.2, t=100&noscale, z=-5&only=cell,nucleus ...); <dir> defaults to src/shots/
//   (git-ignored). --bundle <file>: a bundle built elsewhere (build.mjs --harness --out <file>, a set builder's private
//   build): it is served in place of src/shots/bundle.js and no bundle is built here. Keep pictures few and small
//   (AGENTS.md, "Working economically").
// shortcut: "along:8" (or along:<n>) for n pictures evenly along the story's Z.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null; };
const out = path.resolve(opt('--out') || path.join(here, 'shots')), [w, h] = (opt('--size') || '640x400').split('x').map(Number);
const bundle = opt('--bundle');
let [queries, prefix = 'shot'] = args;
if (!queries) { console.log('usage: node packages/dive/src/shot.mjs "<query>|<query>" <prefix> [--out <dir>] [--size 640x400] [--bundle <file>]'); process.exit(1); }
const al = /^along:(\d+)$/.exec(queries);
if (al) { const n = +al[1]; queries = Array.from({ length: n }, (_, i) => `z=${(7.3 - 15.7 * i / (n - 1)).toFixed(3)}`).join('|'); }
if (bundle) { if (!fs.existsSync(bundle)) { console.log(`no bundle at ${bundle}`); process.exit(1); } }
else execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--harness'], { stdio: 'inherit' });
const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href);
let chromium;
try { ({ chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')); }
catch (e) { console.log('Playwright not found: set PLAYWRIGHT_MODULE (or link node_modules, CLAUDE.md)'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const srv = await serve(root);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: w, height: h } });
// a private bundle: the harness asks for /dive-private-bundle.js, answered from the file
if (bundle) await pg.route(u => new URL(u).pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.resolve(bundle), 'utf8') }));
const errs = [];
pg.on('pageerror', e => errs.push(e.stack || e.message));
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
let k = 0;
for (const q of queries.split('|')) {
  await pg.goto('about:blank');
  await pg.goto(`${srv.url}packages/dive/src/harness.html?${q}${bundle ? '&bundle=/dive-private-bundle.js' : ''}`);
  try { await pg.waitForFunction('window.__ready === true', null, { timeout: 90000 }); } catch (e) { errs.push('timeout waiting for the first frame: ' + q); }
  await pg.waitForTimeout(300);
  const st = await pg.evaluate(() => window.__stats);
  const f = path.join(out, `${prefix}-${k++}.png`);
  await pg.screenshot({ path: f });
  console.log(f, q, JSON.stringify(st));
}
console.log('errors:', JSON.stringify(errs.filter(e => !/favicon|GL Driver/.test(e))));
await b.close(); await srv.close();
