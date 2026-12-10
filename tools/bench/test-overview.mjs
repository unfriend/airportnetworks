// The headset overview's headless check (headsets.html, tools/bench/SPEC.md 41, plan row HO):
//   node tools/bench/test-overview.mjs [--shots <dir>]
// A relay of its own (relay/server.mjs on a free port, loopback only, --bench --token <random> --notes <a temporary folder>),
// four pretend headsets talking to it from this process as bench.js and the adb helper do (hello, the long poll, the care
// numbers, the jobs' results and a device screenshot): q3x (a Quest 3 in bench mode, its helper beside it), q2s (a Quest 2 in
// bench mode), q2c (a helper whose page is not in bench mode), q3u (a helper that stops being listed). Headless Chromium then
// signs in, sees the four cards, presses Screenshot, Bench mode on, Renew and Bench mode off through their confirmations and
// sees each job reach the relay as an overview job; q3x's helper holding the page closed after Bench mode off (held), asking as
// adb or as its page's id (HO fix 2); q2c's helper holding with no page of its id at the relay at all (HO fix round); a tablet's width, Remember, the 30 idle minutes and Forget; a relay with
// no bench. Pictures at 1280x800 and 820x1180 go to --shots. Needs Playwright (PLAYWRIGHT_MODULE, CHROMIUM_PATH as
// tools/smoke.mjs). Exits 1 on a failure. Nothing here reaches a real relay or headset.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { freePort } from '../lib/serve.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
const SHOTS = arg('--shots') || fs.mkdtempSync(path.join(os.tmpdir(), 'overview-shots-'));
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let passed = 0, failed = 0;
const ok = (c, what) => { if (c) { passed++; console.log('  ok  ', what); } else { failed++; console.log('  FAIL', what); } };
const PASS = 'overview' + crypto.randomBytes(6).toString('hex');

// ---- relays (each ends with this test: killed in the finally, as relay/test.mjs does)
const procs = [];
async function relay(args) {
  const port = await freePort();
  const p = spawn(process.execPath, [path.join(ROOT, 'relay', 'server.mjs'), '--port', String(port), '--host', '127.0.0.1', '--static', ROOT, ...args],
    { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_ARGS: '', COLLAB_SCENES: '', COLLAB_TOKEN: '', RELAY_LOG_TOKEN: '' } });
  procs.push(p);
  p.out = '';
  p.stderr.on('data', d => { p.out += d; });
  await new Promise((res, rej) => {
    p.stdout.on('data', d => { p.out += d; if (/listening on/.test(p.out)) res(); });
    p.on('exit', c => rej(new Error('relay exited with ' + c + ': ' + p.out.slice(-300))));
    setTimeout(() => rej(new Error('relay did not start')), 8000);
  });
  p.base = 'http://127.0.0.1:' + port;
  return p;
}
const NOTES = fs.mkdtempSync(path.join(os.tmpdir(), 'overview-notes-'));
const R = await relay(['--bench', '--token', PASS, '--notes', NOTES]);
const BASE = R.base;
const api = async (p, body) => {
  const r = await fetch(BASE + p, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + PASS, ...(body && !Buffer.isBuffer(body) ? { 'Content-Type': 'application/json' } : body ? { 'Content-Type': 'image/png' } : {}) },
    body: body ? (Buffer.isBuffer(body) ? body : JSON.stringify(body)) : undefined });
  const t = await r.text();
  let j = null; try { j = JSON.parse(t); } catch (e) { /* none */ }
  return { status: r.status, j };
};

// ---- a small PNG (a dark blue picture with a lighter band), made here: no image library
function png(w, h) {
  const crc = b => zlib.crc32(b) >>> 0, chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3, band = y > h * 0.4 && y < h * 0.6; raw[o] = band ? 90 : 18; raw[o + 1] = band ? 150 : 34; raw[o + 2] = band ? 230 : 70; }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const SHOT = png(320, 180);

