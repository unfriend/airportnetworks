#!/usr/bin/env node
// What each story draws on either three.js copy (three.js stage 1, plan row TJ; tools/three/README.md): serves a tree
// (this checkout, or the folder given), opens each story in headless Chromium (software graphics, service workers
// blocked, every test page's defaults) and records at load, mid-story (paused at half its length) and in explore mode:
// draws, triangles, programs, GL errors (getError until it says none), page errors and console errors (a 404 for a
// narration MP3 and the relay's ping excepted), and THREE.REVISION.
//   node tools/three/count.mjs [<tree>] [--keys a,b] [--three 128] [--out file.jsonl] [--against file.jsonl] [--wait ms]
// --keys: the stories (default: every package packages/index.json lists; studio is taken too, at load only). --three 128:
// the page's /three.min.js answered with the tree's r128 (three-r128.min.js since the flip) and three-compat.js
// (tools/lib/three.mjs routeThree; the tree's default, r187 since the flip, routes nothing). --out: a JSON line a story, appended. --against: an earlier --out (the other copy's): a row
// for every story and moment whose draws, triangles, programs or GL errors differ, and every page error; exit 1 when
// any page error came or the draws differ. --wait: ms to let a moment settle (2500). Run in chunks of about eight keys
// under `timeout 590`. Playwright with Chromium: PLAYWRIGHT_MODULE, CHROMIUM_PATH as the smoke test.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../lib/serve.mjs';
import { routeThree, threeArg, defaultRev } from '../lib/three.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = process.argv.slice(2), VALUED = ['--keys', '--three', '--out', '--against', '--wait'];
const opt = n => { const i = A.indexOf(n); return i >= 0 ? A[i + 1] : null; };
if (A.includes('--help') || A.includes('-h')) {
  const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.log(text.slice(1, text.findIndex((l, i) => i > 0 && !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
for (const [i, a] of A.entries()) if (a.startsWith('--') && !VALUED.includes(a)) { console.log(`no switch ${a} (${VALUED.join(' ')}, --help)`); process.exit(2); } else if (VALUED.includes(a) && A[i + 1] === undefined) { console.log(`${a} needs a value`); process.exit(2); }
const TREE = path.resolve(A.find((a, i) => !a.startsWith('--') && !VALUED.includes(A[i - 1])) || ROOT);
const REV = threeArg(A), WAIT = +(opt('--wait') || 2500), OUT = opt('--out'), AGAINST = opt('--against');
const index = JSON.parse(fs.readFileSync(path.join(TREE, 'packages', 'index.json'), 'utf8'));
const KEYS = opt('--keys') ? opt('--keys').split(',').map(s => s.trim()).filter(Boolean) : index.packages.filter(p => p.list !== 'hidden').map(p => p.key);
if (AGAINST && !fs.existsSync(AGAINST)) { console.log(`--against ${AGAINST}: no such file`); process.exit(2); }

const srv = await serve(TREE);
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 960, height: 600 }, serviceWorkers: 'block' });
// the defaults every test page sets (AGENTS.md, Testing)
await ctx.addInitScript(() => { try {
  for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off');
  localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('collabMenus', 'full');
} catch (e) { /* storage blocked */ } });
const routed = await routeThree(ctx, REV, TREE);
const settle = ms => new Promise(r => setTimeout(r, ms));
const info = p => p.evaluate(() => {
  const r = typeof HOST === 'object' && HOST.renderer;
  if (!r) return null;
  const gl = r.getContext(), e = [];
  let x, n = 0;
  while ((x = gl.getError()) && n++ < 20) e.push(x);
  return { calls: r.info.render.calls, tris: r.info.render.triangles, progs: r.info.programs ? r.info.programs.length : null, glErr: e };
}).catch(e => ({ err: String(e).slice(0, 160) }));
console.log(`count: ${KEYS.length} stories from ${TREE}, three.js r${REV || defaultRev(TREE)}${routed ? ' (routed, with three-compat.js)' : ''}${OUT ? `, into ${OUT}` : ''}`);
const rows = [];
for (const key of KEYS) {
  const errs = [], p = await ctx.newPage(), t0 = Date.now(), missing = new Set();
  p.on('response', r => { if (r.status() === 404) missing.add(r.url()); });
  p.on('pageerror', e => errs.push({ k: 'page', m: (e.message || '').slice(0, 200), s: (e.stack || '').split('\n').slice(1, 3).join(' | ').trim().slice(0, 300) }));
  p.on('console', m => {
    if (m.type() !== 'error') return;
    const url = (m.location() && m.location().url) || '';
    // (a narration not rendered here, and the relay's ping that a plain server does not answer: their 404s are expected)
    if (/Failed to load resource/.test(m.text()) && /\.mp3(\?|$)|\/api\/ping(\?|$)/.test(url)) return;
    errs.push({ k: 'console', m: m.text().slice(0, 300), s: url.replace(srv.url, '') });
  });
  const row = { key, rev: '' };
  try {
    await p.goto(`${srv.url}index.html?nosw#${key}&t=0`);
    if (key === 'studio') { await p.waitForFunction(() => typeof HOST === 'object' && HOST.curKey === 'studio' && HOST.cur, null, { timeout: 90000 }); await settle(WAIT * 2); }
    else { await p.waitForFunction(k => typeof HOST === 'object' && HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), key, { timeout: 90000 }); await settle(WAIT); }
    row.rev = await p.evaluate(() => (typeof THREE === 'object' ? THREE.REVISION + (THREE.COMPAT ? '+compat' : '') : ''));
    row.s = Math.round((Date.now() - t0) / 1000);
    row.load = await info(p);
    if (key !== 'studio') {
      await p.evaluate(() => HOST.cur.peek('APP.playing = false; APP.t = T_END * 0.5')).catch(e => errs.push({ k: 'seek', m: String(e).slice(0, 150) }));
      await settle(WAIT); row.mid = await info(p);
      await p.evaluate(() => HOST.cur.peek('APP.mode === "explore" || APP.enterExplore()')).catch(e => errs.push({ k: 'explore', m: String(e).slice(0, 150) }));
      await settle(WAIT); row.explore = await info(p);
    }
  } catch (e) { row.fail = e.message.split('\n')[0].slice(0, 200); row.load = row.load || await info(p); }
  row.errs = errs;
  row.missing = [...missing].map(u => u.replace(srv.url, '')).filter(u => !/\.mp3$|^api\/ping$/.test(u));
  if (OUT) fs.appendFileSync(OUT, JSON.stringify(row) + '\n');
  const m = row.explore || row.mid || row.load || {};
  console.log(`${key.padEnd(16)} r${row.rev || '?'} ${row.fail ? 'FAILED: ' + row.fail + ' ' : ''}load ${fmt(row.load)} | mid ${fmt(row.mid)} | explore ${fmt(row.explore)} | page errors ${errs.filter(e => e.k === 'page').length}, console ${errs.filter(e => e.k === 'console').length}${row.missing.length ? ', 404 ' + row.missing.join(' ') : ''}`);
  for (const e of errs.slice(0, 4)) console.log(`   ${e.k}: ${e.m}${e.s ? ' (' + e.s + ')' : ''}`);
  rows.push(row);
  await p.close();
}
await browser.close(); await srv.close();
function fmt(x) { return !x ? '-' : x.err ? 'err' : `${x.calls}d ${x.tris}t ${x.progs}p${x.glErr.length ? ' gl ' + x.glErr.join(',') : ''}`; }

