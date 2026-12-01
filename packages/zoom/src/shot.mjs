// Pictures of the zoom story's sets in the harness (src/harness.html; src/SPEC.md, "Pictures"). Builds the harness's
// bundle (build.mjs --harness), serves the app's folder on a free port itself, and for each query writes
// <out>/<prefix>-<k>.png, printing build time, draw calls, triangles, points, lines and page errors.
// usage (from anywhere): node packages/zoom/src/shot.mjs "<query>|<query>|..." <prefix> [--out <dir>] [--size 640x400]
//   each query is the harness's (set=cell&p=cell_in:0.5&cam=30,15,3.6,0,0,0, or way=cell, or d=12.3);
//   <dir> defaults to src/shots/ (git-ignored). Keep pictures few and small (AGENTS.md, "Working economically").
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null; };
const out = path.resolve(opt('--out') || path.join(here, 'shots')), [w, h] = (opt('--size') || '640x400').split('x').map(Number);
const [queries, prefix = 'shot'] = args;
if (!queries) { console.log('usage: node packages/zoom/src/shot.mjs "<query>|<query>" <prefix> [--out <dir>] [--size 640x400]'); process.exit(1); }
execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--harness'], { stdio: 'inherit' });
const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href);
let chromium;
try { ({ chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')); }
catch (e) { console.log('Playwright not found: set PLAYWRIGHT_MODULE (or link node_modules, CLAUDE.md)'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const srv = await serve(root);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: w, height: h } });
const errs = [];
pg.on('pageerror', e => errs.push(e.stack || e.message));
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
let k = 0;
for (const q of queries.split('|')) {
  await pg.goto('about:blank');
  await pg.goto(`${srv.url}packages/zoom/src/harness.html?${q}`);
  try { await pg.waitForFunction('window.__ready === true', null, { timeout: 90000 }); } catch (e) { errs.push('timeout waiting for the first frame: ' + q); }
  await pg.waitForTimeout(400);
  const st = await pg.evaluate(() => window.__stats);
  const f = path.join(out, `${prefix}-${k++}.png`);
  await pg.screenshot({ path: f });
  console.log(f, q, JSON.stringify(st));
}
console.log('errors:', JSON.stringify(errs.filter(e => !/favicon|GL Driver/.test(e))));
await b.close(); await srv.close();