// ---- the pretend headsets: pages in bench mode (hello and the long poll) and helpers (the long poll with care numbers)
const now = () => Date.now();
const H = {
  q3x: { hs: 'q3xpage1', page: { phase: 'idle', why: '', xr: 'ar', model: 'Quest 3', battery: '77+', until: now() + 5 * 3600000, depth: { s: 'granted', n: 900, ago: 12 } }, care: 'heat=41&soc=55&therm=0&rssi=-52&free=43.1&front=page&prox=close&bat=77&chg=1&vol=33&mute=0&look=8&dev=quest-3' },
  q2s: { hs: 'q2spage1', page: { phase: 'idle', why: '', xr: 'vr', model: 'Quest 2', battery: '41', until: now() + 40 * 60000, depth: { s: 'noar' } }, care: 'heat=38&therm=0&rssi=-74&free=1.5&front=page&prox=none&bat=41&chg=0&vol=100&mute=0&look=20&dev=quest-2' },
  q2c: { hs: 'q2cpage1', page: null, care: 'heat=40&therm=0&rssi=-58&free=20&front=shell&prox=none&bat=15&chg=0&vol=40&mute=1&look=3&dev=quest-2' },
  q3u: { hs: 'q3upage1', page: null, care: 'heat=52&therm=2&rssi=-61&free=12.6&front=browser&prox=close&bat=64&chg=0&vol=7&mute=0&look=30&dev=quest-3&own=1' },
};
const seen = { jobs: [], pageJobs: [] };
const report = n => { const P = H[n].page; return { phase: P.phase, why: P.why, xr: P.xr, model: P.model, battery: P.battery, until: P.until, endsIn: P.until ? P.until - now() : 0, depth: P.depth, device: 'headset', release: 'networks-v361', served: 'networks-v361', servedShell: 'shell361', shell: { n: 361, id: 'shell361' }, story: 'tutorial', mode: 'story', hs: H[n].hs }; };
async function pageTurn(n) {
  const x = H[n];
  if (!x.page) return;
  await api('/api/bench/hello', { hs: x.hs, report: report(n) });
  if (x.page.phase === 'off') return;   // (a page whose bench mode is off asks for nothing)
  const a = await api(`/api/bench/next?hs=${x.hs}&xr=${x.page.xr}&wait=0&boot=1795850000000`);
  if (a.status !== 200 || !a.j || !a.j.job) return;
  const j = a.j.job, s = j.steps[0];
  seen.pageJobs.push({ n, from: j.from, ttl: j.ttl, hs: j.hs, cmd: s.cmd, steps: j.steps.length });
  if (s.cmd === 'renew') { const was = x.page.until; x.page.until = now() + 12 * 3600000; await api(`/api/bench/jobs/${j.id}/result`, { hs: x.hs, ok: true, steps: [{ i: 0, cmd: 'renew', ok: true, out: { until: x.page.until, was } }] }); }
  else if (s.cmd === 'benchoff') { await api(`/api/bench/jobs/${j.id}/result`, { hs: x.hs, ok: true, steps: [{ i: 0, cmd: 'benchoff', ok: true, out: { off: true } }] }); x.page.phase = 'off'; x.page.why = 'switched off from the overview'; x.page.until = 0; await api('/api/bench/hello', { hs: x.hs, report: report(n) }); }
  else await api(`/api/bench/jobs/${j.id}/result`, { hs: x.hs, ok: false, why: 'not a step of this pretend page: ' + s.cmd, steps: [] });
}
async function helperTurn(n) {
  const x = H[n];
  if (x.gone) return;
  const a = await api(`/api/bench/next?role=adb&hs=${x.asAdb ? 'adb' : x.hs}&kind=quest&name=${n}&${x.care}&wait=0`);   // (asAdb: a helper that has not read its page's id, HO fix 2)
  if (a.status !== 200 || !a.j || !a.j.job) return;
  const j = a.j.job, s = j.steps[0];
  seen.jobs.push({ n, from: j.from, ttl: j.ttl, hs: j.hs, cmd: s.cmd, steps: j.steps.length, to: j.to });
  await api(`/api/bench/jobs/${j.id}/progress`, { hs: x.hs, step: 0, of: 1, note: s.cmd });
  if (s.cmd === 'devshot') { await api(`/api/bench/jobs/${j.id}/devshot?n=1`, SHOT); await api(`/api/bench/jobs/${j.id}/result`, { hs: x.hs, ok: true, steps: [{ i: 0, cmd: 'devshot', ok: true }] }); }
  else if (s.cmd === 'open') { x.page = { phase: 'enter', why: '', xr: '', model: n.startsWith('q2') ? 'Quest 2' : 'Quest 3', battery: '15', until: now() + 12 * 3600000, depth: null }; await api(`/api/bench/jobs/${j.id}/result`, { hs: x.hs, ok: true, steps: [{ i: 0, cmd: 'open', ok: true }] }); }
  else await api(`/api/bench/jobs/${j.id}/result`, { hs: x.hs, ok: true, steps: [{ i: 0, cmd: s.cmd, ok: true }] });
}
let live = true;
const loop = (async () => { while (live) { for (const n of Object.keys(H)) { await pageTurn(n).catch(() => {}); await helperTurn(n).catch(() => {}); } await sleep(700); } })();

