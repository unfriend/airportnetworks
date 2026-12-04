// A relay's own stories in a page (relay/README.md, "Your own stories"; relay/stories.mjs): what a host meets on the first
// day, in headless Chromium with the service worker on, the page served by the relay itself (one port all along: the
// worker's origin). Three things:
//   1. a device that visited before the story existed: the story's folder added, the relay restarted, the page reloaded:
//      the story is listed, opens and plays for a few seconds with no console error (a missing narration is expected);
//   2. a device that had opened it: one line of its source changed (a chapter's name), the relay restarted, the page
//      reloaded: it runs the new build (that chapter's name, and the new main.js's fingerprint), not the one it kept;
//   3. after a visit, the relay stopped and the browser offline: the story still opens.
// The story is a copy of the example (packages/hello) as mine, in a folder of its own in the system's temp folder,
// removed afterwards. relay/test.mjs --stories checks the relay's side without a browser (refusals, files, the index).
// usage: node tools/relay-stories.mjs [--port <n>]   (PLAYWRIGHT_MODULE and CHROMIUM_PATH as in tools/smoke.mjs; a minute
// or so; exits 1 on a failure)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { freePort, portArg } from './lib/serve.mjs';
import { copyExample } from '../relay/stories.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARGV = process.argv.slice(2);
if (ARGV.includes('--help')) { console.log('usage: node tools/relay-stories.mjs [--port <n>]'); process.exit(0); }
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'networks-relay-stories-')), SD = path.join(T, 'stories');
fs.mkdirSync(SD);
const PORT = portArg(ARGV) || await freePort(), ORIGIN = `http://127.0.0.1:${PORT}/`;
let failed = false;
const report = (what, ok, detail) => { if (!ok) failed = true; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${detail ? ': ' + detail : ''}`); };

// the relay, on the same port each time (env: none of this machine's COLLAB_* or RELAY_ARGS)
let relay = null;
async function start() {
  const p = spawn(process.execPath, [path.join(ROOT, 'relay/server.mjs'), '--port', String(PORT), '--host', '127.0.0.1', '--static', ROOT, '--stories', SD],
    { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '', COLLAB_STORIES: '' } });
  p.out = '';
  await new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('the relay did not start: ' + p.out)), 30000);
    const take = d => { p.out += d; if (/relay listening on/.test(p.out)) { clearTimeout(t); res(); } };
    p.stdout.on('data', take); p.stderr.on('data', take);
    p.on('exit', c => rej(new Error('the relay stopped (' + c + '): ' + p.out)));
  });
  return p;
}
async function stop() { if (!relay || relay.exitCode !== null) return; const p = relay; await new Promise(r => { p.once('exit', r); p.kill(); }); }

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const ctx = await chromium.launchPersistentContext(path.join(T, 'profile'), { executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] });
// (as every test page: no automatic welcome or All stories in a room, the tutorial's hold and the automatic run off)
await ctx.addInitScript(() => { try { for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('collabAskDefault', 'walk'); } catch (e) { /* storage blocked */ } });
const page = ctx.pages()[0] || await ctx.newPage();
let errs = [];
page.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 2).join(' ')));
// (a missing file shows as a response; the narration, which this copy does not have, is expected to be missing)
page.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
page.on('response', r => { const u = r.url().replace(ORIGIN, '').replace(/^s\/\d+\//, ''); if (r.status() >= 400 && u.startsWith('packages/mine/') && !/^packages\/mine\/audio\//.test(u)) errs.push(`${r.status()} for ${u}`); });
const listed = () => page.evaluate(() => typeof HOST === 'object' && HOST.packages && HOST.packages.ready(5000).then(() => ({ meta: !!HOST.meta('mine'), exp: HOST.packages.experiments().some(m => m.key === 'mine'), all: HOST.stories().some(m => m.key === 'mine') })));
// mine opened (a fresh start of it, as its card does) and played for 4 s: its clock, whether it ran
async function play() {
  await page.waitForFunction(() => typeof HOST === 'object' && HOST.packages, null, { timeout: 30000 });
  await page.evaluate(() => { if (HOST.curKey !== 'mine') HOST.go('mine'); });
  await page.waitForFunction(() => HOST.curKey === 'mine' && HOST.cur && HOST.cur.peek('LOAD.done'), null, { timeout: 120000 });
  await page.evaluate(() => HOST.cur.peek('APP.t = 0.5; APP.playing = true'));
  await wait(4000);
  return page.evaluate(() => ({ t: HOST.cur.peek('APP.t'), ch: HOST.cur.peek('CH[0].name'), fp: HOST.fp && HOST.fp.mine }));
}
const index = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/index.json'), 'utf8'));

try {
  // ---- a first visit, before the story exists: the worker installed and looking after the page
  relay = await start();
  await page.goto(ORIGIN);
  await page.waitForFunction(() => typeof HOST === 'object' && HOST.packages, null, { timeout: 30000 });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await wait(2000);
  await page.reload();
  await page.waitForFunction(() => typeof HOST === 'object' && HOST.packages && navigator.serviceWorker.controller, null, { timeout: 30000 });
  const l0 = await listed();
  report('a first visit with no story of the relay\'s: the worker looks after the page, mine is not listed', l0 && !l0.meta && !l0.all, JSON.stringify(l0));
  await wait(3000);   // (the worker's install takes every listed story's main.js: let it settle)

  // ---- 1. the story added, the relay restarted, the page reloaded
  await stop();
  copyExample(ROOT, SD, 'mine');
  relay = await start();
  report('the relay built mine', /story mine: built/.test(relay.out), relay.out.split('\n').filter(l => /story /.test(l)).join(' | '));
  errs = [];
  await page.reload();
  const l1 = await listed();
  report('1. after a restart with mine added and a reload: mine is listed (Experiments, as its story.json says)', l1 && l1.meta && l1.exp && l1.all, JSON.stringify(l1));
  const p1 = await play();
  report('1. mine opens and plays (its clock past 2 s after 4 s)', p1.t > 2, JSON.stringify(p1));
  report('1. no console error (a missing narration excepted)', !errs.length, errs.join(' | ').slice(0, 600));
  const fp1 = p1.fp;

  // ---- 2. one source line changed (its first chapter's name), the relay restarted, the page reloaded
  await stop();
  const f = path.join(SD, 'mine', 'src', 'engine', 'e3_story.js'), src = fs.readFileSync(f, 'utf8');
  if (!src.includes("name: 'Ring',")) throw new Error('the example\'s first chapter is no longer named Ring: change this test with it');
  fs.writeFileSync(f, src.replace("name: 'Ring',", "name: 'Ring two',"));
  relay = await start();
  const r = await fetch(ORIGIN + 'packages/index.json', { cache: 'no-store' }).then(x => x.json());
  const E = r.packages.find(x => x.key === 'mine');
  errs = [];
  await page.reload();
  const p2 = await play();
  report('2. after the change and a restart: the page runs the new build (the chapter\'s new name, the new main.js)', p2.ch === 'Ring two' && p2.fp === E.files['main.js'] && p2.fp !== fp1, JSON.stringify({ ...p2, served: E.files['main.js'], before: fp1 }));
  report('2. it plays, no console error', p2.t > 2 && !errs.length, errs.join(' | ').slice(0, 600));
  report('the app\'s own index on disk unchanged (the relay\'s answer is made in memory)', !index().packages.some(x => x.key === 'mine'));

  // ---- 3. offline: the relay stopped and the browser offline, the page reloaded, mine opened again
  await wait(1500);
  await stop();
  await ctx.setOffline(true);
  errs = [];
  await page.reload();
  const l3 = await listed();
  const p3 = await play();
  report('3. offline after a visit: mine listed, opens and plays the build it last had', l3 && l3.meta && p3.t > 2 && p3.ch === 'Ring two', JSON.stringify({ l3, p3 }));
  report('3. no console error offline (a missing file is expected only for the narration)', !errs.length, errs.join(' | ').slice(0, 600));
  await ctx.setOffline(false);
} catch (e) {
  report('the run', false, e.message.split('\n')[0]);
} finally {
  await ctx.close().catch(() => {});
  await stop();
  fs.rmSync(T, { recursive: true, force: true });
}
console.log(failed ? 'relay stories in a page: FAILED' : 'relay stories in a page: all well');
process.exit(failed ? 1 : 0);