// ---- --against: the differences, story by story and moment by moment
let bad = rows.filter(r => r.fail || r.errs.some(e => e.k === 'page')).length;
if (AGAINST) {
  const before = new Map(fs.readFileSync(AGAINST, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).map(r => [r.key, r]));
  console.log(`\nagainst ${AGAINST}: a row per story and moment that differs (before -> now)`);
  console.log('| Story | Moment | Draws | Triangles | Programs | GL errors | Page errors |\n| --- | --- | --- | --- | --- | --- | --- |');
  let same = 0;
  for (const r of rows) {
    const b = before.get(r.key);
    if (!b) { console.log(`| ${r.key} | - | not in ${path.basename(AGAINST)} | | | | |`); continue; }
    const pe = x => x.errs.filter(e => e.k === 'page').length;
    let any = false;
    for (const mo of ['load', 'mid', 'explore']) {
      const x = b[mo], y = r[mo];
      if (!x && !y) continue;
      const v = (o, f) => (o && !o.err ? o[f] : '-'), d = f => (String(v(x, f)) === String(v(y, f)) ? String(v(y, f)) : `**${v(x, f)} -> ${v(y, f)}**`);
      const ge = o => (o && o.glErr ? o.glErr.join(',') || '0' : '-');
      const differs = ['calls', 'tris', 'progs'].some(f => String(v(x, f)) !== String(v(y, f))) || ge(x) !== ge(y);
      if (v(x, 'calls') !== v(y, 'calls')) bad++;
      if (!differs && !(mo === 'load' && pe(r) !== pe(b))) continue;
      any = true;
      console.log(`| ${r.key} | ${mo} | ${d('calls')} | ${d('tris')} | ${d('progs')} | ${ge(x) === ge(y) ? ge(y) : `**${ge(x)} -> ${ge(y)}**`} | ${mo === 'load' ? `${pe(b)} -> ${pe(r)}` : ''} |`);
    }
    if (!any) same++;
  }
  console.log(`\n${same} of ${rows.length} stories count the same at every moment`);
}
console.log(bad ? `${bad} problem(s): a page error, a story that failed to open${AGAINST ? ' or draws that differ' : ''}` : 'no page errors' + (AGAINST ? ', draws equal at every moment' : ''));
process.exit(bad ? 1 : 0);