let pw;
try { pw = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'); }
catch { pw = await import(pathToFileURL('/opt/node-tools/node_modules/playwright/index.mjs').href); }
const browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errors = [];
const watch = (p, tag) => { p.on('pageerror', e => errors.push(tag + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/401|404|Failed to load resource/.test(m.text())) errors.push(tag + ': ' + m.text().slice(0, 200)); }); };
const card = (p, name) => p.locator(`section.card[data-key="${name}"]`);
const ddOf = (p, name, k) => card(p, name).locator('dt', { hasText: new RegExp('^' + k + '$') }).locator('xpath=following-sibling::dd[1]').locator('span.v');
const srcOf = (p, name, k) => card(p, name).locator('dt', { hasText: new RegExp('^' + k + '$') }).locator('xpath=following-sibling::dd[1]').locator('small.src');
const until = async (fn, ms = 20000) => { const end = Date.now() + ms; for (;;) { let v = null; try { v = await fn(); } catch (e) { v = null; } if (v) return v; if (Date.now() > end) return null; await sleep(250); } };

try {
  // ---- a laptop's width: signed in for this tab only
  await sleep(1500);   // (the pretend headsets heard from once)
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  watch(p, 'laptop');
  // (q3u stops being listed once the page has drawn it: its row taken out of the relay's answer, as after ten quiet minutes;
  // hidePage: a page's row taken out likewise, its helper still heard)
  let hideQ3u = false;
  const hidePage = new Set(), quietHelper = new Set();   // (quietHelper: a helper's row kept, as last heard 45 s ago)
  let patchJ = null;   // (a change to the relay's answer, made by one check)
  await p.route(u => new URL(u).pathname === '/api/bench', async route => {
    const r = await route.fetch();
    if (!hideQ3u && !hidePage.size && !quietHelper.size && !patchJ) return route.fulfill({ response: r });
    const j = await r.json();
    if (hideQ3u) j.adb = (j.adb || []).filter(a => a.name !== 'q3u');
    j.adb = (j.adb || []).map(a => (quietHelper.has(a.name) ? Object.assign({}, a, { ago: 45 }) : a));
    j.headsets = (j.headsets || []).filter(h => !hidePage.has(h.hs));
    if (patchJ) patchJ(j);
    return route.fulfill({ response: r, json: j });
  });
  const resp = await p.goto(BASE + '/headsets.html');
  const csp = resp.headers()['content-security-policy'] || '';
  ok(resp.status() === 200 && /connect-src 'self';/.test(csp) && /frame-ancestors 'none'/.test(csp) && /img-src 'self' blob:/.test(csp) && resp.headers()['referrer-policy'] === 'no-referrer' && /noindex/.test(resp.headers()['x-robots-tag'] || ''),
    'the page is served with its own head line (' + csp.slice(0, 80) + ' ...)');
  ok(await p.locator('#pw').isVisible(), 'no password yet: the form asks for it');
  await p.fill('#pwIn', 'not-the-password');
  await p.click('#pw button[type=submit]');
  ok(!!(await until(async () => /did not take the password/.test(await p.textContent('#state')) && await p.locator('#pw').isVisible())), 'a wrong password: refused, the form again');
  await p.fill('#pwIn', PASS);
  await p.click('#pw button[type=submit]');
  ok(!!(await until(async () => (await p.locator('section.card').count()) === 4)), 'signed in: four cards (' + await p.locator('section.card').count() + ')');
  ok(!(await p.locator('#pw').isVisible()) && await p.locator('#forget').isVisible(), 'signed in: the form hidden, Forget offered');
  const store = await p.evaluate(o => ({ ss: sessionStorage.getItem('headsetsToken') === o.pass, kept: !!JSON.parse(localStorage.getItem('relayTokens') || '{}')[o.origin] }), { pass: PASS, origin: BASE });
  ok(store.ss && !store.kept, 'kept for this tab only (sessionStorage), not remembered on the device (' + JSON.stringify(store) + ')');
  const q2chip = card(p, 'q2s').locator('.chip', { hasText: 'Quest 2: not officially supported' });
  ok(await q2chip.count() === 1 && !/warn/.test(await q2chip.getAttribute('class')) && await card(p, 'q2s').locator('dd.warn').count() === 0,
    'q2s: a Quest 2, marked not officially supported (a plain chip), none of its values flagged');
  const q2w = { wifi: await ddOf(p, 'q2s', 'Wi-Fi').textContent(), free: await ddOf(p, 'q2s', 'Free space').textContent(), depth: await ddOf(p, 'q2s', 'Depth').textContent() };
  ok(q2w.wifi === '-74 dBm' && q2w.free === '1.5 GB' && q2w.depth === 'none (Quest 2)', 'q2s: weak Wi-Fi and little space shown as plain numbers, no fault words; depth none (Quest 2) though its page says not in AR (' + JSON.stringify(q2w) + ')');
  ok(/^not in bench mode/.test(await ddOf(p, 'q2c', 'Bench mode').textContent()) && /none \(Quest 2\)/.test(await ddOf(p, 'q2c', 'Depth').textContent()), 'q2c: its helper without a page reads not in bench mode, depth none (Quest 2)');
  const q3 = { bat: await ddOf(p, 'q3x', 'Battery').textContent(), vol: await ddOf(p, 'q3x', 'Volume').textContent(), depth: await ddOf(p, 'q3x', 'Depth').textContent(), ends: await ddOf(p, 'q3x', 'Ends at').textContent(), phase: await ddOf(p, 'q3x', 'Bench mode').textContent() };
  ok(q3.bat === '77 %, charging' && q3.vol === '33 %' && q3.depth === 'granted, frames arriving' && /^\d\d:\d\d \(in [45] h \d+ min\)$/.test(q3.ends) && q3.phase === 'on, ready for jobs', 'q3x: battery, volume, depth, the end of bench mode with the time left, its phase in words (' + JSON.stringify(q3) + ')');
  const q3s = { bat: await srcOf(p, 'q3x', 'Battery').textContent(), vol: await srcOf(p, 'q3x', 'Volume').textContent(), heat: await srcOf(p, 'q3x', 'Heat').textContent() };
  ok(/^page, \d+ s ago$/.test(q3s.bat) && /^helper, \d+ s ago$/.test(q3s.vol) && /^helper, \d+ s ago$/.test(q3s.heat), 'q3x: each row says its source and its age (' + JSON.stringify(q3s) + ')');
  ok(/\(in \d+ min\)/.test(await ddOf(p, 'q2s', 'Ends at').textContent()), 'q2s: bench mode ends within the hour, said with the minutes left');
  ok(await card(p, 'q3u').locator('.chip', { hasText: 'The owner\'s headset' }).count() === 1 && /HOT/.test(await ddOf(p, 'q3u', 'Heat').textContent()), 'q3u: the owner\'s mark, its heat flagged');
  hideQ3u = true;
  ok(!!(await until(async () => (await card(p, 'q3u').getAttribute('class') || '').includes('gone'))), 'q3u no longer listed: its card kept, greyed, with when it was last heard');
  ok(await card(p, 'q3u').locator('button').count() === 0, 'a vanished card has no buttons');
  await p.screenshot({ path: path.join(SHOTS, 'overview-1280x800.png') });

  // ---- Screenshot (no question asked), its job an overview job for q3x's page id
  await card(p, 'q3x').locator('button[data-act=shot]').click();
  ok(!!(await until(() => seen.jobs.find(x => x.n === 'q3x' && x.cmd === 'devshot'))), 'Screenshot: a devshot job reached q3x\'s helper');
  const js = seen.jobs.find(x => x.n === 'q3x' && x.cmd === 'devshot') || {};
  ok(js.from === 'overview' && js.ttl === 60 && js.hs === 'q3xpage1' && js.steps === 1 && js.to === 'adb', 'from overview, a ttl of 60 s, for that page\'s id, one step (' + JSON.stringify(js) + ')');
  ok(!!(await until(async () => /^blob:/.test(await card(p, 'q3x').locator('img').getAttribute('src').catch(() => '') || ''))), 'the screenshot shown on the card as a blob:');
  const pfB = card(p, 'q3x').locator('button[data-act=pf]');
  ok(await pfB.isDisabled() && /one overview job every 10 s/.test(await pfB.getAttribute('title') || ''), 'within 10 s of the last job asked, the card\'s buttons wait, saying why (' + await pfB.getAttribute('title') + ')');

  // ---- Bench mode on for q2c: asked first, naming the headset. (HO fix round, SPEC 41.6: q2c's page has never said hello, so
  // the relay lists no page of its id at all, only its helper asking as that id; with held, as a helper started again with the
  // hold saved with its page's id: the card, by the helper's name, reads off and offers Bench mode on, and the open job below is
  // taken by the helper by that id)
  const q2cWas = H.q2c.care;
  H.q2c.care = q2cWas + '&held=1';
  const noPage = await until(async () => { const j = (await api('/api/bench')).j || {}; return !(j.headsets || []).some(h => h.hs === 'q2cpage1') && (j.adb || []).some(a => a.name === 'q2c' && a.hs === 'q2cpage1' && a.care && a.care.held === true); });
  const q2cRow = await until(async () => { const v = await ddOf(p, 'q2c', 'Bench mode').textContent(); return /until Bench mode on is pressed$/.test(v) ? v : null; });
  ok(!!noPage && !!q2cRow && !(await card(p, 'q2c').locator('button[data-act=on]').isDisabled()) && await card(p, 'q2c').locator('p.note', { hasText: 'adb.mjs open --serial' }).count() === 0,
    'q2c: no page of its id at the relay at all, its helper asking as that id with held: the card by its name reads off, Bench mode on offered (' + q2cRow + ')');
  await card(p, 'q2c').locator('button[data-act=on]').click();
  ok(await p.locator('#ask').isVisible() && /q2c/.test(await p.textContent('#askTitle')) && /loses their story and any shared room/.test(await p.textContent('#askText')), 'Bench mode on: a question naming q2c and what follows');
  await p.screenshot({ path: path.join(SHOTS, 'overview-confirm-1280x800.png') });
  await p.click('#askNo');
  await sleep(1500);
  ok(!seen.jobs.some(x => x.n === 'q2c'), 'Cancel: no job sent');
  await card(p, 'q2c').locator('button[data-act=on]').click();
  await p.click('#askYes');
  ok(!!(await until(() => seen.jobs.find(x => x.n === 'q2c' && x.cmd === 'open' && x.from === 'overview' && x.hs === 'q2cpage1'))), 'Switch on: the helper\'s open job reached q2c\'s helper (by its page\'s id, no page of it listed at the relay)');
  H.q2c.care = q2cWas;   // (an open ends a real helper's hold)
  ok(!!(await until(async () => /^on, waiting for the headset view/.test(await ddOf(p, 'q2c', 'Bench mode').textContent()))), 'q2c then reads bench mode on (its page waits for Enter)');

  // ---- Renew on q2s, then Bench mode off on q3x (ten seconds after its screenshot: the relay's gap a headset)
  await card(p, 'q2s').locator('button[data-act=renew]').click();
  await p.click('#askYes');
  ok(!!(await until(() => seen.pageJobs.find(x => x.n === 'q2s' && x.cmd === 'renew' && x.from === 'overview'))), 'Renew: the page job reached q2s');
  ok(!!(await until(async () => /\(in 1[12] h \d+ min\)/.test(await ddOf(p, 'q2s', 'Ends at').textContent()))), 'q2s: its end moved twelve hours on');
  await sleep(10500);
  await card(p, 'q3x').locator('button[data-act=off]').click();
  ok(/switched off|stops asking for jobs/.test(await p.textContent('#askText')), 'Bench mode off: a question saying what follows');
  await p.click('#askYes');
  ok(!!(await until(() => seen.pageJobs.find(x => x.n === 'q3x' && x.cmd === 'benchoff' && x.from === 'overview'))), 'Bench mode off: the benchoff job reached q3x\'s page');
  ok(!!(await until(async () => /^off \(switched off from the overview\)/.test(await ddOf(p, 'q3x', 'Bench mode').textContent()))), 'q3x then reads off, switched off from the overview');
  // (HO fix, SPEC 41.5: the silent page leaves the relay's list after ten minutes (here its row taken out); its helper, which holds
  // the page closed, says so with held=1: the card still reads off, switched off from the overview, from the helper, Bench mode
  // on offered; without held it reads not in bench mode)
  const careWas = H.q3x.care;
  H.q3x.care = careWas + '&held=1';
  await sleep(1500);
  hidePage.add('q3xpage1');
  const heldRow = await until(async () => { const v = await ddOf(p, 'q3x', 'Bench mode').textContent(); return /^off \(switched off from the overview\): its helper keeps the bench page closed until Bench mode on is pressed$/.test(v) ? v : null; });
  const heldSrc = await srcOf(p, 'q3x', 'Bench mode').textContent().catch(() => '');
  const heldActs = await card(p, 'q3x').locator('button.btn').evaluateAll(b => b.map(x => x.dataset.act)).catch(() => []);
  ok(!!heldRow && /^helper, \d+ s ago$/.test(heldSrc) && heldActs.includes('on') && !heldActs.includes('off') && !heldActs.includes('renew') && await card(p, 'q3x').locator('dd.warn').count() === 0,
    'q3x\'s page no longer listed, its helper holding the page closed (held): off, switched off from the overview, said by the helper, Bench mode on offered (' + [heldRow, heldSrc, heldActs.join()].join(' / ') + ')');
  // (HO review: the helper's last word held, but the helper not heard for over 30 s: it holds nothing any more, not in bench mode)
  quietHelper.add('q3x');
  ok(!!(await until(async () => /^not in bench mode$/.test(await ddOf(p, 'q3x', 'Bench mode').textContent()))), 'its helper\'s last word held, but not heard for 45 s: not in bench mode, no promise that it still holds');
  quietHelper.delete('q3x');
  ok(!!(await until(async () => /^off \(switched off from the overview\)/.test(await ddOf(p, 'q3x', 'Bench mode').textContent()))), 'heard again with held: off, switched off from the overview again');
  H.q3x.care = careWas;
  ok(!!(await until(async () => /^not in bench mode$/.test(await ddOf(p, 'q3x', 'Bench mode').textContent()))), 'its helper no longer holding (no held): not in bench mode, as for any helper without a page');
  // (HO fix 2, SPEC 41.5: held, its helper asking as adb (its hold kept without the page's id): the card says the page stays closed
  // and how to open it on the helper's computer, Bench mode on greyed saying why; asking as the page's id again (saved with the
  // hold), no page listed: Bench mode on offered, and pressed its open job reaches the helper by that id)
  H.q3x.care = careWas + '&held=1';
  H.q3x.asAdb = true;
  const noIdRow = await until(async () => { const v = await ddOf(p, 'q3x', 'Bench mode').textContent(); return /^off \(switched off from the overview\): its helper keeps the bench page closed and has not read the page's id, so Bench mode on cannot reach it/.test(v) ? v : null; });
  const noIdNote = await card(p, 'q3x').locator('p.note').allTextContents().catch(() => []);
  const onB = card(p, 'q3x').locator('button[data-act=on]');
  ok(!!noIdRow && noIdNote.some(t => /keeps the bench page closed since Bench mode off from the overview/.test(t) && /node tools\/bench\/adb\/adb\.mjs open --serial <its address>/.test(t)) && !noIdNote.some(t => /until it has\.$/.test(t)) &&
    await onB.count() === 1 && await onB.isDisabled() && /has not read the page's id/.test(await onB.getAttribute('title') || ''),
    'held, its helper asking as adb (no page\'s id): the page kept closed said, how to open it on the helper\'s computer, Bench mode on greyed saying why (' + [noIdRow, noIdNote.join(' | ')].join(' / ') + ')');
  // (HO fix round: the same helper beside its page, listed and matched to it as the relay does when it lists one page alone (the
  // helper asking as adb shown beside it): the page's own word, the older note, no open by hand (the helper reads the page's id
  // within seconds, and the hold follows that id))
  patchJ = j => { const h = (j.headsets || []).find(x => x.hs === 'q3xpage1'), a = (j.adb || []).find(x => x.name === 'q3x'); if (h && a) h.adb = Object.assign({ seen: a.seen, ago: a.ago, kind: a.kind, name: 'q3x', as: 'adb' }, a.care ? { care: a.care } : {}); };
  hidePage.delete('q3xpage1');
  const besideNote = await until(async () => { const t = await card(p, 'q3x').locator('p.note').allTextContents(); return /^off \(switched off from the overview\)$/.test(await ddOf(p, 'q3x', 'Bench mode').textContent()) && t.some(x => /has not read the page's id yet: no screenshot or bench mode from here until it has\./.test(x)) && !t.some(x => /adb\.mjs open --serial/.test(x)) ? t : null; });
  ok(!!besideNote && await card(p, 'q3xpage1').count() === 0, 'held, asking as adb, its page listed beside it: the page\'s off, the older note, no open by hand (' + (besideNote || []).join(' | ') + ')');
  patchJ = null;
  hidePage.add('q3xpage1');
  H.q3x.asAdb = false;
  ok(!!(await until(async () => /until Bench mode on is pressed$/.test(await ddOf(p, 'q3x', 'Bench mode').textContent()) && !(await onB.isDisabled()), 25000)), 'held, its helper asking as the page\'s id again, no page listed: Bench mode on offered');
  await onB.click();
  await p.click('#askYes');
  ok(!!(await until(() => seen.jobs.find(x => x.n === 'q3x' && x.cmd === 'open' && x.from === 'overview' && x.hs === 'q3xpage1'))), 'Bench mode on pressed: its open job reached q3x\'s helper by the page\'s id');
  H.q3x.care = careWas;
  hidePage.delete('q3xpage1');
  ok(!!(await until(async () => /^on, waiting for the headset view/.test(await ddOf(p, 'q3x', 'Bench mode').textContent()))), 'q3x then reads bench mode on again');
  // (the relay's own refusals: a step not allowed, and the gap a headset, as the page would meet them)
  const bad = await api('/api/bench/jobs', { v: 1, to: 'page', hs: 'q2spage1', from: 'overview', ttl: 60, steps: [{ cmd: 'script', code: 'return 1' }] });
  const first = await api('/api/bench/jobs', { v: 1, to: 'page', hs: 'q2spage1', from: 'overview', ttl: 60, steps: [{ cmd: 'renew' }] });
  const twice = await api('/api/bench/jobs', { v: 1, to: 'page', hs: 'q2spage1', from: 'overview', ttl: 60, steps: [{ cmd: 'renew' }] });
  await until(async () => ['done', 'failed'].includes((await api('/api/bench/jobs/' + (first.j && first.j.id))).j.state));
  const gap = await api('/api/bench/jobs', { v: 1, to: 'page', hs: 'q2spage1', from: 'overview', ttl: 60, steps: [{ cmd: 'renew' }] });
  ok(bad.status >= 400 && first.status === 201 && twice.status === 409 && gap.status === 429, 'the relay refuses a script from the overview, a second job while one waits, and one within 10 s of the last (' + [bad.status, first.status, twice.status, gap.status].join(', ') + ')');
  await p.screenshot({ path: path.join(SHOTS, 'overview-after-1280x800.png') });
  // (a reload does not start the idle half hour afresh: the tab's last touch, set 31 minutes back, signs it out at once)
  await p.evaluate(() => sessionStorage.setItem('headsetsInput', String(Date.now() - 31 * 60000)));
  await p.reload();
  ok(!!(await until(async () => /30 idle minutes/.test(await p.textContent('#state')) && await p.locator('#pw').isVisible() && (await p.locator('section.card').count()) === 0)), 'a reload after 31 idle minutes: signed out, nothing read');
  await ctx.close();

  // ---- a tablet's width: Remember, then 30 idle minutes, then Forget
  const tc = await browser.newContext({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1, hasTouch: true });
  const t = await tc.newPage();
  watch(t, 'tablet');
  await t.clock.install();
  await t.goto(BASE + '/headsets.html');
  await t.fill('#pwIn', PASS);
  await t.check('#pwKeep');
  await t.click('#pw button[type=submit]');
  ok(!!(await until(async () => (await t.locator('section.card').count()) >= 3)), 'the tablet: signed in, the cards drawn');
  ok(await t.evaluate(o => JSON.parse(localStorage.getItem('relayTokens') || '{}')[o.origin] === o.pass, { pass: PASS, origin: BASE }), 'Remember ticked: kept on this device (relayTokens)');
  await t.screenshot({ path: path.join(SHOTS, 'overview-820x1180.png') });
  // (the relay stops answering: the cards' ages count on from the last good read, and past 30 s their buttons are off)
  const benchOnly = u => new URL(u).pathname === '/api/bench';
  await t.route(benchOnly, route => route.abort());
  await t.clock.fastForward('00:40');
  ok(!!(await until(async () => /Could not read the relay/.test(await t.textContent('#state')) && (await t.locator('section.card.stale').count()) >= 3 && (await t.locator('section.card:not(.gone) button.btn:not([disabled])').count()) === 0)),
    'the relay silent for 40 s: said, the cards marked, every button off');
  await t.unroute(benchOnly);
  await t.clock.fastForward('00:06');
  ok(!!(await until(async () => (await t.locator('section.card.stale').count()) === 0 && (await t.locator('section.card button.btn:not([disabled])').count()) > 0)), 'the relay answers again: the buttons back');
  await t.clock.fastForward('31:00');
  ok(!!(await until(async () => /30 idle minutes/.test(await t.textContent('#state')) && await t.locator('#pw').isVisible() && (await t.locator('section.card').count()) === 0)), 'after 30 idle minutes: signed out, the cards cleared');
  ok(await t.locator('#pwKept').isVisible() && await t.evaluate(() => !sessionStorage.getItem('headsetsToken')), 'the tab\'s copy dropped; the remembered one waits for its button');
  await t.screenshot({ path: path.join(SHOTS, 'overview-signed-out-820x1180.png') });
  await t.click('#pwKept');
  ok(!!(await until(async () => (await t.locator('section.card').count()) >= 3)), 'Use the remembered password: signed in again');
  await t.click('#forget');
  ok(!!(await until(async () => await t.locator('#pw').isVisible() && await t.evaluate(o => !JSON.parse(localStorage.getItem('relayTokens') || '{}')[o] && !sessionStorage.getItem('headsetsToken'), BASE))), 'Forget: gone from the device and the tab, the form again');
  await tc.close();

  // ---- a relay without a bench (the main site's)
  const RN = await relay(['--token', PASS]);
  const nc = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const n = await nc.newPage();
  watch(n, 'nobench');
  await n.goto(RN.base + '/headsets.html');
  await n.fill('#pwIn', PASS);
  await n.click('#pw button[type=submit]');
  ok(!!(await until(async () => /has no bench/.test(await n.textContent('#state')))), 'a relay without a bench: said so');
  await nc.close();
  ok(errors.length === 0, 'console.error clean' + (errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''));
  ok(!R.out.includes(PASS), 'the relay\'s log never says the password');
} catch (e) {
  failed++; console.log('  FAIL', 'the check threw: ' + (e.stack || e.message).slice(0, 600));
} finally {
  live = false;
  await loop.catch(() => {});
  await browser.close().catch(() => {});
  await Promise.all(procs.filter(x => x.exitCode === null).map(x => new Promise(r => { x.on('exit', r); x.kill(); })));
  fs.rmSync(NOTES, { recursive: true, force: true });
}
console.log('Pictures: ' + fs.readdirSync(SHOTS).filter(f => /^overview-.*\.png$/.test(f)).map(f => path.join(SHOTS, f)).join(', '));
console.log(`\n${passed} checks passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
